// ui.js -- the controls: the search box, dragging, zooming, pinching, the tip, the mode and layer switches, resizing; load() at the end
// (split out of map.html's one script, 2026-11-09: split.js in the session's scratchpad; the names are the script's own)
import { S } from "./state.js";
import { mode, bioLayer, legend } from "./style.js";
import { $, canvas, tilt, points, on, MAX_ZOOM, fmt, fmtPop, make } from "./state.js";
import { setup } from "./geom.js";
import { yearText, showDay, histDay, setDay, pxKm } from "./history.js";
import { query, draw } from "./view.js";
import { painter } from "./wasm.js";
import { shown, visible, cityRadius } from "./labels.js";
import { wanted, load, layerLoad, LAYERS } from "./data.js";
import { search } from "./search.js";
import { flagCode, flagSvg } from "./flags.js";
import { clearSel, select, identify, showWars, hitsAt } from "./select.js";
import { isShown } from "./shown.js";
import { groupClick, renderGroups, game } from "./groups.js";
import { gameClick } from "./game.js";
import { platesKey } from "./plates.js";
import { zoomCap } from "./city.js";

// ---- the search box ------------------------------------------------------------------------------------------------
S.found = []; S.cursor = -1;
export function showResults() {
  const ul = $("results"); ul.innerHTML = "";
  S.found.forEach((e, i) => {
    const li = document.createElement("li");
    li.className = i === S.cursor ? "on" : "";
    const name = make("span", { textContent: e.name });
    name.insertAdjacentHTML("afterbegin", flagSvg(flagCode(e), 11, { cls: "fl", outline: false }));
    li.append(name, make("span", { textContent: e.kind }));
    li.onmousedown = (ev) => { ev.preventDefault(); choose(i); };
    ul.append(li);
  });
}
export function choose(i) { const e = S.found[i]; if (!e) return; S.found = []; S.cursor = -1; showResults(); $("q").value = e.name; $("q").blur(); select(e); }
S.typing = null;   // (searched once the typing pauses: a phone does not search again under every letter)
export const searchNow = () => { clearTimeout(S.typing); S.typing = null; S.found = search($("q").value); S.cursor = S.found.length ? 0 : -1; showResults(); };
// ---- moving: drag turns the globe (every projection is rotated the same way), the wheel zooms about the place under the
// cursor (about the centre with the cursor off the map, in space), a pinch about the centre. The map is drawn as it moves -- from a coarser copy, without labels -- once a frame, at where it has got to: a
// draw that takes longer than a frame is followed, when it ends, by one at where the map has moved since (the moves
// meanwhile are one draw, not many: built only once the painters are free -- `behind` noted meanwhile, the newest view
// built at painters-free -- not built every frame and thrown away, which kept the main thread from the bitmaps it waited
// for). Drawn whole (its labels, its own copy) once the movement pauses for 160 ms or ends; a whole frame the map moves on
// from is dropped, never composed (paint.js drop); and a PINCH is drawn whole only once its fingers are lifted (lift), not
// at a pause -- on a phone a slow frame held the pointer events up for 160 ms, the pause was taken mid-pinch frame after
// frame, and nothing was drawn until release (2026-11-22: paint.js THE PHONE PINCH).
S.drag = null; S.idle = null; S.moved = 0; S.moving = false; S.frame = 0; S.behind = false;
export const still = () => { clearTimeout(S.idle); cancelAnimationFrame(S.frame); S.frame = 0; S.moving = false; S.behind = false; draw(); };
const moveFrame = () => {
  S.frame = 0;
  if (painter?.busy()) { S.behind = true; return; }
  draw(true);
};
export const moveDraw = () => {
  S.moving = true; painter?.drop((f) => !f.fast);
  S.frame ||= requestAnimationFrame(moveFrame);
  clearTimeout(S.idle); if (!S.pinch) S.idle = setTimeout(still, 160);
};
// ZOOM (the wheel and a pinch alike)
// `at` (a point on the screen): the place there stays there -- the globe turned after the zoom until it is back under it.
// (Newton's steps on the turn's two angles, the place's offset from `at` the error: a turn moves a place by its own
// longitude and latitude only near the centre, and a flat projection turned obliquely -- Mercator's -- far from it. The zoom
// taken in steps of 5% at most, each solved from the last: in one jump the place can leave across the map's edge, the
// meridian 180° from its middle, and come back on the other side, where no step leads back from)
export function zoomTo(z, at) {
  const ll = at && S.proj.invert(at), p = ll && isFinite(ll[0]) && isFinite(ll[1]) && S.proj(ll);
  const keep = p && Math.hypot(p[0] - at[0], p[1] - at[1]) < 1;   // (on the map: off it a projection's inverse is no place, or another)
  const z0 = S.zoom;
  S.zoom = Math.max(0.5, Math.min(zoomCap(), z)); setup();   // (closer in a city with a detail map: city.js)
  if (keep) {
    const off = (r) => { S.proj.rotate(r); const q = S.proj(ll); return q && isFinite(q[0]) && isFinite(q[1]) ? [q[0] - at[0], q[1] - at[1]] : null; };
    const size = (e) => e ? Math.hypot(e[0], e[1]) : Infinity, h = 1e-4, base = S.proj.scale() / S.zoom;
    const steps = Math.min(100, Math.max(1, Math.ceil(Math.abs(Math.log(S.zoom / z0)) / Math.log(1.05))));
    let r = [S.rotate[0], S.rotate[1], 0];
    for (let st = 1; st <= steps; st++) {
      S.proj.scale(base * z0 * (S.zoom / z0) ** (st / steps));
      let e = off(r);
      for (let i = 0; e && size(e) > 0.01 && i < 20; i++) {
        const a = off([r[0] + h, r[1], 0]), b = off([r[0], r[1] + h, 0]);
        if (!a || !b) break;
        const j00 = (a[0] - e[0]) / h, j01 = (b[0] - e[0]) / h, j10 = (a[1] - e[1]) / h, j11 = (b[1] - e[1]) / h, det = j00 * j11 - j01 * j10;
        if (!det) break;
        let dl = -(j11 * e[0] - j01 * e[1]) / det, dp = -(j00 * e[1] - j10 * e[0]) / det, s = 1, n = null;
        const most = 30 / Math.max(Math.abs(dl), Math.abs(dp), 30); dl *= most; dp *= most;
        for (let k = 0; k < 8; k++, s /= 2) {   // (a step that makes it worse: halved)
          n = [r[0] + dl * s, Math.max(-90, Math.min(90, r[1] + dp * s)), 0];
          if (size(off(n)) < size(e)) break;
          n = null;
        }
        if (!n) break;
        r = n; e = off(r);
      }
    }
    // (no turn keeps it there: on a whole world's Mercator, at its side, the place is so far round that only a globe turned
    //  past the pole -- upside down -- would hold it. The zoom is about the centre then, as off the map)
    S.proj.scale(base * S.zoom);
    if (size(off(r)) < 1) S.rotate = r;
  }
  S.proj.rotate(tilt(S.rotate));
  moveDraw();
}
// ZOOM LEVELS (2026-12-17, the user's: "don't zoom to any level but only in bigger steps, to not have too many levels"):
// the zoom is one of the powers of ZOOM_STEP (√2: each level twice the area of the last). The wheel and the + / - keys go
// a level at a time, glided there in ZOOM_GLIDE_MS (the place under the cursor staying under it); a pinch ends on the
// level nearest its fingers' zoom. A zoom set otherwise (a search, a link) is taken as it is; the next step lands on a level.
const ZOOM_STEP = Math.SQRT2, WHEEL_PX = 60, ZOOM_GLIDE_MS = 140;
export const zoomLevel = (z) => ZOOM_STEP ** Math.round(Math.log(z) / Math.log(ZOOM_STEP));
export function zoomStep(dir, at) {
  const from = S.zoomGoal && S.zoomGlide ? S.zoomGoal : S.zoom;
  const lv = Math.log(from) / Math.log(ZOOM_STEP), to = dir > 0 ? Math.floor(lv + 1e-6) + 1 : Math.ceil(lv - 1e-6) - 1;   // (off a level: the next one that way)
  const goal = Math.max(0.5, Math.min(zoomCap(), ZOOM_STEP ** to));
  if (Math.abs(Math.log(goal / S.zoom)) < 1e-9) return;
  S.zoomGoal = goal;
  const z0 = S.zoom, t0 = performance.now();
  cancelAnimationFrame(S.zoomGlide);
  const tick = () => {
    const t = Math.min(1, (performance.now() - t0) / ZOOM_GLIDE_MS);
    zoomTo(z0 * (goal / z0) ** (1 - (1 - t) ** 2), at);
    S.zoomGlide = t < 1 ? requestAnimationFrame(tick) : 0;
  };
  tick();
}
// THE POINTERS DOWN (a mouse, a pen, each finger): one drags the globe round, two pinch -- the zoom follows the distance
// between them from where the pinch began; lifting one ends the pinch without a click
export const fingers = new Map();
S.pinch = null;   // [the distance between the two at the start, the zoom then]
export const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
// A PINCH IN STEPS (2026-11-22: on a phone the fingers move the zoom on every event, so the map was redrawn almost without
// pause, where a mouse wheel moves in notches): between steps the picture last drawn is scaled about the middle, as the
// pinch is, by the canvas's CSS transform; the map is drawn anew only once the zoom is a step of √2 from the one drawn,
// and on the lift. The transform is let go once a frame drawn at the zoom asked for is on the canvas (the drawn event)
const STEP = Math.log(Math.SQRT2);
S.pinchZ = 0; S.shownZoom = 0; S.pinchAfter = false;
const pinchScale = () => {
  if (!S.pinch && !S.pinchAfter) return;
  const k = S.shownZoom ? (S.pinch ? S.pinchZ : S.zoom) / S.shownZoom : 1;
  if (!S.pinch && Math.abs(k - 1) < 1e-9) S.pinchAfter = false;
  canvas.style.transform = Math.abs(k - 1) < 1e-9 ? "" : `scale(${k})`;
};
canvas.addEventListener("drawn", (e) => { S.shownZoom = e.detail.zoom; pinchScale(); });
const pinchMove = () => {
  S.pinchZ = Math.max(0.5, Math.min(zoomCap(), S.pinch[1] * spread() / S.pinch[0]));
  if (Math.abs(Math.log(S.pinchZ / S.zoom)) >= STEP) zoomTo(S.pinchZ);
  pinchScale();
};
export const lift = (e, cancelled) => {
  fingers.delete(e.pointerId);
  if (S.pinch) { if (!fingers.size) { S.pinch = null; S.drag = null; canvas.classList.remove("dragging"); S.pinchAfter = true;
    if (S.pinchZ) S.pinchZ = zoomLevel(S.pinchZ);                   // (a pinch ends on a level too)
    if (S.pinchZ && S.pinchZ !== S.zoom) zoomTo(S.pinchZ); still(); pinchScale(); } return; }
  const click = !cancelled && S.drag && S.moved < (e.pointerType === "mouse" ? 3 : 8);
  S.drag = null; canvas.classList.remove("dragging"); clearTimeout(S.idle);
  if (click && S.src) { if (game.open) gameClick(e); else if ($("grouping").checked) groupClick(e); else identify(e); } else still();
};
// the points drawn under the pointer at px, the nearest first: [distance, label, layer, feature] -- an icon within 7 px,
// a city anywhere over its circle (after the icons near: they are drawn over it). The tip names the first; a click
// chooses it (select.js identifyAt)
export function pointsNear(px) {
  const ll = S.proj.invert(px), best = [];
  if (!ll || !isFinite(ll[0])) return best;
  const c = Math.max(0.1, Math.cos(ll[1] * Math.PI / 180)), around = (n) => { const r = n * pxKm() / 111; return [[ll[0] - r / c, ll[1] - r, ll[0] + r / c, ll[1] + r]]; };
  const box = around(8), cityBox = around(Math.max(8, cityRadius(3e7).disc));   // (a city: anywhere over its circle, as large as it is drawn -- 2026-12-12)
  for (const [layer, label] of [
    ["cities", (p) => `${p.name}${p.aka ? " / " + p.aka : ""}${p.name_local ? " (" + p.name_local + ")" : ""} · ${fmtPop(p.population)}`],
    ["monuments", (p) => `${p.name} · ${p.kind}` + (p.visitors ? ` · ${fmt(p.visitors)} visitors/yr` : "")],
    ["airports", (p) => `${p.name} (${p.iata})` + (p.passengers ? ` · ${fmtPop(p.passengers)} passengers/yr` : "")],
    ["mines", (p) => `${p.name} · ${p.type.replace(/\//g, ", ")}${p.status ? " · " + p.status : ""}`],
    ["dams", (p) => `${p.name} · dam${p.height ? " · " + p.height + " m" : ""}${p.reservoir ? " · " + p.reservoir : ""}`],
    ["caves", (p) => `${p.name} · ${p.kind}${p.length ? " · " + (p.length >= 1000 ? fmt(Math.round(p.length / 100) / 10) + " km" : fmt(p.length) + " m") + " long" : ""}${p.depth ? " · " + fmt(p.depth) + " m deep" : ""}`],
    ["bridges", (p) => `${p.name} · ${p.kind === "bridge" ? "bridge" : p.kind + " bridge"}${p.length ? " · " + (p.length >= 1000 ? fmt(Math.round(p.length / 100) / 10) + " km" : fmt(p.length) + " m") : ""}${p.span ? " · span " + fmt(p.span) + " m" : ""}`],
    ["ports", (p) => `${p.name} · ${p.kind === "port" ? "port" : p.kind + " port"}`],
    ["nuclear", (p) => `${p.name} · nuclear power plant · ${p.status === "active" ? "active" : "shut down" + (p.closed ? " " + p.closed : "")}${p.capacity ? " · " + fmt(p.capacity) + " MW" : ""}`],
    ["nature", (p) => `${p.name} · ${p.kind}${p.elevation_m != null ? " · " + fmt(p.elevation_m) + " m" : ""}`],
    ["events", (p) => `${p.name} · ${p.kind} · ${showDay(p.date)}`],
  ]) {
    if (!S.src[layer] || !on(layer) || (layer === "events" && !(mode() === "history" && S.src.hist))) continue;
    const city = layer === "cities";
    for (const i of query(points[layer], city ? cityBox : box)) {
      const f = S.src[layer].features[i];
      if (!visible(f.geometry.coordinates) || !shown(layer, i)) continue;   // (only what is drawn)
      const [x, y] = S.proj(f.geometry.coordinates), d = Math.hypot(x - px[0], y - px[1]);
      if (d < 7) best.push([d, label(f.properties), layer, f]);
      else if (city && d <= cityRadius(f.properties.population).disc) best.push([7 + d / 1000, label(f.properties), layer, f]);   // (inside its circle: after any icon near, drawn over it)
    }
  }
  return best.sort((a, b) => a[0] - b[0]);
}
export function tip(e) {
  const t = $("tip");
  if (!S.src || game.open) return;                                  // (the game: no names to go by)
  const best = pointsNear([e.clientX, e.clientY]);
  if (!best.length) { t.style.display = "none"; return; }
  t.textContent = best[0][1]; t.style.display = "block"; t.style.left = e.clientX + 12 + "px"; t.style.top = e.clientY + 12 + "px";
}
// WHAT IS UNDER THE POINTER (2026-12-12, the user: "when hovering show what is under by writing that somewhere"): the
// pointer resting a moment, a line at the bottom names what a click there would choose among -- the state, the
// country, the sea, a river near, the city -- and where it is (a mouse's: a finger has no hover)
export function under(e) {
  clearTimeout(S.underT);
  const px = [e.clientX, e.clientY];
  S.underT = setTimeout(() => {
    const u = $("under"), ll = !S.drag && !game.open && S.src && S.proj.invert(px);
    if (!ll || !isFinite(ll[0]) || !visible(ll)) { u.hidden = true; return; }
    const { hits, onLand } = hitsAt(ll, px), deg = (v, p, n) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? p : n}`;
    u.replaceChildren();
    for (const x of hits.slice(0, 6)) {
      const s = make("span"); s.append(make("b", { textContent: x.name }), " " + String(x.kind || "").split(" · ")[0]); u.append(s);
    }
    if (!hits.length) u.append(make("span", { textContent: onLand ? "land, nothing named" : "open water" }));
    u.append(make("span", { className: "ll", textContent: `${deg(ll[1], "N", "S")}, ${deg(ll[0], "E", "W")}` }));
    u.hidden = false;
  }, 90);
}
// the three maps a click apart: the biogeographical one again switches between its biomes and its ecoregions
export function quickShown() {
  for (const b of $("quick").children) b.classList.toggle("on", b.dataset.mode === mode());
  $("quick").lastElementChild.querySelector("span").textContent = mode() === "bio" && bioLayer() === "ecoregions" ? "ecoregions" : "biomes";
}
// the networks over the map and its points a click each (a button its layers' own boxes below: travel is the monuments
// and the airports); a map chosen starts with its own -- the roads and the cities over the political map, the rivers
// and the peaks over the others
export const toggles = () => document.querySelectorAll(".toggles button");
export const layersOf = (b) => b.dataset.layers.split(" ");
export const TOGGLED = { political: ["motorways", "cities"], timezones: ["cities"], other: ["rivers", "nature"] };   // (the time zones: the cities, to see whose time -- no rivers or nature over the zones' colours)
export function togglesShown() { for (const b of toggles()) { const v = layersOf(b).every(on); b.classList.toggle("on", v); b.setAttribute("aria-pressed", String(v)); } platesKey(); groupCounts(); }
// (each group of layers: how many of its layers are on, beside its name -- "2 of 5")
function groupCounts() {
  for (const g of document.querySelectorAll("#layers details.grp")) {
    const bs = g.querySelectorAll("[data-layer]"), n = [...bs].filter((b) => b.checked).length;
    g.querySelector(".n").textContent = `${n} of ${bs.length}`;
  }
}
export function toggleDefaults() {
  const want = TOGGLED[mode()] ?? TOGGLED.other;
  for (const b of toggles()) for (const k of layersOf(b)) document.querySelector(`[data-layer="${k}"]`).checked = layersOf(b).some((x) => want.includes(x));
  togglesShown();
}
export const levelShown = () => { quickShown(); legend(); renderGroups(); };   // (the biogeographic level changed: its button, legend, groups)
// (a layer switched off or another map chosen: a choice no longer on the map is let go -- shown.js)
const dropHidden = () => { if (S.sel && !isShown(S.sel)) clearSel(); };
export function modeChanged(redraw = true) {
  quickShown(); toggleDefaults();
  $("biolevel").hidden = mode() !== "bio";
  $("histbox").hidden = mode() !== "history";
  document.querySelector('[data-grp="history"]').hidden = mode() !== "history";   // (its layers' group only on its map: 2026-12-12)
  legend(); renderGroups(); wanted();
  if (redraw) draw();
}
// (drawn again at a new size -- the window's, or the canvas's as a phone's browser bar slides in or out -- once a frame)
S.resizing = false;
export const resized = () => { if (S.resizing) return; S.resizing = true; requestAnimationFrame(() => { S.resizing = false; setup(); draw(); }); };

// the wiring that ran at the script's top level, in its order (main.js calls the modules' inits in section order)
export function init() {
  $("q").addEventListener("input", () => {
    clearTimeout(S.typing);
    if (!$("q").value && S.sel) return clearSel();
    S.typing = setTimeout(searchNow, 120);
  });
  $("q").addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") { S.cursor = Math.min(S.found.length - 1, S.cursor + 1); showResults(); ev.preventDefault(); }
    else if (ev.key === "ArrowUp") { S.cursor = Math.max(0, S.cursor - 1); showResults(); ev.preventDefault(); }
    else if (ev.key === "Enter") { if (S.typing) searchNow(); choose(S.cursor); }   // (Enter before the pause: what was typed, not the last results)
    else if (ev.key === "Escape") { if (S.sel && !S.found.length) clearSel(); S.found = []; showResults(); $("q").blur(); }
  });
  $("q").addEventListener("blur", () => { S.found = []; showResults(); });
  // (2026-12-12, the user's: "Esc should remove the current selection") Escape anywhere but in a field you type in: the
  // selection cleared (in the search box it already was); Shift+D: the view as it is now copied -- its rotation with
  // its tilt, zoom, projection, the copy drawn, the window -- so a frame drawn wrong (land and sea swapped) can be drawn
  // again exactly (also in the console, and as #view= in the address)
  document.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest?.("input, select, textarea, [contenteditable]")) return;
    if (ev.key === "Escape" && S.sel) { clearSel(); ev.preventDefault(); }
    else if (ev.key === "D" && ev.shiftKey) { ev.preventDefault(); copyView(); }
    else if ((ev.key === "f" || ev.key === "F") && !ev.shiftKey) { ev.preventDefault(); setFocus(!S.focus); }
    else if (ev.key === "+" || ev.key === "=") { ev.preventDefault(); zoomStep(1); }      // (the keys: a level in or out, about the middle)
    else if (ev.key === "-" || ev.key === "_") { ev.preventDefault(); zoomStep(-1); }
  });
  setFocus(localStorage.mapFocus === "1");
  canvas.addEventListener("pointerdown", (e) => {
    fingers.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId);
    if (fingers.size === 2) {                                       // (a second finger: a pinch, never a click -- and the whole frame still
      painter?.drop((f) => !f.fast);                                //  coming dropped at once: its labels would hold the pinch up; lift draws whole)
      S.drag = null; S.moved = 99; S.pinch = [Math.max(spread(), 1), S.zoom]; S.pinchZ = S.zoom; S.shownZoom ||= S.zoom; return;
    }
    if (fingers.size > 2) return;
    S.drag = [e.clientX, e.clientY, ...S.rotate]; S.moved = 0; canvas.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (S.pinch && fingers.size === 2) return pinchMove();
    if (!S.drag) return e.pointerType === "mouse" ? (tip(e), under(e)) : undefined;
    S.moved = Math.max(S.moved, Math.hypot(e.clientX - S.drag[0], e.clientY - S.drag[1]));
    if (S.moved < (e.pointerType === "mouse" ? 3 : 8)) return;    // (a finger wobbles more than a mouse on a tap)
    const k = 150 / S.proj.scale();
    S.rotate = [S.drag[2] + (e.clientX - S.drag[0]) * k * 0.6, Math.max(-90, Math.min(90, S.drag[3] - (e.clientY - S.drag[1]) * k * 0.6)), 0];
    S.proj.rotate(tilt(S.rotate));
    moveDraw();
  });
  canvas.addEventListener("pointerleave", () => { clearTimeout(S.underT); $("under").hidden = true; $("tip").style.display = "none"; });
  canvas.addEventListener("pointerup", (e) => lift(e, false));
  canvas.addEventListener("pointercancel", (e) => lift(e, true));
  canvas.addEventListener("wheel", (e) => {                         // (in steps: a notch, or a touchpad's swipe of WHEEL_PX, one level -- zoomStep)
    e.preventDefault();
    S.wheelAcc = (S.wheelAcc || 0) + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1);
    clearTimeout(S.wheelIdle); S.wheelIdle = setTimeout(() => { S.wheelAcc = 0; }, 250);
    if (Math.abs(S.wheelAcc) < WHEEL_PX) return;
    const dir = S.wheelAcc < 0 ? 1 : -1; S.wheelAcc = 0;
    zoomStep(dir, [e.clientX, e.clientY]);
  }, { passive: false });
  $("proj").onchange = () => { setup(); draw(); };
  for (const b of $("quick").children) b.onclick = () => {
    if (b.dataset.mode === "bio" && mode() === "bio") { $("biolevel").value = bioLayer() === "biomes" ? "ecoregions" : "biomes"; return $("biolevel").onchange(); }
    if (b.dataset.mode === "bio" && bioLayer() === "realms") $("biolevel").value = "biomes";
    $("mode").value = b.dataset.mode; $("mode").onchange();
  };
  for (const b of toggles()) b.onclick = () => { const v = !layersOf(b).every(on); for (const k of layersOf(b)) document.querySelector(`[data-layer="${k}"]`).checked = v; togglesShown(); wanted(); dropHidden(); draw(); };
  $("mode").onchange = () => { try { localStorage.mode = $("mode").value; } catch (e) { } modeChanged(false); dropHidden(); draw(); };
  $("biolevel").onchange = () => { try { localStorage.biolevel = bioLayer(); } catch (e) { } levelShown(); dropHidden(); draw(); };
  try { if ($("biolevel").querySelector(`[value="${localStorage.biolevel}"]`)) $("biolevel").value = localStorage.biolevel; } catch (e) { }
  try { setDay(localStorage.histday || "1914-06-28"); } catch (e) { setDay("1914-06-28"); }
  $("year").oninput = () => { setDay(yearText(+$("year").value) + histDay().replace(/^-?\d+/, "")); draw(); };
  $("wars-btn").onclick = showWars;
  $("day").onchange = () => { setDay($("day").value); $("day").value = showDay(histDay()); draw(); };
  modeChanged(false);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => legend());   // (the legend's swatches: the other scheme's)
  $("palette").onchange = () => { try { localStorage.palette = $("palette").value; } catch (e) { } legend(); draw(); };
  try { if ($("fills").querySelector(`[value="${localStorage.fills}"]`)) $("fills").value = localStorage.fills; } catch (e) { }
  $("fills").onchange = () => { try { localStorage.fills = $("fills").value; } catch (e) { } draw(); };   // (the land textured or plain: textures.js)
  // (the city detail maps: off unless chosen, the choice kept -- 2026-12-11, the user: "turn off opening cities when zoomed
  //  in, have it configurable")
  const cm = document.querySelector('[data-layer="citymaps"]');
  try { cm.checked = localStorage.citymaps === "1"; } catch (e) { }
  cm.addEventListener("change", () => { try { localStorage.citymaps = cm.checked ? "1" : "0"; } catch (e) { } });
  for (const c of document.querySelectorAll("[data-layer]")) c.onchange = () => { togglesShown(); wanted(); dropHidden(); draw(); };
  canvas.addEventListener("painters-free", () => { if (!S.behind) return; S.behind = false; if (S.moving) S.frame ||= requestAnimationFrame(moveFrame); });
  addEventListener("resize", resized);
  new ResizeObserver(resized).observe(canvas);
  load();
}
// (2026-12-12, the user's) FOCUS, the F key: only the points of the lists' main files (data/map/<list>.main.csv, the rows
// moved there by hand) -- what is only in .more.csv hidden (labels.js shownFrom); a list with no main rows hidden whole
// (2026-12-18, the user's: "do it even if main is so far empty"; a list with no main file at all is shown whole).
// (2026-12-15, the user's: the other lists too -- a river, a lake, an island left out not drawn at all, an island painted
//  over as the water round it; a range's or a desert's area and a sea's name left out, a national park not of
//  monuments.main.csv not drawn: data.js outOfFocus, view.js landOut, labels.js, parks.js)
// Kept between visits; a badge says it is on (a click on it: off)
export function setFocus(on) {
  S.focus = on; try { localStorage.mapFocus = on ? "1" : "0"; } catch (e) { }
  $("focus-badge").hidden = !on; $("focus-badge").onclick = () => setFocus(false);
  if (S.src && S.proj) draw();
}
// the view, exactly (Shift+D): for a frame to be drawn again as it was -- view.html-free: map.html#view=... opens it
export function copyView() {
  const v = { rotate: S.rotate.map((x) => +x.toFixed(4)), zoom: +S.zoom.toFixed(3), proj: $("proj").value, mode: $("mode").value,
              copy: document.getElementById("copy")?.textContent || "", w: innerWidth, h: innerHeight, dpr: devicePixelRatio,
              layers: [...document.querySelectorAll("[data-layer]")].filter((b) => b.checked).map((b) => b.dataset.layer), dark: matchMedia("(prefers-color-scheme: dark)").matches };
  const s = "#view=" + encodeURIComponent(JSON.stringify(v));
  console.log("view", v, location.pathname + s);
  navigator.clipboard?.writeText(location.origin + location.pathname + s).catch(() => {});
  const t = $("tip"); t.textContent = "view copied (Shift+D)"; t.style.display = "block"; t.style.left = "50%"; t.style.top = "70px";
  setTimeout(() => { t.style.display = "none"; }, 1500);
}
