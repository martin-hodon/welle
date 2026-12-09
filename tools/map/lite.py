"""THE LIGHT FILES: smaller, readable copies of the line layers -- data/map/world.txt, rivers.txt, transport.txt (and
roads.txt, pipelines.txt, bio.txt, history.txt, parks.txt) -- for a page that needs the shapes but not every bend. The originals (local/map/full/*.topo.json) stay as they are.

    local/venv/bin/python tools/map/lite.py [HEIGHT_KM [TRI_KM2 [NAME ...]]]     # local/map/full/*.topo.json -> data/map/*.txt (defaults 1, 25, all); then tools/map/small.py

FEWER POINTS. A point is left out when it adds little to the shape: where the line hardly turns, the triangle it makes
with its two neighbours is small. Visvalingam-Whyatt: the point of the smallest triangle goes first, its neighbours'
triangles are measured again, until every point left makes a triangle of TRI_KM2 or more (km2 on the ground) -- but a
point standing more than HEIGHT_KM off the line between its neighbours always stays: a sharp turn, a fjord's end, a
cape, a border's corner keep their shape (a long thin spike makes a small triangle; the height tells). Each ARC is
simplified once and its two ends always stay, so the file is still a topology: a border is the one line both countries
use, and the coast still meets it exactly. A closed arc (a lake) keeps four points or more.

THE FORMAT. Text, one thing a line, no name repeated:

    # comments
    grid 0.0025 -180 -90                 the grid: a point is (x * 0.0025 - 180, y * 0.0025 - 90)
    @arcs                                one shared line a line: x y dx dy dx dy ... (the first point, then steps)
    @countries polygon                   an object: its rows in CSV, the first one the header
    ~id,iso,name,population#,arcs        (~id: the geometry's own id) a column's suffix: # a number, [] a list ("a|b"), []# a list of numbers,
    SK,SK,Slovakia,5400000,12 -14 15;16      ? yes/no (1/0), {} JSON; an empty field: none
    @rivers line                         a GROUPED object: one row a river -- what all its pieces share --
    river,name,wikidata,...                  and @rivers.pieces: one row a piece, its arcs and only what differs
    @rivers.pieces                           from its river (empty: the river's)
    river,length_km#,arcs

The arcs of a row: polygon -- rings split by ";" (the outer one first), polygons by "|"; line -- lines split by ";";
an arc is its index in @arcs, -1 - index when it is followed backwards (TopoJSON's ~index).

A file made partly of another's lines (bio.txt, history.txt -- of world.txt's) says so: "uses world"; an arc of it may
then take a stretch of one of world.txt's: in its line "dw:k:dk" -- points k to k + dk of world's arc w (backwards when
dk < 0), w the last such stretch's (in the file, from 0) plus dw -- and the steps after it go on from its last point
(as do those of a line that starts with one).
index.html reads it into typed arrays (parseLite; the map loads only these, never local/map/full/*.topo.json).
"""
import unicodedata, os, re, sys, csv, io, json, heapq, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wdnames

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FILES = ["world", "rivers", "transport", "roads", "bio", "history", "parks"]
APART = {"transport": ["pipelines"]}     # (objects in a file of their own, with only their arcs: the page loads it when shown)
SHARE = ["bio", "history"]               # (their lines run much of their way along the world's -- its coast, lake shores,
                                         #  borders: those stretches they take from world.txt's points, see share())
DETAIL = {"parks": (0.3, 1.0)}           # (a file's own HEIGHT_KM, TRI_KM2: a park is drawn from a few pixels across -- its outline at
                                         #  25 km2 triangles would be a box; tools/map/parks.py has simplified it to 0.25 km)
MIN_REF = 2                              # (a stretch of fewer of world.txt's points is cheaper written out)
GROUP = {"rivers": "river", "motorways": "network", "railways": "network", "pipelines": "network"}   # (pieces of one thing)
# the motorways, trunk roads and railways carry no name (2026-11-09): in OpenStreetMap a way is as often named after its tunnel,
# its bridge or its stretch as after the road, and that name then stood for the whole line, or for a line of its own where
# the way had no number -- a line is its number (ref), or nothing
UNNAMED = {"motorways", "railways", "roads"}
KM_LAT = 110.57


def keep_points(ll, height_km, tri_km2, fixed=None):
    """Visvalingam-Whyatt on one arc (longitude/latitude), sharp points kept (and those `fixed` says) -> the indices kept"""
    n = len(ll)
    closed = n > 3 and ll[0, 0] == ll[-1, 0] and ll[0, 1] == ll[-1, 1]
    floor = 4 if closed else 2
    if n <= floor:
        return np.arange(n)
    lat = np.radians(ll[:, 1])
    xy = np.column_stack((ll[:, 0] * KM_LAT * np.cos(lat), ll[:, 1] * KM_LAT))
    def measure(a, b, c):                                   # -> (the triangle's area, b's height over the line a-c)
        ar = abs((xy[b, 0] - xy[a, 0]) * (xy[c, 1] - xy[a, 1]) - (xy[c, 0] - xy[a, 0]) * (xy[b, 1] - xy[a, 1])) / 2
        base = float(np.hypot(*(xy[c] - xy[a])))
        return ar, (2 * ar / base if base > 1e-9 else float(np.hypot(*(xy[b] - xy[a]))))
    prev, nxt = list(range(-1, n - 1)), list(range(1, n + 1))
    alive = np.ones(n, bool)
    cur, heap = {}, []
    for i in range(1, n - 1):
        cur[i] = measure(i - 1, i, i + 1)
        if fixed is None or not fixed[i]:
            heap.append((cur[i][0], i))
    heapq.heapify(heap)
    left = n
    while heap and left > floor:
        a, i = heapq.heappop(heap)
        if not alive[i] or cur.get(i, (None,))[0] != a:
            continue
        if a >= tri_km2:
            break
        if cur[i][1] > height_km:                            # (a sharp point: stays, unless a neighbour's going changes it)
            continue
        alive[i] = False; left -= 1
        p, q = prev[i], nxt[i]
        nxt[p], prev[q] = q, p
        for j in (p, q):
            if 0 < j < n - 1 and alive[j] and (fixed is None or not fixed[j]):
                ar, h = measure(prev[j], j, nxt[j])
                cur[j] = (max(ar, a), h)                     # (never smaller than the one just dropped: the order holds)
                heapq.heappush(heap, (cur[j][0], j))
    return np.flatnonzero(alive)


