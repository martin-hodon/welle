# Map rebuild -- 2026-12-10: the plan

What the rebuild is to change, why, and how -- written before any long step was run. The current pipeline is in
`docs/map.md` (Building); this is what changes in it.

## What was asked

1. **Rivers' facts in a file of their own** -- `rivers.csv` beside the lines in `rivers.txt`: English and other names,
   length, and where the river ends -- one point, and the name of the river, lake, sea or ocean it flows into (only its
   final mouth). The lines file keeps only lines.
2. **Mouths in every shore.** A river's mouth is a point of the coast or lake shore it reaches, in every copy (full, the
   light file, small, xsmall), so a river always meets its water exactly.
3. **Lakes a river flows through are its children**: choosing the river chooses them too.
4. **Two significant digits, k and M**, for every measured length and area: a river's 6,650 km is `6.7k`, Greenland's
   2,149,179 km² `2.1M`.
5. **Shores keep their extremes.** Thinning a line keeps the point that stands out most -- a spit's tip, both sides of a
   long thin strip -- and a point may move within its grid cell to keep its shape, rather than a strip collapsing.
6. **Borders reuse natural lines.** A border that follows the coast or a river is that line; only where no natural line
   runs is a border a line of its own -- with points chosen so that a city near a border stays on its own side.
7. **Every list in two files, `main` and `more`**, of one format: all rows start in `more`; the user moves the most
   important to `main` by hand. The page reads `main` first (drawn at once), then `more`; search and everything else use
   both. Every tool that rewrites a list keeps each row in the file it is in.
8. **Think first**: prevent the known faults instead of mending them afterwards.

## The faults so far, and their causes

| fault (mended after the fact) | cause | prevented by |
|---|---|---|
| rivers crossing each other or the coast (3,226 pairs, mended by `lite.py`/`small.py` untangle, 2026-12-09) | each line simplified on its own: two lines 300 m apart may cross once thinned | **simplify together**: after thinning, a segment that crosses another line gets back the points it had (as `coast.py` and `topology.py` already do) -- in `lite.py` and in `small.py` |
| a river stopping just short of the sea or a lake in the small copies | its last point snapped apart from the shore's | the mouth is a **fixed vertex** of both lines in every copy (item 2) |
| a spit or strip lost or drawn as a line (Hel, Curonian Spit, Arabat Spit -- seen in `small/`, `xsmall/`) | each point snapped to its own grid node: the two sides of a strip narrower than a cell fall on the same nodes, and the zero-width spike is then cut (`small.py` clean) | **snap keeping the turn**: a point goes to the node of its cell that keeps its turn the way it was (left stays left), so a strip keeps at least a cell's width; and **tips kept**: a point whose neighbours both lie the same way (a turn sharper than 90°) stays while it stands out by more than the grid |
| the polygon inside-out floods at some rotations (2026-11-28, -11-29, -12-03), mended by `small.py` mend/joints | zero-width spikes and bow ties made by snapping | the same: no spike of no width is made in the first place; `mend` stays as the last guard |
| a border drawn as a second line beside a river (the Danube, the Oder, the Rhine) | borders are Overture's lines, rivers OSM's: two lines for one | **borders onto rivers** (item 6) |
| a city on the wrong side of a simplified border (Komárno/Komárom, Frankfurt (Oder)/Słubice at small sizes) | a border thinned without regard to what lies beside it | the border's own points are **kept round each city near it**, and checked |

## How

### Lists: main and more (item 7)

- Files: `data/map/<list>.main.csv` and `data/map/<list>.more.csv` for cities, monuments, natural_points, airports,
  events, mines, dams, islands, ranges, deserts, peninsulas, areas, lakes and rivers. Same comments, header and grouping
  (`[XX] Country`, `{conurbation}` lines) in both. The old single file goes.
- A row's KEY (what says it is the same row after a rebuild): its `wikidata`, else its `osm`, else its river id, else its name and
  place. `code/tools/map/lists.py`: `read(list)` gives both files' text; `write(list, rows, render, key)` puts every row whose key
  is in the present `main` file there, the rest in `more`, and says how many of `main`'s keys were not found (a row gone
  or renamed in the source). Hand lines (`{...}`) stay in the file they are in.
