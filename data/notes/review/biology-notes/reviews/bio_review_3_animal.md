# bio review round 3 (final) -- animal (invertebrates, vertebrates, reptilia, aves, mammalia, animal-body)

## Round 2 verification
- Every round-2 finding listed in bio_notes_W3.md "round 2 changes" has landed. Checked line by line:
  - inv:83 Hexapoda, inv:145 Collembola, inv:271 Apidae/corbiculate, inv:63 coleoids, `see =Decapoda` dropped
  - vert:56 ~99% of bony fish
  - rept:30 gecko eyelids, rept:34 whiptails, rept:65 South + SE Asia, rept:24 `see #Lepidosauria`, rept:126/164 no verbs
  - aves:9 Neornithes out of the extinct group, aves:15 keel, aves:120 marabou/adjutants, aves:147 Argentavis ~6 m ?, aves:160 hornbills
  - mamm:127 lorises, mamm:281 [Walking whale], cuts done (296 lines)
  - body:6/7 ecto/endo + poikilo/homeo/heterotherm split, body:140 oilbird + swiftlets, body:141 pointer to ethology
- Mechanical checks on all six files, all zero:
  - lines >180, lines with >1 colon, blank lines before `=`, `; see` / `(see`, `##`, lowercase-bracket misuse, empty stubs, British spellings
  - one exception to the spelling check, inv:241 "ladybird", see below
- Lengths: invertebrates 299, vertebrates 152, reptilia 188, aves 212, mammalia 296, animal-body 170.
- Pointers: all 64 `see` pointers land on existing entries.
  - parasites: flukes, tapeworms, leeches, nematodes, lice, bedbugs, Triatominae, fleas, mosquitoes, ticks, Varroa
  - toxins: Cubozoa, Conidae, Scorpiones, spiders, Elapidae, Viperidae
  - other files: ethology (eusociality, mimicry, migration, song, nests, waggle dance, electroreception, magnetoreception), development #Metamorphosis, fungi Batrachochytrium, virus bat zoonoses, evolution homology + Homo, life Cambrian explosion + timeline
  - internal: all `#Section` targets exist
- Loss: no new loss. Round-2 cuts only dropped genus names, and those remain in the originals.

## invertebrates
inv:241 `Harmonia [Harlequin ladybird] invasive` -> `Harmonia [Asian lady beetle] invasive` -- [format] cosmetic: British name next to "Ladybugs" on the same line
inv:52 `Conus [Cone snails]: venomous harpoon tooth, conotoxins (painkiller ziconotide), see toxins` -> `Conus [Cone snails]: venomous harpoon tooth, see toxins` -- [consistency] optional: toxins:86 has the same content (decision: venoms one word + pointer)

## vertebrates
vert:118 `Anthracosauria / Embolomeri: extinct, large aquatic ...` -> `extinct (Carboniferous-Permian), large aquatic ...` -- [format] the only `extinct` without a period in the file

## reptilia
rept:94 `Rauisuchidae: extinct (Triassic), large predators, large head, mostly quadrupedal (some bipedal, Poposaurus)`
  -> `Rauisuchia: extinct (Triassic), large predators, large head, mostly quadrupedal; poposauroids bipedal (Poposaurus)`
  -- [fact, minor] Poposaurus is a poposauroid, not a member of Rauisuchidae. Only the broad paraphyletic grade "Rauisuchia" includes it. The owner's header was Rauisuchidae, "bipedal".
rept:67 `inland taipan most toxic venom` -> `inland taipan most toxic land snake venom` -- [consistency] match toxins:104. Some sea snakes are claimed to be as toxic.
(for the coordinator, toxins file) toxins:107 king cobra `(~5 m)` vs rept:65 `(~5.5 m)`
  -- [consistency] same fact, two numbers. Use ~5.5 m in both, or drop the length from toxins (body size belongs to reptilia).

## aves
aves:49 `Gallus [Junglefowl]: wattles and comb, South Asia` -> `South + SE Asia` -- [fact, minor] red junglefowl ranges through SE Asia + S China, where chickens were domesticated. Same range fix as earlier rounds (lorises, hornbills, king cobra).
  - same pattern, optional: aves:121 Anastomus `Africa + South Asia` -> `Africa + South + SE Asia` (Asian openbill)
  - same pattern, optional: aves:77 Phaenicophaeus `South Asia` -> `South + SE Asia`
aves:8 `Migration, song, nests, brood parasitism: see ethology` -> `Migration, song, nests: see ethology` -- [consistency] cosmetic
  - ethology:49 only points on to ecology:47 (a double hop), and Cuculus (aves:74) already says "brood parasite"

## mammalia
mamm:269 `Hippotragus [Sable + roan antelope], Oryx, Addax: long horns, tufted tails, deserts` -> `..., long horns, tufted tails; oryx + addax in deserts` -- [fact, minor] sable + roan live in savanna + woodland, not desert
mamm:62 `Glyptodontidae: extinct (Pleistocene)` -> `extinct (Miocene-Pleistocene)` -- [fact, minor] glyptodonts span the Miocene to the end of the Pleistocene. Other extinct families in the file give full ranges.
mamm:4 `(large, tall back sail, not a dinosaur)` -> `(large, tall back sail, no dinosaur)` -- [format] cosmetic, article; same for body:83 `not a limb` -> `no limb`

## animal-body
no findings beyond body:83 (article, above). All facts checked:
- tooth types, jaw -> ear chain, eye/cone groups, ampullae, electric organ voltages, heart chambers, nitrogen excretion

VERDICT: 4 fact (all minor one-phrase fixes: Rauisuchia/Poposaurus, Hippotragini deserts, glyptodont range, Gallus range), 9 other (cosmetic/optional)
- by the letter not END STATE: minor [fact] items in reptilia, aves, mammalia
- per file <=3 small edits; invertebrates, vertebrates and animal-body are END STATE now
