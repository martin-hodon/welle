// reader.js -- a NOTES FILE as a page: its sections as cards (a `#` header begins one, `=` a group in it, `##` a part
// over them), its terms as definitions, its items nested under them with a guide line, each that has items of its own
// folded by its ▸. A section with four or more dated lines draws them as a timeline over itself (a bar a line, a click
// goes to it). A term or header named elsewhere in the notes has a badge -- how often -- that lists those lines. A line
// naming one of welle's pictures shows it. A line is CHOSEN by a click, or by ↑ ↓ (← → fold it): its text and what it
// shows go to the panes (select.js), the address keeps it (?l=). The file's outline is in the sidebar, under the file.
import { D, $, el, rich, headline, label, crumbs, fileHash, colour, isHead, spanText, fmt, recent } from "./data.js";
import { gantt } from "./gantt.js";
import { molChips } from "./chem.js";
import { treeChip } from "./tree.js";
import { chooseLine, chosen, onChoice } from "./select.js";
import { stepPending } from "./panes.js";

let tocObserver = null, shownFi = -1;

export function showFile(fi, li) {
  const f = D.files[fi], L = f.lines, main = $("main");
  recent(fi); shownFi = fi;
  main.replaceChildren();
  document.title = `${f.name} · welle`;
  // the head: where it is, what it is, how much
  const head = el("header", "file-head");
  head.style.setProperty("--c", colour(f.folder));
  const folder = D.folders.find((x) => x.id === f.folder);
  head.append(el("a", "pill", folder.name), el("h1", "", L[0]?.[0] === "H" ? L[0][1] : f.name));
  const stats = [`${fmt(f.size)} lines`, f.terms ? `${fmt(f.terms)} terms` : null, f.dated ? `${fmt(f.dated)} dated` : null].filter(Boolean);
  head.append(el("div", "file-stats", stats.join(" · ")));
  head.querySelector(".pill").href = `#/folder/${f.folder}`;
  main.append(head);

  const page = el("div", "page"); main.append(page);
  let card = null, body = null;
  const newCard = (cls) => { card = el("section", "card " + cls); body = el("div", "card-body"); card.append(body); page.append(card); return card; };
  const depth = (k) => (k === "t" ? 0 : k === "-" ? 1 : k === "--" ? 2 : k === "---" ? 3 : 0);
  const sections = [];          // [card, header line, its lines]
  L.forEach(([k, t, p, tl, y], i) => {
    if (i === 0 && k === "H") return;
    if (k === "##") { page.append(el("h2", "part", headline(t))); page.lastChild.id = "L" + i; card = body = null; return; }
    if (!k && !body) return;
    if (k === "#" || k === "H" || (!card && k)) {
      newCard(k === "#" || k === "H" ? "" : "loose");
      if (k === "#" || k === "H") { const h = el("h2", "card-title", headline(t)); h.id = "L" + i; card.prepend(h); badge(h, fi, i); molChips(h, fi, i); treeChip(h, fi, i); sections.push([card, i, []]); return; }
      sections.push([card, -1, []]);
    }
    if (!k) { if (body.lastChild && !body.lastChild.classList.contains("gap")) body.append(el("div", "gap")); return; }
    sections.at(-1)[2].push(i);
    if (k === "|") { body.append(el("hr", "sep")); return; }
    if (k === "=") { const h = el("h3", "group", headline(t)); h.id = "L" + i; badge(h, fi, i); molChips(h, fi, i); treeChip(h, fi, i); body.append(h); return; }
    const row = el("div", `row d${depth(k)}`); row.id = "L" + i; row.dataset.i = i;
    const text = el("div", "text", rich(t, tl, f.folder));
    if (f.end[i] > i) { const tw = el("button", "twisty", "▾"); tw.title = "fold"; tw.onclick = () => foldAt(page, f, i, tw); row.append(tw); }
    else row.append(el("span", "twisty none"));
    row.append(text);
    if (y) text.title = spanText(y);
    badge(row, fi, i); molChips(row, fi, i); treeChip(row, fi, i);
    const pic = D.pics[`${fi}:${i}`];
    if (pic) { const img = el("img", "pic"); img.src = welleRoot("generated/welle/" + pic); img.alt = label(fi, i); img.loading = "lazy"; row.classList.add("has-pic"); row.append(img); }
    body.append(row);
  });
  // a section's timeline: its dated lines (four or more), over the card's lines
  for (const [c, h, lines] of sections) {
    const dated = lines.filter((i) => L[i][4]);
    if (dated.length < 4) continue;
    const g = gantt(dated.map((i) => ({ span: L[i][4], name: label(fi, i, 44), folder: f.folder, go: () => goLine(i) })), { compact: true });
    const box = el("details", "section-time"); box.open = dated.length <= 40;
    box.append(el("summary", "", `timeline · ${dated.length} dated · ${spanText([Math.min(...dated.map((i) => L[i][4][0])), Math.max(...dated.map((i) => L[i][4][1]))])}`), g);
    c.querySelector(".card-body").before(box);
  }
  outline(fi);
  page.onclick = (ev) => {                                            // (a click on a line chooses it; its links stay links)
    if (ev.target.closest("a, button, summary, .g-row")) return;
    const r = ev.target.closest("[id^=L]"); if (r) choose(+r.id.slice(1));
  };
  if (li != null) requestAnimationFrame(() => goLine(li));
  else main.scrollTop = 0;
}

