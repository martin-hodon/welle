"""LAYER 24 -- NUCLEAR POWER PLANTS (2026-12-11, the user's: "nuclear power plants, including status -- active or
permanently off (short-term off is considered active) -- within its own list file"). The plants that have made power,
and whether they still do:

    active   a reactor of it in operation -- or stopped for a while (GeoNuclearData's "Suspended Operation": Japan's
             idle reactors waiting to restart are that), as the user counts it;
    off      every reactor of it shut down for good ("Shutdown", "Decommissioning Completed").
A plant only planned, being built, or cancelled is not listed (it never made power).

THE SOURCE: GeoNuclearData (github.com/cristianst85/GeoNuclearData, Cristian Stoica, from the IAEA's PRIS and the WNA;
Open Database License -- the page credits it), one row a reactor with its place, status, capacity and dates; its last
update 2024-03. Wikidata's own items are thin here (383 with a place, 71 marked in use), so it only gives each plant its
item (the nearest within MATCH_KM): the row's key, and its link.
  * a reactor's name to its plant's: the unit after a dash or space dropped ("Calvert Cliffs-2", "Heysham-B1",
    "Chinon-B4"), a name in brackets after it too ("Rostov-3 (Volgodonsk-3)") -- unless the name is no more than a unit
    ("G-2 (Marcoule)": then the bracket's);
  * the units of one site under different names joined by place, within SITE_KM: Biblis-A and -B, Hunterston-A and -B,
    Dounreay's DFR and PFR -- the plant named by what their names share, else the biggest's;
  * a plant's place is Wikidata's where the item of its name lies over MATCH_KM from the source's (Maanshan is put at
    Lungmen's); its name Wikidata's spelling where they are the same name (Krško, Ascó, Gösgen, Saint-Alban);
  * NAMES: a plant's name set by hand where the rule gives a poor one;
  * SINCE: what changed after the source's last update (a plant shut down since), by hand, dated.

    local/venv/bin/python code/tools/map/nuclear.py     # local/map/raw/geonuclear/npp.csv (fetched when missing: --fetch again)
                                                  # -> data/map/nuclear.main.csv + .more.csv (code/tools/map/lists.py)

data/map/nuclear.<main|more>.csv: grouped by country like the dams, the largest first in each:
    name,lon,lat,status,reactors,capacity,opened,closed,wikidata
    [FR] France
    Gravelines,2.136,51.015,active,6,5460,1980,,Q1543047
status: active / off; reactors: the units that made power (an active plant's: those still in it); capacity: their MW
together (net, the source's); opened: the year the first made power; closed: an off plant's, the year the last stopped.
"""
import collections, csv, io, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import citiescsv

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
RAW = os.path.join(ROOT, "local/map/raw/geonuclear")
SRC = "https://raw.githubusercontent.com/cristianst85/GeoNuclearData/master/data/csv/denormalized/nuclear_power_plants.csv"
WD_RAW = os.path.join(ROOT, "local/map/raw/nuclear_wd.json")
OUT = "nuclear"
SITE_KM = 3.0                       # (units under other names this close: one plant)
MATCH_KM = 6.0                      # (a Wikidata plant this close, sharing a word of the name: its item)
FAR_KM = 500.0                      # (one of the same name this far: its item, and its place where the source's is off)
ACTIVE = {"Operational", "Suspended Operation"}
OFF = {"Shutdown", "Decommissioning Completed"}
NAMES = {   # (base name or source name -> the plant's: the spelling in use, or a better one than the rule's -- 2026-12-11)
    "Zaporozhye": "Zaporizhzhia", "Khmelnitski": "Khmelnytskyi", "Ohi": "Ōi", "Monts D'Arree": "Brennilis", "KANUPP": "Karachi",
    "CHASNUPP": "Chashma", "APS-1 Obninsk": "Obninsk", "BR-3": "Mol BR-3", "Fugen ATR": "Fugen", "Winfrith SGHWR": "Winfrith",
    "AVR Juelich": "AVR Jülich", "MZFR": "Karlsruhe MZFR", "Rolphton NPD": "Rolphton", "Grosswelzheim": "Großwelzheim",
}
ITEM = {   # (a plant's Wikidata item by hand, where the label shares no word with it)
    "Bruce": "Q795104", "Chin Shan": "Q712574", "Haddam Neck": "Q575633", "Rolphton": "Q948689", "Karlsruhe MZFR": "Q870170", "LaCrosse": "Q1739425",
}
SINCE = {   # (source name of a plant -> (status, closed year), what changed after 2024-03 -- 2026-12-11)
    "Maanshan": ("off", 2025),      # (Taiwan's last reactor, Maanshan-2, shut down on 17 May 2025)
}
WD_Q = """SELECT ?p ?c (SAMPLE(?en) AS ?label) WHERE {
  ?p wdt:P31/wdt:P279* wd:Q134447; wdt:P625 ?c .
  OPTIONAL { ?p rdfs:label ?en . FILTER(LANG(?en) = "en") }
} GROUP BY ?p ?c"""


