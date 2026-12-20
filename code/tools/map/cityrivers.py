"""THE RIVERS A CITY SITS ON (2026-12-19, the user's: "to cities files add river(s) on which it sits - in case of confluence
could be 2 or even 3"): the cities lists' `rivers` column -- the rivers of the rivers lists (data/map/rivers.main.csv +
.more.csv, their names) whose line, as local/map/full/rivers.topo.json draws it, passes within REACH of the city's point:
REACH_KM + REACH_PER_M km × √(millions of people), at most REACH_MAX_KM (a big city spreads: Paris' Marne joins the Seine
6 km from its middle). At most MAX of them, the thickest first (lvl), then the nearest; "; " between them.

    python3 code/tools/map/cityrivers.py         the column written into the lists now (lists.save: rows as they are)
    rivers_of(rows)                              -> {wikidata or name: "Rhine; Main"} (points.py, when it writes the cities)
"""
import csv, io, json, math, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
TOPO = os.path.join(ROOT, "local/map/full/rivers.topo.json")
REACH_KM, REACH_PER_M, REACH_MAX_KM, MAX = 1.5, 2.5, 9.0, 3
WD_PATH = os.path.join(ROOT, "local/map/raw/wd_city_water.json")


def wd_water(qids):
    """{city item: [(water item, its English label)]} -- Wikidata's "located in or next to body of water" (P206) of each
    city (cached in local/map/raw/wd_city_water.json). The map's lines miss some (the Spree's does not reach Berlin's
    middle, Lyon's Saône, Moscow's Moskva): the item's own say goes first"""
    import re, wdnames
    have = json.load(open(WD_PATH)) if os.path.exists(WD_PATH) else {}
    need = sorted({q for q in qids if q and re.match(r"^Q\d+$", q) and q not in have})
    for i in range(0, len(need), 400):
        vals = " ".join("wd:" + q for q in need[i:i + 400])
        for b in wdnames.sparql(f"""SELECT ?item ?w ?l WHERE {{ VALUES ?item {{ {vals} }} ?item wdt:P206 ?w .
                                    OPTIONAL {{ ?w rdfs:label ?l FILTER(LANG(?l) = "en") }} }}"""):
            have.setdefault(b["item"]["value"].rsplit("/", 1)[-1], []).append([b["w"]["value"].rsplit("/", 1)[-1], b.get("l", {}).get("value")])
        for q in need[i:i + 400]:
            have.setdefault(q, [])
    if need:
        json.dump(have, open(WD_PATH, "w"), ensure_ascii=False)
    return have


def river_names():
    """the rivers lists' rows: {Wikidata item or river id: (name, lvl)}"""
    out = {}
    for r in lists.rows("rivers"):
        if r.get("river"):
            out[r["river"]] = (r["name"], int(r.get("lvl") or 3))
    return out


def segments():
    """every river line as segments in km on a local plane round each point: (lon/lat of the segments' starts and ends,
    the river's name, lvl)"""
    t = json.load(open(TOPO))
    sx, sy = t["transform"]["scale"]; tx, ty = t["transform"]["translate"]
    arcs = []
    for a in t["arcs"]:
        q = np.cumsum(np.asarray(a, float), axis=0)
        arcs.append(np.column_stack([q[:, 0] * sx + tx, q[:, 1] * sy + ty]))
    names = river_names()
    A, B, who = [], [], []
    for g in t["objects"]["rivers"]["geometries"]:
        p = g.get("properties") or {}
        hit = names.get(p.get("wikidata")) or names.get(p.get("river"))
        if not hit:
            continue
        lines = [g["arcs"]] if g["type"] == "LineString" else g["arcs"]
        for line in lines:
            pts = np.concatenate([arcs[a] if a >= 0 else arcs[~a][::-1] for a in line])
            if len(pts) < 2:
                continue
            A.append(pts[:-1]); B.append(pts[1:]); who += [hit] * (len(pts) - 1)
    return np.concatenate(A), np.concatenate(B), who


def rivers_of(rows, segs=None):
    """rows: dicts with lon, lat, population (and wikidata, name) -> {wikidata or name: "Rhine; Main"} (only cities with any)"""
    from scipy.spatial import cKDTree
    A, B, who = segs or segments()
    names = river_names()
    by_name = {}
    for k, (n, lvl) in names.items():                     # (a row with no item -- Moskva@37.64_55.75 -- by its name)
        if not k.startswith("Q"):
            by_name.setdefault(n, (n, lvl))
    wd = wd_water([r.get("wikidata") for r in rows])
    mid = (A + B) / 2
    tree = cKDTree(mid)
    half = np.hypot(B[:, 0] - A[:, 0], B[:, 1] - A[:, 1]) / 2
    out = {}
    for r in rows:
        try:
            x, y, pop = float(r["lon"]), float(r["lat"]), float(r.get("population") or 0)
        except (TypeError, ValueError):
            continue
        reach = min(REACH_MAX_KM, REACH_KM + REACH_PER_M * math.sqrt(pop / 1e6))
        deg = reach / 111.0 / max(0.2, math.cos(math.radians(y)))
        near = tree.query_ball_point([x, y], deg + 0.2)
        best = {}
        k = math.cos(math.radians(y))
        for i in near:
            ax, ay, bx, by = (A[i, 0] - x) * k * 111, (A[i, 1] - y) * 111, (B[i, 0] - x) * k * 111, (B[i, 1] - y) * 111
            dx, dy = bx - ax, by - ay
            L = dx * dx + dy * dy
            s = 0.0 if L == 0 else max(0.0, min(1.0, -(ax * dx + ay * dy) / L))
            d = math.hypot(ax + s * dx, ay + s * dy)
            if d <= reach:
                n = who[i]
                if n[0] not in best or d < best[n[0]][1]:
                    best[n[0]] = (n[1], d)
        said = [hit for q, l in wd.get(r.get("wikidata") or "", []) for hit in [names.get(q) or by_name.get(l)] if hit]
        if said:                                          # (Wikidata's rivers of the lists first, then the lines' near ones, as thick)
            top = min(lvl for _, lvl in said)
            best = {n: (lvl, -1.0) for n, lvl in said} | {n: v for n, v in best.items() if n not in {m for m, _ in said} and v[0] <= top and v[1] <= reach / 2}
        if best:
            got = sorted(best.items(), key=lambda kv: (kv[1][0], kv[1][1]))[:MAX]
            out[r.get("wikidata") or r["name"]] = "; ".join(n for n, _ in got)
    return out


def main():
    """the column written into the cities lists as they are (no rebuild: citiescsv.write of the rows read, each its `rivers`)"""
    import citiescsv
    rows = citiescsv.read()
    got = rivers_of(rows)
    for r in rows:
        r["rivers"] = got.get(r.get("wikidata") or r["name"]) or None
        r["name"] = "/".join([r["name"]] + (r["aka"].split(" / ") if r["aka"] else []))
    citiescsv.write(rows)
    print(f"{len(got)} of {len(rows)} cities on a river of the lists; e.g.", ", ".join(f"{k}: {v}" for k, v in list(got.items())[:8]))


if __name__ == "__main__":
    main()
