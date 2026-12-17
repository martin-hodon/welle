"""THE MAP'S CHECK (2026-12-10, docs/map-rebuild.md): what a rebuild must not bring back, in each copy of the lines --
generated/map/*.txt and the small copies (generated/map/small, xsmall):

    local/venv/bin/python tests/map/mapcheck.py [copy ...]       # full small xsmall (default: all); exits 1 if anything is off

  CROSSINGS   two lines of the world's frame -- coast, lake shores, borders -- crossing (their insides meeting at a point),
              and a river over the coast (not at its mouth). A river across a border or through a lake is the land's own.
  MOUTHS      a river that ends in the sea or a lake (data/map/rivers.*.csv: mouth_kind) whose end is not a point of the
              coast or the shore in that copy -- the river would stop short of the water or run past it.
  STRIPS      a ring that comes back along itself (A B A): a spit or a strip of no width, cut away.
  RIVERS      (2026-12-12: the Ob in pieces, the Adda beside the Po, the Nile's delta lost) in the full copy: a river in
              parts more than GAP_KM apart (nothing drawn between); one whose line does not reach its mouth (MOUTH_KM);
              one running SHADOW_KM or more within SEP_KM of another river (two lines for one valley)
  INSIDE OUT  (2026-12-12: land and sea swapped at some zooms) a polygon d3 would take for more than half the globe --
              its rings' area from points as the page keeps them (Float32): the globe flooded but it
  SEAS        a sea's part_of not in the list, a strait with one, a loop of parents
  CITIES      a city (data/map/cities.*.csv) within CITY_KM of a border that falls in another country than in the full
              topology (local/map/full/world.topo.json); and any city in a country there that falls in none (the sea)
              while its country is drawn.
"""
import os, sys, collections, json
import numpy as np, shapely

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "code", "tools", "map"))   # (the map tools it reads with)
import thin, lists
from small import read, rows_of

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
COPIES = {"full": "generated/map", "small": "generated/map/small", "xsmall": "generated/map/xsmall"}
FRAME = {"coastline", "lakes", "country_borders", "region_borders", "continents", "islands"}
SEA_KINDS = {"sea", "ocean", "gulf", "bay", "strait", "sound", "channel", "fjord", "lagoon", "estuary", "inlet", "lake", "reservoir"}
CITY_KM = 10.0
GAP_KM, MOUTH_KM, SHADOW_KM, SEP_KM = 5.0, 5.0, 30.0, 1.5
ix = lambda a: a if a >= 0 else ~a


def arcs_by_object(sections, shapes):
    """{object: set of the arcs its rows use}"""
    out = collections.defaultdict(set)
    for (si, ri), s in shapes.items():
        name = sections[si][0][0].removesuffix(".pieces")
        for x in s:
            for y in x:
                for a in (y if isinstance(y, list) else [y]):
                    out[name].add(ix(a))
    return out


def polygon(s, deg):
    """a row's polygons of signed arcs -> shapely (valid)"""
    ps = []
    for poly in s:
        rings = []
        for ring in poly:
            pts = []
            for k, a in enumerate(ring):
                q = deg[ix(a)] if a >= 0 else deg[ix(a)][::-1]
                pts.append(q[(1 if k else 0):])
            r = np.vstack(pts)
            if len(r) >= 4:
                rings.append(r)
        if rings:
            ps.append(shapely.make_valid(shapely.Polygon(rings[0], rings[1:])))
    return shapely.union_all(ps) if ps else None


def countries_of(path_world, iso_rows=None):
    grid, arcs, sections = read(path_world)
    sc, t0 = grid[0], np.array(grid[1:])
    deg = [q * sc + t0 for q in arcs]
    shapes, kinds = rows_of(sections)
    si = next(i for i, (h, _) in enumerate(sections) if h[0] == "countries")
    head = sections[si][1][0]
    out = []
    for (s_, ri), s in shapes.items():
        if s_ != si:
            continue
        row = sections[si][1][ri + 1]
        if "iso" in head:
            iso = row[head.index("iso")]
        else:
            iso = iso_rows[int(row[head.index("row#")])] if iso_rows else None
        G = polygon(s, deg)
        if G is not None and iso:
            out.append((iso, G))
    isos = [sections[si][1][r + 1][head.index("iso")] for r in range(len(sections[si][1]) - 1)] if "iso" in head else None
    return out, isos


