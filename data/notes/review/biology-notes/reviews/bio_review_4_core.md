# bio review round 4 -- core (life, chemistry, metabolism, cell, genetics, evolution, development) -- reviewer + fixer

Read every line of all 7 files from scratch. Checked every fact, number, date, formula and name, and grepped every `see <file>` pointer target.

## Fixes
development:63 `SRY loss (Swyer), 47,XXY (Klinefelter), 45,X (Turner), see diseases` -> `SRY loss -> XY female (Swyer), 47,XXY (Klinefelter), 45,X (Turner), see diseases` -- [fact/pointer] diseases has no Swyer entry (round 3 said it did, but it does not). The added words make Swyer self-explanatory here, and the pointer still lands on Klinefelter + Turner (diseases:230-231). diseases could add a one-liner for Swyer (not my file)

## Checks passed
- facts: geologic period starts (ICS), timeline, taxonomy suffixes + codes, Linnaeus dates, element %, sugar/fatty acid/amino acid R-group formulas, linoleic 18:2 Δ9,12, Krebs intermediates formulas, EC 1-7, Michaelis-Menten, ATP yields, Sender cell counts, genome numbers (3.1 Gbp, ~20k genes, 45% TE, L1 ~17%, Alu ~10%, mtDNA 16.6 kb / 37 genes), discovery years (Meselson-Stahl 1958, Jacob-Monod 1961, Fire-Mello 1998, Mullis 1983, Sanger 1977, T2T 2022, Yamanaka 2006, Spemann 1924), big five dates + %, hominin dates + brain sizes, embryo days, gametogenesis numbers -- no errors found
- pointers: every `see <file>` and `see <file> #Section` lands on an entry (checked by grep: prion->virus, urea->animal-body, PAF + eicosanoids->immune, geosmin + adenosine + GABA->nervous, GULO + lactase + urate oxidase->evolution, Kleiber + nitrogen->ecology, clotting + Rh + megakaryocyte + skin cells->organs, ossification + osteoblast + collagen + titin->anatomy, CYP->drugs, mRNA vaccines->immune, all `see diseases` names: PKU, G6PD, Huntington, fragile X, Down, Turner, Klinefelter, Rett, Prader-Willi, Angelman, progeria, Werner, cancer)
- mechanical: no line >180, no `##`, no `; see` / `(see`, no blank line before `=`, no empty `Term:`, no British spelling. Second colons only in ratios (AMP:ATP, 3:1, 9:3:3:1, 1 AA : 2 Aa : 1 aa, 1:1). File ends with a newline, no blank first line

## Remaining (not [fact], left as is)
- life:77 `Hadean 4540` = age of Earth (ICS ~4567). Rounded value matches line 85. Optional
- development:128 `newts, lizards` heart regeneration: lizard evidence thin (gecko scar-free healing), but the line already ends with `?`
- cross-file, not my files: diseases has no Swyer line; cell:201 `~86B` vs nervous `~86 billion`

VERDICT: END STATE -- 1 fix (development:63), 0 [fact] issues left