- The page (`code/js/map/data.js`): each list fetched as its two files; `main` parsed and drawn at once, the two merged when
  `more` comes -- the points' tree and the search index are built from the merged rows only.
  An order within a group (a mine's `rank` in its country) counts `main`'s rows first.

### Rivers and lakes: their own files (items 1, 3, 4)

- `rivers.txt`: `@rivers` rows are only the river's id and its arcs (and `@rivers.pieces` the same). `rivers.<main|more>.csv`:
  `river,name,names_local,length_km,drawn_km,lvl,width_m,width_max_m,wikidata,wikipedias,mouth_lon,mouth_lat,mouth,mouth_kind,mouth_id,lakes`
  -- `length_km` Wikidata's (else the drawn), `drawn_km` what the map draws (the zoom it shows from), `mouth_kind` one of
  river, lake, sea, ocean, inland; `mouth_id` the Wikidata item or river id; `lakes` the lakes it flows through (their rows
  in `world.txt` `@lakes`, as `shapes`).
- `lakes.<main|more>.csv`: `name,kind,area_km2,countries,lon,lat,name_local,wikidata,shapes`; `world.txt` `@lakes` only shapes.
- Where a river ends (`code/tools/map/riverlevels.py`): the downstream end of its longest line. On a river's line: that river.
  On a lake shore: that lake. On the coast: the smallest named water area of the map (`@areas`, mask water -- a gulf
  before its sea before its ocean) that holds a point just off the coast there; kind `ocean` when that is an ocean.
  Otherwise inland. Wikidata's `P403` (mouth of the watercourse; cached) names it where the map has no name there.
- Lakes it flows through: every lake whose shore holds two ends of the river's lines (cut at the shore by `rivernet.py`
  through_lakes), or that one of its lines crosses (a reservoir) -- not the one it ends in.
