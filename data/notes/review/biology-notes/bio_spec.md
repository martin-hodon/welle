# biology redo -- spec (shared by all writers and reviewers)

Goal: a worked example of /home/martin/store/welle/biology rewritten "in the current spirit", placed in
/home/martin/store/welle/review/biology/ (NEW files only; never edit /home/martin/store/welle/biology/).
Owner: one person's personal knowledge notes. Hand-written feel, human-readable, analytical, minimalistic.
Keywords and facts, never sentences. General educated knowledge -- what you'd want to recall without lookup;
not specialist depth. Consistent across all files: the reader must not be able to tell which writer wrote which file.

## Sources (read ALL source files listed for your files, fully)
original: /home/martin/store/welle/biology/*  (typos already fixed there)
known errors in the original: /home/martin/store/welle/report/biology.md -> apply every correction there that concerns your content
Keep the owner's facts and favourite examples unless wrong; condense; extend where general-knowledge gaps exist
(report/biology.md "Gaps" lists some). Do not invent rare trivia. If unsure of a fact: leave it out or mark `?`.

## Format (exact)
- plain text, no extension, UTF-8, no markdown, no blank line at file start, single blank line between sections
- levels: `#Section` > `=Group` > `Term: facts` > `- sub item` > `-- sub sub item`
  never `##`, `###`, never `=` above `#`. A file may skip `=` when not needed.
- `--` alone on a line = visual separator between clusters inside a group (use sparingly)
- one line = one term:  `Term / Synonym (ABBR): keyword, keyword, keyword`; line length <= ~180 chars (split into sub items or cut)
- after colon: lowercase keywords, comma separated, no articles ("a/the"), no verbs-as-sentences; proper names keep capitals
- examples in parentheses at the end: `Ambush: stealth (frog, crocodile, cat)`
- symbols: `+` parts/combination, `->` sequence/causes/becomes, `<>` opposites, `~` approximately, `?` uncertain, `≈` similar to
- taxa: `Latin name [Common name]: traits, region`; extinct: `extinct (Period)`; ranks shown by indentation (`-`, `--`)
- numbers: SI units, ranges `5-10 μm`, `~30T`, years `[1928]` only for discoveries/events
- disease/drug/organism entries with several facets use sub items in fixed order:
  disease: `- cause:` `- symptoms:` `- treatment:` (only those known/relevant)
  pathogen: `- spread:` `- causes:` (+ key fact)
  drug class: `=Class: mechanism` then `Drug (Brand): use, route, key side effect`
- American spelling (color, behavior, hemoglobin, diarrhea, anemia, fetus)
- order inside a group: by a visible axis -- general->specific, evolutionary order, size, or body top->bottom; state the axis in the group line if not obvious
- cross-reference instead of duplicating: `Photosynthesis: see metabolism` (line holds nothing else);
  if the line has facts, pointer goes last after a comma: `Cell theory: all organisms of cells, see cell` -- never a second colon
- no empty stubs (`Term:` with nothing), no bare name lists longer than ~6 without facts
- file length: up to ~300 lines; NO minimum -- never pad; a 40-line file is fine if complete; denser is better than longer

## Depth guide
taxonomy: phylum/class/order level for all; family + 1-3 signature genera only where iconic or the owner had them
molecular: names + one-line role; pathways as one `->` chain line, not per-protein lists
medicine: common/important diseases and drug classes; rare syndromes only if very instructive (keep owner's curiosities max ~1 line each)

## Layout (file -> content -> main sources)
life -- definition of life, levels of organization, taxonomy ranks + naming, tree of life (domains/kingdoms/major groups, one line each with `see <file>`), timeline of life milestones -- life, ethology(evolution)
chemistry -- elements of life, water, carbohydrates, lipids, amino acids + protein structure, nucleotides, key small molecules -- materials, sugar, genetics(amino acids, steroids), protein(folds)
metabolism -- ATP/NAD, enzymes (classes, kinetics basics), photosynthesis, respiration, fermentation, Krebs, urea cycle, trophic types (autotroph...), signaling pathways as chains -- materials, protein, botanics
cell -- prokaryote vs eukaryote, membrane + transport, organelles, cytoskeleton, cell cycle, mitosis vs meiosis, cell death, receptors + messengers, cell types/counts in human body -- cell, protein, genetics
genetics -- DNA/RNA types, gene, expression, mutation, inheritance (Mendel, dominant traits), epigenetics (condensed), DNA repair (condensed), biotechnology (PCR, sequencing, CRISPR) -- genetics, protein
evolution -- mechanisms, adaptation, speciation, sexual selection, convergence, extinction, human evolution -- genetics, ethology
development -- reproduction modes, gametes, sex determination, embryo stages, growth -- cell, ethology, genetics
virus / bacteria / protista / fungi -- groups + key species (pathogens + useful) -- virus, bacteria, protozoa, fungi, body-plant(fungus body), botanics(wood decay)
parasites -- helminths + ectoparasites (functional view) -- parasite
toxins -- toxin types, antidotes, examples by kingdom -- toxin
plants -- divisions, angiosperm orders, physiology (photosynthesis pointer, hormones, defense, communication, seasons) -- life, botanics ; extra source: /home/martin/store/welle/life/rastliny-* (APG IV plant genera lists, English names) -- use for representative families/genera only
plant-body -- morphology: root/stem/leaf/flower/inflorescence/fruit/seed/dispersal -- body-plant
invertebrates -- sponges, cnidaria, worms, molluscs, echinoderms, arthropods (chelicerates, myriapods, crustaceans, insects + orders incl. beetles, hymenoptera, ants) -- life, arthropoda, bugs
vertebrates -- chordate overview, jawless, cartilaginous, bony fish (orders), amphibians, early tetrapods, amniote split -- life
reptilia -- reptiles, crocodiles, turtles, squamates, pterosaurs, dinosaurs (condensed: groups + iconic genera) -- reptilia, life
aves -- -- aves
mammalia -- synapsids/therapsids briefly, monotremes, marsupials, placental superorders + orders, iconic families -- mammalia, life
animal-body -- comparative morphology: head, skin, limbs, teeth, eyes, special organs -- body-animal, anatomy(dentition, toes, jaw)
anatomy -- human: directional terms, planes, systems overview, skeleton, joints, muscles -- anatomy, organs(skeleton)
organs -- human organ systems: integumentary, circulatory (+blood), respiratory, digestive, urinary, reproductive -- organs, human, cell
nervous -- nervous system, brain, nerves, senses (vision, hearing, smell, taste, touch) -- organs, cell, protein(neurotransmitters)
immune -- innate vs adaptive, cells, antibodies, complement (condensed), lymphatic organs, inflammation, hypersensitivity -- genetics, protein
hormones -- endocrine glands -> hormones -> effect; feedback loops -- genetics, protein
nutrition -- macronutrients, vitamins, minerals, food groups, heavy metals -- materials, food(only nutrition; kitchen lists stay out)
medicine -- diagnosis, tests, imaging, specialties, therapies, surgery, epidemiology, trials + test statistics -- medicine, drugs(trials)
symptoms -- medical terms + word parts + symptom vocabulary by system -- medicine
diseases -- diseases by system + genetic + cancer + birth defects -- medicine, genetics(diseases)
drugs -- pharmacology (ADME, kinetics, activity) + drug classes by system (condensed) -- drugs
ethology -- behavior: mating, parental care, communication, mimicry, feeding types, migration, constructions, defense, senses compared -- ethology
ecology -- interactions, food webs, trophic levels, cycles, biomes, biogeography regions, ecological rules -- ethology, regions
psychology -- learning/memory, emotion/affect, cognition + decision making, therapies -- psychology
