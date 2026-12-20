"""STAGE 4b -- THE RIVER NETWORK: the rivers as tracked (water.py: each river's pieces, local/map/full/rivers.tracked.topo.json)
made into one network of single lines -> local/map/full/rivers.topo.json; and their mouths into the coast (local/map/full/world.topo.json).

    local/venv/bin/python code/tools/map/rivernet.py            (after water.py and write.py; then code/tools/map/lite.py)

A river as tracked is every channel OSM maps of it: a braided river is hundreds of lines side by side (the Diamantina
was 9,398), a river through its floodplain has its side arms, and two rivers sharing a valley run for kilometres a
stone's throw apart. Drawn, that is a band of lines where there is one river. So:

TRUNK. A river's pieces are a graph (their ends the nodes). Of its biggest connected part, the trunk is the way between
its two ends farthest apart (Dijkstra twice) -- the river once through its braids -- one line, following the flow. (Of
a smaller part, cut off from the rest, that way is just another piece.)

ONE LINE FOR ONE WATER. The trunks go first, the longest rivers first, then the rest of the pieces (the longest
first). A stretch of a line closer than SEP_KM to a line kept before is the same water: dropped where that runs on for
PARALLEL_KM, or at an end of the line that does not reach the other (a braid's or a side arm's end). The rest is kept
-- of a trunk any piece of PIECE_KM or more, of the other pieces only one that runs apart for BRANCH_KM (the Little
Danube and the Moson Danube beside the Danube; not a braid). A side arm's end that then meets nothing goes on along
its river's own channels, the shortest way (up to CLOSE_KM) back to a line kept: the rest of that arm. Where a line was cut, its end is carried onto the line it
ran beside: a side arm leaves its river and comes back to it.

JOINS. A river flowing into another ends ON it: an end within TOUCH_KM of another line -- or a free mouth, or a side
arm's end, within JOIN_KM -- is carried onto that line, and that line is cut there (a junction is the end of every arc that meets it), so the
join stays exact however far the map simplifies (an arc's ends are always kept).

MOUTHS. A river that ends in the sea is cut where it crosses the coast; one that ends inland within MOUTH_KM of the coast
(and not at a lake) is carried on to it. The point on the coast is put into the coast's own line (local/map/full/world.topo.json,
on the shared grid), so river and coast meet exactly; code/tools/map/lite.py keeps those points.
"""
import os, sys, json, time, heapq, collections
from types import SimpleNamespace
import numpy as np
import shapely, shapely.ops
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config
from write import quantize
from export_geojson import decode, ring

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
TRACKED = os.path.join(ROOT, "local/map/full/rivers.tracked.topo.json")
OUT = os.path.join(ROOT, "local/map/full/rivers.topo.json")
WORLD = os.path.join(ROOT, "local/map/full/world.topo.json")
R = 6371.0
SEP_KM = 2.5         # a stretch closer than this to a line kept before is the same water
PARALLEL_KM = 4.0    # ...dropped where it runs so this long (or at an end that does not reach that line)
TOUCH_KM = 0.6       # an end this near another line meets it
JOIN_KM = 5.0        # a free downstream end this near another line flows into it
BRANCH_KM = 25.0     # a piece not of a trunk: kept only where it runs apart this long (a braid in a wide floodplain runs apart 10-20 km)
PIECE_KM = 10.0      # a trunk's piece left shorter than this: dropped
CLOSE_KM = 40.0      # a side arm's end that meets nothing: joined back along its own channels this far
MOUTH_KM = 8.0       # a free downstream end this near the coast (and not at a lake): carried on into the sea
LAKE_KM = 1.0        # ...unless a lake is this near, and nearer than the coast (not one whose shore is the coast: the Caspian)
MOUTH_JOIN_KM = 30.0 # a river's free downstream end this near the river Wikidata says it flows into (P403): carried onto it
MOUTH_NEAR_KM = 8.0   # ...and this near, even from an end that already meets another river (a small one beside its mouth)
MOUTH_FILL_KM, MOUTH_WIND = 300.0, 2.5   # (mouth_fill: a river's end this far from the river it flows into, at most; its way no more winding)
ONWARD_KM = 50.0     # a free end short of the water: followed on along OSM's waterways this far, to find it
FAR_KM = 300.0
SEAWARD_KM = 500.0   # a river this long, short of its mouth (a sea, a lake): on along ways of any name to it (onward)
TILE_CACHE = int(os.environ.get("RIVERNET_TILES", 64))   # OSM tiles kept read (fewer: less memory, slower)
HOP_KM = 2.0         # a way ending short of anything: on to a way starting this near (a break in OSM's centerlines)
BRIDGE_KM = 15.0
NE_FILL_KM = 200.0   # a gap no OSM way fills, filled along Natural Earth's centerline (ne_fill) up to this far...
NE_NEAR_KM = 4.0
DEM_SEA_KM = 30.0     # (dem_fill: a river with an end this near the coast drains to the sea -- its flat gaps are filled)
DEM_KM_MIN, DEM_KM_MAX, DEM_UP, DEM_RIDGE, DEM_WIND, DEM_RELIEF = 3.0, 120.0, 30.0, 150.0, 1.8, 40.0   # (dem_fill: the gaps it takes, the leeway up, the ridge, the winding)     # ...when it passes this near both ends
BRIDGE_BIG_KM = 40.0  # (a great river's gap -- under a dam OSM maps no way below: the Ping's at Bhumibol)     # a river's free downstream end this near a free start of its own further on (ahead of it): bridged straight       # ...and along ways of any name this far, to the river's own line further down or the river it flows into
STEP_KM = 0.5        # the samples along a line, for the distances
TRUNK_PART_KM = 30.0 # a part of a river this long (cut from its trunk by a reservoir) is laid in the river's turn, as its trunk
# (2026-12-17, the user's: "the Red River should end up in a branch of the Mississippi, but there is no connection --
# near the Lower Old River") HEAD LINKS: a river that leaves another (a distributary: the Atchafalaya leaves the
# Mississippi through the Lower Old River, ~10 km) is drawn from it -- its head carried along OSM's ways of the link's
# name (local/map/work/water_tiles/) to the line of the river it leaves. (its item, the link's OSM names, the item it leaves)
HEAD_LINKS = [("Q753931", ("Lower Old River",), "Q1497")]
LINK_KM = 30.0
CELL = SEP_KM / R    # the index's cells (on the unit sphere)
T0 = time.time()


def log(*a):
    print(f"[{time.time() - T0:5.0f}s]", *a, flush=True)


def xyz(ll):
    lon, lat = np.radians(ll[:, 0]), np.radians(ll[:, 1])
    return np.column_stack((np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)))


def lonlat(p):
    p = np.atleast_2d(p)
    return np.column_stack((np.degrees(np.arctan2(p[:, 1], p[:, 0])), np.degrees(np.arcsin(np.clip(p[:, 2] / np.linalg.norm(p, axis=1), -1, 1)))))


def km(ll):
    return float(np.linalg.norm(np.diff(xyz(ll), axis=0), axis=1).sum() * R) if len(ll) > 1 else 0.0


def samples(ll, step=STEP_KM):
    """points every ~step km along a line -> (xyz, the segment each lies on, how far along it 0..1, km from the start)"""
    P = xyz(ll)
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1) * R
    n = np.maximum(1, np.ceil(seg / step).astype(int))
    j = np.repeat(np.arange(len(seg)), n)
    t = np.concatenate([np.arange(k) / k for k in n])
    j = np.append(j, len(seg) - 1); t = np.append(t, 1.0)
    S = P[j] * (1 - t)[:, None] + P[j + 1] * t[:, None]
    along = np.concatenate(([0], np.cumsum(seg)))[j] + seg[j] * t
    return S, j, t, along


class Index:
    """the samples of the lines kept so far, by cell: which line, which of its segments"""
    def __init__(self, cell=CELL):
        self.cell = cell
        self.xyz = np.zeros((1 << 20, 3)); self.line = np.zeros(1 << 20, np.int32); self.seg = np.zeros(1 << 20, np.int32)
        self.n = 0; self.cells = collections.defaultdict(list)

    def add(self, line, S, j):
        m = len(S)
        while self.n + m > len(self.xyz):
            self.xyz = np.vstack((self.xyz, np.zeros_like(self.xyz))); self.line = np.concatenate((self.line, np.zeros_like(self.line))); self.seg = np.concatenate((self.seg, np.zeros_like(self.seg)))
        self.xyz[self.n:self.n + m] = S; self.line[self.n:self.n + m] = line; self.seg[self.n:self.n + m] = j
        for k, c in zip(range(self.n, self.n + m), map(tuple, np.floor(S / self.cell).astype(np.int64))):
            self.cells[c].append(k)
        self.n += m

    def near(self, S, reach=1, skip=-1):
        """each point's nearest kept sample within `reach` cells (not of line `skip`) -> (km, sample id; inf, -1 if none)"""
        cs = np.unique(np.floor(S / self.cell).astype(np.int64), axis=0)
        off = np.array([(a, b, c) for a in range(-reach, reach + 1) for b in range(-reach, reach + 1) for c in range(-reach, reach + 1)])
        ids = {k for c in cs for o in off for k in self.cells.get(tuple(c + o), ())}
        d, i = np.full(len(S), np.inf), np.full(len(S), -1)
        if not ids:
            return d, i
        ids = np.fromiter(ids, np.int64)
        if skip >= 0:
            ids = ids[self.line[ids] != skip]
            if not len(ids):
                return d, i
        dd, ii = cKDTree(self.xyz[ids]).query(S, distance_upper_bound=(reach * self.cell))
        ok = np.isfinite(dd)
        d[ok], i[ok] = dd[ok] * R, ids[ii[ok]]
        return d, i


def onto(ll, j, p):
    """the point of line `ll` nearest to xyz `p`, about its segment j -> (segment, how far along, lon/lat)"""
    P, best = xyz(ll), None
    for s in range(max(0, j - 2), min(len(ll) - 1, j + 3)):
        a, b = P[s], P[s + 1]; ab = b - a; L = ab @ ab
        t = 0.0 if L == 0 else float(np.clip((p - a) @ ab / L, 0, 1))
        q = a + ab * t; dist = np.linalg.norm(p - q)
        if best is None or dist < best[0]:
            best = (dist, s, t, q)
    return best[1], best[2], lonlat(best[3])[0]


DOWN_SOURCES = 60    # (down_path: at most this many sources tried -- those with the longest ways out first)


def down_path(adj, nodes, lines):
    """(2026-12-12, the user's: "the Ob is still split into disconnected parts") A TRUNK FOLLOWS THE FLOW: OSM draws a
    waterway the way it flows, so a river's trunk is the longest of the shortest DOWNSTREAM paths from a source (a node
    no piece flows into) to a sink (one no piece flows out of). The undirected diameter went down the Ob to 66.25 N and
    670 km back up the Malaya Ob to a braid's dangling head -- unloop then cut the real lower Ob out as a "loop".
    -> [(piece, forward)], or None (no downstream path, or one under half the diameter's length: directions muddled)"""
    out_e, indeg = collections.defaultdict(list), collections.Counter()
    for u in nodes:
        for v, k, fw, L in adj[u]:
            if fw:
                out_e[u].append((v, k, L)); indeg[v] += 1
    sources = [u for u in nodes if out_e[u] and not indeg[u]]
    sinks = {u for u in nodes if indeg[u] and not out_e[u]}
    if not sources or not sinks:
        return None
    if len(sources) > DOWN_SOURCES:
        sources = sorted(sources, key=lambda u: -sum(L for _, _, L in out_e[u]))[:DOWN_SOURCES]
    best = None
    for s in sources:
        dist, back, h = {s: 0.0}, {}, [(0.0, s)]
        while h:
            d, u = heapq.heappop(h)
            if d > dist[u]:
                continue
            for v, k, L in out_e[u]:
                if d + L < dist.get(v, np.inf):
                    dist[v] = d + L; back[v] = (u, k); heapq.heappush(h, (d + L, v))
        for t in sinks:
            if t in dist and (best is None or dist[t] > best[0]):
                best = (dist[t], s, t, back)
    if best is None:
        return None
    total = sum(L for u in nodes for _, _, fw, L in adj[u] if fw)
    if best[0] < 0.25 * total and total > 50:                # (a downstream path far shorter than the river: ways reversed)
        return None
    _, s, t, back = best
    steps, v = [], t
    while v != s:
        u, k = back[v]; steps.append((k, True)); v = u
    return steps[::-1]


def trunks(lines):
    """each river's pieces as a graph: of each connected part, the way between its two ends farthest apart, as one line
    following the flow -> [(river, trunk line, its pieces, [the other pieces])]"""
    by = collections.defaultdict(list)
    for k, (c, p) in enumerate(lines):
        by[p.get("river")].append(k)
    out = []
    for rid, ks in by.items():
        key = lambda q: (int(round(q[0] / config.QUANT_DEG)), int(round(q[1] / config.QUANT_DEG)))
        adj = collections.defaultdict(list)                  # node -> [(node, piece, forward?, km)]
        for k in ks:
            c = lines[k][0]; a, b, L = key(c[0]), key(c[-1]), km(c)
            adj[a].append((b, k, True, L)); adj[b].append((a, k, False, L))
        seen = set()
        for start in list(adj):
            if start in seen:
                continue
            def far(src):                                    # Dijkstra: the farthest node, and how each was reached
                dist, back, h = {src: 0.0}, {}, [(0.0, src)]
                while h:
                    d, u = heapq.heappop(h)
                    if d > dist[u]:
                        continue
                    for v, k, fw, L in adj[u]:
                        if d + L < dist.get(v, np.inf):
                            dist[v] = d + L; back[v] = (u, k, fw); heapq.heappush(h, (d + L, v))
                return max(dist, key=dist.get), back, dist
            a, _, dist = far(start)
            seen |= set(dist)
            steps = down_path(adj, set(dist), lines)
            if steps is None:                                # (no downstream path -- the ways' directions muddled: the diameter)
                b, back, _ = far(a)
                steps, v = [], b
                while v != a:
                    u, k, fw = back[v]; steps.append((k, fw)); v = u
                steps.reverse()                              # a -> b
                with_flow = sum(km(lines[k][0]) * (1 if fw else -1) for k, fw in steps)
                if with_flow < 0:                            # (the flow is b -> a)
                    steps = [(k, not fw) for k, fw in reversed(steps)]
            parts = [lines[k][0] if fw else lines[k][0][::-1] for k, fw in steps]
            c = np.vstack([parts[0]] + [q[1:] for q in parts[1:]]) if parts else None
            used = {k for k, _ in steps}
            comp = {k for u in dist for _, k, _, _ in adj[u]}
            out.append((rid, c, used, sorted(comp - used, key=lambda k: -km(lines[k][0]))))
    return out


