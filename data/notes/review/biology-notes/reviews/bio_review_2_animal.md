# bio review round 2 -- animal (invertebrates, vertebrates, reptilia, aves, mammalia, animal-body)

## Round 1 verification
- All round-1 findings in bio_notes_W3.md "round 1 changes" landed, checked line by line: pointers `, see X` (no `: see` mid-line, no `; see`, no `(see`),
  no colon inside parentheses, no nested `extinct (Period)`, Hexacorallia, oysters/Pinctada, bdelloids, leeches, Parasitiformes + Varroa, Cladocera,
  Trypoxylus, Aculeata under Apocrita, Crinoidea, graptolites, Chordata ~75k, catfish, Percidae, damselfish in Ovalentaria, Plesiosauria Late Triassic,
  Plesiosauroidea/Elasmosaurus, python ~6-7 m, Notosuchia, hadrosaur batteries, Stegosauria, Argentinosaurus + Patagotitan, Troodontidae, Branta,
  Apodiformes, Teratornithidae, Picidae range, Osphranter, Paenungulata/sirenians, Toxodon, Bassaricyon dropped, Dinohippus + Hipparion side branch,
  Euarchontoglires + Laurasiatheria lines, fish scales dermal, pangolin scales, camels padded, elephant + manatee horizontal, osmeterium, breathing commas.
- Mechanical (all six files): 0 lines >180, 0 lines with >1 colon, 0 blank lines before `=`, 0 `; see` / `(see`, 0 `##`, brackets only `[Common name]`/`[year]`
  except mammalia:290. American spelling clean. No empty stubs.
- bio_pending [W3] mammalia:17 Mammaliaformes Late Triassic-Jurassic: done, consistent with life:105.
- Decision ecto/endo/homeo/poikilotherm: present in animal-body:6, ecology:168 points there. Content issue below.
- Decision venoms + parasites one-liners: done (reptilia 5/58/63, invertebrates 8/9/36/37/46/95/168/176/177/192/194).
- Lengths: invertebrates 299, vertebrates 152, reptilia 188, aves 212, mammalia 305, animal-body 170.

## invertebrates
inv:83 `Hexapoda / Insecta: 6 legs, 1 pair antennae, see #Insects` -> `Hexapoda: 6 legs, 1 pair antennae; Insecta + springtails (Collembola) + 2 tiny soil orders, see #Insects` -- [fact, minor] Hexapoda is not a synonym of Insecta
inv:146 (before =Apterygota) add `Collembola [Springtails]: non-insect hexapods, jump with tail fork (furcula), soil, among most abundant land animals` -- [depth] general-knowledge gap, pairs with inv:83
inv:271 `- Apidae [Bees]: pollinators, branched hairs, pollen basket, see animal-body` -> `- Apidae: largest bee family, pollinators, branched hairs; corbiculate bees with pollen basket (Apis, Bombus, Melipona, Euglossa), see animal-body` -- [fact, minor] Apidae is 1 of ~7 bee families; Xylocopa (inv:277) has no pollen basket (consistent with animal-body:148)
inv:63 `..., ink, die after breeding` -> `..., ink, coleoids die after breeding` -- [fact, minor] Nautilus (inv:64) breeds repeatedly
inv:131 `- Decapoda: 10 legs, see =Decapoda` -- [format] drop line (the group starts on the next line); `see =Group` is not a pointer form in decisions. Same reptilia:24.

## vertebrates
vert:56 `fins supported by bony rays, ~99% of fish species` -> `fins supported by bony rays, ~99% of bony fish species` -- [fact, minor] with vert:7 numbers (35k of ~36.3k) ray-finned fish are ~96% of all fish, and vert:64 already says teleosts ~96%; 99% only holds for bony fish

## reptilia
rept:30 `Gekkota [Geckos]: no eyelids (clear scale, lick eyes)` -> `Gekkota [Geckos]: most without eyelids (clear scale, lick eyes; eyelids in Eublepharidae, leopard gecko)` -- [fact, minor] leopard gecko, the common pet, has eyelids
rept:34 `whiptails (Aspidoscelis, all-female, parthenogenetic)` -> `whiptails (Aspidoscelis, some species all-female, parthenogenetic)` -- [fact, minor]
rept:65 `eats snakes, South Asia` -> `eats snakes, South + SE Asia` -- [fact, minor]
rept:24 `Mosasaurs: marine lizards, see =Squamata` -> `Mosasaurs: marine lizards, see #Lepidosauria` -- [format] pointer form
rept:164 `; birds are theropods` -> `; birds = theropods` -- [format] verb (also rept:126 `birds evolved from` -> `birds from`)

