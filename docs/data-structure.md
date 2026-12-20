# The data: a proposal for its structure (2026-12-17, draft 19)

The user's request: "look through all notes and prepare a proposal for the best structure of the data, and the structure
within individual files, allowing for easy processing and visualization; run cycles with review and keep improving".

There are two halves:
- **this file**: the map's lists, the generated files, the dictionaries and the rest;
- **`docs/notes-structure.md`**: the notes (`data/notes`, the outline files welle shows).

## In short

The data is in good shape where it matters most: hand lists are readable text, tools own the writing, and generated
files are kept apart. What makes processing and charts hard is smaller and fixable without changing how lists are
edited:
- **types live only in prose**: nothing machine-readable says that `population` is a count or `region` a code;
- **references are names, not ids**: `part_of`, `crosses` and a dam's `river` are names;
- **group lines hold facts no column has**: `[DE]` gives a city's country; `<Africa>` gives a river's continent;
- **short numbers are the only numbers**: `1k` hides 1050 km;
- **the same thing is spelled several ways**: units, separators, date precision.

The proposal:
- a `# types:` line in each list;
- a typed reader and a checker on top of it;
- an `_id` column beside each name reference;
- exact values in a generated facts table;
- a generic table/chart/map view that needs no code per list.

The list files keep their look: no re-sorting, no new hand columns.

**Done on 2026-12-17:**
- the reader prototype (`code/tools/data.py`);
- most stale paths in headers and comments;
- in the notes half: the date reader, the checker and a table lens.

## Words used here

| Word | Meaning |
|---|---|
| **main/more** | each map list's two files: `NAME.main.csv` (the important rows, read first; the focus mode shows only these) and `NAME.more.csv` (the rest), with one header |
| **group line** | a line in a list that is not a row: `[DE] Germany`, `[DE-BW] Baden-Württemberg`, `<Africa>`, `<gold>`, `{Ruhr} a; b` |
| **keep** | the last column of the lists that have one (cities, seas): the names of columns set by hand, which the tool must not overwrite |
| **short number** | `6.7k`, `1.4M`: two significant digits, how the lists write measures |
| **lite topology** | the map's own geometry text format (`generated/map/*.txt`): shared arcs, typed columns, coarse copies |
| **lists.py** | `code/tools/map/lists.py`, the one tool that writes the lists |
| **plume** | the owner's editor, built for the main/more pairs |
| **lens** | a view in welle (the notes viewer) of the chosen line: time, place, compare, table… |
| **item** | a Wikidata entry, by its id (`Q64` Berlin); a row's `wikidata` column holds it |
| **metro rule** | how the cities list counts a city's people: the whole built-up area (Buenos Aires 14M) where Wikidata counts only the city proper (3.1M) -- so the list's population is not Wikidata's |
| **cache** | a file holding what a query to Wikidata returned (`local/map/raw/wd_population.json`, `generated/map/measures.json`…), so a rebuild does not ask again |
| **rebuild chain** | the shell script of tool steps that remakes the map from OSM and the caches (`local/map/work/chain*.sh`, docs/map-rebuild.md); a full one runs at night only |
| **candidate** | a row a tool found that its list does not have: written to `generated/map/candidates/NAME.csv`, never added to the list without the owner (`LISTS_ADD`) |
| **stale** | a rivers row the map no longer draws (the rebuild merged or lost it; lists.save keeps the row) -- usually a tool regression |
| **OTHER_RIVER** | in code/tools/map/water.py: the words ("little", "lesser") that make a river named like a bigger one a river of its own (the Little Colorado is not the Colorado) |

## Decisions for the owner

Each has a default this draft assumes. Any of them can be overruled without touching the rest.

1. **Short numbers stay in the hand lists** (`6.7k`). *Default: yes.* The exact values go into a generated facts table
   (section 4a), and the reader gives them on request. *Consequence:* the lists stay narrow and readable, and a
   precise query reads one more file.
2. **References get an `_id` column beside the name** (`part_of`, `part_of_id`), as rivers already have `mouth` and
   `mouth_id`. *Default: yes.* *Consequence:* each list touched gets one column per reference, filled by the tool. Dams'
   `river` is renamed `on_river` first. That rename and the units renames (section 4) need a full map rebuild, run at
   night.
3. **dict.tsv gets a `concept` column, one concept per row.** *Default: yes.* *Consequence:* 378 Slovak cells that hold
   two meanings (`hrubý (hrúbka) | tučný`) become two rows in the generated file. The hand dictionaries do not change.
