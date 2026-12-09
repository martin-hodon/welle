# bio review round 4 -- micro (virus, bacteria, protista, fungi, parasites, toxins, plants, plant-body)

I re-read all 1264 lines from scratch and checked every fact, number, date and name. All 58 `see <file>` / `see #Section` pointers land on existing entries (drugs, immune, metabolism, ecology, cell, nutrition, diseases, toxins, fungi, plants, plant-body, protista, bacteria, virus, invertebrates, vertebrates).
Round 3 fixes are all in place: fungi:64, plants:11, plants:222 cypsela, plants:96, toxins:38 now under 180 chars, protista:2 axis.

## fixes applied
plants:6 `(pollen = male, embryo sac = female)` -> `(pollen = male, inside ovule = female, embryo sac in angiosperms)` -- [fact] "embryo sac" is the angiosperm female gametophyte only, and the line covers all seed plants
plants:24 `wind pollinated, mostly evergreen trees` -> `mostly wind-pollinated evergreen trees` -- [fact] cycads and Gnetales are largely insect-pollinated
plants:221 `composite flower head` -> `mostly composite flower heads` -- [fact] the order also holds Campanula (listed at line 227), which has no capitulum
plants:226 `Chrysanthemum (pyrethrins)` -> `Chrysanthemum, Tanacetum [Pyrethrum] (pyrethrins)` -- [fact] the pyrethrum daisy is now Tanacetum cinerariifolium
parasites:25 `~200M infected` -> `>200M infected` -- [fact] WHO counts ~250M needing treatment

## checked, kept (no action)
- plants:294 electrical signal ~1 cm/s: owner's fact (botanics:10), within the published range
- virus:28 Sputnik "in Mimivirus": Mamavirus is a Mimivirus strain, so this is acceptable at genus level
- virus:115 "8 genome segments": true for influenza A + B, fine for a general entry
- toxins:37 `organisms see bacteria` and protista:9 `primary see cell`: qualified pointers, readable, last after a comma
- plant-body:139 floral formula convention (line under G = superior) is correct

## mechanical (after fixes)
No line >180 chars. No second colon except ratios. No blank line before `=`. No `; see` / `(see` / `##`. No empty `Term:`. No articles, no British spelling (Haemophilus is a genus name).

VERDICT: END STATE -- 5 [fact] one-line fixes applied (plants 4, parasites 1), no [fact] issues remain, virus/bacteria/protista/fungi/toxins/plant-body clean