def network(lines):
    """-> the kept lines [(lon/lat, river, trunk?)], the points to put into each {line: [(segment, along, point)]}, the
    index of their samples, each river's properties, the ends carried onto a line"""
    tr = trunks(lines)
    river_km = {p.get("river"): p.get("river_km", 0) for _, p in lines}
    props = {p.get("river"): p for _, p in lines}
    # (a river's trunk: of its biggest part; another part's -- a braid's cluster cut off from the rest -- is a piece
    #  like any other, kept only where it runs apart)
    main = {}
    for rid, c, ks, _ in tr:
        if c is not None and km(c) > main.get(rid, (0,))[0]:
            main[rid] = (km(c), id(c))
    # (2026-12-17, the user's: "the Missouri has a gap near the Grand River", "a gap in the Colorado near the Gunnison") A
    # RIVER'S OTHER LONG PARTS IN ITS OWN TURN: its ways broken by a reservoir (the lower Missouri below the Gavins Point
    # dam, the Colorado above Lake Powell) are parts of their own; only its longest was a trunk, the rest waited with
    # the pieces, and a tributary's trunk laid before them took their stretch (the Grand River 15 km down the Missouri to
    # the Chariton, the Gunnison 4 km down the Colorado). A part of TRUNK_PART_KM or more goes with its river's trunk.
    big_part = lambda rid, c: main[rid][1] == id(c) or km(c) >= TRUNK_PART_KM
    todo = [(c, rid, True, ks) for rid, c, ks, _ in sorted(tr, key=lambda x: (-river_km.get(x[0], 0), -km(x[1]) if x[1] is not None else 0))
            if c is not None and big_part(rid, c)]
    # (a part that goes on from its trunk's end -- a gap of a few hundred metres in the river's ways: the Sarthe's last
    #  39 km to Angers -- is the trunk going on)
    ends = collections.defaultdict(list)
    for c, rid, _, _ in todo:
        ends[rid] += [c[0], c[-1]]
    def goes_on(c, rid):
        return any(km(np.array([e, q])) < 1.0 for e in ends[rid] for q in (c[0], c[-1]))
    todo += sorted([(c, rid, goes_on(c, rid), ks) for rid, c, ks, _ in tr if c is not None and not big_part(rid, c)] +
                   [(lines[k][0], rid, False, {k}) for rid, _, _, rest in tr for k in rest], key=lambda x: -km(x[0]))
    log(f"{len(lines):,} pieces of {len(props):,} rivers: {len(main):,} trunks, {len(todo) - len(main):,} other pieces (and trunks of the smaller parts)")
    idx, kept, inserts, attached, used = Index(), [], collections.defaultdict(list), set(), set()
    stats = collections.Counter()

    def snap(k_sample, from_p):                              # the point on the kept line nearest, put into it
        L = int(idx.line[k_sample]); s, t, q = onto(kept[L][0], int(idx.seg[k_sample]), from_p)
        inserts[L].append((s, t, q)); attached.add(pkey(q)); return q

    def consider(c, rid, trunk, need):
        """a line against those kept: its pieces kept that run apart `need` km -> how many"""
        S, j, t, along = samples(c)
        d, near = idx.near(S)
        cov = d < SEP_KM
        if cov.all():
            stats["covered"] += 1; return 0
        # the runs: covered or not; a covered one dropped where it is long, or at an end that does not reach the line
        edges = np.flatnonzero(np.diff(cov.astype(np.int8))) + 1
        runs = [(a, b - 1) for a, b in zip(np.r_[0, edges], np.r_[edges, len(S)])]
        n = len(S)
        def drop(a, b):
            if not cov[a]:
                return False
            if along[b] - along[a] >= PARALLEL_KM:
                return True
            return (a == 0 and d[0] >= TOUCH_KM) or (b == n - 1 and d[-1] >= TOUCH_KM)
        group, groups = [], []
        for a, b in runs:
            if drop(a, b):
                if group: groups.append(group); group = []
            else:
                group.append((a, b))
        if group: groups.append(group)
        got = 0
        for g in groups:
            a, b = g[0][0], g[-1][1]
            # (a trunk's last stretch that reaches a line kept: its mouth, whatever its length -- the Sarthe below the Loir)
            if sum(along[y] - along[x] for x, y in g if not cov[x]) < (min(need, 1.0) if trunk and b == n - 1 and cov[-1] else need):
                stats["short"] += 1; continue
            # the piece from sample a to sample b (a cut end begins on the sample before it, carried onto that line)
            lo, hi = (a - 1 if a > 0 else a), (b + 1 if b < n - 1 else b)
            pts = np.array([lonlat(S[lo])[0]] + [c[v] for v in range(j[lo] + 1, j[hi] + 1)] + [lonlat(S[hi])[0]])
            if lo == 0: pts[0] = c[0]                            # (a line's own end exactly: a node of its river's channels)
            if hi == n - 1: pts[-1] = c[-1]
            if lo == 0 and cov[0]:                           # (an end that reaches a line: onto it)
                pts = np.vstack((snap(near[0], S[0]), pts))
            elif lo > 0:
                pts = np.vstack((snap(near[lo], S[lo]), pts)); stats["cut"] += 1
            if hi == n - 1 and cov[-1]:
                pts = np.vstack((pts, snap(near[-1], S[-1])))
            elif hi < n - 1:
                pts = np.vstack((pts, snap(near[hi], S[hi]))); stats["cut"] += 1
            pts = pts[np.r_[True, np.any(np.abs(np.diff(pts, axis=0)) > 1e-9, axis=1)]]
            if len(pts) < 2:
                continue
            L = len(kept); kept.append((pts, rid, trunk)); got += 1
            S2, j2, _, _ = samples(pts); idx.add(L, S2, j2)
        return got

    for c, rid, trunk, ks in todo:
        if len(c) >= 2 and consider(c, rid, trunk, min(PIECE_KM, 0.4 * km(c)) if trunk else BRANCH_KM):   # (a short river's trunk: the most of it -- the Maine's 11 km)
            used.update(ks)
    log(f"kept {len(kept):,} lines ({stats['covered']:,} pieces the same water as a line kept, {stats['short']:,} pieces too short, {stats['cut']:,} ends carried onto a line)")
    # SIDE ARMS BACK: a side arm kept with an end that meets nothing goes on along its own river's channels (those not
    # kept), the shortest way up to CLOSE_KM, to a point within JOIN_KM of a line kept -- the rest of that arm, kept
    # whatever its length (and carried onto that line)
    gkey = lambda q: (int(round(q[0] / config.QUANT_DEG)), int(round(q[1] / config.QUANT_DEG)))
    adj = collections.defaultdict(lambda: collections.defaultdict(list))
    for k, (c, p) in enumerate(lines):
        if k not in used:
            a, b, L = gkey(c[0]), gkey(c[-1]), km(c)
            adj[p.get("river")][a].append((b, k, True, L, c[-1])); adj[p.get("river")][b].append((a, k, False, L, c[0]))
    free, closed = free_ends(kept, attached), 0
    for L in range(len(kept)):
        c, rid, trunk = kept[L]
        if trunk:
            continue
        for last in (False, True):
            q = c[-1] if last else c[0]
            G = adj.get(rid, {})
            if not free(q) or gkey(q) not in G:
                continue
            dist, back, h, goal = {gkey(q): 0.0}, {}, [(0.0, gkey(q))], None
            while h and goal is None:
                dd, u = heapq.heappop(h)
                if dd > dist[u]:
                    continue
                for v, k, fw, w, at in G[u]:
                    if dd + w < dist.get(v, np.inf) and dd + w <= CLOSE_KM:
                        dist[v] = dd + w; back[v] = (u, k, fw); heapq.heappush(h, (dd + w, v))
                        if idx.near(xyz(at[None]), reach=int(np.ceil(JOIN_KM / SEP_KM)), skip=L)[0][0] < JOIN_KM:
                            goal = v; break
            if goal is None:
                continue
            steps, v = [], goal
            while v != gkey(q):
                u, k, fw = back[v]; steps.append(lines[k][0] if fw else lines[k][0][::-1]); used.add(k); v = u
            path = np.vstack([p if i == 0 else p[1:] for i, p in enumerate(reversed(steps))])   # (from q on)
            if not last:
                path = path[::-1]                            # (into the arm's start)
            closed += consider(path, rid, False, 0) > 0
    log(f"{closed:,} side arms joined back along their own channels")
    return kept, inserts, idx, props, attached


pkey = lambda q: (round(float(q[0]), 7), round(float(q[1]), 7))


def free_ends(kept, attached):
    """the ends that meet nothing: not on another line, not another line's end"""
    n = collections.Counter(pkey(q) for c, _, _ in kept for q in (c[0], c[-1]))
    return lambda q: n[pkey(q)] == 1 and pkey(q) not in attached


def tributary(kept, props, M, L, q, mouth):
    """is line M a tributary of line L's river, where L ends at q? -- Wikidata says M's river flows into L's; or M's own
    downstream end is within JOIN_KM of q (it flows in here) and its river is the shorter (2026-12-10: the Kazym by the
    Ob's end, no item of its own on the map)"""
    wl, wm = props.get(kept[L][1], {}).get("wikidata"), props.get(kept[M][1], {}).get("wikidata")
    if wl and wm and mouth.get(wm) == wl:
        return True
    if kept[M][1] == kept[L][1] or km(np.array([kept[M][0][-1], q])) > JOIN_KM:
        return False
    size = lambda r: props.get(r, {}).get("river_km") or 0
    return size(kept[M][1]) < size(kept[L][1])


def joins(kept, inserts, idx, attached, props):
    """free ends onto the line they are at: an end within TOUCH_KM, a downstream end (or a side arm's) within JOIN_KM -> {line: (point
    before its start, point after its end)} (kept apart: the points put into a line are counted on it as it was)"""
    free, ext, n = free_ends(kept, attached), {}, 0
    mouth = mouths_of({props[rid].get("wikidata") for _, rid, _ in kept} - {None})
    own_tributary = 0
    for L, (c, rid, trunk) in enumerate(kept):
        for last in (False, True):
            q = c[-1] if last else c[0]
            if not free(q):
                continue
            p, most = xyz(q[None]), JOIN_KM if last or not trunk else TOUCH_KM   # (a source stays where it is; a side arm's start is on its river)
            d, i = idx.near(p, reach=int(np.ceil((JOIN_KM + STEP_KM) / SEP_KM)), skip=L)
            if not np.isfinite(d[0]) or d[0] >= most + STEP_KM or d[0] < 1e-6:   # (the samples: STEP_KM apart -- the line itself measured next)
                continue
            M = int(idx.line[i[0]]); s, t, r = onto(kept[M][0], int(idx.seg[i[0]]), p[0])
            if km(np.array([q, r])) >= most:
                continue
            if last and trunk and tributary(kept, props, M, L, q, mouth):                         # (2026-12-10, the user's: "even the Ob is non-continuous" -- a
                own_tributary += 1                               #  river's end is not carried onto its own tributary: the Ob's
                continue                                     #  where its channels change name, onto the Kazym. Left free, onward
                                                             #  takes it on along its channels to its own line further down)
            inserts[M].append((s, t, r)); attached.add(pkey(r))
            h, e = ext.get(L, (None, None)); ext[L] = (h, r) if last else (r, e); n += 1
    log(f"{n:,} free ends carried onto the line they are at ({own_tributary:,} not: a river's end onto its own tributary)")
    # INTO THE RIVER IT FLOWS INTO: a trunk's downstream end still free, within MOUTH_JOIN_KM of a line of the river
    # Wikidata gives as its mouth (P403: the Illinois into the Mississippi, the Havel into the Elbe), carried onto it
    lines_of = collections.defaultdict(list)
    for M, (c, rid, _) in enumerate(kept):
        if props[rid].get("wikidata"): lines_of[props[rid]["wikidata"]].append(M)
    m = 0
    for L, (c, rid, trunk) in enumerate(kept):
        to = mouth.get(props[rid].get("wikidata"))
        if not trunk or not to or ext.get(L, (None, None))[1] is not None:
            continue
        p, best = xyz(c[-1:]), None
        for M in lines_of.get(to, []):
            P = xyz(kept[M][0]); j = int(np.argmin(np.linalg.norm(P - p[0], axis=1)))
            s, t, r = onto(kept[M][0], j, p[0]); d = km(np.array([c[-1], r]))
            if best is None or d < best[0]: best = (d, M, s, t, r)
        # (2026-12-09: an end not free -- on a small river's end beside it, the Tennessee's on the Clarks's 2.5 km short of
        #  the Ohio -- still goes on into its own mouth's river, if that is MOUTH_NEAR_KM near)
        if best and 1e-3 < best[0] < (MOUTH_JOIN_KM if free(c[-1]) else MOUTH_NEAR_KM):
            d, M, s, t, r = best
            inserts[M].append((s, t, r)); attached.add(pkey(r))
            h, _ = ext.get(L, (None, None)); ext[L] = (h, r); m += 1
    log(f"{m:,} free mouths carried onto the river Wikidata says they flow into (within {MOUTH_JOIN_KM:.0f} km)")
    return ext


