# bio review round 1 -- core (life, chemistry, metabolism, cell, genetics, evolution, development)

## ALL FILES -- pointer syntax (systemic) [format]
Rule: `Term: facts, see X`, or `Term: see X` when the line holds nothing else. Never `facts: see X`.
Fix pattern: replace the second `: see` with `, see`; when the text before it only restates the term, drop it (`Enzymes: catalysts: see metabolism` -> `Enzymes: see metabolism`).
- life: 11, 21, 27, 49, 50, 51, 52, 54, 61, 64, 65, 69, 70, 72, 73, 101, 103
- chemistry: 15, 16, 33, 43, 53, 75, 76, 84, 90, 102, 157, 160, 163, 167, 169, 182, 183, 184, 196
- metabolism: 4, 5, 20, 60, 72, 73, 119, 142
- cell: 15 (header `#Prokaryotic cell: bacteria, archaea, see bacteria`), 138, 142, 158, 168, 173, 178, 187, 190, 208, 209, 210
- genetics: 2, 16, 81, 87, 108, 111, 153, 155, 182, 213
- evolution: 5, 9, 13, 35, 36, 42, 79, 98
- development: 8, 22, 23, 45, 63, 88, 97, 142
Ratio colons (`1:1`, `AMP:ATP`, `1 AA : 2 Aa : 1 aa`, `9:3:3:1`) are fine.

## life
life:81 `Great Oxidation Event: ~2.4 Ga, free O2 in atmosphere, banded iron formations end` -> `Great Oxidation Event: ~2.4 Ga, free O2 in atmosphere` -- [fact] banded iron formations peak ~2.5-2.4 Ga and continue until ~1.85 Ga. They do not end at the GOE
life:79 `stromatolites ~3.5 Ga (cyanobacterial mats)` -> `stromatolites ~3.5 Ga (microbial mats)` -- [fact] there is no evidence that 3.5 Ga mats were cyanobacterial. That would contradict line 80 (oxygenic ~2.7 Ga ?)
life:94 `Tetrapods: ~375 Ma (Tiktaalik fishapod, Acanthostega, Ichthyostega)` -> `Tetrapods: fishapod Tiktaalik ~375 Ma -> Acanthostega + Ichthyostega ~365 Ma` -- [fact] Tiktaalik is not a tetrapod. The two genera are ~10 Myr younger
life:66 `Ctenophora: comb jellies, cilia combs` -> `Ctenophora: comb jellies, cilia combs, possibly earliest-branching animals ?` -- [fact] recent genomics (2023 synteny) favors ctenophores as sister to all other animals. "simple -> complex" order hides this
life:73 `gill slits` -> `pharyngeal slits` -- [fact] terminology. Tunicates + lancelets use them for filter feeding, not as gills
life:11 `Cell theory: all organisms made of cells, cell from cell: see cell` -> `Cell theory: see cell` -- [consistency] cell:2 holds the full line
life:27 `Species: interbreeding natural population, ... : see evolution` -> `Species concept: see evolution` -- [consistency] duplicate of evolution:66
life:105-110 `#Geologic time` placed after `#Timeline` -> move before #Timeline -- [format] the timeline uses the period names, so the scale should come first
life:3-4 `Properties` + `- mnemonic MRS GREN` -- [format] two overlapping lists. Keep one, or keep the mnemonic only as a sub item without repeating the content
missing [depth]: `Kingdom systems: Whittaker 5 kingdoms [1969] (Monera, Protista, Fungi, Plantae, Animalia) -> 3 domains (Woese)` -- the classic school model is a general-knowledge anchor

## chemistry
chemistry:2 `Bulk elements: C, H, O, N, P, S (CHONPS), ~99% of living mass` -> `... ~97% of living mass` -- [fact] by line 3's numbers, CHONPS = O 65 + C 18 + H 10 + N 3 + P 1 + S ~0.3 ≈ 97%. With Ca it is ~99%
chemistry:45 `Trehalose: ... desiccation protection (tardigrade)` -> `(brine shrimp cysts, resurrection plants, nematodes)` -- [fact] tardigrades rely mainly on disordered CAHS proteins. Many tardigrades have little or no trehalose
chemistry:61 `Omega-3 (α-linolenic, EPA + DHA from fish) + omega-6 (linoleic): essential` -> `Essential: α-linolenic (omega-3) + linoleic (omega-6), EPA + DHA (fish) partly made from α-linolenic` -- [fact] only ALA + LA are strictly essential
chemistry:97 `Histidine [...]: precursor of histamine, essential in children` -> `Histidine [...]: precursor of histamine` -- [fact] histidine is essential in adults too (established 1970s). The old "only children" note contradicts its place in the list of 9
chemistry:188 `apes + humans lack urate oxidase` -> `apes (incl. humans) lack urate oxidase` -- [format] humans are apes
chemistry:85 + 87 carotenoids listed twice -> drop `carotenoids (β-carotene, lutein)` from line 85 -- [format] internal duplicate
chemistry:180-181 Purines/Pyrimidines duplicate genetics:9-10 -> keep in genetics (=Bases + pairing), chemistry: `Bases: purines (A, G) + pyrimidines (C, T, U), see genetics` -- [consistency]
chemistry:77-82 lipoproteins duplicate nutrition:36-40 -> keep the full block here (molecule file), nutrition `Lipoproteins: see chemistry` (or the reverse, but only one) -- [consistency]
chemistry:175 Iron handling duplicates organs:119 (+ nutrition:113) -> keep one home (organs: blood) and leave a pointer here -- [consistency]
chemistry:165 Collagen duplicates anatomy:69 (~30%, triple helix, glycine) -- [consistency] keep the molecular line here, anatomy pointer (or the reverse)
chemistry:148-152 fold catalog (5 lines) -> condense to 2 lines (`Folds: all α (coiled coil, solenoid), all β (β barrel, propeller), α/β (TIM barrel = most common enzyme fold, Rossmann ?)`) -- [depth] specialist. It is the owner's material, so condense rather than cut
missing [depth]: `Macromolecules: carbohydrates, lipids, proteins, nucleic acids, polymers built by condensation (-H2O), split by hydrolysis (+H2O)` -- top-of-file framing
missing [depth]: `Chirality: L-amino acids, D-sugars in life` (can go into the amino acid header + monosaccharide group)

