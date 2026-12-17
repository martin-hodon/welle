#!/usr/bin/env python3
"""branchfit.py -- a branch of an official drawing read as parts (2026-12-13, the user's: "reusing leaves to make
branches ... build with simple parts and common logic instead of tracing every leaf or color"):

  - the branch's group is drawn in colour; its leaves are the patches of the leaf colours (their thin midribs bridged),
    its stem the patches of the stem colour, its fruits those of the fruit colours;
  - a leaf: its long axis -- the end nearer the stem its base, the other its tip -- and its width; light or dark by the
    colour most of it is;
  - all the leaves turned base down, tip up, scaled to one length and one width, and laid over each other: the leaf
    SHAPE -- the share of them covering each point, more than half kept, made symmetric -- fitted with the fewest curves;
  - a fruit: its middle and size (a berry) or its axis (an acorn: cup end to tip);
  - the stem: its middle line, a few points, and its width.

Writes code/tools/flags/branch-NAME.json: the shape's path (its box 0..100, base at the bottom middle, tip at the top) and
ratio, each leaf (base, tip, w, dark), fruits, the stem -- in the drawing's units. code/tools/flags/sanmarino.py writes the
definitions.

  python3 code/tools/flags/branchfit.py OFFICIAL.svg GROUP NAME --leaf #658d5c,#466343 --stem #a48253 --fruit #f1bf31,#d99f31
"""
import argparse, json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from layers import part_svg, render, hexrgb
from eritrea_fit import grow, shrink
from fitcurve import fit_mask, to_d

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
K = 8                                                                 # (pixels a unit of the drawing)


def components(M, min_px=30):
    """the connected patches of a mask (4-connected), largest first"""
    im = Image.fromarray((M * 255).astype(np.uint8)); left = M.copy(); out = []
    while left.any():
        ys, xs = np.nonzero(left); seed = (int(xs[0]), int(ys[0]))
        t = im.copy(); ImageDraw.floodfill(t, seed, 128); b = np.asarray(t) == 128
        im.paste(0, mask=Image.fromarray((b * 255).astype(np.uint8))); left &= ~b
        if b.sum() >= min_px: out.append(b)
    return sorted(out, key=lambda b: -b.sum())


def walk(b, step=2, n=9):
    """a long patch's middle line: from its farthest end (two sweeps out from any pixel), points at even steps of the
    way along it -- each the middle of the pixels that far along"""
    from collections import deque
    sm = b[::step, ::step]; H, W = sm.shape
    def sweep(y0, x0):
        D = np.full(sm.shape, -1, int); D[y0, x0] = 0; q = deque([(y0, x0)])
        while q:
            y, x = q.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                v, u = y + dy, x + dx
                if 0 <= v < H and 0 <= u < W and sm[v, u] and D[v, u] < 0: D[v, u] = D[y, x] + 1; q.append((v, u))
        return D
    ys, xs = np.nonzero(sm); D = sweep(ys[0], xs[0]); e = np.unravel_index(np.argmax(D), D.shape); D = sweep(*e)
    far = D.max(); pts = []
    for i in range(n):
        lo, hi = far * i / n, far * (i + 1) / n
        m = (D >= lo) & (D <= hi) & sm
        if m.any(): yy, xx = np.nonzero(m); pts.append((xx.mean() * step, yy.mean() * step))
    return pts, far * step


