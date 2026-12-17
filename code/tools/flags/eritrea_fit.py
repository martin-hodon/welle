"""eritrea_fit.py -- the numbers of Eritrea's emblem, fitted to the official drawing part by part (2026-12-12, the user's:
"fit only the parts, then place and scale them to get the branches") -> code/tools/flags/eritrea.json, which
code/tools/flags/eritrea.py writes as the er-* components:

    python3 code/tools/flags/eritrea_fit.py [trefoil|branch|side|all] [--iters N]

THE PARTS, each fitted once:
  trefoil   the three-lobed leaf: one of the official ones (the lower left) cut off its stalk, its outline the fewest curves
            within 2 % (code/tools/flags/fitcurve.py), turned to point up, its base at its box's middle;
  half      the half-leaf of the wreath: two curves -- the bowed edge out, the near straight one back --, its base at its
            box's middle, its tip up: its ten handles fitted with the side (the official side is one outline: no half
            stands alone to cut out).
THE PLACING, each copy by its base (at), size and turn (rot), fitted by overlap (and the slits between the leaves):
  branch    the stalk (its points across at fixed heights, its width foot to top), six trefoils, each on a short stalk
            from a point of the main one -- one atop the stalk, five in turn right and left (mirrored on the left);
  side      7 pairs (a pair: the half turned out, the half mirrored turned in and smaller -- the same in every pair), the
            end leaf (two halves back to back), the stem through their bases and on past the crossing to its stub.
Each half is edged in the field's colour (EDGE of its size): the slits where one leaf lies over another.
"""
import argparse, json, math, os, random, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fitcurve

ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OFFICIAL = os.path.join(ROOT, "local/map/raw/flags_official/svg/ER.svg")
OUT = os.path.join(HERE, "eritrea.json")
BOX = (1775, 1900, 3650)        # (the emblem's box in the official's units)
N = 320                          # (the raster the placing is fitted on)
TMP = tempfile.mkdtemp()


def official(keep, px):
    s = open(OFFICIAL).read()
    body = re.search(keep, s).group(0)
    x, y, z = BOX
    open(f"{TMP}/o.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{px}" height="{px}" viewBox="{x} {y} {z} {z}"><g fill="#000">{body}</g></svg>')
    subprocess.run(["rsvg-convert", "-b", "white", f"{TMP}/o.svg", "-o", f"{TMP}/o.png"], check=True)
    return np.asarray(Image.open(f"{TMP}/o.png").convert("L")) < 128


SIDE_RE, BRANCH_RE = r'<path id="w"[^>]*/>', r'<path d="m3671[^"]*"/>'


# ---- geometry ------------------------------------------------------------------------------------------------------
def cubic(q, n=14):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 3 * q[0] + 3 * (1 - t) ** 2 * t * q[1] + 3 * (1 - t) * t ** 2 * q[2] + t ** 3 * q[3]


def path_pts(d):
    """our own absolute "M x,y C ... (L ...) Z" paths -> points (0..100), each subpath"""
    out = []
    for sp in re.findall(r"M[^MZ]*Z?", d):
        toks = re.findall(r"[MLC]|-?\d+(?:\.\d+)?", sp); i, cmd, cur, pts = 0, None, None, []
        while i < len(toks):
            if toks[i] in "MLC": cmd = toks[i]; i += 1; continue
            n = 6 if cmd == "C" else 2; v = np.array(list(map(float, toks[i:i + n]))).reshape(-1, 2); i += n
            if cmd == "M": cur = v[0]; pts.append(cur[None])
            elif cmd == "L": pts.append(v); cur = v[-1]
            else: pts.append(cubic(np.vstack([cur, v]))[1:]); cur = v[-1]
        out.append(np.vstack(pts))
    return out


def place(pts, at, size, rot=0.0, flip=False, skew=0.0):
    q = (pts - 0.5) * (np.array(size) if isinstance(size, tuple) else size)   # (size w,h: its width and length apart)
    if skew: q = np.stack([q[:, 0], q[:, 1] + math.tan(math.radians(skew)) * q[:, 0]], 1)   # (as flags.js: skewY before flip, rot)
    if flip: q = q * [-1, 1]
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)
    return np.stack([q[:, 0] * c - q[:, 1] * s, q[:, 0] * s + q[:, 1] * c], 1) + np.array(at)


