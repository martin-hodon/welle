# bio review round 1 -- health (medicine, diseases, drugs, ethology, ecology, psychology)
format: file:line `current` -> `proposed` -- reason [tag]

## CROSS-FILE (applies to all six)
- pointer syntax, mid-line `X see Y` / `(see Y)` / `; see Y` instead of `, see Y` last [format]:
  medicine 3 23 48 129 130 157 172 211 | diseases 2 7 18 93 108 134 151 183 212 288 301 312 | drugs 32 67 170 190 249 265 315 362 |
  ethology 7 18 32 42 115 167 | ecology 25 34 60 | psychology 127. Usually a comma fixes it: `#Mating: sexual selection, see evolution`.
  Same-file section pointers are a separate case: diseases 325 `see blood, muscles`, drugs 249 `see L`, drugs 265 `see M`, ethology 71 `see senses`.
  These are not file names. Write `see #Blood` or move the line.
- second colon inside parentheses (`(hyposmia: reduced, parosmia: distorted)`) [format]: medicine 5 lines, diseases 17, drugs 24, ecology 5, ethology 2, psychology 1.
  Pick one convention for all files. Proposal: `=` inside parentheses (`hyposmia = reduced`), as medicine 117 already does (`AED = automated`).
- hypertension threshold: medicine 14 + diseases 70 `>140/90`, organs 80 `≥140/90` -> `≥140/90` everywhere [consistency]
- EEG bands are written twice and disagree: psychology 113-119 (alpha 8-12, beta 12-30, theta = REM) vs nervous 160 (alpha 8-13, beta >13, theta = light sleep).
  Keep one home and point to it from the other. medicine 48 points to psychology. [consistency]
- herd immunity: medicine 186 restates immune 123 almost word for word. drugs 190 points to `see medicine`, virus 13 to `see immune`.
  -> `Herd immunity: see immune` in medicine; drugs 190 -> `see immune` [consistency]
- psychology vs /home/martin/store/welle/culture/psychology: overlaps on dual process (79), Big Five (109), Freud ego (76), indoctrination/brainwashing (62-63),
  emotional blunting. Decide the scope split (report point 10) or add `see culture/psychology` [consistency]
- pointers that need retargeting after the diseases split: medicine 3, psychology 34 (amnesia), psychology 50 (alexithymia) -> `see symptoms` [consistency]
- dangling pointers into diseases: nervous 172 `insomnia ... see diseases` and metabolism 120 `G6PD deficiency, see diseases`. diseases has neither -> add both (see diseases gaps) [loss]

