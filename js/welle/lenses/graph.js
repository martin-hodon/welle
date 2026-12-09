// lenses/graph.js -- GRAPH: the graph-theory notes' terms as small graphs -- vertices and edges, a walk, path, trail or
// cycle marked on one graph, directed edges, a multigraph's double edges, a loop, a tree, a forest, a cactus. Each graph a
// list of points and edges; what the term is about drawn in the mark colour (lenses/draw.js).
import { D, label } from "../data.js";
import { onLine, caption, fillArea, canvas, termKey as keyOf, whenSized } from "./util.js";
import { kit } from "./draw.js";

const FILES = new Set(["science/graph_teory"]);
const subjectAt = (fi, li) => { if (!FILES.has(D.files[fi].id)) return null; const key = keyOf(fi, li); return G[key] ? { key, name: label(fi, li, 40) } : null; };

export default {
  id: "graph", label: "graph", icon: "⋔",
  find: (choice) => onLine(choice, subjectAt),
  show(s, stage) {
    const gr = G[s.key];
    caption(stage, s.name, gr.note || "");
    const area = fillArea(stage);
    whenSized(area, ({ w, h }) => {
      const { c, g } = canvas(w, h - 4); c.className = "figure";
      area.append(c); draw(kit(g, w, h - 4, 1.2), gr);
    }, 220, 200);
  },
};

// one graph: points p, edges e ([a, b] or [a, b, bend] -- a bent one a second edge between the same two), the marked
// edges `on` (their indices) and vertices `at`, arrows when `directed`
function draw(K, { p, e, on = [], at = [], directed = false, onV = null }) {
  const R = 0.075;
  e.forEach(([a, b, bend = 0], i) => {
    const o = { c: on.includes(i) ? "mark" : "ink", w: on.includes(i) ? 4 : 2 };
    if (a === b) { const [x, y] = p[a]; K.circle(x, y + 0.2, 0.2, o); return; }       // (a loop: back to itself)
    const [x1, y1] = p[a], [x2, y2] = p[b];
    if (bend) {                                                          // (a bent edge: a curve through a point off the middle)
      const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
      K.curve((t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2], 0, 1, o, 40);
      return;
    }
    if (!directed) { K.line(x1, y1, x2, y2, o); return; }
    const L = Math.hypot(x2 - x1, y2 - y1), k = (L - R - 0.02) / L;           // (the arrow stops at the circle's rim)
    K.arrow(x1, y1, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, o);
  });
  p.forEach(([x, y], i) => {
    const marked = at.includes(i) || onV?.(i);
    K.circle(x, y, R, { c: marked ? "mark" : "ink", w: 2, fill: marked ? "mark" : "card", solid: true });
  });
}

// ---- the graphs ----------------------------------------------------------------------------------------------------
const P6 = [[-0.9, 0.3], [-0.35, 0.85], [0.4, 0.75], [0.95, 0.15], [0.45, -0.6], [-0.4, -0.65]];
const E6 = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 5], [2, 4], [1, 4]];
const base = (o) => ({ p: P6, e: E6, ...o });
const TREE_P = [[0, 0.85], [-0.6, 0.2], [0.6, 0.2], [-0.95, -0.5], [-0.3, -0.5], [0.3, -0.5], [0.95, -0.5], [-0.55, -1.05]];
const TREE_E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7]];

const G = {
  vertex: base({ at: [2], note: "a vertex: a point of the graph" }),
  edge: base({ on: [1], note: "an edge: two vertices joined" }),
  walk: base({ on: [0, 6, 4, 7, 2, 2], note: "edges one after another (may repeat)" }),
  path: base({ on: [0, 1, 2, 3], note: "no vertex twice" }),
  trail: base({ on: [0, 8, 3, 2, 1], note: "no edge twice (a vertex may repeat)" }),
  cycle: base({ on: [0, 1, 7, 4, 5], note: "a closed trail" }),
  "simple cycle": base({ on: [1, 2, 3, 7], note: "a closed path" }),
  graph: base({ note: "simple, undirected" }),
  "graph theory": base({}),
  acyclic: { p: TREE_P, e: TREE_E, note: "no cycles" },
  directed: { p: P6, e: [[0, 1], [1, 2], [3, 2], [3, 4], [4, 5], [5, 0], [5, 1], [2, 4]], directed: true, note: "edges with a direction" },
  multigraph: { p: [[-0.8, 0.5], [0.8, 0.5], [0, -0.7]], e: [[0, 1], [0, 1, 0.25], [0, 1, -0.25], [1, 2], [1, 2, 0.3], [2, 0]], on: [1, 2, 4], note: "more than one edge between two vertices" },
  loop: { p: [[-0.7, -0.3], [0.1, 0.1], [0.8, -0.4]], e: [[0, 1], [1, 2], [1, 1]], on: [2], note: "an edge back to its own vertex" },
  cactus: {
    p: [[-1, 0.4], [-0.55, 0.85], [-0.4, 0.15], [0.1, -0.2], [0.6, 0.3], [1, -0.15], [0.55, -0.7], [-0.2, -0.85], [-0.75, -0.45]],
    e: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3], [3, 7], [7, 8], [8, 2]], on: [0, 1, 2, 4, 5, 6, 7], note: "each edge in one cycle at most",
  },
  tree: { p: TREE_P, e: TREE_E, on: [6, 2, 3], at: [7, 4], note: "one path between any two vertices" },
  forest: {
    p: [[-0.7, 0.7], [-1, 0], [-0.4, 0], [-0.6, -0.7], [0.5, 0.75], [0.25, 0.05], [0.85, 0.05], [0.5, -0.65], [1.05, -0.65]],
    e: [[0, 1], [0, 2], [2, 3], [4, 5], [4, 6], [6, 7], [6, 8]], note: "trees side by side",
  },
};
