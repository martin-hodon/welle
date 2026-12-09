# cross-file decisions (coordinator) -- binding for all writers in revision rounds

## pointer syntax (all files)
- line with facts: `Term: facts, see <file>` -- comma, last, nothing after; never `; see`, never `(see ...)`, never mid-line
- pure pointer line: `Term: see <file>` (or `see <file> #Section` when useful)
- inside-file pointer: `see #Section` allowed, same comma rule

## canonical homes (one full entry; others at most one pointer line)
- EEG bands / brain waves: nervous (one value set: delta 0.5-4, theta 4-8, alpha 8-13, beta 13-30, gamma >30 Hz) -> psychology pointer
- blood pressure normal + categories: organs; hypertension disease entry: diseases (`≥140/90`, use ≥ everywhere); medicine: measurement only, pointer
- iron (absorption, ferritin, hepcidin, deficiency): nutrition; hormones keeps hepcidin as one hormone line; chemistry + organs pointer only
- procalcitonin: medicine (lab tests, bacterial infection marker); immune + hormones drop or pointer
- tapetum lucidum, comparative eyes: animal-body; nervous pointer
- symptoms vocabulary + medical terms: symptoms (new file, W5); diseases keeps diseases
- sexual selection: evolution; ethology courtship behavior only
- photosynthesis, respiration, C3/C4/CAM: metabolism; plants pointer
- neurotransmitters list: nervous; chemistry/metabolism pointer
- hormones list: hormones; organs + nervous pointer
- vitamins + minerals: nutrition; chemistry pointer
- genetic diseases: diseases; genetics pointer
- toxins of snakes/spiders: toxins (mechanism); reptilia/invertebrates one-word `venomous, see toxins`
- psychology terms also in culture/psychology: keep in biology/psychology, note overlap in README (not your job)

## naming
- gene symbols in parentheses (OXT, INS, HAMP ...): drop everywhere except where the gene IS the topic (genetics: TP53, BRCA1, HTT, FMR1, CFTR)
- `≥ ≤` for thresholds, `~` approx

## canonical homes (added round 1)
- lost GULO (vitamin C) + urate oxidase genes: evolution (one line); nutrition may keep `vitamin C: humans cannot synthesize, see evolution`
- ossification, bone remodeling (osteoblast/osteoclast, RANKL/OPG): anatomy; development + cell pointer
- lipoproteins (HDL, LDL, VLDL, chylomicron): nutrition; chemistry pointer
- PRDM9 / recombination hotspots: evolution only (cut from cell)
- purines + pyrimidines, nucleotide structure: chemistry; genetics pointer (base pairing stays in genetics)
- DNA damage theory of aging + aging theories: development (#Aging); genetics keeps damage + repair only
- cytochrome P450 (CYP3A4 ~1/3 of drugs, grapefruit; CYP2D6 ~1/4, genetically variable): drugs
- heritability, twins (identical vs fraternal): genetics; artificial selection + domestication: evolution
- parasites (life cycle, disease, spread): parasites; invertebrates keeps taxon one-liner `parasitic, see parasites` (no copied descriptions)
- mixotroph, micropredator, radiosynthesis: metabolism / ecology; protista, parasites, fungi pointer or example only

## format (added round 1)
- ONE colon per line, after the term. No `X:` inside parentheses or after facet labels: `- causes: plague (bubonic, pneumonic)` not `- causes: plague: bubonic`; `(Welwitschia, Namib)` not `(Welwitschia: Namib)`. Exception: ratios/times like `1:1`, `3:2`.
- blank line only before `#Section` lines; never before `=Group` lines
- square brackets only for `[Common name]` after a Latin taxon and `[year]`; example families/taxa go in parentheses
- viruses: common English name as term (Measles virus, Hendra virus), ICTV species name optional after `/`
- spelling: gray, color, behavior (American)
- herd immunity + vaccine types: immune; medicine + drugs + virus pointer `see immune`
- gene therapy, antisense, mRNA tech: genetics; medicine pointer
- kin selection, handicap principle, sexual selection theory: evolution; ethology behavior examples + pointer
- haplodiploidy, sex determination, semelparity/iteroparity: development; ethology pointer
- taste qualities (umami ...): nervous; ethology keeps animal sense comparisons only
- endotherm/ectotherm/homeotherm/poikilotherm definitions: animal-body; ecology keeps ecogeographic rules (Bergmann, Allen, Foster) + pointer
- every `see diseases` pointer must land on an entry: diseases adds one-liners for insomnia, G6PD deficiency (+ any other pointed-to name)
- pointers target FILES (optionally `see <file> #Section`), never bare section names like `see L`, `see senses`
- inside parentheses use `=` for value assignment instead of a colon: `(alpha = 8-13 Hz)`
- electroreception + magnetoreception (animal examples, navigation): ethology; animal-body + nervous pointer only