## metabolism
metabolism:142 `Diazotroph` sits under `=Combinations` (carbon + energy types) -- [format] misplaced. Move it to `#Other pathways` or to a separate `=Nitrogen` line
metabolism:74 `Lost in humans: GULO ..., urate oxidase ...` -> delete -- [consistency] GULO/urate oxidase appear 5x: chemistry:188, chemistry:194, metabolism:74, genetics:42, evolution:139. Keep evolution:139 as home + chemistry:194 (vitamin C fact). The rest point there
metabolism:72 `Cytochrome P450 (CYP): ... (CYP3A4 blocked by grapefruit)` -> `(CYP3A4 ~1/3 of drugs, blocked by grapefruit, CYP2D6 ~1/4 of drugs, genetically variable)` -- [loss] owner's CYP2D6/CYP2C9 facts (protein:635-637) appear nowhere in the review set (grep 2D6 = 0)
metabolism:97-106 Krebs intermediate formulas (9 `--` lines) -- [depth] specialist. The owner kept them, so they are acceptable, but they are the first cut candidate if the file must shrink
metabolism:75 `Others elsewhere: RuBisCO (below), ...` -- [format] an odd mixed index line. Make it `Other enzymes: RuBisCO + nitrogenase (below), telomerase + DNA polymerase (see genetics), reverse transcriptase (see virus)`, or drop it
missing [depth]: `Exergonic <> endergonic: releases <> needs free energy, coupled via ATP` + `Redox: oxidation = electron loss, reduction = gain (OIL RIG)` -- basic energetics framing absent

## cell
cell:55 `Porosome: membrane pore for vesicle secretion` -> `Porosome ?: proposed secretion pore, not widely accepted` or cut -- [fact] a contested single-lab concept. It should not be stated as a standard organelle
cell:65 `- hypertonic medium: cell shrinks (...), hypotonic: swells (...)` -> `- hypertonic -> cell shrinks (plasmolysis in plants) <> hypotonic -> swells (red cells burst, plants turgid)` -- [format] second colon
cell:93 `Mesenchymal: slow, matrix-bound crawling: protrusion -> ...` -> `Mesenchymal: slow, matrix-bound crawling (protrusion -> adhesion -> contraction -> rear detachment)` -- [format] second colon
cell:123 `=Cancer genes: see diseases` (group header with pointer + content below) -> `=Cancer genes` and put `see diseases` last on line 125 -- [format]
cell:204 `Erythropoiesis` is a process inside `=Cell types (examples)` -- [format] fold it into the Erythrocytes line 192 or into organs (blood)
cell:12 `Size: ~1 μm (0.5-5) <> ~10-100 μm` repeats cell:4 -- [format] drop line 4's bacteria/eukaryote part, keep egg + ostrich
cell:138 `-- PRDM9: ..., hybrid sterility in mice: see evolution` duplicates evolution:72 -> `-- PRDM9: sets recombination hotspots, see evolution (speciation)` -- [consistency]
cell:209 `Osteoblast <> osteoclast: ... see development (ossification)` -> `see anatomy` -- [consistency] anatomy:92-96 holds osteoblast/osteoclast/RANKL/ossification in full
cell:137 meiosis substages (leptotene...diakinesis with SPO11) -- [depth] specialist but compact. Acceptable
missing [depth]: `Surface area : volume: limits cell size, small cells exchange faster` -- classic reason for cell size
missing [depth]: `Cell types: ~200 (classic count) in human` on the =Human cells line

