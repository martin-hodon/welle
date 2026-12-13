// glyphs.js -- the point layers' symbols (2026-12-11, the user: "improve icons for various types of items to be more
// distinguishable and nice looking -- mines of all types use the same simple diamond, castles are not very
// distinguishable"): a symbol of its own for each kind of monument, of mine, of natural point and of bridge -- a shape
// that tells it and a colour of its own --, each on a thin halo of the map's paper, so it stands out over any fill.
// A glyph is a list of parts, each a path in a unit about 8 px tall (scaled by s) at the point: filled ("f"), stroked
// ("s", its width), or cut out of what is under it ("c": a door, a window); drawn halo first, then ink.

const PI = Math.PI;
// one symbol at x, y: parts [[how, path(c, x, y, s), width]] in `ink`, on `halo`; hollow: its fills stroked (a mine
// closed)
export function glyph(c, parts, x, y, s, ink, halo, hollow = false) {
  c.lineJoin = "round"; c.lineCap = "round";
  c.strokeStyle = halo;                                             // (the halo: every part's outline, wide)
  for (const [how, path, w] of parts) {
    if (how === "c") continue;
    c.beginPath(); path(c, x, y, s); c.lineWidth = (how === "s" ? w * s : 0) + 2.4; c.stroke();
    if (how === "f" && !hollow) { c.fillStyle = halo; c.fill(); }
  }
  c.fillStyle = ink; c.strokeStyle = ink;
  for (const [how, path, w] of parts) {
    c.beginPath(); path(c, x, y, s);
    if (how === "s") { c.lineWidth = w * s; c.stroke(); }
    else if (how === "c") { if (!hollow) { c.fillStyle = halo; c.fill(); c.fillStyle = ink; } }
    else if (hollow) { c.lineWidth = 0.55 * s; c.stroke(); }
    else c.fill();
  }
  c.lineJoin = "miter"; c.lineCap = "butt";
}
const poly = (c, x, y, s, pts) => { c.moveTo(x + pts[0] * s, y + pts[1] * s); for (let i = 2; i < pts.length; i += 2) c.lineTo(x + pts[i] * s, y + pts[i + 1] * s); c.closePath(); };
const rect = (c, x, y, s, a, b, w, h) => c.rect(x + a * s, y + b * s, w * s, h * s);