def catmull(P, n=8):
    P = np.array(P, float); P2 = np.vstack([P[0], P, P[-1]]); out = []
    for i in range(1, len(P2) - 2):
        p0, p1, p2, p3 = P2[i - 1], P2[i], P2[i + 1], P2[i + 2]
        out.append(cubic(np.array([p1, p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6, p2]), n)[:-1])
    out.append(P[-1:]); return np.vstack(out)


def raster(items):
    """items: (polygon, fill 1|0, edge width[, clip polygon]) -- drawn in order; with a clip only what lies inside it"""
    im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im)
    clips = {}
    for it in items:
        poly, fill, e = it[:3]
        if len(it) > 3 and it[3] is not None:
            k = id(it[3])
            if k not in clips:
                c = Image.new("L", (N, N), 0); ImageDraw.Draw(c).polygon([tuple(v) for v in it[3] * N], fill=255); clips[k] = c
            t = Image.new("L", (N, N), 0); ImageDraw.Draw(t).polygon([tuple(v) for v in poly * N], fill=255)
            im.paste(255, mask=Image.fromarray(np.minimum(np.asarray(t), np.asarray(clips[k])))); continue
        xy = [tuple(v) for v in poly * N]
        if fill == "line":                                 # (an open line of the field's colour, e wide: a slit)
            d.line(xy, fill=0, width=max(1, round(e * N)), joint="curve"); continue
        if len(xy) < 3: continue
        d.polygon(xy, fill=255 if fill else 0)
        if e > 0: d.line(xy + [xy[0]], fill=0, width=max(1, round(e * N)), joint="curve")
    return np.asarray(im) > 0


def stroke(P, w0, w1=None):
    """a polyline of width w0 (to w1) as a polygon"""
    w1 = w0 if w1 is None else w1; P = np.asarray(P); n = len(P); L, R = [], []
    for i in range(n):
        a, b = P[max(0, i - 1)], P[min(n - 1, i + 1)]; d = b - a; d = d / (np.hypot(*d) or 1)
        nn = np.array([-d[1], d[0]]) * (w0 + (w1 - w0) * i / max(1, n - 1)) / 2
        L.append(P[i] + nn); R.append(P[i] - nn)
    return np.array(L + R[::-1])


def grow(m, r):
    o = m.copy(); H, W = m.shape
    for s in range(1, r + 1):
        o[s:] |= m[:-s]; o[:-s] |= m[s:]
    m2 = o.copy()
    for s in range(1, r + 1):
        o[:, s:] |= m2[:, :-s]; o[:, :-s] |= m2[:, s:]
    return o


def shrink(m, r): return ~grow(~m, r)
def slits(m): return grow(shrink(grow(m, 5), 5) & ~m, 2)


class Score:
    def __init__(self, T, slit_w):
        self.T, self.w, self.ts = T, slit_w, slits(T)

    def __call__(self, m):
        v = (m & self.T).sum() / (m | self.T).sum()
        if self.w:
            s = slits(m); v += self.w * (s & self.ts).sum() / max(1, (s | self.ts).sum())
        return v


def anneal(P, steps, items_of, score, iters, seed=1, penalty=lambda P: 0):
    """random search, one number at a time, the steps shrinking"""
    rnd = random.Random(seed); keys = [k for k in P if k in steps]
    best = score(raster(items_of(P))) - penalty(P)
    for it in range(iters):
        k = rnd.choice(keys); Q = dict(P)
        Q[k] = P[k] + rnd.gauss(0, steps[k] * (1.2 - it / iters))
        if k in LIMIT: Q[k] = min(LIMIT[k][1], max(LIMIT[k][0], Q[k]))
        v = score(raster(items_of(Q))) - penalty(Q)
        if v > best: P, best = Q, v
    return P, best


# ---- the trefoil: cut out, fitted, turned up ------------------------------------------------------------------------
L2_BASE, L2_AT, L2_R = (0.398, 0.598), (0.31, 0.50), 0.17