## genetics
genetics:164 `Hand: ..., hitchhiker's thumb, ...` -> `straight thumb (<> hitchhiker's)` -- [fact] in the classic school list, hitchhiker's thumb is the recessive trait
genetics:114 `Retrotransposon: copies via RNA -> DNA, viral origin` -> `Retrotransposon: copies via RNA -> DNA (reverse transcriptase), LTR type related to retroviruses` -- [fact] LINEs/SINEs are not of viral origin. Retroviruses probably derive from LTR elements, not the reverse
genetics:118-120 Intercalators, DNA adduct, DNA damage effects sit under `=Mobile elements` -> move to a new `=Mutagens + damage` group after `Causes` (or to #DNA repair) -- [format] wrong group
genetics:120 `DNA damage effects: aging (...), cancer (...)` duplicates development:137 -> keep cancer here, aging, see development -- [consistency]
genetics:150 `Sex-linked` + genetics:159 `X-linked recessive` -> one line, keep 159 in =Modes, line 150 `Sex-linked: see modes below` or merge -- [format] same examples twice (hemophilia, Duchenne)
genetics:16 `Chromatin: ..., euchromatin <> heterochromatin` + genetics:168 same -> line 16 `Chromatin: DNA + histones, see epigenetics below` -- [format] internal duplicate
genetics:9-10 Purines/Pyrimidines -- [consistency] see chemistry:180 (keep here)
genetics:69 `- pause after start: DSIF + NELF ... BRD4 recruits P-TEFb` -- [depth] specialist cut candidate. If kept, condense to `- promoter-proximal pause -> released by P-TEFb (CDK9)`
genetics:131 HR protein chain -- [depth] long but already one `->` line, as the spec asks. Acceptable
genetics:181 `(IGF2, GRB10)` -- [loss, minor] owner's GRB10 curiosity (paternal copy in brain -> social dominance, maternal in body -> growth suppression) shrank to a bare name. Add `GRB10 (paternal brain: social dominance, maternal body: growth brake)`
missing [depth]: `Heritability: share of trait variance due to genes in a population (height ~0.8)` -- general-knowledge item, absent everywhere
missing [depth]: `Rh blood group: Rh+ (D) dominant, Rh- mother + Rh+ fetus -> hemolytic disease` (genetics example next to ABO, line 145)

## evolution
evolution:55 `Thylacosmilus (marsupial)` -> `Thylacosmilus (sparassodont, marsupial relative)` -- [fact] sparassodonts are metatherians outside crown Marsupialia
evolution:130 `Americas ~20-15 ka ?` -> `Americas ~23-15 ka ? (White Sands footprints ~23-21 ka)` -- [fact] the 2021 and 2023 dating moved the earliest date back
evolution:72 PRDM9 duplicate of cell:138 -- [consistency] keep here (speciation), cell points here
evolution:139 `Lost genes: GULO (...), urate oxidase (apes)` -- [consistency] make this the single home. Other files point to it (see metabolism:74)
evolution:32 `1:1 sex ratio is ESS` -> `1:1 sex ratio = ESS` -- [format] verb
evolution:36, 42, 49 `vs` -> `<>` (36 `cheap sperm <> costly eggs`, 42 `honest <> deceptive`), 49 `sex against parasites` -- [format] symbol set
missing [depth]: `Artificial selection: breeding as model for natural selection, Darwin's pigeons (dogs from wolves, maize from teosinte)` -- central Darwin argument, absent from the review set's evolution file
missing [depth]: `Homo naledi: ~335-236 ka, South Africa, small brain ~500 cm³, late survivor` -- well-known since 2015

## development
development:123-127 Ossification + BMP + RANKL/RANK/OPG duplicate anatomy:92-96 -> `Ossification: see anatomy` plus at most `growth plates close at puberty` -- [consistency] full duplicate
development:96 `=Patterning: how cells know where they are` -> `=Patterning: positional information` -- [format] sentence
development:76 `Cavitation: formation of blastocoel` -> move between Morula (69) and Blastocyst (71), or merge into 71 (`blastocoel by cavitation`) -- [format] breaks the time axis
development:101 `Apoptosis in development: separates fingers, removes tadpole tail` duplicates cell:151 examples -> keep one, the other points -- [consistency]
development:3 `(vs parasites + changing environment)` -> `(against parasites + changing environment)` -- [format] `vs` misuse
development:29 `Ovoviviparity` -> add `(aplacental viviparity, older term)` -- [depth, minor] the term is outdated in current zoology
missing [depth]: `Twins: monozygotic (one zygote splits, identical) <> dizygotic (two eggs, fraternal)` -- general knowledge, not in the review set (diseases/mammalia only)
missing [depth]: `Neoteny: adult keeps juvenile traits (axolotl, human ?)` -- classic evo-devo term, optional

## Cross-file note (not my files, seen while checking)
nutrition:75 `primates + guinea pigs cannot make it` -> `haplorhine primates` -- [consistency] chemistry:194 says haplorhine
immune, nutrition, hormones, anatomy use `;` inside lines as a separator. The core files use only commas. The spec has no `;`, so writers should align on commas or a sub item

VERDICT: 14 fact, ~55 other (incl. 82 pointer-syntax lines grouped as 7). Not END STATE.
