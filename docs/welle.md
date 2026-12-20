# welle -- a viewer for the notes

The notes in `data/notes/` (copied from /home/martin/store/welle on 2026-12-09, and edited here since: data/notes is the newer copy) (plain-text outlines, one topic a file: `#Section`, `=Group`, `Term: fact`,
`- item`, `-- sub-item`, years in `( )` or `[ ]`) as one page: read, searched, put on a timeline, looked up by name,
learned from as cards. The notes are only read, never written: `code/tools/welle/index.py` makes `data/` from them, the page
shows `data/`.

    python3 code/tools/welle/index.py            # data/notes/ -> generated/welle/notes.json, index.json, generated/welle/pics/ (~4 s)
    (code/tools/welle/index.py also writes generated/welle/tree.json: code/tools/welle/tree.py, the tree of life -- and generated/welle/links.json, generated/welle/geo.json:
     code/tools/welle/links.py, the lines matched to ../map, ../multiverse's models, ../mathphys, ../atlas; in ../map/.venv's Python;
     and generated/welle/back.json, the same the other way: the map, the atlas and the asset viewer list the lines naming a thing)
    python3 code/tools/welle/elements.py         # Wikidata (QLever) -> generated/welle/elements.json: masses, isotopes in nature (once)
    python3 -m http.server -d ..      # then http://localhost:8000/welle/

Run the build again after the notes change. Left out: `languages/` (the dictionary, `../deutsch`, has it), `apps/`,
`data/` (downloads), `report/`; `pics/` only as the pictures of the lines naming them. `review/biology` (the worked
redo of biology) is a folder of its own, "biology (redo)".

## The notes' grammar (2026-12-17, docs/notes-structure.md)

