// tree.js -- the TREE OF LIFE (#/tree/Mammalia): the taxa the biology notes name (data/tree.json, build/tree.py), a
// taxon chosen in the middle and what is under it round it -- as many levels as fit (about 150 at the rim), a branch
// a colour, the extinct hollow (†), one with more under it than shown its count (+12); a click goes to one, the middle
// back up. Beside it the taxon: its other names, its fact, its picture, its lines in the notes, what is under it. Or as
// a LIST (the outline of it, opened level by level; on a phone the first). A name typed finds a taxon (Latin or common).
import { D, $, el, fileHash, label, fold, crumbs, isHead } from "./data.js";

let kids = null, size = null;
function prep() {
  if (kids) return;
  const N = D.tree; kids = N.map(() => []); size = N.map(() => 1);
  N.forEach((n, i) => { if (n[1] >= 0) kids[n[1]].push(i); });
  for (let i = N.length - 1; i > 0; i--) size[N[i][1]] += size[i];   // (parents come before their children)
}
const names = (i) => [D.tree[i][0], ...(D.tree[i][2] ? D.tree[i][2].split(" / ") : [])];
export const taxonByName = (name) => { const f = fold(name); return D.tree.findIndex((n, i) => names(i).some((a) => fold(a) === f)); };
const pathTo = (i) => { const p = []; for (; i >= 0; i = D.tree[i][1]) p.unshift(i); return p; };
const href = (i) => "#/tree/" + encodeURIComponent(D.tree[i][0]);
const common = (i) => (D.tree[i][2] || "").split(" / ").find((a) => /^[A-Z][a-z]* ?[a-z]/.test(a) && !/^[A-Z][a-z]+$/.test(a) || /\s/.test(a)) || "";
const HUES = ["#d9534f", "#e8913a", "#c9a227", "#6aa84f", "#2f9e8f", "#3d85c6", "#6d5fd0", "#b55ab7", "#c76b8f", "#8c6d46", "#5f8a3a", "#4a6fa5"];
let mode = null;

export function showTree(name) {
  prep();
  const main = $("main");
  if (!D.tree.length) { main.replaceChildren(el("h1", "view-title", "Tree of life"), el("div", "mute", "data/tree.json is missing: run build/index.py.")); return; }
  let f = name ? taxonByName(name) : 0; if (f < 0) f = 0;
  try { mode ??= localStorage.getItem("welle:treeMode") || (innerWidth > 820 ? "radial" : "list"); } catch { mode ??= innerWidth > 820 ? "radial" : "list"; }
  document.title = `${D.tree[f][0]} · tree of life · welle`;
  main.replaceChildren(); main.dataset.view = "tree";
  const tools = el("div", "tree-tools"), find = el("div", "tree-find"), q = el("input"), hits = el("div", "tree-hits");
  q.type = "search"; q.placeholder = "find a taxon (Latin or common name)…"; hits.hidden = true;
  q.oninput = () => search(q, hits); q.onkeydown = (ev) => { if (ev.key === "Enter") hits.querySelector("a")?.click(); if (ev.key === "Escape") hits.hidden = true; };
  find.append(q, hits);
  const sw = el("div", "seg");
  for (const [m, t] of [["radial", "◎ tree"], ["list", "☰ list"]]) {
    const b = el("button", m === mode ? "on" : "", t);
    b.onclick = () => { mode = m; try { localStorage.setItem("welle:treeMode", m); } catch { /* (storage blocked) */ } showTree(D.tree[f][0]); };
    sw.append(b);
  }
  tools.append(find, sw);
  const crumb = el("div", "tree-path");
  for (const p of pathTo(f)) { if (crumb.childNodes.length) crumb.append(el("span", "sep", " › ")); const a = el("a", p === f ? "on" : "", D.tree[p][0]); a.href = href(p); crumb.append(a); }
  main.append(el("h1", "view-title", "Tree of life"),
    el("div", "view-sub", `${D.tree.length.toLocaleString("en-US")} taxa the biology notes name, put together by name across the files (the redo first); a click goes to one, the middle back up`),
    tools, crumb);
  const wrap = el("div", "tree-wrap");
  wrap.append(mode === "radial" ? radial(f) : list(f), info(f));
  main.append(wrap);
}

function search(q, hits) {
  const s = fold(q.value.trim()); hits.replaceChildren();
  if (s.length < 2) { hits.hidden = true; return; }
  const first = [], then = [];
  D.tree.forEach((n, i) => { const ns = names(i).map(fold); if (ns.some((a) => a.startsWith(s))) first.push(i); else if (ns.some((a) => a.includes(s))) then.push(i); });
  for (const i of [...first, ...then].slice(0, 14)) {
    const a = el("a", "", el("b", "", D.tree[i][0]), D.tree[i][2] ? el("span", "mute", " " + D.tree[i][2]) : "", el("span", "tree-in", " in " + (D.tree[D.tree[i][1]]?.[0] || "")));
    a.href = href(i); hits.append(a);
  }
  if (!hits.childNodes.length) hits.append(el("div", "mute", "none"));
  hits.hidden = false;
}

