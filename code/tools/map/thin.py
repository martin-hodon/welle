"""THINNING THAT KEEPS SHAPE (2026-12-10, docs/map-rebuild.md): what code/tools/map/lite.py and code/tools/map/small.py share --

    rank(ll, fixed, guard)                       discrete curve evolution on one line, on the sphere: each point's rank (km)
    keep_points(ll, height_km, fixed=, guard=)   the points ranked height_km or more: every copy a cut of one ranking
    snap(ll, step, t0)                           points onto a grid, each to the corner of its cell that keeps its turn
    uncross(lines, ks, full)                     the thinned lines made not to cross: the segments at a crossing get
                                                 their points back, again until none crosses
    near_points(lines, places, km)               the points of lines within km of places (cities by a border: kept)

RANKING (2026-12-10, the user's: it replaced Visvalingam-Whyatt): each point gets the detail, in km, at which it goes --
discrete curve evolution, on the globe, its relevance never below the error its going makes (rank()). The light files are
the cut at HEIGHT_KM, the small copies at their grid_km: one ranking, so a coarser copy keeps a subset of a finer one's
points, and any other size is one more cut. A TIP (a spit's end, a cape) turns sharply and so ranks high by itself.
What always stays: a line's ends, the four EXTREMES of every ring and line (its westmost, eastmost, southmost and
northmost points -- a small island keeps its extent), the points tools pass as fixed (a river's mouth on the coast, where
a river crosses a border, the border point nearest a city), and any point whose going would move a city to the other
side of the line (guard).

SNAPPING: rounding each point to its nearest grid node on its own makes the two sides of a strip narrower than a cell
fall on the same nodes -- the strip a line out and back, of no width, which is then cut (Hel, the Curonian Spit in the
small copies). Here a point whose turn (left or right, from its neighbour before to the one after) the rounding would
flip or flatten goes instead to the corner of its cell that keeps it, the nearest such: it moves within its cell, and the
strip keeps a cell's width.

CROSSING: each line thinned on its own may cross another (two lines 300 m apart, one thinned to a chord over the other).
Not mended afterwards by cutting -- prevented: every segment that crosses another (crosses: their insides meet at a point;
lines meeting at an end, or one ending on the other, do not) gets back the points it stood for, from the finer version,
and the new segments are looked at again. A crossing that is in the data itself (a river across a border) stops once both
segments are at their finest.
"""
import heapq, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo

KM_LAT = 110.57
R_KM = geo.R_KM


