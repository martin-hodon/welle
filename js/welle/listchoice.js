// listchoice.js -- a LIST OF LINES that chooses in place: the search's results, the timeline's rows, the A–Z's names,
// the gallery's pictures. A click on a row chooses its line (its text and visual in the panes, the list kept where it
// is); ↑ ↓ (or ← →) the row before, after; Enter opens the line in its file, as do a click with Ctrl or ⌘ and the file's name ↗
// in the text pane. A row says its line by `data-line="fi:li"`; the list may be refilled (a filter, a span dragged):
// `markChosen` after each fill marks the chosen row again.
import { fileHash } from "./data.js";
import { select, chosen, onChoice } from "./select.js";
import { stepPending } from "./panes.js";

let active = null;                                                      // (the list shown now: one at a time)

export function choosable(list) {
  active = list;
  list.addEventListener("click", (ev) => {
    const row = ev.target.closest("[data-line]");
    if (!row || ev.shiftKey || ev.button) return;
    ev.preventDefault();                                                // (the row's own link not followed; other listeners still hear the click)
    const [fi, li] = lineOf(row);
    if (ev.ctrlKey || ev.metaKey) location.hash = fileHash(fi, li);     // (a timeline row is no link: opened here)
    else select({ kind: "line", fi, li });
  });
}

const lineOf = (row) => row.dataset.line.split(":").map(Number);
const keyOf = (c) => (c?.kind === "line" ? `${c.fi}:${c.li}` : "");

// the chosen line's row marked (and kept in sight), whichever way it was chosen; none where it is not in the list
export function markChosen(scroll = true) {
  if (!active?.isConnected) return;
  for (const r of active.querySelectorAll(".chosen")) r.classList.remove("chosen");
  const k = keyOf(chosen()), r = k && active.querySelector(`[data-line="${k}"]`);
  if (r) { r.classList.add("chosen"); if (scroll) r.scrollIntoView({ block: "nearest" }); }
}
onChoice(() => markChosen());

document.addEventListener("keydown", (ev) => {
  if (!active?.isConnected || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if (stepPending()) { if (ev.key.startsWith("Arrow")) ev.preventDefault(); return; }   // (the choice not yet its own; the page not scrolled meanwhile)
  // (not while typing; Enter not where a control of its own has the focus -- a letter, a chip, a tab -- that it opens)
  const t = ev.target, own = t === document || t === document.body || active.contains(t);
  if (t.closest?.("input, textarea, select") || (ev.key === "Enter" && !own)) return;
  const rows = [...active.querySelectorAll("[data-line]")], k = keyOf(chosen()), at = rows.findIndex((r) => r.dataset.line === k);
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];   // (← → too: the gallery is a grid)
  if (step) {
    const next = rows[at < 0 ? 0 : at + step];
    if (next) { ev.preventDefault(); const [fi, li] = lineOf(next); select({ kind: "line", fi, li }, { soon: true }); }
  } else if (ev.key === "Enter" && k) {
    ev.preventDefault();
    location.hash = fileHash(...k.split(":").map(Number));
  }
});