4. **The generic view** (step 4 of the work). *Default: a welle lens*, since the lens plumbing and a table lens already
   exist. The alternatives are a mode of the map page or a page of its own (`code/html/data.html`).
5. **The 11 rivers a rebuild found that the list does not have** (`generated/map/candidates/rivers.csv`; among them
   the Wabash, the Smoky River, the Little Colorado, the Balak and the Hooghly (listed there as `Ganges`, Q739687, with Hooghly its local name), which 15
   listed tributaries flow into; and the
   230 islands the 2026-12-18 island fix newly names, in generated/map/candidates/islands.csv). *Default: add them to the
   .more.csv* (copy their lines in, or rerun lite.py with `LISTS_ADD=rivers`), so every `mouth_id` names a row; by your
   rule of 2026-12-10 rows are added only when you say so. The alternative is to leave
   them out and have the reader treat a mouth missing from the list as "drawn, not listed".
6. **The 5 wrong items in natural_points** (two places of one name with one item). *Default: the second place gets
   its own item or none*, which is a fix in the hand list.
7. **Six island rows that hold a country's item** (Fiji Q712, Antigua and Barbuda Q781, Bahrain Q398, Singapore Q334,
   Palau Q695, Cook Islands Q26988): the map now names their landmasses by the island's own item (Viti Levu, Antigua,
   Bahrain Island, Singapore Island, Babeldaob, Rarotonga), which wait in generated/map/candidates/islands.csv. *Default:
   swap each row for its island's*, so the list and the map agree; the country stays in countries.csv.

*Decided 2026-12-18 by the owner: 5, 6 and 7 as their defaults.* Done: the six island rows swapped in place (main
stays main); the 10 river rows of stretches now drawn as part of their river removed; every river and island candidate
added to the .more.csv (rebuild with `LISTS_ADD=rivers,islands`: 26 rivers, 267 islands); the five natural points
given their own items (Mount Olympus Q80344, Mount Victoria Q3495742, Black Mountain Q49013594, La Soufrière Q1149310,
the Arctic Cape Lopatka none), in the list and in areas.py NE_ITEM_FIX so a rebuild keeps them. listcheck: rivers ok
(no candidates, no stale), islands ok, natural_points no dupes.

## What is there

| Family | Written by | Format | Read by |
|---|---|---|---|
| map lists (19 main/more pairs) | tools from Wikidata/OSM, curated by hand | grouped CSV | `code/js/map/data.js` |
| currents, voyages | hand | record blocks: a `[id] Name; …` line, then course rows | `currents.js`, `voyages.js` |
| unions, city/index | hand / tool | plain CSV | `search.js`, `city.js` |
| map geometry (world, rivers, transport, roads, bio, history, parks, pipelines; small/, xsmall/; 295 city maps) | tools | lite topology | `lite.js` parseLite |
| map facts (measures, stats, campaigns, plates, hubs, timezones) | tools | JSON / CSV | `ranks.js`, `zones.js`, `wars.js`, `plates.js` |
| flags, signs | hand | their own languages | `flags.js`, `signs.js` |
| notes | hand, in `data/notes` | outline text | `code/tools/welle/index.py` → `generated/welle/*.json` |
| sky | tool | CSV | `astro.js` |
| dictionaries, concepts, phrases, rules, ui, books, the game's world | hand | dictionary line, concept line, `key = value`, TSV | the deutsch engine |
| dict.tsv, order.tsv, meaning.tsv, scenes.tsv | tools | TSV with a header | the deutsch engine |

## The problems, by cost

1. **References by name, with no id beside them**:
   - `part_of` in areas, seas, ranges, deserts, peninsulas and events;
   - bridges' `crosses`;
   - dams' `river` and `reservoir`;
   - airports' `city`.
   A rename, or a second "Red River", breaks the link without an error, and every reader has to run a name search.
   rivers already does it right: `mouth` (the name) sits beside `mouth_id` (the item).
2. **No machine-readable types.** A column's meaning is in five places:
   - the comment header (prose);
   - lists.py;
   - a JS regex (`riverFacts` in data.js);
   - a set of number columns (`NUM` in `pointsOf`);
   - the docs.
   events, monuments and natural_points have no header beyond the shared `# main:` line.
