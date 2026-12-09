# verify: review/biology after apply_bio.py (2026-10-19)
diff -r bio_backup_before_apply review/biology: 30 files, ~200 changed lines, every line read in context

## fixes (2)
1 reptilia:63 `Elapidae: venomous, see toxins` lost all identity traits after C1 (fangs moved out) -> `Elapidae: slender, narrow head, round pupils, venomous, see toxins` (non-venom traits, contrasts Viperidae line)
2 diseases:244 Tissue progression chain dropped metastasis routes from old Malignant progression line -> `... -> metastasis (blood + lymph)` (174 chars)

## pointer targets checked (all land on existing entries)
development (r/K, fecundity, semelparity, bimaturism, adenotrophic viviparity, Molting + coat change), life (Protostomia/Deuterostomia blastopore), metabolism (Diazotroph + Azotobacter),
toxins (biomagnification + DDT, Chironex, Hapalochlaena, Conus, Loxosceles, stonefish, lionfish, pufferfish, dart frogs, Paracelsus dose), ethology (echolocation, electric organs, electroreception, magnetoreception, mimicry),
immune (PAF, eicosanoids), nervous (geosmin, adenosine/process S), virus (prion + BSE/CJD/kuru), animal-body (nitrogen excretion), hormones (melatonin, pineal), diseases (lactose intolerance, color blindness, tissue progression),
chemistry (FODMAP, saturated/unsaturated, cholesterol precursors, tryptophan + catecholamine chains, macro/trace elements), cell (oncogenes + tumor suppressors, four tissues), organs (megakaryocyte), plant-body (vegetative propagation),
evolution (signaling theory, urate oxidase, lactase), ecology (endemism), genetics (#Epigenetics, gene + antisense therapy), bacteria (#Microbiome), nutrition (#Heavy metals)
all `see #Section` pointers resolve; all `see <file>` targets exist

## accepted without change
ethology molting fur facts -> already in development `- Coat change`; reptilia/toxins king cobra + taipan identity kept in one place each; nutrition mineral lines without lists (detail lines follow, lists in chemistry)

## mechanical (all files)
0 lines >180, extra colons only ratios (1:1, 3:1, 9:3:3:1, 1:1, 30:2, AMP:ATP), 0 `##`, 0 `; see`, 0 `(see`, 0 empty `Term:`, 0 blank before `=`, no blank file start
drugs 306 + plants 303 lines (unchanged from before apply, within ~300)

VERDICT: END STATE
