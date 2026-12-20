# welle -- the design of the viewer

What the page is for: a knowledge base read as an outline, where whatever is chosen is also SHOWN (a molecule
turning, a place on the globe, a figure, an animal in 3D, a live physics topic) and EXPLAINED (its text, where it sits,
what else says it). The logic first; the notes grow later, and every view below works from the notes as they are.

## The four panes

    ┌──────────┬──────────────────────────────────┬────────────────────────┐
    │ folders  │ CENTRE: the outline, navigated   │ RIGHT: the visual      │
    │  files   │ (a file's sections and items,    │ of what is chosen:     │
    │  sections│ the tree of life, the table...)  │ tabs when there are    │
    │ (the     ├──────────────────────────────────┤ several (picture, 3D,  │
    │  tree)   │ BOTTOM: the text detail of what  │ map, figure, topic)    │
    │          │ is chosen (its path, its whole   │                        │
    │          │ text, its years, other names,    │                        │
    │          │ where else it is named, facts)   │                        │
    └──────────┴──────────────────────────────────┴────────────────────────┘

- LEFT, the tree of the notes: folders > files > the open file's sections (its outline, the section read marked).
- CENTRE, navigation: what is read and moved through. A click or ↑ ↓ chooses a line; ← → folds and opens it. The
  address keeps the choice (`#/notes/history/earth?l=49`), so a link or a reload opens the same line -- every way of
  choosing a line (a click, the keys, a row in the bottom pane, a ⚛, the time lens) goes through `chooseLine` in
  `select.js`, which keeps the address.
- BOTTOM, the text detail of the chosen thing; RIGHT, its visual detail. Both follow the choice, never the
  scrolling, so reading on does not lose what is shown.
- Narrower than 1100 px the centre takes the whole width and the visual sits beside the text under it; on a phone
  (820 px) both are one sheet over the bottom -- the visual on top, the text under it -- that a choice opens and ×
  closes, the folders a drawer.
- Only the views with a choice have the panes: the notes, the elements, the tree, and the lists of lines -- search,
  the timeline, A–Z, the gallery -- whose rows choose in place (code/js/welle/listchoice.js). Home, a folder and the cards are
  pages to go from, the centre alone.
- The panes' sizes are dragged on their borders and remembered (localStorage `welle:panes`).

## A choice and its lenses (code/js/welle/select.js, code/js/welle/lenses/)

