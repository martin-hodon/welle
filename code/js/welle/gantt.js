// gantt.js -- dated lines as a TIMELINE: a row each, its name on the left, a bar from its first year to its last (a
// dot for a single year) on a common axis, coloured by its folder; a click on a row goes to its line (`go`) or chooses it in place (`line`). Used over a
// section of a file (reader.js) and for the whole notes (timeline.js).
import { el, colour, spanText, yearText } from "./data.js";

// ALL TIME on one axis, log years before now (so the Earth's 4.6 billion years and the last century both fit): u(year)
// is 0 at the Earth's start, 1 now -- the timeline's overview and the time lens's scale; and the eras as bands on it
export const NOW = new Date().getFullYear() + 1, DEEP = Math.log10(4.6e9);
export const u = (y) => 1 - Math.log10(Math.max(1, NOW - y)) / DEEP;
export const ERAS = [["deep time", -4.6e9, -10000], ["prehistory", -10000, -3000], ["antiquity", -3000, 500], ["middle ages", 500, 1500], ["early modern", 1500, 1800],
  ["19th century", 1800, 1914], ["20th century", 1900, 2000], ["recent", 1945, NOW]];

// round ticks for an axis from a to b: 1, 2 or 5 times a power of ten apart, about six of them
export function ticks(a, b, n = 6) {
  const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw || 1)), step = [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw) || p;
  const out = []; for (let t = Math.ceil(a / step) * step; t <= b; t += step) out.push(t);
  return out;
}

export function gantt(rows, { compact = false, range = null } = {}) {
  let a = range ? range[0] : Math.min(...rows.map((r) => r.span[0])), b = range ? range[1] : Math.max(...rows.map((r) => r.span[1]));
  if (!range) { const pad = Math.max(1, (b - a) * 0.03); a -= pad; b += pad; }
  const x = (y) => (100 * (y - a)) / (b - a || 1);
  const box = el("div", "gantt" + (compact ? " compact" : ""));
  const axis = el("div", "g-axis", el("span", "g-label")), track = el("div", "g-track");
  // (a compact one -- the time lens's, in a narrow pane -- has three ticks: six would run into each other)
  for (const t of ticks(a, b, compact ? 3 : 6)) { const tk = el("span", "g-tick", yearText(t)); tk.style.left = x(t) + "%"; track.append(tk); }
  axis.append(track); box.append(axis);
  for (const r of rows) {
    const row = el("div", "g-row"), tr = el("div", "g-track"), lo = Math.max(a, r.span[0]), hi = Math.min(b, r.span[1]);
    const bar = el("span", r.span[0] === r.span[1] ? "g-dot" : "g-bar");
    bar.style.left = x(lo) + "%"; if (r.span[0] !== r.span[1]) bar.style.width = Math.max(0.4, x(hi) - x(lo)) + "%";
    bar.style.background = colour(r.folder);
    tr.append(bar);
    row.append(el("span", "g-label", r.name), tr);
    row.title = `${r.name} · ${spanText(r.span)}${r.where ? " · " + r.where : ""}`;
    if (r.go) row.onclick = r.go;
    if (r.line) row.dataset.line = r.line;                              // (a row chosen in place: code/js/welle/listchoice.js)
    box.append(row);
  }
  return box;
}
