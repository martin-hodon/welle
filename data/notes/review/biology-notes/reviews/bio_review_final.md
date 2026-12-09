# bio final cross-file review -- review/biology/ (34 files + README), 2026-10-19
format: fileA:line <> fileB:line  issue -> proposed fix ; ranked by importance (A facts > B pointers > C duplicates > D conventions > E README)
no file was edited

## A. Same fact, different values (errors a reader would notice)
A1 organs:190 <> bacteria:24 <> cell:192  gut/body bacteria ~40T (organs) vs ~38T (bacteria, cell); organs also repeats the bacteria facts (≈ body cells, ~0.2 kg, SCFA, vitamin K) -> organs:190 = "Gut microbiome: mostly colon, see bacteria" (or at least ~38T)
A2 chemistry:36 <> organs:178 <> metabolism:30  stomach pH ~1.5-3.5 (chemistry) vs HCl pH 1-2 (organs); pepsin optimum ~2 -> one value set, e.g. organs "HCl (gastric pH ~1.5-3.5)" or chemistry "stomach ~1-3"
A3 genetics:27 <> mammalia:144  human-chimp DNA ~98.8% vs ~98.7% -> use ~98.8% in mammalia (or drop number there, see genetics)
A4 invertebrates:68 <> ethology:166  largest eyes: colossal squid (invertebrates) vs giant squid (ethology) -> ethology "Largest eyes: colossal + giant squid (~27 cm, spotting sperm whales)"
A5 ethology:163 <> animal-body:128 <> mammalia:136  trichromacy "primates" (ethology) vs "Old World primates + howler monkeys" (animal-body, mammalia Catarrhini); monochromacy "whales, dolphins, sharks" vs "whales, seals, xenarthrans" -> keep the animal-body set, ethology line becomes pointer (see C5)
A6 virus:12 <> genetics:25  endogenous retroviruses ~8% vs ~8-10% of genome -> one value (~8%)
A7 organs:200 <> development:129  liver regrows "from ~25% of mass" vs "up to ~70% removed" (= ~30% left) -> align, e.g. both "~70-75% removable"
A8 development:46 <> organs:236  spermatogenesis ~70 days vs ~2.5 months per cycle -> same unit (~70 days) in both
A9 ethology:13 <> aves:198  magpie mirror test marked "?" in ethology, stated as fact in aves -> add "?" in aves (contested replications)
A10 life:109 <> evolution:119  hominin split ~7 Ma vs ~7-6 Ma -> "~7-6 Ma" in both (cosmetic)

