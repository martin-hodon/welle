# Round 4 review + fix -- ID=animal
files: invertebrates (299), vertebrates (152), reptilia (188), aves (213), mammalia (296), animal-body (169) -- every line re-read

## fixes applied (one-line edits)
invertebrates:154 `- Meganeura [Griffinfly]: extinct (Carboniferous), ~70 cm` -> `extinct (Carboniferous), stem relative of Odonata, ~70 cm` -- [fact] griffinflies (Meganisoptera) are stem odonatopterans, not Odonata; as a sub-item of Odonata the line implied membership
reptilia:10 `Parareptilia: skull without fenestrae` -> `skull mostly without fenestrae (some with lower opening)` -- [fact] many parareptiles (incl. millerettids at :11, procolophonids) have a lower temporal fenestra
reptilia:136 `Rhabdodon, Zalmoxes (island dwarfs, Hațeg Romania)` -> `Rhabdodon (France + Spain), Zalmoxes (island dwarf, Hațeg Romania)` -- [fact] Rhabdodon is from France + Spain and not a dwarf; only Zalmoxes is Hațeg
aves:81 `Opisthocomiformes [Hoatzin]: leaf eater` -> `Opisthocomiformes [Hoatzin]: placement uncertain, leaf eater` -- [fact] hoatzin is not part of Columbaves in the major phylogenies (Jarvis 2014, Prum 2015, Stiller 2024); its position is unresolved
aves:105 `#Aequornithes: waterbirds` -> `#Aequornithes + Phaethontimorphae: waterbirds` -- [fact] Eurypygiformes (:106) + Phaethontiformes (:108) are Phaethontimorphae, sister to Aequornithes, not inside it
mammalia:248 `- Lama: ... llama + alpaca (domesticated), guanaco + vicuña (wild)` -> `- Lama + Vicugna: ...` -- [fact] alpaca + vicuña are genus Vicugna
animal-body:153 `excrete excess salt from nostrils or eyes (... crocodiles)` -> `from nostrils, eyes or tongue` -- [fact] crocodile salt glands are lingual

## checked, left as is (not certain enough / specialist / owner data)
- vertebrates:89-96 Carangiformes holding Toxotidae, Menidae, Nematistiidae and Istiophoriformes holding Sphyraenidae: per Betancur-R 2017 these are Carangaria incertae sedis; Nelson 2016 differs; specialist, left
- mammalia:105 naked mole-rat inside Bathyergidae (often split as Heterocephalidae since 2011); common usage, left
- invertebrates:218 Silphidae (sunk into Staphylinidae as Silphinae 2022-23); common usage, left
- aves:19/85/117 neck vertebra counts ostrich/cranes/storks 18 (sources vary 18-19); left
- mammalia:161 Barylambda "largest" pantodont (Coryphodon similar); owner data, left
- animal-body:157 header `#Inner body compared: see organs for human` -- text after pointer, cosmetic, left

## pointers
all `see <file>` / `see #Section` targets grepped and land on entries: life (Protostomia/Deuterostomia, Cambrian explosion, timeline), parasites (flukes, tapeworms, leeches, nematodes, ticks, Varroa, lice, bedbugs, kissing bugs, fleas, mosquitoes), toxins (Cubozoa, Conus, Hapalochlaena, spiders, Loxosceles, stonefish, lionfish, dart frogs, toads, Elapidae, Viperidae), development (#Metamorphosis), ethology (eusociality, mimicry, waggle dance, electroreception, electric organ, echolocation, magnetoreception, migration, song, nests), fungi (Batrachochytrium), ecology (brood parasitism), evolution (homology/analogy, #Human evolution), virus (bat reservoirs), animal-body targets (trophosome, mantis shrimp, osmeterium, corbicula, pharyngeal jaw, gecko pads, fangs, pit organs), in-file sections all exist

## mechanical checks (after fixes)
lines >180: none (max 179) | >1 colon per line: none | blank line before `=`: none | `; see`, `(see`, `##`: none | empty `Term:`: none | articles a/an/the: none | British spelling: none

VERDICT: END STATE -- 7 [fact] fixes applied (all minor one-phrase), 0 [fact] issues left; remaining notes are specialist taxonomy or cosmetic
