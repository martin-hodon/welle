// detail.js -- THE TEXT of the choice (the bottom pane; select.js asks): for a LINE where it is (its headers, links up),
// itself and what is under it, its years, its siblings (chosen from a list: the file is not in the middle then), where
// else the notes name it (by file), and what its lenses know in words (the element's isotopes, the taxon's fact, the
// place's coordinates). For an element, a particle, a taxon or a molecule: theirs.
import { D, el, rich, label, crumbs, fileHash, colour, isHead, spanText } from "./data.js";
import { NAMES, SYMBOLS, mol, elementFacts } from "./chem.js";
import { particle, particleFacts, KIND } from "./particles.js";
import { formulaOf } from "./mol.js";
import { taxonFacts } from "./tree.js";
import { chooseLine } from "./select.js";

const MAX_UNDER = 40, MAX_ELSEWHERE = 24, MAX_SIBLINGS = 16;

// -> { title, sub, body }
export function detailOf(choice, found) {
  const facts = () => found.filter((f) => f.lens.facts && f.s.own).map((f) => f.lens.facts(f.s)).filter(Boolean);
  if (choice.kind === "line") return lineDetail(choice, found, facts);
  if (choice.kind === "element") return { title: `${SYMBOLS[choice.z - 1]} · ${NAMES[choice.z - 1]}`, sub: `element ${choice.z}`, body: el("div", "detail", elementFacts(choice.z)) };
  if (choice.kind === "particle") { const p = particle(choice.id); return { title: `${p.sym} · ${p.name}`, sub: KIND[p.kind].one, body: el("div", "detail", particleFacts(p)) }; }
  if (choice.kind === "taxon") { const n = D.tree[choice.i]; return { title: n[0] + (n[5] ? " †" : ""), sub: "taxon", body: el("div", "detail", taxonFacts(choice.i)) }; }
  if (choice.kind === "molecule") return moleculeDetail(choice);
  return { title: "", sub: "", body: el("div") };
}

function lineDetail({ fi, li }, found, facts) {
  const f = D.files[fi], L = f.lines, [k, t, , tl, y] = L[li], body = el("div", "detail");
  body.style.setProperty("--c", colour(f.folder));
  // where: the file, its headers (each a choice of its own)
  const where = el("nav", "d-where");
  // (the file's name: its top in the notes; from a list -- the search, the timeline -- the line in its file)
  const inList = document.body.dataset.view !== "notes", fileA = el("a", "", f.name + (inList ? " ↗" : ""));
  fileA.href = inList ? fileHash(fi, li) : fileHash(fi); if (inList) fileA.title = "open this line in its file";
  where.append(fileA);
  const isTitle = (p) => p === 0 && L[0][0] === "H";                     // (the file's title: its name is shown already)
  for (const p of crumbs(fi, li)) if (!isTitle(p)) where.append(" › ", lineLink(fi, p));
  body.append(where);
  // the line, and what is under it (folded deeper than MAX_UNDER lines)
  body.append(el("div", "d-line" + (isHead(k) ? " head" : ""), rich(t, tl, f.folder)));
  if (y) body.append(el("div", "d-years", "⧗ " + spanText(y)));
  if (f.end[li] > li) {
    const under = el("div", "d-under"), base = depthOf(fi, li);
    for (let j = li + 1; j <= f.end[li] && j <= li + MAX_UNDER; j++) {
      if (!L[j][0] || L[j][0] === "|") continue;                          // (blank lines and table rows)
      const r = el("div", "d-row", rich(L[j][1], L[j][3], f.folder)); r.style.paddingLeft = (depthOf(fi, j) - base - 1) * 14 + "px";
      r.onclick = () => chooseLine(fi, j); r.title = "choose this line";
      if (L[j][4]) r.append(el("span", "d-y", spanText(L[j][4])));
      under.append(r);
    }
    if (f.end[li] > li + MAX_UNDER) under.append(el("div", "mute", `… ${f.end[li] - li - MAX_UNDER} more lines`));
    body.append(under);
  }
  // beside it: its siblings under the same header (from a list only: in the notes they are in the middle)
  if (inList) {
    const sib = siblingsOf(fi, li);
    if (sib.length > 1) {
      const box = el("div", "d-sibs", el("div", "d-h", "beside it"));
      for (const j of sib) {
        const a = lineLink(fi, j, 40); if (j === li) a.className = "me";
        box.append(a);
      }
      body.append(box);
    }
  }
  // elsewhere: the lines that name this one's entries, by file (the file named once, its lines under it)
  const hits = mentionsOf(fi, li);
  if (hits.length) {
    const box = el("div", "d-else", el("div", "d-h", `named elsewhere · ${hits.length}`));
    let lastFile = -1;
    for (const [hf, hl] of hits.slice(0, MAX_ELSEWHERE)) {
      const F = D.files[hf];
      if (hf !== lastFile) { const w = el("div", "d-file", F.name); w.style.color = colour(F.folder); box.append(w); lastFile = hf; }
      const r = el("div", "d-row", rich(F.lines[hl][1], F.lines[hl][3], F.folder));
      r.onclick = () => { location.hash = fileHash(hf, hl); }; r.title = "go there";
      box.append(r);
    }
    if (hits.length > MAX_ELSEWHERE) box.append(el("div", "mute", `… and ${hits.length - MAX_ELSEWHERE} more`));
    body.append(box);
  }
  // what the lenses know of it in words
  const fs = facts(); if (fs.length) body.append(el("div", "d-facts", ...fs));
  const lenses = found.length ? `${found.length} to see →` : "";
  return { title: label(fi, li, 70), sub: lenses, body };
}

