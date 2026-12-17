// lenses/globe.js -- a GLOBE on a canvas (orthographic, as seen from space): the land, the countries' borders, and one
// thing marked on it -- an outline filled, a river's line, a point -- turned to face it and zoomed to its size. Drag
// turns it, the wheel zooms; a new place is flown to (the globe turns from where it was). The data is data/geo.json
// (code/tools/welle/links.py, from the map), loaded the first time a globe is drawn.
import { colours } from "./util.js";

let GEO = null;
// (a failed load is forgotten, so the next globe tries again)
export const loadGeo = () => GEO ??= fetch("generated/welle/geo.json")
  .then((r) => { if (!r.ok) throw new Error("generated/welle/geo.json: " + r.status); return r.json(); })
  .then((g) => {
    const ring = (flat) => decodeRing(flat, g.q);
    return { land: g.land.map(ring), borders: Object.values(g.countries).flatMap(([, rs]) => rs.map(ring)),
      shapes: Object.fromEntries(Object.entries(g.shapes).map(([k, rs]) => [k, rs.map(ring)])) };
  })
  .catch((e) => { GEO = null; throw e; });

// a ring as geo.json keeps it: [lon, lat] pairs as whole numbers (degrees × q), each the difference from the one before
function decodeRing(flat, q) {
  const out = new Float32Array(flat.length);
  let x = 0, y = 0;
  for (let i = 0; i < flat.length; i += 2) { x += flat[i]; y += flat[i + 1]; out[i] = x / q; out[i + 1] = y / q; }
  return out;
}

const RAD = Math.PI / 180;
let view = { lon: 10, lat: 30, zoom: 1 };                                 // (where the last globe looked: the next turns from it)