// MONUMENTS, by kind
export const MONUMENT = {
  // a castle: a keep with three merlons, a dark gate
  castle: [["f", (c, x, y, s) => poly(c, x, y, s, [-3.6, 4, -3.6, -2.6, -2.4, -2.6, -2.4, -4, -0.6, -4, -0.6, -2.6, 0.6, -2.6, 0.6, -4, 2.4, -4, 2.4, -2.6, 3.6, -2.6, 3.6, -4, 3.6, 4])
           ], ["c", (c, x, y, s) => { c.moveTo(x - 1.1 * s, y + 4 * s); c.lineTo(x - 1.1 * s, y + 1.6 * s); c.arc(x, y + 1.6 * s, 1.1 * s, PI, 0); c.lineTo(x + 1.1 * s, y + 4 * s); c.closePath(); }]],
  // a palace: a long front, a dome in the middle, a turret at each end
  palace: [["f", (c, x, y, s) => { rect(c, x, y, s, -4.6, -0.4, 9.2, 4.2); c.moveTo(x - 2.2 * s, y - 0.4 * s); c.arc(x, y - 0.4 * s, 2.2 * s, PI, 0); rect(c, x, y, s, -0.3, -4.4, 0.6, 1.8);
                                   poly(c, x, y, s, [-4.6, -0.4, -4.6, -2.2, -3.8, -3.2, -3, -2.2, -3, -0.4]); poly(c, x, y, s, [3, -0.4, 3, -2.2, 3.8, -3.2, 4.6, -2.2, 4.6, -0.4]); }],
           ["c", (c, x, y, s) => { for (const a of [-3.4, -1.6, 0.9, 2.7]) rect(c, x, y, s, a, 1, 0.75, 1.4); }]],
  // a church, a temple, a mosque: a hall, a dome, a spire over it
  religious: [["f", (c, x, y, s) => { rect(c, x, y, s, -3.2, 0.4, 6.4, 3.6); c.moveTo(x - 2.4 * s, y + 0.4 * s); c.arc(x, y + 0.4 * s, 2.4 * s, PI, 0); poly(c, x, y, s, [-0.45, -1.8, 0, -4.6, 0.45, -1.8]); }],
              ["c", (c, x, y, s) => { c.moveTo(x - 0.8 * s, y + 4 * s); c.lineTo(x - 0.8 * s, y + 2.2 * s); c.arc(x, y + 2.2 * s, 0.8 * s, PI, 0); c.lineTo(x + 0.8 * s, y + 4 * s); c.closePath(); }]],
  // an ancient site: two columns standing, one broken, on a step, a fallen drum
  archaeological: [["f", (c, x, y, s) => { rect(c, x, y, s, -4, 2.8, 8, 1.2); rect(c, x, y, s, -3.2, -3.6, 1.6, 6.4); rect(c, x, y, s, -3.8, -4.2, 2.8, 0.9);
                                           poly(c, x, y, s, [0.2, 2.8, 0.2, -0.6, 0.9, -1.2, 1.3, -0.5, 1.8, -1.1, 1.8, 2.8]); c.moveTo(x + 4 * s, y + 2 * s); c.arc(x + 3.2 * s, y + 2 * s, 0.8 * s, 0, 2 * PI); }]],
  // a site of heritage: a classical front, a pediment on columns
  heritage: [["f", (c, x, y, s) => { poly(c, x, y, s, [0, -4.2, 4, -1.6, -4, -1.6]); rect(c, x, y, s, -3.4, -1, 1.3, 3.6); rect(c, x, y, s, -0.65, -1, 1.3, 3.6); rect(c, x, y, s, 2.1, -1, 1.3, 3.6); rect(c, x, y, s, -4, 2.8, 8, 1.2); }]],
  // a monument: an obelisk on its plinth
  monument: [["f", (c, x, y, s) => { poly(c, x, y, s, [0, -4.8, 1, -3.6, 1.3, 2.4, -1.3, 2.4, -1, -3.6]); rect(c, x, y, s, -2.8, 2.6, 5.6, 1.4); }]],
  // a tomb: a stepped pyramid
  tomb: [["f", (c, x, y, s) => { rect(c, x, y, s, -4.4, 2.4, 8.8, 1.6); rect(c, x, y, s, -3.3, 0.6, 6.6, 1.9); rect(c, x, y, s, -2.2, -1.2, 4.4, 1.9); rect(c, x, y, s, -1.1, -3, 2.2, 1.9); }]],
  // a tower: tall and slim, a gallery near the top, a point
  tower: [["f", (c, x, y, s) => { poly(c, x, y, s, [-1.6, 4, -1, -2, 1, -2, 1.6, 4]); rect(c, x, y, s, -2, -3, 4, 1.1); poly(c, x, y, s, [-1, -3, 0, -5, 1, -3]); }]],
  // a dam: its wall bowed against the water
  dam: [["s", (c, x, y, s) => { c.arc(x, y - 6 * s, 7.5 * s, 0.28 * PI, 0.72 * PI); }, 2.2], ["f", (c, x, y, s) => poly(c, x, y, s, [-4, -3, 4, -3, 0, 0.8])]],
  // a bridge (the few the bridges' list has not): an arch under a deck
  bridge: [["s", (c, x, y, s) => { c.moveTo(x - 4.5 * s, y - 1 * s); c.lineTo(x + 4.5 * s, y - 1 * s); }, 1.4], ["s", (c, x, y, s) => { c.arc(x, y + 3.2 * s, 3.6 * s, 1.15 * PI, 1.85 * PI); }, 1.2]],
  // a national park, a protected area: a fir
  "national park": [["f", (c, x, y, s) => { poly(c, x, y, s, [0, -4.8, 2.6, -1.2, 1.4, -1.2, 3.4, 2.2, -3.4, 2.2, -1.4, -1.2, -2.6, -1.2]); rect(c, x, y, s, -0.6, 2, 1.2, 2); }]],
  // a waterfall: a cliff, the water falling over it into a pool
  waterfall: [["f", (c, x, y, s) => poly(c, x, y, s, [-4, -3.6, 0.4, -3.6, 0.4, 4, -4, 4])],
              ["s", (c, x, y, s) => { for (const a of [1.4, 2.6]) { c.moveTo(x + (a - 1.4) * s, y - 3.6 * s); c.quadraticCurveTo(x + (a + 0.6) * s, y - 3.4 * s, x + (a + 0.4) * s, y + 2.6 * s); } }, 0.9],
              ["s", (c, x, y, s) => { c.moveTo(x + 0.8 * s, y + 3.8 * s); c.lineTo(x + 4.2 * s, y + 3.8 * s); }, 1]],
  // a landform -- a canyon, a mountain, a rock: two peaks
  landform: [["f", (c, x, y, s) => poly(c, x, y, s, [-4.6, 3.6, -1.6, -2.6, 0, 0, 1.8, -3.8, 4.6, 3.6])]],
  // a garden: a flower
  garden: [["f", (c, x, y, s) => { for (let k = 0; k < 5; k++) { const a = -PI / 2 + k * 2 * PI / 5; c.moveTo(x + Math.cos(a) * 2.6 * s + 1.4 * s, y - 0.8 * s + Math.sin(a) * 2.6 * s); c.arc(x + Math.cos(a) * 2.6 * s, y - 0.8 * s + Math.sin(a) * 2.6 * s, 1.4 * s, 0, 2 * PI); } }],
           ["c", (c, x, y, s) => { c.arc(x, y - 0.8 * s, 1.1 * s, 0, 2 * PI); }]],
};
MONUMENT["protected area"] = MONUMENT["national park"];
MONUMENT.cave = MONUMENT.landform;
// ...in colours of their own: [light, dark]
export const MONUMENT_INK = {
  castle: ["#9b2d20", "#f08a76"], palace: ["#a87400", "#f2c75c"], religious: ["#5e3696", "#c7a6f0"], archaeological: ["#b3561c", "#f0a46a"],
  heritage: ["#1d6f7a", "#7fd3dc"], monument: ["#3b4656", "#c3cddb"], tomb: ["#7d6326", "#dcc07a"], tower: ["#2c5a91", "#9cc2ee"],
  dam: ["#1f5f99", "#7fb8e6"], bridge: ["#4a4f57", "#c9ced6"], "national park": ["#2e7d32", "#9be07a"], "protected area": ["#4f8f3a", "#b5e39a"],
  waterfall: ["#1b7ea8", "#7fd0f0"], landform: ["#6b5a2e", "#d6c08e"], garden: ["#b8336a", "#f29ac0"], cave: ["#5b4a3a", "#d2b48c"],
};

