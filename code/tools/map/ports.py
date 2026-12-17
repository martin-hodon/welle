"""LAYER 27 -- THE PORTS (2026-12-12, the user's: "a list for ports and an icon (anchor) for ports"): the world's ports in a
list of their own -- sea ports, river and lake ports, the great container ports -- from Wikidata: an item that is a port
(Q44782, or a kind of one: seaport, river port, container port...) with a place, in MIN_SITELINKS Wikipedias or more.
Not a marina, a dry port (inland, a rail terminal), a former or ancient port, a ferry or cruise terminal of its own,
nor a port's single terminal or dock (the port is listed). (The World Port Index -- NGA, public domain, every port with
its harbour size -- was wanted beside it; its download answered 503 on 2026-12-12: Wikidata alone.)

    local/venv/bin/python code/tools/map/ports.py      # -> local/map/raw/ports.json (cached: --fetch asks again), data/map/ports.<main|more>.csv

data/map/ports.<main|more>.csv: grouped by country, the best known first in each:
    name,lon,lat,kind,wikipedias,wikidata
kind: sea, river, lake, container (a container port), fishing -- by its Wikidata classes (naval bases, LNG and oil terminals left out),
the more telling first; "port" where Wikidata says no more.
"""
import collections, csv, io, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import citiescsv, lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
RAW = os.path.join(ROOT, "local/map/raw/ports.json")
OUT = "ports"
MIN_SITELINKS = 5
NOT_KINDS = re.compile(r"marina|dry port|ancient|former|archaeolog|ferry terminal|cruise|airport|spaceport|heliport|"
                       r"inland port|yacht|harbour basin|dock\b|pier\b|wharf|lighthouse|anchorage|roadstead|shipyard|naval|military|navy|"
                       r"submarine|LNG|oil terminal|tunnel", re.I)
NOT_NAME = re.compile(r"\bterminal\b|\bpier\b|\bwharf\b|\bdock\b|\bberth\b|Ancient|\bharbour basin\b|\bLNG\b|Tunnel|Naval|Navy|"
                      r"\bBase\b|Submarine|Arsenal", re.I)
KIND_OF = [   # (a class's English label -> the kind; the first that matches)
    (r"container", "container"), (r"fishing", "fishing"),
    (r"river port|inland harbor|river harbor", "river"), (r"lake port|lake harbor", "lake"), (r"seaport|sea port|deep-water", "sea"),
]
Q = """SELECT ?c (SAMPLE(?en) AS ?label) (SAMPLE(?mul) AS ?mlabel) (SAMPLE(?co) AS ?coord) (SAMPLE(?cc_) AS ?cc) (SAMPLE(?l) AS ?links)
       (GROUP_CONCAT(DISTINCT ?kl; separator="|") AS ?kinds) WHERE {
  ?c wdt:P31/wdt:P279* wd:Q44782 .
  ?c wdt:P625 ?co; wikibase:sitelinks ?l . FILTER(?l >= %d)
  FILTER NOT EXISTS { ?c wdt:P576 ?gone . }
  OPTIONAL { ?c wdt:P17 ?country . ?country wdt:P297 ?cc_ . }
  OPTIONAL { ?c rdfs:label ?en . FILTER(LANG(?en) = "en") }
  OPTIONAL { ?c rdfs:label ?mul . FILTER(LANG(?mul) IN ("mul", "de", "fr", "es", "it", "nl", "ru", "zh", "ja")) }
  OPTIONAL { ?c wdt:P31 ?k . ?k rdfs:label ?kl . FILTER(LANG(?kl) = "en") }
} GROUP BY ?c"""


def fetch():
    from points import sparql
    rows = sparql(Q % MIN_SITELINKS)
    json.dump(rows, open(RAW, "w"))
    return rows


def kind_of(labels):
    for pat, k in KIND_OF:
        if any(re.search(pat, l, re.I) for l in labels): return k
    return "port"


def main():
    rows = fetch() if "--fetch" in sys.argv or not os.path.exists(RAW) else json.load(open(RAW))
    D, why = {}, collections.Counter()
    for r in rows:
        v = lambda k: r.get(k, {}).get("value", "")
        q = v("c").rsplit("/", 1)[1]
        if q in D: continue
        kinds = [k for k in v("kinds").split("|") if k]
        name = v("label") or v("mlabel")
        if kinds and all(NOT_KINDS.search(k) for k in kinds): why["a marina, dry or ancient port, a terminal..."] += 1; continue
        if not name or re.fullmatch(r"Q\d+", name): why["no name"] += 1; continue
        if NOT_NAME.search(name): why["a port's terminal or dock"] += 1; continue
        m = re.match(r"Point\(([-\d.eE]+) ([-\d.eE]+)\)", v("coord"), re.I)
        if not m: why["no place"] += 1; continue
        D[q] = {"name": name, "lon": float(m.group(1)), "lat": float(m.group(2)), "cc": v("cc") or "", "kind": kind_of(kinds),
                "links": int(v("links") or 0), "q": q}
    names = citiescsv.names()
    groups = collections.defaultdict(list)
    for x in D.values(): groups[x["cc"] or "XX"].append(x)
    out = io.StringIO(); w = csv.writer(out, lineterminator="\n")
    out.write("# data/map/ports.csv -- the world's ports: Wikidata's in %d Wikipedias or more (code/tools/map/ports.py)\n"
              "# [XX] Name: a country, its ports under it, the best known first; kind: sea, river, lake, container, fishing, naval, port;\n"
              "# wikipedias: how many write about it\n" % MIN_SITELINKS)
    w.writerow(["name", "lon", "lat", "kind", "wikipedias", "wikidata"])
    n = collections.Counter()
    for cc in sorted(groups, key=lambda c: names.get(c, c).lower()):
        out.write(f"[{cc}] {names.get(cc, cc)}\n")
        for x in sorted(groups[cc], key=lambda x: (-x["links"], x["name"])):
            w.writerow([x["name"], round(x["lon"], 3), round(x["lat"], 3), x["kind"], x["links"], x["q"]])
            n[x["kind"]] += 1
    lists.save(OUT, out.getvalue())
    print(f"{OUT}: {sum(n.values())} ports in {len(groups)} countries; {dict(n.most_common())}; left out: {dict(why)}")


if __name__ == "__main__":
    main()
