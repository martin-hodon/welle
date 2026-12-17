// water.js -- MOVING WATER (layer 23, 2026-12-10): the seas, bays and lakes ripple -- small wave crests drifting on and fading -- and the rivers flow -- light
// dashes running down each river the way it flows (code/tools/map/rivernet.py draws every river's line from its source to its
// mouth, and the arcs keep their direction through the light files). A canvas of its own over the map's, redrawn about 24
// times a second; the map's frame is never touched.
// WHERE: each whole frame (view.js "drawn", not while the map moves) the map's pixels are read once and two masks made --
// the water: a pixel of the water's own colours (the sea's, a lake's, a sea's in the geographical map: view.js F.water.ink),
// so a label, a border, a coast or a current over the sea is left still; and the rivers: a blue pixel (the river's blue,
// alone or half over the land's colour), so a road, a city's dot or a name across a river stays as it is. The rivers'
// lines are traced once into a Path2D (the frame's own: S.pathTo) and only stroked again each step.
// While the map moves, a frame painted fast, or in a game's bare map, it is cleared and still till the next whole frame.
import { S, $, canvas, on, dark } from "./state.js";
import { traceAll, Map0 } from "./geom.js";

const FPS = 24, TILE = 256, CRESTS = 70, PERIOD = 4.5, DRIFT = [5, 1.6];   // (a crest's life: in and out over PERIOD seconds, moving DRIFT px a second)
const overlay = $("water"), octx = overlay.getContext("2d");
const scratch = document.createElement("canvas"), sctx = scratch.getContext("2d");
let buildMs = 0, stepMs = 0, waterMask = null, riverMask = null, rivers = null, tiles = null, running = false, last = 0, shown = false;
const still = matchMedia("(prefers-reduced-motion: reduce)");

// a tile of wave crests, tileable (each drawn again across the edges it crosses): short arcs bowed up, light on top and a
// faint shadow under, of a few sizes, lying roughly one way (2026-12-11: soft round glints read as clouds, not water)
function waveTile(seed) {
  const c = document.createElement("canvas"); c.width = c.height = TILE;
  const g = c.getContext("2d");
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.lineCap = "round";
  for (let n = 0; n < CRESTS; n++) {
    const x = rnd() * TILE, y = rnd() * TILE, w = 4 + rnd() * 9, h = w * (0.22 + rnd() * 0.18), a = 0.45 + rnd() * 0.55, tilt = (rnd() - 0.5) * 0.25;
    for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) {
      if (x + dx + w < 0 || x + dx - w > TILE || y + dy + h + 2 < 0 || y + dy - h - 2 > TILE) continue;
      g.save(); g.translate(x + dx, y + dy); g.rotate(tilt);
      const crest = (oy) => { g.beginPath(); g.moveTo(-w, oy); g.quadraticCurveTo(0, oy - 2 * h, w, oy); };
      g.lineWidth = 1.1; g.strokeStyle = `rgba(20,60,100,${0.22 * a})`; crest(1.2); g.stroke();   // (its shadow, the trough before it)
      g.lineWidth = 1.2; g.strokeStyle = `rgba(255,255,255,${a})`; crest(0); g.stroke();
      g.restore();
    }
  }
  return c;
}
const rgbOf = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 1; const g = c.getContext("2d", { willReadFrequently: true });
  return (col) => { g.clearRect(0, 0, 1, 1); g.fillStyle = col; g.fillRect(0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data.slice(0, 3); };
})();
const wanted = () => on("waves") && !still.matches;

function clear() { shown = false; octx.clearRect(0, 0, overlay.width, overlay.height); }