ARM_MIN_KM = 5.0     # (arms: an arm this long at least)
ARM_END_KM = 2.0     # ...both its ends this near its river's line (or one of them this near the coast: a delta's arm)
ARM_APART_KM = 0.5   # ...and its middle this far from it (not the river's own channel again)
# (2026-12-12) A DELTA'S BRANCHES NAMED FOR THEMSELVES, not for their river: OSM's names of a river's (Wikidata item's)
# branches, drawn as that river like the arms named for it -- the Nile's Rosetta and Damietta branches
DELTA_ARMS = {"Q3392": ["فرع رشيد", "فرع دمياط", "Rosetta Branch", "Damietta Branch", "Rosetta branch", "Damietta branch"]}


def arms(kept, water, props):
    """(2026-12-10, the user's: "we should trace following other names as well when river splits and it's fine to follow
    both paths as in case of Ob") A RIVER'S ARMS: an OSM way named for its river with a word more -- Малая Обь, протока
    Юганская Обь, Mosoni-Duna, Szentendrei-Duna, Alte Donau -- and without an item of its own, is a channel of that
    river: its ways joined by name, an arm that leaves the river and comes back to it (both its ends within ARM_END_KM
    of the river's line, or one of them at the coast: a delta's arm) is drawn as the river. A way so named that meets
    the river at one end only is a tributary (Little Big Creek beside Big Creek) and is left; one named as a river drawn
    of its own (the Malý Dunaj) is that river."""
    import re
    from water import read_tile, TILE, TILES
    words = lambda n: tuple(re.findall(r"\w+", (n or "").lower()))
    lines_of = collections.defaultdict(list)
    for L, (c, rid, _) in enumerate(kept):
        lines_of[rid].append(L)
    drawn = set()                                            # (every name a drawn river bears: an arm so named is that river)
    for p in props.values():
        for n in [p.get("name"), p.get("name_local")] + list(p.get("names_local") or []):
            if n: drawn.add(words(n))
    want = {}                                                # (a river's own name, as words -> its id; the longest river of that name)
    for rid, Ls in lines_of.items():
        p = props.get(rid, {})
        total = sum(km(kept[L][0]) for L in Ls)
        if total < 100:
            continue
        for n in {p.get("name"), p.get("name_local")} - {None}:
            w = words(n)
            if w and len("".join(w)) >= 3 and (w not in want or want[w][1] < total):
                want[w] = (rid, total)
    arm_of = {}                                              # (a delta branch's name -> its river: DELTA_ARMS)
    for rid, p in props.items():
        for n in DELTA_ARMS.get(p.get("wikidata"), ()):
            if rid in lines_of:
                arm_of[n] = rid
                want.setdefault(words(p.get("name")), (rid, 0))
    tiles = set()
    for rid, _ in want.values():
        for L in lines_of[rid]:
            for x, y in kept[L][0][::20]:
                tiles.add((int(np.floor(x / TILE)), int(np.floor(y / TILE))))
    found = collections.defaultdict(list)                    # ((river, the arm's name) -> its ways)
    for i, j in sorted(tiles):
        if not os.path.exists(os.path.join(TILES, f"{i}_{j}.pkl")):
            continue
        for s_, g, oid, name, wd, w in read_tile(i, j):
            if g == "line" and name in arm_of:
                found[(arm_of[name], name)].append((oid, shapely.from_wkb(w))); continue
            if g != "line" or not name or wd:
                continue
            ws = words(name)
            if ws in drawn or ws in want:
                continue
            hit = None
            for k in range(len(ws)):                         # (the river's name within it, as whole words)
                for m in range(k + 1, min(len(ws), k + 4) + 1):
                    if ws[k:m] in want and (hit is None or m - k > len(hit)):
                        hit = ws[k:m]
            if hit:
                found[(want[hit][0], name)].append((oid, shapely.from_wkb(w)))
    added, why = 0, collections.Counter()
    for (rid, name), ways in found.items():
        seen, parts = set(), []
        for oid, g in ways:
            if oid in seen: continue
            seen.add(oid); parts.append(g)
        merged = shapely.line_merge(shapely.union_all(parts))
        own = shapely.MultiLineString([kept[L][0] for L in lines_of[rid] if len(kept[L][0]) > 1])
        for g in shapely.get_parts(merged):
            c = shapely.get_coordinates(g)
            if len(c) < 2 or km(c) < ARM_MIN_KM:
                why["short"] += 1; continue
            near = lambda q, k: own.distance(shapely.Point(q)) < deg_at(k, q[1])
            at_coast = lambda q: len(water.coast_tree.query(shapely.Point(q), predicate="dwithin", distance=deg_at(ARM_END_KM, q[1]))) > 0
            a, b = near(c[0], ARM_END_KM), near(c[-1], ARM_END_KM)
            if not ((a and b) or (a and at_coast(c[-1])) or (b and at_coast(c[0]))):
                why["meets its river at one end only"] += 1; continue
            mid = c[len(c) // 2]
            if near(mid, ARM_APART_KM):
                why["along the river itself"] += 1; continue
            if b and not a:                                  # (drawn from the river: the end on it first)
                c = c[::-1]
            kept.append((c, rid, False)); added += 1
            why[props.get(rid, {}).get("name") or rid] += 0
    log(f"arms: {added:,} channels named for their river drawn as it ({len(found):,} names looked at; not: "
        f"{ {k: v for k, v in why.items() if v} })")
    return kept


def mouths_of(qids):
    """each river's mouth (Wikidata P403, a river's item: where it flows into) -> {qid: qid} (cached: local/map/raw/wd_river_mouth.json)"""
    path = os.path.join(ROOT, "local/map/raw/wd_river_mouth.json")
    got = json.load(open(path)) if os.path.exists(path) else {}
    todo = sorted(q for q in qids if q not in got)
    if todo:
        from fetch_points import sparql
        for i in range(0, len(todo), 400):
            vals = " ".join(f"wd:{q}" for q in todo[i:i + 400])
            found = {}
            for b in sparql(f"SELECT ?r ?m WHERE {{ VALUES ?r {{ {vals} }} ?r wdt:P403 ?m . }}"):
                found.setdefault(b["r"]["value"].rsplit("/", 1)[1], b["m"]["value"].rsplit("/", 1)[1])
            for q in todo[i:i + 400]:
                got[q] = found.get(q)
        json.dump(got, open(path, "w"))
    return {q: m for q, m in got.items() if m}


def apply_inserts(kept, inserts, ext):
    out = []
    for L, (c, rid, trunk) in enumerate(kept):
        ins = sorted(inserts.get(L, []), key=lambda x: (x[0], x[1]))
        if ins:
            parts, last = [], 0
            for s, t, q in ins:
                parts.append(c[last:s + 1]); parts.append(q[None]); last = s + 1
            parts.append(c[last:])
            c = np.vstack(parts)
        h, e = ext.get(L, (None, None))
        c = np.vstack([x for x in (None if h is None else h[None], c, None if e is None else e[None]) if x is not None])
        out.append((c, rid, trunk))
    return out


def water_of(world):
    """the map's own water, as drawn: its land (the rest is sea), its lakes, its coast"""
    arcs = decode(world)
    geoms = [g for k in ("continents", "islands", "land") for g in world["objects"].get(k, {"geometries": []})["geometries"]]   # (land: a file of before the split)
    ok = lambda r: len(r) >= 4                                # (a ring the grid shrank under 4 points: none)
    poly = lambda p: shapely.Polygon(ring(arcs, p[0]), [h for h in (ring(arcs, h) for h in p[1:]) if ok(h)])
    land = [poly(g["arcs"]) for g in geoms if g["type"] == "Polygon" and ok(ring(arcs, g["arcs"][0]))]
    land += [poly(p) for g in geoms if g["type"] == "MultiPolygon" for p in g["arcs"] if ok(ring(arcs, p[0]))]
    lg = [(g, a) for g in world["objects"]["lakes"]["geometries"] for a in ([g["arcs"]] if g["type"] == "Polygon" else g["arcs"]) if ok(ring(arcs, a[0]))]
    lakes = [shapely.Polygon(ring(arcs, a[0])) for g, a in lg]
    dammed = np.array([g.get("properties", {}).get("type") == "reservoir" for g, a in lg])
    coast_ids = sorted({i if i >= 0 else ~i for line in world["objects"]["coastline"]["geometries"][0]["arcs"] for i in line})
    coast = [shapely.LineString(arcs[i]) for i in coast_ids]
    return SimpleNamespace(land=land, land_tree=shapely.STRtree(land), lakes=lakes, lake_tree=shapely.STRtree(lakes), dammed=dammed,
                           coast_ids=coast_ids, coast=coast, coast_tree=shapely.STRtree(coast))


def deg_at(k, lat):
    return k / 111.2 / max(0.2, np.cos(np.radians(lat)))


def onward(kept, water, idx, props, attached):
    """a free downstream end short of the map's water (on land, no lake or other line near) goes on along OSM's
    waterways (local/map/raw/water.parquet's river centerlines, as code/tools/map/water.py cut them into local/map/work/water_tiles/), whatever their
    name -- the shortest way, up to ONWARD_KM -- to where they reach the sea, the coast or a lake; or another line of
    the network, if that way is the river's own (its name, a local one, or its item; or no name): a river renamed for
    its last stretch (the Liri as the Garigliano), an estuary's channel (the Xi's), a mouth beyond a lake OSM maps
    without a centerline through it. Then on to the coast or the lake shore as any other mouth (mouths).
    (2026-12-08, the user's: "the Diyala is interrupted, the Hasa never reaches the Tigris") FARTHER, UNDER ANY NAME:
    up to FAR_KM along ways of any name, to a line of the river's own further down (a stretch OSM names only in another
    language: the Diyala's as the Sirwan in Kurdish -- the way between is the river's) or of the river Wikidata says it
    flows into (P403), or a way found so before: the Hasa down the Adhaim into the Tigris. A named way of another river
    on the way is drawn as that river (a line of its own, its OSM name); the unnamed ones are the river's."""
    from water import read_tile, TILE, TILES
    if not os.path.exists(os.path.join(TILES, "done")):
        log(f"onward: {TILES} missing (code/tools/map/water.py makes it) -- skipped"); return kept
    free = free_ends(kept, attached)
    on_land = lambda q: len(water.land_tree.query(shapely.Point(q), predicate="intersects")) > 0
    tiles = collections.OrderedDict()
    mouth = mouths_of({p.get("wikidata") for p in props.values()} - {None})
    for _ in range(3):   # (and the mouths' mouths: the Hasa flows into the Adhaim, not drawn, the Adhaim into the Tigris)
        mouth.update(mouths_of(set(mouth.values()) - set(mouth)))

    def tile(i, j):
        """a tile's ways: (rows, their tree, the ways starting at each point)"""
        if (i, j) not in tiles:
            f = os.path.join(TILES, f"{i}_{j}.pkl")
            rows = [(shapely.get_coordinates(shapely.from_wkb(w)), name, wd) for s, g, _, name, wd, w in (read_tile(i, j) if os.path.exists(f) else []) if g == "line"]
            starts = collections.defaultdict(list)
            for k, (c, _, _) in enumerate(rows):
                starts[pkey(c[0])].append(((i, j), k))
            tiles[(i, j)] = (rows, None, starts)
            while len(tiles) > TILE_CACHE:
                tiles.popitem(last=False)
        tiles.move_to_end((i, j))
        return tiles[(i, j)]

    def tree_of(i, j):
        rows, tree, starts = tile(i, j)
        if tree is None and rows:
            tree = shapely.STRtree([shapely.LineString(c) for c, _, _ in rows]); tiles[(i, j)] = (rows, tree, starts)
        return rows, tree

    def row(rk):
        return tile(*rk[0])[0][rk[1]]

    def starting(q):
        """the ways that start at point q (of its tile, or a tile it borders)"""
        i, j = int(np.floor(q[0] / TILE)), int(np.floor(q[1] / TILE))
        out = list(tile(i, j)[2].get(pkey(q), ()))
        fx, fy = q[0] / TILE - i, q[1] / TILE - j
        for di, dj in ((-1 if fx < 1e-6 else 1 if fx > 1 - 1e-6 else 0, 0), (0, -1 if fy < 1e-6 else 1 if fy > 1 - 1e-6 else 0)):
            if di or dj:
                out += tile(i + di, j + dj)[2].get(pkey(q), ())
        return list(dict.fromkeys(out))

    starts_xy = {}

    def hops(q, path):
        """the ways starting within HOP_KM of q (not on the path already): over a break between two of a river's ways"""
        i, j = int(np.floor(q[0] / TILE)), int(np.floor(q[1] / TILE)); out = []
        lim = HOP_KM / 111.2
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                key = (i + di, j + dj)
                if key not in starts_xy:
                    rows = tile(*key)[0]
                    starts_xy[key] = np.array([c[0] for c, _, _ in rows]) if rows else np.zeros((0, 2))
                xy = starts_xy[key]
                if not len(xy):
                    continue
                d = np.hypot((xy[:, 0] - q[0]) * np.cos(np.radians(q[1])), xy[:, 1] - q[1])
                for k in np.nonzero((d < lim) & (d > 1e-9))[0].tolist():
                    if (key, k) not in path:
                        out.append((key, k))
        return out

    def reached(p, L):
        """the water this point is at -> ("sea" | "coast" | "lake" | "river", the point to end on, the line) or None"""
        P = shapely.Point(p)
        if not on_land(p):
            return "sea", p, None
        for k in water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, p[1])).tolist():
            h = shapely.ops.nearest_points(water.lakes[k].boundary, P)[0]
            return "lake", np.array([h.x, h.y]) if not water.lakes[k].contains(P) else p, None
        if len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(STEP_KM, p[1]))):
            return "coast", p, None
        d, i = idx.near(xyz(p[None]), reach=1, skip=L)
        if d[0] < TOUCH_KM:
            return "river", p, int(idx.line[i[0]])
        return None

    got, made = collections.Counter(), set()
    drawn_wd = {pp.get("wikidata") for pp in props.values()} - {None}
    todo = []
    for L, (c, rid, trunk) in enumerate(kept):
        q = c[-1]
        if not free(q) or not on_land(q):
            continue
        P = shapely.Point(q)
        if len(water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))) or len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(TOUCH_KM, q[1]))):
            continue
        d, ii = idx.near(xyz(q[None]), reach=int(np.ceil((JOIN_KM + STEP_KM) / SEP_KM)), skip=L)
        if d[0] < JOIN_KM + STEP_KM:                         # (joins carries it onto that line -- unless that line is its own
            M = int(idx.line[ii[0]])                         #  tributary: the Ob's end by the Kazym, where its channels change
            if not (trunk and tributary(kept, props, M, L, q, mouth)):   #  name -- 2026-12-10)
                continue
        todo.append((int(np.floor(q[0] / TILE)), int(np.floor(q[1] / TILE)), L))
    log(f"onward: {len(todo):,} free ends short of the water")
    for i, j, L in sorted(todo):
        c, rid, trunk = kept[L]
        q = c[-1]; P = shapely.Point(q)
        rows0, tree = tree_of(i, j)
        if tree is None:
            continue
        p = props.get(rid, {})
        own_names = {p.get("name")} | set(p.get("names_local") or []) - {None}
        own = lambda k: row(k)[1] is None or row(k)[1] in own_names or (row(k)[2] and row(k)[2] == p.get("wikidata"))
        into, q_ = set(), mouth.get(p.get("wikidata"))
        while q_ and q_ not in into and len(into) < 4:      # (the river's mouth, and on down the chain: a mouth not drawn leads on)
            into.add(q_); q_ = mouth.get(q_)
        # (2026-12-08: the Nile stopped at Cairo -- its delta's branches are OSM's Rosetta and Damietta, named for
        # themselves, ~230 km to the sea) SEAWARD: a long river whose mouth Wikidata names but no line draws (a sea,
        # a lake) goes on along ways of any name, up to FAR_KM, to the sea, the coast or a lake
        seaward = (p.get("river_km") or 0) >= SEAWARD_KM and bool(into) and not (into & drawn_wd)
        def goal(M):                                         # (a line a way of any name may lead to)
            r2 = kept[M][1]
            w2 = props.get(r2, {}).get("wikidata")
            return r2 == rid or r2 in made or w2 in into or (w2 is not None and w2 == p.get("wikidata"))
        heap, seen, best, n = [], {}, None, 0
        for k in tree.query(P, predicate="dwithin", distance=deg_at(0.3, q[1])).tolist():
            g = shapely.LineString(rows0[k][0])
            rest = shapely.get_coordinates(shapely.ops.substring(g, g.project(P), g.length))
            if len(rest) > 1:
                heapq.heappush(heap, (0.0, n, (((i, j), k),), rest)); n += 1
        while heap and n < 200000:                           # (Dijkstra over the ways, from the end: the nearest water)
            dist, _, path, w = heapq.heappop(heap)
            along = np.concatenate(([dist], dist + np.cumsum(np.linalg.norm(np.diff(xyz(w), axis=0), axis=1) * R)))
            mine = all(own(k) for k in path)
            named = mine and any(row(k)[1] is not None for k in path)   # (the river's own ways by its name: followed as far as any)
            hit, stop = None, False
            for v in range(1, len(w)):
                if along[v] > FAR_KM:
                    stop = True; break
                r = reached(w[v], L)
                if r and ((mine and (along[v] <= ONWARD_KM or named)) or (r[0] == "river" and goal(r[2])) or (seaward and r[0] != "river")):
                    hit = (v, r); break
                if r and r[0] == "river":
                    cM = kept[r[2]][0]                       # (a tributary's mouth, a channel's head on the way: passed by,
                    if min(km(np.array([w[v], cM[-1]])), km(np.array([w[v], cM[0]]))) < 3 * TOUCH_KM:   #  2026-12-08 --
                        continue                             #  it had stopped every long search at the first one in)
                    stop = True; break
                if r and not mine and r[0] in ("sea", "coast"):   # (a foreign way into the sea: not this river's; through a lake -- a reservoir on it -- it goes on)
                    stop = True; break
            if hit:
                best = (path, w, hit); break
            if stop or seen.get(pkey(w[-1]), np.inf) <= along[-1]:
                continue
            seen[pkey(w[-1])] = along[-1]
            nxt = starting(w[-1])
            if not nxt and len(path) < 400:                  # (a way ending short of anything: on over a small break in
                nxt = hops(w[-1], path)                      #  OSM's centerlines, to a way starting near -- 2026-12-08)
            for k in nxt:
                heapq.heappush(heap, (along[-1], n, path + (k,), row(k)[0])); n += 1
        if best is None:
            continue
        # the way found, again from the end: each step's coordinates (the last up to the hit), and its name
        path, w, (v, (kind, end, M)) = best
        g = shapely.LineString(row(path[0])[0])
        steps = [shapely.get_coordinates(shapely.ops.substring(g, g.project(P), g.length))] if len(path) > 1 else []
        steps += [row(k)[0] for k in path[1:-1]]
        steps.append(np.vstack((w[:v + 1], [end])) if kind == "lake" else w[:v + 1])
        same = kind == "river" and kept[M][1] == rid
        # (each step drawn as the river it is: the river's own -- its names, or all the way when it leads to its own
        #  line further down -- or another's by its OSM name; an unnamed way goes with the one before it)
        segs, cur = [], (rid, [c])
        for k, st in zip(path, steps):
            nm = row(k)[1]
            # (2026-12-12, the user's: "we cannot stop a river like that -- that rule is higher priority": a long river
            #  carried seaward to its own water is that river all the way -- the Nile through its delta, the Rosetta
            #  branch's name (فرع رشيد) kept among its other names)
            if seaward and nm is not None and not own(k):
                nl = props[rid].get("names_local") or []
                nl = nl.split("|") if isinstance(nl, str) else nl
                if nm not in nl:
                    props[rid]["names_local"] = list(nl) + [nm]
            lab = rid if same or seaward or own(k) and nm is not None else (f"w:{nm}@{round(st[0][0] / 5)}_{round(st[0][1] / 5)}" if nm else cur[0])
            if lab != cur[0]:
                segs.append(cur); start = cur[1][-1][-1]
                cur = (lab, [start[None], st])
                if lab not in props:   # (2026-12-09, the user's: the Hasa "dropped" where it turns Khassa -- the way on had
                    #  river_km 0, so the map hid it wherever it showed the Hasa: a way on, downstream, carries the
                    #  river's water -- its size, and so the map's rank, at least the river's that flows on into it)
                    props[lab] = {"name": nm, "river": lab, "wikidata": row(k)[2], "width_m": p.get("width_m"), "width_max_m": p.get("width_max_m"),
                                  "river_km": p.get("river_km") or 0, "names_local": [nm], "wikipedias": 0}
                    made.add(lab)
                elif lab in made:
                    props[lab]["river_km"] = max(props[lab]["river_km"] or 0, p.get("river_km") or 0)
            else:
                cur[1].append(st)
        segs.append(cur)
        for z, (lab, sts) in enumerate(segs):
            cc = np.vstack(sts)
            cc = cc[np.r_[True, np.any(np.abs(np.diff(cc, axis=0)) > 1e-9, axis=1)]]
            if z == 0:
                kept[L] = (cc, rid, trunk); M2 = L; k0 = len(c) - 1
            else:
                kept.append((cc, lab, True)); M2 = len(kept) - 1; k0 = 0
            if len(cc) - k0 >= 2:                            # (indexed: a later end may reach it)
                S2, j2, _, _ = samples(cc[k0:]); idx.add(M2, S2, j2 + k0)
        got[kind + (" (own line further down)" if same else "")] += 1
    log(f"onward: {sum(got.values()):,} ends on along OSM's waterways, to {dict(got)}; {len(made):,} rivers drawn on the way")
    return kept


