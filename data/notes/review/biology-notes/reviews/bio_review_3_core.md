# bio review round 3 -- core (life, chemistry, metabolism, cell, genetics, evolution, development)

## Round-2 fixes: all landed
- life: 105 Late Triassic, 76 eon/era header, 46-47 Woese merged into the sub item, 64-65 Ctenophora first with the axis stated -- ok
- chemistry: 165 α <> β keratin, 174 spruce budworm + winter rye, 163 collagen cut to one line with see anatomy, 121 GABA see nervous -- ok
- metabolism: 19 "activated by" -- ok
- cell: 104 feather out of the IF keratins, 210 neuroendocrine redefined, 199 "Airway epithelium ?", 16-17 plain header with the pointer on the first line -- ok
- genetics: 145 Rh = inheritance + see organs, 218 Jeffreys VNTR -> STR, 163 ATP7B dropped -- ok
- evolution: 113-114 extinction debt and dead clade walking split, 48 "reduced or changed function", 143 GULO list matches pending -- ok
- development: 54 SRY in mammals only, 58 comma pointer, 42-43 gametes vs carriers, 138 gene symbols dropped -- ok
- cross-file: nutrition:28 now says see evolution, mammalia:17 says Late Triassic-Jurassic -- ok

## Mechanical checks, all 7 files
No line >180 chars. No `##`. No `; see` or `(see`. No blank line before `=`. No empty stubs. No articles. No British spelling.
Second colons appear only in ratios (AMP:ATP, 3:1, 9:3:3:1, 1 AA : 2 Aa : 1 aa, 1:1).
Brackets hold only years. Every `see <file> #Section` target exists (development #Gametes, metabolism #Signaling pathways, genetics #Epigenetics).
Every `see diseases` name has an entry in diseases (Swyer, progeria, Werner, G6PD, PKU, prion, Rett, Prader-Willi ...).

## Facts
I checked every number and date again: geologic starts, timeline, big five, hominin dates and brain sizes, genome numbers, Sender cell counts, Krebs and urea formulas, EC classes, gametogenesis numbers and embryo days.
I found nothing wrong. The same values agree across files: GOE 2.4 Ga, Tiktaalik ~375, dinosaurs ~233, mammaliaforms Late Triassic, ~30T cells + ~38T bacteria, ~86B neurons.

## Remaining cosmetic items
genetics:165 `De novo: new mutation, not in parents (Rett syndrome MECP2), see diseases` -> `(Rett syndrome)` -- [consistency] gene symbol in the disease-mode list. Round 2 dropped ATP7B for the same reason. MECP2 stays at 181, where the gene is the topic
cell:135 `Endomitosis: DNA replication without division, polyploid (megakaryocyte, liver)` -> `Endoreplication / Endomitosis: DNA replication without cell division, polyploid (megakaryocyte, liver)` -- [format, precision] strictly, endomitosis means aborted mitosis (megakaryocyte), and liver polyploidy comes mainly from failed cytokinesis. The umbrella term fits both examples
metabolism:161 `Merlin (NF2) upstream` -> `Merlin upstream` -- [consistency, optional] gene symbol rule. Keeping it is defensible because NF2 is also the disease name

Optional, not counted:
- life:77 `Hadean 4540` is the age of Earth. ICS gives ~4567 for the Hadean and 4031 for the Archean. The rounded values are fine for general knowledge
- life:60 and cell:179 are list sub items ending in `: see X`. They are acceptable as `Term: see X`, so no change is needed

## Cross-file notes (not my files, cosmetic)
anatomy:55 still has the full collagen line (~30% of body protein, triple helix, every 3rd glycine). chemistry:163 now points to anatomy, so anatomy is the home and the overlap with chemistry (triple helix, Gly) is small
organs:128 uses `; prevented by anti-D injection` as a separator. `, prevented by` would match the no-`;` style
nervous:16 `~86 billion` <> cell:201 `~86B`: two notations for the same number

VERDICT: 0 fact, 3 other; END STATE
