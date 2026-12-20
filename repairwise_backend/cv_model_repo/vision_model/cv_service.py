"""RepairWise CV service (Member 3).

Calls the hosted Roboflow model and returns ONE stable output shape for the
backend. Nothing outside this file should know Roboflow's raw response format.

Setup (on the machine/host that runs this):
    python -m pip install -r requirements.txt
    set ROBOFLOW_API_KEY and ROBOFLOW_MODEL_ID as environment variables
    (never put the key in the code or in GitHub)

Quick test from a terminal:
    python cv_service.py path/to/phone_photo.jpg
"""
import asyncio
import logging
import os
import sys
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

logger = logging.getLogger("cv_service")

# Confidence rule. Pick the final number using the VALIDATION set, write it in
# the model card, and do not change it after looking at the test set.
CONF_THRESHOLD = float(os.environ.get("CONF_THRESHOLD", "0.50"))
# Below this, ignore detections completely (treated as noise).
MIN_REPORT_CONF = float(os.environ.get("MIN_REPORT_CONF", "0.20"))
CLASS_NAME = "screen_crack"


def _clamp(v: float) -> float:
    return max(0.0, min(1.0, v))


def normalize_roboflow_result(raw: dict, model_id: str) -> dict:
    """Turn Roboflow's raw JSON into the agreed contract (box = 0-1, x/y top-left)."""
    img = raw.get("image") or {}
    w, h = img.get("width"), img.get("height")
    detections = []
    if w and h:
        for p in raw.get("predictions", []):
            if p.get("class") != CLASS_NAME:
                continue
            conf = float(p.get("confidence", 0.0))
            if conf < MIN_REPORT_CONF:
                continue
            # Roboflow gives the CENTRE (x, y) plus width/height in pixels.
            left = p["x"] - p["width"] / 2
            top = p["y"] - p["height"] / 2
            detections.append({
                "class_name": CLASS_NAME,
                "confidence": round(conf, 4),
                "box": {
                    "x": round(_clamp(left / w), 4),
                    "y": round(_clamp(top / h), 4),
                    "width": round(_clamp(p["width"] / w), 4),
                    "height": round(_clamp(p["height"] / h), 4),
                },
            })
    detections.sort(key=lambda d: d["confidence"], reverse=True)

    if not detections:
        status = "no_detection"
    elif detections[0]["confidence"] < CONF_THRESHOLD:
        status = "low_confidence"
    else:
        status = "possible_visible_damage"
    return {"model": model_id, "status": status, "detections": detections}


def _failed(model_id: str) -> dict:
    return {"model": model_id, "status": "failed", "detections": []}


def _run_sync(image_path: str) -> dict:
    from inference_sdk import InferenceConfiguration, InferenceHTTPClient

    model_id = os.environ["ROBOFLOW_MODEL_ID"]
    api_key = os.environ["ROBOFLOW_API_KEY"]
    configuration = InferenceConfiguration(
        confidence_threshold=MIN_REPORT_CONF,
        api_key_transport="header",
    )
    client = InferenceHTTPClient(
        api_url="https://serverless.roboflow.com",
        api_key=api_key,
    ).configure(configuration)
    raw = client.infer(image_path, model_id=model_id)
    if isinstance(raw, list):  # SDK may return a list for some inputs
        raw = raw[0]
    return normalize_roboflow_result(raw, model_id)


async def detect_visible_damage(image_path: str) -> dict:
    """Run the hosted damage detector and return the normalized result."""
    model_id = os.environ.get("ROBOFLOW_MODEL_ID", "unknown")
    try:
        return await asyncio.to_thread(_run_sync, image_path)
    except KeyError as exc:
        if exc.args in (("ROBOFLOW_MODEL_ID",), ("ROBOFLOW_API_KEY",)):
            logger.error("CV call failed: missing %s", exc.args[0])
        else:
            logger.error("CV call failed: unexpected response field")
        return _failed(model_id)
    except Exception as exc:  # SDK errors may include request data
        status_code = getattr(exc, "status_code", None)
        if isinstance(status_code, int) and 400 <= status_code <= 599:
            logger.error("CV call failed (Roboflow HTTP %d)", status_code)
        else:
            logger.error("CV call failed (%s)", type(exc).__name__)
        return _failed(model_id)


if __name__ == "__main__":
    import json

    logging.basicConfig(level=logging.INFO)

    if len(sys.argv) != 2:
        print("Usage: python cv_service.py path/to/image.jpg")
        sys.exit(1)
    print(json.dumps(asyncio.run(detect_visible_damage(sys.argv[1])), indent=2))
