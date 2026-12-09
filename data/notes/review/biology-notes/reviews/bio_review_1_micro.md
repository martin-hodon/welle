# bio review round 1 -- micro (virus, bacteria, protista, fungi, parasites, toxins, plants, plant-body)

General (all 8 files)
- [format] second colon on one line. Pointer cases (spec rule, fix all): virus:13, bacteria:43, protista:1, protista:3, protista:82, parasites:1, parasites:9, parasites:10, toxins:8, toxins:34, toxins:86, plants:212, plant-body:2.
  Fix: one pointer per line (`Antivirals: see drugs` / `Vaccination + herd immunity: see immune`), or pointer last after a comma with no inner `X:` (`#Antidotes: specific antidotes (atropine, naloxone, fomepizole, chelators), see drugs`).
  Inner colons in sub-definitions, same rule: virus:4,10,71,118,137,149; bacteria:72,83,98,118,147,160; protista:7,22,53; fungi:5,43,48,50,107; toxins:32,50,72,91; plants:23,27,30,38,41,43,53,78,86,88,91,116,162,176,177,189,194,196; plant-body:1,38,69,88,135,137,144.
  Recipe: `- causes: plague: bubonic ...` -> `- causes: plague (bubonic: ...)` is still a colon, so use `- causes: plague = bubonic (buboes) / septicemic / pneumonic`; `(Welwitschia: Namib ...)` -> `(Welwitschia = Namib ...)` or move the genus to its own `-` sub item.
- [format] blank line before a `=` group only in virus:15,26, fungi:8, toxins:10,20. Other files (bacteria, plants, plant-body, parasites) have none. Pick one rule.

## virus
virus:1 `20-300 nm` -> `20-300 nm (giant viruses up to ~1.5 μm)` -- [fact] contradicts line 28 "larger than some bacteria"
virus:4 `Envelope: lipid membrane ... <> naked virus: robust ...` -> `Enveloped <> Naked: lipid membrane from host, fragile (soap, alcohol, drying) <> robust, survives on surfaces (norovirus, polio)` -- [format] one term per line, `<>` pattern as in line 21
virus:58 `=Nucleocytoviricota / Megaviricetes: giant viruses` -> `=Megaviricetes: giant viruses (Mimivirus, Pandoravirus, Pithovirus)` and add to line 50 `=Poxviridae: ... (with giant viruses in Nucleocytoviricota)` -- [fact] phylum != class; poxviruses are also Nucleocytoviricota, so the "/" synonym is wrong
virus:28+58 Giant virus twice (same 3 genera) -> keep facts at 28 (Other agents) and make 58 `=Megaviricetes: see Giant virus above`, or drop 28 -- [consistency]
virus:76 `Enteroviruses: high mutation rate, poliovirus, coxsackievirus (...), echovirus` -> `Coxsackievirus (Enterovirus): hand-foot-and-mouth disease`; drop "high mutation rate" (said at 71) + "poliovirus" (line 73) -- [format] duplicate inside file
virus:121,127,128 `Measles morbillivirus` vs `Henipavirus hendraense [Hendra virus]` -- [consistency] two naming systems. Either all new ICTV binomials (`Morbillivirus hominis [Measles virus]`) or all common names (`Measles virus`, `Hendra virus (Henipavirus)`, `Nipah virus (Henipavirus)`); common names fit the rest of the file
virus:129 RSV under =Paramyxoviridae, "related family (Pneumoviridae)" -> own group line `=Pneumoviridae: -ssRNA, enveloped` -- [format] the group axis holds families
virus:35 `HK97-fold capsid`, virus:49 `double jelly-roll capsid` -- [depth] structural-biology detail; keep at most one word each or drop
virus:153 Gammaretrovirus FeLV -- [depth] borderline, owner fact, ok

