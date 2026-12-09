// lenses/util.js -- what the lenses share: finding a subject on a line or on a line above it, and the parts of a stage
// (a caption with links out, the area the visual fills).
import { D, el, crumbs, isHead, label, fold } from "../data.js";

// a subject of the chosen line, else of the nearest line above it that has one -- its term, its header... (an item under
// `Rome` shows Rome on the map; the subject is then not the line's `own`). test(fi, li) -> a subject or null.
export function onLine(choice, test, { up = true } = {}) {
  if (choice?.kind !== "line") return [];
  const { fi, li } = choice;
  const own = test(fi, li);
  if (own) return [{ ...own, own: true }];
  if (!up) return [];
  const L = D.files[fi].lines;
  for (const p of crumbs(fi, li).reverse()) {
    if (L[p][0] === "H") break;                                         // (the file's title is no subject of its lines)
    const s = test(fi, p);
    if (s) return [{ ...s, own: false, from: p }];
    if (isHead(L[p][0]) && L[p][0] !== "=") break;                      // (no higher than the section's header)
  }
  return [];
}
export const linkOf = (fi, li) => D.links.lines?.[fi + ":" + li];

// a stage's caption: a title, a line under it, links (the last to the right)
export function caption(stage, title, sub, ...links) {
  const c = el("div", "viz-cap", el("b", "", title), sub ? el("span", "", sub) : "");
  links.filter(Boolean).forEach((a, i) => { if (i === links.length - 1) a.classList.add("out"); c.append(a); });
  stage.append(c);
  return c;
}
export function fillArea(stage) { const f = el("div", "viz-fill"); stage.append(f); return f; }
// a facts line under the text: its few words in bold, the rest after them muted (more nodes may follow)
export const factRow = (bold, rest, ...more) => el("div", "fact-row", el("b", "", bold), el("span", "mute", rest), ...more);
export function outLink(text, href, title) { const a = el("a", "", text); a.href = href; a.target = "_blank"; a.rel = "noopener"; if (title) a.title = title; return a; }

// the area's size in CSS pixels (a canvas drawn to it; at least so big)
export function sizeOf(box, minW = 200, minH = 160) {
  const r = box.getBoundingClientRect();
  return { w: Math.max(minW, Math.floor(r.width)), h: Math.max(minH, Math.floor(r.height)) };
}
// fn({ w, h }) once the area is laid out (the next frame), at least minW x minH -- not if its tab was closed meanwhile
export function whenSized(area, fn, minW = 200, minH = 160) {
  requestAnimationFrame(() => { if (area.isConnected) fn(sizeOf(area, minW, minH)); });
}
// the items of an area one stop in the tab order (the chosen -- `.on` -- or the first), ↑ ↓ from one to the next in the
// order drawn: a list of 40 bars or a tree of 200 people not 40 or 200 presses of Tab to leave
export function rovingFocus(area, selector) {
  const items = () => [...area.querySelectorAll(selector)];
  const all = items();
  for (const it of all) it.setAttribute("tabindex", -1);
  (area.querySelector(selector + ".on") ?? all[0])?.setAttribute("tabindex", 0);
  area.addEventListener("keydown", (ev) => {
    const list = items(), at = list.indexOf(ev.target.closest?.(selector));
    if (at < 0 || !ev.key.startsWith("Arrow")) return;
    // (an arrow on an item is the list's, at its ends too -- not the page's ↑ ↓ ← → through the notes: listchoice.js,
    //  reader.js)
    ev.preventDefault(); ev.stopPropagation();
    const next = list[at + ({ ArrowDown: 1, ArrowUp: -1 }[ev.key] ?? 0)];
    if (!next || next === list[at]) return;
    list[at].setAttribute("tabindex", -1); next.setAttribute("tabindex", 0); next.focus();
  });
}
// a canvas sharp on this screen: its 2D context scaled to CSS pixels
export function canvas(w, h) {
  const c = el("canvas"), k = Math.min(2, devicePixelRatio || 1);
  c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.width = w + "px"; c.style.height = h + "px";
  const g = c.getContext("2d"); g.scale(k, k);
  return { c, g };
}
// the page's colours, for drawing in them (light or dark)
export function colours() {
  const s = getComputedStyle(document.body);
  return { ink: s.getPropertyValue("--ink").trim(), mute: s.getPropertyValue("--mute").trim(), line: s.getPropertyValue("--line").trim(),
    soft: s.getPropertyValue("--soft").trim(), card: s.getPropertyValue("--card").trim(), accent: s.getPropertyValue("--accent").trim(),
    dark: matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light" };
}

// a line's TERM as the figure tables key it: folded (lower case, no accents), what is in brackets left out --
// `Velocity (v)` -> "velocity"
export const termKey = (fi, li) => fold(label(fi, li, 80)).replace(/\s*\(.*?\)/g, "").trim();