def rank(ll, fixed=None, guard=None, upto=math.inf):
    """DISCRETE CURVE EVOLUTION on one arc (longitude/latitude), measured on the sphere -> each point's RANK, in km: the
    detail at which it goes. Every simplification of the arc is a cut of the same ranking -- `rank >= km` the points kept
    at that detail -- so a coarser copy is always a subset of a finer one (code/tools/map/lite.py, code/tools/map/small.py).

    The point of least relevance goes first, its neighbours are measured again, till none is left to go (or the least
    is `upto` or more: the rest rank inf). A point's relevance (Latecki & Lakaemper's K = turn * l1 * l2 / (l1 + l2):
    the angle it turns by, times its two arms' lengths in harmonic mean -- about its height over the chord for a gentle
    bend, far more for a sharp one: a cape, a spit's end, a fjord's head) or, if more, the ERROR its going makes -- the
    farthest of all the arc's points between its neighbours from the chord that replaces them (on the globe: great-circle
    distance). A rank is never less than the one before it: a cut at `km` leaves nothing more than `km` off the line.
    Ranked inf: the ends, `fixed` points, and a point whose going would move a `guard` point (a city) to the line's
    other side -- in the spherical triangle it and its neighbours make -- while that holds. A closed arc keeps 4 points."""
    n = len(ll)
    r = np.full(n, np.inf)
    closed = n > 3 and ll[0, 0] == ll[-1, 0] and ll[0, 1] == ll[-1, 1]
    floor = 4 if closed else 2
    if n <= floor:
        return r
    X = geo.to_xyz(np.asarray(ll, float))
    T = X.tolist()
    G = geo.to_xyz(np.asarray(guard, float)) if guard is not None and len(guard) else None
    fx = np.zeros(n, bool) if fixed is None else np.asarray(fixed, bool)

    def blocked(a, v, b):                                  # (a guard point inside the triangle a v b: v must stay)
        A, V, B = X[a], X[v], X[b]
        reach = max(float(np.dot(A - V, A - V)), float(np.dot(B - V, B - V)))
        d = G - V
        near = np.einsum("ij,ij->i", d, d) <= reach
        if not near.any():
            return False
        P = G[near]
        s1, s2, s3 = P @ np.cross(A, V), P @ np.cross(V, B), P @ np.cross(B, A)
        if abs(float(np.dot(np.cross(A, V), B))) < 1e-18:  # (a, v, b on one great circle: no triangle)
            return False
        e = 1e-15
        return bool((((s1 >= -e) & (s2 >= -e) & (s3 >= -e)) | ((s1 <= e) & (s2 <= e) & (s3 <= e))).any())

    def measure(a, v, b):
        ax, ay, az = T[a]; vx, vy, vz = T[v]; bx, by, bz = T[b]
        ux, uy, uz = vx - ax, vy - ay, vz - az
        wx, wy, wz = bx - vx, by - vy, bz - vz
        l1 = math.sqrt(ux * ux + uy * uy + uz * uz); l2 = math.sqrt(wx * wx + wy * wy + wz * wz)
        if l1 < 1e-15 or l2 < 1e-15:
            return 0.0                                     # (a point on its neighbour: nothing)
        c = (ux * wx + uy * wy + uz * wz) / (l1 * l2)
        k = math.acos(max(-1.0, min(1.0, c))) * l1 * l2 / (l1 + l2)
        if b - a > 24:
            e = float(geo._seg_dist(X[a + 1:b], X[a], X[b]).max())
        else:                                              # (a few points: the same sums, one at a time -- numpy's call costs more)
            nx, ny, nz = ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx
            nn = math.sqrt(nx * nx + ny * ny + nz * nz)
            e = 0.0
            for px, py, pz in T[a + 1:b]:
                da = math.sqrt((px - ax) ** 2 + (py - ay) ** 2 + (pz - az) ** 2)
                if nn < 1e-14:
                    d = da
                else:
                    d = abs(px * nx + py * ny + pz * nz) / nn
                    # (beyond the segment's span: to the nearer end)
                    if (px * (ny * az - nz * ay) + py * (nz * ax - nx * az) + pz * (nx * ay - ny * ax)) < 0 or \
                       (px * (by * nz - bz * ny) + py * (bz * nx - bx * nz) + pz * (bx * ny - by * nx)) < 0:
                        d = min(da, math.sqrt((px - bx) ** 2 + (py - by) ** 2 + (pz - bz) ** 2))
                if d > e:
                    e = d
        return max(k, e) * R_KM

    prev, nxt = list(range(-1, n - 1)), list(range(1, n + 1))
    alive = np.ones(n, bool)
    cur, heap = {}, []
    for i in range(1, n - 1):
        if fx[i]:
            continue
        cur[i] = measure(i - 1, i, i + 1)
        heap.append((cur[i], i))
    heapq.heapify(heap)
    left, last = n, 0.0
    while heap and left > floor:
        p, i = heapq.heappop(heap)
        if not alive[i] or cur.get(i) != p:
            continue
        if p >= upto:
            break
        a, b = prev[i], nxt[i]
        if G is not None and blocked(a, i, b):
            cur[i] = None                                  # (stays -- till a neighbour's going changes its triangle)
            continue
        last = max(last, p)
        r[i] = last
        alive[i] = False; left -= 1
        nxt[a], prev[b] = b, a
        for j in (a, b):
            if 0 < j < n - 1 and alive[j] and not fx[j]:
                cur[j] = max(measure(prev[j], j, nxt[j]), last)
                heapq.heappush(heap, (cur[j], j))
    return r


def keep_points(ll, height_km, tri_km2=None, fixed=None, guard=None):
    """the points of one arc kept at `height_km` of detail (rank(), discrete curve evolution) -> their indices.
    tri_km2: no longer used (Visvalingam-Whyatt's triangle, till 2026-12-10)"""
    return np.flatnonzero(rank(ll, fixed, guard, upto=height_km) >= height_km)


def extremes(ll):
    """the indices of a line's or ring's westmost, eastmost, southmost and northmost points (fewer when they coincide)"""
    ll = np.asarray(ll, float)
    if not len(ll):
        return np.zeros(0, np.int64)
    return np.unique([int(np.argmin(ll[:, 0])), int(np.argmax(ll[:, 0])), int(np.argmin(ll[:, 1])), int(np.argmax(ll[:, 1]))])


def _turn(a, b, c):
    return np.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]))


def _back(a, b, c):
    """a -> b -> c straight back on itself (c on the line through a and b, behind b), or c on a"""
    ux, uy, vx, vy = b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]
    return (ux or uy) and (vx or vy) and ux * vy - uy * vx == 0 and ux * vx + uy * vy < 0


