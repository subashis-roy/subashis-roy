"""
Converts a portrait image (ideally with a clean solid studio background) into a
38x38 silhouette square matrix (JSON) by flood-filling out the solid background
from the image borders, preserving the exact head, hair, glasses, and shoulders
silhouette with crisp contrast.

Usage:
    python scripts/pixelate_avatar.py path/to/avatar-illustrated.png [output_json]
"""

import json
import math
import sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps


def remove_solid_bg_mask(img_rgb: Image.Image, tolerance: float = 34.0) -> Image.Image:
    """Flood-fill from the four corners to identify the uniform studio background."""
    w, h = img_rgb.size
    px = img_rgb.load()

    # Sample background colour from top-left and top-right corners
    corners = [px[2, 2], px[w - 3, 2], px[2, 10], px[w - 3, 10]]
    bg_r = sum(c[0] for c in corners) / len(corners)
    bg_g = sum(c[1] for c in corners) / len(corners)
    bg_b = sum(c[2] for c in corners) / len(corners)

    visited = [[False] * w for _ in range(h)]
    is_bg = [[False] * w for _ in range(h)]
    q = deque()

    # Seed along top, left, and right borders
    for x in range(w):
        q.append((x, 0))
        visited[0][x] = True
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                q.append((x, y))
                visited[y][x] = True

    tol_sq = tolerance * tolerance
    while q:
        x, y = q.popleft()
        r, g, b = px[x, y]
        dr = r - bg_r
        dg = g - bg_g
        db = b - bg_b
        if dr * dr + dg * dg + db * db <= tol_sq:
            is_bg[y][x] = True
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                    visited[ny][nx] = True
                    q.append((nx, ny))

    mask = Image.new("L", (w, h), 255)
    mpx = mask.load()
    for y in range(h):
        for x in range(w):
            if is_bg[y][x]:
                mpx[x, y] = 0
    return mask


def build_matrix(image_path: Path, grid_size: int = 38) -> dict:
    img = Image.open(image_path).convert("RGB")
    w, h = img.size

    # Trim small outer margin if needed while keeping full head & shoulders
    pad_x = int(w * 0.04)
    pad_top = int(h * 0.02)
    img = img.crop((pad_x, pad_top, w - pad_x, h))

    # Build clean foreground silhouette mask before downsampling
    mask_hi = remove_solid_bg_mask(img, tolerance=36.0)

    # Convert portrait to punchy high-contrast luminance
    gray = ImageOps.grayscale(img)
    gray = ImageOps.autocontrast(gray, cutoff=1)
    gray = ImageEnhance.Contrast(gray).enhance(1.30)

    # Downsample both luminance and mask to the square grid
    gray_small = gray.resize((grid_size, grid_size), Image.Resampling.LANCZOS)
    mask_small = mask_hi.resize((grid_size, grid_size), Image.Resampling.LANCZOS)

    rows = []
    for y in range(grid_size):
        row = []
        for x in range(grid_size):
            m = mask_small.getpixel((x, y)) / 255.0
            # Crisp silhouette threshold so stray edge pixels don't halo
            if m < 0.32:
                row.append([0.0, 0.0])
            else:
                lum = gray_small.getpixel((x, y)) / 255.0
                # Boost shadow floor slightly so dark hair/glasses still show as deep coral squares
                lum = 0.14 + 0.86 * math.pow(lum, 0.88)
                row.append([round(lum, 2), round(min(1.0, m * 1.15), 2)])
        rows.append(row)

    return {"size": grid_size, "grid": rows}


def main():
    if len(sys.argv) < 2:
        print("Usage: python scripts/pixelate_avatar.py <image_path> [output_json]")
        sys.exit(1)

    src = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("assets/avatar-matrix.json")
    out.parent.mkdir(parents=True, exist_ok=True)

    matrix = build_matrix(src, grid_size=38)
    out.write_text(json.dumps(matrix, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {matrix['size']}x{matrix['size']} silhouette portrait matrix to {out}")


if __name__ == "__main__":
    main()