def fit_trefoil():
    px = 1600; M = official(BRANCH_RE, px)
    yy, xx = np.mgrid[0:px, 0:px] / px
    B, C = np.array(L2_BASE), np.array(L2_AT)
    ax = (C - B) / np.hypot(*(C - B))
    cut = M & ((xx - C[0]) ** 2 + (yy - C[1]) ** 2 < L2_R ** 2) & ((xx - B[0]) * ax[0] + (yy - B[1]) * ax[1] > 0)
    seed = np.zeros_like(cut); seed[int(C[1] * px), int(C[0] * px)] = True   # (the leaf alone: what joins its middle)
    while True:
        nxt = grow(seed, 3) & cut
        if (nxt == seed).all(): break
        seed = nxt
    cut = seed
    Image.fromarray((~cut * 255).astype(np.uint8)).save(os.path.join(ROOT, "temp/er2/trefoil_cut.png"))
    ys, xs = np.nonzero(cut); x0, y0 = xs.min() - 4, ys.min() - 4
    sub = cut[y0:ys.max() + 5, x0:xs.max() + 5]
    n, diff, subs = fitcurve.fit_mask(sub, 0.02, quiet=True)
    print(f"trefoil: {n} curves, {100 * diff:.2f} % off")
    P = [np.array(p) for sp in subs for _, pts in sp for p in pts]
    pts = np.array([[(p[0] + x0) / px, (p[1] + y0) / px] for p in P])
    # (its frame: the base at the middle, the axis from the base to its area's middle up, its far point 48 away)
    cy, cx = np.nonzero(sub); mid = np.array([(cx.mean() + x0) / px, (cy.mean() + y0) / px])
    a = mid - B; ang = math.atan2(a[0], -a[1])
    far = max(np.hypot(*(q - B)) for q in pts)
    k = 48 / far
    def frame(p):
        q = (np.array([(p[0] + x0) / px, (p[1] + y0) / px]) - B) * k
        c, s = math.cos(-ang), math.sin(-ang)
        return (50 + q[0] * c - q[1] * s, 50 + q[0] * s + q[1] * c)
    d = ""
    for sp in subs:
        for c, pts_ in sp:
            d += c + " ".join(f"{x:.1f},{y:.1f}" for x, y in (frame(p) for p in pts_)) + ("" if c == "M" else " ")
        d = d.rstrip() + "Z"
    return {"path": d, "rot": math.degrees(ang), "scale": 2 * far / 0.96}


# ---- the branch -----------------------------------------------------------------------------------------------------
STALK_Y = [0.985, 0.86, 0.75, 0.64, 0.53, 0.43, 0.34, 0.25, 0.165]
LEAVES0 = [  # (base, rot, size, flip, the stalk's height it leaves from) -- top, R1, L1, R2, L2, R3
    ((0.51, 0.165), -5, 0.25, 0, None), ((0.585, 0.295), 45, 0.25, 1, 0.33), ((0.455, 0.355), -45, 0.27, 0, 0.385),
    ((0.55, 0.485), 43, 0.27, 1, 0.49), ((0.398, 0.598), -42, 0.3, 0, 0.665), ((0.57, 0.655), 40, 0.3, 1, 0.71)]


SPRIG0 = dict(g_x=54, g_y=71, g_w=5.2)   # (the trefoil's own short stalk, in its box: from its base (50,50) to g_x,g_y,
                                         #  g_w wide -- the same on all six, the user's: "they are combined the same way")


def sprig(P):
    """the trefoil's stalk, in its 0..1 box"""
    g = {k: P.get(k, v) for k, v in SPRIG0.items()}
    return stroke([(0.5, 0.5), (g["g_x"] / 100, g["g_y"] / 100)], g["g_w"] / 100)


def branch0(tre):
    P = {"w0": 0.035, "w1": 0.018, **SPRIG0}
    for i, x in enumerate([0.505, 0.505, 0.49, 0.465, 0.47, 0.5, 0.535, 0.54, 0.51]): P[f"s{i}"] = x
    for i, (b, r, z, f, y) in enumerate(LEAVES0):
        P.update({f"x{i}": b[0], f"y{i}": b[1], f"r{i}": r, f"z{i}": z, f"f{i}": f})
        if y is not None: P[f"a{i}"] = y
    return P


