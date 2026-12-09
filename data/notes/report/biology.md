# biology -- report

## Structure
29 files, 7377 lines; flat folder, extension-less, one topic per file
cell (195) -- cell types, organelles, cell counts, cell cycle, embryo stages
genetics (549) -- inheritance, DNA/RNA, repair, PCR/CRISPR + (misplaced) tissues, immune system, hormones, genetic diseases, amino acids
protein (654) -- folds, receptors, transcription factors, enzymes, pathways, epigenetics, coagulation, transport
materials (229) -- elements, sugars, lipids, lipoproteins, respiration equations, Krebs cycle, vitamins, minerals
sugar (3) -- one glycoside line
life (493) -- taxonomy ranks, plant orders, animal phyla, arthropods, fish, reptile/snake overview
mammalia (483) / aves (270) / reptilia (382) -- taxon lists, genus level, many bare names
arthropoda (4) / bugs (82) -- ant genera; beetle family skeleton (mostly empty headers)
fungi (32) / bacteria (192) / virus (161) / protozoa (44) / parasite (37) -- pathogens by taxon
botanics (44) / body-plant (214) -- plant physiology; plant + fungus morphology
body-animal (84) / anatomy (120) / organs (463) / human (20) -- animal morphology; human terms, muscles, teeth; organ systems; blood values
ethology (311) -- behaviour + evolution + ecology + senses + feeding (mixed)
regions (115) -- biogeographic realms + signature animals
toxin (68) -- toxin types, examples by kingdom
psychology (131) -- memory, emotion, therapies, decision theory
medicine (687) -- symptoms, diagnosis, specialties, therapy, diseases by system
drugs (1106) -- trials, pharmacology, drug classes, ATC
food (204) -- kitchen ingredient lists, pasta shapes, E numbers

conventions
- `#` and `=` both used as section level, order not fixed: cell/fungi `#` > `=`; mammalia `#` > `=` > `-` > `--` > `---`; life `=` > `--` (as header) > `-`; bugs `###` > `##` > `#`; genetics `###`/`##`/`#` in one file
- `--` used three ways: separator line, sub-sub item `-- X`, and group header `--magnoliids`
- disease entries: `type: / symptoms: / cause: / mechanism:` (genetics) vs `- symptoms:` (medicine) vs prose items
- empty stubs: `Term:` with nothing (≈90 lines: bugs, reptilia, protein, organs, mammalia)
- bracket uses: `[Common name]` (taxa), `[Araceae]` (example taxon), `[1]` (rank in allergies), `[1993]` (year), `[OC-C...]` (SMILES)

## Applied fixes (check with `git diff -- biology`)
142 one-line spelling fixes, no content change; words fixed:
nutritients->nutrients (8x), arrhytmia/arrhytmic->arrhythmia/-ic (6x), rhytm->rhythm, eveloper->enveloped, eclosed->enclosed,
Ependymal call / call differentiation -> cell, Harvesian->Haversian, Alfa->Alpha, skalp->scalp, immunosuppresant/-ive->-ss-,
lices->lice, cloths->clothes (parasite), funghi/Funghi->fungi/Fungi, merlin->marlin, cloaka->cloaca, Diary->Dairy,
tetrazine->tartrazine, Saliceae->Salicaceae, ermentable->fermentable, transfromed, resporation, neuropeptid, Carribean,
Chimpanze, musles, "upper to spatula"->"upper spine to scapula", dissolutoin, serotonine (3x), pipientis:infects,
mother:s, poikotherm->poikilotherm, andf, parasits, "breading beeches"->"breeding beaches", consuems, benefitial, plancton,
New Zeland, back bills->black bills, electolytes, attachs Gasstrocnemius, accomodate, nerv->nerve, stoke->stroke,
formane->foramen, see cows->sea cows, Barma->Burma, long long, Acionyx->Acinonyx, lisang->linsang, Cetaceae->Cetacea,
Plantaea->Plantae, liveworts, outgrows->outgrowths, slicing->splicing, reoccurence, convering, Intristically,
compatibilty, opsionizes, off->of, initate, containe, apoptis, dentritic, aborbed, hormons, simulated->stimulated,
progesteron, harmatomous->hamartomatous, chromozome, wtih, degrage, proto-oncogen, transfering, vadilation->vasodilation,
disfunction->dysfunction, cholessterol, caroten, polypeptid, CASPACE->caspases, ommission, adhesium->adhesion,
GPTase->GTPase, ferraportin->ferroportin, Hemorrage, epithels->epithelia, Canulla->Cannula, apnoe->apnea, Shellish,
bllind, congitive, dispnea, bening->benign, Carconigen, Abcess, hearthbeat, insuline, testi->testis, tread->treat,
congnitive, shorted->shorter, heumatoid->rheumatoid, Anthracyclins, Metglinides->Meglitinides, Angiotensine,
andrenergic, relieve->relief, egosterol->ergosterol, steroid code->steroid core, Thalium, coverted, oxidate->oxidase,
cannaboid, vomitting, cloths->clots (drugs), Antiacids->Antacids