def snap(ll, step, t0, fixed=None, passes=4):
    """points (degrees) -> grid points (int64: (p - t0) / step rounded) such that no point's turn -- left or right, from
    the one before to the one after, all three snapped -- flips, nor becomes a step straight back (A B A): a point that
    would goes to another corner of its cell, the one that leaves fewest such turns around it, the nearest of those.
    `fixed` points and the ends are rounded plainly (another line has them)."""
    g = (np.asarray(ll, float) - t0) / step
    q = np.round(g).astype(np.int64)
    n = len(q)
    if n < 3:
        return q
    s = np.zeros(n, int)
    s[1:-1] = np.sign((g[1:-1, 0] - g[:-2, 0]) * (g[2:, 1] - g[1:-1, 1]) - (g[1:-1, 1] - g[:-2, 1]) * (g[2:, 0] - g[1:-1, 0]))
    def ok(i):
        if i <= 0 or i >= n - 1:
            return True
        a, b, c = q[i - 1], q[i], q[i + 1]
        if _back(a, b, c):
            return False
        t = _turn(a, b, c)
        return s[i] == 0 or t == s[i] or t == 0
    bad = [i for i in range(1, n - 1) if not ok(i)]
    for _ in range(passes):
        if not bad:
            break
        todo = sorted({j for i in bad for j in (i - 1, i, i + 1) if 0 < j < n - 1})
        changed = False
        for i in todo:
            if (fixed is not None and fixed[i]) or (ok(i - 1) and ok(i) and ok(i + 1)):
                continue
            here = q[i].copy()
            fx, fy = np.floor(g[i]).astype(np.int64)
            best, bk = here, None
            for cx in (fx, fx + 1):
                for cy in (fy, fy + 1):
                    q[i] = (cx, cy)
                    k = (sum(not ok(j) for j in (i - 1, i, i + 1)), (cx - g[i][0]) ** 2 + (cy - g[i][1]) ** 2)
                    if bk is None or k < bk:
                        best, bk = q[i].copy(), k
            q[i] = best
            changed |= bool((best != here).any())
        bad = [i for i in todo if not ok(i)]
        if not changed:
            break
    return q


def _segments(lines, ks):
    """every segment of the kept lines -> (shapely segments, their (line, place among its kept points))"""
    import shapely
    starts, ends, owner = [], [], []
    for i, (L, k) in enumerate(zip(lines, ks)):
        if L is None or k is None or len(k) < 2:
            continue
        P = L[k]
        starts.append(P[:-1]); ends.append(P[1:])
        owner.append(np.column_stack((np.full(len(k) - 1, i), np.arange(len(k) - 1))))
    if not starts:
        return None, np.zeros((0, 2), np.int64)
    A, B = np.vstack(starts).astype(float), np.vstack(ends).astype(float)
    return shapely.linestrings(np.stack((A, B), axis=1)), np.vstack(owner)


def crossings(lines, ks):
    """the pairs of kept segments that cross -> [((line, place), (line, place))]"""
    import shapely
    segs, own = _segments(lines, ks)
    if segs is None:
        return []
    tree = shapely.STRtree(segs)
    out = []
    for s in range(0, len(segs), 200_000):              # (a part at a time: a million segments)
        a, b = tree.query(segs[s:s + 200_000], predicate="crosses")
        a = a + s
        m = a < b
        out += [((int(own[x][0]), int(own[x][1])), (int(own[y][0]), int(own[y][1]))) for x, y in zip(a[m], b[m])]
    return out


def uncross(lines, ks, max_rounds=40, say=None, frozen=()):
    """lines: each line's points (its finest version: (n, 2), any units); ks: the indices kept of each (changed in place).
    Every kept segment that crosses another gets back its points, till none crosses or the crossing ones are at their
    finest; frozen: lines that keep what they have (another file's, already written) -> (rounds, points given back,
    crossings left -- in the data itself, or against a frozen line)"""
    given = 0
    left = []
    for r in range(max_rounds):
        xs = crossings(lines, ks)
        grow = {}
        left = []
        for x in xs:
            fine = True
            for (i, p) in x:
                if i in frozen:
                    continue
                k = ks[i]
                if k[p + 1] - k[p] > 1:
                    grow.setdefault(i, set()).add(p); fine = False
            if fine:
                left.append(x)
        if not grow:
            return r, given, left
        for i, ps in grow.items():
            k = ks[i]
            add = np.concatenate([np.arange(k[p] + 1, k[p + 1]) for p in ps])
            given += len(add)
            ks[i] = np.union1d(k, add)
        if say:
            say(f"  uncross round {r + 1}: {len(xs):,} crossings, {sum(len(v) for v in grow.values()):,} segments given back their points")
    return max_rounds, given, left


