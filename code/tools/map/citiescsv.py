"""data/map/cities.main.csv + cities.more.csv (one list in two files: code/tools/map/lists.py), ITS LAYOUT (2026-11-27): the cities grouped by country -- and in the five big federations or
unions, GB, US, DE, IN, CN, by state too --, the biggest first in each group, the counts short (1.2M, 65k). Written by
code/tools/map/points.py; read by tests/map/popcheck.py, code/tools/map/citymaps.py, code/tools/sky/sky.py, code/tools/welle/links.py, and the
page (code/js/map/data.js citiesRows, the same rules).

    # ...                       a comment (the lines at the top: what the file is)
    name,lon,lat,...            the header: the columns of a city -- without `country` (its group says it)
    [CZ] Czechia                a country: its ISO code in brackets, then its name (only for the reader's eyes)
    [US-CA] California          a state of GB, US, DE, IN, CN: its code has the country's before a dash; the rows under
                                it have `region` too (2026-12-12, the user's: a row says its state, whatever the grouping
                                -- the split by state is optional, and one file may use it, the other not)
    (an empty line)             before each country (2026-12-12; code/tools/map/lists.py save)
    Prague,14.42,50.088,1.4M,…  a city: population 1.4M = 1,400,000, 65k = 65,000, 4.2k = 4,200, 950 = 950
    Al Ahsa/Hofuf,…             its other names after a slash (2026-11-28): the first one is its name
    rivers: Rhine; Main         (2026-12-19, the user's) the rivers of the rivers lists it sits on -- at a confluence two or
                                three, the thickest first (code/tools/map/cityrivers.py: Wikidata's P206, else the lines near)
    Omdurman [Khartoum],…       (2026-12-12, the user's) a city right by a bigger one of its country -- its capital, or
                                one of twice its people or more, whose circle (5 km × √millions, as the map draws it) comes
                                within NEAR_GAP_KM of its own (and on: that one's own, Ajman [Dubai]) -- that city's name
                                after it in brackets: for the reader's eyes only, written by write() (near()), left out by
                                every reader
    - Omdurman [Khartoum],…     ...the same, when its big city is of its group and file: right under it, "- " before it
                                (the big city's line, then its own, the biggest first) -- for the eyes only too
    {Ruhr} Moers; Duisburg; …   a CONURBATION (2026-11-30): a super-city of the cities of its group named after it (";"
                                between them), its other names after a slash as a city's ({Ruhr/Ruhrgebiet}). Right
                                under a country's line ("[CN] China", before its states) it is the country's: its names
                                are of the whole country's cities, and a city of another country or state has its code
                                after it -- "{Pearl River Delta} Guangzhou; …; Hong Kong [HK]; Macau [MO]". The map
                                shows it as one city -- its members' people, at their middle -- from afar, until the
                                first of them shows on its own. Written by hand: code/tools/map/points.py writes the cities anew
                                and keeps these lines (write() carries them over, their members checked)

read() gives every city as before the layout (the conurbations left out: sets() gives them) -- a dict of all of COLUMNS, strings, the population in digits -- the
biggest first (of the same count, as the file has them: by country and state) -- and `aka`, its other names (" / ")."""
import collections, csv, io, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
PATH = "cities"                                  # (a list: data/map/cities.main.csv + cities.more.csv, code/tools/map/lists.py)
COLUMNS = ["name", "lon", "lat", "population", "place", "capital", "country", "region", "name_local", "rivers", "wikidata", "osm"]   # (rivers: 2026-12-19, code/tools/map/cityrivers.py)
NEAR_GAP_KM = 10                                 # (a city's circle this near a bigger city's: "Omdurman [Khartoum]" -- near())
BRACKET = re.compile(r"\s*\[[^\]]*\]\s*$")


def plain(name):
    """a name as the file writes it, without its "- " and its bigger neighbour: "- Omdurman [Khartoum]" -> Omdurman"""
    return lists.core(name)


