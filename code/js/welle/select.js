// select.js -- THE CHOICE (docs/welle-design.md "A choice and its lenses"): what is chosen in the middle -- a line of the notes
// `{ kind: "line", fi, li }`, an element `{ kind: "element", z }`, a molecule `{ kind: "molecule", tok, name }`, a taxon
// `{ kind: "taxon", i }` -- and the two panes that follow it: its TEXT at the bottom (code/js/welle/detail.js), its VISUAL on the
// right. Every lens (code/js/lenses/) is asked what it sees in the choice; each subject found is a tab of the visual pane, the
// lens opened last kept when the new choice has it (going down a list of animals stays on 3D). Only the open tab is
// drawn; what it started (a molecule turning, a frame shown) is stopped when another is.
import { el, fileHash } from "./data.js";
import { P, foldButton, openSheet, closeSheet, hideSheet, phone, whenStepped, stepPending } from "./panes.js";
import { LENSES } from "./lenses/index.js";
import { detailOf } from "./detail.js";
import { hideFrames } from "./frames.js";

let cur = null, found = [], open = null, stop = null, timer = 0, hint = "", wantKey = null;
let preferred = (() => { try { return localStorage.getItem("welle:lens") || ""; } catch { return ""; } })();
const listeners = new Set();

export const chosen = () => cur;
export const onChoice = (fn) => listeners.add(fn);

// choose: at once (a click), or soon (a key held down: drawn once it rests, ~100 ms after the last)
// (lens, key: the tab to open -- the molecule's lens, and of the line's molecules this one)
export function select(choice, opts) { whenStepped(() => chosenNow(choice, opts)); }
function chosenNow(choice, { soon = false, lens = null, key = null } = {}) {
  cur = choice; wantKey = key; if (lens) rememberLens(lens);
  if (choice) openSheet(); else hideSheet();                            // (first: on a phone the panes are measured in it)
  for (const fn of listeners) fn(choice);
  clearTimeout(timer);
  if (soon) timer = setTimeout(draw, 100); else draw();
}

// a line of the notes chosen -- and kept in the address, so a reload or a link opens it again
// (the address follows the choice only in the notes -- a list chosen from, the search or the timeline, keeps its own):
// a new entry in the history for a choice by a click, so the browser's back returns to the line read before (each
// click a step back: reading thirty lines is thirty steps); the same entry for one by a key (↑ ↓ through a list are
// not twenty steps), for the first line chosen in a file (back from it leaves the file -- an entry without a line
// would be the same address twice, after Esc) and for one the address made already
const inNotes = () => document.body.dataset.view === "notes";

export function chooseLine(fi, li, opts) { whenStepped(() => lineChosen(fi, li, opts)); }   // (not while × steps back: panes.js)
function lineChosen(fi, li, opts) {
  const to = fileHash(fi, li), here = decodeURI(location.hash);
  if (!inNotes() || here === decodeURI(to)) { select({ kind: "line", fi, li }, opts); return; }
  const step = !opts?.soon && here.includes("?l=");
  if (step) history.pushState(null, "", to);
  else history.replaceState(history.state, "", to);                    // (an open sheet's mark kept: code/js/welle/panes.js)
  select({ kind: "line", fi, li }, opts);
}

function rememberLens(id) {
  preferred = id;
  try { localStorage.setItem("welle:lens", id); } catch { /* (storage blocked) */ }
}

// what the panes say while nothing is chosen (each view its own; "" : the panes left as they are)
export function emptyHint(text) { hint = text; if (!cur) draw(); }
export function clearChoice() { select(null); }   // (an open sheet shut: nothing left in it; its history step stays)

function draw() {
  stop?.(); stop = null;
  found = cur ? LENSES.flatMap((lens) => findSafely(lens, cur).map((s) => ({ lens, s }))) : [];
  drawDetail(); drawViz();
}

// (a lens that fails -- its data missing, a bug -- is left out, and the others still shown)
function findSafely(lens, choice) {
  try { return lens.find(choice); } catch (e) { console.warn(`welle: the ${lens.id} lens failed`, e); return []; }
}

// ---- the bottom: the text ------------------------------------------------------------------------------------------
function drawDetail() {
  if (!cur) {
    P.detailBar.replaceChildren(el("span", "pane-sub", "detail"), foldButton("detail"));
    setDetail(el("div", "pane-hint", hint));
    return;
  }
  const { title, sub, body } = detailOf(cur, found);
  P.detailBar.replaceChildren(el("span", "pane-title", title), sub ? el("span", "pane-sub", " · " + sub) : "", foldButton("detail"));
  setDetail(body);
  P.detailBody.scrollTop = 0;
}

