# bio review round 3 -- micro (virus, bacteria, protista, fungi, parasites, toxins, plants, plant-body)

All round 2 fixes landed. Checked: virus 15/51-52/60/65/77/144; bacteria 58/123/127/183/93/180; fungi 36; parasites 1/41/42/65; toxins 14/31/38/60/8 (old `see drugs` line removed); plants 64-65/164-165/96/291/292/44-49; plant-body 18/194/220.
Mechanical checks on all 8 files found 1 hit: toxins:38 is 181 chars. Every other check passed: no second colon (ratios excepted), no blank line before `=`, no `; see` / `(see`, no `##`, `[ ]` only for common names + years, no articles, no British spelling, no empty stubs.
Pointers: all 60 `see <file>` / `see #Section` resolve to an existing entry. Spot-checked targets: cell:6 endosymbiosis, diseases:226 alpha-gal, drugs:147 TB regimen, drugs:161/163 azoles + amphotericin, drugs:270 #Antiparasitic, drugs:299 =Antidotes, ecology:13/41/44/45/47/95, immune:120 herd immunity, immune:27 eosinophil, metabolism:85-86/90, nutrition:136 heavy metals, reptilia:5, invertebrates:9.
I re-checked every number and date in all 8 files (genome sizes, death rates, prevalences, years, sizes, species counts). Only the two items below are wrong.

## fungi
fungi:64 `Agaricus bisporus [Button mushroom]: most cultivated mushroom (white, brown, portobello)` -> `Agaricus bisporus [Button mushroom]: most cultivated mushroom in Europe + North America (white, brown, portobello)` -- [fact] worldwide, Lentinula (shiitake, ~22%), Pleurotus and Auricularia now each exceed Agaricus (~15%) (Royse et al. 2017; China dominates production)

## plants
plants:11 `phycoerythrin (absorbs blue light -> deep water)` -> `phycoerythrin (absorbs green + blue-green light -> deep water)` -- [fact] phycoerythrin absorbs ~495-570 nm. The light it uses at depth is green, which chlorophyll leaves unused.
plants:222 `..., bracts below, achene with pappus` -> `..., bracts below, cypsela (achene-like) with pappus, see plant-body` or just `cypsela with pappus` -- [consistency] plant-body:194 now uses cypsela for Asteraceae fruits
plants:96 `(Ananas [Pineapple], Tillandsia [Air plants] (T. usneoides = Spanish moss))` -- [format] cosmetic, nested parentheses. Use `Tillandsia [Air plants] incl. T. usneoides = Spanish moss`, or a `--` sub item.

## toxins
toxins:38 181 chars -> drop `outer` (`LPS of gram-negative wall`) -- [format] cosmetic
toxins:37 `#Bacteria: see bacteria` -> `#Bacteria: bacterial toxins, see bacteria` -- [format] cosmetic. The section has entries, so its header should not read as a pure pointer. #Protists:47 and #Fungi:52 already use the `facts, see <file>` form.

## protista
protista:1 axis `flagellates -> SAR -> haptophytes -> amoebae -> animal relatives` does not cover the last section #Archaeplastida (line 81) -> append `-> plant relatives` -- [format] cosmetic

## virus, bacteria, parasites, plant-body
No issues. END STATE.
Notes, no action:
- virus:48 Varidnaviria "20 kb" lower bound is the owner's number. Tectivirus/corticovirus phages go down to ~10 kb, which is specialist.
- protista:40 [1845-1849] matches Britannica's dating of the famine.
- toxins:97 verrucotoxin/stonustoxin is an owner fact (toxin:43), so kept.

VERDICT: 2 fact, 5 other. Not strictly END STATE, because of 2 one-phrase [fact] fixes (fungi:64, plants:11). After those two edits, all 8 files are END STATE: everything else is cosmetic, <=2 per file.
