// lenses/physics.js -- the FIGURES of the physics notes (science/physics), shown by lenses/figure.js: waves (amplitude,
// wavelength, interference, diffraction, Bragg), an oscillator moving, the forces on a block, a wing, a float, motion
// (displacement against distance, free fall, a projectile, an orbit), the gas laws as graphs, the seven crystal systems
// and the metals' cells, the electromagnetic spectrum. (A section's values -- `Raindrop: ~10 m/s`, `1g TNT: 4 kJ` --
// are lenses/compare.js's bars.)
import { D, label } from "../data.js";

const { PI, sin, cos, tan, exp, sqrt } = Math;

// ---- helpers ----------------------------------------------------------------------------------------------------------
// a force: an arrow from (x, y) by (dx, dy), named at its tip; the one the term is about in the mark colour
function force(K, x, y, dx, dy, name, on) {
  const c = on ? "mark" : "ink";
  K.arrow(x, y, x + dx, y + dy, { c, w: on ? 3.5 : 2 });
  const L = Math.hypot(dx, dy);
  K.text(name, x + dx + dx / L * 0.16, y + dy + dy / L * 0.1, { c, b: on, size: 13 });
}
// a sine wave y0 + A·sin(2π(x − shift)/λ) across the figure
const wave = (K, { A = 0.4, lambda = 0.9, y0 = 0, shift = 0, c = "ink", w = 2, x0 = -1.15, x1 = 1.15 } = {}) =>
  K.curve((x) => [x, y0 + A * sin(2 * PI * (x - shift) / lambda)], x0, x1, { c, w }, 300);