## B. Pointers: missing target entry, circular, chains
B1 immune:94 -> medicine  procalcitonin not in medicine (decision: medicine is its home) -> medicine:27 "- inflammation: CRP, procalcitonin (bacterial infection), leukocytes"
B2 medicine:137 -> genetics:217  antisense therapy not in genetics (decision: gene therapy + antisense home = genetics) -> genetics:217 add "antisense oligonucleotides block mRNA (SMA nusinersen)", medicine:137 = "Gene therapy + antisense therapy: see genetics" (keep ADA-SCID [1990] in one place)
B3 invertebrates:144 -> ethology  "pollination" absent in ethology -> drop "pollination" or point it to plants (#Physiology Pollination)
B4 evolution:44 <> ethology:52  Signaling theory: same content in both, each points to the other (circular) -> evolution keeps entry; ethology:52 = "Signaling theory: see evolution"
B5 symptoms:2 <> medicine:3  Symptom <> Sign: symptoms points to medicine, medicine points back to symptoms (circular; medicine has no entry) -> symptoms:2 drop ", see medicine"
B6 symptoms:115 <> diseases:245  tissue progression (symptoms) and malignant progression (diseases) point at each other -> one chain line in diseases #Cancer (hyperplasia -> metaplasia -> dysplasia -> carcinoma in situ -> invasion -> metastasis), symptoms pointer only
B7 chemistry:90 -> hormones:11 -> immune:80  eicosanoids pointer chain -> chemistry:90 "see immune"
B8 chemistry:155 -> diseases:17 -> virus:30  prion chain; BSE/CJD/kuru list repeated 3x (+ life:5) -> chemistry:155 "see virus"; diseases:17 keep only the human-disease line without repeating the agent list
B9 chemistry:20 -> toxins:9 -> nutrition:136  heavy metals: toxins only re-points -> chemistry:20 "see nutrition"
B10 development:8 -> plant-body:222 -> plants:280  vegetative propagation in 3 files, chain of 2 hops -> pick one home (plant-body = morphology of runners/bulbs) and point development + plants there directly
B11 plants:244 -> bacteria:54 -> plant-body:34  Rhizobium/nitrogen fixation ping-pong (+ metabolism:145 -> ecology:96, see C7) -> plants:244 and bacteria:54 point to the one diazotroph home
B12 vertebrates:26, vertebrates:42 -> animal-body  electroreception/electric rays pointed to animal-body; decision says ethology is home -> "see ethology" (after C4)
B13 hormones:43 <> nervous:121 <> nervous:166  melatonin: hormones points to nervous, nervous pineal points to hormones, nervous:166 repeats facts -> hormones home (decision "hormones list: hormones"); nervous:166 "- Melatonin: rises in darkness, see hormones"
B14 hormones:55 -> immune  Thymosin not mentioned in immune -> drop pointer or "see immune #Lymphatic system"
B15 development:63 -> diseases  Swyer / disorders of sex development not in diseases (only Turner, Klinefelter) -> add one-liner to diseases #Chromosomal or drop "Swyer"
B16 toxins:83  "#Animals: ... taxa see invertebrates + reptilia" but fish, amphibians, platypus live in vertebrates + mammalia; "+" separator unlike "see a, b" elsewhere -> "taxa see invertebrates, vertebrates, reptilia, mammalia"
B17 genetics:15, genetics:153  "see genetics #Epigenetics" = own file -> "see #Epigenetics" (decision: inside-file pointer)
B18 medicine:210 <> drugs:33 ; toxins:33 <> drugs:298  mutual group-level pointers (content differs, acceptable) -> make the split explicit: drugs:33 "phases, see medicine", medicine:210 "patents, see drugs"; same for antidotes (low)

## C. Duplicated content against one-home decisions
C1 reptilia:58-67 <> toxins:102-113 <> animal-body:155  snake venom facts 2-3x (fang types, king cobra ~5.5 m eats snakes, inland taipan most toxic, spitting cobras); decision: reptilia one-word "venomous, see toxins" -> reptilia keeps non-venom traits only; fang types in one file (animal-body:155 or toxins), the other points
C2 invertebrates:27, :52, :67, :101, :112 <> toxins:85-94  box jellyfish "strongest venom", Conus conotoxins + ziconotide, blue-ringed octopus tetrodotoxin, black widow, recluse necrotic bite duplicated -> invertebrates "venomous, see toxins"
C3 vertebrates:102-103, :127, :131 <> toxins:96-100  stonefish "most venomous fish", lionfish invasive, pufferfish tetrodotoxin/fugu, Phyllobates batrachotoxin, bufotoxin duplicated -> vertebrates "venomous/poisonous, see toxins"
C4 animal-body:135-136 <> ethology:182-186  ampullae of Lorenzini + electric organs (eel ~600-860 V) in animal-body, electroreception + electric organ again in ethology; decision: ethology home, animal-body pointer only -> move voltages/examples to ethology, animal-body:135-136 -> one pointer line
C5 animal-body:140 <> ethology:174  echolocation: the pointing file (animal-body: melon, microbat larynx + ears, oilbird + swiftlets) is richer than the target (ethology: "bats, dolphins, toothed whales") -> move details into ethology:174, animal-body:140 = "Echolocation: see ethology" (or reverse the home)
C6 development:31, :33-34, :37-38, :114-118 <> ethology:36, :38-41, :47, :147-150  r/K (twice), fecundity (two definitions), sexual bimaturism (verbatim), adenotrophic viviparity, molting (apolysis -> ecdysis, coat change) duplicated -> development home (decision covers semelparity etc.), ethology pointers; ecology:28 "r/K selection: see development"
C7 metabolism:145 <> bacteria:17 <> ecology:96  diazotroph defined 3x with same organisms -> one home (metabolism #Nitrogen fixation), bacteria + ecology "Diazotroph: see metabolism"
C8 chemistry:11-12 <> nutrition:92-93  macromineral + trace-element lists identical; decision: minerals = nutrition, chemistry pointer -> chemistry keeps only "Organic: O, C, H, N, S, P" + "minerals: see nutrition"
C9 chemistry:46-55, :59, :63-66 <> nutrition:15-22, :27, :30-35  sucrose/lactose/maltose/trehalose/starch/glycogen, FODMAP (near verbatim), saturated/unsaturated/trans/essential fatty acids defined in both -> chemistry = structure, nutrition = diet only; drop the repeated definition lines from nutrition (FODMAP: keep in nutrition, chemistry pointer)
C10 cell:184-191 <> anatomy:50-58  four basic tissue types defined twice (also "four" vs "4") -> one home (anatomy has the richer human set), cell:185 "=Tissues: see anatomy"; update README layout (E3)
C11 chemistry:124-126 <> hormones:10, :84 <> nutrition:46  tryptophan -> serotonin -> melatonin and phenylalanine -> ... -> adrenaline chains in 3 files -> chemistry #Derivatives home, others pointer
C12 cell:126-127 <> diseases:243-244  oncogene + tumor suppressor defined in both ("RB" vs "RB1") -> cell home, diseases pointer; RB1 everywhere
C13 genetics:161-165 <> diseases:201, :209, :220  inheritance-mode definitions + example diseases repeated (decision: genetic diseases = diseases) -> genetics keeps modes without disease lists (or diseases group lines drop the definitions)
C14 evolution:81 <> ecology:12  Endemism same facts, evolution then points to ecology -> evolution "Endemism: see ecology"
C15 toxins:7-8 <> ecology:72  biomagnification (DDT thin raptor eggshells, mercury in tuna) twice -> one home (toxins), ecology pointer
C16 metabolism:5 <> ecology:167  Kleiber mass^3/4 with facts in both -> one home, other pointer
C17 nutrition:28 <> diseases:114 (<> evolution:141)  lactose intolerance full entry twice -> diseases keeps disease line, nutrition "see diseases, evolution"
C18 chemistry:75 <> immune:84  PAF duplicate -> immune home, chemistry drop or pointer
C19 chemistry:189 <> nervous:163 ; chemistry:86 <> nervous:233 (<> bacteria:189)  adenosine sleep pressure + caffeine, geosmin "detected at extremely low traces" duplicated -> nervous home for both sensory/sleep facts, chemistry pointer
C20 life:69-72 <> development:87 <> invertebrates:6  blastopore -> mouth/anus stated 3x -> life home, invertebrates:6 pointer
C21 metabolism:4 <> nutrition:3 <> toxins:2  nutrient <> poison <> xenobiotic + Paracelsus 3x -> one home (nutrition), others pointer
C22 chemistry:185-187 <> animal-body:168  nitrogen waste by animal group twice -> one home (animal-body), chemistry keeps molecule facts only
C23 cell:210 <> hormones:6 ; cell:204 <> organs:113 ; nervous:201 <> diseases:223  neuroendocrine cells, megakaryocyte, red-green color blindness ~8% duplicated (minor) -> one home each

## D. Inconsistent conventions across files
D1 first lines / intro section name: #Overview (diseases, hormones, immune, nervous), #Basics (ecology, ethology, nutrition), #General (organs), #Terms (anatomy, animal-body, symptoms), #Biomolecules / #Reproduction / #DNA + genome / #Pharmacology / #Learning, vs "#Topic: definition" (bacteria, cell, fungi, virus, toxins ...) and "#Taxon: order basal -> derived" (aves, reptilia ...) -> pick one intro name (e.g. #Basics) for files that start with a general section; keep "#Topic: definition" style otherwise
D2 big numbers: "million/billion" words (nervous:8, :103, :199, :200; organs:149, :216, :247, :251; aves:50) and plain 10000/70000 (diseases:282, ethology:115, drugs:223) vs M/B/T/k elsewhere (~86B, ~1.5B, ~600k) -> M/B/k everywhere
D3 time ago: ka/Ma (life, evolution) vs "~10k years ago" (mammalia:174, :214), "~4200 years ago" (mammalia:232), "~4000 years ago" (mammalia:82), "~1000 years ago" (aves:17) -> ka
D4 Nobel: "[Nobel 1973]" (ethology:2), "[Nobel 2015]" (drugs:270, :275), "(Nobel [2015])" (parasites:40), "Nobel [2017]" (nervous:165) -> one form, e.g. "Nobel [2015]"
D5 bracket content: short ranges [1838-39] (cell:2), [1930s-40s] (evolution:6) vs full [1347-1351]; non-year content [1940s, maize] (genetics:116), [1978/1982] (genetics:197), [399 BC] (toxins:71), [2020s] (drugs:184) -> full years only, extra words outside brackets
D6 arrow spacing: axis labels "top->bottom", "outer->inner", "front->back" unspaced (anatomy:94,111,135,156,183; nervous:52,65,72,96,136,184,214; organs:12,83,140,163; immune:3,106; hormones:77; nutrition:37) vs " -> " everywhere else (even hormones:23) -> spaced
D7 multiplier: × (drugs:222-223, psychology:103) vs x (animal-body:82, nervous:217, :223, reptilia:87, organs:230) -> ×
D8 Greek vs spelled: β-lactamase (bacteria:36) vs beta-lactamase (drugs:131-132); β-carotene (chemistry:88, genetics:216) vs beta-carotene (nutrition:79, :161); α/β/δ cells (cell:210) vs alpha/beta cells (hormones:6, :71, :74; diseases:141; drugs:60); "Beta oxidation" (metabolism:122) next to β-hydroxybutyrate -> Greek letters
D9 eponyms: Wilson disease (genetics:163) vs Wilson's disease (nutrition:119, diseases:215, drugs:305); Graves (hormones:49) vs Graves' disease (immune:126, diseases:146); Hashimoto (hormones:49, immune:130) vs Hashimoto's thyroiditis; Huntington (genetics:111, :162) vs Huntington's disease; Alzheimer (diseases:7) vs Alzheimer's -> one style (possessive as in diseases)
D10 ethology:21 "naked mole rat" <> mammalia:105, development:136 "naked mole-rat" -> naked mole-rat
D11 karyotype: Turner "X0" (genetics:114, development:63) vs "45,X" (diseases:230); "XXY" vs "47,XXY" -> one notation
D12 common names for the same genus differ: toxins Naja [Cobra], Dendroaspis [Mamba], Oxyuranus [Taipan], Crotalus [Rattlesnake], Latrodectus [Widow], Loxosceles [Recluse], Heloderma [Gila monster], Bufo [Toads] vs reptilia/invertebrates/vertebrates [Cobras], [Mambas], [Taipans], [Rattlesnakes], [Black widow], [Recluse spiders], [Gila monster + beaded lizard], Bufonidae [True toads]; Conus vs Conidae [Cone snails]; Triatoma vs Triatominae [Kissing bugs] -> same rank + same name (genus = plural)
D13 metabolism:68 ADH = alcohol dehydrogenase <> hormones:28, organs:221 ADH = antidiuretic hormone -> drop the abbreviation for the enzyme
D14 cell:124 "p53 (TP53)"  gene symbol in parentheses outside genetics (decision) -> "p53:"
D15 genetics:157 heritability "~0.8" <> psychology:120 "~50-80%" -> one notation
D16 animal-body:115 "Reichert–Gaupp" en dash vs hyphen in all other eponym pairs (Miller-Urey, Michaelis-Menten) -> hyphen
D17 facet labels beyond spec: pathogens with `- treatment:` (virus:154, bacteria:92, :122, :174, :183, protista:53) and ad hoc `- effects:` `- use:` (bacteria:52-53), `- history:` (bacteria:86), `- infects:` `- stages:` (virus:152-153), `- pandemics:` (virus:119), `- vaccine:` `- protection:` (protista:54-55), `- cycle:` (parasites:30); nutrition `- source:` `- deficit:` -> list the allowed extra facets in README format (or fold into parent line)
D18 cell:185 "four basic types" <> anatomy:50 "4 basic types" (fold into C10)

## E. README.md accuracy
E1 README:30  symbol list omits ≈ (used in 28 lines), × and ∝ -> add "≈ similar, × times"
E2 README:52  "kept 2-4 iconic genera per group" not true for reptilia (pterosaurs 105-121 ~16 genera, ankylosaurids 134 five), invertebrates (scarabs 226-234 eight), mammalia:8 -> "a few iconic genera per group"
E3 README:12 <> README:21  tissues listed under cell, but anatomy also has #Tissues + #Body organization (C10) -> after C10 move "tissues" to the anatomy line (or vice versa)
E4 README:54  "1-4 representatives per class" -> SSRI 5 (drugs:242), H1 1st gen 5 (drugs:289) -> "~1-5"
E5 README:32  facet line lacks nutrition `- source:` `- deficit:` and drug-class form `=Class: mechanism` -> add (see D17)
E6 README:29  "`[year]` for discoveries/events" vs non-year brackets in files (D5) -> fix files, README stays
E7 README:11-12  cell line omits cell signaling (receptors + messengers), metabolism line omits energy sensors (AMPK, mTOR) -> add (minor)
checked OK: all 34 files listed in README layout; 142 spelling fixes + report sections exist (report/biology.md:32, :51, :184); biology-notes/bio_notes_W1-5.md, bio_spec.md, bio_decisions.md exist (spec/decisions identical to scratchpad); EEG bands identical (nervous:160, pointers psychology:124, medicine:48); blood pressure ≥140/90 consistent (organs:80, diseases:61); no blank-line, double-colon, British-spelling or facet-order errors; every pointer targets an existing file

count: A 10, B 18, C 23, D 18, E 7 = 76 findings
