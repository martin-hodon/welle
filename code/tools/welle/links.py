"""LINKS: the notes' lines matched by name against what the other apps already have -- so a line can SHOW its thing
(DESIGN.md, "Data: what is reused"). Nothing is added by hand; whatever does not match is simply not linked.

    local/venv/bin/python code/tools/welle/links.py     # generated/welle/notes.json, tree.json -> generated/welle/links.json, geo.json
    (index.py runs it after the tree, with the map's python: it needs shapely to simplify the outlines)

What a line can be linked to, and where from:
- place -- `../map`: a country, region, sea, range, desert, island or lake (its outline), a river (its line), a city,
  peak, monument or battle (a point). Only in the folders where names are places (geography, history, travel...).
- model -- `../multiverse/assets`: an animal, plant, cloud, building, ship, garment the game models (`assets.html?a=`).
- topic -- `../mathphys/topics`: the live topic a science term is about (`#/conics`), by its title or tags.
- body -- `../atlas`: an organ, bone or muscle of the anatomy (`#femur`).

A line's names: its header or term (index.py's names_of: `Sogdia (Marakanda=Samarkand)` three), or a short line's whole
text (`Torino`, `- Etna`, `=Tagus / Tejo` two); folded (case, accents), a plural also as its singular (Bears -> bear).
Where one name is several things the file decides (`Jordan` in rivers a river, in countries the country), then the
bigger thing (a country before a city of its name, a city of millions before a village).

data/links.json: {"lines": {"fi:li": {"place": id, "places": [id...] (a list after its colon), "model": path, "topic": id, "body": [name, atlas key]}}, "taxa": {"i": {"model":
path}}, "places": {id: [name, kind, lon, lat, what, the map's name if not the same]}, "models": {path: [name, group]}, "topics": {id: [title, branch]}}
data/geo.json: {"q": 50, "land": [ring...], "countries": {iso: [name, [ring...]]}, "shapes": {id: [ring or line...]}} --
a ring or line as integers, degrees x q, the first point and then the steps (a small file: ~10 km on land, rivers ~2 km).
data/back.json: the same links the other way, for the other apps to link back into the notes: {"place": {wikidata or iso
id, else "map name|map cat": [[[file id, line, text]...], how many in all]}, "model": {asset path: [...]}, "body": {atlas key without its |side:
[...]}} -- each thing's first lines (12), and the count of them all.
"""
import json, os, re, sys, csv, glob, math, statistics
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
DATA = os.path.join(ROOT, "generated", "welle")
APPS = os.path.dirname(ROOT)
MAP_TOOLS, MAP_DATA, MAP_FULL = os.path.join(ROOT, "code", "tools", "map"), os.path.join(ROOT, "data", "map"), os.path.join(ROOT, "local", "map", "full")
GAME, MATHPHYS, ATLAS = (os.path.join(APPS, a) for a in ("multiverse", "mathphys", "atlas"))   # (the other apps, beside welle)
sys.path.insert(0, HERE)
from index import names_of, fold                                          # (one way of reading a line's names)

Q = 50                                                                     # (geo.json: degrees x 50, so 0.02 deg ~ 2 km)


# ---- a line's names ----------------------------------------------------------------------------------------------------
def key(s):
    """a name as compared: folded, `the` and punctuation gone (Río Paraná -> rio parana, The Alps -> alps)"""
    s = re.sub(r"[^\w\s'-]", " ", fold(s)).replace("'", "").replace("-", " ")
    return re.sub(r"^the\s+", "", " ".join(s.split()))

def singular(k):
    if k.endswith("ies") and len(k) > 4: return k[:-3] + "y"
    if k.endswith(("ches", "shes", "xes", "sses")): return k[:-2]
    if k.endswith("s") and not k.endswith(("ss", "us", "is")) and len(k) > 3: return k[:-1]
    return k

def line_names(line, first_of_sum=True):
    """the names a line may be a thing by, the likeliest first -- with `first_of_sum`, of `A + B` A too (a model's, an
    organ's: `Masseter + Temporalis`; not a place's -- `USA + Canada + Mexico` is all three, not the USA)"""
    kind, text, _, tl, _ = line
    out = names_of(text, tl, kind)
    if not out and kind in ("t", "-", "--", "---") and len(text) <= 40 and ":" not in text:
        base = re.sub(r"\s*[(\[].*?[)\]]", "", text).strip(" .-*")        # (`.Milano` the notes' dot, `Etna (3357 m)`)
        out = [base, base.split(",")[0]] if base else []
    # (and a name's first part, after the whole: `Colosseum, Rome` the Colosseum, `Alhambra + Generalife` the Alhambra)
    #  -- not of a slash's names: `Dubrovnik/Ragusa, Croatia` cut to `Ragusa` alone would be the Sicilian one)
    out += [f for f in (re.split(r",\s*|\s+\+\s+" if first_of_sum else r",\s*", n)[0] for n in out) if "/" not in f]
    names = []
    for n in out:
        for part in re.split(r"\s*/\s*", n):                              # (`Tagus / Tejo`, `Mammut/Mastodon`)
            k = key(part)
            if len(k) >= 3 and not re.fullmatch(r"[\d\s]+", k): names += [k, singular(k)]
    return list(dict.fromkeys(names))


