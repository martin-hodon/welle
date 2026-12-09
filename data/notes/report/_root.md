# _root -- report (top-level non-folder items)

## Structure
- files.zip (12 KB, untracked, 18 Jul) -- 7 files incl. README.md (listed only, not extracted); purpose unknown
- index (0 bytes, executable bit, 2023, untracked) -- empty placeholder
- .images/ (572 KB, untracked) -- 1 image CNX_Chem_06_03_Oshapes.jpg (OpenStax chemistry, orbital shapes) + .comments/*.xml sidecar (image viewer metadata)
- pics/ -- own report: pics.md
- data/ -- own report: data.md
- apps/ -- own report: apps.md
- report/, review/ -- audit output (this run)

## Errors / issues
- index: empty file with +x -- no content, no reference found
- data/data, data/system, data/webpages, data/apps: knowledge notes inside a raw-data folder; mixed with large downloads
- data/webpages: `#science` header twice; `#arts` header empty before `=drawing`
- pics/ + .images/ not referenced by any note (grep for `pics/`, `.images` = 0 hits)
- .comments/ sidecars: viewer artefacts, no notes value

## Reorganization proposals
small:
1. index: delete or fill (user decides; 0 bytes)
2. move .images/CNX_Chem_06_03_Oshapes.jpg -> pics/science/ (or pics/chemistry/); .images/ then empty
3. data/system (Dewey) -> culture/ or science/science (classification of knowledge); data/webpages -> own top file `links`; data/apps -> data/webpages or todo
4. data/data (#task, action-reaction) -> abstract/ (fits abstract patterns)
5. merge data/webpages `#science` x2
larger:
6. raw downloads (OECD CSVs, World Bank xls, geonames CSV, 32 MB) -> apps/data/ (already exists, holds map data) or outside the notes repo; add to .gitignore
7. pics/ mirrors note folders: rename subfolders to match top folders (animals -> biology, minerals -> nature, stories -> stories, architecture -> culture) or keep pics/ as one image store and link images from notes by `pics/<topic>/<name>`
8. files.zip: unpack into its proper folder or delete after checking README.md (user decides)
