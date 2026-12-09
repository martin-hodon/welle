# bio review round 1 -- animal (invertebrates, vertebrates, reptilia, aves, mammalia, animal-body)

Writer corrections in bio_notes_W3.md: all checked and correct (aphid honeydew/cornicles, snakefly prothorax, Polypodiozoa in
Endocnidozoa, Mollusca ~85k, Arthropoda ~1.3M, pelvic fins, amphibians ~9k, caecilian eyes, Tyrannosauroidea, basal Diplodocoidea,
Colubridae, Rauisuchidae, chameleon signaling, Asio/Strix, Rhea, neck 11-25, Hylobatidae, Elasmotherium, Diprotodontia, tenrecs,
manatee 6 / dugong 7, balaenid fused neck, Entelodontidae, Chalicotheriidae, Sivatherium/Eucladoceros, hyena/mongoose families,
pinnipeds in Caniformia, isodont, elephant horizontal replacement). Only quibble: Chordata ~70k is a little low (vertebrates ~73k +
tunicates ~3k) -> `~75k` (vertebrates:2) [fact, minor].

## SYSTEMIC (all six files)
[format] pointer after facts with a second colon (`...: see X`) -> `..., see X`. Lines:
  invertebrates 7, 36, 37, 43, 72, 83, 95, 144, 168, 192, 194, 202, 270, 271 (mid-line `waggle dance: see ethology; dark honey...` -> move pointer last)
  vertebrates 6, 25, 54, 65 (`(pharyngeal jaw: see animal-body)` -> `(pharyngeal jaw, see animal-body)`), 124, 149, 150, 152, 153
  reptilia 3, 30 (`(setae: see animal-body)` -> `(setae, see animal-body)`), 187
  aves 5   |  mammalia 2, 117, 157 (`coronaviruses: see virus)` -> `coronaviruses), see virus`), 161
  animal-body 5, 144, 159
[format] colon inside parentheses `(label: examples)` = second colon on the line (~45 lines, list from `awk` on 2+ colons), e.g.
  invertebrates:94 `(dust mites: allergy; Demodex)` -> `(dust mites -> allergy, Demodex)`; reptilia:126 `(lizard hip: pubis forward)` -> `(lizard hip, pubis forward)`;
  animal-body:163-172 `(insects: tubes to every cell)` -> `(insects, tubes to every cell)`. Use comma or `->` instead.
[format] nested `extinct (Period)` inside parentheses reads badly: mammalia 101 `Castoroides (extinct (Pleistocene), bear-sized)`, 154, 185, 187, 243, 278
  -> `Castoroides (extinct, Pleistocene, bear-sized)`.
[depth] 82 lines >180 chars (inv 7, vert 5, rept 23, aves 15, mamm 30, body 2). Concrete shorter versions below; dropped genera stay in the original files.

