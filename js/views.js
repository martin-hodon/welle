// views.js -- the views besides a file: HOME (the folders as cards, what was read last, a line at random), a FOLDER
// (its files with what is in them), the TIMELINE (every dated line of the notes), the A–Z INDEX (every name),
// CARDS (a term asked, its fact shown on a click: learning from the notes) and the GALLERY (welle's pictures).
import { D, $, el, rich, label, crumbs, fileHash, colour, isHead, fmt, fold, spanText, yearText, recent } from "./data.js";
import { gantt, ticks } from "./gantt.js";

const title = (t, sub) => [el("h1", "view-title", t), sub ? el("div", "view-sub", sub) : null];
const folderName = (id) => D.folders.find((x) => x.id === id)?.name ?? id;
const where = (fi, li) => [D.files[fi].name, ...crumbs(fi, li).filter((p) => isHead(D.files[fi].lines[p][0]) && D.files[fi].lines[p][0] !== "H").map((p) => label(fi, p, 28))].join(" › ");
// a random line that is a term with its fact, from these folders
function randomTerm(folders) {
  for (let n = 0; n < 500; n++) {
    const fi = Math.floor(Math.random() * D.files.length), f = D.files[fi];
    if (folders && !folders.has(f.folder)) continue;
    const ls = f.lines.map((l, i) => [l, i]).filter(([l]) => l[3] >= 3 && l[1].length > l[3] + 10);
    if (ls.length) { const [, li] = ls[Math.floor(Math.random() * ls.length)]; return [fi, li]; }
  }
  return null;
}

// ---- HOME -----------------------------------------------------------------------------------------------------------
export function showHome() {
  const main = $("main"); main.replaceChildren(); document.title = "welle";
  const lines = D.files.reduce((s, f) => s + f.size, 0);
  main.append(el("div", "hero", el("h1", "", "welle"), el("p", "", `${fmt(lines)} lines of notes in ${D.files.length} files · ${fmt(D.entries.length)} names · ${fmt(D.dates.length)} dated lines`)));
  const r = recent();
  if (r.length) {
    const row = el("div", "recent", el("span", "label", "continue"));
    for (const id of r) { const fi = D.files.findIndex((f) => f.id === id), a = el("a", "chip", D.files[fi].name); a.href = fileHash(fi); a.style.setProperty("--c", colour(D.files[fi].folder)); row.append(a); }
    main.append(row);
  }
  // a line at random: something to read now
  const pick = randomTerm(null);
  if (pick) {
    const [fi, li] = pick, f = D.files[fi], card = el("a", "random-card"); card.href = fileHash(fi, li);
    card.append(el("span", "label", "at random"), el("div", "random-text", rich(f.lines[li][1], f.lines[li][3], f.folder)), el("span", "random-where", where(fi, li)));
    main.append(card);
  }
  const grid = el("div", "folder-grid");
  for (const fo of D.folders) {
    const c = el("a", "folder-card"); c.href = `#/folder/${fo.id}`; c.style.setProperty("--c", colour(fo.id));
    const top = fo.files.map((i) => D.files[i]).sort((a, b) => b.size - a.size).slice(0, 6).map((f) => f.name).join(" · ");
    c.append(el("h2", "", fo.name), el("div", "folder-stats", `${fo.files.length} files · ${fmt(fo.size)} lines`), el("div", "folder-files", top));
    const bar = el("div", "folder-bar"); bar.style.width = Math.max(4, 100 * fo.size / Math.max(...D.folders.map((x) => x.size))) + "%"; c.append(bar);
    grid.append(c);
  }
  main.append(grid);
}

// ---- A FOLDER: its files, each with its sections -----------------------------------------------------------------------
export function showFolder(id) {
  const fo = D.folders.find((x) => x.id === id), main = $("main"); main.replaceChildren(); document.title = `${fo.name} · welle`;
  main.append(...title(fo.name, `${fo.files.length} files · ${fmt(fo.size)} lines`));
  const grid = el("div", "file-grid");
  for (const fi of fo.files) {
    const f = D.files[fi], c = el("a", "file-card"); c.href = fileHash(fi); c.style.setProperty("--c", colour(f.folder));
    const secs = f.lines.map((l, i) => [l[0], i]).filter(([k]) => k === "#" || k === "##").map(([, i]) => label(fi, i, 26));
    c.append(el("h3", "", f.name), el("div", "folder-stats", [`${fmt(f.size)} lines`, f.terms ? `${fmt(f.terms)} terms` : "", f.dated ? `${f.dated} dated` : ""].filter(Boolean).join(" · ")),
      el("div", "folder-files", secs.slice(0, 12).join(" · ") + (secs.length > 12 ? ` · +${secs.length - 12}` : "")));
    grid.append(c);
  }
  main.append(grid);
}

