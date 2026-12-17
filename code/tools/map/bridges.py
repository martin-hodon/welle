"""LAYER 26 -- THE BRIDGES (2026-12-11, the user's: "for bridges lets have separate list and hold start and end points plus
type plus length -- not all bridges within motorways, just important/big bridges"): the world's great and famous bridges
in a list of their own, where before they were monuments among the castles (512 of them). From Wikidata: an item that
is a bridge (Q12280, or a kind of one) with a place, and either articles in MIN_SITELINKS Wikipedias or more, or LONG_M
long, or a main span of SPAN_M -- and every bridge the monuments' list had (points.py leaves a bridge of this list out
of it now). Its two ENDS from OpenStreetMap: the ways and relations tagged with its Wikidata item (Overpass), the two of
their points the farthest apart; a bridge OSM does not tag has none, and is a point.

    local/venv/bin/python code/tools/map/bridges.py      # -> local/map/raw/bridges.json, bridges_osm.json (cached: --fetch asks again),
                                                    #    data/map/bridges.<main|more>.csv

data/map/bridges.<main|more>.csv: grouped by country like the caves, the best known first in each:
    name,lon,lat,kind,length,span,opened,lon1,lat1,lon2,lat2,crosses,wikipedias,wikidata
kind: suspension, cable-stayed, arch, truss, cantilever, beam, viaduct, aqueduct, covered, movable, pontoon, bridge (by its
Wikidata classes, the more telling first); length, span: metres (the whole, its longest span); opened: a year; lon1..lat2:
its two ends; crosses: what it crosses (a river, a strait).
"""
import collections, csv, io, json, math, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import citiescsv, lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
RAW = os.path.join(ROOT, "local/map/raw/bridges.json")
OSM = os.path.join(ROOT, "local/map/raw/bridges_osm.json")
OUT = "bridges"
MIN_SITELINKS = 12         # (the famous: Charles Bridge, Stari Most, Ponte Vecchio)
LONG_M = 2_000             # (or this long, however little written about: the sea crossings, the long viaducts)
SPAN_M = 300               # (or a span this wide: the great suspension and cable-stayed bridges)
NOT_KINDS = re.compile(r"footbridge over a motorway|replica|bridge collapse|former bridge|demolished|destroyed|proposed|planned", re.I)
KIND_OF = [   # (a class's English label -> the kind; the first that matches -- a causeway a beam bridge, whatever span in it moves)
    (r"causeway", "beam"), (r"suspension|chain bridge", "suspension"), (r"cable-stayed|extradosed", "cable-stayed"), (r"cantilever", "cantilever"),
    (r"aqueduct|canal bridge", "aqueduct"), (r"covered bridge", "covered"), (r"bascule|swing bridge|lift bridge|movable|drawbridge|transporter", "movable"),
    (r"pontoon|floating", "pontoon"), (r"arch|stone bridge|masonry", "arch"), (r"truss", "truss"), (r"viaduct|trestle", "viaduct"),
    (r"girder|beam|box|slab|causeway|continuous", "beam"),
]
TOO_FAR_KM = 3             # (an OSM end this far from Wikidata's place, beyond the bridge's half length: another thing of the same tag)
Q = """SELECT ?c (SAMPLE(?en) AS ?label) (SAMPLE(?mul) AS ?mlabel) (SAMPLE(?co) AS ?coord) (SAMPLE(?cc_) AS ?cc) (SAMPLE(?l) AS ?links)
       (MAX(?len) AS ?length) (MAX(?sp) AS ?span) (MIN(?op) AS ?opened) (MIN(?inc) AS ?inception) (SAMPLE(?crl) AS ?crosses)
       (GROUP_CONCAT(DISTINCT ?kl; separator="|") AS ?kinds) WHERE {
  %s
  ?c wdt:P625 ?co; wikibase:sitelinks ?l .
  FILTER NOT EXISTS { ?c wdt:P576 ?gone }
  OPTIONAL { ?c wdt:P17 ?country . ?country wdt:P297 ?cc_ . }
  OPTIONAL { ?c rdfs:label ?en . FILTER(LANG(?en) = "en") }
  OPTIONAL { ?c rdfs:label ?mul . FILTER(LANG(?mul) IN ("mul", "de", "fr", "es", "it", "pt", "cs", "pl", "ru", "zh", "ja")) }
  OPTIONAL { ?c p:P2043/psn:P2043/wikibase:quantityAmount ?len . }
  OPTIONAL { ?c p:P2787/psn:P2787/wikibase:quantityAmount ?sp . }
  OPTIONAL { ?c wdt:P1619 ?op . }
  OPTIONAL { ?c wdt:P571 ?inc . }
  OPTIONAL { ?c wdt:P177 ?cr . ?cr rdfs:label ?crl . FILTER(LANG(?crl) = "en") }
  OPTIONAL { ?c wdt:P31 ?k . ?k rdfs:label ?kl . FILTER(LANG(?kl) = "en") }
} GROUP BY ?c"""
PSN = "PREFIX psn: <http://www.wikidata.org/prop/statement/value-normalized/>\n"
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]


