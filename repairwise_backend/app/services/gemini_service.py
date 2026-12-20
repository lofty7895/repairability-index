import base64
import json
import httpx
from app.config import settings

INSTRUCTIONS = '''
You are RepairWise. Assess how easy a product is to repair, where 100 means
easier to repair. Use only supplied evidence. Never invent prices, availability,
warranty details, or repair shops. Return JSON with:
repairability_score (integer 0-100), score_label, summary,
detected_issues (array of strings),
recommended_repairs (array of objects: issue, action, difficulty,
estimated_cost_range, confidence),
parts_to_search (array of strings),
estimated_repair_complexity (low/medium/high/unknown), limitations (array).
This is an estimate, not an official certification. Be transparent about uncertainty.
'''

async def analyze_product(product, cv_result, image_bytes=None, mime_type="image/jpeg"):
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")
    prompt = INSTRUCTIONS + "\nPRODUCT:\n" + json.dumps(product) + "\nCV OUTPUT:\n" + json.dumps(cv_result)
    parts = [{"text": prompt}]
    if image_bytes:
        parts.append({"inline_data": {"mime_type": mime_type,
                     "data": base64.b64encode(image_bytes).decode("ascii")}})
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/"
           f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}")
    async with httpx.AsyncClient(timeout=90) as client:
        response = await client.post(url, json={
            "contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}
        })
        response.raise_for_status()
        data = response.json()
    try:
        parsed = json.loads(data["candidates"][0]["content"]["parts"][0]["text"])
        parsed["repairability_score"] = max(0, min(100, int(parsed["repairability_score"])))
        parsed.setdefault("limitations", [])
        parsed["disclaimer"] = "AI-generated estimate; inspect the product before attempting repairs."
        return parsed
    except (KeyError, IndexError, ValueError, TypeError) as exc:
        raise RuntimeError(f"Unexpected Gemini response: {exc}") from exc