What the notes write, and the readers read. The rule is to write down what is used, not to ban it: `tests/welle/notescheck.py`
reports only the holes the viewer feels (undated lines among dated siblings, group lines without a colon, stubs,
empty and duplicate headers, cut-off items).

    #Section  ##Higher  ###Highest   headers; ## and ### are ranks above # where a file needs them (tree.py reads them)
    =Group                           a group under a section
    Term: keywords                   a term; facts may follow a header's colon too
    Name = Formula: keywords         a definition (minerals, chemistry)
    - sub: keywords                  an item, or a facet of the term above (the table lens's columns)
    -- subsub
    Latin [Common] · A / B · (ABBR)  other names
    (1534-1683) · [1928] · 700 BC:   dates: in either bracket, or as the term
    [48.14/11.58]                    a place (lat/lon; a comma works too)
    ..., see file                    a pointer, last
    a -> b -> c                      a chain (the flow lens)
    A + B => C                       parentage (the family lens)

data/notes is the master copy: it was copied from ~/store/welle on 2026-12-09 and edited here since.

## The index (code/tools/welle/index.py)

`data/notes.json` keeps every line of every file as written, classified: `[kind, text, parent, term, years]`.

| field | what |
|---|---|
| kind | `H` a file's title (a first line that is a header with nothing under it), `##`, `#`, `=` the headers as written, `t` a plain line, `-`, `--`, `---` items by depth, `\|` a separator (a bare `=`, `#`, `--`), `""` blank |
| parent | the line it belongs to: an item its term, a term its header, a header the header over it; -1 none |
| term | the length of a `Term:` at its start (the first `: `), 0 none |
| years | `[from, to]`: 650 BC is -650, the 8th century BC -800..-701, 66 My -66,000,000; 0 none |

Headers: `##` over `#`; `=` under `#` (the scheme `welle/report/README.md` proposes) unless a file mostly writes `=`
before its `#` sections (an era file: `=Early modern period` over its states). Years: `(1066)`, `[1839]`,
`(664-525 BC)`, `(8th-3rd century BC)`, `(60 BC-150)`, `(5th century BC - 4th century)`, `(1990s)`, `(2013-)`,
`(since 1996)`, `(66 My)`, `(APOC, 1909-1954)`; a falling range with no era (`Sargon (2334-2279)`) is BC; a number
under 100 alone is no year (`(46)`).

`generated/welle/index.json` is what is looked up: `entries` (25,571 names: every header, term and the term's other names:
`Ornithorhynchidae [Platypus]`, `Sogdia (Marakanda=Samarkand)`), `mentions` (for 7,168 of them, the other lines
that write the name as whole words -- names written in 40 lines or more are left out), `dates` (3,377 dated lines: a year in ( ) or [ ], or a date as the term, `700 BC: Nineveh`; each `[from, to, file, line, precision]`),
`places` (`[lat/lon]` in the notes) and `pics` (a line -> its picture, 640 px WebP in `generated/welle/pics/`, the folders of the
picture's kind looked in first: Kilimanjaro the mountain, not the trachyte) and `chem` (the 646 formulas written,
each with what its line calls it: `Hydrogen cyanide (HCN)`, `Halite = NaCl`, a formula alone on its line named by the
line above). A formula is believed where every symbol is an element's and its counts are a formula's: never a 1, a
metal before the non-metals, a lone element only as a molecule (O2, S8); acronyms (CNS, HIV, H1N1, B12, CYP2C9) and
isotopes (K40, U-235) left out; a formula without a count or bond (HCN, NaCl, CO) only in the chemistry files.

`generated/welle/tree.json` (`code/tools/welle/tree.py`): the TREE OF LIFE of the biology files (`review/biology` life, bacteria, protista,
fungi, plants, invertebrates, vertebrates, reptilia, aves, mammalia, then the original `biology` ones), 2,132 taxa. A
taxon is a header, term or item named scientifically (`=Marsupialia`, `- Casuarius [Cassowary]`, `Mammut/Mastodon`) or
an informal group (`Rosids`, `Gymnosperms`), and a fact's `Latin [Common]` (`Carcharodon [Great white]`); an English
word (`Capsule`, `Binary fission`: the system's word list writes it in lower case) and what is under a section of
another kind (`#Physiology`) are not. Its place is the nearest taxon over it in its file -- `=Animal phyla` counts as
Animalia -- or its file's (aves: Aves); one name in several files is one taxon, placed by the first file that places
it. Where the notes write a ladder ("order basal -> derived": Chordata, Vertebrata, Gnathostomata... as siblings) or
put clades side by side as headers (`#Placentalia`, `#Euarchontoglires`), `SPINE` in tree.py nests them.

`generated/welle/elements.json` (`code/tools/welle/elements.py`): each element's atomic mass and its isotopes found in nature (share,
half-life) from Wikidata, for the 83 that have any; the notes' own (`science/elements`: `- Rb87: 28%, radioactive,
half-life 50 Gy`) are shown before them.

## The page (code/html/notes.html, js/)

Four panes (DESIGN.md has how they are built): the notes' folders and files on the left (the open file's outline
under it), what is navigated in the middle, and -- in the notes, the elements and the tree -- the CHOICE's two
panes: its TEXT under the middle (where it is, itself and what is under it, its years, where else it is named, what
is known of it) and its VISUAL on the right, a tab for each way of seeing it:

| tab | for | shows |
|---|---|---|
| ▣ picture | a line with one of welle's pictures (or a line above it) | the picture |
| ⚛ molecule | a formula the line writes, a molecule of the elements view | it turning in 3D |
| ◉ atom | an element (the table, a line naming one) | its shells and outer orbitals |
| ⚬ particle | a subatomic particle (the table under the elements, a physics line naming one or a family) | the particle -- a hadron as its quarks -- and all the masses on one log scale |
| ◆ 3D | an animal, plant, garment or building the game models (279 models: 453 lines, 138 taxa) | the game's model, turning (`../multiverse/assets.html?embed=1`) |
| ◍ map | a country, region, river, range, city, peak, monument or battle named (1,600 places); a header with 3+ places under it | a globe turned to it -- its outline, its river, its point, its section's other places as dots (a click chooses that line); a header's places all together; drag, wheel, double-click |
| △ figure | a geometry or physics term (an angle, a conic, a triangle's centres, a roulette rolling, a solid turning; a wave, an oscillator moving, the forces on a block, an orbit, a crystal's cell, the spectrum), or a mineral named with its crystal system | the figure |
| ⋔ graph | a graph-theory term | a small graph, what the term is about marked |
| ∿ live | a maths or physics term with a mathphys topic | the topic, live (`../mathphys`) |
| ♥ body | a muscle, bone or organ of the anatomy files | the atlas turned to it (`../atlas`) |
| ⑂ lineage | a taxon (the tree, a line naming one) | its path down from Life and what is under it |
| ⧗ time | a dated line | its span on all time's scale and among its section's dated lines |

A click on a line chooses it (the browser's back: the line before), ↑ ↓ the next, ← → fold, `[` `]` the tabs, Esc lets go; the address keeps it. The panes are sized by dragging their
borders and folded by their ▾ ›; the tab chosen last stays open while the choice moves (down a list of animals: 3D).

| view | address | what |
|---|---|---|
| home | `#/` | the folders as cards (their biggest files, a bar for their size), the files read last, a term at random |
| folder | `#/folder/history` | its files, each with its sections |
| file | `#/notes/history/history_4_antiquity?l=120` | the sections as cards, terms as definitions (the term in its folder's colour), items nested with a guide line and folded by ▸, years as chips, other names in quotes, `->` `<>` as arrows; a section with 4+ dated lines has its TIMELINE over it (a bar a line, a click goes to it); `↗ 3` on a name written elsewhere lists those lines; a picture beside the line naming it; the outline in the sidebar under the file (the section read marked) |
| search | the box (`/`), `#/search/words` | every line, as typed: all the words, accents aside; names first, then headers and terms, short lines before long; ↑ ↓ Enter; all results by folder |
| timeline | `#/timeline?from=-3000&to=500` | every dated line: an overview of all time (log years before now, so the Earth's 4.6 billion years and the last century both fit) stacked by folder -- drag on it, or click, or choose an era -- and the lines of the span chosen as bars |
| A–Z | `#/index/P` | every name by its first letter (or what is typed), with where it is and its fact |

| cards | `#/cards` | a term asked (from the folders chosen), its fact and items shown on a click or space, ✓ / ✗ counted |
| gallery | `#/gallery` | welle's pictures, each choosing its line |
| tree | `#/tree/Mammalia` | the TREE OF LIFE round a taxon: what is under it as rings, the biggest groups opened first while the rim holds ~120 (so animals before the bacteria's species), a branch a colour, the extinct hollow and †, `+12` what is not shown; a click goes to a taxon, the middle back up; the path above, a name typed (Latin or common: koala finds Phascolarctos). The taxon is the choice: its names, fact, lines and what is under it below, its lineage, picture and model on the right. Or as a LIST (an outline opened level by level; a phone's first). A line in the notes naming a taxon has `tree` beside it |
| elements | `#/elements/Na` | the periodic table, coloured by kind (a kind's chip dims the rest), a main-group element's valence electrons as Lewis dots round its symbol, how many compounds the notes write with it; pointed at, an element fills the table's gap. Chosen (← → the next): its ELECTRONS (the shells round the nucleus -- the full inner ones a ring and a number, one with an open d or f subshell dashed, the outer one's electrons as dots; the configuration, `[Ar] 3d⁶ 4s²`, Madelung's order with the 20 measured exceptions; the outer subshells' orbitals as boxes, ↑ in each before any ↓), its ISOTOPES (a bar by share; the radioactive ones' half-lives), the lines about it, its COMPOUNDS by kind (carbonates, silicates, oxides... organic ones by their group: acids, esters, aromatics, alcohols; each to its lines, ⚛ the molecule). Then every MOLECULE the notes write, a chip each (with an element chosen, only those with it in) |

The search's results, the timeline's rows, the A–Z's names and the gallery's pictures choose IN PLACE: the panes show
the line beside the list (↑ ↓ the next); Enter, Ctrl-click or the file's name ↗ in the text pane opens it in its file.

A formula in a line that the notation below reads has a ⚛ beside it (the formula's own text, or C₁₄H₈O₂ for a long
one): a click chooses its line with the molecule's tab open -- turning in 3D (drag to turn, double-click hides the
hydrogens) in the visual pane, the line's text under it.

### Molecules (code/js/welle/mol.js)

The notes' own way of writing a structure, kept short, read as atoms and bonds (missing hydrogens added to each
atom's valence); then laid out by bond springs, angles the ideal ones of its electron groups (bonded neighbours + lone pairs): 2 a line,
3 a triangle 120°, 4 a tetrahedron 109.5°, 5 a trigonal bipyramid 90°/120° (lone pairs round its middle: SF4 a seesaw,
ClF3 a T), 6 an octahedron 90° (SF6; XeF4 a square) -- the real small differences (water's 104.5°) left out and the sp² atoms kept flat, and drawn as flat balls (the element's colour, no shine; sized by the atom's covalent radius, so hydrogen small and iodine big) over sticks coloured by the bond's kind, not its atoms: a single bond one thick grey stick, a double two teal ones, a triple three purple, an aromatic one an orange line and a dashed one (mol.js `BOND`; the panel's key shows the kinds the molecule has). Each atom is drawn over the bonds it holds.

| written | read as |
|---|---|
| `CH3-CH2-COOH`, `CH3-CO-CH3`, `CH2=CH2`, `HC#CH` | groups joined by bonds `-` `=` `#` (none: `CH3OH`); a group an atom and its hydrogens; `COOH`, `CHO`, a `-CO-` in a chain, `C=O-` and `C=OO-` as meant (the next atom on the C) |
| `C(=O)-NH2`, `CH(CH3)2`, `C(CH2-OH)4`, `(CH3)2S=O` | a branch on the atom before, or so many; branches before their atom |
| `NH2-(CH2)5-NH2`, `COOH(CH2)7CH3`, `(CH2-OH)2` | a unit so many times in the chain (an atom with no room for so many branches: the chain's); a whole so many times joined |
| `{C6}`, `{CCNCC}`, `<C5O>`, `{CCC(=O)CCC(=O)}` | a ring: `{}` aromatic (the double bonds placed afterwards, as many as fit), `<>` without; its atoms counted or listed, a listed atom with its branch |
| `{C6}(-OH)2-CH3`, `NH2-{C6}-COOH` | a ring's branches on its atoms in turn; the chain on through it from the opposite atom (para) |
| `{C6}\|{C6}`, `{C6}\|NH-CH=CH`, `<C6>\|<C6>\<C6>/<C5>` | rings fused on an edge (`\|` the edge opposite, `\` `/` those beside it: a steroid's angles), or a chain closing a ring on the last ring's edge (indole) |
| `R-CH2-OH`, `-CH2-OH`, `NH4.NO3` | R the rest (a group written alone has one); `.` apart |
| `SF6`, `H2SO4`, `CO2`, `HCN`, `H2O2` | a formula alone: its one central atom with the rest round it (an oxoacid's hydrogens on its oxygens), or a short chain of one kind |

Changed in the notes for it (structure only, no text): rings braced (`C6|C5-NH` -> `{C6}|NH-CH=CH`, the sugars'
`C5O(...)` -> `<C5O>(...)`, `C6-CH3-CH3` -> `{C6}(-CH3)2`), xylitol's `OC-(CO)3-CO` -> `HO-CH2-(CH-OH)3-CH2-OH`, vitamin C's branches in ring order,
pyruvate's `CH3C=OCOOH` -> `CH3-CO-COOH`, and three slips: ethanol `CH2-CH2-OH` -> `CH3-CH2-OH`, ethanethiol
`CH3-CH-SH` -> `CH3-CH2-SH`, 1,2-dichloroethane `ClH2C=CH2Cl` -> `ClCH2-CH2Cl`. Indigo (`C6|C5=O-NH==C6|C5=O-NH`, two
rings joined by a double bond) waits for a ring-closing mark.

On a phone the folders and views are a drawer (☰), the choice's panes one sheet over the bottom (the visual over the
text; × closes it), the timelines' names narrower.
Remembered in the browser: the folders open in the tree, the files read last. On a phone the periodic table shows
its symbols only.

## Road signs (code/html/signs.html, code/js/signs/signs.js, data/signs.txt)

The road signs of Europe in a small language, as `../map/flags.js` does flags: each sign is one line of text, drawn to
SVG (or a canvas) by `code/js/signs/signs.js`, a library with no dependencies (`Signs.library(text)` -> `.svg(code, {country,
height})`, `.differs(code, cc)`, `.errors`). The signs follow the groups of the 1968 Vienna Convention (A danger, B
priority, C prohibitory, D mandatory, E special rules, F services, G direction, H panels) with our own numbers: 129
signs and 58 pictograms (2026-11-23).

- A sign is a **blank** and what is drawn on it: `[triangle white red]`, or a blank by its purpose (`[warning]`,
  `[prohibit]`, `[yield]`...) that a country may draw otherwise; places are fractions of the blank's content box.
- Few shapes (triangle, yield, circle, disc, octagon, square, rect w:h, diamond, pointer, shield), colours by name or
  by **role** (`$warn`, `$motorway`, `$town`...), and items: poly (smooth, mirror), line, arrow, disc, ring, rect,
  text (bold, fit, font), bar, hatch, a pictogram `@car`, another sign `sign(@G5)`, and `@A1 / @H1` a sign over its plate.
- **Countries** set roles, blanks and the font: Ireland's warnings are yellow diamonds, Sweden's and Finland's danger
  and prohibitory fields yellow (Norway, Iceland, Poland: danger only), Italy's and Switzerland's motorways green and
  main roads blue, Germany's main roads and town signs yellow, the UK and Ireland in Transport. Where a colour will
  not do, a country has its own sign (`B1.GB` GIVE WAY, `C28.GB` the national speed limit, `G5.DE` the Autobahn's
  number, `E11.FR` the red-bordered town sign) or pictogram (`roundabout-arrows.GB` clockwise, `kmh.IE`). 15 countries.
- The page: the gallery by groups, "As in" a country (a dot marks what it draws otherwise, a ring its own sign; `?cc=`),
  a sign large with its definition and every country's version side by side (`#A20`), an editor with a live preview,
  the language's reference. Light and dark; on a phone two-to-four columns.

## Next

- the reports (`welle/report/*.md`): their proposed fixes beside the lines they are about
- cards that come back (spaced repetition, as `../deutsch` does: engine/srs.js), kept per line
- a line's link to the dictionary (a word: `../deutsch/#de/...`) -- the map's is the ◍ tab's "on the map ↗"