// draws `thing` into canvas c (its 2D context g, w x h CSS pixels); returns stop(). The thing: { lon, lat, name } and its
// outline (`rings`) or its line (`line`), or neither (a point) -- and `others`, places beside it ([{ lon, lat, name }]:
// its section's), dots named on a hover and chosen by a click (`pick(other)`); `fit`: zoomed to show the others too
export function globe(c, g, w, h, geo, thing) {
  const C = colours(), pal = C.dark
    ? { sea: "#18222c", land: "#34312b", border: "#57514a", grid: "#25313d", mark: "#fb923c", river: "#4b7ea8", ink: C.ink }
    : { sea: "#d7e5ef", land: "#efe8d8", border: "#c3b9a6", grid: "#c7d8e4", mark: "#c2410c", river: "#6f9fc4", ink: C.ink };
  const target = aim(thing, w, h);
  let cur = { ...view }, raf = 0, drag = null, spots = [];               // (spots: the others in front, where drawn)

  function draw() {
    const disc = projection(cur, w, h), { R, cx, cy, proj } = disc, { path, outline, strokeFront } = pen(g, disc), P = [0, 0];
    g.clearRect(0, 0, w, h);
    g.fillStyle = pal.sea; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.fill();
    // (the graticule: every 30 degrees, every 10 zoomed in)
    g.strokeStyle = pal.grid; g.lineWidth = 0.7; const step = cur.zoom > 4 ? 10 : 30, seg = new Float32Array(74);
    for (let lon = -180; lon < 180; lon += step) { for (let k = 0; k <= 36; k++) { seg[2 * k] = lon; seg[2 * k + 1] = -90 + k * 5; } strokeFront(seg); }
    for (let lat = -90 + step; lat < 90; lat += step) { for (let k = 0; k <= 36; k++) { seg[2 * k] = -180 + k * 10; seg[2 * k + 1] = lat; } strokeFront(seg); }
    g.fillStyle = pal.land; for (const r of geo.land) if (path(r, true)) g.fill();
    g.strokeStyle = pal.border; g.lineWidth = 0.6; for (const r of geo.borders) if (path(r, true)) g.stroke();
    // (the others' waters: a lake's outline filled, a river's course, thin, under the thing and the dots -- the dam's Nile and Lake
    //  Nasser, not two dots beside the dam)
    g.fillStyle = pal.river + "88"; g.strokeStyle = pal.river; g.lineWidth = 1.6; g.lineJoin = "round";
    for (const o of thing.others || []) {
      if (o.rings && outline(o.rings)) g.fill("evenodd");
      for (const r of o.line || []) strokeFront(r);
    }
    // the thing: its outline filled, its line, or its point
    g.strokeStyle = pal.mark; g.fillStyle = pal.mark + "55";
    if (thing.rings && outline(thing.rings)) { g.lineWidth = 1.6; g.fill("evenodd"); g.stroke(); }
    if (thing.line) { g.lineWidth = 2.6; g.lineJoin = "round"; for (const r of thing.line) strokeFront(r); }
    // the others: small dots, named when there are few (else a hover names them)
    spots = []; const names = [];
    // (named while few are IN SIGHT -- a section's 12 places, turned to one, show 2 or 3 near it)
    const inSight = (thing.others || []).filter((o) => proj(o.lon, o.lat, P) && P[0] >= 0 && P[0] <= w && P[1] >= 0 && P[1] <= h);
    const named = inSight.length <= OTHERS_NAMED;
    for (const o of thing.others || []) {
      if (!proj(o.lon, o.lat, P)) continue;
      spots.push({ x: P[0], y: P[1], o });
      g.fillStyle = pal.ink; g.strokeStyle = pal.sea; g.lineWidth = 2;
      g.beginPath(); g.arc(P[0], P[1], 4, 0, 7); g.fill(); g.stroke();
      if (named) names.push([o.name, P[0], P[1], 8, "500 11px system-ui, sans-serif"]);
    }
    if (thing.point !== false && !thing.rings && !thing.line && proj(thing.lon, thing.lat, P)) {
      g.fillStyle = pal.mark; g.beginPath(); g.arc(P[0], P[1], 5, 0, 7); g.fill();
      g.strokeStyle = pal.mark; g.lineWidth = 1.5; g.beginPath(); g.arc(P[0], P[1], 10, 0, 7); g.stroke();
    }
    if (thing.name && thing.point !== false && proj(thing.lon, thing.lat, P)) names.unshift([thing.name, P[0], P[1] - 14, 14, "600 13px system-ui, sans-serif", true]);
    // (the names last, over everything: the thing's first, then the others' while they cover no name put already and
    //  no other dot)
    const DOT = 4, taken = spots.map((p) => [p.x - DOT, p.y - DOT, p.x + DOT, p.y + DOT]);
    for (const [text, x, y, gap, font, must] of names) placeName(g, pal, w, h, { text, x, y, gap, font, taken, must });
    g.strokeStyle = pal.border; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
  }
  // the other place under the pointer, if any (within 9 px)
  const spotAt = (e) => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, d = 81;
    for (const s of spots) { const dd = (s.x - x) ** 2 + (s.y - y) ** 2; if (dd < d) { d = dd; best = s.o; } }
    return best;
  };

  // the flight: from the last view to this one, ~0.6 s (the longer way round never: longitudes taken the short way)
  const from = { ...cur }, dl = ((target.lon - from.lon + 540) % 360) - 180, t0 = performance.now();
  const fly = (t) => {
    const k = Math.min(1, (t - t0) / 600), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    // (out and back in: zoomed out half way when the two places are far apart)
    const out = Math.min(1, Math.abs(dl) / 90 + Math.abs(target.lat - from.lat) / 90), z = Math.exp(Math.log(from.zoom) * (1 - e) + Math.log(target.zoom) * e);
    cur = { lon: from.lon + dl * e, lat: from.lat + (target.lat - from.lat) * e, zoom: z / (1 + out * Math.sin(Math.PI * e) * Math.max(0, z - 1) * 0.6) };
    draw(); view = { ...cur };
    raf = k < 1 ? requestAnimationFrame(fly) : 0;                        // (0: landed -- the wheel may draw again)
  };
  raf = requestAnimationFrame(fly);

  // drag to turn, wheel to zoom: drawn at the next frame, once
  const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); view = { ...cur }; }); };
  c.onpointerdown = (e) => { cancelAnimationFrame(raf); raf = 0; drag = [e.clientX, e.clientY, cur.lon, cur.lat]; c.setPointerCapture(e.pointerId); };
  const pickable = (o) => !!(o && thing.pick && o.li != null);         // (a place the line lists has no line of its own)
  c.onpointermove = (e) => {
    if (!drag) { const o = spotAt(e); c.title = o ? o.name + (pickable(o) ? " -- a click chooses its line" : "") : TITLE; c.style.cursor = pickable(o) ? "pointer" : ""; return; }
    const k = 1 / (Math.min(w, h) * 0.46 * cur.zoom) / RAD;
    cur.lon = drag[2] - (e.clientX - drag[0]) * k; cur.lat = Math.max(-89, Math.min(89, drag[3] + (e.clientY - drag[1]) * k)); redraw();
  };
  // (let go where it was pressed, on another place: that place's line chosen)
  c.onpointerup = c.onpointercancel = (e) => {
    const still = drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 4;
    drag = null;
    const o = still && spotAt(e);
    if (pickable(o)) thing.pick(o);
  };
  c.onwheel = (e) => { e.preventDefault(); cur.zoom = Math.max(0.6, Math.min(80, cur.zoom * Math.exp(-e.deltaY * 0.0015))); redraw(); };
  c.ondblclick = () => { cur = { ...target }; redraw(); };
  return () => cancelAnimationFrame(raf);
}