// ---- the chosen line: marked, kept in the address, followed by the panes -------------------------------------------
const choose = (li, soon = false) => chooseLine(shownFi, li, { soon });
onChoice((c) => {
  if (document.body.dataset.view !== "notes") return;                  // (a list's rows: code/js/welle/listchoice.js marks them)
  for (const r of document.querySelectorAll("#main .chosen")) r.classList.remove("chosen");
  if (c?.kind !== "line" || c.fi !== shownFi) return;
  const r = document.getElementById("L" + c.li); if (!r) return;
  r.classList.add("chosen"); r.scrollIntoView({ block: "nearest" });
});
// ↑ ↓ the line before, after (of those shown: a folded line is passed over); ← → fold, open it. Listening always, acting
// only while a file is read and its line chosen
document.addEventListener("keydown", (ev) => {
  if (document.body.dataset.view !== "notes" || ev.target.closest?.("input, textarea") || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if (stepPending()) { if (ev.key.startsWith("Arrow")) ev.preventDefault(); return; }   // (the choice not yet its own; the page not scrolled meanwhile)
  const c = chosen(); if (c?.kind !== "line" || c.fi !== shownFi) return;
  const rows = [...document.querySelectorAll("#main .page [id^=L]")].filter((r) => !r.hidden && r.offsetParent);
  const lineOf = (r) => +r.id.slice(1), at = rows.findIndex((r) => lineOf(r) === c.li);
  if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
    const down = ev.key === "ArrowDown";
    // (the chosen line itself folded away: the next shown line after it, or before it)
    const next = at >= 0 ? rows[at + (down ? 1 : -1)] : down ? rows.find((r) => lineOf(r) > c.li) : rows.findLast((r) => lineOf(r) < c.li);
    if (!next) return;
    ev.preventDefault(); choose(lineOf(next), true);
  } else if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
    const tw = rows[at]?.querySelector(":scope > .twisty:not(.none)"); if (!tw) return;
    const open = !tw.closest(".row").classList.contains("shut");
    if (open === (ev.key === "ArrowLeft")) { ev.preventDefault(); tw.click(); }   // (← folds an open line, → opens a folded one)
  }
});

