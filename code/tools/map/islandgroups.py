"""THE ISLANDS BY SEA (2026-12-19, the user's: "instead of countries group islands by seas (in which they are or border
they define -- e.g. Mediterranean or Caribbean, using large seas preferably and keeping close islands together such as
Caribbean), or by continent for fjords / chains close along coast (such as Patagonian)").

data/map/islands.<main|more>.csv's group lines are `<Mediterranean Sea>`, `<South America>`, `<Pacific Ocean>`:

  - the SEA an island is in or on the shore of -- a row of data/map/seas.*.csv that is no ocean -- taken at its largest:
    a sea's `part_of` (else GROUP_SEA's) followed up to the last that is no ocean (the Tyrrhenian Sea's island:
    <Mediterranean Sea>); of
    several, the largest (Cuba: the Caribbean, not the Gulf of Mexico); a sea counts when it is SEA_KM2 or more, its parts
    with it (area_all_km2) -- a fjord, a sound, a small bay on their own are not;
  - else the nearest such sea REACH_DEG or nearer (Funen, in the Belts: <Baltic Sea>);
  - else, an island NEAR_DEG or nearer a continent's mainland: the CONTINENT (the fjords' and the coast's chains:
    Chile's islands, <South America>);
  - else the OCEAN it is in (<Pacific Ocean>: Hawaii);
  - an archipelago's islands all in ONE group, the one of most of them (its row and them together: "- Isabela
    Island [Galapagos Islands]" under its archipelago); and an island in an ocean by islands of a sea's group -- CLOSE_DEG
    or nearer -- is in theirs (the Bahamas by the Antilles: the Caribbean's), so close islands stay together; an
    archipelago wider than ONE_DEG (the Canadian Arctic's) its islands by sea, its row in the group of most of them.

The groups by name; in each, the rows the largest first, an archipelago's islands right under it.

SUPER-ARCHIPELAGOS, `{Patagonian Archipelago} Wellington Archipelago; Chiloé Archipelago; Guaitecas Archipelago` -- a hand
line, as the cities' conurbations: the archipelagos (rows of the list, of any group) it is made of; a row of the same
name (with its own islands under it) may be there too. The tool keeps the line in its group (code/tools/map/lists.py);
tests/map/listcheck.py says when a member is no row.

    local/venv/bin/python code/tools/map/islandgroups.py      # the lists' groups again, from generated/map/world.txt (no rebuild)
"""
import collections, csv, io, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lists

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
SEA_KM2 = 50_000      # (a sea this large or more, with its parts, names a group: the Adriatic's parts no, the Baltic yes)
TOUCH_DEG = 0.05      # (an island this near a sea's outline borders it)
REACH_DEG = 0.5      # (an island no sea borders: the nearest sea this near, when there is one -- Funen by the Baltic)
NEAR_DEG = 0.5       # (an island no sea takes, this near a continent's mainland: the continent's)
CLOSE_DEG = 1.5       # (an island in an ocean this near islands of a sea's group: that group)
# (a sea whose `part_of` is none, part of a larger one for the islands' groups only -- "large seas preferably"; the
#  seas' list itself keeps its own parents)
GROUP_SEA = {"Adriatic Sea": "Mediterranean Sea", "Aegean Sea": "Mediterranean Sea", "Gulf of Bothnia": "Baltic Sea",
             "Bo Hai": "Yellow Sea", "Korea Strait": "Sea of Japan", "Taiwan Strait": "South China Sea",
             "Luzon Strait": "South China Sea", "Gulf of Tonkin": "South China Sea", "Gulf of Thailand": "South China Sea",
             "White Sea": "Barents Sea", "Gulf of Ob": "Kara Sea", "Shelikhova Gulf": "Sea of Okhotsk",
             "Bristol Bay": "Bering Sea", "James Bay": "Hudson Bay", "Foxe Basin": "Hudson Bay", "Hudson Strait": "Hudson Bay",
             "Bass Strait": "Tasman Sea", "McMurdo Sound": "Ross Sea", "Viscount Melville Sound": "The North Western Passages",
             "Amundsen Gulf": "The North Western Passages", "Gulf of Boothia": "The North Western Passages",
             "Straits of Florida": "Caribbean Sea", "Kattegat": "Baltic Sea", "Øresund": "Baltic Sea", "Skagerrak": "North Sea", "Makassar Strait": "Celebes Sea", "Gulf of Tomini": "Celebes Sea"}
