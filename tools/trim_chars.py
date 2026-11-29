#!/usr/bin/env python3
"""Turn the plain background of generated character renders transparent and trim them.

Usage: python3 trim_chars.py <in_dir> <out_dir>
Each PNG in in_dir gets a transparent background (flood fill from the borders),
is trimmed to its content bounding box and resized to at most 512px on the long side.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

KEY = (255, 0, 255)
TOL = 26


def process(path, out_path):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    rgb = im.convert("RGB")

    # mark background pixels reachable from the border
    work = rgb.copy()
    for corner in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if work.getpixel(corner) == KEY:
            continue
        ImageDraw.floodfill(work, corner, KEY, thresh=TOL)
    # also seed along the border midpoints
    for seed in [(w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if work.getpixel(seed) != KEY:
            try:
                ImageDraw.floodfill(work, seed, KEY, thresh=TOL)
            except Exception:
                pass

    bg_mask = Image.new("L", (w, h), 0)
    px = work.load()
    mpx = bg_mask.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == KEY:
                mpx[x, y] = 255

    # soften the mask edge a little so the cut-out does not look hard
    soft = bg_mask.filter(ImageFilter.GaussianBlur(1.2))
    alpha = Image.eval(soft, lambda v: 255 - v)
    im.putalpha(alpha)

    bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        im = im.crop(bbox)

    # square canvas with a little padding keeps placement math simple
    cw, ch = im.size
    side = int(max(cw, ch) * 1.06)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - cw) // 2, (side - ch) // 2), im)

    if side > 512:
        canvas = canvas.resize((512, 512), Image.LANCZOS)
    canvas.save(out_path, "PNG", optimize=True)
    print(f"{os.path.basename(path)} -> {out_path} {canvas.size}")


def main():
    in_dir, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    for name in sorted(os.listdir(in_dir)):
        if name.lower().endswith(".png"):
            process(os.path.join(in_dir, name), os.path.join(out_dir, name))


if __name__ == "__main__":
    main()
