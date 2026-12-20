// linelinks.mjs -- a link to a note line (`?l=271&t=Brandenburg (Potsdam)`, code/js/welle/data.js fileHash) still opens
// its line after the notes change: each file is shifted by one line added at its top (and, second pass, one line taken
// from it), then every line's link is resolved by the page's own lineFor. Prints how many open another line.
//
//   node tests/welle/linelinks.mjs          (from the welle folder; reads generated/welle/notes.json)
import { readFileSync } from "node:fs";
import { D, lineFor, fileHash } from "../../code/js/welle/data.js";

const notes = JSON.parse(readFileSync("generated/welle/notes.json", "utf8"));
const t40 = (s) => s.trim().slice(0, 40);
let total = 0;
const bad = { "added, links without n (old)": [], "removed, links without n (old)": [], "added, welle links": [], "removed, welle links": [] };
for (const f of notes.files) {
  const L = f.lines;
  D.files = [{ id: "x", lines: L }];
  const ns = L.map((_, i) => new URLSearchParams(fileHash(0, i).split("?")[1] || "").get("n"));   // (welle's own: which of the same text)
  const shifted = { added: [["", "a line added at the top"], ...L], removed: L.slice(1) }, by = { added: 1, removed: -1 };
  L.forEach((l, i) => { if (t40(l[1])) total++; });
  for (const how of ["added", "removed"]) {
    D.files = [{ id: "x", lines: shifted[how] }];
    L.forEach((l, i) => {
      const t = t40(l[1]); if (!t || (how === "removed" && !i)) return;
      for (const [kind, n] of [["links without n (old)", null], ["welle links", ns[i]]]) {
        const got = lineFor(0, i, t, n);
        if (got !== i + by[how]) bad[`${how}, ${kind}`].push(`${f.id}:${i} ${t} -> ${got - by[how]}`);
      }
    });
  }
}
// (back.json's entries: their `n`, counted by links.py, as fileHash counts it -- else a map link opens another line)
const back = JSON.parse(readFileSync("generated/welle/back.json", "utf8")), byId = new Map(notes.files.map((f) => [f.id, f]));
const nOff = [];
let entries = 0;
for (const kind of Object.values(back)) for (const [lines] of Object.values(kind)) for (const [id, li, , n] of lines) {
  const f = byId.get(id); if (!f) { nOff.push(`${id} missing`); continue; }
  entries++; D.files = [{ id, lines: f.lines }];
  const want = new URLSearchParams(fileHash(0, li).split("?")[1] || "").get("n");
  if ((want ?? null) !== (n == null ? null : String(n))) nOff.push(`${id}:${li} back.json n=${n}, fileHash n=${want}`);
}
console.log(`back.json: ${nOff.length} of ${entries} entries count their line otherwise than the page${nOff.length ? ", e.g. " + nOff.slice(0, 3).join("; ") : ""}`);
for (const [k, v] of Object.entries(bad)) console.log(`a line ${k}: ${v.length} of ${total} open another line${v.length ? ", e.g. " + v.slice(0, 3).join("; ") : ""}`);
process.exit(bad["added, welle links"].length + bad["removed, welle links"].length + nOff.length ? 1 : 0);