// after a whole frame: the masks from its pixels, the rivers' path
function build(water) {
  const t0 = performance.now();
  const w = canvas.width, h = canvas.height;
  if (overlay.width !== w || overlay.height !== h) { overlay.width = w; overlay.height = h; }
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  const px = canvas.getContext("2d").getImageData(0, 0, w, h).data;
  // the water: at half the pixels (the glints are soft), a pixel of one of the water's colours within a step or two
  const inks = [...new Set(water.ink)].map(rgbOf), hw = w >> 1, hh = h >> 1;
  const wm = new ImageData(hw, hh), wd = wm.data; let any = false;
  for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) {
    const k = 4 * (2 * y * w + 2 * x), r = px[k], g = px[k + 1], b = px[k + 2];
    for (const c of inks) if (Math.abs(r - c[0]) < 4 && Math.abs(g - c[1]) < 4 && Math.abs(b - c[2]) < 4) { wd[4 * (y * hw + x) + 3] = 255; any = true; break; }
  }
  waterMask = any ? toCanvas(wm, waterMask) : null;
  // the rivers: every pixel, by how blue it is (a thin river is its blue half over the land's colour)
  rivers = null; riverMask = null;
  if (water.rivers && water.rivers.sets.some(([ids]) => ids.length)) {
    const rm = new ImageData(w, h), rd = rm.data;
    for (let k = 0; k < px.length; k += 4) { const v = (px[k + 2] - px[k] - 12) * 7; if (v > 0) rd[k + 3] = v > 255 ? 255 : v; }
    riverMask = toCanvas(rm, riverMask);
    rivers = water.rivers.sets.filter(([ids]) => ids.length).map(([ids, width]) => {
      const p = new Path2D(); S.pathTo = p;
      try { traceAll(Map0.rivers, ids, water.rivers.lv); } finally { S.pathTo = null; }
      return { p, width };
    });
  }
  shown = true; buildMs = performance.now() - t0; start();
}
function toCanvas(img, c) {
  c ??= document.createElement("canvas");
  if (c.width !== img.width || c.height !== img.height) { c.width = img.width; c.height = img.height; }
  c.getContext("2d").putImageData(img, 0, 0); return c;
}

function step(now) {
  if (!running) return;
  if (!shown || !wanted() || document.hidden) { running = false; if (!wanted()) clear(); return; }
  requestAnimationFrame(step);
  if (now - last < 1000 / FPS - 2) return;
  last = now; const t0 = performance.now();
  const t = now / 1000, w = overlay.width, h = overlay.height, dpr = S.dpr || 1, dk = dark();
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = "source-over"; octx.clearRect(0, 0, w, h);
  if (waterMask) {                                                  // the still water: three tiles of crests drifting on, each fading in and out in turn
    tiles ??= [waveTile(7), waveTile(4242), waveTile(99991)].map((c) => octx.createPattern(c, "repeat"));
    const base = dk ? 0.45 : 0.8;
    tiles.forEach((pat, n) => {
      const ph = t / PERIOD + n / 3, life = ph % 1, gen = Math.floor(ph);     // (each life the tile laid elsewhere: no crest comes back where it was)
      const ox = (gen * 131 + n * 97) % TILE + DRIFT[0] * life * PERIOD, oy = (gen * 71 + n * 53) % TILE + DRIFT[1] * life * PERIOD;
      pat.setTransform(new DOMMatrix().scale(dpr).translate(ox, oy));
      octx.globalAlpha = base * Math.sin(Math.PI * life) ** 2; octx.fillStyle = pat; octx.fillRect(0, 0, w, h);
    });
    octx.globalAlpha = 1; octx.globalCompositeOperation = "destination-in"; octx.drawImage(waterMask, 0, 0, w, h);
    octx.globalCompositeOperation = "source-over";
  }
  if (rivers) {                                                     // the rivers: light dashes running down them
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalCompositeOperation = "source-over"; sctx.clearRect(0, 0, w, h);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0); sctx.lineCap = "round"; sctx.lineJoin = "round";
    for (const { p, width } of rivers) {                            // (soft, sparse, the big rivers a little brighter and faster)
      const dash = 2 + 2 * width, gap = 16 + 8 * width, a = 0.25 + 0.15 * width;
      sctx.strokeStyle = dk ? `rgba(190,225,255,${0.8 * a})` : `rgba(235,246,255,${a})`;
      sctx.lineWidth = width + 0.6; sctx.setLineDash([dash, gap]); sctx.lineDashOffset = -(t * (6 + 3 * width)) % (dash + gap);
      sctx.stroke(p);
    }
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalCompositeOperation = "destination-in"; sctx.drawImage(riverMask, 0, 0);
    octx.drawImage(scratch, 0, 0);
  }
  stepMs = 0.9 * stepMs + 0.1 * (performance.now() - t0);
}
function start() { if (!running && wanted() && (waterMask || rivers)) { running = true; last = 0; requestAnimationFrame(step); } }

canvas.addEventListener("drawn", (e) => {
  const d = e.detail;
  if (d.fast || d.bare || !d.water || !wanted()) { clear(); return; }
  setTimeout(() => build(d.water), 0);                               // (after the frame is on the screen)
});
document.querySelector('[data-layer="waves"]').addEventListener("change", () => { if (!wanted()) clear(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && shown) start(); });
export const waterState = () => ({ buildMs: Math.round(buildMs), stepMs: +stepMs.toFixed(2), shown, running, water: !!waterMask, rivers: rivers?.length ?? 0, wanted: wanted() });   // (for a look from the console)
