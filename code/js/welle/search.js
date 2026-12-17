// search.js -- SEARCH over every line of the notes as one types: all the words typed, in any order, case and accents
// aside; a line whose name (a header, a term, another name) is the query first, then one whose name begins with it, then
// headers and terms that hold it, then the rest, shorter lines before longer. The box shows the best few (↑ ↓ Enter);
// "all results" opens them as a page, by folder.
import { D, $, el, fold, label, crumbs, fileHash, colour, isHead, fmt } from "./data.js";
import { choosable, markChosen } from "./listchoice.js";

let lines = null;   // [fi, li, folded text, folded name]
function build() {
  lines = [];
  D.files.forEach((f, fi) => f.lines.forEach(([k, t, , tl], li) => {
    if (!k || k === "|") return;
    lines.push([fi, li, fold(t), fold(isHead(k) ? t : tl ? t.slice(0, tl) : "")]);
  }));
}

export function find(q, limit = 300) {
  if (!lines) build();
  const words = fold(q).split(/\s+/).filter(Boolean); if (!words.length) return [];
  const whole = words.join(" "), out = [];
  for (const [fi, li, t, name] of lines) {
    if (!words.every((w) => t.includes(w))) continue;
    const bare = name.replace(/\s*[(\[].*$/, "");
    let s = bare === whole ? 1000 : bare.startsWith(whole) ? 600 : name.includes(whole) ? 300 : 0;
    if (isHead(D.files[fi].lines[li][0])) s += 120;
    if (new RegExp("(^|\\W)" + whole.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(t)) s += 60;
    s -= Math.min(100, t.length / 4);
    out.push([s, fi, li]);
  }
  out.sort((a, b) => b[0] - a[0]);
  return out.slice(0, limit).map(([, fi, li]) => [fi, li]);
}

// a result: where (file › headers), the line with the words marked
function resultRow(fi, li, q) {
  const f = D.files[fi], a = el("a", "result"); a.href = fileHash(fi, li); a.dataset.line = fi + ":" + li;
  const where = [f.name, ...crumbs(fi, li).filter((p) => p > 0 || f.lines[p][0] !== "H").map((p) => label(fi, p, 28))].join(" › ");
  const w = el("span", "result-where", where); w.style.color = colour(f.folder);
  a.append(w, el("span", "result-text", mark(f.lines[li][1], q)));
  return a;
}
function mark(text, q) {
  const words = q.trim().split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const frag = document.createDocumentFragment(); if (!words.length) { frag.append(text); return frag; }
  let at = 0;
  for (const m of text.matchAll(new RegExp(words.join("|"), "gi"))) { frag.append(text.slice(at, m.index), el("mark", "", m[0])); at = m.index + m[0].length; }
  frag.append(text.slice(at)); return frag;
}

// the box under the search field
let sel = 0, shown = [];
export function initSearch(go) {
  const q = $("q"), box = $("found");
  q.placeholder = `Search ${fmt(D.files.reduce((s, f) => s + f.size, 0))} lines…  ( / )`;
  const fill = () => {
    const v = q.value.trim(); box.replaceChildren(); sel = 0;
    if (!v) { box.hidden = true; return; }
    const all = find(v); shown = all.slice(0, 8);
    shown.forEach(([fi, li], k) => { const r = resultRow(fi, li, v); r.classList.toggle("sel", k === 0); r.onclick = () => { box.hidden = true; }; box.append(r); });
    const more = el("a", "result more", all.length ? `all ${all.length >= 300 ? "300+" : all.length} results →` : "nothing found");
    more.href = `#/search/${encodeURIComponent(v)}`; more.onclick = () => { box.hidden = true; };
    box.append(more); box.hidden = false;
  };
  q.oninput = fill;
  q.onfocus = () => { if (q.value.trim()) fill(); };
  q.onkeydown = (ev) => {
    const rows = [...box.querySelectorAll(".result")];
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); sel = (sel + (ev.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length; rows.forEach((r, k) => r.classList.toggle("sel", k === sel)); rows[sel]?.scrollIntoView({ block: "nearest" }); }
    if (ev.key === "Enter") { const r = rows[sel]; if (r) { location.hash = r.getAttribute("href"); box.hidden = true; q.blur(); } }
    if (ev.key === "Escape") { box.hidden = true; q.blur(); }
  };
  document.addEventListener("click", (ev) => { if (!ev.target.closest(".search")) box.hidden = true; });
  document.addEventListener("keydown", (ev) => { if (ev.key === "/" && document.activeElement.tagName !== "INPUT") { ev.preventDefault(); q.focus(); q.select(); } });
}

// the results as a page: by folder (chips that narrow them), each with where it is
export function showSearch(qs) {
  const main = $("main"), all = find(qs, 2000); main.replaceChildren();
  $("q").value = qs;
  main.append(el("h1", "view-title", `“${qs}”`), el("div", "view-sub", `${fmt(all.length)} lines`));
  const by = new Map(); for (const r of all) { const fo = D.files[r[0]].folder; by.set(fo, (by.get(fo) || 0) + 1); }
  const chips = el("div", "chips"), list = el("div", "results-page");
  let only = null;
  const fill = () => { list.replaceChildren(); for (const [fi, li] of all.filter(([fi]) => !only || D.files[fi].folder === only).slice(0, 500)) list.append(resultRow(fi, li, qs)); markChosen(false); };
  for (const [fo, n] of [...by].sort((a, b) => b[1] - a[1])) {
    const c = el("button", "chip", `${D.folders.find((x) => x.id === fo).name} ${n}`); c.style.setProperty("--c", colour(fo));
    c.onclick = () => { only = only === fo ? null : fo; for (const x of chips.children) x.classList.toggle("on", x === c && only); fill(); };
    chips.append(c);
  }
  main.append(chips, list); fill(); choosable(list);
}
