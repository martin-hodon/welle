// main.js -- the page: the notes loaded, the SIDEBAR (the folders and their files, a filter over their names; a drawer
// on a phone), the views by the address hash:
//   #/                     home              #/folder/history        a folder's files
//   #/notes/<file>?l=120   a file, at a line #/search/<words>        all results
//   #/timeline?from=&to=   the timeline      #/index/A               the A–Z index
//   #/cards                cards             #/gallery               the pictures
//   #/elements/Na          the periodic table, an element chosen (code/js/welle/chem.js)
//   #/tree/Mammalia        the tree of life, a taxon in the middle (code/js/welle/tree.js)
// The notes, the elements, the tree, the search, the timeline, the A–Z and the gallery have the two PANES of the
// choice (code/js/welle/panes.js, code/js/welle/select.js): under the middle its text, on the right what it shows (a list's row chosen in
// place: code/js/welle/listchoice.js). Home, a folder and the cards are pages to go from: the middle only.
import { D, $, el, load, colour, fmt, fold, lineFor } from "./data.js";
import { showFile, goLine } from "./reader.js";
import { initSearch, showSearch } from "./search.js";
import { showHome, showFolder, showTimeline, showIndex, showCards, showGallery } from "./views.js";
import { showElements } from "./chem.js";
import { showTree } from "./tree.js";
import { initPanes, panesOn, phone, addressChanged, hideSheet, whenStepped } from "./panes.js";
import { emptyHint, clearChoice, chosen, select } from "./select.js";

// what the panes say while nothing is chosen, by view
const HINTS = {
  notes: "Click a line (or ↑ ↓) -- its text here, and on the right what it shows: its picture, molecule, place on the globe, figure, 3D model, live topic.",
  elements: "Click an element: its shells on the right, its configuration, isotopes and compounds here. A ⚛ turns a molecule. Under the table, the subatomic particles.",
  tree: "The taxon in the middle: its lineage on the right, its fact and lines here.",
  search: "Click a result (or ↑ ↓) to see it here and on the right; Enter or its file's name opens it in its file.",
  timeline: "Click a row (or ↑ ↓) to see it here and on the right; Enter or its file's name opens it in its file.",
  index: "Click a name (or ↑ ↓) to see it here and on the right; Enter or its file's name opens it in its file.",
  gallery: "Click a picture (or ↑ ↓) to see it here and on the right; Enter or its file's name opens it in its file.",
};

