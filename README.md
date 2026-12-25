# welle

One site with four apps (merged 2026-12-09 from `apps/map`, `apps/sky`, `apps/deutsch`, `apps/welle` and the notes in
`~/store/welle`; those folders are left as they were, and this is the copy worked on from now):

| page | what | its docs |
|---|---|---|
| `code/html/notes.html` | the **notes**: read, searched, on a timeline, as cards, with their lenses (trees, globes, elements...) | `docs/welle.md`, `docs/welle-design.md` |
| `code/html/map.html` | the **world map**: countries, states, rivers, ranges, cities, history, wars, time zones... | `docs/map.md`, `docs/map-report.md` |
| `code/html/flags.html` | the **flags and coats of arms** gallery and editor (the flag language) | `docs/map.md` (flags) |
| `code/html/sky.html` | the **night sky** over any place and moment | `docs/sky.md` |
| `code/html/deutsch.html` | the **language trainer** and dictionary (8 languages); `code/html/trainer.html`, `code/html/dictionary.html`, `code/html/reading.html` open its views, `code/html/sentences.html`, `code/html/speak.html`, `code/html/speak_ab.html` are its benches | `docs/deutsch.md` |
| `code/html/signs.html` | the **road signs** of 15 countries | `docs/welle.md` (signs) |

    python3 -m http.server 8000 --bind 127.0.0.1 --directory ~/store/apps/welle     # then http://127.0.0.1:8000/ (index.html: the way in)
    python3 tests/pagecheck.py            # every page opened in headless Chromium: what it could not load, what its console said

The pages read their files by `fetch`, so they are opened through a server, not from the disk. They live in `code/html/`
and name welle's files from its root (`data/...`, `generated/...`), as the tools do: `code/js/root.js`, the first script
of each page, points what loads them there; links between the pages, and their `#` addresses, stay the page's own.

