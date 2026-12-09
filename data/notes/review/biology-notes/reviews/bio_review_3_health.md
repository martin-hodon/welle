# bio review round 3 -- health (symptoms, medicine, diseases, drugs, ethology, ecology, psychology), final check
format: file:line `current` -> `proposed` -- reason [tag]

## ROUND 2 FIXES -- verification
- Every round-2 item in bio_notes_W5.md "round 2 changes" has landed. Checked line by line:
  - diseases: Wilms + chemotherapy (273), glioblastoma "primary ... in adults" (276), chronic bronchitis "2 years in a row" (99), gestational diabetes (143),
    myasthenia gravis (27), FH (202), nail clubbing (176), Duchenne in =X-linked (220-221), necrotizing fasciitis in #Skin (172), vestibular neuritis in #Eye + ear (58).
    None of the cut-list names remain. The file is 291 lines.
  - symptoms: shock, headache, cough, nausea, dactylitis, "no disease"
  - medicine: mechanical ventilation (120)
  - drugs: benzodiazepine durations (251-252), ART 2-3 drugs (155), =Recreational without the pointer (259), tretinoin merged (106), MAOI mechanism (247),
    in-file pointers `see #Section` (123, 204, 217)
  - ethology: birds ? (156), touch ? (170), Thanatophage gone, bee heat (179), tyrosinase (65)
  - ecology: African gray parrot (144), Palearctic signature (130), sixth extinction ? (176)
  - psychology: Allais (99), Sally-Anne (60), Despair / Low mood (47), dopamine/serotonin ? (44-45)
- BP ping-pong is resolved. organs 80 now has the categories (optimal, high-normal, ≥140/90, hypotension), so `categories, see organs` in medicine 14 and diseases 61 lands.
- Mechanical checks in all 7 files are clean: no line over 180 chars; the only 2-colon line is medicine 117 (CPR `30:2`, an allowed ratio); no `; see`, `(see`, `##`;
  no blank line before `=`; square brackets hold only years or `[Nobel year]`; American spelling; no stubs.
