# bio review round 4 -- body (anatomy, organs, nervous, immune, hormones, nutrition) -- reviewer + fixer

I read all 1195 lines from scratch. I checked every number, range, date and name, and grepped every `see <file>` pointer target (all of them land on an entry).
Mechanical checks on all 6 files: no lines >180; one colon per line (hormones `1:1` is a ratio); no blank line before `=`; blank lines only before `#`;
no `; see`, `(see` or `##`; no empty `Term:`; no articles (the `A`/`B` hits are vitamin and blood-group labels); American spelling.

## fixes
nervous:82 `...; most energy-expensive tissue` -> `...; high energy use` -- [fact] per gram, the heart and kidneys use more energy than the brain (~440 vs ~240 kcal/kg/day), and the inferior colliculus is the most active part of the brain; the owner's original wording was vague ("most energy expensive")
immune:57 `IgG: ~75%, 5-15 g/l` -> `IgG: ~75%, 7-16 g/l` -- [fact] the usual adult reference range is ~7-16 g/l; 5 g/l would already count as hypogammaglobulinemia
organs:268 `Pregnancy: ~40 weeks from last period (~38 from conception), 3 trimesters, see development` -> `Pregnancy: see development` -- [consistency] word for word the same as development:86 Gestation (raised in round 3, not yet applied)

## left as is (deliberate)
anatomy:130-132 true/false/floating ribs as three parallel groups: a common teaching simplification, not wrong (Gray's lists floating ribs as a subset of the false ribs)
hormones:84 `- synthesis: from tyrosine, see chemistry` partly repeats hormones:10: cosmetic, and the pointer adds the full chain in chemistry
nutrition:161-164 `=Own diet`: owner's personal notes, kept

VERDICT: END STATE -- 2 fact + 1 consistency fixed; no [fact] issues remain; only cosmetic items left (<=1 per file)
