# bio review round 1 -- body (anatomy, organs, nervous, immune, hormones, nutrition)

## ALL SIX FILES (systemic)
all:pointers [format][consistency] spec: pointer last after comma (`, see X`), never `; see X`, `(see X)` or mid-line `X see Y`. Current split across review/: `, see` 36 / `; see` 43 / `(see` 24. In my files:
  - `; see X` -> `, see X`: anatomy 48 50 54-62 71 72 228; organs 7 24 111 119 188 201 265; nervous 50 109 118 123 183; immune 124 133 134 136; hormones 5 10 11 42 48 55 69 86 112; nutrition 27 35
  - `(see X)` -> `, see X` at line end: organs 63 80 140 166 184; hormones 87 (`...; ACE inhibitors + sartans block, see drugs`)
  - mid-line `X see Y` -> restructure so pointer is last: anatomy 122 135; organs 207; immune 62; nutrition 10 13 42 92 (e.g. nutrition:42 `Essential amino acids: 9 (...), structures see chemistry` -> `Essential amino acids: 9 (...), see chemistry`)
  - internal pointers `see #Muscles` (anatomy 71), `see #Sleep` (nervous 53): `see below` or drop the line (nervous:53 adds nothing; adenosine + melatonin are in #Sleep)

## anatomy
anatomy:66 `- shape: squamous (flat), cuboidal, columnar; layers: simple (one) <> stratified (several)` -> `- shape: squamous (flat), cuboidal, columnar; simple (one layer) <> stratified (several layers)` -- [format] second colon on one line
anatomy:144 `False ribs: 8-10, via cartilage of rib 7` -> `False ribs: 8-10, cartilage joins rib above (costal arch)` -- [fact] 8->7, 9->8, 10->9, not all to rib 7
anatomy:149 `Scapula / Shoulder blade: thick flat triangle on back of ribs` -> `thin flat triangle on back of ribs` -- [fact] blade is thin (owner's "thick" was wrong)
anatomy:185-186 `Fibrous / Synarthrosis` `Cartilaginous / Amphiarthrosis` -> `Fibrous: mostly immobile = synarthrosis (sutures, tooth sockets)` / `Cartilaginous: slightly movable = amphiarthrosis (discs, pubic symphysis)` -- [fact] structural vs functional classes are not synonyms (growth plate = cartilaginous but immobile; distal tibiofibular = fibrous but slightly movable); group name `=By mobility` then `=By tissue` or one group `=By tissue -> mobility`
anatomy:237 `Scalenes: ... lift first ribs` -> `lift ribs 1-2` -- [fact] posterior scalene lifts rib 2
anatomy:261 `Quadriceps: 4 heads, front of thigh, hip -> knee` -> `4 heads, front of thigh, femur + pelvis (rectus femoris) -> tibia via patella` -- [fact] only rectus femoris starts at pelvis
anatomy:6-30 [format][consistency] Directions = 9 `--` separators (spec: sparingly), while #Movement uses `A <> B: x <> y` one-liners. Proposal: `Superior / Cranial <> Inferior / Caudal: toward head <> toward feet` etc. -> 7 lines, no separators, same style as Movement
anatomy:69 `- Collagen fibers: collagen (COL1), ...` -> `- Collagen fibers: type I collagen, tensile strength, ~30% of body protein, triple helix, every 3rd amino acid glycine` -- [format] redundant "collagen: collagen"; gene symbols COL1/ELN/FBN1 (line 70) are owner's, but hormones keeps only some gene symbols -> decide one rule (see hormones)
anatomy:122 `Teeth: human set see organs; dentition types, toe arrangements, jaw-to-ear bone evolution see animal-body` -> `Teeth: see organs (human set), animal-body (dentition types)`; toe + jaw-ear items do not belong under Skull/Teeth -> `Comparative (toes, jaw -> ear bones): see animal-body` in #Body organization or drop -- [format][consistency]
anatomy:197 `held by rotator cuff` + anatomy:253 rotator cuff -- [consistency] fine, but 197 could end `, see rotator cuff` only if needed; low priority
anatomy:206 `#Muscles: ~600+ skeletal muscles` -> `>600 skeletal muscles` -- [format] `~` + `+` mixed
anatomy:215 `Actinin: anchors actin to Z-lines` -- [depth] cut candidate (owner's protein list; Titin line suffices)
anatomy:86-97 [depth] missing: `Bone composition: ~2/3 mineral (hydroxyapatite, Ca + P) -> hardness + ~1/3 collagen -> flexibility, ~10% water` -- general knowledge, not in any file
anatomy:95 Remodeling line long with `;` + `=` (RANKL/RANK/OPG) -- [depth] owner's; OK to keep but split: `Remodeling: ~10% of skeleton/year` + `- RANKL (osteoblast) -> RANK -> osteoclast; OPG = decoy receptor`

## organs
organs:23 `Melanocyte: melanin (tyrosine -> tyrosinase, copper enzyme), ...` -> `Melanocyte: melanin from tyrosine (tyrosinase, copper enzyme), ...` -- [fact] arrow says tyrosine becomes tyrosinase
organs:7 `Organ systems overview: see anatomy; nervous system, immune system, hormones in own files` -> `Organ systems overview: see anatomy` -- [format] pointer line must hold nothing else; the rest is meta
organs:80 `hypertension ≥140/90 (see diseases)` vs medicine:14 `normal <120/80 ... hypertension >140/90` + diseases:70 `>140/90` -- [consistency] duplicated + `≥` vs `>`; keep organs, threshold is ≥140/90 (ESC/WHO; US ≥130/80) -> medicine:14 should point to organs, diseases:70 use `≥140/90`
organs:119 `Iron transport: transferrin ..., hepcidin ...; see nutrition` -- [consistency] iron handling now in 4 files: chemistry:175 (fullest), organs:119, nutrition:113, hormones:99. Proposal: keep chemistry (molecules) + nutrition (body iron) + hormones (hepcidin); organs:119 -> `Iron: see nutrition`
organs:113 Megakaryocyte, 187 Goblet cells, 176 Parietal cell -- [consistency] also in cell:203/205/206; acceptable in system context, but cell:208 points skin cells to organs while these go the other way. Pick one direction (cell = catalog, organs = function) -- low priority
organs:117 vitamin K activates II, VII, IX, X -- also nutrition:88 -- [consistency] keep in nutrition; organs `- needs Ca2+ + vitamin K, see nutrition`
organs:173 `opiorphin (painkiller)` -- [depth] cut (specialist trivia, not owner's)
organs:184 `Peyer's patches (M cells sample antigens; see immune)` + immune:114 same -- [consistency] organs `Peyer's patches, see immune`
organs:207 `Lactase: falls after weaning in most people; adult lactase persistence see genetics, nutrition` -- [consistency] same fact as nutrition:27 -> `Lactase: brush border enzyme, see nutrition` (or drop; line 203 already names lactase)
organs:165 `- Teeth: ...` [depth] missing tooth structure: `crown + root; enamel (hardest) -> dentin -> pulp (nerves + vessels), cementum on root` (no file has it)
organs: [loss] none important; all organs/human facts traced (water loss, stool 40%, uvula, foramen ovale, corpus luteum, vessel lists). Correction human:14-17 applied (line 129-135) good

## nervous
nervous:160 `EEG waves: beta >13 Hz (alert) > alpha 8-13 Hz ... > delta <4 Hz` vs psychology:113-119 `Brainwaves` (delta 0.5-4, alpha 8-12, beta 12-30, theta "drowsiness, REM") -- [consistency] duplicate with different bounds + labels; psychology:120 already points sleep -> nervous. Proposal: nervous:160 -> `EEG waves: see psychology`, align N1/N3 lines to psychology names
nervous:207 `Tapetum lucidum: ...` = animal-body:126 -- [consistency] -> `Tapetum lucidum: absent in humans, see animal-body`
nervous:181 Proprioceptor + nervous:247 Proprioception -- [consistency] same content twice in one file -> keep 247, line 181 `Proprioceptor: see Proprioception` or drop
nervous:177/237 TRPV1 + TRPM8 twice; nervous:58/60/246 sharp/dull pain twice -- [consistency] keep receptor facts at 177 + fibers at 58/60; 237 `Not tastes: hot (capsaicin), cool (menthol) = thermoreceptors, astringent = touch`; 246 drop `fast (Aδ...) + slow (C...)` (already in fibers)
nervous:236 `-> insula (area 43)` -- [fact] area 43 is subcentral/frontal operculum, not insula -> `-> gustatory cortex (insula + frontal operculum)`; 97 `taste 43` keep with `?` or drop
nervous:105 `other commissures anterior, fornix (hippocampus output), habenular` -> `other commissures: anterior, hippocampal (fornix), habenular` -- [fact] fornix is a tract, its crossing part is the hippocampal commissure (watch second colon -> use `anterior + hippocampal + habenular commissures`)
nervous:45 `Aspartate, D-serine: minor excitatory amino acids (NMDA)` -- [depth][fact] D-serine = NMDA co-agonist, not a transmitter; aspartate also in chemistry:110 -> cut line
nervous:42 `kainate (Na+ + K+)`, 43 `GABA-B (GPCR, opens K+, closes Ca2+)`, 51 `CART` -- [depth] cut candidates (receptor subtype detail; keep NMDA/AMPA + GABA-A)
nervous:61-63 GSA/GVA/SSA/SVA classes -- [depth] owner's; condensed acceptable, keep
nervous:26 Rosehip neuron -- owner's curiosity, 1 line OK
nervous: [depth] missing: `Sciatic nerve: largest nerve, L4-S3 -> leg` and `Plexus: spinal nerve networks (cervical, brachial, lumbar, sacral)` -- spinal nerves have no named example besides sciatic in axon line
nervous: [loss] organs original Nervus vagus "very long" kept, Brodmann kept, entoptic kept; lost: organs:313 `Electroreceptor/Magnetoreceptor` -> pointer to ethology present OK. No important loss

## immune
immune:13 `mate choice prefers MHC diversity` -> `mate choice prefers MHC diversity ?` -- [fact] human evidence mixed (T-shirt studies), owner's claim -> mark doubt
immune:58 `IgA: ... no complement activation` -> `no classical complement activation` -- [fact] IgA can trigger lectin/alternative path
immune:64-70 Complement 7 lines with C1q + 2 C1r + 2 C1s, factors B/D/H/I, properdin, CD59, old name C4b2a -- [depth] spec says "complement (condensed)". Proposal (4 lines):
  `Pathways: classical (antibody -> C1), lectin (MBL on microbe sugars), alternative (spontaneous C3) -> all make C3 convertase`
  `Common: C3 -> C3a + C3b -> C5 convertase -> C5a + C5b -> MAC (C5b-C9 pore)`
  `Effects: opsonization (C3b), inflammation + attraction (C3a, C5a), lysis (MAC)`
  `Own cells protected: factors H + I, CD59`
immune:87 `Calcineurin: phosphatase activating T cells (blocked by ciclosporin, tacrolimus)` -- [consistency] not a mediator, misplaced in #Cytokines; merge into 136 `Immunosuppression: glucocorticoids, calcineurin inhibitors (ciclosporin, tacrolimus -> no T-cell activation), see drugs`
immune:51 `Perforin: pore-forming protein ...` -- [consistency] already in 35 + 38 -> cut
immune:97 `procalcitonin rises in bacterial infection` + hormones:50 same -- [consistency] keep one (immune, marker context), hormones:50 -> drop or `, see immune`
immune:24 `3 granule types`, immune:31 `Hofbauer cell (placenta)` -- [depth] cut candidates (owner's, minor)
immune:2-6 [depth] missing: `Humoral <> Cell-mediated immunity: antibodies (B cells) <> T cells` -- basic general-knowledge pair, term absent
immune:21 `Granulocyte: ... (neutrophils, eosinophils, basophils, mast cells)` -- [fact] minor: mast cells are tissue cells, not counted as blood granulocytes -> `(neutrophils, eosinophils, basophils; mast cells similar)`
immune: [loss] none; all genetics immune facts present (lines 133-266), IgA/IgG/IgM values from human file moved here OK

## hormones
hormones:26/68/71/84/99 gene symbols (OXT, INS, GCG, REN, HAMP) but not for others (GH, PTH, leptin...; owner also had GHRL, CALC, AVP, PRF1) -- [consistency] one rule: drop gene symbols in body files (general knowledge) or keep for all. Recommend drop; ADH/AVP as hormone abbreviation fine
hormones:66 `Neuroendocrine cells: release hormones on nerve input (alpha, beta, delta, G, C cells)` -- [consistency] sits in `=Stomach + intestine` but lists pancreas + thyroid cells; definition already at line 4 -> cut or move to #Overview
hormones:50 Procalcitonin -- see immune:97 (duplicate)
hormones:20 Rhythms vs 34 (GH deep sleep) + 76 (cortisol morning peak) + nervous:157/166 -- [consistency] same facts 2-3x; keep line 20 as summary, drop `peaks in deep sleep` (34) and `morning peak` (76)
hormones:24 Hypothalamus `Controls:` list = nervous:109 -- [consistency] keep here, nervous:109 shorten to `homeostasis, controls pituitary, see hormones`
hormones:11 `Second messengers: ...; see cell` -> `, see metabolism` -- [consistency] cascades live in metabolism:147-149
hormones:22 `#Glands: top->bottom` -- [format] order breaks at `=Adipose tissue` + `=Liver` after kidneys/gonads; liver belongs before stomach (or rename axis "brain -> neck -> chest -> abdomen -> pelvis, then non-gland tissues")
hormones:26-27 oxytocin/vasopressin sequences -- owner's favorites, keep
hormones: [loss] genetics:314 pituitary "controls growth, blood pressure, ... pain relief" dropped -- fine (vague). protein:398-406 RAAS corrected (renin) OK. Report corrections genetics:316 (GH) + :319 (ACTH) applied OK

## nutrition
nutrition:119 `Copper (Cu): ...; stored in liver, overdose toxic (Wilson's disease, see diseases)` -> `stored in liver, overdose toxic; accumulates in Wilson's disease (genetic, ATP7B), see diseases` -- [fact] Wilson's is a genetic excretion defect, not overdose
nutrition:75 `primates + guinea pigs cannot make it (GULO gene broken)` -> `dry-nosed primates (incl. humans) + guinea pigs + some bats ...` -- [fact] lemurs/lorises still make vitamin C
nutrition:47-48 `=Alcohol: 7 kcal/g, no nutrient` under #Macronutrients -- [format] one-item group, kcal repeated from line 6 -> single line in #Basics: `Alcohol: 7 kcal/g, no nutrient; ethanol -> acetaldehyde (ADH) -> acetate, ~0.1 g/kg/h`
nutrition:88 `K: activates ...` -> `K / Phylloquinone + Menaquinone: ...` -- [format] only vitamin without name, others `B1 / Thiamine`
nutrition:150 `leafy greens (spinach, kale, arugula, lettuce, cabbage, broccoli)` -> `greens (...)` -- [fact] broccoli is a flower head, not leafy
nutrition:10 `Water: ...; water balance see organs` -> `Water: ~2-2.5 l/day (~1.5 l as drinks), see organs` -- [format] pointer
nutrition:113 iron line `uptake regulated by hepcidin` -- [consistency] OK (keep here); see organs:119
nutrition:50 [depth] missing count: `#Vitamins: 13 (8 B + C water-soluble, A D E K fat-soluble), ...`
nutrition:173-181 E numbers -- spec scope "only nutrition; kitchen lists stay out": E numbers are food chemistry, not kitchen lists; OK to keep (owner content), note for owner
nutrition:168-171 `=Own diet` -- owner's personal list, kept verbatim; OK
nutrition: [loss] materials:31 linoleic formula, 47-55 phospholipids (-> chemistry?), 99-107 proteases (papain/bromelain) not here -- belong to chemistry/metabolism, not my scope; food kitchen lists correctly out. Report corrections (Chloride, Potassium filled, B9 source, B12 function, Si dropped, Cr/F ?) all applied OK

VERDICT: 15 fact, 45 other; not END STATE (fact items in anatomy, organs, nervous, immune, nutrition; systemic pointer syntax in all six files)
