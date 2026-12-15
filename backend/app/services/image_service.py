from io import BytesIO
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import get_settings

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_IMAGE_DIMENSION = 1280


async def prepare_image(upload: UploadFile) -> tuple[Path, int, int]:
    content = await upload.read(get_settings().max_upload_bytes + 1)
    if not content:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="The selected image is empty.")
    if len(content) > get_settings().max_upload_bytes:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image must be 8 MB or smaller.")
    try:
        with Image.open(BytesIO(content)) as source:
            if source.format not in ALLOWED_FORMATS:
                raise HTTPException(status_code=415, detail="Use a JPEG, PNG, or WebP image.")
            image = ImageOps.exif_transpose(source).convert("RGB")
            image.thumbnail((MAX_IMAGE_DIMENSION, MAX_IMAGE_DIMENSION), Image.Resampling.LANCZOS)
            width, height = image.size
            temp_file = NamedTemporaryFile(prefix="repairwise-", suffix=".jpg", delete=False)
            path = Path(temp_file.name)
            temp_file.close()
            try:
                image.save(path, format="JPEG", quality=85, optimize=True)
            except OSError:
                path.unlink(missing_ok=True)
                raise
            return path, width, height
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(status_code=422, detail="The uploaded file is not a readable image.") from exc

