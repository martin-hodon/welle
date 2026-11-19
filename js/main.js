// main.js -- the page: the notes loaded, the SIDEBAR (the folders and their files, a filter over their names; a drawer
// on a phone), the views by the address hash:
//   #/                     home              #/folder/history        a folder's files
//   #/notes/<file>?l=120   a file, at a line #/search/<words>        all results
//   #/timeline?from=&to=   the timeline      #/index/A               the A–Z index
//   #/cards                cards             #/gallery               the pictures
//   #/elements/Na          the periodic table, an element chosen (js/chem.js)
//   #/tree/Mammalia        the tree of life, a taxon in the middle (js/tree.js)
import { D, $, el, load, colour, fmt, fold } from "./data.js";
import { showFile } from "./reader.js";
import { initSearch, showSearch } from "./search.js";
import { showHome, showFolder, showTimeline, showIndex, showCards, showGallery } from "./views.js";
import { showElements } from "./chem.js";
import { vizFor } from "./viz.js";
import { showTree } from "./tree.js";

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
    if (on) { a.parentElement.open = true; a.scrollIntoView({ block: "nearest" }); }
  }
  for (const t of document.querySelectorAll("#tabs a")) t.classList.toggle("on", location.hash.startsWith(t.getAttribute("href").replace(/\/A$/, "")) && t.getAttribute("href") !== "#/");
}

function route() {
  const h = location.hash || "#/", [path, qs] = h.slice(1).split("?"), params = new URLSearchParams(qs || ""), parts = path.split("/").filter(Boolean);
  document.body.classList.remove("drawer");
  $("toc").hidden = true; $("pop").hidden = true; document.onkeydown = null;
  document.body.dataset.view = parts[0] || "home";
  if (parts[0] === "notes") {
    const id = decodeURIComponent(parts.slice(1).join("/")), fi = D.files.findIndex((f) => f.id === id);
    if (fi >= 0) {
      if ($("main").dataset.file === id && params.get("l")) import("./reader.js").then((r) => r.goLine(+params.get("l")));
      else { showFile(fi, params.get("l") != null ? +params.get("l") : null); $("main").dataset.file = id; }
      vizFor(null); mark(); return;
    }
  }
  $("main").dataset.file = "";
  if (parts[0] === "elements") { vizFor("⚛ a molecule chosen below -- in a compound's row or among the molecules at the end -- turns here."); showElements(parts[1]); mark(); return; }
  vizFor(null, false);   // (an element chosen: the page stays where it is)
  $("main").dataset.view = "";
  if (parts[0] === "folder") showFolder(decodeURIComponent(parts.slice(1).join("/")));
  else if (parts[0] === "search") showSearch(decodeURIComponent(parts.slice(1).join("/")));
  else if (parts[0] === "timeline") showTimeline(params);
  else if (parts[0] === "index") showIndex(parts[1]);
  else if (parts[0] === "cards") showCards();
  else if (parts[0] === "gallery") showGallery();
  else if (parts[0] === "tree") showTree(decodeURIComponent(parts[1] || ""));
  else showHome();
  window.scrollTo(0, 0);
  mark();
}

async function start() {
  await load();
  $("loading").remove();
  sidebar(); initSearch();
  // (on a phone the views are in the drawer, over the folders)
  const tabs = $("tabs").cloneNode(true); tabs.id = ""; tabs.className = "side-tabs"; $("side").prepend(tabs);
  $("menu").onclick = () => document.body.classList.toggle("drawer");
  $("scrim").onclick = () => document.body.classList.remove("drawer");
  document.addEventListener("click", (ev) => { if (!ev.target.closest("#pop, .mentions")) $("pop").hidden = true; });
  $("built").textContent = `notes of ${D.built}`;
  window.addEventListener("hashchange", route); route();
}
start();