// MINES, by what they yield: metals the crossed hammer and pick in the metal's colour, coal a lump (a grey diamond), diamonds
// and gems a cut stone, salts and the other minerals a crystal
const COAL = new Set(["coal", "lignite", "peat", "oil shale", "anthracite"]);
const GEMS = new Set(["diamond", "gems", "emerald", "ruby", "sapphire", "opal", "jade", "amber", "tanzanite"]);
const MINERALS = new Set(["salt", "potash", "phosphate", "baryte", "fluorite", "graphite", "magnesite", "gypsum", "kaolin", "borax", "boron",
  "sulfur", "talc", "limestone", "feldspar", "mica", "vermiculite", "bentonite", "diatomite", "asbestos", "wollastonite", "zeolite", "trona", "soda ash", "nitrate", "iodine"]);
export const mineGroup = (t) => COAL.has(t) ? "coal" : GEMS.has(t) ? "gem" : MINERALS.has(t) ? "mineral" : "metal";
export const MINE = {
  metal: [["s", (c, x, y, s) => { c.moveTo(x - 3.2 * s, y + 3.4 * s); c.lineTo(x + 2.4 * s, y - 2.2 * s); c.moveTo(x + 3.2 * s, y + 3.4 * s); c.lineTo(x - 2.4 * s, y - 2.2 * s); }, 1.3],
          ["f", (c, x, y, s) => { poly(c, x, y, s, [0.6, -2.6, 2.4, -4.4, 4.2, -2.6, 2.4, -0.8]); }],       // (the hammer's head)
          ["s", (c, x, y, s) => { c.moveTo(x - 4.2 * s, y - 0.6 * s); c.quadraticCurveTo(x - 3.6 * s, y - 3.8 * s, x - 0.6 * s, y - 4.4 * s); }, 1.2]],   // (the pick's blade)
  coal: [["f", (c, x, y, s) => poly(c, x, y, s, [0, -4.4, 3.6, 0, 0, 4.4, -3.6, 0])]],   // (2026-12-12, the user: "the grey diamond was better" -- a lump: the diamond the map had)
  gem: [["f", (c, x, y, s) => poly(c, x, y, s, [-2, -3, 2, -3, 3.8, -0.9, 0, 3.8, -3.8, -0.9])],
        ["c", (c, x, y, s) => poly(c, x, y, s, [-2.4, -0.4, 2.4, -0.4, 0, 2.4])]],
  mineral: [["f", (c, x, y, s) => poly(c, x, y, s, [0, -4, 3.4, -2, 3.4, 2, 0, 4, -3.4, 2, -3.4, -2])],
            ["c", (c, x, y, s) => poly(c, x, y, s, [0, -2.6, 2.2, -1.3, 0, 0, -2.2, -1.3])]],
};

