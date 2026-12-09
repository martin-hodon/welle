# bio review round 2 -- micro (virus, bacteria, protista, fungi, parasites, toxins, plants, plant-body)

Round 1 fixes: all landed. Checked items: virus 4/49/57/75/121/129, bacteria 18/59/122/130/163/174, protista 8/53/62/66, fungi 5/15/35/36/82/59-60, parasites 20/57/7, toxins 7/27/30/32/36, plants 32/92/95/182/245/247/277, plant-body 22/33/162/184-198.
Mechanical checks, all 8 files: no line >180, no second colon (ratios excepted), no blank line before `=`, no `; see` / `(see`, no `##`, `[ ]` only for common names + years, no British spelling, no empty stubs. Only article/verb hit: virus:59 `are`.
Loss check against biology/virus, bacteria, protozoa, fungi, parasite, toxin, botanics, body-plant: nothing important lost. Every body-plant term is present.

## virus
virus:143 `=Sedoreoviridae: dsRNA, naked, double capsid` -> `=Sedoreoviridae: dsRNA, segmented, naked, multilayered capsid (rotavirus 3 layers)` -- [fact] the rotavirus particle is triple-layered (VP2 / VP6 / VP7+VP4). This group holds only rotavirus.
virus:64 `=Parvoviridae: smallest DNA viruses` -> `=Parvoviridae: among smallest DNA viruses` -- [fact ?] circoviruses are smaller (~17 nm, ~1.8 kb)
virus:51 `Mpox virus` -> `Monkeypox virus (MPXV)` + `- causes: mpox` -- [fact ?] WHO renamed only the disease. The virus name is still monkeypox virus.
virus:59 `...; papilloma + polyomaviruses are dsDNA` -> `...; papilloma + polyomaviruses dsDNA` -- [format] verb
virus:76 `Rhinovirus:` -> `Rhinovirus (Enterovirus):` -- [consistency] polio and coxsackie carry their genus; rhinoviruses are species in the same genus
virus:15 `=Life cycle: ...` holds lines 20-24 (latency, lysogeny, RT, mutation, drift/shift), which are not life-cycle steps -> `=Life cycle + variation: ...` -- [format] cosmetic

## bacteria
bacteria:123 `Borrelia burgdorferi: Europe + North America, rodent + deer reservoir` -> `..., rodent + bird reservoir, deer feed adult ticks` -- [fact] deer are not competent Borrelia reservoirs. Their role is to keep tick populations up.
bacteria:127 `#Bacteroidota: gram-negative, anaerobic` -> `#Bacteroidota: gram-negative, gut members anaerobic` -- [fact] the phylum includes many aerobes (Flavobacterium, Cytophaga)
bacteria:183 `- treatment: 6 months of 4 drugs` -> `- treatment: 6 months, 4 drugs for 2 months then 2 drugs, see drugs` -- [fact] as written it reads as 4 drugs for the full 6 months
bacteria:93 `Vibrio fischeri` -> `Aliivibrio (Vibrio) fischeri` -- [fact ?] reclassified [2007]. Optional, same style as Dibothriocephalus.
bacteria:180 `slow (divides every ~24 h)` -- [consistency] repeats line 13 (`~24 h (M. tuberculosis)`). Cut it in one place.
bacteria:56-58 `undulating fever` -> `undulant fever` -- [format] the standard term

## protista
No issues. END STATE.

## fungi
fungi:36 `Ascomycota + Basidiomycota: see own sections` -> `Ascomycota + Basidiomycota: see #Ascomycota, #Basidiomycota` -- [format] inside-file pointer form from decisions

## parasites
parasites:65 `Cochliomyia [Screwworm]: ... eradicated in North America by sterile insect technique` -> `..., eradicated from US + Mexico by sterile insect technique (mass release of irradiated males), returned to Central America + Mexico [2023-2024]` -- [fact] outdated. The New World screwworm has spread north again since 2023 and reached Mexico in late 2024.
parasites:1 `..., interaction types (parasitoid, brood parasite) see ecology` -> `..., parasitoids + brood parasites, see ecology` -- [format] the pointer is not after a comma
parasites:42 `=Leeches (Hirudinea): ... blood feeders, ...` -> `many blood feeders, others predators` -- [consistency] invertebrates:46 already says this, and ecology:45 names leeches only as micropredators
parasites:41 `water fleas in drinking water` -> `water fleas (copepods) in drinking water` -- [format] cosmetic, the hosts are copepods (Cyclops)

