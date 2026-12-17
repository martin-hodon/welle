// panes.js -- the LAYOUT (docs/welle-design.md "The four panes"; code/css/welle/panes.css): the two panes that show the choice -- its TEXT under
// the middle (#detail), its VISUAL on the right (#viz) -- made once, sized by dragging their borders, folded by their ▾,
// all of it remembered (localStorage `welle:panes`). On a phone they are one SHEET over the bottom: the visual on top of
// the text, opened by a choice and closed by ×.
import { $, el } from "./data.js";
import { chosen } from "./select.js";

const KEY = "welle:panes";
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* (storage blocked) */ } };
export const PHONE = "(max-width: 820px)";                                // (as code/css/welle/panes.css)
export const phone = () => matchMedia(PHONE).matches;

// the panes' parts, for select.js to fill: a bar (title, tabs) and a body
export const P = { detailBar: null, detailBody: null, vizBar: null, vizBody: null };

export function initPanes() {
  const detail = $("detail"), viz = $("viz"), layout = document.querySelector(".layout");
  P.detailBar = el("div", "pane-bar"); P.detailBody = el("div", "pane-body");
  P.vizBar = el("div", "pane-bar"); P.vizBody = el("div", "pane-body");
  detail.append(grip("detail"), P.detailBar, P.detailBody);
  viz.append(grip("viz"), P.vizBar, P.vizBody);
  for (const k of ["detail", "viz"]) document.body.classList.toggle(k + "-shut", !!saved[k + "Shut"]);
  if (saved.vizW) layout.style.setProperty("--viz-w", saved.vizW + "px");
  if (saved.detailH) layout.style.setProperty("--detail-h", saved.detailH + "px");
  // (a phone: the visual goes inside the sheet, over the text; wider it is its own pane again)
  const place = () => { if (phone()) P.detailBody.prepend(viz); else if (viz.parentElement !== layout) layout.append(viz); };
  // (turned from narrow to wide: the sheet closed, its step in the history too; the ▾ and × marked anew)
  matchMedia(PHONE).addEventListener("change", () => {
    if (!phone()) closeSheet();
    place(); for (const b of document.querySelectorAll(".pane-fold")) b.mark?.();
  });
  place();
}

// the ▾ of a pane's bar: folds it to its bar (and back)
export function foldButton(which) {
  const shut = () => document.body.classList.contains(which + "-shut");
  const b = el("button", "pane-fold", "");
  const mark = () => {
    if (phone() && which === "detail") { b.textContent = "×"; b.title = "close"; return; }
    b.textContent = which === "viz" ? (shut() ? "‹" : "›") : (shut() ? "▴" : "▾"); b.title = shut() ? "open" : "fold";
  };
  b.onclick = () => {
    if (phone()) { closeSheet(); return; }
    document.body.classList.toggle(which + "-shut"); saved[which + "Shut"] = shut(); save(); mark();
    window.dispatchEvent(new Event("resize"));                        // (what draws to the pane's size draws again)
  };
  b.mark = mark; mark();
  return b;
}

// a border dragged: the right pane's width, the bottom one's height -- the visual at least 260 px and at most 70% of the
// width, the text at least 80 px and at most 80% of the height
const VIZ_MIN = 260, VIZ_MAX = 0.7, DETAIL_MIN = 80, DETAIL_MAX = 0.8;
function grip(which) {
  const g = el("div", "grip");
  g.onpointerdown = (ev) => {
    if (document.body.classList.contains(which + "-shut")) return;
    ev.preventDefault(); g.setPointerCapture(ev.pointerId); g.classList.add("drag"); document.body.classList.add("dragging");
    const layout = document.querySelector(".layout"), box = layout.getBoundingClientRect();
    g.onpointermove = (e) => {
      if (which === "viz") {
        saved.vizW = Math.round(Math.min(box.width * VIZ_MAX, Math.max(VIZ_MIN, box.right - e.clientX)));
        layout.style.setProperty("--viz-w", saved.vizW + "px");
      } else {
        saved.detailH = Math.round(Math.min(box.height * DETAIL_MAX, Math.max(DETAIL_MIN, box.bottom - e.clientY)));
        layout.style.setProperty("--detail-h", saved.detailH + "px");
      }
    };
    // (ended however it ends -- let go, or taken away by the browser: a touch turned into a scroll)
    g.onpointerup = g.onpointercancel = () => {
      g.onpointermove = g.onpointerup = g.onpointercancel = null;
      g.classList.remove("drag"); document.body.classList.remove("dragging");
      save(); window.dispatchEvent(new Event("resize"));
    };
  };
  return g;
}

// the views that show a choice keep the panes (main.js: those with a hint); the rest have the middle alone
export function panesOn(on) { document.body.classList.toggle("panes", on); if (!on) hideSheet(); }

// A PHONE's sheet is a step in the history, so the phone's back closes it. Opened, an entry of the same address marked
// `sheet` (with that address, `at`) -- only where the entry now has no mark: a reload, a step back to a marked entry keep
// theirs, not a second one. Closed by × or Esc: that entry stepped back over -- unless the address changed on it since
// (a timeline's span dragged, a line stepped to by key), when it stays a plain step, its mark dropped. Stepping back or
// forward the sheet is as the entry says: open on a marked one (with a choice to show), shut on the others.
const sheetOpen = () => document.body.classList.contains("sheet");
export const hideSheet = () => document.body.classList.remove("sheet");
// (a choice made by an ADDRESS -- a link, a reload, a step forward, a key in the periodic table -- opens the sheet
//  without a step of its own: the address is the step, and a push there would cut off the history's forward. So: no
//  push from the address changing (main.js tells) until the next touch or key -- the address's choice may come a frame
//  later, a line scrolled to first)
let byAddress = false;
export const addressChanged = () => { byAddress = true; };
for (const t of ["pointerdown", "keydown"]) window.addEventListener(t, () => { byAddress = false; }, true);
// (a choice made while ×'s step back is still under way -- history.back() takes a moment -- waits until it has come:
//  its address set before would be undone by it)
let steppingBack = false, afterStep = [], fallback = 0;
export const stepPending = () => steppingBack;                         // (keys that read the choice wait: listchoice, reader)
export function whenStepped(fn) { if (steppingBack) afterStep.push(fn); else fn(); }
function stepped() { clearTimeout(fallback); steppingBack = false; for (const fn of afterStep.splice(0)) fn(); }
export function openSheet() {
  if (!phone()) return;
  document.body.classList.add("sheet");
  if (!byAddress && !history.state?.sheet) history.pushState({ sheet: true, at: location.hash }, "");
}
export function closeSheet() {
  if (!sheetOpen()) return;                                             // (a second tap on ×: nothing more to step back)
  hideSheet();
  const s = history.state;
  if (!s?.sheet) return;
  if (s.at === location.hash) {
    steppingBack = true; history.back();
    fallback = setTimeout(() => { if (steppingBack) stepped(); }, 1000);   // (should the step never come: the choices not lost)
  }
  else history.replaceState(null, "", location.hash);
}
window.addEventListener("popstate", (ev) => {
  document.body.classList.toggle("sheet", !!ev.state?.sheet && phone() && !!chosen());
  if (steppingBack) stepped();
});