## aves
aves:15 `#Palaeognathae: ratites + tinamous, primitive palate, most flightless, flat breastbone without keel` -> `#Palaeognathae: ratites + tinamous, primitive palate; ratites flightless with flat keelless breastbone, tinamous fly + keeled` -- [fact] tinamous have a keeled sternum (aves:24 says they fly)
aves:120 `- Leptoptilos [Marabou]: ..., Africa + South Asia` -> `- Leptoptilos [Marabou + adjutants]: ..., marabou Africa, adjutants South + SE Asia` -- [fact, minor] marabou is African only
aves:160 `Bucerotidae [Hornbills]: ..., Africa + South Asia` -> `Africa + South + SE Asia` -- [fact, minor] most Asian hornbills are SE Asian (rhinoceros hornbill)
aves:147 `Argentavis (~7 m span, largest flying bird)` -> `Argentavis (~6 m span ?, among largest flying birds)` -- [fact, doubt] current estimates ~5-6.5 m; Pelagornis sandersi ~6-7 m rivals it
aves:13 `Neornithes [Modern birds]: ...` sits inside `=Mesozoic birds: extinct (Cretaceous)` -- [format] move above aves:9 (after aves:8) so the extinct group holds only extinct taxa

## mammalia
mamm:132 `Lorisidae [Lorises + pottos]: ..., Africa + South Asia` -> `Africa + South + SE Asia` -- [fact, minor] slow lorises (Nycticebus) are SE Asian
mamm:290 `Ambulocetus ["walking whale"]` -> `Ambulocetus [Walking whale]` -- [format] brackets = common name form
Cuts to reach <=300 (305 -> 296; genera dropped stay in the original, depth guide = 1-3 signature genera):
mamm:27-31 -> one line `Multituberculata: extinct (Jurassic-Eocene), rodent-like, multi-cusped molars, longest-lasting mammal group (~120 My); Ptilodus (squirrel-like), Taeniolabis (large)` -- [depth] -4 lines
mamm:12-13 -> one line `- others: Placerias + Kannemeyeria (large, Triassic), Diictodon + Cistecephalus (small, burrowing)` -- [depth] -1
mamm:235 `Equoidea: Palaeotheriidae (...)` -- [depth] cut, specialist, -1
mamm:240-241 -> `- Amynodontidae + Hyracodontidae: extinct (Eocene-Oligocene), hornless; Metamynodon (hippo-like, semiaquatic), Hyracodon (running)` -- [depth] -1
mamm:252 Cainotheriidae + mamm:255 Oromerycidae -- [depth] cut 252; fold 255 into 254 `Tylopoda: ..., oval red blood cells, origin North America (Eocene)` -- -2

## animal-body
body:6 `Ectotherm <> Endotherm: body heat from environment, variable (poikilotherm, ...) <> own heat, constant (homeotherm, ...)` -- [consistency] canonical home for all 4 definitions (decision), but treats poikilo/homeo as synonyms of ecto/endo; split:
  `Ectotherm <> Endotherm: body heat mainly from environment (fish, amphibians, reptiles) <> from own metabolism (birds, mammals; regionally tuna, lamnid sharks)`
  `Poikilotherm <> Homeotherm: variable <> constant body temperature; heterotherm = switches (torpor, hibernation, hummingbirds, bats)`
body:140 Echolocation: add `, oilbird + swiftlets (clicks)` -- [consistency] aves:99/101 have it, comparison line lists only whales + bats (optional)

## LOSS
Owner's body-animal fully present (all terms incl. trophosome, osmeterium, pharyngeal jaw, bursa, corbicula/scopa, ampullae, eye entries).
Owner's bird neck counts (ostrich 18, storks 18, cranes 18, herons 19-21) kept as the owner had them. No new loss from the round-1 shortenings
beyond genus names that remain in the originals.

VERDICT: 12 fact (1 clear: palaeognath keel; 11 minor ranges/precision), 13 other; not END STATE by the letter (minor [fact] in 5 files), but each file is <=3 small edits from it -- no structural rework needed