// a measure: a double arrow between two points, named beside it
function measure(K, x1, y1, x2, y2, name, dx = 0, dy = 0) {
  K.arrow(x1, y1, x2, y2, { c: "mark", w: 2 }); K.arrow(x2, y2, x1, y1, { c: "mark", w: 2 });
  K.text(name, (x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, { c: "mark", b: true, size: 15 });
}
// a spring: a zigzag from x0 to x1 at height y
function spring(K, x0, x1, y, coils = 8) {
  const pts = [[x0, y]];
  for (let i = 1; i < coils * 2; i++) pts.push([x0 + (x1 - x0) * i / (coils * 2), y + (i % 2 ? 0.08 : -0.08)]);
  pts.push([x1, y]); K.poly(pts, { open: true, w: 1.5 });
}
const box = (K, cx, cy, w, h, o = {}) => K.poly([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], { fill: "blue", c: "blue", ...o });
function axes(K, xName, yName) {
  K.arrow(-1, -0.9, 1.1, -0.9, { c: "mute", w: 1.5 }); K.arrow(-1, -0.9, -1, 1.05, { c: "mute", w: 1.5 });
  K.text(xName, 1.05, -1.02, { size: 13 }); K.text(yName, -1.08, 1.0, { align: "right", size: 13 });
}

// ---- waves ------------------------------------------------------------------------------------------------------------
const LAMBDA = 0.9, CREST = LAMBDA / 4;                                // (the crest of sin at a quarter wavelength)
function waveFig(mark) {
  return (K) => {
    K.line(-1.15, 0, 1.15, 0, { c: "mute", dash: true });
    const two = mark === "frequency";                                    // (frequency: two waves, the lower twice as fast)
    wave(K, { A: two ? 0.3 : 0.45, lambda: LAMBDA, c: two ? "blue" : "ink", y0: two ? 0.5 : 0 });
    if (mark === "amplitude") measure(K, CREST, 0, CREST, 0.45, "A", 0.12);
    if (mark === "wavelength") measure(K, CREST - LAMBDA, 0.62, CREST, 0.62, "λ", 0, 0.12);
    if (mark === "period") { measure(K, CREST - LAMBDA, 0.62, CREST, 0.62, "T", 0, 0.12); K.text("time →", 1.1, -0.15, { align: "right" }); }
    if (mark === "frequency") {
      wave(K, { A: 0.3, lambda: LAMBDA / 2, y0: -0.5, c: "mark" });
      K.text("f", -1.15, 0.9, { align: "left", c: "blue", b: true }); K.text("2f: twice the cycles in a second", -1.15, -0.95, { align: "left", c: "mark", b: true });
    }
  };
}
// two waves and their sum (`shift`: the second's lag in wavelengths; `lambda2`: its own wavelength)
function sumFig({ shift = 0, lambda2 = LAMBDA, note }) {
  return (K) => {
    const A = 0.2, f1 = (x) => A * sin(2 * PI * x / LAMBDA), f2 = (x) => A * sin(2 * PI * (x - shift * LAMBDA) / lambda2);
    K.curve((x) => [x, 0.75 + f1(x)], -1.15, 1.15, { c: "blue" }, 300);
    K.curve((x) => [x, 0.25 + f2(x)], -1.15, 1.15, { c: "green" }, 300);
    K.text("+", -1.2, 0.5, { size: 18 });
    K.line(-1.15, -0.55, 1.15, -0.55, { c: "mute", dash: true });
    K.curve((x) => [x, -0.55 + f1(x) + f2(x)], -1.15, 1.15, { c: "mark", w: 3 }, 300);
    K.text(note, 0, -1.05);
  };
}
// circles spreading from sources, moving: interference of two, a wavefront from one
function ripples(sources, { marked = -1, note = "" } = {}) {
  return { note: note || "moving", anim: (K, sec) => {
    const gap = 0.16, phase = (sec * 0.12) % gap;
    for (const [x, y] of sources) {
      for (let r = phase, i = 0; r < 2.6; r += gap, i++) K.circle(x, y, r, { c: i === marked ? "mark" : sources.length > 1 ? "blue" : "ink", w: i === marked ? 3 : 1.2 });
      K.dot(x, y, { c: "mark", r: 5 });
    }
  } };
}

// ---- forces -------------------------------------------------------------------------------------------------------------
const SLOPE = 0.45;
function incline(on) {
  return (K) => {
    const u = [cos(SLOPE), sin(SLOPE)], n = [-sin(SLOPE), cos(SLOPE)], y0 = -0.75, top = y0 + 2.2 * tan(SLOPE);
    K.poly([[-1.1, y0], [1.1, y0], [1.1, top]], { fill: "mute", c: "mute" });
    const base = [0, y0 + 1.1 * tan(SLOPE)], c = [base[0] + n[0] * 0.2, base[1] + n[1] * 0.2], q = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b];
    K.poly([q(-0.2, -0.2), q(0.2, -0.2), q(0.2, 0.2), q(-0.2, 0.2)], { fill: "blue", c: "blue" });
    force(K, c[0], c[1], 0, -0.7, "weight", on === "weight");
    force(K, c[0], c[1], n[0] * 0.62, n[1] * 0.62, "normal", on === "normal");
    force(K, base[0], base[1], u[0] * 0.5, u[1] * 0.5, "friction", on === "friction");
  };
}
const FORCES = {
  forces: incline(null), weight: incline("weight"), normal: incline("normal"), friction: incline("friction"), gravity: incline("weight"),
  tension: (K) => {
    box(K, -0.4, -0.2, 0.5, 0.4); K.line(-0.15, -0.2, 0.75, -0.2, { w: 2.5 }); K.line(-1.15, -0.4, 1.15, -0.4, { c: "mute" });
    force(K, 0.75, -0.2, 0.4, 0, "pull", false); force(K, 0.3, -0.05, 0.3, 0, "tension", true);
  },
  compression: (K) => { box(K, 0, 0, 0.9, 0.4); force(K, -1.15, 0, 0.6, 0, "", true); force(K, 1.15, 0, -0.6, 0, "", true); K.text("pushed from both sides", 0, -0.6); },
  "shear force": (K) => {
    K.poly([[-0.45, -0.2], [0.45, -0.2], [0.6, 0.2], [-0.3, 0.2]], { fill: "blue", c: "blue" });
    force(K, -0.3, 0.32, 0.7, 0, "", true); force(K, 0.45, -0.32, -0.7, 0, "", true); K.text("parallel, opposite: the layers slide", 0, -0.75);
  },
  elasticity: { note: "moving", anim: (K, sec) => {
    const x = 0.2 + 0.25 * sin(sec * 2.4); K.line(-1, -0.5, -1, 0.5, { w: 3 }); spring(K, -1, x - 0.2, 0); box(K, x, 0, 0.4, 0.4);
    K.text("back to its shape", 0, -0.75);
  } },
  buoyancy: (K) => {
    K.poly([[-1.15, 0.2], [1.15, 0.2], [1.15, -1.1], [-1.15, -1.1]], { fill: "blue", c: "blue", w: 0 }); K.line(-1.15, 0.2, 1.15, 0.2, { c: "blue" });
    box(K, 0, 0.05, 0.6, 0.5, { fill: "mark", c: "ink" });
    force(K, 0, 0.05, 0, -0.75, "weight", false); force(K, 0, 0.05, 0, 0.8, "buoyancy", true);
  },
  "archimedes' principle": (K) => FORCES.buoyancy(K),
  ...Object.fromEntries(["lift", "drag", "thrust"].map((on) => [on, (K) => {
    // (a wing's section: rounder on top than below)
    const wing = Array.from({ length: 41 }, (_, i) => { const t = i / 40 * 2 * PI; return [0.55 * cos(t), sin(t) * (sin(t) > 0 ? 0.16 : 0.05) + 0.05]; });
    K.poly(wing, { fill: "blue", c: "blue" });
    for (const y of [0.55, 0.3, -0.3, -0.55]) K.curve((x) => [x, y + (Math.abs(y) < 0.4 ? 0.08 * exp(-x * x * 4) * Math.sign(y) : 0)], -1.15, 1.15, { c: "mute", w: 1 }, 80);
    force(K, 0, 0.1, 0, 0.7, "lift", on === "lift"); force(K, 0, 0, 0, -0.65, "weight", false);
    force(K, 0.55, 0.05, 0.45, 0, "drag", on === "drag"); force(K, -0.55, 0.05, -0.45, 0, "thrust", on === "thrust");
    K.text("air →", -1.1, 0.75, { align: "left" });
  }])),
  electric: (K) => {
    K.circle(-0.6, 0, 0.18, { c: "mark", fill: "mark" }); K.text("+", -0.6, 0, { c: "mark", b: true, size: 20 });
    K.circle(0.6, 0, 0.18, { c: "blue", fill: "blue" }); K.text("−", 0.6, 0, { c: "blue", b: true, size: 20 });
    for (const b of [-0.6, -0.3, 0.3, 0.6]) K.curve((t) => [-0.6 + 1.2 * t, b * sin(PI * t)], 0, 1, { c: "mute", w: 1 }, 60);
    force(K, -0.4, 0, 0.35, 0, "", true); force(K, 0.4, 0, -0.35, 0, "", true); K.text("unlike charges attract", 0, -0.85);
  },
};

