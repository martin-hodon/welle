// ROAD SIGNS FROM TEXT: a sign written as a line -- give way `[yield]`, a speed limit `[prohibit] + text "50"`, no
// entry `[circle red] + white rect size 0.8,0.2` -- drawn to SVG or onto a canvas, the same shapes either way. A sign is
// a BLANK (its shape, field and border) and what is drawn on it: shapes, lines, arrows, numbers and text, and the
// PICTOGRAMS (@car, @pedestrian, @deer), which are written in the same language. Europe's signs (the Vienna Convention's
// groups, data/signs.txt) are one set, and each COUNTRY changes what differs: its colours by role ($warn: Sweden's
// yellow danger field), its blanks (Ireland's diamond for the triangle), its own pictograms (car.GB) and its own signs
// (B2.GB). The language is described in signs.html, which shows all the signs, any country's, and draws what is typed.
// (modelled on code/js/flags/flags.js, 2026-11-23)
//
//   const lib = Signs.library(text)                     the definitions file: `CODE Name: definition` a line (# comments)
//   lib.svg("A1", { height: 64, country: "SE" })        an <svg> string;  Signs.svg("[prohibit] + text \"30\"") one alone
//   lib.draw(ctx, "A1", x, y, w, h, { country })        onto a canvas (w or h null: from the sign's own ratio)
//   lib.has(code), lib.codes, lib.parts, lib.groups, lib.countries, lib.name(code), lib.differs(code, cc), lib.errors
(function (root) {
"use strict";

// ---- colours: the signs' few colours by name (each the usual shade, near enough: RAL 3020, 5017, 1023, 6024...) ----
const COLORS = {
  red: "#c1121c", blue: "#0e518d", yellow: "#f7ba0b", white: "#ffffff", black: "#1a1a1a", green: "#00733a",
  brown: "#73411e", orange: "#e75b12", grey: "#8f9396", gray: "#8f9396", lightgrey: "#c9cccf", darkgrey: "#4d5154",
  lightblue: "#2a7ab8", darkgreen: "#0b5132", amber: "#f4a000", lemon: "#ffd200", purple: "#6c3082", none: "none",
};
// the ROLES ($name): what a colour is for, which a country may change -- a sign writes $warn, not yellow
const ROLES = {
  warn: "white", warnborder: "red", prohib: "white", red: "red", blue: "blue", ink: "black", info: "blue",
  motorway: "blue", motorwaytext: "white", primary: "white", primarytext: "black", primaryborder: "black",
  local: "white", localtext: "black", town: "yellow", towntext: "black", townborder: "black",
  endline: "black", endrim: "black", endtext: "grey", tourist: "brown", detour: "yellow", works: "yellow", eroad: "green", eroadtext: "white",
  amotor: "blue", amotortext: "white", nroad: "yellow", nroadtext: "black", priority: "yellow",
  font: "din",
};
// the BLANKS a sign may name by what it is for: a country may make another ([warning] is Ireland's yellow diamond)
const BLANKS = {
  warning: "triangle $warn $warnborder", yield: "yield white $red", stop: "octagon $red white", prohibit: "circle $prohib $red",
  mandatory: "disc $blue", priority: "diamond $priority white black", info: "square $info white", plate: "rect 2:5 white black bw 2",
  noentry: "circle $red", nostop: "circle $blue $red", end: "circle white $endrim bw 2.5",
};
// the road FONTS by name: each country's own first (where the reader has it), then a near one
const FONTS = {
  din: "'DIN 1451', 'DIN 1451 Mittelschrift', 'Bahnschrift', 'D-DIN', 'Roboto Condensed', 'Arial Narrow', 'Liberation Sans Narrow', sans-serif",
  transport: "'Transport', 'Transport New', 'Transport Medium', Arial, 'Liberation Sans', Helvetica, sans-serif",
  frutiger: "'ASTRA-Frutiger', 'Frutiger', 'Segoe UI', 'Open Sans', Arial, sans-serif",
  tratex: "'Tratex', 'Bahnschrift', 'DIN 1451', Arial, sans-serif",
  caracteres: "'Caractères L1', 'Caracteres', 'Bahnschrift', 'Arial Narrow', 'Liberation Sans Narrow', sans-serif",
  clearview: "'Clearview', 'Open Sans', Arial, sans-serif",
};
const color = (name) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(name) ? name : COLORS[name];

class SignError extends Error { constructor(msg, at) { super(at == null ? msg : `${msg} (at ${at + 1})`); this.at = at; } }

// ---- the language ----------------------------------------------------------------------------------------------
//   def     := sign ('/' sign)*                     signs stacked downwards: a sign over its plate
//   sign    := '[' blank ']' ('+' item)*             a blank and what is on it
//            | @code ('+' item)*                     another sign, and more on it
//            | ('+' item)+                           a pictogram (a part): items alone, in its own 1 x 1 box
//   blank   := shape [h:w] [field [border [rim]]] {bw s | r s}     or a blank's name: warning, prohibit, mandatory...
//              shapes: triangle, yield, circle, disc, octagon, square, rect, diamond, pointer (a direction plate's
//              arrow end: flip points it left), shield (a route number's), none (an empty 1 x 1)
//   item    := {colour} prim {modifier}
//   prim    := poly x,y x,y... [/ x,y...]   line x,y x,y...   arrow x,y x,y...   disc   ring   rect   text "..."
//            | bar (a prohibition's red bar)   hatch (the end of one: its lines)   @part   sign(def)
//   colour  := a name (red), #rgb, $role, field (the blank's own)
//   modifier:= at x,y | size s | size w,h | w s | rot deg | r s | n k | head s | heads | smooth | mirror | flip | flipv
//            | bold | font name | fit s | left | right | gap s
// Places are in the blank's CONTENT BOX: 0..1 down and across a square one (the triangle's lower middle, a disc's
// middle), 0..w/h across a wide one; a part's in its own 1 x 1, placed with at, size, rot and flip.
const SHAPES = new Set(["triangle", "yield", "circle", "disc", "octagon", "square", "rect", "diamond", "pointer", "shield", "none"]);
const PRIMS = new Set(["poly", "line", "arrow", "disc", "ring", "rect", "text", "bar", "hatch", "sign"]);
const MODS_NUM = new Set(["size", "w", "rot", "r", "n", "head", "fit", "gap", "bw"]);
const MODS_PAIR = new Set(["at"]);
const MODS_FLAG = new Set(["smooth", "mirror", "flip", "flipv", "bold", "heads", "left", "right", "light"]);

function tokenize(s) {
  const out = [], re = /\s*(?:("(?:[^"\\]|\\.)*")|(#[0-9a-fA-F]{3,6}\b)|(-?\d*\.?\d+)|([@$]?[A-Za-z_][\w.-]*)|([|/+*(),\[\]:!;]))/y;
  let m, i = 0;
  while (i < s.length) {
    if (/^\s*$/.test(s.slice(i))) break;
    re.lastIndex = i;
    if (!(m = re.exec(s))) throw new SignError(`can't read "${s.slice(i).trim().slice(0, 12)}"`, i);
    const at = m.index + m[0].length - (m[1] || m[2] || m[3] || m[4] || m[5]).length;
    if (m[1]) out.push({ t: "str", v: JSON.parse(m[1]), at });
    else if (m[2]) out.push({ t: "word", v: m[2].toLowerCase(), at });
    else if (m[3]) out.push({ t: "num", v: parseFloat(m[3]), at });
    else if (m[4]) out.push(m[4][0] === "@" ? { t: "ref", v: m[4].slice(1), at } : m[4][0] === "$" ? { t: "role", v: m[4].slice(1).toLowerCase(), at } : { t: "word", v: m[4].toLowerCase(), at });
    else out.push({ t: m[5], at });
    i = re.lastIndex;
  }
  out.push({ t: "end", at: s.length });
  return out;
}

function parse(text) {
  const T = tokenize(text);
  let p = 0;
  const peek = (k = 0) => T[p + k], next = () => T[p++];
  const show = (x) => x.t === "end" ? "the end" : x.t === "word" || x.t === "ref" ? `"${x.v}"` : x.t === "num" ? x.v : x.t === "str" ? `"${x.v}"` : `"${x.t}"`;
  const want = (t) => { const x = next(); if (x.t !== t) throw new SignError(`expected "${t}" but found ${show(x)}`, x.at); return x; };
  const num = () => { const x = next(); if (x.t !== "num") throw new SignError(`expected a number but found ${show(x)}`, x.at); return x.v; };
  const isCol = (x) => (x.t === "word" && (color(x.v) || x.v === "field")) || x.t === "role";
  const out = def();
  if (peek().t !== "end") throw new SignError(`unexpected ${show(peek())}`, peek().at);
  return out;

  function def() {
    const signs = [sign()];
    while (peek().t === "/" && (peek(1).t === "[" || peek(1).t === "ref")) { next(); signs.push(sign()); }
    return signs.length === 1 ? signs[0] : { k: "stack", signs, gap: 4 };
  }
  function sign() {
    let blank = null, base = null;
    if (peek().t === "[") { next(); blank = blankSpec(); want("]"); }
    else if (peek().t === "ref") { const x = next(); base = { name: x.v, at: x.at }; }
    else if (peek().t !== "+") throw new SignError(`expected "[", @code or "+" but found ${show(peek())}`, peek().at);
    const items = [];
    while (peek().t === "+") { next(); items.push(item()); }
    return { k: "sign", blank, base, items, part: !blank && !base };
  }
  function blankSpec() {
    const x = next();
    if (x.t !== "word") throw new SignError(`expected a shape but found ${show(x)}`, x.at);
    if (peek().t === "]" && (BLANKS[x.v] || !SHAPES.has(x.v))) return { named: x.v, at: x.at };   // ([yield]: the blank named so, not the bare shape)
    if (!SHAPES.has(x.v)) throw new SignError(`unknown shape ${show(x)}`, x.at);
    const b = { shape: x.v, ratio: null, cols: [], mods: {} };
    if (peek().t === "num") { const h = num(); want(":"); b.ratio = h / num(); }
    while (isCol(peek())) b.cols.push(colTok(next()));
    for (;;) {
      const m = peek();
      if (m.t === "word" && (m.v === "bw" || m.v === "r")) { next(); b.mods[m.v] = num(); continue; }
      if (m.t === "word" && (m.v === "flip")) { next(); b.mods.flip = true; continue; }
      break;
    }
    return b;
  }
  function colTok(x) { return x.t === "role" ? { role: x.v } : x.v === "field" ? { field: true } : { c: color(x.v) }; }
  function item() {
    const colors = [];
    while (isCol(peek())) colors.push(colTok(next()));
    const x = next(), it = { colors, mods: {}, at: x.at };
    if (x.t === "ref") { it.prim = "ref"; it.name = x.v; }
    else if (x.t === "word" && x.v === "sign" && peek().t === "(") { next(); it.prim = "sign"; it.sub = def(); want(")"); }
    else if (x.t === "word" && PRIMS.has(x.v)) it.prim = x.v;
    else throw new SignError(`unknown item ${show(x)}`, x.at);
    if (it.prim === "text") { const s = next(); if (s.t !== "str") throw new SignError(`text wants "..." but found ${show(s)}`, s.at); it.str = s.v; }
    mods();
    if (it.prim === "poly" || it.prim === "line" || it.prim === "arrow") {
      it.rings = [];
      do {
        const ring = [];
        while (peek().t === "num") { const a = num(); want(","); const q = [a, num()]; if (peek().t === "!") { next(); q.push(true); } ring.push(q); }
        if (ring.length < (it.prim === "poly" ? 3 : 2)) throw new SignError(`${it.prim} wants ${it.prim === "poly" ? "three" : "two"} points or more`, x.at);
        it.rings.push(ring);
      } while (peek().t === "/" && peek(1).t === "num" && next());
    }
    mods();
    return it;
    function mods() { for (;;) {
      const m = peek();
      if (m.t !== "word") break;
      if (MODS_FLAG.has(m.v)) { next(); it.mods[m.v] = true; continue; }
      if (m.v === "font") { next(); const f = next(); it.mods.font = f.v; continue; }
      if (MODS_NUM.has(m.v) || MODS_PAIR.has(m.v)) {
        next(); const a = num();
        if (peek().t === "," && peek(1).t === "num") { next(); it.mods[m.v] = [a, num()]; }
        else if (MODS_PAIR.has(m.v)) throw new SignError(`"${m.v}" wants two numbers: x,y`, m.at);
        else it.mods[m.v] = a;
        continue;
      }
      break;
    } }
  }
}

// ---- geometry ----------------------------------------------------------------------------------------------------
const f2 = (v) => Math.round(v * 100) / 100;
const P = (q) => `${f2(q[0])} ${f2(q[1])}`;
const polyD = (pts) => "M" + pts.map(P).join("L") + "Z";
const lineD = (pts) => "M" + pts.map(P).join("L");
const circleD = (cx, cy, r) => `M${f2(cx - r)} ${f2(cy)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(2 * r)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-2 * r)} 0Z`;
// a convex polygon with its corners rounded (r): each corner an arc between the two sides' tangent points
function roundD(pts, r) {
  if (!(r > 0)) return polyD(pts);
  const n = pts.length; let d = "";
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const u = norm2([a[0] - b[0], a[1] - b[1]]), v = norm2([c[0] - b[0], c[1] - b[1]]);
    const th = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), t = r / Math.tan(th / 2);
    const p = [b[0] + u[0] * t, b[1] + u[1] * t], q = [b[0] + v[0] * t, b[1] + v[1] * t];
    const sweep = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0 ? 1 : 0;
    d += `${i ? "L" : "M"}${P(p)}A${f2(r)} ${f2(r)} 0 0 ${sweep} ${P(q)}`;
  }
  return d + "Z";
}
const norm2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
// a convex polygon moved in by d on every side (the field inside a border)
function inset(pts, d) {
  const n = pts.length, area = pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0), sg = area > 0 ? 1 : -1;
  const lines = pts.map((p, i) => { const q = pts[(i + 1) % n], t = norm2([q[0] - p[0], q[1] - p[1]]), nn = [-t[1] * sg, t[0] * sg];
    return [[p[0] + nn[0] * d, p[1] + nn[1] * d], t]; });
  return lines.map((l, i) => { const m = lines[(i + n - 1) % n], [p1, t1] = m, [p2, t2] = l, den = t1[0] * t2[1] - t1[1] * t2[0];
    const s = ((p2[0] - p1[0]) * t2[1] - (p2[1] - p1[1]) * t2[0]) / den; return [p1[0] + t1[0] * s, p1[1] + t1[1] * s]; });
}
// a curve through the points (a corner where a point is marked !): code/js/flags/flags.js's
function curveD(pts, closed) {
  const n = pts.length, at = (i) => pts[(i + n) % n];
  const along = (i) => { if (at(i)[2] || (!closed && (i === 0 || i === n - 1))) return null;
    const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p = at(i), q = at(i + 1), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) / 3, s = along(i), e = along(i + 1);
    d += `C${f2(s ? p[0] + s[0] * l : p[0] + dx / 3)} ${f2(s ? p[1] + s[1] * l : p[1] + dy / 3)} ${f2(e ? q[0] - e[0] * l : q[0] - dx / 3)} ${f2(e ? q[1] - e[1] * l : q[1] - dy / 3)} ${P(q)}`;
  }
  return closed ? d + "Z" : d;
}
// a poly's or line's points with their mirror image about x = 0.5 (one side given): one outline when it ends on the middle
function mirrored(q, closed) {
  const onIt = (p) => Math.abs(p[0] - 0.5) < 0.002, back = q.map(([x, y, c]) => [1 - x, y, c]).reverse();
  if (onIt(q[0]) && onIt(q[q.length - 1])) return closed ? [[...q, ...back.slice(1, -1)]] : [q, back];
  if (!closed && onIt(q[q.length - 1])) return [[...q, ...back.slice(1)]];
  return [q, back];
}
// affine maps [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const ap = (m, q) => [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5], q[2]];
const scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
// a part's 1 x 1 box placed in a content box: centre at, size s (or w,h), turned rot degrees, flipped
function place(mods, def) {
  const [x, y] = mods.at || def, s = mods.size ?? 1, [sw, sh] = Array.isArray(s) ? s : [s, s];
  const r = (mods.rot || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), fx = mods.flip ? -1 : 1, fy = mods.flipv ? -1 : 1;
  return mul([c, n, -n, c, x, y], [sw * fx, 0, 0, sh * fy, -0.5 * sw * fx, -0.5 * sh * fy]);
}

