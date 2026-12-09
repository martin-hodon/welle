# bio review round 2 -- body (anatomy, organs, nervous, immune, hormones, nutrition)

Round-1 items checked: all accepted fixes are in place (pointer syntax clean, no `; see` / `(see` / mid-line pointers,
no lines >180, no double colons, gene symbols gone except nutrition:74). Decisions applied: BP, iron, procalcitonin,
tapetum, EEG, vitamin K, Peyer's patches, lipoproteins, ossification/remodeling. Rejected round-1 items not re-raised.
Every number in the six files was checked; the ones not listed below are correct.

## anatomy
anatomy:73 `Composition: ~2/3 mineral (...) -> hardness + ~1/3 collagen -> flexibility, ~10% water` -> `Composition: ~65% mineral (hydroxyapatite, Ca + P) -> hardness + ~25% organic (mostly collagen) -> flexibility + ~10% water` -- [fact] shares add up to 110%; by weight bone is ~60-70% mineral, ~20-30% organic, ~10% water
anatomy:229 `Trapezius: upper spine -> scapula + clavicle` -> `Trapezius: skull + spine (neck to T12) -> scapula + clavicle` -- [fact] minor (owner's wording): trapezius starts at the occipital bone and runs down to T12, not just "upper spine"

## organs
organs:117 `- common path: X + V -> prothrombin (II) -> thrombin -> ...` -> `- common path: X + V turn prothrombin (II) -> thrombin -> fibrinogen (I) -> fibrin, XIII crosslinks` (or `prothrombin (II) -> thrombin (by X + V) -> ...`) -- [format] the arrow reads as "X + V become prothrombin"
organs:170 `uvula only in humans` -> `uvula only in humans ?` -- [fact] owner's claim, but uvula-like structures are reported in some other primates; mark doubt (low priority)

## nervous
nervous:109 `- Dorsal striatum: caudate nucleus (habit learning) + putamen (habit execution)` -> `- Dorsal striatum: caudate nucleus (goal-directed learning) + putamen (habits, movement)` -- [fact] owner's labels; current view: caudate / dorsomedial = goal-directed, putamen / dorsolateral = habits. If unsure: `caudate + putamen, habits + motor learning`
nervous:53 `Aα: thick myelinated, motor to muscle + muscle spindles, fastest` -> `Aα: thick myelinated, motor to skeletal muscle + sensory from muscle spindles + tendon organs, fastest (~70-120 m/s)` -- [fact] minor: as written, Aα and Aγ (line 55) both look like "motor to muscle spindles"
nervous:203 `myopia (eyeball too long, far blurry), hyperopia (too short), astigmatism (uneven cornea)` -> `..., hyperopia (too short, near blurry), ...` -- [format] uneven pair
nervous:97 `- I molecular: few cells, top-down expectation meets input` -> `- I molecular: few cells, apical dendrites + top-down feedback` -- [depth] low: the predictive-coding reading is a hypothesis (line 102 marks it so, this line does not)

## immune
no findings; all numbers check out (differential, Ig levels, R0 -> ~95%, lymph 2-4 l/day, ~600 nodes, >95% thymocytes die)

## hormones
hormones:87 + 91 `Renin: ... cleaves angiotensinogen -> angiotensin I` + `- chain: low pressure -> renin (kidney) -> angiotensinogen (liver) -> angiotensin I -> ACE (lung) -> angiotensin II` -> keep 87, and make the chain `- chain: low pressure -> angiotensinogen (liver) -> angiotensin I (renin, kidney) -> angiotensin II (ACE, lung)` -- [format] the current arrow reads as "renin becomes angiotensinogen", which is the error the report corrected
hormones:75 `Blood glucose: fasting 4-5.5 mmol/l; insulin (down) <> ...` -> `Blood glucose: insulin (down) <> glucagon, adrenaline, cortisol, GH (up), values see organs` -- [consistency] low: the value is repeated from organs:137
hormones:59 `Hepcidin: ...; rises in inflammation (anemia of inflammation)` -> add `, see nutrition` at the end -- [consistency] low: iron's main home is nutrition

## nutrition
nutrition:28 `Lactose intolerance: ...; lactase persistence mutation mainly in northern Europeans + pastoralists, see genetics` -> `..., see evolution` -- [consistency] broken pointer: genetics has no lactase entry; evolution:140 holds `Lactase persistence` (it also says "independent mutations", Europe + East Africa)
nutrition:74 `...; dry-nosed primates (incl. humans) + guinea pigs + some bats cannot make it (GULO gene broken)` -> `...; humans cannot make it, see evolution` -- [consistency] decisions: GULO belongs to evolution and nutrition may only keep the short pointer; this also leaves the last gene symbol in the body files (move "some bats" to evolution:142 if wanted)
nutrition:11 `Alcohol: 7 kcal/g, no nutrient; ...` -> `Alcohol: no nutrient; ...` -- [format] low: 7 kcal/g already in line 6

## outside my files (for the coordinator)
- medicine:14 still gives the full BP categories with `hypertension >140/90`; diseases:70 has `>140/90`. Decisions: medicine should hold the measurement + pointer only, and both should use `≥140/90`
- psychology:113-119 `Brainwaves` is still a full entry; decisions: pointer to nervous (nervous:160 is in place)
- evolution:142 GULO: "haplorhine primates + guinea pigs" vs nutrition "+ some bats"; align when nutrition becomes a pointer

VERDICT: 5 fact, 10 other; not END STATE (fact: anatomy:73 bone composition sums to 110%, nervous:109 caudate/putamen roles, plus 3 minor ones; every file has <=3 non-fact items)
