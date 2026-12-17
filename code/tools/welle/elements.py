"""ELEMENTS: what the notes do not have of the elements -- each one's atomic mass and its isotopes found in nature
(their share, and a half-life where one is radioactive) -- from Wikidata, for the periodic table (code/js/welle/chem.js). The
notes' own isotopes (science/elements: `- Rb87: 28%, radioactive, half-life 50 Gy`) are shown first where they have
them; these are the rest.

    python3 build/elements.py        # QLever (Wikidata) -> data/elements.json  (a few seconds)

data/elements.json: {"Z": {"mass": 22.99, "iso": [[A, share 0-1, half-life in s or null], ...]}} -- an isotope with a
natural abundance (P2374) only, by its mass number (Z + neutrons, P1148); the mass P2067 of the element's item.
"""
import json, os, sys, time, urllib.parse, urllib.request

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "generated", "welle", "elements.json")
QLEVER = "https://qlever.dev/api/wikidata"
UA = {"User-Agent": "notes-viewer-builder/0.1", "Accept": "application/sparql-results+json"}
PRE = """PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX p: <http://www.wikidata.org/prop/> PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX psn: <http://www.wikidata.org/prop/statement/value-normalized/> """


def sparql(q):
    for t in range(5):
        try:
            req = urllib.request.Request(QLEVER, data=urllib.parse.urlencode({"query": PRE + q}).encode(), headers=UA)
            return json.load(urllib.request.urlopen(req, timeout=300))["results"]["bindings"]
        except Exception as e:                       # (429 and the like: again, later)
            print("  retry:", e, file=sys.stderr); time.sleep(5 * (t + 1))
    raise SystemExit("QLever did not answer")


def main():
    out = {}
    isotopes = sparql("""SELECT ?Z ?N ?ab (MIN(?hl) AS ?h) WHERE { ?iso wdt:P1086 ?Z ; wdt:P1148 ?N ; wdt:P2374 ?ab .
      OPTIONAL { ?iso p:P2114 ?s . ?s psn:P2114 ?q . ?q wikibase:quantityAmount ?hl } } GROUP BY ?Z ?N ?ab""")
    for b in isotopes:
        z, n, ab = int(float(b["Z"]["value"])), int(float(b["N"]["value"])), float(b["ab"]["value"])
        if not 0 < ab <= 1.0001 or z > 118: continue
        h = float(b["h"]["value"]) if "h" in b else None
        iso = out.setdefault(str(z), {"iso": []})["iso"]
        if not any(i[0] == z + n for i in iso): iso.append([z + n, round(ab, 6), float(f"{h:.3g}") if h else None])
    masses = sparql("""SELECT ?Z (SAMPLE(?m) AS ?mass) WHERE { ?el wdt:P31 wd:Q11344 ; wdt:P1086 ?Z ; wdt:P2067 ?m } GROUP BY ?Z""")
    for b in masses:
        z = int(float(b["Z"]["value"]))
        if 1 <= z <= 118: out.setdefault(str(z), {"iso": []})["mass"] = float(f"{float(b['mass']['value']):.5g}")
    for v in out.values(): v["iso"].sort(key=lambda i: -i[1])
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("{\n" + ",\n".join(f'"{z}": ' + json.dumps(out[z], separators=(",", ":")) for z in sorted(out, key=int)) + "\n}\n")
    print(f"elements.json: {sum(1 for v in out.values() if v['iso'])} elements with isotopes, {sum(1 for v in out.values() if 'mass' in v)} with a mass")


if __name__ == "__main__":
    main()
