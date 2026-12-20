"""Pick 60 random photos from a Roboflow export, to review as intact-phone images.

Usage:  python pick_intact.py downloaded_export.zip
Output: intact_candidates.zip (images only, no labels)
"""
import posixpath
import random
import sys
import zipfile

HOW_MANY = 60
SKIP_WORDS = ("crack", "broken", "damage", "repair", "fix", "datacluster")


def main(path):
    random.seed(42)
    src = zipfile.ZipFile(path)
    unique = {}
    for item in src.namelist():
        name = posixpath.basename(item)
        if not name.lower().endswith((".jpg", ".jpeg", ".png")):
            continue
        if any(word in name.lower() for word in SKIP_WORDS):
            continue
        unique.setdefault(name.split(".rf.")[0], item)   # one copy of each photo
    picked = random.sample(sorted(unique.values()), min(HOW_MANY, len(unique)))
    with zipfile.ZipFile("intact_candidates.zip", "w") as out:
        for item in picked:
            out.writestr("intact_" + posixpath.basename(item), src.read(item))
    print(f"Wrote intact_candidates.zip with {len(picked)} photos out of {len(unique)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