# ---- the map's things --------------------------------------------------------------------------------------------------
def topo_decode(topo):
    """a TopoJSON's arcs as lists of (lon, lat)"""
    (sx, sy), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0; pts = []
        for dx, dy in arc: x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)
    return arcs

def rings_of(geom, arcs):
    """a geometry's rings (a polygon's, a multipolygon's) or lines, as point lists"""
    def chain(ids):
        pts = []
        for a in ids:
            p = arcs[a] if a >= 0 else arcs[~a][::-1]
            pts += p[1:] if pts else p
        return pts
    t, A = geom.get("type"), geom.get("arcs") or []
    if t == "Polygon": return [chain(r) for r in A]
    if t == "MultiPolygon": return [chain(r) for poly in A for r in poly]
    if t == "LineString": return [chain(A)]
    if t == "MultiLineString": return [chain(l) for l in A]
    return []

def width(xs):
    """the east-west extent of longitudes -- the short way round: a country across the date line (the US with the
    Aleutians, Russia, Fiji) is not 360° wide, which would simplify it to a few strokes and a spike"""
    plain = max(xs) - min(xs)
    shifted = [x % 360 for x in xs]
    return min(plain, max(shifted) - min(shifted))

def simplified(rings, closed=True, tol=0.02, detail=300):
    """rings (or lines) as delta-coded integers, simplified to what shows: by tol degrees at least, and so that the
    whole is ~detail points across (Canada needs less than Malta); a ring too small to see left out"""
    from shapely.geometry import Polygon, LineString
    xs = [x for r in rings for x, _ in r] or [0]; ys = [y for r in rings for _, y in r] or [0]
    tol = max(tol, max(width(xs), max(ys) - min(ys)) / detail)
    out = []
    for r in rings:
        if len(r) < (4 if closed else 2): continue
        g = Polygon(r) if closed else LineString(r)
        if closed and abs(g.area) < (2 * tol) ** 2: continue
        g = g.simplify(tol, preserve_topology=False)
        # (a big outline that touches itself -- the Americas, Eurasia -- comes back in PARTS: each kept, not the whole lost)
        for part in getattr(g, "geoms", [g]):
            if part.is_empty: continue
            pts = list(part.exterior.coords) if part.geom_type == "Polygon" else list(part.coords) if part.geom_type == "LineString" else []
            if len(pts) >= (4 if closed else 2): out.append(delta(pts))
    return out

def delta(pts):
    q = [(round(x * Q), round(y * Q)) for x, y in pts]
    flat = [q[0][0], q[0][1]]
    for (a, b), (c, d) in zip(q, q[1:]):
        if (a, b) != (c, d): flat += [c - a, d - b]
    return flat

def read_csv(name):
    if name == "cities.csv":                               # (grouped by country, the counts short: the map's own reader)
        sys.path.insert(0, MAP_TOOLS); import citiescsv
        return citiescsv.read()
    sys.path.insert(0, MAP_TOOLS); import lists                 # (a list in two files: data/map/NAME.main.csv + .more.csv)
    return lists.rows(name.removesuffix(".csv")) if lists.exists(name.removesuffix(".csv")) else list(csv.DictReader(open(os.path.join(MAP_DATA, name), encoding="utf-8")))

# (how sure a kind is, before the file says more: a country before a sea of its name before a city...)
# (a name WITHOUT its `River` or `Mount` stands for the river or peak only in a file whose hint names that kind: in
#  its own file (hint 50+) any one -- `Irrawaddy` in the rivers --, elsewhere a big one only (a river of 1000 km and
#  more: 70 + 5 - 30) -- `Zambezi` in the continents, not `North` the North River; never in history or the trades:
#  `Aria` (Herat) is not the Aria River of New Guinea, nor `Baker` the Baker River)
SHORT_OWN, SHORT_BIG = 50, 45
GEO_FILES = re.compile(r"^(nature/geography$|geography/)")                    # (the files about the earth itself)
# (words that are names of places too, but in the notes the compass or a word: `North` is no region of Cameroon)
NOT_PLACES = {"north", "south", "east", "west", "central", "northern", "southern", "eastern", "western", "centre", "center"}
# (other names of countries the notes write: the map has the long ones only -- `USA` was the Usa River of Russia; two
#  letters are too short to match at all: no `US`, `UK`)
COUNTRY_ALIASES = {"United States": ["USA"], "United Arab Emirates": ["UAE"],
                   "Democratic Republic of the Congo": ["DRC", "Democratic Republic of Congo"]}
# (`Congo` alone is either country: the Republic in a file that lists the DRC as an entry of its own -- `DRC: copper,
#  cobalt` and `Congo: petroleum, wood`, `80-100M: DRC` and `6-6.5M: Congo`; not where a sentence names it -- `Zaire
#  renamed Democratic Republic of Congo` above the `Congo` of the Congo Crisis; elsewhere unmatched: a wrong one is
#  worse than none)
NAMES_DRC_APART = re.compile(r"(^|: |, )(DRC|Democratic Republic of (the )?Congo)\b(?=$|[:,(])")
BASE = {"country": 100, "ocean": 95, "sea": 90, "continent": 90, "range": 85, "desert": 85, "river": 70, "island": 65,
        "lake": 60, "region": 40, "peak": 55, "volcano": 55, "monument": 50, "battle": 60, "event": 45, "city": 50}

