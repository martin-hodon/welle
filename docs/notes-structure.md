# The notes: a proposal for their structure (2026-12-17, draft 5)

This is the second half of the data-structure proposal. The first half, `docs/data-structure.md`, covers the map's lists
and the generated files. The notes are the outline files in `data/notes/`: 198 topic files with 32,910 lines, and 443
language files with 21,561 lines. The viewer reads them through `code/tools/welle/index.py`, `tree.py` and `links.py`,
and shows them through the lenses in `code/js/welle/lenses/`.

The basis is a measured survey of the whole corpus with index.py's own functions; the scripts are corpus.py and s1–s11.py
in the session's scratchpad. A second reader then checked draft 1 against the files and the lens code.

**Review log.** Draft 1 had these wrong, and draft 2 corrects them:
- **Where the notes live.** `data/notes` is now the newer copy: 7 files there are ahead of ~/store/welle, whose last
  commit is 2026-12-09. For example, `it/algorithm` has 7 new lines from 2026-12-10, and `history/coats-of-arms` 26 new
  lines from 2026-12-14. index.py reads `data/notes` by default, so **data/notes is the master**, and fixes go there.
  (`docs/welle.md` still says ~/store/welle; that is fixed below.)
- **`##` and `###` stay.** tree.py reads them as ranks (`biology/bugs`: suborder, infraorder), and history_4 uses `##Punic
  Wars` over `#first`, `#second`, `#third`. Only 7 of the 12 files that use them are taxonomies.
- **`Corundum = Al2O3: …` stays.** That is a definition: `chem_names` reads it, and so does the compare lens.
- **Headers with facts stay.** The redo itself writes 416 of them (`#Virus: noncellular particle…`).
- **The dates.** The redo writes `[1928]` for discoveries and events, so `( )` versus `[ ]` is not forced.
- **What the lenses read.** flow and family already read chains and `A + B => C` in the page. compare reads one number
  after the colon. No lens reads facets yet.
- **The order of the work.** Renames and merges have negative value until the hard-coded file ids are dealt with.

Draft 4 (2026-12-18) follows a newcomer who built a timeline from the output: the output files and their layout were
nowhere in this text (now "Reading the output"); 14 lines like `(9-15th century)` and the `2000s` were dated wrongly
while this text said one false date remained (index.py fixed); counts and a path were off by a little.

Draft 5 (2026-12-18) reviewed section 4a against the code before building it: back.json already held each line's text,
and only the links made from it leave the page. Replacing its line numbers with term keys would have changed four apps'
readers and still needed a tie-break; carrying the text's start in the link and looking for it near the number does
the same with no format change (step 8 done). A review the same day found the nearest-line rule opened the wrong one
of two identical lines (54 of 35,800 after a line added above); the occurrence `n` now picks it, checked by linelinks.mjs.

## Words used here

| Word | Meaning |
|---|---|
| **term** | a line's name before its first `: ` (`Selim II (1566-1574): conquered Cyprus` -- the term is `Selim II (1566-1574)`) |
| **facet** | an item `- label: value` under a term (`- source: meat, eggs`) |
| **stub** | `Term:` with nothing after it or under it |
| **lens** | a view in welle of the chosen line: time, place, compare, table, flow, family… |
| **the redo** | `review/biology`, the biology notes rewritten to one grammar (`review/biology-notes/bio_spec.md`) |
| **index.py** | `code/tools/welle/index.py`, which reads the notes into `generated/welle/*.json` |

## The short version

The notes are in good shape for the viewer already. index.py dates 98 % of the years written, the tree reads
`#`/`##`/`###`/`=` and `-`, and the lenses read chains, genealogies and numbers. Four steps; 1, 2 and 4 were done on 2026-12-17:
1. **index.py reads the dates it misses**, with no note changes. *Done: 3,335 → 3,377 dated lines.*
2. **a checker that points at the holes**: undated lines in a timeline, unmarked groups, stubs, lines it cannot
   parse. It reports and changes nothing. *Done: `tests/welle/notescheck.py`.* Its first list is the 75 undated lines
   among dated siblings, which show as gaps in the time lens.
3. **a few writing habits made consistent where they cost the viewer something**: a colon on a group line, one
   tonne spelling, a hyphen in date ranges. Nothing that slows writing.
4. **a table lens for facets** (`- symptoms: …`). Only this makes the 1,077 facet items worth regularising. *Done:
   `lenses/table.js`, 44 sections.*

What it is not: no new format, no fields to fill, no forced `( )` or `##` rules. A note stays a line you type.

## Reading the output

