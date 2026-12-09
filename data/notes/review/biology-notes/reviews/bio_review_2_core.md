# bio review round 2 -- core (life, chemistry, metabolism, cell, genetics, evolution, development)

The round-1 fixes are in, and none of the rejected items is raised again. Pointer syntax is clean, no line is over 180 chars, there is no `vs`, and no `;` separator.
I checked every number and date again. Most of them hold. The remaining issues are listed below.

## life
life:105 `Mammals (mammaliaforms): ~205 Ma, small, nocturnal` -> `Mammals (mammaliaforms): ~205 Ma, Late Triassic, small, nocturnal` -- [consistency] 205 Ma falls before the Triassic end (201). mammalia:17 says `=Mammaliaformes: Jurassic`, which is wrong (Morganucodon, Kuehneotherium are Rhaetian). Fix mammalia to `Late Triassic + Jurassic`
life:76 `#Geologic time: era -> period, start in Ma` -> `#Geologic time: eon/era -> period, start in Ma` -- [format] the Precambrian line lists eons (Hadean, Archean, Proterozoic), not periods
life:46-47 Woese appears twice (`-> Woese 3 domains` + `Domains: Woese [1977/1990], by 16S rRNA, three branches`) -> line 47 `- domains: by 16S rRNA, archaea recognized [1977], three-domain system [1990]` as a sub item of 46 -- [format] overlap, cosmetic
life:64 `=Animal phyla: simple -> complex` puts Ctenophora after Cnidaria, yet line 67 says "possibly earliest-branching" -- [format, cosmetic] either move Ctenophora to the top, or accept it as is

## chemistry
chemistry:165 `- Keratin: hair, nail, claw, horn, hoof, beak, feather, skin, see cell #Cytoskeleton` -> `- Keratin: α-keratin = intermediate filament (hair, nail, hoof, horn, skin), see cell #Cytoskeleton <> β-keratin (feather, beak, reptile scales)` -- [fact] feather keratin (corneous β-protein) is not an intermediate filament. The pointer to IF types I+II therefore misleads (see cell:103)
chemistry:174 `Antifreeze proteins: ... (polar fish, insects, spruce)` -> `(polar fish, insects as spruce budworm, overwintering plants as winter rye)` -- [fact ?] the owner's "spruce" is most likely the spruce budworm (Choristoneura), a classic insect AFP. No spruce tree AFP is known to me
chemistry:163 Collagen (~30% of body protein, triple helix, Gly every 3rd) duplicates anatomy:55 almost word for word -- [consistency] round 1 raised this. Neither W1 nor the anatomy writer fixed it. Keep the molecular line here and make anatomy:55 `- Collagen fibers: type I, tensile strength, see chemistry`
chemistry:121 `GABA: ..., main inhibitory neurotransmitter` -- [consistency, cosmetic] the decision makes nervous the home of neurotransmitters. Add `, see nervous` here, or once on the `=Derivatives` group line

## metabolism
metabolism:19 `AMPK: kinase, sensed by high AMP:ATP` -> `AMPK: kinase, activated by high AMP:ATP` -- [format] wording: the kinase senses, it is not "sensed"
Nothing else. Every enzyme class, EC number, Krebs formula, ATP yield and pathway chain checks out

## cell
cell:103 `- type I + II: keratin (epithelia, hair, nail, horn, feather)` -> `- type I + II: keratin (epithelia, hair, nail, horn)` -- [fact] feathers are β-keratin, not intermediate filaments
cell:209 `Neuroendocrine cells: hormone release on nerve input (pancreatic α ..., stomach G cell gastrin)` -> `Neuroendocrine cells: neuron-like secretory cells, dense-core granules, hormones into blood (...)` -- [fact, minor] islet α/β and G cells react mainly to glucose and food, not to nerve input. The owner's definition does not fit the examples
cell:198 `Bronchial endothelium: ~0.5%` -> `Airway epithelium ?: ~0.5%` -- [fact ?, cosmetic] bronchi are lined by epithelium. If the source table (Sender 2016) really says "endothelial", keep it and add `?`
cell:16 `#Prokaryotic cell: bacteria, archaea, see bacteria` -- [format, cosmetic] the only section header in the 7 files that carries a pointer. Acceptable under the comma rule, but `Prokaryote: see bacteria` as the first line under a plain `#Prokaryotic cell` would match the other files