## Errors (proposed, not applied)
human:14-17  `K: 1.5-2 mg/l, Na: 31-34 mg/l, Cl: 34-37 mg/l, hemoglobin: ~1.5 g/l` -> `K: 3.5-5 mmol/l (~0.15-0.2 g/l), Na: 135-145 mmol/l (~3.1-3.3 g/l), Cl: 96-106 mmol/l (~3.4-3.8 g/l), hemoglobin: 120-170 g/l`  -- units off ×100
cell:161  `G2 phase: ... chromatin condensation into chromosomes` -> `G2 phase: cell growth, preparation for mitosis`  -- condensation happens in prophase
cell:98  `Myelin: ... (mostly cholesterol)` -> `lipid-rich (~70-80% lipid, cholesterol ~40% of it)`  -- not mostly cholesterol
cell:121  `Langerhans cell: resident macrophage` -> `resident dendritic cell (antigen presenting)`
cell:124  `Ruffini corpuscle: ... pressure sensitivity` -> `skin stretch sensitivity`
anatomy:17-18  `Proximal: more close / Distal: more distant` -> `Proximal: closer to trunk/origin / Distal: farther from trunk/origin`
anatomy:20  `Peripheral: near surface` -> `Peripheral: away from center`  -- "near surface" duplicates Superficial
body-plant:140-146  `#Root: underground` holds Rhizome/Tuber/Bulb/Corm -> `#Underground organs` (these are stems, not roots)
body-plant:210  `Raphides: ... calcium oxalate or calcium carbonate` -> `calcium oxalate`  -- carbonate crystals = cystoliths
fungi -- ok
parasite:28  `Flukes/Flatworms (Trematoda)` -> `Flukes (Trematoda)`  -- flatworms = Platyhelminthes incl. tapeworms
toxin:6  `Hemotoxin: affect red blood cells` -> `destroy red blood cells / disrupt clotting`
toxin:16  `botox (neurotoxin), permanent nerve damage` -> `botulinum toxin (neurotoxin), paralysis, recovery takes weeks-months`
botanics:31  `Anoxygenic photosynthesis: produces sulfur` -> `no oxygen, e.g. sulfur from H2S (green/purple sulfur bacteria)`
materials:60  `anaerobic respiration: glucose => lactic acid + ATP` -> `lactic acid fermentation: ...`  -- anaerobic respiration uses other electron acceptors
materials:73  Krebs cycle chain skips 2 steps -> `... oxalosuccinic => α-ketoglutaric => succinyl-CoA => succinic ...`
materials:67  `urea cycle occurs in liver and kidneys` -> `mainly liver`
materials:132-134  B9 has two `- source:` lines (first is copy of biotin) -> keep `nuts, legumes, green vegetables, eggs, liver`
materials:136  `B12 function: ... acid metabolism` -> `fatty acid + amino acid metabolism`
materials:173  `Chlorine:` -> `Chloride:`; materials:199-202 Potassium empty -> `function: electrolyte, nerve + muscle, source: banana, potato, legumes, deficit: weakness, arrhythmia`
materials:8  `trace: ... Si` -> drop Si (not established essential), add Cr, F ?
virus:13-15  `Varidnaviria: DNA viruses, genome 20-200kb` -> `dsDNA, double jelly-roll capsid; giant viruses up to 2.5 Mb`
virus:31-32  `Monodnaviria: single stranded DNA viruses` -> `mostly ssDNA (papilloma/polyoma are dsDNA)`
virus:112  `polio: fever, paresthesia` -> `polio: fever, paralysis`
virus:132  `Hepatovirus B` -> `Hepatitis B virus (Orthohepadnavirus)`  -- Hepatovirus = hepatitis A genus
bacteria:44  `Haemophilus influenzae - round shape` -> `coccobacillus`
bacteria:78  `Vibrio cholerae - spiral shape` -> `comma-shaped (curved rod)`
bacteria:96  `Chlamydia - rod shape` -> `coccoid, obligate intracellular`
bacteria:74  `Hamiltonella defensa: obligate endosymbiont` -> `facultative endosymbiont`
life:123  `Brachiopoda: bivalve molluscs` -> `Brachiopoda: lamp shells, two shells (dorsal/ventral), not molluscs`
life:192  `#Brachiopoda` (water fleas, tadpole shrimps) -> `#Branchiopoda`  -- crustacean class, name confusion
life:170-176  Branchiopoda + Cirripedia listed under Malacostraca -> move to Crustacea level
life:187  `Cancroidea: crabs` -> `Brachyura: crabs`  -- Cancroidea is one superfamily
life:202  `Opiliones: harvesters` -> `harvestmen`
life:157  `Chilopoda: ... poisonous` -> `venomous`
life:51  `Magnoliophyta classes` -> `Magnoliophyta orders`
life:419  `without pelvis fins` -> `without pelvic fins`
life:488  `Colubridae: not venomous` -> `mostly not venomous (boomslang is)` ?
aves:98-100  `Asio: earless owls` / `Strix: eared owls` -> swap: Asio = eared owls, Strix = earless (wood) owls
aves:6  `Rheiformes [Nandu]` -> `[Rhea]`  -- Nandu is German/Spanish name
mammalia:187  `Hylobatidae: long limbs and tail` -> `long limbs, no tail`  -- gibbons are tailless
mammalia:357  `Elasmotherium: extinct (Neogene)` -> `(Pliocene-Pleistocene)`
mammalia:223  `Diplodocidae` header holds Rebbachisaurus/Haplocanthosaurus -> `Diplodocoidea` (reptilia:223)
reptilia:308  `Tyrannosauridae` holds Dilong/Guanlong/Yutyrannus -> `Tyrannosauroidea`
organs:136  `Ischium: lower anterior part` -> `lower posterior part`
organs:108  foot `Phalanges: two in thumb` -> `two in big toe`
organs:255  `Thalamus: consciousness, sleep` -> add `relay of sensory signals to cortex`
organs:397  `Vein: carrying deoxygenated blood` -> add `(except pulmonary veins)`; same for Artery
organs:269-270  left/right brain `linguistic/analytical vs intuitive/emotional` -> mark as pop-science oversimplification
genetics:316  `Somatotropin/Growth hormone (GHRH)` -> `(GH)`; GHRH = hypothalamic releasing hormone
genetics:319  `ACTH ... stimulates production of melanin` -> `stimulates cortisol release (adrenal cortex), side effect pigmentation`
genetics:224  `Basophil: ... largest` -> drop "largest" (monocytes are largest)
genetics:498  `Amidoadenine (Z): in some bacteria` -> `2-aminoadenine (Z): in some bacteriophages`
genetics:538  `Primer: short single-stranded DNA (100-10k bases)` -> `(~18-25 bases in PCR; ~10 nt RNA in replication)`
genetics:374  `WND gene` -> `ATP7B gene`
genetics:449  `Lysine [...-NH3]` -> `-NH2`; non-essential list misses Aspartic acid
protein:311  `β-catenin initiates transcription in kernel` -> `in nucleus`
protein:403  `Renin: increases vasopressin secretion, stimulates thirst` -> `cleaves angiotensinogen to angiotensin I` (thirst/vasopressin = angiotensin II)
protein:22,25-27  `beta sheets` in folds -> `beta strands` (ferredoxin, thioredoxin, flavodoxin, TIM barrel)
protein:42  `Capsaicin/Vanilloid receptor: body temperature regulation` -> `TRPV1: heat + pain detection`
protein:36  `(Na+, K+, Ca+)` -> `Ca2+`
medicine:17  `Apoplexy: rupture of internal organ` -> `sudden bleeding into organ (brain = stroke, pituitary)`
medicine:87  `Catalepsy: loss of muscle control` -> `muscular rigidity, fixed posture`
medicine:143  `LP: needle inserted into spinal cord` -> `into spinal canal below cord (L3-L5)`
medicine:252  `Vasectomy: cut spermatic cord` -> `cut vas deferens`
medicine:290  `Rheumatoid arthritis` under type II -> type III/IV ?
medicine:490-491  `lymphocytic: white blood cells / myelogenous: red blood cells` -> `lymphoid line / myeloid line (granulocytes, monocytes, RBC, platelets)`
medicine:500  `=Lymphoma: lymphocytic leukemia` -> `=Lymphoma: solid tumor of lymphocytes in lymph nodes`
medicine:501  Hodgkin `often caused by Epstein-Barr` -> `~40% associated with Epstein-Barr`
medicine:617  `Diabetes mellitus: lack of insulin production` -> `lack of insulin (type 1) or insulin resistance (type 2)`
drugs:34-35  LR+/LR- `should be above/below prevalence, probability of disease` -> `LR+ >10 strong, LR- <0.1 strong; ratio, not probability`
drugs:76  first pass `high for e.g. insulin, diazepam` -> drop diazepam (~100% oral bioavailability); insulin is not oral
drugs:81  `cumulative balance requires ~3x elimination half-time` -> `steady state after ~4-5 half-lives`
drugs:179  `Hashish: marihuana flowers` -> `Hashish: cannabis resin; Marijuana: dried flowers`
drugs:194  `Pyrethroids: products of Chrysanthemum` -> `Pyrethrins: Chrysanthemum; pyrethroids: synthetic analogues`
drugs:214  Quinine `treatment of malaria + lupus + rheumatoid arthritis` -> `malaria (severe), formerly leg cramps`  -- copied from chloroquine line
drugs:255  `Daptomycin: Create holes in cell wall` -> `cell membrane`
drugs:492  Aspirin under Anticoagulant -> move to Antiplatelet (irreversible COX-1 inhibitor)
drugs:695  paracetamol `overdose ~5g` -> `~10g / 150 mg/kg`
drugs:972  `Fomepizole: methanol poisoning (antifreeze, alcohol)` -> `methanol + ethylene glycol (antifreeze)`
drugs:827  `Carbamazepine: antidiuretic` ?  -- anticonvulsant, also trigeminal neuralgia + bipolar
ethology:105  `#Symbiosis` holds Predation -> `#Biological interactions` (symbiosis = long-term close)
ethology:123  `Brood parasitism: raising young of same/another species as own` -> `tricking host into raising own young`
ethology:130  `Hyperparasite: parasite's host is also parasitee` -> `parasite of a parasite`
ethology:175  `Kleiber's law: metabolic rate decreases with size` -> `metabolic rate ∝ mass^3/4 (per kg decreases)`
psychology:85  `Neurofeedback: electrically reinforced` -> `real-time EEG feedback reinforces desired brain states`
food:84-85  `=Plants` holds Fungi -> fungi are not plants (own group)
food:46  `Estragon` -> `Tarragon` (English)
regions:6  Sahara `20% of global deserts` ?  -- ~31% of hot deserts / ~8% incl. polar; check source

