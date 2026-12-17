"""Draw the detected crack box on photos so you can SEE if the boxes are right.
Usage (one photo):      python3 draw_check.py path/to/photo.jpg
Usage (whole folder):   python3 draw_check.py path/to/folder

Saves:  outputs/<name>_check.<ext>  (the outputs/ folder is created next to where
        you run the command; your original photos are not changed)
A folder is read one level deep (sub-folders are skipped). Needs the same two
environment variables as cv_service.py.
"""
import asyncio
import os
import sys
from collections import Counter

from PIL import Image, ImageDraw, ImageOps

from cv_service import detect_visible_damage

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


async def check_one(path: str) -> str:
    """Run detection on one photo, save the drawn copy, return its status."""
    result = await detect_visible_damage(path)
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    w, h = img.size
    draw = ImageDraw.Draw(img)
    for det in result["detections"]:
        b = det["box"]
        x0, y0 = b["x"] * w, b["y"] * h
        x1, y1 = x0 + b["width"] * w, y0 + b["height"] * h
        draw.rectangle([x0, y0, x1, y1], outline="red", width=max(3, w // 200))
        draw.text((x0 + 5, y0 + 5), f"{det['confidence']:.2f}", fill="red")
    output_dir = os.path.join("outputs", "model-evaluation", "v6")
    os.makedirs(output_dir, exist_ok=True)
    stem, ext = os.path.splitext(os.path.basename(path))
    out = os.path.join(output_dir, f"{stem}_check{ext or '.jpg'}")
    img.save(out)
    print(f"{os.path.basename(path)}: {result['status']} ({len(result['detections'])} box) -> {out}")
    return result["status"]


async def main(target: str) -> None:
    if os.path.isdir(target):
        files = sorted(
            os.path.join(target, f)
            for f in os.listdir(target)
            if os.path.splitext(f)[1].lower() in IMAGE_EXTS
        )
        if not files:
            print(f"No images (jpg, jpeg, png, webp) found in {target}")
            return
    else:
        files = [target]

    counts = Counter()
    for f in files:
        try:
            counts[await check_one(f)] += 1
        except Exception as e:  # one bad file must not stop the whole folder
            print(f"{os.path.basename(f)}: SKIPPED ({e})")
            counts["skipped"] += 1

    if len(files) > 1:
        print("\nSummary:", ", ".join(f"{k}: {v}" for k, v in sorted(counts.items())))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python3 draw_check.py path/to/photo.jpg   OR   path/to/folder")
        sys.exit(1)
    asyncio.run(main(sys.argv[1]))
