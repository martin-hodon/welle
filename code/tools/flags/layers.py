#!/usr/bin/env python3
"""layers.py -- a coloured part of an official drawing as `path` layers of the fewest curves (2026-12-13, for San
Marino's arms: crown, cartouche, tower, plume, branches, scroll).

A part is a group of the official SVG (by id; other groups taken out with --drop). It is rendered in colour, every
pixel set to the nearest of the drawing's own colours, and traced colour by colour with fitcurve.fit_mask:

  - first its whole silhouette in black (the outlines: black wherever no colour covers it),
  - then each other colour over it, largest first,

each the fewest curves within --tol of its area. The layers go in components of at most 4800 characters (the library's
cap is 5000): NAME-1, NAME-2 ..., and NAME stacks them -- `[h:w] + @NAME-1 + @NAME-2 ...` -- in its own box, the
part's bounding box in the drawing's units (printed, to place it).

  python3 code/tools/flags/layers.py OFFICIAL.svg GROUP_ID NAME [--drop ID,ID] [--tol 0.03] [--px 1200] [--desc TEXT]
"""
import argparse, json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from fitcurve import fit_mask, potrace, to_d, curves

CAP = 4800


def group_span(s, gid):
    """(start, end) of the element with that id: a <g> with its children, or a single shape"""
    i = s.index(f'id="{gid}"'); i = s.rindex("<", 0, i)
    tag = re.match(r"<(\w+)", s[i:]).group(1)
    if tag != "g":
        return i, s.index(">", i) + 1
    d = 0
    for m in re.finditer(r"<(/?)g\b[^>]*?(/?)>", s[i:]):
        if m.group(2): continue
        d += -1 if m.group(1) else 1
        if d == 0: return i, i + m.end()


def part_svg(s, gid, drop):
    """the drawing with only the group gid drawn (its ids still defined for <use>), less the dropped ids"""
    a, b = group_span(s, gid); g = s[a:b]
    for d in drop:
        if f'id="{d}"' in g:
            x, y = group_span(g, d); g = g[:x] + g[y:]
        g = re.sub(r'<use\b[^>]*href="#' + re.escape(d) + r'"[^>]*/>', "", g)
    head = re.match(r"[\s\S]*?<svg\b[^>]*>", s).group(0)
    defs = "".join(re.findall(r"<defs\b[\s\S]*?</defs>", s))
    return head + defs + g + "</svg>"


def render(svg, box, W, H, out):
    x, y, w, h = box
    t = re.sub(r"<svg\b[^>]*>", lambda m: re.sub(r'\b(width|height|viewBox)="[^"]*"', "", m.group(0))[:-1]
               + f' width="{W}" height="{H}" viewBox="{x} {y} {w} {h}">', svg, count=1)
    open(out + ".svg", "w").write(t)
    subprocess.run(["rsvg-convert", out + ".svg", "-o", out + ".png"], check=True)
    return np.asarray(Image.open(out + ".png").convert("RGBA")).astype(float)


def hexrgb(c):
    c = c.lstrip("#"); c = "".join(ch * 2 for ch in c) if len(c) == 3 else c
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def split_d(d, cap):
    """a path's data in pieces of at most cap characters, cut between its outlines -- each hole kept with the outline
    round it (its box inside that outline's: filled nonzero, a hole alone would be filled)"""
    subs = re.findall(r"M[^M]*", d); groups = []
    def bbox(sp):
        v = list(map(float, re.findall(r"-?\d+(?:\.\d+)?", sp))); xs, ys = v[0::2], v[1::2]
        return min(xs), min(ys), max(xs), max(ys)
    for sp in subs:
        b = bbox(sp)
        if groups and (lambda o: o[0] <= b[0] and o[1] <= b[1] and b[2] <= o[2] and b[3] <= o[3])(groups[-1][0]):
            groups[-1][1].append(sp)
        else: groups.append([b, [sp]])
    out, cur = [], ""
    for _, g in groups:
        t = "".join(g)
        if cur and len(cur) + len(t) > cap: out.append(cur); cur = ""
        cur += t
    return out + ([cur] if cur else [])


