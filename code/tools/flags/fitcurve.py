"""fitcurve.py -- a part of an official drawing as a `path` of the fewest curves that stays close to it (2026-12-12, the
user's: "an outline of the part from a large picture, curves fitted to it, close enough with the least"):

    python3 code/tools/flags/fitcurve.py OFFICIAL.svg --box x,y,w,h [--keep SELECTOR] [--tol 0.02] [--px 2400]

  - the drawing (only the elements whose tag text matches --keep, a regular expression: `id="w"`; all if not given) is
    rendered black on white at --px within --box (in its own units: the part's box -- the motif's [w:h]);
  - potrace fits curves to the outline, from tight to loose (its opttolerance and alphamax); each is drawn again and
    compared: the area the two differ in, as a share of the part's area;
  - the loosest one still under --tol (2 %) is printed -- `path "M ... Z" from 0,0 to W,H` in the box's units scaled to
    1000 on its longer side, whole numbers -- with its curves counted and its difference.
"""
import argparse, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image



def keep_only(svg, pattern):
    """the drawing with only the shapes whose tag matches (their groups kept: fills, transforms)"""
    if not pattern:
        return svg
    return re.sub(r"<(path|use|polygon|rect|circle|ellipse)\b[^>]*?/>",
                  lambda m: m.group(0) if re.search(pattern, m.group(0)) else "", svg)


def render(svg_text, box, px, out):
    x, y, w, h = box
    W, H = (px, round(px * h / w)) if w >= h else (round(px * w / h), px)
    s = re.sub(r'<svg\b[^>]*>', lambda m: re.sub(r'\b(width|height|viewBox)="[^"]*"', "", m.group(0))[:-1]
               + f' width="{W}" height="{H}" viewBox="{x} {y} {w} {h}">', svg_text, count=1)
    s = re.sub(r'fill="#[0-9a-fA-F]{3,6}"', 'fill="#000"', s)
    open(out + ".svg", "w").write(s)
    subprocess.run(["rsvg-convert", "-b", "white", out + ".svg", "-o", out + ".png"], check=True)
    return np.asarray(Image.open(out + ".png").convert("L")) < 128


def potrace(mask, alpha, opt, tmp):
    Image.fromarray(((~mask) * 255).astype(np.uint8)).convert("1").save(tmp + ".bmp")
    subprocess.run(["potrace", "-s", "-a", str(alpha), "-O", str(opt), "-t", "4", "-o", tmp + ".pt.svg", tmp + ".bmp"], check=True)
    t = open(tmp + ".pt.svg").read()
    tr = re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', t)
    tx, ty, sx, sy = map(float, tr.groups())
    d = " ".join(re.findall(r'<path d="([^"]*)"', t, re.S))
    return absolute(d, lambda x, y: (tx + sx * x, ty + sy * y))


def absolute(d, f):
    """potrace's path (m, l, c relative, M L C absolute, z) -> [subpaths of ('M'|'L'|'C', points)] through f"""
    toks = re.findall(r"[MmLlCcZz]|-?\d+(?:\.\d+)?", d)
    out, cur, i, cmd, x, y, sx, sy = [], None, 0, None, 0.0, 0.0, 0.0, 0.0
    while i < len(toks):
        t = toks[i]
        if t in "MmLlCcZz":
            cmd = t; i += 1
            if t in "Zz":
                out.append(cur); cur = None; x, y = sx, sy
            continue
        n = 6 if cmd in "Cc" else 2
        v = list(map(float, toks[i:i + n])); i += n
        rel = cmd.islower()
        pts = [(v[k] + (x if rel else 0), v[k + 1] + (y if rel else 0)) for k in range(0, n, 2)]
        if cmd in "Mm":
            if cur: out.append(cur)
            cur = [("M", [f(*pts[0])])]; x, y = pts[0]; sx, sy = x, y; cmd = "l" if rel else "L"
        else:
            cur.append(("C" if cmd in "Cc" else "L", [f(*p) for p in pts])); x, y = pts[-1]
    if cur: out.append(cur)
    return out


# ---- fewer curves: two neighbours refitted as one cubic (its ends and their tangents kept, the handles' lengths by least
# squares -- Schneider's way), the pair that fits best first, while the one stays within `tol` px of the two
def as_cubic(p0, c, pts):
    if c == "C": return [np.array(p0), np.array(pts[0]), np.array(pts[1]), np.array(pts[2])]
    a, b = np.array(p0), np.array(pts[0]); return [a, a + (b - a) / 3, a + 2 * (b - a) / 3, b]


def bez(q, t):
    t = t[:, None]; return (1 - t) ** 3 * q[0] + 3 * (1 - t) ** 2 * t * q[1] + 3 * (1 - t) * t ** 2 * q[2] + t ** 3 * q[3]