- Numbers: one helper each side (`short()` in Python, `long()` in JS, as the cities' populations already are):
  2 significant digits, `k` from 1,000, `M` from 1,000,000: lengths and widths of rivers, areas of lakes, islands,
  areas, ranges, deserts, peninsulas, and countries' and states' `area_km2` and `density`.

### Mouths (item 2)

`rivernet.py` already puts each mouth into the coast's line of the full file. Now: into a lake's shore too, and both lines
keep that point as FIXED in `lite.py` and `small.py` (a fixed point is never dropped or moved off the other line's).
`mapcheck.py` checks every river's mouth is one point of both in every copy.

### Thinning that keeps shape (item 5)

- (2026-12-10, the user's, replaced Visvalingam-Whyatt) `thin.rank`: discrete curve evolution on the globe, each point
  ranked by the detail at which it goes (its relevance -- turn times arms -- or, more, the error its going makes); the
  light files the cut at 0.5 km, the small copies at 5 and 25 km: one ranking. Fixed: line ends, every ring's and
  line's four extremes (closed arcs start at the westmost), mouths, river crossings of lake shores and borders (put into
  both lines), the border point nearest every city within 15 km; and `guard`: a point stays while its going would put a
  city on the line's other side. A tip ranks high by itself (its turn is sharp).
- `small.py`: points snapped keeping their turn (each to the corner of its cell that leaves the turn at its neighbours the
  way it was, the nearest such); a strip keeps a cell's width; no step straight back is made, so none need be cut.

### Lines that do not cross (prevention, not mending)

What was found first (2026-12-10): the topology's fine lines cross twice in all; ROUNDING them to the 1/400° grid made
5,006 crossings (3,742 a line over itself in narrow inlets). `write.py` now rounds with `thin.unsnap`: a point at a
crossing goes to another corner of its cell, or is left out, the first change whose new segments cross nothing -- 31
left (of the data itself). Then thinning:

One rule for every copy: thin, then find the crossings between the thinned lines (an R-tree of segments, all layers of
one file together -- coast, lakes, borders, rivers), and give the segments at each crossing their points back (the full
file's for `lite.py`, the light file's for `small.py`); again until none crosses. Lines that meet at a junction are not
crossings. `lite.py`'s and `small.py`'s untangle and cut-short mends then find nothing and stay only as guards.

### Borders on rivers and the coast (item 6)

A new stage, `code/tools/map/borders.py`, after `rivernet.py` (it needs the rivers' final lines): for each border arc of
`world.topo.json`, the stretches whose points all lie within `ON_RIVER_KM` (0.6 km, or half the river's width and
0.3 km, the more) of one river's line, for `MIN_ON_KM` (3 km) or more, are replaced by that river's own points between
where the stretch starts and ends -- the arc's ends (its junctions) stay where they are. A replacement that would cross
another line is not made. Then the border and the river are one line point for point, and `lite.py` writes the river's
stretch as the world's (`rivers.txt` "uses world", as `bio.txt` does), so they stay one line in every copy.

Cities: every city within `CITY_KM` (10 km) of a border -- its country's and, where the map has states, its state's --
fixes the border's points within `KEEP_KM` (3 km) of it, in `lite.py` and `small.py`; `mapcheck.py` checks each such city
lies in its own country (and state) in every copy, and the thinning gives back points till it does.

### Checks: `tests/map/mapcheck.py`

Run after `small.py`, for each copy: crossings between lines; mouths shared; cities on their side; polygons as d3 reads
them (no area over half the globe); spikes of no width; every list's main/more keys unique and the merged list equal to
what the tool wrote.

## As built (2026-12-10)

- `code/tools/map/thin.py`: keep_points (tip rule), snap (turn-keeping), unsnap (write.py's rounding), uncross, near_points.
- `write.py` quantize: unsnap. `lite.py`: thin.keep_points; world's lines uncrossed with the rivers taking part, the
  rivers' then with the world's frozen; border points within `CITY_KEEP_KM` (3 km) of a city fixed; `rivers` in SHARE.
- `borders.py`: dry run -- 1,157 river ends tied into lake shores, 3,674 border stretches (110,000 km) onto rivers;
  left as they were: 332 that would cross another line, 143 themselves, 40 not in the river's order, those moving a city.
- `riverlevels.py`: mouth (geometry; the sea's name from Wikidata's P403 where the map has that water -- the Nile's
  Mediterranean, the Rhine's North Sea -- else the smallest named water by it), the lakes it flows through.
- `lite.py`: rivers.<main|more>.csv (river_list), lakes.<main|more>.csv (in named_files); rivers.txt and world.txt @lakes
  keep only ids / shapes; SHORT columns (lengths, areas, widths, densities) two digits, k / M, in every light table.
- `small.py`: snap; rivers ON_WORLD; city_guard (border points near cities kept); the xsmall rivers by rivers.csv.
- Page: lite.js reads k / M; data.js riverFacts, lakes in namesOn; a river's lakes selected with it (select.js, view.js);
  its mouth and lakes in its search info.
- Baseline of mapcheck on the build before (light / small / xsmall): crossings of the frame or a river over the coast
  21,481 / 5,875 / 558; 3 / ? / 44 cities by a border in another country than in the full map.

## Result (2026-12-10, `tests/map/mapcheck.py` after the rebuild; before -> after)

| | light (data/map) | small | xsmall |
|---|---|---|---|
| crossings: coast, lakes, borders, a river over the coast (on each copy's own grid) | 21,481 -> 146 | 5,875 -> 439 | 558 -> 159 |
| of them a river over the coast | 100 | 55 | 22 |
| a line straight back on itself (A B A) | 5 -> 2 | 0 -> 4 | ? -> 13 |
| rivers into the sea or a lake ending on its line | 2,039 of 2,043 (2 whose water is under the smallest lake) | 2,007; 3 not; 33 water left out | 549; 2 not; 53 water left out |
| cities by a border in another country than in the full map | 3 -> 0 | 1 (Vatican City, under the copy's smallest area) | 44 -> 6: SM, VA, Melilla (left out: under its smallest area) and three twin towns facing each other across a border within one 11 km cell -- Buraimi/Al Ain, Encarnación/Posadas, Nusaybin/Qamishli |

Rivers cut at the coast (borders.py step 0): 159 rivers that ran on past the coast -- a delta's channel, an estuary the
coastline goes up (the Potomac below Washington, the Weser below Bremen) -- now end where they first leave the land, on
a point the coast shares; 1,426 km of line over the sea left out. The 100 left: rivers whose two ends are both on land
(one leaving and coming back over a bay: 22) or both in the sea (8), and rivers crossing an island's coast.
Rivers named after another (riverlevels.py own_names): 10 -- the Weser had been "Vesdre" (the Belgian Vesdre's ways in
Eupen are "Weser" too), Iceland's Þjórsá "Drau", the Kvichak "Iliamna Lake Outlet".

Of the small copies' coast+coast crossings (251 / 106) all but 17 / 1 are two shores closer than one grid cell (a
strip, a lagoon's mouth): one cell cannot hold both sides. mapcheck counts crossings on the integer grid (in degrees,
lines that only touch counted as crossing by a rounding: 997 -> 605 for the same file).

What is left of the crossings is mostly in the data itself: lakes against the sea areas' lines, and rivers through
lakes and over borders (not counted above). Also found and fixed on the way: OSM's lakes overlapping one another (9,117
crossings of two shores -> 82) and running out over the coast (2,255 -> 175), `write.py` clean_lakes; the rivers'
`river_km` from the sources summed a basin (the Diamantina 13,000 km) -- now riverlevels' length.

## The rebuild

The early stages (coast, topology, water, areas) read the raw downloads and do not change: their output is the same.
From `write.py` on everything is run again, in order:

```
write.py -> rivernet.py -> borders.py (lake mouths; borders onto rivers) -> riverlevels.py (mouths, lakes) -> water.py items (2026-12-18) -> lite.py -> small.py -> mapcheck.py -> offline.py
```

then the other light files (bio, history, transport, roads, parks) through `lite.py` and `small.py` (they take the world's
points), and the page checked in a browser: Hel, the Curonian Spit, the Danube between Slovakia and Hungary, Komárno, the
Rhine at Basel, the Volga's reservoirs chosen with the Volga, a river's facts in its panel.

## Next rebuild -- the list (2026-12-11, nothing done yet)

Found and planned on 2026-12-11. Nothing is coded or rebuilt yet: the user starts it.

### Rivers (`rivernet.py`, `lite.py`; a full `rivernet.py` run, not from the dump: every fix is before it)

1. **A river does not stop at a name change** (this rule wins over the others). The Nile's OSM line ends at Cairo; the
   seaward search finds the Rosetta branch to the sea but draws it as a river of its own named فرع رشيد. `lite.py` then
   drops every line whose name is neither Latin nor Cyrillic (`load()`), so the delta is lost and nothing says so.
   - What `onward` finds between a river's end and its mouth is drawn as that river; the way's own name goes to
     `names_local`.
   - Both branches are the Nile: a small hand table of a river's delta branches (Nile ← فرع رشيد, فرع دمياط) for `arms`.
   - `lite.py` never drops a line for its name; at most the label goes.
2. **Confluence points**: one mouth point per river, known before any extending step. It is where OSM's own lines
   for the river end at the receiving river (Adda: 9.882, 45.135), else Wikidata's mouth coordinate.
   - `onward`, `ne_fill`, `dem_fill`, `mouth_fill` and `outlets` never extend a line past it. An end within `JOIN_KM`
     of it is joined onto the receiving river there.
   - `ne_fill` counts a "restart" only where no line of that river passes within `TOUCH_KM`. The Po's delta branch at
     12.05 E starts on the Po itself, and it pulled the Adda 170 km along Natural Earth's Po line.
   - `mouth_lon`/`mouth_lat` in rivers.csv become this point, not a copy of where the drawn line ends.
3. **A river's main line goes to its mouth** (`trunks`). Its downstream end is the end nearest the known mouth; its
   source is the end farthest from that; the line is the shortest path between the two.
   - Today the main line is the longest path. The Ob's runs down to 66.25 N, then 670 km back up the Malaya Ob, and
     `unloop` then cut the real lower Ob out as a "loop".
   - `unloop` keeps the stretch that reaches the mouth, never the dead-end tail.

### Seas (`areas.py`, `write.py`)

4. **Natural Earth's coast is never a line across.** Only the parts of its outlines that separate two waters, in the
   water, become lines; where its sea meets its own land, the map's coast is the edge.
   - The Bahamas: the North Atlantic has a hole over Little Bahama Bank, outside every Natural Earth sea polygon and
     edged by 21 bits of Natural Earth's coastline.
   - Fallback: a piece of water no sea claims goes to the sea it shares the most edge with. This replaces the
     3 km sliver rule.
5. **Straits: the smaller water area wins** a piece of water two seas claim, as the land cover already does. A line
   left inside one area is dropped.
   - The `SHAPES` hand outlines from 2026-12-09 (Gibraltar, Bab el Mandeb, La Pérouse, Luzon, Yucatan, Karskiye) have
     never run: areas.pkl is from 12:29 that day, and the fix came after 15:58.
6. **A seas list of its own**: `data/map/seas.<main|more>.csv` for oceans, seas, gulfs, bays, straits, sounds,
   channels and fjords (`mask` water), moved out of areas.csv.
   - It records a parent, hand-kept like `keep`, and two areas: its own and with its children.
   - Choosing a parent chooses its children (the Indian Ocean takes the Arabian Sea), as a country takes its states.
   - A nearly enclosed sea has no parent: the Mediterranean, the Black Sea, the Baltic, the Red Sea.
   - The tool proposes parents from Wikidata (P361, part of) and from which sea a sea opens into; the user corrects them
     in the file.

### New layers (page only, no rebuild)

7. **Latitude/longitude grid**: a layer of its own, its spacing by zoom, labelled at the edges.
8. **Borders as lines on any map**: national and state borders in different styles, drawn on the geography, biome and
   other maps too. The political map keeps its fills.

### Checks (`mapcheck.py`)

- A river's lines are connected.
- A river's main line ends at its mouth point: the coast, a lake, or its confluence.
- No stretch runs more than ~20 km within 2.5 km of another river's line.
- `lite.py` lists every line it drops.
- A sea's holes are coast only; no water is left without a sea.
- Every water area covers at least half of its outline's water.
- Every sea's parent exists and contains it.

### Ranges: a whole holds all its parts (`areas.py` no_overlap; found 2026-12-11)

Považský Inovec is `part_of` the Fatra-Tatra Area but lies wholly outside it, and half outside the Inner Western
Carpathians. GMBA's outlines are drawn level by level and do not nest. `no_overlap` cuts a part to its whole, but when
that leaves nothing (`if not g.is_empty`) it keeps the part as it was, outside its whole. Where a part sticks out, its
outline cuts across the whole's.
- **Build the wholes from the bottom up**: a whole's ground is its own outline joined with all its parts, deepest first
  (Považský Inovec -> Fatra-Tatra Area -> Inner Western Carpathians -> Tatra Mts. (the Western Carpathians) ->
  Carpathians). A whole then contains its parts by construction, and no part's line cuts across it.
- Gaps the join leaves between a part and its whole (a valley between two lobes) are filled when narrower than a few km.
- A part mostly (over half) outside its whole is reported, not grown into it: its `part_of` may be wrong.
- Siblings are still cut against each other (hand > GMBA > smaller wins), and other ranges against the whole.
- Check: every area with `part_of` lies within its parent (mapcheck).

### Ports, city hover, Esc (2026-12-11)

- **Ports: a list of their own**, `data/map/ports.<main|more>.csv` (layer 27), with an anchor icon in glyphs.js. Sources:
  - the World Port Index (NGA, public domain: every port with its harbour size and type), joined to Wikidata's ports
    (Q44782 or a kind of it) for name, Wikipedias, cargo tonnes and TEU;
  - kept: WPI's large and medium ports, and any port with an item in 6+ Wikipedias or with cargo/TEU figures;
  - columns `name,lon,lat,kind (sea|river|lake),size,teu,tonnes,country,wikidata`;
  - the zoom it shows from (labels.js TIERS) by TEU and tonnes, then Wikipedias.
- **City hover over the whole circle** (`ui.js` tip): today a city answers within 7 px of its centre only, whatever
  its circle's size (cityRadius `disc`, real size up close). It should answer within max(7 px, its circle's radius).
  The box queried must grow to the largest circle on screen.
  - The nearest circle that contains the pointer wins over a dot that is merely near.
  - A circle cut to its land answers on that land only, where the map has that land; otherwise anywhere in the circle.
- **Esc clears the selection** anywhere on the page, not only in the search box (where it already does), unless a text
  field has the focus.

### The user's answers (2026-12-11)

- **Continuation**: a river may go on under another name or as another river (the Rhine into the Waal), as long as the
  line goes on to its water. It never stops short, as the Nile does at its delta. The Nile's branches keep "Nile".
- **Never along canals**: onward, the arms and the fills follow natural waterways only (`waterway=river|stream`).
- **A strait has no parent.** The tool suggests the parents of the other seas; the user corrects them in seas.csv,
  and the tool keeps those values.
- **Borders**: the countries/regions checkboxes draw the borders as lines on the non-political maps; national borders
  solid, state borders thin and dashed, disputed ones dashed.
- **Grid**: 30° far out, then 10°, 5° and 1°; the equator, the tropics and the polar circles in their own style.
- **The unclaimed-water fallback** (item 4) is kept.
- **The rivers' list is rebuilt freely** in this rebuild: rows may come and go, as the rivers are made almost anew.
  The rule that a list is the scope does not hold for rivers this once.
- One batch: everything agreed first, then one long chain.

### Land and sea flipped at some zooms (page; found 2026-12-11)

The user's screenshot (dark mode, geography map, southern Portugal, 20 km scale bar): the land is drawn with the sea's
fill and the sea with the land's, wherever no area covers it. A polygon is being filled inside out. Being investigated:
which copy and which zooms, and whether it is the curved replay (curves.js, new on 2026-12-11) or the clip.
Not reproduced by three headless sweeps over southern Portugal: zoom 10-600 (32 steps) at 4 rotations, dark mode, the
geography map. Each sweep compared a land and a sea pixel on screenshots: on the main thread, with the painters, and with
the quick frames drawn while zooming; none flipped. The wave texture on the land in the screenshot means the water
mask is flipped too, so it is the land polygon inside out (the globe's clip), not one paint step lost.
- **Catch it live**: a key (Shift+D) that copies the exact view -- rotation with its tilt, zoom, projection, copy
  level, fast or at rest, the size of the window -- so the frame can be replayed and the failing ring found.
- Then the check `small.py` already runs (every polygon at random rotations, none drawn larger than it is on the
  sphere) is run for the full light copy as well, at the zooms where that copy is drawn. Today it covers only the
  small copies.

### Order

```
areas.py -> areas.py islands -> write.py -> rivernet.py (full) -> borders.py -> riverlevels.py -> water.py items -> lite.py -> small.py -> mapcheck.py -> offline.py
```

## The rebuild of 2026-12-12 -- what was done, what came out

Three runs (temp/rebuild1212/: the lists before, each run's logs; run 1 and 2's lists in run1/, run2/).

**Rivers** (rivernet.py, lite.py; `LISTS_ADD=rivers`, the list made afresh: 6,018 rivers)
- trunks down the flow (`down_path`): the Ob one line from the Altai to the Gulf of Ob (4,100 km drawn; a side
  channel apart); the Nile on through its delta -- DELTA_ARMS: the Rosetta and Damietta branches drawn as the Nile,
  their Arabic-named ways no longer dropped by lite (names_local keeps them); its mouth now the Rosetta's.
- ne_fill no longer fills along the river a river flows into (90 refused "at the river it flows into", 3 "along
  another river"): the Adda ends in the Po at 45.09 N 9.89 E.
- NEW `unshadow` (after unloop): a river of no Wikidata item lying 60 % along a larger river dropped (29: Rio
  Iguaçu, Río Paraná, Río Orinoco, Сырдарья, the Chenab in Urdu...), a river's last 5 km+ along a larger one ended
  where it meets it (99).
- mapcheck RIVERS: rivers in parts more than 5 km apart (a gap a lake fills not counted) 262 -> 151; running 30 km+
  within 1.5 km of another 80 -> 18 (Po by Adda, Garonne by Lot gone); 0 ending more than 5 km from their mouth.
  Left: the Missouri's gaps in Nebraska and Missouri (its middle stretches lost between OSM's ways); the Balsas
  (Mexico) has a piece in Brazil (the Rio Balsas: from network, not arms); Comemoração / Pimenta Bueno / Muqui /
  Jaru (Wikidata's mouths make a loop); Oise by Scheldt (48 km: to look at).

**Seas** (areas.py, lite.py: data/map/seas.csv, 287 seas; their rows out of areas.csv)
- smaller_wins: the Strait of Gibraltar its full width (7.8 -> 1,800 km²), the Bab el Mandeb, the Kara Strait, the
  Yucatán Channel likewise.
- unclaimed: water no Natural Earth outline holds goes to the sea it borders (the Bahamas' hole: the North
  Atlantic; the line round it goes).
- the first try at the coast rule ("only lines within the sea": a sea's outline kept only where it met another
  sea's) cost the large seas their water -- Natural Earth's seas have gaps between them: the North Sea 0.1 km², the
  Mediterranean 18 km² -- and was taken back (run 2).
- sea_parents: 103 seas given a parent (the Arabian Sea and the Mozambique Channel the Indian Ocean's, the Alboran
  Sea the Mediterranean's, the Bering Sea the North Pacific's, the Ross Sea the Southern Ocean's); straits and
  oceans none. An ocean in several outlines (Natural Earth's North and South Pacific, one Wikidata item) is one row
  named as a whole -- "Pacific Ocean", "Atlantic Ocean" -- and a parent naming a part means it. To look at: the Tasman
  Sea under the Indian Ocean; the Arctic Ocean has no water of its own (all its parts': 2.2M km²). Correct with
  `part_of` in the row's keep column.

**Ranges** (areas.py no_overlap)
- a whole grown by its parts: one union a whole, the deepest first (89 parts reached out of their wholes --
  Považský Inovec, Little Carpathians, Mátra...). A part more than 0.5° from its whole is not grown into it but
  listed: 58, mostly GMBA's -- Mecsek, Papuk, Fruška gora, Mount Athos "in the Dinaric Alps", the Harz, the Ardennes,
  the Rhenish Massif "in the Central Uplands" (whose outline is small), Arizona's sky islands "in the North American
  Cordillera". Their part_of wants a hand look (areas.py's log).
- "Tatra Mts." (Natural Earth's, all of the Western Carpathians) renamed Western Carpathians (Q927233).

**Land and sea flipped** (the Portugal screenshot): three specks in the full world.txt were wound inside out after
small.py's crossing fix moved a point (the Gulf of Mexico's, North America's, the Bird's Head's) -- d3 takes such a
polygon for the globe round it and floods with its colour. Now dropped after the fix (small.py mend_full) and
checked (mapcheck INSIDE OUT, from Float32 points as the page keeps them: 0 in every copy). If a flip is seen
again: Shift+D copies that exact view.

**New**: ports (574, anchor), the grid of latitudes and longitudes, borders as lines on the other maps, the hover
line, Esc, Shift+D, a city's whole circle hovered and clicked (points are now chosen by a click at all), the panel by
themes, the phone's layout (docs/map.md "The page").

**Checks** (mapcheck.py): RIVERS, SEAS, INSIDE OUT added; the frame's crossings 99 -> 84 (full), river over river
1,209 -> 491; the cities' checks unchanged.

## Next rebuild -- the list (opened 2026-12-12)

### One ocean, one shape (`areas.py` / `lite.py`; the user, 2026-12-12)
Natural Earth cuts the Atlantic and the Pacific at the equator (IHO S-23: North and South Atlantic, North and South
Pacific). lite.py named_files already makes each one row (one Wikidata item: Q97, Q98), but the row still holds two
shapes (`areas 2|areas 6`, `areas 3|areas 4`) -- so a selection (from the Lists, the search, a click) shows the ocean in
two parts, a seam can be drawn along the equator, and the label sits at the pair's middle (~30° S).
- in areas.py, after the sea faces are made: the faces of one Wikidata item (an ocean's halves; any sea Natural Earth
  gives in pieces of one item) dissolved into one polygon (union of the faces -- they share the equator's edge exactly,
  so no gap is left), its parts (the seas with part_of it) unchanged;
- one shape a row in seas.csv (`areas N`), its label at the whole ocean's pole of inaccessibility (not the centroid:
  the Pacific's would fall on land-free water anyway, the Atlantic's not certainly);
- mapcheck SEAS: a Wikidata item on more than one sea shape reported (0 expected, other than real archipelago-split
  waters).

## The rebuild of 2026-12-17/18 (local/map/work/chain1217.sh, 22:44–00:40)

What the user asked for, what the tools now do, and what came out (checked on screenshots):
- **Chukotka and the Peloponnese cut off in focus** (they were unnamed island pieces, and focus hides islands not in
  the main list). `lite.py continent_parts`: an unnamed piece within 0.5 km of a continent's ring becomes part of
  that continent, unless it lies inside a named island's area (Cape Breton stays an island). 1,347 pieces moved.
  *Checked:* both are drawn in focus.
- **Flooding at full detail**: a 4-point triangle in Glacier Bay was inside out, and d3 filled the globe with it.
  `lite.py drop_inside_out` removes a polygon part with an area over 2π. 10 parts were dropped. *Checked:* mapcheck
  finds 0 such polygons in all three copies.
- **The Missouri broken by the Grand River, and the Colorado by the Gunnison**: a tributary's trunk took a stretch of
  the main river. `rivernet.py`: a part of 30 km or more (`TRUNK_PART_KM`) keeps its place in the trunks' order.
  *Checked:* both are continuous.
- **The Missouri past the Cheyenne**: Lake Oahe was hidden in focus, and the river breaks there because the river is
  drawn as the lake. The page now keeps in focus a lake that a main river flows through (its `lakes` column). The
  Missouri lists Lake Sharpe by name. *Checked:* the lake and the river show.
- **The Red River not reaching the Mississippi**: `rivernet.py HEAD_LINKS` draws the Atchafalaya from the Mississippi
  along the OSM ways named "Lower Old River" (11.8 km).
- **The Little Colorado merged into the Colorado**: `water.py` no longer matches a name with extra words such as
  "little" or "lesser" (`OTHER_RIVER`). *Checked:* the Little Colorado is a river of its own. (Its first form also
  refused "fork" and "branch": that cut 10 rivers off their headwaters -- the North Branch Flint River is the Flint's --
  so they came out under 50 km and were left out. Found on 2026-12-18 by listcheck's stale rule, fixed, rebuilt.)
- **Peninsulas following the coast** (Nova Scotia skipped small parts). `areas.py neck_only`: of the lines that cut
  across the land, a cut whose two ends lie on the same coast, with the coast between them outside the peninsula, is
  dropped. Only the neck remains. Nova Scotia went from 12 cuts to 4, and the Peloponnese from 5 to 1.
- **Borders along rivers** (the Balkans along the Sava and the Danube). `areas.py river_edges`: a stretch of 40 km or
  more of a land area's edge within 15 km of one great river (level 1–2) is replaced by that river's own line.
- **Missing peninsulas**: Brittany (Q11832360) and Northland (Q1474429) were added to `PENINSULAS`, and the lists got
  their rows.
- **Ids last in main/more**: lists.py writes the name first, then the other columns, then river/wikidata/osm, then
  `keep`.

Checked afterwards (2026-12-18): the reservoirs on the main rivers are drawn with the river through them, in focus
too: Lake Sharpe (the 82 km stretch of the Missouri with no river line of its own), Lake Powell, Lake Mead, Lake Havasu.
The Little Colorado meets the Colorado as a thinner river of its own. With the painters on, the selected country's
fill and outline stay on the map during each zoom step and after it (Czechia, checked frame by frame).
