# report -- index

one report per top folder; same shape everywhere: Structure / Applied fixes / Errors (proposed) / Duplicates / Gaps / Reorganization
nothing committed; every applied fix is a one-line edit, review with `git diff -- <folder>`

## files
biology.md -- + worked redo in review/biology/ (see review/biology/README)
languages-app-sync.md -- the welle words added to apps/deutsch (2026-10-19): counts, what is left, welle errors found, app issues
languages.md -- coverage 1: vocabulary concepts no /store/welle note covers (per note folder); coverage 2: words missing in the language app /store/apps/deutsch (+ apps/lang, namtep/welle, apps/corpus); typos summary; details: languages-typos-deutsch.md, languages-typos-other.md, languages-missing-<lang>.txt, languages-not-in-notes.txt (vocabulary concepts no note covers)
history.md, science.md, nature.md, abstract.md, culture.md, stories.md
economy.md, geography.md, it.md, life.md, todo.md, topten.md
apps.md, data.md, pics.md -- tool + raw data + image folders
_root.md -- top-level loose files (index, files.zip, .images)

## applied fixes (lines changed, all spelling/obvious one-liners)
biology 142 | languages 139 | science 112 | history 87 (incl. 10 certain dates) | economy 33 | stories 32 | culture 27
it 15 | geography 11 | nature 6 | life 4 | abstract 1 | todo 1 -- total ~610
double-check: history dates (Punic War 241 BC, Okpo 1592, Anqing 1860, Slovak State 1939, Mobutu 1997, Wright 1903, Seiko 1969);
history + geography + culture name spellings (listed separately in their reports, revert if intended)

## proposed (not applied) -- by weight
facts: biology ~90, languages ~460 (translations, articles, pinyin), history (Hibernia, Swabia/Bavaria, Cyrus capital, geologic units ×10, outdated 2026 politics),
science (N/Z swapped, det(cA), Faulhaber, Heisenberg, Avogadro, Milky Way 10^11), culture/stories (~150: Star Wars lists swapped, Ghibli, Sinan, Pride and Prejudice 1813),
economy (currency codes, ranks, outdated), geography (N. America area, Galápagos plate), it (break/continue swapped, CSS ~)

## cross-folder themes
1. header levels: `#` vs `=` order differs per file (and `##`/`###` in a few) -- pick one scheme repo-wide: `#Section` > `=Group` > `Term:` > `-` > `--`
2. years: `[year]` (stories, drugs) vs `(year)` (history, culture) -- pick one per kind (events vs works)
3. empty stubs `Term:` -- biology ~90, others fewer; decide fill vs delete
4. topics split across folders
- psychology: biology/psychology + culture/psychology + economy/education + science/logic (biases)
- food: biology/food + culture/cooking + recipes + food_history
- plants: biology (orders) + life/rastliny-* (genera, APG IV) + economy/plants + agriculture
- earth history: history/earth + geologic_time_scale + fauna vs biology/reptilia + review/biology/life timeline
- grammar theory: culture/language + languages/__theory + deutsch/_grammar
- chemistry: science/chemistry + chemicals + chemics + it/SMILES + biology/materials
5. misplaced folders/files
- nature/ -> dissolve (minerals -> science or geography, stars -> science, butterflies -> biology, body -> biology, geography -> geography)
- history: future, cloths, coats-of-arms, philosophy, politics, state, geography are not history
- life: rastliny-* -> biology; dnd, mtg, games -> culture
- economy/war (445 lines) -> own folder; economy/education -> psychology
6. data/: 32 MB untracked downloads next to 4 tracked notes -> move downloads to apps/data or out of repo (delete decision is yours)

## verification (independent second pass, 2026-10-19)
- applied fixes outside biology: 468 lines re-checked one by one, 0 reverted (_verify-applied-fixes.md)
- proposed errors: every report re-reviewed, `[REVIEW: wrong -- ...]` / `[REVIEW: ? -- ...]` marks in place, summary line `## Review:` at end of each
-- history/science/nature/abstract/culture/stories: 544 checked, 2 wrong, 10 uncertain
-- economy/geography/it/life/todo/topten/languages-typos: 760 checked, 14 wrong, 31 uncertain
- review/biology: 4 review rounds + cross-file round + independent sample check (272 risky lines, 1 error -> fixed)
- apps/index rebuilt from current notes (12217 entries), see apps.md

## suggested order (small, checkable steps)
1. read + accept/revert the applied fixes per folder (`git diff -- <folder>`), commit per folder
2. fix proposed [fact] errors, one report at a time (biology.md and history.md first: most certain)
3. one header scheme: biology first (review/biology shows it), then a folder per session
4. moves without rewriting: rastliny-* -> biology, nature/* -> targets, games -> culture (pure `git mv`, no content change)
5. merges of split topics (psychology, food, chemistry) -- one topic per session
6. languages: flip reversed columns (polski, english), then shared topic layout, then app sync from languages-missing-*.txt
