// textures.js -- THE LAND'S TEXTURES (2026-12-10): the geographical map's land kinds -- mountains, foothills, plateaus,
// deserts, plains, basins, valleys, deltas and wetlands, tundra, depressions -- filled with a pattern drawn here, not one
// colour: an old atlas's marks in a shade of the kind's colour (a range's chevrons, a desert's stipple and dunes, a plain's
// tufts of grass, a marsh's reeds). Still -- only the water moves (water.js). A plain script, not a module: the page loads
// it (map.html) and so does each painter (worker.js importScripts), and both make the same tiles -- the same marks from
// the same seed -- so a frame's chunks meet without a seam.
// A fill asks for one by its colour: "tex:KIND:#rrggbb" (view.js geoFill; the box "textured land" in the panel, or plain
// colours). The tile is fixed to the land, not the screen: `at` -- a point of the globe near the view's middle, projected
// (view.js F.tex) -- is where the tiles start, so the marks move with the map as it is dragged.
(function () {
  const N = 64;                                                    // (a tile's side, in CSS pixels)
  const BIG = 1.3;                                                 // (2026-12-11, the user's "not very visible, almost one colour": the marks
                                                                   //  drawn this much larger, darker and nearly opaque, their lines wider)
  const cache = new Map();
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const css = (c, a) => `rgba(${c.map(Math.round).join(",")},${a})`;
  const darker = (c, k) => c.map((v) => v * (1 - k));
  const lighter = (c, k) => c.map((v) => v + (255 - v) * k);
  function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  // a mark drawn again across the tile's edges it crosses (r: how far it reaches from its point)
  function wrapped(x, px, py, r, draw) {
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
      const X = px + dx, Y = py + dy;
      if (X + r * BIG < 0 || X - r * BIG > N || Y + r * BIG < 0 || Y - r * BIG > N) continue;
      x.save(); x.translate(X, Y); x.scale(BIG, BIG); draw(); x.restore();
    }
  }
  // points spread evenly but not in rows: a jittered grid of cols x rows, every other row moved half a cell
  function spread(rnd, cols, rows, jitter) {
    const out = [], cw = N / cols, rh = N / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
      out.push([(i + 0.5 + (j % 2) * 0.5) * cw + (rnd() - 0.5) * jitter * cw, (j + 0.5) * rh + (rnd() - 0.5) * jitter * rh]);
    return out;
  }
  const MARKS = {
    mountains(x, c, rnd) {                                         // chevrons, lit on their left side
      for (const [px, py] of spread(rnd, 4, 4, 0.5)) {
        const w = 4 + rnd() * 2.5, h = 3.5 + rnd() * 2.5;
        wrapped(x, px, py, 8, () => {
          x.beginPath(); x.moveTo(-w, h / 2); x.lineTo(0, -h / 2); x.lineTo(w, h / 2);
          x.strokeStyle = css(darker(c, 0.56), 0.95); x.lineWidth = 1.25; x.stroke();
          x.beginPath(); x.moveTo(-w + 1.2, h / 2); x.lineTo(0, -h / 2 + 1.4);
          x.strokeStyle = css(lighter(c, 0.60), 0.85); x.lineWidth = 1; x.stroke();
        });
      }
    },
    foothills(x, c, rnd) {                                         // low rounded humps
      for (const [px, py] of spread(rnd, 4, 4, 0.6)) {
        const r = 3 + rnd() * 1.5;
        wrapped(x, px, py, 6, () => { x.beginPath(); x.arc(0, r / 2, r, Math.PI * 1.1, Math.PI * 1.9); x.strokeStyle = css(darker(c, 0.45), 0.95); x.lineWidth = 1.12; x.stroke(); });
      }
    },
    plateau(x, c, rnd) {                                           // flat tops: short level strokes, staggered
      for (const [px, py] of spread(rnd, 4, 6, 0.25)) {
        const w = 3 + rnd() * 2.5;
        wrapped(x, px, py, 7, () => { x.beginPath(); x.moveTo(-w, 0); x.lineTo(w, 0); x.strokeStyle = css(darker(c, 0.40), 0.90); x.lineWidth = 1.12; x.stroke(); });
      }
    },
    desert(x, c, rnd) {                                            // stipple, and a few dunes' curves
      for (let k = 0; k < 70; k++) {
        const px = rnd() * N, py = rnd() * N, r = 0.35 + rnd() * 0.4;
        wrapped(x, px, py, 1, () => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = css(darker(c, 0.53), 0.85); x.fill(); });
      }
      for (const [px, py] of spread(rnd, 2, 3, 0.6)) {
        const w = 7 + rnd() * 5;
        wrapped(x, px, py, 13, () => {
          x.beginPath(); x.moveTo(-w, 1.5); x.quadraticCurveTo(-w / 3, -2.5, 0, 0); x.quadraticCurveTo(w / 3, 2.5, w, -1);
          x.strokeStyle = css(darker(c, 0.37), 0.85); x.lineWidth = 1.12; x.stroke();
        });
      }
    },
    plain(x, c, rnd) {                                             // tufts of grass: three short blades
      for (const [px, py] of spread(rnd, 4, 4, 0.7)) {
        wrapped(x, px, py, 4, () => {
          x.beginPath();
          for (const a of [-0.5, 0, 0.5]) { x.moveTo(a * 1.2, 0); x.lineTo(a * 3, -2.6 - (a ? 0 : 0.8)); }
          x.strokeStyle = css(darker(c, 0.50), 0.90); x.lineWidth = 0.94; x.stroke();
        });
      }
    },
    basin(x, c, rnd) {                                             // a sparse, even stipple
      for (const [px, py] of spread(rnd, 6, 6, 0.8))
        wrapped(x, px, py, 1, () => { x.beginPath(); x.arc(0, 0, 0.6, 0, 7); x.fillStyle = css(darker(c, 0.53), 0.85); x.fill(); });
    },
    valley(x, c, rnd) {                                            // small open vees
      for (const [px, py] of spread(rnd, 3, 4, 0.6)) {
        const w = 2.5 + rnd() * 1.5;
        wrapped(x, px, py, 4, () => { x.beginPath(); x.moveTo(-w, -1.5); x.lineTo(0, 1.5); x.lineTo(w, -1.5); x.strokeStyle = css(darker(c, 0.45), 0.85); x.lineWidth = 1; x.stroke(); });
      }
    },
    wetlands(x, c, rnd) {                                          // marsh: a level line, reeds over it
      for (const [px, py] of spread(rnd, 3, 4, 0.5)) {
        const w = 4 + rnd() * 2;
        wrapped(x, px, py, 7, () => {
          x.beginPath(); x.moveTo(-w, 0); x.lineTo(w, 0);
          for (const a of [-0.45, 0, 0.45]) { x.moveTo(a * w, 0); x.lineTo(a * w, -2.2 - (a ? 0 : 0.8)); }
          x.strokeStyle = css(darker(c, 0.53), 0.90); x.lineWidth = 1; x.stroke();
        });
      }
    },
    tundra(x, c, rnd) {                                            // small crosses, far apart
      for (const [px, py] of spread(rnd, 4, 4, 0.7))
        wrapped(x, px, py, 3, () => { x.beginPath(); x.moveTo(-1.6, 0); x.lineTo(1.6, 0); x.moveTo(0, -1.6); x.lineTo(0, 1.6); x.strokeStyle = css(darker(c, 0.45), 0.85); x.lineWidth = 0.88; x.stroke(); });
    },
    depression(x, c) {                                             // fine level hatching, every other line broken
      x.strokeStyle = css(darker(c, 0.34), 0.75); x.lineWidth = 0.88;
      for (let y = 4; y < N; y += 8) { x.beginPath(); for (let s = (y / 8) % 2 ? 0 : 6; s < N; s += 12) { x.moveTo(s, y); x.lineTo(s + 8, y); } x.stroke(); }
    },
  };
  const SAME = { lowland: "plain", gorge: "valley", delta: "wetlands" };
  const SEED = { mountains: 11, foothills: 23, plateau: 37, desert: 41, plain: 53, basin: 67, valley: 71, wetlands: 83, tundra: 97, depression: 101 };
  function tile(kind, hex, dpr) {
    const k = SAME[kind] || kind, s = Math.max(1, Math.round(N * dpr));
    const cv = new OffscreenCanvas(s, s), x = cv.getContext("2d");
    x.scale(s / N, s / N); x.fillStyle = hex; x.fillRect(0, 0, N, N);
    if (MARKS[k]) { x.lineCap = "round"; x.lineJoin = "round"; MARKS[k](x, rgb(hex), seeded(SEED[k] * 7919)); }
    return cv;
  }
  // a fill's style for "tex:KIND:#rrggbb" (anything else as it is); at: { x, y, dpr } -- where the tiles start
  function fill(ctx, color, at) {
    if (!color.startsWith("tex:")) return null;
    const [, kind, hex] = color.split(":"), dpr = at?.dpr || 1, key = `${color}@${dpr}`;
    let p = cache.get(key);
    if (!p) { p = ctx.createPattern(tile(kind, hex, dpr), "repeat"); cache.set(key, p); }
    const ox = at ? ((at.x % N) + N) % N : 0, oy = at ? ((at.y % N) + N) % N : 0;
    p.setTransform(new DOMMatrix().translate(ox, oy).scale(1 / dpr));   // (the canvas's own scale is the dpr already)
    return p;
  }
  self.MapTextures = { fill, N, kinds: Object.keys(MARKS).concat(Object.keys(SAME)) };
})();
