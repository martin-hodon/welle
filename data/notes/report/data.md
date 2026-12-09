# data -- report

## Structure
tracked notes (4): data (273 B: #task, #action-reaction), system (597 B: Dewey Decimal classes), webpages (1.4 KB: bookmarks by topic), apps (17 B: Pleco)
untracked downloads (7, 32 MB): OECD population CSVs 1980/1990/2000/2010/latest (~0.9 MB each, age × sex × country), World Bank GDP per capita .xls, geonames cities pop ≥1000 CSV (28 MB, `;` separated)
conventions: `#topic` + lines; webpages `=group` + URLs

## Applied fixes
none

## Errors / issues
- webpages: `#science` header twice; `#arts` empty before `=drawing`
- notes mixed with raw data; nothing in notes references the CSVs (used by ~/store/apps/map?)

## Reorganization proposals
small
1. merge webpages `#science` ×2
2. system (Dewey classes) -> science/science or abstract (classification of knowledge); data/data -> abstract; apps (1 line) -> it/ or todo
larger
3. downloads -> ~/store/apps/map/data or ~/store/apps/data (their consumer), add to .gitignore; data/ then holds only notes or disappears
