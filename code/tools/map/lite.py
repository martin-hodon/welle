"""THE LIGHT FILES: smaller, readable copies of the line layers -- generated/map/world.txt, rivers.txt, transport.txt (and
roads.txt, pipelines.txt, bio.txt, history.txt, parks.txt) -- for a page that needs the shapes but not every bend. The originals (local/map/full/*.topo.json) stay as they are.

    local/venv/bin/python code/tools/map/lite.py [HEIGHT_KM [TRI_KM2 [NAME ...]]]     # local/map/full/*.topo.json -> generated/map/*.txt (defaults 0.5, -, all); then code/tools/map/small.py

FEWER POINTS (2026-12-10, the user's: discrete curve evolution, code/tools/map/thin.py rank()). Every point of an arc is
RANKED -- the detail, in km on the globe, at which it would go: the least relevant first (how sharply it turns, times
its arms' lengths; never less than the farthest any point it stood for would then be off the line) -- and the light file
keeps those ranked HEIGHT_KM (0.5) or more: nothing left out is more than HEIGHT_KM from the line drawn, and a sharp turn,
a fjord's end, a cape stay. The small copies (code/tools/map/small.py) are cuts of the same ranking. Each ARC is simplified
once and its two ends always stay, so the file is still a topology: a border is the one line both countries use, and the
coast still meets it exactly. A closed arc keeps four points or more, and starts at its westmost point. Always kept: the
four extremes of every ring and line, a river's mouth, where a river crosses a lake's shore or a border (put into both
lines), the border point nearest every city CITY_NEAR_KM or less from it -- and no point goes whose going would put a
city on the other side of a country's, a coast's or a lake's line.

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
code/html/map.html reads it into typed arrays (parseLite; the map loads only these, never local/map/full/*.topo.json).
"""
import unicodedata, os, re, sys, csv, io, json, heapq, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wdnames, thin, lists, islandgroups

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
FILES = ["world", "rivers", "transport", "roads", "bio", "history", "parks"]
APART = {"transport": ["pipelines"]}     # (objects in a file of their own, with only their arcs: the page loads it when shown)
SHARE = ["bio", "history", "rivers"]     # (their lines run much of their way along the world's -- its coast, lake shores,
                                         #  borders: those stretches they take from world.txt's points, see share(); the
                                         #  rivers: the borders that follow them are their lines, code/tools/map/borders.py)
CITY_NEAR_KM = 15.0                      # (a city this near a border: the border's point nearest it fixed, in every copy -- the user's,
                                         #  2026-12-10; and no point goes whose going would put a city on the line's other side: thin.rank's guard)
GUARD_KM = 3.0                           # (the cities this near an arc guard it in the light files: nothing there moves more than HEIGHT_KM)
GUARDED = ("continents", "islands", "lakes", "countries", "regions")   # (the world's objects whose lines a city must stay inside)
CROSSED = ("lakes", "country_borders", "region_borders")   # (where a river crosses their lines: one point of both, fixed -- a lake's
                                         #  inlet and outlet, a border crossing; the user's, 2026-12-10)
DETAIL = {"parks": (0.3, 1.0)}           # (a file's own HEIGHT_KM, TRI_KM2: a park is drawn from a few pixels across -- its outline at
                                         #  25 km2 triangles would be a box; code/tools/map/parks.py has simplified it to 0.25 km)
MIN_REF = 2                              # (a stretch of fewer of world.txt's points is cheaper written out)
GROUP = {"rivers": "river", "motorways": "network", "railways": "network", "pipelines": "network"}   # (pieces of one thing)
# the motorways, trunk roads and railways carry no name (2026-11-09): in OpenStreetMap a way is as often named after its tunnel,
# its bridge or its stretch as after the road, and that name then stood for the whole line, or for a line of its own where
# the way had no number -- a line is its number (ref), or nothing
UNNAMED = {"motorways", "railways", "roads"}
KM_LAT = 110.57


from thin import keep_points   # (2026-12-10: discrete curve evolution on the sphere, code/tools/map/thin.py rank())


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


SHORT = {"area_km2", "density", "length_km", "river_km", "show_km", "drawn_km", "width_m", "width_max_m"}   # (2026-12-10, the user's:
#  lengths, areas, widths, densities in two digits and k / M -- "6.7k", "1.2M"; the page reads them back: lite.js, data.js long)


def cell(v, t, k=None):
    if v is None:
        return ""
    if k in SHORT and t == "#":
        return lists.short(v)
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
        w.writerow([cell(r.get(c), types[c], c) if c != "arcs" else r["arcs"] for c in cols])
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


