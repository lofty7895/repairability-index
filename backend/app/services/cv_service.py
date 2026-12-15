from pathlib import Path
from typing import Any

from app.core.config import get_settings
from app.schemas import DamageDetection, DetectionBox, VisibleDamage


def _normalized_box(prediction: dict[str, Any], image_width: int, image_height: int) -> DetectionBox | None:
    try:
        x_center = float(prediction["x"])
        y_center = float(prediction["y"])
        width = float(prediction["width"])
        height = float(prediction["height"])
        left = max(0.0, min(1.0, (x_center - width / 2) / image_width))
        top = max(0.0, min(1.0, (y_center - height / 2) / image_height))
        right = max(left, min(1.0, (x_center + width / 2) / image_width))
        bottom = max(top, min(1.0, (y_center + height / 2) / image_height))
        return DetectionBox(x=left, y=top, width=right - left, height=bottom - top)
    except (KeyError, TypeError, ValueError):
        return None


def _unavailable(status: str, model_id: str | None, interpretation: str) -> VisibleDamage:
    return VisibleDamage(model=model_id, status=status, detections=[], interpretation=interpretation)


def detect_visible_damage(image_path: Path, image_width: int, image_height: int) -> VisibleDamage:
    """Call the configured hosted detector and normalize provider output."""
    settings = get_settings()
    if not settings.roboflow_api_key or not settings.roboflow_model_id:
        return _unavailable(
            "not_configured",
            settings.roboflow_model_id,
            "Visible-damage analysis is not configured. No image finding is available.",
        )

    try:
        from inference_sdk import InferenceHTTPClient

        client = InferenceHTTPClient(api_url="https://serverless.roboflow.com", api_key=settings.roboflow_api_key)
        result = client.infer(image=str(image_path), model_id=settings.roboflow_model_id)
        predictions = result.get("predictions", []) if isinstance(result, dict) else []
        detections: list[DamageDetection] = []
        low_confidence_count = 0
        for prediction in predictions:
            confidence = float(prediction.get("confidence", 0))
            box = _normalized_box(prediction, image_width, image_height)
            if box is None:
                continue
            if confidence < settings.confidence_threshold:
                low_confidence_count += 1
                continue
            detections.append(
                DamageDetection(
                    class_name=str(prediction.get("class", "unknown")),
                    confidence=max(0.0, min(1.0, confidence)),
                    box=box,
                )
            )
        if detections:
            return VisibleDamage(
                model=settings.roboflow_model_id,
                status="possible_visible_damage",
                detections=detections,
                interpretation="Possible visible physical damage detected. This is not an internal hardware diagnosis.",
            )
        if low_confidence_count:
            return _unavailable(
                "low_confidence",
                settings.roboflow_model_id,
                "The image result is uncertain. Try a clearer photo; this is not a device diagnosis.",
            )
        return _unavailable(
            "no_visible_damage",
            settings.roboflow_model_id,
            "No visible screen crack was detected in this image. This does not rule out other damage.",
        )
    except Exception:
        return _unavailable(
            "inference_error",
            settings.roboflow_model_id,
            "Image analysis could not be completed. Continue using the reported symptoms or try again later.",
        )

