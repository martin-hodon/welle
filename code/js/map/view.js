// view.js -- the frame: which copy of a layer to draw from, the R-trees and what of the globe is in view, drawMap
// (split out of map.html's one script, 2026-11-09: split.js in the session's scratchpad; the names are the script's own)
import { S } from "./state.js";
import { palette, tone, geoColour, plainWater, regionShades, shade, GEO, mode, densityColour, bioLayer, rankLanguages, bioColour, OTHER_LANG } from "./style.js";
import { $, canvas, ctx, css, trees, points, on, HOW, dark } from "./state.js";
import { COPIES, RING, POLY, geoAt, trace, traceAll, traceArcs, Map0, coastAt, B0, syncProj, viewNow } from "./geom.js";
import { W, painter, projParams, treeOfRows, treeOfPoints, queryTree } from "./wasm.js";
import { rowsOf, rowCosts } from "./geom.js";
import { histOn, histLines, pxKm } from "./history.js";
import { glyph, MONUMENT, MONUMENT_INK, NATURE, PEAK_SNOW, VOLCANO_GLOW, peakKind, MINE, mineGroup, BRIDGE, BRIDGE_INK, ANCHOR, PORT_INK } from "./glyphs.js";
import { bioLabels, histLabels, unitLabels, areaLabels, cityDots, cityLabels, setsShown, setAreas, setDots, setLabels, setAreaNames, pointLabels, riverLabels, shown, LINE_TIERS, ROAD_TIERS, visible } from "./labels.js";
import { loads, wanted } from "./data.js";
import { groupsOn, drawGroups, game, bareGame, drawBare } from "./groups.js";
import { drawWars } from "./wars.js";
import { drawVoyages } from "./voyages.js";
import { drawCurrents, currentLabels } from "./currents.js";
import { rankMap, rampColour } from "./ranks.js";
import { SHAPES, whereGeom, outline, keepGameBase, gameLabels, drawGame } from "./game.js";
import { drawPlates, plateLabels } from "./plates.js";
import { cityShown, clipOut, cityAreas, cityLines, cityStations, cityNames } from "./city.js";
import { redraw } from "./data.js";
import { drawScale, showCopy } from "./scale.js";
import { drawSlices, drawZoneUnits, zoneLabels, Z as ZN } from "./zones.js";
import { drawParks, parkNames, PARK_ZOOM } from "./parks.js";

