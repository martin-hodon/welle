# applied: bio_review_final.md A-D -> review/biology/ (2026-10-19)
script: scratchpad/apply_bio.py (173 exact replacements, each matched once, + 22 arrow fixes) ; backup before edits: scratchpad/bio_backup_before_apply/ (not deleted)
30 files changed, ~200 lines touched (diff vs backup: 400 / > lines); mechanical checks after: 0 lines >180, 0 extra colons (only Punnett 1 : 2 : 1), 0 blank before non-#, 0 `; see` / `(see`, 0 unspaced arrows, 0 empty stubs

## A facts
A1 organs gut microbiome -> ~38T, pointer only | A2 organs parietal HCl -> stomach pH ~1.5-3.5 | A3 mammalia chimp ~98.8%
A4 ethology largest eyes colossal squid (giant similar) | A5 ethology color -> pointer; animal-body: butterflies tetrachromatic, "most other mammals" dichromatic, monochromatic + dolphins + most sharks
A6 genetics ERV ~8% | A7 organs liver "after up to ~70% removed" | A8 organs sperm cycle ~70 days | A9 aves magpie mirror test ? | A10 life hominins ~7-6 Ma

## B pointers
B1 medicine lab: new line `- procalcitonin: bacterial infection marker, guides antibiotic use`
B2 genetics gene therapy + `first ADA-SCID [1990]` + new `- Antisense therapy:` line; medicine:137 pointer only
B3 invertebrates "pollination" dropped from ethology pointer | B4 ethology signaling theory pointer only, evolution drops back-pointer
B5 symptoms Symptom <> Sign drops "see medicine" | B6 one chain `Tissue progression:` in diseases #Cancer (hyperplasia -> ... -> metastasis), symptoms pointer
B7 chemistry eicosanoids -> see immune | B8 chemistry prion -> see virus | B9 chemistry toxic elements -> see nutrition
B10 vegetative propagation home = plant-body (content merged), plants pointer, development already pointed there
B11 plants nitrogen fixation -> see metabolism | B12 vertebrates electroreception + electric rays -> see ethology
B13 nervous melatonin -> see hormones, hormones drops back-pointer | B15 development DSD: 47,XXY (Klinefelter), 45,X (Turner)
B16 toxins #Animals -> see invertebrates, vertebrates, reptilia, mammalia | B17 genetics "see #Epigenetics" x2
skipped: B14 (thymosin pointer kept, thymus T-cell maturation is in immune), B18 (pointers already name different content)

## C duplicates
C1 reptilia: fang + venom facts removed (Viperidae, Elapidae, cobras "spit venom", taipans "large brown elapids"); toxins king cobra -> "neurotoxic, large venom yield"; animal-body fang morphology kept
C2 invertebrates Cubozoa, Conus, Hapalochlaena, Loxosceles -> "venomous, see toxins" | C3 vertebrates stonefish/lionfish, pufferfish, dart frogs -> poisonous/venomous, see toxins
C4 animal-body electric organ line removed, pointer "Electroreception + electric organs + magnetoreception: see ethology"; voltages moved to ethology stunning discharge; ampullae kept
C5 echolocation details moved to ethology, animal-body pointer
C6 ethology: bimaturism, r/K block, fecundity, adenotrophic viviparity, molting removed -> one pointer each to development; development group line notes r/K dated ?; ecology r/K -> development
C7 diazotroph home metabolism (+ Azotobacter); bacteria + ecology pointer
C8 nutrition mineral lists -> "need >100 / <100 mg/day" (element lists stay in chemistry)
C9 nutrition: sugar/disaccharide/starch/glycogen definitions, FODMAP definition, fatty-acid bond definitions, cholesterol precursors removed (diet facts kept), pointers to chemistry
C10 tissues home cell (epithelial + connective facts merged); anatomy keeps shapes, types, fibers, pointer `#Tissues: four basic types, see cell`
C11 hormones catecholamine chain + nutrition tryptophan chain -> see chemistry | C12 diseases oncogene/suppressor -> see cell; cell RB1
C13 diseases inheritance group lines stripped of definitions (genetics keeps modes + examples) | C14 evolution endemism pointer | C15 ecology biomagnification -> toxins
C16 metabolism Kleiber trimmed | C17 nutrition lactose intolerance -> diseases | C18 chemistry PAF -> immune | C19 chemistry adenosine + geosmin -> nervous
C20 invertebrates + development blastopore -> life | C21 metabolism nutrient/poison -> nutrition; nutrition -> toxins (dose) | C22 chemistry N-waste by group -> animal-body
C23 cell neuroendocrine trimmed, megakaryocyte -> organs, nervous color blindness % -> diseases

## D conventions
D1 #Basics in anatomy, animal-body, symptoms, organs, diseases, hormones, immune, nervous | D2 million/billion/10000 -> M/B/k (12 places)
D3 years ago -> ka (mammalia x4, aves, virus); life timeline header defines ka | D4 Nobel [year] form in drugs x2, ethology
D5 [1838-1839], [1930s-1940s], McClintock [1940s] (maize), insulin [1978] + marketed [1982] | D6 22 axis arrows spaced in 6 files | D7 × in 5 places
D8 β/α/δ in drugs, hormones, diseases, metabolism, nutrition | D9 Wilson's, Graves' disease, Hashimoto's thyroiditis, Huntington's disease, Alzheimer's
D10 naked mole-rat | D11 genetics Turner 45,X / Klinefelter 47,XXY | D12 toxins names = taxon files (Cobras, Mambas, Taipans, Rattlesnakes, Black widow, Recluse spiders, Gila monster + beaded lizard, Bufonidae [True toads], Conus); invertebrates Triatominae [Kissing bugs] (matches parasites + protista, subfamily is the vector group)
D13 metabolism alcohol dehydrogenase without ADH | D14 cell "p53:" | D15 heritability ~80% | D16 Reichert-Gaupp hyphen | D18 via C10
skipped: D17 (extra facet labels) -> README, coordinator
