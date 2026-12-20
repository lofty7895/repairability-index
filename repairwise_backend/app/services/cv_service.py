import importlib
import inspect
import sys
from pathlib import Path
from app.config import settings

async def detect_damage(image_path: str) -> dict:
    """Call the user's existing CV function without changing the model itself."""
    if not settings.cv_module:
        return {"available": False, "status": "not_configured", "detections": [],
                "message": "CV_MODULE is not configured; set it to the existing model module."}
    try:
        if settings.cv_model_path:
            model_path = str(Path(settings.cv_model_path).expanduser().resolve())
            if model_path not in sys.path:
                sys.path.insert(0, model_path)
        module = importlib.import_module(settings.cv_module)
        fn = getattr(module, settings.cv_function)
        output = fn(image_path)
        if inspect.isawaitable(output):
            output = await output
        if isinstance(output, dict):
            result = dict(output)
            result.setdefault("detections", result.get("predictions", []))
            result.update({"available": True, "status": result.get("status", "completed")})
            return result
        return {"available": True, "status": "completed", "detections": output or []}
    except Exception as exc:
        return {"available": False, "status": "integration_error", "detections": [],
                "message": f"CV integration failed: {type(exc).__name__}: {exc}"}