def branch_items(P, T):
    ys = STALK_Y[:-1]
    stalk = [(P[f"s{i}"], y) for i, y in enumerate(ys)] + [(P["x0"], P["y0"])]
    sx = lambda y: float(np.interp(-y, [-v for v in STALK_Y], [p[0] for p in stalk]))
    items = [(stroke(catmull(stalk), P["w0"], P["w1"]), 1, 0)]
    for i in range(6):
        for poly in T + [sprig(P)]:
            items.append((place(poly, (P[f"x{i}"], P[f"y{i}"]), P[f"z{i}"], P[f"r{i}"], P[f"f{i}"] > 0.5), 1, 0))
    return items


def branch_steps(P):
    st = {"w0": 0.004, "w1": 0.003, "g_x": 1.5, "g_y": 1.5, "g_w": 0.4}
    for k in P:
        if k[0] == "s": st[k] = 0.01
        elif k[0] in "xy": st[k] = 0.01
        elif k[0] == "r": st[k] = 5
        elif k[0] == "z": st[k] = 0.02
    return st


# ---- the side ------------------------------------------------------------------------------------------------------


def half_path(P):
    """half a leaf in its pins frame: its tip at the box's top left (0,0), the two points where it leaves the stalk at the
    bottom left (0,100) and bottom right (100,100) -- the bowed edge from the first to the tip (handles q1 q2), the back
    from the tip to the second (q3 q4), the base along the stalk"""
    q = lambda j: f"{P[f'h_q{j}x']:.1f},{P[f'h_q{j}y']:.1f}"
    return f"M0,100 C{q(1)} {q(2)} 0,0 C{q(3)} {q(4)} 100,100 Z"


def end_leaf(P):
    """the end leaf: the general `leaf` (its shape fitted to Cyprus's olive leaves, code/tools/flags/cyprus.json) from its
    base to its tip, t_w wide (of its length), skewed t_k -- as `@leaf from BASE to TIP w W skew K`"""
    from cyprus_fit import leaf_path, leaf_frame, pin                   # (here: cyprus_fit imports this module)
    L = json.load(open(os.path.join(ROOT, "code/tools/flags/cyprus.json")))["P"]
    return pin(path_pts(leaf_path(L))[0] / 100, *leaf_frame((P["enx"], P["eny"]), (P["etx"], P["ety"]), P["t_w"], P["t_k"]))


MIN_OPEN = 28                    # (a pair's two halves at least so many degrees apart: the official's open ~30-35)


def opening(P, i):
    n = (P["cx"], P["cy"]) if i == 0 else (P[f"nx{i}"], P[f"ny{i}"])
    a = lambda t: math.degrees(math.atan2(t[0] - n[0], -(t[1] - n[1])))
    return a((P[f"ix{i}"], P[f"iy{i}"])) - a((P[f"ox{i}"], P[f"oy{i}"]))


DRIFT = 1.0                      # (the points read off the drawing: each move from them costs so much a unit)


def side_penalty(P):
    read = side0()
    drift = sum(abs(P[k] - read[k]) for k in read if re.match(r"(n|o|i)[xy]\d|en[xy]|et[xy]", k))
    return sum(max(0, MIN_OPEN - opening(P, i)) for i in range(len(PAIRS0))) * 0.01 + DRIFT * drift


# (each pair: its base N, the outer half's tip O, the inner half's tip I -- read off the official drawing, then fitted;
#  the end leaf: its base and tip)
PAIRS0 = [((0.5, 0.905), (0.065, 0.75), (0.245, 0.648)), ((0.25, 0.79), (0.012, 0.535), (0.195, 0.52)),
          ((0.135, 0.64), (0.03, 0.35), (0.18, 0.40)), ((0.10, 0.47), (0.098, 0.188), (0.208, 0.29)),
          ((0.115, 0.33), (0.195, 0.092), (0.26, 0.205)), ((0.18, 0.20), (0.325, 0.022), (0.34, 0.135)),
          ((0.267, 0.12), (0.415, 0.013), (0.445, 0.066))]
END0 = ((0.367, 0.07), (0.472, 0.026))
# (read off the official drawing: each slit runs from a leaf's tip on the outline down to the base of the pair above --
#  a pair's base where its two slits end, its tips where the next pair's slits start; the first pair from the crossing)


