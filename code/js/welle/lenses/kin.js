// lenses/kin.js -- KIN: the living things a line names as examples, on one small tree -- `Flippers: … (whales, seals,
// turtles, ichthyosaurs)`, `Monogamy: … (beaver, wolf, swan, eagle, owl)`: how near they are to each other, the groups
// they part at named. The tree of life cut down to them: a group kept where they branch (or where it is named itself),
// the steps between left out. code/tools/welle/tree.py found the names (tree.json `named`); a click opens one in the tree view.
import { D, label, svgOf, clip } from "../data.js";
import { pathTo, href } from "../tree.js";
import { caption, fillArea, factRow, whenSized } from "./util.js";

// the layout, in px: a row a named thing, at the right in one column; the groups a column each to the left of them, at
// least STEP_MIN apart (a narrow pane scrolls sideways rather than cut the names)
const ROW = 26, PAD = 14, STEP_MAX = 84, STEP_MIN = 44, CHAR = 6.6, CHAR_NAMED = 7.4, TOP_CHARS = 16, GROUP_ROOM = 1.8, R_NAMED = 5, R_GROUP = 3;

// A row of the cut tree is a taxon's index -- or, for a named one with named ones under it (`Mammalia` beside `Canidae`),
// its SELF row `~i` (a negative number): it is a group with branches and a named thing with a row, both.
const taxonOf = (row) => (row < 0 ? ~row : row);

// the tree cut down to the named: { top, kids: Map(row -> its rows under it) }
function cutTree(named) {
  const paths = named.map(pathTo), unionKids = new Map();           // (a taxon -> its children on any of the paths)
  for (const p of paths) p.forEach((n, k) => { if (!unionKids.has(n)) unionKids.set(n, new Set()); if (k) unionKids.get(p[k - 1]).add(n); });
  // (the top: the deepest group on every path -- their nearest common one)
  let top = paths[0][0];
  for (let k = 0; paths.every((p) => p[k] != null && p[k] === paths[0][k]); k++) top = paths[0][k];
  const isNamed = new Set(named);
  const kept = (n) => n === top || isNamed.has(n) || unionKids.get(n).size >= 2;
  // (a kept taxon's kept children: down each branch, past the groups that only lead on, to the next kept one -- each
  //  path ends at a named one, so a group not kept has one child and the walk down ends)
  const kids = new Map();
  const down = (n) => { let c = n; while (!kept(c)) c = [...unionKids.get(c)][0]; return c; };
  const walk = (n) => {
    const ks = [...unionKids.get(n)].sort((a, b) => a - b).map(down);  // (tree.json's order: as the notes order them)
    if (isNamed.has(n) && ks.length) { ks.unshift(~n); kids.set(~n, []); }   // (its own row, first)
    kids.set(n, ks); ks.forEach((c) => c >= 0 && walk(c));
  };
  walk(top);
  return { top, kids };
}

