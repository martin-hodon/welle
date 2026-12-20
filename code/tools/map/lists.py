"""THE LISTS IN TWO FILES (2026-12-10): every list of the map -- cities, monuments, natural points, airports, events, mines,
dams, the named areas (islands, ranges, deserts, peninsulas, areas), lakes, rivers -- is two files of one format:

    data/map/<list>.main.csv     the rows the user counts most important: moved here BY HAND (the page reads it first)
    data/map/<list>.more.csv     all the others (where every row starts)

Both have the same comments and header, and the same grouping lines (`[XX] Country`, `<gold>`), each only the groups it
has rows of. A tool never decides which file a row goes to: save() puts a row in main when its KEY is in main now, else in
more -- so a rebuild keeps every move the user made. A hand line (`{Ruhr} ...`, a conurbation or mining district) stays
in the file it is in; a new one goes to more.

    text(name)          both files as one text: main's, then more's rows (its comments and header left out) -- what every
                        reader reads; a group line may come twice (once in each part), so readers take a group as it comes
    save(name, text)    a whole list as a tool wrote it (comments, header, groups, rows) -> split into the two files
    rows(name)          text() read as CSV dicts (for a flat list: no groups), the group line's code in `_group`

A row's KEY: its `wikidata`, else `osm`, else `river`, else `iata`, else its name and place (lon, lat).

THE LIST IS THE SCOPE (2026-12-10, the user: "row can be edited but not added/removed, but all facts about it can be
updated"). Once a list has rows, a tool that writes it again changes only the FACTS of the rows already in it:
  - a row the tool found that the list does not have is NOT added: it goes to generated/map/candidates/<list>.csv for a
    person to look at, and in only when asked -- LISTS_ADD=<list>[,<list>...] (or LISTS_ADD=all) in the environment;
  - a row of the list the tool did not find is NOT dropped: it stays as it was (its old facts), and is reported;
  - a row deleted by hand stays out (the tool's finding of it is a candidate again, not a row).
  - KEEP: a list may have a `keep` column (added by hand to the header, last): a row's `keep` names the columns fixed by
    hand, space-separated (`name population`) -- the tool's values of those are not taken, the row's are. Without it the
    tool's facts win, so a hand edit of a fact needs its column in `keep`.
"""
import collections, csv, io, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
DIR = os.path.join(ROOT, "data/map")
CANDIDATES = os.path.join(ROOT, "generated/map/candidates")   # (the rows a tool found that the list has not: <list>.csv)
NAMES = ["cities", "monuments", "natural_points", "airports", "events", "mines", "dams", "nuclear", "caves", "bridges",
         "islands", "ranges", "deserts", "peninsulas", "seas", "areas", "lakes", "rivers", "ports"]
KEYS = ("wikidata", "osm", "river", "iata")
MAIN_NOTE = "# main: the rows moved here by hand from the .more.csv beside it -- the most important; the page reads this file first\n"


def path(name, part):
    return os.path.join(DIR, f"{name}.{part}.csv")


def exists(name):
    return os.path.exists(path(name, "more")) or os.path.exists(os.path.join(DIR, name + ".csv"))


def _parts(name):
    """(main text, more text); a list not split yet: its one old file as more"""
    main, more = path(name, "main"), path(name, "more")
    if not os.path.exists(more) and os.path.exists(os.path.join(DIR, name + ".csv")):
        return "", open(os.path.join(DIR, name + ".csv"), encoding="utf-8").read()
    rd = lambda p: open(p, encoding="utf-8").read() if os.path.exists(p) else ""
    return rd(main), rd(more)


def _body(t):
    """a file's lines after its comments and header: groups, hand lines, rows"""
    lines, seen = t.split("\n"), False
    out = []
    for line in lines:
        if not seen:
            if not line or line[0] == "#":
                continue
            seen = True                                   # (the header)
            continue
        out.append(line)
    return out


def text(name):
    """both files as one text (main's rows first)"""
    main, more = _parts(name)
    if not main.strip() or not _body(main) or not any(l and l[0] not in "#" for l in _body(main)):
        return more
    return main.rstrip("\n") + "\n" + "\n".join(_body(more)).strip("\n") + "\n"