// ---- motion -------------------------------------------------------------------------------------------------------------
const PATH = (t) => [-1 + 2 * t, 0.45 * sin(3 * PI * t) * (1 - t * 0.4)];
function pathFig(mark) {
  return (K) => {
    K.curve(PATH, 0, 1, { c: mark === "distance" ? "mark" : "ink", w: mark === "distance" ? 3.5 : 1.5, dash: mark !== "distance" }, 200);
    K.arrow(-1, 0, 1, 0, { c: mark === "displacement" ? "mark" : "mute", w: mark === "displacement" ? 3.5 : 1.5 });
    K.dot(-1, 0, { r: 5 }); K.dot(1, 0, { r: 5 }); K.text("A", -1.1, -0.15); K.text("B", 1.1, -0.15);
    K.text(mark === "distance" ? "distance: the path walked (a length)" : "displacement: start to end (a vector)", 0, -0.85, { c: "mark", b: true });
  };
}
// free fall: the ball at equal times, the gaps growing, its speed's arrow too
function fall(K) {
  for (let i = 0; i < 6; i++) {
    const t = i * 0.22, y = 1 - 2.6 * t * t;
    K.circle(-0.3, y, 0.06, { c: "blue", fill: "blue", solid: i === 5 }); if (i) force(K, -0.15, y, 0, -0.18 * i, "", i === 5);
    K.text(`t = ${i}`, -0.5, y, { align: "right", size: 12 });
  }
  K.text("equal times, growing gaps: accelerated by g", 0, -1.15);
}
function projectile(K) {
  const vx = 0.9, vy = 1.4, g = 1.6, T = 2 * vy / g, X = (t) => -1 + vx * t, Y = (t) => -0.8 + vy * t - g * t * t / 2;
  K.line(-1.15, -0.8, 1.15, -0.8, { c: "mute" });
  K.curve((t) => [X(t), Y(t)], 0, T, { c: "mark", w: 3 }, 120);
  force(K, -1, -0.8, vx * 0.35, vy * 0.35, "v₀", false); K.angle(-1, -0.8, 0, Math.atan2(vy, vx), 0.25);
  force(K, X(T / 2), Y(T / 2), 0.3, 0, "v", false); force(K, X(T / 2), Y(T / 2), 0, -0.3, "g", false);
}
const ORBIT_E = 0.5;
const orbit = { note: "moving · faster near the star", anim: (K, sec) => {
  const a = 0.95, b = a * sqrt(1 - ORBIT_E * ORBIT_E), c = a * ORBIT_E;
  K.curve((t) => [a * cos(t), b * sin(t)], 0, 2 * PI, { c: "mute" }, 120);
  K.circle(c, 0, 0.12, { c: "mark", fill: "mark", solid: true });
  let E = sec * 0.9;                                                       // (Kepler: the mean anomaly M = E − e·sin E solved for E)
  for (let i = 0; i < 6; i++) E = sec * 0.9 + ORBIT_E * sin(E);
  K.circle(a * cos(E), b * sin(E), 0.06, { c: "blue", fill: "blue", solid: true });
  K.line(c, 0, a * cos(E), b * sin(E), { c: "line", w: 1 });
} };
const oscillator = (damped) => ({ note: "moving", anim: (K, sec) => {
  const T = sec % 14, x = (t) => 0.4 * (damped ? exp(-0.22 * t) : 1) * cos(2.4 * t);
  K.line(-1.15, 0.3, -1.15, 0.9, { w: 3 }); spring(K, -1.15, -0.1 + x(T) - 0.17, 0.6); box(K, -0.1 + x(T), 0.6, 0.34, 0.34);
  K.line(-1.15, -0.45, 1.15, -0.45, { c: "mute", dash: true });             // (below: its position in time)
  K.curve((t) => [-1.15 + t / 14 * 2.3, -0.45 + x(t) * 1.2], 0, T, { c: "mark", w: 2.5 }, 300);
  if (damped) K.curve((t) => [-1.15 + t / 14 * 2.3, -0.45 + 0.48 * exp(-0.22 * t)], 0, 14, { c: "mute", dash: true, w: 1 }, 60);
} });
const centrifugal = (K) => {
  K.circle(0, 0, 0.75, { c: "mute", dash: true }); K.dot(0, 0, { r: 4 });
  const p = [0.75 * cos(0.6), 0.75 * sin(0.6)]; K.line(0, 0, ...p, { c: "line", w: 1 }); K.circle(...p, 0.08, { c: "blue", fill: "blue", solid: true });
  force(K, ...p, 0.45 * cos(0.6), 0.45 * sin(0.6), "centrifugal", true); force(K, ...p, -0.4 * cos(0.6), -0.4 * sin(0.6), "centripetal", false);
  force(K, ...p, -0.4 * sin(0.6), 0.4 * cos(0.6), "v", false);
};
const coriolis = (K) => {
  K.circle(0, 0, 1, { c: "mute" }); K.arc(0, 0, 1.1, 0.3, 1.2, { c: "mute" }); K.text("turning", 1.0, 0.95, { size: 12 });
  K.line(0, 0, 0.95, 0, { c: "mute", dash: true }); K.curve((t) => [t * cos(-1.1 * t), t * sin(-1.1 * t)], 0, 0.95, { c: "mark", w: 3 }, 80);
  K.text("thrown straight, seen bent from the disc", 0, -1.2);
};
const centreOfMass = (K) => {
  K.line(-1, 0, 1, 0, { w: 3 }); K.circle(-0.9, 0.18, 0.18, { c: "blue", fill: "blue", solid: true }); K.circle(0.85, 0.1, 0.1, { c: "blue", fill: "blue", solid: true });
  const x = (-0.9 * 9 + 0.85 * 1) / 10 * 1;                               // (masses as the circles' areas: 9 to 1)
  K.poly([[x, 0], [x - 0.12, -0.25], [x + 0.12, -0.25]], { fill: "mark", c: "mark" }); K.text("centre of mass: balanced here", x, -0.45, { c: "mark", b: true, align: "left" });
};
const newton = (n) => (K) => {
  if (n === 1) { for (let i = 0; i < 5; i++) K.circle(-0.9 + i * 0.42, 0, 0.08, { c: "blue", fill: "blue", solid: i === 4 }); K.text("no force: the same speed, the same line", 0, -0.5); return; }
  if (n === 2) { box(K, 0, 0, 0.5, 0.4); force(K, -0.85, 0, 0.6, 0, "F", true); force(K, 0.3, 0.35, 0.5, 0, "a = F / m", false); K.line(-1.15, -0.2, 1.15, -0.2, { c: "mute" }); return; }
  box(K, -0.3, 0, 0.6, 0.4); box(K, 0.3, 0, 0.6, 0.4, { fill: "green", c: "green" });
  force(K, 0, 0.05, 0.55, 0, "", true); force(K, 0, -0.05, -0.55, 0, "", true); K.text("equal, opposite", 0, -0.55, { c: "mark", b: true });
};
const cycloid = (note) => (K) => {
  const r = 0.36, X = (t) => -1.1 + r * (t - sin(t)), Y = (t) => 0.75 - r * (1 - cos(t));
  K.curve((t) => [X(t), Y(t)], 0, PI, { c: "mark", w: 3 }); K.line(X(0), Y(0), X(PI), Y(PI), { c: "mute", dash: true });
  for (const t of [0, 1.2]) K.circle(X(t), Y(t), 0.05, { c: "blue", fill: "blue", solid: true });
  K.text(note, 0, -0.6);
};