## bacteria
bacteria:1 `0.5-5 μm; see cell` -> `0.5-5 μm, see cell` -- [format] pointer after comma
bacteria:166-167 `- treatment: fecal microbiota transplant (FMT)` -> `- treatment: vancomycin or fidaxomicin; recurrent -> FMT` -- [fact] FMT is not first-line; also FMT already at line 31
bacteria:42 MDR-TB + bacteria:177 "multidrug-resistant strains" -- [consistency] same fact twice; drop the tail of 177
bacteria:126 `#Cyanobacteriota / Cyanobacteria` then line `Cyanobacteria: ...` -- [format] term repeats header; move facts onto the header line, keep Prochlorococcus + Arthrospira as items
bacteria:157 `=Clostridia` (class) between `=Lactobacillales`, `=Bacillales` (orders) -- [consistency] rank mismatch; `=Eubacteriales / Clostridiales` or state rank
bacteria:45,57,70 `classes alpha -> beta -> gamma`, `=Betaproteobacteria` -- [fact ?] newer taxonomy (GTDB, LPSN) folds Betaproteobacteria into Gammaproteobacteria as order Burkholderiales; at least add `?` or `(now in gamma ?)`
bacteria:116 Treponema pallidum: no treatment -> add `- treatment: penicillin` -- [depth] general knowledge, only pyrotherapy curiosity remains
bacteria:142 `Lactobacillus delbrueckii bulgaricus` vs 140 `(with L. bulgaricus)` -- [consistency] same name both places
bacteria (missing) nitrifying bacteria: `Nitrosomonas -> Nitrobacter: NH3 -> NO2- -> NO3-, see ecology` -- [depth] archaeal ammonia oxidizers are listed (191) but the classic bacterial pair is not

## protista
protista:66 `chalk cliffs of Dover (Emiliania huxleyi)` -> `blooms visible from space (Emiliania huxleyi), Cretaceous chalk (white cliffs of Dover)` -- [fact] E. huxleyi is a young species (~0.3 Ma); Dover chalk is Cretaceous, other coccolithophores
protista:62 `fossils -> chalk + limestone (nummulites)` -> `fossils -> limestone (nummulites: Giza pyramid stone)` -- [fact] chalk is mostly coccoliths (line 66); forams minor. (avoid colon: `nummulites in Giza pyramid stone`)
protista:53 `- protection: sickle cell trait; treatment: ...; vaccine RTS,S [2021]` -> three lines `- treatment: artemisinin combinations, see drugs` / `- vaccine: RTS,S [2021], R21 [2023]` / `- protection: sickle cell trait` -- [format] facets, second colon; R21 missing
protista:8 `Mixotroph: photosynthesis + feeding (Euglena, many dinoflagellates)` -- [consistency] verbatim copy of metabolism:143 -> `Mixotroph: see metabolism` or drop (Euglena line 13 already says mixotroph)
protista:7 Endosymbiosis primary part duplicates cell:6 -> `Secondary endosymbiosis: eukaryotic alga engulfed (diatoms, brown algae, Euglena, dinoflagellates), primary see cell` -- [consistency]
protista:76 `-- Fuligo septica [Dog vomit slime mold]` -- [depth] filler; cut
protista:57 `Babesia` -- [depth] specialist (asplenic patients); cut
protista:41 `- Plasmopara viticola: downy mildew of grapevine` -- [depth] borderline; keep only if owner gardens/wine
protista:6 `Contractile vacuole` -- [depth] school-level, fine but the general block 2-9 reads as padding; keep 2-5, drop 8 (dup), shorten 7
protista:82 `#Archaeplastida: red algae, green algae, land plants: see plants` -> `#Archaeplastida: red algae + green algae + land plants, see plants` -- [format] second colon