def texts(name):
    """(main, more): each file's own text"""
    return _parts(name)


AT_DEG = 0.1    # (a row known only by its name and place: the same row when its place moved this little -- save())


def key(cols, values):
    r = dict(zip(cols, values))
    if cols and "river" in cols and "mouth_id" in cols and r.get("river"):   # (the rivers' list: by its id -- its item, else
        return f"river:{r['river']}"                        #  name@mouth; the dams' `river` is a name)
    for k in KEYS:
        if r.get(k):
            return f"{k}:{r[k]}"
    name = core(r.get("name", ""))                          # (a city's "- " and bigger neighbour in brackets: not its name -- citiescsv.near)
    return f"at:{name}|{r.get('lon', '')}|{r.get('lat', '')}"


DECOR = re.compile(r"^(-\s+)?(.*?)(\s*\[[^\]]*\])?$")   # (a city's name as the file writes it: "- Omdurman [Khartoum]" -- citiescsv)


def core(name):
    """a name without its file decoration: "- Omdurman [Khartoum]" -> Omdurman"""
    return DECOR.match(name or "").group(2)


def _keys(t):
    """the row keys and hand lines of a file's text"""
    cols, keys, hand = None, set(), set()
    for line in t.split("\n"):
        if not line or line[0] == "#":
            continue
        if cols is None:
            cols = next(csv.reader([line])); continue
        if line[0] in "[<":
            continue
        if line[0] == "{":
            hand.add(line[:line.index("}") + 1]); continue
        keys.add(key(cols, next(csv.reader([line]))))
    return keys, hand


# (2026-12-17, the user's: "move the Wikidata ID in main/more to the end instead of having it as first column, the first
# column should be the name") THE IDS LAST: a list's id columns -- `wikidata`, `osm`, the rivers' `river` -- are its last,
# before only the hand's `keep`; the name first. save() writes every file so, whatever order the tool wrote.
def id_last(cols):
    ids = [c for c in ("river", "wikidata", "osm") if c in cols and (c != "river" or "mouth_id" in cols)]
    rest = [c for c in cols if c not in ids and c != "keep"]
    if "name" in rest:
        rest.remove("name"); rest.insert(0, "name")
    return rest + ids + (["keep"] if "keep" in cols else [])


def _reorder(lines, cols, to):
    """rows written in cols' order -> in to's (group, hand and empty lines as they are)"""
    if cols == to:
        return lines
    out = []
    for line in lines:
        if not line or line[0] in "#[<{":
            out.append(line); continue
        out.append(_line(to, dict(zip(cols, next(csv.reader([line]))))))
    return out


def adding(name):
    """the tool may add rows to this list (LISTS_ADD=name,... or all): else the list is its scope"""
    a = {x.strip() for x in os.environ.get("LISTS_ADD", "").split(",") if x.strip()}
    return "all" in a or name in a


def _line(cols, r):
    b = io.StringIO(); csv.writer(b, lineterminator="").writerow([r.get(c, "") for c in cols]); return b.getvalue()


def _old_rows(t):
    """the rows of a list's text: {key: (dict, [group lines above it])}, and its columns"""
    cols, out, pending = None, {}, []
    for line in t.split("\n"):
        if not line or line[0] == "#":
            continue
        if cols is None:
            cols = next(csv.reader([line])); continue
        if line[0] == "[":
            code = line[1:line.index("]")]
            pending = [g for g in pending if g[0] == "<" or ("-" in code and g[1:g.index("]")] == code.split("-")[0])] + [line]; continue
        if line[0] == "<":
            pending = [line]; continue
        if line[0] == "{":
            continue
        v = next(csv.reader([line]))
        out[key(cols, v)] = (dict(zip(cols, v)), list(pending))
    return out, cols or []


RIVER_AT = re.compile(r"^river:(.+)@(-?[\d.]+)_(-?[\d.]+)(~\d+)?$")


