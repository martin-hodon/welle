// data.js -- the notes (data/notes.json) and their index (data/index.json: build/index.py), loaded once, and what
// every view asks of them: a line's breadcrumb, its descendants (the folding), its text made readable (years, other
// names, arrows), the folders' colours, years as written.
export const D = { folders: [], files: [], entries: [], mentions: {}, dates: [], pics: {}, chem: [], chemAt: new Map(), tree: [], taxonAt: new Map(), built: "", byLine: new Map(), end: [], folded: [] };

export const $ = (id) => document.getElementById(id);
export const el = (tag, cls, ...kids) => { const x = document.createElement(tag); if (cls) x.className = cls; for (const k of kids) if (k != null && k !== false) x.append(k); return x; };
export const fold = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export const fmt = (n) => n.toLocaleString("en-US");
const HEAD = new Set(["H", "##", "#", "="]);
export const isHead = (k) => HEAD.has(k);

// a colour a folder (its files', its terms', its bars on the timelines)
const COLOURS = { history: "#c2410c", science: "#2563eb", biology: "#15803d", nature: "#0d9488", geography: "#0369a1", economy: "#a16207",
  culture: "#be185d", stories: "#7c3aed", it: "#475569", life: "#ca8a04", abstract: "#6d28d9", topten: "#db2777", todo: "#64748b", "review/biology": "#16a34a" };
export const colour = (folder) => COLOURS[folder] ?? "#64748b";

export async function load() {
  const [notes, index, tree] = await Promise.all(["data/notes.json", "data/index.json", "data/tree.json"].map((u) => fetch(u).then((r) => r.json()).catch(() => ({}))));
  D.tree = tree.nodes || [];                                          // (the tree of life: [name, parent, also, fact, at, flags])
  D.tree.forEach((n, i) => { for (const [fi, li] of n[4]) if (!D.taxonAt.has(fi + ":" + li)) D.taxonAt.set(fi + ":" + li, i); });
  Object.assign(D, { folders: notes.folders, files: notes.files, built: notes.built, entries: index.entries, mentions: index.mentions, dates: index.dates, pics: index.pics, chem: index.chem || [] });
  for (const [fi, li, tok, name] of D.chem) { const k = fi + ":" + li; if (!D.chemAt.has(k)) D.chemAt.set(k, []); D.chemAt.get(k).push([tok, name]); }   // (a line's formulas: its ⚛)
  D.entries.forEach((e, i) => { const k = e[1] + ":" + e[2]; if (!D.byLine.has(k)) D.byLine.set(k, []); D.byLine.get(k).push(i); });
  // each line's last descendant (a header's: its section; a term's: its items) -- what folding it hides
  for (const f of D.files) {
    const end = f.lines.map((_, i) => i);
    f.lines.forEach((l, i) => { for (let p = l[2], n = 0; p >= 0 && n < 50; p = f.lines[p][2], n++) end[p] = Math.max(end[p], i); });
    f.end = end;
    f.terms = f.lines.filter((l) => l[3]).length; f.dated = f.lines.filter((l) => l[4]).length; f.size = f.lines.filter((l) => l[0] && l[0] !== "|").length;
  }
  for (const fo of D.folders) fo.size = fo.files.reduce((s, i) => s + D.files[i].size, 0);
}

// a line's label: a header's text, a term, else the line cut short
export function label(fi, li, max = 60) {
  const [k, t, , tl] = D.files[fi].lines[li];
  const s = isHead(k) ? t.replace(/:\s.*$/, "") : tl ? t.slice(0, tl) : t;
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}
// the lines above one: its headers, the term it is an item of ... (the file's title first)
export function crumbs(fi, li) {
  const out = [], L = D.files[fi].lines;
  for (let p = L[li][2], n = 0; p >= 0 && n < 50; p = L[p][2], n++) out.unshift(p);
  return out;
}
export const fileHash = (fi, li) => `#/notes/${D.files[fi].id}` + (li != null ? `?l=${li}` : "");

// ---- years as the notes write them: 650 BC, 8th century, 66 My ago ---------------------------------------------------
export function yearText(y) {
  if (y <= -1e6) return `${fmt(+(-y / 1e6).toPrecision(3))} My ago`;
  if (y <= -10000) return `${fmt(-y)} BC`;
  return y < 0 ? `${-y} BC` : `${y}`;
}
export function spanText([a, b]) {
  if (a === b) return yearText(a);
  if (b <= -1e6) return `${fmt(+(-a / 1e6).toPrecision(3))}–${fmt(+(-b / 1e6).toPrecision(3))} My ago`;
  if (b < 0) return `${fmt(-a)}–${fmt(-b)} BC`;
  return `${yearText(a)}–${b}`;
}

// ---- a line's text made readable: its term, its years and other names as chips, arrows as arrows -----------------------
const TOKENS = /(\[[^\]\n]{1,60}\]|\([^()\n]{1,80}\)|->|<-|<>|=>)/g;
const YEARISH = /\d{3,4}|\bBC\b|century|\bMy\b|\bMa\b/;
export function rich(text, tl = 0, folder = "") {
  const frag = document.createDocumentFragment();
  let rest = text;
  if (tl) {
    const term = el("span", "term", rich(text.slice(0, tl))); term.style.setProperty("--c", colour(folder));
    frag.append(term, el("span", "colon", ":")); rest = text.slice(tl + 1);
  }
  let at = 0;
  for (const m of rest.matchAll(TOKENS)) {
    if (m.index > at) frag.append(rest.slice(at, m.index));
    const s = m[0];
    if (s === "->" || s === "=>") frag.append(el("span", "op", "→"));
    else if (s === "<-") frag.append(el("span", "op", "←"));
    else if (s === "<>") frag.append(el("span", "op", "↔"));
    else if (YEARISH.test(s)) frag.append(el("span", "yr", s.slice(1, -1)));
    else if (s[0] === "[") frag.append(el("span", "aka", s.slice(1, -1)));
    else frag.append(el("span", "paren", s));
    at = m.index + s.length;
  }
  if (at < rest.length) frag.append(rest.slice(at));
  return frag;
}

// a header: its name, and what follows its colon muted (Carthage (814-146 BC): northwest Africa)
export function headline(text) {
  const m = /^([^:]{1,80}?):\s+(.+)$/.exec(text);
  if (!m) return rich(text);
  const frag = document.createDocumentFragment(); frag.append(rich(m[1]), el("span", "head-sub", rich(m[2]))); return frag;
}

// ---- remembered: the files opened last ----------------------------------------------------------------------------------
export function recent(fi) {
  let r = [];
  try { r = JSON.parse(localStorage.getItem("welle:recent") || "[]"); } catch { /* (storage blocked) */ }
  if (fi == null) return r.filter((id) => D.files.some((f) => f.id === id));
  r = [D.files[fi].id, ...r.filter((x) => x !== D.files[fi].id)].slice(0, 8);
  try { localStorage.setItem("welle:recent", JSON.stringify(r)); } catch { /* (storage blocked) */ }
  return r;
}