def props(g): return g.get("properties") or {}

BACK_MAX = 12                                                   # (lines kept per thing in back.json)
# (a place's id here -> the map's own `cat` of it (map/js/search.js): with its name, the key the map looks it up by --
#  Paraná the river is not Paraná the state)
MAP_CAT = {"c": "country", "r": "region", "a": "area", "i": "area", "l": "lake", "v": "river",
           "p": "point", "n": "point", "m": "point", "e": "point"}

PLACE_ID = re.compile(r"Q\d+|[A-Z]{2,3}(-[A-Z0-9]+)?")             # (a wikidata id; a country's or region's iso code)

def place_key(tid, info):
    """a place as the map knows it: its own id where it has one -- `Q220` Rome, `BR-AM` Brazil's Amazonas, not
    Venezuela's; else `name|cat`, the map's name (info[5], where the notes' differs: `Mount Etna` is the map's `Monte
    Etna`) and its cat (a river's id is welle's own)"""
    own = tid[2:]
    return own if PLACE_ID.fullmatch(own) else f"{info[5] if len(info) > 5 else info[0]}|{MAP_CAT[tid[0]]}"

_SAME = {}
def same_text(f, li):
    """where a line's text (its first 40 characters, or all of it if shorter) is on several lines of its file: which of
    them it is (0 the first), as code/js/welle/data.js fileHash counts; else None"""
    if f["id"] not in _SAME:
        by = defaultdict(list)
        for i, l in enumerate(f["lines"]):
            by[l[1].strip()[:40]].append(i)
        _SAME[f["id"]] = by
    t = f["lines"][li][1].strip()[:40]
    hits = _SAME[f["id"]][t] if len(t) < 40 else [i for k, v in _SAME[f["id"]].items() if k.startswith(t) for i in v]
    hits = sorted(hits)
    return hits.index(li) if len(hits) > 1 and t else None

def backlinks(lines, places, notes):
    """the links by thing: a map place by `name|cat`, a model by its path, an atlas part by its key -> [lines, how many]:
    the first BACK_MAX lines in the notes' order, and the count of them all"""
    back = {"place": defaultdict(lambda: [[], 0]), "model": defaultdict(lambda: [[], 0]), "body": defaultdict(lambda: [[], 0])}
    order = sorted(lines, key=lambda k: tuple(map(int, k.split(":"))))
    # (a line about the thing before a line that lists it among others: India's own lines first, `1.3-1.5B: China,
    #  India` after them)
    for listed in (False, True):
        for k in order:
            fi, li = map(int, k.split(":")); v = lines[k]
            f = notes["files"][fi]; entry = [f["id"], li, f["lines"][li][1].strip()[:80]]
            n = same_text(f, li)                                    # (which of the lines with this text: the link's &n=)
            if n is not None: entry.append(n)
            if listed:
                things = [("place", place_key(t, places[t])) for t in v.get("places", []) if t != v.get("place")]
            else:
                things = [("place", v.get("place") and place_key(v["place"], places[v["place"]])), ("model", v.get("model")),
                          ("body", v.get("body") and v["body"][1].split("|")[0])]      # (an atlas part without its side)
            for kind, thing in things:
                if not thing: continue
                got = back[kind][thing]; got[1] += 1
                if len(got[0]) < BACK_MAX: got[0].append(entry)
    return back