3. **Group lines hold facts that no column has.** Cities, airports, bridges, caves, dams, nuclear and ports know their
   country only from the `[XX]` line above them, and rivers know their continent only from `<Africa>`. Mines' `<gold>`
   repeats the first word of their `type` column. Groups nest (`[DE]`, then `[DE-BW]`), and `lists.rows()` keeps only
   the last level, so a German city's country is lost.
4. **Short numbers are the only numbers.** 17 rivers read exactly `1k`, while the Tennessee is 1050 km. Short
   populations tie. `river_km` is Wikidata's length where there is one and the drawn length otherwise, with nothing
   to say which: 2,302 of 5,985 rivers have no Wikidata length.
5. **Several spellings of one kind of value:**
   - units: in some column names (`elevation_m`) and not in others (`length`, `height`, `capacity`); mines' `output`
     holds the unit in the cell (`620 kt`, also t, Mt, and 53 rows in carats);
   - several values in a cell joined by `|`, a space, `; `, `/` or `, `;
   - the order of lon and lat: sky places write lat first;
   - the EU's code: `EU` in unions.csv, `ORG-EU` in flags;
   - date precision: a word column in events, a number in history periods, nothing in voyages.
6. **Names with decoration**: `Sindelfingen [Stuttgart]`, `- X`, `Brunswick/Braunschweig` (369 in cities). Every
   reader has to clean them.
7. **One kind, one class**: monuments fold World Heritage Sites into `heritage` together with three other classes, so
   "World Heritage Sites per country" cannot be answered.
8. **Stale paths in comments.** *Fixed 2026-12-17:* the list headers (dams, mines, currents, voyages, unions), hubs.csv
   and its tool, timezones.csv, sky.py, story.js and welle.md. *Left:* the de dictionary README, whose layout section
   describes the old `deutsch/` tree and needs a rewrite.

## The proposal

### 1. Types in the file itself: one `# types:` line

lists.py writes one machine line in each list's comment header, beside the prose. plume shows it like any comment.

    # types: lon=deg lat=deg population=count~"the greater area" capital=enum(country|state) region=iso2 wikidata=id

