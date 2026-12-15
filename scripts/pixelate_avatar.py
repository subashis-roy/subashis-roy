"""
Converts a portrait image into a 40x40 monochrome square matrix (JSON) with
separate luminance and soft elliptical mask values so both dark mode and
light mode render as crisp positive portraits.

Usage:
    python scripts/pixelate_avatar.py path/to/avatar.jpg [output_json]
"""

import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps


def build_matrix(image_path: Path, grid_size: int = 40) -> dict:
    img = Image.open(image_path).convert("RGB")
    w, h = img.size

    # Tight portrait crop centred on head, glasses, and upper shoulders
    left = int(w * 0.20)
    top = int(h * 0.11)
    right = int(w * 0.80)
    bottom = int(h * 0.71)
    img = img.crop((left, top, right, bottom))

    gray = ImageOps.grayscale(img)
    gray = ImageOps.autocontrast(gray, cutoff=2)
    gray = ImageEnhance.Contrast(gray).enhance(1.25)
    gray = gray.resize((grid_size, grid_size), Image.Resampling.LANCZOS)

    rows = []
    for y in range(grid_size):
        row = []
        ny = (y / (grid_size - 1)) * 2.0 - 1.0
        for x in range(grid_size):
            nx = (x / (grid_size - 1)) * 2.0 - 1.0
            dx = nx / 0.80
            dy = (ny - 0.08) / 0.94
            dist = math.sqrt(dx * dx + dy * dy)

            if dist >= 1.08:
                mask = 0.0
            elif dist <= 0.74:
                mask = 1.0
            else:
                t = 1.0 - (dist - 0.74) / 0.34
                mask = round(t * t, 2)

            lum = round(math.pow(gray.getpixel((x, y)) / 255.0, 0.94), 2)
            row.append([lum, mask])
        rows.append(row)

    return {"size": grid_size, "grid": rows}


def main():
    if len(sys.argv) < 2:
        print("Usage: python scripts/pixelate_avatar.py <image_path> [output_json]")
        sys.exit(1)

    src = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("assets/avatar-matrix.json")
    out.parent.mkdir(parents=True, exist_ok=True)

    matrix = build_matrix(src, grid_size=40)
    out.write_text(json.dumps(matrix, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {matrix['size']}x{matrix['size']} portrait matrix to {out}")


if __name__ == "__main__":
    main()