def crossing(q):
    """the first two segments of a line that cross (not neighbours), nearest each other along it -> (i, j) or None"""
    import shapely
    segs = shapely.linestrings(np.stack((q[:-1], q[1:]), axis=1))
    a, b = shapely.STRtree(segs).query(segs, predicate="intersects")
    m = b > a + 1
    for i, j in sorted(zip(a[m].tolist(), b[m].tolist()), key=lambda ij: ij[1] - ij[0]):
        if i == 0 and j == len(segs) - 1 and (q[0] == q[-1]).all(): continue
        if not shapely.intersection(segs[i], segs[j]).is_empty and not (q[i + 1] == q[j]).all():
            return i, j
    return None


def crosses(b, a):
    """do lines b and a cross (or overlap) other than at an end of either?"""
    import shapely
    x = shapely.LineString(a).intersection(shapely.LineString(b))
    return not x.is_empty and not x.difference(shapely.MultiPoint([a[0], a[-1], b[0], b[-1]]).buffer(1e-9)).is_empty


def cut_short(b, a, free=(False, False)):
    """line b crossing line a (not at an end of either): the span of b's points to leave out -- from its first crossing
    to its last, or to where it starts or ends on a -> (s, e), points s+1 .. e; None if b does not cross a or the span is
    one crossing alone"""
    import shapely
    A, B = shapely.LineString(a), shapely.LineString(b)
    ends = shapely.MultiPoint([a[0], a[-1], b[0], b[-1]]).buffer(1e-9)
    x = A.intersection(B)
    if x.is_empty or x.difference(ends).is_empty: return None
    segs = shapely.linestrings(np.stack((b[:-1], b[1:]), axis=1))
    hit = [k for k in range(len(segs)) if not shapely.intersection(segs[k], A).difference(ends).is_empty]
    if shapely.Point(b[0]).distance(A) < 1e-9: hit.append(-1)
    if shapely.Point(b[-1]).distance(A) < 1e-9: hit.append(len(segs) - 1)
    if len(hit) == 1:                                    # (one crossing alone: one of the crossing segment's ends left out, if
        k = hit[0]                                       #  that clears it -- the line nudged off the other; then a run of
        for w in (1, 2, 3, 4):                           #  2, 3, 4 points nearest the crossing)
            for d0 in sorted(range(0 if free[0] else 1, len(b) - w + (1 if free[1] else 0)), key=lambda d: abs(d - k)):
                if len(b) - w < 2: continue
                c = np.delete(b, range(d0, d0 + w), axis=0); C = shapely.LineString(c)
                x = A.intersection(C)
                if (x.is_empty or x.difference(ends).is_empty) and C.is_simple: return d0 - 1, d0 + w - 1
        return None
    s, e = min(hit), max(hit)
    return (s, e) if e > s else None


def simple(q):
    """does the line of these grid points never cross itself (a closed one: but at its ends)?"""
    import shapely
    q = q[np.r_[True, np.any(q[1:] != q[:-1], axis=1)]]
    return len(q) < 4 or shapely.LineString(q).is_simple or shapely.LinearRing(q).is_valid if (q[0] == q[-1]).all() else len(q) < 4 or shapely.LineString(q).is_simple


def unspike(q, k):
    """the indices kept of an arc's grid points, less a point where the line turns straight back along itself (A B C on
    one line, C back towards A: a spike of no width -- the globe's edge crossing it crosses twice at one point, and
    d3's clip then takes the polygon inside out, flooding the sea); its ends stay"""
    out = []
    for i in k.tolist():
        while len(out) >= 2:
            a, b, c = q[out[-2]], q[out[-1]], q[i]
            ux, uy, vx, vy = b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]
            if ux * vy - uy * vx == 0 and ux * vx + uy * vy < 0 and out[-1] != 0:
                out.pop()
            else:
                break
        if out and (q[out[-1]] == q[i]).all() and i != len(q) - 1:
            continue
        out.append(i)
    return np.array(out, dtype=np.int64)


def column_type(values):
    """a column's suffix from its values: # numbers, [] / []# lists, ? yes/no, {} anything else structured"""
    vs = [v for v in values if v is not None]
    if not vs:
        return ""
    if all(isinstance(v, bool) for v in vs):
        return "?"
    if all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in vs):
        return "#"
    if all(isinstance(v, list) for v in vs):
        items = [x for v in vs for x in v]
        if all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in items):
            return "[]#"
        if all(isinstance(x, str) and "|" not in x for x in items):
            return "[]"
        return "{}"
    if all(isinstance(v, str) for v in vs):
        return ""
    return "{}"


def cell(v, t):
    if v is None:
        return ""
    if t == "?":
        return "1" if v else "0"
    if t in ("[]", "[]#"):
        return "|".join(str(x) for x in v)
    if t == "{}":
        return json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    return str(v)


def arcs_text(g):
    """a geometry's arcs as text: polygon rings ';' polygons '|'; lines ';' (signed indices as in TopoJSON)"""
    t, a = g["type"], g.get("arcs")
    if a is None:
        return ""
    if t == "Polygon":
        a = [a]
    elif t == "LineString":
        a = [a]
    if t in ("Polygon", "MultiPolygon"):
        return "|".join(";".join(" ".join(str(x) for x in r) for r in p) for p in a)
    return ";".join(" ".join(str(x) for x in line) for line in a)


