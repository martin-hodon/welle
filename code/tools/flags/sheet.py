#!/usr/bin/env python3
"""sheet.py -- many flags, ours over the official, in a grid of labelled cells (temp/flags/sheet-N.png), to choose
what to rebuild:   python3 code/tools/flags/sheet.py CODE ... [--cols 6] [--h 110] [--name sheet]"""
import argparse, os, subprocess
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); import sys; sys.path.insert(0, HERE)
from pair import ROOT, OUT, OFFICIAL, JS, png

a = argparse.ArgumentParser(); a.add_argument("codes", nargs="+"); a.add_argument("--cols", type=int, default=6); a.add_argument("--h", type=int, default=110)
a.add_argument("--name", default="sheet"); a.add_argument("--per", type=int, default=36); a = a.parse_args()
os.makedirs(OUT, exist_ok=True)
subprocess.run(["node", "-e", JS, ROOT, OUT, *a.codes], check=True)
cells = []
for c in a.codes:
    mine = os.path.join(OUT, c + ".ours.svg")
    if not os.path.exists(mine): continue
    ims = [png(mine, a.h, os.path.join(OUT, c + ".ours.png"))]
    off = os.path.join(OFFICIAL, c + ".svg")
    if os.path.exists(off):
        try: ims.append(png(off, a.h, os.path.join(OUT, c + ".official.png")))
        except subprocess.CalledProcessError: pass
    W = max(i.width for i in ims); cell = Image.new("RGB", (W, a.h * 2 + 16), "white")
    for k, i in enumerate(ims): cell.paste(i, (0, 14 + k * (a.h + 2)))
    ImageDraw.Draw(cell).text((2, 1), c, fill="black"); cells.append(cell)
for p in range(0, len(cells), a.per):
    part = cells[p:p + a.per]; cw = max(c.width for c in part); ch = part[0].height
    rows = (len(part) + a.cols - 1) // a.cols; sheet = Image.new("RGB", (a.cols * (cw + 8), rows * (ch + 8)), "#888")
    for i, c in enumerate(part): sheet.paste(c, ((i % a.cols) * (cw + 8), (i // a.cols) * (ch + 8)))
    path = os.path.join(OUT, f"{a.name}-{p // a.per}.png"); sheet.save(path); print(path)