def near(rows):
    """{index of a row: index of the bigger city it belongs to} -- of its country; its capital (of more people) or a city
    of twice its people or more (not for a capital itself), whose circle comes within NEAR_GAP_KM of its own; of several
    the biggest; and on to that one's own (2026-12-12, the user's: Ajman [Sharjah], Sharjah [Dubai] -> Ajman [Dubai])"""
    import numpy as np
    pop = np.array([float(long(str(r["population"])) or 0) for r in rows])
    lon, lat = np.radians([float(r["lon"]) for r in rows]), np.radians([float(r["lat"]) for r in rows])
    rad = 5 * np.sqrt(pop / 1e6)
    cap, cc = np.array([r.get("capital") == "country" for r in rows]), np.array([r.get("country") or "" for r in rows])
    up = {}
    for i, r in enumerate(rows):
        if cap[i]:
            continue
        d = 2 * 6371 * np.arcsin(np.sqrt(np.sin((lat - lat[i]) / 2) ** 2 + np.cos(lat[i]) * np.cos(lat) * np.sin((lon - lon[i]) / 2) ** 2))
        ok = (d - rad - rad[i] <= NEAR_GAP_KM) & (pop > pop[i]) & (cap | (pop >= 2 * pop[i])) & (cc == cc[i])
        ok[i] = False
        if ok.any():
            up[i] = int(np.argmax(np.where(ok, pop, -1)))   # (of several, the biggest: Kawasaki [Tokyo], not [Yokohama])
    out = {}
    for i in up:                                          # (each step to more people: no loop)
        j = up[i]
        while j in up:
            j = up[j]
        out[i] = j
    return out
STATES = ("GB", "US", "DE", "IN", "CN")          # (grouped by state too)
HEAD = """# data/map/cities.csv -- the map's cities: 100,000 people or more (70,000 in Europe), every capital, and the exceptions
# (code/tools/map/points.py writes it; code/tools/map/citiescsv.py says how it reads)
# [XX] Name: a country, its cities under it, the biggest first; in GB, US, DE, IN and CN [XX-YY] Name: a state of it
# population: 1.4M = 1,400,000; 65k = 65,000; 4.2k = 4,200; name: Al Ahsa/Hofuf -- its other names after a slash;
#   Omdurman [Khartoum] -- the bigger city right by it, for your eyes only (written by the tool, not part of the name);
#   "- Omdurman [Khartoum]" -- the same, right under that city's line (of its group and file); rows the biggest first
# {Ruhr} Moers; Duisburg; ...: a conurbation, written by hand -- a super-city of those cities of its group, one from afar;
#   under a country's line, of the whole country's cities, another's with its code after it: Hong Kong [HK]
"""


def short(n):
    """a count as written: 1400000 -> 1.4M, 65000 -> 65k, 4200 -> 4.2k, 950 -> 950 (exact: no digit lost)"""
    n = int(n)
    for div, unit in ((1_000_000, "M"), (1000, "k")):
        if n >= div and (n * 100) % div == 0:
            return f"{n / div:.2f}".rstrip("0").rstrip(".") + unit
    return str(n)


def long(s):
    """back: '1.4M' -> 1400000"""
    s = s.strip()
    mult = {"M": 1_000_000, "k": 1000}.get(s[-1:], 1)
    return round(float(s[:-1] if mult > 1 else s) * mult) if s else 0


AIRPORTS = "airports"
AIRPORT_COLUMNS = ["name", "lon", "lat", "iata", "icao", "city", "level", "passengers", "region"]


def two(n):
    """a count to two digits, as written: 108,067,766 -> 110M, 4,236,000 -> 4.2M, 857,300 -> 860k"""
    n = int(n)
    step = 10 ** max(0, len(str(n)) - 2)
    return short(round(n / step) * step)