# (a passage between a continent and the ocean names no group: its islands the continent's -- Tierra del Fuego <South America>)
NO_GROUP = {"Drake Passage", "Bransfield Strait"}
ONE_DEG = 8.0         # (an archipelago this wide or less (a degree of latitude's length), its islands in one group; a larger -- the Canadian Arctic's -- by sea)
DECOR = re.compile(r"^(-\s+)?(.*?)(?:\s*\[([^\]]*)\])?$")


def seas():
    """[(name, kind, top, area_all, shapes)] of data/map/seas.*.csv: `top` the largest sea it is part of that is no ocean"""
    rs = lists.rows("seas")
    by = {r["name"]: r for r in rs}
    size = lambda r: lists.long(r.get("area_all_km2") or r.get("area_km2")) or 0
    out = []
    for r in rs:
        top, seen = r, {r["name"]}
        while True:
            p = by.get(top.get("part_of") or GROUP_SEA.get(top["name"], ""))
            if p is None or p["kind"] == "ocean" or p["name"] in seen:
                break
            seen.add(p["name"]); top = p
        out.append((r["name"], r["kind"], top["name"] if r["kind"] != "ocean" else r["name"], size(top), r.get("shapes") or ""))
    return out


def groups(rows, name_of, shapes_of, area_of, up, geom, continent_at, mainland):
    """rows (any kind; `up`: {id(row): its archipelago's row}) -> {id(row): group name}
    geom: "areas 12" -> a shapely geometry (or None); continent_at(lon, lat) -> its continent; mainland: the continents' shape"""
    import shapely
    S = seas()
    sea_G, sea_top, sea_size, oceans = [], [], [], []
    for name, kind, top, size, shapes in S:
        gs = [geom(s) for s in shapes.split("|") if s]
        gs = [shapely.make_valid(g) for g in gs if g is not None and not g.is_empty]
        if not gs:
            continue
        G = shapely.union_all(gs) if len(gs) > 1 else gs[0]
        sea_G.append(G); sea_top.append(top); sea_size.append(0 if top in NO_GROUP else size); oceans.append(kind == "ocean")
    tree = shapely.STRtree(sea_G)
    shapely.prepare(mainland)
    out, place = {}, {}
    def shape_of(r):
        gs = [geom(s) for s in (shapes_of(r) or "").split("|") if s]
        gs = [g for g in gs if g is not None and not g.is_empty]
        try:                                           # (only its parts by its name's place: Indonesia's Flores, Q148440, has
            at = shapely.Point(*place_of(r))           #  the Azores' Flores as a part too -- generated/map/world.txt islands 12298)
            gs = [g for g in gs if g.distance(at) <= 2 * ONE_DEG] or gs
        except (TypeError, ValueError):
            pass
        return shapely.union_all([shapely.make_valid(g) for g in gs]) if gs else None
    for r in rows:
        G = shape_of(r)
        if G is None:
            continue
        place[id(r)] = G
        hits = tree.query(G.buffer(TOUCH_DEG), predicate="intersects")
        best = [(sea_size[i], sea_top[i]) for i in hits if not oceans[i] and sea_size[i] >= SEA_KM2]
        if best:
            out[id(r)] = max(best)[1]; continue
        reach = [(G.distance(sea_G[i]), sea_top[i]) for i in tree.query(G.buffer(REACH_DEG), predicate="intersects")
                 if not oceans[i] and sea_size[i] >= SEA_KM2]
        if reach:
            out[id(r)] = min(reach)[1]; continue
        p = G.representative_point()
        if mainland.distance(G) <= NEAR_DEG:
            out[id(r)] = continent_at(p.x, p.y) or "no continent"; continue
        ocean = [sea_top[i] for i in hits if oceans[i]]
        if not ocean:
            near = tree.query_nearest(p)
            ocean = [sea_top[i] for i in near if oceans[i]] or [sea_top[i] for i in near]
        out[id(r)] = "~" + (ocean[0] if ocean else "no sea")       # ("~": an ocean's, for now -- see below)
    # (an island in an ocean by islands of a sea's group: theirs -- the nearest such, CLOSE_DEG or nearer, again
    #  until none moves: the Bahamas by Cuba)
    for _ in range(20):
        fixed = [i for i in place if not out.get(i, "~").startswith("~")]
        if not fixed:
            break
        ft = shapely.STRtree([place[i] for i in fixed])
        moved = 0
        for i in list(place):
            if not out.get(i, "").startswith("~"):
                continue
            j = ft.query_nearest(place[i], max_distance=CLOSE_DEG)
            if len(j):
                out[i] = out[fixed[j[0]]]; moved += 1
        if not moved:
            break
    out = {i: g.lstrip("~") for i, g in out.items()}
    # (an archipelago's islands in one group: that of most of them, of as many the larger; its own row the same)
    by = {id(r): r for r in rows}
    members = collections.defaultdict(list)
    for r in rows:
        if id(r) in up:
            members[id(up[id(r)])].append(r)
    for a, ms in members.items():
        pts = [place[id(m)].centroid for m in ms if id(m) in place]
        wide = lambda: (max(p.x for p in pts) - min(p.x for p in pts)) * np.cos(np.radians(sum(p.y for p in pts) / len(pts)))
        if pts and (wide() > ONE_DEG or max(p.y for p in pts) - min(p.y for p in pts) > ONE_DEG):
            w = collections.Counter(out[id(m)] for m in ms if id(m) in out)     # (too wide: its islands by sea, its row with most)
            if w: out[a] = w.most_common(1)[0][0]
            continue
        w = collections.Counter()
        for m in ms + [by[a]]:
            if id(m) in out:
                w[out[id(m)]] += 1 + (area_of(m) or 0) * 1e-9
        if w:
            g = w.most_common(1)[0][0]
            for m in ms + [by[a]]:
                out[id(m)] = g
    for r in rows:                                     # (a row of no shape, no archipelago's: the continent where its name goes)
        if id(r) not in out:
            try:
                out[id(r)] = continent_at(*place_of(r)) or "no continent"
            except (TypeError, ValueError):
                out[id(r)] = "no continent"
    return out