// ---- the blanks: each shape's outline, its border, and the content box ---------------------------------------
const RIM = 1.4;                                                        // (the thin edge round every sign, of its field's colour)
const SQ3 = Math.sqrt(3) / 2;
function blankGeom(b) {
  const ratio = b.ratio, bw = b.mods.bw;
  switch (b.shape) {
    case "triangle": { const pts = [[50, 0], [100, 100 * SQ3], [0, 100 * SQ3]]; return { w: 100, h: 100 * SQ3, pts, r: b.mods.r ?? 6, bw: bw ?? 9, box: [29, 38, 42, 42] }; }
    case "yield": { const pts = [[0, 0], [100, 0], [50, 100 * SQ3]]; return { w: 100, h: 100 * SQ3, pts, r: b.mods.r ?? 6, bw: bw ?? 11, box: [32, 8, 36, 36] }; }
    case "circle": return { w: 100, h: 100, circle: 50, bw: bw ?? 10, box: [19, 19, 62, 62] };
    case "disc": return { w: 100, h: 100, circle: 50, bw: bw ?? 0, box: [15, 15, 70, 70] };
    case "octagon": { const R = 50 / Math.cos(Math.PI / 8), pts = [];
      for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; pts.push([50 + R * Math.cos(a), 50 + R * Math.sin(a)]); }
      return { w: 100, h: 100, pts, r: b.mods.r ?? 2, bw: bw ?? 3.5, box: [12, 12, 76, 76] }; }
    case "diamond": return { w: 100, h: 100, pts: [[50, 0], [100, 50], [50, 100], [0, 50]], r: b.mods.r ?? 4, bw: bw ?? 11, box: [25, 25, 50, 50] };
    case "none": return { w: 100, h: 100, none: true, bw: 0, box: [0, 0, 100, 100] };
    case "shield": { const h = 100 * (ratio || 0.6); return { w: 100, h, pts: [[0, 0], [100, 0], [100, h], [0, h]], r: b.mods.r ?? h * 0.18, bw: bw ?? 4, box: [8, 6, 84, h - 12] }; }
    case "pointer": { const h = 100 * (ratio || 0.25), tip = h * 0.5, f = b.mods.flip;
      const pts = f ? [[0, h / 2], [tip, 0], [100, 0], [100, h], [tip, h]] : [[0, 0], [100 - tip, 0], [100, h / 2], [100 - tip, h], [0, h]];
      const bww = bw ?? 2.5, m = bww + h * 0.08;
      return { w: 100, h, pts, r: b.mods.r ?? 2, bw: bww, box: f ? [tip * 0.7 + m, m, 100 - tip * 0.7 - 2 * m, h - 2 * m] : [m, m, 100 - tip * 0.7 - 2 * m, h - 2 * m] }; }
    default: {                                                           // square, rect: h:w (a square 1:1)
      const h = 100 * (b.shape === "square" ? 1 : ratio || 0.5), bww = bw ?? (b.cols.length > 1 ? 2.5 : 0), m = bww + Math.min(100, h) * 0.06;
      return { w: 100, h, pts: [[0, 0], [100, 0], [100, h], [0, h]], r: b.mods.r ?? Math.min(100, h) * 0.06, bw: bww, inner: bww > 0 && b.cols.length > 1, box: [m, m, 100 - 2 * m, h - 2 * m] };
    }
  }
}

