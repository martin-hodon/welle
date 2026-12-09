# todo -- report

## Structure
files: books (30) -- reading list (#non-fiction, #fiction, #work); movies (65) -- watch list, blank-line groups, one `#shows` header; questions (9) -- open ideas; travel (34) -- trip wishes by `=region`
conventions: `#` in books/movies, `=` in travel, none in questions; place names Slovak/local in travel (Neapol, Moskva, Sankt Peterburg, Kopenhagen) beside English (Florence, Madrid)

## Applied fixes (check with `git diff -- todo`)
movies:60  Monthy Python -> Monty Python

## Errors (proposed, not applied)
- movies:30 + :36  `Crazy, Stupid, Love` twice -> keep one (`Crazy, Stupid, Love.`) -- duplicate
- movies:18-19  Quantico, The Boys above `#shows` -> move under `#shows` (:46) -- they are series; also :65 Code Geass (anime series)
- movies:53-63  films after `#shows` -> add `#movies` header before :53 -- films sit under #shows
- movies:8  `THE 5TH WAVE` -> `The 5th Wave` -- casing
- books:26  `Microservice Patterns` -> `Microservices Patterns` -- title (C. Richardson)
- books:8  `David Hume: A Treatise...` -- only entry with author prefix

## Duplicates / misplaced
- questions:5 `ear bones from reptilian jaw bones` -> fact, biology (mammal middle ear evolution)
- travel overlaps topten `#cities` (Cairo, Luxor, Agra, Jaipur, Isfahan, Samarkand, Cordoba+Granada, Beijing, Florence, Madrid)

## Gaps
- none (personal lists)

## Reorganization proposals
1. add `#movies` + `#shows` split in movies
2. one spelling convention for travel place names (Slovak or English)
3. todo/travel vs topten/cities: mark visited vs wished in one file

## Review: 6 proposals checked, 0 marked wrong, 0 marked uncertain [2026-10-19]