def placed(k):
    """a key that holds a place -- `at:Name|lon|lat`, a river's `river:Name@lon_lat` (no Wikidata item: its name at its
    mouth, which a rebuild may move by a hundredth of a degree, 2026-12-18: 33 rivers so) -> (name, lon, lat), else None"""
    if k.startswith("at:"):
        nm, lo, la = k[3:].rsplit("|", 2)
        return "at:" + nm, lo, la
    m = RIVER_AT.match(k)
    return ("river:" + m.group(1), m.group(2), m.group(3)) if m else None


def save(name, t):
    """a whole list (as one file) -> data/map/<name>.main.csv and .more.csv, each row where it is now -- the list's rows
    only (THE LIST IS THE SCOPE, above): a new one to the candidates, a missing one kept, the `keep` columns kept"""
    old_main, old_more = _parts(name)
    in_main, hand_main = _keys(old_main) if old_main else (set(), set())
    (a, ca), (b, cb) = _old_rows(old_main), _old_rows(old_more)
    scoped = bool(a or b) and not adding(name)
    old, old_cols = {**b, **a}, ca + [c for c in cb if c not in ca]   # (the list's rows now, main's and more's)
    after = {}                                            # (a row the tool did not find: kept after the list's row before it)
    by_name, claimed = collections.defaultdict(list), {}   # (a row known by its name and place: the list's of that name within
    for k_ in old:                                        #  AT_DEG of it -- a lake's label point moved by a rebuild is the same lake)
        pl = placed(k_)
        if pl:
            try: by_name[pl[0]].append((float(pl[1]), float(pl[2]), k_))
            except ValueError: pass
    # (2026-12-18: a river whose id changed KIND -- an item now where it was name@mouth, or the other way: Balak got
    #  Q1125242, Uaupés lost Q14290 -- is the old row of its name whose mouth is within AT_DEG, if the tool gives that
    #  old key to no row of its own)
    tool_keys, by_mouth = set(), collections.defaultdict(list)
    hc0 = None
    for line in t.split("\n"):
        if not line or line[0] in "#[<{":
            continue
        if hc0 is None:
            hc0 = next(csv.reader([line])); continue
        tool_keys.add(key(hc0, next(csv.reader([line]))))
    for k_, (r_, _) in old.items():
        if k_.startswith("river:") and k_ not in tool_keys:
            try: by_mouth[r_.get("name", "")].append((float(r_["mouth_lon"]), float(r_["mouth_lat"]), k_))
            except (KeyError, ValueError): pass
    def resolve(cols_, v_):
        k_ = key(cols_, v_)
        pl = placed(k_)
        if k_ not in old and k_.startswith("river:") and k_ not in claimed:
            r_ = dict(zip(cols_, v_))
            try:
                lo, la = float(r_["mouth_lon"]), float(r_["mouth_lat"])
                near = sorted((abs(x - lo) + abs(y - la), o) for x, y, o in by_mouth.get(r_.get("name", ""), ())
                              if abs(x - lo) <= AT_DEG and abs(y - la) <= AT_DEG and o not in claimed.values())
            except (KeyError, ValueError):
                near = []
            if near:
                claimed[k_] = near[0][1]
                return near[0][1]
        if k_ in old or not pl:
            return k_
        if k_ in claimed:
            return claimed[k_]
        nm, lo, la = pl
        try: lo, la = float(lo), float(la)
        except ValueError: return k_
        near = sorted((abs(x - lo) + abs(y - la), o) for x, y, o in by_name.get(nm, ()) if abs(x - lo) <= AT_DEG and abs(y - la) <= AT_DEG
                      and o not in claimed.values())
        if near:
            claimed[k_] = near[0][1]
            return near[0][1]
        return k_
    if scoped:
        found_keys, hc = set(), None
        for line in t.split("\n"):
            if not line or line[0] == "#" or (hc is not None and line[0] in "[<{"):
                continue
            if hc is None:
                hc = next(csv.reader([line])); continue
            found_keys.add(resolve(hc, next(csv.reader([line]))))
        prev = None
        for k in [*a, *b]:
            if k in found_keys:
                prev = k
            else:
                after.setdefault(prev, []).append(k)
    head, cols, out = [], None, {"main": [], "more": []}
    found, seen, cand, cand_groups = set(), set(), [], []
    pending = []                                          # (group lines not yet written: [(line, kind)])
    cur = {"main": [], "more": []}                         # (the group lines in effect in each file)
    def emit(part, line):
        same = 0                                          # (the groups above this row, from the first that file is not in already)
        while same < min(len(pending), len(cur[part])) and pending[same] == cur[part][same]:
            same += 1
        for g in pending[same:]:                          # (2026-12-12, the user's: an empty line before each country -- a group
            o = out[part]                                 #  line of the top: "[CZ] Czechia", "<gold>" -- after rows)
            if o and o[-1] and o[-1][0] not in "[<" and (g[0] == "<" or "-" not in g[1:g.index("]")]):
                o.append("")
            o.append(g)
        cur[part] = list(pending)
        out[part].append(line)
    keep_col = False
    def put_old(k):                                       # (a row of the list the tool did not find: as it was, under its groups)
        nonlocal pending
        r, groups = old[k]
        part = "main" if k in in_main else "more"
        found.add(k) if part == "main" else None
        pending = groups
        emit(part, _line(cols, r))
    for line in t.split("\n"):
        if cols is None:
            head.append(line)
            if line and line[0] != "#":
                cols = next(csv.reader([line]))
                if "keep" in old_cols and "keep" not in cols:  # (the hand column: kept, last)
                    cols = cols + ["keep"]; head[-1] = _line(cols, {c: c for c in cols})
                keep_col = "keep" in cols
            continue
        if not line:
            continue
        if line[0] == "[":                                # (a state's line keeps its country's above it: "[US]", "[US-CA]")
            code = line[1:line.index("]")]
            pending = [g for g in pending if g[0] == "<" or ("-" in code and g[1:g.index("]")] == code.split("-")[0])] + [line]; continue
        if line[0] == "<":
            pending = [line]; continue
        if line[0] == "{":
            part = "main" if line[:line.index("}") + 1] in hand_main else "more"
            emit(part, line); continue
        v = next(csv.reader([line]))
        k = resolve(cols, v)
        seen.add(k)
        if scoped and k not in old:                       # (not in the list: a candidate, not a row)
            cand.append(line); cand_groups.append(list(pending)); continue
        if keep_col:
            r, o = dict(zip(cols, v)), old.get(k, ({}, []))[0]
            r["keep"] = o.get("keep", r.get("keep", ""))
            for c in r["keep"].split():
                if c == "name" and c in o:                # (the hand's name, the tool's "- " and [bracket] round it)
                    m = DECOR.match(r["name"]); r["name"] = (m.group(1) or "") + core(o["name"]) + (m.group(3) or "")
                elif c in o:
                    r[c] = o[c]
            line = _line(cols, r)
        part = "main" if k in in_main else "more"
        found.add(k) if part == "main" else None
        emit(part, line)
        here = pending
        for j in after.get(k, []):                        # (the list's rows after it that the tool did not find)
            put_old(j)
        pending = here
    kept = [k for k in old if k not in seen] if scoped else []
    for j in after.get(None, []):                         # (those before any found row: at the end)
        put_old(j)
    if kept:
        print(f"{name}: {len(kept)} of its rows not found by the tool, kept as they were:", ", ".join(f"{old[k][0].get('name', '')} ({k})" for k in kept[:12]), file=sys.stderr)
    lost = in_main - found
    if lost:
        print(f"{name}.main.csv: {len(lost)} of its rows no longer in the list (gone or renamed at the source):", ", ".join(sorted(lost)[:12]), file=sys.stderr)
    cpath = os.path.join(CANDIDATES, name + ".csv")
    if cand:
        os.makedirs(CANDIDATES, exist_ok=True)
        body, last = [f"# generated/map/candidates/{name}.csv -- rows the tool found that data/map/{name}.*.csv has not: NOT in the map.",
                      f"# Look them over; to take them all, run the tool again with LISTS_ADD={name}; to take some, copy their lines into the list.",
                      _line(cols, {c: c for c in cols})], []
        for line, g in zip(cand, cand_groups):
            if g != last:
                body.extend(g); last = g
            body.append(line)
        body = body[:2] + _reorder(body[2:], cols, id_last(cols))
        open(cpath, "w", encoding="utf-8", newline="").write("\n".join(body) + "\n")
        print(f"{name}: {len(cand)} rows found that the list has not -> generated/map/candidates/{name}.csv (not added)", file=sys.stderr)
    elif os.path.exists(cpath):
        os.remove(cpath)
    comments = [h for h in head if h.startswith("#") and h != MAIN_NOTE.rstrip("\n")]   # (a text read from both files: main's head)
    to = id_last(cols)
    header = [_line(to, {c: c for c in to}) for h in head if h and not h.startswith("#")]
    out = {part: _reorder(lines, cols, to) for part, lines in out.items()}
    for part in ("main", "more"):
        note = [MAIN_NOTE.rstrip("\n")] if part == "main" else []
        gap = [""] if out[part] and out[part][0] and out[part][0][0] in "[<" else []   # (and one under the header, before the first)
        own = lambda c: c.replace(f"data/map/{name}.csv", f"data/map/{name}.{part}.csv").replace(f"data/map/{name}.main.csv", f"data/map/{name}.{part}.csv").replace(f"data/map/{name}.more.csv", f"data/map/{name}.{part}.csv")
        body = "\n".join([*(own(c) for c in comments), *note, *header, *gap, *out[part]]) + "\n"
        tmp = path(name, part) + ".new"
        open(tmp, "w", encoding="utf-8", newline="").write(body)
        os.replace(tmp, path(name, part))
    old_file = os.path.join(DIR, name + ".csv")
    if os.path.exists(old_file):
        os.remove(old_file)
    return len(found), sum(1 for l in out["more"] if l and l[0] not in "[<{")