def axis(b):
    ys, xs = np.nonzero(b); P = np.stack([xs, ys], 1).astype(float)
    c = P.mean(0); Q = P - c; ev, V = np.linalg.eigh(np.cov(Q.T)); ax = V[:, 1]
    t = Q @ ax; u = Q @ V[:, 0]
    return c, ax, V[:, 0], t, u, P


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("svg"); ap.add_argument("gid"); ap.add_argument("name")
    ap.add_argument("--leaf", required=True); ap.add_argument("--stem", required=True); ap.add_argument("--fruit", default="")
    ap.add_argument("--close", type=int, default=3, help="pixels: a leaf's midrib bridged")
    ap.add_argument("--tol", type=float, default=0.02)
    ap.add_argument("--mirror", action="store_true", help="the shape made symmetric: its more lobed half and that half mirrored (an oak leaf)")
    a = ap.parse_args()
    s = open(a.svg).read(); svg = part_svg(s, a.gid, [])
    vb = [0, 0, float(re.search(r'width="([\d.]+)', s).group(1)), float(re.search(r'height="([\d.]+)', s).group(1))]
    work = os.path.join(ROOT, "temp/branch"); os.makedirs(work, exist_ok=True)
    A = render(svg, vb, int(vb[2] * 2), int(vb[3] * 2), os.path.join(work, a.name + "-all"))[..., 3] > 8
    ys, xs = np.nonzero(A); pad = 2
    box = (xs.min() / 2 - pad, ys.min() / 2 - pad, (xs.max() - xs.min()) / 2 + 2 * pad, (ys.max() - ys.min()) / 2 + 2 * pad)
    W, H = int(box[2] * K), int(box[3] * K)
    tmp = os.path.join(work, a.name + "-part")
    I = render(svg, box, W, H, tmp)
    sil = I[..., 3] > 127
    pal = sorted({c.lower() for c in re.findall(r'(?:fill|stroke)="(#[0-9a-fA-F]{3,6})"', svg)} | {"#000"})
    P = np.array([hexrgb(c) for c in pal], float)
    rgb = I[..., :3] * (I[..., 3:] / 255) + 255 * (1 - I[..., 3:] / 255)
    near = np.argmin(((rgb[:, :, None, :] - P[None, None]) ** 2).sum(-1), -1)
    is_ = lambda cols: np.isin(near, [pal.index(c.lower()) for c in cols.split(",") if c.lower() in pal]) & sil
    leafc = a.leaf.split(","); L = is_(a.leaf); S = is_(a.stem); Fm = is_(a.fruit) if a.fruit else np.zeros_like(L)
    to = lambda p: (box[0] + p[0] / K, box[1] + p[1] / K)              # (pixels -> the drawing's units)

    # ---- the leaves: patches of the leaf colours, midribs bridged (closed by a few pixels, but each patch kept to its own)
    Lc = shrink(grow(L, a.close), a.close) & sil & ~S & ~Fm
    stem_pts = np.stack(np.nonzero(S)[::-1], 1).astype(float) if S.any() else None
    leaves = []
    per = [shrink(grow(is_(c), a.close), a.close) & sil & ~S & ~Fm for c in leafc]   # (each leaf colour by itself: a light leaf over a dark one stays two)
    for b in [b for m in per for b in components(m, 400)]:
        c, ax, pe, t, u, Pp = axis(b)
        lo, hi = t.min(), t.max(); e1, e2 = c + ax * lo, c + ax * hi
        rib = shrink(grow(b, 6), 6) & ~L & sil                          # (its midrib: the black inside it -- it starts at the base)
        if rib.sum() > 20:
            rc = np.stack(np.nonzero(rib)[::-1], 1).mean(0)
            base, tip = (e1, e2) if np.hypot(*(rc - e1)) < np.hypot(*(rc - e2)) else (e2, e1)
        elif stem_pts is not None:
            d = lambda e: np.min(np.hypot(*(stem_pts - e).T))
            base, tip = (e1, e2) if d(e1) < d(e2) else (e2, e1)
        else: base, tip = e1, e2
        Lg = hi - lo; wd = u.max() - u.min()
        dark = float(np.mean(near[b] == pal.index(leafc[1].lower()))) if len(leafc) > 1 and leafc[1].lower() in pal else 0
        if wd / Lg < 0.2: continue                                      # (a sliver -- a bit of stem -- not a leaf)
        leaves.append(dict(b=b, full=b | rib, base=base, tip=tip, L=Lg, w=wd / Lg, dark=dark))   # (full: with its midrib)
    print(f"{len(leaves)} leaves", file=sys.stderr)

    # ---- the shape: every leaf turned base down, tip up, one length and width; the most typical one (the best overlap
    #      with all the others) is the shape -- one leaf, reused (an average washes out an oak leaf's lobes)
    N = 200; norm = []
    for lf in leaves:
        ys, xs = np.nonzero(lf["full"]); Q = np.stack([xs, ys], 1).astype(float)
        d = lf["tip"] - lf["base"]; Lg = np.hypot(*d); dh = d / Lg; r = np.array([-dh[1], dh[0]])
        along = (Q - lf["base"]) @ dh / Lg; across = (Q - lf["base"]) @ r / (lf["w"] * Lg)
        X = np.clip(((across + 0.5) * (N - 1)).astype(int), 0, N - 1); Y = np.clip(((1 - along) * (N - 1)).astype(int), 0, N - 1)
        m = np.zeros((N, N), bool); m[Y, X] = True; norm.append(shrink(grow(m, 2), 2))
    iou = lambda a_, b_: (a_ & b_).sum() / max(1, (a_ | b_).sum())
    score = [np.mean([max(iou(m, o), iou(m[:, ::-1], o)) for o in norm]) for m in norm]
    best = int(np.argmax(score)); shape = norm[best]
    if a.mirror:                                                      # (the half with the longer edge -- its lobes -- and its mirror image)
        edge = shape & ~shrink(shape, 1); h = N // 2
        left, right = edge[:, :h].sum(), edge[:, h:].sum()
        half = shape[:, :h] if left > right else shape[:, h:][:, ::-1]
        shape = np.concatenate([half, half[:, ::-1]], 1)
    print(f"shape: leaf {best}, mean overlap {score[best]:.2f}", file=sys.stderr)
    n, diff, subs = fit_mask(shape, tol=a.tol, quiet=True) or fit_mask(shape, tol=1.0, tries=(0,), quiet=True)
    d = to_d(subs, 100 / N)                                           # (its box 0..100)
    ys, xs = np.nonzero(shape); wfrac = (xs.max() - xs.min() + 1) / N   # (the shape's width, of its box's)
    for lf, m in zip(leaves, norm): lf["flip"] = bool(iou(m[:, ::-1], shape) > iou(m, shape))   # (a leaf the shape's mirror image)
    print(f"shape: {n} curves, {100 * diff:.1f} % off", file=sys.stderr)

    # ---- the fruits and the stem
    fruits = []
    for b in components(Fm, 60):
        c, ax, pe, t, u, Pp = axis(b)
        fruits.append(dict(c=to(c), r=float(np.sqrt(b.sum() / math.pi)) / K, ax=[float(v) for v in ax], L=float(np.ptp(t)) / K, w=float(np.ptp(u)) / K))
    stems, cups = [], []
    for b in components(S, 200):
        c = np.stack(np.nonzero(b)[::-1], 1).mean(0); cu = to(c)        # (a patch of the stem's colour by a fruit: its cup -- an acorn's)
        if any(np.hypot(cu[0] - f["c"][0], cu[1] - f["c"][1]) < 2.2 * f["r"] for f in fruits): cups.append(cu); continue
        P_, Lg = walk(b); pts = [to(p) for p in P_]
        stems.append(dict(pts=pts, w=float(b.sum() / max(1, Lg)) / K, area=int(b.sum())))
    # (the stem's pieces -- most of it hidden under the leaves -- chained into one: from the largest, the nearest piece
    #  whose end lies within GAP of either end joined on, in its order, until none is near; the rest stay twigs)
    GAP = 70
    if stems:
        stems.sort(key=lambda q: -q["area"]); main = stems.pop(0); chain = list(main["pts"]); area = main["area"]; wsum = main["w"] * main["area"]
        while True:
            best = None
            for i, q in enumerate(stems):
                for end in (0, 1):
                    for side in (0, -1):
                        a_ = chain[side]; b_ = q["pts"][0 if end == 0 else -1]; g = math.hypot(a_[0] - b_[0], a_[1] - b_[1])
                        if g < GAP and (best is None or g < best[0]): best = (g, i, end, side)
            if best is None: break
            g, i, end, side = best; q = stems.pop(i); seg = q["pts"] if end == 0 else q["pts"][::-1]
            chain = (chain + seg) if side == -1 else (seg[::-1] + chain); area += q["area"]; wsum += q["w"] * q["area"]
        stems = [dict(pts=chain, w=wsum / area, area=area)] + stems

    # ---- a picture to check: leaves in green (dark ones darker), their axes, fruits, stems
    dbg = np.zeros((H, W, 3), np.uint8) + 30
    for lf in leaves: dbg[lf["b"]] = (60, 200, 90) if lf["dark"] < 0.5 else (30, 110, 50)
    dbg[S] = (160, 110, 60); dbg[Fm] = (240, 190, 50)
    im = Image.fromarray(dbg); dr = ImageDraw.Draw(im)
    for lf in leaves:
        dr.line([tuple(lf["base"]), tuple(lf["tip"])], fill=(255, 255, 255), width=2); dr.ellipse([*(lf["base"] - 5), *(lf["base"] + 5)], fill=(255, 0, 0))
    os.makedirs(os.path.join(ROOT, "temp/branch"), exist_ok=True); im.save(os.path.join(ROOT, f"temp/branch/{a.name}.png"))
    Image.fromarray((shape * 255).astype(np.uint8)).save(os.path.join(ROOT, f"temp/branch/{a.name}-shape.png"))

    out = dict(box=box, shape=dict(d=d, curves=n, diff=diff, wfrac=wfrac),
               leaves=[dict(base=to(lf["base"]), tip=to(lf["tip"]), L=lf["L"] / K, w=lf["w"], dark=lf["dark"], flip=lf["flip"]) for lf in leaves],
               fruits=fruits, cups=cups, stems=stems)
    json.dump(out, open(os.path.join(ROOT, f"code/tools/flags/branch-{a.name}.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
