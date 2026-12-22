"""Make the small library covers (comics/NNN/cover.webp) from each page-01.webp.

Run after adding an issue:  python3 tools/make_covers.py   (needs: pip install pillow)
Issues that already have a cover.webp are skipped; pass --all to redo every one.
"""
from pathlib import Path
import sys

from PIL import Image

for page in sorted((Path(__file__).resolve().parents[1] / "comics").glob("*/page-01.webp")):
    cover = page.with_name("cover.webp")
    if cover.exists() and "--all" not in sys.argv:
        continue
    Image.open(page).convert("RGB").resize((400, 600), Image.LANCZOS).save(cover, quality=74, method=6)
    print("made", cover.parent.name + "/cover.webp")