// ---- gases --------------------------------------------------------------------------------------------------------------
const GASES = {
  "boyle's law": (K) => { axes(K, "V", "p"); K.curve((v) => [-1 + v, -0.9 + 0.35 / v], 0.2, 2, { c: "mark", w: 3 }); K.text("p · V the same (T held)", 0.4, 0.6); },
  "charles's law": (K) => { axes(K, "T", "V"); K.line(-1, -0.9, -0.4, -0.5, { c: "mute", dash: true }); K.line(-0.4, -0.5, 1, 0.45, { c: "mark", w: 3 }); K.text("from absolute zero", -0.55, -0.95, { size: 12 }); },
  "boltzmann distribution": (K) => {
    axes(K, "speed", "share");
    for (const [a, c, n] of [[0.25, "blue", "cold"], [0.7, "mark", "hot"]]) {
      const f = (v) => v * v * exp(-v * v / a) / (a ** 1.5) * 0.9;
      K.curve((v) => [-1 + v, -0.9 + f(v)], 0, 2.1, { c, w: 3 }); K.text(n, -1 + sqrt(a) + 0.05, -0.9 + f(sqrt(a)) + 0.1, { c, b: true });
    }
  },
  "ideal gas": (K) => {
    box(K, 0, 0, 1.9, 1.6, { fill: "line", c: "ink" });
    const pts = Array.from({ length: 18 }, (_, i) => [0.85 * sin(i * 2.4 + 1), 0.7 * cos(i * 3.7)]);
    pts.forEach(([x, y], i) => { K.dot(x, y, { c: "blue", r: 5 }); K.arrow(x, y, x + 0.18 * cos(i * 1.9), y + 0.18 * sin(i * 1.9), { c: "mute", w: 1 }); });
  },
  "mean free path": (K) => {
    const pts = Array.from({ length: 22 }, (_, i) => [1.05 * sin(i * 2.4 + 1), 0.95 * cos(i * 3.7)]); pts.forEach(([x, y]) => K.dot(x, y, { c: "line", r: 6 }));
    K.poly([[-1, -0.9], [-0.4, -0.2], [0.2, -0.6], [0.5, 0.3], [-0.2, 0.7], [0.9, 0.9]], { open: true, c: "mark", w: 2.5 });
    K.text("between collisions: the free path", 0, -1.15);
  },
};