// the cut tree as an SVG: the groups' columns by depth, the named at the right in one column, a row each
function drawKin(named, width) {
  const { top, kids } = cutTree(named);
  const name = (i) => D.tree[i][0] + (D.tree[i][5] ? " †" : "");
  const also = (i) => (D.tree[i][2] || "").split(" / ")[0];
  const hint = (i) => [D.tree[i][0], D.tree[i][2], D.tree[i][3]].filter(Boolean).join(" -- ");
  const depth = new Map(), rows = new Map(), leaves = [];
  const place = (r, d) => {
    depth.set(r, d);
    if (!kids.get(r).length) { rows.set(r, leaves.length); leaves.push(r); return; }
    kids.get(r).forEach((c) => place(c, d + 1));
    const ys = kids.get(r).map((c) => rows.get(c));
    rows.set(r, (Math.min(...ys) + Math.max(...ys)) / 2);
  };
  place(top, 0);
  const deepest = Math.max(...depth.values());
  // (the top's name left of its dot, in a margin of its own -- to its right are the branches; none where it has a row)
  const topName = top >= 0 && kids.has(~top) ? "" : clip(name(top), TOP_CHARS);
  const left = PAD + (topName ? topName.length * CHAR + 8 : 4);
  const namesW = Math.max(...leaves.map((r) => (name(taxonOf(r)) + also(taxonOf(r))).length + 1)) * CHAR_NAMED + 14;
  const free = Math.max(260, width - PAD), step = Math.max(STEP_MIN, Math.min(STEP_MAX, (free - left - PAD - namesW) / (deepest || 1)));
  const W = Math.max(free, left + deepest * step + namesW + PAD), H = PAD * 2 + leaves.length * ROW;
  const x = (r) => left + (kids.get(r).length ? depth.get(r) : deepest) * step, y = (r) => PAD + ROW / 2 + rows.get(r) * ROW;

  const { svg, mk } = svgOf({ viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "kin" });

  // (the branches first, under the dots: from a group down its column, then across to each row under it)
  for (const [r, ks] of kids) {
    if (!ks.length) continue;
    mk("line", { x1: x(r), y1: Math.min(...ks.map(y)), x2: x(r), y2: Math.max(...ks.map(y)), class: "kin-branch" });
    for (const c of ks) mk("line", { x1: x(r), y1: y(c), x2: x(c), y2: y(c), class: "kin-branch" });
  }
  for (const [r, ks] of kids) {
    const i = taxonOf(r), leaf = !ks.length;
    const g = mk("a", { href: href(i), class: "kin-node" + (leaf ? " named" : "") + (D.tree[i][5] ? " x" : "") });
    mk("title", {}, g).textContent = hint(i);
    mk("circle", { cx: x(r), cy: y(r), r: leaf ? R_NAMED : R_GROUP }, g);
    if (!leaf && kids.has(~r)) continue;                            // (a named group: its name is on its own row)
    const t = mk("text", { "dominant-baseline": "middle" }, g);
    if (leaf) {                                                      // (a named one at the right: its name, its common name)
      t.setAttribute("x", x(r) + 10); t.setAttribute("y", y(r));
      t.textContent = name(i);
      if (also(i)) mk("tspan", { class: "kin-also", dx: 6 }, t).textContent = also(i);
    } else if (r === top) {                                         // (the top: its name before its dot)
      t.setAttribute("x", x(r) - 9); t.setAttribute("y", y(r)); t.setAttribute("text-anchor", "end");
      t.textContent = topName;
    } else {                                                         // (a group: its name over the branch into it --
      //  reaching on over the column before it where it must, a halo keeping it clear of the lines it crosses)
      const room = Math.max(4, Math.floor((GROUP_ROOM * step - 6) / CHAR)), s = name(i);
      t.setAttribute("x", x(r) - 5); t.setAttribute("y", y(r) - 9); t.setAttribute("text-anchor", "end"); t.setAttribute("class", "kin-group");
      t.textContent = clip(s, room);
    }
  }
  return svg;
}

const namedAt = (fi, li) => D.named[fi + ":" + li];

export default {
  id: "kin", label: "kin", icon: "⑃",
  find(choice) {
    if (choice.kind !== "line") return [];
    const named = namedAt(choice.fi, choice.li);
    return named ? [{ named, own: true, name: label(choice.fi, choice.li, 40), tab: `kin · ${named.length}` }] : [];
  },
  show(s, stage) {
    caption(stage, s.name, `${s.named.length} named · where they sit in the tree of life · a click opens one in the tree`);
    const area = fillArea(stage); area.classList.add("kin-area");
    whenSized(area, ({ w }) => area.append(drawKin(s.named, w)), 260, 200);
  },
  facts(s) {
    // (where they meet: their nearest common group -- not said where that is life itself, or one of them)
    const { top } = cutTree(s.named), meet = top > 0 && !s.named.includes(top) ? ` -- they meet in ${D.tree[top][0]}` : "";
    return factRow(`${s.named.length} named`, ` ${s.named.map((n) => D.tree[n][0]).join(", ")}${meet}`);
  },
};
