# nature -- report

## Structure
files:
- body (15) -- fish fins + gill, then barbel/ovipositor/cloaca/tymbal (other animals) under same `#fish`
- butterflies (90) -- moths + butterflies by family `#Family`, `Genus species (Common name)`, some with `- wings:`/`- larvae` lines
- geography (11) -- thermal pollution, tidal bores, Sargassum belt
- minerals (278) -- mineral properties (colour, luster, Mohs, habit), minerals by chemical class with formula/system/habit, rock textures, sedimentary/metamorphic/igneous rocks
- stars (92) -- constellation names `#Constellation` + star names, groups split by `===`
conventions:
- `#` > `=` (minerals `#Igneous rocks` > `=Volcanic glass`), but minerals also uses `==` for silicate subclasses (107/116/125/133/138) with `=Garnets`, `=Pyroxene`, `=Quartz`, `=Feldspar` below them; `=Phyllosilicate` (158) and `=rock texture` (218) break the pattern
- minerals formula separator `Name = formula:` mostly; `Name - formula:` at 122-123, 184-190, 216 (`Spessartine - `, `Chromite - `, `Opal - `)
- minerals `--` separator lines (26, 67, 71) and `--Chalcedony` (146) as label
- butterflies `--` separator lines inside `#Nymphalidae` (58, 67, 70) = informal subgroups (Danainae, Argynnis, rest)
- stars `===` group separators (19, 39, 52, 67): look like circumpolar / autumn / summer / spring / winter sky -- unlabelled
- stars: empty headings `#Cassiopeia`, `#Draco`, `#Hercules`, `#Lepus`
- lowercase heading body:1 `#fish`; trailing space body:2

## Applied fixes (check with `git diff -- nature`)
body:4  `- pelvis:` -> `- pelvic:`
geography:4  `causes dead of fish` -> `causes death of fish`
geography:11  `nutritients` -> `nutrients`
minerals:98  `scelanohedral` -> `scalenohedral`
minerals:236  `porose` -> `porous`
stars:70  `Betelguese` -> `Betelgeuse`

## Errors (proposed, not applied)
butterflies:49 / 52  Aglais io and Aglais urticae wing descriptions swapped -> io: `red base, blue-yellow-black eyespot on each wing`; urticae: `orange base, yellow and black spots, black margin with blue spots`  -- peacock = eyespots, tortoiseshell = blue-spotted border
butterflies:25  `Automeris io (Peacock moth)` -> `(Io moth)`  -- common name
butterflies:45 ? `Troides ... South Asia` -> `South + Southeast Asia, Australasia`  -- range mostly SE Asia [REVIEW: ? -- Troides reaches New Guinea/Moluccas but not mainland Australia (Australian birdwings are Ornithoptera); say `New Guinea` rather than `Australasia`]
butterflies:39 ? `Papilio ulysses ... Australia` -> `Australia, New Guinea, Moluccas`  -- range
minerals:100  `Malachite = CuCO3(OH)2` -> `Cu2CO3(OH)2`  -- 2 Cu
minerals:105  `#Silicate: ... no cleavage` -> drop `no cleavage`  -- mica, feldspar perfect cleavage
minerals:149  `Carnelian: brown` -> `reddish-orange`  -- colour
minerals:183-184  `#Chromate` / `Chromite - FeCr2O4` -> move Chromite to `#Spinels`/`#Oxide`  -- chromite is oxide, not chromate
minerals:174-177  `=Silicate Dioptase`, `=Sulfate Brochantite` under `#Hydroxide` -> to `#Silicate` (cyclosilicate) / `#Sulfate`  -- class by anion
minerals:238  `- Dolomite: from dolomite, Dolomites` under Sandstone -> under Limestone  -- carbonate rock
minerals:254  `Gneiss: hard grade` -> `high grade`  -- metamorphic grade
minerals:69  `Lenticular: plate-like, thin` -> `lens-shaped`  -- meaning of term
minerals:60 ? `Scalenohedral: distorted octahedral` -> `double pyramid of scalene triangles (dogtooth calcite)`  -- not octahedral
minerals:62  `Arborescent- tree-like` -> `Arborescent: tree-like`  -- missing colon
minerals:158  `=Phyllosilicate` -> `==Phyllosilicate`  -- same level as other silicate classes
minerals:164  `#Sulfate (SO4): orthorhombic` -> note gypsum/most others differ  -- gypsum monoclinic (and missing) [REVIEW: ? -- all four listed sulfates (anhydrite, celestine, baryte, anglesite) are orthorhombic; only `most others differ` is wrong, the line is fine until gypsum is added]
minerals:192 ? `#Sulfide: opaque` -> `mostly opaque`  -- sphalerite, cinnabar, realgar, orpiment translucent
minerals:216  `Opal - SiO2` -> `Opal = SiO2·nH2O: amorphous (mineraloid)`  -- water content
minerals:123 ? `Almandine ... : purple` -> `deep red`  -- usual colour
minerals:228  `(water soluble)` -> `(gypsum alabaster water soluble)`  -- calcite alabaster is not
minerals:226  `Dott scheme` standalone -> under Sandstone  -- sandstone classification
body:2 ? `bony spines covered with skin` -> `bony or cartilaginous rays/spines covered with skin`  -- sharks