// ---- crystals: a cell as a parallelepiped (edges a, b, c; angles α between b and c, β a–c, γ a–b) -------------------------------
function cell(a, b, c, al, be, ga, { atoms = [], note = "" } = {}) {
  return (K) => {
    const r = PI / 180, A = [a, 0, 0], B = [b * cos(ga * r), b * sin(ga * r), 0];
    const cx = c * cos(be * r), cy = c * (cos(al * r) - cos(be * r) * cos(ga * r)) / sin(ga * r), C = [cx, cy, sqrt(Math.max(0, c * c - cx * cx - cy * cy))];
    // (an oblique view: x right, z up, y back and to the right)
    const P = (f) => { const x = f[0] * A[0] + f[1] * B[0] + f[2] * C[0], y = f[0] * A[1] + f[1] * B[1] + f[2] * C[1], z = f[0] * A[2] + f[1] * B[2] + f[2] * C[2]; return [(x + y * 0.45) * 0.75 - 0.55, (z + y * 0.3) * 0.75 - 0.65]; };
    const corners = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) K.line(...P(corners[i]), ...P(corners[j]), { c: i === 3 || j === 3 ? "mute" : "ink", dash: i === 3 || j === 3 });
    for (const f of [...corners, ...atoms]) K.circle(...P(f), atoms.length ? 0.09 : 0.04, { c: "blue", fill: "blue", solid: true });
    for (const f of atoms) K.circle(...P(f), 0.09, { c: "mark", fill: "mark", solid: true });
    if (note) K.text(note, 0, -1.1);
  };
}
const FACES = [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]];
// a hexagonal prism seen from a little above: its corners and the middles of its two faces as points
function hexPrism(K, r) {
  const hex = (y0) => Array.from({ length: 6 }, (_, i) => [0.7 * cos(i * PI / 3), y0 + 0.25 * sin(i * PI / 3)]);
  const lo = hex(-0.7), hi = hex(0.6);
  K.poly(lo, { c: "ink" }); K.poly(hi, { c: "ink" }); lo.forEach((p, i) => K.line(...p, ...hi[i], { c: "ink" }));
  for (const p of [...lo, ...hi, [0, -0.7], [0, 0.6]]) K.circle(...p, r, { c: "blue", fill: "blue", solid: true });
}
function hcp(K) {
  hexPrism(K, 0.08);
  for (const p of [[0.23, -0.05], [-0.23, -0.05], [0, -0.2]]) K.circle(...p, 0.08, { c: "mark", fill: "mark", solid: true });
  K.text("layers A B A: the middle one in the gaps", 0, -1.1);
}
const CRYSTALS = {
  "crystal systems": cell(1, 1, 1, 90, 90, 90, { note: "seven systems; this the cubic" }),
  "cubic/isometric": cell(1, 1, 1, 90, 90, 90, { note: "a = b = c, all angles 90°" }),
  tetragonal: cell(1, 1, 1.5, 90, 90, 90, { note: "a = b ≠ c, all angles 90°" }),
  orthorhombic: cell(1.2, 0.8, 1.4, 90, 90, 90, { note: "a ≠ b ≠ c, all angles 90°" }),
  monoclinic: cell(1.2, 0.8, 1.3, 90, 115, 90, { note: "one angle not 90°" }),
  triclinic: cell(1.2, 0.8, 1.3, 75, 110, 80, { note: "no angle 90°" }),
  hexagonal: hcp,
  "unit cell": cell(1, 1, 1, 90, 90, 90, { note: "the smallest box that, repeated, fills the crystal" }),
  "bravais lattice": cell(1, 1, 1, 90, 90, 90, { atoms: [[0.5, 0.5, 0.5]], note: "points repeated by the cell's edges" }),
  "body-centered cubic": cell(1, 1, 1, 90, 90, 90, { atoms: [[0.5, 0.5, 0.5]], note: "8 corners + 1 centre · 68% filled" }),
  "face-centered cubic": cell(1, 1, 1, 90, 90, 90, { atoms: FACES, note: "8 corners + 6 faces · 74% filled" }),
  "hexagonal close-packed": hcp,
};