def side0():
    P = dict(**HALF0, t_w=0.3, t_k=0,
             cx=0.5, cy=0.905, ex=0.6, ey=0.985, sw=0.026)
    for i, (n, o, t) in enumerate(PAIRS0):
        P.update({f"nx{i}": n[0], f"ny{i}": n[1], f"ox{i}": o[0], f"oy{i}": o[1], f"ix{i}": t[0], f"iy{i}": t[1]})
    P.update(enx=END0[0][0], eny=END0[0][1], etx=END0[1][0], ety=END0[1][1])
    return P


# (the outer and the inner half: the one leaf, each pinned by three points -- its tip (long: the share of the way to the
#  tip point read; the user's, 2026-12-12: the inner one short of it, the outer one up to it or past) and the two points
#  where it leaves the stalk, b1 and b2 of its length along the stalk from the pair's node -- fitted, h_o* and h_i*)
HALF0 = {'h_q1x': -77.96, 'h_q1y': 65.05, 'h_q2x': -109.02, 'h_q2y': 23.08, 'h_q3x': -62.99, 'h_q3y': 26.0, 'h_q4x': 212.22, 'h_q4y': 83.46, 'h_ob1': 0.0, 'h_ob2': 0.084, 'h_ib1': 0.0, 'h_ib2': 0.282, 'h_ol': 1.0, 'h_il': 0.95, 'h_ob3': -0.15, 'h_ib3': 0.115}


def half_pins(P, i, flip):
    """(tip, base1, base2) of pair i's outer (flip: inner) half"""
    n = len(PAIRS0)
    node = lambda j: np.array((P["cx"], P["cy"])) if j == 0 else np.array((P[f"nx{j}"], P[f"ny{j}"]))
    N = node(i); nx = node(i + 1) if i + 1 < n else np.array((P["enx"], P["eny"]))
    u = (nx - N) / np.hypot(*(nx - N)); s = "i" if flip else "o"
    R = np.array((P[f"{s}x{i}"], P[f"{s}y{i}"])); L = np.hypot(*(R - N))
    perp = np.array([u[1], -u[0]])                                   # (b3: the second point a little off the stem's line, + to its left)
    return N + (R - N) * P[f"h_{s}l"], N + u * L * P[f"h_{s}b1"], N + (u * P[f"h_{s}b2"] + perp * P.get(f"h_{s}b3", 0)) * L


def pin(pts, T, B1, B2):
    """box points (0..1) onto the pins: top left -> T, bottom left -> B1, bottom right -> B2 (as flags.js's pins)"""
    return T + pts[:, :1] * (B2 - B1) + pts[:, 1:] * (B1 - T)


def side_layout(P):
    """[(tip, base1, base2, flip)]: the pairs' halves from the foot up, each pair over the one below"""
    return [(*half_pins(P, i, f), f) for i in range(len(PAIRS0)) for f in (False, True)]


def side_stem(P):
    return [(P["ex"], P["ey"]), (P["cx"], P["cy"])] + [(P[f"nx{i}"], P[f"ny{i}"]) for i in range(1, len(PAIRS0))] + [(P["enx"], P["eny"])]


def side_regions(P):
    """(outside, inside) of the stem: the stem from the crossing to the end leaf's base, on past it, closed round the
    one side or the other -- each half kept to its own side (within)"""
    st = catmull([(P["cx"], P["cy"])] + [(P[f"nx{i}"], P[f"ny{i}"]) for i in range(1, len(PAIRS0))] + [(P["enx"], P["eny"])], 3)
    d = st[-1] - st[-2]; d = d / np.hypot(*d); ext = st[-1] + d * 0.6
    out = np.vstack([st, [ext, (-0.5, -0.5), (-0.5, 1.5), (st[0][0], 1.5)]])
    inn = np.vstack([st, [ext, (1.5, -0.5), (1.5, 1.5), (st[0][0], 1.5)]])
    return out, inn