// how often an entry of this line is named elsewhere -- a click lists those lines
function badge(row, fi, li) {
  const eis = D.byLine.get(fi + ":" + li) || [], hits = eis.flatMap((e) => D.mentions[e] || []);
  if (!hits.length) return;
  const b = el("button", "mentions", `↗ ${hits.length}`);
  b.title = `named in ${hits.length} other line${hits.length > 1 ? "s" : ""}`;
  b.onclick = (ev) => { ev.stopPropagation(); mentionsPop(b, eis.map((e) => D.entries[e][0]), hits); };
  row.append(b);
}
export function mentionsPop(anchor, names, hits) {
  const pop = $("pop"); pop.replaceChildren(el("div", "pop-head", `“${names[0]}” elsewhere`));
  const seen = new Set();
  for (const [fi, li] of hits) {
    const k = fi + ":" + li; if (seen.has(k)) continue; seen.add(k);
    const a = el("a", "pop-row"); a.href = fileHash(fi, li);
    const f = D.files[fi], cr = crumbs(fi, li).filter((p) => isHead(f.lines[p][0])).map((p) => label(fi, p, 30));
    a.append(el("span", "pop-where", [f.name, ...cr].join(" › ")), el("span", "pop-text", rich(D.files[fi].lines[li][1], D.files[fi].lines[li][3], f.folder)));
    a.querySelector(".pop-where").style.color = colour(f.folder);
    pop.append(a);
  }
  const r = anchor.getBoundingClientRect();
  pop.hidden = false;
  pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left)) + "px";
  pop.style.top = (r.bottom + 6 + pop.offsetHeight > innerHeight ? Math.max(8, r.top - pop.offsetHeight - 6) : r.bottom + 6) + "px";
}

// folding: a line's descendants hidden (its items, a term's whole list) -- each counting the folds over it
function foldAt(page, f, i, tw) {
  const row = tw.closest(".row"), shut = !row.classList.contains("shut");      // (the state is the row's class; ▾ ▸ only show it)
  row.classList.toggle("shut", shut); tw.textContent = shut ? "▸" : "▾";
  for (let j = i + 1; j <= f.end[i]; j++) {
    const r = page.querySelector(`#L${j}`); if (!r) continue;
    r.dataset.folds = (+(r.dataset.folds || 0)) + (shut ? 1 : -1); r.hidden = +r.dataset.folds > 0;
  }
}

// a line gone to (from elsewhere: a link, the timeline, the outline): in the middle of the page, flashed, and chosen
export function goLine(li) {
  const r = document.getElementById("L" + li); if (!r) return;
  for (const d of r.closest("details") ? [r.closest("details")] : []) d.open = true;
  r.scrollIntoView({ block: "center" });
  r.classList.remove("lit"); void r.offsetWidth; r.classList.add("lit");
  chooseLine(shownFi, li);
}

// the outline (in the sidebar, under the file: main.js puts it there): the file's headers; the one read marked
function outline(fi) {
  $("outline")?.remove();
  const toc = el("nav", "outline"), L = D.files[fi].lines; toc.id = "outline";
  const heads = L.map((l, i) => [l[0], i]).filter(([k, i]) => (k === "#" || k === "##" || k === "=") && i > 0);
  for (const [k, i] of heads) {
    const a = el("a", "toc-" + (k === "##" ? "part" : k === "#" ? "sec" : "grp"), label(fi, i, 40)); a.href = fileHash(fi, i); a.dataset.i = i;
    a.onclick = (ev) => { ev.preventDefault(); goLine(i); };
    toc.append(a);
  }
  if (heads.length < 3) return;
  document.querySelector(".tree-file.on")?.after(toc);
  tocObserver?.disconnect();
  tocObserver = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      for (const a of toc.querySelectorAll("a")) a.classList.toggle("on", a.dataset.i === e.target.id.slice(1));
    }
  }, { root: $("main"), rootMargin: "0px 0px -75% 0px" });
  for (const [, i] of heads) { const h = document.getElementById("L" + i); if (h) tocObserver.observe(h); }
}
