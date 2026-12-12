"""Filter a Roboflow YOLOv8 export down to what RepairWise needs.

Usage:  python build_dataset.py downloaded_export.zip
Output: ready_<name>.zip with one class, screen_crack.
"""
import posixpath
import random
import re
import sys
import zipfile
from pathlib import Path

CRACK_WORDS = ("crack", "fissure", "impact")   # class names that count as a crack
SKIP_PREFIX = ("datacluster",)                 # no clear permission to train on these
MAX_CRACKED, MAX_NEGATIVE = 350, 100


def class_names(yaml_text):
    inline = re.search(r"^names:\s*\[(.*?)\]", yaml_text, re.M | re.S)
    if inline:
        return [n.strip().strip("'\"") for n in inline.group(1).split(",")]
    block = re.search(r"^names:\s*\n((?:[ \t]*(?:-|\d+:).*\n?)+)", yaml_text, re.M)
    if not block:
        sys.exit("Could not read class names from data.yaml")
    return [re.sub(r"^\s*(-|\d+:)\s*", "", line).strip().strip("'\"")
            for line in block.group(1).splitlines()]


def main(path):
    random.seed(42)
    src = zipfile.ZipFile(path)
    files = set(src.namelist())
    names = class_names(src.read("data.yaml").decode("utf-8"))
    crack_ids = {i for i, n in enumerate(names) if any(w in n.lower() for w in CRACK_WORDS)}
    print("Classes:", names, "| treated as crack:", [names[i] for i in sorted(crack_ids)])
    if not crack_ids:
        sys.exit("No crack class found")

    cracked, negative, seen, skipped = [], [], set(), 0
    for img in sorted(files):
        if "/images/" not in img or not img.lower().endswith((".jpg", ".jpeg", ".png")):
            continue
        name = posixpath.basename(img)
        original = name.split(".rf.")[0]        # augmented copies share this part
        if original in seen:
            continue
        seen.add(original)
        if name.lower().startswith(SKIP_PREFIX):
            skipped += 1
            continue
        label = posixpath.splitext(img.replace("/images/", "/labels/"))[0] + ".txt"
        rows = src.read(label).decode().split("\n") if label in files else []
        keep = [" ".join(["0"] + r.split()[1:]) for r in rows
                if r.split() and int(r.split()[0]) in crack_ids]
        (cracked if keep else negative).append((img, keep))

    print(f"Found: {len(cracked)} cracked, {len(negative)} without cracks, "
          f"{skipped} skipped (DataCluster)")
    cracked = random.sample(cracked, min(MAX_CRACKED, len(cracked)))
    negative = random.sample(negative, min(MAX_NEGATIVE, len(negative)))

    out_path = f"ready_{Path(path).stem}.zip"
    with zipfile.ZipFile(out_path, "w") as out:
        out.writestr("data.yaml", "train: images\nval: images\nnc: 1\nnames: ['screen_crack']\n")
        for group, items in (("crack", cracked), ("nocrack", negative)):
            for img, rows in items:
                stem, ext = posixpath.splitext(posixpath.basename(img))
                out.writestr(f"images/{group}_{stem}{ext}", src.read(img))
                out.writestr(f"labels/{group}_{stem}.txt", "\n".join(rows))
    print(f"Wrote {out_path}: {len(cracked)} cracked, {len(negative)} without cracks")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
