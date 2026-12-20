"""listcheck.py -- the map's lists checked as data (docs/data-structure.md, step 2); reads only, changes nothing.

    local/venv/bin/python tests/map/listcheck.py [NAME ...] [--all]

Per list (main + more, through code/tools/data.py):
  * coords   lon in -180..180, lat in -90..90, for every lon/lat column pair (lon, mouth_lon, lon1 ...)
  * ids      `wikidata` and the `*_id` columns look like Q123 (rivers' keys also name@lon_lat), or are empty
  * dupes    a Wikidata id on two places (a wrong id): points more than 5 km apart, areas more than 600 km;
    parts    the same on rows nearer (an area in pieces, a point listed twice)
  * types    a column read as numbers whose other cells are not numbers (a typo: `1,2k`, `12 m`)
  * refs     a `*_id` that should name a row of a list (rivers' `mouth_id` when the mouth is a river) and does not
  * cand     such an id that is a row waiting in generated/map/candidates/ (found by a rebuild, not yet added)
  * outliers a number over what the world has (8,849 m, a 305 m dam ...) or, for mines' output,
             100x its commodity's 99th percentile
  * stale    a river row the map no longer draws (the rebuild merged or lost it; lists.save kept the row)
  * empty    a row without a name (a river with only its local name is named)
  * sets     the islands' hand lines, `{Patagonian Archipelago} Chiloé Archipelago; ...`: a member that is no row's name
             (nor another such line's), or a line that names itself
Prints counts by check and the first examples (all of them with --all); exits 1 when a check finds something.
"""
import csv, math, os, re, sys
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "code", "tools"))
import data    # noqa: E402
import lists   # noqa: E402  (data.py put code/tools/map on the path)

QID = re.compile(r"^Q\d+$")
KEYED = re.compile(r"^.+@-?\d+(\.\d+)?_-?\d+(\.\d+)?$")   # (a river with no item: its name@its mouth, rivers.main.csv's header)
NUMLIKE = re.compile(r"^-?\d+(\.\d+)?[kM]?$")
# (a `*_id` column whose ids are rows of a list, when the row's kind column says so)
REFS = {"rivers": [("mouth_id", "mouth_kind", "river", "rivers")]}


AREA_KM = 600     # (an area's rows within this: one thing in pieces -- the Kuybyshev Reservoir's are up to 260 km apart)
POINT_KM = 5      # (a point's: the same row twice; farther, two places -- the La Soufrières are 300 km apart)


def km(a, b):
    """great-circle km between two rows' lon/lat, or infinity when either lacks one"""
    if not all(isinstance(r.get(c), (int, float)) for r in (a, b) for c in ("lon", "lat")):
        return math.inf
    p1, p2, dl = math.radians(a["lat"]), math.radians(b["lat"]), math.radians(b["lon"] - a["lon"])
    return 6371 * math.acos(max(-1, min(1, math.sin(p1) * math.sin(p2) + math.cos(p1) * math.cos(p2) * math.cos(dl))))


# (what no row can pass: the world's tallest, deepest, longest -- a value over it is a typo or another quantity)
LIMITS = {("natural_points", "elevation_m"): 8849, ("dams", "height"): 340, ("caves", "depth"): 2300,
          ("caves", "length"): 700_000, ("bridges", "span"): 2500, ("bridges", "length"): 165_000,
          ("cities", "population"): 45e6, ("rivers", "river_km"): 7100, ("nuclear", "capacity"): 9000,
          ("airports", "passengers"): 110e6, ("lakes", "area_km2"): 400_000}
FAR = 100        # (mines' output this many times its commodity's 99th percentile: another unit, or ore for metal; sizes,
                 #  peoples, areas are heavy-tailed -- Greenland is that far over the islands -- so only the mines)


def outliers(name, rs):
    """values over a limit, or far over the rest of their column"""
    out = []
    for (n, c), top in LIMITS.items():
        if n == name:
            out += [f"{r['name']}: {c}={r[c]:,} over {top:,}" for r in rs if isinstance(r.get(c), (int, float)) and r[c] > top]
    cols = ["output"] if name == "mines" else []
    for c in cols:
        groups = defaultdict(list)
        for r in rs:
            if isinstance(r.get(c), (int, float)) and not isinstance(r[c], bool) and r[c] > 0:
                groups[(r.get("group"), r.get("output_unit")) if name == "mines" else None].append(r)
        for g, grs in groups.items():
            if len(grs) < 30:
                continue
            v = sorted(r[c] for r in grs)
            p99 = v[int(len(v) * 0.99) - 1]
            out += [f"{r['name']}: {c}={r[c]:,.0f} ({FAR}x the {g[0] if g else 'column'}'s 99th percentile {p99:,.0f})"
                    for r in grs if r[c] > FAR * p99]
    return out


def drawn_rivers():
    """the river ids generated/map/rivers.txt draws (its rows: `id,arcs`)"""
    out = set()
    for line in open(os.path.join(ROOT, "generated", "map", "rivers.txt"), encoding="utf-8"):
        m = re.match(r"^(.+),-?\d+(?: -?\d+)*$", line.rstrip("\n"))   # (an id may have spaces: `Victoria Nile@31.35_2.25`)
        if m: out.add(m.group(1))
    return out


