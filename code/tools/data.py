"""data.py -- the map's lists as typed rows: the reader docs/data-structure.md proposes (step 2), a prototype.

    import data                                   # (from code/tools/, or: sys.path has code/tools)
    rows = data.rows("cities")                    # main + more, each row a dict
    [r for r in rows if r["country"] == "DE"]     # the group lines' facts as fields

What it gives beyond lists.rows():
  * numbers as numbers: a column whose every filled cell is a whole number is read as ints (years such as `opened`,
    levels, ranks), one with decimals or short ones (6.7k, 1.4M) as floats; an empty cell is None
    (a `# types:` line in the file, when there is one, says so instead: `# types: population=count~ region=iso2 ...`);
  * the group lines as fields, by level -- `<Africa>`/`<gold>` (the file's outer group: `group`), `[DE] Germany`
    (`country`, `country_name`), `[DE-BW] Baden-Württemberg` (`region` when the row has none) -- where lists.rows()
    keeps only the last line (a German city's country was lost under its state's line);
  * the name cleaned of what is there for the eye: "- Omdurman [Khartoum]" -> name Omdurman, beside Khartoum,
    child True; "Al Ahsa/Hofuf" -> name Al Ahsa, aka ["Hofuf"];
  * `|` cells as lists, for the columns typed `[]` (by default: countries, names_local, lakes, shapes, classes);
  * `main`: True for the rows of the .main.csv;
  * units(name): each column's unit (`dams` height: m), from what the headers say in words.
"""
import csv, os, re, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "map"))
import lists   # noqa: E402
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")

SHORT = re.compile(r"^-?\d+(\.\d+)?[kM]?$")
OUTPUT = re.compile(r"^([\d.]+[kM]?)\s*(t|kt|Mt|ct)$")
WHOLE = re.compile(r"^-?\d+$")
LISTED = {"countries", "names_local", "lakes", "shapes", "classes", "label"}
TEXT = {"wikidata", "osm", "iata", "icao", "river", "mouth_id", "name", "region", "country", "keep", "date", "precision", "calendar", "kind", "place", "status", "type", "lvl_name"}
DECOR = re.compile(r"^(?P<child>-\s+)?(?P<name>.*?)(\s*\[(?P<beside>[^\]]*)\])?$")
TYPES = re.compile(r"^#\s*types:\s*(.*)$")


def _types(text):
    for line in text.split("\n"):
        m = TYPES.match(line)
        if m:
            return dict(w.split("=", 1) for w in m.group(1).split() if "=" in w)
    return {}


def _groups(line, at):
    """a group line onto the levels so far: <x> the outer one; [XX] a country; [XX-YY] a region of the country above"""
    if line[0] == "<":
        return {"group": line[1:line.index(">")]}
    code, _, name = line[1:].partition("]")
    name = name.strip()
    if "-" in code and at.get("country") and code.startswith(at["country"] + "-"):
        return {**at, "region_group": code, "region_name": name}
    keep = {k: v for k, v in at.items() if k == "group"}
    if "-" in code:      # (a region under no line of its country: the country by its code, its name unknown)
        return {**keep, "country": code.split("-")[0], "country_name": "", "region_group": code, "region_name": name}
    return {**keep, "country": code, "country_name": name}


def _part(name, part):
    p = lists.path(name, part)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def rows(name, exact=False):
    """the list `name` (main + more) as typed rows (short numbers as the file has them: 6.7k -> 6700.0). exact=True: a
    short cell whose item generated/map/facts.csv knows takes the exact value from there, where it rounds to what the
    list shows (docs/data-structure.md 4a); the row's `exact` names the columns that did"""
    out, cols, declared, head = [], None, {}, None
    for part in ("main", "more"):
        t = _part(name, part)
        declared |= _types(t)
        at = {}
        for line in t.replace("\r\n", "\n").split("\n"):
            if not line or line[0] == "#":
                continue
            if cols is None or line == head:     # (the .more.csv's own header line: the same as the main's)
                head = line; cols = next(csv.reader([line])); continue
            if line[0] in "[<":
                at = _groups(line, at); continue
            if line[0] == "{":
                continue
            r = dict(zip(cols, next(csv.reader([line]))))
            m = DECOR.match(r.get("name", ""))
            if m:
                parts = m.group("name").split("/")
                r["name"] = parts[0].strip()
                if len(parts) > 1: r["aka"] = [p.strip() for p in parts[1:]]
                if m.group("beside"): r["beside"] = m.group("beside")
                if m.group("child"): r["child"] = True
            for k, v in at.items():
                if k == "region_group":
                    if not r.get("region"): r["region"] = v
                elif not r.get(k):
                    r[k] = v
            r["main"] = part == "main"
            out.append(r)
    if not out:
        return out
    raw = {c: [r.get(c) or "" for r in out] for c in EXACT.get(name, {})}    # (the cells as written, before typing)
    for r in out:        # (mines' `output` with its unit in the cell -- `12 kt`, `3.4M ct`: a number and a unit beside it)
        m = OUTPUT.match(r.get("output") or "") if name == "mines" else None
        if m:
            n = lists.long(m.group(1)) * {"t": 1, "kt": 1e3, "Mt": 1e6, "ct": 1}[m.group(2)]
            r["output"], r["output_unit"] = n, "ct" if m.group(2) == "ct" else "t"
        elif name == "mines":
            r["output"], r["output_unit"] = None, None
    # (the types: declared, else inferred -- a column all of whose filled cells are numbers)
    for c in cols:
        t = declared.get(c, "")
        if c in LISTED or t.endswith("[]"):
            for r in out:
                r[c] = r[c].split("|") if r.get(c) else []
            continue
        if name == "mines" and c == "output":
            continue     # (read above)
        if c in TEXT or t in ("text", "id", "iso2", "date", "cols") or t.startswith(("enum", "ref", "group")):
            continue
        vals = [r[c] for r in out if r.get(c)]
        if vals and all(WHOLE.match(v) for v in vals):
            for r in out:
                r[c] = int(r[c]) if r.get(c) else None
        elif vals and all(SHORT.match(v) for v in vals):
            for r in out:
                r[c] = lists.long(r[c]) if r.get(c) else None
    if exact:
        _exact(name, out, raw)
    return out