def one_river(r, props):
    """a river's one key: the relations riverlevels.py knows for one river (SAME_INTO, SAME: the Yarlung Tsangpo and the
    Jamuna are the Brahmaputra), then its Wikidata item"""
    global _SAME
    if "_SAME" not in globals():
        from riverlevels import SAME_INTO, SAME
        _SAME = dict(SAME_INTO, **{a: b for a, b in SAME})
    for _ in range(3):
        r = _SAME.get(r, r)
    return props.get(r, {}).get("wikidata") or r


UNTURN_KM = 3.0      # (unturn: a line's tail that turns back and lies all within this of its own earlier course is cut)


def unturn(kept):
    """A LINE THAT DOUBLES BACK AT ITS END: its tail jumps back (a long segment heading against the line's way) onto
    stretches it has already run -- a backwards piece of OSM's centerlines joined on (the Red Deer's at Gleniffer Lake
    ran on to the dam, then 28 km back up to its own course above it: its end sat upstream, where no fill looks
    ahead). Cut at the turn, the end is again the line's real end."""
    out, n = [], 0
    for c, rid, trunk in kept:
        cut = None
        for i in range(len(c) - 2, max(1, len(c) - 14), -1):
            seg = np.array([(c[i + 1][0] - c[i][0]) * np.cos(np.radians(c[i][1])), c[i + 1][1] - c[i][1]])
            b = c[max(0, i - 6)]
            head = np.array([(c[i][0] - b[0]) * np.cos(np.radians(c[i][1])), c[i][1] - b[1]])
            if np.linalg.norm(seg) * 111 < 2 or not np.linalg.norm(head) or np.dot(seg, head) / np.linalg.norm(seg) / np.linalg.norm(head) > -0.3:
                continue
            before = shapely.LineString(c[:i + 1])
            if all(before.distance(shapely.Point(p)) <= deg_at(UNTURN_KM, p[1]) for p in c[i + 1:]):
                cut = i + 1
            break
        if cut is not None:
            c = c[:cut]; n += 1
        out.append((c, rid, trunk))
    log(f"unturn: {n} lines' tails doubling back onto their own course cut")
    return out


def bridges(kept, attached, water, props):
    """(2026-12-08) A GAP IN A RIVER no way of OSM's fills -- a stretch unmapped, a gorge under a dam, a border: a free
    downstream end within BRIDGE_KM of a free start of the same river, lying ahead of it (within 75 degrees of the way
    the river was going), not at a lake or the coast, goes on straight to it: the Tobol's, the Selenga's, the Teesta's"""
    free = free_ends(kept, attached)
    same = lambda r: one_river(r, props)                     # (one river in two relations -- the Yarlung Tsangpo's and the
    ends_of = collections.Counter((same(rid), pkey(q)) for c, rid, _ in kept for q in (c[0], c[-1]))   #  Brahmaputra's: by its item)
    mouth = mouths_of({p.get("wikidata") for p in props.values()} - {None})   # (and on into the river it flows into, as
    onto = lambda r: [same(r)] + ([mouth[props[r]["wikidata"]]] if props.get(r, {}).get("wikidata") in mouth else [])   #  Wikidata has it: the Yarlung Tsangpo's end, the Brahmaputra's start)
    starts = collections.defaultdict(list)                   # (a restart: no line of its own river meets it)
    for M, (c, rid, _) in enumerate(kept):
        if ends_of[(same(rid), pkey(c[0]))] == 1:
            starts[same(rid)].append(M)
    used, n = set(), 0
    for L, (c, rid, trunk) in enumerate(kept):
        q = c[-1]
        if not free(q) or len(c) < 2:
            continue
        P = shapely.Point(q)
        if len(water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))) or len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(MOUTH_KM, q[1]))):
            continue
        back = c[max(0, len(c) - 6)]
        go = np.array([(q[0] - back[0]) * np.cos(np.radians(q[1])), q[1] - back[1]])
        best = None
        for M in [M for r_ in onto(rid) for M in starts.get(r_, ())]:
            if M == L or M in used:
                continue
            s0 = kept[M][0][0]; dkm = km(np.array([q, s0]))
            if dkm < 1e-3 or dkm > (BRIDGE_BIG_KM if (props.get(rid, {}).get("river_km") or 0) >= 400 else BRIDGE_KM):
                continue
            to = np.array([(s0[0] - q[0]) * np.cos(np.radians(q[1])), s0[1] - q[1]])
            if np.linalg.norm(go) > 0 and np.dot(go, to) / (np.linalg.norm(go) * np.linalg.norm(to)) < np.cos(np.radians(75 if dkm > 6 else 120)):
                continue
            if best is None or dkm < best[0]:
                best = (dkm, M)
        if best:
            M = best[1]; used.add(M)
            kept[L] = (np.vstack((c, kept[M][0][:1])), rid, trunk); n += 1
    # (a river into a lake -- a reservoir --, its own restart further down not on the shore: below the dam. The outflow
    #  drawn from the shore nearest the restart to it: the White River's out of Table Rock Lake -- 2026-12-08)
    outs = 0
    near_lake = lambda p_, k_: water.lake_tree.query(shapely.Point(p_), predicate="dwithin", distance=deg_at(k_, p_[1])).tolist()
    for L, (c, rid, trunk) in enumerate(list(kept)):
        q = c[-1]
        if not free(q) or len(c) < 2:
            continue
        lk = near_lake(q, LAKE_KM)
        if not lk:
            continue
        lake = water.lakes[lk[0]]
        for M in [M for r_ in onto(rid) for M in starts.get(r_, ())]:
            if M == L or M in used:
                continue
            s0 = kept[M][0][0]
            if near_lake(s0, LAKE_KM):
                continue
            shore = shapely.ops.nearest_points(lake.boundary, shapely.Point(s0))[0]
            sh = np.array([shore.x, shore.y]); dkm = km(np.array([sh, s0]))
            if dkm > BRIDGE_KM or dkm < 1e-3:
                continue
            used.add(M); kept.append((np.array([sh, s0]), kept[M][1], True)); outs += 1
            break
    log(f"bridges: {outs:,} outflows drawn from a lake to the river's restart below it")
    log(f"bridges: {n:,} gaps in a river bridged (up to {BRIDGE_KM:.0f} km, ahead)")
    return kept


