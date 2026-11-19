// viz.js -- the PANEL beside the page for what is looked at rather than read: a molecule turning now (js/chem.js), a
// picture or a chart later. On a wide screen (over 1300 px) it is the right column, over the page's outline, there as
// long as it shows something (the elements view keeps it, with a hint, while nothing is chosen); × empties it. Narrower,
// it is a box over the page: × or Esc or a click beside it closes it, and a round button (bottom right) opens it again.
import { $, el } from "./data.js";

const wide = () => matchMedia("(min-width: 1301px)").matches;
let hint = null;                                                      // (what the panel says while empty, or null: no panel)

function init() {
  if ($("viz-fab")) return;
  const fab = el("button", "", "⚛"); fab.id = "viz-fab"; fab.title = "the molecule shown"; fab.onclick = () => document.body.classList.add("viz-pop");
  const scrim = el("div", ""); scrim.id = "viz-scrim"; scrim.onclick = closePop;
  document.body.append(fab, scrim);
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && document.body.classList.contains("viz-pop")) closePop(); });
}
const closePop = () => document.body.classList.remove("viz-pop");
const panel = () => $("viz");

// what the panel shows: a title (and a line under it), the thing itself, a footer
export function showViz(title, sub, body, foot) {
  init();
  const box = panel(), x = el("button", "viz-x", "×"); x.title = "close (Esc)";
  x.onclick = () => wide() ? clearViz() : closePop();
  box.replaceChildren(el("div", "viz-head", el("div", "", el("b", "", title), sub ? el("div", "viz-sub", sub) : ""), x), body, foot || "");
  box.hidden = false; box.dataset.full = "1";
  document.body.classList.add("has-viz", "viz-full");
  if (!wide()) document.body.classList.add("viz-pop");
}
// emptied: the hint again where the view keeps a panel, else no panel
export function clearViz() {
  const box = panel(); if (!box) return;
  closePop(); box.dataset.full = ""; document.body.classList.remove("viz-full");
  if (hint) { box.replaceChildren(el("div", "viz-hint", hint)); box.hidden = false; document.body.classList.add("has-viz"); }
  else { box.replaceChildren(); box.hidden = true; document.body.classList.remove("has-viz"); }
}
// a view's own panel (the hint while empty) or none; keep: what is shown stays (the notes, the elements), else emptied
export function vizFor(text, keep = true) { hint = text; closePop(); if (!keep || panel().dataset.full !== "1") clearViz(); }
export const vizWidth = () => wide() ? 300 : Math.min(420, innerWidth - 48);