place_of = None    # (set by the caller: row -> (lon, lat))


def hand_lines(name="islands"):
    """the list's hand lines, `{X} a; b`, with the group line above each: [(group, line)]"""
    out, group = [], ""
    for line in lists.text(name).split("\n"):
        if line[:1] == "<" and ">" in line:
            group = line[1:line.index(">")]
        elif line[:1] == "[" and "]" in line:
            group = line[1:].split("]")[0]
        elif line[:1] == "{":
            out.append((group, line))
    return out


def write(w, out, rs, ni, group_of, up, in_main, row, hand=()):
    """the rows by group onto csv writer `w` (its file `out`): `<group>`, the rows in their order, an archipelago's islands
    right under it (of its group and file), else with its name after them; the hand lines at their group's end"""
    by_g = collections.defaultdict(list)
    for r in rs:
        by_g[group_of[id(r)]].append(r)
    hand_by = collections.defaultdict(list)
    for g, line in hand:
        hand_by[g if g in by_g else ""].append(line)
    names = sorted(by_g, key=lambda g: (g.startswith("no "), g.lower()))
    for g in names:
        grs = by_g[g]
        out.write(f"<{g}>\n")
        here = {id(r) for r in grs}
        under = collections.defaultdict(list)
        sub = lambda r: up.get(id(r)) is not None and id(up[id(r)]) in here and in_main[id(up[id(r)])] == in_main[id(r)]
        for r in grs:
            if sub(r):
                under[id(up[id(r)])].append(r)
        for r in grs:
            if sub(r):
                continue
            b = up.get(id(r))
            w.writerow(row(r, r[ni] + (f" [{b[ni]}]" if b is not None else "")))
            for u in under[id(r)]:
                w.writerow(row(u, f"- {u[ni]} [{r[ni]}]"))
        for line in hand_by.pop(g, []):
            out.write(line + "\n")
    for line in hand_by.pop("", []):                   # (a hand line whose group is gone: at the end, in the last group)
        out.write(line + "\n")


