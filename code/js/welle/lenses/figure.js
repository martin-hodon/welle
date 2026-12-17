// lenses/figure.js -- FIGURE: the geometry the notes name, drawn -- an angle, a conic with its focus and directrix, a
// circle's parts, a triangle's centres, the quadrilaterals, hyperbolic lines in a disk, the roulettes ROLLING, the
// solids of revolution TURNING, the shapes of nature (helix, spiral, star, tree, meander) -- and physics' figures
// (lenses/physics.js), the cell's parts (lenses/cell.js). No data: each term a few lines of drawing (lenses/draw.js),
// found by the line's term (or its header's: the items under `#Triangle` show the triangle).
//
// A FIGURE is one of: a function (K, subject) drawing once; { anim(K, seconds) } drawn every frame; { solid: profile }
// turning. Any of them may carry a `note` for the caption.
import { D, label } from "../data.js";
import { onLine, caption, fillArea, sizeOf, canvas, termKey as keyOf } from "./util.js";
import { kit, turning } from "./draw.js";
import { PHYSICS, crystalAt } from "./physics.js";
import { CELL } from "./cell.js";

const { PI, sin, cos, hypot, atan2, sqrt, sinh, cosh } = Math;

// which files have figures, their table, and (`at`) figures made from the file's own lines (a mineral's crystal system)
const SOURCES = {
  "science/geometry": { table: () => FIG },
  "abstract/shapes": { table: () => FIG },
  "science/physics": { table: () => PHYSICS },
  "nature/minerals": { at: crystalAt },                               // (a mineral's crystal system, as it names it)
  "biology/cell": { table: () => CELL }, "review/biology/cell": { table: () => CELL },
};

// (a term's figure; a `parent/term` key where the same word means another thing under another term: Secant)
function figureAt(fi, li) {
  const src = SOURCES[D.files[fi].id];
  if (!src) return null;
  const T = src.table?.() ?? {}, L = D.files[fi].lines, k = keyOf(fi, li), p = L[li][2] >= 0 ? keyOf(fi, L[li][2]) : "";
  const key = T[p + "/" + k] ? p + "/" + k : T[k] ? k : null;
  if (key) return { key, fig: T[key], name: label(fi, li, 40) };
  return src.at?.(fi, li) ?? null;
}

export default {
  id: "figure", label: "figure", icon: "△",
  find: (choice) => onLine(choice, figureAt),
  show(s, stage) {
    const f = s.fig;
    caption(stage, s.name, f.note ?? (f.solid ? "turning · a solid of revolution" : ""));
    const area = fillArea(stage);
    let stop = null, gone = false;
    requestAnimationFrame(() => {
      if (gone) return;
      const { w, h } = sizeOf(area, 220, 200), { c, g } = canvas(w, h - 4); c.className = "figure";
      area.append(c);
      if (f.solid) { stop = turning(g, w, h - 4, f.solid, { extra: f.extra }); return; }
      if (f.anim) {                                                      // (drawn again each frame: t in seconds)
        let raf = 0; const t0 = performance.now();
        const tick = (t) => {
          if (c.offsetParent) { g.clearRect(0, 0, w, h); f.anim(kit(g, w, h - 4), (t - t0) / 1000); }   // (hidden: not drawn)
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick); stop = () => cancelAnimationFrame(raf); return;
      }
      f(kit(g, w, h - 4), s);
    });
    return () => { gone = true; stop?.(); };
  },
};