def table(rows, cols, types):
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    w.writerow([c + types[c] for c in cols])
    for r in rows:
        w.writerow([cell(r.get(c), types[c]) if c != "arcs" else r["arcs"] for c in cols])
    return out.getvalue()


def write_object(name, o):
    """an object's section(s): one table -- or, grouped (GROUP), a table of the things and one of their pieces"""
    geoms = o["geometries"]
    kind = "polygon" if any(g["type"] in ("Polygon", "MultiPolygon") for g in geoms) else "line"
    rows = []
    for g in geoms:
        r = wdnames.drop_unread(dict(g.get("properties") or {}))   # (no local name in the Arabic, Indian or Thai scripts)
        if name in UNNAMED:
            r.pop("name", None)
        if "id" in g:
            r["~id"] = g["id"]
        r["arcs"] = arcs_text(g)
        rows.append(r)
    keys = list(dict.fromkeys(k for r in sorted(rows, key=len, reverse=True) for k in r if k != "arcs"))   # (the fullest row's order first)
    if "~id" in keys:
        keys.remove("~id"); keys.insert(0, "~id")
    gk = GROUP.get(name)
    if not gk:
        types = {k: column_type([r.get(k) for r in rows]) for k in keys}; types["arcs"] = ""
        return f"@{name} {kind}\n" + table(rows, keys + ["arcs"], types)
    groups = collections.OrderedDict()
    for r in rows:
        groups.setdefault(r.get(gk), []).append(r)
    head, pieces = [], []
    for k, rs in groups.items():                             # (a thing: each value its pieces have most)
        h = {gk: k}
        for c in keys:
            if c != gk:
                h[c] = collections.Counter(json.dumps(r.get(c), sort_keys=True) for r in rs).most_common(1)[0][0]
                h[c] = json.loads(h[c])
        head.append(h)
        for r in rs:                                         # (a piece: what differs from its thing, and its arcs)
            pieces.append({gk: k, "arcs": r["arcs"], **{c: r.get(c) for c in keys if c != gk and r.get(c) != h[c]}})
    differ = [c for c in keys if c != gk and any(c in p for p in pieces)]
    types = {k: column_type([r.get(k) for r in rows]) for k in keys}; types["arcs"] = ""
    return (f"@{name} {kind}\n" + table(head, [gk] + [c for c in keys if c != gk], types) +
            f"@{name}.pieces\n" + table(pieces, [gk] + differ + ["arcs"], types))


def renumber(objects, arc_lines):
    """the objects with only the arcs they use, numbered afresh -> (objects, arc lines)"""
    used = set()
    def walk(a):
        for x in a:
            if isinstance(x, list): walk(x)
            else: used.add(x if x >= 0 else ~x)
    for o in objects.values():
        for g in o["geometries"]:
            walk(g.get("arcs") or [])
    old = sorted(used); new = {k: i for i, k in enumerate(old)}
    def remap(a): return [remap(x) if isinstance(x, list) else (new[x] if x >= 0 else ~new[~x]) for x in a]
    objects = {k: {**o, "geometries": [{**g, "arcs": remap(g["arcs"])} if g.get("arcs") is not None else g for g in o["geometries"]]}
               for k, o in objects.items()}
    return objects, [arc_lines[k] for k in old]


NECK_KM = 0.6     # (two landmasses this near: their nearest points kept -- geo.necks, as tools/map/topology.py does at 0.5)


def land_necks(t):
    """the grid points of world's land rings (its continents and islands) where two landmasses come within NECK_KM
    of each other: kept, so an island cut only by a bridged channel (Saint Martin) is not drawn as pieces apart"""
    import geo
    sc, tr = np.array(t["transform"]["scale"]), np.array(t["transform"]["translate"])
    owner = {}
    for k in ("continents", "islands"):
        for n, g in enumerate(t["objects"].get(k, {"geometries": []})["geometries"]):
            polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
            for p in polys:
                for ring in p:
                    for a in ring:
                        owner.setdefault(a if a >= 0 else ~a, (k, n))
    ids = sorted(owner)
    label = {o: i for i, o in enumerate(sorted(set(owner.values())))}
    near = geo.necks([t["arcs"][a] * sc + tr for a in ids], [label[owner[a]] for a in ids], NECK_KM)
    out = {tuple(t["arcs"][ids[li]][v].tolist()) for li, vs in near.items() for v in vs}
    print(f"{len(out):,} points kept where two landmasses come within {NECK_KM} km", flush=True)
    return out


# (2026-12-03) A RIVER BY ITS NAME ALONE: "Mekong", not "Mekong River"; "Tajo", not "Río Tajo" -- the map draws it as
# a river already. Kept where the rest would be no name ("Rio Grande", "Río de la Plata", "Rivière aux Feuilles") or a
# plain English word ("Red River", "Snake River", "Black River")
_WORDS = set("""red black white green blue yellow brown grey gray orange pink silver golden big little great long deep
clear muddy crooked broken dead cold hot warm salt sand sandy rock rocky stone milk powder peace pearl snake battle wind
smoky rainy swift grand south north east west middle fork old new still sweet bitter flint iron copper coal lead tin
bear deer elk moose beaver otter swan fox wolf buffalo horse eagle crow raven goose duck fish trout salmon pike bass
cedar pine birch oak elm ash willow maple spruce poplar cypress grass reed rice rush tongue thunder lightning sun moon
star cloud snow ice frost rain fall falls spring hay mill boat ferry bridge rapid rapids canyon valley mountain hill
lake pond marsh swamp bog prairie plain forest wood woods""".split())
_LEAD = re.compile(r"^(?:R[ií]o|Rivi[eè]re|Fleuve|Fiume|River)\s+(?=\S)")
_BARE = {"grande", "negro", "blanco", "branco", "rouge", "verde", "chico", "claro", "bravo", "seco", "salado", "dulce", "preto", "frio", "frío"}