def ne_fill(kept, attached, water, props):
    """(2026-12-08) A GAP IN A RIVER where OSM has no centerline at all -- a stretch mapped only as water areas, a gorge
    (the Albany's, the Okavango's, the Brahmaputra's great bend): a free downstream end and a free start of the same
    river, up to NE_FILL_KM apart, both within NE_NEAR_KM of one of Natural Earth's river centerlines (local/map/raw/ne), joined
    along that centerline between them -- not straight"""
    path = os.path.join(os.path.dirname(__file__), "..", "..", "..", "local", "map", "raw", "ne", "ne_10m_rivers_lake_centerlines.geojson")
    if not os.path.exists(path):
        log("ne_fill: no Natural Earth rivers -- skipped"); return kept
    NE = []
    for f in json.load(open(path))["features"]:
        g = shapely.geometry.shape(f["geometry"])
        g = shapely.ops.linemerge(g) if g.geom_type == "MultiLineString" else g
        NE += [p for p in getattr(g, "geoms", [g]) if p.geom_type == "LineString"]
    tree = shapely.STRtree(NE)
    free = free_ends(kept, attached)
    same = lambda r: one_river(r, props)                     # (one river in two relations -- the Yarlung Tsangpo's and the
    ends_of = collections.Counter((same(rid), pkey(q)) for c, rid, _ in kept for q in (c[0], c[-1]))   #  Brahmaputra's: by its item)
    mouth = mouths_of({p.get("wikidata") for p in props.values()} - {None})   # (and on into the river it flows into, as
    onto = lambda r: [same(r)] + ([mouth[props[r]["wikidata"]]] if props.get(r, {}).get("wikidata") in mouth else [])   #  Wikidata has it: the Yarlung Tsangpo's end, the Brahmaputra's start)
    by_river = collections.defaultdict(list)
    for M, (c, rid, _) in enumerate(kept):
        if len(c) > 1:
            by_river[same(rid)].append(M)
    river_geom = {}
    def geom_of(r_, skip=None):                              # (a river's lines, one but `skip`)
        ls = [kept[M][0] for M in by_river.get(r_, ()) if M != skip]
        return shapely.MultiLineString(ls) if ls else None
    starts = collections.defaultdict(list)                   # (a start no line of its own river meets: a tributary
    for M, (c, rid, _) in enumerate(kept):                   #  joining there does not make it less a restart)
        if ends_of[(same(rid), pkey(c[0]))] == 1:
            # (2026-12-12: and no line of its river passes it -- the Po's delta branch at 12.05 E starts ON the Po, and
            #  the Adda had been filled 170 km along Natural Earth's Po to it)
            G = geom_of(same(rid), skip=M)
            if G is not None and G.distance(shapely.Point(c[0])) < deg_at(TOUCH_KM, c[0][1]):
                continue
            starts[same(rid)].append(M)
    alltree = shapely.STRtree([shapely.LineString(c) if len(c) > 1 else shapely.Point(c[0]) for c, _, _ in kept])
    used, n, why = set(), 0, collections.Counter()
    for L, (c, rid, trunk) in enumerate(kept):
        q = c[-1]
        if not free(q) or len(c) < 2 or not any(r_ in starts for r_ in onto(rid)):
            continue
        P = shapely.Point(q)
        if len(water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))) or len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(MOUTH_KM, q[1]))):
            why["at a lake or the coast"] += 1; continue
        near = tree.query(P, predicate="dwithin", distance=deg_at(NE_NEAR_KM, q[1])).tolist()
        if not near:
            why["no centerline at the end"] += 1; continue
        into_r = [r_ for r_ in onto(rid)[1:]]                # (the river it flows into within JOIN_KM already: joined there, not filled on)
        if any((G := geom_of(r_)) is not None and G.distance(P) < deg_at(JOIN_KM + 1, q[1]) for r_ in into_r):
            why["at the river it flows into"] += 1; continue
        best = None
        for M in [M for r_ in onto(rid) for M in starts.get(r_, ())]:
            if M == L or M in used:
                continue
            s0 = kept[M][0][0]; dkm = km(np.array([q, s0]))
            if dkm < 1e-3 or dkm > NE_FILL_KM:
                continue
            S0 = shapely.Point(s0)
            for k in near:
                g = NE[k]
                if g.distance(S0) > deg_at(NE_NEAR_KM, s0[1]):
                    continue
                a, b = g.project(P), g.project(S0)
                sub = shapely.get_coordinates(shapely.ops.substring(g, min(a, b), max(a, b)))
                if a > b:
                    sub = sub[::-1]
                if len(sub) < 2 or km(sub) > 3 * dkm + 10:
                    continue
                if best is None or dkm < best[0]:
                    best = (dkm, M, sub)
        if not best:
            why["no restart near the centerline"] += 1
        if best and shadows(best[2], alltree, kept, {L, best[1]}, rid):
            why["along another river"] += 1; best = None
        if best:
            dkm, M, sub = best; used.add(M)
            kept[L] = (np.vstack((c, sub, kept[M][0][:1])), rid, trunk); n += 1
    log(f"ne_fill: {n:,} gaps in a river filled along Natural Earth's centerlines (up to {NE_FILL_KM:.0f} km); not: {dict(why)}")
    return kept


SHADOW_KM = 20.0     # (a fill or a way onward that runs this long within SEP_KM of another river's line: that river, not this one)


def shadows(sub, tree, kept, skip, rid):
    """does the stretch run along another river's line -- SHADOW_KM of it within SEP_KM (the Adda along the Po)?"""
    S, _, _, along = samples(np.asarray(sub))
    if len(S) < 2 or along[-1] < SHADOW_KM:
        return False
    ll = lonlat(S)
    pts = shapely.points(ll)
    near = np.zeros(len(S), bool)
    for k in tree.query(shapely.buffer(shapely.LineString(sub), SEP_KM / 111.0)).tolist():
        if k in skip or kept[k][1] == rid:
            continue
        near |= shapely.distance(pts, tree.geometries[k]) * 111.0 < SEP_KM
    step = np.diff(along, prepend=0.0)
    return float(step[near].sum()) >= SHADOW_KM


class WatchCounter:
    """(debugging dem_fill: DEM_WATCH=name,Q... logs why each end of those rivers is left)"""
    def __init__(self, inner, name, q):
        self.inner, self.name, self.q = inner, name, q
    def __getitem__(self, k):
        return self.inner[k]
    def __setitem__(self, k, v):
        log(f"dem_fill watch: {self.name} end {self.q[0]:.3f},{self.q[1]:.3f}: {k}"); self.inner[k] = v