# (the facts table's values that stand behind a list's short column: list -> {column: (property, id column, id prefix)})
EXACT = {"cities": {"population": ("population", "wikidata", "")},
         "airports": {"passengers": ("passengers", "iata", "iata:")}}
_FACTS = None


def facts():
    """generated/map/facts.csv (code/tools/map/facts.py) as {(id, property): (value, year)}"""
    global _FACTS
    if _FACTS is None:
        _FACTS = {}
        p = os.path.join(ROOT, "generated", "map", "facts.csv")
        if os.path.exists(p):
            with open(p, encoding="utf-8") as f:      # (read once a process: rerun facts.py in a new one)
                for r in csv.DictReader(l for l in f if not l.startswith("#")):
                    _FACTS[(r["id"], r["property"])] = (float(r["value"]), r["year"])
    return _FACTS


def _exact(name, out, raw):
    F = facts()
    for c, (prop, idcol, pre) in EXACT.get(name, {}).items():
        for r, cell in zip(out, raw[c]):
            # (a whole number as written is exact already; a short one takes the fact only if it rounds to it)
            if not cell or WHOLE.match(cell) or not r.get(idcol):
                continue
            got = F.get((pre + r[idcol], prop))
            if got and lists.short(got[0]) == lists.short(lists.long(cell)):
                r[c] = int(got[0]) if got[0] == int(got[0]) else got[0]
                r.setdefault("exact", []).append(c)


# (each column's unit, as the files' headers say it in words -- until the `# types:` lines and the unit in the column's
#  name, docs/data-structure.md sections 2 and 4: a suffix _km, _km2, _m, _mw says it already)
UNITS = {
    "*": {"lon": "°", "lat": "°", "mouth_lon": "°", "mouth_lat": "°", "lon1": "°", "lat1": "°", "lon2": "°", "lat2": "°",
          "opened": "year", "closed": "year", "wikipedias": "Wikipedias"},
    "cities": {"population": "people"},
    "airports": {"passengers": "passengers/year"},
    "bridges": {"length": "m", "span": "m"},
    "caves": {"length": "m", "depth": "m", "visitors": "visitors/year"},
    "dams": {"height": "m"},
    "nuclear": {"capacity": "MW", "reactors": "reactors"},
    "mines": {"output": "t/year, or ct/year where output_unit is ct"},
    "natural_points": {"elevation_m": "m"},
    "monuments": {"visitors": "visitors/year", "visitors_year": "year"},
}
SUFFIX = [("_km2", "km²"), ("_km", "km"), ("_mw", "MW"), ("_m", "m")]


def units(name):
    """{column: unit} for the list's columns that have one"""
    cols = list(rows(name)[0]) if rows(name) else []
    out = {}
    for c in cols:
        u = UNITS.get(name, {}).get(c) or UNITS["*"].get(c) or next((u for sfx, u in SUFFIX if c.endswith(sfx)), None)
        if u: out[c] = u
    return out


def describe(name):
    """each column: its type as read and how many rows fill it"""
    rs, u = rows(name), units(name)
    print(f"{name}: {len(rs)} rows, {sum(r['main'] for r in rs)} main")
    for c in (rs[0] if rs else {}):
        got = [r.get(c) for r in rs if r.get(c) not in (None, "", [])]
        kind = sorted({type(v).__name__ for v in got}) or ["-"]
        print(f"  {c:16} {'/'.join(kind):10} {100 * len(got) // max(len(rs), 1):3d} %  {u.get(c, '')}")


if __name__ == "__main__":
    for n in sys.argv[1:] or lists.NAMES:
        describe(n)