For a script, the notes come as two files that index.py writes (`generated/welle/`):
- `index.json` `dates`: `[from, to, file, line, precision]` for each dated line; BC years negative (`650 BC` is -650),
  deep time as `1950 - years ago` (`66 My` is -65998050). `precision` is `year` (1,973), `range` (1,278), `deep`
  (before 10,000 BC: 58), `century` (47) or `decade` (21); added 2026-12-18 after a reviewer could not tell a year
  from a century.
- `notes.json` `files[file]`: `id` (`history/cloths`), `folder`, `name` and `lines`, each line
  `[kind, text, parent, term_len, years]`: `parent` the index of the line it belongs to (its header, the term above an
  item; -1 none), `text[:term_len]` its term, `years` `[from, to]` or 0.

A timeline is `dates` joined to `lines`; not `lines[*][4]`, which also holds the dates a line takes from a period's name
(51 more, for the lens that places a line in its period). Run from the welle folder:

    import json; I = json.load(open("generated/welle/index.json")); N = json.load(open("generated/welle/notes.json"))
    tl = sorted((a, b, N["files"][f]["id"], N["files"][f]["lines"][l][1]) for a, b, f, l, _ in I["dates"])   # 3,377

## What the corpus looks like (measured)

| | core (198 files) | the biology redo (34) |
|---|---|---|
| lines with `Term: fact` | 15,661 | nearly all |
| `Term - fact` / `Term = fact` | 280 / 237 | – |
| empty stubs `Term:` | ~600 | 0 |
| headers with nothing under them | 172 | – |
| plain lines heading a run of `-` items with no colon | 1,289 | – |
| header schemes | `#` only 81 · `#`>`=` 56 · `=` first 14 · `=` only 13 · `##` 12 · none 22 | `#`>`=` in all 34 |
| `see X` pointers | 11 | 402 |
| arrows `->` / `=>` | 151 / 164 | 657 / 0 |
| dated lines | 3,335 (98.1 % of the year-like brackets parsed) | 127 |
| `[lat/lon]` places | 18 | – |
| facet items `- label: value` | 1,077, with 518 distinct labels | 387 |

The shapes, by folder:
- **timelines**: history (11 of 22 files) and stories (6);
- **glossaries**: science, economy, it, most of biology;
- **taxonomies**: the rastliny-* files, mammalia, aves, bugs;
- **comparisons**: minerals, agriculture;
- **gazetteers**: geography, mostly bare names under headers;
- **chains and genealogies**: mythology, ethology, inspiration, and the cycles in chemistry.

## 1. The grammar: write down what is used, ban little

The grammar as it stands, written down once (in welle.md):

    #Section  ##Higher  ###Highest   headers; ## and ### are ranks above # where a file needs them
    =Group                           a group under a section
    Term: keywords                   a term; facts may follow a header's colon too
    Name = Formula: keywords         a definition (minerals, chemistry)
    - sub: keywords                  an item, or a facet of the term above
    -- subsub
    Latin [Common] · A / B · (ABBR)  other names
    (1534-1683) · [1928]             dates
    ..., see file                    a pointer, last
    a -> b -> c                      a chain (the flow lens)
    A + B => C                       parentage (the family lens)

Habits that do cost the viewer something, each a small change:
- **A group line gets a colon.** 1,552 plain lines (by the checker) head a run of `-` items, like `Warring States period (475-221 BC)`.
  With a colon they become terms, which adds entries, mentions and dates in the lookup. The checker proposes these
  mechanically: the next line is an item.
- **Stubs** (351 by the checker): mark them `Term: ?` if they are a to-do list, or drop the colon if
  they are just names. This is the user's call; the checker lists them.
- **Hyphens or en dashes in ranges, not em dashes**; **one tonne spelling** (`Mt`, `kt`, with a space before the unit);
  **`[lat/lon]` with a slash**. The formatter can do all three.
- **`=` over the rivers' tributaries** (`=Seine` with bare lines under it, in geography/rivers): write `Seine:` with `-`
  items. Then the notes' river tree can be checked against the map's.

## 2. What index.py should read that it does not yet

- **leading dates**: `700 BC: Nineveh (100k)` (128 lines, mostly history/trade). `years()` reads only brackets;
- **the date forms it misses** (about 20 lines):
  - 2-digit BC ranges (`73-28 BC`, which fails the `max(abs) >= 100` test);
  - `30 BC-23`;
  - 5-digit years (`25 000 BC`, beyond `\d{1,4}`);
  - em dashes;
  - `since 1980s`;
- **no year inside a function call**: `rgb(255, 100, 0)` parses today as the year 255;
- **`[lat,lon]`** with a comma (geography/parks:94).

That is a few hours of work, it needs no note changes, and it adds dated lines to the timeline, the time lens and the
home page's count.

## 3. Facets and comparisons: a table lens first

