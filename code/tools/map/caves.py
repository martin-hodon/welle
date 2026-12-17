"""LAYER 25 -- THE CAVES (2026-12-11, the user's: "separate list for caves please -- we have them mixed in with other
things now"): the world's caves in a list of their own -- show caves, caves with prehistoric art, ice caves, sea caves,
lava tubes, rock shelters, cave temples -- where before they were monuments among the castles and churches (Postojna,
Škocjan and Altamira as "archaeological" or "heritage"). From Wikidata: an item that is a cave (Q35509, or a kind of
one) with a place, and either articles in MIN_SITELINKS Wikipedias or more, or LONG_M long, or DEEP_M deep, or a visitor
count of MIN_VISITORS -- and every cave the monuments' list had (points.py leaves a cave of this list out of it now).

    local/venv/bin/python code/tools/map/caves.py      # -> local/map/raw/caves.json (cached: --fetch asks again), data/map/caves.<main|more>.csv

data/map/caves.<main|more>.csv: grouped by country like the dams, the best known first in each:
    name,lon,lat,kind,length,depth,visitors,visitors_year,wikipedias,wikidata
    [SI] Slovenia
    Postojna Cave,14.204,45.783,show cave,24340,115,...
kind: show cave, cave art, ice cave, sea cave, lava tube, rock shelter, cave (by its Wikidata classes, the more
telling first); length, depth: metres (the surveyed passages' length; the vertical depth); visitors: a year, its year.
"""
import collections, csv, io, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import citiescsv, lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
RAW = os.path.join(ROOT, "local/map/raw/caves.json")
OUT = "caves"
MIN_SITELINKS = 6          # (827 caves with a place, 2026-12-11)
LONG_M = 50_000            # (a cave system this long, however little written about: Mammoth Cave, Sistema Sac Actun)
DEEP_M = 1_000             # (or this deep: Veryovkina, Krubera)
MIN_VISITORS = 100_000
NOT_KINDS = re.compile(r"replica|lourdes|shell grotto|buffalo jump|mine\b", re.I)   # (a copy, a shrine's grotto, a cliff)
STAYS = re.compile(r"national park|buffalo jump|mosque|synagogue|church|mausoleum|tomb|mural|painting series", re.I)   # (a park, a shrine,
       # a rock-art site that is a cave too: what it is first -- Mammoth Cave National Park and the Cave of the Patriarchs stay
       # monuments; a park's cave of its own, Mammoth Cave, is a cave)
GROUP_NAME = re.compile(r"\bSites?\b|Decorated Caves of|Cave Art of|National Park", re.I)   # (a World Heritage Site of many caves: stays a monument)
# (2026-12-11, the user: "Longmen caves and similar extreme cases are monuments, but cave art etc. is under caves"): a cave
# made or made over by people as a temple, a monastery or a shrine -- the rock-cut temples of India, China's Buddhist
# grottoes, Seokguram, a pilgrims' grotto -- is a monument; a cave with prehistoric art, a show cave, a natural cave a cave
NATURAL_NAME = re.compile(r"Karst Cave|HaNikra", re.I)   # (a cave of nature all the same: Baishiya, Rosh HaNikra's sea grottoes)
MADE = re.compile(r"temple|monastery|rock-cut|church|shrine|vihara|sanctuary|cultural heritage of China|building complex|"
                  r"architectural ensemble|National Treasure|artificial cave|place of worship|pilgrimage", re.I)
MADE_NAME = re.compile(r"Thousand Buddha|Cave Temple|Ellora|Elephanta|Barabar|Udayagiri|Nasik Caves|Lenyadri|"
                       r"Karla Caves|Badami|Ajanta|Kanheri|Bagh Caves|Pandavleni|Massabielle|Holy Spirit Grotto|Covadonga", re.I)
KIND_OF = [   # (a class's English label -> the kind; the first that matches)
    (r"show cave", "show cave"), (r"prehistoric art|painted|cave art", "cave art"), (r"ice cave|glacier cave", "ice cave"),
    (r"sea cave", "sea cave"), (r"lava", "lava tube"), (r"rock shelter", "rock shelter"),
]
Q = """SELECT ?c (SAMPLE(?en) AS ?label) (SAMPLE(?mul) AS ?mlabel) (SAMPLE(?co) AS ?coord) (SAMPLE(?cc_) AS ?cc) (SAMPLE(?l) AS ?links)
       (MAX(?len) AS ?length) (MAX(?dep) AS ?depth) (MAX(?vis) AS ?visitors) (GROUP_CONCAT(DISTINCT ?kl; separator="|") AS ?kinds) WHERE {
  %s
  ?c wdt:P625 ?co; wikibase:sitelinks ?l .
  OPTIONAL { ?c wdt:P17 ?country . ?country wdt:P297 ?cc_ . }
  OPTIONAL { ?c rdfs:label ?en . FILTER(LANG(?en) = "en") }
  OPTIONAL { ?c rdfs:label ?mul . FILTER(LANG(?mul) IN ("mul", "de", "fr", "es", "it", "sl", "cs", "sk", "pl", "ru")) }
  OPTIONAL { ?c p:P2043/psn:P2043/wikibase:quantityAmount ?len . }
  OPTIONAL { ?c p:P4511/psn:P4511/wikibase:quantityAmount ?dep . }
  OPTIONAL { ?c wdt:P1174 ?vis . }
  OPTIONAL { ?c wdt:P31 ?k . ?k rdfs:label ?kl . FILTER(LANG(?kl) = "en") }
} GROUP BY ?c"""
PSN = "PREFIX psn: <http://www.wikidata.org/prop/statement/value-normalized/>\n"


