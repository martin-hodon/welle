// lenses/taxon.js -- TAXON: where a living thing sits in the tree of life -- its LINEAGE down from Life (the last ten
// steps), and what is under it fanned out to the right (the biggest groups first, their counts); each a link into the
// tree view. A taxon chosen in the tree, or a line (or one above it) that names one (data/tree.json's lines).
import { D, el, svgOf } from "../data.js";
import { pathTo, href, taxonKids, taxonSize, taxonFacts } from "../tree.js";
import { onLine, caption, fillArea, whenSized } from "./util.js";

const subjectAt = (fi, li) => { const i = D.taxonAt.get(fi + ":" + li); return i ? { i, name: D.tree[i][0] } : null; };

export default {
  id: "taxon", label: "lineage", icon: "⑂",
  find(choice) {
    if (choice.kind === "taxon") return choice.i > 0 ? [{ i: choice.i, name: D.tree[choice.i][0], own: true }] : [];
    return onLine(choice, subjectAt);
  },
  show(s, stage) {
    const n = D.tree[s.i], a = el("a", "", "in the tree →"); a.href = href(s.i);
    caption(stage, n[0] + (n[5] ? " †" : ""), n[2] || "", a);
    const area = fillArea(stage); area.classList.add("taxon-area");
    whenSized(area, ({ w }) => area.append(lineage(s.i, w)), 260, 200);
  },
  facts: (s) => taxonFacts(s.i),
};

// the layout, in px: a row a name; the path's stem at the left, the children's names from KIDS_X (at most that, or
// about half the width); a name's width guessed at CHAR px a letter, at most NAME_MAX
const PATH_SHOWN = 10, KIDS_SHOWN = 18, ROW = 24, PAD = 16, MIN_W = 260;
const STEM_X = 16, TEXT_GAP = 12, KIDS_X = 230, KIDS_SHARE = 0.52, CHAR = 7.5, NAME_MAX = 150;
const R_ME = 6.5, R_STEP = 4, R_KID = 3.5;

// the path down to it on the left, its children fanned out on the right
function lineage(i, width) {
  const path = pathTo(i), shown = path.slice(-PATH_SHOWN), cut = path.length - shown.length;
  const kids = [...taxonKids(i)].sort((a, b) => taxonSize(b) - taxonSize(a)), K = kids.slice(0, KIDS_SHOWN), more = kids.length - K.length;
  const rows = Math.max(shown.length + (cut ? 1 : 0), K.length + (more ? 1 : 0));
  const H = PAD * 2 + rows * ROW, W = Math.max(MIN_W, width - PAD), xKids = Math.min(W * KIDS_SHARE, KIDS_X);
  const { svg, mk } = svgOf({ viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "lineage" });
  const name = (j) => D.tree[j][0] + (D.tree[j][5] ? " †" : "");
  const hint = (j) => (D.tree[j][2] ? D.tree[j][2] + " -- " : "") + (D.tree[j][3] || "");
  const text = (x, y, words, cls, parent) => { const t = mk("text", { x, y, "dominant-baseline": "middle", ...(cls ? { class: cls } : {}) }, parent); t.textContent = words; return t; };

  // (the path: `… 4 above` where it is cut, then a dot a step on the stem, the taxon's the biggest)
  let y = PAD + ROW / 2;
  if (cut) { text(STEM_X + TEXT_GAP, y, `… ${cut} above`, "ln-cut"); y += ROW; }
  const y0 = y, yMe = y0 + (shown.length - 1) * ROW;
  mk("line", { x1: STEM_X, y1: y0, x2: STEM_X, y2: yMe, class: "ln-stem" });
  shown.forEach((j, k) => {
    const me = j === i, g = mk("a", { href: href(j), class: "ln-node" + (me ? " me" : "") + (D.tree[j][5] ? " x" : "") });
    mk("title", {}, g).textContent = hint(j);
    mk("circle", { cx: STEM_X, cy: y0 + k * ROW, r: me ? R_ME : R_STEP }, g);
    text(STEM_X + TEXT_GAP, y0 + k * ROW, name(j), "", g);
  });

  // (the children: a column centred on the taxon's row as far as the box allows, a curve each from the taxon's name)
  const yK0 = Math.max(PAD + ROW / 2, Math.min(yMe - (K.length - 1) * ROW / 2, H - PAD - ROW / 2 - (K.length - 1) * ROW));
  const xFrom = STEM_X + TEXT_GAP + 2 + Math.min(NAME_MAX, name(i).length * CHAR), xMid = (xFrom + xKids) / 2;
  K.forEach((c, k) => {
    const yc = yK0 + k * ROW, g = mk("a", { href: href(c), class: "ln-kid" + (D.tree[c][5] ? " x" : "") });
    mk("path", { d: `M${xFrom},${yMe} C${xMid},${yMe} ${xMid},${yc} ${xKids - 6},${yc}`, class: "ln-link" }, g);
    mk("circle", { cx: xKids, cy: yc, r: R_KID }, g);
    const t = text(xKids + 9, yc, name(c), "", g);
    if (taxonSize(c) > 1) mk("tspan", { class: "ln-n" }, t).textContent = "  " + (taxonSize(c) - 1);   // (how many under it)
    mk("title", {}, g).textContent = hint(c);
  });
  if (more) text(xKids + 9, yK0 + K.length * ROW, `+ ${more} more`, "ln-cut");
  if (!kids.length) text(xFrom, yMe, "  nothing under it in the notes", "ln-cut");
  return svg;
}