def short_river(n):
    if not n:
        return n
    m = re.match(r"^(.+?)\s+River$", n)
    if m and not (" " not in m.group(1) and m.group(1).lower() in _WORDS):
        return m.group(1)
    m = _LEAD.match(n)
    if m:
        rest = n[m.end():]
        if rest[:1].isupper() and rest.split()[0].lower() not in _BARE:
            return rest
    return n


# A RIVER'S NAME IN LATIN LETTERS (2026-12-03): one with none -- not its name, nor a local one (most with no Wikidata
# item, so no English label came) -- is written in Latin letters where its script is Cyrillic (BGN/PCGN, plainly:
# Конда Konda, Туул гол Tuul gol, Хилок Khilok), else left off the map's light files (潭江, a Burmese or Thai name: a
# reader of the map could not say it); its own name stays in names_local
_CYR = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюяіїєґөү",
                "a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch _ y _ e yu ya i yi ye g ö ü".split()))


def latin(n):
    return any(ch.isalpha() and "LATIN" in unicodedata.name(ch, "") for ch in n or "")


def in_latin(n):
    """a name -> itself if it has a Latin letter, Cyrillic written so, else None"""
    if latin(n):
        return n
    if not any("CYRILLIC" in unicodedata.name(ch, "") for ch in n or ""):
        return None
    out = []
    for ch in n:
        t = _CYR.get(ch.lower())
        t = ch if t is None else "" if t == "_" else t
        out.append(t.capitalize() if ch.isupper() else t)
    return "".join(out)


def load(name):
    """local/map/full/NAME.topo.json, its arcs as absolute grid points (numpy) -> the topology, or None"""
    src = os.path.join(ROOT, "local/map/full", name + ".topo.json")
    if not os.path.exists(src):
        return None
    t = json.load(open(src))
    if name == "rivers":
        for o in t["objects"].values():
            keep = []
            for g in o["geometries"]:
                pr = g.get("properties") or {}
                if pr.get("name") and not latin(pr["name"]):
                    local = pr.get("names_local") or []
                    local = local.split("|") if isinstance(local, str) else local
                    alt = next((x for x in local if latin(x)), None) or in_latin(pr["name"])
                    if alt is None:
                        continue
                    pr["names_local"] = [pr["name"]] + [x for x in local if x != alt]
                    pr["name"] = alt
                keep.append(g)
            o["geometries"] = keep
            for g in o["geometries"]:
                pr = g.get("properties") or {}
                if pr.get("name"):
                    pr["name"] = short_river(pr["name"])
    t["arcs"] = [np.cumsum(np.array(a, dtype=np.int64), axis=0) for a in t["arcs"]]
    return t


def share(base, kept, t):
    """THE SHARED STRETCHES: where an arc of t runs point for point along one of base's (the coast, a lake's shore, a
    border), it takes that stretch from base's light points (kept: the indices lighten() kept of each of its arcs) --
    one line, the two maps meet. -> for each arc of t its stretches (i, j, w, a0, a1): its points i to j are base's arc
    w's, of which the light ones a0 to a1"""
    BT = [list(map(tuple, a.tolist())) for a in base["arcs"]]
    at = collections.defaultdict(list)
    for w, a in enumerate(BT):
        for k, p in enumerate(a):
            at[p].append((w, k))
    out, n_runs, n_pts = [], 0, 0
    for a in t["arcs"]:
        P = list(map(tuple, a.tolist())); n = len(P); i = 0; rs = []
        while i < n - 1:
            best = None
            for w, k in at.get(P[i], ()):
                bw = BT[w]
                for d in (1, -1):
                    j, kk = i, k
                    while j + 1 < n and 0 <= kk + d < len(bw) and P[j + 1] == bw[kk + d]:
                        j += 1; kk += d
                    if j > i and (best is None or j > best[1]):
                        best = (i, j, w, k, kk)
            if best is None:
                i += 1
                continue
            i, j, w, k0, k1 = best
            K = kept[w]
            if k0 < k1:
                a0, a1 = np.searchsorted(K, k0), np.searchsorted(K, k1, "right") - 1
            else:
                a0, a1 = np.searchsorted(K, k0, "right") - 1, np.searchsorted(K, k1)
            if (int(a1) - int(a0)) * (1 if k0 < k1 else -1) + 1 >= MIN_REF:     # (how many of its light points)
                rs.append((i, j, w, int(a0), int(a1))); n_runs += 1; n_pts += j - i + 1
            i = j
        out.append(rs)
    print(f"{n_runs:,} stretches ({n_pts:,} points) along {base.get('name', 'world')}'s lines", flush=True)
    return out


def river_ends():
    """the grid points where the rivers end (local/map/full/rivers.topo.json): a mouth is also a point of the coast
    (tools/map/rivernet.py), kept there so river and coast still meet"""
    path = os.path.join(ROOT, "local/map/full/rivers.topo.json")
    if not os.path.exists(path):
        return set()
    t, ends = json.load(open(path)), set()
    for arc in t["arcs"]:
        q = np.cumsum(np.array(arc, dtype=np.int64), axis=0)
        ends.add(tuple(q[0].tolist())); ends.add(tuple(q[-1].tolist()))
    return ends