def trace(M, tol):
    r = fit_mask(M, tol=tol, quiet=True)
    if r is None:                                                # (none within tol -- thin slivers: the fewest curves
        best = fit_mask(M, tol=1.0, tries=(0,), quiet=True)    #  within 1.3 times the tightest's difference)
        r = fit_mask(M, tol=best[1] * 1.3 + 0.01, quiet=True) or best
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("svg"); ap.add_argument("gid"); ap.add_argument("name")
    ap.add_argument("--drop", default=""); ap.add_argument("--tol", type=float, default=0.03)
    ap.add_argument("--px", type=int, default=1200); ap.add_argument("--desc", default="")
    ap.add_argument("--front", default="", help="colours whose layers go in NAME-front, to draw over other parts (San Marino's hills over the towers' feet)")
    ap.add_argument("--min", type=int, default=12, help="a colour's patches under so many pixels left out")
    a = ap.parse_args()
    s = open(a.svg).read(); tmp = tempfile.mkdtemp()
    svg = part_svg(s, a.gid, [d for d in a.drop.split(",") if d])
    vb = [float(v) for v in re.search(r'viewBox="([^"]*)"', s).group(1).split()] if "viewBox" in s[:500] else \
        [0, 0, float(re.search(r'width="([\d.]+)', s).group(1)), float(re.search(r'height="([\d.]+)', s).group(1))]
    k = 4                                                        # (the bounding box: rendered whole, k pixels a unit)
    A = render(svg, vb, int(vb[2] * k), int(vb[3] * k), os.path.join(tmp, "all"))[..., 3] > 8
    ys, xs = np.nonzero(A); pad = 1.0
    box = (vb[0] + xs.min() / k - pad, vb[1] + ys.min() / k - pad, (xs.max() - xs.min()) / k + 2 * pad, (ys.max() - ys.min()) / k + 2 * pad)
    W, H = (a.px, round(a.px * box[3] / box[2])) if box[2] >= box[3] else (round(a.px * box[2] / box[3]), a.px)
    I = render(svg, box, W, H, os.path.join(tmp, "part"))
    sil = I[..., 3] > 127
    pal = sorted({c.lower() for c in re.findall(r'(?:fill|stroke)="(#[0-9a-fA-F]{3,6})"', svg)} | {"#000", "#fff"})
    P = np.array([hexrgb(c) for c in pal], float)
    rgb = I[..., :3] * (I[..., 3:] / 255) + 255 * (1 - I[..., 3:] / 255)
    near = np.argmin(((rgb[:, :, None, :] - P[None, None]) ** 2).sum(-1), -1)
    layers = []
    n, diff, subs = trace(sil, a.tol); layers.append(("black", to_d(subs, 1), n, diff, sil.sum()))
    order = sorted(((c, (near == i) & sil) for i, c in enumerate(pal) if hexrgb(c) != (0, 0, 0)), key=lambda t: -t[1].sum())
    for c, M in order:
        if M.sum() < a.min: continue
        n, diff, subs = trace(M, a.tol); layers.append((c, to_d(subs, 1), n, diff, M.sum()))
    ratio = H / W
    head = lambda nm, d: f"{nm} {d}: [{ratio:.4f}:1]"
    front = {c.lower() for c in a.front.split(",") if c}
    fl = [l for l in layers if l[0] in front]; layers = [l for l in layers if l[0] not in front]
    if fl:
        print(head(f"{a.name}-front", f"{a.desc}, the layers drawn over the parts set on it")
              + "\n" + "\n".join(f'    + {c} path "{d}" from 0,0 to {W},{H}' for c, d, *_ in fl))
    comps, cur, k = [], [], 1
    for c, d, n, diff, area in layers:
        for dd in split_d(d, CAP - 60):                              # (a layer too long for one definition: in pieces)
            piece = f'{c} path "{dd}" from 0,0 to {W},{H}'
            if cur and sum(len(x) for x in cur) + len(piece) > CAP:
                comps.append(cur); cur = []
            cur.append(piece)
        print(f"  {c}: {n} curves, {100 * diff:.1f} % off, {area} px", file=sys.stderr)
    comps.append(cur)
    out = []
    if len(comps) == 1:
        out.append(head(a.name, a.desc) + "\n" + "\n".join("    + " + p for p in comps[0]))
    else:
        for i, c in enumerate(comps, 1):
            out.append(head(f"{a.name}-{i}", f"{a.desc}, layers {i} of {len(comps)}") + "\n" + "\n".join("    + " + p for p in c))
        out.append(head(a.name, a.desc) + "\n" + "\n".join(f"    + @{a.name}-{i}" for i in range(1, len(comps) + 1)))
    print("\n".join(out))
    print(json.dumps(dict(name=a.name, box=[round(v, 3) for v in box], px=[W, H])), file=sys.stderr)


if __name__ == "__main__":
    main()