def fetch():
    import requests
    os.makedirs(RAW, exist_ok=True)
    r = requests.get(SRC, headers={"User-Agent": "map-build/1.0 (offline map)"}, timeout=120); r.raise_for_status()
    open(os.path.join(RAW, "npp.csv"), "wb").write(r.content)


def wikidata():
    if os.path.exists(WD_RAW) and "--fetch" not in sys.argv: return json.load(open(WD_RAW))
    from points import sparql
    out = []
    for b in sparql(WD_Q):
        m = re.match(r"Point\(([-\d.eE]+) ([-\d.eE]+)\)", b["c"]["value"])
        if m: out.append([b["p"]["value"].rsplit("/", 1)[1], float(m.group(1)), float(m.group(2)), b.get("label", {}).get("value", "")])
    json.dump(out, open(WD_RAW, "w"))
    return out


def km(a, b):
    dx = (a[0] - b[0]) * math.cos(math.radians((a[1] + b[1]) / 2)) * 111.2; dy = (a[1] - b[1]) * 111.2
    return math.hypot(dx, dy)


def base(name):
    """a reactor's name to its plant's"""
    n = name.strip()
    m = re.match(r"^(.*?)\s*\(([^)]*)\)\s*$", n)
    if m:
        head = m.group(1)
        stripped = re.sub(r"[-\s]+(?:[A-Z]?\d+[A-Za-z]?|[A-D])$", "", head).strip()
        if len(re.sub(r"[^A-Za-z]", "", stripped)) <= 3: n = m.group(2)        # ("G-2 (Marcoule)": Marcoule)
        else: n = head
    for _ in range(3):
        n2 = re.sub(r"(?:[-\s]+(?:[A-Z]?\d+[A-Za-z]?|[A-D])|-\d+)$", "", n).strip()
        if n2 == n or len(n2) < 3: break
        n = n2
    return re.sub(r"\s+\d+$", "", n).strip(" -")


def fold(s):
    """a name compared: accents and case gone, "St." as "Saint", no punctuation"""
    import unicodedata
    s = unicodedata.normalize("NFKD", s.replace("ß", "ss")).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\bst\.?\s", "saint ", s).replace("ue", "u").replace("oe", "o").replace("ae", "a")
    return re.sub(r"[^a-z0-9]+", "", s)


def wordsof(s):
    """a name's words, accents folded (fold's spellings: "Kruemmel" as "Krümmel")"""
    return {fold(w) for w in re.split(r"[\s\-/()]+", s) if len(fold(w)) >= 3}


def short(label):
    """a Wikidata label without its plant words: "Krško Nuclear Power Plant" -> Krško"""
    return re.sub(r"\s+(nuclear\s+)?(power\s+)?(generating\s+)?(plant|station|complex|centre|center|facility)$", "", re.sub(r"\s+nuclear power (plant|station)$", "", label, flags=re.I), flags=re.I).strip()


def year(d):
    return int(d[:4]) if d and re.match(r"^\d{4}", d) else None


