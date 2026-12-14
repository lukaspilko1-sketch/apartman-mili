#!/usr/bin/env python3
"""Vyrobí fotky pro web z originálů v podklady/x1-x11.jpg.

Výstup v assets/img/: <název>.jpg (plná velikost), <název>-<šířka>.jpg a <název>-<šířka>.webp.
Šířky určuje variant_widths() v content.py. Po změně originálů: python tools/optimize_images.py && python build.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from content import variant_widths  # noqa: E402

# název souboru na webu -> originál v podklady/
SOURCES = {
    "hero-okoli": "x2", "okoli": "x3", "dum": "x1", "obyvak": "x4", "kuchyn": "x5",
    "kuchyn-roh": "x7", "jidelni-stul": "x6", "predsin": "x8",
    "postel-dvoulozko": "x9", "postel-jednolozko": "x10", "koupelna": "x11",
}
OUT = ROOT / "assets" / "img"

for name, src in SOURCES.items():
    im = ImageOps.exif_transpose(Image.open(ROOT / "podklady" / f"{src}.jpg")).convert("RGB")
    full_w = im.width
    for w in variant_widths(full_w):
        v = im if w == full_w else im.resize((w, round(im.height * w / full_w)), Image.LANCZOS)
        jpg = OUT / (f"{name}.jpg" if w == full_w else f"{name}-{w}.jpg")
        v.save(jpg, quality=82, optimize=True, progressive=True)
        v.save(OUT / f"{name}-{w}.webp", quality=78, method=6)
    print(name, full_w, variant_widths(full_w))

# OG obrázek pro sdílení (1200×630) z hero fotky (x2), výřez podle object-position hera (50 % 40 %)
og = ImageOps.exif_transpose(Image.open(ROOT / "podklady" / "x2.jpg")).convert("RGB")
og = og.resize((1200, round(og.height * 1200 / og.width)), Image.LANCZOS)
top = round((og.height - 630) * 0.4)
og.crop((0, top, 1200, top + 630)).save(OUT / "og-image.jpg", quality=84, optimize=True, progressive=True)
print("og-image.jpg 1200x630")