The words are few:
- `text`, `count`, `count~` (a short number allowed);
- a unit: `m`, `km`, `km2`, `mw`, `t`, `year`, `deg`;
- `date`: ISO, with astronomical years;
- `enum(…)`;
- `id`: a Wikidata item or a typed key;
- `ref:LIST`: a name in that list, with its `_id` column beside it;
- `ref:any`: a Wikidata item that need not be in any list;
- `iso2`;
- `[]`: several values, joined by `|`;
- `group:1`, `group:2`: the value comes from the group line at that level;
- `derived(col)`: a band computed from another column (monuments' `level` from `visitors`), so a chart does not
  offer it as data of its own.

A short quoted definition says what is counted, so a chart can label its axis.

On this line rest:
- **the typed reader**, in Python and JS. It returns:
  - numbers as numbers: whole numbers (years such as `opened`, levels, ranks) as int, others as float, an empty cell
    as None; the unit stays in the file's header until the column names carry it (section 4);
  - `|` cells split;
  - the group levels as fields: `[XX] Name` gives `country`, `country_name`; `[XX-YY] Name` gives `region` (when the row
    has none), `region_name`; the outer `<…>` level comes as `group` -- the continent for rivers and lakes, the commodity
    for mines -- until the `# types:` line names it (`continent=group:0`, `commodity=group:0`);
  - names cleaned (`name`, `aka`, `beside`, `child`);
  - each row marked `main`.
  `NUM`, the regex in `riverFacts`, `long()` and `_group` go;
- **the checker**, `tests/map/listcheck.py`. It checks that:
  - every cell parses as its type;
  - every `_id` resolves;
  - keys are unique;
  - coordinates are in range;
  - a `ref`'s name matches the row its id points at.

  *First version done (2026-12-18, 1.2 s, reads only).* It checks coordinates, id form, an item on two rows, number
  columns with a stray text cell, `mouth_id`s that name no river, and rows without a name. Today it finds:
  - **15 tributaries whose river waits in the candidates**: lists.save puts a river a rebuild finds that the list does not
    have in `generated/map/candidates/rivers.csv` (11 of them after the rebuild of 2026-12-18 05:06), and the White, the Tippecanoe and the Embarras point at
    the Wabash, which is drawn but not listed; so are the Smoky, the Balak and the Hooghly (the candidate `Ganges`, Q739687) (decision 5);
  - **5 wrong Wikidata items in natural_points**: Mount Olympus in Washington has the Greek one's (Q522586), and the
    same for Mount Victoria, Black Mountain, the northern Cape Lopatka and La Soufrière on St Vincent -- the second place of a name got the first
    one's item;
  - **2 stale rivers** (were 11): rows the map no longer draws. Nine (the Flint in Michigan, the Cooper, the Pelican...)
    had lost their headwaters to the first `OTHER_RIVER` rule, which refused "fork" and "branch"; the second rebuild
    of 2026-12-18 brought them back. Left: the Devi (Q5266965, a Mahanadi delta arm) and the Salmon River into Lake
    Ontario (Q3433813), both under 100 km and drawn as part of another line. lists.save keeps such a row, so the list
    owner decides: delete it, or find why it went;
  - **1 reservoir with no name** (Q56707520 in Angola, 170 km²: Wikidata has no English label);
  - 30 items in pieces (a lake in two rows): by design, until `shapes` joins them.

*Prototype done:* `code/tools/data.py` already reads every list this way, inferring the types until the lines exist.
*JS side done (2026-12-18):* `code/js/map/rows.js` `typedRows(mainText, moreText)` gives the same rows in the browser
and in node, with no d3 and no fetch. `node tests/map/rowscheck.mjs` reads all 19 lists with both and compares them
field by field (1.8 s; all the same; a rule broken on purpose is caught). Both give each column's unit
(`data.units("dams")`: height m, opened year), from what the headers say in words, until the units are in the column
names (section 4); `data.py NAME` prints them. Mines' `output` comes as a number with `output_unit` t or ct
(`620 kt` -> 620000, t), ahead of the same change in the file. Read so, one value stands out: Cuddapah District,
3,000 Mt of baryte a year, some 300 times the world's output -- a reserve read as output, for a look in mines.py's sources.
*listcheck outliers (2026-12-18):* a number over what the world has (a peak over 8,849 m, a dam over 340 m...) or a
mine's output 100 times its commodity's 99th percentile. Its first run found Mount Isto at 8,976 "m": feet. The peaks
query read Wikidata's elevation as entered (`wdt:P2044`); it now reads the value Wikidata normalizes to metres, and
`areas.py points` was rerun (night, 01:20): 60 elevations corrected (Mount Mazama 8,159 -> 2,487, Twin Peaks 925 ->
282, Mount Dana 3,981 where its feet over 9,000 had been dropped). Left for a look: three mines' output (Cuddapah's
baryte, San Cristóbal's 85 Mt of zinc -- ore, likely -- and Carajás's iron filed under gold), and Aare (Q1675, a
river) among the peaks. The same audit over every Wikidata quantity the map tools fetch: bridges, caves, dams,
gmba, measures and riverlevels already read the normalized value; the islands' area did not -- as entered it is in
hectares for 766 islands, acres for 186, m² for 135 and square miles for 46 (Honshu's 88,968), and it decides whether
a Wikidata island names a landmass (its area within a factor of 5). `wd_islands` now keeps every value, as entered and
normalized, and one fitting is enough (a normalized one can be off too: Socorro Island's 141,864 km²). Rebuilt from the
islands step on, the night of 2026-12-18 (01:18-02:29): 10,007 landmasses named by Wikidata instead of 9,846; the
new ones wait in the candidates (230 rows); mapcheck again 0 globe-filling polygons. The page does not use it yet: the generic
view (step 4) is its first reader, and the map's own readers (`citiesRows`, `minesRows`...) move to it one at a time.
`local/venv/bin/python code/tools/data.py dams` prints each column's type and how many rows fill it (dams' `height`:
36 %, so a chart of the tallest dams by country ranks some countries on two rows). Three of the eight test tasks (see
the review log) take a line each, run from the welle folder with `local/venv/bin/python`:

    import sys; sys.path.insert(0, "code/tools"); import data
    from collections import Counter
    de = sorted((r for r in data.rows("cities") if r["country"] == "DE"), key=lambda r: -r["population"])  # 129 cities
    by = {}; [by.setdefault(r["mouth_id"], []).append(r) for r in data.rows("rivers")]             # the river tree
    Counter(r["country"] for r in data.rows("monuments"))                                           # IT 462, US 270 ...

### 2. References: the name, and its `_id` beside it

`part_of` stays as written: readable and editable. The tool adds `part_of_id` among the ids at the end of the row. The
same goes for:
- `crosses` → `crosses_id`;
- `reservoir` → `reservoir_id`;
- `city` → `city_id`;
- dams' `river`, renamed `on_river` first → `on_river_id`. lists.py takes a `river` column as a row's key, so several
  dams on one river would share a key.
When the name is edited, the tool looks the id up again. When the row an id points at is renamed, the checker reports
it and the tool refreshes the name. events' `part_of` often names something in no list ("League of Nations Treaty
Series"): those are `ref:any`. islands' `[Archipelago]` decoration gets the same pair of columns, since there it is
real data.

### 3. Group lines stay the truth for what they say

No new country column and no re-sorting. The hand order ("the best known first") stays. The `# types:` line declares the
group levels (`country=group:1 region=group:2`), and the reader turns them into fields, so a chart by country or a map
coloured by continent sees an ordinary column. `{Ruhr} a; b; c` stays a group line.

### 4. One spelling per kind of value

| What | The form | The change |
|---|---|---|
| place | `lon`, `lat` columns, in that order | sky places.csv: swapped in sky.py (a generated file) |
| several values | `\|` | unions' members (space) and hubs' ports (`; `) become `\|`; `keep` stays space-separated, typed `cols` |
| measure | the unit in the column name | `length` → `length_m`, `height` → `height_m`, `span` → `span_m`, `capacity` → `capacity_mw`; mines' `output` becomes a number in tonnes plus `output_unit` (`t`, or `ct` for gems) |
| date | ISO 8601 with astronomical years (`-0479-08-11`), plus a `precision` word (day, month, year, decade, century) | voyages get `precision`; history's number becomes the words |
| none | an empty cell | the two rows that use `0` for unknown (one city, one airport) |
| an organisation | `EU` | unions.csv gets a `flag` column (`ORG-EU`) |
| stated vs drawn | `area_km2` stays *as drawn* (lite.py ranks by it); Wikidata's value goes in `area_wd_km2` | rivers: `length_wd_km` beside `drawn_km`; `river_km` stays as the value shown |

### 4a. Exact numbers

The short form stays for the eye. The exact values live in a generated facts table (section 6), keyed by id:
`Q…,length_km,,1050,km,wikidata`, read with `exact=True`. measures.json stays beside it (below).

*Done 2026-12-18:* `code/tools/map/facts.py` writes `generated/map/facts.csv` (`id,property,value,unit,year,source`)
from the Wikidata caches the tools already keep -- 38,730 facts: length_km 3,684 and area_km2 6,343 (measures.json),
population 25,664 with its year, elevation_m 2,208, passengers 831 (by `iata:VIE`, airports having no Wikidata column).
`data.rows(name, exact=True)` puts a fact in place of a short cell **only where it rounds to that cell** (Vienna
airport's `33M` passengers -> 32,559,115; a fact of 31M would not), and names such columns in the row's `exact`. It
does so for two lists: airports' passengers, 815 of the 819 filled cells (933 rows), and cities' population, 438 of
5,881 -- most city populations come from
GeoNames or the metro rule, not Wikidata, and a fact that disagrees with the list is not slipped in. measures.json stays
(ranks.js reads it); the facts table repeats it, checked by being written from it.
The JS reader does the same (`typedRows(main, more, name, factsOf(factsText))`, code/js/map/rows.js); rowscheck
compares the exact reading too (cities 438, airports 815 rows take a fact; a broken rounding is caught, and so is a
reading where no row takes one). natural_points is not among them: its elevations are written in whole metres
already, nothing to refine -- but 104 of the 1,905 that have a Wikidata elevation differ from it by more than 1 m, a
list for the owner to look over (a fact disagreeing is not a fact to slip in).

### 4b. Classes, not one kind

A row whose source has several classes (Wikidata's P31) keeps all of them, `classes=[]id` (`Q9259|Q570116`), beside the
readable `kind` the map draws by.

### 5. One fact, one place

- **Wikidata's measures**: into the facts table. The lists get the short `area_wd_km2` and `length_wd_km`.
- **Countries**: world.txt's `@countries` stays the source. `generated/map/countries.csv` repeats it without the shapes
  (iso, name, sovereign, continent, population, area) for charts and for other tools. *Done 2026-12-18:*
  `code/tools/map/countries.py` (run after lite.py, or alone in a second) writes 271 rows, numbers written in
  full (`240k` -> `240000`, `0.4` stays) but no more precise than world.txt's two significant digits, sorted by iso, with the `# generated by` line. timezones.csv and
  flags/groups.json keep their own copies of names, continents and kinds (*revised in draft 17*: they are generated from
  the same source, and the page does not read the names); countries.py checks that they agree.
- **Hubs** stay derived, from airports.
- **Every generated file** starts with `# generated by code/tools/X.py from Y -- do not edit`.

### 6. Long tables for facts that grow over time

Population by year, passengers by year, a state's crops and mines (stats.py), and campaigns get one long table per kind
instead of one column per year:

    generated/map/facts/stats.csv:  id,property,year,value,unit,source

### 7. The rest, family by family

- **Record-block files** (currents, voyages) stay as they are: they are the one place where a course is written by hand.
  The reader turns each into two tables (`voyages`, `voyage_points`).
- **Lite topology** stays. Its `#` columns become plain numbers, and `@periods` precision becomes the words of section
  4. Geometry rows keep their positions: lite.py writes the lists' `shapes` and world.txt in the same run, only 29 of
  13,732 rows have several shapes, and a check that each `shapes` row's name matches its list row is enough.
- **City maps**: `city/index.csv` gets a `# types:` line; the Q-id file names stay.
- **campaigns.json**: `parent: -1` (a position) becomes the parent's id, and years become ISO dates with `precision`.
- **Notes**: see `notes-structure.md`. The map side's part is the link report: for each map item, the lines that name it
  against the lines linked to it. *First version done (2026-12-18): `tests/welle/linkreport.py` (1 s, reads only;
  `--item Danube`: 5 of 16).* In the files links.py reads for places, 3,386 of 7,077 lines that name a map item link to
  it (47 %); 1,600 more such lines are in files it leaves alone by design (economy/person, product, plants). Most
  unlinked lines are context, not misses: `Dassault Mirage 5: France, fighter` names France as the maker, `Erqi Yangtze
  River Bridge` names the river inside a bridge's name. So the report is for one item at a time, not a score to raise.
  It skips a name inside a longer one (Zealand in New Zealand) and a name used mostly as a word (`Temple`, `First`).
- **Sky**: places.csv gets lon,lat order and a `# generated by` line.
- **Deutsch**:
  - the `concept` column in dict.tsv (decision 3);
  - de's header with the same column names and order as the other seven (~1 h);
  - the concepts.py check extended to world/meaning and the phrase headings, so the five copies of the topic tree stay
    equal.
- **Flags, signs, the game's world, rules**: their own languages, each parsed by one reader; no change.

### 8. Visualization: what this is for

With the types and the reader, one generic view needs no code per list:
- a **table** of any list, sortable and filterable, main and more marked, a histogram per column;
- a **chart**: a measure against another (scatter), a measure by a group or enum (bars), a long table over time (lines);
- a **map**: any list with `lon`/`lat` as points sized by a measure, or any list with a country or region as a
  choropleth.

This is not the welle table lens (`lenses/table.js`). That one shows the facets of a notes section (notes-structure.md
section 3). The two can share their drawing code.

## The order of the work

| # | Step | Size | Status |
|---|---|---|---|
| 1 | Cheap fixes: stale paths; headers for events, monuments, natural_points; the two `0` rows; sky lon/lat; de's dict.tsv header | ½ day | stale paths done; the rest open |
| 2 | `# types:` lines, `tests/map/listcheck.py`, the reader in Python (done as a prototype) and JS; accepted when the eight tasks each take a few lines | 2 days | readers in Python and JS (checked against each other) and a first listcheck done; the `# types:` lines left, ~½ day |
| 3 | The facts table with exact values; `length_wd_km`, `area_wd_km2` in the lists | 1 day | facts.csv and `rows(name, exact=True)` done (from the caches, no new queries); the two list columns open (decision: they add columns) |
| 4 | The generic table / chart / map view | 1½ days (the lens plumbing exists) | open |
| 5 | Units into column names (bridges.py, caves.py, dams.py, nuclear.py, mines.py and their readers) | 1 day + a night rebuild | open |
| 6 | References' `_id` columns: `on_river` first, then `part_of_id`, `crosses_id`, `reservoir_id`, `city_id`, islands | 2 days + a night rebuild | open |
| 7 | `generated/map/countries.csv`; `classes` for monuments and events | 1 day | countries.csv done (`code/tools/map/countries.py`, 271 rows, and it checks timezones.csv and flags/groups.json agree); `classes` open |
| 8 | The notes link report | ½ day | first version done (`tests/welle/linkreport.py`) |
| 9 | Deutsch: the `concept` column in dict.tsv | 1 day | open |

## Review log

- **Draft 1** was checked against the files by a second reader. Draft 2 dropped what would hurt:
  - re-sorting lists by a rule, which would lose the hand order;
  - flipping the meaning of `area_km2`;
  - a hand-written countries.csv;
  - dates like `148x`;
  - a TOML schema, which the browser cannot read;
  - renaming the notes' language folders.
  It also fixed facts: group lines are not mirrored in columns; `[Parent]` means two things; `mouth` already has its
  id; dict.tsv shares one header in 7 of 8 languages.
- **Draft 2** was tested against eight tasks:
  - a chart of Germany's biggest cities;
  - lakes' drawn against stated area;
  - the Mississippi's tributaries over 1000 km;
  - monuments per country;
  - the 1800s' events on a timeline;
  - a Danube note to the map and back;
  - German nouns with their English and Russian words;
  - a list as typed rows in five lines of Python.
  Draft 3 added what they showed was missing: exact numbers, the unflagged `river_km`, nested groups, decorated names,
  the dictionaries' concept id, classes, and link coverage.
- **Draft 4** built the reader prototype (three tasks now take a line each) and fixed the stale paths.
- **Draft 5** (a review for readability and decisions):
  - status in one place;
  - the decisions first, each with a default;
  - the words explained;
  - mines' `type` and carats corrected;
  - the notes' parts moved to their own file.
- **Draft 6** (2026-12-18, a newcomer's run: a chart from the lists and a timeline from the notes, done for real):
  - the reader's group fields named as they come (`group` is the continent or the commodity), and its units and fill
    rates: `data.py NAME` now prints each column's type and fill (dams' `height` 36 %);
  - years as int (`opened` was a string, `lvl` a float);
  - `exact=True` said to exist; it does not yet, and the text now says so;
  - the snippet ran only after adding the imports, and now runs as printed; `keep` is in two lists, not all.
- **Draft 7** (2026-12-18) built the first `tests/map/listcheck.py`. Run on all 22 lists, it found what no reading of
  the docs had: rivers whose mouth is a candidate, not a row (decision 5), and four items given to the wrong place
  (decision 6). Its rules were tuned on the run: a river known only by its local name is named, `name@lon_lat` is an id,
  a mouth in a lake may be a name.
- **Draft 8** (2026-12-18) built the link report (step 8). Its first run ranked `First`, `Temple` and `Zealand` among the
  most-missed places, so it now skips words and names inside longer names; and it counts only the files links.py reads.
- **Draft 9** (2026-12-18): the reader in JS, `rows.js`, with `rowscheck.mjs` holding it to data.py's rows.
- **Draft 10** (2026-12-18, a bug hunt on the new code with made-up edge cases): both readers now take a region line
  under another country by its code (its name is not the country's), know the .more.csv's header by being the same
  line, and read Windows line ends alike; listcheck tells two places from one area in pieces by kind (points 5 km,
  areas 600 km), which moved La Soufrière (two volcanoes, 300 km apart) to the wrong items. In the notes' dates:
  `1914-18` is 1914-1918, `300s BC` is BC, and a decade or century is one only when written so (`2000-2009` a range).
- **Draft 11** (2026-12-18): units in both readers and mines' output as a number, so a chart labels its axis without
  reading the header's prose (the fifth review's complaint).
- **Draft 12** (2026-12-18): listcheck's outlier rule, and through it the feet-as-metres peaks fixed at the source.
- **Draft 13** (2026-12-18): why two rebuilds gave 65 and then 81 river candidates. A river with no item is keyed
  `name@its mouth`, rounded to 0.01°, and a rebuild moves a mouth by one step (`Sissari@95.26_27.68` ->
  `@95.27_27.68`): its row was "not found" (33) and came back as a candidate. `lists.save` now matches such a key as it
  matches `at:` keys (the same name within 0.1°), and the row takes the new id. lite.py rerun at night: 16 rows not
  found (real changes: items that merged), 64 candidates. A key that is a rounded place is a weak id; the proposal's
  `_id` columns (decision 2) should hold items where there are any, and this tolerance where there are none.
- **Draft 14** (2026-12-18): listcheck's `stale` rule, and lists.save matches a river whose id changed kind (an item
  gained or lost: Uaupés lost Q14290, Sông Cổ Chiên Q5137559) by its name and mouth. lite.py rerun at night: 13 rows
  not found, 61 candidates, 11 stale.
- **Draft 15** (2026-12-18 morning): the stale rule found its first real bug -- the Little Colorado fix had cut the
  headwaters of rivers whose sources are named "North Fork" or "North Branch". `OTHER_RIVER` is now only "little" and
  "lesser"; full rebuild 03:10-05:06, mapcheck 0 globe-filling polygons in every copy, offline f1f26c7273. listcheck:
  11 candidates (was 61), 15 tributaries waiting (was 30), 2 stale (was 11); rowscheck: all lists read the same.
  Screenshots: the Little Colorado still a river of its own; Michigan's Flint drawn again. Lesson for the proposal: a
  check that compares a list with what the tools drew (stale, cand) catches tool regressions a format check cannot, so
  `listcheck` belongs in the rebuild chain, after lite.
- **Draft 16** (2026-12-18): step 7's first half -- `generated/map/countries.csv` from world.txt's `@countries`
  (code/tools/map/countries.py, in the rebuild chain after lite). Review: the areas keep world.txt's two digits
  (Germany 360000, not 357588); the exact value belongs to the facts table (step 3), not here, so a chart of areas
  should say "rounded".
- **Draft 17** (2026-12-18): reviewed draft 5's "timezones.csv and groups.json read countries.csv instead of
  repeating the names" against the files. timezones.csv's 270 country names all equal world.txt's, groups.json holds
  codes plus continent and kind (all 248 equal), and the map page (zones.js) never reads timezones.csv's name column. Rewiring two tools to save a column
  nobody reads is cost without gain; a repeated fact in a *generated* file is safe as long as something checks it. So
  countries.py now prints any difference (tested by renaming DE in a copy: caught). Rule for the proposal: generated
  files may repeat a fact for readability; hand files may not.
- **Draft 18** (2026-12-18): step 3's table, built from the caches instead of new queries (the tools had every
  exact value already; only the place to read it was missing). Review: the first idea, "exact=True gives the exact
  value", would have shown Buenos Aires with Wikidata's 3,121,707 (the city proper) where the list says 14M (its
  metro), and Dhaka 16.8M (2017) for the list's 37M. The rule "only where it rounds to the cell" keeps the exact reading a *refinement* of the list, never a correction;
  where they disagree the list wins, and the disagreement is the list owner's to see (438 of 5,881 cities agree).