function sidebar() {
  const side = $("tree"), filter = $("tree-filter");
  const open = new Set(JSON.parse(localStorage.getItem("welle:open") || "[]"));
  const fill = () => {
    const q = fold(filter.value.trim()); side.replaceChildren();
    for (const fo of D.folders) {
      const files = fo.files.filter((i) => !q || fold(D.files[i].name).includes(q));
      if (q && !files.length) continue;
      const d = el("details", "tree-folder"); d.open = !!q || open.has(fo.id); d.dataset.id = fo.id;
      const s = el("summary", "", el("span", "dot"), fo.name, el("span", "count", fmt(fo.size))); s.querySelector(".dot").style.background = colour(fo.id);
      d.ontoggle = () => { if (q) return; d.open ? open.add(fo.id) : open.delete(fo.id); try { localStorage.setItem("welle:open", JSON.stringify([...open])); } catch { /* (storage blocked) */ } };
      d.append(s);
      for (const i of files) { const a = el("a", "tree-file", D.files[i].name, el("span", "count", fmt(D.files[i].size))); a.href = `#/notes/${D.files[i].id}`; a.dataset.id = D.files[i].id; d.append(a); }
      side.append(d);
    }
    mark();
  };
  filter.oninput = fill; fill();
}
// the file shown marked in the sidebar (its folder opened)
function mark() {
  const id = decodeURIComponent((location.hash.match(/^#\/notes\/([^?]+)/) || [])[1] || "");
  for (const a of document.querySelectorAll(".tree-file")) {
    const on = a.dataset.id === id; a.classList.toggle("on", on);
    if (on) { a.parentElement.open = true; a.scrollIntoView({ block: "nearest" }); if ($("outline")) a.after($("outline")); }
  }
  if (!id) $("outline")?.remove();
  for (const t of document.querySelectorAll("#tabs a")) t.classList.toggle("on", location.hash.startsWith(t.getAttribute("href").replace(/\/A$/, "")) && t.getAttribute("href") !== "#/");
}

function route() {
  const h = location.hash || "#/", [path, qs] = h.slice(1).split("?"), params = new URLSearchParams(qs || ""), parts = path.split("/").filter(Boolean);
  document.body.classList.remove("drawer");
  $("pop").hidden = true; document.onkeydown = null;
  const view = parts[0] || "home", main = $("main");
  document.body.dataset.view = view;
  // (the panes: kept for the views with HINTS; a view's choice cleared when it is left)
  const was = main.dataset.panes || "";
  panesOn(!!HINTS[view]);
  if (was !== view && view !== "notes") clearChoice();                 // (the notes decide below)
  main.dataset.panes = HINTS[view] ? view : "";
  emptyHint(HINTS[view] || "");
  if (view === "notes") {
    const id = decodeURIComponent(parts.slice(1).join("/")), fi = D.files.findIndex((f) => f.id === id);
    if (fi >= 0) {
      const l = lineFor(fi, params.get("l") != null ? +params.get("l") : null, params.get("t"), params.get("n")), c = chosen();
      // (the file shown already: a line chosen, or none -- its top; else the file drawn, the choice kept only where it
      // is this line already -- opened from a list's ↗ -- so the panes are not emptied and drawn again)
      if (main.dataset.file === id) { if (l != null) goLine(l); else { clearChoice(); main.scrollTop = 0; } }
      else { if (!(c?.kind === "line" && c.fi === fi && c.li === l)) clearChoice(); showFile(fi, l); main.dataset.file = id; }
      mark(); return;
    }
  }
  main.dataset.file = "";
  if (view === "elements") { showElements(parts[1]); mark(); return; }   // (an element chosen: the page stays where it is)
  main.dataset.view = "";
  if (parts[0] === "folder") showFolder(decodeURIComponent(parts.slice(1).join("/")));
  else if (parts[0] === "search") showSearch(decodeURIComponent(parts.slice(1).join("/")));
  else if (parts[0] === "timeline") showTimeline(params);
  else if (parts[0] === "index") showIndex(parts[1]);
  else if (parts[0] === "cards") showCards();
  else if (parts[0] === "gallery") showGallery();
  else if (parts[0] === "tree") showTree(decodeURIComponent(parts[1] || ""));
  else showHome();
  revisit(main, h);
  mark();
}

// A VIEW stepped back to is where it was left: scrolled as it was (kept by address when it is left; not the notes nor the
// table, whose address says where) -- and a LIST (the search, the timeline, the A–Z, the gallery) with its line chosen
// again, or none (the tree's address says its taxon)
const left = new Map(), LEFT_MAX = 100;                                 // (address -> { top, choice }; the oldest let go)
const LISTS = new Set(["search", "timeline", "index", "gallery"]);
const viewOf = (hash) => hash.slice(2).split(/[/?]/)[0] || "home";
function leave(ev) {
  const from = new URL(ev.oldURL).hash || "#/";
  if (viewOf(from) === "notes" || viewOf(from) === "elements") return;
  left.delete(from); left.set(from, { top: $("main").scrollTop, choice: chosen() });
  if (left.size > LEFT_MAX) left.delete(left.keys().next().value);
}
function revisit(main, h) {
  const was = left.get(h);
  if (LISTS.has(viewOf(h))) {
    // (on a phone the sheet open only where the entry says so -- after a step back under way, as the choice is)
    whenStepped(() => { select(was?.choice ?? null); if (phone() && !history.state?.sheet) hideSheet(); });
  }
  main.scrollTop = was?.top ?? 0;
  if (was) requestAnimationFrame(() => { main.scrollTop = was.top; });  // (again once drawn: the timeline's rows come in a frame)
}

async function start() {
  await load();
  $("loading").remove();
  initPanes(); sidebar(); initSearch();
  // (on a phone the views are in the drawer, over the folders)
  const tabs = $("tabs").cloneNode(true); tabs.id = ""; tabs.className = "side-tabs"; $("side").prepend(tabs);
  $("menu").onclick = () => document.body.classList.toggle("drawer");
  $("scrim").onclick = () => document.body.classList.remove("drawer");
  document.addEventListener("click", (ev) => { if (!ev.target.closest("#pop, .mentions")) $("pop").hidden = true; });
  $("built").textContent = `notes of ${D.built}`;
  window.addEventListener("hashchange", (ev) => { addressChanged(); leave(ev); route(); });
  addressChanged(); route();
}
start();