def from_world_txt():
    """{"areas 12": shapely geometry} of generated/map/world.txt's @areas and @islands, and the continents' shape"""
    import shapely, small
    grid, arcs, sections = small.read(os.path.join(ROOT, "generated/map/world.txt"))
    sc, x0, y0 = grid
    def ring(idx):
        pts = [(arcs[a] if a >= 0 else arcs[~a][::-1])[(1 if k else 0):] for k, a in enumerate(idx)]
        return np.vstack(pts) * sc + (x0, y0)
    def poly(text):
        ps = []
        for p in filter(None, text.split("|")):
            rings = [ring([int(a) for a in r.split()]) for r in p.split(";") if r.strip()]
            if rings and len(rings[0]) >= 4:
                ps.append(shapely.Polygon(rings[0], [h for h in rings[1:] if len(h) >= 4]))
        return shapely.MultiPolygon(ps) if ps else None
    geoms, mainland = {}, []
    for h, rows in sections:
        if h[0] not in ("areas", "islands", "continents"):
            continue
        col = rows[0].index("arcs")
        for ri, r in enumerate(rows[1:]):
            G = poly(r[col])
            if h[0] == "continents":
                if G is not None: mainland.append(shapely.make_valid(G))
            else:
                geoms[f"{h[0]} {ri}"] = G
    return geoms, shapely.simplify(shapely.union_all(mainland), 0.02)


def regroup():
    """the islands' lists grouped again (THE LIST IS THE SCOPE: the same rows, only their groups and order)"""
    import lite
    t = lists.text("islands")
    lines = t.split("\n")
    head = [l for l in lines if l.startswith("#")]
    body = lists._body(t)
    cols = next(csv.reader([next(l for l in lines if l and l[0] != "#")]))
    ix = {c: k for k, c in enumerate(cols)}
    rs = []
    for line in body:
        if not line or line[0] in "[<{":
            continue
        v = next(csv.reader([line]))
        m = DECOR.match(v[ix["name"]])
        rs.append((v, m.group(2), m.group(3), bool(m.group(1))))
    by_name = {}
    for v, n, b, child in rs:
        by_name.setdefault(n, v)
    up = {}
    for v, n, b, child in rs:
        if b and b in by_name and by_name[b] is not v:
            up[id(v)] = by_name[b]
    rows = [v for v, *_ in rs]
    for v, n, *_ in rs:
        v[ix["name"]] = n
    geoms, mainland = from_world_txt()
    global place_of
    place_of = lambda r: (float(r[ix["lon"]]), float(r[ix["lat"]]))
    area = lambda r: lists.long(r[ix["area_km2"]]) or 0
    g = groups(rows, lambda r: r[ix["name"]], lambda r: r[ix["shapes"]], area, up, geoms.get, lite.continent_at(), mainland)
    main_keys = lists._keys(lists.texts("islands")[0])[0]
    in_main = {id(r): lists.key(cols, r) in main_keys for r in rows}
    out = io.StringIO()
    head = [h for h in head if h != lists.MAIN_NOTE.rstrip("\n")]
    if not any(h.startswith("# <") for h in head):                # (the groups' note: lite.py ISLANDS_NOTE)
        at = next((k + 1 for k, h in enumerate(head) if h.startswith("# shapes:")), len(head))
        head[at:at] = lite.ISLANDS_NOTE.rstrip("\n").split("\n")
    out.write("\n".join(head) + "\n")
    w = csv.writer(out, lineterminator="\n")
    w.writerow(cols)
    write(w, out, rows, ix["name"], g, up, in_main, lambda r, name: [name if k == ix["name"] else x for k, x in enumerate(r)], hand_lines())
    lists.save("islands", out.getvalue())
    c = collections.Counter(g.values())
    print(f"islands: {len(rows):,} rows in {len(c)} groups --", ", ".join(f"{k} {n}" for k, n in c.most_common()), flush=True)


if __name__ == "__main__":
    regroup()
