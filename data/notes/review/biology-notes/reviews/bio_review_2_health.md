# bio review round 2 -- health (symptoms, medicine, diseases, drugs, ethology, ecology, psychology)
format: file:line `current` -> `proposed` -- reason [tag]

## ROUND 1 FIXES -- verification
- All round-1 items listed in "round 1 changes" (bio_notes_W5.md) have landed. I checked them line by line: the symptoms split, pointer syntax, `=` inside parentheses,
  ≥140/90, the EEG pointer, the herd immunity pointer, the drugs cut list (none of the ~40 cut names remain), the gap lines in all six files, and every fact fix.
- Mechanical checks in all 7 files are clean. No line is over 180 chars (max: medicine 53 at 177). The only line with 2 colons is medicine 117 (CPR `30:2`, an allowed ratio).
  No `; see`, no `(see`, no `##`, no blank line before `=`, no stubs, no lowercase `[`.
- Pointers: every `see <file>` target exists and holds the named topic. Checked: nervous (refraction 203, EEG 160, sleep 155-163, tastes 234), organs (larynx 143-145, ABO 122),
  evolution (kin 30, handicap 41, ESS 33, Fisher 34, signaling 44, sixth extinction 111), development (haplodiploidy 57, semelparity 35), immune (hypersensitivity 124,
  herd 120, vaccination 118-119), genetics (PCR 199, gene therapy 217, Mendel 136), bacteria (#Antibiotic resistance 35), virus (hepatitis A/B/C), cell (necrosis 156),
  metabolism (autotroph 131), animal-body (#Eyes 116, endotherm 6), parasites, toxins #Antidotes. Weak targets are listed below.

## CROSS-FILE
- medicine 14 + diseases 63 `categories, see organs`: organs 80 has only normal ~120/80 + ≥140/90, and it points back to diseases (ping-pong).
  -> in both files drop `categories,` (`..., see organs`); alternatively the organs writer adds the category line (optimal <120/80, elevated, stage 1/2) [consistency]
- drugs 260 `=Recreational: toxicity, see toxins`: toxins has no recreational drug content (only nicotine as a plant toxin at 74, alcohol at 16). The pointer lands on nothing.
  -> `=Recreational` [consistency]
- diseases 17-19 Prion disease + CJD + Kuru duplicate virus 30-31 (same facts: BSE, variant CJD, kuru, cannibalism, PNG). -> fold into one line in diseases (cut list #1) [consistency]
- ecology 176 `sixth mass extinction ?` <> evolution 111 `Holocene / Sixth extinction: ongoing` (no `?`). Pick one; `?` is defensible (magnitude not yet at mass-extinction level).
  Tell the evolution writer [consistency, cosmetic]

## SYMPTOMS (110)
- gaps [depth]: the most common complaints are missing:
  `Headache / Cephalgia: tension (most common), migraine, cluster, see diseases`; `Cough: reflex clearing airways, dry or productive (mucus)`; `Nausea: urge to vomit`;
  `Shock: circulatory failure -> low blood pressure + organ hypoperfusion (hypovolemic, cardiogenic, septic, anaphylactic)` (=General or =Heart + vessels)
- 71 `not a disease` -> `no disease` (article) [format]
- 104 Amyloidosis is a disease, not a pathology term -> move to diseases #Endocrine + metabolic, or keep (cosmetic) [format]
END STATE apart from the gap lines.

## MEDICINE (242)
- 14 `categories, see organs` -> `, see organs` (see cross-file) [consistency]
- 120 `Mechanical ventilation: oxygenation and/or ventilation` (circular) -> `Mechanical ventilation: machine moves air into lungs, oxygenation + CO2 removal` [format]
END STATE.

## DISEASES (342 -> ~292-296 with the cuts below)
facts:
- 321 `highly curable (nephrectomy + radiotherapy)` -> `highly curable (nephrectomy + chemotherapy)`: radiotherapy is only for higher stages [fact]
- 324 `most common malignant brain tumor` -> `most common primary malignant brain tumor in adults`: metastases are more common overall, and in children medulloblastoma/glioma lead [fact]
- 105 `cough with mucus ≥3 months per year` -> `cough with mucus ≥3 months per year, 2 years in a row` (definition incomplete) [fact]
- 157 `- Gestational: during pregnancy, high C-peptide` -> `- Gestational: during pregnancy, usually resolves after birth, later type 2 risk` (C-peptide is a specialist lab detail; the general fact is missing) [depth]
other:
- 63 `categories, see organs` -> `, see organs` [consistency]
- 258 `hemophilia + Duchenne under #Blood, #Bones`: `#Bones` is not a section name (it is `#Bones, joints, muscles`), and this is not pointer syntax.
  -> move 177 into =X-linked as `Duchenne muscular dystrophy: dystrophin, muscle breakdown, boys, wheelchair by ~12 years (Becker milder)`, and the header becomes
  `=X-linked: mostly males (one X), mothers carriers; hemophilia, see #Blood` [format]
- 184 Necrotizing fasciitis is a soft-tissue infection -> #Skin + nails [format]
- 289 Malignant progression vs symptoms 110 Tissue progression: two overlapping chains (cut list #33) [consistency]
- gaps [depth]: `Myasthenia gravis: autoimmune (type II) against acetylcholine receptors, fatigable weakness, drooping eyelids, double vision` (no file has it);
  `Familial hypercholesterolemia: dominant, LDL receptor, ~1/250, early heart attacks, statins` (more common + instructive than most =Autosomal dominant entries)

CUT / MERGE LIST (rare or specialist entries first; ~52 lines -> 342 - 52 + 2 gaps ~ 292)
 #  line(s)    action                                                                                              saves
 1  17-19      `Prion diseases: misfolded prion protein, fatal dementia; Creutzfeldt-Jakob (variant from BSE beef), kuru (laughing sickness), see virus`   2
 2  75         cut Ebstein's anomaly (rare congenital valve defect)                                                  1
 3  76         cut Eisenmenger syndrome (specialist complication)                                                    1
 4  78         Variant / Prinzmetal angina -> fold into 65 CAD: `..., angina on exertion (variant angina = vasospasm at rest)`                   1
 5  84         cut Takayasu arteritis (rare; giant cell + Kawasaki carry the vasculitis group)                       1
 6  85         Kawasaki: drop `weeks` (vague) -- no line saved, cosmetic                                              0
 7  111        cut Löffler's syndrome (eosinophil specialist; parasites can mention larval lung passage)             1
 8  119        cut Eosinophilic esophagitis (specialist)                                                             1
 9  129-132    Hernia 4 -> 1: `Hernia: organ through weak wall, very common; inguinal (groin, mostly men, most common), femoral, umbilical, hiatal (stomach through diaphragm, reflux)`  3
10  133        Hirschsprung -> cut, or one keyword in #Birth defects                                                 1
11  148        cut Interstitial cystitis (unknown-cause specialist entry)                                            1
12  149        cut Hyperkalemia (lab value + ICU treatment; not a disease entry; drugs has insulin/diuretics)        1
13  156        cut LADA / Type 1.5 (specialist subtype)                                                              1
14  179        cut Spondylodiscitis (specialist)                                                                     1
15  182        Dactylitis is a sign -> cut, or move to symptoms                                                      1
16  183        Morton's toe -> keep only as a normal variant in #Birth defects next to Dolichocephaly, or cut (it is not a disease; owner curiosity)  1
17  192-193    Lichen planus + Lichen sclerosus -> cut both (dermatology specialist)                                 2
18  194-195    `Pemphigus <> Bullous pemphigoid: autoantibodies against desmosomes (fragile blisters, mucosa) <> basement membrane (tense blisters, elderly)`  1
19  197-199    cut Skin tag, Dermatofibroma, Cutaneous horn (benign trivia)                                         3
20  200-205    Nail signs 6 -> 1: `Nail signs: clubbing (chronic lung + heart disease), koilonychia = spoon nails (iron deficiency), Beau's lines (halted growth), melanonychia (exclude melanoma)` -- also adds clubbing, the best-known nail sign  5
21  213-215    `Genital malformations: cryptorchidism (undescended testis), hypospadias (urethral opening underside of penis), double uterus` -> #Birth defects  2
22  229+252    merge: `Severe combined immunodeficiency (SCID): genetic, no T + B cell function; X-linked ("bubble boy" David Vetter), ADA deficiency (first gene therapy [1990])` in =Autoimmune + immunodeficiency; cut 252 from =Autosomal recessive  1
23  237-238    NF 3 -> 1: `Neurofibromatosis (NF): benign nerve sheath tumors; type 1 skin spots + neurofibromas, type 2 hearing loss (vestibular schwannomas)`  2
24  240        cut Alagille syndrome (rare)                                                                          1
25  242        cut Rubinstein-Taybi syndrome (rare; Kabuki stays as the owner's curiosity)                          1
26  254-256    `DNA repair defects: Fanconi anemia (marrow failure), Bloom (small stature), Werner (adult progeria); all cancer-prone, see genetics` (development 138 points here for Werner, so keep the name)  2
27  271        cut Swyer syndrome (rare; Turner + Klinefelter carry the sex-chromosome group)                         1
28  275-276    cut Beckwith-Wiedemann + Silver-Russell (Prader-Willi + Angelman carry the imprinting idea)          2
29  282-284    cut Cowden, Peutz-Jeghers, VHL (rare; BRCA, Lynch, FAP, Li-Fraumeni stay)                              3
30  311        cut APL (drugs 186 keeps ATRA for APL)                                                                1
31  314        cut MDS (specialist; drugs 174 azacitidine keyword is enough)                                         1
32  313        CML keeps the line; drop `overactive` (cosmetic, 0)                                                   0
33  289-290    `Malignant progression: dysplasia -> carcinoma in situ -> invasion -> metastasis (blood + lymph), tissue progression, see symptoms`  1
34  335        cut Dolichocephaly (head-shape variant, not a defect)                                                 1
35  336-340    Dysmelia 5 -> 1: `Dysmelia: limb malformations; amelia (missing limb), phocomelia (hands/feet at trunk, thalidomide), ectrodactyly (split hand)` -- Cephalomelia/Notomelia dropped  4
36  30         Vestibular neuritis -> move to #Eye + ear after Hearing loss (fits the ear group; no saving)            0
optional, if a few more lines are needed:
37  266-267    `Edwards (trisomy 18) + Patau (trisomy 13): severe malformations, most die in first year`                1
38  35-36      Anton-Babinski + Riddoch -> one line `Occipital (cortical) blindness: Anton-Babinski = denies blindness, Riddoch = sees only motion` (keeps both owner curiosities)  1
39  291-292    `Grading <> Staging: cell appearance (1 well -> 4 undifferentiated) <> spread (1 local -> 4 metastatic, TNM)`  1
sum 1-36 = 52 lines; with the 2 gap lines, 342 -> ~292. To land nearer 300, skip the softest cuts (10, 12, 15, 16 = -4). Items 37-39 are spares.

## DRUGS (307)
- 252-253 benzodiazepine durations [fact]: flunitrazepam (half-life ~18-26 h) is not short; lorazepam (~12 h) is medium, not long.
  -> `- long: diazepam (Valium, active metabolites, oral + IV + rectal), flunitrazepam (Rohypnol)` / `- short + medium: midazolam, triazolam (sleep), alprazolam (Xanax, panic, abuse), lorazepam (status epilepticus)`
- 155 `≥3 drugs` -> `2-3 drugs`: 2-drug regimens (dolutegravir + lamivudine) are now standard options [fact]
- 260 `=Recreational: toxicity, see toxins` -> `=Recreational` (pointer lands on nothing) [consistency]
- within-file duplicates: midazolam at 216 + 253 (keep 216, the mention in 253 goes once the line is regrouped as above), tretinoin at 106 + 186
  (-> 106 `tretinoin (topical acne, oral for APL = ATRA)`, cut 186) [format]
- 205 `biologics under L`, 218 `=Analgesics: NSAIDs under M` -> `biologics, see #Antineoplastic`, `=Analgesics: NSAIDs, see #Musculoskeletal` (decisions: in-file pointers use `see #Section`) [format, cosmetic]
- 248 MAO inhibitors names no mechanism -> `MAO inhibitors: block monoamine breakdown; tyramine-rich food -> hypertensive crisis (cheese effect)` [depth, cosmetic]

## ETHOLOGY (188)
- 157 `- worst: dolphins, whales, most birds` -> `most birds ?`: avian smell is now known to be widespread (vultures, kiwi, petrels, pigeons); this is the owner's line, so mark it rather than cut [fact]
- 171 `worst touch: tortoise, armadillo` -> add `?` (owner's list; armadillos have sensory hairs, shells are innervated) [fact, doubtful]
- 101 `Thanatophage ?` -> cut (obscure term, already marked doubtful; Saprophage + Necrophage suffice) [depth, cosmetic]
- 180 `bed bug + mosquito + bee (antennae)`: the bee is not a blood feeder -> `bed bug + mosquito (antennae), tick (legs); bees also sense heat (antennae)` or drop bee [format, cosmetic]
- 65 Point coloration: `temperature-sensitive pigment` -> `temperature-sensitive pigment enzyme (tyrosinase)` [cosmetic]
Near END STATE: two one-character `?` fixes.

## ECOLOGY (178)
- 144 `grey parrot` -> `African gray parrot` (American spelling, decisions) [format]
- 130 Palearctic `Signature: vipers` is thin; vipers are not distinctive for the realm -> `Signature: few endemic families; dormice, hamsters, saiga ?` or drop the line [depth, cosmetic]
- 176 `sixth mass extinction ?` vs evolution 111 (cross-file) [consistency, cosmetic]
END STATE.

## PSYCHOLOGY (148)
- 99 `Allais paradox: people take certain win over higher expected value` -> `Allais paradox: preference for certain win reverses when both odds scaled down -> violates expected utility (independence axiom)`.
  Preferring a sure gain is plain risk aversion and fits expected utility. The paradox is the inconsistency [fact]
- 60 `(toy moved in other's absence - where will she look?)`: `?` is the uncertainty symbol in this spec, not a question mark ->
  `(toy moved in her absence, child predicts where she looks)` [format]
- 47 `- Depression: low arousal + negative` clashes with the disorder in diseases 41 -> `- Despair / Low mood: low arousal + negative, ...` [consistency]
- 44-45 `dopamine (hunt)`, `serotonin (rest)`: a simplified one-transmitter-per-state model. Optional `?` [cosmetic]

## LOSS
- Automatic check of the source biology/medicine terms (lines 1-100, 244-687) against all review files. Nothing important is missing. The misses are format variants
  (Haemophilia, Coeliac) or cut/condensed specialist items (Large-cell carcinoma, Schwannomatosis, Löffler's endocarditis, eosinophilic myocarditis).
  Pancreatic cancer survives only as a keyword in adenocarcinoma. Acceptable.
- The owner's ethology "worst sense" lists are kept as written (flagged only with `?`).

VERDICT: 8 fact, ~30 other (diseases cut list counted as one); not END STATE. The diseases cut list (342 -> ~292-296) is still pending, and there are small fact fixes in diseases (3), drugs (2), ethology (2 `?`) and psychology (1). symptoms, medicine and ecology are END STATE.