export function pick(moving = false) {
  let i = 0;
  while (i + 1 < COPIES.length && COPIES[i + 1].km <= (moving ? 2.5 : 1.25) * pxKm()) i++;
  return i;
}
// ---- the R-trees: every piece by its box (a piece over the antimeridian by two) ---------------------------------
// (from the points: an edge's bulge over a straight line is within the view's margin; a ring all the way round the
//  globe has the pole in it)
export function tree(feats) {
  if (W && feats.length) {                                          // (in the module, when it has the rows: a list of one object, in its order)
    const o = feats[0].o, g = geoAt(o, 0);
    if (g.wid && feats.length <= o.n && feats.every((f, i) => f.o === o && f.i === i)) return treeOfRows(g, feats.length);
  }
  const items = [];
  feats.forEach((f, i) => {
    const g = geoAt(f.o, 0), T = g.T, xy = T?.xy;
    let w = 999, s = 999, e = -999, n = -999;
    for (let j = g.start[f.i], end = g.start[f.i + 1]; j < end; j++) {
      const a = g.refs[j];
      if (a === RING) { if (f.o.kind !== "polygon") { items.push({ minX: w, minY: s, maxX: e, maxY: n, i }); w = s = 999; e = n = -999; } continue; }
      if (a === POLY) { if (e - w >= 359) { if (s + n > 0) n = 90; else s = -90; } items.push({ minX: w, minY: s, maxX: e, maxY: n, i }); w = s = 999; e = n = -999; continue; }
      const r = a < 0 ? ~a : a;
      for (let k = 2 * T.at[r], x = 2 * T.at[r + 1]; k < x; k += 2) { const u = xy[k], v = xy[k + 1]; if (u < w) w = u; if (u > e) e = u; if (v < s) s = v; if (v > n) n = v; }
    }
  });
  const t = new RBush(); t.load(items); return t;
}
export function pointTree(set) {
  if (W && set) return treeOfPoints(set.features.flatMap((f) => f.geometry.coordinates));
  const t = new RBush();
  if (set) t.load(set.features.map((f, i) => { const [x, y] = f.geometry.coordinates; return { minX: x, minY: y, maxX: x, maxY: y, i }; }));
  return t;
}
export function query(t, boxes) {
  if (!t) return [];                                                // (a layer still loading: nothing of it yet)
  if (t.wid) return queryTree(t, boxes);
  const s = new Set();
  for (const [w, so, e, n] of boxes) for (const it of t.search({ minX: w, minY: so, maxX: e, maxY: n })) s.add(it.i);
  return [...s].sort((a, b) => a - b);
}
// what of the globe is in view, as longitude/latitude boxes (the screen sampled on a grid and turned back)
export function viewBoxes() {
  const lon = [], lat = [], nx = 24, ny = 16;
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const x = i * S.W / nx, y = j * S.H / ny, p = S.proj.invert([x, y]);
    if (!p || !isFinite(p[0]) || !isFinite(p[1]) || !visible(p)) continue;
    const q = S.proj(p);
    if (!q || Math.hypot(q[0] - x, q[1] - y) > 2) continue;
    lon.push(p[0]); lat.push(p[1]);
  }
  if (lon.length < 4) return [[-180, -90, 180, 90]];
  const pad = Math.max(1, 30 * pxKm() / 111);
  let s = Math.max(-90, Math.min(...lat) - pad), n = Math.min(90, Math.max(...lat) + pad);
  let full = false;
  for (const pole of [90, -90]) {                                   // (a pole in view: all longitudes)
    const q = S.proj([0, pole]);
    if (q && visible([0, pole]) && q[0] >= 0 && q[0] <= S.W && q[1] >= 0 && q[1] <= S.H) { full = true; if (pole > 0) n = 90; else s = -90; }
  }
  lon.sort((a, b) => a - b);
  let gap = lon[0] + 360 - lon[lon.length - 1], at = lon.length - 1;           // (the widest stretch of longitude not seen)
  for (let i = 1; i < lon.length; i++) if (lon[i] - lon[i - 1] > gap) { gap = lon[i] - lon[i - 1]; at = i - 1; }
  if (full || gap < 3 * pad) return [[-180, s, 180, n]];
  const w = lon[(at + 1) % lon.length] - pad, e = lon[at] + pad;
  if (w <= e && w >= -180 && e <= 180) return [[w, s, e, n]];
  const W0 = ((w + 540) % 360) - 180, E0 = ((e + 540) % 360) - 180;
  return W0 <= E0 ? [[W0, s, E0, n]] : [[W0, s, 180, n], [-180, s, E0, n]];
}
// ---- drawing -------------------------------------------------------------------------------------------------------
export const draw = (fast = false) => drawMap(fast);
canvas.addEventListener("painters-lost", () => draw());            // (wasm.js: the workers gone, the map drawn here instead)
// THE FRAME: drawMap writes down what is to be painted, in order -- fills and strokes of rows (ops), and steps drawn here
// (main: the sphere, a selection, a clip) -- then the painters (paint.js) paint the ops in parallel and the bitmaps are
// stacked, or, with no painters, the ops are run here one after the other; the labels and the points come on top
// (after). The one-thread way and the painted way give the same pixels.
// (a nesting level's shade -- style.js SHADES steps: the whole as it is, a part darker, a part of a part lighter again)
const DEPTH_SHADE = [0, 3, 2, 3, 2];
let depthsOf = null, depths = null;
function areaDepths(A) {                                            // each area's depth in its `part_of` chain, by name
  if (depthsOf === A) return depths;
  const named = new Map(A.map((f) => [f.properties.name, f.properties.part_of]));
  depths = A.map((f) => { let d = 0, n = f.properties.part_of; const seen = new Set(); while (n && !seen.has(n) && d < 6) { seen.add(n); d++; n = named.get(n); } return d; });
  depthsOf = A; return depths;
}
// THE LAND'S TEXTURES (code/js/map/textures.js): on, unless the panel's choice is plain colours; their tiles start at a point of
// the globe near the view's middle (on a grid of 20 degrees / zoom), projected -- so as the map is dragged the marks go
// with the land, and jump a tile's fraction only when that point changes
// (2026-12-11, the user's: a zooming map's land in plain colours -- the tiles keep their size on the screen while the land grows,
//  so they jumped at every step; a dragged map keeps them, they go with it)
export const textured = () => $("fills")?.value !== "plain";
function texAnchor() {
  const c = S.proj.invert?.([S.W / 2, S.H / 2]), step = Math.max(0.05, 20 / S.zoom);
  const p = c && isFinite(c[0]) ? S.proj([Math.round(c[0] / step) * step, Math.round(c[1] / step) * step]) : null;
  return { x: p ? p[0] : 0, y: p ? p[1] : 0, dpr: S.dpr || 1 };
}
// the colour of the water an island lies in, on the geographical map: the deepest sea area round its label (a sea has no
// holes for its islands), as geoFill paints it -- kept on the island for the frames after (FOCUS hides it so)
function islandWater(L, i, dep) {
  const f = L.land[i], key = dark() ? "waterDark" : "waterLight";
  if (f[key]) return f[key];
  const ll = f.properties.label || d3.geoCentroid(f);
  let best = -1, c = css("--sea");
  for (const j of query(trees.areas, [[ll[0], ll[1], ll[0], ll[1]]])) {
    const p = L.areas[j].properties;
    if (p.mask === "water" && GEO[p.kind] && dep[j] > best && d3.geoContains(L.areas[j], ll)) { best = dep[j]; c = geoColour(p.kind); }
  }
  return (f[key] = c);
}
// FOCUS: is this piece of land an island left out of islands.main.csv? A named island by its own row; a piece of no name
// (Borneo's land: its name is a row of the areas -- "areas 775") kept when a point inside it lies in an island that is in
// the main file -- worked out once, kept on the piece
function landOut(L, i) {
  const f = L.land[i], p = f.properties;
  if (!p.unfocused) return false;
  if (p.name) return true;
  if (f.focusKeep === undefined) {
    const ll = inside(f);
    f.focusKeep = !!ll && query(trees.areas, [[ll[0], ll[1], ll[0], ll[1]]]).some((j) => { const q = L.areas[j].properties;
      return q.kind === "island" && !q.unfocused && d3.geoContains(L.areas[j], ll); });
  }
  return !f.focusKeep;
}
// a point inside a piece of land: its centroid, else the middle of a chord across its outer ring that lies inside
function inside(f) {
  const c = d3.geoCentroid(f);
  if (d3.geoContains(f, c)) return c;
  const g = f.geometry, ring = g && (g.type === "Polygon" ? g.coordinates[0] : g.type === "MultiPolygon" ? g.coordinates[0][0] : null);
  if (!ring || ring.length < 4) return null;
  const n = ring.length - 1;
  for (let k = 0; k < n; k += Math.max(1, n >> 4)) for (const d of [n >> 1, n >> 2, n >> 3]) {
    const a = ring[k], b = ring[(k + d) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (d3.geoContains(f, m)) return m;
  }
  return null;
}
const FOCUSED = new Set(["rivers", "lakes", "land", "areas"]);   // (the shapes the F key hides when their list's main file leaves them out: an island is land and an area)
export function drawMap(fast) {
  const t0 = performance.now();
  if (S.proj) { syncProj(); drawScale(); }
  document.body.classList.toggle("bare", bareGame());
  const lv = S.src ? pick(fast) : 0;
  if (S.src && bareGame()) {                                     // (drawn at once, here: told as a frame -- ui.js's pinch steps wait on it)
    ctx.clearRect(0, 0, S.W, S.H); ctx.lineJoin = "miter"; const r = drawBare(lv);
    canvas.dispatchEvent(new CustomEvent("drawn", { detail: { ms: performance.now() - t0, zoom: S.zoom, fast, bare: true } })); return r;
  }
  const F = { fast, lv, t0, ops: [], proj: projParams, W: S.W, H: S.H, dpr: S.dpr, done: compose, water: { ink: [css("--sea")], rivers: null } };   // (water: what water.js moves)
  F.tex = texAnchor();                                              // (where the land's textures start: fixed to the globe)
  F.curved = !fast;                                                 // (2026-12-11: the lines a little curved, the map at rest -- curves.js)
  const main = (fn) => F.ops.push({ main: fn });
  const paint = (feats, ids, fill, color, width) => {
    if (!ids.length) return;
    F.ops.push({ feats, ids, lv, fill, color, width, alpha: ctx.globalAlpha, dash: ctx.getLineDash(), tex: F.tex });
  };
  const stroke = (feats, ids, color, width) => paint(feats, ids, false, color, width);
  const fillAll = (feats, ids, color) => paint(feats, ids, true, color, 0);
  const only = S.src && game.open && game.where?.kind === "country" ? whereGeom(lv) : null;   // (a country's game: that country alone, no globe round it)
  if (only) main(() => { ctx.save(); ctx.beginPath(); outline(only, lv); ctx.clip(); });
  main(() => { ctx.beginPath(); S.path({ type: "Sphere" }); ctx.fillStyle = css("--sea"); ctx.fill(); });
  if (!S.src) return compose(F);
  const L = Map0, boxes = viewBoxes(), dk = dark();
  const v = (k) => { const ids = query(trees[k], boxes); return S.focus && FOCUSED.has(k) ? ids.filter((i) => !(k === "land" ? landOut(L, i) : L[k][i].properties.unfocused)) : ids; };   // (FOCUS: a river, a lake, an island not in its list's main file not drawn -- data.js outOfFocus)
  // FOCUS: an island not in islands.main.csv not drawn at all -- cut out of everything (its country's and state's fill, borders,
  // roads, a range over it) up to the names: the canvas clipped to the world less those islands (2026-12-18, the user:
  // "islands - skip them even as part of country's shape"); their coast's rim painted over as the water after
  const hid = S.focus && on("land") ? query(trees.land, boxes).filter((i) => landOut(L, i) && L.land[i].has(lv)) : [];
  if (hid.length) main(() => { ctx.save(); ctx.beginPath(); ctx.rect(-2, -2, S.W + 4, S.H + 4); traceAll(L.land, hid, lv); ctx.clip("evenodd"); });
  const m = mode(), geo = m === "geographical", political = m === "political", rk = rankMap(), tz = m === "timezones" && !rk;
  const themed = (m === "language" || m === "density") && !rk;     // (a ranking shown: its colours the only ones)
  const rankFill = (alpha) => {                                    // (ranks.js: what the list ranks, in its shades)
    ctx.globalAlpha = alpha;
    for (const part of [...(rk.more || []).filter((m) => m.layer === "countries"), rk, ...(rk.more || []).filter((m) => m.layer !== "countries")]) {   // (a country whole under the states)
      const F = L[part.layer], seen = new Set(v(part.layer));      // (the largest first: a gulf over its sea)
      for (let s = 6; s >= 0; s--) fillAll(F, part.by[s].filter((i) => seen.has(i) && F[i].has(lv)), rampColour(s));
    }
    ctx.globalAlpha = 1;
  };
  const themeFill = (name) => {                                     // countries, then the states over them, by language or density
    const F = L[name], by = {};
    if (m === "language" && !Object.keys(S.langColour).length) rankLanguages();
    for (const i of v(name)) {
      const p = F[i].properties; if (!F[i].has(lv)) continue;
      const c = m === "language" ? (p.language ? tone(S.langColour[p.language] || OTHER_LANG) : null) : (p.density != null ? tone(densityColour(p.density), true) : null);
      if (c) (by[c] ??= []).push(i);
    }
    for (const c in by) fillAll(F, by[c], c);
  };
  const geoFill = (mask) => {                                      // the areas of one side of the coast, by kind, the bigger first
    // (a range's parts -- GMBA's sub-ranges, PARTS -- inside it: drawn after it, a shade off its colour by depth, outlined,
    //  so the Western Carpathians show within the Carpathians and the Tatras within them)
    const by = {}, dep = areaDepths(L.areas), lines = {};
    for (const i of v("areas")) { const p = L.areas[i].properties; if (p.mask === mask && GEO[p.kind] && !(mask === "water" && plainWater(p.kind)) && L.areas[i].has(lv)) (by[`${dep[i]}|${p.kind}`] ??= []).push(i); }
    const top = (k) => k === "mountains" ? 2 : k === "foothills" ? 1 : 0;   // (the ranges over the plateaus and plains they rise from)
    const rk = (ids) => Math.min(...ids.map((i) => L.areas[i].properties.rank ?? 9));
    const order = Object.keys(by).map((k) => [k, +k.split("|")[0], k.split("|")[1]])
      .sort((a, b) => a[1] - b[1] || top(a[2]) - top(b[2]) || rk(by[a[0]]) - rk(by[b[0]]));
    for (const [k, d, kind] of order) {
      const ids = by[k].sort((i, j) => (L.areas[i].properties.rank ?? 9) - (L.areas[j].properties.rank ?? 9));
      const c = mask === "water" ? geoColour(kind) : shade(geoColour(kind), DEPTH_SHADE[Math.min(d, DEPTH_SHADE.length - 1)]);   // (the water one blue: 2026-12-17)
      fillAll(L.areas, ids, mask === "land" && textured() && !(fast && !S.drag) ? `tex:${kind}:${c}` : c);   // (the land's kinds textured: textures.js)
      if (mask === "water") F.water.ink.push(c);                     // (a sea's own colour: water too)
      if (d > 0 && mask === "land") (lines[shade(geoColour(kind), 5)] ??= []).push(...ids);   // (a sea's parts: no outline either -- one water)
    }
    for (const c in lines) stroke(L.areas, lines[c], c, 0.6);
  };
  if (geo && on("areas")) geoFill("water");
  if (rk?.mask === "water") rankFill(dk ? 0.85 : 1);
  if (S.sel && S.sel.cat === "area" && S.sel.mask === "water") main(() => highlight(S.sel, lv));   // (a sea under the land: it has no holes for its islands)
  if (tz) main(() => drawSlices(ctx, S.path));                      // (the time zones' map: the sea in the hours' slices -- zones.js)
  if (on("land")) fillAll(L.land, v("land"), geo || m === "language" ? tone(OTHER_LANG) : css("--land"));   // (2026-12-11: the land of no kind or language one soft sand-grey, geographical and language maps alike)
  const pal = groupsOn("countries") || rk ? null : palette();   // (countries put into groups: only the groups coloured)
  const B = m === "bio" && S.src.bio ? B0 : null, bl = bioLayer();
  if (B) {                                                          // (the land by realm, biome or ecoregion; paler under groups)
    const by = {}; for (const i of v(bl)) { const f = B[bl][i]; if (f.has(lv)) (by[bioColour(f.properties)] ??= []).push(i); }
    ctx.globalAlpha = groupsOn(bl) ? 0.35 : 1; for (const c in by) fillAll(B[bl], by[c], c); ctx.globalAlpha = 1;
  }
  const Hl = m === "history" && S.src.hist ? histLines(lv) : null;
  if (Hl) {                                                         // (the day's country-periods; a dependency paler, in its ruler's colour)
    const now = histOn(), hp = palette(), by = {};
    for (const i of v("hregions")) { const pi = now.of[i]; if (pi < 0 || !S.H0.regions[i].has(lv)) continue; const p = S.H0.periods[pi];
      (by[`${now.colour.get(p.state) % hp.length}|${p.status === "culture" ? 2 : p.owner != null ? 1 : 0}`] ??= []).push(i); }
    for (const k in by) { const [c, dep] = k.split("|"); ctx.globalAlpha = [1, 0.55, 0.3][dep]; fillAll(S.H0.regions, by[k], hp[c]); }
    ctx.globalAlpha = 1;
  }
  if (political && on("countries") && pal) { const by = {}; for (const i of v("countries")) { const f = L.countries[i]; if (f.has(lv)) (by[f.properties.color % pal.length] ??= []).push(i); }
    for (const c in by) fillAll(L.countries, by[c], pal[c]);
    if (on("regions")) {                                            // (the states over them, in shades of their country's colour)
      const R = L.regions, sh = regionShades(), cls = new Map(L.countries.map((f) => [f.properties.iso, f.properties.color])), rby = {};
      for (const i of v("regions")) { const f = R[i], c = cls.get(f.properties.country); if (c != null && f.has(lv)) (rby[shade(pal[c % pal.length], sh[i])] ??= []).push(i); }
      for (const c in rby) fillAll(R, rby[c], c);
    } }
  if (themed) { themeFill("countries"); if (on("regions")) themeFill("regions"); }
  if (tz && ZN.ready) drawZoneUnits(L, v, fillAll, lv);              // (the land in its zone's colour, a half hour striped)
  if (rk?.unit) rankFill(dk ? 0.9 : 1);
  if (geo && on("areas")) geoFill("land");
  if (rk?.mask === "land") rankFill(0.85);
  drawGroups(L, B, v, fillAll);
  if (S.sel && S.sel.mask === "land") main(() => highlight(S.sel, lv));
  const lc = geo && on("areas") ? geoColour("lake") : css("--sea");
  if (on("land")) { F.water.ink.push(lc); fillAll(L.lakes, v("lakes"), lc);   // (a lake as blue as the seas: on the geographical map theirs)
    const c = coastAt(lv); stroke(c.lines, query(c.tree, boxes), css("--line"), 0.6); }
  // (a city's detail map, zoomed in close on it -- city.js: not in a game, nor on the historical or biogeographic map)
  const C = on("citymaps") && !game.open && m !== "history" && m !== "bio" && !rk ? cityShown(fast, redraw) : null;
  if (C) cityAreas(C, boxes, fillAll, stroke, fast);
  // (the national parks as areas, with the monuments: those more than a few pixels across -- parks.js)
  if (on("monuments") && S.zoom >= PARK_ZOOM && !loads.parks && !fast) wanted();   // (their file: once one could be drawn, the map at rest)
  const bigParks = on("monuments") && L.parks.length && !game.open && !C ? drawParks(v, fillAll, stroke, lv) : new Set();
  if (S.sel && S.sel.mask !== "land" && !(S.sel.cat === "area" && S.sel.mask === "water")) main(() => highlight(S.sel, lv));
  if (B) {                                                          // (the outlines of the level shown, and the realms' over them)
    if (bl !== "realms") stroke(B[bl], v(bl), dk ? "#00000088" : "#ffffffaa", bl === "ecoregions" ? 0.5 : 0.7);
    stroke(B.realms, v("realms"), dk ? "#e8e8e8aa" : "#4a4a4aaa", 1.1);
  }
  if (Hl) {                                                         // (the day's land borders: an approximate one blurred -- wide and faint
    const ink = dk ? "#b9c2cb" : "#55606b";                   // under a thin line --, one to land no state held dashed)
    const arcs = (lists, color, width) => { const all = Int32Array.from(lists.flat()); if (all.length) F.ops.push({ T: Hl.T, arcs: all, fill: false, color, width, alpha: ctx.globalAlpha, dash: ctx.getLineDash() }); };
    ctx.globalAlpha = 0.18; arcs([Hl.rough, Hl.roughOpen], ink, 4); ctx.globalAlpha = 0.6; arcs([Hl.rough], ink, 0.6); ctx.globalAlpha = 1;
    arcs([Hl.fixed], ink, 0.8);
    ctx.globalAlpha = 0.7; arcs([Hl.partly], ink, 0.7); ctx.globalAlpha = 1;
    ctx.setLineDash([3, 3]); arcs([Hl.open], ink, 0.6); ctx.setLineDash([]);
    if (on("regions") && !fast) arcs([Hl.inner], dk ? "#6a7580" : "#a8b0b8", 0.4);   // (a province's border within its state: as a modern state's)
  }
  if (on("grid") && !game.open) main(() => grid(dk));                // (the latitudes and longitudes: 2026-12-12)
  const gu = game.open && game.units && SHAPES.has(game.style) ? game.units.layer : null;   // (a countries' game: their borders, whatever the layers)
  if (((political || themed || tz) && on("regions") && !fast) || gu === "regions" || rk?.layer === "regions") stroke(L.rb, v("rb"), dk ? "#6a7580" : "#a8b0b8", 0.4);
  if (((political || themed || tz) && on("countries")) || gu || rk?.unit) stroke(L.cb, v("cb"), dk ? "#b9c2cb" : "#55606b", 0.8);
  // (BORDERS AS LINES -- 2026-12-12, the user: "political borders as a line-type option where it only draws lines,
  //  different styles for national vs subnational, to see a border on a non-political map": on the geographical,
  //  biogeographical, language and density maps the two boxes draw them as an atlas does -- a country's border a
  //  dash-dot line on a pale casing, a state's a thin dashed one, from a large country's size on)
  if (!(political || themed || tz || Hl || gu || rk?.unit || C)) {
    const ink = dk ? "#d6b8e6" : "#6b3a7a";
    if (on("regions") && !fast && S.zoom >= 3) { ctx.setLineDash([3, 2.5]); ctx.globalAlpha = 0.75; stroke(L.rb, v("rb"), ink, 0.55); ctx.globalAlpha = 1; ctx.setLineDash([]); }
    if (on("countries")) {
      ctx.globalAlpha = dk ? 0.35 : 0.5; stroke(L.cb, v("cb"), dk ? "#000" : "#fff", 3); ctx.globalAlpha = 1;
      if (!fast) ctx.setLineDash([7, 2.5, 1.5, 2.5]); stroke(L.cb, v("cb"), ink, 1.1); ctx.setLineDash([]);
    }
  }
  // (the map's own rivers, roads, railways: not in the city's window -- clipped out; and not at all while the map moves
  //  over a city, which keeps its frames to the painters' chunks: a clip is a main-thread step, a cut between chunks)
  const nets = !(C && fast);
  if (C && nets) main(() => clipOut(C));
  // (the CITIES' circles under the rivers, roads, railways and every point's icon, so those lie on them -- 2026-12-11, the
  //  user: "draw cities before other points of interest or bridges, roads etc. so those can get on top of them"; their names
  //  later, with the others')
  if (on("cities") && S.src.cities && !game.open) main(() => { const { near, sets } = citiesShown(boxes, C); setAreas(); setDots(sets); cityDots(near, political, fast ? null : cityLand(lv, on("land") ? v("lakes") : [], lc)); });
  // (2026-12-17: a big city's circle clipped to its state -- each state traced whole and every lake in view again, a
  //  state at a time -- took ~90 of a moving frame's ~140 ms over Europe; moving, the circles are drawn whole, and clipped
  //  in the frame at rest)
  if (on("rivers") && L.rivers.length) {                           // (rivers even in a moving frame over a city, unclipped: thin, cheap, and
                                                                  //  a river that vanished while the map moved looked broken -- 2026-11-22)
    const min = S.zoom < 1.5 ? 600 : S.zoom < 3 ? 250 : S.zoom < 6 ? 100 : 0;    // (the long rivers first, the rest closer in)
    // (three LEVELS, three widths -- code/tools/map/riverlevels.py: 1 the great rivers into the sea, over 2,000 km; 2 over 500 km into
    //  the sea or a great river's longest tributaries; 3 the rest. Levels 1 and 2 at every zoom, the rest by length)
    const ids = v("rivers"), lvl = (i) => L.rivers[i].properties.lvl || 3, col = dk ? "#4d86b3" : "#5b95c7";
    const sets = [[ids.filter((i) => lvl(i) === 3 && (L.rivers[i].properties.show_km || L.rivers[i].properties.river_km || 0) >= min), 0.7],   // (show_km: a river carrying a longer one's water on -- code/tools/map/riverlevels.py)
                  [ids.filter((i) => lvl(i) === 2), 1.25], [ids.filter((i) => lvl(i) === 1), 2]];
    for (const [s, w] of sets) stroke(L.rivers, s, col, w);
    if (!C && !rk?.lines) F.water.rivers = { lv, sets };            // (their flow: water.js -- not over a city's own map)
  }
  if (rk?.lines) { const seen = new Set(v("rivers")); rk.by.forEach((ids, s) => stroke(L.rivers, ids.filter((i) => seen.has(i)), rampColour(s), 1.2 + 0.45 * s)); }
  // the main lines by tier (LINE_TIERS): none from afar, the main roads first, the rest closer in; a railway dashed, a pipeline dotted
  const tiered = (feats, ids) => ids.filter((i) => S.zoom >= LINE_TIERS[(feats[i].properties.tier || 3) - 1]);
  const lw = Math.min(1, 0.35 + 0.2 * Math.log2(S.zoom + 1));      // (thinner the farther out: a continent's roads are many)
  const G = game.open;                                            // (the game: no names but the cities named, nothing to go by but the map)
  if (nets && on("pipelines") && L.pipelines.length && !G) { ctx.setLineDash([1.5, 2.5]); stroke(L.pipelines, tiered(L.pipelines, v("pipelines")), dk ? "#b58b5a" : "#8a5a2b", lw); ctx.setLineDash([]); }
  if (nets && on("railways") && L.railways.length && !G) { ctx.setLineDash([4, 2]); stroke(L.railways, tiered(L.railways, v("railways")), dk ? "#c8ccd2" : "#4a4f57", 0.9 * lw); ctx.setLineDash([]); }
  if (on("motorways") && S.zoom >= ROAD_TIERS[0] && !loads.roads && !fast) wanted();   // (their file: only once they would be drawn -- and the map at rest: read mid-pinch it held the frames up for seconds)
  if (nets && on("motorways") && L.roads.length && !G) stroke(L.roads, v("roads").filter((i) => S.zoom >= ROAD_TIERS[L.roads[i].properties.tier - 1]), dk ? "#c9b45c" : "#b48c0a", 0.7 * lw);   // (under the motorways, thinner and yellow)
  if (nets && on("motorways") && L.motorways.length && !G) stroke(L.motorways, tiered(L.motorways, v("motorways")), dk ? "#e0914a" : "#d9731f", 1.1 * lw);
  if (C) { if (nets) main(() => ctx.restore()); cityLines(C, boxes, stroke, fast); }
  if (on("currents") && !G) main(() => drawCurrents(S.sel?.cat === "current" ? S.sel.current : null));   // (the ocean currents: currents.js)
  if (on("plates") && !G) main(drawPlates);                        // (the tectonic plates' boundaries: over the lines, under a chosen one)
  if (S.sel && (S.sel.cat === "river" || S.sel.cat === "line")) main(() => {
    if (S.sel.lakeGeom) { ctx.beginPath(); pathOf(S.sel.lakeGeom, S.sel.lakeFeats, lv); ctx.globalAlpha = 0.35; ctx.fillStyle = css("--hi"); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = css("--hi"); ctx.lineWidth = 1.5; ctx.stroke(); }   // (its lakes)
    ctx.beginPath(); pathOf(S.sel.geom, S.sel.feats, lv); ctx.strokeStyle = css("--hi"); ctx.lineWidth = 2.5; ctx.stroke(); });
  if (hid.length) {                                                  // (the clip let go; the coast's half stroke outside it painted over
    main(() => ctx.restore());                                       //  as the water round the island)
    const dep = geo && on("areas") ? areaDepths(L.areas) : null, by = {};
    for (const i of hid) (by[dep ? islandWater(L, i, dep) : css("--sea")] ??= []).push(i);
    for (const c in by) { fillAll(L.land, by[c], c); stroke(L.land, by[c], c, 1.5); }
  }
  if (only) main(() => ctx.restore());
  F.after = () => {
  if (G && !fast) keepGameBase();                                // (the map under the game: a guess repaints only what lies on it)
  if (G) drawGame(fast);
  // (a moving map keeps its icons; its names too while it is dragged -- not while it zooms, where they would be laid out anew
  //  at every step; the labels cost a few ms of the frame, less than the painters leave the thread idle for)
  const names = !fast || !!S.drag;
  const placed = [];                                            // (labels placed so far: a label that would overlap one is left out)
  ctx.lineJoin = "round";                                       // (a name's halo: pointed, it runs out in spikes at an M, a W)
  if (G) { if (names) gameLabels(placed); return; }
  if (names && B) bioLabels(placed);
  if (names && Hl) histLabels(placed);
  if (names && (political || themed || tz) && on("countries")) unitLabels(placed, !!C);   // (in a city map no state's name: "London", "Community of Madrid" on its districts')
  if (names && on("plates")) plateLabels(placed);                 // (the plates' names before the seas': with their layer on, they are what is looked at)
  if (names && on("currents")) currentLabels(placed);              // (the currents' names, before the seas')
  if (names && tz) zoneLabels(placed);                             // ("UTC+1" in the sea's slices, before the seas' names)
  if (names && on("areas")) areaLabels(placed, geo);
  if (rk?.dots) {                                               // (cities, peaks ranked: a dot each, the first on top)
    ctx.strokeStyle = dk ? "#000a" : "#fffc"; ctx.lineWidth = 0.8;
    for (const d of rk.dots) { if (!visible(d.at)) continue; const [x, y] = S.proj(d.at); ctx.fillStyle = rampColour(d.shade); ctx.beginPath();
      if (rk.peaks) { ctx.moveTo(x, y - 1.3 * d.r); ctx.lineTo(x + 1.1 * d.r, y + 0.7 * d.r); ctx.lineTo(x - 1.1 * d.r, y + 0.7 * d.r); ctx.closePath(); } else ctx.arc(x, y, d.r, 0, 7);
      ctx.fill(); ctx.stroke(); }
  }
  if (on("cities") && S.src.cities && names) {                    // (their circles under the lines: drawn before them, below)
    const { near, sets } = citiesShown(boxes, C);
    setLabels(placed, sets); cityLabels(placed, near); setAreaNames(placed);
  }
  if (names && on("rivers") && L.rivers.length && !C) riverLabels(placed, L.rivers, v("rivers"), lv);   // (a city's: its own waterways')
  if (C) cityStations(C);
  iconLayers(boxes, names ? placed : null, dk, C, bigParks);
  if (names) parkNames(placed, bigParks);
  if (C && names) cityNames(C, placed, boxes);
  if (Hl && on("events") && S.src.events && S.war == null) drawWars(dk);   // (the moves between the day's battles, under them)
  if (Hl && on("events") && S.src.events) {                          // (the day's events: the best known first, more the closer in)
    const F = S.src.events.features;
    ctx.fillStyle = dk ? "#ff7a8a" : "#b0124a"; ctx.strokeStyle = dk ? "#000" : "#fff"; ctx.lineWidth = 1;
    for (const i of query(points.events, boxes)) {
      if (!shown("events", i) || !visible(F[i].geometry.coordinates)) continue;
      const [x, y] = S.proj(F[i].geometry.coordinates);
      ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 3.5, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 3.5, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (Hl && on("events") && S.src.events && S.war != null) drawWars(dk);   // (a war chosen: whole, over the day's events)
  if (Hl && (on("voyages") || S.voyage != null)) drawVoyages(dk, placed);   // (the voyages of discovery under way on the day, or the one chosen whole)
  if (names && S.sel) mark(S.sel);
  };
  if (painter) { F.ops = F.ops.flatMap(forPainters); F.view = viewNow(); painter.paint(F); } else compose(F);
}
// a mine's colour by what it yields (data/map/mines.csv: code/tools/map/mines.py)
export const MINE_COLOURS = { gold: "#d4a017", silver: "#9aa3ad", platinum: "#7f8c99", copper: "#c0622d", iron: "#8b3a2b", coal: "#2b2b2b", lignite: "#7a5a32",
  diamond: "#2bb3d9", gems: "#c2185b", uranium: "#6dbb2a", nickel: "#5f8f7a", cobalt: "#2f55c4", lithium: "#a55bd6", "rare earths": "#8e44ad", zinc: "#6b8ea6", lead: "#55606b",
  tin: "#a8a8a0", salt: "#e8e2d0", potash: "#e07a5f", phosphate: "#c9b458", bauxite: "#b5523b", chromium: "#3d8c6e", manganese: "#7d4e6f",
  tungsten: "#4b5d6e", titanium: "#8fa3b0", molybdenum: "#5c6f8a", antimony: "#7d8790", vanadium: "#3f7f8f", niobium: "#566a9e", tantalum: "#4f6080",
  mercury: "#b03a48", aluminium: "#a9b4bf", baryte: "#d8cfc0", fluorite: "#7fb069", graphite: "#3c3c44", magnesite: "#d7d2c8", gypsum: "#e6e0d4",
  kaolin: "#ece6da", sulfur: "#e3c829", borax: "#d9d4e6", talc: "#cfd8cf", limestone: "#d8d0b8", asbestos: "#b8b8a8", peat: "#5b4636", "oil shale": "#4a4038" };
const luma = (c) => { const n = parseInt(c.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
// every point layer's icon in a box of ICON px, its halo in it (2026-12-11, the user: "make them 24*24 [2026-12-11 later: 16], and instead of size
// the importance only affects the zoom level when it becomes visible" -- labels.js TIERS); a glyph (glyphs.js) is 9.6 of
// its units across
export const ICON = 16, GLYPH = (ICON - 2.4) / 9.6;
// A CITY'S CIRCLE ON ITS OWN LAND ONLY (2026-12-11, the user: "city circle pixels should not be drawn over sea or a
// neighbouring country, only over land that belongs to its country/state"): its state's shape (cities.csv `region`), or its
// country's, traced as the map draws it, the clip -- and the lakes in it painted again over the circles
let unitIso = null;
function cityLand(lv, lakes, lakeInk) {
  // (2026-12-12: a state of no code -- many have none -- not kept under "": a city of no `region` (Beirut) took the last
  //  such, a state far off, and its circle was clipped to nothing; a region's code must also be of the city's country)
  if (!unitIso) { unitIso = new Map(); for (const f of [...Map0.countries, ...Map0.regions]) if (f.properties.iso) unitIso.set(f.properties.iso, f); }
  const unit = (iso, cc) => iso && (iso === cc || iso.startsWith(cc + "-")) ? unitIso.get(iso) : null;
  return {
    of: (p) => [unit(p.region, p.country), unit(p.country, p.country)].find((f) => f?.o && f.has(lv)) ?? null,
    clip: (f) => { ctx.beginPath(); trace(f, lv); ctx.clip(); },
    lakes: () => { ctx.beginPath(); for (const i of lakes) if (Map0.lakes[i].has(lv)) trace(Map0.lakes[i], lv); ctx.fillStyle = lakeInk; ctx.fill(); },
  };
}
// the cities shown in view, and the conurbations shown as one
// THE GRID (2026-12-12): parallels and meridians, every 30 degrees on the whole globe, 10 at a continent, 5 at a country,
// 1 closer; the equator a little stronger, the tropics and the polar circles dashed; each line's degrees where it crosses
// the middle of the view
const TROPIC = 23.4362, POLAR = 66.5638;
function grid(dk) {
  const step = S.zoom < 2 ? 30 : S.zoom < 5 ? 10 : S.zoom < 14 ? 5 : 1, ink = dk ? "#9fb4c8" : "#4f6d8a";
  const g = d3.geoGraticule().step([step, step]).extentMajor([[-180, -90 + 1e-6], [180, 90 - 1e-6]]).precision(step > 5 ? 2.5 : 1);
  ctx.save(); ctx.strokeStyle = ink; ctx.globalAlpha = 0.45; ctx.lineWidth = 0.6;
  ctx.beginPath(); S.path(g()); ctx.stroke();
  const parallel = (lat) => ({ type: "LineString", coordinates: d3.range(-180, 180.1, 2).map((lon) => [lon, lat]) });
  ctx.globalAlpha = 0.8; ctx.lineWidth = 1.1; ctx.beginPath(); S.path(parallel(0)); ctx.stroke();
  ctx.setLineDash([5, 4]); ctx.lineWidth = 0.9; ctx.beginPath(); for (const lat of [TROPIC, -TROPIC, POLAR, -POLAR]) S.path(parallel(lat)); ctx.stroke(); ctx.setLineDash([]);
  // (the degrees: a parallel's at the view's middle meridian, a meridian's at its middle parallel)
  const lon0 = -S.rotate[0], lat0 = Math.max(-80, Math.min(80, -S.rotate[1])), deg = (v, p, n) => `${Math.abs(v)}°${v > 0 ? p : v < 0 ? n : ""}`;
  ctx.font = "10px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.9;
  ctx.strokeStyle = dk ? "#11161bcc" : "#ffffffcc"; ctx.fillStyle = ink;
  const say = (ll, s) => { if (!visible(ll)) return; const [x, y] = S.proj(ll); if (!isFinite(x)) return; ctx.strokeText(s, x + 2, y - 1); ctx.fillText(s, x + 2, y - 1); };
  const mLon = Math.round(lon0 / step) * step + step / 2, mLat = Math.round(lat0 / step) * step + step / 2;   // (between two lines: not on their crossing)
  for (let lat = -90 + step; lat < 90; lat += step) say([mLon, lat], deg(lat, "N", "S"));
  for (let lon = -180; lon < 180; lon += step) say([lon, Math.max(-85, Math.min(85, mLat))], deg(((lon + 540) % 360) - 180, "E", "W"));
  ctx.restore();
}
function citiesShown(boxes, C) {
  const near = query(points.cities, boxes).filter((i) => shown("cities", i) && (!C || S.src.cities.features[i].properties.wikidata !== C.id));   // (!C first: a city without an item -- Fulda -- has no wikidata, and undefined !== undefined hid it everywhere off a city map, 2026-11-26)   // (in its own city map a city's name would sit on its middle's square: its districts' and stations' names say where)
  return { near, sets: setsShown() };
}
// the icons of the point layers -- monuments, nature, airports, mines, dams -- and, with `placed` (names shown), their names
function iconLayers(boxes, placed, dk, city, bigParks) {
  // (one layer: its points in view and shown, each drawn at its place, then their names -- in a city map its monuments
  //  and airport whatever the switch: city.js)
  const each = (layer, ink, draw) => {
    if (!(on(layer) || (city && layer !== "nature" && layer !== "mines" && layer !== "dams" && layer !== "nuclear" && layer !== "caves" && layer !== "ports")) || !S.src[layer]) return;
    const F = S.src[layer].features, seen = [];
    for (const i of query(points[layer], boxes)) {
      const f = F[i];
      if (!shown(layer, i) || !visible(f.geometry.coordinates)) continue;
      const [x, y] = S.proj(f.geometry.coordinates); seen.push(i);
      draw(f, x, y, i);
    }
    if (placed) pointLabels(placed, layer, seen, ink);
  };
  // (a monument by its kind -- a castle's keep, a palace's dome and turrets, a church's spire, an ancient site's columns,
  //  an obelisk, a pyramid, a tower, a fir for a park... -- in the kind's colour, on a halo; by its level the larger:
  //  glyphs.js)
  const halo = dk ? "rgba(16,18,22,.78)" : "rgba(255,255,255,.88)", dkI = dk ? 1 : 0;
  const M = S.src.monuments?.features, monumentInk = (i) => (MONUMENT_INK[M[i].properties.kind] ?? MONUMENT_INK.heritage)[dkI];
  each("monuments", monumentInk, (f, x, y, i) => {
    if (city?.areas?.has(f.properties.wikidata) || bigParks.has(f.properties.wikidata)) return;   // (drawn as its area -- the city map's, a park's: its name only)
    glyph(ctx, MONUMENT[f.properties.kind] ?? MONUMENT.heritage, x, y, GLYPH, monumentInk(i), halo);
  });
  // (a mountain by its height: snow-capped, bare, a hill; a volcano a cone, its crater aglow; a cape a beacon, a pass a saddle...: glyphs.js NATURE)
  const natureInk = dk ? "#c9a27a" : "#7a4f2a", snow = dk ? "#e8eef4" : "#ffffff", glow = dk ? "#ff7a3a" : "#e2481c";
  each("nature", natureInk, (f, x, y) => {
    const p = f.properties, s = GLYPH;
    const k = peakKind(p);
    glyph(ctx, NATURE[k] ?? NATURE.peak, x, y, s, natureInk, halo);
    if (k === "snowy") { ctx.beginPath(); PEAK_SNOW(ctx, x, y, s); ctx.fillStyle = snow; ctx.fill(); }
    if (k === "volcano") { ctx.beginPath(); VOLCANO_GLOW(ctx, x, y, s); ctx.fillStyle = glow; ctx.fill(); }
  });
  // (a plane, by its passengers in three sizes)
  const airInk = dk ? "#8fb8ff" : "#1d4f9c";
  if ((on("airports") || city) && S.src.airports) { ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = airInk; }
  each("airports", airInk, (f, x, y) => {
    ctx.font = `${ICON - 2}px system-ui, sans-serif`;
    ctx.lineWidth = 2.4; ctx.strokeStyle = halo; ctx.strokeText("✈", x, y); ctx.fillText("✈", x, y);
  });
  // (a dam: its wall, a thick arc bowed against the water, the water a blue wedge behind it -- the taller, the larger)
  const damInk = dk ? "#7fb8e6" : "#1f5f99";
  each("dams", damInk, (f, x, y) => {
    const s = ICON / 10;
    ctx.fillStyle = dk ? "#2f6d9e" : "#7fb3dc"; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 3 * s); ctx.lineTo(x + 4 * s, y - 3 * s); ctx.lineTo(x, y + 0.5 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = damInk; ctx.lineWidth = 2.2 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(x, y - 6 * s, 6.5 * s, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); ctx.lineCap = "butt";
  });
  // (a BRIDGE -- code/tools/map/bridges.py: one long enough on the screen drawn as itself, the map's sign of a bridge -- a deck
  //  between two rails, their ends flared out --, its glyph by its kind over its middle once it is 40 px long; a shorter one
  //  (or one OSM gave no ends) its glyph alone: a suspension bridge's towers and cable, a cable-stayed one's pylon and fan,
  //  an arch, a truss, a viaduct's piers...; the better known, the bigger)
  const bridgeInk = BRIDGE_INK[dkI], paper = dk ? "#2a2e35" : "#fbfaf6";
  each("bridges", bridgeInk, (f, x, y) => {
    const p = f.properties, s = GLYPH;
    const a = p.lon1 != null && visible([p.lon1, p.lat1]) && S.proj([p.lon1, p.lat1]), b = a && visible([p.lon2, p.lat2]) && S.proj([p.lon2, p.lat2]);
    const d = b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0;
    if (d >= 14) {
      const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, nx = -uy, ny = ux, w = 2.4, fl = 3.2;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      const rails = () => { for (const k of [-1, 1]) {                 // (each rail, its two ends flared away from the deck)
        ctx.moveTo(a[0] + k * nx * (w + fl) - ux * fl, a[1] + k * ny * (w + fl) - uy * fl); ctx.lineTo(a[0] + k * nx * w, a[1] + k * ny * w);
        ctx.lineTo(b[0] + k * nx * w, b[1] + k * ny * w); ctx.lineTo(b[0] + k * nx * (w + fl) + ux * fl, b[1] + k * ny * (w + fl) + uy * fl); } };
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = halo; ctx.lineWidth = 2 * w + 3.4; ctx.stroke();
      ctx.beginPath(); rails(); ctx.lineWidth = 3.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = paper; ctx.lineWidth = 2 * w; ctx.stroke();
      ctx.beginPath(); rails(); ctx.strokeStyle = bridgeInk; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.lineCap = "butt"; ctx.lineJoin = "miter";
      if (d < 40) return;
      x = (a[0] + b[0]) / 2; y = (a[1] + b[1]) / 2 - ICON / 2 - 4;        // (its glyph over its middle)
    }
    glyph(ctx, BRIDGE[p.kind] ?? BRIDGE.bridge, x, y, s, bridgeInk, halo);
  });
  // (a PORT -- code/tools/map/ports.py: an anchor, the better known the sooner)
  each("ports", PORT_INK[dkI], (f, x, y) => glyph(ctx, ANCHOR, x, y, GLYPH, PORT_INK[dkI], halo));
  // (a CAVE -- code/tools/map/caves.py: a mound of rock with its dark mouth, an arch; one with prehistoric art a little red
  //  mark over the mouth; the better known, the bigger)
  const caveInk = dk ? "#d2b48c" : "#5b4a3a";
  each("caves", caveInk, (f, x, y) => {
    const p = f.properties, s = ICON / 12.5;
    ctx.beginPath(); ctx.moveTo(x - 6 * s, y + 3 * s); ctx.quadraticCurveTo(x - 5 * s, y - 5.5 * s, x, y - 5.5 * s); ctx.quadraticCurveTo(x + 5 * s, y - 5.5 * s, x + 6 * s, y + 3 * s); ctx.closePath();
    ctx.fillStyle = dk ? "#8a7560" : "#a08868"; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = caveInk; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2.6 * s, y + 3 * s); ctx.lineTo(x - 2.6 * s, y); ctx.arc(x, y, 2.6 * s, Math.PI, 0); ctx.lineTo(x + 2.6 * s, y + 3 * s); ctx.closePath();
    ctx.fillStyle = "#1b1611"; ctx.fill();
    if (p.kind === "cave art") { ctx.fillStyle = "#c0392b"; ctx.fillRect(x - 0.9 * s, y - 4.6 * s, 1.8 * s, 1.4 * s); }
  });
  // (a NUCLEAR POWER PLANT -- code/tools/map/nuclear.py: the trefoil, three blades round a hub, on a disc -- yellow and black
  //  while it runs (or stands still for a while), grey and hollow once shut down for good; the larger, the bigger)
  const nukeInk = dk ? "#f2c94c" : "#1a1a1a";
  each("nuclear", nukeInk, (f, x, y) => {
    const p = f.properties, on_ = p.status === "active", s = ICON / 10.4, R = 5 * s;
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7);
    ctx.fillStyle = on_ ? "#f2c94c" : (dk ? "#3a3f45" : "#d9dcdf"); ctx.fill();
    ctx.lineWidth = 0.9; ctx.strokeStyle = on_ ? "#1a1a1a" : (dk ? "#8a9096" : "#80878e"); ctx.stroke();
    ctx.fillStyle = on_ ? "#1a1a1a" : (dk ? "#8a9096" : "#80878e"); ctx.beginPath();
    for (let k = 0; k < 3; k++) {                                    // (the blades: 60 degrees wide, every 120, one pointing up)
      const a = -Math.PI / 2 + k * 2 * Math.PI / 3;
      ctx.moveTo(x + Math.cos(a - Math.PI / 6) * 1.5 * s, y + Math.sin(a - Math.PI / 6) * 1.5 * s);
      ctx.arc(x, y, 4.1 * s, a - Math.PI / 6, a + Math.PI / 6); ctx.arc(x, y, 1.5 * s, a + Math.PI / 6, a - Math.PI / 6, true);
    }
    ctx.moveTo(x + 0.9 * s, y); ctx.arc(x, y, 0.9 * s, 0, 7); ctx.fill();
  });
  // (a MINING DISTRICT -- data.js minesOf: its mines' hull, washed and dashed in the mines' brown, its name in italics at its
  //  middle while the mines are few on the screen (below zoom 7.5); from code/tools/map/mines.py DISTRICTS)
  if (on("mines") && S.src.mines?.sets) {
    const ink = dk ? "#d8c9b0" : "#5a4632";
    for (const d of S.src.mines.sets) {
      if (!d.area || !visible(d.at)) continue;
      ctx.beginPath(); S.path(d.area);
      ctx.globalAlpha = dk ? 0.16 : 0.10; ctx.fillStyle = ink; ctx.fill();
      ctx.globalAlpha = 0.7; ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    if (S.zoom < 7.5) {
      ctx.font = "italic 600 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 3;
      ctx.strokeStyle = dk ? "rgba(0,0,0,.7)" : "rgba(255,255,255,.85)"; ctx.fillStyle = ink;
      for (const d of S.src.mines.sets) {
        if (!d.area || !visible(d.at)) continue;
        const [x, y] = S.proj(d.at); ctx.strokeText(d.name, x, y - 9); ctx.fillText(d.name, x, y - 9);
      }
    }
  }
  // (a mine by what it yields -- a metal the hammer and pick, coal a grey diamond, diamonds and gems a cut stone, salts
  //  and the other minerals a crystal: glyphs.js MINE -- in the colour of its main thing; one closed hollow; one of the
  //  first in its country the larger)
  each("mines", dk ? "#d8c9b0" : "#5a4632", (f, x, y) => {
    const p = f.properties, t0 = (p.type || "").split("/")[0];
    let c = MINE_COLOURS[t0] || (dk ? "#b0a89a" : "#6f675c");
    const l = luma(c); if (dk && l < 0.22) c = "#c9c4bb";            // (coal on a dark map: a light grey)
    const h = !dk && l > 0.78 ? "rgba(70,60,50,.8)" : halo;           // (salt on a light map: a dark halo)
    glyph(ctx, MINE[mineGroup(t0)], x, y, GLYPH, c, h, p.status === "closed");
  });
}
// an op as the painters take it: the rows (or arcs) of the module's copy, and the weight of each (its points) -- a list
// of several objects' Things (the land: continents and islands) an op per object when opaque; what they cannot paint is
// drawn here (the main-thread fallback)
function forPainters(o) {
  if (o.main) return [o];
  if (o.arcs) {
    if (!o.T.pid) return [{ main: () => runOp(o) }];
    const at = o.T.at, costs = Int32Array.from(o.arcs, (a) => { const r = a < 0 ? ~a : a; return at[r + 1] - at[r]; });
    return [{ ...o, lid: o.T.pid, items: o.arcs, costs, cost: costs.reduce((s, c) => s + c, 0) }];
  }
  const runs = [];                                                  // (runs of one object's Things, in order)
  for (const i of o.ids) { const f = o.feats[i], last = runs.at(-1); if (last && last.o === f.o) last.ids.push(i); else runs.push({ o: f.o, ids: [i] }); }
  if (runs.length > 1 && o.alpha !== 1) return [{ main: () => runOp(o) }];
  return runs.map((run) => {
    const r = rowsOf(o.feats, run.ids, o.lv);
    if (!r) return { main: () => runOp({ ...o, ids: run.ids }) };
    const rc = rowCosts(r.g), costs = Int32Array.from(r.rows, (i) => rc[i]);
    return { ...o, pid: r.g.pid, items: r.rows, costs, cost: costs.reduce((s, c) => s + c, 0) };
  });
}
// a fill's colour, or "stripes:a:b" -- a half-hour time zone in its two hours' colours (zones.js): diagonal stripes, a pattern
// made once for each pair (the same in worker.js)
const stripes = new Map();
function fillOf(c, color, at) {
  if (color.startsWith("tex:")) return self.MapTextures.fill(c, color, at);   // (a land kind's texture: textures.js)
  if (!color.startsWith("stripes:")) return color;
  let p = stripes.get(color);
  if (!p) {
    const [, a, b] = color.split(":"), n = 12, cv = new OffscreenCanvas(n, n), x = cv.getContext("2d");
    x.fillStyle = a; x.fillRect(0, 0, n, n); x.fillStyle = b;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(n / 2, 0); x.lineTo(0, n / 2); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(n, 0); x.lineTo(n, n / 2); x.lineTo(n / 2, n); x.lineTo(0, n); x.closePath(); x.fill();
    p = c.createPattern(cv, "repeat"); stripes.set(color, p);
  }
  return p;
}
// an op run here, through the module or d3 (the fallback)
function runOp(o) {
  ctx.globalAlpha = o.alpha; ctx.setLineDash(o.dash); ctx.beginPath();
  if (o.arcs) traceArcs(o.T, o.arcs); else traceAll(o.feats, o.ids, o.lv);
  if (o.fill) { ctx.fillStyle = fillOf(ctx, o.color, o.tex); ctx.fill(); } else { ctx.strokeStyle = o.color; ctx.lineWidth = o.width; ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.setLineDash([]);
}
// the frame onto the canvas: the painters' bitmaps in order with the main-thread steps between them -- or every op run
// here -- then what comes on top
function compose(F) {
  S.curved = !!F.curved;                                            // (the main thread's traces as the painters': curves.js)
  const live = F.view && { proj: S.proj, path: S.path, rotate: S.rotate, zoom: S.zoom };   // (the frame's view while it is drawn: the map may have moved on)
  // (2026-12-17, the user's: "the selected area doesn't keep up with the map when zooming" -- the frame's own view was
  //  put back for its main steps, but not into the geometry module, which traces the selection's rows: it drew them at
  //  the newest zoom over a frame painted at an older one. Now the module's projection goes with the frame's, and back)
  if (F.view) { Object.assign(S, F.view); if (W && S.proj) syncProj(); }
  try { composeNow(F); } finally { if (live) { Object.assign(S, live); if (W && S.proj) syncProj(); } }
}
function composeNow(F) {
  ctx.clearRect(0, 0, S.W, S.H); ctx.lineJoin = "miter";
  const t1 = performance.now(); let tm = 0, ti = 0;                  // (where the frame's time went: the drawn event tells)
  if (F.seq) for (const it of F.seq) { const t = performance.now(); if (it.main) { it.main(); tm += performance.now() - t; } else { const b = F.chunks[it.chunk].bitmap; if (b) { ctx.drawImage(b, 0, 0, S.W, S.H); b.close(); } ti += performance.now() - t; } }
  else for (const o of F.ops) { if (o.main) o.main(); else runOp(o); }
  const t2 = performance.now();
  if (F.after) F.after();
  const ms = performance.now() - F.t0;
  const detail = { ms, zoom: S.zoom, fast: F.fast, lv: F.lv, water: F.water, names: !F.fast || !!S.drag, wait: F.tAll ? F.tAll - F.t0 : t1 - F.t0, main: tm, images: ti, ops: t2 - t1, after: performance.now() - t2,
                   chunks: F.chunks?.map((c) => ({ cost: c.cost, ops: c.ops.length, ms: Math.round(c.ms), paint: Math.round(c.paint) })),
                   fallback: F.seq ? F.ops.filter((o) => o.main && !o.cost && (o.feats || o.arcs)).length : 0 };
  if (!F.fast) showCopy(F.lv);
  if (!F.fast && S.src) $("hint").textContent = `drawn in ${Math.round(ms)} ms (${["full", "small", "xsmall"][F.lv]}${painter ? `, ${painter.n} painters` : ""}) · ${HOW}`;
  canvas.dispatchEvent(new CustomEvent("drawn", { detail }));   // (a frame on the canvas: for whoever measures)
}
// the selection: an area of the map's own lines (a sea is water only, a range land only), a country, a lake -- filled
// (the selection's outline traced from the map's own rows where it is theirs, so it is curved as they are drawn -- the
//  frame at rest, curves.js -- and lies on their line; a shape of its own -- a game's merged area, a plate -- by d3)
function pathOf(geom, feats, lv) {
  if (feats?.length && feats.every((f) => f.o && f.has(lv))) { for (const f of feats) trace(f, lv); return; }
  S.path(geom);
}
export function highlight(s, lv = 0) {
  if (s.cat === "river" || s.cat === "line" || s.cat === "point" || s.cat === "war" || s.cat === "voyage" || s.cat === "current") return;
  ctx.beginPath(); pathOf(s.geom, s.feats, lv); ctx.fillStyle = css("--hi-fill"); ctx.fill();
  const edge = s.edgeAt ? s.edgeAt(lv) : s.edge;
  if (edge) { ctx.beginPath(); S.path(edge); }                       // (a plate: its boundaries, not its shape's cut at the 180th meridian and down to the pole; a sea: its outer shore and its line to the seas not chosen -- select.js waterEdge)
  ctx.strokeStyle = css("--hi"); ctx.lineWidth = 1.4; ctx.stroke();
}
// the selection's name (and a ring round a point)
export function mark(s) {
  const p = s.cat !== "war" && s.cat !== "voyage" && s.at && visible(s.at) ? S.proj(s.at) : null;   // (a war: its events numbered, drawWars)
  if (!p) return;
  const [x, y] = p;
  if (s.cat === "point") { ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.strokeStyle = css("--hi"); ctx.lineWidth = 2; ctx.stroke(); }
  ctx.font = "600 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = 3.5; ctx.strokeStyle = css("--bg"); ctx.fillStyle = css("--ink");
  const ty = s.cat === "point" ? y - 16 : y;
  ctx.strokeText(s.name, x, ty); ctx.fillText(s.name, x, ty);
}
