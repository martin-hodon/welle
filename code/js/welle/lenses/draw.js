// lenses/draw.js -- a small KIT for the figures (lenses/figure.js) and graphs (lenses/graph.js): drawing in a figure's own
// units (x right, y up, the view about -1.2..1.2 each way) on a canvas, in the page's colours: `ink` the figure, `mark`
// what the term is about, `mute` the help lines, `fill` a soft area. And solids turning: a wire of meridians and parallels.
import { colours } from "./util.js";

export function kit(g, w, h, span = 1.25) {
  const C = colours(), s = Math.min(w, h) / (2 * span), X = (x) => w / 2 + x * s, Y = (y) => h / 2 - y * s;
  const col = { card: C.card, ink: C.ink, mark: C.dark ? "#fb923c" : "#c2410c", mute: C.mute, line: C.line, blue: C.dark ? "#60a5fa" : "#2563eb", green: C.dark ? "#4ade80" : "#15803d" };
  const style = (o = {}) => {
    g.strokeStyle = col[o.c || "ink"] || o.c; g.lineWidth = o.w ?? (o.c === "mute" ? 1 : 2); g.setLineDash(o.dash ? [5, 4] : []);
    // (a fill is soft -- the colour a fifth strong -- unless `solid`: an arrow's head, a vertex covering its edges' ends)
    g.fillStyle = o.fill ? (col[o.fill] || o.fill) + (o.solid ? "" : "33") : "transparent"; g.lineJoin = g.lineCap = "round";
  };
  const done = (o = {}, closed = false) => { if (closed) g.closePath(); if (o.fill) g.fill(); if (o.w !== 0) g.stroke(); g.setLineDash([]); };
  const K = {
    s, col, X, Y,
    // (what is drawn next kept inside a circle -- the Poincaré disk's lines -- until unclip())
    clip(x, y, r) { g.save(); g.beginPath(); g.arc(X(x), Y(y), r * s, 0, 2 * Math.PI); g.clip(); },
    unclip() { g.restore(); },
    line(x1, y1, x2, y2, o) { style(o); g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); done(o); },
    poly(pts, o = {}) { style(o); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); done(o, o.open !== true); },
    circle(x, y, r, o) { style(o); g.beginPath(); g.arc(X(x), Y(y), r * s, 0, 2 * Math.PI); done(o); },
    // (an arc from angle a0 to a1, counter-clockwise, in radians as in mathematics)
    arc(x, y, r, a0, a1, o) { style(o); g.beginPath(); g.arc(X(x), Y(y), r * s, -a0, -a1, true); done(o); },
    curve(f, t0, t1, o = {}, n = 240) {
      style(o); g.beginPath(); let pen = false;
      for (let i = 0; i <= n; i++) { const p = f(t0 + (t1 - t0) * i / n); if (!p || !isFinite(p[0]) || !isFinite(p[1]) || Math.abs(p[1]) > 9) { pen = false; continue; }
        if (pen) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); pen = true; }
      done(o, o.closed);
    },
    dot(x, y, o = {}) { g.fillStyle = col[o.c || "ink"]; g.beginPath(); g.arc(X(x), Y(y), o.r ?? 3.5, 0, 7); g.fill(); },
    text(t, x, y, o = {}) {
      g.font = `${o.b ? 650 : 500} ${o.size ?? 13}px system-ui, sans-serif`; g.fillStyle = col[o.c || "mute"]; g.textAlign = o.align || "center"; g.textBaseline = "middle";
      g.fillText(t, X(x), Y(y));
    },
    arrow(x1, y1, x2, y2, o = {}) {
      K.line(x1, y1, x2, y2, o); const a = Math.atan2(y2 - y1, x2 - x1), L = 0.09;
      K.poly([[x2, y2], [x2 - L * Math.cos(a - 0.4), y2 - L * Math.sin(a - 0.4)], [x2 - L * Math.cos(a + 0.4), y2 - L * Math.sin(a + 0.4)]], { ...o, fill: o.c || "ink", solid: true, w: 1 });
    },
    // (the angle at (x, y) from direction a0 to a1, its arc of radius r; a right one a square)
    angle(x, y, a0, a1, r = 0.22, o = {}) {
      if (Math.abs(Math.abs(a1 - a0) - Math.PI / 2) < 1e-3) { const q = r * 0.7, u = [Math.cos(a0), Math.sin(a0)], v = [Math.cos(a1), Math.sin(a1)];
        K.poly([[x + u[0] * q, y + u[1] * q], [x + (u[0] + v[0]) * q, y + (u[1] + v[1]) * q], [x + v[0] * q, y + v[1] * q]], { ...o, open: true, w: 1.5 }); return; }
      K.arc(x, y, r, a0, a1, { w: 1.5, ...o });
    },
  };
  return K;
}

// a solid of revolution turning: its profile [[r, z]...] round the vertical axis, as a wire (12 meridians, its parallels);
// tilt toward the viewer; returns stop()
export function turning(g, w, h, profile, { tilt = 0.45, extra = null } = {}) {
  let yaw = 0.3, raf = 0, last = performance.now();
  const C = colours(), zs = profile.map((p) => p[1]), rs = profile.map((p) => Math.abs(p[0]));
  const size = Math.max(Math.max(...zs) - Math.min(...zs), 2 * Math.max(...rs)) || 1, s = Math.min(w, h) * 0.78 / size, zc = (Math.max(...zs) + Math.min(...zs)) / 2;
  const P = (x, y, z) => { const c = Math.cos(yaw), si = Math.sin(yaw), x1 = c * x + si * y, y1 = -si * x + c * y, ct = Math.cos(tilt), st = Math.sin(tilt);
    return [w / 2 + x1 * s, h / 2 - ((z - zc) * ct - y1 * st) * s, y1 * ct + (z - zc) * st]; };
  const draw = () => {
    g.clearRect(0, 0, w, h); g.lineWidth = 1.2;
    const stroke = (pts, front) => { g.strokeStyle = front ? C.ink : C.line; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    for (let m = 0; m < 24; m++) {                                       // (meridians: the profile turned; the far half faint)
      const a = m / 24 * 2 * Math.PI, pts = profile.map(([r, z]) => P(r * Math.cos(a), r * Math.sin(a), z));
      stroke(pts, pts.reduce((t, p) => t + p[2], 0) > 0);
    }
    const step = Math.max(1, Math.floor(profile.length / 10));
    for (let k = 0; k < profile.length; k += step) {                     // (parallels)
      const [r, z] = profile[k], pts = []; for (let a = 0; a <= 64; a++) pts.push(P(r * Math.cos(a / 64 * 2 * Math.PI), r * Math.sin(a / 64 * 2 * Math.PI), z));
      for (let a = 0; a < 64; a++) stroke([pts[a], pts[a + 1]], pts[a][2] + pts[a + 1][2] > 0);
    }
    extra?.(g, P);
  };
  const tick = (t) => {
    if (!g.canvas.isConnected) return;                                   // (gone: the pane drawn anew)
    if (g.canvas.offsetParent) { yaw += (t - last) * 0.0004; draw(); }   // (hidden -- folded, the sheet closed: not drawn)
    last = t; raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