def candidates(name):
    """the candidate rows of a list (generated/map/candidates/NAME.csv): their id (last column) -> name"""
    p = os.path.join(ROOT, "generated", "map", "candidates", name + ".csv")
    out = {}
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            if line[0] not in "#[<{\n" and not line.startswith("name,"):
                cells = next(csv.reader([line]))
                out[cells[-1]] = cells[0]
    return out


def check(name):
    rs = data.rows(name)
    found = defaultdict(list)
    if not rs:
        return found
    cols = list(rs[0])
    for i, r in enumerate(rs):
        at = f"{'main' if r['main'] else 'more'} {r.get('name') or '#' + str(i)}"
        if not r.get("name") and not r.get("names_local"):
            found["empty"].append(at)
        for c in cols:
            if c == "lon" or c.endswith("_lon") or re.fullmatch(r"lon\d", c):
                la = c.replace("lon", "lat")
                x, y = r.get(c), r.get(la)
                if isinstance(x, (int, float)) and not -180 <= x <= 180 or isinstance(y, (int, float)) and not -90 <= y <= 90:
                    found["coords"].append(f"{at}: {c}={x} {la}={y}")
            if c == "mouth_id" and r.get("mouth_kind") != "river":
                continue    # (into a lake, a pan: its item or its name, as the header says)
            if (c == "wikidata" or c.endswith("_id")) and isinstance(r.get(c), str) and r[c] and not QID.match(r[c]) \
                    and not (c in ("river", "mouth_id") and KEYED.match(r[c])):
                found["ids"].append(f"{at}: {c}={r[c]!r}")
    # (a column the reader left as text though nearly all its cells are numbers: the few others are typos)
    for c in cols:
        vals = [r[c] for r in rs if isinstance(r.get(c), str) and r[c]]
        if len(vals) >= 20:
            bad = [v for v in vals if not NUMLIKE.match(v)]
            if bad and len(bad) <= len(vals) * 0.02 and c not in data.TEXT:
                found["types"] += [f"{c}={v!r}" for v in bad]
    seen = Counter(r["wikidata"] for r in rs if r.get("wikidata"))
    for q, n in seen.items():
        if n > 1:
            same = [r for r in rs if r.get("wikidata") == q]
            where = "; ".join(f"{r['name']} {r.get('lat', '')},{r.get('lon', '')}" for r in same)[:140]
            # (one item, rows a few km apart: the parts of one thing -- a lake in two pieces -- else a wrong id)
            # (an area -- a row with shapes -- may be in pieces far apart: a reservoir 500 km long; a point may not)
            near = all(km(r, same[0]) < (AREA_KM if "shapes" in r else POINT_KM) for r in same)
            found["parts" if near else "dupes"].append(f"{q} x{n}: {where}")
    found["outliers"] = outliers(name, rs)
    if name == "rivers":     # (a row whose river the map no longer draws: kept by lists.save as "not found by the tool")
        drawn = drawn_rivers()
        by_name = defaultdict(list)                       # (a candidate of the same name: the river under another id now)
        for q, nm in candidates("rivers").items():
            by_name[nm].append(q)
        for r in rs:
            if r.get("river") and r["river"] not in drawn:
                nm = r.get("name") or ""
                also = [q for q in by_name.get(nm, []) + by_name.get(nm + " River", [])]
                found["stale"].append(f"{nm or '|'.join(r.get('names_local') or [])}: {r['river']}" + (f" -- now {', '.join(also)}? (a candidate)" if also else ""))
    if name == "islands":    # (archipelagos of archipelagos: code/tools/map/islandgroups.py)
        sets = [(l[1:l.index("}")].split("/")[0].strip(), [m.strip() for m in l[l.index("}") + 1:].split(";") if m.strip()])
                for l in lists.text(name).split("\n") if l.startswith("{") and "}" in l]
        names = {lists.core(r.get("name") or "") for r in rs} | {n for n, _ in sets}
        for n, ms in sets:
            found["sets"] += [f"{{{n}}}: {m} is no row" for m in ms if m not in names]
            found["sets"] += [f"{{{n}}} names itself" for m in ms if m == n]
    for col, kind_col, kind, target in REFS.get(name, []):
        have = {r.get("wikidata") for r in data.rows(target)} | {r.get("river") for r in data.rows(target)}
        cand = candidates(target)
        for r in rs:
            if r.get(kind_col) == kind and r.get(col) and r[col] not in have:
                if r[col] in cand:   # (a row the last rebuild found and lists.save left out: the list's owner adds it, or not)
                    found["cand"].append(f"{r.get('name') or '|'.join(r.get('names_local') or [])}: {col}={r[col]} ({cand[r[col]]}) waits in generated/map/candidates/{target}.csv")
                else:
                    found["refs"].append(f"{r.get('name') or '|'.join(r.get('names_local') or [])}: {col}={r[col]} not in {target}")
    return found


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    full = "--all" in sys.argv
    total = Counter()
    for n in args or lists.NAMES:
        f = check(n)
        hits = {k: v for k, v in f.items() if v}
        total.update({k: len(v) for k, v in hits.items()})
        print(f"{n}: " + (", ".join(f"{k} {len(v)}" for k, v in sorted(hits.items())) or "ok"))
        for k, v in sorted(hits.items()):
            for e in (v if full else v[:3]):
                print(f"    {k:6} {e}")
    print("total: " + (", ".join(f"{k} {v}" for k, v in total.most_common()) or "nothing found"))
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
