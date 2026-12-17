"""STAGE -- TIES (2026-12-10, docs/map-rebuild.md): the political lines and the lakes made to meet the rivers exactly,
after code/tools/map/rivernet.py (which ties the mouths into the coast) and code/tools/map/riverlevels.py:

    code/tools/map/capped.sh local/venv/bin/python code/tools/map/borders.py [--dry]

1. LAKE MOUTHS: a river's end within LAKE_KM of a lake's shore (and not inside the lake further than that) is put on
   the shore and the shore takes that point -- as the coast takes the sea mouths -- so thinning keeps it (lite.py keeps
   every river end fixed) and the river meets the shore in every copy.
2. BORDERS ON RIVERS: a border (a country's or a state's, local/map/full/world.topo.json) that follows a river -- its
   points within ON_RIVER_KM of the river for MIN_ON_KM or more, in the river's order -- takes the river's own points
   for that stretch (the two ends of the stretch put into the river where the border joins and leaves it). One line
   then, stored once: generated/map/rivers.txt "uses world" and takes those stretches from it (code/tools/map/lite.py share()),
   and no copy can show the border a little off its river, on the wrong bank or crossing it.
   A stretch is left as it was when the new line would cross another line of the world, cross itself, or put a city
   (data/map/cities.*.csv) within CITY_KM of the border on the other side.
Writes both files back in place (local/map/full/world.topo.json, rivers.topo.json); --dry only counts.
"""
import os, sys, json, time, collections
import numpy as np, shapely

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
WORLD = os.path.join(ROOT, "local/map/full/world.topo.json")
RIVERS = os.path.join(ROOT, "local/map/full/rivers.topo.json")
ON_RIVER_KM = 0.6
MIN_ON_KM = 3.0
LAKE_KM = 0.5
CITY_KM = 10.0
KM_DEG = 111.2
T0 = time.time()


def log(*a):
    print(f"[{time.time() - T0:6.1f}s]", *a, flush=True)


def absolute(arcs):
    return [np.cumsum(np.array(a, dtype=np.int64), axis=0) for a in arcs]


def deltas(P):
    return np.vstack((P[:1], np.diff(P, axis=0))).tolist()


def arcs_of(o):
    out = set()
    def walk(a):
        for x in a:
            if isinstance(x, list): walk(x)
            else: out.add(x if x >= 0 else ~x)
    for g in o["geometries"]:
        walk(g.get("arcs") or [])
    return out


def project(P, x):
    """the nearest place on line P (float) to point x -> (segment, t, the point, distance)"""
    a, ab = P[:-1], P[1:] - P[:-1]
    L = (ab ** 2).sum(1); L[L == 0] = 1
    t = np.clip(((x - a) * ab).sum(1) / L, 0, 1)
    h = a + ab * t[:, None]
    d = ((h - x) ** 2).sum(1)
    s = int(np.argmin(d))
    return s, float(t[s]), h[s], float(np.sqrt(d[s]))


def insert(P, g):
    """grid point g into line P (int) at its nearest segment, unless there -> (P, its index)"""
    hit = np.flatnonzero(np.all(P == g, axis=1))
    if len(hit):
        return P, int(hit[0])
    s, t, _, _ = project(P.astype(float), np.asarray(g, float))
    return np.vstack((P[:s + 1], [g], P[s + 1:])), s + 1


def ring_coords(WA, ring):
    return np.vstack([WA[a] if a >= 0 else WA[~a][::-1] for a in ring])