// ---- the helpers the figures share ----------------------------------------------------------------------------------
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
const dir = (a, b) => atan2(b[1] - a[1], b[0] - a[0]);
const turn = (p, q, a) => [p[0] + (q[0] - p[0]) * cos(a) - (q[1] - p[1]) * sin(a), p[1] + (q[0] - p[0]) * sin(a) + (q[1] - p[1]) * cos(a)];
const regular = (n, r = 1, a0 = PI / 2, c = [0, 0]) => Array.from({ length: n }, (_, i) => [c[0] + r * cos(a0 + 2 * PI * i / n), c[1] + r * sin(a0 + 2 * PI * i / n)]);
function circumcircle([a, b, c]) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2;
  const o = [(A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d, (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d];
  return { o, r: dist(o, a) };
}
// (the circle in a triangle -- or, with `ex` the corner it is opposite, the one outside it touching the three lines)
function incircle([a, b, c], ex = -1) {
  const la = dist(b, c), lb = dist(c, a), lc = dist(a, b), w = [la, lb, lc].map((l, i) => i === ex ? -l : l), W = w[0] + w[1] + w[2];
  const o = [(w[0] * a[0] + w[1] * b[0] + w[2] * c[0]) / W, (w[0] * a[1] + w[1] * b[1] + w[2] * c[1]) / W];
  const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2, s = (la + lb + lc) / 2;
  return { o, r: area / (ex < 0 ? s : s - [la, lb, lc][ex]) };
}
const foot = (p, a, b) => { const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; };
const dots = (K, pts, o) => pts.forEach((p) => K.dot(p[0], p[1], o));
const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

// an angle of `deg` degrees at the origin: its two rays, its arc marked
function angleFig(deg, note) {
  return (K) => {
    const a = deg * PI / 180, o = deg > 180 ? [0, 0] : [-0.5 * (deg < 150), -0.35];
    K.line(o[0], o[1], o[0] + 1.3, o[1]); K.line(o[0], o[1], o[0] + 1.3 * cos(a), o[1] + 1.3 * sin(a));
    K.angle(o[0], o[1], 0, a, deg > 180 ? 0.3 : 0.35, { c: "mark", w: 2.5, fill: "mark" });
    K.text(note ?? `${deg}°`, o[0] + 0.55 * cos(a / 2), o[1] + 0.55 * sin(a / 2), { c: "mark", b: true, size: 15 });
  };
}
// the full turn in a unit: its ticks and a quarter's value
function unitFig(n, name) {
  return (K) => {
    K.circle(0, 0, 0.95);
    for (let i = 0; i < 40; i++) { const a = 2 * PI * i / 40, l = i % 10 ? 0.06 : 0.14; K.line(0.95 * cos(a), 0.95 * sin(a), (0.95 - l) * cos(a), (0.95 - l) * sin(a), { c: "mute" }); }
    K.arc(0, 0, 0.5, 0, PI / 2, { c: "mark", w: 3 }); K.line(0, 0, 0.95, 0, { c: "mark" }); K.line(0, 0, 0, 0.95, { c: "mark" });
    K.text(`a quarter: ${n}`, 0.42, 0.42, { c: "mark", b: true, align: "left" });
    K.text(`the whole turn: ${name}`, 0, -0.35, { c: "ink" });
  };
}
// a conic: focus at (fx, 0), semi-latus rectum l, eccentricity e (r = l / (1 + e cos θ)), its directrix dashed
function conic(e, { l = 0.55, fx = 0.25, show = [] } = {}) {
  return (K) => {
    const r = (t) => { const d = 1 + e * cos(t); return d <= 0.02 ? null : l / d; };
    K.curve((t) => { const q = r(t); return q == null ? null : [fx + q * cos(t), q * sin(t)]; }, -PI, PI, { w: 2.5 }, 480);
    K.dot(fx, 0, { c: "mark" }); K.text("focus", fx, -0.12, { c: "mark" });
    if (e > 0) {                                                        // (the directrix: at l/e on the far side)
      const dx = fx + l / e;
      K.line(dx, -1.2, dx, 1.2, { c: show.includes("directrix") ? "mark" : "mute", dash: true, w: show.includes("directrix") ? 2.5 : 1 });
      K.text("directrix", dx + 0.05, 1.08, { align: "left", c: show.includes("directrix") ? "mark" : "mute" });
      if (show.includes("equal")) { const t = 2.2, q = r(t), p = [fx + q * cos(t), q * sin(t)];
        K.line(fx, 0, p[0], p[1], { c: "blue" }); K.line(p[0], p[1], dx, p[1], { c: "blue", dash: true }); K.dot(p[0], p[1], { c: "blue" }); }
    }
    if (show.includes("latus")) { K.line(fx, -l, fx, l, { c: "mark", w: 3 }); K.text("latus rectum", fx - 0.05, l + 0.1, { c: "mark", align: "right" }); }
    K.text(`e = ${e}`, -1.1, -1.1, { c: "ink", align: "left", b: true });
  };
}
function ellipse(show) {
  return (K) => {
    const a = 1, b = 0.62, c = sqrt(a * a - b * b), p = [a * cos(1.1), b * sin(1.1)];
    K.curve((t) => [a * cos(t), b * sin(t)], 0, 2 * PI, { w: 2.5, fill: show ? null : "mark" });
    K.dot(-c, 0, { c: "mark" }); K.dot(c, 0, { c: "mark" });
    K.line(-c, 0, p[0], p[1], { c: "blue" }); K.line(c, 0, p[0], p[1], { c: "blue" }); K.dot(p[0], p[1], { c: "blue" });
    K.text("d₁ + d₂ = constant", 0, -0.85, { c: "ink" });
  };
}
function hyperbola(K) {
  const a = 0.45, b = 0.42, c = hypot(a, b);
  for (const sx of [-1, 1]) K.curve((t) => [sx * a * cosh(t), b * sinh(t)], -1.7, 1.7, { w: 2.5 });
  K.line(-1.2, -1.2 * b / a, 1.2, 1.2 * b / a, { c: "mute", dash: true }); K.line(-1.2, 1.2 * b / a, 1.2, -1.2 * b / a, { c: "mute", dash: true });
  const p = [a * cosh(0.9), b * sinh(0.9)];
  K.dot(-c, 0, { c: "mark" }); K.dot(c, 0, { c: "mark" }); K.line(-c, 0, p[0], p[1], { c: "blue" }); K.line(c, 0, p[0], p[1], { c: "blue" }); K.dot(p[0], p[1], { c: "blue" });
  K.text("|d₁ − d₂| = constant", 0, -1.05, { c: "ink" });
}
// a circle with one of its parts marked
function circlePart(part) {
  return (K) => {
    K.circle(0, 0, 0.9, { w: part === "circle" ? 2.5 : 2, fill: part === "circle" ? "mark" : null }); K.dot(0, 0, { r: 2.5 });
    const m = { c: "mark", w: 3 };
    if (part === "arc") { K.arc(0, 0, 0.9, 0.3, 1.6, m); K.line(0, 0, 0.9 * cos(0.3), 0.9 * sin(0.3), { c: "mute" }); K.line(0, 0, 0.9 * cos(1.6), 0.9 * sin(1.6), { c: "mute" }); }
    if (part === "secant") { K.line(-1.2, -0.55, 1.2, 0.35, m); }
    if (part === "tangent") { K.line(-0.5, 0.9 + 0.5 * 0, 0.0, 0.9, { c: "mute" }); K.line(-1.1, 0.9, 1.1, 0.9, m); K.dot(0, 0.9, { c: "mark" }); K.line(0, 0, 0, 0.9, { c: "mute", dash: true }); K.angle(0, 0.9, -PI / 2, 0, 0.18, { c: "mute" }); }
    if (part === "radius") { K.line(0, 0, 0.9 * cos(0.6), 0.9 * sin(0.6), m); K.text("r", 0.4, 0.38, { c: "mark", b: true }); }
    if (part === "diameter") { K.line(-0.9, 0, 0.9, 0, m); K.text("d = 2r", 0, 0.12, { c: "mark", b: true }); }
    if (part === "circle") K.text("area πr² · perimeter 2πr", 0, -1.1, { c: "ink" });
  };
}
// a triangle, a right one or any; `mark` its parts
const T = [[-0.95, -0.6], [0.95, -0.6], [-0.25, 0.75]];
function triangle(pts, { fill = true, note = "" } = {}) {
  return (K) => { K.poly(pts, { w: 2.5, fill: fill ? "mark" : null }); dots(K, pts); if (note) K.text(note, 0, -1.0, { c: "ink" }); };
}
// the right triangle of the trigonometric functions: θ at A, the sides it names marked
function trig(name, top, bottom) {
  const A = [-0.9, -0.55], B = [0.9, -0.55], C = [0.9, 0.6], side = { o: [B, C], a: [A, B], h: [A, C] }, word = { o: "opposite", a: "adjacent", h: "hypotenuse" };
  return (K) => {
    K.poly([A, B, C], { w: 1.5 }); K.angle(B[0], B[1], PI / 2, PI, 0.2, { c: "mute" }); K.angle(A[0], A[1], 0, dir(A, C), 0.35, { c: "ink" }); K.text("θ", A[0] + 0.48, A[1] + 0.12, { c: "ink" });
    for (const [k, col] of [[top, "mark"], [bottom, "blue"]]) { const [p, q] = side[k]; K.line(p[0], p[1], q[0], q[1], { c: col, w: 4 }); }
    for (const k of "oah") { const m = mid(...side[k]), off = { o: [0.08, 0], a: [0, -0.1], h: [-0.1, 0.1] }[k]; K.text(word[k], m[0] + off[0], m[1] + off[1], { align: k === "o" ? "left" : k === "h" ? "right" : "center", c: k === top ? "mark" : k === bottom ? "blue" : "mute" }); }
    K.text(`${name} θ = ${word[top]} / ${word[bottom]}`, 0, -0.95, { c: "ink", b: true });
  };
}
function pythagoras(K) {
  const o = [-0.35, -0.25], A = o, B = [o[0] + 0.8, o[1]], C = [o[0], o[1] + 0.6];
  const sq = (p, q, col, t) => { const r = turn(q, p, -PI / 2), s = turn(p, q, PI / 2); K.poly([p, q, r, s], { c: col, fill: col, w: 1.5 }); const m = mid(p, r); K.text(t, m[0], m[1], { c: col, b: true }); };
  sq(B, A, "blue", "b²"); sq(A, C, "green", "a²"); sq(C, B, "mark", "c²");
  K.poly([A, B, C], { w: 2.5 }); K.angle(A[0], A[1], 0, PI / 2, 0.15, {});
}
function quad(pts, note, { diag = false } = {}) {
  return (K) => { K.poly(pts, { w: 2.5, fill: "mark" }); dots(K, pts); if (diag) { K.line(...pts[0], ...pts[2], { c: "blue" }); K.line(...pts[1], ...pts[3], { c: "blue" }); } if (note) K.text(note, 0, -1.05, { c: "ink" }); };
}
// the Poincaré disk: hyperbolic lines are arcs meeting the rim at right angles (between rim angles α and β)
function poincare(K, lines, col = "ink") {
  K.circle(0, 0, 1, { w: 2 }); K.clip(0, 0, 1);
  for (const [a, b, c] of lines) {
    const m = (a + b) / 2, d = Math.abs(b - a) / 2;
    if (Math.abs(d - PI / 2) < 1e-3) K.line(cos(a), sin(a), cos(b), sin(b), { c: c || col, w: 2 });
    else K.circle(cos(m) / cos(d), sin(m) / cos(d), Math.abs(Math.tan(d)), { c: c || col, w: 2 });
  }
  K.unclip();
}
// a roulette: a circle of radius r rolling on a line (R = 0) or round (+) / inside (−) a circle of radius R; the point at
// distance k·r from its centre traces the curve, drawn as far as the circle has rolled
function roulette({ R = 0, r = 0.25, k = 1, inside = false, turns = 1 }) {
  const pt = (t) => {
    if (!R) { const x = -1.15 + r * t; return { c: [x, -0.4 + r], p: [x - k * r * sin(t), -0.4 + r - k * r * cos(t)] }; }
    const s = inside ? -1 : 1, Rc = R + s * r, a = t, b = (Rc / r) * t * s;
    return { c: [Rc * cos(a), Rc * sin(a)], p: [Rc * cos(a) - s * k * r * cos(a + b), Rc * sin(a) - s * k * r * sin(a + b)] };
  };
  const T = R ? 2 * PI * turns : 2.3 / r;
  return { note: "rolling", anim: (K, sec) => {
    const t = (sec * 0.35 % 1.25) * T, now = Math.min(t, T);
    if (R) K.circle(0, 0, R, { c: "mute" }); else K.line(-1.25, -0.4, 1.25, -0.4, { c: "mute" });
    K.curve((u) => pt(u).p, 0, now, { c: "mark", w: 2.5 }, 600);
    const { c, p } = pt(now); K.circle(c[0], c[1], r, { c: "blue", w: 1.5 }); K.line(c[0], c[1], p[0], p[1], { c: "blue", w: 1 }); K.dot(p[0], p[1], { c: "mark", r: 4.5 });
  } };
}
// a profile [[r, z]] of an arc of a circle through (0, ±1) whose centre sits at (cx, 0): a lemon (cx < 0) or an apple
const arcProfile = (cx) => { const R = hypot(cx, 1), a = atan2(1, -cx); return Array.from({ length: 31 }, (_, i) => { const t = -a + 2 * a * i / 30; return [cx + R * cos(t), R * sin(t)]; }).filter((p) => p[0] >= -1e-9); };
const solid = (pts) => ({ solid: pts });
const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

// ---- the figures, by the notes' terms (folded: lower case, no accents, no "(gon)") -----------------------------------
const FIG = {
  edge: (K) => { K.line(-0.8, -0.3, 0.8, 0.4, { c: "mark", w: 3.5 }); dots(K, [[-0.8, -0.3], [0.8, 0.4]], { r: 6 }); },
  vertex: (K) => { K.poly([[-0.9, -0.6], [0, 0.5], [0.9, -0.6]], { open: true }); K.dot(0, 0.5, { c: "mark", r: 7 }); K.text("vertex", 0, 0.75, { c: "mark", b: true }); },
  congruent: (K) => { const t = [[-1.1, -0.5], [-0.2, -0.5], [-0.75, 0.5]]; K.poly(t, { fill: "mark" }); K.poly(t.map(([x, y]) => [-x, y]), { fill: "blue", c: "blue" }); K.text("same shape and size (here mirrored)", 0, -0.95); },
  acute: angleFig(50), right: angleFig(90), obtuse: angleFig(135), straight: angleFig(180), reflex: angleFig(250),
  degree: unitFig("90°", "360°"), turn: unitFig("¼", "1"), radian: unitFig("π/2", "2π"), gradian: unitFig("100 gon", "400 gon"),
  perpendicular: (K) => { K.line(-1.1, -0.2, 1.1, -0.2, { w: 2.5 }); K.line(0, -1, 0, 1, { c: "mark", w: 2.5 }); K.angle(0, -0.2, 0, PI / 2, 0.2, { c: "mark" }); },
  parallel: (K) => { K.line(-1.1, -0.5, 1.1, 0.1, { w: 2.5 }); K.line(-1.1, 0, 1.1, 0.6, { c: "mark", w: 2.5 }); K.text("never meeting", 0, -0.9); },
  "conic section": (K) => {                                           // (the double cone, and the planes that cut it)
    K.line(-1, 1.1, 1, -1.1, { c: "mute" }); K.line(1, 1.1, -1, -1.1, { c: "mute" });
    K.curve((t) => [0.55 * cos(t), 0.6 + 0.12 * sin(t)], 0, 2 * PI, { c: "mark" }); K.text("circle", 0.62, 0.68, { c: "mark", align: "left" });
    K.curve((t) => [0.3 + 0.3 * cos(t), -0.55 + 0.1 * sin(t)], 0, 2 * PI, { c: "blue" }); K.text("ellipse", 0.66, -0.5, { c: "blue", align: "left" });
    K.text("parabola, hyperbola: steeper cuts", 0, -1.12);
  },
  focus: conic(0.7, { show: [] }), directrix: conic(1, { show: ["directrix", "equal"] }), "latus rectum": conic(0.7, { show: ["latus"] }),
  eccentricity: (K) => {
    const l = 0.42, fx = 0.2, cols = ["green", "blue", "mark", "ink"];
    [0, 0.5, 1, 1.6].forEach((e, i) => { K.curve((t) => { const d = 1 + e * cos(t); return d <= 0.02 ? null : [fx + l / d * cos(t), l / d * sin(t)]; }, -PI, PI, { c: cols[i], w: 2 }, 480); K.text(`e = ${e}`, -1.15, 1.1 - i * 0.15, { c: cols[i], align: "left", b: true }); });
    K.dot(fx, 0, {});
  },
  "dandelin spheres": (K) => {                                         // (in section: the cone's two sides, the cutting plane, the two spheres touching all three)
    const A = [0, 1.15], side = (sx, t) => [A[0] + sx * 0.8 * t, A[1] - 2.3 * t], P = side(-1, 0.3), Q = side(1, 0.5);
    K.line(...A, ...side(-1, 1)); K.line(...A, ...side(1, 1));
    const ext = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    K.line(...ext(Q, P, 1.25), ...ext(P, Q, 1.25), { c: "blue", w: 2.5 });
    for (const sph of [incircle([A, P, Q]), incircle([A, P, Q], 0)]) { K.circle(sph.o[0], sph.o[1], sph.r, { c: "mark", fill: "mark" }); const f = foot(sph.o, P, Q); K.dot(f[0], f[1], { c: "ink", r: 4.5 }); }
    K.text("the spheres touch the plane at the foci", 0, -1.15);
  },
  circle: circlePart("circle"), arc: circlePart("arc"), secant: circlePart("secant"), tangent: circlePart("tangent"), radius: circlePart("radius"), diameter: circlePart("diameter"),
  ellipse: ellipse(), parabola: conic(1, { show: ["directrix", "equal"], l: 0.6, fx: -0.15 }), hyperbola,
  semicircles: (K) => FIG.arbelos(K),
  arbelos: (K) => { K.arc(0, -0.4, 1.1, 0, PI, { fill: "mark", w: 2.5 }); K.arc(-0.5, -0.4, 0.6, 0, PI, { w: 2.5 }); K.arc(0.6, -0.4, 0.5, 0, PI, { w: 2.5 }); K.line(-1.1, -0.4, 1.1, -0.4, { c: "mute" }); },
  crescent: (K) => { K.arc(0, -0.5, 1, 0, PI, { w: 2.5, fill: "mark" }); K.curve((t) => [cos(t), -0.5 + 0.55 * sin(t)], 0, PI, { w: 2.5 }); },
  salinon: (K) => { K.arc(0, -0.2, 1.1, 0, PI, { w: 2.5, fill: "mark" }); K.arc(-0.85, -0.2, 0.25, PI, 2 * PI, { w: 2.5 }); K.arc(0.85, -0.2, 0.25, PI, 2 * PI, { w: 2.5 }); K.arc(0, -0.2, 0.6, PI, 2 * PI, { w: 2.5 }); K.line(-1.1, -0.2, 1.1, -0.2, { c: "mute" }); },
  triangle: triangle(T, { note: "angles add up to 180°" }),
  circumcircle: (K) => { const { o, r } = circumcircle(T); triangle(T, { fill: false })(K); K.circle(o[0], o[1], r, { c: "mark", w: 2.5 }); K.dot(o[0], o[1], { c: "mark" }); },
  circumcenter: (K) => { const { o, r } = circumcircle(T); triangle(T, { fill: false })(K); K.circle(o[0], o[1], r, { c: "mute" }); [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const m = mid(T[i], T[j]); K.line(o[0], o[1], m[0], m[1], { c: "blue", dash: true }); K.dot(m[0], m[1], { c: "blue", r: 2.5 }); }); K.dot(o[0], o[1], { c: "mark", r: 5 }); },
  incircle: (K) => { const { o, r } = incircle(T); triangle(T, { fill: false })(K); K.circle(o[0], o[1], r, { c: "mark", w: 2.5, fill: "mark" }); },
  incenter: (K) => { const { o, r } = incircle(T); triangle(T, { fill: false })(K); K.circle(o[0], o[1], r, { c: "mute" }); T.forEach((p) => K.line(p[0], p[1], o[0], o[1], { c: "blue", dash: true })); K.dot(o[0], o[1], { c: "mark", r: 5 }); },
  hypotenuse: trig("sin", "h", "h"),
  "trigonometric function": trig("sin", "o", "h"),
  "trigonometric function/sine": trig("sin", "o", "h"), "trigonometric function/cosine": trig("cos", "a", "h"), "trigonometric function/tangent": trig("tan", "o", "a"),
  "trigonometric function/cosecant": trig("csc", "h", "o"), "trigonometric function/secant": trig("sec", "h", "a"), "trigonometric function/cotangent": trig("cot", "a", "o"),
  "right-angle triangle": pythagoras, "pythagorean theorem": pythagoras, "pythagorean triple": pythagoras, "primitive pythagorean triple": pythagoras,
  "inverse pythagorean theorem": (K) => { const A = [-0.9, -0.5], B = [0.9, -0.5], C = [-0.3, 0.55], H = foot(C, A, B); K.poly([A, B, C], { w: 2.5 }); K.line(...C, ...H, { c: "mark", w: 2.5 }); K.text("h", H[0] + 0.08, (H[1] + C[1]) / 2, { c: "mark", b: true }); K.text("1/a² + 1/b² = 1/h²", 0, -0.95, { c: "ink" }); },
  "napoleon's theorem": (K) => {
    const t = [[-0.4, -0.25], [0.4, -0.25], [-0.07, 0.3]], cs = [];
    t.forEach((p, i) => { const q = t[(i + 1) % 3], apex = turn(p, q, -PI / 3); K.poly([p, apex, q], { c: "blue", w: 1.5 }); cs.push([(p[0] + q[0] + apex[0]) / 3, (p[1] + q[1] + apex[1]) / 3]); });
    K.poly(t, { w: 2.5 }); K.poly(cs, { c: "mark", w: 2.5, fill: "mark" }); dots(K, cs, { c: "mark" });
  },
  polygon: (K) => { const p = regular(6, 1); K.poly(p, { w: 2.5, fill: "mark" }); for (let i = 2; i < 5; i++) K.line(...p[0], ...p[i], { c: "mute" }); K.text("6 sides: 4 triangles", 0, -1.15, { c: "ink" }); },
  "isosceles triangle": triangle([[-0.6, -0.7], [0.6, -0.7], [0, 0.9]], { note: "two sides equal" }),
  "equilateral triangle": triangle(regular(3, 1, PI / 2, [0, -0.2]), { note: "all sides equal" }),
  "right triangle": (K) => { triangle([[-0.8, -0.6], [0.9, -0.6], [-0.8, 0.7]])(K); K.angle(-0.8, -0.6, 0, PI / 2, 0.22, { c: "mark" }); },
  "acute triangle": triangle([[-0.8, -0.6], [0.9, -0.6], [0.2, 0.8]], { note: "all angles under 90°" }),
  "obtuse triangle": triangle([[-1.1, -0.5], [1.1, -0.5], [-0.6, 0.3]], { note: "one angle over 90°" }),
  pentagon: (K) => { const p = regular(5); K.poly(p, { w: 2.5, fill: "mark" }); dots(K, p); },
  hexagon: (K) => { const p = regular(6); K.poly(p, { w: 2.5, fill: "mark" }); dots(K, p); },
  quadrilateral: quad([[-0.9, -0.6], [0.8, -0.8], [1, 0.5], [-0.4, 0.8]], "4 sides"),
  kite: quad([[0, -1], [0.6, 0.35], [0, 0.85], [-0.6, 0.35]], "", { diag: true }),
  trapezoid: quad([[-1, -0.5], [1, -0.5], [0.5, 0.5], [-0.6, 0.5]], "one pair parallel"),
  parallelogram: quad([[-1, -0.5], [0.6, -0.5], [1, 0.5], [-0.6, 0.5]], "two pairs parallel"),
  rectangle: quad([[-1, -0.55], [1, -0.55], [1, 0.55], [-1, 0.55]], "all right angles"),
  square: quad([[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]], ""),
  rhombus: quad([[0, -0.95], [0.65, 0], [0, 0.95], [-0.65, 0]], "all sides equal", { diag: true }),
  rhomboid: quad([[-1, -0.45], [0.4, -0.45], [1, 0.45], [-0.4, 0.45]], "no right angles, unequal neighbours"),
  "parallelogram law": quad([[-1, -0.5], [0.6, -0.5], [1, 0.5], [-0.6, 0.5]], "2(a² + b²) = d₁² + d₂²", { diag: true }),
  "euclidean geometry": (K) => { for (let i = -2; i <= 2; i++) { K.line(-1.2, i * 0.4, 1.2, i * 0.4, { c: i ? "mute" : "mark", w: i ? 1 : 2.5 }); K.line(i * 0.4, -1.2, i * 0.4, 1.2, { c: "mute" }); } },
  "elliptic geometry": solid(ring(24, (u) => [sin(PI * u), cos(PI * u)])),
  "hyperbolic geometry": (K) => { poincare(K, [[2.6, 5.9, "ink"], [0.5, 2.0, "mark"], [0.9, 2.5, "mark"], [0.2, 1.6, "mark"]]); K.text("all through one point, none meets the black one", 0, -1.15); },
  "poincare disk model": (K) => poincare(K, [[0, PI / 2], [PI / 2, PI], [PI, 3 * PI / 2], [3 * PI / 2, 2 * PI], [0.3, 2.2, "mark"], [2.5, 4.4, "blue"], [4.1, 6.2], [0, PI, "mute"]]),
  "klein disk model": (K) => { K.circle(0, 0, 1, { w: 2 }); for (const [a, b, c] of [[0.3, 2.2, "mark"], [2.5, 4.4, "blue"], [4.1, 6.2], [0, PI / 2], [PI, 4.9]]) K.line(cos(a), sin(a), cos(b), sin(b), { c: c || "ink", w: 2 }); },
  "cartesian coordinate system": (K) => { K.arrow(-1.15, 0, 1.15, 0, {}); K.arrow(0, -1.15, 0, 1.15, {}); for (let i = -4; i <= 4; i++) if (i) { K.line(i * 0.25, -0.03, i * 0.25, 0.03); K.line(-0.03, i * 0.25, 0.03, i * 0.25); } K.line(0.75, 0, 0.75, 0.5, { c: "mute", dash: true }); K.line(0, 0.5, 0.75, 0.5, { c: "mute", dash: true }); K.dot(0.75, 0.5, { c: "mark", r: 5 }); K.text("(3, 2)", 0.8, 0.62, { c: "mark", b: true, align: "left" }); },
  origin: (K) => { K.arrow(-1.15, 0, 1.15, 0, { c: "mute" }); K.arrow(0, -1.15, 0, 1.15, { c: "mute" }); K.dot(0, 0, { c: "mark", r: 6 }); K.text("(0, 0)", 0.1, -0.12, { c: "mark", b: true, align: "left" }); },
  axes: (K) => { K.arrow(-1.15, 0, 1.15, 0, { c: "mark", w: 2.5 }); K.arrow(0, -1.15, 0, 1.15, { c: "blue", w: 2.5 }); K.text("x", 1.1, -0.12, { c: "mark", b: true }); K.text("y", 0.1, 1.1, { c: "blue", b: true }); },
  curve: (K) => K.curve((t) => [t, 0.5 * sin(3 * t) - 0.2 * t], -1.1, 1.1, { c: "mark", w: 2.5 }),
  cusp: (K) => { K.curve((t) => [t * t * 1.1 - 0.6, t * t * t * 0.9], -1.1, 1.1, { c: "mark", w: 2.5 }); K.dot(-0.6, 0, {}); },
  parametric: (K) => K.curve((t) => [cos(3 * t) * 0.9, sin(2 * t) * 0.9], 0, 2 * PI, { c: "mark", w: 2.5 }),
  "bezier curve": (K) => { const P = [[-1, -0.6], [-0.5, 0.9], [0.6, -0.9], [1, 0.6]]; K.poly(P, { open: true, c: "mute", dash: true }); dots(K, P, { c: "blue" }); K.curve((t) => { const u = 1 - t; return [0, 1].map((k) => u ** 3 * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t ** 3 * P[3][k]); }, 0, 1, { c: "mark", w: 3 }); },
  "b-spline": (K) => {
    const P = [[-1.1, -0.4], [-0.7, 0.7], [-0.2, -0.6], [0.3, 0.8], [0.7, -0.5], [1.1, 0.5]]; K.poly(P, { open: true, c: "mute", dash: true }); dots(K, P, { c: "blue" });
    K.curve((t) => { const n = P.length - 3, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, b = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6];
      return [0, 1].map((k) => b.reduce((s, w, j) => s + w * P[i + j][k], 0)); }, 0, 1, { c: "mark", w: 3 });
  },
  "polynomial curve": (K) => { K.line(-1.2, 0, 1.2, 0, { c: "mute" }); K.curve((x) => [x, 1.2 * x * (x - 0.6) * (x + 0.8)], -1.15, 1.15, { c: "mark", w: 3 }); },
  roulette: roulette({ R: 0.6, r: 0.3 }), cycloid: roulette({ r: 0.25 }), trochoid: roulette({ r: 0.25, k: 0.55 }),
  cardioid: roulette({ R: 0.4, r: 0.4 }), "limacon": roulette({ R: 0.35, r: 0.35, k: 1.6 }), epicycloid: roulette({ R: 0.6, r: 0.2 }), epitrochoid: roulette({ R: 0.55, r: 0.18, k: 1.7 }),
  hypocycloid: roulette({ R: 1, r: 0.25, inside: true }), hypotrochoid: roulette({ R: 1, r: 0.3, k: 0.6, inside: true, turns: 3 }),
  "3d by revolving 2d": solid([[0, -1], [0.5, -1], [0.7, -0.4], [0.4, 0.2], [0.6, 0.8], [0, 1]]),
  sphere: solid(ring(24, (u) => [sin(PI * u), cos(PI * u)])),
  "great circle": { solid: ring(24, (u) => [sin(PI * u), cos(PI * u)]), extra: (g, P) => { g.strokeStyle = "#c2410c"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = 2 * PI * i / 64, p = P(cos(a), 0.0, sin(a)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } },
  torus: solid(ring(32, (u) => [1 + 0.45 * cos(2 * PI * u), 0.45 * sin(2 * PI * u)])),
  spheroid: solid(ring(24, (u) => [0.65 * sin(PI * u), 1.1 * cos(PI * u)])),
  lemon: solid(arcProfile(-0.8)), fusiform: solid(arcProfile(-2.2)), apple: solid(arcProfile(0.6)),
  cone: solid([[0, 1], [0.75, -0.9], [0, -0.9]]), cylinder: solid([[0, 1], [0.7, 1], [0.7, -1], [0, -1]]), frustum: solid([[0, 0.8], [0.4, 0.8], [0.85, -0.8], [0, -0.8]]),
  prism: (K) => { const b = shift(regular(5, 0.6, PI / 2), -0.25, -0.35), t = shift(b, 0.45, 0.6); K.poly(b, { fill: "mark" }); K.poly(t, { fill: "mark" }); b.forEach((p, i) => K.line(...p, ...t[i])); },
  helix: (K) => { K.curve((t) => [0.55 * cos(t), -1 + t / (6 * PI) * 2 + 0.18 * sin(t)], 0, 6 * PI, { c: "mark", w: 3 }, 600); K.curve((t) => [-0.55 * cos(t), -1 + t / (6 * PI) * 2 - 0.18 * sin(t)], 0, 6 * PI, { c: "blue", w: 3 }, 600); },
  spiral: (K) => K.curve((t) => { const r = 0.04 * Math.exp(0.18 * t); return [r * cos(t), r * sin(t)]; }, 0, 6 * PI, { c: "mark", w: 3 }, 600),
  star: (K) => { const p = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.42 : 1.05, a = PI / 2 + i * PI / 5; return [r * cos(a), r * sin(a)]; }); K.poly(p, { fill: "mark", w: 2.5 }); },
  tree: (K) => { const br = (x, y, a, l, d) => { if (d > 7) return; const x2 = x + l * cos(a), y2 = y + l * sin(a); K.line(x, y, x2, y2, { c: d > 4 ? "green" : "ink", w: Math.max(1, 5 - d * 0.6) }); br(x2, y2, a + 0.42, l * 0.72, d + 1); br(x2, y2, a - 0.38, l * 0.72, d + 1); }; br(0, -1.15, PI / 2, 0.55, 0); },
  meander: (K) => K.curve((t) => [-1.15 + 2.3 * t + 0.18 * sin(4 * PI * t * 2.5), 0.55 * sin(2 * PI * t * 2.5)], 0, 1, { c: "blue", w: 4 }, 500),
};