// A MINERAL's crystal system, named in its line (`Graphite: hexagonal, soft, black` -> the hexagonal cell): the seven
// systems as cells (the hexagonal one as the prism three of its cells make; the trigonal or rhombohedral one a cube leaned
// along its diagonal), the first one the line names
const CUBIC = CRYSTALS["cubic/isometric"], TRIGONAL = cell(1, 1, 1, 75, 75, 75, { note: "trigonal: a = b = c, equal angles, not 90°" });
const SYSTEMS = {
  cubic: CUBIC, isometric: CUBIC, tetragonal: CRYSTALS.tetragonal, orthorhombic: CRYSTALS.orthorhombic,
  monoclinic: CRYSTALS.monoclinic, triclinic: CRYSTALS.triclinic, trigonal: TRIGONAL, rhombohedral: TRIGONAL,
  hexagonal: (K) => { hexPrism(K, 0.04); K.text("hexagonal: a = b ≠ c, 120° between a and b", 0, -1.1); },
};
const SYSTEM = new RegExp(`\\b(${Object.keys(SYSTEMS).join("|")})\\b`, "i");

export function crystalAt(fi, li) {
  const m = SYSTEM.exec(D.files[fi].lines[li][1]);
  if (!m) return null;
  const system = m[1].toLowerCase();
  return { key: "crystal:" + system, name: `${label(fi, li, 30)} · ${system}`, fig: SYSTEMS[system] };
}