## Duplicates / misplaced
genetics: tissues (connective, muscle, nervous), immune system, lymphatic system, hormones, amino acids, steroids -> belong to anatomy/organs/protein
protein: hormones + RAAS (also genetics endocrine), coagulation, metabolism types -> organs / metabolism
life: arthropods, fish, reptiles, snakes, Iguanomorpha vs reptilia `#Iguania` -- same taxa twice, two names
life:212+223 `#Araneomorphae` twice, Salticidae + Thomisidae twice
organs:225+257 Cerebral cortex twice; cell + organs epidermis layers twice; cell + genetics neuron/glia twice
body-animal: `#Head` + `#head`; nictitating membrane 3x; Eye under #Anura/#Aves/#Mammalia scattered
ethology: Apomixis twice (Mating + reproduction); `#Gender` holds only Fecundity
medicine: Coeliac disease twice (300, 605); vitamin/mineral roles in materials vs protein vs genetics
drugs: `#Antiviral` twice, Aciclovir twice; Prostaglandins in protein + drugs; Glucocorticoids twice; Contraceptive twice; Insulin twice
toxin + bacteria: C. botulinum twice; toxin animals vs reptilia snakes
materials + botanics: photosynthesis twice; cell + materials: lipoproteins vs cell membrane lipids
psychology here vs culture/psychology -- same scope split by accident
food: kitchen lists (pasta, cheese, spices) belong to culture/cooking; nutrition part stays