def side_items(P):
    H = path_pts(half_path(P))[0] / 100
    items = [(stroke(catmull(side_stem(P)), P["sw"]), 1, 0)]
    out, inn = side_regions(P)
    for T, B1, B2, f in side_layout(P):
        items.append((pin(H, T, B1, B2), 1, 0, inn if f else out))
    b = (P["enx"], P["eny"])                               # (the end leaf, unpaired: a third shape)
    items.append((end_leaf(P), 1, 0))
    return items


LIMIT = dict(h_ol=(1.0, 1.12), h_il=(0.82, 0.97), h_ob1=(-0.1, 0.1), h_ib1=(-0.1, 0.1), h_ob2=(0.02, 0.5), h_ib2=(0.02, 0.5), h_ob3=(-0.15, 0.15), h_ib3=(-0.15, 0.15), t_w=(0.1, 0.8), t_k=(-30, 30))


def side_steps(P):
    st = {k: 2 for k in P if k[:2] in ("h_", "t_")}
    st["t_w"] = 0.02
    st.update(h_ol=0.01, h_il=0.01, h_ob1=0.005, h_ib1=0.005, h_ob2=0.01, h_ib2=0.01, h_ob3=0.01, h_ib3=0.01)   # (the handles h_q*: 2 a step)
    st.update(cy=0.01, ex=0.01, ey=0.01)   # (the stem's width: 0.026, the official's stub)
    st.update({k: 0.012 for k in P if re.match(r"(n|o|i|e)[xy]\d|en[xy]|et[xy]", k) and k not in ("nx0", "ny0")})
    return st


def show(T, m, out):
    img = np.zeros((N, N, 3), np.uint8) + 40
    img[T & ~m] = (220, 40, 40); img[m & ~T] = (40, 200, 60); img[T & m] = (240, 210, 60)
    os.makedirs(os.path.dirname(out), exist_ok=True); Image.fromarray(img).resize((640, 640)).save(out)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("what", nargs="?", default="all"); ap.add_argument("--iters", type=int, default=6000)
    ap.add_argument("--fresh", action="store_true"); ap.add_argument("--seeds", type=int, default=1)
    ap.add_argument("--shapes", action="store_true", help="the side: only the leaves' shapes (their places as read)")
    a = ap.parse_args()
    J = json.load(open(OUT)) if os.path.exists(OUT) else {}
    if a.what in ("trefoil", "all"):
        J["trefoil"] = fit_trefoil()
    if a.what in ("branch", "all"):
        T = [p / 100 for p in path_pts(J["trefoil"]["path"])]
        Tm = official(BRANCH_RE, N); P = J.get("branch") or branch0(J["trefoil"])
        P = {k: v for k, v in {**SPRIG0, **P}.items() if not (k[0] == "a" and k[1:].isdigit()) and k != "lw"}
        P, v = anneal(P, branch_steps(P), lambda Q: branch_items(Q, T), Score(Tm, 0.3), a.iters)
        J["branch"] = P; print(f"branch: {v:.3f}"); show(Tm, raster(branch_items(P, T)), os.path.join(ROOT, "temp/er2/branch_fit.png"))
    if a.what in ("side", "all"):
        Tm = official(SIDE_RE, N); P0 = side0() if a.fresh or "h_q1x" not in J.get("side", {}) else {"t_w": 0.3, "t_k": 0, **HALF0, **{k: v for k, v in J["side"].items() if not re.match(r"h_(tx|w1|k|d1|d2|bw|ow|iw|ok|ik|ol|il)$|t_(w1|w2|bw)$", k)}}
        st = {k: (v / 3 if re.match(r"(n|o|i|e)[xy]", k) else v) for k, v in side_steps(P0).items()}   # (small moves)
        if a.shapes: st = {k: v for k, v in st.items() if k[:2] in ("h_", "t_")}
        runs = [anneal(dict(P0), st, side_items, Score(Tm, 1.0), a.iters, seed=k + 1, penalty=side_penalty) for k in range(a.seeds)]
        print("  runs:", " ".join(f"{v:.3f}" for _, v in runs))
        P, v = max(runs, key=lambda r: r[1])
        J["side"] = P; print(f"side: {v:.3f}"); show(Tm, raster(side_items(P)), os.path.join(ROOT, "temp/er2/side_fit.png"))
    json.dump(J, open(OUT, "w"), indent=1)


if __name__ == "__main__":
    main()