function setDetail(node) {
  const viz = P.detailBody.querySelector(":scope > #viz");               // (a phone: the visual is in the sheet, above it)
  P.detailBody.replaceChildren(...(viz ? [viz] : []), node);
}

// ---- the right: the visual, a tab a subject --------------------------------------------------------------------------
function drawViz() {
  if (!found.length) {
    open = null;
    P.vizBar.replaceChildren(el("span", "pane-sub", cur ? "nothing to show for this" : "visual"), foldButton("viz"));
    setStage(el("div", "pane-hint", cur ? "No picture, molecule, place, figure or model for this line -- one above it may have one." : hint));
    return;
  }
  open = pickOpen();
  const tabs = found.map((f) => {
    const b = el("button", "viz-tab" + (f === open ? " on" : ""), f.lens.icon + " " + (f.s.tab || f.lens.label), f.s.own ? "" : el("span", "up", "↑"));
    b.title = (f.s.name || "") + (f.s.own ? "" : " -- of a line above this one");
    b.onclick = () => {
      rememberLens(f.lens.id); open = f; showOpen();
      for (const t of tabs) t.classList.toggle("on", t === b);
    };
    return b;
  });
  P.vizBar.replaceChildren(...tabs, foldButton("viz"));
  showOpen();
}

// keys for the panes, wherever they show: [ ] the visual's tab before, after; Esc a phone's sheet closed, or the choice
// let go (the panes back to their hint)
document.addEventListener("keydown", (ev) => {
  if (!document.body.classList.contains("panes") || ev.target.closest?.("input, textarea") || ev.altKey || ev.ctrlKey || ev.metaKey || stepPending()) return;
  if ((ev.key === "[" || ev.key === "]") && found.length > 1) {
    const tabs = [...P.vizBar.querySelectorAll(".viz-tab")], at = tabs.findIndex((t) => t.classList.contains("on"));
    tabs[(at + (ev.key === "]" ? 1 : -1) + tabs.length) % tabs.length].click();
    ev.preventDefault();
  } else if (ev.key === "Escape" && cur) {
    if (phone() && document.body.classList.contains("sheet")) { closeSheet(); return; }
    if (cur.kind === "line" && inNotes()) history.replaceState(null, "", fileHash(cur.fi));   // (the address without the line)
    select(null);
  }
});
// the tab opened: the one asked for (a molecule's chip: that molecule), else the lens used last -- the line's own
// subject before one inherited from above -- else the line's own subject of any lens, else the first
function pickOpen() {
  const last = found.filter((f) => f.lens.id === preferred);
  return (wantKey && last.find((f) => f.s.tok === wantKey)) ?? last.find((f) => f.s.own) ?? last[0]
    ?? found.find((f) => f.s.own) ?? found[0];
}

function showOpen() {
  stop?.(); stop = null;
  const stage = el("div", "viz-stage");
  setStage(stage);
  drawnAt = [P.vizBody.clientWidth, P.vizBody.clientHeight];
  const t0 = performance.now();
  try { stop = open.lens.show(open.s, stage) || null; }
  catch (e) { console.warn(`welle: the ${open.lens.id} lens failed to draw`, e); stage.append(el("div", "pane-hint", "This could not be drawn.")); }
  const ms = performance.now() - t0; if (ms > 30) console.debug(`welle: ${open.lens.id} drawn in ${ms.toFixed(0)} ms`);
}

// what the visual pane shows now -- the frames of the other apps kept beside it (code/js/welle/frames.js: moved, a frame would load again)
function setStage(node) {
  hideFrames();
  for (const c of [...P.vizBody.children]) if (!c.classList.contains("viz-frames")) c.remove();
  P.vizBody.prepend(node);
}

// (the visual drawn again when its pane's size changes: a canvas to its new size -- not for a few pixels, as a phone's
//  address bar showing and hiding while the page scrolls would turn the molecule back each time)
let resizeTimer = 0, drawnAt = [0, 0];
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const w = P.vizBody.clientWidth, h = P.vizBody.clientHeight;
    if (Math.abs(w - drawnAt[0]) < 2 && Math.abs(h - drawnAt[1]) < 100) return;
    drawnAt = [w, h];
    if (open && open.lens.redraw !== false) showOpen();
  }, 150);
});
