// lenses/cell.js -- the CELL's parts, for the figure lens (lenses/figure.js): a cell drawn as the textbooks draw it,
// the part a line names in the mark colour and named above it, the others faint. Three drawings: a eukaryote's cell
// (an animal's; a plant's with its wall, chloroplasts and large vacuole; a fungus's with its wall, no chloroplasts), a
// bacterium (wall, capsule, nucleoid, plasmids, pili, flagellum), and the two side by side for the notes' `Prokaryote
// <> eukaryote` contrasts. No data: the notes' terms (biology/cell, review/biology/cell) found by their names, as the
// geometry's are -- `parent/term` where a word means another part under another term (a bacterium's `Cell wall`).
const { PI, sin, cos, max, min } = Math;

// (an ellipse, turned by `turn`; a stadium -- the bacterium's rod: straight from -len to len, round ends of radius r)
const ellipse = (K, x, y, rx, ry, o, turn = 0) =>
  K.curve((t) => [x + rx * cos(t) * cos(turn) - ry * sin(t) * sin(turn), y + rx * cos(t) * sin(turn) + ry * sin(t) * cos(turn)], 0, 2 * PI, { ...o, closed: true }, 72);
const stadium = (K, len, r, o) =>
  K.curve((t) => (t < 1 ? [len + r * sin(t * PI), r * cos(t * PI)] : [-len - r * sin((t - 1) * PI), -r * cos((t - 1) * PI)]), 0, 2, { ...o, closed: true }, 80);
const box = (K, a, b, o) => K.poly([[-a, -b], [a, -b], [a, b], [-a, b]], o);