// a molecule: its formula and the lines that write it
function moleculeDetail({ tok, name }) {
  const m = mol(tok), body = el("div", "detail");
  body.append(el("div", "d-line", `${name} · ${m ? formulaOf(m) : tok}`));
  const lines = D.chem.filter((c) => c[2] === tok);
  if (lines.length) {
    const box = el("div", "d-else", el("div", "d-h", `in the notes · ${lines.length}`));
    for (const [fi, li] of lines.slice(0, MAX_ELSEWHERE)) {
      const F = D.files[fi], r = el("div", "d-row", el("span", "d-file", F.name), " ", rich(F.lines[li][1], F.lines[li][3], F.folder));
      r.onclick = () => { location.hash = fileHash(fi, li); };
      box.append(r);
    }
    body.append(box);
  }
  return { title: name, sub: "molecule", body };
}

// the lines elsewhere that name an entry of this line, each once, in the files' order
function mentionsOf(fi, li) {
  const hits = new Map();
  for (const e of D.byLine.get(fi + ":" + li) || []) for (const h of D.mentions[e] || []) hits.set(h[0] + ":" + h[1], h);
  return [...hits.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

// the lines at the same depth under the same header (each one's own lines skipped), a window of MAX_SIBLINGS round it
function siblingsOf(fi, li) {
  const f = D.files[fi], up = crumbs(fi, li).at(-1) ?? -1, depth = depthOf(fi, li), out = [];
  for (let j = up + 1; j <= (up < 0 ? f.lines.length - 1 : f.end[up]); j = Math.max(j, f.end[j] ?? j) + 1) {
    if (f.lines[j][0] && f.lines[j][0] !== "|" && depthOf(fi, j) === depth) out.push(j);
  }
  const at = out.indexOf(li), from = Math.max(0, Math.min(at - MAX_SIBLINGS / 2, out.length - MAX_SIBLINGS));
  return out.slice(from, from + MAX_SIBLINGS);
}

const depthOf = (fi, li) => crumbs(fi, li).length;
function lineLink(fi, p, n = 34) {
  const a = el("a", "", label(fi, p, n)); a.href = fileHash(fi, p);
  a.onclick = (ev) => { ev.preventDefault(); chooseLine(fi, p); };
  return a;
}