## Gaps (general knowledge)
- definition of life + levels of organization (molecule -> cell -> tissue -> organ -> organism -> population -> ecosystem)
- biomes (tundra, taiga, temperate forest, grassland, desert, savanna, rainforest, ocean zones)
- nutrient cycles (carbon, nitrogen, water), trophic levels, 10% rule, keystone species
- evolution evidence + milestones timeline (LUCA ~4 Ga, oxygenation ~2.4 Ga, eukaryotes ~2 Ga, Cambrian 539 Ma, land plants, mass extinctions 5)
- human evolution (Australopithecus, Homo habilis/erectus/neanderthalensis/sapiens, out of Africa)
- mitosis vs meiosis summary (only proteins of meiosis present), cell membrane (fluid mosaic, transport types)
- fish: Chondrichthyes content (sharks/rays), amphibians beyond 3 lines, invertebrates (molluscs, cnidaria) thin
- plants: photosynthesis C3/C4/CAM, plant hormones (auxin, gibberellin, cytokinin, ethylene, abscisic acid), alternation of generations
- immune system overview at top level (innate vs adaptive) currently buried in genetics
- sleep (stages, circadian rhythm), digestion path (mouth -> anus with times), kidney/nephron, blood groups (ABO, Rh)
- microbiome basics, antibiotic resistance mechanism, vaccination/herd immunity

