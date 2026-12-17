#!/usr/bin/env python3
"""Cyprus's olive branches fitted to the official drawing (local/map/raw/flags_official/svg/CY.svg), of parts.

The left branch (the right one is it mirrored about the flag's middle): four nodes from the crossing up, each with
three leaves -- one below, one in the middle along the branch, one above -- and between the nodes six berries, one
above and one below each gap; the stem's end runs down across the middle, crossing the other branch's.

Parts: one general `leaf` (symmetric, a pointed tip, a blunt base -- shared with Eritrea's end leaf), placed by
`from BASE to TIP w WIDTH` (skew for a lopsided one); berries `oval`; the stem's end a tapered `line smooth`.

Every blob of the official left branch is read: a leaf's base and tip (the ends of its long axis -- the narrower end
the tip), its width; a berry's middle, axes, turn. The leaf shape is then fitted to all twelve at once, each leaf's
points refined with it. Writes code/tools/flags/cyprus.json; code/tools/flags/cyprus.py writes the definitions.

  python3 code/tools/flags/cyprus_fit.py [--iters N]
"""
import argparse, json, math, os, random, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from eritrea_fit import path_pts, catmull, stroke
from fitcurve import fit_mask, to_d

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
SVG = os.path.join(ROOT, "local/map/raw/flags_official/svg/CY.svg")
OUT = os.path.join(ROOT, "code/tools/flags/cyprus.json")
TMP = os.path.join(ROOT, "temp/cy")
BOX = (300, 500, 600, 240)          # (the wreath's box on the 1200 x 800 flag: x, y, w, h -- centred on the middle)
S = 2.5                             # (raster pixels a flag unit)
W, H = int(BOX[2] * S), int(BOX[3] * S)


def official():
    s = open(SVG).read()
    a = re.search(r'<path id="a"[^>]*/>', s).group(0).replace("#4d5b2d", "#000")
    x, y, w, h = BOX
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="{x} {y} {w} {h}">{a}'
           f'<use href="#a" transform="matrix(-1 0 0 1 1200 0)"/></svg>')
    os.makedirs(TMP, exist_ok=True); p = os.path.join(TMP, "off.svg"); open(p, "w").write(svg)
    subprocess.run(["rsvg-convert", "-b", "white", p, "-o", p[:-3] + "png"], check=True)
    return np.asarray(Image.open(p[:-3] + "png").convert("L")) < 128


def blobs(M):
    """the connected pieces of the left half (and the crossing, which reaches over the middle)"""
    im = Image.fromarray((M * 255).astype(np.uint8)); out = []
    left = M.copy(); left[:, W // 2 + 40:] = False
    while left.any():
        ys, xs = np.nonzero(left); seed = (int(xs[0]), int(ys[0]))
        t = im.copy(); ImageDraw.floodfill(t, seed, 128)
        b = np.asarray(t) == 128; im.paste(0, mask=Image.fromarray((b * 255).astype(np.uint8)))
        left &= ~b
        if b.sum() > 30: out.append(b)
    return out


def to_flag(px, py): return BOX[0] + px / S, BOX[1] + py / S


def read_blob(b):
    ys, xs = np.nonzero(b); P = np.stack([xs, ys], 1).astype(float) / S + BOX[:2]
    c = P.mean(0); Q = P - c; ev, V = np.linalg.eigh(np.cov(Q.T)); ax = V[:, 1]; per = V[:, 0]
    t = Q @ ax; u = Q @ per
    lo, hi = t.min(), t.max(); L = hi - lo
    width = u.max() - u.min()
    near = lambda m: np.ptp(u[m]) if m.sum() > 3 else 0
    wlo, whi = near(t < lo + 0.15 * L), near(t > hi - 0.15 * L)
    a, z = c + ax * lo, c + ax * hi
    base, tip = (a, z) if wlo > whi else (z, a)
    return dict(c=c, L=L, width=width, ratio=L / max(width, 1e-6), base=base, tip=tip, ax=ax,
                ang=math.degrees(math.atan2(ax[1], ax[0])), area=len(P), x0=P[:, 0].min(), x1=P[:, 0].max())


# ---- the leaf: symmetric, its tip at (50, 0), its base at the bottom, l_bw each way of the middle; each side a cubic
#      from the base corner to the tip, its handles l_w1 out at y = 100 - l_h1, l_w2 out at y = l_h2 ------------------
LEAF0 = dict(l_bw=8.0, l_w1=48.0, l_h1=35.0, l_w2=30.0, l_h2=20.0)


def leaf_path(P):
    g = lambda k: P["l_" + k]; f = lambda x, y: f"{x:.1f},{y:.1f}"
    return (f"M{f(50 - g('bw'), 100)} C{f(50 - g('w1'), 100 - g('h1'))} {f(50 - g('w2'), g('h2'))} {f(50, 0)} "
            f"C{f(50 + g('w2'), g('h2'))} {f(50 + g('w1'), 100 - g('h1'))} {f(50 + g('bw'), 100)} Z")


def leaf_frame(base, tip, w, skew=0.0):
    """the pins a `from base to tip w w skew k` placement means (as flags.js): the box's top left, bottom left, bottom
    right -- its bottom middle on the base, its top middle on the tip, w times its length wide, its left side shifted
    tan(skew) * half its width toward the tip"""
    base, tip = np.asarray(base, float), np.asarray(tip, float)
    d = tip - base; L = np.hypot(*d); dh = d / L; r = np.array([-dh[1], dh[0]])
    half = w * L / 2; s = math.tan(math.radians(skew)) * half
    TL = tip - r * half + dh * s; BL = base - r * half + dh * s; BR = base + r * half - dh * s
    return TL, BL, BR


def pin(pts, T, B1, B2): return T + pts[:, :1] * (B2 - B1) + pts[:, 1:] * (B1 - T)


def ellipse(c, a, b, ang, n=40):
    t = np.linspace(0, 2 * math.pi, n, endpoint=False); ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    x, y = a * np.cos(t), b * np.sin(t)
    return np.stack([c[0] + x * ca - y * sa, c[1] + x * sa + y * ca], 1)


def items(P, nleaf, nberry):
    shape = path_pts(leaf_path(P))[0] / 100; out = []
    for i in range(nleaf):
        out.append(pin(shape, *leaf_frame((P[f"bx{i}"], P[f"by{i}"]), (P[f"tx{i}"], P[f"ty{i}"]), P[f"w{i}"], P.get(f"k{i}", 0))))
    for j in range(nberry):
        out.append(ellipse((P[f"ex{j}"], P[f"ey{j}"]), P[f"ea{j}"], P[f"eb{j}"], P[f"er{j}"]))
    return out


CROSS = None                        # (the crossing's mask: drawn whole, traced, not mirrored)


def raster(polys):
    im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im)
    if CROSS is not None: im.paste(255, mask=Image.fromarray((CROSS * 255).astype(np.uint8)))
    for p in polys:
        q = (np.asarray(p) - BOX[:2]) * S
        d.polygon([tuple(v) for v in q], fill=255)
        q[:, 0] = W - q[:, 0]; d.polygon([tuple(v) for v in q], fill=255)      # (the right branch: the left mirrored)
    return np.asarray(im) > 0