def write_airports(rows, path=AIRPORTS):
    """data/map/airports.csv (2026-12-04): "[XX] Name" a country, its airports under it, the busiest first; passengers a
    year to two digits (k, M), each airport's latest known"""
    nm, by = names(), collections.defaultdict(list)
    for r in rows:
        by[r["country"]].append(r)
    with io.StringIO() as f:
        f.write("# data/map/airports.csv -- the international airports (code/tools/map/points.py): [XX] Name a country, its airports under it, the\n"
                "# busiest first; passengers a year, each airport's latest known (Wikidata P3872), to two digits (k, M); level 1-3 by them\n")
        w = csv.writer(f, lineterminator="\n")
        w.writerow(AIRPORT_COLUMNS)
        for cc in sorted(by, key=lambda c: nm.get(c, c).lower()):
            f.write(f"[{cc}] {nm.get(cc, cc)}\n")
            for r in sorted(by[cc], key=lambda r: -(int(r["passengers"] or 0))):
                w.writerow(["" if r.get(c) in (None, "") else two(r[c]) if c == "passengers" else r[c] for c in AIRPORT_COLUMNS])
        lists.save(path, f.getvalue())


def read_airports(path=AIRPORTS):
    """back: dicts, country filled, passengers an int (0: none known)"""
    out, cols, cc = [], None, ""
    for line in lists.text(path).split("\n"):
        if not line or line[0] == "#": continue
        if cols is None: cols = next(csv.reader([line])); continue
        if line[0] == "[": cc = line[1:line.index("]")]; continue
        r = dict(zip(cols, next(csv.reader([line])))); r["country"] = cc; r["passengers"] = long(r["passengers"]); out.append(r)
    return out


def names():
    """the countries' and states' names, by code (local/map/full/world.topo.json)"""
    T = json.load(open(os.path.join(ROOT, "local/map/full", "world.topo.json")))["objects"]
    return {g["properties"]["iso"]: g["properties"]["name"] for k in ("countries", "regions") for g in T[k]["geometries"] if g["properties"].get("iso")}


def write(rows, path=PATH, coord=lambda v: v):
    """rows: dicts of COLUMNS (population an int); coord rounds lon and lat. The file's conurbations are kept, each
    after its group's cities (a member no longer among them is left out, and said)"""
    N, cols = names(), [c for c in COLUMNS if c != "country"]
    kept = sets(path) if lists.exists(path) else []
    root = {id(rows[i]): rows[j] for i, j in near(rows).items()}   # (the bigger city it belongs to)
    main_keys = lists._keys(lists.texts(path)[0])[0] if lists.exists(path) else set()
    def values(r, name):
        return [name if k == "name" else short(r[k]) if k == "population" else   # (`region` always written, a state's group or not: 2026-12-12)
                "" if r.get(k) is None else coord(r[k]) if k in ("lon", "lat") else r[k] for k in cols]
    part = {id(r): lists.key(cols, values(r, plain(r["name"]))) in main_keys for r in rows}   # (in main: the file it goes to)
    by_state = {}                                         # (each file its own way: main may have a country of STATES
    for p, t in zip((True, False), lists.texts(path) if lists.exists(path) else ("", "")):   # without its states' lines)
        has = {l[1:3] for l in t.split("\n") if l[:1] == "[" and "]" in l}
        split = {l[1:3] for l in t.split("\n") if l[:1] == "[" and "-" in l[:l.find("]")]}
        by_state[p] = lambda c, has=has, split=split: c in STATES and (c in split or c not in has)
    groups = {}
    for r in sorted(rows, key=lambda r: -int(r["population"] or 0)):   # (the biggest first in each group of each file, always:
        key = (r["country"], r["region"] if by_state[part[id(r)]](r["country"]) else None)   # 2026-12-12)
        groups.setdefault(key, []).append(r)
    order = sorted(groups, key=lambda k: (N.get(k[0], k[0]).lower(), k[0], "" if k[1] is None else N.get(k[1], k[1]).lower()))
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    def put(t):                                           # (a conurbation's line, its members still there)
        ok = [m for m in t["members"] if member(rows, t, m)]
        two = [m for m in ok if member(rows, t, m, every=True)[1:]]
        if two:
            print(f"conurbation {t['name']}: {', '.join(two)} name more than one city -- give the state: Suzhou [CN-JS]")
        gone = [m for m in t["members"] if m not in ok]
        if gone:
            print(f"conurbation {t['name']}: {', '.join(gone)} no longer among the cities, left out")
        out.write("{" + "/".join([t["name"]] + ([t["aka"]] if t["aka"] else [])) + "} " + "; ".join(ok) + "\n")
        t["done"] = True
    out.write(HEAD)
    w.writerow(cols)
    last = None
    for c, g in order:
        if c != last:
            out.write(f"[{c}] {N.get(c, c)}\n"); last = c
            for t in kept:                                # (the country's own conurbations: right under it)
                if t["country"] == c and not t["region"]:
                    put(t)
        if g is not None:
            out.write(f"[{g}] {N.get(g, g)}\n")
        here = {id(r) for r in groups[(c, g)]}
        under = collections.defaultdict(list)             # (a city whose big one is of its group and file: under it, "- Omdurman")
        for r in groups[(c, g)]:
            b = root.get(id(r))
            if b is not None and id(b) in here and part[id(b)] == part[id(r)]:
                under[id(b)].append(r)
        for r in groups[(c, g)]:
            b = root.get(id(r))
            if b is not None and id(b) in here and part[id(b)] == part[id(r)]:
                continue
            w.writerow(values(r, plain(r["name"]) + (f" [{plain(b['name']).split('/')[0]}]" if b is not None else "")))
            for u in under[id(r)]:
                w.writerow(values(u, "- " + plain(u["name"]) + f" [{plain(r['name']).split('/')[0]}]"))   # (its bracket too: the user's, 2026-12-12)
        for t in kept:
            if g is not None and (t["country"], t["region"]) == (c, g):
                put(t)
    for t in kept:
        if not t.get("done"):
            print(f"conurbation {t['name']}: its group {t['region'] or t['country']} is gone, the line dropped")
    lists.save(path, out.getvalue())


