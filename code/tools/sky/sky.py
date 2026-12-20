"""The night sky's data for code/html/sky.html, from raw/ (build/fetch.sh), one CSV table a file under data/:

    stars.csv           every star of magnitude MAG_MAX or brighter (HYG 4.1: Hipparcos, Yale, Gliese), and every star
                        a constellation line ends on, brightest first: hip, ra, dec (degrees, J2000 at epoch J2000),
                        pmra (mas/yr, along the RA circle: mu_alpha* cos dec), pmdec (mas/yr), mag (V), bv (B-V
                        colour index), name (IAU's proper name), desig (Bayer or Flamsteed), con
    constellations.csv  the 88 IAU constellations with the figures of Stellarium's "modern" sky culture: abbr, name
                        (Latin), english, lines (polylines of HIP numbers, '-' within one, ' ' between)
    boundaries.csv      the IAU boundaries (Delporte 1930) as edges between two constellations, in the B1875 frame
                        they were drawn on: a, b (constellations: Ser1/Ser2 are Serpens' head and tail), from, to
                        (vertex numbers: a constellation's edges chain into its outline), kind (M along a meridian,
                        P along a parallel), ra1, dec1, ra2, dec2 (degrees, equinox B1875)
    places.csv          the map app's cities (data/map/cities.main.csv + .more.csv: 100,000+ people, and capitals), largest first, to look
                        a place up by: name, country (ISO code), lat, lon
    planets.csv         Standish & Williams' Keplerian elements of the planets and the Earth-Moon barycentre, 3000 BC
                        to 3000 AD (JPL, Table 2a, 2b): name, a, e, I, L, peri, node (au, -, degrees; mean ecliptic
                        and equinox J2000) and each one's rate per Julian century (da, de, ...), b, c, s, f (terms
                        added to the mean anomaly of Jupiter ... Neptune)

Run it with python3 -I (it reads downloads only, standard library only).
"""
import csv, html, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
RAW, DATA = os.path.join(ROOT, "local", "sky", "raw"), os.path.join(ROOT, "generated", "sky")
MAG_MAX = 8.0           # the dimmest star kept: a perfectly dark sky's naked-eye limit is about 7.5-8
GREEK = dict(Alp="α", Bet="β", Gam="γ", Del="δ", Eps="ε", Zet="ζ", Eta="η", The="θ", Iot="ι", Kap="κ", Lam="λ",
             Mu="μ", Nu="ν", Xi="ξ", Omi="ο", Pi="π", Rho="ρ", Sig="σ", Tau="τ", Ups="υ", Phi="φ", Chi="χ", Psi="ψ",
             Ome="ω")
SUPER = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")


def write(name, header, rows):
    path = os.path.join(DATA, name)
    with open(path, "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)
    print(f"{path}: {len(rows)} rows, {os.path.getsize(path) / 1e6:.2f} MB")


def num(x, digits):
    """x rounded, without trailing zeros ('' for nothing)."""
    if x == "":
        return ""
    s = f"{float(x):.{digits}f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def desig(r):
    """'α¹ Cen', '61 Cyg' or ''."""
    if r["bayer"]:
        letter, _, n = r["bayer"].partition("-")
        return GREEK.get(letter, letter) + n.translate(SUPER) + " " + r["con"]
    if r["flam"]:
        return r["flam"] + " " + r["con"]
    return ""


def constellations():
    d = json.load(open(os.path.join(RAW, "stellarium/index.json")))
    rows, hips = [], set()
    for c in d["constellations"]:
        abbr = c["id"].split()[-1]
        lines = [[int(h) for h in line] for line in c["lines"]]
        hips.update(h for line in lines for h in line)
        rows.append([abbr, c["common_name"]["native"], c["common_name"]["english"],
                     " ".join("-".join(map(str, line)) for line in lines)])
    rows.sort()
    assert d["edges_epoch"] == "B1875" and d["edges_type"] == "iau"
    abbrs = {r[0].upper(): r[0] for r in rows}
    abbrs.update(SER1="Ser1", SER2="Ser2")
    deg = lambda h: sum(float(x) / 60 ** i for i, x in enumerate(h.lstrip("+-").split(":"))) * (-1 if h[0] == "-" else 1)
    edges = []
    for e in d["edges"]:
        ids, kind, ra1, de1, ra2, de2, a, b = e.split()
        v1, v2 = ids.split(":")
        assert kind in ("M+", "P+"), e
        edges.append([abbrs[a], abbrs[b], int(v1), int(v2), kind[0], num(deg(ra1) * 15, 4), num(deg(de1), 4),
                      num(deg(ra2) * 15, 4), num(deg(de2), 4)])
    return rows, hips, edges


def stars(need):
    rows = []
    for r in csv.DictReader(open(os.path.join(RAW, "hyg/hygdata_v41.csv"))):
        if r["id"] == "0":                                    # the Sun
            continue
        hip = int(r["hip"]) if r["hip"] else 0
        if float(r["mag"]) > MAG_MAX and hip not in need:
            continue
        need.discard(hip)
        rows.append([float(r["mag"]), r["hip"], num(float(r["ra"]) * 15, 4), num(r["dec"], 4), num(r["pmra"], 1),
                     num(r["pmdec"], 1), num(r["mag"], 2), num(r["ci"], 2), r["proper"], desig(r), r["con"]])
    assert not need, f"constellation stars not in HYG: {sorted(need)}"
    rows.sort(key=lambda r: r[0])
    return [r[1:] for r in rows]


def planets():
    t = html.unescape(re.sub(r"<[^>]+>", "", open(os.path.join(RAW, "jpl/approx_pos.html")).read()))
    a = t[t.index("must* be augmented"):]
    a, b = a[:a.index("Additional terms")], a[a.index("-----", a.index("Additional terms")):]
    names = ["Mercury", "Venus", "EM Bary", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"]
    rows = []
    for n in names:
        m = re.search(re.escape(n) + r"\s+(\S+(?:\s+\S+){5})\s*\n\s*(\S+(?:\s+\S+){5})", a)
        el, rate = m.group(1).split(), m.group(2).split()
        extra = re.search(re.escape(n) + r"\s+(\S+(?:\s+\S+){3})", b)
        rows.append([n.replace(" ", "")] + [x for pair in zip(el, rate) for x in pair] +
                    (extra.group(1).split() if extra else ["0", "0", "0", "0"]))
    return rows


def places():
    sys.path.insert(0, os.path.join(ROOT, "code", "tools", "map"))
    import citiescsv                                       # (the map's file is grouped by country: its reader, biggest first)
    return [[r["name"], r["country"], r["lat"], r["lon"]] for r in citiescsv.read()]


if __name__ == "__main__":
    cons, need, edges = constellations()
    write("stars.csv", ["hip", "ra", "dec", "pmra", "pmdec", "mag", "bv", "name", "desig", "con"], stars(need))
    write("constellations.csv", ["abbr", "name", "english", "lines"], cons)
    write("boundaries.csv", ["a", "b", "from", "to", "kind", "ra1", "dec1", "ra2", "dec2"], edges)
    write("planets.csv", ["name", "a", "da", "e", "de", "I", "dI", "L", "dL", "peri", "dperi", "node", "dnode",
                          "b", "c", "s", "f"], planets())
    write("places.csv", ["name", "country", "lat", "lon"], places())