## toxins
toxins:30 `Na+/K+-ATPase blocker / Cardiotoxin: arrhythmia (cardiac glycosides = digoxin, oleandrin)` -> `Na+/K+-ATPase blocker: heart arrhythmia (cardiac glycosides = digoxin, oleandrin, bufotoxin)` -- [fact] "cardiotoxin" is a target-organ term, not a synonym for this mechanism. Snake cardiotoxins (line 103, elapids) are three-finger membrane toxins. If the term should stay, add `Cardiotoxin: heart (cardiac glycosides, cobra cardiotoxins)` under =By target organ.
toxins:37 `Exotoxin <> Endotoxin: secreted protein, specific, heat-labile (...)` -> `..., mostly heat-labile (...)` -- [fact] contradicts line 43 (staphylococcal enterotoxin, an exotoxin, is heat-stable)
toxins:9 `Pesticides + nerve agents: see drugs` -- [consistency] drugs has only an antidote line for these (drugs:301), and organophosphates + sarin are already at toxins:25. Drop the line, or make it `see drugs #Antidotes`.
toxins:59-61 three separate Fusarium mycotoxin lines -> one line `Fusarium toxins: deoxynivalenol / vomitoxin (vomiting, grains), fumonisins (maize), zearalenone (estrogen-like -> infertility), heat-stable` -- [depth] fumonisins and ZEN are specialist knowledge

## plants
plants:63 `Alismatales: aquatic or wet, rhizomes, small flowers in spadix surrounded by spathe` -> `Alismatales: aquatic or wet, rhizomes` and `- Araceae [Arums]: spadix + spathe, raphides, houseplants (...)` -- [fact] spadix + spathe is an Araceae trait. Alismataceae and Hydrocharitaceae have ordinary 3-petal flowers.
plants:162 `Brassicales: mustard oils (glucosinolates, pungent), 4 petals in cross` -> `Brassicales: mustard oils (glucosinolates, pungent)` and `- Brassicaceae [Crucifers]: 4 petals in cross, siliques, ...` -- [fact] papaya (line 167) has 5 petals
plants:95 `Tillandsia [Spanish moss]` -> `Tillandsia [Air plants] (T. usneoides = Spanish moss)` -- [fact ?] Spanish moss is one species of the genus
plants:291 `Allelopathy: chemicals inhibit neighbor plants (walnut, tree of heaven), see ecology` -> `Allelopathy: see ecology` -- [consistency] ecology:41 has the same definition with the same two examples. Juglone and Ailanthus are also at plants:136 and 180.
plants:278 + 290 `Pyrophile` (seeds after fire, Pinus) and `Pyrophyte` (survives fire, Pinus) in different groups -- [format] cosmetic: put both in =Defense as `Pyrophyte <> Pyrophile: ...`, or keep them in one place
plants:44, 48, 148 -- [format] cosmetic: line 44 is a Juniperus line that also carries Thuja + Cupressus; line 48 has genus Podocarpus at family level (`-`); line 148 has two genera as the term

## plant-body
plant-body:194 `- Cypsela: achene with hair crown = pappus (dandelion; Asteraceae)` -> `- Cypsela: achene from inferior ovary, often with pappus (dandelion, sunflower; Asteraceae)` -- [fact] a cypsela is defined by the inferior ovary, not by a pappus. The sunflower "seed" (line 193) is a cypsela without a pappus.
plant-body:18 `Xylem: ..., water + minerals upward, = wood` -> `..., water + minerals upward, secondary xylem = wood` -- [format] a dangling `=`
plant-body:220 `(touch-me-not, squirting cucumber, Erodium; Erodium seed then screws into soil by humidity)` -> `(touch-me-not, squirting cucumber, Erodium -> seed screws into soil by humidity)` -- [format] Erodium repeated

VERDICT: 10 fact (+4 [fact ?]), 16 other; not END STATE. Protista is END STATE. The other 7 files each have 1-2 small [fact] items. All are one-line fixes, and none is structural.