## Duplicates / misplaced
- butterflies:40 `Zerynthia: ...` + 42 `Zerynthia polyxena (Southern festoon)` -- genus line + species line, merge
- body:11-14 (barbel, ovipositor, cloaca, tymbal) under `#fish` -- not fish organs; whole file overlaps biology/body-animal (`#Osteichthyes`, `#Arthropoda`)
- butterflies -> biology (biology/life:257 `Lepidoptera: butterflies`, biology/body-animal:22 osmeterium in Papilionidae, biology/ethology:36 eyespots); nothing on butterflies in biology/arthropoda or biology/bugs
- minerals:3 Polymorphism + science/physics:321; minerals crystal systems (trigonal, monoclinic...) + science/physics:371-378 `#Crystal systems`
- minerals:246-248 Coal + science/material:150-153 (carbon % only in material)
- minerals:48-74 crystal habits + science/physics:311-323 `#Solids` crystal terms (lattice, unit cell)
- minerals:259-277 igneous rocks + geography/geography:3-4 (oceanic basalt, continental granite), geography/geography:350 Karst (limestone, dolomite) vs minerals:240
- stars + science/astronomy:5-34 (magnitudes and classes of the same stars: Sirius, Vega, Arcturus, Betelgeuse, Rigel, Deneb, Polaris)
- geography:10-11 Sargassum belt + geography/oceans:252 Sargasso sea; geography:1-4 thermal pollution -> environment (no such file; geography or economy/energy)
- geography:6-8 tidal bores -> geography/rivers or geography/oceans

## Gaps (general-knowledge items clearly missing)
- stars: fill empty headings: Cassiopeia (Schedar, Caph), Draco (Thuban, Eltanin), Hercules (Rasalgethi, Kornephoros), Lepus (Arneb)
- stars: bright southern stars: Canopus (Carina), Alpha Centauri (Centaurus), Antares (Scorpius), Achernar (Eridanus), Fomalhaut (Piscis Austrinus), Acrux (Crux)
- stars: zodiac set incomplete (only Aries, Leo, Virgo, Gemini, Taurus): Scorpius, Sagittarius, Libra, Capricornus, Aquarius, Pisces, Cancer
- minerals: Mohs minerals without own entry: Talc, Gypsum, Apatite, Topaz (gypsum also missing from `#Sulfate`)
- minerals: common rock-forming: amphibole (hornblende), biotite, augite, serpentine, dolomite (mineral)
- rocks: conglomerate/breccia, tuff, rock salt/evaporites
- butterflies: Hesperiidae (skippers), Morpho, Brimstone (Gonepteryx rhamni), Camberwell beauty (Nymphalis antiopa), Small white (Pieris rapae)
- body (fish): swim bladder, lateral line, scales (types), operculum

## Reorganization proposals
small steps
1. swap the two `- wings:` lines butterflies:49/52 (after checking)
2. merge butterflies:40/42 Zerynthia
3. body: add `#other` heading before line 11, or move 11-14 to biology/body-animal under `#Head`/`#Arthropoda`
4. minerals: `=Phyllosilicate` -> `==`, `Name - formula` -> `Name = formula`, colon in 62
5. minerals: move Chromite (184) to `#Spinels`, Dioptase (175) to `==Cyclosilicate`, Brochantite (177) to `#Sulfate`, Dolomite (238) under Limestone, Dott scheme (226) under Sandstone
6. minerals:19-25 optical effects (asterism, chatoyancy...) are not luster -> own `#Optical effects` heading
7. stars: label the `===` groups (e.g. `=Circumpolar`, `=Autumn`, `=Summer`, `=Spring`, `=Winter`)
larger
8. nature/ is a mix of 4 domains; dissolve: minerals -> science/minerals (or geography/geology), stars -> science/astronomy `#Constellations` (next to magnitudes), butterflies -> biology/lepidoptera (or biology/arthropoda), body -> biology/body-animal, geography -> geography/oceans + geography/rivers
9. alternative if nature/ stays: define it as "field guide" (things you can see outdoors: stars, stones, butterflies), move theory (crystal systems, rock formation) to science/geography
10. split minerals into minerals (by class) + rocks (textures, sedimentary/metamorphic/igneous), share crystal systems with science/physics:371
## Review: 21 proposals checked, 0 marked wrong, 2 marked uncertain [2026-10-19]