def topo_countries():
    """the countries of local/map/full/world.topo.json -> ([(iso, polygon)], its country borders as lines)"""
    t = json.load(open(os.path.join(ROOT, "local/map/full/world.topo.json")))
    sc, tr = np.array(t["transform"]["scale"]), np.array(t["transform"]["translate"])
    deg = [np.cumsum(np.array(a, dtype=np.int64), axis=0) * sc + tr for a in t["arcs"]]
    out = []
    for g in t["objects"]["countries"]["geometries"]:
        iso = (g.get("properties") or {}).get("iso")
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        G = polygon(polys, deg)
        if iso and G is not None:
            out.append((iso, G))
    lines = [deg[ix(a)] for g in t["objects"]["country_borders"]["geometries"] for line in g["arcs"] for a in line]
    return out, lines


def river_structure(rivers):
    """RIVERS: whole, reaching their mouths, not shadowing another (the full copy) -> how many off"""
    grid, warcs, _ = read(os.path.join(ROOT, "generated/map/world.txt"))
    _, rarcs, rsec = read(os.path.join(ROOT, "generated/map/rivers.txt"), warcs)
    sc, t0 = grid[0], np.array(grid[1:])
    rdeg = [q * sc + t0 for q in rarcs]
    rshapes, _ = rows_of(rsec)
    si = next(i for i, (h, rs) in enumerate(rsec) if h[0] in ("rivers.pieces", "rivers") and "river" in rs[0] and "arcs" in rs[0])
    col = rsec[si][1][0].index("river")
    lines = collections.defaultdict(list)
    for (s_, ri), s in rshapes.items():
        if s_ != si or not s:
            continue
        rid = rsec[si][1][ri + 1][col]
        for line in s:
            pts = [rdeg[ix(a)] if a >= 0 else rdeg[ix(a)][::-1] for a in (line if isinstance(line, list) else [line])]
            q = np.vstack(pts)
            if len(q) >= 2:
                lines[rid].append(shapely.LineString(q))
    km = lambda d, lat: d * 111.2 * max(0.2, (1 + np.cos(np.radians(lat))) / 2)   # (degrees -> km, roughly)
    wshapes, wkinds = rows_of(wsec_ := read(os.path.join(ROOT, "generated/map/world.txt"))[2])
    wdeg = [q * sc + t0 for q in warcs]
    li = next(i for i, (h, _) in enumerate(wsec_) if h[0] in ("lakes", "lakes.pieces") and "arcs" in wsec_[i][1][0])
    lakes = [g for (s_, _), s in wshapes.items() if s_ == li for g in [polygon(s, wdeg)] if g is not None]
    ltree = shapely.STRtree(lakes)
    def through_lake(a, b):                                  # (a gap a lake fills: the river runs through it -- not a break)
        seg = shapely.shortest_line(a, b)
        if seg is None or seg.is_empty or seg.length < 1e-9:
            return True
        near = [lakes[i] for i in ltree.query(shapely.buffer(seg, 0.01)).tolist()]
        return bool(near) and shapely.intersection(seg, shapely.buffer(shapely.union_all(near), 0.01)).length >= 0.5 * seg.length
    split, short = [], []
    geoms = {}
    for rid, ls in lines.items():
        G = shapely.union_all(ls)
        geoms[rid] = G
        parts = [shapely.union_all(c) for c in _components(ls)]
        if len(parts) > 1:
            parts.sort(key=lambda g: -g.length)
            # (the largest step of the chain linking the parts nearest first -- a spanning tree; a gap a lake fills is none)
            E = sorted((shapely.distance(parts[i], parts[j]), i, j) for i in range(len(parts)) for j in range(i + 1, len(parts)))
            up = list(range(len(parts))); gap = 0.0
            def root(i):
                while up[i] != i: i = up[i]
                return i
            for d, i, j in E:
                if root(i) != root(j):
                    up[root(i)] = root(j)
                    if not through_lake(parts[i], parts[j]):
                        gap = max(gap, d)
            lat = parts[0].centroid.y
            if km(gap, lat) > GAP_KM:
                split.append((km(gap, lat), rid, len(parts)))
    name = {r["river"]: r.get("name") or r["river"] for r in rivers}
    for r in rivers:
        G = geoms.get(r["river"])
        if G is None or not r.get("mouth_lon"):
            continue
        m = shapely.Point(float(r["mouth_lon"]), float(r["mouth_lat"]))
        d = km(shapely.distance(G, m), m.y)
        if d > MOUTH_KM:
            short.append((d, r["river"]))
    split.sort(reverse=True); short.sort(reverse=True)
    print(f"rivers: {len(split):,} in parts more than {GAP_KM:g} km apart" + (": " + ", ".join(f"{name.get(r, r)} ({n} parts, {g:.0f} km)" for g, r, n in split[:15]) if split else ""))
    print(f"rivers: {len(short):,} whose line ends more than {MOUTH_KM:g} km from their mouth" + (": " + ", ".join(f"{name.get(r, r)} ({d:.0f} km)" for d, r in short[:15]) if short else ""))
    # (shadowing: points every ~1 km along each river, near another river's line)
    ids = list(geoms)
    tree = shapely.STRtree([geoms[r] for r in ids])
    shadow = []
    for k, rid in enumerate(ids):
        G = geoms[rid]
        pts = shapely.get_coordinates(shapely.segmentize(G, 0.01))
        if len(pts) < 3:
            continue
        P = shapely.points(pts)
        pi, gi = tree.query(P, predicate="dwithin", distance=SEP_KM / 111.2)
        near = collections.Counter(int(g) for p, g in zip(pi.tolist(), gi.tolist()) if g != k)
        for g, n in near.items():
            d = km(n * 0.01, float(pts[0][1]))
            if d >= SHADOW_KM:
                shadow.append((d, rid, ids[g]))
    shadow.sort(reverse=True)
    print(f"rivers: {len(shadow):,} running {SHADOW_KM:g} km or more within {SEP_KM:g} km of another" + (": " + ", ".join(f"{name.get(a, a)} by {name.get(b, b)} ({d:.0f} km)" for d, a, b in shadow[:15]) if shadow else ""))
    return len(split) + len(short) + len(shadow)


