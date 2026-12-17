// lenses/time.js -- TIME: a dated line's years where they belong -- on the scale of all time (log years before now, as
// the timeline view draws it: the Earth's 4.6 billion years and the last century both seen), and among the other dated
// lines of its section, itself marked (a click on one chooses it). A line of no years of its own: those of the line
// above it that has some (`Mesosaurus` under history/fauna's `Permian`, dated by the time scale: code/tools/welle/index.py).
import { D, el, spanText, label, colour, headerAbove } from "../data.js";
import { gantt, u, ERAS } from "../gantt.js";
import { caption, fillArea, onLine } from "./util.js";
import { chooseLine } from "../select.js";

const MAX_ROWS = 60;                                                     // (the section's dated lines shown at most)

export default {
  id: "time", label: "time", icon: "⧗",
  find: (choice) => onLine(choice, (fi, li) => {
    const y = D.files[fi].lines[li][4];
    return y ? { fi, li, span: y, name: label(fi, li) } : null;
  }),
  show(s, stage) {
    const f = D.files[s.fi];
    const a = el("a", "", "all of its time →"); a.href = `#/timeline?from=${Math.floor(s.span[0] - Math.max(50, (s.span[1] - s.span[0]) * 2))}&to=${Math.ceil(s.span[1] + Math.max(50, (s.span[1] - s.span[0]) * 2))}`;
    // (the years of a line above: said so -- `Permian · the years of the section it is in`)
    caption(stage, spanText(s.span), s.own ? s.name : `${s.name} · the years of what it is under`, a);
    const area = fillArea(stage); area.classList.add("time-viz");
    area.append(scale(s.span, colour(f.folder)));
    // (its section's dated lines: from the section's header to its end)
    const head = headerAbove(s.fi, s.li);
    const from = head >= 0 ? head : 0, to = head >= 0 ? f.end[head] : f.lines.length - 1, rows = [];
    for (let i = from; i <= to; i++) if (f.lines[i][4]) rows.push({ i, span: f.lines[i][4], name: label(s.fi, i, 34), folder: f.folder, go: () => chooseLine(s.fi, i) });
    if (rows.length > 1) {
      // (at most MAX_ROWS of them: a window round the chosen line)
      const me = Math.max(0, rows.findIndex((r) => r.i === s.li)), from = Math.max(0, Math.min(me - MAX_ROWS / 2, rows.length - MAX_ROWS));
      const shown = rows.slice(from, from + MAX_ROWS), g = gantt(shown, { compact: true });
      g.querySelectorAll(".g-row")[me - from]?.classList.add("me");
      area.append(el("div", "time-h", head >= 0 ? `in ${label(s.fi, head, 40)}` : "in this file"), g);
    }
  },
};

// all time, log years before now: the eras as bands, the span marked
function scale(span, c) {
  const bar = el("div", "time-scale");
  // (a narrow era: its name only its tooltip)
  for (const [name, a, b] of ERAS) { const e = el("span", "ts-era", u(b) - u(a) > 0.09 ? name : ""); e.style.left = u(a) * 100 + "%"; e.style.width = (u(b) - u(a)) * 100 + "%"; e.title = name; bar.append(e); }
  const m = el("span", "ts-mark"); m.style.left = u(span[0]) * 100 + "%"; m.style.width = `max(3px, ${(u(span[1]) - u(span[0])) * 100}%)`; m.style.background = c;
  bar.append(m);
  return el("div", "", el("div", "time-h", "on the scale of all time (years before now, log)"), bar);
}
