# abstract -- report

## Structure
files:
- data (134) -- taxonomy of knowledge: systems theory terms, then scale/hierarchy lists (Life, Science, Human, Data, Text, built space, Matter, Life levels)
- shapes (25) -- natural patterns (helix, spiral, star, tree, meander) with examples + frustum/prism definitions
conventions:
- data: `=` only (no `#`), plain one-word lines, `- ` sub items, `--` separator inside lists (58, 72, 89)
- data: unheaded blocks (19 Mathematics, 28 Energy, 36 Universe, 40 Earth, 108 Energy/Space/Time/Matter) sit under the previous `=` heading by position only
- shapes: `#` only; 24-25 `Term: fact` lines without heading

## Applied fixes (check with `git diff -- abstract`)
shapes:24  `Frustrum` -> `Frustum`

## Errors (proposed, not applied)
data:96  `=Demography` over Wall/Room/.../Country -> `=Place` (or `=Settlement`)  -- built-space scale, not demography; clashes with data:49 `Demography`
data:108-114  Energy/Space/Time/Matter under `=Demography` -> own heading (e.g. `=Physical`)  -- misplaced by position
data:7-12 ? Taxonomy `Viruses, Bacteria, Fungi, Plants, Animals` -> add `Archaea`, `Protists`  -- domains/kingdoms incomplete
data:43-46  `=Science` (Computer science, Engineering, Medicine) -> `=Applied science`  -- heading too broad [REVIEW: ? -- taste, not an error; computer science is usually a formal science, so `Applied science` fits Engineering/Medicine only]

## Duplicates / misplaced
- data:6 + data:127  `=Life` twice (fields of biology vs levels of organisation)
- data:28 + data:108  `Energy` twice (with physics sub-fields vs alone)
- data:19-46 field lists + science/science:1-53 (different grouping: science has Engineering/Materials under Physics, Medicine under Biology; data has them under `=Science`)
- data:1-4 systems theory + science/science:63-77 (system, boundary, surroundings, property)
- shapes:3 + shapes:8  `horn` in Helix and Spiral
- shapes:24-25 Frustum, Prism -> science/geometry `#3D` (geometry:139-148 solids of revolution)
- shapes:#Tree + science/logic:161-164 Fractal (Mandelbrot, Sierpiński) -- same theme in two folders

## Gaps (general-knowledge items clearly missing)
- data:127-134 Life levels: Tissue (between Cell and Organ), Organ system, Population, Ecosystem, Biosphere
- data:116-125 Matter levels: Planet between Geological formation and Celestial body is implicit; Universe/Galaxy cluster at top
- data:96-106 place levels: Continent above Country
- shapes: Hexagon (honeycomb, basalt columns, snowflake, turtle shell), Fractal/self-similar (romanesco, fern, coastline), Sphere (planets, droplets, eggs), Wave (dunes, ripples), Voronoi/cracks (giraffe pattern, dried mud)

## Reorganization proposals
small steps
1. data: rename 96 `=Demography` -> `=Place`, add heading before 108
2. data: rename 127 `=Life` -> `=Life levels`, 6 -> `=Life fields`
3. shapes: move 24-25 to science/geometry `#3D by revolving 2D` (or a `#Solids` block there)
larger
4. make data the one taxonomy of knowledge for the repo: map each top folder (biology, science, geography, history, culture, economy, it, languages, life, nature, stories) to a branch; drop or reduce science/science:1-53 to a pointer
5. merge data:1-4 + science/science:63-77 (systems terms) in one place
6. rename `data` -> `taxonomy` or `hierarchies` (file is about scales/levels, not data); `abstract` folder could also hold science/logic fallacy definitions + math structure terms if those move
## Review: 4 proposals checked, 0 marked wrong, 1 marked uncertain [2026-10-19]