## invertebrates
inv:21 `- Hexacorallia: 6-fold symmetry, hard; stony corals (...)` -> `- Hexacorallia: 6-fold symmetry; stony corals (Scleractinia, calcium carbonate reefs, zooxanthellae symbionts, bleaching when expelled), sea anemones (Actiniaria)` -- [fact] "hard" is wrong for anemones (owner copy); also <180
inv:25 -> `- Hydrozoa: mostly colonial polyps; Hydra (freshwater, regeneration), Physalia [Portuguese man o' war] (siphonophore colony, gas float), Turritopsis (medusa -> polyp)` -- [depth] 223 chars
inv:56 `- Ostreidae [Oysters]: pearls (nacre layers around irritant)` -> `- Ostreidae [Oysters]: food; pearls mostly from pearl oysters (Pinctada, Pteriidae) + freshwater mussels, nacre around irritant` -- [fact] true oysters do not make gem pearls
inv:63 -> `Cephalopoda: marine, arms + siphon (jet), beak, closed circulation, 3 hearts, blue blood (hemocyanin), largest invertebrate brain, color change, ink, die after breeding` -- [depth] 225
inv:38 `bdelloids asexual for ~millions of years` -> `bdelloids asexual for ~tens of millions of years` -- [fact, minor]
inv:46 `blood feeders` -> `many blood feeders, others predators` -- [fact, minor]
inv:95 `Parasitiformes [Ticks]` -> `Parasitiformes [Ticks + some mites]: ... (Varroa)` -- [fact, minor] Parasitiformes also holds mesostigmatid mites
inv:119 `Diplostraca [Water fleas]` -> `Cladocera [Water fleas]` -- [fact, minor] Diplostraca also includes clam shrimps (owner name, but Cladocera is the water-flea taxon)
inv:132 -> `=Decapoda: carapace over cephalothorax, 3 pairs maxillipeds + 5 pairs walking legs (pereiopods); abdomen with 5 pairs swimmerets (pleopods) + tail fan` -- [depth] 200; antennae already in Crustacea line
inv:139 -> `- Brachyura [Crabs]: short antennae, abdomen folded under, large 1st pincers, walk sideways; fiddler crab (one giant claw), Japanese spider crab (span ~3.7 m)` -- [depth] 185
inv:143 -> `Insecta: head + thorax + abdomen, 6 legs, 1 pair antennae, 2 compound eyes + 3 ocelli, mostly 2 pairs wings, tracheae, ~1M described (~5.5M estimated)` -- [depth] 191
inv:161 -> `- Caelifera: short antennae, diurnal, chirp leg on wing, ears on abdomen; Acrididae [Grasshoppers] (locusts = swarming phase), Tetrigidae [Groundhoppers] (long pronotum)` -- [depth] 222
inv:230 `Allomyrina [Rhinoceros beetle]` -> `Trypoxylus [Japanese rhinoceros beetle]` -- [fact, minor] outdated genus name
inv:259-261 `=Symphyta / =Apocrita / =Aculeata` at one level -> `=Aculeata (within Apocrita): ...` -- [format] hierarchy reads as 3 siblings
inv:290 `Crinoidea: oldest class` -> drop "oldest class" or mark `?` -- [fact, doubt] Ordovician like asteroids/ophiuroids
inv:297 `graptolites extinct (Ordovician-Silurian, index fossils)` -> `graptolites extinct (Cambrian-Carboniferous), index fossils of Ordovician-Silurian` -- [fact, minor]
inv:158, 174, 237, 242 Zoraptera, Coleorrhyncha, Glaphyridae, Endomychidae -- [depth] cut candidates (owner's, keep only if the owner wants them)
inv:125 + animal-body:134 mantis shrimp 12-16 photoreceptors twice -- [consistency] keep in animal-body, inv:125 `..., see animal-body`

## vertebrates
vert:25 -> `Chondrichthyes: calcified cartilage skeleton, placoid scales, no swim bladder (oily liver), spiral valve gut, urea in blood, claspers, teeth replaced continuously` + `- electroreception (ampullae of Lorenzini), see animal-body` -- [depth] 302 + [format]
vert:34 -> `- Lamniformes [Mackerel sharks]: warm muscles; Carcharodon [Great white] (~6 m), Isurus [Mako] (fastest shark), basking shark (filter feeder), thresher (whip tail)` -- [depth] 181
vert:65 -> `- Anguilliformes [Eels]: no pelvic fins, dorsal + caudal + anal fins fused, leptocephalus larva; European eel spawns in Sargasso Sea; morays (pharyngeal jaw, see animal-body)` -- [depth] 217
vert:69 `no scales` -> `mostly scaleless (armored catfish: bony plates)` -- [fact, minor]
vert:100 Pomacentridae under Eupercaria -> move next to Cichliformes (both Ovalentaria) -- [fact, minor] taxonomy
vert:102 -> `- Lophiiformes [Anglerfish]: first dorsal spine -> lure (illicium), deep-sea lures luminescent (bacteria), dwarf males fuse to females; Lophius [Monkfish] eaten` -- [depth] 185
vert:123 -> `Amphibia / Lissamphibia: ectothermic, moist permeable skin (breathing, mucus + toxin glands), shell-less eggs in water, gilled larva -> metamorphosis -> lungs, ~9k species` -- [depth] 206
vert:74-78 Aulopiformes block (5 lines: tripod fish, lizardfish, lancetfish, sabertooth fish) -- [depth] owner's, but heavier than e.g. perch, which has no line; fold into one line `- Aulopiformes: deep sea + bottom; tripod fish (stands on fin rays), lizardfish, lancetfish`
vert:99 Eupercaria -- [depth, missing] add `- Percidae [Perches]: Perca, Sander [Zander], freshwater` (the group name says perches, no perch is listed)

## reptilia
rept:21 `Plesiosauria: Jurassic-Cretaceous` -> `Late Triassic-Cretaceous` -- [fact, minor]
rept:22 `-- Plesiosauridae: long neck, small head (Elasmosaurus ~70 neck vertebrae)` -> `-- Plesiosauroidea: long neck, small head (Elasmosaurus ~70 neck vertebrae)` -- [fact] Elasmosaurus = Elasmosauridae, not Plesiosauridae
rept:49 -> `- Varanidae [Monitor lizards]: active predators, long neck, forked tongue; Varanus komodoensis [Komodo dragon] (largest lizard ~3 m, venom glands, parthenogenesis, Indonesia)` -- [depth] 183
rept:51 -> `=Serpentes [Snakes]: no limbs (pelvic spurs in boas + pythons), no eyelids (spectacle), no external ears, 200-400 vertebrae, one functional lung, loose jaw, ~4k species` -- [depth] 205
rept:56 `longest snake (~7-10 m)` -> `longest snake (~6-7 m, record ~7.7 m)` -- [fact] 10 m is unverified
rept:62 -> `Colubridae: largest family, mostly not venomous, some rear-fanged (Dispholidus [Boomslang], Africa); Natrix [Grass snake], Lampropeltis [Milk snakes] (coral snake mimics)` -- [depth] 209
rept:72 -> `=Testudines [Turtles]: shell = carapace (fused ribs + vertebrae) + plastron, toothless beak, 8 neck vertebrae, temperature-dependent sex, long-lived, ~360 species` -- [depth] 191; fenestrae already in vertebrates:148
rept:87 -> `Tanysauria: extinct (Triassic), extremely long neck; Tanystropheus (neck ~3x trunk, 13 vertebrae), Dinocephalosaurus (marine, live birth), Macrocnemus` -- [depth] 181
rept:96 `Notosuchia: extinct (Cretaceous)` -> `extinct (mostly Cretaceous, sebecids to Miocene)` -- [fact, minor]
rept:98 -> `Crocodilia: semiaquatic ambush predators, 4-chambered heart, eyes + nostrils on top, temperature-dependent sex, carry hatchlings in mouth, swallow stones, ~27 species` -- [depth] 190
rept:104 -> `Pterosauria: extinct (Triassic-Cretaceous), first flying vertebrates, membrane on elongated 4th finger, hollow bones, fuzz (pycnofibers), bird-line archosaurs, not dinosaurs` -- [depth] 188
rept:131 -> `- Stegosauria: Jurassic-Early Cretaceous, back plates, tail spikes (thagomizer), small head; Stegosaurus (North America), Kentrosaurus (many spikes, Tanzania)` -- [depth] 247 + [fact, minor] Wuerhosaurus is Early Cretaceous
rept:135 `chewing with tooth batteries` -> `chewing cheek teeth, tooth batteries in hadrosaurs` -- [fact] basal ornithopods had no batteries
rept:139 -> `-- Lambeosaurinae: hollow crests (resonating calls); Parasaurolophus (long backward tube), Corythosaurus (helmet), Tsintaosaurus (forward crest, China)` -- [depth] 216
rept:144 -> `-- basal: Psittacosaurus (small, bipedal, tail bristles, Asia), Protoceratops (frill, no horns, Gobi, locked in fight with Velociraptor), Zuniceratops (eye horns + frill)` -- [depth] 215
rept:145 -> `-- Centrosaurinae: long nose horn or boss, short spiked frill; Styracosaurus (4 long frill spikes), Pachyrhinosaurus (flat nose boss), Einiosaurus (forward-curved nose horn)` -- [depth] 377
rept:146 -> `-- Chasmosaurinae: long eye horns + short nose horn, long high frill; Triceratops (solid frill), Torosaurus (frill with holes), Kosmoceratops (forward-curled hornlets)` -- [depth] 354
rept:163 -> `-- Titanosauria: Cretaceous, last + largest sauropods, some armored, mostly Gondwana; Argentinosaurus + Patagotitan (~60-75 t, Argentina), Saltasaurus (small, osteoderms)` -- [depth] 364 + [fact] the "~60-75 t" sat on Dreadnoughtus, now estimated ~30-50 t
rept:170 -> `- Abelisauridae: Cretaceous, Gondwana, short deep skull, tiny arms; Carnotaurus (brow horns, skin impressions, Argentina), Majungasaurus (Madagascar)` -- [depth] 224
rept:172 -> `- Spinosauridae: crocodile-like snout, conical teeth, fish eaters; Spinosaurus (longest theropod ~14 m, sail, semiaquatic, North Africa), Baryonyx (fish scales in stomach, England)` -- [depth] 230
rept:175 -> `- Carcharodontosauridae: Cretaceous giants, blade-like teeth; Giganotosaurus (≈ T. rex size, Argentina), Carcharodontosaurus (Africa), Acrocanthosaurus (tall back spines)` -- [depth] 239
rept:177 -> `- Tyrannosauroidea: early small + mid-sized forms, Jurassic-Cretaceous; Guanlong (head crest), Dilong (small, feathered), Yutyrannus (~9 m, feathered)` -- [depth] 203
rept:178 -> `-- Tyrannosauridae: Late Cretaceous, large head, bone-crushing bite, tiny 2-fingered arms; Tyrannosaurus (~12 m, ~8 t, North America), Tarbosaurus (Asia), Albertosaurus (Canada)` -- [depth] 335
rept:179 -> `- Compsognathidae: small; Compsognathus (chicken-sized, Solnhofen), Sinosauropteryx (first feathered non-avian dinosaur [1996], banded tail color)` -- [depth] 192
rept:180 -> `- Ornithomimosauria [Ostrich dinosaurs]: toothless beak, long legs, fast, omnivores; Gallimimus, Struthiomimus, Deinocheirus (2.4 m arms, hump, duck bill, Mongolia)` -- [depth] 239
rept:182 -> `- Therizinosauria: herbivores, pot belly, huge hand claws (Therizinosaurus ~1 m), feathered (Beipiaosaurus)` -- [depth] 184
rept:183 -> `- Oviraptorosauria: toothless beak, crests, brooded nests like birds (Oviraptor "egg thief" = misnomer); Citipati (fossil on nest), Caudipteryx (tail fan), Gigantoraptor (~8 m)` -- [depth] 264
rept:185 -> `-- Dromaeosauridae [Raptors]: sickle claw on 2nd toe, feathered; Velociraptor (turkey-sized, quill knobs), Deinonychus (dinosaur renaissance [1969]), Microraptor (4 wings)` -- [depth] 343
rept:184-187 Paraves -- [depth, missing] add `-- Troodontidae: large brain + eyes, slender, sickle claw smaller (Troodon, Mei: sleeping bird-like pose)`; the one general-knowledge raptor group absent

## aves
aves:2 -> `Aves [Birds]: feathers, toothless beak, hollow bones, air sacs (one-way airflow), keeled breastbone, wishbone (furcula), 4-chambered heart, ~40-42 °C, ~11k species` + `- reproduction: hard-shelled eggs, ZW sex chromosomes (female ZW)` -- [depth] 266
aves:34 `Branta [Black geese]: ... North America (Canada goose)` -> `northern hemisphere (Canada goose, barnacle goose, brant)` -- [fact, minor]
aves:61 -> `Phoenicopteriformes [Flamingos]: pink from carotenoids in food, long S-neck (19 vertebrae) + legs, bent bill filters upside down, social, salt + soda lakes` -- [depth] 183
aves:99 `Apodiformes: tiny feet (cannot perch on ground)` -> `Apodiformes: tiny weak feet (swifts cling, cannot walk)` -- [fact, minor] "perch on ground" is contradictory; hummingbirds perch
aves:100 -> `- Apodidae [Swifts]: fast fliers, catch insects in air, common swift airborne ~10 months (sleeps in flight); swiftlets (echolocation, saliva nests -> bird's nest soup)` -- [depth] 184
aves:101 -> `- Trochilidae [Hummingbirds]: nectar, hover + fly backwards, ~50-80 wingbeats/s, highest metabolism, night torpor, America; Mellisuga [Bee hummingbird] smallest bird (~2 g, Cuba)` -- [depth] 216
aves:137 -> `- Cathartidae [New World vultures]: scavengers, bald head, smell carrion, America; Sarcoramphus [King vulture] (colorful head), Vultur [Andean condor] (white collar)` -- [depth] 202
aves:141 -> `-- vultures: Gyps (bare head + neck), Gypaetus [Bearded vulture] (eats bones), Neophron [Egyptian vulture] (cracks eggs with stones)` -- [depth] 195
aves:142 -> `-- eagles: Aquila (brown, large nest), Harpia [Harpy eagle] (huge talons, sloth + monkey hunter, Latin America), Pithecophaga [Philippine eagle] (shaggy crest)` -- [depth] 255
aves:146 `Teratornithidae: extinct (Pleistocene), huge soaring scavengers` -> `extinct (Miocene-Pleistocene), huge soaring scavengers, Argentavis (~7 m span, largest flying bird)` -- [fact, minor] range + iconic genus
aves:147 -> `Strigiformes [Owls]: nocturnal ambush predators, silent flight (comb-edged feathers), forward tube eyes, head turns ~270°, facial disc + asymmetric ears, regurgitate pellets` -- [depth] 252
aves:162 -> `- Alcedinidae [Kingfishers]: long bill, plunge for fish; Alcedo (blue + orange), Ceryle (black-and-white, hovers), Dacelo [Kookaburra] (laughing call, Australia)` -- [depth] 182
aves:165 -> `- Picidae [Woodpeckers]: chisel beak, long tongue wrapped around skull, stiff tail as prop, excavate nests, drum, absent from Australia + NZ + Madagascar` -- [depth] 193 + [fact, minor] range
aves:177 -> `- Cacatuidae [Cockatoos]: erectile crest, Australasia; Nymphicus [Cockatiel] (gray, orange cheek), Cacatua (white), Probosciger [Palm cockatoo] (black, drums with stick)` -- [depth] 222
aves:178 -> `- Psittaculidae: Old World; Agapornis [Lovebirds] (Africa), Melopsittacus [Budgie] (Australia), Psittrichas [Pesquet's parrot] (black + red, bare face, New Guinea)` -- [depth] 235
aves:179 -> `- Psittacidae: America + Africa; Psittacus [Gray parrot] (best talker, Africa), Amazona (green), Ara [Macaws] (long tail, clay licks), Anodorhynchus [Hyacinth macaw]` -- [depth] 264
aves:196 -> `- Corvidae: social, intelligent (tools, caching, planning); Corvus [Crows + ravens] (hook tools in New Caledonia), Pica [Magpies] (mirror test), Garrulus [Jay] (buries acorns)` -- [depth] 339
aves:208 -> `- Fringillidae [Finches]: short thick seed bill; Loxia [Crossbills] (crossed tips open cones), Serinus [Canaries] (domesticated); Hawaiian honeycreepers (adaptive radiation)` -- [depth] 344

## mammalia
mamm:16 -> `- by lifestyle: Thrinaxodon (burrowing), Cynognathus (carnivore), Diademodon (omnivore), Massetognathus (herbivore), Procynosuchus (semiaquatic)` -- [depth] 187
mamm:17 `=Mammaliaformes: Jurassic` -> `Late Triassic-Jurassic` -- [fact, minor] Morganucodon is Late Triassic
mamm:23 -> `Mammalia: hair, milk (mammary glands), 3 middle ear bones, dentary-only lower jaw, diaphragm, 4-chambered heart, enucleate red blood cells, neocortex, endothermic, ~6.5k species` -- [depth] 192
mamm:59 `Macropus [Red + gray kangaroos]` -> `Osphranter [Red kangaroo], Macropus [Gray kangaroos]` -- [fact, minor] red kangaroo moved [2019]
mamm:70 -> `- Folivora [Sloths]: long curved claws, hang in trees, algae in fur, descend weekly to defecate, 5-10 neck vertebrae; Bradypus (3-toed), Choloepus (2-toed)` -- [depth] 204
mamm:76 `closest living relatives of elephants` -> `close relatives of elephants (Paenungulata: hyraxes + sirenians + elephants)` -- [fact] sirenians are the closest (Tethytheria)
mamm:81 -> `Proboscidea [Elephants]: largest land animals, trunk (nose + upper lip), tusks = incisors, ears for cooling, 6 molar sets from back, 22-month pregnancy, matriarchal herds` -- [depth] 190
mamm:82 -> `- early, no or short trunk: Moeritherium (pig-like, semiaquatic, Eocene), Phiomia (Oligocene, small trunk + tusks)` -- [depth] 227
mamm:95 -> `- Leporidae: long ears (cooling), long hind legs; Oryctolagus [Rabbit] (burrows, young naked + blind) <> Lepus [Hares] (no burrows, young furred + open eyes)` -- [depth] 235
mamm:98 -> `-- Sciuridae [Squirrels]: Sciurus (tree squirrel, ear tufts in winter), Pteromys (flying squirrels), Marmota [Marmots] (hibernation), Cynomys [Prairie dogs] (colonies, alarm calls)` -- [depth] 264
mamm:101 -> `-- Castoridae: Castor [Beaver] (semiaquatic, flat scaly tail, dams + lodges, Europe + North America), Castoroides (extinct, Pleistocene, bear-sized)` -- [depth] 236 + [format]
mamm:108 -> `-- smaller families: Chinchillidae (dense fur, Andes), Dasyproctidae [Agoutis], Cuniculidae [Pacas] (spotted), Octodontidae [Degus]` -- [depth] 211
mamm:109 -> `-- Bathyergidae [Mole rats]: Heterocephalus [Naked mole-rat] (eusocial with queen, cancer + hypoxia resistant, acid-insensitive skin, ~30+ years, East Africa)` -- [depth] 191
mamm:142 -> `-- Cercopithecinae: cheek pouches, omnivores; Papio [Baboons] (ground troops), Mandrillus [Mandrill] (colorful face), Macaca [Macaques] (widest range, snow monkeys in Japan)` -- [depth] 484
mamm:143 -> `-- Colobinae: leaf eaters, chambered stomach, arboreal; Colobus (black + white, Africa), Nasalis [Proboscis monkey] (large nose, Borneo), Semnopithecus [Langurs] (India)` -- [depth] 320
mamm:144 -> `- Hylobatidae [Gibbons]: long arms, no tail, brachiation, duet songs, monogamous, SE Asia; Symphalangus [Siamang] (throat sac), Hoolock (white brows)` -- [depth] 237
mamm:156 -> `- Talpidae [Moles]: subterranean, spade-like forelimbs, tiny eyes; Talpa (Europe), Condylura [Star-nosed mole] (22 touch rays, fastest forager)` -- [depth] 185
mamm:157 -> `Chiroptera [Bats]: wing membrane between long fingers, only flying mammals, nocturnal, ~1.4k species (~20% of mammals), virus reservoirs (rabies, Nipah, coronaviruses), see virus` -- [depth] 202 + [format]
mamm:160 `Africa + South Asia` -> `Africa + South + SE Asia` -- [fact, minor] (same for leopard mamm:209 -> `Africa + Asia`)
mamm:167 -> `Litopterna: Thoatherium (one toe ≈ horse, convergence), Macrauchenia (camel-like, 3 toes, short trunk ?, Pleistocene)` -- [depth] 213
mamm:168 -> `Notoungulata: ever-growing high-crowned teeth; Toxodon (Pliocene-Pleistocene, hippo-like, large), Hegetotheriidae (rabbit-like), Mesotheriidae (rodent-like, burrowing)` -- [depth] 285 + [fact] Toxodon is Pliocene-Pleistocene (Miocene-Pleistocene is the family, owner's)
mamm:196 -> `-- badgers (short tail, burrows, nocturnal): Meles (Europe, striped head, setts), Mellivora [Honey badger] (white back, loose tough skin, fearless, Africa + South Asia)` -- [depth] 252
mamm:197 -> `-- otters (webbed feet, dense fur): Lutra (Eurasia), Enhydra [Sea otter] (densest fur, stone tools, North Pacific), Pteronura [Giant otter] (Amazon)` -- [depth] 181
mamm:200 -> `-- Mustela [Weasels + stoats + ferret]: small, brown above + white below, stoat white in winter (ermine); Neogale [Mink] (American mink invasive in Europe)` -- [depth] 181
mamm:201 -> `- Procyonidae: America; Procyon [Raccoon] (ringed tail, eye mask, urban), Nasua [Coati] (long snout, day active), Potos [Kinkajou] (prehensile tail, nocturnal)` -- [depth] 259 + [fact] olingos (Bassaricyon) have no prehensile tail (owner had it only on Potos)
mamm:225 -> `Herpestidae [Mongooses]: resistant to snake venom, long tail; Herpestes, Suricata [Meerkat] (sentinels, southern Africa), Mungos [Banded mongoose] (social)` -- [depth] 184
mamm:231 -> `Chalicotheriidae: extinct (Eocene-Pleistocene), claws instead of hooves, knuckle-walking; Chalicotherium (long forelimbs, gorilla-like), Moropus (horse-like)` -- [depth] 230
mamm:235 -> `- line: Eohippus (Eocene, 4 front toes) -> Mesohippus (Oligocene, 3 toes) -> Merychippus (Miocene, grazer) -> Pliohippus (1 toe) -> Equus; Hipparion = 3-toed side branch` -- [fact] Hipparion/Hippotherium are a side branch, not Equus ancestors; + [depth] 251
mamm:252 vs animal-body:72 camels -- [consistency] mammalia says padded feet not hooves (correct), animal-body lists camels under cloven hoof -> drop camels there
mamm:262 -> `- Giraffidae: ossicones; Giraffa [Giraffe] (tallest ~5.5 m, 7 neck vertebrae), Okapia [Okapi] (forest, striped legs, Congo [1901]); Sivatherium (extinct, Pleistocene, moose-like)` -- [depth] 296
mamm:274 -> `-- gazelles: Gazella, Antidorcas [Springbok] (pronking), Litocranius [Gerenuk] (browses on hind legs), Saiga (bulbous nose, steppes), Madoqua [Dik-dik] (tiny)` -- [depth] 197
mamm:277 -> `-- Caprinae: rectangular pupils, mountains; Ovis [Sheep], Capra [Goats + ibex], Rupicapra [Chamois], Ovibos [Muskox] (Arctic, defensive circle)` -- [depth] 228
mamm:278 -> `-- Bovinae: Bos [Cattle + yak] (aurochs extinct [1627]), Syncerus [African buffalo], Tragelaphus [Kudu], Taurotragus [Eland] (largest antelope), Pseudoryx [Saola] ([1992])` -- [depth] 366
mamm:280 -> `- Hippopotamidae: semiaquatic, 4 toes, huge tusks, red skin secretion (sunscreen), spread feces with tail; Hippopotamus (Africa), Choeropsis [Pygmy hippo] (West African forest)` -- [depth] 219
mamm:302 -> `Balaenopteridae [Rorquals]: throat pleats, lunge feeding; Balaenoptera musculus [Blue whale] (largest animal ever, ~30 m, ~150 t), Megaptera [Humpback] (songs, bubble nets)` -- [depth] 208
mamm:91, 151 `#Euarchontoglires`, `#Laurasiatheria` have no defining line (Xenarthra/Afrotheria groups do) -- [consistency] add `Laurasiatheria: northern (Laurasian) origin, by DNA` etc.

## animal-body
body:7 -> `Skeleton types: hydrostatic (fluid, worms + cnidaria) -> exoskeleton (chitin, molting, arthropods) -> endoskeleton (bone + cartilage, vertebrates; calcite, echinoderms)` -- [depth] 189 + [format]
body:44 `=Fish scales: dermal bone origin` -> `=Fish scales: dermal origin` -- [fact, minor] placoid scales are dentine + enamel, not bone
body:60 `Pangolin scales: fused keratin hairs ≈ scales` -> `Pangolin scales: keratin scales (not fused hairs)` -- [fact] "agglutinated hair" is an old myth
body:72 `cloven hoof (deer, cattle, pigs, camels)` -> `cloven hoof (deer, cattle, pigs); camels: padded feet + nails` -- [fact] + [consistency] with mammalia:252
body:96 `Polyphyodont: ...; elephants (6 molar sets moving forward)` -> `...; elephants + manatees: horizontal replacement (not true polyphyodonty)` -- [consistency] with writer's own correction
body:104-107 Tooth wear (attrition, abrasion, erosion) -- [consistency] human dental topic, belongs to anatomy/organs, not comparative morphology
body:128 -> `Pupil shape: vertical slit (ambush predators, cats, vipers) <> horizontal (grazers, wide view, goats, horses) <> round (pursuit predators, humans) <> W (cuttlefish)` -- [depth] 204 + [format]
body:134 mantis shrimp -- [consistency] duplicate of invertebrates:125 (keep here)
body:140 electric eel 600-860 V also vertebrates:70 -- [consistency] keep the number in one place
body:151 `Osmeterium: in Papilionidae, defensive organ in larvae, ...` -> `Osmeterium: forked defensive gland of swallowtail larvae (Papilionidae), everted when threatened, emits odor` -- [format] term definition first
body:163 Breathing `->` chain implies sequence (tracheae -> book lungs -> lungs) -- [format] use `,` or `<>`, not `->`

## LOSS
No important owner fact lost without pointer. Dropped genus lists (dinosaurs, pterosaurs, centrosaurines, Pyrotheria, Hegetotheriidae, ...)
remain in the originals; the proposed shortenings above drop further genera on purpose (brief). Owner's arthropoda ant lines,
bugs beetle skeleton, body-animal + anatomy dentition/toes/jaw all present.

VERDICT: 33 fact (12 clear, 21 minor), 88 other
