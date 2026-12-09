# languages -- report

## Structure
languages/ 443 files; `slovak, foreign` lines, `=` head word, `- ` derived word, `+` synonyms
deutsch (158 files) -- topic tree in English names + older Slovak-named tree deutsch/deutsch/* (dirs with spaces + diacritics: `ľudské správanie`, `ludske akcie`), grammar + _grammar, pronunciation, phrases, abbreviations
chinese (85) -- topic tree (Slovak + English names mixed), __radicals, writing, transliteration, measures, pronunciation
espanol (80) -- topic tree, Slovak + English file names mixed (frazy, gramatika, taxonomy, biology)
russkiy (63) -- topic tree like deutsch
francais (36) -- flat `area-topic` files (human-food, life-plant ...)
polski (3) -- one dump __polish-words with REVERSED columns `polish, slovak` + 2 small files
english (2) -- difficult-words `word [ipa], slovak` (reversed), grammar
basic/ latin greek hindi malay -- `english, foreign` (glosses English, not Slovak)
__abbr __difficult-words __croatian-words (`x = y` format) __theory/ -- loose notes
details per folder: languages-typos-deutsch.md, languages-typos-other.md (structure, conventions, deviations, shared layout proposal)

## Applied fixes
139 one-line spelling fixes total (52 deutsch+loose notes, 87 other languages), listed file:line in the two typos reports
check: `git diff -- languages`
two to double-check: deutsch/deutsch/akcia:276 zmierenie -> zmiernenie; __difficult-words budzogáň -> buzogáň (revert if the misspelling was the note)

## Errors (proposed)
~460 proposals (wrong translation / article / plural / pinyin / missing ё / untranslated leftovers) in:
- languages-typos-deutsch.md (~220)
- languages-typos-other.md (~240)
worst classes: wrong species translations (birds, mammals), German left inside russkiy files, polski/abstract/shape untranslated template, wrong taxon headers copied into russkiy + chinese

## Coverage 1 -- languages vs /store/welle notes (target per owner [2026-10-19]: /store/welle is the reviewed folder)
question: which concepts do the vocabulary lists have that no knowledge note (biology, culture, economy, geography, history, it, life, nature, science, stories ...) mentions
method: Slovak headword -> English via apps/deutsch/en/dict.tsv (nouns only) -> word search in all notes outside languages/
result: 8471 Slovak headwords, 2579 nouns with English equivalent, 467 not found by the word search -> languages-not-in-notes.txt (grouped by source folder); verified [2026-10-19]: 191 of them covered under other names (synonym, Latin name, plural, spelling, broader taxon), 276 truly missing
biggest groups: deutsch/economy 107 (tools, shops, transport, school: colander, rake, scaffolding, combine harvester, toll, maturita), deutsch/culture 43, deutsch/human 36, chinese/economy 32, francais 25
caveats: crude search misses Latin names (Gazella), synonyms (collarbone vs Clavicle), plurals (birds of prey) -> every entry verified by hand: 191 of 467 covered under another name (marked `-- covered: file:line`), 276 truly missing
use: candidates for new note lines (economy/agriculture tools, economy/transport, culture/food utensils), not errors
per /store/welle folder that would hold them (second half of languages-not-in-notes.txt, each line tagged with its source file):
economy 121 | biology (body, senses, movement, behavior) + psychology 38 | culture 46 | biology (animals, plants) 12 | abstract / languages-only 22 | science + geography 14 | culture/cooking 10 | other 13  (truly missing after verification; listed was 161 | 92 | 68 | 40 | 40 | 25 | 19 | 22)

## Coverage 2 -- languages vs language apps in /store/apps (reference: apps/deutsch live app, apps/lang, namtep, apps/corpus)
SYNCED 2026-10-19: the missing words are now in apps/deutsch (1594 new concepts, ~15,700 lines in 8 languages) -> languages-app-sync.md; the counts below are the state BEFORE the sync, languages-missing-<lang>.txt lists what is still left
compared: welle/languages/<lang> vs apps/deutsch/<lang>/dict.tsv (`word` + `sk` columns)
- target per owner [2026-10-19]: /store/welle is the reviewed folder, coverage = the language apps in /store/apps -> /store/apps/deutsch = the live multilingual app (de en es fr it pl ru zh, Slovak concept index); apps/lang = older 4-language snapshot (de en es fr)
- match = foreign word after normalizing (article r/e/s le/la el/la dropped, `/plural` dropped, `|` dropped, `sich` dropped, Russian stress + ё folded, `[pinyin]` dropped); any `+` alternative counts
- concept missing (`*` in lists) = Slovak headword is no concept in ANY app language -> new concept needed, not just a word
full lists by source file: languages-missing-<lang>.txt (line: entry, `*` = concept missing)

second reading of "/store/apps/welle" = welle/apps/corpus (compiled word list [Dec 2024], `lang|topic|slovak|foreign|pinyin|...`, 13113 rows)
lang | welle entries | missing in apps/corpus | note
de | 6680 | 89 | added after Dec 2024
ru | 1060 | 28
es | 2561 | 353
zh | 2856 | 494
en | 219 | 75 (difficult-words grew)
pl | 725 | 683 | corpus has only polski/abstract/shape (43); __polish-words never compiled (reversed columns + `__` name)
fr | 1915 | 1915 | francais never compiled into corpus
-> rebuild corpus to include francais + polski/__polish-words (needs `slovak, foreign` order); list: languages-missing-apps-corpus.txt

other "welle" candidates checked (none is /store/apps/welle)
- ~/store/repo/welle: SVN repository (db/revs), no readable word lists -> not comparable
- ~/store/namtep/welle: old web app [2011-2020], data/cats/jazyky/*.xml `<word><u>slovak</u><v>foreign</v>` (de es fr en zh ja)
- ~/store/apps/lang: older 4-language snapshot of apps/deutsch (de en es fr)

lang | welle entries | missing in apps/deutsch | missing in apps/lang | missing in namtep (words there)
de | 6680 | 2425 | 2444 | 4695 (2810)
es | 2561 | 635 | 642 | 1500 (2149)
fr | 1915 | 212 | 224 | 1254 (1082)
zh | 2856 | 667 | - | 2713 (1253, mostly radicals with English glosses)
en | 219 | 212 | 212 | 211 (2851)
-> welle/languages has grown far past namtep (its ancestor); apps/deutsch is the only target worth syncing; namtep list: languages-missing-namtep.txt
- reverse direction worth a look: namtep has ja (japoncina) + frequency lists (frekvencia_en/es) + scripts (arabic, greek, morse, IPA) that welle/languages lacks

lang | welle entries | word missing in app | of these concept missing
de | 6680 | 2425 (36%) | 1887
zh | 2856 | 667 (23%) | 486
es | 2561 | 635 (25%) | 472
fr | 1915 | 212 (11%) | 153
ru | 1060 | 243 (23%) | 181
pl | 725 | 232 (32%) | 138
en | 219 | 212 (difficult words) | 129

kinds of missing (rough)
- idioms + multi-word phrases: de ~1260 lines of 3+ words (deutsch/phrases, idioms inside topic files), zh ~466 (chengyu: 沉鱼落雁, 画蛇添足 ...), fr ~136
- proper names: countries, cities, people, Pokémon (de ~120, zh ~106, es ~36)
- abbreviations: deutsch/abbreviations (61: z.B., d.h., vgl., ggf. ...), __abbr (army slang)
- expressive/rare verbs + sound words: deutsch/nature/sound (79: klirren, klimpern, plumpsen), deutsch/life/movement (82), akcia (103)
- species: birds, insects, herbs, trees, mushrooms (deutsch/life/_animalia/*, _plantae/*, ru/zh nature)
- register words: dialect/colloquial (gell, Lümmel), insults (deutsch/pronoun)
- synonym or form mismatch only (concept exists, other word chosen): de 538, zh 181, es 163, pl 94, en 83, ru 62, fr 59 -- check list lines without `*`; some are aspect pairs (ru принести vs приносить), plural-only (fr cheveu/cheveux)
largest source files with missing words: polski/__polish-words 200, english/difficult-words 211, deutsch/deutsch/akcia 103, deutsch/life/movement 82, deutsch/phrases 81, deutsch/nature/sound 79, deutsch/human/behavior 74, espanol/other 67, deutsch/abbreviations 61

whole areas the app has nothing for
- basic/latin + basic/greek: word roots (prefixes, numerals, roots with examples) -- fits app as an etymology layer
- basic/hindi, basic/malay, __croatian-words: languages not in app
- chinese/__radicals (123), writing (45), transliteration (56), measures (32): script + classifiers; app has `classifier` column but no radical data
- deutsch/grammar + _grammar (~750 lines): rule notes (gender by ending, Ge- nouns, umlaut plurals, verb classes) -- app has rules/*.txt; compare by hand
- pronunciation notes (deutsch 15, chinese 78)
- english/difficult-words: advanced English (abrogate, acme ...) -- app en is learner vocabulary
- idiom equivalence `slovak idiom, foreign idiom` (zh chengyu, de Redewendungen) -- app has no idiom type

## Duplicates / misplaced
- deutsch/deutsch/* (Slovak-named tree) repeats the English-named tree: pohyb-telo, pohyb ≈ life/movement + life/physiology; ~130 repeated pairs
- espanol: same list 3x (life/správanie, psychology/správanie, psychology/behaviour)
- chinese life/stromy = nature/stromy (+1 line); francais shape = abstract-shape; human-food repeats ~25 items of life-plant
- movement verbs split over 2-3 files in every language
- polski/__polish-words 402 = 592

## Reorganization proposals
small steps first
1. rename odd names: espanol economy/`contruction`, chinese `nature/stavba rastlín` (space), deutsch/deutsch dirs with spaces
2. delete exact repeated lines inside one file (listed in typos reports)
3. polski + english: flip columns to `slovak, foreign` (script, checkable by diff) -- one direction everywhere
4. basic/: decide gloss language (Slovak like the rest, or keep English and say so in a first line)
5. one notation for German nouns (Vor|fahr/en vs Vor|fahre/n; Feder vs Feder/n)
larger
6. one shared topic layout for all languages (English ASCII names): `_grammar/ _script/ abstract/ culture/ economy/ human/ life/{_animalia,_plantae} nature/ science/ _inbox` -- per-language moves in languages-typos-other.md
7. fold deutsch/deutsch/* into the English-named tree; split 326-line akcia by meaning
8. app sync: feed languages-missing-*.txt lines without `*` (synonyms) into apps/deutsch as extra words; lines with `*` need new concepts -- start with deutsch/nature/sound, life/movement, abbreviations
9. idioms as own app type (`phrases/` per language keyed by Slovak idiom) -- covers ~2000 missing lines at once