// ---- drawing: a definition becomes OPS -- fills, strokes and text in the sign's units (its width 100) -------------
function render(lib, node, ctx) {
  const ops = [];
  const size = lay(node, ops, [1, 0, 0, 1, 0, 0], ctx, 0);
  return { ops, w: size.w, h: size.h };
}
function lay(node, ops, M, ctx, depth) {
  if (depth > 12) throw new SignError("a sign that holds itself");
  if (node.k === "stack") {                                             // (a sign over its plates: each as wide as it, centred)
    let y = 0, w = 0; const sizes = [];
    for (const s of node.signs) { const o = []; const z = lay(s, o, [1, 0, 0, 1, 0, 0], ctx, depth + 1); sizes.push([o, z]); w = Math.max(w, z.w); }
    for (const [o, z] of sizes) { const off = mul(M, [1, 0, 0, 1, (w - z.w) / 2, y]); for (const op of o) ops.push(mapOp(op, off)); y += z.h + node.gap; }
    return { w, h: y - node.gap };
  }
  let geom, box, field = null;
  if (node.base) {                                                      // (@code + more: that sign, then the items on it)
    const sub = ctx.lib.resolve(node.base.name, ctx.cc);
    if (!sub) throw new SignError(`no sign "${node.base.name}"`, node.base.at);
    const inner = { ...ctx, seen: ctx.seen };
    const z = lay(sub.node, ops, M, inner, depth + 1);
    geom = inner.lastGeom || { w: z.w, h: z.h }; box = inner.lastBox || [0, 0, z.w, z.h]; field = inner.lastField;
  } else if (node.blank) {
    const b = node.blank.named ? namedBlank(ctx, node.blank) : node.blank;
    geom = blankGeom(b); box = geom.box;
    const cols = b.cols.map((c) => col(ctx, c, null));
    field = cols[0] || "#fff";
    drawBlank(ops, M, geom, cols, b);
    ctx.lastBox = box; ctx.lastField = field; ctx.lastGeom = geom;
  } else { geom = { w: 100, h: 100 }; box = [0, 0, 100, 100]; field = ctx.field || "#fff"; }   // (a part alone: its 1 x 1 drawn 100 wide)
  const u = Math.min(box[2], box[3]), B = mul(M, [u, 0, 0, u, box[0], box[1]]);   // (the content box: 1 its shorter side)
  const def = [box[2] / u / 2, box[3] / u / 2];
  const sub = { ...ctx, field, B, box, u, geom, M };
  for (const it of node.items) item(it, ops, sub, def, depth);
  return { w: geom.w, h: geom.h };
}
function namedBlank(ctx, b) {
  const text = ctx.lib.blank(b.named, ctx.cc);
  if (!text) throw new SignError(`no blank "${b.named}"`, b.at);
  return parse(`[${text}]`).blank;
}
function col(ctx, c, dflt) {
  if (!c) return dflt;
  if (c.field) return ctx.field || "#fff";
  if (c.role) { const v = ctx.lib.role(c.role, ctx.cc); const x = color(v); if (!x) throw new SignError(`no colour for $${c.role}`); return x; }
  return c.c;
}
function drawBlank(ops, M, g, cols, b) {
  const [field, border, rim] = cols, S = scaleOf(M);
  if (g.none) return;
  const rimC = rim || (border && b.shape !== "rect" && b.shape !== "square" ? field : null);
  if (g.circle) {
    const c = ap(M, [50, 50]);
    if (rimC && rimC !== "none") ops.push({ t: "fill", d: circleD(c[0], c[1], (50 + RIM) * S), c: rimC });
    ops.push({ t: "fill", d: circleD(c[0], c[1], 50 * S), c: border && g.bw ? border : field });
    if (border && g.bw) ops.push({ t: "fill", d: circleD(c[0], c[1], (50 - g.bw) * S), c: field });
    return;
  }
  const pts = g.pts.map((q) => ap(M, q)), r = g.r * S;
  if (rimC && rimC !== "none") { const out = inset(pts, -RIM * S); ops.push({ t: "fill", d: roundD(out, r + RIM * S), c: rimC }); }
  if (border && g.bw && !g.inner) {
    ops.push({ t: "fill", d: roundD(pts, r), c: border });
    const ins = inset(pts, g.bw * S); ops.push({ t: "fill", d: roundD(ins, Math.max(r * 0.4, r - g.bw * S)), c: field });
  } else {
    ops.push({ t: "fill", d: roundD(pts, r), c: field });
    if (border && g.bw) {                                              // (an information sign's border: a line just inside its edge)
      const k = Math.min(g.w, g.h) * 0.025, ins = inset(pts, (k + g.bw / 2) * S);
      ops.push({ t: "stroke", d: roundD(ins, Math.max(0.5, r - k * S)), c: border, w: g.bw * S });
    }
  }
}
function item(it, ops, ctx, def, depth) {
  const m = it.mods, c0 = col(ctx, it.colors[0], col(ctx, { role: "ink" })), B = ctx.B, S = scaleOf(B);
  const w = (m.w ?? 0.08) * S;
  switch (it.prim) {
    case "poly": case "line": case "arrow": {
      const T = mul(B, place({ at: m.at, size: m.size, rot: m.rot, flip: m.flip, flipv: m.flipv }, [0.5, 0.5]));
      // (a poly's points are its own 0..1 unless it is placed: then they are a 1 x 1 part's, put at `at`)
      const placed = m.at || m.size || m.rot || m.flip || m.flipv, TT = placed ? T : B;
      const rings = it.rings.flatMap((q) => m.mirror ? mirrored(q, it.prim === "poly") : [q]);
      if (it.prim === "poly") {
        ops.push({ t: "fill", d: rings.map((q) => { const pts = q.map((p) => ap(TT, p)); return m.smooth ? curveD(pts, true) : polyD(pts); }).join(""), c: c0, rule: "evenodd" });
      } else if (it.prim === "line") {
        ops.push({ t: "stroke", d: rings.map((q) => { const pts = q.map((p) => ap(TT, p)); return m.smooth ? curveD(pts, false) : lineD(pts); }).join(""), c: c0, w: w * scaleOf(TT) / S, cap: m.light ? "butt" : "round" });
      } else for (const q of rings) arrow(ops, q.map((p) => ap(TT, p)), w * scaleOf(TT) / S, c0, m);
      return;
    }
    case "disc": case "ring": {
      const [x, y] = m.at || def, s = (m.size ?? 0.5), c = ap(B, [x, y]), r = (Array.isArray(s) ? s[0] : s) / 2 * S;
      if (it.prim === "disc") ops.push({ t: "fill", d: circleD(c[0], c[1], r), c: c0 });
      else ops.push({ t: "stroke", d: circleD(c[0], c[1], r - w / 2), c: c0, w });
      return;
    }
    case "rect": {
      const [x, y] = m.at || def, s = m.size ?? 0.5, [sw, sh] = Array.isArray(s) ? s : [s, s];
      const T = mul(B, place({ at: [x, y], rot: m.rot }, def)), pts = [[-sw / 2, -sh / 2], [sw / 2, -sh / 2], [sw / 2, sh / 2], [-sw / 2, sh / 2]].map((q) => ap(T, [q[0] + 0.5, q[1] + 0.5]));
      ops.push({ t: "fill", d: roundD(pts, (m.r || 0) * S), c: c0 });
      return;
    }
    case "text": {
      const [x, y] = m.at || def, cap = m.size ?? 0.4, fs = cap / 0.72 * S, c = ap(B, [x, y + cap / 2]);
      const font = FONTS[m.font || ctx.lib.role("font", ctx.cc)] || FONTS.din;
      let len = null;
      if (m.fit) { const est = textWidth(it.str) * fs * (m.bold ? 1.04 : 1); if (est > m.fit * S) len = m.fit * S; }
      const anchor = m.left ? "start" : m.right ? "end" : "middle";
      ops.push({ t: "text", x: c[0], y: c[1], size: fs, str: it.str, c: c0, font, weight: m.light ? 400 : m.bold ? 700 : 600, anchor, len, rot: m.rot || 0 });
      return;
    }
    case "bar": {                                                       // (the red bar across a prohibition: top left to bottom right)
      const g = ctx.geom, R = 50 - (g.bw || 10), a = Math.PI / 4, M = ctx.M, bw = (m.w ?? (g.bw || 10) * 0.85);
      const p = ap(M, [50 - R * Math.cos(a), 50 - R * Math.sin(a)]), q = ap(M, [50 + R * Math.cos(a), 50 + R * Math.sin(a)]);
      const dir = m.flip ? [[50 + R * Math.cos(a), 50 - R * Math.sin(a)], [50 - R * Math.cos(a), 50 + R * Math.sin(a)]].map((z) => ap(M, z)) : [p, q];
      ops.push({ t: "stroke", d: lineD(dir), c: col(ctx, it.colors[0], col(ctx, { role: "red" })), w: bw * scaleOf(M), cap: "butt" });
      return;
    }
    case "hatch": {                                                     // (the end of a restriction: lines across, bottom left to top right)
      const g = ctx.geom, M = ctx.M, n = m.n ?? 5, sp = (m.gap ?? 4.2), lw = (m.w ?? 1.6), k = m.bw ?? 1;
      const along = [Math.SQRT1_2, -Math.SQRT1_2], across = [Math.SQRT1_2, Math.SQRT1_2], mid = [g.w / 2, g.h / 2];
      // (each line as long as the field is there: a chord of the circle, or of the polygon inside the border)
      const inner = g.pts && inset(g.pts, (g.bw || 0) * k);
      const chord = (c) => {
        if (!inner) { const R = 50 - (g.bw || 0) * k, o = (c[0] - 50) * across[0] + (c[1] - 50) * across[1], h = Math.sqrt(Math.max(0, R * R - o * o)); return [-h, h]; }
        let lo = -1e9, hi = 1e9; const N = inner.length, ar = inner.reduce((s, p, i) => s + p[0] * inner[(i + 1) % N][1] - inner[(i + 1) % N][0] * p[1], 0) > 0 ? 1 : -1;
        for (let i = 0; i < N; i++) {
          const p = inner[i], q = inner[(i + 1) % N], e = [q[0] - p[0], q[1] - p[1]], nn = [e[1] * ar, -e[0] * ar];   // (outward)
          const den = along[0] * nn[0] + along[1] * nn[1], num = (p[0] - c[0]) * nn[0] + (p[1] - c[1]) * nn[1];
          if (Math.abs(den) < 1e-9) { if (num < 0) return [0, 0]; continue; }
          const t = num / den; if (den > 0) hi = Math.min(hi, t); else lo = Math.max(lo, t);
        }
        return hi > lo ? [lo, hi] : [0, 0];
      };
      let d = "";
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * sp, cx = mid[0] + across[0] * o, cy = mid[1] + across[1] * o, [a0, a1] = chord([cx, cy]);
        if (a1 - a0 < 0.5) continue;
        d += lineD([ap(M, [cx + along[0] * a0, cy + along[1] * a0]), ap(M, [cx + along[0] * a1, cy + along[1] * a1])]);
      }
      ops.push({ t: "stroke", d, c: col(ctx, it.colors[0], col(ctx, { role: "endline" })), w: lw * scaleOf(M), cap: "butt" });
      return;
    }
    case "ref": case "sign": {
      let node;
      if (it.prim === "ref") { const r = ctx.lib.resolve(it.name, ctx.cc); if (!r) throw new SignError(`no part or sign "${it.name}"`, it.at); node = r.node; }
      else node = it.sub;
      if (node.k === "sign" && node.part) {                            // (a part: its items in its 1 x 1, placed; its uncoloured ones in the colour given)
        const T = mul(B, place(m, def));
        const sub = { ...ctx, B: T, geom: ctx.geom, M: ctx.M, inkAs: it.colors.length ? col(ctx, it.colors[0]) : ctx.inkAs };
        const sub2 = { ...sub, lib: ctx.lib };
        for (const x of node.items) item(x.colors.length || !sub.inkAs ? x : { ...x, colors: [{ c: sub.inkAs }] }, ops, sub2, [0.5, 0.5], depth + 1);
        return;
      }
      // (a whole sign on a sign: a zone's, a plate's -- its own width 100 scaled to size)
      const o = [], inner = { ...ctx, lastBox: null };
      const z = lay(node, o, [1, 0, 0, 1, 0, 0], inner, depth + 1);
      const s = (Array.isArray(m.size) ? m.size[0] : m.size ?? 0.8) / z.w, [x, y] = m.at || def;
      const T = mul(B, [s, 0, 0, s, x - z.w * s / 2, y - z.h * s / 2]);
      for (const op of o) ops.push(mapOp(op, T));
      return;
    }
  }
}
// a line ending in an arrowhead (heads: one at each end), the line stopped short of the head's tip
function arrow(ops, pts, w, c, m) {
  const hw = (m.head ?? 2.6) * w, hl = hw * 0.85;
  const tipAt = (a, b) => { const d = norm2([b[0] - a[0], b[1] - a[1]]), base = [b[0] - d[0] * hl, b[1] - d[1] * hl], n = [-d[1], d[0]];
    ops.push({ t: "fill", d: polyD([b, [base[0] + n[0] * hw / 2, base[1] + n[1] * hw / 2], [base[0] - n[0] * hw / 2, base[1] - n[1] * hw / 2]]), c });
    return [b[0] - d[0] * hl * 0.9, b[1] - d[1] * hl * 0.9]; };
  const q = pts.map((p) => [p[0], p[1], p[2]]), n = q.length;
  const end = tipAt(m.smooth && n > 2 ? q[n - 2] : q[n - 2], q[n - 1]); q[n - 1] = [...end, q[n - 1][2]];
  if (m.heads) { const st = tipAt(q[1], q[0]); q[0] = [...st, q[0][2]]; }
  ops.push({ t: "stroke", d: m.smooth ? curveD(q, false) : lineD(q), c, w, cap: "butt", join: "round" });
}
function mapOp(op, M) {                                                 // (an op moved and scaled: a sign drawn on another)
  const s = scaleOf(M), md = (d) => d.replace(/([MLCA])([^MLCAZa]*)|([a])([^MLCAZa]*)/g, (all, L, nums, l, rn) => {
    if (l) { const v = rn.trim().split(/[\s,]+/).map(Number); return `a${f2(v[0] * s)} ${f2(v[1] * s)} ${v[2]} ${v[3]} ${v[4]} ${f2(v[5] * s)} ${f2(v[6] * s)}`; }
    const v = nums.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (L === "A") { const e = ap(M, [v[5], v[6]]); return `A${f2(v[0] * s)} ${f2(v[1] * s)} ${v[2]} ${v[3]} ${v[4]} ${P(e)}`; }
    const out = []; for (let i = 0; i < v.length; i += 2) out.push(P(ap(M, [v[i], v[i + 1]])));
    return L + out.join(L === "C" ? " " : "L");
  });
  if (op.t === "text") { const c = ap(M, [op.x, op.y]); return { ...op, x: c[0], y: c[1], size: op.size * s, len: op.len && op.len * s }; }
  return { ...op, d: md(op.d), w: op.w && op.w * s };
}
// a text's width in ems, near enough for a road font (to squeeze it into `fit`)
function textWidth(s) {
  let w = 0;
  for (const ch of s) w += /[0-9]/.test(ch) ? 0.56 : /[MW]/.test(ch) ? 0.82 : /[A-Z]/.test(ch) ? 0.64 : /[mw]/.test(ch) ? 0.78 : /[ijlI1.,:'|]/.test(ch) ? 0.26 : ch === " " ? 0.28 : 0.52;
  return w;
}

// ---- output: SVG, or a canvas -----------------------------------------------------------------------------------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function toSvg(r, opts = {}) {
  const pad = RIM + 0.6, W = r.w + 2 * pad, H = r.h + 2 * pad;
  const h = opts.width ? opts.width * H / W : opts.height || 64, w = opts.width || h * W / H;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f2(-pad)} ${f2(-pad)} ${f2(W)} ${f2(H)}" width="${f2(w)}" height="${f2(h)}"${opts.title ? ' role="img"' : ' aria-hidden="true"'}>`;
  if (opts.title) s += `<title>${esc(opts.title)}</title>`;
  for (const o of r.ops) {
    if (o.t === "fill") s += `<path d="${o.d}" fill="${o.c}"${o.rule ? ` fill-rule="${o.rule}"` : ""}/>`;
    else if (o.t === "stroke") s += `<path d="${o.d}" fill="none" stroke="${o.c}" stroke-width="${f2(o.w)}" stroke-linecap="${o.cap || "round"}" stroke-linejoin="${o.join || "round"}"/>`;
    else s += `<text x="${f2(o.x)}" y="${f2(o.y)}" font-size="${f2(o.size)}" font-family="${esc(o.font)}" font-weight="${o.weight}" fill="${o.c}" text-anchor="${o.anchor}"${o.len ? ` textLength="${f2(o.len)}" lengthAdjust="spacingAndGlyphs"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${f2(o.x)} ${f2(o.y)})"` : ""}>${esc(o.str)}</text>`;
  }
  return s + "</svg>";
}
function toCanvas(r, ctx, x, y, w, h) {
  const pad = RIM + 0.6, W = r.w + 2 * pad, H = r.h + 2 * pad;
  if (w == null) w = h * W / H; if (h == null) h = w * H / W;
  ctx.save(); ctx.translate(x, y); ctx.scale(w / W, h / H); ctx.translate(pad, pad);
  for (const o of r.ops) {
    if (o.t === "fill") { ctx.fillStyle = o.c; ctx.fill(new Path2D(o.d), o.rule || "nonzero"); }
    else if (o.t === "stroke") { ctx.strokeStyle = o.c; ctx.lineWidth = o.w; ctx.lineCap = o.cap || "round"; ctx.lineJoin = o.join || "round"; ctx.stroke(new Path2D(o.d)); }
    else {
      ctx.save(); ctx.translate(o.x, o.y); if (o.rot) ctx.rotate(o.rot * Math.PI / 180);
      ctx.font = `${o.weight} ${o.size}px ${o.font}`; ctx.fillStyle = o.c; ctx.textAlign = o.anchor === "middle" ? "center" : o.anchor === "end" ? "right" : "left";
      const mw = ctx.measureText(o.str).width; if (o.len && mw > o.len) ctx.scale(o.len / mw, 1);
      ctx.fillText(o.str, 0, 0); ctx.restore();
    }
  }
  ctx.restore();
  return [w, h];
}