// A part: `in` the kinds that have it (none: every eukaryote), `at` where its name's line points to (by kind where it
// moves), and `draw(K, o, kind)` -- o.c its colour, o.w its line, o.on true for the one named; `named`: drawn only when
// named (the cytoskeleton's fibres: everywhere in the cell, they would hide the rest).
const WALLED = ["plant", "fungus"], at = (kind, animal, walled) => (kind === "animal" ? animal : walled);
const outline = (K, kind, o) => (kind === "animal" ? ellipse(K, 0, 0, 1.05, 0.8, o) : box(K, 1.02, 0.78, o));
const EUKARYOTE = {
  cytoplasm: { at: () => [0.55, -0.55], draw: (K, o, kind) => outline(K, kind, { ...o, fill: o.c, w: 0 }) },
  membrane: { at: (k) => at(k, [-0.98, 0.3], [-1.02, 0.3]), draw: (K, o, kind) => outline(K, kind, o) },
  wall: { in: WALLED, at: () => [-1.1, -0.6], draw: (K, o) => box(K, 1.1, 0.86, { ...o, w: o.w + 2 }) },
  vacuole: { in: WALLED, at: () => [0.6, -0.2], draw: (K, o) => ellipse(K, 0.6, -0.2, 0.32, 0.38, { ...o, fill: o.c }) },
  nucleus: { at: () => [-0.25, 0.05], draw: (K, o) => { ellipse(K, -0.25, 0.05, 0.3, 0.26, { ...o, fill: o.c }); ellipse(K, -0.25, 0.05, 0.33, 0.29, { ...o, w: 1 }); } },
  nucleolus: { at: () => [-0.2, 0.08], draw: (K, o) => K.circle(-0.2, 0.08, 0.08, { ...o, fill: o.c, solid: o.on }) },
  // (the ER: sheets round the nucleus -- the upper ones rough, ribosomes on them; the lower ones smooth tubes)
  rough: { at: () => [-0.57, 0.45], draw: (K, o) => {
    for (const r of [0.42, 0.5, 0.58]) K.curve((t) => [-0.25 + r * 1.1 * cos(t), 0.05 + r * sin(t) + 0.02 * sin(9 * t)], PI * 0.55, PI * 0.9, o, 40);
    for (let k = 0; k < 12; k++) { const t = PI * 0.58 + k * 0.026, r = 0.46 + (k % 3) * 0.08; K.dot(-0.25 + r * 1.1 * cos(t), 0.05 + r * sin(t), { c: o.c, r: o.on ? 2.6 : 1.8 }); }
  } },
  smooth: { at: () => [-0.77, -0.1], draw: (K, o) => { for (const r of [0.42, 0.5, 0.58]) K.curve((t) => [-0.25 + r * 1.1 * cos(t), 0.05 + r * sin(t)], PI * 0.93, PI * 1.25, o, 30); } },
  ribosome: { at: () => [0.05, -0.42], draw: (K, o) => { for (const [x, y] of [[-0.05, -0.3], [0.05, -0.42], [-0.12, -0.42], [0.2, -0.48]]) K.dot(x, y, { c: o.c, r: o.on ? 3 : 2 }); } },
  golgi: { at: () => [0.2, 0.42], draw: (K, o) => { for (let k = 0; k < 4; k++) K.curve((t) => [0.2 + 0.24 * cos(t), 0.3 + k * 0.07 + 0.08 * sin(t)], PI * 0.15, PI * 0.85, { ...o, w: 3 }, 30); } },
  vesicle: { at: () => [0.5, 0.52], draw: (K, o) => { for (const [x, y] of [[0.5, 0.5], [0.6, 0.42], [0.42, 0.56]]) K.circle(x, y, 0.035, { ...o, fill: o.c }); } },
  mitochondrion: { at: (k) => at(k, [0.62, -0.25], [0.8, 0.58]), draw: (K, o, kind) => {
    for (const [x, y, a] of at(kind, [[0.62, -0.25, 0.3], [-0.32, -0.5, 0]], [[0.8, 0.58, 0.3], [-0.15, -0.62, 0]])) {
      ellipse(K, x, y, 0.2, 0.09, { ...o, fill: o.c }, a);                 // (and its folded inner membrane, the cristae)
      K.curve((t) => [x + t * cos(a) - 0.04 * sin(14 * t) * sin(a), y + t * sin(a) + 0.04 * sin(14 * t) * cos(a)], -0.15, 0.15, { ...o, w: 1 }, 60);
    }
  } },
  chloroplast: { in: ["plant"], at: () => [-0.65, -0.52], draw: (K, o) => {
    for (const [x, y] of [[-0.65, -0.52], [0.3, -0.64]]) { ellipse(K, x, y, 0.2, 0.1, { ...o, fill: o.c }); for (const dx of [-0.08, 0, 0.08]) K.line(x + dx, y - 0.05, x + dx, y + 0.05, { ...o, w: 3 }); }
  } },
  lysosome: { in: ["animal"], at: () => [0.75, 0.15], draw: (K, o) => K.circle(0.75, 0.15, 0.07, { ...o, fill: o.c, solid: o.on }) },
  peroxisome: { at: (k) => at(k, [0.35, -0.2], [0.12, -0.32]), draw: (K, o, kind) => { const [x, y] = EUKARYOTE.peroxisome.at(kind); K.circle(x, y, 0.06, { ...o, fill: o.c }); K.dot(x, y, { c: o.c, r: 2 }); } },
  centrosome: { in: ["animal"], at: () => [0.2, 0.1], draw: (K, o) => { K.line(0.15, 0.05, 0.15, 0.17, { ...o, w: 4 }); K.line(0.18, 0.11, 0.3, 0.11, { ...o, w: 4 }); } },
  flagellum: { in: ["animal"], at: () => [1.1, 0.04], draw: (K, o) => K.curve((t) => [1.05 + t, 0.06 * sin(t * 24)], 0, 0.15, o, 40) },
  // (the cytoskeleton: microtubules straight out from the centrosome, actin filaments a mesh under the membrane,
  //  intermediate filaments wavy round the nucleus)
  microtubule: { named: true, at: () => [0.62, 0.05], draw: (K, o) => { for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.3; K.line(0.22, 0.11, 0.22 + 0.62 * cos(a), 0.11 + 0.5 * sin(a), { ...o, w: 1.2 }); } } },
  microfilament: { named: true, at: (k) => at(k, [0.0, -0.72], [0.0, -0.72]), draw: (K, o, kind) => {
    for (const r of [0.97, 0.95]) kind === "animal" ? ellipse(K, 0, 0, 1.05 * r, 0.8 * r, { ...o, w: 0.8 }) : box(K, 1.02 * r, 0.78 * r, { ...o, w: 0.8 });
  } },
  filament: { named: true, at: () => [-0.25, -0.33], draw: (K, o) => { for (const r of [0.34, 0.38]) K.curve((t) => [-0.25 + r * 1.15 * cos(t), 0.05 + r * sin(t) + 0.025 * sin(11 * t)], 0, 2 * PI, { ...o, w: 1, closed: true }, 90); } },
};
// (the bacterium: a rod -- capsule, wall, membrane round the cytoplasm; its DNA a loop in the nucleoid, plasmids
//  beside; hairs: pili above, fimbriae below; a flagellum at one end)
const BACTERIUM = {
  cytoplasm: { at: () => [0.3, -0.2], draw: (K, o) => stadium(K, 0.55, 0.31, { ...o, fill: o.c, w: 0 }) },
  capsule: { at: () => [-0.75, 0.38], draw: (K, o) => stadium(K, 0.55, 0.45, { ...o, dash: !o.on }) },
  wall: { at: () => [-0.45, 0.36], draw: (K, o) => stadium(K, 0.55, 0.36, { ...o, w: o.w + 2 }) },
  membrane: { at: () => [0.45, 0.31], draw: (K, o) => stadium(K, 0.55, 0.31, o) },
  nucleoid: { at: () => [-0.15, 0.15], draw: (K, o) => K.curve((t) => [-0.15 + 0.3 * cos(t) + 0.05 * sin(7 * t), 0.02 + 0.13 * sin(t) + 0.04 * cos(5 * t)], 0, 2 * PI, { ...o, closed: true }, 90) },
  plasmid: { at: () => [0.42, 0.1], draw: (K, o) => { K.circle(0.42, 0.1, 0.06, o); K.circle(0.55, -0.12, 0.045, o); } },
  ribosome: { at: () => [0.25, -0.18], draw: (K, o) => { for (const [x, y] of [[-0.55, 0.12], [-0.5, -0.15], [0.25, -0.18], [0.65, 0.08], [0.15, 0.2], [-0.25, -0.2]]) K.dot(x, y, { c: o.c, r: o.on ? 3 : 2 }); } },
  pilus: { at: () => [0.28, 0.58], draw: (K, o) => { K.line(-0.2, 0.36, -0.26, 0.62, { ...o, w: 1.5 }); K.line(0.22, 0.36, 0.28, 0.58, { ...o, w: 1.5 }); } },
  fimbria: { at: () => [0.1, -0.44], draw: (K, o) => { for (let x = -0.5; x <= 0.51; x += 0.125) K.line(x, -0.36, x, -0.44, { ...o, w: 1 }); } },
  flagellum: { at: () => [1.1, 0.04], draw: (K, o) => K.curve((t) => [0.91 + t, 0.06 * sin(t * 22)], 0, 0.32, o, 50) },
};