def lighten(name, height_km, tri_km2, base=None):
    """local/map/full/NAME.topo.json -> data/map/NAME.txt; base: (its name, its topology, the indices kept of its arcs) when NAME
    takes stretches of it (share()) -> the indices kept of each arc"""
    src = os.path.join(ROOT, "local/map/full", name + ".topo.json")
    t = load(name)
    if t is None:
        return None
    scale, translate = t["transform"]["scale"], t["transform"]["translate"]
    sc, tr = np.array(scale), np.array(translate)
    before = after = 0
    lines = []
    mouths = river_ends() | land_necks(t) if name == "world" else set()
    stretches = share(base[1], base[2], t) if base else [[] for _ in t["arcs"]]
    kept, last_w = [], 0
    gentler = 0
    arcs_q = [np.asarray(q) for q in t["arcs"]]
    marks = [np.array([tuple(p) in mouths for p in q.tolist()]) if mouths else None for q in arcs_q]
    light_k = lambda i, f: unspike(arcs_q[i], keep_points(arcs_q[i] * sc + tr, height_km / f, tri_km2 / f, marks[i]) if f else np.arange(len(arcs_q[i])))
    ks = [light_k(i, 1) for i in range(len(arcs_q))]
    if name == "rivers":                                  # (2026-12-09, the user's: a river must not cross itself -- where leaving
        line = lambda arcs, pick: np.vstack([(lambda q: q if a >= 0 else q[::-1])(pick(a if a >= 0 else ~a)) for a in arcs])   #  points out made a
        for g in t["objects"]["rivers"]["geometries"]:   #  piece of a river (its arcs one after another) cross itself, its arcs
            for arcs in (g["arcs"] if g["type"] == "MultiLineString" else [g["arcs"]]):   #  are lightened more gently, down to all their points)
                if not arcs or any(stretches[a if a >= 0 else ~a] for a in arcs) or not simple(line(arcs, lambda i: arcs_q[i])) or simple(line(arcs, lambda i: arcs_q[i][ks[i]])):
                    continue
                for f in (4, 16, 64, None):
                    for a in arcs:
                        ks[a if a >= 0 else ~a] = light_k(a if a >= 0 else ~a, f)
                    if simple(line(arcs, lambda i: arcs_q[i][ks[i]])):
                        break
                gentler += 1
        def untangle():
            untangled = 0                                     # (2026-12-09: a piece still crossing itself -- the full line does: the
            for g in t["objects"]["rivers"]["geometries"]:   #  points of its arcs between the two crossing segments left out, the
                for arcs in (g["arcs"] if g["type"] == "MultiLineString" else [g["arcs"]]):   #  loop cut short; each arc keeps its ends)
                    if not arcs or any(stretches[a if a >= 0 else ~a] for a in arcs):
                        continue
                    for _ in range(50):
                        owner, pts = [], []                  # (each point of the light line: its arc, its place among that arc's kept points)
                        for a in arcs:
                            i = a if a >= 0 else ~a; n = len(ks[i]); order = range(n) if a >= 0 else range(n - 1, -1, -1)
                            for m, p in enumerate(order):
                                if pts and m == 0: continue
                                owner.append((i, p)); pts.append(arcs_q[i][ks[i][p]])
                        x = crossing(np.array(pts, dtype=float))
                        if x is None: break
                        s, e = x                              # (segments s and e cross: the points s+1 .. e go, but arc ends)
                        drop = {}
                        for (i, p) in owner[s + 1:e + 1]:
                            if 0 < p < len(ks[i]) - 1: drop.setdefault(i, set()).add(p)
                        if not drop: break
                        for i, ps in drop.items(): ks[i] = np.array([k for j, k in enumerate(ks[i]) if j not in ps])
                        untangled += 1
            return untangled
        untangled = untangle()
        if untangled: print(f"rivers: {untangled:,} loops of a piece over itself cut short", flush=True)
        # (2026-12-09: two pieces of one river crossing -- a branch over the stem, a stretch before a lake over the one after:
        #  the crossing piece cut short between its crossings of the other, or between a crossing and where it ends on the other)
        def traced(arcs):
            owner, pts = [], []
            for a in arcs:
                i = a if a >= 0 else ~a; n = len(ks[i]); order = range(n) if a >= 0 else range(n - 1, -1, -1)
                for m, p in enumerate(order):
                    if pts and m == 0: continue
                    owner.append((i, p)); pts.append(arcs_q[i][ks[i][p]])
            return owner, np.array(pts, dtype=float)
        pieces = collections.defaultdict(list)
        for g in t["objects"]["rivers"]["geometries"]:
            for arcs in (g["arcs"] if g["type"] == "MultiLineString" else [g["arcs"]]):
                if arcs and not any(stretches[a if a >= 0 else ~a] for a in arcs):
                    pieces[g["properties"]["river"]].append(arcs)
        twice = 0                                         # (an arc's stretch carried by two pieces -- the same points as two arcs:
        def key(i):                                       #  left off the end of one of them)
            q = np.ascontiguousarray(arcs_q[i][ks[i]]); f = q.tobytes(); r = np.ascontiguousarray(q[::-1]).tobytes(); return min(f, r)
        for river, ps in pieces.items():
            if len(ps) < 2: continue
            for u, a in enumerate(ps):
                others = {key(x if x >= 0 else ~x) for v, b in enumerate(ps) if v != u for x in b}
                while len(a) > 1 and key(a[-1] if a[-1] >= 0 else ~a[-1]) in others: a.pop(); twice += 1
                while len(a) > 1 and key(a[0] if a[0] >= 0 else ~a[0]) in others: a.pop(0); twice += 1
        spurs = 0                                         # (an arc and then its own way back, in one piece: a spur -- both left off)
        for river, ps in pieces.items():
            for a in ps:
                k = 0
                while k + 1 < len(a) and len(a) > 2:
                    if key(a[k] if a[k] >= 0 else ~a[k]) == key(a[k + 1] if a[k + 1] >= 0 else ~a[k + 1]): del a[k:k + 2]; spurs += 1; k = max(0, k - 1)
                    else: k += 1
        if twice or spurs: print(f"rivers: {twice:,} arcs carried by two pieces of one river left off one; {spurs:,} spurs", flush=True)
        node_n = collections.Counter()                   # (how many arc ends meet at a point: 1, a free end -- a piece's end
        for q in arcs_q:                                 #  joining nothing, which may move)
            node_n[tuple(q[0])] += 1; node_n[tuple(q[-1])] += 1
        snapped, detailed, total = {}, {}, 0
        for _round in range(4):                          # (the pass and the untangling again, till neither changes a thing)
            crossed = 0
            for river, ps in pieces.items():
                if len(ps) < 2: continue
                for _ in range(200):
                    fixed = False
                    L = [traced(a) for a in ps]
                    for u in range(len(ps)):
                        for v in range(len(ps)):
                            if u == v: continue
                            ow = L[u][0]
                            fr = (ow[0][1] == 0 and node_n[tuple(arcs_q[ow[0][0]][0])] == 1 and len(ks[ow[0][0]]) > 2 or
                                  ow[0][1] == len(ks[ow[0][0]]) - 1 and node_n[tuple(arcs_q[ow[0][0]][-1])] == 1 and len(ks[ow[0][0]]) > 2,
                                  ow[-1][1] == len(ks[ow[-1][0]]) - 1 and node_n[tuple(arcs_q[ow[-1][0]][-1])] == 1 and len(ks[ow[-1][0]]) > 2 or
                                  ow[-1][1] == 0 and node_n[tuple(arcs_q[ow[-1][0]][0])] == 1 and len(ks[ow[-1][0]]) > 2)
                            cut = cut_short(L[u][1], L[v][1], fr)
                            if cut is None and not snapped.get((river, u, v)) and crosses(L[u][1], L[v][1]):   # (still crossing: two junctions of theirs within
                                snapped[(river, u, v)] = True                   #  3 grid cells made one -- u's moved onto v's)
                                ea = [tuple(arcs_q[i][0 if p == 0 else -1]) for (i, p) in (ow[0], ow[-1])]
                                eb = [tuple(arcs_q[i][0 if p == 0 else -1]) for (i, p) in (L[v][0][0], L[v][0][-1])]
                                near = min(((abs(np.subtract(x, y)).max(), x, y) for x in ea for y in eb), default=None)
                                if near and 0 < near[0] <= 3:
                                    for q in arcs_q:
                                        if tuple(q[0]) == near[1]: q[0] = near[2]
                                        if tuple(q[-1]) == near[1]: q[-1] = near[2]
                                    crossed += 1; fixed = True; break
                            if cut is None and not detailed.get((river, u, v)) and crosses(L[u][1], L[v][1]):
                                detailed[(river, u, v)] = True                  # (still: both drawn in full detail)
                                for (i, _) in ow + L[v][0]: ks[i] = np.arange(len(arcs_q[i]))
                                crossed += 1; fixed = True; break
                            if cut is None: continue
                            s, e = cut
                            drop = {}
                            for n_, (i, p) in enumerate(ow[s + 1:e + 1], s + 1):
                                if 0 < p < len(ks[i]) - 1 or (n_ == 0 and fr[0]) or (n_ == len(ow) - 1 and fr[1]):
                                    drop.setdefault(i, set()).add(p)
                            if not drop: continue
                            for i, dp in drop.items(): ks[i] = np.array([k for j, k in enumerate(ks[i]) if j not in dp])
                            crossed += 1; fixed = True; break
                        if fixed: break
                    if not fixed: break
            total += crossed
            if not crossed: break
            again = untangle()
            if again: print(f"rivers: {again:,} more loops of a piece over itself cut short, after", flush=True)
            elif _round: break
        if total: print(f"rivers: {total:,} crossings of two pieces of one river cut short", flush=True)
        # (2026-12-09: what still crosses -- two channels of a braided river over each other in the data itself, Cooper Creek's: they
        #  are made to meet there, the crossing point put into both lines, as channels do -- a junction, not one line over another)
        import shapely
        met = 0
        def segs_of(arcs):
            out = []                                     # (each segment of the light line: its arc, the kept places at its two ends)
            for a in arcs:
                i = a if a >= 0 else ~a; n = len(ks[i]); order = list(range(n)) if a >= 0 else list(range(n - 1, -1, -1))
                for m in range(n - 1): out.append((i, order[m], order[m + 1]))
            return out
        for river, ps in pieces.items():
            if len(ps) < 2: continue
            for _ in range(20):
                done = False
                for u in range(len(ps)):
                    for v in range(u + 1, len(ps)):
                        A, B = segs_of(ps[u]), segs_of(ps[v])
                        pa = lambda S: [(arcs_q[i][ks[i][p0]], arcs_q[i][ks[i][p1]]) for i, p0, p1 in S]
                        la, lb = pa(A), pa(B)
                        ends = {tuple(la[0][0]), tuple(la[-1][1]), tuple(lb[0][0]), tuple(lb[-1][1])}
                        for ia, (a0, a1) in enumerate(la):
                            for ib, (b0, b1) in enumerate(lb):
                                x = shapely.LineString([a0, a1]).intersection(shapely.LineString([b0, b1]))
                                if x.is_empty or x.geom_type != "Point": continue
                                P = np.round(np.array(x.coords[0])).astype(arcs_q[0].dtype)
                                if tuple(P) in ends or any((P == q).all() for q in (a0, a1, b0, b1)): continue
                                for (i, p0, p1) in (A[ia], B[ib]):
                                    lo = min(ks[i][p0], ks[i][p1]); q = np.insert(arcs_q[i], lo + 1, P, axis=0)
                                    t["arcs"][i] = arcs_q[i] = q
                                    if marks[i] is not None: marks[i] = np.insert(marks[i], lo + 1, False)
                                    k = ks[i]; k = np.where(k > lo, k + 1, k); ks[i] = np.insert(k, int(np.searchsorted(k, lo)) + 1, lo + 1)
                                met += 1; done = True; break
                            if done: break
                        if done: break
                    if done: break
                if not done: break
        if met: print(f"rivers: {met:,} crossings of two channels made a meeting point", flush=True)
    for ai, (q, rs) in enumerate(zip(t["arcs"], stretches)):
        k = ks[ai]
        before += len(q)
        if not rs:
            kept.append(k); after += len(k)
            q = q[k]
            d = np.vstack((q[:1], np.diff(q, axis=0)))
            lines.append(" ".join(str(int(v)) for v in d.ravel()))
            continue
        toks, last, pos = [], None, 0                     # (its own points between the stretches, lightened apart: from
        light = lambda w, a: base[1]["arcs"][w][base[2][w][a]]    #  where the last stretch left the world's light line to
        def own(seg, upto):                                       #  where the next joins it; its ends exact)
            nonlocal last, after
            pts = seg[keep_points(seg * sc + tr, height_km, tri_km2)].tolist()
            for p in pts[:len(pts) - (not upto)]:
                if last is None:
                    toks.append(f"{p[0]} {p[1]}")
                elif p != last:
                    toks.append(f"{p[0] - last[0]} {p[1] - last[1]}")
                else:
                    continue
                last = p; after += 1
        start = q[:1]
        for i, j, w, a0, a1 in rs:
            own(np.vstack((start, q[pos + 1:i], light(w, a0)[None])) if i else start, not i)
            toks.append(f"{w - last_w}:{a0}:{a1 - a0}"); last, last_w = light(w, a1).tolist(), w
            pos, start = j, light(w, a1)[None]
        own(np.vstack((start, q[pos + 1:] if pos < len(q) - 1 else q[-1:])), True)
        kept.append(None)
        lines.append(" ".join(toks))
    if name == "world":
        named_files(t, sc, tr)
    apart = APART.get(name, [])
    files = [(name, {k: o for k, o in t["objects"].items() if k not in apart})] + [(k, {k: t["objects"][k]}) for k in apart if k in t["objects"]]
    os.makedirs(os.path.join(ROOT, "data", "map"), exist_ok=True)
    for fname, objects in files:
        arcs = lines
        if apart:
            objects, arcs = renumber(objects, lines)
        what = f"a light copy of local/map/full/{name}.topo.json" + (f" ({', '.join(objects)})" if apart else "")
        out = [f"# {fname}: {what} (tools/map/lite.py: points off by less than {height_km:g} km and in "
               f"triangles under {tri_km2:g} km2 left out; the format: tools/map/lite.py)",
               f"grid {scale[0]:g} {translate[0]:g} {translate[1]:g}", *([f"uses {base[0]}"] if base else []),
               "@arcs", *arcs]
        text = "\n".join(out) + "\n" + "".join(write_object(k, o) for k, o in objects.items())
        dest = os.path.join(ROOT, "data/map", fname + ".txt")
        open(dest, "w", encoding="utf-8").write(text)
        print(f"{dest}: {len(arcs):,} arcs, {os.path.getsize(dest) / 2**20:.1f} MB", flush=True)
    print(f"{name}: {before:,} -> {after:,} points ({100 * after / before:.0f} %), {os.path.getsize(src) / 2**20:.1f} MB before"
          + (f"; {gentler:,} pieces lightened more gently, so as not to cross themselves" if gentler else ""), flush=True)
    return t, kept


