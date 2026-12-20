// rowscheck.mjs -- code/js/map/rows.js against code/tools/data.py: every list read by both, row by row, field by field.
//
//   node tests/map/rowscheck.mjs            (from the welle folder; runs local/venv/bin/python for data.py's side)
//
// Prints a line a list (ok, or the first differences) and exits 1 on any difference.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { typedRows, units, factsOf, EXACT } from "../../code/js/map/rows.js";

const py = existsSync("local/venv/bin/python") ? "local/venv/bin/python" : "python3";
const dump = execFileSync(py, ["-c", `
import json, sys, math; sys.path.insert(0, "code/tools"); import data, lists
fix = lambda v: None if isinstance(v, float) and math.isnan(v) else v
print(json.dumps({n: [{k: fix(v) for k, v in r.items()} for r in data.rows(n)] for n in lists.NAMES}))
print(json.dumps({n: data.units(n) for n in lists.NAMES}))
print(json.dumps({n: [{k: fix(v) for k, v in r.items()} for r in data.rows(n, exact=True)] for n in data.EXACT}))
`], { maxBuffer: 1 << 30 }).toString();
const [want, wantUnits, wantExact] = dump.trim().split("\n").map((l) => JSON.parse(l));

const read = (n, p) => { const f = `data/map/${n}.${p}.csv`; return existsSync(f) ? readFileSync(f, "utf8") : ""; };
const same = (a, b) => {
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);
  if (typeof a === "number" && typeof b === "number") return a === b || Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a));
  return (a ?? null) === (b ?? null);
};

let bad = 0;
for (const [n, rows] of Object.entries(want)) {
  const got = typedRows(read(n, "main"), read(n, "more"), n), diffs = [];
  const u = units(n, got.length ? Object.keys(got[0]) : []);
  if (JSON.stringify(u) !== JSON.stringify(wantUnits[n])) diffs.push(`units ${JSON.stringify(u)} vs ${JSON.stringify(wantUnits[n])}`);
  if (got.length !== rows.length) diffs.push(`${got.length} rows, data.py ${rows.length}`);
  for (let i = 0; i < Math.min(got.length, rows.length) && diffs.length < 4; i++) {
    for (const k of new Set([...Object.keys(rows[i]), ...Object.keys(got[i])])) {
      if (!same(got[i][k], rows[i][k])) { diffs.push(`row ${i} (${rows[i].name}) ${k}: ${JSON.stringify(got[i][k])} vs ${JSON.stringify(rows[i][k])}`); break; }
    }
  }
  console.log(`${n}: ${diffs.length ? diffs.join("; ") : `ok, ${rows.length} rows`}`);
  if (diffs.length) bad++;
}
// (the exact reading: the lists the facts table stands behind, with generated/map/facts.csv)
const F = factsOf(existsSync("generated/map/facts.csv") ? readFileSync("generated/map/facts.csv", "utf8") : "");
for (const [n, rows] of Object.entries(wantExact)) {
  const got = typedRows(read(n, "main"), read(n, "more"), n, F); let diff = got.length !== rows.length ? `${got.length} rows` : "";
  for (let i = 0; i < rows.length && !diff; i++)
    for (const k of new Set([...Object.keys(rows[i]), ...Object.keys(got[i])]))
      if (!same(got[i][k], rows[i][k])) { diff = `row ${i} (${rows[i].name}) ${k}: ${JSON.stringify(got[i][k])} vs ${JSON.stringify(rows[i][k])}`; break; }
  const n2 = got.filter((r) => r.exact).length;
  if (!diff && F.size && !n2) diff = "no row takes a fact (both readers agree, but on nothing)";
  console.log(`${n} exact: ${diff || `ok, ${n2} rows take a fact`}`);
  if (diff) bad++;
}
console.log(bad ? `${bad} lists differ` : "all lists read the same");
process.exit(bad ? 1 : 0);