// (a drawing at a scale and offset: its parts' coordinates as they are, K's moved -- the contrast's two cells)
const placed = (K, k, dx, dy) => ({
  ...K,
  line: (x1, y1, x2, y2, o) => K.line(dx + k * x1, dy + k * y1, dx + k * x2, dy + k * y2, o),
  poly: (pts, o) => K.poly(pts.map(([x, y]) => [dx + k * x, dy + k * y]), o),
  circle: (x, y, r, o) => K.circle(dx + k * x, dy + k * y, k * r, o),
  curve: (f, t0, t1, o, n) => K.curve((t) => { const p = f(t); return p && [dx + k * p[0], dy + k * p[1]]; }, t0, t1, o, n),
  dot: (x, y, o) => K.dot(dx + k * x, dy + k * y, o),
});
// one cell of `parts` in kind `kind`, the parts in `on` named: where each named one is, for the name's lines
function drawCell(K, parts, kind, on, [k, dx, dy] = [1, 0, 0]) {
  const P = k === 1 ? K : placed(K, k, dx, dy), marked = [];
  for (const [id, p] of Object.entries(parts)) {
    const me = on.includes(id);
    if ((p.in && !p.in.includes(kind)) || (p.named && !me)) continue;
    p.draw(P, { c: me ? "mark" : id === "cytoplasm" ? "line" : "mute", w: me ? 2.5 : 1.2, on: me }, kind);
    if (me) { const [x, y] = p.at(kind); marked.push([dx + k * x, dy + k * y]); }
  }
  return marked;
}
// (a part's name above the cell, over the part as far as it fits -- kept in the canvas by its width in pixels, the
//  canvas being 2·X(0) wide -- a line down to each part it names)
function name(K, text, points) {
  if (!points.length) return;
  const half = text.length * 3.9 + 6, px = K.X(points.reduce((a, [x]) => a + x, 0) / points.length);
  const lx = (max(half, min(2 * K.X(0) - half, px)) - K.X(0)) / K.s, ly = 1.08;
  for (const [x, y] of points) K.line(x, y, lx, ly - 0.07, { c: "mark", w: 1 });
  K.text(text, lx, ly, { c: "mark", b: true, size: 13 });
}
const NOTE = { animal: "an animal cell", plant: "a plant cell", fungus: "a fungal cell" };
const asList = (on) => (on == null ? [] : [on].flat());