// a projection of the globe as `cur` sees it, into a w x h canvas: its disc (R, cx, cy) and proj(lon, lat, out) -- a
// point in front at its place on the disc, true; behind, pushed out to the rim, false (so a shape over the edge is
// cut there)
function projection(cur, w, h) {
  const R = Math.min(w, h) * 0.46 * cur.zoom, cx = w / 2, cy = h / 2;
  const l0 = cur.lon * RAD, p0 = cur.lat * RAD, sp0 = Math.sin(p0), cp0 = Math.cos(p0);
  const proj = (lon, lat, out) => {
    const l = lon * RAD - l0, p = lat * RAD, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(l);
    let x = cp * Math.sin(l), y = cp0 * sp - sp0 * cp * cl; const front = sp0 * sp + cp0 * cp * cl;
    if (front < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; }
    out[0] = cx + x * R; out[1] = cy - y * R; return front >= 0;
  };
  return { R, cx, cy, proj };
}

// the paths drawn on a projection: each returns whether any of it is in front
function pen(g, { R, cx, cy, proj }) {
  const P = [0, 0];
  // (an outline: its far side's points on the rim, joined ALONG the rim -- not straight across the disc, which zoomed
  //  in would cut a continent's fill through the view)
  const path = (ring, closed, fresh = true) => {
    if (fresh) g.beginPath();
    let any = false, back = -10;
    for (let i = 0; i < ring.length; i += 2) {
      const f = proj(ring[i], ring[i + 1], P); any ||= f;
      const a = Math.atan2(P[1] - cy, P[0] - cx);
      if (!f && back > -9) { let d = a - back; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); g.arc(cx, cy, R, back, back + d, d < 0); }
      else if (i) g.lineTo(P[0], P[1]); else g.moveTo(P[0], P[1]);
      back = f ? -10 : a;
    }
    if (closed) g.closePath();
    return any;
  };
  // (a place's rings as ONE path, filled even-odd: a lake's islands -- its inner rings -- left as land, not filled twice)
  const outline = (rings) => { g.beginPath(); let any = false; for (const r of rings) any = path(r, true, false) || any; return any; };
  // (a line's parts in front only, stroked: no rim pushed -- the graticule, a river)
  const strokeFront = (line) => {
    g.beginPath(); let on = false;
    for (let i = 0; i < line.length; i += 2) { const f = proj(line[i], line[i + 1], P); if (f && on) g.lineTo(P[0], P[1]); else if (f) g.moveTo(P[0], P[1]); on = f; }
    g.stroke();
  };
  return { path, outline, strokeFront };
}