// ---- round: the taxon in the middle, levels as rings ----
function radial(f) {
  // (the biggest group shown opened first, while the rim holds no more than ~150: animals before the bacteria's species)
  const open = new Set([f]), lvl = new Map([[f, 0]]), BUDGET = innerWidth > 820 ? 120 : 60;
  let leaves = kids[f].length || 1;
  for (const c of kids[f]) lvl.set(c, 1);
  for (;;) {
    let best = -1;
    for (const [i, d] of lvl) if (!open.has(i) && kids[i].length && d < 7 && leaves - 1 + kids[i].length <= BUDGET && (best < 0 || size[i] > size[best])) best = i;
    if (best < 0) break;
    open.add(best); leaves += kids[best].length - 1;
    for (const c of kids[best]) lvl.set(c, lvl.get(best) + 1);
  }
  const depth = Math.max(1, ...lvl.values());
  const R = Math.max(150, Math.min(330, leaves * 3.2)), W = 2 * (R + 170), NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `${-W / 2} ${-W / 2} ${W} ${W}`); svg.setAttribute("class", "tree-svg");
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).append(e); return e; };
  const span = Math.min(2 * Math.PI, Math.max(leaves, 2) * 0.42), a0 = -span / 2;
  const pos = new Map(); let k = 0;
  const place = (i, d, hue) => {
    if (!open.has(i) || !kids[i].length) { pos.set(i, { a: a0 + (k++ + 0.5) / leaves * span, r: d / depth * R, d, hue }); return; }
    for (const c of kids[i]) place(c, d + 1, heads.get(c) ?? hue);
    const cs = kids[i].map((c) => pos.get(c).a);
    pos.set(i, { a: (Math.min(...cs) + Math.max(...cs)) / 2, r: d / depth * R, d, hue });
  };
  // (a branch a colour: the taxon's own, or -- where one holds most of it, Bilateria in Animalia -- that one's)
  let hs = [...kids[f]];
  for (let t = 0; t < 5; t++) {
    const big = hs.find((h) => open.has(h) && kids[h].length > 1 && size[h] > 0.5 * (size[f] - 1)); if (!big) break;
    hs = hs.flatMap((h) => h === big ? kids[h] : [h]);
  }
  const heads = new Map(hs.map((h, j) => [h, HUES[j % HUES.length]]));
  place(f, 0, "var(--mute)");
  const xy = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
  const links = mk("g", { class: "t-links" }), dots = mk("g", {}), words = mk("g", {});
  for (const [i, p] of pos) {
    if (i === f) continue;
    const q = pos.get(D.tree[i][1]), rm = q.r + (p.r - q.r) * 0.5;
    const [x1, y1] = xy(q.r, q.a), [x2, y2] = xy(rm, q.a), [x3, y3] = xy(rm, p.a), [x4, y4] = xy(p.r, p.a);
    const d = q.r === 0 ? `M0,0L${x3},${y3}L${x4},${y4}` : `M${x1},${y1}L${x2},${y2}A${rm},${rm} 0 ${Math.abs(p.a - q.a) > Math.PI ? 1 : 0} ${p.a > q.a ? 1 : 0} ${x3},${y3}L${x4},${y4}`;
    mk("path", { d, stroke: p.hue }, links);
  }
  for (const [i, p] of pos) {
    const n = D.tree[i], [x, y] = xy(p.r, p.a), more = !open.has(i) && kids[i].length ? size[i] - 1 : 0;
    const g = mk("a", { href: i === f && n[1] >= 0 ? href(n[1]) : href(i), class: "t-node" + (n[5] ? " x" : "") + (i === f ? " focus" : "") }, dots);
    mk("title", {}, g).textContent = `${n[0]}${n[2] ? ` (${n[2]})` : ""}${n[3] ? ": " + n[3] : ""}${i === f && n[1] >= 0 ? `\n(a click: up to ${D.tree[n[1]][0]})` : ""}`;
    mk("circle", { cx: x, cy: y, r: i === f ? 9 : Math.min(8, 2.6 + Math.log2(size[i]) * 0.9), fill: n[5] ? "var(--card)" : p.hue, stroke: p.hue }, g);
    const txt = n[0] + (n[5] ? " †" : "") + (more ? ` +${more}` : "");
    if (i === f) { mk("text", { x: 0, y: 26, class: "t-focus", "text-anchor": "middle" }, g).textContent = txt; continue; }
    const outer = !open.has(i) || !kids[i].length, deg = p.a * 180 / Math.PI - 90, flip = Math.cos(p.a - Math.PI / 2) < 0;
    if (outer) {
      const [lx, ly] = xy(p.r + 9, p.a);
      const t = mk("text", { x: lx, y: ly, class: "t-leaf", "text-anchor": flip ? "end" : "start", "dominant-baseline": "middle", transform: `rotate(${flip ? deg + 180 : deg} ${lx} ${ly})` }, g);
      t.textContent = txt;
      const c = common(i); if (c && leaves <= 90) { const s = mk("tspan", { class: "t-common" }, t); s.textContent = "  " + c; }
    } else {                                                          // (an inner one named where its branch has room for it)
      const cs = kids[i].map((c) => pos.get(c).a), room = (Math.max(...cs) - Math.min(...cs) + span / leaves) * p.r;
      if (room >= txt.length * 6.5) mk("text", { x: x, y: y - 9, class: "t-inner", "text-anchor": "middle" }, g).textContent = txt;
    }
  }
  const box = el("div", "tree-box"); box.append(svg);
  return box;
}