// ---- the electromagnetic spectrum: log wavelength, the bands, the visible spread out below ------------------------------
const BANDS = [                                                           // (name, log₁₀ of the wavelength in m: from, to)
  ["gamma rays", -14, -11], ["x rays", -11, -8], ["extreme ultraviolet", -8, -7], ["ultraviolet", -7, -6.4],
  ["visible", -6.42, -6.12], ["infrared", -6.15, -3], ["far infrared", -3, -1.8], ["microwaves", -2, 0], ["radio waves", 0, 4],
];
const SHORT = { "extreme ultraviolet": "EUV", "far infrared": "far IR" };
const spectrum = (on) => (K) => {
  const X = (e) => -1.15 + (e + 14) / 18 * 2.3, y = 0.35;
  BANDS.forEach(([name, a, b], i) => {
    const me = name === on || (on === "ionizing" && b <= -7);           // (ionizing: everything shorter than UV)
    K.poly([[X(a), y], [X(b), y], [X(b), y + 0.3], [X(a), y + 0.3]], { fill: me ? "mark" : i % 2 ? "blue" : "green", c: me ? "mark" : "line", w: me ? 2.5 : 1 });
    // (the names above and below by turns; the visible band named over its spread below)
    if (name !== "visible") K.text(SHORT[name] ?? name.replace(/ rays| waves/, ""), (X(a) + X(b)) / 2, i % 2 ? y + 0.42 : y - 0.12, { size: 11, c: me ? "mark" : "mute", b: me });
  });
  for (let e = -12; e <= 3; e += 3) K.text(["1 pm", "1 nm", "1 µm", "1 mm", "1 m", "1 km"][(e + 12) / 3], X(e), y + 0.78, { size: 11 });
  // (the visible band spread out: violet to red, 380 to 750 nm)
  const v0 = X(-6.42), v1 = X(-6.12);
  K.poly([[v0, y], [-1.1, -0.35], [1.1, -0.35], [v1, y]], { c: "line", w: 1, open: true });
  for (let i = 0; i < 60; i++) {
    const hue = 270 - i / 60 * 270, x0 = -1.1 + i / 60 * 2.2;
    K.poly([[x0, -0.35], [x0 + 2.2 / 60 + 0.005, -0.35], [x0 + 2.2 / 60 + 0.005, -0.65], [x0, -0.65]], { fill: `hsl(${hue} 85% 55%)`, solid: true, w: 0 });
  }
  K.text("visible", 0, -0.25, { size: 12, c: on === "visible" ? "mark" : "mute", b: on === "visible" });
  K.text("380 nm", -1.1, -0.78, { size: 11, align: "left" }); K.text("750 nm", 1.1, -0.78, { size: 11, align: "right" });
  K.text("← shorter: more energy · longer →", 0, -1.05);
};
const SPECTRUM = Object.fromEntries([...BANDS.map((b) => b[0]), "ionizing"].map((n) => [n, spectrum(n)]));
SPECTRUM["electromagnetic spectrum"] = spectrum(null);

