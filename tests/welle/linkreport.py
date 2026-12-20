"""linkreport.py -- the notes against the map: for each map item, the note lines that name it and how many of them link
to it (docs/data-structure.md, step 8). Reads only.

    local/venv/bin/python tests/welle/linkreport.py [--all] [--item NAME]

Items: the places links.py links to (generated/welle/links.json `places`) and the rows of the map's main lists. A line
"names" an item when the item's name stands in it as a whole word (case kept: `Nile`, not `nile`); a line "links" to it
when links.json gives that line the item. Only the files links.py reads for places (its PLACE_FILES) count; the
naming lines elsewhere are a total of their own. Prints the items with the most unlinked naming lines first -- where links.py
misses, or where a name means something else (`Georgia`, `Jordan`) -- and the totals.
"""
import json, os, re, sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "code", "tools"))
import data    # noqa: E402
sys.path.insert(0, os.path.join(ROOT, "code", "tools", "welle"))
from links import PLACE_FILES, HEADERS_ONLY   # noqa: E402  (the files links.py looks for places in)

MAIN = ["rivers", "lakes", "seas", "islands", "ranges", "deserts", "peninsulas", "cities", "monuments", "natural_points"]


def load():
    g = os.path.join(ROOT, "generated", "welle")
    N = json.load(open(os.path.join(g, "notes.json")))
    L = json.load(open(os.path.join(g, "links.json")))
    return N, L


def items(L):
    """name -> a key: links.json's places, then the main lists' rows by their Wikidata item (p:Q...)"""
    out = {}
    for k, v in L["places"].items():
        out.setdefault(v[0], set()).add(k)
    for n in MAIN:
        for r in data.rows(n):
            if r["main"] and r.get("name") and len(r["name"]) > 3:
                out.setdefault(r["name"], set()).add(f"p:{r['wikidata']}" if r.get("wikidata") else f"{n}:{r['name']}")
    return out


def main():
    full = "--all" in sys.argv
    only = sys.argv[sys.argv.index("--item") + 1] if "--item" in sys.argv else None
    N, L = load()
    linked = defaultdict(set)                       # (a key -> the lines linked to it, "file:line")
    for at, v in L["lines"].items():
        for k in ([v["place"]] if "place" in v else []) + list(v.get("places", [])):
            linked[k].add(at)
    names = items(L)
    if only:
        names = {only: names.get(only, set())}
    placey = {fi for fi, f in enumerate(N["files"]) if PLACE_FILES.match(f["id"]) or HEADERS_ONLY.match(f["id"])}
    text = [(f"{fi}:{li}", ln[1]) for fi, f in enumerate(N["files"]) for li, ln in enumerate(f["lines"]) if ln[1]]
    rows, tot_named, tot_linked, out_tot = [], 0, 0, [0]
    # (one pass over the lines per name is 30k x 5k: instead the words of each line, then a name's first word)
    by_word = defaultdict(list)
    for at, t in text:
        for w in set(re.findall(r"[^\W\d_][\w'-]*", t)):
            by_word[w].append((at, t))
    lower = defaultdict(int)                        # (how often a word stands in lower case: `first`, `temple`)
    for at, t in text:
        for w in re.findall(r"\b[a-z][\w'-]*", t):
            lower[w] += 1
    every = list(names)
    supers = defaultdict(list)                      # (the longer names a name is part of: Zealand in New Zealand)
    for nm in every:
        for o in every:
            if o != nm and nm in o:
                supers[nm].append(re.compile(r"(?<![\w-])" + re.escape(o) + r"(?![\w-])"))
    def stands(nm, pat, t):
        """the name in the line, not as part of a longer name there"""
        for m in pat.finditer(t):
            if not any(sp.start() <= m.start() and m.end() <= sp.end() for p_ in supers[nm] for sp in p_.finditer(t)):
                return True
        return False
    for nm, keys in names.items():
        first = re.findall(r"[^\W\d_][\w'-]*", nm)
        if not first:
            continue
        pat = re.compile(r"(?<![\w-])" + re.escape(nm) + r"(?![\w-])")
        named = {at for at, t in by_word.get(first[0], ()) if stands(nm, pat, t)}
        if " " not in nm and lower[nm.lower()] >= len(named):
            continue                                # (a word first: `First`, `Temple` -- not counted)
        if not named:
            continue
        got = set().union(*(linked[k] for k in keys)) if keys else set()
        outside = {a for a in named if int(a.split(":")[0]) not in placey}   # (in files links.py leaves alone)
        named -= outside; out_tot[0] += len(outside)
        if not named:
            continue
        hit = named & got
        tot_named += len(named); tot_linked += len(hit)
        rows.append((len(named) - len(hit), nm, len(hit), len(named), sorted(named - got)[:3]))
    rows.sort(key=lambda r: (-r[0], r[1]))
    print(f"{len(rows)} items named in the notes: {tot_linked:,} of {tot_named:,} naming lines link to them "
          f"({100 * tot_linked // max(tot_named, 1)} %), in the files links.py reads for places; "
          f"{out_tot[0]:,} more naming lines in the other files (economy/person, ...: not read for places, by design)")
    files = [f["id"] for f in N["files"]]
    for miss, nm, hit, n, ex in (rows if full or only else rows[:25]):
        where = ", ".join(f"{files[int(a.split(':')[0])]}:{int(a.split(':')[1]) + 1}" for a in ex)
        print(f"  {nm:28} {hit:4} of {n:4} linked   e.g. {where}")


if __name__ == "__main__":
    main()