def unit(v):
    n = np.hypot(*v); return v / n if n > 1e-9 else v


def merge(q1, q2):
    """one cubic for two, and its largest distance from them"""
    t = np.linspace(0, 1, 16)
    P = np.vstack([bez(q1, t), bez(q2, t)[1:]])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = d / d[-1]
    p0, p3 = q1[0], q2[3]
    t1 = unit(q1[1] - q1[0]) if np.hypot(*(q1[1] - q1[0])) > 1e-6 else unit(q1[3] - q1[0])
    t2 = unit(q2[2] - q2[3]) if np.hypot(*(q2[2] - q2[3])) > 1e-6 else unit(q2[0] - q2[3])
    b0, b1, b2, b3 = (1 - u) ** 3, 3 * (1 - u) ** 2 * u, 3 * (1 - u) * u ** 2, u ** 3
    A1, A2 = b1[:, None] * t1, b2[:, None] * t2
    rhs = P - (b0 + b1)[:, None] * p0 - (b2 + b3)[:, None] * p3
    Mx = np.array([[np.sum(A1 * A1), np.sum(A1 * A2)], [np.sum(A1 * A2), np.sum(A2 * A2)]])
    try: a1, a2 = np.linalg.solve(Mx, [np.sum(A1 * rhs), np.sum(A2 * rhs)])
    except np.linalg.LinAlgError: return None, 1e9
    if a1 <= 0 or a2 <= 0: return None, 1e9
    q = [p0, p0 + a1 * t1, p3 + a2 * t2, p3]
    tt = np.linspace(0, 1, 200); Q = bez(q, tt)
    err = max(np.min(np.hypot(*(Q - p).T)) for p in P)
    return q, err


def simplify(subs, tol):
    out = []
    for sp in subs:
        p = sp[0][1][0]; segs = []
        for c, pts in sp[1:]:
            segs.append(as_cubic(p, c, pts)); p = pts[-1]
        while len(segs) > 2:
            cands = [(merge(segs[i], segs[(i + 1) % len(segs)]), i) for i in range(len(segs))]
            (q, e), i = min(cands, key=lambda x: x[0][1])
            if e > tol: break
            j = (i + 1) % len(segs)
            if j == 0: segs = [q] + segs[1:-1]
            else: segs[i:j + 1] = [q]
        out.append([("M", [tuple(segs[0][0])])] + [("C", [tuple(s[1]), tuple(s[2]), tuple(s[3])]) for s in segs])
    return out


def to_d(subs, k):
    """the path in the box's units scaled by k, whole numbers"""
    r = lambda p: f"{round(p[0] * k)},{round(p[1] * k)}"
    return "".join("".join(c + " ".join(r(p) for p in pts) + ("" if c == "M" else " ") for c, pts in sp).rstrip() + "Z" for sp in subs)


def curves(subs):
    return sum(1 for sp in subs for c, _ in sp if c != "M")


def fit_mask(M, tol=0.02, tries=(0, 1, 2, 3, 4, 6, 8, 11, 15, 20), quiet=False):
    """a black-on-white mask (True: the shape) -> (curves, the share of its area off, subpaths in its pixels) of the
    fewest curves within tol"""
    tmp = tempfile.mkdtemp()
    H, W = M.shape
    best = None
    base = potrace(M, 1.0, 0.2, os.path.join(tmp, "t"))
    for px_tol in tries:
        subs = simplify(base, px_tol) if px_tol else base
        d = to_d(subs, 1)
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><path fill="#000" d="{d}"/></svg>'
        ours = render(svg, (0, 0, W, H), max(W, H), os.path.join(tmp, "ours"))
        diff = (M ^ ours).sum() / M.sum()
        n = curves(subs)
        if not quiet: print(f"  within {px_tol} px: {n} curves, {100 * diff:.2f} % off", file=sys.stderr)
        if diff <= tol and (best is None or n < best[0]):
            best = (n, diff, subs)
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("svg"); ap.add_argument("--box", required=True); ap.add_argument("--keep", default="")
    ap.add_argument("--tol", type=float, default=0.02); ap.add_argument("--px", type=int, default=2400)
    a = ap.parse_args()
    box = tuple(map(float, a.box.split(",")))
    M = render(keep_only(open(a.svg).read(), a.keep), box, a.px, os.path.join(tempfile.mkdtemp(), "off"))
    H, W = M.shape
    k = 1000 / max(W, H)
    best = fit_mask(M, a.tol)
    if not best:
        sys.exit("none within the tolerance")
    n, diff, subs = best
    print(f"# {n} curves, {100 * diff:.2f} % of its area off", file=sys.stderr)
    print(f'path "{to_d(subs, k)}" from 0,0 to {round(W * k)},{round(H * k)}')


if __name__ == "__main__":
    main()