NECK_KM = 0.6     # (two landmasses this near: their nearest points kept -- geo.necks, as code/tools/map/topology.py does at 0.5)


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
# Конда Konda, Туул гол Tuul gol, Хилок Khilok), else drawn unnamed (2026-12-12: no longer left off -- 潭江, a Burmese or Thai name: a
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
                    # (2026-12-12: a line is never dropped for its name -- the Nile's Rosetta branch, فرع رشيد, had been;
                    #  a name no reader could say is only not written: kept among the local names)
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
    (code/tools/map/rivernet.py), kept there so river and coast still meet"""
    path = os.path.join(ROOT, "local/map/full/rivers.topo.json")
    if not os.path.exists(path):
        return set()
    t, ends = json.load(open(path)), set()
    for arc in t["arcs"]:
        q = np.cumsum(np.array(arc, dtype=np.int64), axis=0)
        ends.add(tuple(q[0].tolist())); ends.add(tuple(q[-1].tolist()))
    return ends


def start_west(t):
    """a closed arc no other arc meets (an island's coast, a lake's shore) is made to start at its westmost point -- an
    arc's ends always stay, so its start is then a point the ring keeps anyway (the user's, 2026-12-10)"""
    ends = collections.Counter()
    for q in t["arcs"]:
        ends[tuple(q[0].tolist())] += 1; ends[tuple(q[-1].tolist())] += 1
    n = 0
    for i, q in enumerate(t["arcs"]):
        if len(q) < 4 or (q[0] != q[-1]).any() or ends[tuple(q[0].tolist())] != 2:
            continue
        k = int(np.lexsort((q[:-1, 1], q[:-1, 0]))[0])
        if k:
            t["arcs"][i] = np.vstack((q[k:-1], q[:k + 1])); n += 1
    return n


def each_run(t):
    """every ring of every polygon and every line of every line object of t -> its arcs (signed), one list each"""
    for o in t["objects"].values():
        for g in o["geometries"]:
            a = g.get("arcs") or []
            if g["type"] == "Polygon": yield from a
            elif g["type"] == "MultiPolygon": yield from (r for p in a for r in p)
            elif g["type"] == "LineString": yield a
            elif g["type"] == "MultiLineString": yield from a


def extreme_marks(t, arcs_q, marks):
    """the westmost, eastmost, southmost and northmost points of every ring and line fixed (marks: changed in place) -> how many"""
    n = 0
    for run in each_run(t):
        best = [None] * 4                                 # ((value, arc, place) of min x, max x, min y, max y)
        for a in run:
            i = a if a >= 0 else ~a
            q = arcs_q[i]
            if not len(q): continue
            for c, (col, f) in enumerate(((0, np.argmin), (0, np.argmax), (1, np.argmin), (1, np.argmax))):
                k = int(f(q[:, col])); v = int(q[k, col])
                if best[c] is None or (v < best[c][0] if c in (0, 2) else v > best[c][0]):
                    best[c] = (v, i, k)
        for b in best:
            if b is None: continue
            _, i, k = b
            if 0 < k < len(arcs_q[i]) - 1:
                if marks[i] is None: marks[i] = np.zeros(len(arcs_q[i]), bool)
                if not marks[i][k]: marks[i][k] = True; n += 1
    return n


def departures(A, B):
    """the points of lines A where they join or leave lines B (a border that runs along a river from there on, or leaves it):
    {A's index: places} -- a point of both whose neighbour in A is not B's"""
    on = set()
    for q in B:
        if q is not None: on.update(map(tuple, q.tolist()))
    out = {}
    for i, q in enumerate(A):
        if q is None or len(q) < 3: continue
        m = np.fromiter((tuple(p) in on for p in q.tolist()), bool, len(q))
        if not m.any() or m.all(): continue
        edge = m & (~np.r_[m[1:], True] | ~np.r_[True, m[:-1]])
        edge[[0, -1]] = False
        if edge.any(): out[i] = np.flatnonzero(edge)
    return out


RIVER_CUTS = {}                                  # (river arc -> [(segment, grid point)]: where it crosses a lake's shore or a border --
                                                 #  found with the world's lines, put into the rivers' when they are lightened)
def cross_points(A, B):
    """A, B: lists of arcs (grid points; None skipped) -> [(a, i, b, j, P)]: segment i of A[a] crosses segment j of B[b]
    at grid point P (rounded)"""
    import shapely
    def segs(L):
        S, own = [], []
        for k, q in enumerate(L):
            if q is None or len(q) < 2: continue
            S.append(np.stack((q[:-1], q[1:]), axis=1)); own.append(np.column_stack((np.full(len(q) - 1, k), np.arange(len(q) - 1))))
        return (shapely.linestrings(np.vstack(S).astype(float)), np.vstack(own)) if S else (None, None)
    sa, oa = segs(A); sb, ob = segs(B)
    if sa is None or sb is None: return []
    x, y = shapely.STRtree(sb).query(sa, predicate="crosses")
    out = []
    for u, v in zip(x.tolist(), y.tolist()):
        P = shapely.intersection(sa[u], sb[v])
        if P.geom_type != "Point": continue
        out.append((int(oa[u][0]), int(oa[u][1]), int(ob[v][0]), int(ob[v][1]), tuple(np.round(np.array(P.coords[0])).astype(np.int64).tolist())))
    return out


def insert_points(q, cuts):
    """an arc with points put into its segments: cuts [(segment, point)] -> the new arc (a point already at either end of its
    segment, or there twice, not again)"""
    by = collections.defaultdict(list)
    for j, P in cuts:
        if tuple(q[j].tolist()) != P and tuple(q[j + 1].tolist()) != P: by[j].append(P)
    if not by: return q
    out, last = [], 0
    for j in sorted(by):
        out.append(q[last:j + 1])
        a = q[j].astype(float)
        ps = sorted(set(by[j]), key=lambda P: float(np.hypot(*(np.array(P) - a))))
        out.append(np.array(ps, dtype=q.dtype)); last = j + 1
    out.append(q[last:])
    return np.vstack(out)


PART_KM = 0.5   # (continent_parts: an unnamed piece of land this near a continent is of it)
def continent_parts(t, sc, tr):
    """(2026-12-17, the user's: "Chukotka and Peloponnese get cut off in focus mode -- should be part of the continental
    outline that is always on") a piece of land of no name, and of no island area, within PART_KM of a continent -- cut
    from it by a canal (the Peloponnese at Corinth) or by the 180th meridian (Chukotka's east) -- is moved from the
    islands to the continents, under the continent's name: the F key hides islands, never the continents"""
    import shapely
    from scipy.spatial import cKDTree
    O = t["objects"]
    if "continents" not in O or "islands" not in O:
        return
    def outer(g):
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        for poly in polys[:1]:
            return np.vstack([(t["arcs"][a] if a >= 0 else t["arcs"][~a][::-1]) for a in poly[0]]) * sc + tr
        return None
    def xy(ll):                                              # (on a plane true to scale here and there: km)
        return np.column_stack((ll[:, 0] * KM_LAT * np.cos(np.radians(ll[:, 1])), ll[:, 1] * KM_LAT))
    pts, owner = [], []
    for ci, g in enumerate(O["continents"]["geometries"]):
        r = outer(g)
        if r is None:
            continue
        for shift in (0, 360, -360):                         # (across the 180th meridian too)
            q = r if not shift else r[np.abs(r[:, 0] + shift) <= 181] + [shift, 0]
            if len(q):
                pts.append(q); owner.append(np.full(len(q), ci))
    P = np.vstack(pts); own = np.concatenate(owner)
    tree = cKDTree(xy(P))
    def outers(g):                                           # (every part of an island area: Cape Breton's are five)
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        rs = [np.vstack([(t["arcs"][a] if a >= 0 else t["arcs"][~a][::-1]) for a in poly[0]]) * sc + tr for poly in polys if poly]
        ps = [shapely.Polygon(r) for r in rs if len(r) >= 4]
        return shapely.MultiPolygon(ps).buffer(0) if ps else None
    named = [m for g in (O.get("areas") or {}).get("geometries", [])
             if (g.get("properties") or {}).get("kind") in ("island", "islands") for m in [outers(g)] if m is not None and not m.is_empty]
    ntree = shapely.STRtree(named) if named else None
    move = []
    for i, g in enumerate(O["islands"]["geometries"]):
        if (g.get("properties") or {}).get("name"):
            continue
        r = outer(g)
        if r is None or len(r) < 4:
            continue
        d, j = tree.query(xy(r), distance_upper_bound=PART_KM)
        hit = np.isfinite(d)
        if not hit.any():
            continue
        if ntree is not None:
            pt = shapely.Polygon(r).representative_point()
            if len(ntree.query(pt, predicate="within")):
                continue                                     # (Borneo's land: named by an island area)
        move.append((i, int(own[j[hit][0]])))
    if not move:
        return
    cont = O["continents"]["geometries"]
    for i, ci in move:
        g = O["islands"]["geometries"][i]
        g["properties"] = {"name": (cont[ci].get("properties") or {}).get("name")}
        cont.append(g)
    gone = {i for i, _ in move}
    O["islands"]["geometries"] = [g for i, g in enumerate(O["islands"]["geometries"]) if i not in gone]
    print(f"world: {len(move):,} unnamed pieces of land by a continent made part of it", flush=True)


def drop_inside_out(t, kept, sc, tr, name):
    """(2026-12-17: a 4-point speck in Glacier Bay, -136.5 58.3, came out of the thinning wound the other way -- d3 took
    it for the whole globe but it and flooded the full map, the sea land-coloured, in focus all of it painted water;
    small.py had this guard for its copies, the full copy not) a polygon's piece that d3 would read as over half the
    globe is dropped from its row; the row stays (lists name rows by number), with no arcs if nothing is left"""
    import geo
    def coords(a):
        i = a if a >= 0 else ~a
        if kept[i] is None:
            return None
        q = t["arcs"][i][kept[i]] * sc + tr
        return q if a >= 0 else q[::-1]
    dropped = 0
    for o in t["objects"].values():
        for g in o.get("geometries", []):
            if g.get("type") not in ("Polygon", "MultiPolygon") or not g.get("arcs"):
                continue
            polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]
            keep = []
            for p in polys:
                rings = [[coords(a) for a in r] for r in p]
                if any(c is None for r in rings for c in r) or geo.d3_area([np.vstack(r) for r in rings if r]) <= 2 * np.pi:
                    keep.append(p)
            if len(keep) < len(polys):
                dropped += len(polys) - len(keep)
                g["type"], g["arcs"] = ("MultiPolygon", keep) if len(keep) != 1 else ("Polygon", keep[0])
    if dropped:
        print(f"{name}: {dropped:,} polygons inside out after thinning, dropped", flush=True)


def lighten(name, height_km, tri_km2, base=None):
    """local/map/full/NAME.topo.json -> generated/map/NAME.txt; base: (its name, its topology, the indices kept of its arcs) when NAME
    takes stretches of it (share()) -> the indices kept of each arc"""
    src = os.path.join(ROOT, "local/map/full", name + ".topo.json")
    t = load(name)
    if t is None:
        return None
    scale, translate = t["transform"]["scale"], t["transform"]["translate"]
    sc, tr = np.array(scale), np.array(translate)
    if name == "world":
        continent_parts(t, sc, tr)
    before = after = 0
    lines = []
    print(f"{name}: {start_west(t):,} closed arcs made to start at their westmost point", flush=True)
    crossed = set()
    if name == "world":                                   # (a river crossing a lake's shore or a border: the crossing a point of both)
        rt_ = os.path.join(ROOT, "local/map/full/rivers.topo.json")
        if os.path.exists(rt_):
            RA = [np.cumsum(np.array(a, dtype=np.int64), axis=0) for a in json.load(open(rt_))["arcs"]]
            ws = sorted({a if a >= 0 else ~a for o in CROSSED for g in t["objects"].get(o, {"geometries": []})["geometries"]
                         for run in each_run({"objects": {o: {"geometries": [g]}}}) for a in run})
            xs = cross_points(RA, [t["arcs"][i] for i in ws])
            wc = collections.defaultdict(list)
            RIVER_CUTS.clear()
            for a, i, b, j, P in xs:
                RIVER_CUTS.setdefault(a, []).append((i, P)); wc[ws[b]].append((j, P)); crossed.add(P)
            for w, cuts in wc.items():
                t["arcs"][w] = insert_points(t["arcs"][w], cuts)
            json.dump([[P[0] * scale[0] + translate[0], P[1] * scale[1] + translate[1]] for P in sorted(crossed)],
                      open(os.path.join(ROOT, "local/map/work/river_crossings.json"), "w"))
            print(f"world: {len(xs):,} crossings of a river and a lake's shore or a border made points of both", flush=True)
            RA = [insert_points(r, RIVER_CUTS[a]) if a in RIVER_CUTS else r for a, r in enumerate(RA)]
            dep = departures([t["arcs"][i] for i in ws], RA)   # (2026-12-11, the user's: where a border leaves a river, or joins it -- fixed)
            for k, places in dep.items():
                crossed.update(map(tuple, t["arcs"][ws[k]][places].tolist()))
            print(f"world: {sum(len(v) for v in dep.values()):,} points where a border or a shore joins or leaves a river fixed", flush=True)
    if name == "rivers" and RIVER_CUTS:
        for a, cuts in RIVER_CUTS.items():
            t["arcs"][a] = insert_points(t["arcs"][a], cuts)
            crossed |= {P for _, P in cuts}
    mouths = (river_ends() | land_necks(t) if name == "world" else set()) | crossed
    stretches = share(base[1], base[2], t) if base else [[] for _ in t["arcs"]]
    kept, last_w = [], 0
    gentler = 0
    arcs_q = [np.asarray(q) for q in t["arcs"]]
    marks = [np.array([tuple(p) in mouths for p in q.tolist()]) if mouths else None for q in arcs_q]
    print(f"{name}: {extreme_marks(t, arcs_q, marks):,} extreme points of rings and lines fixed", flush=True)
    guards = {}
    if name == "world":                                   # (2026-12-10, the user's: a city stays in its country in every copy -- the
        import lists                                      #  border point nearest a city CITY_NEAR_KM or less from it fixed, and the
        from scipy.spatial import cKDTree                 #  cities by a country's, a coast's or a lake's line guard it: thin.rank)
        cs = np.array([[float(r["lon"]), float(r["lat"])] for r in lists.rows("cities") if r.get("lon")])
        bs = sorted({a if a >= 0 else ~a for o in ("country_borders", "region_borders") for g in t["objects"].get(o, {"geometries": []})["geometries"]
                     for run in each_run({"objects": {o: {"geometries": [g]}}}) for a in run})
        own = np.concatenate([np.column_stack((np.full(len(arcs_q[i]), i), np.arange(len(arcs_q[i])))) for i in bs])
        d, k = cKDTree(thin.geo.to_xyz(np.vstack([arcs_q[i] * sc + tr for i in bs]))).query(thin.geo.to_xyz(cs), distance_upper_bound=CITY_NEAR_KM / thin.R_KM)
        nfix = 0
        for kk_ in k[np.isfinite(d)].tolist():
            i, j = own[kk_]
            if 0 < j < len(arcs_q[i]) - 1:
                if marks[i] is None: marks[i] = np.zeros(len(arcs_q[i]), bool)
                marks[i][j] = True; nfix += 1
        gs = sorted({a if a >= 0 else ~a for o in GUARDED for g in t["objects"].get(o, {"geometries": []})["geometries"]
                     for run in each_run({"objects": {o: {"geometries": [g]}}}) for a in run})
        gown = np.concatenate([np.full(len(arcs_q[i]), i) for i in gs])
        tree = cKDTree(thin.geo.to_xyz(np.vstack([arcs_q[i] * sc + tr for i in gs])))
        for c, hits in enumerate(tree.query_ball_point(thin.geo.to_xyz(cs), GUARD_KM / thin.R_KM)):
            for i in set(gown[hits].tolist()):
                guards.setdefault(i, []).append(cs[c])
        print(f"world: {nfix:,} border points nearest a city fixed; {len(guards):,} arcs guarded by the cities near them", flush=True)
    ranks = {}
    def light_k(i, f):
        if not f:
            return np.arange(len(arcs_q[i]))
        if i not in ranks:                                # (ranked once: a gentler cut is the same ranking's)
            ranks[i] = thin.rank(arcs_q[i] * sc + tr, marks[i], guards.get(i), upto=height_km)
        return unspike(arcs_q[i], np.flatnonzero(ranks[i] >= height_km / f))
    ks = [light_k(i, 1) for i in range(len(arcs_q))]
    if name == "world":                                   # (2026-12-10: no two lines cross where the full ones do not -- each
        rt = os.path.join(ROOT, "local/map/full/rivers.topo.json")   #  segment crossing another gets its points back, thin.uncross;
        R = [np.cumsum(np.array(a, dtype=np.int64), axis=0) for a in json.load(open(rt))["arcs"]] if os.path.exists(rt) else []
        R = [insert_points(r, RIVER_CUTS[a]) if a in RIVER_CUTS else r for a, r in enumerate(R)]
        rh, ra = DETAIL.get("rivers", (height_km, tri_km2))   #  the rivers in it too, so a coast's chord over a river's mouth
        kk = ks + [keep_points(r * sc + tr, rh, ra) for r in R]   #  gets its points: the rivers' are thrown away)
        L_ = arcs_q + R
        for _pass in range(4):                            # (no spike among the points given back -- and none crossing once the
            rounds, given, left = thin.uncross(L_, kk)    #  spikes are gone: till neither changes, the crossings last)
            un = [unspike(L_[i], k) if i < len(arcs_q) else k for i, k in enumerate(kk)]
            if all(len(a) == len(b) for a, b in zip(un, kk)):
                break
            kk = un
        ks = kk[:len(arcs_q)]
        print(f"world: {given:,} points given back where lines crossed ({rounds} rounds); {len(left):,} crossings in the data itself", flush=True)
        del R, kk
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
    if name == "rivers" and base:                         # (2026-12-10: and none over the world's lines as written -- those frozen)
        nb = len(base[1]["arcs"])
        lines_ = [None if stretches[i] else arcs_q[i] for i in range(len(arcs_q))] + list(base[1]["arcs"])
        kk = ks + [np.asarray(k) for k in base[2]]
        for _pass in range(4):
            rounds, given, left = thin.uncross(lines_, kk, frozen=set(range(len(arcs_q), len(arcs_q) + nb)))
            un = [unspike(arcs_q[i], k) if i < len(arcs_q) and lines_[i] is not None else k for i, k in enumerate(kk)]
            if all(len(a) == len(b) for a, b in zip(un, kk)):
                break
            kk = un
        ks = kk[:len(arcs_q)]
        print(f"rivers: {given:,} points given back where they crossed a line ({rounds} rounds); {len(left):,} crossings in the data itself", flush=True)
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
    drop_inside_out(t, kept, sc, tr, name)
    if name == "world":
        water = [g for g in t["objects"].get("areas", {"geometries": []})["geometries"] if (g.get("properties") or {}).get("mask") == "water"]
        named_files(t, sc, tr)                            # (the seas' areas measured as they are: less their islands)
        open_seas(water, t, sc, tr)
    if name == "rivers":
        river_list(t)
    apart = APART.get(name, [])
    files = [(name, {k: o for k, o in t["objects"].items() if k not in apart})] + [(k, {k: t["objects"][k]}) for k in apart if k in t["objects"]]
    os.makedirs(os.path.join(ROOT, "generated", "map"), exist_ok=True)
    for fname, objects in files:
        arcs = lines
        if apart:
            objects, arcs = renumber(objects, lines)
        what = f"a light copy of local/map/full/{name}.topo.json" + (f" ({', '.join(objects)})" if apart else "")
        out = [f"# {fname}: {what} (code/tools/map/lite.py: points ranked under {height_km:g} km -- discrete curve evolution, "
               f"none farther off the line -- left out; the format: code/tools/map/lite.py)",
               f"grid {scale[0]:g} {translate[0]:g} {translate[1]:g}", *([f"uses {base[0]}"] if base else []),
               "@arcs", *arcs]
        text = "\n".join(out) + "\n" + "".join(write_object(k, o) for k, o in objects.items())
        dest = os.path.join(ROOT, "generated/map", fname + ".txt")
        open(dest, "w", encoding="utf-8").write(text)
        print(f"{dest}: {len(arcs):,} arcs, {os.path.getsize(dest) / 2**20:.1f} MB", flush=True)
    print(f"{name}: {before:,} -> {after:,} points ({100 * after / before:.0f} %), {os.path.getsize(src) / 2**20:.1f} MB before"
          + (f"; {gentler:,} pieces lightened more gently, so as not to cross themselves" if gentler else ""), flush=True)
    return t, kept


# THE RIVERS' LIST (2026-12-10, the user's): what a river is -- its names, its length (Wikidata's, of its whole course;
# drawn_km: its lines'), its level, its width, where it ends (its MOUTH: the point, and what it flows into -- the sea,
# the river, the lake; mouth_id: that water's Wikidata item, the river's `river` id) and the lakes it flows through
# (code/tools/map/riverlevels.py) -- in data/map/rivers.main.csv and .more.csv (code/tools/map/lists.py: the main file the rows moved
# there by hand); rivers.txt keeps only each river's id and its lines; code/js/map/data.js puts the rest back on them.
RIVER_COLS = ["river", "name", "names_local", "river_km", "drawn_km", "show_km", "lvl", "width_m", "width_max_m",
              "mouth_lon", "mouth_lat", "mouth", "mouth_kind", "mouth_id", "lakes"]


# A RIVER'S ID (2026-12-14, the user's: "couldn't we use the Wikidata ID as ID"): its Wikidata item; a river with none
# its name and its mouth, `Jutaí@-66.76_-2.73` (the build's own ids -- r109594, a way's number in water.py's walk;
# w:Amazon@-10_0, rivernet.py's stretch of another OSM name -- change with every build). One river a row: the rows of
# one item made one -- the Amazon and the 12 km of it OSM names apart, flowing into it -- where a row has the river's
# name or flows into one of them; a row of another name and course that has the item (Río Mazaruní tagged as the
# Merume) loses it. The merged row: the downstream row's facts, the lengths drawn added, the longest and widest kept,
# the names and lakes of all. -> (rows, {old id: new id})
def _listed(v):
    return [x for x in (v.split("|") if isinstance(v, str) else v or []) if x]


def river_ids(rows):
    ids = {r["river"] for r in rows}
    by_item = collections.defaultdict(list)
    for r in rows:
        if r.get("wikidata"):
            by_item[r["wikidata"]].append(r)
    into, gone = {}, set()                                # (old id -> the old id of the row it is merged into)
    for q, rs in by_item.items():
        if len(rs) < 2:
            continue
        own = {r["river"] for r in rs}
        head = max(rs, key=lambda r: (r.get("mouth_id") not in own, r.get("drawn_km") or 0))   # (downstream: not flowing into one of them)
        names = lambda r: {r.get("name"), *_listed(r.get("names_local"))[:1]} - {None, ""}
        for r in rs:
            if r is head:
                continue
            if names(r) & names(head) or r.get("mouth_id") in own:
                into[r["river"]] = head["river"]
            else:
                r["wikidata"] = None                      # (another river with this item: not this one)
    for old, h in into.items():
        r, H = next(x for x in rows if x["river"] == old), next(x for x in rows if x["river"] == h)
        H["drawn_km"] = (H.get("drawn_km") or 0) + (r.get("drawn_km") or 0)
        for k in ("river_km", "show_km", "width_max_m"):
            if (r.get(k) or 0) > (H.get(k) or 0):
                H[k] = r[k]
        if r.get("lvl") and (not H.get("lvl") or r["lvl"] < H["lvl"]):
            H["lvl"] = r["lvl"]
        for k in ("names_local", "lakes"):
            v = [x for x in dict.fromkeys(_listed(H.get(k)) + _listed(r.get(k))) if x != H.get("name")]   # (not its name again)
            H[k] = v or None
        gone.add(old)
    rows = [r for r in rows if r["river"] not in gone]
    new, used = {}, set()
    for r in rows:
        if r.get("wikidata"):
            nid = r["wikidata"]
        else:
            nm = (r.get("name") or (_listed(r.get("names_local")) or ["river"])[0]).replace(",", "").replace('"', "")
            lo, la = r.get("mouth_lon"), r.get("mouth_lat")
            nid = f"{nm}@{lo:.2f}_{la:.2f}" if isinstance(lo, (int, float)) and isinstance(la, (int, float)) else nm
        base, n = nid, 2
        while nid in used:
            nid = f"{base}~{n}"; n += 1
        used.add(nid); new[r["river"]] = nid
    for old, h in into.items():
        new[old] = new[h]
    for r in rows:
        r["river"] = new[r["river"]]
        if r.get("mouth_kind") == "river" and r.get("mouth_id") in new:
            r["mouth_id"] = new[r["mouth_id"]]
    return rows, {o: n for o, n in new.items() if o in ids}


def river_list(t):
    by = collections.OrderedDict()
    for g in t["objects"]["rivers"]["geometries"]:
        p = g.get("properties") or {}
        r = by.setdefault(p["river"], {**p, "drawn_km": 0.0})
        r["drawn_km"] += p.get("length_km") or 0
        g["properties"] = {"river": p["river"]}
    rows, new = river_ids(list(by.values()))
    for g in t["objects"]["rivers"]["geometries"]:      # (the lines by the new ids: a merged river's pieces one river)
        g["properties"]["river"] = new[g["properties"]["river"]]
    write_river_list(rows)


def write_river_list(rows):
    rows = sorted(rows, key=lambda r: (-(r.get("river_km") or 0), r.get("name") or ""))
    # (2026-12-16: a mouth in a water area that is a lake -- the Caspian, in lakes.csv: named_files -- is a lake's)
    lake_qids = {r.get("wikidata") for r in lists.rows("lakes")} - {None, ""} if lists.exists("lakes") else set()
    for r in rows:
        if r.get("mouth_kind") in WATER_KINDS and r.get("mouth_id") in lake_qids:
            r["mouth_kind"] = "lake"
    out = io.StringIO()
    out.write("# data/map/rivers.csv -- the rivers (code/tools/map/lite.py, from local/map/full/rivers.topo.json): a row a river, the longest first;\n"
              "# river: its id -- its Wikidata item (Q...), else its name@its mouth (lon_lat);\n"
              "# river_km: its whole length (Wikidata's, else drawn_km: what the map draws); lvl 1-3 how thick (code/tools/map/riverlevels.py);\n"
              "# mouth: where it ends (lon/lat) and what into: mouth_kind sea, ocean, gulf..., river (mouth_id its `river`), lake, reservoir, inland;\n"
              "# lakes: the lakes it flows through (Wikidata items, else names); lengths and widths in two digits, k / M\n")
    w = csv.writer(out, lineterminator="\n")
    w.writerow(RIVER_COLS)
    def val(r, c):
        v = r.get(c)
        if v is None or v == "" or v == []:
            return ""
        if c in SHORT:
            return lists.short(v)
        return "|".join(v) if isinstance(v, list) else v
    for line, grs in by_continent([[val(r, c) for c in RIVER_COLS] for r in rows], RIVER_COLS.index("mouth_lon"), RIVER_COLS.index("mouth_lat")):
        out.write(line + "\n"); w.writerows(grs)              # (by continent: by_continent)
    lists.save("rivers", out.getvalue())
    print(f"data/map/rivers.<main|more>.csv: {len(rows):,} rivers", flush=True)


# THE NAMED AREAS IN FILES OF THEIR OWN (2026-12-03): the islands, the ranges, the deserts, the peninsulas (2026-12-04)
# and the other areas (seas, gulfs, plateaus...) as readable tables -- data/map/islands.csv, ranges.csv, deserts.csv,
# peninsulas.csv, areas.csv: a row an item, its
# kind, its area (km2, as the map draws it, all its parts), the countries it lies in (most of it first; an island the
# one its label point is in), its label point, and `shapes`: its rows in generated/map/world.txt ("areas 12", "islands 3404";
# an item in parts, or an island both a landmass and Natural Earth's area, all of them). world.txt's @areas and
# @islands keep only the shapes, the geodata; code/js/map/data.js puts the names back on them.
WATER_KINDS = ("ocean", "sea", "gulf", "bay", "strait", "sound", "channel", "fjord", "inlet", "estuary", "lagoon")
NAMED = [("islands", "the islands: the landmasses Wikidata or Natural Earth names, and Natural Earth's island areas", ("island",)),
         ("ranges", "the mountain ranges (and foothills), a range's parts with `part_of`", ("mountains", "foothills")),
         ("deserts", "the deserts", ("desert",)),
         ("peninsulas", "the peninsulas", ("peninsula",)),
         # (2026-12-12, the user's: "a seas file where seas, bays, gulfs, straits go ... there we can record parentage and
         #  their area") the water outside the coast; part_of: its parent (areas.py sea_parents proposes, the user
         #  corrects it -- with `part_of` in that row's keep column); area_all_km2: its own and all its parts'
         ("seas", "the seas, oceans, gulfs, bays, straits, sounds, channels and fjords -- the water outside the coast; part_of its parent", WATER_KINDS),
         ("areas", "the other named areas: oceans, seas, gulfs, straits; plateaus, plains, basins, valleys...", None)]
NAMED_COLS = ["name", "kind", "area_km2", "countries", "lon", "lat", "part_of", "name_en", "name_local", "wikidata", "wikipedias",
              "rank", "mask", "src", "shapes"]


# (2026-12-19, the user's: "instead of countries group islands by seas") the islands' rows grouped by sea: islandgroups.py
ISLANDS_NOTE = ("# <Mediterranean Sea>: the sea its islands are in or on the shore of, its largest (<South America>: a continent's coast's,\n"
                "#   <Pacific Ocean>: an ocean's; code/tools/map/islandgroups.py); \"- Gozo [Maltese Islands]\": an island under its archipelago\n"
                "# {Patagonian Archipelago} Wellington Archipelago; Chiloé Archipelago: written by hand -- an archipelago of archipelagos\n"
                "#   (rows of the list, or other such lines); a row of its name, with islands under it, may be there too\n")


# (2026-12-15, the user's: "rivers and lakes organize by continents") the rivers' and the lakes' rows grouped by
# continent -- "<Europe>", the continents by name, each one's rows in the list's order (the longest, the largest first);
# where: a lake's label point, a river's mouth -- in which region (Russia's, Turkey's, Egypt's split between continents),
# else which country (Antarctica), else the nearest of them; the continent the map's own (world.topo.json: `continent`)
_CONTINENT = []
def continent_at():
    """-> f(lon, lat): the continent there (world.topo.json's regions and countries), or "" """
    if _CONTINENT:
        return _CONTINENT[0]
    import shapely
    t = load("world")
    sc, tr = np.array(t["transform"]["scale"]), np.array(t["transform"]["translate"])
    def shape(g):
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        ps = []
        for poly in polys:
            rs = [np.vstack([(t["arcs"][a] if a >= 0 else t["arcs"][~a][::-1])[(1 if k else 0):] for k, a in enumerate(ring)]) * sc + tr
                  for ring in poly]
            if len(rs[0]) >= 4:
                ps.append(shapely.Polygon(rs[0], [h for h in rs[1:] if len(h) >= 4]))
        return shapely.make_valid(shapely.simplify(shapely.MultiPolygon(ps), 0.01)) if ps else None
    sets = []
    for obj in ("regions", "countries"):
        P = [(g["properties"]["continent"], shape(g)) for g in t["objects"][obj]["geometries"] if (g.get("properties") or {}).get("continent")]
        P = [(c, G) for c, G in P if G is not None and not G.is_empty]
        sets.append((P, shapely.STRtree([G for _, G in P])))
    def at(lon, lat):
        pt = shapely.Point(lon, lat)
        for P, tree in sets:
            hit = tree.query(pt, predicate="intersects")
            if len(hit):
                return P[hit[0]][0]
        best = min(((P[i][0], P[i][1].distance(pt)) for P, tree in sets for i in tree.query_nearest(pt)[:1]), key=lambda x: x[1], default=("", 0))
        return best[0]
    _CONTINENT.append(at)
    return at


def by_continent(rows, lon, lat):
    """rows (lists; `lon`, `lat` the indexes of the point that places them) -> [(group line, [rows])], by name, each in the rows' order"""
    at, groups = continent_at(), collections.defaultdict(list)
    for r in rows:
        try:
            c = at(float(r[lon]), float(r[lat]))
        except (TypeError, ValueError):
            c = ""
        groups[c or "no continent"].append(r)
    return [(f"<{c}>", groups[c]) for c in sorted(groups, key=lambda c: (c == "no continent", c))]


# (2026-12-16, the user's: "add archipelagos where they will be parents and individual islands children", as the
# cities' "- Omdurman [Khartoum]") an archipelago Wikidata knows -- an island's `part of` (P361) or `located on`
# (P706), an archipelago or island group -- of two islands of the list or more: a row of its own (no shape: its islands
# are its land; its area theirs, its countries theirs, the largest first; its place their middle), or the list's own
# row when it is one (Lofoten, Natural Earth's); its islands right under it, "- Gozo [Maltese Islands]", when of its
# group and file, else in their place with its name after them, "Ireland [British Isles]". An island of several: the
# one of the fewest islands (the nearest). Cached in local/map/raw/wd_archipelagos.json.
def wd_archipelagos(qids):
    """{island qid: [(archipelago qid, English label)]} (local/map/raw/wd_archipelagos.json; asked for what it lacks)"""
    path = os.path.join(ROOT, "local/map/raw/wd_archipelagos.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = sorted({q for q in qids if q and re.match(r"^Q\d+$", q) and q not in have})
    for i in range(0, len(need), 400):
        vals = " ".join("wd:" + q for q in need[i:i + 400])
        for q in need[i:i + 400]:
            have.setdefault(q, [])
        for b in wdnames.sparql(f"""SELECT DISTINCT ?i ?a ?l WHERE {{ VALUES ?i {{ {vals} }} VALUES ?p {{ wdt:P361 wdt:P706 }} ?i ?p ?a .
                ?a wdt:P31/wdt:P279* ?c . VALUES ?c {{ wd:Q33837 wd:Q1402592 }} OPTIONAL {{ ?a rdfs:label ?l FILTER(LANG(?l) = "en") }} }}"""):
            q, a = b["i"]["value"].rsplit("/", 1)[-1], b["a"]["value"].rsplit("/", 1)[-1]
            if b.get("l") and [a, b["l"]["value"]] not in have[q]:
                have[q].append([a, b["l"]["value"]])
    if need:
        json.dump(have, open(path, "w"), ensure_ascii=False)
    return {q: have.get(q, []) for q in qids}


def archipelagos(rs, cols):
    """the islands' rows -> (the rows with the archipelagos' own added, {id(row): its archipelago's row})"""
    ix = {c: k for k, c in enumerate(cols)}
    qi, ni, ai, ci = ix["wikidata"], ix["name"], ix["area_km2"], ix["countries"]
    of = wd_archipelagos([r[qi] for r in rs if r[qi]])
    label = {a: l for v in of.values() for a, l in v}
    count = collections.Counter(a for r in rs if r[qi] for a in {a for a, _ in of[r[qi]]})
    row_of = {r[qi]: r for r in rs if r[qi]}
    pick = {}
    for r in rs:
        arch = [a for a, _ in of.get(r[qi], []) if count[a] >= 2 and a != r[qi]]
        if arch:
            pick[id(r)] = min(arch, key=lambda a: (count[a], a))
    parents = {a for a in pick.values() if sum(1 for v in pick.values() if v == a) >= 2}
    pick = {i: a for i, a in pick.items() if a in parents}
    is_parent = {id(row_of[a]) for a in parents if a in row_of}
    pick = {i: a for i, a in pick.items() if i not in is_parent}   # (one level: an archipelago of the list is no one's island)
    members = collections.defaultdict(list)
    for r in rs:
        if id(r) in pick:
            members[pick[id(r)]].append(r)
    new = [a for a in parents if a not in row_of and len(members[a]) >= 2]
    wp = wdnames.wikipedias(new)
    for a in new:
        ms = members[a]
        km = [float(lists.long(m[ai]) or 0) for m in ms]
        tot = sum(km)
        by_c = collections.Counter()
        for m, k in zip(ms, km):
            for c in str(m[ci]).split("|")[:1]:
                if c: by_c[c] += k
        big = ms[max(range(len(ms)), key=lambda j: km[j])]
        lons = [float(m[ix["lon"]]) for m in ms]
        if max(lons) - min(lons) > 180 or tot == 0:      # (round the antimeridian, or no areas: at its largest island)
            lon, lat = float(big[ix["lon"]]), float(big[ix["lat"]])
        else:
            lon = sum(float(m[ix["lon"]]) * k for m, k in zip(ms, km)) / tot
            lat = sum(float(m[ix["lat"]]) * k for m, k in zip(ms, km)) / tot
        r = [""] * len(cols)
        r[ni], r[ix["kind"]], r[ai], r[ci] = label[a], "island", lists.short(tot) if tot else "", "|".join(c for c, _ in by_c.most_common())
        r[ix["lon"]], r[ix["lat"]], r[qi], r[ix["wikipedias"]] = round(lon, 3), round(lat, 3), a, wp.get(a) or ""
        r[ix["mask"]], r[ix["src"]] = "land", "wikidata"
        rs.append(r); row_of[a] = r
    rs.sort(key=lambda r: (-float(lists.long(r[ai]) or 0), r[ni]))
    print(f"islands: {len(parents)} archipelagos ({len(new)} rows of their own), {len(pick)} islands under them", flush=True)
    return rs, {i: row_of[a] for i, a in pick.items()}


# (2026-12-19, the user's: "islands are still within ocean/sea boundaries - we discussed they should just be drawn on top
# but ocean/sea/similar water area should have only outer boundary") A SEA WITHOUT ITS ISLANDS' HOLES: a water area's
# rings but its outer ones dropped -- an island is land drawn over the sea, not a hole in it, so the sea's outline (a
# selection's, a ranking's, a group's) goes round the sea, not round each of its islands. A hole of SEA_HOLE_KM2 or more
# is the sea's own shore (the Southern Ocean round Antarctica) and stays. Its area (seas.csv) is measured before, less them.
SEA_HOLE_KM2 = 5e6
def open_seas(water, t, sc, tr):
    from pyproj import Geod
    geod, dropped = Geod(ellps="WGS84"), 0
    def km2(ring):
        pts = np.vstack([(t["arcs"][a] if a >= 0 else t["arcs"][~a][::-1]) for a in ring]) * sc + tr
        return abs(geod.polygon_area_perimeter(pts[:, 0], pts[:, 1])[0]) / 1e6
    for g in water:
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        for poly in polys:
            keep = [r for r in poly[1:] if km2(r) >= SEA_HOLE_KM2]
            dropped += len(poly) - 1 - len(keep)
            poly[1:] = keep
    print(f"seas: {dropped:,} islands' holes dropped from {len(water)} water areas (drawn over them as land)", flush=True)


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
        ps = [shapely.Polygon(rs[0], [h for h in rs[1:] if len(h) >= 4]) for rs in rings_of(g) if len(rs[0]) >= 4]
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
    items, by, token_G = [], {}, {}
    for obj in ("areas", "islands"):
        for ri, g in enumerate(t["objects"][obj]["geometries"]):
            p = g.get("properties") or {}
            if not p.get("name"):
                g["properties"] = {}; continue
            p = wdnames.drop_unread(dict(p))
            kind = p.get("kind") or "island"
            key = ("wd", p["wikidata"], "island" if kind == "island" else kind) if p.get("wikidata") else ("name", obj, p["name"], kind)
            G = shape(g)
            token_G[f"{obj} {ri}"] = G                    # (the islands' groups by sea: islandgroups.py)
            if key not in by:
                by[key] = {"p": p, "kind": kind, "mask": p.get("mask") or "land", "shapes": [], "G": [], "km2": 0.0, "big": -1}
                items.append(by[key])
            it = by[key]
            it.setdefault("names", set()).add(p["name"])
            it["shapes"].append(f"{obj} {ri}")
            a = km2(g)
            if obj == "islands" and G is not None and not G.is_empty and any(H.contains(G.representative_point()) for H in it["G"]):
                a = 0.0                                  # (a landmass inside the item's own Natural Earth outline -- Guam, Zakynthos: counted once)
            it["km2"] = None if a is None or it["km2"] is None else it["km2"] + a
            if G is not None and not G.is_empty:
                it["G"].append(G)
                if G.area > it["big"]:
                    it["big"] = G.area; it["label"] = p.get("label") or [G.representative_point().x, G.representative_point().y]
            g["properties"] = {}
    lake_rows = []                                        # (2026-12-10: the lakes too -- data/map/lakes.csv, their rows in world.txt only shapes)
    # (2026-12-16, the user's: "Caspian sea belongs to lakes not seas") a water area whose Wikidata item is a lake's -- the
    # Caspian, Natural Earth's sea, OSM's lake -- is that lake's row: its area, its label, its shape too ("lakes 2957|areas 19"),
    # the countries on its shore; no row in seas.csv
    lake_geoms = t["objects"].get("lakes", {"geometries": []})["geometries"]
    lake_qids = {(g.get("properties") or {}).get("wikidata") for g in lake_geoms} - {None, ""}
    as_lake = {}
    for it in items:
        q = it["p"].get("wikidata")
        if it["kind"] in WATER_KINDS and q in lake_qids and q not in as_lake:
            as_lake[q] = it; it["lake"] = True
    def shore(G):
        ring = shapely.make_valid(G).buffer(0.15)
        got = [(C[i][0], shapely.make_valid(C[i][1]).intersection(ring).area) for i in tree.query(ring, predicate="intersects")]
        return [iso for iso, a in sorted(got, key=lambda x: -x[1]) if a > 0]
    for ri, g in enumerate(lake_geoms):
        p = wdnames.drop_unread(dict(g.get("properties") or {}))
        g["properties"] = {}
        if not p.get("name") and not p.get("wikidata"):
            continue
        G = shape(g)
        lab = [round(G.representative_point().x, 4), round(G.representative_point().y, 4)] if G is not None and not G.is_empty else [None, None]
        isos = countries(G, lab, True) if lab[0] is not None else []
        loc = p.get("name_local")
        area, shapes = p.get("area_km2") or "", f"lakes {ri}"
        sea = as_lake.pop(p.get("wikidata"), None)
        if sea is not None:
            SG = shapely.union_all([shapely.make_valid(x) for x in sea["G"]]) if sea["G"] else None
            area = max(float(area or 0), sea["km2"] or 0) or ""
            lab = sea.get("label") or sea["p"].get("label") or lab
            isos = shore(SG) if SG is not None and not SG.is_empty else isos
            shapes = "|".join([shapes] + sea["shapes"])
            p = {**p, "name": sea["p"]["name"] or p.get("name")}
        lake_rows.append([p.get("name") or "", p.get("type") or "lake", area, "|".join(isos), lab[0], lab[1],
                          "|".join(loc) if isinstance(loc, list) else loc or "", p.get("wikidata") or "", shapes])
    lake_rows.sort(key=lambda r: (-(r[2] or 0), r[0]))
    out = io.StringIO()
    out.write("# data/map/lakes.csv -- the lakes and reservoirs (code/tools/map/lite.py, from local/map/full/world.topo.json): a row a lake, the largest first;\n"
              "# area_km2 in two digits, k / M; countries: the one its label point is in; shapes: its row in generated/map/world.txt (\"lakes 12\")\n")
    w = csv.writer(out, lineterminator="\n")
    w.writerow(["name", "kind", "area_km2", "countries", "lon", "lat", "name_local", "wikidata", "shapes"])
    for line, grs in by_continent([[r[0], r[1], lists.short(r[2]) if r[2] != "" else "", *r[3:]] for r in lake_rows], 4, 5):
        out.write(line + "\n"); w.writerows(grs)              # (by continent: by_continent)
    lists.save("lakes", out.getvalue())
    print(f"data/map/lakes.<main|more>.csv: {len(lake_rows):,} lakes", flush=True)
    # (2026-12-12: one item in several outlines under several names -- Natural Earth's North and South Pacific, both
    #  Wikidata's Q98 -- is one row: named in English as a whole, "Pacific Ocean"; a part_of naming any of its
    #  outlines' names means it -- the Coral Sea's "South Pacific Ocean")
    alias = {}
    for it in items:
        if len(it.get("names", ())) > 1 and it["p"].get("name_en"):
            it["p"] = {**it["p"], "name": it["p"]["name_en"], "name_en": ""}
        for n in it.get("names", ()):
            alias[n] = it["p"]["name"]
    # (2026-12-16: Natural Earth's island of several landmasses -- its "Malta", Gozo too -- its area without the islands in
    #  it named on their own: Malta 246, not 310 -- so an archipelago's area, its islands', counts each once)
    own = [it for it in items if it["kind"] == "island" and it["shapes"][0].startswith("islands") and it["G"] and it["km2"]]
    tree_i = shapely.STRtree([it["G"][0].representative_point() for it in own]) if own else None
    for it in items:
        if it["kind"] != "island" or not it["shapes"][0].startswith("areas") or not it["G"] or not it["km2"] or tree_i is None:
            continue
        inside = set()
        for G in it["G"]:
            inside.update(tree_i.query(shapely.make_valid(G), predicate="contains").tolist())
        less = sum(own[i]["km2"] for i in inside if own[i] is not it)
        if 0 < less < it["km2"]:
            it["km2"] -= less
    rows = {f: [] for f, _, _ in NAMED}
    for it in items:
        p, kind = it["p"], it["kind"]
        if it.get("lake"):
            continue                                         # (in lakes.csv: the Caspian)
        if p.get("part_of") in alias:
            p = {**p, "part_of": alias[p["part_of"]]}
        f = next(f for f, _, kinds in NAMED if kinds is None or kind in kinds)
        G = (it["G"][0] if len(it["G"]) == 1 else shapely.union_all([shapely.make_valid(g) for g in it["G"]])) if it["G"] else None
        lab = it.get("label") or p.get("label") or [None, None]
        isos = countries(G, lab, kind == "island" and it["shapes"][0].startswith("islands")) if G is not None and it["mask"] == "land" else []
        loc = p.get("name_local")
        rows[f].append([p["name"], kind, lists.short(it["km2"]) if it["km2"] else "", "|".join(isos), lab[0], lab[1], p.get("part_of") or "",
                        p.get("name_en") or "", "|".join(loc) if isinstance(loc, list) else loc or "", p.get("wikidata") or "",
                        p.get("wikipedias") or "", p.get("rank") if p.get("rank") is not None else "", it["mask"], p.get("src") or "", "|".join(it["shapes"])])
    for f, what, _ in NAMED:
        rs = sorted(rows[f], key=lambda r: (-float(lists.long(r[2]) or 0), r[0]))
        cols = NAMED_COLS
        up = {}
        if f == "islands":
            rs, up = archipelagos(rs, cols)
        if f == "seas":                                      # (the parents as lists.py will keep them: a hand part_of wins)
            old_rows = {r.get("wikidata") or r.get("name"): r for r in (lists.rows("seas") if lists.exists("seas") else [])}
            for r in rs:
                o = old_rows.get(r[9] or r[0])
                if o and "part_of" in (o.get("keep") or "").split():
                    r[6] = o.get("part_of") or ""
            own = {r[0]: float(lists.long(r[2]) or 0) for r in rs}
            kids = collections.defaultdict(list)
            for r in rs:
                if r[6]: kids[r[6]].append(r[0])
            def total(n, seen=()):
                return own.get(n, 0) + sum(total(c, seen + (n,)) for c in kids[n] if c not in seen)
            rs = [r[:-1] + [lists.short(total(r[0])) if kids[r[0]] else r[2], "", r[-1]] for r in rs]
            cols = NAMED_COLS[:-1] + ["area_all_km2", "keep", "shapes"]
        out = io.StringIO()
        out.write(f"# data/map/{f}.csv -- {what} (code/tools/map/lite.py, from local/map/full/world.topo.json): a row an item, the largest first;\n"
                  "# area_km2 as the map draws it; countries: its ISO codes, most of it first; lon/lat: where its name goes;\n"
                  "# shapes: its rows in generated/map/world.txt (\"areas 12\": @areas, row 12)\n")
        if f == "islands":
            out.write(ISLANDS_NOTE)
        # (a column the same in every row said once, "# every row: kind desert, mask land"; one empty in all, not at all)
        same = {c: rs[0][k] for k, c in enumerate(cols) if c not in ("name", "shapes", "keep") and len({str(r[k]) for r in rs}) == 1}
        if any(v != "" for v in same.values()):
            out.write("# every row: " + ", ".join(f"{c} {v}" for c, v in same.items() if v != "") + "\n")
        keep = [k for k, c in enumerate(cols) if c not in same]
        w = csv.writer(out, lineterminator="\n")
        w.writerow([cols[k] for k in keep])
        if f == "islands":                                   # (by sea: islandgroups.py; an archipelago's islands under it: archipelagos)
            ni = cols.index("name")
            main_keys = lists._keys(lists.texts(f)[0])[0] if lists.exists(f) else set()
            kc = [cols[k] for k in keep]
            in_main = {id(r): lists.key(kc, [r[k] for k in keep]) in main_keys for r in rs}
            def row(r, name):
                return [name if k == ni else r[k] for k in keep]
            import shapely
            mainland = shapely.simplify(shapely.union_all([shapely.make_valid(G) for g in t["objects"]["continents"]["geometries"]
                                                            for G in [shape(g)] if G is not None]), 0.02)
            islandgroups.place_of = lambda r: (float(r[cols.index("lon")]), float(r[cols.index("lat")]))
            group_of = islandgroups.groups(rs, lambda r: r[ni], lambda r: r[cols.index("shapes")], lambda r: lists.long(r[2]) or 0,
                                           up, token_G.get, continent_at(), mainland)
            islandgroups.write(w, out, rs, ni, group_of, up, in_main, row, islandgroups.hand_lines() if lists.exists(f) else ())
        else:
            w.writerows([[r[k] for k in keep] for r in rs])
        lists.save(f, out.getvalue())
        print(f"data/map/{f}.<main|more>.csv: {len(rs):,} items", flush=True)


if __name__ == "__main__":
    h = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5
    a = float(sys.argv[2]) if len(sys.argv) > 2 else 25.0
    world = None
    for f in sys.argv[3:] or FILES:                          # (only some: not one made of the world's lines without it)
        r = lighten(f, *DETAIL.get(f, (h, a)), ("world", *world) if f in SHARE and world else None)
        if f == "world":
            world = r