def _components(ls):
    """lines -> groups of the lines that touch"""
    tree = shapely.STRtree(ls)
    a, b = tree.query(ls, predicate="dwithin", distance=1e-6)
    up = list(range(len(ls)))
    def find(i):
        while up[i] != i:
            up[i] = up[up[i]]; i = up[i]
        return i
    for i, j in zip(a.tolist(), b.tolist()):
        up[find(i)] = find(j)
    out = collections.defaultdict(list)
    for i in range(len(ls)):
        out[find(i)].append(ls[i])
    return list(out.values())


def sea_structure():
    """SEAS: parents in the list, none for a strait, no loops -> how many off"""
    if not lists.exists("seas"):
        print("seas: no list yet"); return 0
    rows = lists.rows("seas")
    by = {r["name"]: r for r in rows}
    missing = [r["name"] for r in rows if r.get("part_of") and r["part_of"] not in by]
    strait = [r["name"] for r in rows if r.get("kind") == "strait" and r.get("part_of")]
    loops = []
    for r in rows:
        seen, x = set(), r
        while x and x.get("part_of"):
            if x["name"] in seen:
                loops.append(r["name"]); break
            seen.add(x["name"]); x = by.get(x["part_of"])
    print(f"seas: {len(rows):,}; {len(missing)} with a part_of not in the list {missing[:10]}, {len(strait)} straits with a parent {strait[:10]}, {len(loops)} in a loop {loops[:10]}")
    return len(missing) + len(strait) + len(loops)