def relay(path=PATH):
    """the files written anew from themselves: sorted, the brackets and "- " worked out again (python3 code/tools/map/citiescsv.py)"""
    write([{**r, "name": "/".join([r["name"]] + (r["aka"].split(" / ") if r["aka"] else []))} for r in read(path)], path)


def read(path=PATH):
    rows, cols, country, state = [], None, None, None
    with io.StringIO(lists.text(path)) as f:
        for line in f:
            line = line.rstrip("\n")
            if not line or line.startswith("#"):
                continue
            if cols is None:
                cols = next(csv.reader([line])); continue
            if line.startswith("["):
                code = line[1:line.index("]")]
                if "-" in code: state = code
                else: country, state = code, None
                continue
            if line.startswith("{"):                      # (a conurbation: sets())
                continue
            r = dict(zip(cols, next(csv.reader([line]))))
            r["country"] = country
            if state: r["region"] = state
            r["population"] = str(long(r["population"]))
            r["name"], *aka = plain(r["name"]).split("/")
            rows.append({**{k: r.get(k, "") for k in COLUMNS}, "aka": " / ".join(aka)})
    rows.sort(key=lambda r: -int(r["population"]))
    return rows


def sets(path=PATH):
    """the conurbations: [{name, aka, country, region, members: [their cities' names]}], in the file's order"""
    out, country, state = [], None, None
    with io.StringIO(lists.text(path)) as f:
        for line in f:
            line = line.rstrip("\n")
            if line.startswith("["):
                code = line[1:line.index("]")]
                if "-" in code: state = code
                else: country, state = code, None
            elif line.startswith("{"):
                name, *aka = line[1:line.index("}")].split("/")
                members = [m.strip() for m in line[line.index("}") + 1:].split(";") if m.strip()]
                out.append({"name": name, "aka": " / ".join(aka), "country": country, "region": state or "", "members": members})
    return out


def member(rows, t, m, every=False):
    """the city a conurbation t's member m names ("Hong Kong [HK]": of that country or state), or None (every: all
    it may name)"""
    name, code = (m[:m.index("[")].strip(), m[m.index("[") + 1:m.index("]")]) if "[" in m else (m, None)
    country = code.split("-")[0] if code else t["country"]
    region = code if code and "-" in code else None if code else t["region"] or None
    found = [r for r in rows if r["name"].split("/")[0] == name and r["country"] == country
             and (region is None or r.get("region") == region)]
    return found if every else found[0] if found else None


if __name__ == "__main__":
    relay()