# THE NAMED AREAS IN FILES OF THEIR OWN (2026-12-03): the islands, the ranges, the deserts, the peninsulas (2026-12-04)
# and the other areas (seas, gulfs, plateaus...) as readable tables -- data/map/islands.csv, ranges.csv, deserts.csv,
# peninsulas.csv, areas.csv: a row an item, its
# kind, its area (km2, as the map draws it, all its parts), the countries it lies in (most of it first; an island the
# one its label point is in), its label point, and `shapes`: its rows in data/map/world.txt ("areas 12", "islands 3404";
# an item in parts, or an island both a landmass and Natural Earth's area, all of them). world.txt's @areas and
# @islands keep only the shapes, the geodata; js/map/data.js puts the names back on them.
NAMED = [("islands", "the islands: the landmasses Wikidata or Natural Earth names, and Natural Earth's island areas", ("island",)),
         ("ranges", "the mountain ranges (and foothills), a range's parts with `part_of`", ("mountains", "foothills")),
         ("deserts", "the deserts", ("desert",)),
         ("peninsulas", "the peninsulas", ("peninsula",)),
         ("areas", "the other named areas: oceans, seas, gulfs, straits; plateaus, plains, basins, valleys...", None)]
NAMED_COLS = ["name", "kind", "area_km2", "countries", "lon", "lat", "part_of", "name_en", "name_local", "wikidata", "wikipedias",
              "rank", "mask", "src", "shapes"]