// NATURAL POINTS, by kind: a peak a snow-capped triangle, a cape a beacon, a pass a saddle, a depression a sunk triangle,
// a plateau a table, a pole a star
export const NATURE = {
  peak: [["f", (c, x, y, s) => poly(c, x, y, s, [0, -4, 3.6, 2.4, -3.6, 2.4])]],
  cape: [["f", (c, x, y, s) => { poly(c, x, y, s, [-1.4, 3.4, -0.9, -1.6, 0.9, -1.6, 1.4, 3.4]); rect(c, x, y, s, -1.3, -3.4, 2.6, 1.4); }],
         ["s", (c, x, y, s) => { c.moveTo(x - 3.6 * s, y - 2.7 * s); c.lineTo(x - 2.2 * s, y - 2.7 * s); c.moveTo(x + 2.2 * s, y - 2.7 * s); c.lineTo(x + 3.6 * s, y - 2.7 * s); }, 0.9]],
  pass: [["s", (c, x, y, s) => { c.moveTo(x - 3.6 * s, y - 3 * s); c.quadraticCurveTo(x, y + 3 * s, x + 3.6 * s, y - 3 * s); c.moveTo(x - 3.6 * s, y + 3 * s); c.quadraticCurveTo(x, y - 1.6 * s, x + 3.6 * s, y + 3 * s); }, 1.2]],
  depression: [["f", (c, x, y, s) => poly(c, x, y, s, [-3.6, -2.4, 3.6, -2.4, 0, 3.6])]],
  plateau: [["f", (c, x, y, s) => poly(c, x, y, s, [-4, 2.6, -2, -2, 2, -2, 4, 2.6])]],
  pole: [["f", (c, x, y, s) => { c.moveTo(x, y - 4.2 * s); for (let k = 1; k < 10; k++) { const a = -PI / 2 + k * PI / 5, r = k % 2 ? 1.7 : 4.2; c.lineTo(x + Math.cos(a) * r * s, y + Math.sin(a) * r * s); } c.closePath(); }]],
  waterfall: MONUMENT.waterfall,
};
export const PEAK_SNOW = (c, x, y, s) => poly(c, x, y, s, [0, -4, 2.05, -0.45, 1.1, -1.15, 0.35, -0.3, -0.45, -1.2, -1.25, -0.5, -2.05, -0.45]);
// (2026-12-12, the user: "different icons for volcano vs mountain and for mountains several by height -- highest snowy, then
// peak, then just hill") A MOUNTAIN BY ITS HEIGHT (peakKind): SNOWY_M and up the snow-capped triangle, PEAK_M and up the
// bare one, under it (or a small one) a HILL, a low round back; a VOLCANO a cone cut flat at the top, its crater glowing
// and a puff of smoke over it (VOLCANO_GLOW)
export const SNOWY_M = 4500, PEAK_M = 2000;   // (the user's cutoffs, 2026-12-12)
export const peakKind = (p) => p.kind !== "peak" ? p.kind : p.elevation_m == null || p.elevation_m >= PEAK_M ? (p.elevation_m >= SNOWY_M ? "snowy" : "peak") : "hill";
NATURE.snowy = NATURE.peak;
NATURE.hill = [["f", (c, x, y, s) => { c.moveTo(x - 4.2 * s, y + 2.4 * s); c.bezierCurveTo(x - 2.8 * s, y - 2.6 * s, x + 2.8 * s, y - 2.6 * s, x + 4.2 * s, y + 2.4 * s); c.closePath(); }]];
NATURE.volcano = [["f", (c, x, y, s) => poly(c, x, y, s, [-4, 2.6, -1.3, -2, 1.3, -2, 4, 2.6])],
  ["s", (c, x, y, s) => { c.moveTo(x - 0.2 * s, y - 2.9 * s); c.bezierCurveTo(x - 1.6 * s, y - 4 * s, x + 1.2 * s, y - 4.4 * s, x + 0.2 * s, y - 5.6 * s); }, 0.8]];