// ---- THE TIMELINE: every dated line -- an overview of all time (log years before now: the deep past compressed),
//      a span chosen on it by dragging (or an era), and the lines of that span as bars -------------------------------
const NOW = new Date().getFullYear() + 1, DEEP = Math.log10(4.6e9);
const u = (y) => 1 - Math.log10(Math.max(1, NOW - y)) / DEEP;       // 0 the Earth's start .. 1 now
const yOf = (v) => Math.round(NOW - 10 ** ((1 - v) * DEEP));
const ERAS = [["deep time", -4.6e9, -10000], ["prehistory", -10000, -3000], ["antiquity", -3000, 500], ["middle ages", 500, 1500], ["early modern", 1500, 1800],
  ["19th century", 1800, 1914], ["20th century", 1900, 2000], ["recent", 1945, NOW]];
let T = { a: -3000, b: 500, only: null };
export function showTimeline(params) {
  if (params.get("from")) T.a = +params.get("from"); if (params.get("to")) T.b = +params.get("to");
  const main = $("main"); main.replaceChildren(); document.title = "timeline · welle";
  main.append(...title("Timeline", `${fmt(D.dates.length)} dated lines, from the Earth's start to now`));
  const eras = el("div", "chips");
  for (const [n, a, b] of ERAS) { const c = el("button", "chip", n); c.onclick = () => { T.a = a; T.b = b; draw(); }; eras.append(c); }
  const folders = el("div", "chips");
  const canvas = el("canvas", "overview"), info = el("div", "view-sub"), list = el("div", "");
  main.append(eras, el("div", "overview-box", canvas), info, folders, list);
  const by = new Map(); for (const d of D.dates) { const fo = D.files[d[2]].folder; by.set(fo, (by.get(fo) || 0) + 1); }
  for (const [fo, n] of [...by].sort((a, b) => b[1] - a[1])) {
    const c = el("button", "chip", `${folderName(fo)} ${n}`); c.style.setProperty("--c", colour(fo));
    c.onclick = () => { T.only = T.only === fo ? null : fo; draw(); }; folders.append(c);
  }
  // the overview: the dated lines by when (each bin's lines stacked by folder), the span chosen shaded; drag to choose
  const W = () => canvas.clientWidth, H = 90, BINS = 240;
  const hist = Array.from({ length: BINS }, () => new Map());
  for (const [a, b, fi] of D.dates) { const k = Math.min(BINS - 1, Math.floor(u((a + b) / 2) * BINS)), fo = D.files[fi].folder; hist[k].set(fo, (hist[k].get(fo) || 0) + 1); }
  const top = Math.max(...hist.map((m) => [...m.values()].reduce((s, v) => s + v, 0)));
  function paint() {
    const w = W(), dpr = devicePixelRatio || 1; canvas.width = w * dpr; canvas.height = H * dpr; canvas.style.height = H + "px";
    const g = canvas.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, w, H);
    const cs = getComputedStyle(document.body);
    g.fillStyle = cs.getPropertyValue("--sel"); g.fillRect(u(T.a) * w, 0, Math.max(2, (u(T.b) - u(T.a)) * w), H - 16);
    hist.forEach((m, k) => {
      let y = H - 16;
      for (const [fo, n] of m) { if (T.only && fo !== T.only) continue; const h = (H - 22) * Math.sqrt(n / top) * (n / [...m.values()].reduce((s, v) => s + v, 0)); g.fillStyle = colour(fo); g.fillRect((k / BINS) * w, y - h, w / BINS + 0.5, h); y -= h; }
    });
    g.fillStyle = cs.getPropertyValue("--mute"); g.font = "11px system-ui, sans-serif"; g.textAlign = "center";
    let right = -Infinity;                                             // (a label that would touch the last one: left out)
    for (const [t, s] of [[-4e9, "4 Ga"], [-5e8, "500 My"], [-6.6e7, "66 My"], [-2e6, "2 My"], [-1e5, "100k"], [-10000, "10,000 BC"], [-1000, "1000 BC"], [1000, "1000"], [1500, "1500"], [1800, "1800"], [1900, "1900"], [2000, "2000"]]) {
      const x = Math.min(w - 20, Math.max(20, u(t) * w)), half = g.measureText(s).width / 2 + 4;
      if (x - half < right) continue;
      g.fillText(s, x, H - 3); right = x + half;
    }
  }
  let drag = null;
  canvas.onpointerdown = (ev) => { drag = ev.offsetX / W(); canvas.setPointerCapture(ev.pointerId); };
  canvas.onpointermove = (ev) => { if (drag == null) return; const v = ev.offsetX / W(); T.a = yOf(Math.min(drag, v)); T.b = yOf(Math.max(drag, v)); paint(); };
  canvas.onpointerup = (ev) => { if (drag == null) return; const v = ev.offsetX / W(); if (Math.abs(v - drag) < 0.004) { const y = yOf(v), r = Math.max(10, Math.abs(NOW - y) * 0.15); T.a = Math.round(y - r); T.b = Math.round(Math.min(NOW, y + r)); } drag = null; draw(); };
  function draw() {
    history.replaceState(null, "", `#/timeline?from=${T.a}&to=${T.b}`);
    for (const c of folders.children) c.classList.toggle("on", c.textContent.startsWith(folderName(T.only ?? "") + " ") && !!T.only);
    paint();
    const rows = D.dates.filter(([a, b, fi]) => b >= T.a && a <= T.b && (!T.only || D.files[fi].folder === T.only))
      .sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    info.textContent = `${spanText([T.a, T.b])} · ${fmt(rows.length)} lines` + (rows.length > 400 ? " (the first 400 shown: choose a shorter span)" : "");
    list.replaceChildren(gantt(rows.slice(0, 400).map(([a, b, fi, li]) => ({ span: [a, b], name: label(fi, li, 50), folder: D.files[fi].folder, where: where(fi, li), go: () => { location.hash = fileHash(fi, li); } })), { range: [T.a, T.b] }));
  }
  requestAnimationFrame(draw);
  window.onresize = () => { if (location.hash.startsWith("#/timeline")) paint(); };
}