## DISEASES -- split proposal (decided: terms + symptom vocabulary -> new file `symptoms`)
cut: `symptoms` = diseases 1-100 (#Terms 1-8, #Symptoms 10-85, #Mechanisms 87-100: general pathology vocabulary such as infarction, thrombus, necrosis, cyst, abscess)
     `diseases` = diseases 102-398 (#Nervous system ... #Birth defects)
moves while cutting (these are diseases, not vocabulary):
- 21 `Anemia: ...` -> merge into diseases #Blood 171: `Anemia: low red cells or hemoglobin, fatigue, dyspnea, pallor` + `- types: iron deficiency (most common), ...` [consistency, now duplicated]
- 23 `Anaphylaxis` -> diseases =Allergy (first line) [consistency]
- 70 `Hypertension` -> diseases #Heart + vessels (first line, `≥140/90`) [consistency]
- 7 `Infectious disease: pathogens see ...` duplicates medicine 172 -> drop [consistency]
- 8 word parts (192 chars) -> `=Word parts` group with sub items, same format as medicine 141-146 [format]
- new pointer line at the top of diseases: `Symptoms, signs, pathology terms: see symptoms`. Result: symptoms ~97, diseases ~300.
- rename `#Mechanisms` -> `#Pathology terms` (header without content claim) [format]
- 338 `=Imprinting` -> `=Genomic imprinting` (ethology 8 uses Imprinting for behavior) [consistency]

## MEDICINE
- 3 `Symptoms + signs: vocabulary see diseases` -> `Symptoms + signs: see symptoms` [format]
- 14 `hypertension >140/90` -> `hypertension ≥140/90` [consistency]
- 53 `no metal or implants` -> `no ferromagnetic metal, some implants excluded` -- many implants are MRI-conditional [fact]
- 61 `Contrast agent` duplicates drugs 374 -> keep here, cut drugs 373-375 [consistency]
- 76 `=By organ system: head -> pelvis`: Dermatology, Endocrinology, Orthopedics break the axis -> move them to =Cross-system [format]
- 96 `Infectiology` -> `Infectious diseases` (American usage) [format]
- 134-135 IMRT + parotid sparing (2 lines, specialist) -> `- IMRT: shaped doses spare neighbors (parotid -> no dry mouth)` [depth]
- 137 `Gene therapy` duplicates genetics 217 -> `Gene therapy: first ADA-SCID [1990], see genetics` [consistency]
- 154 Angioplasty -> add `(percutaneous coronary intervention, PCI)`, the common name [depth]
- 186 Herd immunity -> `Herd immunity: see immune` [consistency]
- 211 `~10 years` -> `~10-15 years` [fact]
- gaps (add): `Triage: sorting patients by urgency (emergency, disaster)`; `Confounder: third factor linked to exposure + outcome, correlation ≠ causation`; `Relative risk reduction (RRR): ARR / risk control` next to 238 [depth]

## DISEASES (line numbers = current file)
- 17 `Hypovolemia: loss of extracellular fluid` -> `low blood volume (bleeding, dehydration)` [fact]
- 69 Torsades -> add `long QT` (`drug-induced long QT`) [depth]
- 74 hemorrhoids listed as varix -> `hemorrhoids: swollen anal vascular cushions, very common` as own line. Hemorrhoids are not true varices. [fact]
- 100 `Polyp: ... hyperplastic -> metaplastic -> dysplastic -> neoplastic` -> `Polyp: growth protruding from mucosa (colon, nose, uterus), adenomatous type may become cancer`;
  `hyperplasia -> metaplasia -> dysplasia -> neoplasia` is general tissue progression, not polyp types -> merge into cancer 355 [fact]
- 109 LBD `cortex first / brainstem first` -> `DLB: dementia first; Parkinson's disease dementia: motor symptoms first (>1 year)` [fact]
- 133 Synesthesia sits in Curiosities but is `not a disease` -> fine, or move to symptoms [format]
- 153 `usually ventricular fibrillation` -> `often ventricular fibrillation (shockable), else asystole` [fact]
- 160 Eosinophilic myocarditis + 192 Löffler's syndrome + 200 EoE: specialist eosinophil cluster -> cut 160, keep 192 + 200 one line each [depth]
- 200 `Eosinophilic esophagitis: allergic (type I)` -> `food-antigen driven, Th2, mostly non-IgE` [fact]
- 203 `common in East Asia + Africa` -> `most adults worldwide (~65%), rare in Northern Europe (lactase persistence)` -- several African pastoral groups keep lactase [fact]
- 256 `kyphosis (thoracic hunchback), lordosis (lumbar hollow back)` -> `excessive kyphosis (...), excessive lordosis (...)`: both curves are normal in moderation [fact]
- 277 nail signs (223 chars) -> `Nail signs:` + sub items [format]
- 298 `(ADA-SCID, "bubble boy")` -> `(SCID; "bubble boy" David Vetter = X-linked SCID)`. ADA-SCID stays at 318. [fact]
- 296-299 restate immune 133-134. Keep them here, since immune points here; trim 297 to `Autoimmune diseases: listed under their organ systems` [consistency]
- 305 NF (182), 359 Carcinogen (195), 396 Dysmelia (185), 210 Hernia (176) -> split into sub items [format]
- 325 `Hemophilia, Duchenne: see blood, muscles` -> `Hemophilia, Duchenne: see #Blood, #Bones` or drop the line [format]
- gaps (max 10):
  1. `#Eye + ear`: cataract (lens clouding, leading cause of blindness), glaucoma (optic nerve damage, high eye pressure), age-related macular degeneration,
     hearing loss (age, noise), otitis media (children); refraction errors see nervous
  2. `Dementia: chronic decline of memory + thinking (Alzheimer ~60-70%, vascular, Lewy body, frontotemporal)` before 104
  3. `Insomnia: common, trouble falling or staying asleep, CBT-I first` (nervous 172 points here)
  4. `G6PD deficiency: X-linked, hemolysis after fava beans or drugs (favism), malaria protection, most common enzyme defect` (metabolism 120 points here)
  5. `Thalassemia: recessive, low globin chains, anemia, Mediterranean + Asia, carriers resist malaria`
  6. `Chronic lymphocytic leukemia (CLL): most common adult leukemia in West, elderly, slow`
  7. `Polycystic ovary syndrome (PCOS): ~10% of women, irregular cycles, androgen excess, infertility`
  8. `Preeclampsia: pregnancy hypertension + protein in urine, after week 20, eclampsia = seizures`
  9. `Burns: 1st degree epidermis (red), 2nd dermis (blisters), 3rd full thickness (painless, grafts)`
  10. `Aortic stenosis: most common valve disease, elderly, calcification, valve replacement (TAVI)`; and `Cancer treatment: surgery + radiation (see medicine) + chemo, targeted, immunotherapy (see drugs)` [depth]

## DRUGS -- trim 375 -> ~305 (decided target ~300)
cut whole lines (specialist, duplicate or covered elsewhere), -40:
- 84 HES, 102 Mannitol, 110 Ivabradine, 112 Dobutamine, 111 Clonidine, 101 Acetazolamide, 118 Selenium disulfide, 127 Clomifene, 130 Interstitial cystitis, 143 Octreotide, 145 Teriparatide
- 63 Glitazones, 61 DPP-4 inhibitors
- 137 Budesonide/Fluticasone (duplicate of 342)
- 169 Leprosy (in bacteria), 177 Ganciclovir, 182 entry inhibitors, 189 Flucytosine/Griseofulvin, 207 Hydroxycarbamide
- 221 Vismodegib, 222 HDAC inhibitors, 232 Filgrastim, 239 MS drugs
- 228 =Regimens header + 230 ABVD + 231 PCV (keep CHOP as `- example regimen: CHOP ...` under 203)
- 254 Baclofen, 255 Dantrolene, 273 Ziconotide, 282 Phenobarbital, 287 Amantadine
- 330 Pyrimethamine, 332 Suramin/Pentamidine, 346 Cromoglicic acid, 347 Omalizumab, 359 Tropicamide
- 363 Activated charcoal + 372 Antivenom (both in toxins 35-36, which points to drugs only for specific antidotes)
- 373-375 =Diagnostics (contrast in medicine 61; allergen extracts trivial)
merge lines, about -16:
- 11+12 routes -> one line (and fix 12, below); 26+27 SCAR + rash -> one; 75+76 heparin + enoxaparin (LMWH); 74+78 dabigatran into the DOAC line
- 151+152 into 149/150 (`- also: flucloxacillin staphylococci, piperacillin + tazobactam Pseudomonas`); 157+158+162 -> `Reserve: linezolid + daptomycin (MRSA), colistin (gram-negative, kidney)`
- 164+165 urinary (cotrimoxazole, nitrofurantoin); 166+331 metronidazole (add Giardia, amoeba, Trichomonas to 166); 183 PrEP into 178
- 208+209 -> `Microtubule poisons: vinca alkaloids block assembly <> taxanes stabilize`; 211-213 -> one `others:` line; 234+235 calcineurin + sirolimus
- 252+253 bisphosphonates + denosumab; 270+271 extreme opioids into strong; 277+279 Na channel antiepileptics; 285+286 Parkinson add-ons
- 303-306 benzodiazepines 4 -> 2; 311+313 ADHD; 327+328 quinine + chloroquine; 128+129 BPH; 356+357 glaucoma
-> 375 - 40 - 16 ~ 319 before stem/line-length cleanup. 40 (205 chars): drop the stems already shown in headers (-olol, -pril, -sartan) -> one line ~120 chars.
   If still >300: fold 199+200 vaccines lists into one line and cut 36 Phytotherapy, 38 EML.
facts / format:
- 12 `Topical route: skin, transdermal patch, inhalation, ...` -> transdermal patch is systemic, not topical: `Local: skin, eye, nose, inhalation, bladder; transdermal patch = systemic through skin` [fact]
- 31 `avocado + soy ?` dangling fragment -> `leafy greens (vitamin K, warfarin weaker)`; drop avocado/soy or `avocado (warfarin weaker ?)` [format]
- 66 `anemia` reads like a side effect -> `medical: anemia, wasting; abuse in sport` [fact]
- 15 (184 chars) -> split `- avoid: sublingual nitroglycerin` sub item [format]
- 150 `most reported drug allergy` duplicates diseases 294 -> cut here [consistency]
- 170 Resistance mechanisms duplicate bacteria 35 -> `Resistance: see bacteria` [consistency]
- 271 `carfentanil, etorphine (~10000× morphine)` -> `carfentanil (~10000×), etorphine (~1000-3000×)` [fact]
- 190 `herd immunity see medicine` -> `, see immune` [consistency]
- 59 GLP-1 (171), 62, 205 (179), 270 (181) -> trim or split [format]
- gaps (only if room): `Hormone replacement therapy (HRT): estrogen +- progestin, menopause symptoms`; `Butylscopolamine (Buscopan): antispasmodic, colic` [depth]

## ETHOLOGY
- 17 Kin selection: near-verbatim copy of evolution 28 -> cut, add to 12 `Evolution of behavior (kin selection, sexual selection, ESS, Fisher's principle): see evolution` [consistency]
- 18 Haplodiploidy restates development 57-58 -> fold into 19: `Eusociality: ..., haplodiploidy see development` (comma form) [consistency]
- 23-30 =Microbe transmission under #Social behavior: transovarial transmission is not social behavior. medicine 181 and ecology 42 also describe transmission.
  -> move the group to ecology next to Holobiont 13 [consistency]
- 35 `honeybee queen, some insects` -> `(jacana, honeybee queen)`: jacana is the textbook case where males brood [depth]
- 42 `=Reproductive strategy: reproduction modes (...) see development` -> comma form; 46-47 semelparity/iteroparity duplicate development 35-36 -> cut, pointer [consistency]
- 43 `r/K selection` -> add `dated model, replaced by life-history theory ?` [fact]
- 55-59 Beewolf: 5 lines for one owner curiosity (spec: max ~1 line) -> `Beewolf: solitary wasp, paralyzed bees per brood cell, antifungal Streptomyces from antennal glands + egg NO gas sterilizes cell` [depth]
- 63 `Signalling` -> `Signaling` (evolution 44 spelling) [format]
- 64 Handicap principle duplicates evolution 41 -> cut or `Handicap principle: see evolution` [consistency]
- 71 `Electrocommunication: ... see senses` -> move into =Electric + magnetic (197-202) [format]
- 72 Speech production (human larynx) -> belongs to nervous or organs, not animal behavior; move or point [consistency]
- 107 Mellivore `(bears)` -> `(honey badger, bears)` [depth]
- 137 `Cetacean stranding: ... solar storms or geomagnetic anomalies ?` -> `military sonar (beaked whales), illness, geomagnetic disturbance ?`; the sonar link is better established [fact]
- 143 `not a nest` -> `no nest` (no article) [format]
- 160 `Moulting` -> `Molting` (animal-body 7 spelling) [format]
- 164-165 Apolysis + Sclerotization (specialist) -> merge into 163 `(cuticle separates -> shed -> hardens)` [depth]
- 167 `#Senses compared: anatomy of sense organs see nervous, animal-body` -> comma form [format]
- 170 best smell: 14 bare names (spec max ~6) -> `bear, elephant, dog/wolf, shark, moth, kiwi (nostrils at bill tip)` [format]
- 175 Umami is human taste and is already in nervous 234, chemistry, nutrition -> cut [consistency]
- 202 Magnetoreception duplicates animal-body 145 (with cryptochrome) -> keep one with the facts, point from the other [consistency]
- gaps: `Mirror test: self-recognition (great apes, dolphins, elephants, magpie ?)`; `Collective motion: flocking, schooling, murmuration, simple neighbor rules`;
  `Caching: food hoarding + spatial memory (jays, squirrels)`; `Supernormal stimulus: exaggerated sign stimulus preferred (oystercatcher, cuckoo chick)`;
  `Unihemispheric sleep: one brain half sleeps (dolphins, birds in flight)` [depth]

## ECOLOGY
- 37 Micropredator duplicates parasites 7 (parasites 1 sends interaction types to ecology) -> keep here, cut in parasites [consistency]
- 38 `parasite of a parasite` -> `parasite of parasite` (article) [format]
- 57 `algae -> plankton -> fish` -> `phytoplankton -> zooplankton -> fish`: algae are plankton [fact]
- 70 Yellowstone wolves `riverbank trees recover` -> add `(cascade strength debated ?)` [fact]
- 86 carbon stores `... soil > biomass > atmosphere` -> `rocks > ocean > soil > atmosphere (~870 GtC) > biomass (~450-650 GtC)`: the atmosphere holds more than vegetation [fact]
- 110 coral reef -> add `<1% of ocean floor` (the instructive contrast to ~25% of species) [depth]
- 120 Palearctic regions: 14 bare names, 193 chars -> group them: `Mediterranean, Europe (plain, mountains, British Isles, Scandinavia), steppe + Central Asia, Siberia, Arabia + Persia, East Asia (Tibet, Gobi, Manchuria, China, Japan)` [format]
- 133 Afrotropic signature: 187 chars, bare list -> split by class: `- mammals: ...` `- birds: ...` `- reptiles: ...` (owner's original layout) [format]
- 128 `~15% of global river discharge` -> `~15-20%` [fact-minor, no tag]
- 130 Neotropic signature `macaws, toucans, boas` misses the defining clade -> add `xenarthrans (sloths, anteaters, armadillos), New World monkeys, llamas` [depth]
- 139 Indomalaya signature has reptiles only -> add `orangutan, gibbons, Asian elephant, tiger` [depth]
- 159-161 Endotherm/Homeotherm duplicate animal-body 6 -> `Endotherm <> Ectotherm: see animal-body`; 159 `slower metabolism + longer lifespan in cold` is vague -> cut or attach to Kleiber 158 [consistency]
- 116 loss: owner's `Bioregion: along hydrological boundaries` dropped -> `-> Bioregion (along river basins) -> ...` [loss]
- gaps: `Greenhouse effect + climate change: CO2 + CH4 trap heat, ~1.2-1.3 °C warming since 1850-1900 [2020s], shifting ranges, coral bleaching`;
  `Ocean acidification: CO2 -> carbonic acid, shells + reefs dissolve`; `Human impact: habitat loss > overexploitation > invasive species > climate, sixth extinction see evolution`;
  `Conservation: IUCN Red List categories, protected areas, ecosystem services` [depth]

## PSYCHOLOGY
- 8 `imitating a model` -> `imitating model (Bandura, Bobo doll)` [format]
- 17 `Sensory memory: <1 s (iconic visual, echoic auditory)` -> `iconic visual <1 s, echoic auditory ~2-4 s` [fact]
- 33 False memory -> add `(Loftus)` [depth]
- 34 `Amnesia types: see diseases` -> `see symptoms` (after split) [consistency]
- 37 Affect two axes -> add `(Russell circumplex)` [depth]
- 46 `(SSRI side effect ?)` -> drop `?`: established, and drugs 294 states it without `?` [consistency]
- 50 `Alexithymia, mental disorders: see diseases` -> two lines: `Alexithymia: see symptoms`, `Mental disorders: see diseases` [consistency]
- 76 Ego defenses, 208 chars -> sub items; `(Freud)` -> `(Sigmund + Anna Freud)` [format]
- 113-119 Brainwaves duplicate nervous 160 with different band limits -> one home (see cross-file) [consistency]
- 127 `#Therapies: drugs see drugs, ECT see medicine` -> `#Therapies: drugs + ECT, see drugs, medicine` [format]
- 132 `DBT: CBT variant, mood disorders, ...` -> `DBT: CBT variant, borderline personality disorder (Linehan), self-harm, suicidal thoughts`: BPD is the defining use [fact]
- gaps: `Attachment: secure <> insecure (avoidant, anxious, disorganized), Bowlby + Ainsworth`; `Piaget stages: sensorimotor -> preoperational -> concrete -> formal operations`;
  `Intelligence / IQ: mean 100, SD 15, g factor, heritability ~50% ?`; `Cognitive dissonance: conflicting beliefs/actions -> discomfort -> rationalization (Festinger)`;
  `Insight learning: sudden solution (Köhler's chimpanzees)` [depth]

## LOSS check (vs sources)
- medicine + genetics disease part: almost everything kept. Dropped: Schwannomatosis, large-cell carcinoma, atherosclerosis `diagnosis: EKG`. None needed.
- drugs: the owner's curiosities that were dropped (laudanum, letrozole symmetric structure, pancuronium euthanasia, cereblon/thalidomide drug use) are trivia. Nothing important lost.
  Lonafarnib was moved to diseases 306.
- ethology: speciation, extinction debt, snake detection -> evolution; gametes, parthenogenesis -> development. Nothing lost.
- regions: only `Bioregion: along hydrological boundaries` lost (see ecology 116).
- psychology: complete; C-PTSD moved to diseases 139.

VERDICT: 21 fact, ~80 other (drug trim list counted as one); not END STATE: diseases split + drugs trim pending, 9 fact items in diseases