// a name on the map beside the point at (x, y), haloed in the sea's colour: to its right, or to its left where the
// canvas ends, inside its top and bottom; left out where it fits neither side, or would cover a box in `taken` (a
// name or a dot: a hover still names it). `must`: the thing's own name, put whatever it covers.
function placeName(g, pal, w, h, { text, x, y, gap, font, taken, must = false }) {
  g.font = font; g.textBaseline = "middle"; g.lineWidth = 3.5; g.strokeStyle = pal.sea; g.fillStyle = pal.ink;
  const tw = g.measureText(text).width, th = 14, EDGE = 8;
  const clampY = (v) => Math.max(EDGE + th / 2, Math.min(h - EDGE - th / 2, v));
  const boxAt = (lx, ly) => [lx - 2, ly - th / 2, lx + tw + 2, ly + th / 2];
  const free = (b) => !taken.some((t) => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]);
  // (the places to try: right of the dot, left of it, then a line above or below either -- the first in the canvas
  //  and over nothing named yet; `must` at the first that fits the canvas)
  const xs = [x + gap + tw <= w - EDGE && x + gap, x - gap - tw >= EDGE && x - gap - tw].filter((v) => v !== false);
  if (!xs.length) { if (!must) return; xs.push(EDGE); }
  const tries = [0, -th, th].flatMap((dy) => xs.map((lx) => [lx, clampY(y + dy)]));
  const spot = must ? tries[0] : tries.find(([lx, ly]) => free(boxAt(lx, ly)));
  if (!spot) return;
  taken.push(boxAt(...spot));
  g.strokeText(text, ...spot); g.fillText(text, ...spot);
}

// where to look for a thing: its middle, zoomed so its size fills about half the view (a point: a region round it)
function aim(thing, w, h) {
  let lon = thing.lon, lat = thing.lat, ext = POINT_EXTENT;
  const all = [...(thing.rings || []), ...(thing.line || [])];
  if (thing.fit && thing.others?.length) all.push(Float32Array.from([...(thing.point !== false ? [thing.lon, thing.lat] : []), ...thing.others.flatMap((o) => [o.lon, o.lat])]));
  if (all.length) {
    let y0 = 90, y1 = -90; const xs = [];
    for (const r of all) for (let i = 0; i < r.length; i += 2) { xs.push(r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
    // (east-west measured the short way round: Russia, Fiji, the islands of the Pacific cross the date line; a thing
    //  without a point of its own -- a group -- is centred on its middle)
    const { mid, width } = lonSpan(xs);
    if (!lon && !lat) { lon = mid; lat = (y0 + y1) / 2; }
    ext = Math.max(y1 - y0, width * Math.cos(lat * RAD));            // (its size in degrees, east-west shrunk by latitude)
  }
  // (zoom 1: the whole globe; a thing EXT degrees across fills about the view's height -- less in a tall, narrow pane)
  const zoom = FULL_VIEW / Math.max(MIN_EXTENT, ext) * Math.min(1, w / h + 0.3);
  return { lon, lat, zoom: Math.max(1, Math.min(MAX_ZOOM, zoom)) };
}
// the longitudes' extent the short way round -- all but the widest gap between them -- and its middle
function lonSpan(xs) {
  const x = Float64Array.from(xs).sort();
  let gap = 360 - (x[x.length - 1] - x[0]), start = x[0];             // (the gap across the date line, first)
  for (let i = 1; i < x.length; i++) if (x[i] - x[i - 1] > gap) { gap = x[i] - x[i - 1]; start = x[i]; }
  const width = 360 - gap, mid = start + width / 2;
  return { width, mid: mid > 180 ? mid - 360 : mid };
}
// (degrees: a point is shown ~14° round; the globe at zoom 1 spans ~95° on screen; never closer than 1.5° or 60×)
const OTHERS_NAMED = 14, TITLE = "drag to turn · wheel to zoom · double-click: back to it";
const POINT_EXTENT = 14, FULL_VIEW = 95, MIN_EXTENT = 1.5, MAX_ZOOM = 60;