def iou(A, B): return (A & B).sum() / max(1, (A | B).sum())


def anneal(P, steps, score, iters, seed=1, limit={}):
    rnd = random.Random(seed); keys = list(steps); best = score(P)
    for it in range(iters):
        k = rnd.choice(keys); Q = dict(P); Q[k] = P[k] + rnd.gauss(0, steps[k] * (1.2 - it / iters))
        if k in limit: Q[k] = min(limit[k][1], max(limit[k][0], Q[k]))
        v = score(Q)
        if v > best: P, best = Q, v
    return P, best


def show(T, m, path):
    img = np.zeros((H, W, 3), np.uint8) + 40
    img[T & ~m] = (220, 40, 40); img[m & ~T] = (40, 200, 60); img[T & m] = (240, 210, 60)
    Image.fromarray(img).save(path)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--iters", type=int, default=6000); ap.add_argument("--fresh", action="store_true")
    a = ap.parse_args()
    M = official(); B = blobs(M); R = [read_blob(b) for b in B]
    si = max(range(len(R)), key=lambda i: R[i]["x1"]); stem = R[si]                               # (the piece reaching over the middle)
    leaves = sorted([r for r in R if r is not stem and r["ratio"] > 1.8], key=lambda r: -r["c"][0])
    berries = sorted([r for r in R if r is not stem and r["ratio"] <= 1.8], key=lambda r: -r["c"][0])
    print(f"{len(leaves)} leaves, {len(berries)} berries, stem {stem['area']} px")
    J = json.load(open(OUT)) if os.path.exists(OUT) and not a.fresh else {}
    P = dict(J.get("P") or {})
    if not P:
        P.update(LEAF0)
        for i, r in enumerate(leaves):
            P.update({f"bx{i}": r["base"][0], f"by{i}": r["base"][1], f"tx{i}": r["tip"][0], f"ty{i}": r["tip"][1],
                      f"w{i}": 1 / r["ratio"] * 1.1, f"k{i}": 0.0})
        for j, r in enumerate(berries):
            P.update({f"ex{j}": r["c"][0], f"ey{j}": r["c"][1], f"ea{j}": r["L"] / 2, f"eb{j}": r["width"] / 2, f"er{j}": r["ang"]})
    P = {k: v for k, v in P.items() if not re.match(r"s[xyw]\d", k)}
    global CROSS
    CROSS = B[si]                                                      # (the crossing: both stems' ends, one piece -- traced with the fewest curves)
    n, diff, subs = fit_mask(CROSS, tol=0.03, quiet=True)
    cross = to_d(subs, 1); print(f"crossing: {n} curves, {100 * diff:.1f} % off")
    nl, nb = len(leaves), len(berries)
    score = lambda Q: iou(raster(items(Q, nl, nb)), M)
    print(f"start {score(P):.4f}")
    steps = {k: (1.5 if k[:2] in ("l_",) else 0.6 if re.match(r"[bts][xy]\d", k) else 0.02 if re.match(r"w\d", k)
                 else 2 if re.match(r"(k|er)\d", k) else 0.3 if re.match(r"e[xyab]\d", k) else 0) for k in P}
    steps = {k: v for k, v in steps.items() if v}
    limit = dict(l_bw=(0, 30), l_w1=(5, 80), l_w2=(2, 70), l_h1=(5, 70), l_h2=(2, 60), **{f"k{i}": (-30, 30) for i in range(nl)})
    P, v = anneal(P, steps, score, a.iters, 1, limit)
    print(f"fit {v:.4f}  leaf {({k: round(P[k], 1) for k in LEAF0})}")
    json.dump(dict(P=P, nleaf=nl, nberry=nb, cross=cross, px=[W, H]), open(OUT, "w"), indent=1)
    show(M, raster(items(P, nl, nb)), os.path.join(TMP, "fit.png"))


if __name__ == "__main__":
    main()