def map_things():
    """{name key: [(score, id, [name, kind, lon, lat, what], shape)]} -- every named thing of the map; and the arcs"""
    world = json.load(open(os.path.join(MAP_FULL, "world.topo.json")))
    arcs = topo_decode(world)
    things = defaultdict(list)
    def add(name, kind, score, tid, lon, lat, what, shape=None, shown=None, on_map=None):
        # (name: matched in the notes; shown: as welle names it, if not so -- `USA` shown as `United States`; on_map:
        #  as the map names it, if not as shown -- `Mount Etna` is the map's `Monte Etna`)
        k = key(name); info = [shown or name, kind, round(lon, 3), round(lat, 3), what]
        if on_map and on_map != info[0]: info.append(on_map)
        if len(k) >= 3: things[k].append((score, tid, info, shape, False))
        # (also without its `River` or `Mount`, but less sure: `Sergipe` the state before the Sergipe River)
        for short in ([k[:-6]] if k.endswith(" river") else []) + ([k[6:]] if k.startswith("mount ") else []):
            if len(short) >= 3: things[short].append((score - 30, tid, info, shape, True))
    O = world["objects"]
    for g in O["countries"]["geometries"]:
        p = props(g); lon, lat = p.get("label") or (0, 0)
        for name in [p["name"], *COUNTRY_ALIASES.get(p["name"], [])]:
            add(name, "country", BASE["country"], "c:" + (p.get("iso") or p["name"]), lon, lat,
                f"country, {p.get('continent', '')}, {p.get('population', 0):,} people", ("poly", g["arcs"], g["type"]), shown=p["name"])
    for g in O["regions"]["geometries"]:
        p = props(g); lon, lat = p.get("label") or (0, 0)
        add(p["name"], "region", BASE["region"], "r:" + (p.get("iso") or p["name"]), lon, lat, f"region of {p.get('country', '')}", ("poly", g["arcs"], g["type"]))
    for g in O["areas"]["geometries"]:
        p = props(g)
        if not p.get("name") or not p.get("label"): continue
        k = p.get("kind", "area"); lon, lat = p["label"]
        add(p["name"], k, BASE.get(k, 60) + 5 - min(5, p.get("rank", 5)), "a:" + (p.get("wikidata") or p["name"]), lon, lat, k, ("poly", g["arcs"], g["type"]))
    for g in O["islands"]["geometries"]:
        p = props(g)
        if not p.get("name") or not p.get("label") or p.get("rank", 99) > 8: continue
        add(p["name"], "island", BASE["island"] - p.get("rank", 0), "i:" + (p.get("wikidata") or p["name"]), *p["label"], "island", ("poly", g["arcs"], g["type"]))
    for g in O["lakes"]["geometries"]:
        p = props(g); km2 = p.get("area_km2") or 0
        if not p.get("name") or km2 < 100: continue
        pts = [pt for r in rings_of(g, arcs) for pt in r]                 # (a lake has no label point: its box's middle
        lon, lat = ((min(c) + max(c)) / 2 for c in zip(*pts)) if pts else (0, 0)   #  for now; inner_point() if matched)
        add(p["name"], "lake", BASE["lake"] + min(20, km2 / 2000), "l:" + (p.get("wikidata") or p["name"]), lon, lat, f"lake, {km2:,.0f} km²", ("poly", g["arcs"], g["type"]))
    # (a river: its pieces together; the points of its line come from rivers.topo.json's own arcs)
    rt = json.load(open(os.path.join(MAP_FULL, "rivers.topo.json")))
    river_arcs = topo_decode(rt); pieces = defaultdict(list)
    for g in rt["objects"]["rivers"]["geometries"]:
        # (one river an item -- the map's id: code/tools/map/lite.py river_ids --, so the map opens that one; else the build's id)
        if props(g).get("name"): pieces[props(g).get("wikidata") or props(g).get("river")].append(g)
    for rid, gs in pieces.items():
        name = props(max(gs, key=lambda g: props(g).get("river_km") or 0))["name"]
        also = sorted({props(g)["name"] for g in gs} - {name})   # (its pieces' other names: the Amazon's last 12 km, OSM's `Amazon`)
        km = max(props(g).get("river_km") or 0 for g in gs)
        lines = [r for g in gs for r in rings_of(g, river_arcs)]
        mid = max(lines, key=len); lon, lat = mid[len(mid) // 2]
        for n in [name, *also]:
            add(n, "river", BASE["river"] + min(25, km / 200), "v:" + str(rid), lon, lat, f"river, {km:,.0f} km", ("line", lines), shown=name)
    for r in read_csv("cities.csv"):
        pop = int(float(r["population"] or 0))
        add(r["name"], "city", BASE["city"] + min(40, pop / 250000), "p:" + (r["wikidata"] or r["name"]), float(r["lon"]), float(r["lat"]),
            f"city, {r['country']}" + (f", {pop:,} people" if pop else ""))
    for r in read_csv("natural_points.csv"):
        # (a volcano also as "X volcano": the notes write `Cotopaxi volcano`, Wikidata's label became `Cotopaxi` -- 2026-12-18)
        also = {f"{n} volcano" for n in (r["name"], r["name_en"]) if n and r["kind"] == "volcano" and "volcan" not in n.lower()}
        for n in ({r["name"], r["name_en"]} | also) - {""}:
            add(n, r["kind"], BASE.get(r["kind"], 55) + 20 - min(20, int(r["rank"] or 20)), "n:" + (r["wikidata"] or r["name"]), float(r["lon"]), float(r["lat"]),
                r["kind"] + (f", {int(float(r['elevation_m'])):,} m" if r["elevation_m"] else ""), shown=r["name_en"] or r["name"], on_map=r["name"])
    for r in read_csv("monuments.csv"):
        add(r["name"], "monument", BASE["monument"], "m:" + (r["wikidata"] or r["name"]), float(r["lon"]), float(r["lat"]), f"{r['kind']}, {r['country']}")
    for r in read_csv("events.csv"):
        k = "battle" if "battle" in r["kind"] else "event"
        add(r["name"], k, BASE[k], "e:" + (r["wikidata"] or r["name"]), float(r["lon"]), float(r["lat"]), f"{r['kind']}, {year_of(r['date'])}")
    return things, arcs, world

def year_of(date):
    """an event's date as a year to read: `-0489-09-12` -> `490 BC` (astronomical years: 0 is 1 BC), `1815` -> `1815`"""
    m = re.match(r"^(-?)0*(\d+)", date or "")
    return (f"{int(m[2]) + 1} BC" if m[1] else m[2]) if m else date


# (the file's say: a name in rivers is a river, in mountains a peak or range...)
HINTS = [(r"rivers", {"river": 60}), (r"geography/continents", {"river": 30}), (r"geography/oceans", {"peak": 50, "volcano": 50}), (r"politics", {"region": 60}), (r"economy/(war|industry)", {"city": 40}), (r"mountains", {"peak": 50, "volcano": 50, "range": 40}), (r"cities|airports", {"city": 60}),
         (r"oceans", {"ocean": 40, "sea": 40, "bay": 30, "strait": 30, "gulf": 30}), (r"countries|europe|continents", {"country": 30}),
         (r"^history/", {"battle": 40, "event": 20, "city": 15}), (r"arch|museum|travel", {"monument": 40, "city": 10})]
PLACE_FILES = re.compile(r"^(geography|history|nature/geography|culture/(architecture|arch_styles|museum_gallery)|life/(cities|airports)|todo/travel|economy/(states|war|energy|mining|agriculture|transport|industry|companies))")
# (not the stories: their names are gods and beasts -- `Phoenix`, `Medea`, `Naga` -- that are towns too)
# (files sorted under countries whose own lines are not places: their `#` headers only -- the recipes' `# Spain`, `#
#  Japan`, a dish shown by its section's country; `Tortilla`, `Bologna` no towns)
HEADERS_ONLY = re.compile(r"^culture/recipes$")


# ---- the game's models, mathphys's topics, the atlas's structures ------------------------------------------------------
# (which of the game's catalogue may be a line's, and in which folders: an animal in biology, a ship in history...)
MODEL_GROUPS = {
    "Mammals": "bio", "Birds": "bio", "Dinosaurs": "bio", "Others": "bio", "Sea life": "bio", "Butterflies": "bio",
    "Plants: trees": "bio", "Plants: flowers": "bio", "Items: mushrooms": "bio",
    "Monsters": "myth", "Dragons": "myth",
    "Architecture": "built", "Arch elements": "built", "Architecture components": "built", "Dwellings": "built",
    "Clothes": "dress", "Items: jewelry": "dress",
    "Items: ships": "things", "Items: weapons": "things", "Items: shields": "things", "Items: tools": "things",
    "Items: food": "food", "Furniture": "trades",   # (Furniture: the trades' workshops -- the cooper's, the smithy)
    "Sky: cloud types": "sky",
}
MODEL_FILES = {
    "bio": r"^(biology|review/biology|nature|history/fauna|life/(rastliny|zvierata|garden|food))",
    "myth": r"^(stories|history|culture)",
    "built": r"^(culture|history|geography|todo/travel|life)",
    "dress": r"^(history/cloths|culture/fashion|history/history)",
    "things": r"^(history|culture|stories/mythology)",
    "food": r"^(biology/food|economy/(agriculture|plants)|life/(food|rastliny))",
    "trades": r"^history/economy",
    "sky": r"^(nature|geography|science)",
}
# (where food is the subject the fruit comes before its tree: `Apple` in the food file the apple; elsewhere the tree
#  first -- `Malus [Apple]` in the plants' files -- the fruit only where there is no tree: `Pyrus [Pear]`)
FOOD_FIRST = re.compile(r"^(biology/food|economy/(agriculture|plants)|life/food)")

def models():
    cat = json.load(open(os.path.join(GAME, "assets", "index.json")))
    by_name, info = defaultdict(list), {}
    for c in cat["categories"]:
        group = MODEL_GROUPS.get(c["name"])
        if not group: continue
        for path in c["paths"]:
            try: name = json.load(open(os.path.join(GAME, "assets", path + ".json"))).get("name") or ""
            except (OSError, ValueError): name = ""
            stem = path.rsplit("/", 1)[1].replace("-", " ")
            info[path] = [name if name and not name.islower() else stem.capitalize(), c["name"]]
            for k in {key(stem), key(name)} - {""}:
                if len(k) >= 3: by_name[k].append((path, group))
    return by_name, info

TOPIC_FILES = re.compile(r"^(science|abstract|it/(algorithm|cryptology|ai))")

def topics():
    """mathphys's topics: {name key: [id...]} by title (best) and tags, and {id: [title, branch]}"""
    by_title, by_tag, info = defaultdict(list), defaultdict(list), {}
    for f in sorted(glob.glob(os.path.join(MATHPHYS, "topics", "*", "*.js"))):
        s = open(f, encoding="utf-8").read()
        m = re.search(r'id:\s*"([\w-]+)",\s*title:\s*"([^"]+)"', s)
        if not m: continue
        tid, title = m.groups()
        branch = (re.search(r'branch:\s*"([^"]+)"', s) or [None, ""])[1]
        info[tid] = [title, branch]
        for part in re.split(r"[:,;]| and ", title): by_title[singular(key(part))].append(tid)
        tags = re.search(r"tags:\s*\[([^\]]*)\]", s)
        for t in re.findall(r'"([^"]+)"', tags[1] if tags else ""):
            if " " in t.strip(): by_tag[singular(key(t))].append(tid)    # (one word is too wide: `trace`, `cone`, `molecule`)
        # (`terms`: the notes' own words for it, a single one too -- `diffraction` the thin films -- as sure as its title)
        terms = re.search(r"terms:\s*\[([^\]]*)\]", s)
        for t in re.findall(r'"([^"]+)"', terms[1] if terms else ""): by_title[singular(key(t))].append(tid)
    return by_title, by_tag, info

BODY_FILES = re.compile(r"^(biology/(anatomy|body-animal|organs|medicine)|nature/body|review/biology/(anatomy|animal-body|organs|nervous|medicine))$")   # (the whole id: not biology/body-plant)

def body_names():
    """the atlas's structures by name: [its name, its key in the atlas (`FMA13359|left`: the atlas's address is `#key`)]
    -- a structure of both sides by its left one, as the atlas itself prefers"""
    cat = json.load(open(os.path.join(ATLAS, "data", "catalog.json")))
    names, rank = {}, {"": 0, "left": 1, "right": 2}
    for e in cat["elements"]:
        n, side = re.sub(r"^(left|right) ", "", e["name"]), e.get("side") or ""
        k = key(n)
        if k not in names or rank.get(side, 3) < names[k][2]: names[k] = (n, f"{e['fma']}|{side}", rank.get(side, 3))
    # (a whole the atlas has only in parts -- `deltoid` as its `acromial part of left deltoid`, `jejunum` as its proximal
    #  and distal parts: by the whole's name, shown at one of its parts, the left's first)
    wholes = set()                                                   # (the names made so -- the atlas's own never replaced)
    for k, (n, at, r) in list(names.items()):
        m = PART_OF.match(n)
        if not m: continue
        w = key(m.group(1))
        if w not in names or (w in wholes and r < names[w][2]): names[w] = (m.group(1), at, r); wholes.add(w)
    return {k: [n, at] for k, (n, at, _) in names.items()}
PART_OF = re.compile(r"^.+? (?:part|head|belly|portion) of (?:left |right )?(.+)$")


SAID_YEAR = 100                                                     # (an event whose year the line says: that one)
LIST_MIN, LIST_SHARE = 2, 0.6

SLASH_APART = 25                                                    # (degrees: a slash's two towns farther are one town)
# (a land's or a sea's label may be far from its edge: Russia's in Siberia, far from the Gulf of Finland)
LANDS = {"country", "region", "area", "sea", "gulf", "bay", "strait", "ocean"}
PAIR_FAR = 60                                                       # (degrees: so for a pair on a line of no place)
LIST_FAR = 35                                                       # (degrees: a pick this far from all the others is wrong)
LIST_PULL = 0.5                                                     # (score lost a degree away from the list's others)
# (a list names lands and towns more than their hills and shores: `Calabria, Italy` the region, not its mountains;
#  `Jacksonville, Florida` the state, not the peninsula)
LANDFORMS, LANDFORM_LOSS = {"mountains", "range", "hills", "peninsula", "plateau", "plain", "valley", "cape"}, 25

def dist(a, b):
    """two places' infos (lon at 2, lat at 3): degrees apart, roughly -- the short way round the date line"""
    dlon = abs(a[2] - b[2]) % 360
    return math.hypot(min(dlon, 360 - dlon), a[3] - b[3])

def places_listed(text, things, hint, own, bare_river):
    """a LIST of places after a line's colon -- `3-5T USD: Germany, Japan, India, UK, France`, `Grand Coulee Dam: USA,
    Columbia River` -> [(id, info, shape)]: each item by its whole name only (no `River` left out), and only where at
    least 2 of the comma's items are places and most are (a sentence with a comma is no list). A name of several places is the one nearest the others -- those of one place only, and the
    line's own (`Lower Egypt: Tanis, Memphis` is not Tennessee's Memphis, `Spain: ..., Valencia` not Venezuela's)"""
    if ":" not in text: return []
    bare = re.sub(r"\s*[(\[].*?[)\]]", "", text.split(":", 1)[1])     # (the brackets out first: `USA (400 MT, midwest)`)
    # (each item of the commas a group, of one name or a slash's two: `Zambia/Zimbabwe`, two places -- or one place's two
    #  names, `Dadu/Beijing`: see below)
    groups = [[t.strip(" .") for t in part.split("/") if t.strip(" .")] for part in bare.split(",")]
    groups = [g for g in groups if g]
    options = []                                                        # (each place-like name: its group, its candidates)
    for g, names in enumerate(groups):
        for t in names:
            k = key(t)
            if not proper(t) or len(t) > 30 or k in NOT_PLACES: continue
            cands = [c for c in things.get(k, []) if not c[4] and not bare_river(c, k)]
            if cands: options.append((g, cands))
    matched = len({g for g, _ in options})
    # (2 places at least, and most of the items -- counted by the commas' groups, `Vijayawada/Bezawada` one, or by the
    #  names, `under construction, Germany/Denmark` two of three)
    names = sum(len(g) for g in groups)
    if len(options) < LIST_MIN or (matched < LIST_SHARE * len(groups) and len(options) < LIST_SHARE * names): return []
    # (sure: a name of one place only, not of a slash -- whose far half may be dropped -- and the line's own place)
    alone = {g for g, names in enumerate(groups) if len(names) == 1}
    sure = [cs[0][2] for g, cs in options if g in alone and len({c[1] for c in cs}) == 1] + ([own] if own else [])
    sure = [i for i in sure if i[2] or i[3]]
    mid = [0, 0, statistics.median(i[2] for i in sure), statistics.median(i[3] for i in sure)] if sure else None
    def fit(c):
        far = dist(c[2], mid) if mid else 0
        return c[0] + hint.get(c[2][1], 0) - LANDFORM_LOSS * (c[2][1] in LANDFORMS) - LIST_PULL * min(far, 120)
    picks = [(g, *max(cands, key=fit)[1:4]) for g, cands in options]   # (group, id, info, shape)
    # (a slash's two TOWNS far apart are one town's names, old and new -- `Dadu/Beijing`, `Bianjing/Kaifeng`: the one
    #  nearer the list's others kept, else the second; two lands far apart, `Russia/Kazakhstan` by their labels, are two)
    town = lambda info: info[1] in ("city", "point", "monument", "archaeological")
    for g in {p[0] for p in picks}:
        pair = [p for p in picks if p[0] == g]
        if len(pair) != 2 or not all(town(p[2]) for p in pair) or dist(pair[0][2], pair[1][2]) < SLASH_APART:
            continue
        rest = [p[2] for p in picks if p[0] != g]
        near = lambda p: min((dist(p[2], i) for i in rest), default=0)
        picks.remove(pair[0] if not rest or near(pair[0]) >= near(pair[1]) else pair[1])
    # (on a line of a place -- a bridge, a dam -- a town or a river far from it and from all the others is a namesake
    #  with no other: `Nansha Bridge: Guangdong, Pearl River` is not Mississippi's Pearl River. Not a land: Russia's
    #  label is in Siberia. On a line of no place, only of a pair, and farther (`Victorian Era: California, Victoria`
    #  is not the Seychelles'): `250 BC: Pataliputra, Alexandria, Rome` is wide on purpose)
    def lone(p):
        others = [q[2] for q in picks if q is not p] + ([own] if own else [])
        far = LIST_FAR if own else PAIR_FAR
        return p[2][1] not in LANDS and all(dist(p[2], o) > far for o in others)
    if own or len(picks) == 2: picks = [p for p in picks if not lone(p)]
    got = []
    for _, tid, info, shape in picks:
        if tid not in (g[0] for g in got): got.append((tid, info, shape))
    return got if len(got) >= LIST_MIN else []                          # (one place left, of a slash's two: no list)

def inner_point(rings, grid=12):
    """a point well INSIDE an outline (a lake's dot on its water: its box's middle is on land for Baikal, Tanganyika,
    Nasser) -- of a grid over the biggest ring, the inside point farthest from any shore: its islands' too (the other
    rings: Toba's dot not on Samosir)"""
    ring = max(rings, key=len)
    shore = [p for r in rings for p in r[::max(1, len(r) // 300)]]
    xs, ys = [p[0] for p in ring], [p[1] for p in ring]
    def inside(x, y):                                                   # (even-odd over all rings: an island is out)
        n = False
        for r in rings:
            for (x1, y1), (x2, y2) in zip(r, r[1:] + r[:1]):
                if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1): n = not n
        return n
    best, far = None, -1
    for i in range(1, grid):
        for j in range(1, grid):
            x = min(xs) + (max(xs) - min(xs)) * i / grid; y = min(ys) + (max(ys) - min(ys)) * j / grid
            if not inside(x, y): continue
            d = min(math.hypot(x - a, y - b) for a, b in shore)
            if d > far: best, far = (x, y), d
    return best

def proper(text):
    """a place's name is written as one: `Torino`, `.Milano`, not `mountains` (a word of a list's)"""
    return text.lstrip(" .-=#*")[:1].isupper()


# ---- the matching --------------------------------------------------------------------------------------------------------
def main():
    notes = json.load(open(os.path.join(DATA, "notes.json")))
    tree = json.load(open(os.path.join(DATA, "tree.json")))["nodes"]
    things, arcs, world = map_things()
    model_by, model_info = models()
    topic_title, topic_tag, topic_info = topics()
    bodies = body_names()

    lines, places, chosen_shapes = {}, {}, {}
    for fi, f in enumerate(notes["files"]):
        fid = f["id"]
        place_file, topic_ok, body_ok = PLACE_FILES.match(fid) or HEADERS_ONLY.match(fid), TOPIC_FILES.match(fid), BODY_FILES.match(fid)
        hint = {}
        for pat, h in HINTS:
            if re.search(pat, fid): hint.update(h)
        named = things
        if any(NAMES_DRC_APART.search(l[1]) for l in f["lines"]):
            named = {**things, key("Congo"): [c for c in things[key("Republic of the Congo")] if not c[4]] + things.get(key("Congo"), [])}
        for li, line in enumerate(f["lines"]):
            if not line[0] or line[0] == "|": continue
            place_ok = place_file and (line[0] == "#" or not HEADERS_ONLY.match(fid))
            names = line_names(line)                                    # (none for `1995: Austria, Finland, Sweden`:
            place_names = line_names(line, first_of_sum=False)
            got = {}                                                    #  its list is matched still, below)
            # (a river named without `River` -- the map's `Maya`, `Qin`, `Congo` -- outside geography is the people, the
            #  state or the country of that name, unless its line says `river`)
            bare_river = lambda c, k: (c[2][1] == "river" and not GEO_FILES.match(fid) and "river" not in k
                                       and "river" not in line[1].lower())
            if place_ok and place_names and proper(line[1]):
                # (an event of the year the line says: `Battle of Pydna (148 BC)` the second, not the 168 BC one)
                said = lambda c: SAID_YEAR * bool(re.search(r"\b(\d+ BC|\d{3,4})\b", c[2][4])
                                                  and re.search(r"\b" + re.search(r"\d+ BC|\d{3,4}", c[2][4])[0] + r"\b", line[1]))
                fit = lambda c: c[0] + hint.get(c[2][1], 0) + said(c)
                short_ok = lambda c: hint.get(c[2][1], 0) >= SHORT_OWN or (hint.get(c[2][1], 0) > 0 and c[0] >= SHORT_BIG)
                for k in place_names:
                    cands = [c for c in named.get(k, []) if (not c[4] or short_ok(c)) and k not in NOT_PLACES and not bare_river(c, k)]
                    if cands:
                        score, tid, info, shape, _ = max(cands, key=fit)
                        got["place"] = tid; places[tid] = info
                        if shape: chosen_shapes[tid] = shape
                        break
            # (a list after the colon -- not asked to look like a name: `rivers: Danube, Tisza` is one)
            if place_ok:
                own = places[got["place"]] if "place" in got else None
                # (in a list a river is named so, or its file is of rivers, or the line is of a thing on a river -- `Aswan
                #  Dam: Egypt, Nile` -- but `6-6.5M: Bulgaria, Congo` is the country)
                on_river = re.search(r"\b(rivers?|dams?|bridges?|barrages?|canals?)\b", line[1].lower())
                list_river = lambda c, k: c[2][1] == "river" and not hint.get("river") and "river" not in k and not on_river
                listed = places_listed(line[1], named, hint, own, list_river)
                if listed:
                    got["places"] = [tid for tid, _, _ in listed]
                    for tid, info, shape in listed:
                        places[tid] = info
                        if shape: chosen_shapes[tid] = shape
            for k in names or []:
                # (no plant in the body's files: `Iris` there is the eye's; the fruit first where food is the subject)
                hit = sorted((p for p, g in model_by.get(k, []) if re.match(MODEL_FILES[g], fid) and not (body_ok and p.startswith("plants/"))),
                             key=lambda p: p.startswith("items/food/") != bool(FOOD_FIRST.match(fid)))
                if hit: got["model"] = hit[0]; break
            if topic_ok:
                for k in names:
                    hit = topic_title.get(k) or topic_tag.get(k)
                    if hit: got["topic"] = hit[0]; break
            if body_ok:
                for k in names:
                    if k in bodies: got["body"] = bodies[k]; break
            if got: lines[f"{fi}:{li}"] = got

    # a taxon's model: by its name or its common names (Ursidae [Bears] -> bear), and so its lines'
    taxa = {}
    for i, (name, _, also, *_rest) in enumerate(tree):
        for n in [name, *re.split(r"\s*[/,]\s*", also or "")]:
            k = key(n)
            hit = [p for p, g in model_by.get(k, []) + model_by.get(singular(k), []) if g == "bio"]
            if hit:
                taxa[str(i)] = {"model": hit[0]}
                for fi, li in tree[i][4]: lines.setdefault(f"{fi}:{li}", {}).setdefault("model", hit[0])
                break

    # the shapes of the places linked, and the land and countries for the globe
    for tid, info in places.items():                                    # (a matched lake's dot on its water)
        shape = chosen_shapes.get(tid)
        if tid.startswith("l:") and shape:                             # (a lake, not the Great Lakes' area)
            at = inner_point(rings_of({"type": shape[2], "arcs": shape[1]}, arcs))
            if at: info[2], info[3] = round(at[0], 3), round(at[1], 3)
    shapes = {}
    for tid, shape in chosen_shapes.items():
        rings = shape[1] if shape[0] == "line" else rings_of({"type": shape[2], "arcs": shape[1]}, arcs)
        shapes[tid] = simplified(rings, closed=shape[0] != "line")
    O = world["objects"]
    land = [r for g in O["continents"]["geometries"] + O["islands"]["geometries"] for r in simplified(rings_of(g, arcs), tol=0.12, detail=1e9)]
    countries = {props(g).get("iso") or props(g)["name"]: [props(g)["name"], simplified(rings_of(g, arcs), tol=0.08, detail=1e9)]
                 for g in O["countries"]["geometries"]}

    used = {v["model"] for v in lines.values() if "model" in v} | {v["model"] for v in taxa.values()}
    used_topics = {v["topic"] for v in lines.values() if "topic" in v}
    out = {"lines": lines, "taxa": taxa, "places": places, "models": {p: model_info[p] for p in sorted(used)},
           "topics": {t: topic_info[t] for t in sorted(used_topics)}}
    geo = {"q": Q, "land": land, "countries": countries, "shapes": shapes}
    for name, obj in (("links.json", out), ("geo.json", geo), ("back.json", backlinks(lines, places, notes))):
        with open(os.path.join(DATA, name), "w", encoding="utf-8") as fh: json.dump(obj, fh, ensure_ascii=False, separators=(",", ":"))
    count = lambda k: sum(1 for v in lines.values() if k in v)
    print(f"links.json: {len(lines)} lines linked -- {count('place')} to {len(places)} places, {count('model')} to {len(used)} models, "
          f"{count('topic')} to {len(used_topics)} topics, {count('body')} to the atlas; {len(taxa)} taxa to models; "
          f"geo.json: {len(land)} land rings, {len(countries)} countries, {len(shapes)} shapes, "
          f"{os.path.getsize(os.path.join(DATA, 'geo.json')) / 2**10:.0f} KB")


if __name__ == "__main__":
    main()
