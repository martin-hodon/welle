"""Tajikistan's crown as parts: the traced outer and inner (white) edges of the official path give each piece's
centreline -- the inner edge pushed out by half the local rim thickness -- and the rim's width; key points only
(each segment's ends and middle), sharp corners marked, for `poly smooth ... outline w W`.

  python3 code/tools/flags/tjcrown.py     prints key points (flag shares) and widths
"""
import math, re

W, H = 8267.7, 4133.8
OUTER = "M3381.2,2456.5l207,309.3c352.6-93,717.4-93.1,1089.3-0.2l206.2-309.1c-178.8,83.5-312.3,53.6-344.9-119.2c-111.4,139.2-314.4,116.7-375.5-71.4v-248.7c10.2-73.4,117.1-73.4,145.3-18.4c21.3-268.8-361-271.3-351.3,0.1c30.4-55.1,136.2-55.1,146.3,18.3l1.2,248.7c-53.1,190.7-290.9,214.2-378.6,69.3C3707.3,2514.4,3526,2542.7,3381.2,2456.5z"
INNER = "M3603.6,2670.5c335.4-79.5,702.6-83.5,1049.7,0l89.8-112.6c-76,34.1-185.9-18.1-241.4-95.1c-93,60.5-305.7,28.2-368-84.4c-58.8,115-240.2,146.1-375.9,86.3c-46,59.8-143.9,107.3-231.7,93L3603.6,2670.5z"
CAPHOLE = "M4247.2,1921.3c-39.5-7.6-100.9,6.7-114.2,49c-20.6-42.1-82.3-56.7-113.5-48.6C4058.2,1811.4,4205.2,1806.4,4247.2,1921.3z"


def segs(d):
    """the path's segments as cubic control lists (lines as degenerate cubics)"""
    t = re.findall(r"[MmLlCcVvHhZz]|-?\d*\.?\d+", d)
    i, cur, start, out, cmd = 0, (0, 0), (0, 0), [], ""
    num = lambda: float(t[i])
    while i < len(t):
        if t[i].isalpha():
            cmd = t[i]; i += 1
            if cmd in "Zz":
                if cur != start: out.append([cur, cur, start, start])
                cur = start; continue
        if cmd in "Mm":
            x, y = float(t[i]), float(t[i + 1]); i += 2
            cur = (cur[0] + x, cur[1] + y) if cmd == "m" else (x, y); start = cur; cmd = "l" if cmd == "m" else "L"
        elif cmd in "Ll":
            x, y = float(t[i]), float(t[i + 1]); i += 2
            p = (cur[0] + x, cur[1] + y) if cmd == "l" else (x, y); out.append([cur, cur, p, p]); cur = p
        elif cmd in "Vv":
            y = float(t[i]); i += 1
            p = (cur[0], cur[1] + y) if cmd == "v" else (cur[0], y); out.append([cur, cur, p, p]); cur = p
        elif cmd in "Cc":
            v = [float(t[i + k]) for k in range(6)]; i += 6
            pts = [(cur[0] + v[k], cur[1] + v[k + 1]) if cmd == "c" else (v[k], v[k + 1]) for k in (0, 2, 4)]
            out.append([cur, *pts]); cur = pts[2]
    return out


def bez(s, u):
    a, b, c, d = s; v = 1 - u
    return tuple(v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u ** 3 * d[k] for k in (0, 1))


def sample(ss, n=60):
    return [bez(s, j / n) for s in ss for j in range(n)]


def dist_poly(p, poly):
    best = 1e18
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy or 1
        u = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L))
        best = min(best, math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy))
    return best


def mid_of(inner, outer_poly, sgn):
    """key points of the centreline: each inner segment's ends and middle pushed out by half the rim there"""
    out, widths = [], []
    for s in inner:
        for u in (0, 0.5):
            p = bez(s, u); q = bez(s, min(1, u + 0.01)) if u < 1 else p
            r = bez(s, max(0, u - 0.01))
            tx, ty = q[0] - r[0], q[1] - r[1]; L = math.hypot(tx, ty) or 1
            nx, ny = -ty / L * sgn, tx / L * sgn
            th = dist_poly(p, outer_poly)            # (rim thickness: to the outer edge)
            # (the outer edge straight out; at a cusp take the nearest)
            out.append((p[0] + nx * th / 2, p[1] + ny * th / 2, u == 0)); widths.append(th)
    return out, widths


def offset_keys(inner, w, sgn):
    """the centreline's key points: the inner edge offset by w/2 into the rim -- each segment's middle straight out, each corner along
    its bisector, mitred (w/2 over the cosine of half its turn), so a stroke w wide along it is the whole rim"""
    def tan(s, u):
        a, b = bez(s, max(0, u - 0.002)), bez(s, min(1, u + 0.002)); L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        return ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
    nrm = lambda t: (-t[1] * sgn, t[0] * sgn)
    out = []
    for k, s in enumerate(inner):
        n_in, n_out = nrm(tan(inner[k - 1], 0.998)), nrm(tan(s, 0.002))
        bx, by = n_in[0] + n_out[0], n_in[1] + n_out[1]; L = math.hypot(bx, by)
        if L < 1e-6: bx, by, c = n_out[0], n_out[1], 1
        else: bx, by = bx / L, by / L; c = max(0.35, bx * n_out[0] + by * n_out[1])
        p = s[0]; out.append((p[0] + bx * w / 2 / c, p[1] + by * w / 2 / c, True))
        for u in (1 / 3, 2 / 3):                                   # (thirds: a scallop's bowl kept)
            p = bez(s, u); n = nrm(tan(s, u)); out.append((p[0] + n[0] * w / 2, p[1] + n[1] * w / 2, False))
    return out


def side(inner):
    """which way is into the rim: the side where a point pushed off the edge falls outside the opening"""
    poly = sample(inner, 30); s = inner[0]; p = bez(s, 0.5); a, b = bez(s, 0.49), bez(s, 0.51)
    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = (-(b[1] - a[1]) / L, (b[0] - a[0]) / L); e = 5
    q = (p[0] + n[0] * e, p[1] + n[1] * e); k = False
    for i in range(len(poly)):
        (xi, yi), (xj, yj) = poly[i], poly[i - 1]
        if (yi > q[1]) != (yj > q[1]) and q[0] < (xj - xi) * (q[1] - yi) / (yj - yi) + xi: k = not k
    return -1 if k else 1


if __name__ == "__main__":
    outer = sample(segs(OUTER))
    for name, d in (("frame", INNER), ("cap", CAPHOLE)):
        sgn = side(segs(d)); pts, ws = mid_of(segs(d), outer, sgn)
        ws_sorted = sorted(ws); w = ws_sorted[len(ws) // 2]
        print(name, "rim width (of height): median %.4f  min %.4f  max %.4f" % (w / H, ws_sorted[0] / H, ws_sorted[-1] / H))
        print("  " + " ".join(("%.4f,%.4f" % (x / W, y / H)) + (" %.4f,%.4f" % (x / W, y / H) if c else "") for x, y, c in offset_keys(segs(d), w, sgn)))