def main():
    if "--fetch" in sys.argv or not os.path.exists(os.path.join(RAW, "npp.csv")): fetch()
    R = list(csv.DictReader(open(os.path.join(RAW, "npp.csv"), encoding="utf-8")))
    ran = [r for r in R if r["Status"] in ACTIVE | OFF or r["OperationalFrom"]]
    # plants: by base name and country, then sites joined by place
    by = collections.defaultdict(list)
    for r in ran: by[(NAMES.get(r["Name"]) or NAMES.get(base(r["Name"])) or base(r["Name"]), r["CountryCode"])].append(r)
    plants = []
    for (name, cc), rs in by.items():
        at = (sum(float(r["Longitude"]) for r in rs) / len(rs), sum(float(r["Latitude"]) for r in rs) / len(rs))
        plants.append({"names": [name], "cc": cc, "rs": rs, "at": at})
    merged = True
    while merged:
        merged = False
        for i, a in enumerate(plants):
            j = next((j for j in range(i + 1, len(plants)) if plants[j]["cc"] == a["cc"] and km(a["at"], plants[j]["at"]) < SITE_KM), None)
            if j is None: continue
            b = plants.pop(j)
            a["names"] += b["names"]; a["rs"] += b["rs"]
            a["at"] = (sum(float(r["Longitude"]) for r in a["rs"]) / len(a["rs"]), sum(float(r["Latitude"]) for r in a["rs"]) / len(a["rs"]))
            merged = True; break
    wd = wikidata(); used = set(); out_rows = collections.defaultdict(list); odd = []; moved = []
    for p in plants:
        rs = p["rs"]; cap = lambda rr: sum(int(float(r["Capacity"] or 0)) for r in rr)
        live = [r for r in rs if r["Status"] in ACTIVE]
        words = [n.split() for n in p["names"]]
        common = []
        for ws in zip(*words):
            if len(set(ws)) == 1: common.append(ws[0])
            else: break
        biggest = max(p["names"], key=lambda n: cap([r for r in rs if (NAMES.get(r["Name"]) or NAMES.get(base(r["Name"])) or base(r["Name"])) == n]))
        name = " ".join(common).strip(" -") if len(p["names"]) > 1 and len(" ".join(common)) >= 4 else biggest
        name = re.sub(r"-[A-D]$", "", NAMES.get(name, name)).strip()
        status, closed = ("active", None) if live else ("off", max((year(r["OperationalTo"]) for r in rs if year(r["OperationalTo"])), default=None))
        if name in SINCE: status, closed = SINCE[name]
        units = live if status == "active" and live else rs
        opened = min((year(r["OperationalFrom"]) for r in rs if year(r["OperationalFrom"])), default=None)
        # (its Wikidata item: by name -- the label, its plant words dropped, as the name with accents folded -- within
        #  FAR_KM; else the nearest within MATCH_KM whose label shares a word with it or with a unit's name)
        key = fold(name)
        named = sorted((km(p["at"], (x, y)), q, lab, (x, y)) for q, x, y, lab in wd if q not in used and fold(short(lab)) == key and km(p["at"], (x, y)) < FAR_KM)
        words = {w for n in p["names"] + [name] + [r["Name"] for r in rs] for w in wordsof(n)} - {"nuclear", "power", "plant", "station", "unit", "atomic", "energy"}
        near = sorted((km(p["at"], (x, y)), q, lab, (x, y)) for q, x, y, lab in wd if q not in used and km(p["at"], (x, y)) < MATCH_KM
                      and words & wordsof(lab))
        hand = next(((km(p["at"], (x, y)), q, lab, (x, y)) for q, x, y, lab in wd if q == ITEM.get(name)), None)
        hit = hand or (named[0] if named else near[0] if near else None)
        q = hit[1] if hit else ""
        if hit:
            used.add(q)
            if fold(short(hit[2])) == key and not hand: name = short(hit[2])             # (its spelling: Krško, Ascó, Saint-Alban)
            if hit[0] > MATCH_KM:                                            # (the source's place wrong: Maanshan at Lungmen's)
                moved.append(f"{name} {hit[0]:.0f} km"); p["at"] = hit[3]
        if len(name) < 4 or re.search(r"\d|\(", name): odd.append((name, p["names"]))
        out_rows[p["cc"]].append({"name": name, "lon": round(p["at"][0], 3), "lat": round(p["at"][1], 3), "status": status, "reactors": len(units),
                                  "capacity": cap(units), "opened": opened or "", "closed": closed or "", "wikidata": q})
    names = citiescsv.names()
    out = io.StringIO(); w = csv.writer(out, lineterminator="\n")
    out.write("# data/map/nuclear.csv -- the world's nuclear power plants that have made power (code/tools/map/nuclear.py, from GeoNuclearData: IAEA PRIS, WNA; ODbL)\n"
              "# [XX] Name: a country, its plants under it, the largest first; status: active (a reactor running, or stopped for a while) or off (shut down for good);\n"
              "# reactors: the units that made power (an active plant's: those still in it); capacity: their MW together; opened: the first's year; closed: an off plant's last\n")
    w.writerow(["name", "lon", "lat", "status", "reactors", "capacity", "opened", "closed", "wikidata"])
    n = collections.Counter()
    for cc in sorted(out_rows, key=lambda c: names.get(c, c).lower()):
        out.write(f"[{cc}] {names.get(cc, cc)}\n")
        for x in sorted(out_rows[cc], key=lambda x: (x["status"] != "active", -x["capacity"], x["name"])):
            w.writerow([x[k] for k in ("name", "lon", "lat", "status", "reactors", "capacity", "opened", "closed", "wikidata")]); n[x["status"]] += 1
    import lists
    lists.save(OUT, out.getvalue())
    print(f"{OUT}: {sum(n.values())} plants ({n['active']} active, {n['off']} off) in {len(out_rows)} countries; {len(used)} with a Wikidata item")
    if odd: print("names to look at:", "; ".join(f"{a} <- {b}" for a, b in odd))
    if moved: print("placed by Wikidata (the source's place off):", ", ".join(moved))


if __name__ == "__main__":
    main()
