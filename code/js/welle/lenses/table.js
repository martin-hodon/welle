// lenses/table.js -- TABLE (2026-12-17, docs/notes-structure.md section 3): the terms of a section as rows, their
// FACETS as columns -- the `- label: value` items written under each term (a story's protagonists and antagonists, a
// crop's yield and production, a nutrient's function, source and deficit, a disease's cause, symptoms and treatment).
// No data but the notes'. A label is a column where 2 or more of the terms write it; labels that mean one thing are one
// column (`causes` is `cause`, `characters` and `heroes` are `protagonists`). A section is a table where 3 or more of
// its terms have facets in 2 or more shared columns. A click on a row chooses its term; on a cell, its facet's line.
import { D, el, label } from "../data.js";
import { caption, fillArea, factRow } from "./util.js";
import { chooseLine } from "../select.js";

const MIN_ROWS = 3, MIN_COLS = 2, MAX_ROWS = 60, MAX_COLS = 8;
// (labels folded to one column: plurals to singulars, and the synonyms the notes use)
const SAME = { causes: "cause", characters: "protagonists", heroes: "protagonists", hero: "protagonists", villains: "antagonists",
  villain: "antagonists", symptom: "symptoms", treatments: "treatment", sources: "source", functions: "function",
  languages: "language", religions: "religion", flags: "flag", yields: "yield" };
const fold = (s) => { const k = s.trim().toLowerCase(); return SAME[k] ?? k; };

// a facet: an item `- label: value` whose label is short (a word or two) -- not a sub-term (`- Casuarius [Cassowary]: …`)
function facetOf(fi, li) {
  const [k, t, , tl] = D.files[fi].lines[li];
  if (k !== "-" && k !== "--" || !tl) return null;
  const name = t.slice(0, tl);
  if (name.length > 24 || name.split(/\s+/).length > 3 || /[\[(=\/]/.test(name) || /^[\d~<>]/.test(name)) return null;   // (`3 Mt: …`: a value, not a label)
  return { col: fold(name), value: t.slice(tl + 1).trim(), li };
}

const made = new Map();
function tableUnder(fi, p) {
  const key = fi + ":" + p;
  if (made.has(key)) return made.get(key);
  const f = D.files[fi], rows = [];
  for (let j = p + 1; j <= f.end[p] && rows.length < MAX_ROWS; j = f.end[j] + 1) {
    const cells = new Map();
    for (let c = j + 1; c <= f.end[j]; c = f.end[c] + 1) {
      const x = facetOf(fi, c);
      if (x && !cells.has(x.col)) cells.set(x.col, x);
    }
    if (cells.size) rows.push({ li: j, cells });
  }
  const count = new Map();
  for (const r of rows) for (const c of r.cells.keys()) count.set(c, (count.get(c) || 0) + 1);
  const cols = [...count].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, MAX_COLS).map(([c]) => c);
  // (the columns in the order the notes write them: by their mean place under a term)
  const at = (c) => { let s = 0, n = 0; for (const r of rows) { const i = [...r.cells.keys()].indexOf(c); if (i >= 0) { s += i; n++; } } return s / n; };
  cols.sort((a, b) => at(a) - at(b));
  const kept = rows.filter((r) => cols.filter((c) => r.cells.has(c)).length >= 1);
  const out = kept.length >= MIN_ROWS && cols.length >= MIN_COLS ? { head: p, rows: kept, cols } : null;
  made.set(key, out);
  return out;
}

// a line's tables: the one its term is a row of (a facet's line: its term's), and the one of its own terms
function tablesAt(fi, li) {
  const L = D.files[fi].lines, out = [];
  let term = li;
  if (facetOf(fi, li) && L[li][2] >= 0) term = L[li][2];
  const p = L[term][2];
  const among = p >= 0 ? tableUnder(fi, p) : null;
  if (among?.rows.some((r) => r.li === term)) out.push({ ...among, fi, chosen: term });
  const own = tableUnder(fi, li);
  if (own) out.push({ ...own, fi, chosen: -1, under: true });
  return out;
}

export default {
  id: "table", label: "table", icon: "▦",
  find(choice) {
    if (choice.kind !== "line") return [];
    return tablesAt(choice.fi, choice.li).map((s) => ({ ...s, own: true, name: label(choice.fi, s.head, 40),
      tab: s.under ? `${label(choice.fi, s.head, 14)} · table` : `table · ${s.rows.length}` }));
  },
  show(s, stage) {
    caption(stage, s.name, `${s.rows.length} rows · ${s.cols.join(", ")} · a click chooses the line`);
    const area = fillArea(stage); area.classList.add("tbl");
    const table = el("table", "tbl-table"), head = el("tr", "", el("th", "", ""));
    for (const c of s.cols) head.append(el("th", "", c));
    table.append(el("thead", "", head));
    const body = el("tbody");
    for (const r of s.rows) {
      const name = el("th", "", label(s.fi, r.li, 32));
      name.onclick = () => chooseLine(s.fi, r.li);
      const tr = el("tr", r.li === s.chosen ? "on" : "", name);
      for (const c of s.cols) {
        const x = r.cells.get(c), td = el("td", "", x ? x.value : "");
        if (x) { td.title = D.files[s.fi].lines[x.li][1]; td.onclick = () => chooseLine(s.fi, x.li); }
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(body); area.append(table);
    requestAnimationFrame(() => area.querySelector("tr.on")?.scrollIntoView({ block: "nearest" }));
  },
  facts(s) { return factRow(`${s.rows.length} × ${s.cols.length}`, ` a table of ${s.cols.join(", ")}`); },
};