def named_files(t, sc, tr):
    """write data/map/islands.csv... from the world's @areas and @islands, and leave those rows only their shapes"""
    import shapely
    from pyproj import Geod
    geod = Geod(ellps="WGS84")
    def rings_of(g):
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        out = []
        for poly in polys:
            rs = []
            for ring in poly:
                pts = [(t["arcs"][a] if a >= 0 else t["arcs"][~a][::-1])[(1 if k else 0):] for k, a in enumerate(ring)]
                rs.append(np.vstack(pts) * sc + tr)
            out.append(rs)
        return out
    def shape(g):
        ps = [shapely.Polygon(rs[0], rs[1:]) for rs in rings_of(g) if len(rs[0]) >= 4]
        return shapely.MultiPolygon(ps) if ps else None
    def km2(g):
        a = 0.0
        for rs in rings_of(g):
            for k, r in enumerate(rs):
                if r[:, 1].min() < -89.5 or np.ptp(r[:, 0]) > 300:
                    return None                              # (round a pole, or the whole way round: not measured so)
                v = abs(geod.polygon_area_perimeter(r[:, 0], r[:, 1])[0]) / 1e6
                a += -v if k else v
        return a
    C = [(g["properties"]["iso"], shape(g)) for g in t["objects"]["countries"]["geometries"] if (g.get("properties") or {}).get("iso")]
    C = [(iso, shapely.simplify(c, 0.01)) for iso, c in C if c is not None and not c.is_empty]
    tree = shapely.STRtree([c for _, c in C])
    def countries(G, label, island):
        if island:
            pt = shapely.Point(label)
            hit = tree.query(pt, predicate="intersects")
            if not len(hit):
                j = tree.query_nearest(pt, max_distance=0.3)
                hit = j[:1]
            return [C[i][0] for i in hit[:1]]
        x0, y0, x1, y1 = G.bounds                             # (points on a grid in it, ~2000: which countries they fall in)
        step = max(((x1 - x0) * (y1 - y0) / 2000) ** 0.5, 0.005)
        xs, ys = np.meshgrid(np.arange(x0 + step / 2, x1, step), np.arange(y0 + step / 2, y1, step))
        xs, ys = xs.ravel(), ys.ravel()
        shapely.prepare(G)
        inside = shapely.contains_xy(G, xs, ys)
        pts = shapely.points(xs[inside], ys[inside]) if inside.any() else shapely.points([G.representative_point().coords[0]])
        hit = tree.query(pts, predicate="intersects")
        got = collections.Counter(C[i][0] for i in hit[1])
        return [iso for iso, n in got.most_common() if n >= 0.01 * len(pts)]
    items, by = [], {}
    for obj in ("areas", "islands"):
        for ri, g in enumerate(t["objects"][obj]["geometries"]):
            p = g.get("properties") or {}
            if not p.get("name"):
                g["properties"] = {}; continue
            p = wdnames.drop_unread(dict(p))
            kind = p.get("kind") or "island"
            key = ("wd", p["wikidata"], "island" if kind == "island" else kind) if p.get("wikidata") else ("name", obj, p["name"], kind)
            G = shape(g)
            if key not in by:
                by[key] = {"p": p, "kind": kind, "mask": p.get("mask") or "land", "shapes": [], "G": [], "km2": 0.0, "big": -1}
                items.append(by[key])
            it = by[key]
            it["shapes"].append(f"{obj} {ri}")
            a = km2(g)
            it["km2"] = None if a is None or it["km2"] is None else it["km2"] + a
            if G is not None and not G.is_empty:
                it["G"].append(G)
                if G.area > it["big"]:
                    it["big"] = G.area; it["label"] = p.get("label") or [G.representative_point().x, G.representative_point().y]
            g["properties"] = {}
    rows = {f: [] for f, _, _ in NAMED}
    for it in items:
        p, kind = it["p"], it["kind"]
        f = next(f for f, _, kinds in NAMED if kinds is None or kind in kinds)
        G = (it["G"][0] if len(it["G"]) == 1 else shapely.union_all([shapely.make_valid(g) for g in it["G"]])) if it["G"] else None
        lab = it.get("label") or p.get("label") or [None, None]
        isos = countries(G, lab, kind == "island" and it["shapes"][0].startswith("islands")) if G is not None and it["mask"] == "land" else []
        loc = p.get("name_local")
        rows[f].append([p["name"], kind, round(it["km2"]) if it["km2"] else "", "|".join(isos), lab[0], lab[1], p.get("part_of") or "",
                        p.get("name_en") or "", "|".join(loc) if isinstance(loc, list) else loc or "", p.get("wikidata") or "",
                        p.get("wikipedias") or "", p.get("rank") if p.get("rank") is not None else "", it["mask"], p.get("src") or "", "|".join(it["shapes"])])
    for f, what, _ in NAMED:
        rs = sorted(rows[f], key=lambda r: (-(r[2] or 0), r[0]))
        out = io.StringIO()
        out.write(f"# data/map/{f}.csv -- {what} (tools/map/lite.py, from local/map/full/world.topo.json): a row an item, the largest first;\n"
                  "# area_km2 as the map draws it; countries: its ISO codes, most of it first; lon/lat: where its name goes;\n"
                  "# shapes: its rows in data/map/world.txt (\"areas 12\": @areas, row 12)\n")
        # (a column the same in every row said once, "# every row: kind desert, mask land"; one empty in all, not at all)
        same = {c: rs[0][k] for k, c in enumerate(NAMED_COLS) if c not in ("name", "shapes") and len({str(r[k]) for r in rs}) == 1}
        if any(v != "" for v in same.values()):
            out.write("# every row: " + ", ".join(f"{c} {v}" for c, v in same.items() if v != "") + "\n")
        keep = [k for k, c in enumerate(NAMED_COLS) if c not in same]
        w = csv.writer(out, lineterminator="\n")
        w.writerow([NAMED_COLS[k] for k in keep])
        w.writerows([[r[k] for k in keep] for r in rs])
        open(os.path.join(ROOT, "data/map", f + ".csv"), "w", encoding="utf-8").write(out.getvalue())
        print(f"data/map/{f}.csv: {len(rs):,} items", flush=True)


if __name__ == "__main__":
    h = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
    a = float(sys.argv[2]) if len(sys.argv) > 2 else 25.0
    world = None
    for f in sys.argv[3:] or FILES:                          # (only some: not one made of the world's lines without it)
        r = lighten(f, *DETAIL.get(f, (h, a)), ("world", *world) if f in SHARE and world else None)
        if f == "world":
            world = r