// a eukaryote's cell, `on` (a part or parts; none: the whole cell) named `said`
const cell = (on, { kind = "animal", said = on } = {}) =>
  Object.assign((K) => name(K, said, drawCell(K, EUKARYOTE, kind, asList(on))), { note: `${NOTE[kind]}, as drawn` });
// a bacterium, drawn a little smaller to leave its flagellum room
const bacterium = (on, { said = on } = {}) =>
  Object.assign((K) => name(K, said, drawCell(K, BACTERIUM, "", asList(on), [0.85, -0.12, 0])), { note: "a bacterium, as drawn" });
// the contrast: a bacterium beside an animal's cell (smaller -- ~1 µm to ~10-100 µm, not to scale), each named part in
// both marked
const pair = (pro, eu, said) => Object.assign((K) => {
  const marked = [...drawCell(K, BACTERIUM, "", asList(pro), [0.32, -0.82, 0]), ...drawCell(K, EUKARYOTE, "animal", asList(eu), [0.58, 0.52, 0])];
  K.text("prokaryote", -0.82, -0.32, { size: 12 }); K.text("eukaryote", 0.52, -0.6, { size: 12 });
  if (said) name(K, said, marked);
}, { note: "a prokaryote beside a eukaryote (not to scale)" });

// the terms the notes write (folded, brackets left out), and `parent/term` where the parent decides
export const CELL = {
  "eukaryotic cell": cell(null), "animal cell": cell(null), "plant cell": cell(null, { kind: "plant" }),
  "fungal cell": cell("wall", { kind: "fungus", said: "chitin wall" }),
  nucleus: cell("nucleus"), nucleolus: cell("nucleolus"), cytoplasm: cell("cytoplasm"), cytosol: cell("cytoplasm", { said: "cytosol" }),
  "cell membrane": cell("membrane", { said: "cell membrane" }),
  ribosome: cell("ribosome"), "free ribosomes": cell("ribosome", { said: "free ribosomes" }),
  "endoplasmic reticulum": cell(["rough", "smooth"], { said: "endoplasmic reticulum" }),
  "endoplasmic reticulum/rough": cell("rough", { said: "rough ER" }), "endoplasmic reticulum/smooth": cell("smooth", { said: "smooth ER" }),
  "on rough er": cell("rough", { said: "ribosomes on rough ER" }),
  "golgi apparatus": cell("golgi", { said: "Golgi apparatus" }), vesicle: cell("vesicle"), lysosome: cell("lysosome"),
  peroxisome: cell("peroxisome"), glyoxysome: cell("peroxisome", { kind: "plant", said: "glyoxysome" }), mitochondrion: cell("mitochondrion"),
  chloroplast: cell("chloroplast", { kind: "plant" }), vacuole: cell("vacuole", { kind: "plant" }),
  centrosome: cell("centrosome"), centriole: cell("centrosome", { said: "centriole" }),
  cytoskeleton: cell(["microtubule", "microfilament", "filament"], { said: "cytoskeleton" }), microtubule: cell("microtubule"),
  microfilament: cell("microfilament", { said: "microfilaments (actin)" }), "intermediate filament": cell("filament", { said: "intermediate filaments" }),
  "motor proteins": cell("microtubule", { said: "motors run on microtubules" }),
  flagellum: cell("flagellum"), cilium: cell("flagellum", { said: "cilium" }), "cilium / flagellum": cell("flagellum", { said: "cilium / flagellum" }),
  // (the bacterium's: its section's terms, and its wall and flagellum by their parent)
  "prokaryotic cell": bacterium(null), "prokaryotic cell/cell wall": bacterium("wall", { said: "cell wall (peptidoglycan)" }),
  "prokaryotic cell/flagellum": bacterium("flagellum", { said: "flagellum (rotary)" }), capsule: bacterium("capsule"),
  "slime layer": bacterium("capsule", { said: "slime layer" }), pilus: bacterium("pilus"), fimbria: bacterium("fimbria", { said: "fimbriae" }),
  plasmid: bacterium("plasmid"),
  // (the contrasts: `Nucleus: none, DNA in nucleoid <> nucleus …` -- the part in each)
  "prokaryote <> eukaryote": pair(null, null), "prokaryote <> eukaryote/nucleus": pair("nucleoid", "nucleus", "nucleoid <> nucleus"),
  "prokaryote <> eukaryote/chromosome": pair(["nucleoid", "plasmid"], "nucleus", "chromosome"),
  "prokaryote <> eukaryote/ribosomes": pair("ribosome", "ribosome", "70S <> 80S ribosomes"),
};