def dem_fill(kept, attached, water, props):
    """(2026-12-08) A GAP IN A RIVER no way of OSM's and no centerline of Natural Earth's fills (the Albany's, the Grande's,
    the Manambolo's: mapped as water areas only): a free downstream end and a restart of the same river (or of the one
    it flows into) DEM_KM_MIN..DEM_KM_MAX apart, the restart ahead, joined along the valley floor -- the cheapest way over the ground's
    heights (local/map/raw/dem, an arc-minute a cell), the low ground cheap, every metre over the lower end dear. Only down the
    valley: the restart no higher than the end (DEM_UP m leeway), the way over no ridge (DEM_RIDGE m over both ends:
    two rivers of one name across a watershed are not joined), and not winding (DEM_WIND times the straight way)"""
    import ground
    D = ground.heights()
    if D is None:
        log("dem_fill: no heights (code/tools/map/dem.py) -- skipped"); return kept
    free = free_ends(kept, attached)
    same = lambda r: one_river(r, props)
    mouth = mouths_of({p.get("wikidata") for p in props.values()} - {None})
    onto = lambda r: [same(r)] + ([mouth[props[r]["wikidata"]]] if props.get(r, {}).get("wikidata") in mouth else [])
    ends_of = collections.Counter((same(rid), pkey(q)) for c, rid, _ in kept for q in (c[0], c[-1]))
    starts = collections.defaultdict(list)
    for M, (c, rid, _) in enumerate(kept):
        if ends_of[(same(rid), pkey(c[0]))] == 1:
            starts[same(rid)].append(M)
    drains = set()                                          # (rivers whose water gets out: an end on another line, at a lake, or by the sea)
    for c, rid, _ in kept:
        q = c[-1]
        if not free(q) or len(water.coast_tree.query(shapely.Point(q), predicate="dwithin", distance=deg_at(DEM_SEA_KM, q[1]))) \
                or len(water.lake_tree.query(shapely.Point(q), predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))):
            drains.add(same(rid))
    watch = set(filter(None, os.environ.get("DEM_WATCH", "").split(",")))
    used, n, why = set(), 0, collections.Counter()
    for L, (c, rid, trunk) in enumerate(kept):
        q = c[-1]
        if not free(q) or len(c) < 2 or not any(r_ in starts for r_ in onto(rid)):
            continue
        why = why.inner if isinstance(why, WatchCounter) else why
        if watch and (props.get(rid, {}).get("name") in watch or props.get(rid, {}).get("wikidata") in watch):
            why = WatchCounter(why, props[rid].get("name"), q)
        P = shapely.Point(q)
        if len(water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))) or len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(MOUTH_KM, q[1]))):
            continue
        cands = sorted((km(np.array([q, kept[M][0][0]])), M) for r_ in onto(rid) for M in starts.get(r_, ()) if M != L and M not in used)
        cands = [(d, M) for d, M in cands if DEM_KM_MIN <= d <= DEM_KM_MAX][:2]
        back = c[max(0, len(c) - 8)]
        go = np.array([(q[0] - back[0]) * np.cos(np.radians(q[1])), q[1] - back[1]])
        unit = lambda v: v / (np.linalg.norm(v) or 1)
        if not cands:
            continue
        done = False
        for dkm, M in cands:
            s0, s1 = kept[M][0][0], kept[M][0][min(7, len(kept[M][0]) - 1)]
            to = np.array([(s0[0] - q[0]) * np.cos(np.radians(q[1])), s0[1] - q[1]])
            on = np.array([(s1[0] - s0[0]) * np.cos(np.radians(q[1])), s1[1] - s0[1]])
            if np.dot(unit(go), unit(to)) < 0 or np.dot(unit(to), unit(on)) < -0.2:   # (ahead of the end; the restart going on away)
                why["not ahead"] += 1; continue
            w = ground.window(D, (min(q[0], s0[0]), min(q[1], s0[1]), max(q[0], s0[0]), max(q[1], s0[1])), 0.25, max_cells=4e5)
            if w is None:
                continue
            E, X, Y, st = w
            cell = lambda p_: (int(np.clip(round((Y[0, 0] - p_[1]) * 60 / st), 0, E.shape[0] - 1)), int(np.clip(round((p_[0] - X[0, 0]) * 60 / st), 0, E.shape[1] - 1)))
            a, b = cell(q), cell(s0)
            def surface(u):                                  # (a lake's floor -- local/map/raw/dem has the Havel lakes' depths, -12 m
                h = float(E[u])                              #  at Ketzin -- read as its water's surface: the lowest ground
                if h >= 0:                                   #  round it)
                    return h
                sub = E[max(0, u[0] - 3):u[0] + 4, max(0, u[1] - 3):u[1] + 4]
                return float(sub[sub >= 0].min()) if (sub >= 0).any() else h
            ea, eb = surface(a), surface(b)
            if eb > ea + DEM_UP:
                why["restart higher"] += 1; continue
            floor = min(ea, eb)
            cost = 1.0 + np.maximum(0.0, E - floor) / 10.0
            dist = np.full(E.shape, np.inf); dist[a] = 0.0; prev = {}
            heap = [(0.0, a)]
            while heap:                                      # (Dijkstra over the cells, 8 ways)
                d0, u = heapq.heappop(heap)
                if u == b:
                    break
                if d0 > dist[u]:
                    continue
                for dr in (-1, 0, 1):
                    for dc in (-1, 0, 1):
                        if dr or dc:
                            v = (u[0] + dr, u[1] + dc)
                            if 0 <= v[0] < E.shape[0] and 0 <= v[1] < E.shape[1]:
                                nd = d0 + cost[v] * (1.4142 if dr and dc else 1.0)
                                if nd < dist[v]:
                                    dist[v] = nd; prev[v] = u; heapq.heappush(heap, (nd, v))
            if b not in prev:
                continue
            path, u = [], b
            while u != a:
                path.append(u); u = prev[u]
            path = path[::-1][:-1]
            if max((float(E[v]) for v in path), default=floor) > max(ea, eb) + DEM_RIDGE:
                why["over a ridge"] += 1; continue
            pts = np.array([[X[v], Y[v]] for v in path]) if path else np.zeros((0, 2))
            way = np.vstack(([q], pts, [s0]))
            for _ in range(3):                               # (smoothed: Chaikin's corners cut, the ends kept)
                Q = 0.75 * way[:-1] + 0.25 * way[1:]; R_ = 0.25 * way[:-1] + 0.75 * way[1:]
                way = np.vstack(([way[0]], np.column_stack((Q, R_)).reshape(-1, 2), [way[-1]]))
            if km(way) > DEM_WIND * dkm + 5:
                why["winding"] += 1; continue
            hs = [float(E[v]) for v in path] + [ea, eb]
            if dkm > 30 and max(hs) - min(hs) < DEM_RELIEF and same(rid) not in drains:   # (flat ground: no valley the heights show, and the river's water ends inland -- the Kalahari's; a river out to the sea goes on over its flat: the Albany through Lake St Joseph, a lake not on the map)
                why["flat"] += 1; continue
            own = [K for r_ in onto(rid) for K in range(len(kept)) if K not in (L, M) and same(kept[K][1]) == r_][:50]
            if own:                                          # (not along a line of the river's own: back up it, or beside it)
                T = shapely.STRtree([shapely.LineString(kept[K][0]) for K in own if len(kept[K][0]) > 1])
                mid = way[len(way) // 5: len(way) - len(way) // 5]
                near_ = sum(1 for p_ in mid if len(T.query(shapely.Point(p_), predicate="dwithin", distance=deg_at(3.0, p_[1]))))
                if len(mid) and near_ > 0.3 * len(mid):
                    why["along its own line"] += 1; continue
            used.add(M); kept[L] = (np.vstack((c, way[1:-1], [s0])), rid, trunk); n += 1; done = True
            break
    why = why.inner if isinstance(why, WatchCounter) else why
    log(f"dem_fill: {n:,} gaps in a river filled down the valley floor (local/map/raw/dem); not: {dict(why)}")
    return kept


def mouth_fill(kept, attached, water, props):
    """(2026-12-09, the user's: "link to the next river based on its known mouth") A RIVER INTO ITS KNOWN MOUTH: a river
    whose Wikidata mouth (P403) is a river on the map, and no line of which reaches it, is carried from its downstream
    end nearest that river to it down the ground -- the cheapest way over the heights (local/map/raw/dem) to ANY cell of
    the mouth river's line (a confluence is mid-line, not at a start: dem_fill's), the low ground cheap, every metre
    over the end dear; over no ridge (DEM_RIDGE m over the end), not winding past MOUTH_WIND times the straight way.
    The way ends exactly on a point of the mouth river's line (its arcs are cut there: a junction). Up to MOUTH_FILL_KM;
    an end in the sea, at a lake or by the coast stays (the river's own mouth)."""
    import ground
    D = ground.heights()
    if D is None:
        log("mouth_fill: no heights -- skipped"); return kept
    free = free_ends(kept, attached)
    mouth = mouths_of({p.get("wikidata") for p in props.values()} - {None})
    lines_of = collections.defaultdict(list)
    for M, (c, rid, _) in enumerate(kept):
        q_ = props.get(rid, {}).get("wikidata")
        if q_: lines_of[q_].append(M)
    by_river = collections.defaultdict(list)
    for L, (c, rid, _) in enumerate(kept):
        by_river[one_river(rid, props)].append(L)
    all_tree = shapely.STRtree([shapely.LineString(c) if len(c) > 1 else shapely.Point(c[0]) for c, _, _ in kept])
    heads = collections.defaultdict(set)                     # (where a line starts -> the rivers starting there)
    for c, rid, _ in kept:
        heads[pkey(c[0])].add(one_river(rid, props))
    n, why = 0, collections.Counter()
    watch = set(filter(None, os.environ.get("MOUTH_WATCH", "").split(",")))
    for r_, Ls in by_river.items():
        rid = kept[Ls[0]][1]; to = mouth.get(props.get(rid, {}).get("wikidata"))
        targets = [M for M in lines_of.get(to, []) if M not in Ls]
        if not to or not targets:
            if props.get(rid, {}).get("name") in watch: log(f"  mouth_fill {props[rid].get('name')}: mouth {to} not on the map")
            continue
        T = [kept[M][0] for M in targets]
        Tall = np.vstack(T); Tx = xyz(Tall)
        best = None                                          # (its end nearest the mouth river; if any of its lines is on it already: done)
        for L in Ls:
            c = kept[L][0]
            for q in (c[0], c[-1]):
                d = float(np.min(np.linalg.norm(Tx - xyz(q[None])[0], axis=1))) * R   # (xyz: the unit sphere)
                if d < 0.05:
                    best = "on"; break
            if best == "on":
                break
            q = c[-1]; d = float(np.min(np.linalg.norm(Tx - xyz(q[None])[0], axis=1))) * R
            if best is None or d < best[0]:
                best = (d, L)
        if best == "on" or best is None:
            if props.get(rid, {}).get("name") in watch: log(f"  mouth_fill {props[rid].get('name')}: {best!r} (a line on its mouth river already)")
            continue
        dkm, L = best; c = kept[L][0]; q = c[-1]
        if pkey(q) in heads and heads[pkey(q)] - {one_river(rid, props)}:   # (it goes on as another river: the Hasa as the Khassa, at its head -- that one carries it on)
            why["goes on as another river"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: goes on as another river") if props.get(rid, {}).get("name") in watch else None); continue
        if False:   # (2026-12-09: an end on another river -- the Iguazu's, the Mureș's -- goes on too; a way along a line kept is refused below)
            why["end not free"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: end not free") if props.get(rid, {}).get("name") in watch else None); continue
        if dkm < 0.5 or dkm > MOUTH_FILL_KM:
            why["too near" if dkm < 0.5 else "too far"] += 1; continue
        P = shapely.Point(q)
        if len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(MOUTH_KM, q[1]))) or \
                len(water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))):
            why["at the sea or a lake"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: at the sea or a lake") if props.get(rid, {}).get("name") in watch else None); continue
        near = Tall[np.linalg.norm(Tx - xyz(q[None])[0], axis=1) * R < (dkm * 2.2 + 20)]
        lo, hi = np.minimum(near.min(0), q), np.maximum(near.max(0), q)
        w = ground.window(D, (lo[0], lo[1], hi[0], hi[1]), 0.2, max_cells=6e5)
        if w is None:
            continue
        E, X, Y, st = w
        cell = lambda p_: (int(np.clip(round((Y[0, 0] - p_[1]) * 60 / st), 0, E.shape[0] - 1)), int(np.clip(round((p_[0] - X[0, 0]) * 60 / st), 0, E.shape[1] - 1)))
        goal = {}
        for C in T:                                          # (the mouth river's cells, densified: a point every half cell)
            for a_, b_ in zip(C[:-1], C[1:]):
                k = max(1, int(np.ceil(np.abs(b_ - a_).max() * 120 / st)))
                for f in np.linspace(0, 1, k + 1):
                    pt = a_ + (b_ - a_) * f; u = cell(pt)
                    if 0 < u[0] < E.shape[0] - 1 and 0 < u[1] < E.shape[1] - 1:
                        goal.setdefault(u, pt)
        a = cell(q)
        if not goal or a in goal:
            why["no cells"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: no cells") if props.get(rid, {}).get("name") in watch else None); continue
        ea = float(E[a]) if E[a] >= 0 else 0.0
        cost = 1.0 + np.maximum(0.0, E - ea) / 10.0
        dist = np.full(E.shape, np.inf); dist[a] = 0.0; prev = {}; heap = [(0.0, a)]; hit = None
        while heap:
            d0, u = heapq.heappop(heap)
            if u in goal:
                hit = u; break
            if d0 > dist[u]:
                continue
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr or dc:
                        v = (u[0] + dr, u[1] + dc)
                        if 0 <= v[0] < E.shape[0] and 0 <= v[1] < E.shape[1]:
                            nd = d0 + cost[v] * (1.4142 if dr and dc else 1.0)
                            if nd < dist[v]:
                                dist[v] = nd; prev[v] = u; heapq.heappush(heap, (nd, v))
        if hit is None:
            why["no way"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: no way") if props.get(rid, {}).get("name") in watch else None); continue
        path, u = [], hit
        while u != a:
            path.append(u); u = prev[u]
        path = path[::-1][:-1]
        if max((float(E[v]) for v in path), default=ea) > ea + DEM_RIDGE:
            why["over a ridge"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: over a ridge") if props.get(rid, {}).get("name") in watch else None); continue
        end = goal[hit]                                      # (onto the mouth river's own line: its nearest point there)
        j = int(np.argmin(np.linalg.norm(Tx - xyz(end[None])[0], axis=1))); end = Tall[j]
        way = np.vstack(([q], np.array([[X[v], Y[v]] for v in path]).reshape(-1, 2), [end]))
        for _ in range(3):                                   # (smoothed: Chaikin's, the ends kept)
            Q = 0.75 * way[:-1] + 0.25 * way[1:]; R_ = 0.25 * way[:-1] + 0.75 * way[1:]
            way = np.vstack(([way[0]], np.column_stack((Q, R_)).reshape(-1, 2), [way[-1]]))
        straight = km(np.array([q, end]))
        hs = [float(E[v]) for v in path] + [ea]
        if straight > 30 and max(hs) - min(hs) < DEM_RELIEF:   # (a plain: no valley the heights show -- the way would be a ruler's)
            why["flat"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: flat") if props.get(rid, {}).get("name") in watch else None); continue
        if km(way) > MOUTH_WIND * straight + 5:
            why["winding"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: winding") if props.get(rid, {}).get("name") in watch else None); continue
        mid = way[len(way) // 5: len(way) - len(way) // 5]   # (not along a line already drawn: that river carries it on)
        if len(mid) and straight > 10:                  # (a short step into the river beside a small one's mouth: the Tennessee's past the Clarks)
            hits = sum(1 for p_ in mid if any(K not in Ls and K not in targets for K in
                       all_tree.query(shapely.Point(p_), predicate="dwithin", distance=deg_at(2.0, p_[1])).tolist()))
            if hits > 0.3 * len(mid):
                why["along another river"] += 1; (log(f"  mouth_fill {props[rid].get('name')}: along another river") if props.get(rid, {}).get("name") in watch else None); continue
        kept[L] = (np.vstack((c, way[1:])), kept[L][1], kept[L][2]); n += 1
        if props.get(rid, {}).get("name") in os.environ.get("MOUTH_WATCH", "").split(","):
            log(f"  mouth_fill {props[rid].get('name')}: {straight:.0f} km straight, {km(way):.0f} km along the ground")
    log(f"mouth_fill: {n:,} rivers carried down the ground into the river Wikidata says they flow into; not: {dict(why)}")
    return kept


OUTLET_KM, OUTLET_UP = 60.0, 20.0   # (outlets: a free downstream end this near water followed down the ground to it; the water no higher than this over it)


def outlets(kept, attached, water, props):
    """(2026-12-11, the user's: "no river ending without any continuation in another river or lake") A RIVER INTO THE
    NEAREST WATER: a downstream end still free after every fill above (not by the coast, MOUTH_KM, nor at a lake, LAKE_KM)
    is carried down the ground to the nearest water within OUTLET_KM -- the cheapest way over the heights
    (local/map/raw/dem) to any cell of another river's line, a lake's shore or the coast, reached no higher than
    OUTLET_UP m over the end (not up onto a river above it, nor back to its own tributary). Not over a ridge
    (DEM_RIDGE), not winding (MOUTH_WIND), not across a plain the heights show no valley in for over 30 km (a river
    that ends inland -- the Finke, the Tarim, a wadi -- stays as it is: its water does end there). The way ends on a
    point of that water's line: a river's is made a junction by joins(), the coast's and a shore's by mouths() and
    code/tools/map/borders.py."""
    import ground
    D = ground.heights()
    if D is None:
        log("outlets: no heights -- skipped"); return kept
    free = free_ends(kept, attached)
    all_tree = shapely.STRtree([shapely.LineString(c) if len(c) > 1 else shapely.Point(c[0]) for c, _, _ in kept])
    heads = collections.defaultdict(set)
    for c, rid, _ in kept:
        heads[pkey(c[0])].add(one_river(rid, props))
    n, why, far = 0, collections.Counter(), []
    for L, (c, rid, trunk) in enumerate(kept):
        q = c[-1]
        if not free(q) or len(c) < 2:
            continue
        P = shapely.Point(q)
        if len(water.coast_tree.query(P, predicate="dwithin", distance=deg_at(MOUTH_KM, q[1]))) or \
                len(water.lake_tree.query(P, predicate="dwithin", distance=deg_at(LAKE_KM, q[1]))):
            continue
        if heads[pkey(q)] - {one_river(rid, props)}:          # (it goes on as another river from here)
            continue
        me = one_river(rid, props)
        reach = deg_at(OUTLET_KM, q[1])
        geoms = [kept[K][0] for K in all_tree.query(P, predicate="dwithin", distance=reach).tolist()
                 if K != L and one_river(kept[K][1], props) != me and len(kept[K][0]) > 1]
        geoms += [np.asarray(water.lakes[k].exterior.coords) for k in water.lake_tree.query(P, predicate="dwithin", distance=reach).tolist()]
        geoms += [np.asarray(water.coast[k].coords) for k in water.coast_tree.query(P, predicate="dwithin", distance=reach).tolist()]
        if not geoms:
            why["nothing within reach"] += 1; far.append(props.get(rid, {}).get("name")); continue
        box = (q[0] - reach, q[1] - OUTLET_KM / 111.2, q[0] + reach, q[1] + OUTLET_KM / 111.2)
        w = ground.window(D, box, 0.05, max_cells=6e5)
        if w is None:
            continue
        E, X, Y, st = w
        cell = lambda p_: (int(np.clip(round((Y[0, 0] - p_[1]) * 60 / st), 0, E.shape[0] - 1)), int(np.clip(round((p_[0] - X[0, 0]) * 60 / st), 0, E.shape[1] - 1)))
        inside = lambda p_: box[0] <= p_[0] <= box[2] and box[1] <= p_[1] <= box[3]
        goal = {}
        for C in geoms:                                      # (the water's cells, densified: a point every half cell)
            for a_, b_ in zip(C[:-1], C[1:]):
                if not (inside(a_) or inside(b_)): continue
                k = max(1, int(np.ceil(np.abs(b_ - a_).max() * 120 / st)))
                for f in np.linspace(0, 1, k + 1):
                    pt = a_ + (b_ - a_) * f; u = cell(pt)
                    if 0 < u[0] < E.shape[0] - 1 and 0 < u[1] < E.shape[1] - 1:
                        goal.setdefault(u, pt)
        a = cell(q)
        goal.pop(a, None)
        if not goal:
            why["nothing within reach"] += 1; far.append(props.get(rid, {}).get("name")); continue
        ea = float(E[a]) if E[a] >= 0 else 0.0
        cost = 1.0 + np.maximum(0.0, E - ea) / 10.0
        dist = np.full(E.shape, np.inf); dist[a] = 0.0; prev = {}; heap = [(0.0, a)]; hit = None
        while heap:
            d0, u = heapq.heappop(heap)
            if d0 > dist[u]:
                continue
            if u in goal and float(E[u]) <= ea + OUTLET_UP:
                hit = u; break
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr or dc:
                        v = (u[0] + dr, u[1] + dc)
                        if 0 <= v[0] < E.shape[0] and 0 <= v[1] < E.shape[1]:
                            nd = d0 + cost[v] * (1.4142 if dr and dc else 1.0)
                            if nd < dist[v]:
                                dist[v] = nd; prev[v] = u; heapq.heappush(heap, (nd, v))
        if hit is None:
            why["no way down"] += 1; far.append(props.get(rid, {}).get("name")); continue
        path, u = [], hit
        while u != a:
            path.append(u); u = prev[u]
        path = path[::-1][:-1]
        if max((float(E[v]) for v in path), default=ea) > ea + DEM_RIDGE:
            why["over a ridge"] += 1; continue
        end = goal[hit]
        straight = km(np.array([q, end]))
        if straight > OUTLET_KM * 1.2:
            why["too far"] += 1; far.append(props.get(rid, {}).get("name")); continue
        way = np.vstack(([q], np.array([[X[v], Y[v]] for v in path]).reshape(-1, 2), [end]))
        for _ in range(3):                                   # (smoothed: Chaikin's, the ends kept)
            Q = 0.75 * way[:-1] + 0.25 * way[1:]; R_ = 0.25 * way[:-1] + 0.75 * way[1:]
            way = np.vstack(([way[0]], np.column_stack((Q, R_)).reshape(-1, 2), [way[-1]]))
        hs = [float(E[v]) for v in path] + [ea]
        if straight > 30 and max(hs) - min(hs) < DEM_RELIEF:
            why["flat"] += 1; far.append(props.get(rid, {}).get("name")); continue
        if km(way) > MOUTH_WIND * straight + 5:
            why["winding"] += 1; continue
        kept[L] = (np.vstack((c, way[1:])), rid, trunk); n += 1
    log(f"outlets: {n:,} rivers carried down the ground into the nearest water; not: {dict(why)}"
        + (f"; ending inland: {', '.join(sorted({str(x) for x in far})[:40])}" if far else ""))
    return kept


def mouths(kept, world, attached, water):
    """the free downstream ends: cut at the coast if in the sea, carried on to it if near -> (kept, the points into the coast)"""
    land_tree, lakes, lake_tree = water.land_tree, water.lakes, water.lake_tree
    coast_ids, coast, coast_tree = water.coast_ids, water.coast, water.coast_tree
    free = free_ends(kept, attached)
    on_land = lambda q: len(land_tree.query(shapely.Point(q), predicate="intersects")) > 0
    into, cut, carried = [], 0, 0
    for L, (c, rid, trunk) in enumerate(kept):
        q = c[-1]
        if not free(q):
            continue
        deg = lambda k: k / 111.2 / max(0.2, np.cos(np.radians(q[1])))
        if not on_land(q):                                   # in the sea: cut where it last crosses the coast
            v = len(c) - 1
            while v > 0 and not on_land(c[v]):
                v -= 1
            if v == 0 and not on_land(c[0]):
                continue
            seg = shapely.LineString(c[v:v + 2])
            hits = [(h, i) for i in coast_tree.query(seg, predicate="intersects") for h in shapely.get_parts(shapely.intersection(seg, coast[i])) if h.geom_type == "Point"]
            if not hits:
                continue
            h, i = min(hits, key=lambda x: seg.project(x[0]))
            c = np.vstack((c[:v + 1], [[h.x, h.y]])); cut += 1
        else:                                                # near the coast, not at a lake: on to it
            P = shapely.Point(q)
            near = coast_tree.query(P, predicate="dwithin", distance=deg(MOUTH_KM))
            if not len(near):
                continue
            i = min(near, key=lambda i: coast[i].distance(P))
            lake = lake_tree.query(P, predicate="dwithin", distance=deg(LAKE_KM))
            if len(lake):                                    # (a lake whose shore there is the coast -- the Caspian -- is the sea)
                k = min(lake, key=lambda k: lakes[k].distance(P))
                shore = shapely.ops.nearest_points(lakes[k].boundary, P)[0]
                if lakes[k].distance(P) < coast[i].distance(P) and coast[i].distance(shore) >= deg(TOUCH_KM):
                    continue
            h = shapely.ops.nearest_points(coast[i], P)[0]
            if km(np.array([q, [h.x, h.y]])) >= MOUTH_KM:
                continue
            c = np.vstack((c, [[h.x, h.y]])); carried += 1
        kept[L] = (c, rid, trunk)
        into.append((coast_ids[i], c[-1]))
    log(f"mouths: {cut:,} cut at the coast, {carried:,} carried on to it")
    return kept, into


def coast_points(world, into):
    """the mouths put into the coast's arcs (on the grid; already there: nothing)"""
    q = config.QUANT_DEG
    by = collections.defaultdict(list)
    for a, p in into:
        by[a].append((int(round((p[0] + 180) / q)), int(round((p[1] + 90) / q))))
    n = 0
    for a, pts in by.items():
        P = np.cumsum(np.array(world["arcs"][a], dtype=np.int64), axis=0)
        for g in pts:
            if np.any(np.all(P == g, axis=1)):
                continue
            f = P.astype(float); x = np.array(g, float)
            ab = f[1:] - f[:-1]; L = (ab ** 2).sum(1); L[L == 0] = 1
            t = np.clip(((x - f[:-1]) * ab).sum(1) / L, 0, 1)
            s = int(np.argmin(((f[:-1] + ab * t[:, None] - x) ** 2).sum(1)))
            P = np.vstack((P[:s + 1], [g], P[s + 1:])); n += 1
        world["arcs"][a] = np.vstack((P[:1], np.diff(P, axis=0))).tolist()
    log(f"{n:,} mouths put into the coast")


LAKE_DASH_KM = 12.0  # a stretch between two lakes shorter than this: the line goes on across both
LAKE_STEP_KM = 0.3   # through_lakes: the line walked a point at least every this far
LAKE_GAP_KM = 1.0    # a river's stretch across a lake of the map's this long or longer is not drawn (the lake is)


def densify(c, step_km):
    """a line with a point put in at least every step_km -> (its points, which of them are the line's own)"""
    seg = np.linalg.norm(np.diff(xyz(c), axis=0), axis=1) * R
    n = np.maximum(1, np.ceil(seg / step_km).astype(int))
    t = np.concatenate([np.arange(k) / k for k in n])
    i = np.repeat(np.arange(len(seg)), n)
    D = np.vstack((c[i] + (c[i + 1] - c[i]) * t[:, None], c[-1:]))
    return D, np.r_[t == 0, True]


def shore(a, b, lakes):
    """where the step from a (in a lake) to b (out of it) crosses the shore: the crossing nearest b"""
    x = shapely.get_coordinates(shapely.intersection(shapely.linestrings([a, b]), shapely.boundary(lakes)))
    return x[np.argmin(np.linalg.norm(x - b, axis=1))][None] if len(x) else a[None]


LAST_KM = 5.0        # (last_ends) a downstream end still free this near a shore or another line: carried onto it
ON_KM = 0.05         # ...one this near a shore's line is on it already


def last_ends(kept, water, props):
    """(2026-12-11, the user's: "not have a river ending without any continuation in another river or lake") THE LAST
    LOOK AT THE ENDS: the stages after joins -- the mouths, the stretches across lakes cut out, the loops cut out -- leave
    some downstream ends free again a little short of what they flow into (the Reuss 0.6 km short of the Aare). Each
    still touching nothing, not on a shore's line, is carried the straight way onto the nearest within LAST_KM: a point
    of the coast's or a lake's line (its own point, so the end is one of the shore's), or another river's line (the point
    put into it, so it is cut there: a junction) -- never onto its own tributary (joins' rule)."""
    q = config.QUANT_DEG
    key = lambda p: (int(round((p[0] + 180) / q)), int(round((p[1] + 90) / q)))
    count = collections.Counter()
    on_line = collections.defaultdict(set)
    for L, (c, _, _) in enumerate(kept):
        if len(c) < 2: continue
        count[key(c[0])] += 1; count[key(c[-1])] += 1
        for p in c: on_line[key(p)].add(L)
    shore = [np.asarray(g.exterior.coords) for g in water.lakes] + [np.asarray(g.coords) for g in water.coast]
    sp = np.vstack(shore); stree = cKDTree(xyz(sp))
    lines = [shapely.LineString(c) if len(c) >= 2 else None for c, _, _ in kept]
    ltree = shapely.STRtree([l if l is not None else shapely.Point(0, 0) for l in lines])
    mouth = mouths_of({props[rid].get("wikidata") for _, rid, _ in kept} - {None})
    n, why, add = collections.Counter(), collections.Counter(), collections.defaultdict(list)
    for L, (c, rid, trunk) in enumerate(kept):
        if len(c) < 2: continue
        e = c[-1]; k = key(e)
        if count[k] > 1 or len(on_line[k]) > 1: continue          # (meets another line)
        P = shapely.Point(e); reach = deg_at(LAST_KM, e[1])
        sd = min([water.lakes[i].exterior.distance(P) for i in water.lake_tree.query(P, predicate="dwithin", distance=reach).tolist()] +
                 [water.coast[i].distance(P) for i in water.coast_tree.query(P, predicate="dwithin", distance=reach).tolist()], default=np.inf)
        if sd <= deg_at(ON_KM, e[1]):
            continue                                              # (on the shore already)
        best = None
        d, i = stree.query(xyz(np.array([e]))[0], distance_upper_bound=LAST_KM / R)
        if np.isfinite(d):
            best = (d * R, "water", sp[i])
        for M in ltree.query(P, predicate="dwithin", distance=reach).tolist():
            if M == L or lines[M] is None: continue
            r = shapely.ops.nearest_points(lines[M], P)[0]
            dk = km(np.array([e, [r.x, r.y]]))
            if dk >= LAST_KM or (best and dk >= best[0]): continue
            if tributary(kept, props, M, L, e, mouth):
                why["own tributary"] += 1; continue
            best = (dk, M, np.array([r.x, r.y]))
        if best is None:
            why["nothing within reach"] += 1; continue
        dk, to, r = best
        kept[L] = (np.vstack((c, r[None])), rid, trunk)
        if to == "water": n["onto a shore"] += 1
        else: add[to].append(r); n["into another line"] += 1
    for M, rs in add.items():                                     # (the points put into the lines they meet: at their nearest segment)
        c, rid, trunk = kept[M]
        for r in rs:
            A, B = c[:-1], c[1:]; AB = B - A; LL = (AB * AB).sum(1)
            t = np.clip(((r - A) * AB).sum(1) / np.where(LL > 0, LL, 1), 0, 1)
            j = int(np.argmin(np.hypot(*(A + AB * t[:, None] - r).T)))   # (the segment it lies on)
            if not (np.allclose(r, c[j]) or np.allclose(r, c[j + 1])):
                c = np.vstack((c[:j + 1], r[None], c[j + 1:]))
        kept[M] = (c, rid, trunk)
    log(f"last_ends: {dict(n)} carried onto what they were short of (within {LAST_KM:g} km); not: {dict(why)}")
    return kept


def through_lakes(kept, water):
    """(2026-12-03) A RIVER THROUGH A LAKE stops at its shore and goes on from the shore where it leaves: its line
    across the lake (OSM's centerline over the water, or water.py's bridge over a gap) is cut out where it runs
    LAKE_GAP_KM or more inside one of the map's lakes -- the Rhine into Lake Constance and out of it at Stein, the
    Volga's reservoirs. A shorter dip (a bay's corner) stays.
    (2026-12-03, the user's) A RESERVOIR IS THE RIVER: dammed water (lakes of type reservoir) is not cut out -- the
    Yangtze, the Yellow River, the Volga, the Dnieper run on unbroken through theirs. And no dash between two lakes: a
    stretch out of them shorter than LAKE_DASH_KM, lake on both its ends, goes with the lakes either side (the line on
    across them both)."""
    out, cut, dashes = [], 0, 0
    for c, rid, trunk in kept:
        L = shapely.linestrings(c)
        near = [k for k in water.lake_tree.query(L, predicate="intersects").tolist() if not water.dammed[k]]
        if not near:
            out.append((c, rid, trunk)); continue
        lakes = shapely.union_all([shapely.make_valid(water.lakes[k]) for k in near])   # (a lake's ring may cross itself)
        # (2026-12-09, the user's: Tidan "through some bug creates a bundle") THE STRETCHES OUT OF THE LAKES BY THEIR PLACE
        # ON THE LINE: the line is walked point by point (a point every ~LAKE_STEP_KM put in), each in a lake or not --
        # not found again by projecting their ends onto it, which, where the line runs back past itself (a way on through
        # a lake's channels), finds the earlier pass and drew a stretch backwards over others: Tidan's 208 km made 2,781.
        D, orig = densify(c, LAKE_STEP_KM)
        inside = shapely.contains_xy(lakes, D[:, 0], D[:, 1])
        if inside.all():                                    # (all of it in a lake: left as it is)
            out.append((c, rid, trunk)); continue
        if not inside.any():
            out.append((c, rid, trunk)); continue
        at = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(xyz(D), axis=0), axis=1) * R)]
        st = np.flatnonzero(np.diff(np.r_[0, (~inside).astype(np.int8)]) == 1)
        en = np.flatnonzero(np.diff(np.r_[(~inside).astype(np.int8), 0]) == -1)
        runs = [[int(i), int(j)] for i, j in zip(st, en)]
        merged = [runs[0]]
        for i, j in runs[1:]:
            if at[i] - at[merged[-1][1]] < LAKE_GAP_KM:
                merged[-1][1] = j
            else:
                merged.append([i, j]); cut += 1
        runs, k = merged, 1                                 # (a dash between two lakes: one run with both its neighbours)
        while k < len(runs) - 1:
            if at[runs[k][1]] - at[runs[k][0]] < LAKE_DASH_KM:
                runs[k - 1][1] = runs[k + 1][1]; del runs[k:k + 2]; cut -= 2; dashes += 1
            else:
                k += 1
        if len(runs) == 1 and runs[0][0] == 0 and runs[0][1] == len(D) - 1:
            out.append((c, rid, trunk)); continue
        for i, j in runs:
            keep = [i] + [q for q in range(i + 1, j) if orig[q]] + [j]
            cc = D[keep]
            if i > 0:                                       # (the ends on the shore itself)
                cc = np.vstack((shore(D[i - 1], D[i], lakes), cc))
            if j < len(D) - 1:
                cc = np.vstack((cc, shore(D[j + 1], D[j], lakes)))
            if len(cc) >= 2 and km(cc) >= 0.5:
                out.append((cc, rid, trunk))
    log(f"lakes: {cut:,} stretches across a lake cut out (reservoirs not; {dashes:,} dashes between lakes joined over them)")
    return out


LOOP_KM = 5000.0     # (unloop: a loop this long or shorter, where a line crosses its own course, is cut out -- 2026-12-09: every
                     #  one: a river passes no point twice, so the stretch between is always a detour: the Ob down one arm of
                     #  its lower delta and back up the other, 952 km)


def crossings(c):
    """the first pair of a line's segments that cross (not neighbours) -> (i, j, the point) or None"""
    segs = shapely.linestrings(np.stack((c[:-1], c[1:]), axis=1))
    tree = shapely.STRtree(segs)
    a, b = tree.query(segs, predicate="intersects")
    m = b > a + 1
    if not m.any():
        return None
    for i, j in sorted(zip(a[m].tolist(), b[m].tolist()), key=lambda ij: ij[1] - ij[0]):
        if i == 0 and j == len(segs) - 1 and (c[0] == c[-1]).all():
            continue                                         # (a ring's ends)
        x = shapely.intersection(segs[i], segs[j])
        p = shapely.get_coordinates(x)
        if len(p):
            return i, j, p[0]
    return None



DUP_SHARE = 0.6       # (a river with no Wikidata item lying this much along a larger river's line: that river again)
TAIL_KM = 5.0         # (a river's last stretch this long or more along a larger river: it has met it -- it ends there)


def unshadow(kept, props):
    """(2026-12-12: mapcheck's RIVERS -- Tel and Ong both drawn on to the Mahanadi side by side, Caine and San Pedro
    into the Grande, the Mitta Mitta along the Murray; "Iguaçu" a second line along the Iguazu) ONE LINE A VALLEY:
    a river of no Wikidata item whose line lies DUP_SHARE or more within SEP_KM of a larger river's is dropped (the
    same water under another spelling); a river whose last TAIL_KM or more runs within SEP_KM of a larger river's line
    ends where that begins, on the larger river's nearest point (so the two meet)."""
    size = lambda rid: (float(props.get(rid, {}).get("river_km") or 0), props.get(rid, {}).get("wikipedias") or 0)
    geoms = [shapely.LineString(c) if len(c) > 1 else None for c, _, _ in kept]
    ok = [k for k, g in enumerate(geoms) if g is not None]
    tree = shapely.STRtree([geoms[k] for k in ok])
    sep = SEP_KM / 111.2
    def near_larger(k, pts):                                 # (per point: the larger river's piece it lies by, or -1)
        rid = kept[k][1]
        P = shapely.points(pts)
        out = np.full(len(pts), -1)
        pi, gi = tree.query(P, predicate="dwithin", distance=sep)
        for a, b in zip(pi.tolist(), gi.tolist()):
            j = ok[b]
            if kept[j][1] != rid and size(kept[j][1]) > size(rid):
                out[a] = j
        return out
    # the duplicates
    by = collections.defaultdict(list)
    for k in ok:
        by[kept[k][1]].append(k)
    drop = set()
    for rid, ks in by.items():
        if props.get(rid, {}).get("wikidata"):
            continue
        n = m = 0
        for k in ks:
            pts = shapely.get_coordinates(shapely.segmentize(geoms[k], 0.01))
            nl = near_larger(k, pts); n += len(pts); m += int((nl >= 0).sum())
        if n and m >= DUP_SHARE * n:
            drop.add(rid)
    # the tails
    out, cut = [], 0
    for k, (c, rid, trunk) in enumerate(kept):
        if rid in drop:
            continue
        if geoms[k] is not None and len(c) > 2:
            nl = near_larger(k, c[:, :2])
            if nl[-1] >= 0:
                s = len(c) - 1
                while s > 0 and nl[s - 1] >= 0:
                    s -= 1
                if km(c[s:]) >= TAIL_KM and s >= 1:
                    B = kept[nl[-1]][0]
                    v = c[s].copy(); v[:2] = B[np.argmin(((B[:, :2] - c[s, :2]) ** 2).sum(axis=1)), :2]   # (its end on the larger river's nearest point)
                    c = np.vstack([c[:s + 1], v[None]])
                    cut += 1
        out.append((c, rid, trunk))
    log(f"unshadow: {len(drop)} rivers dropped as a larger river's line again ({sorted(props.get(r, {}).get('name') or r for r in drop)[:30]}); "
        f"{cut} lines ended where they meet the larger river they ran along")
    return out

def head_links(kept, props):
    """HEAD_LINKS: each such river's line nearest the link prepended with the link's ways, from the line of the river it
    leaves to the river's head (joins then puts that end onto the other's line)"""
    from water import read_tile, TILE, TILES
    if not os.path.exists(os.path.join(TILES, "done")):
        log(f"head links: {TILES} missing -- skipped"); return kept
    made = 0
    for wd, names, from_wd in HEAD_LINKS:
        mine = [L for L, (c, rid, _) in enumerate(kept) if props.get(rid, {}).get("wikidata") == wd]
        other = [L for L, (c, rid, _) in enumerate(kept) if props.get(rid, {}).get("wikidata") == from_wd]
        if not mine or not other:
            log(f"head links: {wd} or {from_wd} not drawn -- skipped"); continue
        L = min(mine, key=lambda L: min(km(np.array([kept[L][0][0, :2], kept[M][0][j, :2]])) for M in other for j in range(0, len(kept[M][0]), max(1, len(kept[M][0]) // 400))))
        head = kept[L][0][0, :2]
        i, j = int(np.floor(head[0] / TILE)), int(np.floor(head[1] / TILE))
        ways = []
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                for _s, g, _, name, _wd, w in read_tile(i + di, j + dj) if os.path.exists(os.path.join(TILES, f"{i + di}_{j + dj}.pkl")) else []:
                    if g == "line" and name in names:
                        c = shapely.get_coordinates(shapely.from_wkb(w))
                        if km(np.array([c[0], head])) < LINK_KM or km(np.array([c[-1], head])) < LINK_KM:
                            ways.append(c)
        if not ways:
            log(f"head links: no way named {names} near {wd}'s head"); continue
        # (the ways as a graph: from the head's node to the node nearest the other river's line)
        gk = lambda q: (round(float(q[0]), 6), round(float(q[1]), 6))
        adj = collections.defaultdict(list)
        for c in ways:
            adj[gk(c[0])].append((gk(c[-1]), c)); adj[gk(c[-1])].append((gk(c[0]), c[::-1]))
        tline = shapely.MultiLineString([kept[M][0][:, :2] for M in other])
        start = min(adj, key=lambda n: km(np.array([n, head])))
        dist, back, h = {start: 0.0}, {}, [(0.0, start)]
        while h:
            d, u = heapq.heappop(h)
            if d > dist[u]:
                continue
            for v, c in adj[u]:
                if d + km(c) < dist.get(v, np.inf):
                    dist[v] = d + km(c); back[v] = (u, c); heapq.heappush(h, (d + km(c), v))
        goal = min(dist, key=lambda n: shapely.distance(shapely.Point(n), tline))
        if goal == start:
            log(f"head links: {names} reach nothing from {wd}'s head"); continue
        parts, v = [], goal
        while v != start:
            u, c = back[v]; parts.append(c); v = u
        path = np.vstack([parts[0][::-1]] + [q[::-1][1:] for q in parts[1:]])   # (goal -> start: with the flow)
        near = shapely.ops.nearest_points(tline, shapely.Point(path[0]))[0]
        link = np.vstack([[near.x, near.y], path, head[None]])
        c, rid, trunk = kept[L]
        extra = np.zeros((len(link), c.shape[1])); extra[:, :2] = link
        kept[L] = (np.vstack([extra[:-1], c]), rid, trunk); made += 1
        log(f"head links: {props[kept[L][1]].get('name')} drawn from the {props[kept[other[0]][1]].get('name')} along {names} ({km(link):.1f} km)")
    return kept


def unloop(kept):
    """(2026-12-09, the user's: "a river crosses itself, which shouldn't happen") A LINE CROSSING ITS OWN COURSE: joins,
    fills and the ways onward can lead a line round and back over itself (a channel joined at both its ends, a fill
    overshooting a bend). Where it does, the loop between the two crossing segments is cut out and the line goes
    straight on through the crossing point -- for a loop up to LOOP_KM; a longer one is left and counted."""
    out, cut, left = [], 0, 0
    for c, rid, trunk in kept:
        for _ in range(200):
            if len(c) < 4:
                break
            x = crossings(c)
            if x is None:
                break
            i, j, p = x
            if km(c[i + 1:j + 1]) + km(np.array([c[i + 1], c[j]])) > LOOP_KM:
                left += 1; break                             # (not looked at again: the loops crossing it would be cut wrongly)
            c = np.vstack((c[:i + 1], p[None], c[j + 1:])); cut += 1
        out.append((c, rid, trunk))
    log(f"unloop: {cut:,} loops of a line over its own course cut out ({left:,} longer than {LOOP_KM:g} km left)")
    return out


def main():
    if not os.path.exists(TRACKED):
        raise SystemExit(f"{TRACKED}: missing -- code/tools/map/water.py writes it")
    topo = json.load(open(TRACKED))
    arcs = decode(topo)
    lines = [(ring(arcs, g["arcs"]), g["properties"]) for g in topo["objects"]["rivers"]["geometries"]]
    km0 = sum(km(c) for c, _ in lines)
    world = json.load(open(WORLD))
    water = water_of(world)
    if os.environ.get("RIVERNET_RESUME"):                   # (from a RIVERNET_DUMP: the stages after the gap fills only)
        import pickle; kept, inserts, idx, props, attached = pickle.load(open(os.environ["RIVERNET_RESUME"], "rb"))
    else:
        kept, inserts, idx, props, attached = network(lines)
        kept = onward(kept, water, idx, props, attached)
        kept = unturn(kept)
        kept = bridges(kept, attached, water, props)
        kept = ne_fill(kept, attached, water, props)
        kept = dem_fill(kept, attached, water, props)
    if os.environ.get("RIVERNET_DUMP"):                     # (the network after the gap fills, for re-running the stages after them)
        import pickle; pickle.dump((kept, inserts, idx, props, attached), open(os.environ["RIVERNET_DUMP"], "wb"))
    kept = head_links(kept, props)
    kept = arms(kept, water, props)
    kept = mouth_fill(kept, attached, water, props)
    kept = outlets(kept, attached, water, props)
    ext = joins(kept, inserts, idx, attached, props)
    kept = apply_inserts(kept, inserts, ext)
    kept, into = mouths(kept, world, attached, water)
    coast_points(world, into)
    kept = through_lakes(kept, water)
    kept = unloop(kept)
    kept = unshadow(kept, props)
    kept = last_ends(kept, water, props)
    # the arcs: every line cut at every junction (an end of another line on it), so a join is an arc's end
    q = config.QUANT_DEG
    grid = [np.column_stack((np.round((c[:, 0] + 180) / q), np.round((c[:, 1] + 90) / q))).astype(np.int64) for c, _, _ in kept]
    grid = [g[np.r_[True, np.any(g[1:] != g[:-1], axis=1)]] for g in grid]
    junction = set()
    for g in grid:
        if len(g) > 1:
            junction.add(tuple(g[0])); junction.add(tuple(g[-1]))
    feats, arcs_out = [], []
    for g, (c, rid, trunk) in zip(grid, kept):
        if len(g) < 2:
            continue
        cuts = [0] + [v for v in range(1, len(g) - 1) if tuple(g[v]) in junction] + [len(g) - 1]
        ids = []
        for a, b in zip(cuts[:-1], cuts[1:]):
            ids.append(len(arcs_out)); arcs_out.append(g[a:b + 1])
        p = {k: v for k, v in props[rid].items() if k != "length_km"}
        feats.append({"type": "LineString", "arcs": ids, "properties": {**p, "length_km": round(km(g * q - [180, 90]), 1)}})
    topo_out = {"type": "Topology", "bbox": [-180, -90, 180, 90], "transform": {"scale": [q, q], "translate": [-180, -90]},
                "objects": {"rivers": {"type": "GeometryCollection", "geometries": feats}},
                "arcs": [np.vstack((a[:1], np.diff(a, axis=0))).tolist() for a in arcs_out]}
    json.dump(topo_out, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(world, open(WORLD, "w"), ensure_ascii=False, separators=(",", ":"))
    km1 = sum(f["properties"]["length_km"] for f in feats)
    log(f"{OUT}: {len(feats):,} lines ({len(lines):,} before), {len(arcs_out):,} arcs, {km1:,.0f} km ({km0:,.0f} before), {os.path.getsize(OUT) / 2**20:.1f} MB")


if __name__ == "__main__":
    main()