def fetch(also):
    from points import sparql
    bridge = "?c wdt:P31/wdt:P279* wd:Q12280 ."
    rows = sparql(PSN + Q % (bridge + f"""
  {{ ?c wikibase:sitelinks ?ll . FILTER(?ll >= {MIN_SITELINKS}) }} UNION {{ ?c p:P2043/psn:P2043/wikibase:quantityAmount ?ln . FILTER(?ln >= {LONG_M}) }}
  UNION {{ ?c p:P2787/psn:P2787/wikibase:quantityAmount ?ss . FILTER(?ss >= {SPAN_M}) }}"""))
    if also:                                       # (the bridges the monuments' list had, however little known)
        rows += sparql(PSN + Q % ("VALUES ?c { " + " ".join("wd:" + q for q in sorted(also)) + " } " + bridge))
    json.dump(rows, open(RAW, "w"))
    return rows


def osm_ends(qids, refetch):
    """each item's OSM geometry: the points of the ways (and relations' ways) tagged wikidata=<it> -- {q: [[lon, lat]...]}"""
    import requests
    have = json.load(open(OSM)) if os.path.exists(OSM) and not refetch else {}
    need = [q for q in qids if q not in have]
    for i in range(0, len(need), 40):
        part = need[i:i + 40]
        body = "".join(f'way["wikidata"="{q}"];relation["wikidata"="{q}"];' for q in part)
        query = f"[out:json][timeout:600];({body});out tags geom;"
        for attempt in range(8):
            url = OVERPASS[attempt % len(OVERPASS)]
            try:
                r = requests.post(url, data={"data": query}, headers={"User-Agent": "welle-map-builder/0.1 (world map layers from OSM)"}, timeout=700)
            except requests.RequestException as e:
                print("overpass", e, "- retrying", flush=True); time.sleep(20 * (attempt + 1)); continue
            ok = r.status_code == 200 and r.text.lstrip().startswith("{")
            if ok and "runtime error" not in r.json().get("remark", ""): break
            print("overpass", r.status_code, r.text[:80].replace("\n", " ") if r.status_code == 200 else "", "- retrying", flush=True); time.sleep(30 * (attempt + 1))
        else:
            raise SystemExit("overpass failed")
        for q in part: have.setdefault(q, [])
        for el in r.json()["elements"]:
            q = el.get("tags", {}).get("wikidata")
            if q not in have: continue
            geoms = [el.get("geometry")] if el["type"] == "way" else [m.get("geometry") for m in el.get("members", [])]
            for g in geoms:
                for p in g or []:
                    if p: have[q].append([round(p["lon"], 5), round(p["lat"], 5)])
        json.dump(have, open(OSM, "w"))
        print(f"osm: {min(i + 40, len(need))}/{len(need)}", flush=True)
    return have


def km(a, b):
    la = math.radians((a[1] + b[1]) / 2)
    return math.hypot((a[0] - b[0]) * math.cos(la), a[1] - b[1]) * 111.32


def ends(pts, at, length):
    """the two points the farthest apart (of the hull's: few), those near enough to Wikidata's place"""
    reach = TOO_FAR_KM + (length or 0) / 2000
    pts = [p for p in {tuple(p) for p in pts} if km(p, at) <= reach]
    if len(pts) < 2: return None
    pts.sort()
    def half(ps):                                  # (Andrew's monotone chain)
        h = []
        for p in ps:
            while len(h) >= 2 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0: h.pop()
            h.append(p)
        return h
    hull = half(pts)[:-1] + half(pts[::-1])[:-1] or pts
    a, b = max(((p, q) for i, p in enumerate(hull) for q in hull[i + 1:]), key=lambda pq: km(*pq), default=(None, None))
    if a is None or km(a, b) < 0.02: return None
    return (a, b) if (a[0], a[1]) < (b[0], b[1]) else (b, a)   # (west end first)


def kind_of(labels, name):
    if re.search(r"causeway", name, re.I): return "beam"
    for pat, k in KIND_OF:
        if any(re.search(pat, l, re.I) for l in labels): return k
    for pat, k in KIND_OF:                         # (a name that says it: "Viaduc de Millau", "Aqueduct of Segovia")
        if re.search(pat, name, re.I): return k
    if re.search(r"viadu[ck]|viadotto|viaducto", name, re.I): return "viaduct"
    if re.search(r"acued|aqued", name, re.I): return "aqueduct"
    return "bridge"


