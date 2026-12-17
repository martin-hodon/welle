#!/usr/bin/env python3
"""an official flag's region, gridded in its own SVG units: to read key points off it.
  python3 code/tools/flags/gridshot.py CODE x0,y0,x1,y1 [--step 10] [--px 2] -> temp/flags/CODE-grid.png"""
import argparse, os, re, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
a = argparse.ArgumentParser(); a.add_argument("code"); a.add_argument("box"); a.add_argument("--step", type=float, default=10); a.add_argument("--px", type=float, default=2)
a = a.parse_args()
svg = os.path.join(ROOT, "local/map/raw/flags_official/svg", a.code + ".svg"); s = open(svg).read()
vb = re.search(r'viewBox="([^"]+)"', s)
if vb: vx, vy, vw, vh = [float(v) for v in vb.group(1).replace(",", " ").split()]
else: vx = vy = 0.0; vw, vh = [float(re.sub(r"[a-z]+$", "", re.search(rf'<svg[^>]*\b{k}="([^"]+)"', s).group(1))) for k in ("width", "height")]
x0, y0, x1, y1 = [float(v) for v in a.box.split(",")]
out = os.path.join(ROOT, "temp/flags"); os.makedirs(out, exist_ok=True)
W = int(vw * a.px); full = os.path.join(out, a.code + "-full.png")
subprocess.run(["rsvg-convert", "-w", str(W), svg, "-o", full], check=True)
k = W / vw; X0, Y0 = int((x0 - vx) * k), int((y0 - vy) * k); X1, Y1 = int((x1 - vx) * k), int((y1 - vy) * k)
draw = []
import math
gx = math.ceil(x0 / a.step) * a.step
while gx <= x1:
    X = (gx - vx) * k - X0; major = abs(gx / (a.step * 5) - round(gx / (a.step * 5))) < 1e-6
    draw += ["-stroke", "#ff00ff" if major else "#00b0ff80", "-draw", f"line {X},0 {X},{Y1 - Y0}"]
    if major: draw += ["-fill", "#ff00ff", "-stroke", "none", "-pointsize", "11", "-draw", f"text {X + 2},11 '{gx:g}'"]
    gx += a.step
gy = math.ceil(y0 / a.step) * a.step
while gy <= y1:
    Y = (gy - vy) * k - Y0; major = abs(gy / (a.step * 5) - round(gy / (a.step * 5))) < 1e-6
    draw += ["-stroke", "#ff00ff" if major else "#00b0ff80", "-draw", f"line 0,{Y} {X1 - X0},{Y}"]
    if major: draw += ["-fill", "#ff00ff", "-stroke", "none", "-pointsize", "11", "-draw", f"text 2,{Y - 2} '{gy:g}'"]
    gy += a.step
dst = os.path.join(out, a.code + "-grid.png")
subprocess.run(["magick", full, "-crop", f"{X1 - X0}x{Y1 - Y0}+{X0}+{Y0}", "+repage", *draw, dst], check=True)
os.remove(full); print(dst)