## genetics
genetics:145 `Rh blood group: Rh+ (D antigen) dominant, Rh- mother + Rh+ fetus -> hemolytic disease of newborn, prevented by anti-D` -> `Rh blood group: Rh+ (D antigen) dominant over Rh-, see organs` -- [consistency] organs:127-128 holds Rh facts + hemolytic disease + anti-D. By the blood-group split, genetics keeps only the inheritance pattern
genetics:218 `DNA fingerprinting: short tandem repeats (STR), forensics + paternity (Jeffreys [1984])` -> `DNA fingerprinting: Jeffreys [1984] minisatellites (VNTR) -> today short tandem repeats (STR), forensics + paternity` -- [fact] Jeffreys used minisatellites. STR profiling replaced them in the 1990s
genetics:163 `Wilson disease ATP7B` -> `Wilson disease` -- [consistency] decision: gene symbols are dropped unless the gene is the topic. No other example in the list (CF, PKU ...) carries one

## evolution
evolution:113 `Extinction debt: "dead clade walking", species doomed by past changes (panda ?)` -> `Extinction debt: future extinctions owed to past habitat loss, time lag (panda ?)` + `- Dead clade walking: clade survives mass extinction, then fades` -- [fact] these are two different concepts (Tilman 1994 ecological debt <> Jablonski 2002 post-extinction clade decline). The owner's source merges them
evolution:48 `Vestigial structure: reduced, lost function (human appendix, ...)` -> `Vestigial structure: reduced or changed function (...)` -- [fact, minor] the appendix keeps lymphoid and microbiome-reservoir roles. The textbook definition is "reduced or changed function"
optional [depth]: Denisovans line could add `Harbin skull (China) [2025]`, the first Denisovan skull. Skip if the owner prefers no news items

## development
development:54 `- XY: male heterogametic, SRY gene on Y -> testis (mammals, many insects)` -> `- XY: male heterogametic (mammals, many insects), SRY gene on Y -> testis in mammals` -- [fact] insects have no SRY. Drosophila sex depends on the X:autosome ratio
development:58 `-- sisters share 3/4 of genes, mother-daughter 1/2 -> eusociality via kin selection: see evolution` -> `-- sisters related 3/4, mother-daughter 1/2 -> eusociality via kin selection, see evolution` -- [format] second colon (pointer rule)
development:42-43 `- male: sperm / pollen` + `- female: egg / ovule` -> `- male: sperm (in pollen for seed plants)` + `- female: egg (in ovule)` -- [fact, minor] pollen and ovule are not gametes; they carry or contain them
development:138 `Progeria (LMNA, children) + Werner syndrome (WRN, adults)` -> `Progeria (children) + Werner syndrome (adults)` -- [consistency] gene symbol decision. cell:106 already ties lamins to progeria

## Cross-file notes (not my files)
nutrition:28 `lactase persistence mutation ..., see genetics` -> `see evolution` -- evolution:140 holds lactase persistence. genetics has none
nutrition:74 vitamin C line carries the full GULO detail (`dry-nosed primates + guinea pigs + some bats ... GULO gene broken`) -- decision: nutrition keeps only `humans cannot synthesize, see evolution`
mammalia:17 `=Mammaliaformes: Jurassic` -> `Late Triassic + Jurassic` (see life:105)
invertebrates:7, vertebrates:6, mammalia:2, aves:5 still use `facts: see X` (second colon). Pointer rule

VERDICT: 8 fact (keratin counted once for chemistry:165 + cell:103), 13 other. Not END STATE (8 [fact] items, though each is a small one-line fix; otherwise the core files are at end-state quality)