def near_points(lines, places, km, which=None):
    """{line: boolean mask of its points within km of any place} (lines, places in degrees; which: only these lines)"""
    from scipy.spatial import cKDTree
    if not len(places):
        return {}
    def xyz(ll):
        lon, lat = np.radians(ll[:, 0]), np.radians(ll[:, 1])
        return np.column_stack((np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)))
    tree = cKDTree(xyz(np.asarray(places, float)))
    r = 2 * np.sin(km / 6371.0 / 2)
    out = {}
    for i in (which if which is not None else range(len(lines))):
        L = lines[i]
        if L is None or not len(L):
            continue
        d, _ = tree.query(xyz(np.asarray(L, float)), distance_upper_bound=r)
        m = np.isfinite(d)
        if m.any():
            out[i] = m
    return out


def unsnap(g, q, keep=None, rounds=12, say=None, alive_out=None):
    """SNAPPING THAT DOES NOT CROSS: g: each line's points on the grid's scale (float, (p - t0) / step); q: the same
    rounded (int64, changed in place: a list). Where two segments of the rounded lines cross (the float lines did not),
    one of the four points involved moves to another corner of its cell -- or, none clearing it, is left out -- the first
    change whose two new segments cross nothing. The ends of a line (its nodes, shared) never move; keep: {line: mask}
    of points that stay. -> (crossings at the start, moved, left out, crossings left)"""
    import shapely
    first, moved, dropped = None, 0, 0
    alive = [np.ones(len(x), bool) for x in q]
    left = []
    for r in range(rounds):
        ks = [np.flatnonzero(a) for a in alive]
        segs, own = _segments(q, ks)
        if segs is None:
            break
        tree = shapely.STRtree(segs)
        a, b = tree.query(segs, predicate="crosses")
        m = a < b
        xs = list(zip(a[m].tolist(), b[m].tolist()))
        if first is None:
            first = len(xs)
        if not xs:
            left = []
            break
        seg_of = {}                                       # ((line, place) -> segment number)
        for s, (i, p) in enumerate(own.tolist()):
            seg_of[(i, p)] = s
        touched, fixed_n, left = set(), 0, []
        for x, y in xs:
            if x in touched or y in touched:
                continue
            done = False
            for s in (x, y):
                i, p = own[s]
                k = ks[i]
                for v in (p, p + 1):                      # (the segment's two points: places among the kept)
                    if v == 0 or v == len(k) - 1:
                        continue
                    j = k[v]
                    if keep is not None and i in keep and keep[i][j]:
                        continue
                    pa, pc = q[i][k[v - 1]], q[i][k[v + 1]]
                    rx, ry = np.round(g[i][j]).astype(np.int64)  # (the grid points round it: its cell's corners, or -- a point already
                    cands = sorted(((cx, cy) for cx in (rx - 1, rx, rx + 1) for cy in (ry - 1, ry, ry + 1) if (cx, cy) != tuple(q[i][j])),   #  on the grid -- its 8 neighbours)
                                   key=lambda c: (c[0] - g[i][j][0]) ** 2 + (c[1] - g[i][j][1]) ** 2)
                    closed = (q[i][k[0]] == q[i][k[-1]]).all()
                    for c in cands + ([None] if len(k) > (4 if closed else 2) else []):
                        if c is None:
                            new = [shapely.LineString([pa, pc])] if (pa != pc).any() else []
                        else:
                            c = np.array(c)
                            if (c == pa).all() or (c == pc).all():
                                continue
                            new = [shapely.LineString([pa, c]), shapely.LineString([c, pc])]
                        mine = {seg_of[(i, v - 1)], seg_of[(i, v)]}
                        bad = False
                        for L in new:
                            hit = [h for h in tree.query(L, predicate="crosses").tolist() if h not in mine]
                            if hit:
                                bad = True; break
                        if bad:
                            continue
                        if c is None:
                            alive[i][j] = False; dropped += 1
                        else:
                            q[i][j] = c; moved += 1
                        touched |= mine | {x, y}
                        done = True
                        break
                    if done: break
                if done: break
            if done:
                fixed_n += 1
            else:
                left.append((tuple(own[x]), tuple(own[y])))
        if say:
            say(f"  unsnap round {r + 1}: {len(xs):,} crossings, {fixed_n:,} cleared")
        if not fixed_n:
            break
    for i, a in enumerate(alive):
        if not a.all():
            q[i] = q[i][a]
    if alive_out is not None:                             # (which points stayed: a caller with more columns than these two)
        alive_out[:] = alive
    return first or 0, moved, dropped, left