1,077 facet items (`- label: value`) are written, with labels repeated in fixed sets:
- protagonists/antagonists 39 times;
- yield/production 25;
- function/source/deficit 15;
- religion/language/flag 15;
- and in the redo: spread/causes 51, cause/symptoms/treatment.
No lens reads them yet. compare draws one number per sibling.

**A table lens** would show a group's terms as rows and their facet labels as columns, with the labels' synonyms folded
(`cause`/`causes`, `characters`/`protagonists`; a small list in the lens). After that, regularising the labels pays
off, file by file. Before it, it does not.

Positional attributes (aves: colour, then region; minerals: crystal system, colour, lustre) are consistent on at most
35 % of the lines. bio_spec.md:35 already says "state the axis in the group line". The table lens can read such a line
(`=Oxides: crystal, colour, lustre`) and split the lines under it by position. One line per group, written when a group
is worth a table.

## 4. Places and the map

Only 18 lines carry `[lat/lon]`. The place lens works by name: links.py matches the notes' names against the map's
lists. What helps:
- **the link report** (`data-structure.md` 7): for each map item, the lines that name it against the lines that are
  linked. For the Danube, 5 of 12 lines are linked;
- **a hint where a name is ambiguous**: `Red River (Mississippi)`, or `[Q1497]`. The checker lists the ambiguous names.

## 4a. References to a note line

back.json (the map, the atlas and the assets pointing at note lines) and tree.json hold a file and a line number
(`['history/politics', 271]`), and any edit above the line moves it. They should hold the line's own key: its term or
header (`history/politics#Habsburg`), with the number only as a tie-break (`#Habsburg~2`). index.json and links.json
can keep their indices, because they are written and loaded together. (½ day; step 8.)

*Done 2026-12-18, more simply than proposed:* every link to a note line carries, beside the number, the first 40
characters of the line's text, and where that text is on several lines of the file, which of them it is:
`?l=271&t=Brandenburg (Potsdam)`, `?l=54&t==&n=3`. The notes page (`lineFor`, code/js/welle/data.js) opens:
1. with `n`: the n-th line (from 0) with that text -- a text under 40 characters must be the whole line, a longer one
   its start;
2. else the line numbered if its text still matches;
3. else the nearest line that matches, the one below before the one above at the same distance (lines added above a
   line push it down);
4. else the number.

back.json's entries gained the `n` as a fourth element where it is needed (144 of them), and the links the map, the
atlas and multiverse make carry it. So a link survives lines added or removed above it, in a page left open, a bookmark
or the offline copy. `tests/welle/linelinks.mjs` shifts every file by one line, both ways, and resolves all 35,800
lines' links: welle's own and back.json's open their line in every case; a link without `n` (an old bookmark) opens
another line in 2 cases (a line added) and 28 (a line removed), each between identical lines such as `--` or `=`.
tree.json and index.json keep their numbers: they are written and loaded with notes.json.

## 5. The two biology trees

Both `biology` and `review/biology` (the redo) are indexed (index.py `FOLDERS`), so lookups, mentions and the tree count
many things twice. review/biology/README.md says where the original files went. The proposal: once the user is
content with the redo, it replaces the originals in `FOLDERS`, and the originals stay on disk but are not indexed. That
is one line in index.py, and the user's decision.

## 6. Files, names and pictures: last, and carefully

Renames and merges (report/README.md proposes several: psychology, food, plants, chemistry; and names like
`graph_teory`, `culture/critical thinking`, `it/SMILES`) break things that hold file ids today:
- `TIME_SCALE` (`history/geologic_time_scale`), `CHEM_FILES`, `DEEP_FILES`, `HOME` in index.py;
- `stories/mythology` in family.js and links.py;
- the pictures' folder preference;
- every note URL (`#/notes/history/...?l=120`).
So first an alias table (old id → new id, which index.py applies and the page redirects), then the moves. Worth doing
when the folders are next reorganised anyway, and not for its own sake.

## 7. The language notes

They have their own grammar (`slovak, foreign` pairs, `=` for a head word), and welle skips them. Moving them onto the
dictionaries' topic tree (report/languages.md proposes it) is a task for the deutsch app, not for the viewer. It is
noted here and left there.

## 8. The checker and the formatter

`tests/welle/notescheck.py` is read only. It reports by file and by rule, with totals, biggest first:
- undated lines in a timeline run;
- dates it cannot parse;
- unmarked groups;
- stubs;
- headers with nothing under them;
- duplicate headers;
- `--` with no `-` above it;
- items cut off from their term by a blank line;
- ambiguous place names.
It does not report what the grammar allows: `##`, headers with facts, `X = Y:` definitions, and either date bracket.