// ---- the table, by the notes' terms (or `header/term`) -------------------------------------------------------------------
export const PHYSICS = {
  oscillation: waveFig(null), amplitude: waveFig("amplitude"), wavelength: waveFig("wavelength"), period: waveFig("period"), frequency: waveFig("frequency"),
  "harmonic oscillator": oscillator(false), "simple harmonic oscillator": oscillator(false), "damped oscillator": oscillator(true), "motion/oscillatory": oscillator(false),
  interference: ripples([[-0.35, 0], [0.35, 0]], { note: "two sources: the waves add and cancel" }),
  "interference/constructive": sumFig({ shift: 0, note: "in step: the sum taller" }), "interference/destructive": sumFig({ shift: 0.5, note: "half a wave apart: the sum cancels" }),
  "superposition principle": sumFig({ shift: 0.1, lambda2: LAMBDA / 2.3, note: "the sum of the two, point by point" }),
  wavefront: ripples([[0, 0]], { marked: 6, note: "the points of one phase" }),
  "huygens–fresnel principle": (K) => {
    K.line(-0.6, -1, -0.6, 1, { c: "mark", w: 3 }); K.line(0, -1, 0, 1, { c: "mark", w: 3, dash: true });
    for (let y = -0.9; y <= 0.91; y += 0.3) { K.dot(-0.6, y, { c: "mark", r: 4 }); K.arc(-0.6, y, 0.6, -PI / 2, PI / 2, { c: "blue", w: 1 }); }
    K.text("each point a source; their front the next", 0.1, -1.15);
  },
  diffraction: (K) => {
    for (let x = -1.1; x < -0.15; x += 0.2) K.line(x, -0.9, x, 0.9, { c: "blue", w: 1.5 });
    K.line(-0.05, 0.12, -0.05, 1.1, { w: 5 }); K.line(-0.05, -0.12, -0.05, -1.1, { w: 5 });
    for (let r = 0.15; r < 1.2; r += 0.2) K.arc(-0.05, 0, r, -PI / 2.2, PI / 2.2, { c: "mark", w: 1.5 });
    K.text("through a gap, spreading", 0.55, -1.15);
  },
  "bragg's law": (K) => {
    for (const y of [0, -0.45]) for (let x = -0.99; x <= 0.9; x += 0.22) K.dot(x, y, { c: "blue", r: 5 });
    const t = 0.55, L = 1;
    for (const y of [0, -0.45]) { const x = y ? 0.25 : 0; K.arrow(x - L * cos(t), y + L * sin(t), x, y, { c: "mark", w: 2 }); K.arrow(x, y, x + L * cos(t), y + L * sin(t), { c: "mark", w: 2 }); }
    K.angle(0, 0, PI - t, PI, 0.3, { c: "ink" }); K.text("θ", -0.38, 0.1); measure(K, -1.12, 0, -1.12, -0.45, "d", -0.1);
    K.text("2d sin θ = nλ: the rows' echoes in step", 0, -0.95);
  },
  ...FORCES, ...GASES, ...CRYSTALS, ...SPECTRUM,
  "fictitious forces/centrifugal": centrifugal, "fictitious forces/coriolis": coriolis, "center of mass": centreOfMass,
  "newton's laws of motion/1": newton(1), "newton's laws of motion/2": newton(2), "newton's laws of motion/3": newton(3),
  "newton's laws of motion": newton(2),
  displacement: pathFig("displacement"), "kinematics/distance": pathFig("distance"),
  "free fall": fall, acceleration: fall, "kinematics/acceleration": fall,
  "mechanics/trajectory": projectile, "mechanics/projectile": projectile,
  "mechanics/orbit": orbit, "mechanics/satellite": orbit,
  "tautochrone curve": cycloid("a cycloid: from anywhere on it, the same time to the bottom"),
  "brachistochrone curve": cycloid("a cycloid: faster down than the straight line"),
};
