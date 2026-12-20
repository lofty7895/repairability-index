# RepairWise Backend

FastAPI backend for product assessment, repairability scoring, replacement-part discovery and nearby repair shops.

## Run locally (Python 3.10+)

```powershell
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
copy .env.example .env
```

Edit `.env`, set `GEMINI_API_KEY`, then run:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Docs: http://127.0.0.1:8000/docs  
Health: http://127.0.0.1:8000/health

## CV model integration — preserve the existing model

The adapter dynamically imports the existing Python module and calls its already-existing `detect_visible_damage(image_path)` function. No model files are copied, retrained, tested, or modified by this backend.

Set `CV_MODULE` in `.env` to the exact Python import path of the module containing that function. Keep the existing CV folder available on `PYTHONPATH` (or install it as a package). `CV_FUNCTION` defaults to `detect_visible_damage`. Until configured, Gemini assessment still works and the CV result is marked `not_configured`.

## API

- `POST /api/v1/assessments` — multipart form: `image`, `product_name`, `category`, `brand`, `model`, `symptoms`.
- `GET /api/v1/assessments/{assessment_id}` — retrieve saved assessment.
- `POST /api/v1/repairability` — JSON product details and optional `damage_analysis`.
- `GET /api/v1/shopping/search?q=phone+battery&limit=10` — sourced listings with SerpAPI, otherwise an honest Google Shopping search link.
- `GET /api/v1/repair-shops?latitude=12.9716&longitude=77.5946&radius=5000&max_results=10` — Google Places API (New).
- `GET /health` — health check.

## Keys

- `GEMINI_API_KEY`: required for Gemini analysis.
- `SERPAPI_API_KEY`: optional; enables structured shopping listings. Without it, no fake products are returned.
- `GOOGLE_MAPS_API_KEY`: optional; enable Places API (New) in the associated Google Cloud project.
- `CV_MODULE`: import path of the existing CV module.

Keep provider keys in backend `.env`, never in frontend JavaScript. For a deployed frontend, replace wildcard CORS with its exact origin. SQLite/local uploads are for a local demo; a serverless deployment needs persistent storage/database. AI scores are estimates, not official certifications.