// ---- the library: the definitions file -------------------------------------------------------------------------
//   CODE Name: definition              a sign (A1, C31a) or a part (car, pedestrian: lower case); # a comment
//   CODE.CC Name: definition           country CC's own version of it (A1.SE, car.GB)
//   ## Group                           the signs after it are in that group (A Danger warning signs)
//   country CC Name: key value, ...    a country's roles ($warn yellow), blanks (warning diamond $warn black) and font
function library(text) {
  const defs = new Map(), names = new Map(), groups = [], errors = [], countries = new Map(), order = [];
  const lines = text.split("\n"); let cur = null, group = null;
  const flush = () => { if (!cur) return; try { add(cur); } catch (e) { errors.push({ line: cur.line, code: cur.code, msg: e.message }); } cur = null; };
  lines.forEach((raw, i) => {
    if (/^##\s/.test(raw)) { flush(); group = { name: raw.replace(/^##\s*/, "").trim(), codes: [] }; groups.push(group); return; }
    if (/^\s*(#.*)?$/.test(raw)) return;
    if (/^\s/.test(raw) && cur) { cur.def += " " + raw.trim(); return; }
    flush();
    const m = /^(country\s+)?([A-Za-z][\w.-]*)\s*([^:]*):\s*(.*)$/.exec(raw);
    if (!m) { errors.push({ line: i + 1, msg: "expected CODE Name: definition" }); return; }
    cur = { line: i + 1, country: !!m[1], code: m[2], name: m[3].trim(), def: m[4], group };
  });
  flush();
  function add(d) {
    if (d.country) {
      const c = { code: d.code.toUpperCase(), name: d.name || d.code, roles: {}, blanks: {}, note: "" };
      for (const kv of d.def.match(/(?:"[^"]*"|[^,])+/g) || []) {   // (split at the commas outside quotes)
        const t = kv.trim(); if (!t) continue;
        const m = /^(\w+)\s+(.+)$/.exec(t); if (!m) throw new SignError(`expected "key value": ${t}`);
        if (m[1] === "note") c.note = m[2].replace(/^"|"$/g, "");
        else if (BLANKS[m[1]] || /^(triangle|yield|circle|disc|octagon|square|rect|diamond|pointer|shield)\b/.test(m[2])) c.blanks[m[1]] = m[2];
        else c.roles[m[1]] = m[2];
      }
      countries.set(c.code, c); return;
    }
    const node = parse(d.def);
    defs.set(d.code, { node, text: d.def, line: d.line });
    names.set(d.code, d.name);
    const base = d.code.split(".")[0];
    if (!d.code.includes(".")) { order.push(d.code); if (d.group) d.group.codes.push(d.code); }
    else if (!names.has(base)) names.set(base, d.name);
  }
  const lib = {
    errors, groups, order,
    get codes() { return order.filter((c) => !/^[a-z]/.test(c)); },
    get parts() { return order.filter((c) => /^[a-z]/.test(c)); },
    countries: [...countries.values()],
    country: (cc) => countries.get(cc),
    has: (code) => defs.has(code),
    name: (code, cc) => (cc && names.get(code + "." + cc)) || names.get(code) || code,
    text: (code, cc) => (cc && defs.get(code + "." + cc) || defs.get(code) || {}).text,
    own: (code, cc) => defs.has(code + "." + cc),               // (the country has a sign of its own for it)
    resolve: (name, cc) => (cc && defs.get(name + "." + cc)) || defs.get(name) || null,
    role: (r, cc) => (cc && countries.get(cc)?.roles[r]) || ROLES[r],
    blank: (b, cc) => (cc && countries.get(cc)?.blanks[b]) || BLANKS[b],
    ops(code, cc) {
      const d = lib.resolve(code, cc); if (!d) throw new SignError(`no sign "${code}"`);
      return render(lib, d.node, { lib, cc, field: "#fff" });
    },
    svg(code, opts = {}) {
      try { return toSvg(lib.ops(code, opts.country), { ...opts, title: opts.title ?? lib.name(code, opts.country) }); }
      catch (e) { if (opts.throw) throw e; return ""; }
    },
    draw(ctx, code, x, y, w, h, opts = {}) { return toCanvas(lib.ops(code, opts.country), ctx, x, y, w, h); },
    // (whether a country's version looks other than the common one: its own sign, its parts, its colours or blanks)
    differs(code, cc) {
      if (!cc) return false;
      try { return toSvg(lib.ops(code, cc)) !== toSvg(lib.ops(code, null)); } catch (e) { return false; }
    },
    ratio(code, cc) { const r = lib.ops(code, cc); return r.h / r.w; },
    // one definition alone, drawn with this library's parts and a country's colours (the editor's)
    svgOf(def, opts = {}) { const node = parse(def); return toSvg(render(lib, node, { lib, cc: opts.country, field: "#fff" }), opts); },
  };
  return lib;
}

const Signs = { library, parse, COLORS, ROLES, BLANKS, FONTS, svg: (def, opts) => library("").svgOf(def, opts) };
if (typeof module !== "undefined" && module.exports) module.exports = Signs; else root.Signs = Signs;
})(typeof self !== "undefined" ? self : this);