def rows(name):
    """the merged list as CSV dicts (group lines: `_group` of the rows under them)"""
    cols, out, group = None, [], ""
    for line in text(name).split("\n"):
        if not line or line[0] == "#":
            continue
        if cols is None:
            cols = next(csv.reader([line])); continue
        if line[0] in "[<":
            group = line[1:line.index("]" if line[0] == "[" else ">")]; continue
        if line[0] == "{":
            continue
        r = dict(zip(cols, next(csv.reader([line]))))
        r["_group"] = group
        out.append(r)
    return out


def short(v, digits=2):
    """a measure to two significant digits, as written: 6650 -> 6.7k, 2149179 -> 2.1M, 892.9 -> 890, 46 -> 46, 0.73 -> 0.73"""
    if v in (None, ""):
        return ""
    v = float(v)
    if v == 0:
        return "0"
    from math import floor, log10
    e = floor(log10(abs(v))) - digits + 1
    r = floor(abs(v) / 10 ** e + 0.5) * 10 ** e * (1 if v > 0 else -1)   # (halves up: 6,650 -> 6.7k, not Python's even 6.6k)
    for div, unit in ((1e6, "M"), (1e3, "k")):
        if abs(r) >= div:
            s = f"{r / div:.{max(0, digits - 1 - floor(log10(abs(r / div))))}f}"
            return s.rstrip("0").rstrip(".") + unit if "." in s else s + unit
    s = f"{r:.{max(0, -e)}f}"
    return s.rstrip("0").rstrip(".") if "." in s else s


def long(s):
    """back: '6.7k' -> 6700.0, '2.1M' -> 2100000.0, '' -> None"""
    s = (s or "").strip()
    if not s:
        return None
    m = {"M": 1e6, "k": 1e3}.get(s[-1])
    return float(s[:-1]) * m if m else float(s)


if __name__ == "__main__":                              # (python3 code/tools/map/lists.py split NAME...: an old single file into the two)
    if sys.argv[1:2] == ["split"]:
        for n in sys.argv[2:] or NAMES:
            if os.path.exists(os.path.join(DIR, n + ".csv")):
                print(n, save(n, open(os.path.join(DIR, n + ".csv"), encoding="utf-8").read()))
    elif sys.argv[1:2] == ["test"]:
        for v, w in [(6650, "6.7k"), (2149179, "2.1M"), (892.9, "890"), (46, "46"), (0.734, "0.73"), (999.6, "1k"), (99950, "100k"),
                     (1375, "1.4k"), (12985, "13k"), (143992933, "140M"), (5, "5"), (14.6, "15")]:
            assert short(v) == w, (v, short(v), w)
        print("ok")