export const VOLCANO_GLOW = (c, x, y, s) => poly(c, x, y, s, [-1.05, -1.75, 1.05, -1.75, 0.55, -0.9, 0, -1.2, -0.55, -0.9]);

// BRIDGES, by kind (a bridge whose ends are near: its glyph at its middle; one long enough on the screen: drawn as itself)
const deck = (c, x, y, s) => { c.moveTo(x - 4.8 * s, y + 0.6 * s); c.lineTo(x + 4.8 * s, y + 0.6 * s); };
export const BRIDGE = {
  suspension: [["s", deck, 1.3], ["s", (c, x, y, s) => { c.moveTo(x - 2.4 * s, y + 3.4 * s); c.lineTo(x - 2.4 * s, y - 4 * s); c.moveTo(x + 2.4 * s, y + 3.4 * s); c.lineTo(x + 2.4 * s, y - 4 * s); }, 1.3],
               ["s", (c, x, y, s) => { c.moveTo(x - 4.8 * s, y - 0.4 * s); c.lineTo(x - 2.4 * s, y - 4 * s); c.quadraticCurveTo(x, y + 0.8 * s, x + 2.4 * s, y - 4 * s); c.lineTo(x + 4.8 * s, y - 0.4 * s); }, 0.8]],
  "cable-stayed": [["s", deck, 1.3], ["s", (c, x, y, s) => { c.moveTo(x, y + 3.4 * s); c.lineTo(x, y - 4.4 * s); }, 1.4],
                   ["s", (c, x, y, s) => { for (const d of [-4.2, -2.6, 2.6, 4.2]) { c.moveTo(x, y - 3.8 * s); c.lineTo(x + d * s, y + 0.6 * s); } }, 0.6]],
  arch: [["s", deck, 1.3], ["s", (c, x, y, s) => { c.moveTo(x - 4 * s, y + 3.6 * s); c.quadraticCurveTo(x, y - 3.4 * s, x + 4 * s, y + 3.6 * s); }, 1.2]],
  truss: [["s", deck, 1.3], ["s", (c, x, y, s) => { c.moveTo(x - 4.6 * s, y + 0.6 * s); for (let k = 0; k < 4; k++) { c.lineTo(x + (-3.45 + k * 2.3) * s, y - 2.6 * s); c.lineTo(x + (-2.3 + k * 2.3) * s, y + 0.6 * s); } c.moveTo(x - 3.45 * s, y - 2.6 * s); c.lineTo(x + 3.45 * s, y - 2.6 * s); }, 0.8]],
  cantilever: [["s", deck, 1.3], ["s", (c, x, y, s) => { c.moveTo(x - 4.8 * s, y + 0.6 * s); c.lineTo(x - 2.4 * s, y - 3 * s); c.lineTo(x - 0.4 * s, y + 0.6 * s); c.moveTo(x + 4.8 * s, y + 0.6 * s); c.lineTo(x + 2.4 * s, y - 3 * s); c.lineTo(x + 0.4 * s, y + 0.6 * s);
                                                       c.moveTo(x - 2.4 * s, y + 0.6 * s); c.lineTo(x - 2.4 * s, y + 3.6 * s); c.moveTo(x + 2.4 * s, y + 0.6 * s); c.lineTo(x + 2.4 * s, y + 3.6 * s); }, 0.9]],
  beam: [["s", deck, 1.6], ["s", (c, x, y, s) => { for (const d of [-2.4, 0, 2.4]) { c.moveTo(x + d * s, y + 0.6 * s); c.lineTo(x + d * s, y + 3.6 * s); } }, 1]],
  viaduct: [["s", deck, 1.3], ["s", (c, x, y, s) => { for (const d of [-3.6, -1.2, 1.2, 3.6]) { c.moveTo(x + d * s, y + 0.6 * s); c.lineTo(x + d * s, y + 4 * s); } }, 1]],
  aqueduct: [["f", (c, x, y, s) => { rect(c, x, y, s, -4.6, -2.6, 9.2, 1.4); rect(c, x, y, s, -4.6, -1.2, 9.2, 5.2); }],
             ["c", (c, x, y, s) => { for (const d of [-2.9, 0, 2.9]) { c.moveTo(x + (d - 1) * s, y + 4 * s); c.lineTo(x + (d - 1) * s, y + 0.8 * s); c.arc(x + d * s, y + 0.8 * s, 1 * s, PI, 0); c.lineTo(x + (d + 1) * s, y + 4 * s); c.closePath(); } }]],
  covered: [["f", (c, x, y, s) => poly(c, x, y, s, [-4.4, 1.4, -4.4, -1.4, 0, -4, 4.4, -1.4, 4.4, 1.4])], ["s", (c, x, y, s) => { c.moveTo(x - 4.8 * s, y + 2.6 * s); c.lineTo(x + 4.8 * s, y + 2.6 * s); }, 1.2]],
  movable: [["s", (c, x, y, s) => { c.moveTo(x - 4.8 * s, y + 0.6 * s); c.lineTo(x - 1.2 * s, y + 0.6 * s); c.lineTo(x + 1 * s, y - 3 * s); c.moveTo(x + 4.8 * s, y + 0.6 * s); c.lineTo(x + 1.6 * s, y + 0.6 * s); }, 1.3],
             ["s", (c, x, y, s) => { c.moveTo(x - 1.2 * s, y + 0.6 * s); c.lineTo(x - 1.2 * s, y + 3.6 * s); c.moveTo(x + 1.6 * s, y + 0.6 * s); c.lineTo(x + 1.6 * s, y + 3.6 * s); }, 1]],
  pontoon: [["s", deck, 1.3], ["f", (c, x, y, s) => { for (const d of [-3, 0, 3]) { c.moveTo(x + (d + 1.1) * s, y + 2 * s); c.ellipse(x + d * s, y + 2 * s, 1.1 * s, 0.8 * s, 0, 0, 2 * PI); } }]],
};
BRIDGE.bridge = BRIDGE.arch;
// (2026-12-12) A PORT: an anchor -- its ring, shank and stock, the arms curved up to their flukes
export const ANCHOR = [["s", (c, x, y, s) => { c.moveTo(x + 0.9 * s, y - 3.4 * s); c.arc(x, y - 3.4 * s, 0.9 * s, 0, 2 * PI); }, 0.9],
  ["s", (c, x, y, s) => { c.moveTo(x, y - 2.5 * s); c.lineTo(x, y + 3.8 * s); c.moveTo(x - 2.2 * s, y - 1.3 * s); c.lineTo(x + 2.2 * s, y - 1.3 * s); }, 1.1],
  ["s", (c, x, y, s) => { c.moveTo(x - 3.6 * s, y + 0.6 * s); c.quadraticCurveTo(x - 3.2 * s, y + 3.9 * s, x, y + 3.9 * s); c.quadraticCurveTo(x + 3.2 * s, y + 3.9 * s, x + 3.6 * s, y + 0.6 * s); }, 1.1],
  ["f", (c, x, y, s) => { poly(c, x, y, s, [-3.6, -0.2, -4.4, 1.4, -2.8, 1.2]); poly(c, x, y, s, [3.6, -0.2, 4.4, 1.4, 2.8, 1.2]); }]];
export const PORT_INK = ["#1f4e79", "#9cc8ee"];
export const BRIDGE_INK = ["#3d4450", "#d0d5de"];