def sea_cut(W, R, WA, RA, deg, grid, dry):
    stats = collections.Counter()
    polys = []
    for name in ("continents", "islands", "lakes"):        # (a lake: not the sea -- a lake is a hole in the land's polygons)
        for g in W["objects"][name]["geometries"]:
            for p in ([g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []):
                outer = deg(ring_coords(WA, p[0]))
                if len(outer) >= 4:
                    polys.append(shapely.make_valid(shapely.Polygon(outer, [h for h in (deg(ring_coords(WA, r)) for r in p[1:]) if len(h) >= 4])))
    ltree = shapely.STRtree(polys)
    on_land = lambda x: len(ltree.query(shapely.Point(x), predicate="within")) > 0   # (on the coast itself: a mouth, not land)
    coast = sorted(arcs_of(W["objects"]["coastline"]))
    csegs, cown = [], []
    for a in coast:
        f = deg(WA[a])
        if len(f) > 1:
            csegs += list(shapely.linestrings(np.stack((f[:-1], f[1:]), axis=1))); cown += [(a, k) for k in range(len(f) - 1)]
    ctree = shapely.STRtree(csegs)
    import copy
    coast_adds = collections.defaultdict(list)
    biggest = []
    geoms = R["objects"]["rivers"]["geometries"]
    added = []
    for g in geoms:
        refs = g["arcs"]
        if g["type"] != "LineString" or not refs:
            continue
        parts = [RA[x] if x >= 0 else RA[~x][::-1] for x in refs]
        line = np.vstack([parts[0]] + [q[1:] for q in parts[1:]])
        if len(line) < 2:
            continue
        f = deg(line)
        segs = shapely.linestrings(np.stack((f[:-1], f[1:]), axis=1))
        si, ci = ctree.query(segs, predicate="crosses")
        if not len(si):
            continue
        cuts = []                                           # (where it crosses the coast, along it: (segment, t, grid point, coast arc))
        for k, c in zip(si.tolist(), ci.tolist()):
            x = shapely.intersection(segs[k], csegs[c])
            if x.geom_type != "Point": continue
            X = np.array(x.coords[0]); L = np.hypot(*(f[k + 1] - f[k])) or 1
            cuts.append((k, float(np.hypot(*(X - f[k])) / L), grid(X), cown[c][0]))
        if not cuts:
            stats["no single crossing point"] += 1; continue
        cuts.sort(key=lambda c: (c[0], c[1]))
        # the pieces between the cuts: points of the line, a cut's grid point at each end
        pieces, start, s0 = [], None, 0
        for k, t, G, ca in cuts:
            body = line[s0:k + 1] if start is None else np.vstack(([start], line[s0:k + 1]))
            pieces.append((np.vstack((body, [G])), start is not None, True))
            start, s0 = G, k + 1
        pieces.append((np.vstack(([start], line[s0:])), True, False))
        kept, gone_km = [], 0.0
        for P, cut0, cut1 in pieces:
            P = P[np.r_[True, np.any(P[1:] != P[:-1], axis=1)]]
            if len(P) < 2:
                continue
            Pf = deg(P)
            mid = shapely.LineString(Pf).interpolate(0.5, normalized=True)
            if on_land(np.array(mid.coords[0])):
                kept.append(P)
            else:
                gone_km += float(shapely.LineString(Pf).length) * KM_DEG
        if not kept or len(kept) == len(pieces):
            stats["crossing but nothing over the sea: left"] += 1; continue
        stats["cut"] += 1
        stats["in pieces"] += len(kept) > 1
        stats["km left out"] += round(gone_km)
        biggest.append((round(gone_km, 1), g.get("properties", {}).get("name"), np.round(deg(np.array(cuts[0][2])), 3).tolist()))
        if dry:
            continue
        refs_new = []
        for P in kept:
            RA.append(P); refs_new.append(len(RA) - 1)
        g["arcs"] = [refs_new[0]]
        for r in refs_new[1:]:                               # (a river in pieces: one feature more for each, its id and all)
            added.append({"type": "LineString", "arcs": [r], "properties": copy.deepcopy(g.get("properties") or {})})
        for k, t, G, ca in cuts:
            coast_adds[ca].append(G)
    geoms += added
    for a, gs in coast_adds.items():
        for G in gs:
            WA[a], _ = insert(WA[a], G)
    if not dry:                                              # (the arcs no river uses now left out)
        used = sorted({x if x >= 0 else ~x for g in geoms for x in g["arcs"]})
        to = {a: i for i, a in enumerate(used)}
        RA[:] = [RA[a] for a in used]
        for g in geoms:
            g["arcs"] = [to[x] if x >= 0 else ~to[~x] for x in g["arcs"]]
    log("coast cuts, the longest left out (km, river, where):", sorted(biggest, reverse=True)[:10])
    return stats


def main(dry):
    W, R = json.load(open(WORLD)), json.load(open(RIVERS))
    sc, tr = np.array(W["transform"]["scale"]), np.array(W["transform"]["translate"])
    assert W["transform"] == R["transform"], "world and rivers on different grids"
    WA, RA = absolute(W["arcs"]), absolute(R["arcs"])
    deg = lambda q: q * sc + tr
    grid = lambda p: np.round((np.asarray(p) - tr) / sc).astype(np.int64)
    log(f"{len(WA):,} world arcs, {len(RA):,} river arcs")

    # ---- 0. rivers cut at the coast (2026-12-10): a river whose line runs on past the coast into the sea (a delta's
    # channel, an estuary the coastline goes up, an end drawn a little long) ends where it first leaves the land, on
    # a point both lines share -- the coast takes it, as it takes the mouths -- and what lay beyond is left out. The
    # land: the continents' and islands' polygons. Of a river, the part from its source (the end on land) on: one line,
    # as rivers are (a river whose two ends are both in the sea, or both on land, is left as it is).
    cut = sea_cut(W, R, WA, RA, deg, grid, dry)
    log(f"coast cuts: {dict(cut)}")

    # ---- 1. lake mouths
    lake_arcs = sorted(arcs_of(W["objects"]["lakes"]))
    lake_lines = [shapely.LineString(deg(WA[a])) for a in lake_arcs]
    lake_polys = [shapely.Polygon(deg(WA[a])) if len(WA[a]) >= 4 else None for a in lake_arcs]
    ltree = shapely.STRtree(lake_lines)
    ends = collections.Counter()
    for q in RA:
        ends[tuple(q[0])] += 1; ends[tuple(q[-1])] += 1
    moved, tied = {}, 0
    for e in ends:
        P = deg(np.array(e))
        km = lambda d: d * KM_DEG
        cx = max(np.cos(np.radians(P[1])), 0.2)
        near = ltree.query(shapely.Point(P), predicate="dwithin", distance=LAKE_KM / KM_DEG / cx)
        if not len(near):
            continue
        k = min(near, key=lambda k: lake_lines[k].distance(shapely.Point(P)))
        a = lake_arcs[k]
        s, t, h, d = project(deg(WA[a]), P)
        dk = np.hypot((h[0] - P[0]) * cx, h[1] - P[1]) * KM_DEG
        if dk > LAKE_KM:
            continue
        g = grid(h)
        if not dry:
            WA[a], _ = insert(WA[a], g)
        if tuple(g) != e:
            moved[e] = g
        tied += 1
    for q in RA:                                             # (the river ends moved onto the shore: every arc ending there)
        if tuple(q[0]) in moved: q[0] = moved[tuple(q[0])]
        if tuple(q[-1]) in moved: q[-1] = moved[tuple(q[-1])]
    log(f"lake mouths: {tied:,} river ends put into a lake's shore ({len(moved):,} moved onto it)")

    # ---- 2. borders on rivers
    border_arcs = sorted(arcs_of(W["objects"]["country_borders"]) | arcs_of(W["objects"].get("region_borders", {"geometries": []})))
    lake_set = set(lake_arcs)
    border_arcs = [a for a in border_arcs if a not in lake_set]
    rsegs, rown = [], []
    for i, q in enumerate(RA):
        f = deg(q)
        rsegs += list(shapely.linestrings(np.stack((f[:-1], f[1:]), axis=1))); rown += [(i, s) for s in range(len(q) - 1)]
    rtree = shapely.STRtree(rsegs)
    wsegs, wown = [], []
    for i, q in enumerate(WA):
        f = deg(q)
        if len(f) > 1:
            wsegs += list(shapely.linestrings(np.stack((f[:-1], f[1:]), axis=1))); wown += [(i, s) for s in range(len(q) - 1)]
    wtree = shapely.STRtree(wsegs)
    rows = lists.rows("cities")
    cities = np.array([[float(r["lon"]), float(r["lat"])] for r in rows if r.get("lon") not in (None, "")])
    ctree = shapely.STRtree(shapely.points(cities))
    log(f"{len(border_arcs):,} border arcs, {len(rsegs):,} river segments, {len(cities):,} cities")

    stats = collections.Counter()
    river_adds = collections.defaultdict(list)               # (river arc -> grid points to put in)
    km_on = 0.0
    for a in border_arcs:
        B = deg(WA[a])
        n = len(B)
        if n < 3:
            continue
        cx = max(np.cos(np.radians(np.abs(B[:, 1]).max())), 0.2)
        pi, ti = rtree.query_nearest(shapely.points(B), max_distance=ON_RIVER_KM / KM_DEG / cx, all_matches=False)
        hit = np.full(n, -1); seg = np.full(n, -1)
        for p, s in zip(pi.tolist(), ti.tolist()):
            ra, rs = rown[s]
            x0, x1 = deg(RA[ra][rs]), deg(RA[ra][rs + 1])
            ab = x1 - x0; L = (ab ** 2).sum() or 1
            t = np.clip(((B[p] - x0) * ab).sum() / L, 0, 1)
            h = x0 + ab * t
            if np.hypot((h[0] - B[p][0]) * cx, h[1] - B[p][1]) * KM_DEG <= ON_RIVER_KM:
                hit[p] = ra; seg[p] = rs
        i = 1                                               # (the arc's ends stay: its nodes)
        while i < n - 1:
            if hit[i] < 0:
                i += 1; continue
            j = i
            while j + 1 < n - 1 and hit[j + 1] == hit[i]:
                j += 1
            ra = hit[i]
            run = B[i:j + 1]
            span = float(np.sum(np.hypot(np.diff(run[:, 0]) * cx, np.diff(run[:, 1])))) * KM_DEG
            if span < MIN_ON_KM or j == i:
                i = j + 1; continue
            stats["runs"] += 1
            Rf = deg(RA[ra])
            s0, t0_, h0, _ = project(Rf, B[i]); s1, t1_, h1, _ = project(Rf, B[j])
            u0, u1 = s0 + t0_, s1 + t1_
            us = np.array([seg[k] for k in range(i, j + 1)], float)
            steps = np.sign(np.diff(us)); steps = steps[steps != 0]
            if u0 == u1 or (len(steps) and abs(steps.sum()) < 0.8 * len(steps)):
                stats["not in the river's order"] += 1; i = j + 1; continue
            fwd = u1 > u0
            inner = Rf[s0 + 1:s1 + 1] if fwd else Rf[s1 + 1:s0 + 1][::-1]
            g0, g1 = grid(h0), grid(h1)
            new_g = np.vstack(([g0], grid(inner), [g1]))
            keep = np.r_[True, np.any(new_g[1:] != new_g[:-1], axis=1)]
            new_g = new_g[keep]
            Q = np.vstack((WA[a][:i], new_g, WA[a][j + 1:]))
            Qf = deg(Q)
            line = shapely.LineString(Qf)
            if not line.is_simple:
                stats["would cross itself"] += 1; i = j + 1; continue
            stretch = shapely.LineString(deg(np.vstack((WA[a][i - 1:i], new_g, WA[a][j + 1:j + 2]))))
            others = [h for h in wtree.query(stretch, predicate="crosses").tolist() if wown[h][0] != a]
            if others:
                stats["would cross another line"] += 1; i = j + 1; continue
            sliver = shapely.make_valid(shapely.Polygon(np.vstack((deg(WA[a][i - 1:j + 2]), deg(new_g)[::-1]))))
            if len(ctree.query(sliver, predicate="contains")):
                stats["a city would change sides"] += 1; i = j + 1; continue
            km_on += span
            stats["taken"] += 1
            river_adds[ra] += [g0, g1]
            WA[a] = Q
            B = deg(Q); n = len(B)                           # (the arc changed: its hits again from after the stretch)
            hit = np.r_[hit[:i], np.full(len(new_g), -2), hit[j + 1:]]
            seg = np.r_[seg[:i], np.full(len(new_g), -1), seg[j + 1:]]
            i = i + len(new_g)
    for ra, gs in river_adds.items():
        for g in gs:
            RA[ra], _ = insert(RA[ra], g)
    log(f"borders on rivers: {dict(stats)}; {km_on:,.0f} km of border now the river's own line")
    if dry:
        return
    W["arcs"] = [deltas(q) for q in WA]
    R["arcs"] = [deltas(q) for q in RA]
    json.dump(W, open(WORLD, "w"), separators=(",", ":"))
    json.dump(R, open(RIVERS, "w"), separators=(",", ":"))
    log(f"{WORLD}, {RIVERS} written")


if __name__ == "__main__":
    main("--dry" in sys.argv)