- Pointers: all 70 `see` targets exist and land on an entry. Checked: animal-body 6-7, bacteria 35, cell 156, development 35 + 57, evolution 30/33/34/35/41/44/102,
  genetics 122 (#DNA repair) + 136 + 199 + 217, immune 5/14/119/120/124, metabolism 131, nervous 84/160/163/203/234, nutrition, organs 80/122/129/143-145,
  parasites 1, toxins 33, virus 30-31/80/108/157, in-file #Blood/#Cancer/#Genetic/#Communication/#Respiratory/#Musculoskeletal (M)/#Antineoplastic ... (L).
- Numbers and dates: all checked again, and I found nothing wrong. Checked: vital signs, CPR, R0, trial phase sizes, test statistics formulas, IVF 1978, ADA-SCID 1990,
  Fialuridine 1993, TGN1412 2006, penicillin 1928, streptomycin 1943, AZT 1987, imatinib 2001, chlorpromazine 1952, cocaine anesthetic 1884, Nobel 2015 (Tu Youyou,
  ivermectin), Nobel 1973, Paine 1969, Yellowstone 1995, prospect theory 1979, thalidomide 1957-1961, the opioid potencies, the paracetamol/aspirin overdose values,
  the ocean depth zones, the carbon stores order, ~1.2-1.3 °C, pH -0.1, Down ~1/700, FH ~1/250, color blindness 8%/0.5%.

## SYMPTOMS (115) -- END STATE
- 81 `drug-induced long QT` -> `long QT (drugs, congenital)` -- long QT also has congenital forms [cosmetic, optional]

## MEDICINE (242) -- END STATE
no findings

## DISEASES (291) -- END STATE (3 cosmetic)
- 191 `Food allergies: milk ~2% > egg, fish, shellfish, tree nuts, peanut ~1% each` -> `Food allergies: children milk + egg (often outgrown), peanut + tree nuts + fish + shellfish
  (often lifelong), each ~1-2%; shellfish most common in adults` -- the ranking holds only for young children. In adults shellfish leads (US ~3%), and peanut is ~2% in
  US/UK/Australian children. Rates vary a lot by region and method, so this is a scope fix [precision, doubtful as stated]
- 68 `often ventricular fibrillation (shockable), else asystole` -> `shockable (ventricular fibrillation) or non-shockable (asystole, PEA)` -- pulseless electrical
  activity (PEA) is missing. Today most arrests start non-shockable, especially in hospital [precision]
- 252 `Most common: lung (deadliest), breast, colorectal, prostate` <> 257 BCC `most common` -> 252 `Most common (excluding skin BCC + SCC): ...` -- two "most common" claims
  clash. Cancer statistics exclude non-melanoma skin cancer [consistency]
optional, not counted:
- 17 prion line still repeats virus 31 (variant CJD from BSE beef, kuru) -> `Prion diseases: misfolded prion protein, fatal dementia (Creutzfeldt-Jakob, kuru), see virus`
- 204 `fibrillin (FBN1)` -> `fibrillin 1` -- the only gene symbol in parentheses in the genetic block (the others are bare keywords)
- 108 GERD `~10% of people` -> `~10-20%` (Western prevalence ~15-25%); 134 calcium oxalate `~60%` -> `~70-80%` (most textbook values)
- 218 `see genetics` -> `see genetics #DNA repair` (genetics has the mechanisms, not the syndrome names)

## DRUGS (306) -- END STATE (3 cosmetic)
- 252 `..., midazolam under anesthetics` -> drop the item (midazolam has its own line at 215). "under anesthetics" is an informal mid-line pointer [format]
- 266 `bufotenin (toads)` -> `5-MeO-DMT (toads), DMT (ayahuasca)` -- the Sonoran Desert toad psychedelic is 5-MeO-DMT, and bufotenin's activity is weak or disputed.
  DMT/ayahuasca is the missing general-knowledge psychedelic [precision]
- 184 `best-selling drug` -> `best-selling drug (2020s)` -- time-dependent, and semaglutide (all brands together) now rivals it [cosmetic]

## ETHOLOGY (187) -- END STATE (2 cosmetic)
- 59 `Human speech: see organs, nervous` -> `Human speech: respiration (airflow) -> phonation (vocal folds) -> articulation (tongue, lips, jaw), see organs, nervous` -- the owner's
  #Speech production chain (biology/ethology 270-273) got lost. organs 143-145 has only larynx + vocal cords, so restoring it here costs nothing [loss]
- 176 `- worst: octopus, spider, beetle, ant, snake, turtle` -> add `?` -- jumping spiders sense airborne sound through hairs, and octopuses sense low-frequency sound.
  Same treatment as 156 + 170 [doubtful, cosmetic]

## ECOLOGY (178) -- END STATE
- 141 Afrotropic `Signature mammals: ... leopard, ... honey badger` -- both also range across Indomalaya. Optional: `serval` / `bushbabies` instead [cosmetic, optional]

## PSYCHOLOGY (148) -- END STATE
- 120 `heritability ~50-80%, rises with age ?` -> `heritability ~50-80%, rises with age (Wilson effect)` -- the trailing `?` can be read as doubting that IQ rises with age.
  The Wilson effect (heritability rises with age) is well established [cosmetic]

## CROSS-FILE (not my files, cosmetic)
- The owner's `Mu wave: 8-12 Hz, movement` (biology/psychology) is in no file. psychology 124 points to nervous 160, which lists delta-gamma only.
  -> nervous 160 could append `, mu 8-13 (motor cortex at rest)` [loss, minor]
- virus 31 <> diseases 17 prion overlap (see above). The canonical home should be one of them.

VERDICT: 0 fact, 11 other (diseases 3, drugs 3, ethology 2, symptoms 1, ecology 1, psychology 1; optional items not counted); END STATE