## Reorganization proposals
small steps first
1. one header scheme for all biology: `#Section` > `=Subsection` > `- item` > `-- subitem`; `--` alone only as group separator
2. delete empty stubs or mark them `?` (≈90 `Term:` lines) -- decide per file
3. merge `sugar` (3 lines) into materials; `arthropoda` (4) + `bugs` (82) into one `insects` file
4. move immune + lymphatic block genetics:133-266 to new `immune`; endocrine block genetics:285-338 + protein hormones to new `hormones`
5. move genetic diseases genetics:340-422 to medicine (or `diseases`); keep inheritance mechanics in genetics
6. move food kitchen lists to culture/cooking; vitamins/minerals from materials to `nutrition`
7. unify life taxon overview vs per-class files: life keeps one line per phylum/class with pointer; detail in class file
larger
8. file layout by level, see review/biology/ (worked example): molecules -> cell -> genetics -> evolution -> organisms -> body -> health -> behaviour/ecology
9. split deep specialist detail (genus lists, signalling cascades, coagulation factors, chemo regimens) from general core; core = what the user would want to recall without lookup
10. psychology: one home (biology/psychology = brain/mind science, culture/psychology = social/practical) or merge

## Errors found during the redo (proposed, not applied; same fixes are in review/biology)
anatomy:43  `extension: bending, increases angle` -> `extension: straightening, increases angle`
cell:36  `porosome` -> mark `?` (contested structure)
organs:289  `B: moderately myelinated, GVA fibers` -> `B: preganglionic autonomic`
life:100  `Hexacorallia: 6-fold symmetry, hard` -> `6-fold, stony corals (hard) + sea anemones (soft)`
life:116,316-318  species counts -> `Chordata ~75k, Amphibia ~9k, Reptilia ~12k, Aves ~11k`; `neck vertebrae (usually 14)` -> `11-25`
life:238  aphid `cornicles to excrete honeydew` -> honeydew from anus; cornicles = defensive secretion
life:303  `3y-30y lifespan` -> drop (weeks to centuries)
life:409  `Gymnophiona: no eyes` -> `reduced eyes`
mammalia:17 / genetics:14  Thylacosmilus is a sparassodont (marsupial relative), not a true marsupial
mammalia:27  `Diprotodontia: 3 toes, 6 upper (in 3 rows)` -> `toes 2 + 3 fused (syndactyly), 2 large lower incisors`
mammalia:40  `tenrecs ... Africa` -> `tenrecs Madagascar, golden moles + otter shrews Africa`
mammalia:62  `Sirenia: 6 cervical vertebrae` -> `manatees 6, dugong 7`
mammalia:367  `Entelodontidae (Oligocene)` -> `(Eocene-Miocene)`
mammalia:466  `Mysticeti: fused neck vertebrae` -> only right whales + bowhead
genetics:57  `Hitchhiker's thumb` listed dominant -> recessive in the classic school list (most of these traits are polygenic)
protein:241 + 621  GULO / urate oxidase `primates` -> GULO lost in haplorhine primates (+ guinea pigs, some bats); urate oxidase lost in apes
protein:650  `Juglone` under terpenes -> naphthoquinone