// ---- THE A–Z INDEX: every header, term and other name, by its first letter (or what is typed) ------------------------
export function showIndex(letter) {
  const main = $("main"); main.replaceChildren(); document.title = "index · welle";
  main.append(...title("Index", `${fmt(D.entries.length)} names: headers, terms, their other names`));
  const first = (e) => { const c = fold(e[0])[0] || "#"; return /[a-z]/.test(c) ? c.toUpperCase() : "#"; };
  const letters = [...new Set(D.entries.map(first))].sort();
  const bar = el("div", "letters"), filter = el("input", "filter"); filter.type = "search"; filter.placeholder = "names beginning with…";
  const list = el("div", "az");
  letter = letter || "A";
  for (const l of letters) { const a = el("a", l === letter ? "on" : "", l); a.href = `#/index/${l}`; bar.append(a); }
  const fill = () => {
    const q = fold(filter.value.trim());
    const es = D.entries.filter((e) => (q ? fold(e[0]).startsWith(q) : first(e) === letter));
    list.replaceChildren();
    for (const [name, fi, li, kind] of es.slice(0, 600)) {
      const f = D.files[fi], [, t, , tl] = f.lines[li], a = el("a", "az-row"); a.href = fileHash(fi, li);
      const n = el("span", "az-name", name); n.style.color = colour(f.folder);
      const fact = kind === "t" && tl ? t.slice(tl + 1).trim() : "";
      a.append(n, el("span", "az-where", where(fi, li)));
      if (fact) a.append(el("span", "az-fact", fact.length > 140 ? fact.slice(0, 139) + "…" : fact));
      list.append(a);
    }
    if (es.length > 600) list.append(el("div", "view-sub", `+ ${fmt(es.length - 600)} more: type to narrow`));
  };
  filter.oninput = fill;
  main.append(bar, filter, list); fill();
}