// ---- as a list: the outline, a level opened at a time ----
function list(f) {
  const box = el("div", "tree-list");
  const item = (i, lvl) => {
    const n = D.tree[i], a = el("a", "t-name" + (n[5] ? " x" : ""), n[0] + (n[5] ? " †" : "")); a.href = href(i);
    const row = el("span", "t-row", a, n[2] ? el("span", "mute", " " + n[2]) : "", kids[i].length ? el("span", "count", String(size[i] - 1)) : "");
    if (n[3]) row.title = n[3];
    if (!kids[i].length) return el("div", "t-leafrow", row);
    const d = el("details", ""), fill = () => { if (d.dataset.done) return; d.dataset.done = 1; for (const c of kids[i]) d.append(item(c, lvl + 1)); };
    d.append(el("summary", "", row)); d.ontoggle = () => d.open && fill();
    if (lvl === 0 || lvl === 1 && size[i] <= 40) { d.open = true; fill(); }      // (the taxon and its small groups open)
    return d;
  };
  box.append(item(f, 0));
  return box;
}

// ---- the taxon beside: names, fact, picture, its lines, what is under it ----
function info(f) {
  const n = D.tree[f], card = el("section", "card tree-info");
  card.append(el("h2", "card-title", n[0] + (n[5] ? " †" : "")));
  if (n[2]) card.append(el("div", "mute", n[2]));
  if (n[3]) card.append(el("p", "tree-fact", n[3]));
  const pic = n[4].map(([fi, li]) => D.pics[fi + ":" + li]).find(Boolean);
  if (pic) { const img = el("img", "tree-pic"); img.src = "data/" + pic; img.alt = n[0]; img.loading = "lazy"; card.append(img); }
  card.append(el("div", "mute small", f ? `${size[f] - 1 ? `${size[f] - 1} taxa under it` : "nothing under it in the notes"} · in ${D.tree[n[1]][0]}` : `${size[f] - 1} taxa`));
  if (n[4].length) {
    card.append(el("h3", "tree-h", "in the notes"));
    for (const [fi, li] of n[4]) {
      const fl = D.files[fi], a = el("a", "pop-row"); a.href = fileHash(fi, li);
      const cr = crumbs(fi, li).filter((p) => isHead(fl.lines[p][0])).map((p) => label(fi, p, 26));
      a.append(el("span", "pop-where", [fl.id.replace(/^review\/biology\//, "biology (redo)/"), ...cr].join(" › ")), el("span", "pop-text", fl.lines[li][1].length > 110 ? fl.lines[li][1].slice(0, 109) + "…" : fl.lines[li][1]));
      card.append(a);
    }
  }
  if (kids[f].length) {
    card.append(el("h3", "tree-h", "under it"));
    const chips = el("div", "chips");
    for (const c of kids[f]) { const a = el("a", "chip" + (D.tree[c][5] ? " x" : ""), D.tree[c][0], kids[c].length ? el("span", "count", String(size[c] - 1)) : ""); a.href = href(c); a.title = D.tree[c][3] || ""; chips.append(a); }
    card.append(chips);
  }
  return card;
}

// a line of the notes that names a taxon: its place in the tree, beside the line
export function treeChip(row, fi, li) {
  const i = D.taxonAt.get(fi + ":" + li); if (i == null || !i) return;
  const a = el("a", "tree-chip", "tree"); a.href = href(i); a.title = `${D.tree[i][0]} in the tree of life`;
  a.onclick = (ev) => ev.stopPropagation();
  row.append(a);
}