## Where things are

    index.html      the way in: the apps listed (an old notes address, index.html#/..., goes on to them)
    code/           EVERYTHING THAT RUNS -- by language, then a folder per app:
      html/           the pages (above), and sw.js: the one service worker -- the map's and the trainer's offline copies
                      (beside the pages: a worker serves only the pages in its own folder and below)
      js/             the code the pages run:
        welle/          the notes viewer (lenses/: its lenses)
        map/            the map (mapgeo.wasm: its geometry core, built from code/rust/mapgeo)
        flags/          flags.js -- the flag language (the map, the gallery, the signs and the trainer's pictures draw with it)
        sky/            astro.js -- the sky's astronomy
        deutsch/        engine/: the trainer; de/ en/ es/ ...: each language's grammar code (morph.js, realize.js ...)
        signs/          signs.js -- the road-sign language
        lib/            other people's libraries (d3, topojson, rbush)
      css/            the styles
      rust/mapgeo/    the map's geometry core in Rust (build.sh -> code/js/map/mapgeo.wasm; its own check: check.sh)
      tools/          the build scripts (Python; Node and gjs where they run the pages' JS): map/, sky/, deutsch/, welle/,
                      flags/, and shot.py (a page's screenshot)
    tests/          THE CHECKS -- what reads the apps and their data and says what is wrong, changing nothing:
      pagecheck.py    every page opened in headless Chromium: what it could not load, what its console said
      map/            mapcheck.py (the layers: crossings, mouths, cities by borders), popcheck.py (cities against each
                      country's people), flagcheck.py (the flags against their references)
      deutsch/        grammarcheck.mjs (every grammar file's cells against the engines), checkpictures.mjs (every
                      concept's picture draws), pairscheck.py (the topic files' two halves) -- the dictionaries' own reader, code/tools/deutsch/check.py, is a tool the
                      others import: it stays with them
    data/           WHAT A PERSON CHECKS: written or pruned by hand, and what decides what is in the apps -- a tool reads it,
                    and changes a list's facts, never its rows (lists: code/tools/map/lists.py)
      notes/          the notes themselves (plain-text outlines, a topic a file; pics/ their pictures)
      map/            the map's lists, each as <list>.main.csv + .more.csv (cities, rivers, lakes, seas ...); currents, voyages, unions
      flags/          the flag definitions (countries.txt, states.txt, arms.txt, crowns.txt ...; colors.txt)
      signs/          the road-sign definitions
      dictionaries/   a folder per language: the topic files the dictionary is compiled from, each as
                      <folder>/<file>.main.txt + .more.txt (code/tools/deutsch/pairs.py); beside them concepts/,
                      the concept index in the same topic files (and the pictures' list, the opposites, the labels)
      rules/          a folder per language: its grammar and sound rules (speech.txt, sounds.txt, irregular.txt ...)
      ui/             the trainer's words in each language (de.txt, en.txt ...)
      world/          the language-free world model the sentences are generated from (categories, scenes, stories)
      books/          a folder per language: list.txt, the books picked for it (their texts: generated/books/)
    generated/      WHAT THE TOOLS MAKE from data/ and the sources: committed (the pages load it), but never edited by hand --
                    made again by its tool; the same places as in data/
      map/            the map's lines (world.txt, rivers.txt ...; small/, xsmall/: lighter copies; city/: city maps), its tables
                      (stats.json, measures.json, plates.json, campaigns.json, hubs.csv, timezones.csv)
      flags/          groups.json (code/tools/map/flaggroups.py)
      welle/          the notes' index the viewer loads (code/tools/welle/index.py writes it from data/notes/)
      sky/            stars, constellations, boundaries, planets, places (code/tools/sky/sky.py)
      dictionaries/   a folder per language: dict.tsv (what the trainer reads), order.tsv
      world/          meaning.tsv, scenes.tsv (code/tools/deutsch/compile.py)
      concepts/       the animals the pictures use (beasts.json: syncbeasts.mjs; their flags are the map's data/flags/)
      books/          a folder per language: public-domain novels, a sentence a line (the dictionary's examples)
      voices/         a folder per language: the natural voice (stimme.json + stimme.ogg)
      listen/         the listening profiles (profiles.json, net.json)
      offline/        map.json, deutsch.json: the files of each offline copy and its version (code/tools/*/offline.py)
    docs/           each app's documentation
    licenses/       every source, its licence and where it is used (README.md); the libraries' licence texts
    local/          NOT COMMITTED -- full or large data no page loads:
      map/raw/        the map's downloads (OSM, Overture, Natural Earth, Wikidata answers, DEM ... ~16 GB)
      map/work/       the map build's intermediate files (~10 GB)
      map/full/       the full-detail layers the light ones are made from (*.topo.json)
      sky/raw/        the sky's downloads (HYG, Stellarium, JPL)
      language/       corpora, recordings, books as downloaded (~5 GB)
      notes/          the notes' old downloads and old apps (not read by anything)
      venv/           the Python environment the map's tools run in (shapely, duckdb, geopandas ...)
    temp/           NOT COMMITTED -- scratch, backups, screenshots, anything temporary

The rule: what runs (`code/`) apart from what checks it (`tests/`) and from data; what a person checks (`data/`) apart from what a tool
makes again (`generated/`); data by kind first, then by language or
app (`generated/books/de`, `generated/voices/de`, `data/dictionaries/de`); what is big or only a source in `local/`; nothing
temporary outside `temp/`.

## Building

Each app's docs say how its data is built; in short:

    local/venv/bin/python code/tools/map/lite.py ...         # the map's layers from local/map/full (docs/map.md: the whole chain)
    python3 code/tools/map/offline.py                        # generated/offline/map.json, after the map's files changed
    python3 -I code/tools/sky/sky.py                         # generated/sky/ from local/sky/raw
    python3 code/tools/deutsch/compile.py                    # the German dictionary; code/tools/deutsch/words.py LANG --compile the others
    python3 code/tools/deutsch/offline.py                    # generated/offline/deutsch.json, after the trainer's files changed
    python3 code/tools/welle/index.py                        # generated/welle/ from data/notes/
    code/rust/mapgeo/build.sh                                # code/js/map/mapgeo.wasm

And checked:

    python3 tests/pagecheck.py                               # every page loads, its console quiet
    local/venv/bin/python tests/map/mapcheck.py              # the map's layers; tests/map/popcheck.py the cities' people
    node tests/deutsch/grammarcheck.mjs                      # the grammar files; tests/deutsch/checkpictures.mjs the pictures
    python3 code/tools/deutsch/check.py                      # every dictionary line read as the trainer reads it
    python3 tests/deutsch/pairscheck.py                      # the dictionaries' topics: each its .main.txt + .more.txt, whole

The other apps beside this folder (`../multiverse`, `../atlas`, `../mathphys`) are linked to, not merged.