// ---- CARDS: a term asked, its fact (and items) shown on a click -- from the folders chosen --------------------------------
let C = { folders: null, right: 0, wrong: 0 };
export function showCards() {
  const main = $("main"); main.replaceChildren(); document.title = "cards · welle";
  main.append(...title("Cards", "a term from the notes: what was it? Click (or space) to see, then say whether you knew it"));
  const chips = el("div", "chips");
  for (const fo of D.folders) {
    const c = el("button", "chip" + (!C.folders || C.folders.has(fo.id) ? " on" : ""), fo.name); c.style.setProperty("--c", colour(fo.id));
    c.onclick = () => { C.folders ??= new Set(D.folders.map((x) => x.id)); if (C.folders.has(fo.id)) C.folders.delete(fo.id); else C.folders.add(fo.id); if (!C.folders.size) C.folders = null; showCards(); };
    chips.append(c);
  }
  const stage = el("div", "flash-stage"), score = el("div", "view-sub");
  main.append(chips, stage, score);
  let shown = false, pick = null;
  const next = () => {
    pick = randomTerm(C.folders); shown = false; stage.replaceChildren(); if (!pick) return;
    const [fi, li] = pick, f = D.files[fi], [, t, , tl] = f.lines[li];
    const card = el("div", "flash"); card.style.setProperty("--c", colour(f.folder));
    card.append(el("div", "flash-where", where(fi, li)), el("div", "flash-term", t.slice(0, tl)));
    const back = el("div", "flash-back"); back.hidden = true;
    back.append(el("div", "flash-fact", rich(t.slice(tl + 1).trim())));
    for (let j = li + 1, n = 0; j <= f.end[li] && n < 8; j++, n++) back.append(el("div", "flash-item", rich(f.lines[j][1], f.lines[j][3], f.folder)));
    const open = el("a", "flash-open", "open in the notes →"); open.href = fileHash(fi, li); back.append(open);
    const btns = el("div", "flash-btns"), knew = el("button", "go", "✓ knew it"), not = el("button", "", "✗ not yet"), show = el("button", "go", "show");
    knew.hidden = not.hidden = true;
    show.onclick = reveal; knew.onclick = () => { C.right++; next(); }; not.onclick = () => { C.wrong++; next(); };
    btns.append(show, knew, not);
    card.append(back, btns); card.onclick = (ev) => { if (ev.target === card || ev.target.closest(".flash-term")) reveal(); };
    function reveal() { if (shown) return; shown = true; back.hidden = false; show.hidden = true; knew.hidden = not.hidden = false; }
    stage.append(card);
    score.textContent = C.right + C.wrong ? `${C.right} known, ${C.wrong} not yet` : "";
  };
  document.onkeydown = (ev) => {
    if (!location.hash.startsWith("#/cards") || document.activeElement.tagName === "INPUT") return;
    if (ev.key === " ") { ev.preventDefault(); stage.querySelector(shown ? ".flash-btns button:not([hidden])" : ".flash-btns .go")?.click(); }
    if (shown && ev.key === "ArrowRight") stage.querySelectorAll(".flash-btns button")[1]?.click();
    if (shown && ev.key === "ArrowLeft") stage.querySelectorAll(".flash-btns button")[2]?.click();
  };
  next();
}

// ---- THE GALLERY: welle's pictures, each by the line naming it ---------------------------------------------------------
export function showGallery() {
  const main = $("main"); main.replaceChildren(); document.title = "gallery · welle";
  const ps = Object.entries(D.pics);
  main.append(...title("Gallery", `${ps.length} pictures from welle's pics/, each beside the line naming it`));
  const grid = el("div", "gallery");
  for (const [k, src] of ps.sort((a, b) => a[1].localeCompare(b[1]))) {
    const [fi, li] = k.split(":").map(Number), a = el("a", "shot"); a.href = fileHash(fi, li);
    const img = el("img"); img.src = "data/" + src; img.loading = "lazy"; img.alt = label(fi, li);
    a.append(img, el("span", "shot-name", label(fi, li, 40)), el("span", "shot-where", where(fi, li)));
    a.querySelector(".shot-where").style.color = colour(D.files[fi].folder);
    grid.append(a);
  }
  main.append(grid);
}
