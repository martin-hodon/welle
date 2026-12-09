# review/biology -- worked redo of biology/ (proposal, not a replacement)

what: biology/ rewritten in its own spirit -- keywords not sentences, one term per line, general knowledge, consistent format
how: 5 writers by area, 3 reviewer rounds each, 1 cross-file round + verifier, then round 4 = fresh full re-review of all files (all END STATE)
status: end state = last review round found no fact errors, ≤3 cosmetic items per file
original biology/ is untouched except 142 spelling fixes (see report/biology.md); nothing here is committed

## layout: molecules -> cells -> genes -> evolution -> organisms -> human body -> health -> behavior + environment
life -- definition, levels of organization, taxonomy ranks, tree of life, timeline, geologic periods
chemistry -- elements, water, bonds, sugars, lipids, amino acids + proteins, nucleotides, small molecules
metabolism -- ATP/NAD, enzymes, photosynthesis, respiration, fermentation, Krebs, urea cycle, trophic types, energy sensors (AMPK, mTOR), signaling chains
cell -- prokaryote <> eukaryote, organelles, membrane + transport, cytoskeleton, signaling (receptors, messengers), cell cycle, mitosis <> meiosis, cell death, tissues
genetics -- DNA/RNA, genes, expression, mutation, Mendel + non-Mendelian, epigenetics, repair, biotechnology
evolution -- theory, mechanisms, speciation, sexual selection, convergence, extinctions, human evolution
development -- reproduction modes, gametes, sex determination, embryo, metamorphosis, growth, regeneration, aging
virus / bacteria / protista / fungi -- groups + key species, pathogens + useful ones
parasites / toxins -- functional views (helminths + ectoparasites; toxin types, mechanisms, examples)
plants / plant-body -- divisions + flowering-plant orders + physiology; morphology root -> seed -> dispersal
invertebrates / vertebrates / reptilia / aves / mammalia -- taxonomy, groups + iconic genera with traits
animal-body -- comparative morphology (head, skin, limbs, teeth, eyes, special organs), thermoregulation terms
anatomy / organs / nervous / immune / hormones -- human body: terms + skeleton + muscles; organ systems; brain + senses + sleep; immunity; endocrine glands
nutrition -- macronutrients, vitamins, minerals, heavy metals, food groups, E numbers
symptoms / diseases / medicine / drugs -- vocabulary; diseases by system + genetic + cancer; diagnosis + therapy + epidemiology + trials; pharmacology + drug classes
ethology / ecology / psychology -- behavior; interactions, food webs, cycles, biomes, biogeography; mind (learning, memory, emotion, decisions, therapies)

## format (same in every file)
`#Section` > `=Group` > `Term: keywords` > `- sub item` > `-- sub sub item`; `--` alone = separator
one term per line, ≤ ~180 chars, one colon per line (after the term), no sentences, no articles
`[Common name]` after Latin taxon, `[year]` for discoveries/events, examples in `( )`, `=` inside parentheses for values
symbols: `+` parts, `->` sequence/causes, `<>` opposites, `~` approx, `≈` similar, `×` times, `≥ ≤`, `?` uncertain
pointer instead of duplicate: `Term: see <file>` or `facts, see <file>` (last); each topic has one home file
facets in fixed order: disease `- cause:` `- symptoms:` `- treatment:`; pathogen `- spread:` `- causes:`; nutrient `- function:` `- source:` `- deficit:`; drug class `=Class: mechanism` then one drug per line
blank line only before `#`; American spelling

## where the original files went
cell -> cell, development (embryo), nervous (neurons), organs (skin, blood)
genetics -> genetics, evolution, immune, hormones, diseases (genetic), chemistry (amino acids, steroids), cell (tissues)
protein -> chemistry (folds), metabolism (enzymes, pathways), cell (receptors, adhesion, cycle), genetics (epigenetics), immune, hormones, organs (clotting)
materials + sugar -> chemistry, metabolism, nutrition
life -> life (overview), plants, invertebrates, vertebrates, reptilia, mammalia (synapsids)
mammalia / aves / reptilia / arthropoda + bugs -> same names / invertebrates
fungi, bacteria, virus, protozoa, parasite, toxin -> fungi, bacteria, virus, protista, parasites, toxins
botanics + body-plant -> plants, plant-body, fungi (mushroom body, wood decay)
body-animal -> animal-body; anatomy -> anatomy + animal-body (teeth, toes, jaw bones)
organs + human -> organs, nervous, anatomy (skeleton)
ethology -> ethology, ecology, evolution, development; regions -> ecology (#Biogeography)
psychology -> psychology; medicine -> symptoms, diseases, medicine; drugs -> drugs, medicine (trials, test statistics)
food -> nutrition (nutrition part only)

## left out on purpose (still in the original files)
- kitchen lists from food (spices, herbs, pasta shapes, cheeses, fruit groups) -> belong to culture/cooking
- bare genus lists without facts (dinosaurs, therapsids, South American ungulates, beetle family skeleton in bugs, palms/orchids from life/rastliny-*): kept a few iconic genera per group
- deep molecular detail: protein-by-protein cascades (HR repair, CPC, complement, coagulation factor list, transcription pausing), receptor subtype lists (5-HT1-7, H1-H4) -> one chain or example line each
- drug lists cut to ~1-5 representatives per class (1106 -> ~300 lines), chemo regimens to examples, brand list folded into classes
- empty stubs (`Term:` with nothing) -- filled when general knowledge, else dropped
every drop/move per file: review/biology-notes/bio_notes_W1-5.md; spec + cross-file decisions: biology-notes/bio_spec.md, bio_decisions.md

## corrections of owner facts
all in report/biology.md: "Errors (proposed)" (first pass) + "Errors found during the redo"
both are applied here, not in biology/

## next steps (gradual, checkable)
1. read one review file next to its originals, decide: adopt / adopt partly / keep original
2. adopt file by file (`git mv` original away or overwrite), one commit per file
3. cheapest first: small self-contained files (life, parasites, toxins, protista, fungi, hormones, immune)
4. adopt the format rules for other folders once biology feels right (report/README.md: cross-folder themes)
5. open choices: psychology here vs culture/psychology (merge?); food -> culture/cooking; life/rastliny-* -> biology/plants-genera?