A CHOICE is a small object: `{ kind: "line", fi, li }`, `{ kind: "taxon", i }`, `{ kind: "element", z }`,
`{ kind: "molecule", tok, name }`. Every view chooses through `select(choice)`; nothing else draws the bottom or
right pane. Views that mark the choice themselves (the reader's highlighted line) listen with `onChoice(fn)`.

A LENS is one way of looking at a choice. Each is a module in `code/js/welle/lenses/` with the same three parts:

    export default {
      id: "place", label: "map", icon: "◍",
      find(choice) { ... },             // what this lens sees in the choice: subjects { own, name, tab?, ... } (lookups only)
      show(subject, stage) {},          // RIGHT: draws into the stage; returns stop() when it animates or loads
      facts(subject) { ... },           // BOTTOM (optional): what is known about it, in words
    };

The right pane lists every (lens, subject) found as tabs, in the order of `lenses/index.js`, and opens the lens
chosen last if the new choice has it (moving down a list of animals stays on "3D"; localStorage `welle:lens`). Only
the open tab is drawn. A subject is the line's OWN, or -- for the picture, place, model, figure, graph, topic, body,
taxon and time lenses -- one of a line above it (`lenses/util.js` onLine: up to the section's header): the items under
`Carthage` keep Carthage on the globe, the items under `#Triangle` the triangle. Such a tab is marked ↑.

| lens | sees | draws | from |
|---|---|---|---|
| picture | a line with one of welle's pictures | the picture | `generated/welle/pics` |
| molecule | a line's formulas | the molecule turning (code/js/welle/mol.js) | `index.json` chem |
| element | an element chosen in the table, or a line whose entry is an element's name | its shells and outer orbitals | code/js/welle/chem.js (the table; under it the subatomic particles' table, code/js/welle/particles.js) |
| particle | a particle chosen in the table under the elements (`#/elements/electron`), or a science/physics line naming one or a family (`Electron:`, `Quarks:`, `Bosons:`) | the particle: its symbol, charge, spin, mass; a hadron as its quarks (colour charges, their charges summed); and all the masses on one log scale (< 1 eV to 173 GeV), the chosen marked | code/js/welle/particles.js: the Standard Model's 17 and 3 hadrons, values rounded from the Particle Data Group |
| taxon | a taxon (a line, the tree view) | its lineage and its relatives as a small tree | `generated/welle/tree.json` |
| time | a dated line | its span among its section's dated lines and on the scale of all time | `notes.json` years |
| place | a country, region, city, mountain, river, sea, battle... named | a globe turned to it, the thing drawn on it | `generated/welle/geo.json` (from `../map`) |
| figure | a term of `science/geometry`, `abstract/shapes`, `science/physics`, `nature/minerals`, the two cell files | the figure (an angle, a conic, a polygon, a solid turning; a wave, the forces on a block, an orbit, a crystal's cell, the spectrum; a cell -- animal, plant, fungus, bacterium, or a prokaryote beside a eukaryote -- its named part marked) | code: code/js/welle/lenses/figure.js (a table per file), code/js/welle/lenses/physics.js, code/js/welle/lenses/cell.js |
| graph | a term of `science/graph_teory` | a small graph of the kind, what it is about marked | code: code/js/welle/lenses/graph.js |
| compare | an item of a section whose items say quantities (`Ganymede: 5.3 Mm`), or its header | its section as bars on one scale, the item marked, a click choosing another | the notes' numbers: code/js/welle/lenses/compare.js |
| table | a term of a section whose terms carry facets (`- source: …`), a facet, or the section's header | the section as a table: its terms as rows, their facet labels as columns (synonyms folded), the term marked, a click choosing a row's or a cell's line (2026-12-17) | the notes' facets: code/js/welle/lenses/table.js |
| kin | a line naming 2+ living things as examples (`swimmers: shark / ichthyosaur / dolphin`) | them on the tree of life cut down to them, the groups they part at named | tree.json `named`: code/tools/welle/tree.py |
| family | a line of a story's genealogy (`Geb + Nut => Osiris + Isis + Set + Nephthys`), a section of them | its families: parents, partners, children; the header all of the section's, generations as columns | the lines themselves, read in the page |
| flow | a line writing a sequence with arrows (`evaporation -> condensation -> precipitation`, `grasses -> hares -> fox + cat -> birds of prey`) | its steps one under another, numbered; a line's several chains side by side; a return to its start a cycle | the line itself, read in the page |
| topic | a section or term a mathphys topic is about | the live topic (`../mathphys`, embedded) | `generated/welle/links.json` |
| model | an animal, plant or building the game models | the model in 3D (`../multiverse/assets.html`, embedded) | `generated/welle/links.json` |
| body | an organ, bone or muscle `../atlas` has | the atlas turned to it (embedded) | `generated/welle/links.json` |

## Data: what is reused, not added

`code/tools/welle/links.py` (after `code/tools/welle/index.py`) matches the notes' names (`index.json` entries) against what the other
apps already have, and keeps only what matches:

- `generated/welle/geo.json` -- from `../map/full/world.topo.json` and `../map/data/*.csv`: the land (simplified to ~10 km),
  each country, region, sea, desert or range the notes name (its outline), each city, peak, monument or battle
  (a point) and each river (its line, from `rivers.topo.json`). Loaded the first time the map lens opens.
- `generated/welle/links.json` -- per line (`"fi:li"`) its place id, model path, mathphys topic and atlas structure ([name, key]),
  per taxon its model; and the tables those point into: places [name, kind, lon, lat, what], models [name, group],
  topics [title, branch]. From the mathphys topics' titles and multi-word tags (`../mathphys/topics`), the game's
  models (`../multiverse/assets/index.json`), the atlas's structures (`../atlas/data/catalog.json`).
- Run by `code/tools/welle/index.py` at its end, in `../map/.venv`'s Python (shapely simplifies the outlines); without it the
  notes build as before and the lenses that need links show nothing.

Matching is by name, folded (accents, case, a plural's s), and limited to the folders where it means that thing:
"Cell" the biology term and "Cell" in IT stay apart, a model only for biology, nature and culture.

## Speed

- A lens's `find` is a lookup in maps built at load, never a scan of the notes (compare reads a section's 40 items at
  most, once, then keeps it): all fifteen lenses over all 39,000
  lines take ~7 µs a line (measured), so a choice costs well under a millisecond before drawing.
- Measured 2026-11-20 (fifteen lenses, local, headless Chromium): ready ~0.58 s after the page opens (notes.json
  2.1 MB, index.json 1.1 MB, tree.json, links.json in parallel, under 30 ms each); a tab drawn in 1.4-4.2 ms (flow,
  kin, time), the whole Greek family (257 people) 19.6 ms. At phone width (400 px, the sheet layout) family and flow
  checked: the tree, the steps and two sequences side by side fit without sideways scrolling.
- Review 12 (2026-11-20, readability of the whole, not a feature): done -- one SVG maker `svgOf` (data.js, was five
  copies), one `clip` (six), `factRow` (util.js, seven); the finders `subjectAt` (kin's `namedAt`), not `at`; names
  that shadowed others renamed (compare `unitScale`, family `arrowKeys`, taxon `text`, flow `stepCount`); flow's
  subject `name` like the others' (its tab's tooltip was blank); dead code gone (`fileOf`, `ORGANIC`, `.tree-pic`,
  `show`'s unread third argument; exports used in their own file only). Coverage and each lens's lines the same
  after. Then the larger ones: `whenSized(area, fn)` (util.js) for five lenses' wait-a-frame-then-size, not drawn
  into a closed tab; one `headerAbove` (data.js) for family, time and place; `rovingFocus(area, selector)` (util.js):
  compare's 40 bars one tab stop, as family's tree, ↑ ↓ between; picture's and molecule's subjects `fi, li` like the
  others'; globe.js's `globe()` 140 lines to 91 (`projection`, `pen`, `placeName` at module level); physics.js's
  ladders (~60 lines) removed -- compare draws those sections, reading a definition's ` = ` value too now (`Light year
  (ly): … = 9.5 Pm`; light years and parsecs in metres): 64 of the ladders' 66 lines, the 2 others no value (a
  sub-header) or the spectrum's own figure. Coverage 44.9% before and after.
- Review 13 (2026-11-20, of review 12's refactor; nothing serious): an arrow key on a list's first or last item went on
  to the page's ↑ ↓ through the notes -- an arrow on an item is the list's now, at its ends too; compare's click-focus
  kept from a draw that never came stole the focus later -- now the clicked row's own `fi:li`, cleared at each draw;
  the ` = ` value read equations (`1atm = 760mm`, `p² + 2pq + q² = 1`), lists (`…, IV = 100%`) and chains -- now only
  a phrase's: 3 lines in all, the AU, light year, parsec; unused imports, README's ladder. Coverage the same.
- 2026-11-20, recipes on the globe: culture/recipes is sorted under countries (`# Spain`, `# Japan`), its dishes no
  places (`Tortilla`, `Bologna` are towns too) -- links.py `HEADERS_ONLY` matches such a file's `#` headers alone, a
  dish showing its section's country (the place lens's line above). 25 headers, all right (Scotland a region, Asia and
  Europe continents; Korea, UK, the adjectives not); nothing else in links.json changed. Recipes 254 of 439 lines with
  a visual; all 45.6%.
- 2026-11-20, the cell's parts (code/js/welle/lenses/cell.js, in the figure lens): one cell drawn as the textbooks do -- membrane,
  nucleus, nucleolus, ER (rough its ribosomes), Golgi, vesicles, mitochondria, lysosome, peroxisome, centrosome,
  flagellum; a plant's its wall, chloroplasts, vacuole -- the part a term names marked and named above the cell. 26
  terms of biology/cell and review/biology/cell (`Endoplasmic reticulum › rough` by its parent), 45 lines their own
  figure, 9 a term's above; all 45.7%. Code, not data: the cell anatomy that waited on data no longer does.
- Review 14 (cell figures, recipes, namesakes), fixed: a bacterium's `Cell wall`, `Flagellum` and the `Prokaryotic cell`
  section drew a plant's or an animal's cell -- now a bacterium drawn (capsule, wall, nucleoid, plasmids, pili,
  fimbriae, flagellum); the `Prokaryote <> eukaryote` contrasts the two side by side, the part marked in each (nucleoid
  <> nucleus, 70S <> 80S); a fungus no longer a plant (no chloroplasts); smooth ER drawn apart from rough; parts moved
  apart where they overlapped; a part's name kept in the canvas by its width in pixels; `Cilium`, `Cell membrane`, the
  cytoskeleton (fibres drawn only when named) added. NAMESAKES found by the line's words, not its number (a line
  written above no longer undoes the split); a bracketed role kept; the facts say `Perses (son of Helios)`. Recipes'
  HEADERS_ONLY checked fine: dishes under a non-country header get no country. All 46.0%.
- Review 15 (the rewritten cell.js): every line's figure right, nothing throws; only layout touches -- actin rings, a
  mitochondrion and a vesicle, the centrosome and nucleus, the plant's mitochondrion and vacuole, the flagellum's tip
  at the canvas edge, intermediate filaments on the ER -- all moved apart, checked in screenshots.
- Review 16 (closing, the round's files checked by script against the data): no wrong result, no exception path. Two
  comments corrected (crocodiles match by `Crocodilia` -> crocodile, not COMMON nor the notes' gloss), two CELL keys no
  line reached (`ribosomes`, `cell wall`) dropped; the cell files still 71 lines their own figure. Nothing open.
- Review 17 (confirming, of the state after 16): nothing to change. Checked by script: CELL 71 lines their own figure,
  every key reached; family's find and facts on every mythology line without an exception, namesakes as meant;
  COMMON's and DESIGN's claims hold; the Congo and recipes rules fire only where described. (Kept: `S 0-20: Peru,
  Brazil, Congo` in geography/countries is the Republic -- that file writes the other `DRC` (line 35, 80-100M) and
  `Congo` for the Republic (line 54, 6-6.5M: right for it), and the Republic lies mostly between 0 and 5° S: in the
  band. Settled by the file's own usage, not a judgement left open.)
  Then in the page: each of the 15 lenses found and shown on a real line, its facts built, stopped -- no error, none
  unhandled. The cycle's round ends here with no open item.
- Only the open tab is drawn; a drawing is canvas or SVG, under ~5 ms, and an animation stops when its tab closes
  or the page is hidden.
- The embedded apps (mathphys, the model viewer, atlas) are iframes made when their tab first opens and then KEPT,
  one per app, hidden while another tab shows: the next topic or model is a change of the frame's address, not a
  new page.
- Moving with ↑ ↓ draws the panes ~100 ms after the last key, so holding a key runs through the lines smoothly.
- A frame is shown only once its page has taken the thing asked of it (`frames.js` settle): never half set up.
- Drawings that take over 30 ms are logged (`console.debug`), to find the slow ones.
- `geo.json` and the frames load only when wanted; the first paint needs only `notes.json` and `index.json` as before.

## Code

- One module per concern: `select.js` (the choice, the panes), `panes.js` (layout, splitters, the phone sheet),
  `detail.js` (the bottom pane's text), `lenses/*.js` (one lens each, registered in `lenses/index.js`), `frames.js`
  (the kept iframes). The lenses share `lenses/util.js` (finding a subject, a stage's caption, a sharp canvas),
  `lenses/draw.js` (the figures' and graphs' drawing kit, the turning solids) and `lenses/globe.js` (the globe).
  The all-time scale (`u`, `ERAS`) is in `gantt.js`, shared by the timeline view and the time lens: a lens imports
  a view only for its pure lookups (tree.js `pathTo`, `href`, `taxonKids`, `taxonSize`), never its drawing.
- A lens that throws (its data missing, a bug) is left out with a console warning; the other tabs and the text still
  show. Animations draw only while their canvas is visible (a folded pane, a closed sheet: paused) and end when it
  leaves the page.
- Import cycles: `reader → chem → select → lenses → tree` evaluate before `select.js` and `chem.js` have run, so a
  lens must not USE their exports at the top level (only inside functions).
- CSS a file per part: `base` (tokens, top bar, sidebar), `panes` (the layout), `reader`, `views`, `chem`, `tree`,
  `lenses` (the panes' content).

## Adding a lens

1. `code/js/welle/lenses/<name>.js` with `find` (a lookup: a Map or `D.links`), `show`, optionally `facts`;
2. its line in `lenses/index.js` (the tabs' order);
3. if it needs data from another app, a matcher in `code/tools/welle/links.py` writing into `links.json`'s `lines`.

## Next

Proposals, ranked by value for the effort (2026-11-20). Each uses data that exists; none adds notes. Counted in the
page: 46.0% of the 35,740 written lines have a visual. By folder: history 83%, geography 83%, culture 54%, stories
63%, economy 35%, biology 33%, science 30%, life 21%, it 2%. The largest gaps are terms explained in words
(drugs 982 lines, medicine 616, protein 569, genetics 473, chemistry 448, finance 350) and it/'s code (css 260,
html 224).

| # | proposal | why | effort | data |
|---|---|---|---|---|
| 15 ★ | **Terms (a concept map).** A term's own line names other entries, and other lines name it (`index.json` mentions, turned around at load). Draw the term in the middle, the terms its line uses on the left, the lines that use it on the right (grouped by file), a click choosing one. Keep it readable: entries of the same file first, at most 12 a side, short common entries (`Ego`, `Energy`) only where the file defines them. | Most uncovered lines are words, but they are not alone: definitions that name another entry -- finance 205 of 271 terms, logic 97 of 131, medicine 331 of 505, drugs 366 of 688, protein 346 of 421, genetics 203 of 285; 19,114 lines name an entry. This replaces #14's "words alone wait on data". | M | index.json mentions |
| 16 ★ | **Labelled diagrams.** cell.js's engine (parts, kinds, the named part marked, `placed` for two side by side) becomes `lenses/diagram.js`, with the cell as one table of several: Earth's and the atmosphere's layers (geography/geography, 10 terms), a flower (review/biology/plant-body, 12: sepals, petals, stamens, anther, pistil, stigma, style, ovary, xylem, phloem, stoma, root hair), a mushroom (biology/body-plant: stipe, volva, gills), a church (culture/arch_styles, 34: apse, buttress, flying buttress, spire, steeple, rose window, tracery, dome, cupola, onion dome, cornice, column), protein structure (biology/protein, 10: alpha helix, beta sheet, hairpin, Greek key, coiled coil, barrels). Their sections follow by ↑. | the cell showed that a part marked in its whole explains a term at a glance; ~70 terms more, each a few lines of drawing | M (S a table) | none: code |
| 17 ★ | **Live code for it/.** HTML and CSS lines are snippets (`<strong>: important`, `selector { property: value }`, `<em>`, `!important`): render each in a sandboxed `srcdoc` frame (no scripts) on a sample text, the source beside. it/svg's shapes the same way. | it/ is 2% covered (30 of 1,760 lines); ~106 snippet lines in html and css alone, and the rendering is the meaning | S | none |
| 18 | **Medical words to the body.** A table of ~40 Greek and Latin roots (hepat- liver, nephr- kidney, gastr- stomach, arthr- joint, rhin- nose, blephar- eyelid, dactyl- finger, encephal- brain...) reads a term and opens the atlas at that organ (the body lens). The suffix becomes the caption (`-itis` inflammation, `-ectomy` removal, `-scopy` looking in, `-megaly` enlarged). | 73 terms in medicine, diseases and drugs (Hepatomegaly, Rhinitis, Nephrectomy, Arthroscopy, Dactylitis) and every new one; medicine reaches the atlas without new data | S | atlas catalog; a table in code |
| 19 | **Board moves.** life/games' chess pieces and fairy pieces as an 8×8 board with the squares a piece reaches, read from the notes' own words (`1 straight / 1 diagonal`, `2 + 1 straight`, `camel: 3 + 1 straight`, `amazon: queen + knight`). | ~15 pieces, their variants by ↑; the words are a move pattern, so they can be drawn exactly | S | none |
| 20 | **Where the visuals are.** The centre marks lines with a visual of their own (a small glyph per lens in the gutter), worked out for the rows in sight only (~7 µs a line), plus a filter "lines with a visual". | Browsing a file shows at once where there is something to see | S | none |
| 21 | **A check in one command.** `code/tools/check` runs what reviews 12-17 ran by hand: every lens's line count, a smoke `show` of each lens, and a diff of links.json and of the counts against a kept snapshot (`code/tools/welle/coverage.json`). | A change that loses lines or throws is caught before review; the numbers here stay true | S | none |
| 22 | **Pin a visual.** Keep one visual while choosing another: two globes, a molecule beside its element, two cells. A pin in the tab bar; the pinned one sits above the live one. | Compare across the notes (Ganymede against the Moon, a prokaryote against a eukaryote elsewhere) | M | none |
| 23 | **Load less at first.** Measure, then split `index.json`: its mentions (most of its 1.1 MB) loaded when the text pane or #15 first needs them. | Ready ~0.58 s now; the first paint should not wait for what it does not show | S | none |
| 24 | **Cards from the visuals.** A marked part with its name hidden -- an organelle, a place on the globe, a figure, a family member -- as a question, fed to PROPOSALS.md's shared review queue. | The visuals become practice, not only reading | M | the shared queue |

Order to build: 21 first (it guards the rest), then 17, 16, 15, 18.

## Done

The earlier proposals, all built or decided (2026-11-19/20). The items once left for the data -- namesakes, `Congo`,
the recipes, the cell's anatomy, common names -- were each done in code (see Speed's dated notes): none is open.

| # | proposal | why | effort | data |
|---|---|---|---|---|
| ~~1~~ | **done** (2026-11-19): 60 terms in `lenses/physics.js`, and the energy, speed and distance ladders (since 2026-11-20 compare's bars, the ladders' own code gone). **Physics figures**: oscillation (amplitude, wavelength, period, damping), interference, superposition, the forces on a block (weight, normal, friction, tension, buoyancy, lift, drag), displacement vs distance, the seven crystal systems turning | `science/physics` has 624 lines and no visual yet; the figure table takes a term in a few lines | small | none: code |
| ~~2~~ | **done** (code/js/welle/listchoice.js): a click chooses in place, ↑ ↓ the next, Enter (or the file's name ↗ in the text pane, or Ctrl-click) opens the file; the address stays the list's. **The timeline, search, A–Z and gallery choose too**: a bar, a result or a picture selects its line in place (the panes beside the list) instead of leaving for the file | one way of working everywhere: browse a list, read and see without losing the list | small | none |
| ~~3~~ | **done** (2026-11-19): a place shows its section's others as dots (a click chooses its line); a line with 3+ places under it shows them all, fitted. **A section on the globe**: a header's places together (the satrapies under `Achaemenid Empire`, the battles of a war), numbered in the notes' order or by year | history and geography read as maps; the links exist line by line already | medium | links.json |
| ~~4~~ | **done**: `[` `]` the tabs, Esc the sheet closed or the choice let go (folding by key left out: the ▾ is one click). **Keys for the panes**: `[` `]` the visual's tabs, `t` text / `v` visual folded, `Esc` the choice cleared | moving with the keyboard only | small | none |
| ~~5~~ | **done**: chosen from a list, the line's siblings as chips (`beside it`); the mentions grouped by file. **Related lines** in the text pane: the line's siblings under its header as a compact list, and the same name in other files grouped by file | "what else is here" without scrolling the middle | small | notes.json, mentions |
| ~~6~~ | **done**: links.py writes generated/welle/back.json (210 KB, read only when first needed; a place keyed by the map's own name and cat -- `Monte Etna|point`, `Paraná|river` not the state; each thing's count beside its first 12 lines); `welle.js` (the same file in map/js, atlas/js, multiverse) gives the lines, the map's panel, the atlas's panel and the asset viewer's bar list them, each a link to its line. **Back from the other apps**: the map, the atlas and the game link a thing to welle's lines (`welle/#/notes/...?l=`) through a small reverse index written by links.py | the apps become one thread (PROPOSALS.md "Shared") | medium | links.json reversed |
| ~~7~~ | **done** (2026-11-20: a name's first part, after the whole -- `Colosseum, Rome`, `Alhambra + Generalife, Granada`, `Masseter + Temporalis` (code/tools/welle/links.py `line_names`; `+` not for places: `USA + Canada + Mexico` is all three; not a slash's names: `Dubrovnik/Ragusa` cut to Ragusa is Sicily's): 86 links more, 0 changed -- 22 models (Colosseum, Pantheon, St Peter's, Cologne, Blue Mosque…), 58 places, 6 atlas parts. Recipes looked at and left: 27 lines name 2+ of the game's foods, nearly all onion, garlic, tomato -- no picture of a dish. 2026-11-20: a whole the atlas has only in parts -- `deltoid`, `trapezius`, `pectoralis major`, `retina`, `jejunum` -- by its name at one of its parts, the left's (code/tools/welle/links.py `body_names`, `PART_OF`; the whole's name exactly, not `medial`): 152 -> 165 lines to the atlas; 2026-11-19: the game's food, tools and pots, and the trades' workshops matched -- 453 -> 496 lines with a model; a fruit before its tree where food is the subject; no plant in the body's files; the apple's framing fixed; mathphys topics may name the notes' words in `terms:` -- 8 lines so far; the economy's files about states, energy, industry, war, transport matched to the map -- 320 lines more (the countries'
exports, dams, refineries, bases; a city before its namesake in war and industry; not the stories: `Phoenix`, `Medea`,
`Naga` are towns too); a line in a file without headers has its paragraph's places beside it on the globe; a line LISTING places after its
colon (`Hoover Dam: USA, Colorado River, Lake Mead`, `India: Delhi, Kolkata, Mumbai`, a crop's producers) shows them
all -- 231 lines, each place linking back to them too; lakes given a point (they all lay at 0° 0° in the groups); left: more terms as the notes grow). **More matches, not more data**: mathphys topics tagged with the notes' own terms (one tag list per topic), the game's plants and buildings matched through the tree's other names | the lenses fill in as the other apps grow; no new data in welle | ongoing | the apps' own Closed 2026-11-20 -- what is left has nothing in the data to show, or would match wrongly: arch_styles' elements (`lunette`, `eaves`, `cornice`, `pendentive`) have no model; a model by its plural (3 lines: roof, coffer, colonnade) or by its last word (`Gable` -> the Thai gable, `Bastion` -> Fisherman's Bastion, `Athens:` -> the Acropolis) more wrong than right; the cells' and directions' words (`stratum basale`, `dendrites`, `lateral`) no structure of the atlas; drugs, finance, CSS, HTML terms with nothing to draw. New matches come with new data (the plan: data volume later). |
| ~~8~~ | **done**: the 71 mineral lines naming a crystal system show its cell (`crystalAt`, physics.js; the hexagonal one as its prism); their formulas were the element's compounds already. **Element ↔ minerals**: `nature/minerals` lines with a formula as molecules or, for a salt, its ions and lattice (the crystal systems of 1) | chemistry and geology meet | medium | index.json chem |
| ~~9~~ | **done**: a click in the notes is a step in the browser's history, a key is not (`chooseLine`). **A choice's history**: back and forward through the lines chosen (the address already keeps each; `pushState` for choices made by a click) | browser back returns to the line read before | small | none |
| ~~10~~ | **done** (2026-11-20, code/js/welle/lenses/compare.js): a section whose items each say a quantity after their colon, as bars on one scale (a range from its low end to its high; a log scale where they span 50 times or more; one measure's sizes converted -- `Triton: 2.7 Mm` among moons of km; bare whole numbers are codes, not amounts -- phone prefixes, tale types; ordinals and `3x` no units). After review 7: 635 lines in 85 sections -- moons, brainwaves, a trial's phases, markets, refineries, peoples, the energy mix, causes of death, and physics' ladders of energy, mass, distance and speed, the spectrum, blood values, the atmosphere, salinity, power lines. **Compare**: chosen because a count of every lens over every line (2026-11-20) found 11,087 of 35,492 lines with a visual (31%); the biggest gaps (drugs, medicine, proteins, genetics, finance, recipes, CSS) are terms with nothing to draw from data that exists -- the numbers between siblings were the one visual there unused. | the notes' own numbers turned into a picture | S | none |
| ~~11~~ | **done** (2026-11-20, code/js/welle/lenses/kin.js; code/tools/welle/tree.py `examples`): a line naming living things as examples -- in its brackets or after its colon (`Flippers: … (whales, seals, turtles, ichthyosaurs)`, `Monogamy: … (beaver, wolf, swan, owl)`, `swimmers: shark / ichthyosaur / dolphin`) -- shows them on one small tree: the tree of life cut down to them, the groups where they part named over their branches, a click opening one in the tree view. 401 lines, in the files with fewest visuals (animal and plant bodies, ethology, ecology, evolution, parasites, development). **Kin**: chosen by counting the lines with no visual by file (2026-11-20): of the biology files' gaps, these name taxa the tree already has. | convergence and kinship seen at a glance (the swimmers: a shark against two amniotes) | S | none: tree.json's own names |
| ~~12~~ | **done** (2026-11-20, code/js/welle/lenses/family.js): the stories' genealogies -- stories/mythology writes 113 lines `parents => children` (`Zeus +2 Themis`: his second wife; `mortal Aethra`, `nymph`; `A => B => C`), its 708 lines with no visual before. A line: its own families, its people's parents, its children's children; one named alone: all of theirs; the header: the section's all (the Greeks: 276 people, scrolling). A click on a person chooses the line they are born in. No build: a section read once, cached -- 5 ms over all lines. 643 lines; all lenses 44.4%. Review 10 fixed: `and` a partner only in a line with `=>` (titles -- `Noah's Ark and Flood`, `Romulus and Remus` -- were couples); a couple's names a few capitalised words; stories/mythology alone (stories/books' `Brother and Sister`); brackets set aside by depth before splitting (`Pan (goat legs and horns)`, nested `Oceanids (…(…))`); `A / B / C` joined to the one met already (`Khepri / Ra / Atum` is Ra), `Hermes/Dionysus` (both met) one of its own; a parentless partner moved within the passes, so their children after them (Leda's); a parent columns back led along the gap above its row; no family above the first header; a family is one `=>` (Slavic's one line); the chosen couple's line marked; the facts count what is drawn; Space, role, aria-label; the pane scrolled, not the page. 257 people in Greek. Then (2026-11-20): namesakes told apart by a table in family.js, `NAMESAKES` -- a name and the line naming the other one (Tyndareus's daughter Phoebe, not the Titan; Helios's son Perses, not Crius's; the Phoenix bird, not Agenor's son): each its own person, Phoebe no longer Leto's mother at Tyndareus's. A rule could not: of the people born of two unions, Eros and Aphrodite are one figure's variant myths, Perses two people -- wrong two times in three; the whole Greek family the largest block (Then: a section's families of no kin to each other drawn apart, largest first -- Priam's, Oceanus's; one tab stop, ↑ ↓ between people. A group named only in a bracket -- `12 titans (Oceanus, …)` -- has no parents for its members: the notes would need `Gaia + Uranus => Oceanus + …`. Chinese `Fuxi + Nüwa` is a couple without children: no tree, rightly) |
| ~~13~~ | **done** (2026-11-20, code/js/welle/lenses/flow.js): sequences written with arrows -- 250 lines of 3+ steps (pathways, cascades, food chains, cycles, dynasties, pipelines, an exam's steps), 207 of them in review/. Steps split outside brackets; a comma before another arrow, or a contrast's ` <> `, starts another chain; the last step ends at its comma (`… -> 2He4, temperature …`); `A + B` a step of two side by side. 217 lines, 160 with no visual before; all lenses 44.9%. Review 11 fixed: `=>` an arrow too (the urea and citric acid cycles), not `-->`/`<->`'s ends; the title a colon before the first arrow outside brackets, of any length (`Tooth types (mammals, front -> back): …`, `Angioplasty / … (PCI): …`), a step with a colon no sequence; `+` and the ` <> ` split outside brackets, ` <> ` two chains only where both sides are; a chain in brackets where the line has none (`Trophic cascade: … (wolves -> elk -> willows)`); a cycle counted without its return, two steps enough (`heart -> periphery -> heart`); several sequences wrap in a narrow pane; ↺ centred under the last ↓. 228 lines. Looked at after and kept: a header's chain (23 of them) is mostly a true sequence -- the cell cycle, ADME, the urinary tract -- or the order of its section's parts (`Organ systems: support -> control -> …`), or the shape of its rows (`Digestion by nutrient: site -> enzyme -> product`, each row under it that sequence): all fair to draw. A step's ` = ` is a chain's name (`membrane = secretory pathway`), a step's result (`+ APAF1 = apoptosome`) or its start (`whorls outside -> inside = sepals`): no one rule, the steps drawn as written |
| 14 | **considered, not built** (2026-11-20): contrasts -- 159 lines `A <> B` (`Ectotherm <> Endotherm: … <> …`), mostly review/ -- as two columns would restate the text pane's own words side by side: no picture of anything. The notes' structures with something to draw now each have a lens: numbers (compare), years (time), places (map), taxa (lineage), examples (kin), kinship (family), arrows (flow), formulas, molecules, elements, models, the body. What has no lens is words alone; it waits on more data |

Done before these: the four panes, eleven lenses (fifteen with compare, kin, family and flow; sixteen with the particles, 2026-11-20: a Standard Model table under the elements), links.py (see above).

Review (2026-11-19, a fresh read of the panes and lenses): fixed -- the keys lost after a link within the file; ↓
from a folded line; a fold stored on a wide screen blanking a phone's sheet; the globe's wheel after its flight; frames
after the pane moves (an iframe moved loads again); the sheet opened before measuring; hidden animations; a failed
geo.json retried; a throwing lens isolated; frames given up after 30 s with a message; the address kept by every
choice; the time lens's window round the chosen line; cancelled drags; resizes of a few pixels (a phone's address bar)
ignored; shared `lineMolecules`, `termKey`, `chooseLine`. And found while checking: geo.json had lost the Americas,
Eurasia and Australia (shapely simplifies a self-touching outline into parts, and only whole polygons were kept) --
links.py keeps every part now. Then: the shapes' simplification measured the short way round the date line (the US had a spike: 360° "wide"); a
name without its `River`/`Mount` matched only where the file's hint backs it (`Aria` (Herat) had been a river in New
Guinea, `Baker` a river; Ohio and Brazil's states now the states); fold state kept in the row's class; the lineage's layout numbers named (lenses/taxon.js).

A second review (of the lists choosing in place, the history, the globe's groups, links.py) found, and fixed: a list
refilled (a filter, a span dragged) forgetting its chosen row for ↑ ↓; Enter taken from a focused letter or chip; the
search's dropdown not closed by a click on a result; a back to the file's address drawing the whole file again; the
panes emptied and drawn again when a list's ↗ opened its line; Esc leaving the same address twice in the history (the
first line chosen in a file now replaces its entry); a group across the date line facing away (longitudes the short
way round); a header naming a place getting its parent's places; names over other dots or off the canvas's edges; and
in links.py `USA` the Usa River (country aliases), Brazil's states their rivers (politics prefers regions), `North`
and `West` places, `Amazon` the rainforest the river (a name without its `River` only where the file's hint names
rivers, and then a big one). Then: a river named without `River` (`Maya`, `Qin`, `Congo`) matched outside geography only where its line says
`river`; a phone's sheet a step in the history, so its back closes it (code/js/welle/panes.js).

A third review (the sheet's history, back.json, the other apps' back-links) found, and fixed: a sheet's entry pushed a
second time (a reload, a step back onto it) so × did nothing -- now pushed only where the entry has no mark, and the
sheet open or shut as each entry says; × after the address changed on the sheet's entry (a span dragged) stepping back
to the old address -- now the mark is dropped instead; a sheet left open over a view with nothing chosen, or after
turning the phone wide; back.json keyed by the notes' name (`USA`, `Mount Etna`), so the map found nothing for the
United States or Monte Etna, and a river and a state of one name sharing their lines -- now `name|cat` as the map
names them; a second notes box in the map's panel from a choice made twice while back.json came; a failed read of
back.json kept for good; the body files' list naming files that are not there and missing `biology/organs` (66 lines
more to the atlas). Then: a list view stepped back to is where it was left -- scrolled as it was, its line chosen
again on a wide screen (main.js `leave`/`revisit`, by address); the asset viewer frames a small thing near (an apple
filled its view by a tenth).

A fourth review found, and fixed: a choice made by the address (a deep link, a step forward, the table's keys) pushing
the sheet's step and cutting off the history's forward -- now only a choice after a touch or key pushes (panes.js
`addressChanged`); the timeline's scroll not restored (its rows come a frame later); a list stepped back to keeping
another address's choice; `select(null)` leaving the sheet open; places keyed by name sharing namesakes' lines (53
`Battle of …` points, `Amazonas` in three countries) -- now by wikidata or iso id (1476 of 1612), `name|cat` the rest;
`nature/geography` outside the geography files; a box of no size putting the asset viewer's eye inside it. Then: a tap
right after × waits for its step back (panes.js `whenStepped`: the address set before would be undone by it); the
place lens's "on the map ↗" names the place's id too (`#find=Amazonas&id=BR-AM`), the map opening that namesake.

A fifth review (the place lists, the history's waits) found, and fixed: lists on lines with no name of their own
(`1995: Austria, Finland, Sweden`, the time zones) never matched -- 250 lines now; a listed name taking the biggest
namesake (Memphis, Tennessee among the cities of Lower Egypt; Antioch, California; Valencia, Venezuela) -- now the one
nearest the list's sure places, a bare river only in a file of rivers (`Bulgaria, Congo, Paraguay`), a landform after a
land (`Calabria`, `Florida` the regions); a lake's dot on land (its box's middle) -- now a point inside it; a list's dot
choosing its own line again (now not a click); a section's places without its lists' places; the file's title taken
for a section (all the file its neighbours); an embedded app's hash change a step in the history (× then stepped back
in the frame) -- now replaced; the step-back fallback's timer not cleared; keys reading the choice while a step back
was pending; back.json filling a place's 12 lines with lists before its own lines. Then (2026-11-20): `Congo` alone is
the Republic of the Congo in a file listing the DRC as an entry of its own (`DRC: copper, cobalt` beside `Congo:
petroleum, wood`; `80-100M: DRC` beside `6-6.5M: Congo`), and `Democratic Republic of Congo` (no `the`) the DRC: 4
lines, no other change (links.json diffed). The Congo Crisis's `Congo`, under a sentence naming the DRC, unmatched still.

Then: a dot's name tries right, left, a line above and below before it is left out; the others are named by how many
are in sight, not in the section (Aswan's 11 African places, 2 of them in its view, were all unnamed). Lists: split at
`/` too (`Zambia/Zimbabwe`, 26 more lines -- the dams' countries and rivers), a bare river where the line is of a dam, a
bridge, a canal (`Aswan Dam: Egypt, Nile, Lake Nasser`), and a slash's two far apart (25°) taken as one place's names
(`Dadu/Beijing`: Beijing, not Dadu in Pakistan). Then a listed or neighbouring river is drawn as its course and a lake as its water,
under the dots (the dams' Nile, Zambezi, Danube, Lake Nasser) -- geo.json had their shapes already. Checked dark too. The map's
`Yanbu`` (OSM's English name, a stray backtick) is fixed in its cities.csv and kept so by map/build/points.py's
CITY_NAMES. `Congo` alone stays unmatched on purpose: the notes mean either country, and a wrong country is worse than
none.

A sixth review (the lists' new rules, the globe's waters) found, and fixed: a lake's dot on its biggest island (Toba on
Samosir: the islands, its other rings, now count as shore and as outside); the Great Lakes' area given Huron's dot (only
`l:` lakes moved); the atlas frame turned again on every redraw -- its `|` written bare, never equal to ours encoded --
so the user's own turn and zoom lost (0 turns now over two resizes); a far namesake with no other (`Nansha Bridge:
Guangdong, Pearl River` Mississippi's; `California, Victoria` the Seychelles'; `Madrid, Columbus` Ohio) -- now dropped
when far from the line's own place and the others (35°), or, on a line of no place, from a pair's other (60°; never a
land's or a sea's label: Russia's is in Siberia); a slash's alias diluting the share (`Vijayawada/Bezawada`); the slash
rule merging two lands (now towns only) and not wrapping the date line; clearChoice not telling the listeners (a line
left marked); the others' waters over the thing; ↑ ↓ scrolling the page while a step back was pending; revisit's sheet
shut before its deferred choice opened it. Also: a lake's islands filled twice (darker) -- the rings now one even-odd
path, islands land. Then an event of the year its line says is
chosen of its namesakes (7: Pydna 148 BC, the sieges of Constantinople of 626 and 1422, Arras 1654, Cassano 1799, the
Hellespont 321 BC, Bucharest 1918). Left, the map's data: no Langley in Virginia nor Lake Tahoe (the namesakes are all
it has); `Chang'an`, the Tang capital, is a small thing (2 Wikipedias) which lists pass over -- letting small things
in by the file's hint brought the Ural River into a list of mountains and a 61 km Yenisey, so not.

A seventh review (the compare lens) found, and fixed: a bound (`<90`, `>180`) drawn as an exact value -- now a bar
fading in up to it or out after it, with room after the scale's last (`Reflex: >180` reaches to 360), and `under 10 pm`,
`over 10mm` read as bounds; a trailing comma read into a number and a word after it as a unit (`1-7, own`, `5 fused
vertebrae`); only four sizes of four measures known -- now any SI prefix on m, g, t, s, J, W, Hz, V, l, Pa, eV, B and
per-units (`g/l`, `m/s`), stacked as the notes stack them (`µfJ`, `kPPJ`: physics' Energy and Mass, 50 decades each),
light years in metres; a range's two units (`10 pm - 10 nm`); a mix's first part (`64% Fe + 36% Ni`), a sequence's
terms (`0/1/P+Q`), `2π` taken as amounts; `Ga`, `ka` not years; a spaced `5 T` (tesla) read as 5 trillion -- only a
glued `5T` is; `20 000 km`; signed scales (magnitudes) as bars from 0 -- such sections left out; the share needed of
items over all of a section (now half the items valued, 60% of those in one measure: Atmosphere composition, Salinity,
the spine's regions in); an item that is also a header only showing its own items -- now both, two tabs (`cancer`
among causes of death, and the cancers); the chosen row out of sight in a long list (now scrolled to, focus kept after
a click); the log axis's ends in the caption's unit (`0.001 … 1000M` nm) -- now in SI prefixes (`1 pm … 1 m`, past
them `10⁻²¹ J`); a log scale starting at the smallest value, so it had no bar -- now a power of ten below it.

An eighth review (the kin lens) found, and fixed: a named group above another named one (`Example lion: Eukaryota ->
… -> Panthera`, Odontoceti beside Delphinidae) drawn as a group, its name cut to its column and without its common
name -- now a row of its own too (kin.js's SELF row, `~i`); the names' column a fixed 190 px, so long names ran out of a
narrow pane -- now measured; English plurals of Latin names unmatched (`reptiles`, `amphibians`, `plants`) and common
names joined by ` + ` never split (`Hawks + eagles`, `Frogs + toads`) -- now matched, as surer keys' seconds, so
`snakes` stays Serpentes; `Maleae` from `male` (a tribe's `-eae` left out); a discoverer's year as a name (`Koch [1882]`),
the kiwi fruit, the whale's melon, the gene GULO, a diet's `insects` -- now not; the facts' `all Life`. (Checked again 2026-11-20: crocodiles
match by their Latin name's English (`Crocodilia` -> crocodile), hyenas, camels, hippos by tree.py's COMMON below; `human` is the genus Homo.) Then
(counting the examples still unmatched): tree.py's COMMON gives ten taxa the common names the notes say but never give
them (`human` Homo, `fish` Osteichthyes, `hyena`, `camel`, `hippo`, `cattle`, `bee`, `mosquito`, `monotreme`, `bovid`),
and a Latin name's English comes from its other names too (`Plantae`, Archaeplastida's: `plant`, 17 lines) and from
`-poda` (`arthropod`): 401 lines. Found on the way, in the tree itself: a family extinct where its fact names an
extinct member after a `;` (`Equidae: …, grazers; Hippidion extinct` -- horses, bears, giraffes, hedgehogs, tapirs,
auks: 9) -- now its fact's first clause only; Perissodactyla under Artiodactyla (`Ungulates`, the notes' header, is
Artiodactyla's other name) -- now beside it. And a group's name may run over the column before it, with a halo where it
crosses a line (`Rept…` was `Reptilia`).

Then deep time's names (counting the lines with no visual: history/fauna's 281, its sections `Permian`, `Eocene`, no
years): code/tools/welle/index.py's `deep_time` -- the time scale's undated groups span their dated parts (`Paleogene`, `Mesozoic`),
and a line elsewhere that is but such a name takes its span (history/fauna, history/earth, geography/mountains: 41; not
culture's `Permian`, a people); the years read in billions and thousands too (`4-2.5 Gy`, `4.5-4 By`; `~10 ka` counted
back from now -- the year ~1000, not 1000 BC): 57 lines dated. And the time lens, as the others, shows the years of the
line above where a line has none (↑): 3,312 -> 5,668 lines; all lenses: 43% of the 35,740 written lines. Found on the
way: the time lens's section chart squeezed to a sliver -- `.viz-fill`'s `place-items: center` now centres and shrinks a
block's children in Chromium too; the lenses laid out as blocks (time, compare, kin) reset it.

Review 9 (of deep time): the Cenozoic had lent its span to the Quaternary's topic lines (`Sulfur cycle`) by the ↑
fallback -- a group of the scale now spans its parts only where none named as a period is undated (`Holocene` has no
years: the Quaternary, the Cenozoic none); the copies a name gives, and the groups' spans, are the lenses' only, not the
timeline's rows (`eons` had sat over all of antiquity); every unit counts back from one PRESENT, 1950 as the dating
sciences do (`10 ka` and `0.01 My` the same year; the data no longer changing with the calendar); names matched as the
scale writes them (`Quaternary: glacial periods`, `Hadean eon`, `Paleozoic` = `Palaeozoic`), one word of five letters
at least (not `Paleo`), not in chemistry (`Quaternary` a protein's structure); a date among words read too
(`Carboniferous ~312 Ma`, `dog domesticated >15 ka`): 68 lines dated. The taxon lens's long lineage scrolls. The time lens's caption says where years are a line above's ("· the years of what it is under"). Measured after: the
time lens on 5,694 lines; all lenses 15,327 of 35,740 written lines (42.9%), all `find`s 424 ms.