`code/tools/welle/notesfmt.py` writes nothing unless run with `--write`, and shows a diff first. It makes only these
mechanical fixes:
- em dash to hyphen in ranges;
- trailing spaces;
- `Term : fact` to `Term: fact`;
- a missing space after an item's `-`;
- `[36,-112]` to `[36/-112]`;
- unit spellings.
It never touches `Term - fact` (often a song and its band), `=`, or stubs.

Both work on `data/notes`, the master.

## The order of the work

1. **index.py dates and places** (2–3 h): the forms in section 2. No note changes. *Done 2026-12-17:*
   - 42 more dated lines (3,335 → 3,377): the history/trade timeline of the biggest cities, the BC ranges of antiquity,
     `25 000 BC`, the em dash, `since 1980s`;
   - the CSS `rgb(255, …)` no longer counts as a year, and `8859-1` is not read as 8859 BC;
   - `[36,-112]` is read as a place (19 places now), but `[1,2]` is not;
   - false dates found by a fifth review and fixed on 2026-12-18: `(9-15th century)` with the suffix only on the second
     number was read as 9-1500 (14 lines), `2000s` as a century (now a decade; `1800s` stays a century). One remains:
     `2001: A Space Odyssey` (todo/movies), a title that looks like a year.
2. **The checker** (½ day), its first list the 153 undated lines in timelines, then the unmarked groups. *Done
   2026-12-17:* `tests/welle/notescheck.py [RULE] [--all] [--file PATH]`. On data/notes, by its stricter rules:

   | rule | lines | worst files |
   |---|---|---|
   | group (a term without its colon, over `-` items) | 1,552 | culture/architecture 130, geography/oceans 80, history/fauna 60 |
   | stub (`Term:` with nothing after or under it) | 351 | science/science 41, biology/drugs 29 |
   | emptyhead | 151 | stories/fairy-tales 11, history_6_middle_ages 9 |
   | undated (among 3/4-dated siblings) | 75 | history_8_modern 24, history_9_contemporary 15 |
   | dupehead | 65 | biology/drugs 6, geography/rivers 5 |
   | orphan (`--` with no `-`; an item cut off by a blank) | 21 | biology/life 8, stories/story 6 |
   | baddate (a date bracket the reader cannot read) | 0 | every one is read now (`25-20kY` was the last) |

   (The survey's counts were looser: stubs there included terms with items under them, and undated counted every
   run.)
3. **welle.md**: the grammar as written in section 1, and data/notes named as the master (½ h). *Done 2026-12-17.*
4. **The formatter** (2 h): run once, the diff checked. *Written 2026-12-17, not run:* `code/tools/welle/notesfmt.py`
   shows a diff and writes only with `--write`. Its dry run changes 402 lines in 71 files (252 of them beyond
   trailing spaces: ` :` → `:`, `7Mt` → `7 Mt`, `-Likud` → `- Likud`, `--south` → `-- south`). The diffs wait for review in `temp/notes/`:
   - `notesfmt-2026-12-17.diff`: the safe fixes;
   - `notesfmt-colons-2026-12-17.diff`: the safe fixes plus the colons on group lines (decision 2).
5. **The table lens** (1 day), then the facet labels regularised where a table shows they are worth it. *Done
   2026-12-17:* `code/js/welle/lenses/table.js`.
   - **What it finds**: 44 sections become tables, among them vitamins and minerals (function, source, deficit), the
     diseases (symptoms, cause, diagnosis), the shows (protagonists, antagonists, settings), West Africa's states
     (religion, language, flag), the crops (yield, water, production) and the continents (mountains, rivers, lakes).
   - **Labels**: synonyms are folded into one column by a small list in the lens. A label that starts with a number
     (`3 Mt:`) is a value, not a column.
   - **Not yet**: the group line's declared order (`=Oxides: crystal, colour, lustre`).
6. **Biology: the redo replaces the originals in the index**, when the user says so.
7. **Renames and merges**, behind an alias table, when the folders are next reorganised.
8. **References to a note line by key** (section 4a, ½ day). *Done 2026-12-18* by the line's text rather than a key (4a).

## Decisions for the owner

1. **Stubs** (351 `Term:` with nothing after them). *Default: leave them, and mark new to-dos `Term: ?`.*
   *Consequence:* the checker's stub list stays as a to-do list.
2. **The 1,552 group lines without a colon.** *Default: the checker proposes the colons, and you accept them file by
   file.* The alternative is to add them all at once by machine. *Consequence:* about 1,500 more entries and dated
   terms in the lookup.
3. **The biology redo replaces the originals in the index.** *Default: not yet. It is your call when the redo is
   finished.* *Consequence:* until then, lookups count biology twice.
4. **Confirm: data/notes is the master** (as welle.md now says), and ~/store/welle stays as an archive of 2026-12-09.