- **Draft 19** (2026-12-18 morning): an outside review of drafts 15-18 (fixed: densities below 1 rounded away in
  countries.csv -- the Falklands 0.4 --; note links that open the wrong one of several identical lines, now with the
  occurrence `&n=`; a dead "exact elevation" rule removed; rowscheck now fails if no row takes an exact value). Two
  regressions the rebuilds then showed, both from steps that read what an earlier run wrote:
  - an island's item: the any-unit area match let Saint Vincent's landmass take the *country* "Saint Vincent and the
    Grenadines". An island's own item now goes first, but only one whose Wikidata area fits the landmass -- the first
    version of the rule named Aruba "Isla di Oro", Bouvet Island "Norris Reef" and Montserrat "Little Redonda", islets
    without an area. Viti Levu (was "Fiji"), Antigua, Bahrain Island, Singapore Island, Babeldaob, Rarotonga are right now.
    The islands *list* still holds the country rows (Fiji Q712, Antigua and Barbuda Q781, Bahrain Q398, Singapore Q334,
    Palau Q695, Cook Islands Q26988); their islands wait in generated/map/candidates/islands.csv. Swapping them is a row
    change, so it is the owner's (decision 7).
  - a river's last stretch: `water.py items` writes the items it finds into rivernet's *input* too, so a rerun of
    rivernet alone (without `water.py rivers` first) gave a different network: 8 more tributaries waiting on stubs such
    as "Lopori" under the Lupori or "Гарынь" under the Gorin. A stub whose names are among the labels of the river
    flowing into it now takes that river's item, and lite.py makes the two one row (12 such stubs). Result (rebuild 08:29, items now after
    riverlevels, which writes the mouths): the Lupori and the Gorin end in their real mouths again; 10 stubs the list
    already had as rows of their own (Maros, Szamos, Sebes-Körös, Oklahoma, Bubi…) are now `stale`, drawn as part of
    their river -- removing those rows is the owner's call.
  Lesson for the proposal: a tool that writes into its own input makes a partial rebuild differ from a full one, so a
  list can change with no change to the code or the data; such a tool should write a separate file, or the chain should
  always start where that input is made. Not changed yet: which network is better (this run also put the Kyonga into
  the Parabel and the Isakova into the Chikshina, both "inland" before) wants a comparison after the next full rebuild.
