# bio review round 3 -- body (anatomy, organs, nervous, immune, hormones, nutrition)

Round 1 + 2 fixes checked: all of them are in place (bone composition 65/25/10, trapezius origin, caudate/putamen roles,
Aα motor + sensory, uvula `?`, coagulation chain, RAAS chain, vitamin D chain, lactase -> evolution, vitamin C -> evolution,
hepcidin + glucose pointers, hyperopia pair, layer I wording, Nobel [2017]). The report/biology.md corrections for these
files are all applied.
Mechanical checks on all 6 files: no lines >180, one colon per line (hormones:73 `1:1` is a ratio, so it is fine), no blank line
before `=`, blank lines only before `#`, no `; see` / `(see`, no `##`, no empty stubs, no articles, American spelling.
I read every line again and checked every number. Only the items below remain.

## anatomy
anatomy:123 `herniation, see diseases` -> `herniation -> sciatica, see symptoms` -- [consistency] the pointer lands nowhere: diseases has only
  the abdominal `Hernia` (129) and `Spondylodiscitis`; the herniated disc is in symptoms:37 (Sciatica). Another fix would be a one-liner in diseases.
anatomy:131-133 `False ribs: 8-10 ...` / `Floating ribs: 11-12` -> `False ribs: 8-12, no own sternal cartilage; 8-10 join rib above (costal arch)`
  + `-- Floating ribs: 11-12, no front attachment` -- [format] low: in the usual definition, floating ribs are a subgroup of the false ribs (Gray's).
  The current three-way split is a common simplification, so this is optional.

## organs
organs:117 `- common path: prothrombin (II) -> thrombin (by X + V) -> fibrinogen (I) -> fibrin, XIII crosslinks`
  -> `- common path: prothrombin (II) -> thrombin (by X + V); fibrinogen (I) -> fibrin (by thrombin), XIII crosslinks` -- [format] the chain still
  reads as "thrombin becomes fibrinogen". This is the same arrow problem that round 2 fixed at the X + V end.
organs:268 `Pregnancy: ~40 weeks from last period (~38 from conception), 3 trimesters, see development` -> `Pregnancy: see development`
  -- [consistency] the facts are word for word the same as development:86 `Gestation`.

## nervous
nervous:182 `Electro- + magnetoreception: animals only, see ethology` -> `Electro- + magnetoreception: not in humans, see ethology` -- [format] cosmetic,
  because humans are animals too
(no other findings; every number checks out)

## immune
immune:71 `Cytokine: small signaling protein, acts on surface receptors via JAK-STAT, see metabolism` -> `..., surface receptors, many via JAK-STAT, see metabolism`
  -- [fact] minor overgeneralization: interleukins and interferons use JAK-STAT, but TNF and IL-1 signal via NF-κB and chemokines via GPCRs
  (both appear in this file, at 74-76)
immune:131 `(SCID, e.g. ADA deficiency)` -> `(SCID, ADA deficiency)` -- [format] cosmetic, no Latin abbreviations elsewhere

## hormones
no findings. The RAAS chain, glucose pointer and hepcidin pointer are correct. The gland order head -> pelvis is visible, and the oxytocin/vasopressin sequences are correct (2 residues differ).

## nutrition
nutrition:147 `Toxic compounds (chloroform, cyanide, DDT): see toxins` -> drop the line -- [consistency] (1) the pointer only partly lands: toxins holds
  cyanide but not chloroform or DDT (DDT appears only in ecology:64, chloroform only in drugs:260 as a historical anesthetic); (2) chemistry:21 has the same
  pointer line, so the owner's materials:3 line already has a home. For the coordinator: toxins should get a one-liner for chloroform + DDT, or chemistry:21
  should point to `ecology` for DDT.
nutrition:3 `Nutrition <> Poison:` -> `Nutrient <> Poison:` -- [format] cosmetic, makes the pair parallel (the line is about substances)

## outside my files (for the coordinator)
- toxins: no chloroform / DDT entry, but chemistry:21 and nutrition:147 both point there
- diseases: no herniated disc entry (symptoms:37 has it); only matters if anatomy:123 keeps `see diseases`

VERDICT: 1 fact, 8 other; END STATE once immune:71 gets "many" (one-word fix). Everything else is cosmetic or a pointer, with <=2 items per file and hormones clean.