def main():
    also = {r["wikidata"] for r in lists.rows("monuments") if r.get("wikidata") and r.get("kind") == "bridge"}
    if lists.exists(OUT): also |= {r["wikidata"] for r in lists.rows(OUT) if r.get("wikidata")}
    refetch = "--fetch" in sys.argv
    rows = fetch(also) if refetch or not os.path.exists(RAW) else json.load(open(RAW))
    D, why = {}, collections.Counter()
    for r in rows:
        v = lambda k: r.get(k, {}).get("value", "")
        q = v("c").rsplit("/", 1)[1]
        if q in D: continue
        kinds = [k for k in v("kinds").split("|") if k]
        if any(NOT_KINDS.search(k) for k in kinds): why["gone, planned or a copy"] += 1; continue
        m = re.match(r"Point\(([-\d.eE]+) ([-\d.eE]+)\)", v("coord"), re.I)
        name = v("label") or v("mlabel")
        if not m or not name or re.fullmatch(r"Q\d+", name): why["no place or name"] += 1; continue
        if re.match(r"former\b|old\b.*\(demolished\)", name, re.I): why["gone, planned or a copy"] += 1; continue
        num = lambda k, lo, hi: (lambda x: round(x) if lo <= x <= hi else None)(float(v(k))) if v(k) else None
        year = (v("opened") or v("inception"))[:5].lstrip("+")
        year = int(year) if re.fullmatch(r"-?\d{1,4}", year) else None
        D[q] = {"name": name, "lon": float(m.group(1)), "lat": float(m.group(2)), "cc": v("cc") or "", "kind": kind_of(kinds, name),
                "length": num("length", 5, 200_000), "span": num("span", 5, 3_000), "opened": year, "crosses": v("crosses"),
                "links": int(v("links") or 0), "q": q}
    geo = osm_ends(sorted(D), refetch)
    n_ends = 0
    for x in D.values():
        e = ends(geo.get(x["q"], []), (x["lon"], x["lat"]), x["length"])
        if e and x["length"] and km(*e) * 1000 > 2 * x["length"] + 500: e = None; why["OSM's ends twice its length apart (its roads too)"] += 1
        x["ends"] = e
        if e:
            n_ends += 1
            if not x["length"]: x["length"] = round(km(*e) * 1000)   # (no length known: its ends' distance)
    names = citiescsv.names()
    groups = collections.defaultdict(list)
    for x in D.values(): groups[x["cc"] or "XX"].append(x)
    out = io.StringIO(); w = csv.writer(out, lineterminator="\n")
    out.write("# data/map/bridges.csv -- the world's great and famous bridges: Wikidata's in %d Wikipedias or more, %d km long or with a span of %d m (code/tools/map/bridges.py)\n"
              "# [XX] Name: a country, its bridges under it, the best known first; kind: suspension, cable-stayed, arch, truss, cantilever, beam, viaduct,\n"
              "# aqueduct, covered, movable, pontoon, bridge; length, span: metres; opened: a year; lon1,lat1,lon2,lat2: its ends (OSM; none: a point)\n" % (MIN_SITELINKS, LONG_M // 1000, SPAN_M))
    w.writerow(["name", "lon", "lat", "kind", "length", "span", "opened", "lon1", "lat1", "lon2", "lat2", "crosses", "wikipedias", "wikidata"])
    n = collections.Counter()
    for cc in sorted(groups, key=lambda c: names.get(c, c).lower()):
        out.write(f"[{cc}] {names.get(cc, cc)}\n")
        for x in sorted(groups[cc], key=lambda x: (-x["links"], -(x["length"] or 0), x["name"])):
            e = x["ends"]
            at = ((e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2) if e else (x["lon"], x["lat"])   # (its middle)
            w.writerow([x["name"], round(at[0], 4), round(at[1], 4), x["kind"], x["length"] or "", x["span"] or "", x["opened"] if x["opened"] is not None else "",
                        *([round(e[0][0], 5), round(e[0][1], 5), round(e[1][0], 5), round(e[1][1], 5)] if e else ["", "", "", ""]),
                        x["crosses"], x["links"], x["q"]])
            n[x["kind"]] += 1
    lists.save(OUT, out.getvalue())
    print(f"{OUT}: {sum(n.values())} bridges in {len(groups)} countries, {n_ends} with their ends; {dict(n.most_common())}; left out: {dict(why)}")
    print(f"from the monuments' list: {sum(q in D for q in also)} of {len(also)}")


if __name__ == "__main__":
    main()