def main(names):
    bad = 0
    rivers = lists.rows("rivers") if lists.exists("rivers") else []
    t = json.load(open(os.path.join(ROOT, "local/map/full/world.topo.json")))   # (a mouth counts where it is on the coast or a shore
    on_water = set()                                                             #  in the full topology -- not a line stopping short, the Nile's)
    for o in ("coastline", "lakes"):
        for g in t["objects"][o]["geometries"]:
            stack = [g["arcs"]]
            while stack:
                a = stack.pop()
                if isinstance(a, list): stack.extend(a)
                else: on_water.update(map(tuple, np.cumsum(np.array(t["arcs"][ix(a)], dtype=np.int64), axis=0).tolist()))
    del t
    g_of = lambda r: (round((float(r["mouth_lon"]) + 180) / 0.0025), round((float(r["mouth_lat"]) + 90) / 0.0025))
    mouth_rivers = {r["river"] for r in rivers if r.get("mouth_kind") in SEA_KINDS and r.get("mouth_lon") and g_of(r) in on_water}
    print(f"{len(mouth_rivers):,} rivers end on the coast or a lake's shore (local/map/full/world.topo.json)")
    bad += river_structure(rivers) > 0
    bad += sea_structure() > 0
    cities = np.array([[float(r["lon"]), float(r["lat"])] for r in lists.rows("cities") if r.get("lon")])
    full_isos = None
    got0, blines = topo_countries()
    tree0 = shapely.STRtree([g for _, g in got0])
    P = shapely.points(cities)
    truth = {}
    for p, g in zip(*tree0.query(P, predicate="intersects")):
        truth.setdefault(int(p), got0[int(g)][0])
    bt = shapely.STRtree([shapely.LineString(q) for q in blines if len(q) > 1])
    near_city = set(bt.query(P, predicate="dwithin", distance=CITY_KM / 111.2)[0].tolist())
    print(f"{len(near_city):,} cities within ~{CITY_KM:g} km of a border (local/map/full/world.topo.json)")
    for name in names:
        d = os.path.join(ROOT, COPIES[name])
        grid, warcs, wsec = read(os.path.join(d, "world.txt"))
        sc, t0 = grid[0], np.array(grid[1:])
        wdeg = [q * sc + t0 for q in warcs]
        wshapes, _kinds = rows_of(wsec)
        objs = arcs_by_object(wsec, wshapes)
        frame = sorted(set().union(*(objs[o] for o in FRAME if o in objs)))
        lakes_ = objs.get("lakes", set())
        coastish = objs.get("coastline", set()) | lakes_ | objs.get("continents", set()) | objs.get("islands", set())
        rpath = os.path.join(d, "rivers.txt")
        rarcs, rsec = [], []
        if os.path.exists(rpath):
            _, rarcs, rsec = read(rpath, warcs)
        rdeg = [q * sc + t0 for q in rarcs]
        # crossings
        lines = [warcs[i] for i in frame] + list(rarcs)   # (on the grid itself: in degrees, lines that only touch cross by a rounding)
        ks = [np.arange(len(q)) for q in lines]
        nf = len(frame)
        kind = lambda i: ("lake" if frame[i] in lakes_ and frame[i] not in coastish - lakes_ else "coast" if frame[i] in coastish else "border") if i < nf else "river"
        xs = thin.crossings(lines, ks)
        c = collections.Counter("+".join(sorted((kind(a[0]), kind(b[0])))) for a, b in xs)
        frame_x = sum(n for k, n in c.items() if k in ("coast+coast", "border+coast", "border+border", "coast+river", "coast+lake", "lake+lake"))
        print(f"{name}: crossings {dict(c)} -- {frame_x:,} of the frame or a river over the coast")
        bad += frame_x > 0
        # inside out: every polygon's area as d3 reads it, from Float32 points (the page's)
        from small import ring_area
        inside_out = []
        for (s_, ri), s in wshapes.items():
            if _kinds.get((s_, ri)) != "polygon":
                continue
            for poly in s:
                rings = []
                for ring in poly:
                    pts = [wdeg[ix(a)] if a >= 0 else wdeg[ix(a)][::-1] for a in ring]
                    if pts:
                        rings.append(np.vstack(pts)[:, :2].astype(np.float32).astype(np.float64))
                if rings and len(rings[0]) >= 4 and ring_area(rings) > 2 * np.pi:
                    inside_out.append(f"{wsec[s_][0][0]} row {ri} at {rings[0][0][0]:.2f},{rings[0][0][1]:.2f}")
        print(f"{name}: {len(inside_out):,} polygons d3 takes for more than half the globe" + (": " + ", ".join(inside_out[:12]) if inside_out else ""))
        bad += len(inside_out) > 0
        # strips
        strips = 0
        for q in warcs:
            if len(q) >= 3:
                a, b, c2 = q[:-2], q[1:-1], q[2:]
                strips += int(np.sum(np.all(a == c2, axis=1)))
        print(f"{name}: {strips:,} points where a line comes straight back (A B A)")
        bad += strips > 0
        # mouths
        if rsec:
            rshapes, _ = rows_of(rsec)
            si = next(i for i, (h, rs) in enumerate(rsec) if h[0] in ("rivers.pieces", "rivers") and "arcs" in rs[0])
            head = rsec[si][1][0]
            pts = set()
            for i in coastish:
                pts.update(map(tuple, warcs[i].tolist()))
            loose = 0
            col = head.index("river") if "river" in head else None
            by_river = collections.defaultdict(list)
            for (s_, ri), s in rshapes.items():
                if s_ != si or not s: continue
                rid = rsec[si][1][ri + 1][col] if col is not None else None
                by_river[rid] += [a for line in s for a in line]
            pieces_rows = rsec[si][1]
            if col is None and name != "full":           # (a copy's rows: their places in the full file)
                fg, fa, fs = read(os.path.join(ROOT, "generated/map/rivers.txt"), read(os.path.join(ROOT, "generated/map/world.txt"))[1])
                fsi = next(i for i, (h, _) in enumerate(fs) if h[0] == "rivers.pieces")
                fc = fs[fsi][1][0].index("river")
                rowcol = head.index("row#")
                by_river = collections.defaultdict(list)
                for (s_, ri), s in rshapes.items():
                    if s_ != si or not s: continue
                    rid = fs[fsi][1][int(pieces_rows[ri + 1][rowcol]) + 1][fc]
                    by_river[rid] += [a for line in s for a in line]
            ends_on = gone = 0
            from scipy.spatial import cKDTree
            ptree = cKDTree(np.array(sorted(pts), dtype=float)) if pts else None
            rv_by = {r["river"]: r for r in rivers}
            for rid in mouth_rivers:
                arcs_ = by_river.get(rid)
                if not arcs_: continue
                ends = {tuple(rarcs[ix(a)][0].tolist()) for a in arcs_} | {tuple(rarcs[ix(a)][-1].tolist()) for a in arcs_}
                if any(e in pts for e in ends): ends_on += 1
                else:
                    r = rv_by[rid]                       # (its water still in this copy -- a point of it within 2.5 cells of the
                    m = (np.array([float(r["mouth_lon"]), float(r["mouth_lat"])]) - t0) / sc   #  mouth -- or gone: a lagoon or an
                    if ptree is not None and ptree.query(m)[0] <= 2.5: loose += 1           #  island under the copy's smallest)
                    else: gone += 1
            print(f"{name}: mouths -- {ends_on:,} rivers into the sea or a lake end on its line, {loose:,} do not; "
                  f"{gone:,} whose water this copy leaves out (under its smallest area)")
            bad += loose > 0
        # cities by borders
        got, isos = countries_of(os.path.join(d, "world.txt"), full_isos)
        if name == "full":
            full_isos = isos
        tree = shapely.STRtree([g for _, g in got])
        pi, gi = tree.query(P, predicate="intersects")
        at = {}
        for p, g in zip(pi.tolist(), gi.tolist()):
            at.setdefault(p, got[g][0])
        if True:
            moved = [i for i in near_city if i in truth and at.get(i) and at[i] != truth[i]]
            print(f"{name}: {len(moved):,} cities by a border in another country than in the full map"
                  + (": " + ", ".join(f"{cities[i][0]:.3f},{cities[i][1]:.3f} {truth[i]}->{at[i]}" for i in moved[:12]) if moved else ""))
            bad += len(moved) > 0
            have = {iso for iso, _ in got}                # (2026-12-10: and none in the sea -- off its coast in this copy, its country
            wet = [i for i in truth if i not in at and truth[i] in have]   #  still drawn: the guard in code/tools/map/thin.py rank())
            print(f"{name}: {len(wet):,} cities in no country (off the coast) whose country is drawn"
                  + (": " + ", ".join(f"{cities[i][0]:.3f},{cities[i][1]:.3f} {truth[i]}" for i in wet[:12]) if wet else ""))
            bad += len(wet) > 0
    return bad


if __name__ == "__main__":
    names = [a for a in sys.argv[1:] if a in COPIES] or list(COPIES)
    if "full" not in names:
        names = ["full"] + names
    sys.exit(1 if main(names) else 0)
