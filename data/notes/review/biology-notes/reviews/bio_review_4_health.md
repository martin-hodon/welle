# Round 4 health (reviewer + fixer): symptoms, medicine, diseases, drugs, ethology, ecology, psychology
Every line of all 7 files was read. All `see <file>` / `see #Section` pointers were grepped and land on entries.

## diseases
- diseases:19 `Stroke / Cerebral infarction:` -> `Stroke / Cerebrovascular accident (CVA):` -- [fact] infarction = ischemic only; the line itself counts ~15% bleeding
- diseases:99 `2 years in a row` -> `2 consecutive years` -- [format] article
- diseases:108 `~10% of people` -> `~10-20% of people` -- [fact] GERD prevalence ~10-20% (Western ~15-25%); ~10% was the low edge
- diseases:204 `fibrillin (FBN1)` -> `FBN1 (fibrillin)` -- [format] decisions: no gene symbols in parentheses; matches the other bare gene keywords in #Genetic
- diseases:290 `(types I-IV by digits)` -> removed -- [fact] syndactyly classifications have more than 4 types (Temtamy/Malik up to IX); type I (middle + ring) already stated

## ethology
- ethology:167 `- worst: octopus, spider, beetle, ant, snake, turtle` -> `... turtle ?` -- [fact/doubt] octopus senses low-frequency sound, jumping spiders hear airborne sound; same `?` treatment as lines 147 + 161

## psychology
- psychology:120 `heritability ~50-80%, rises with age ?` -> `heritability ~50-80%, rising with age (Wilson effect)` -- [fact/ambiguity] trailing `?` read as doubt on IQ rising with age; the rise of heritability with age is established

## symptoms, medicine, drugs, ecology
- no fixes needed

## left as is (not [fact], checked)
- diseases:134 calcium oxalate ~60% (pure CaOx; some textbooks 70-80% incl. mixed) -- defensible
- ecology:141 leopard, honey badger, cheetah also Asian -- "signature", not endemic
- symptoms:95 `Tympany` (strictly tympanites) -- common loose clinical use
- drugs:184 `[2020s]` -- decade as time stamp, within bracket rule spirit

Mechanical checks (all 7 files): no line >180, no line with >1 colon (except ratios 30:2, t(9;22)), no blank before `=`, no `; see`, no `(see`, no `##`, no empty `Term:`, no double blank, trailing newline present, American spelling.

VERDICT: END STATE -- 7 fixes (5 [fact], 2 [format]); 0 [fact] issues remain
