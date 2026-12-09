# biology redo -- REVIEWER brief

You review files in /home/martin/store/welle/review/biology/ written to the spec
/tmp/claude-1000/-home-martin-store-welle/dd525b0f-6bcc-47ba-8f58-96f64e65b785/scratchpad/bio_spec.md (read it first).
The owner wants: structured, consistent, minimalistic, abstract/analytical, keywords not sentences, general knowledge
(not specialist), every line worth reading for a slow careful human reader.

Check every line of your assigned files for:
1. FACTS: wrong or doubtful facts, numbers, taxonomy, mechanism; outdated naming. Be certain; mark doubt `?`.
2. FORMAT: header levels (`#` > `=` > term > `-` > `--`), one term per line, `Term: keywords`, no sentences, no articles,
   symbols (+ -> <> ~ ?), American spelling, no empty stubs, no long bare name lists, fixed facet order for diseases/drugs/pathogens.
3. CONSISTENCY across files: same term same name, no duplicated content between files (pointer `see <file>` instead),
   same depth across sibling groups, ordering axis visible.
4. DEPTH: flag too-specialized lines (cut candidates) and missing general-knowledge items (max ~10 per file, only important).
5. LOSS: compare with the original sources named in the spec (/home/martin/store/welle/biology/*): flag important owner facts
   that got lost without pointer (not every detail -- what the owner would miss).

Write findings to /tmp/claude-1000/-home-martin-store-welle/dd525b0f-6bcc-47ba-8f58-96f64e65b785/scratchpad/bio_review_<ROUND>_<YOURID>.md:
  file:line `current` -> `proposed` -- reason   (grouped by file; severity tag [fact] [format] [consistency] [depth] [loss])
End with one line: VERDICT: <n_fact> fact, <n_other> other; "END STATE" if only cosmetic issues remain (<=3 per file, none [fact]).
Do NOT edit the review files yourself. No git, no rm. Reply with the verdict line + 3 most important findings.