## fungi
fungi:82 `=Pucciniales [Rusts]: plant pathogens, complex cycle with 2 hosts (wheat stem rust + barberry)` -> `... 2 hosts (wheat stem rust = wheat + barberry)` -- [fact] as written the rust itself is listed as a host
fungi:5 Radiosynthesis -- [consistency] duplicate of metabolism:90 -> `Radiosynthesis ?: melanized fungi (Chernobyl: Cladosporium, Cryptococcus), see metabolism` (remove the inner colon)
fungi:16+21 `Mushroom: fleshy fruiting body above ground` then `- Truffle: underground` -- [consistency] contradiction; make line 15 the parent of forms or say `Mushroom: fleshy fruiting body (mostly above ground)`
fungi:37-38 vs 40, 62 Ascomycota + Basidiomycota defined twice (#Groups list and own sections) -- [format] keep phylum facts on the section header lines, cut the two #Groups lines or reduce to `see below`
fungi:35 + 100 `~70-80% of plants` twice -- [consistency] keep at 100 (Mycorrhiza)
fungi:35 Glomeromycota as phylum -- [fact ?] now often a subphylum of Mucoromycota (Spatafora 2016); add `?`
fungi:96 `Usnic acid` -- [depth] specialist; cut
fungi (missing) `Erysiphales [Powdery mildew]: white coating on leaves (rose, grape, cucurbits)`; `Botrytis cinerea [Gray mold]: soft fruit rot, noble rot -> sweet wines (Tokaji, Sauternes)` -- [depth] common garden/wine knowledge

## parasites
parasites:55 `=Flies (Diptera): micropredators + vectors; only females suck blood (protein for eggs)` -> `... in mosquitoes, sandflies, blackflies only females suck blood (protein for eggs); tsetse both sexes` -- [fact] tsetse (line 59) males and females feed on blood
parasites:7 `Micropredator` -- [consistency] duplicates ecology:37 -> `Micropredator: see ecology` or drop (filler)
parasites:6 `Vector` -- [consistency] duplicates medicine:174 `Disease vector`; keep here (more complete), make medicine point here
parasites:8 Toxoplasma "rats lose fear of cats" duplicates protista:54 -- [consistency] keep in one place (here as manipulation example, cut tail of protista:54, or vice versa)
parasites:14,40,48 tapeworm body, leech (`sucker at both ends, blood feeders, hirudin anticoagulant`), flea (`jump (resilin)`) -- [consistency] verbatim in invertebrates:37,46,192; invertebrates already points here -> invertebrates should keep only taxon line + pointer (tell the invertebrates reviewer)
parasites:70 `Dermatophagoides [House dust mite]: not parasite` -- [depth] filler in a parasite file; move to invertebrates:94 (already mentions dust mites) or cut
parasites:76 `Argulus [Fish louse]` -- [depth] filler; cut (Cymothoa alone shows crustacean parasites)
parasites:37 `Dirofilaria immitis [Heartworm]` -- [depth] padding-era addition, pet-owner level; acceptable, cut if trimming
parasites:11 `Neglected tropical diseases` -- [depth] fine, keep
parasites:18 `Diphyllobothrium latum` -- [fact ?] now Dibothriocephalus latus (2017); optional `Dibothriocephalus (Diphyllobothrium) latus`

## toxins
toxins:29 `Ribosome inactivator: ... (ricin, abrin, Shiga toxin, diphtheria toxin)` -> `Protein synthesis blocker: ricin, abrin, Shiga toxin (rRNA of ribosome), diphtheria toxin (elongation factor EF-2)` -- [fact] diphtheria toxin does not inactivate ribosomes
toxins:7 `Bioaccumulation: toxin stored in body, concentrates up food chain` -> `Bioaccumulation -> Biomagnification: stored in body -> concentrates up food chain (...)` -- [fact] "up food chain" is biomagnification
toxins:105 `Three-finger toxins: elapid neurotoxins, block nicotinic receptors -> paralysis` -- [consistency] same as line 26; cut
toxins:14, 32, 79 cardiac glycosides in three lines -- [consistency] 14 + 32 say the same (heart); merge 14 into 32 (`Na+/K+-ATPase blocker / Cardiotoxin`) and keep 79 for plants
toxins:38 `#Bacteria: organisms see bacteria` -> `#Bacteria: see bacteria` (same 48, 53: `organisms see protista` -> `..., see protista`) -- [format] pointer form
toxins:34 `#Antidotes: specific antidotes (...): see drugs` -> `#Antidotes: specific antidotes (atropine, naloxone, fomepizole, chelators), see drugs` -- [format]
toxins:22 `δ-atracotoxin` + 94 `(Na+ channel opener)` -- [consistency] fine, both short

## plants
plants:128 `Caryophyllales: ... betalain pigments (beet red) instead of anthocyanins` -> `betalain pigments (beet red) instead of anthocyanins in most families (not Caryophyllaceae)` -- [fact] pinks (line 131) have anthocyanins
plants:64 `Poales: ... mostly wind pollinated, grain fruit` -> `grain fruit (grasses)` -- [fact] bromeliads (66) have berries, animal pollination
plants:94 `smooth grey bark` -> `smooth gray bark` -- [format] American spelling
plants:63,68,103,136,144,157 lines with no `Term:` (`- Strelitzia [...], Heliconia, ...`) -- [format] one term per line; prefix `- Others:` or give each its family
plants:86, 159 Fabaceae + Asteraceae lines carry 15-20 names -- [depth] long name lists; split crops / trees / curiosities into `-- ` sub items or cut to ~6 iconic genera
plants:99 `- Begoniaceae: Begonia` -- [depth] empty of facts; cut or add a fact (asymmetric leaves, houseplant)
plants:100 `Malpighiales: diverse`, 141 `Ericales: flowers with 5 petals, perennial` -- [depth] near-empty descriptors; give one real trait or none
plants:200 `Seed dormancy` duplicates plant-body:198 -- [consistency] -> `Seed dormancy: see plant-body` or keep only one
plants:177 `(Viscum [Mistletoe]: green, takes water)`, `Rafflesia: no chlorophyll` -> `hemiparasite: green, takes water (Viscum [Mistletoe]) <> holoparasite: no chlorophyll (Cuscuta [Dodder], Rafflesia)` -- [format] colons, `<>` pattern
plants:221-226 `=Plants + environment` Leaching, Soil pH -- [consistency] soil topics, not plants; move to ecology (owner kept them in body-plant), keep Fog drip / Blackwater / Drunken trees
plants (missing) `Pinus longaeva [Bristlecone pine]: oldest single trees ~4800 years` in Pinaceae -- [depth] iconic record next to sequoia/redwood
plants (missing) `Adaptations: xerophyte (dry), halophyte (salt, mangroves), hydrophyte (water)` in Physiology -- [depth] general vocabulary

## plant-body
plant-body:32 `Pneumatophore: ... (mangroves, bald cypress knees)` -> `(mangroves; bald cypress knees ?)` -- [fact ?] knee function as breathing root is disputed
plant-body:21 `Raphides: ... (pineapple, kiwi, rhubarb, spinach, Araceae)` -> `(pineapple, kiwi, Araceae)`; spinach + rhubarb: soluble oxalic acid + druses ? -- [fact ?]
plant-body:158 `Cyme: one side branch per node, alternating sides (zigzag)` -> `Cincinnus / Scorpioid cyme: ...` -- [fact ?] "cyme" is the general term for all cymose types; the alternating monochasium has its own name (bostryx = helicoid)
plant-body:179,181,184,185,189,191,193 `[Cucurbitaceae]`, `[Maleae]`, ... -- [format] square brackets reserved for common names + years; -> `(pumpkin, cucumber, melon; Cucurbitaceae)`
plant-body:69, 91 `dicots` -> `eudicots` -- [consistency] plants:69 uses Eudicots
plant-body:86 `- Spiny: holly` -> `- Spiny: spine-tipped teeth (holly)` -- [format] example in parentheses
plant-body:169 `Compound raceme, compound capitulum: ...` -- [format] two terms on one line; split or `Compound raceme / capitulum`
plant-body:189 `achene with hair crown (pappus) (dandelion)` -> `achene with hair crown = pappus (dandelion)` -- [format] double parentheses
plant-body:136 Pelorism -- [depth] owner curiosity, one line, keep

VERDICT: 11 fact (+6 [fact ?]), 59 other; not END STATE (definite [fact] in virus, bacteria, protista, fungi, parasites, toxins, plants; second-colon rule broken in every file)