def fetch(also):
    from points import sparql
    cave = "?c wdt:P31/wdt:P279* wd:Q35509 ."
    rows = sparql(PSN + Q % (cave + f"""
  {{ ?c wikibase:sitelinks ?ll . FILTER(?ll >= {MIN_SITELINKS}) }} UNION {{ ?c p:P2043/psn:P2043/wikibase:quantityAmount ?ln . FILTER(?ln >= {LONG_M}) }}
  UNION {{ ?c p:P4511/psn:P4511/wikibase:quantityAmount ?dp . FILTER(?dp >= {DEEP_M}) }} UNION {{ ?c wdt:P1174 ?vv . FILTER(?vv >= {MIN_VISITORS}) }}"""))
    if also:                                       # (the caves the monuments' list had, however little known)
        rows += sparql(PSN + Q % ("VALUES ?c { " + " ".join("wd:" + q for q in sorted(also)) + " } " + cave))
    json.dump(rows, open(RAW, "w"))
    return rows


def kind_of(labels):
    for pat, k in KIND_OF:
        if any(re.search(pat, l, re.I) for l in labels): return k
    return "cave"


def main():
    also = {r["wikidata"] for r in lists.rows("monuments") if r.get("wikidata")}
    rows = fetch(also) if "--fetch" in sys.argv or not os.path.exists(RAW) else json.load(open(RAW))
    D, why = {}, collections.Counter()
    for r in rows:
        v = lambda k: r.get(k, {}).get("value", "")
        q = v("c").rsplit("/", 1)[1]
        if q in D: continue
        kinds = [k for k in v("kinds").split("|") if k]
        if kinds and all(NOT_KINDS.search(k) for k in kinds): why["a replica, a shrine's grotto..."] += 1; continue
        if any(STAYS.search(k) for k in kinds) or GROUP_NAME.search(v("label")): why["a park, a shrine, a group of sites first"] += 1; continue
        nm = v("label") or v("mlabel")
        if (any(MADE.search(k) for k in kinds) or MADE_NAME.search(nm)) and not NATURAL_NAME.search(nm): why["a cave temple or grotto: a monument"] += 1; continue
        m = re.match(r"Point\(([-\d.eE]+) ([-\d.eE]+)\)", v("coord"), re.I)
        name = v("label") or v("mlabel")
        if not m or not name or re.fullmatch(r"Q\d+", name): why["no place or name"] += 1; continue
        num = lambda k, lo, hi: (lambda x: round(x) if lo <= x <= hi else None)(float(v(k))) if v(k) else None
        D[q] = {"name": name, "lon": float(m.group(1)), "lat": float(m.group(2)), "cc": v("cc") or "", "kind": kind_of(kinds),
                "length": num("length", 1, 1_000_000), "depth": num("depth", 1, 2_500), "visitors": num("visitors", 100, 10_000_000),
                "links": int(v("links") or 0), "q": q}
    # (a visitor count's year: its statement's point in time -- left empty here: Wikidata's P1174 qualifiers are uneven)
    names = citiescsv.names()
    groups = collections.defaultdict(list)
    for x in D.values(): groups[x["cc"] or "XX"].append(x)
    out = io.StringIO(); w = csv.writer(out, lineterminator="\n")
    out.write("# data/map/caves.csv -- the world's caves: Wikidata's in %d Wikipedias or more, %d km long, %d m deep or %d visitors a year or more (code/tools/map/caves.py)\n"
              "# [XX] Name: a country, its caves under it, the best known first; kind: show cave, cave art, ice cave, sea cave, lava tube, rock shelter, cave;\n"
              "# length, depth: metres; visitors: a year; wikipedias: how many write about it\n" % (MIN_SITELINKS, LONG_M // 1000, DEEP_M, MIN_VISITORS))
    w.writerow(["name", "lon", "lat", "kind", "length", "depth", "visitors", "wikipedias", "wikidata"])
    n = collections.Counter()
    for cc in sorted(groups, key=lambda c: names.get(c, c).lower()):
        out.write(f"[{cc}] {names.get(cc, cc)}\n")
        for x in sorted(groups[cc], key=lambda x: (-x["links"], -(x["visitors"] or 0), x["name"])):
            w.writerow([x["name"], round(x["lon"], 3), round(x["lat"], 3), x["kind"], x["length"] or "", x["depth"] or "", x["visitors"] or "", x["links"], x["q"]])
            n[x["kind"]] += 1
    lists.save(OUT, out.getvalue())
    print(f"{OUT}: {sum(n.values())} caves in {len(groups)} countries; {dict(n.most_common())}; left out: {dict(why)}")
    moved = sorted(D[q]["name"] for q in also if q in D)
    print(f"from the monuments' list ({len(moved)}):", ", ".join(moved))


if __name__ == "__main__":
    main()
