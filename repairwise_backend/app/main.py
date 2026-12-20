import mimetypes
import uuid
from datetime import datetime, timezone
from pathlib import Path
import httpx
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, Query
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db, save_assessment, get_assessment
from app.schemas import AssessmentCreated, RepairabilityRequest
from app.services.cv_service import detect_damage
from app.services.gemini_service import analyze_product
from app.services.shopping_service import search_parts
from app.services.maps_service import nearby_repair_shops

app = FastAPI(title=settings.app_name, version="1.0.0",
              description="RepairWise repairability, parts discovery and repair-shop API.")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False,
                   allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
def startup():
    init_db()

@app.get("/health")
def health():
    return {"status": "ok", "service": "repairwise-backend"}

@app.post(f"{settings.api_prefix}/assessments", response_model=AssessmentCreated)
async def create_assessment(image: UploadFile = File(...), product_name: str = Form(...),
                            category: str = Form(""), brand: str = Form(""),
                            model: str = Form(""), symptoms: str = Form("")):
    if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(415, "Upload JPG, PNG or WEBP.")
    content = await image.read()
    if not content:
        raise HTTPException(400, "Uploaded image is empty.")
    if len(content) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(413, f"Image exceeds {settings.max_upload_mb} MB.")
    assessment_id = str(uuid.uuid4())
    path = Path(settings.upload_dir) / (assessment_id + (mimetypes.guess_extension(image.content_type) or ".img"))
    path.write_bytes(content)
    product = {"product_name": product_name.strip(), "category": category.strip(),
               "brand": brand.strip(), "model": model.strip(), "symptoms": symptoms.strip()}
    # This invokes the existing CV adapter only when the user submits an assessment.
    cv = await detect_damage(str(path))
    try:
        ai = await analyze_product(product, cv, content, image.content_type)
        result, status = {"product": product, "cv_analysis": cv, "repairability": ai}, "completed"
    except Exception as exc:
        result, status = {"product": product, "cv_analysis": cv,
                          "repairability": None, "error": str(exc)}, "partial"
    save_assessment({"id": assessment_id, "created_at": datetime.now(timezone.utc).isoformat(),
                     **product, "image_path": str(path), "status": status, "result": result})
    return {"assessment_id": assessment_id, "status": status,
            "message": "Assessment processed." if status == "completed" else "Saved; AI analysis needs configuration or attention."}

@app.get(f"{settings.api_prefix}/assessments/{{assessment_id}}")
def read_assessment(assessment_id: str):
    record = get_assessment(assessment_id)
    if not record:
        raise HTTPException(404, "Assessment not found.")
    record.pop("image_path", None)
    return record

@app.post(f"{settings.api_prefix}/repairability")
async def repairability(request: RepairabilityRequest):
    try:
        return await analyze_product(request.model_dump(exclude_none=True),
                                     request.damage_analysis or {"status": "not_provided"})
    except Exception as exc:
        raise HTTPException(502, str(exc))

@app.get(f"{settings.api_prefix}/shopping/search")
async def shopping_search(q: str = Query(..., min_length=2, max_length=180),
                          limit: int = Query(10, ge=1, le=20)):
    try:
        return await search_parts(q, limit)
    except (httpx.HTTPError, ValueError) as exc:
        # Keep the demo usable even when the optional shopping provider is unavailable.
        from urllib.parse import quote_plus
        return {"query": q, "provider": "google_shopping_link", "results": [],
                "search_url": "https://www.google.com/search?tbm=shop&q=" + quote_plus(q),
                "note": f"Live listings unavailable ({type(exc).__name__}). Open the search link for current results."}

@app.get(f"{settings.api_prefix}/repair-shops")
async def repair_shops(latitude: float = Query(..., ge=-90, le=90),
                       longitude: float = Query(..., ge=-180, le=180),
                       radius: int = Query(5000, ge=100, le=50000),
                       max_results: int = Query(10, ge=1, le=20)):
    try:
        return await nearby_repair_shops(latitude, longitude, radius, max_results)
    except (httpx.HTTPError, ValueError) as exc:
        from urllib.parse import quote_plus
        query = quote_plus("electronics repair shops")
        return {"available": False, "shops": [],
                "search_url": f"https://www.google.com/maps/search/{query}/@{latitude},{longitude},14z",
                "message": f"Live nearby places unavailable ({type(exc).__name__}). Open Maps for current shops."}
