// data.js -- loading: the light files and the point tables, the layers and their copies, releasing a layer not in use, load()
// (split out of map.html's one script, 2026-11-09: split.js in the session's scratchpad; the names are the script's own)
import { S } from "./state.js";
import { loadWars } from "./wars.js";
import { PROJ, mode, legend } from "./style.js";
import { $, trees, points, on, MAX_ZOOM, R_KM, fmt } from "./state.js";
import { setup, COPIES, Map0, thingsOf, B0 } from "./geom.js";
import { dayNum, yearOf, showYear, histDay, setDay } from "./history.js";
import { tree, pointTree, draw, pick } from "./view.js";
import { loadWasm, attachRows, releaseRows, freeTree } from "./wasm.js";
import { ROAD_TIERS } from "./labels.js";
import { startOffline, showVersion } from "./offline.js";
import { parseLite } from "./lite.js";
import { addToIndex, buildIndex, indexRivers, indexLines, indexPoints, indexUnions, search } from "./search.js";
import { select, identifyAt } from "./select.js";
import { GROUP_COLOURS, idOf, groupsOn, renderGroups } from "./groups.js";
import { showResults, modeChanged } from "./ui.js";
import { loadPlates } from "./plates.js";
import { zoomCap } from "./city.js";
import { loadZones } from "./zones.js";
import { loadVoyages } from "./voyages.js";
import { loadCurrents } from "./currents.js";
import { PARK_ZOOM } from "./parks.js";

// THE DATA: the light files of the line layers (generated/map/*.txt, code/tools/map/lite.py) and the point layers' CSV -- the only data
// the map loads (the full-detail layers, local/map/full/*.topo.json, are what the light files are made from: not served)
// THE ORDER: the world first (land, countries, states, lakes, areas) -- the map is drawn as soon as it is read -- and the
// rest as each comes (rivers, the main lines, the points: asked for at once, read after the world, each drawn when
// ready); the biogeographic and the historical map, and the pipelines, only when wanted (wanted(): their mode, a group
// of theirs, their layer switched on, a link)
export const fetched = {};
// WHERE A FILE IS (2026-12-10): what a person checks and keeps -- the lists (<list>.main.csv, .more.csv), the hand-written
// currents, voyages, unions, the flags -- under data/; what the tools make again from them and the sources -- the lines
// (*.txt and their small copies), the tables of numbers -- under generated/, in the same places
const MADE = /\.txt$|^(stats|measures|campaigns|plates)\.json$|^(hubs|timezones)\.csv$/;
export const pathOf = (f) => f.startsWith("flags/") ? (f === "flags/groups.json" ? "generated/" : "data/") + f : (MADE.test(f) ? "generated/map/" : "data/map/") + f;
export const fetchText = (f, priority = "auto") => fetched[f] ??= fetch(pathOf(f), { priority }).then((r) => r.ok ? r.text() : null).catch(() => null);
export const getData = async (f, base) => { const t = await fetchText(f); delete fetched[f]; return t == null ? null : parseLite(t, base); };
// THE LISTS IN TWO FILES (2026-12-10, code/tools/map/lists.py): data/map/<list>.main.csv -- the rows the user moved there by hand,
// the most important -- and <list>.more.csv, of one format. main is read and drawn first; the two are then read as one:
// main's text, more's rows after it (its comments and header left out; a group line may come again: each reader takes
// a group as it comes). Search, the lists and the games use the whole.
export const listText = (name, part) => fetchText(`${name}.${part}.csv`);
export function mergeList(main, more) {
  const body = (t) => { const out = []; let head = false; for (const l of (t || "").split("\n")) { if (!head) { if (!l || l[0] === "#") continue; head = true; continue; } out.push(l); } return out; };
  if (!main || !body(main).some((l) => l && l[0] !== "#")) return more;
  return main.replace(/\n+$/, "") + "\n" + body(more).join("\n");
}
// a list's text as points, by its own reader
export const LIST_READ = { cities: (t) => citiesOf(t), mines: (t) => minesOf(t), dams: (t) => pointsOf(minesRows(t)), nuclear: (t) => pointsOf(minesRows(t)), caves: (t) => pointsOf(minesRows(t)), ports: (t) => pointsOf(minesRows(t)), bridges: (t) => pointsOf(minesRows(t)), airports: (t) => pointsOf(airportsRows(t)) };
export const csvRows = (t) => d3.csvParse(t.split("\n").filter((l) => l && l[0] !== "#" && l[0] !== "[" && l[0] !== "<" && l[0] !== "{").join("\n"));   // (a flat list: its comments, empty lines, group lines -- "[DK] Denmark"; "<Europe>", the rivers' and lakes'; "<Mediterranean Sea>", the islands' -- and hand lines, "{Patagonian Archipelago} ...", left out)
export const readList = (name, t) => t == null ? null : (LIST_READ[name] ?? ((t) => pointsOf(csvRows(t))))(t);
// both files of a list: (main) once it comes, if it has rows -- then (all) the two as one
export async function getList(name, main) {
  const [a, b] = [listText(name, "main"), listText(name, "more")];
  const ta = await a;
  if (main && ta && csvRows(ta).length) main(readList(name, ta));
  const tb = await b;
  delete fetched[`${name}.main.csv`]; delete fetched[`${name}.more.csv`];
  if (tb == null && ta == null) return null;
  const all = readList(name, mergeList(ta, tb));
  // (FOCUS, 2026-12-12: each point its file -- `main` true for a row of <name>.main.csv. 2026-12-18, the user's: "focus
  //  not applied to all main/more, do it even if main is so far empty": a main file with no rows hides the whole list in
  //  focus; only a list with no main file at all -- `mainless` -- is shown whole)
  const mains = ta && csvRows(ta).length ? readList(name, ta)?.features || [] : [];
  const k = (f) => f.properties.wikidata || `${f.properties.name}|${f.geometry.coordinates}`, inMain = new Set(mains.map(k));
  if (all) { for (const f of all.features) f.properties.main = inMain.has(k(f)); all.mainless = ta == null; }
  return all;
}
// FOCUS ON THE LISTS OF SHAPES (2026-12-15, the user's: "focus should work also on other lists" -- islands, lakes, rivers ...):
// of a list with a main file, (key) -> true for a row NOT among its rows -- `unfocused` on its row, not drawn in focus
// (a river's line and name, a lake, an island, a range's or a desert's area, a sea's name: view.js, labels.js); a main file
// with no rows yet: all of the list out (2026-12-18); null only for a list with no main file (all shown)
export function outOfFocus(mainText, key = "shapes") {
  if (mainText == null) return null;
  const rows = csvRows(mainText);
  const inMain = new Set(rows.map((r) => r[key]));
  return (k) => !inMain.has(k);
}
// data/map/cities.csv, grouped (code/tools/map/citiescsv.py, 2026-11-27): "# " comments, the header, "[CZ] Czechia" a country, "[US-CA]
// California" a state (GB, US, DE, IN, CN: its rows' `region` empty), then its cities -- the counts short, 1.4M, 65k, 4.2k.
// Read back to the rows as they were, `country` and `region` filled, the biggest first (the labels' order: labels.js).
// data/map/mines.csv (code/tools/map/mines.py), data/map/dams.csv (code/tools/map/dams.py): grouped by country as the cities, the best known first in each -- `rank` its place there
// (mines, 2026-12-04: "<gold>" sections first, by what they yield, the countries in each; the rows then by rank, so each
// country's best known of each kind come first)
export function minesRows(t) {
  const out = [], sets = [], ranks = new Map(); let cols = null, country = "", type = "", typed = false;
  for (const line of t.split("\n")) {
    if (!line || line[0] === "#") continue;
    if (!cols) { cols = d3.csvParseRows(line)[0]; continue; }
    if (line[0] === "<") { typed = true; type = line; continue; }
    if (line[0] === "[") { country = line.slice(1, line.indexOf("]")); continue; }   // (a group may come again -- main's, then more's: its ranks go on)
    if (line[0] === "{") { sets.push({ name: line.slice(1, line.indexOf("}")), aka: "", country, region: "",   // (a mining district: its mines' names, ";" between)
      members: line.slice(line.indexOf("}") + 1).split(";").map((m) => m.trim()).filter(Boolean) }); continue; }
    const v = d3.csvParseRows(line)[0], r = {};
    cols.forEach((k, i) => { r[k] = v[i] ?? ""; });
    const g = type + country, rank = (ranks.get(g) || 0) + 1; ranks.set(g, rank);
    r.country = country; r.rank = String(rank); out.push(r);
  }
  if (typed) out.sort((a, b) => a.rank - b.rank);                   // (stable: of one rank, the file's order)
  out.columns = [...cols, "country", "rank"];
  out.sets = sets;
  return out;
}
// data/map/airports.csv (code/tools/map/points.py, 2026-12-04): grouped by country as the mines, passengers "7.3M" -- back to the busiest first
export function airportsRows(t) {
  const out = minesRows(t);
  for (const r of out) { r.passengers = long(r.passengers); delete r.rank; }
  out.sort((a, b) => (+b.passengers || 0) - (+a.passengers || 0));   // (stable: of none known, the file's order)
  out.columns = out.columns.filter((c) => c !== "rank");
  return out;
}
export const long = (v) => { const m = { M: 1e6, k: 1e3 }[v.slice(-1)]; return m ? String(Math.round(parseFloat(v) * m)) : v; };   // ("1.4M" -> "1400000"; two digits, k or M: code/tools/map/lists.py short)
export function citiesRows(t) {
  const out = [], sets = [];
  let cols = null, country = "", state = "";
  for (const line of t.split("\n")) {
    if (!line || line[0] === "#") continue;
    if (!cols) { cols = d3.csvParseRows(line)[0]; continue; }
    if (line[0] === "[") { const code = line.slice(1, line.indexOf("]")); if (code.includes("-")) state = code; else { country = code; state = ""; } continue; }
    if (line[0] === "{") { const [name, ...aka] = line.slice(1, line.indexOf("}")).split("/");   // (a conurbation: its members' names, ";" between)
      sets.push({ name, aka: aka.join(" / "), country, region: state, members: line.slice(line.indexOf("}") + 1).split(";").map((m) => m.trim()).filter(Boolean) }); continue; }
    const v = d3.csvParseRows(line)[0], r = {};
    cols.forEach((k, i) => { r[k] = v[i] ?? ""; });
    r.country = country; if (state) r.region = state; r.population = long(r.population);
    const [name, ...aka] = r.name.replace(/^-\s+/, "").replace(/\s*\[[^\]]*\]\s*$/, "").split("/"); r.name = name; r.aka = aka.join(" / ");   // (Al Ahsa/Hofuf: its other names; "Omdurman [Khartoum]", "- Omdurman": the bigger city by it, for the file's reader only -- code/tools/map/citiescsv.py near)
    out.push(r);
  }
  out.sort((a, b) => b.population - a.population);   // (stable: of one count, the file's order)
  out.columns = [...cols.slice(0, cols.indexOf("region")), "country", ...cols.slice(cols.indexOf("region")), "aka"];
  out.sets = sets;
  return out;
}
// ...as points, and its CONURBATIONS ("{Ruhr} Moers; Duisburg; ...", 2026-11-30): a super-city each -- its members' features
// (by name, within its group), their people summed, at their middle weighted by them -- shown as one from afar (labels.js)
// ...its AREA: the hull of its cities, 5 km beyond the outer ones and rounded at them (a circle of 5 km round each city,
// the hull of them all), in km about its middle and back -- a polygon wound as d3 wants it (clockwise: the small side)
const SET_PAD_KM = 5;
function setArea(pts, [lon0, lat0]) {
  const kx = 111.32 * Math.cos(lat0 * Math.PI / 180), ky = 110.57, ring = [];
  for (const [lon, lat] of pts) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8;
    ring.push([(lon - lon0) * kx + SET_PAD_KM * Math.cos(a), (lat - lat0) * ky + SET_PAD_KM * Math.sin(a)]); }
  const hull = d3.polygonHull(ring).map(([x, y]) => [lon0 + x / kx, lat0 + y / ky]);
  hull.reverse(); hull.push(hull[0]);                                 // (polygonHull: anticlockwise, north up)
  const g = { type: "Polygon", coordinates: [hull] };
  if (d3.geoArea(g) > 2 * Math.PI) hull.reverse();                    // (wound the wrong way: the rest of the globe)
  return g;
}
// (a set's members -- by name, within its country or state -- their weight summed, at their middle weighted by it)
function setsOf(sets, F, weight) {
  return sets.map((s) => {
    const cands = s.members.map((m) => {                              // ("Hong Kong [HK]": of that country or state -- citiescsv.member)
      const k = m.indexOf("["), name = k < 0 ? m : m.slice(0, k).trim(), code = k < 0 ? "" : m.slice(k + 1, m.indexOf("]"));
      const country = code ? code.split("-")[0] : s.country, region = code ? (code.includes("-") ? code : "") : s.region, out = [];
      F.forEach((f, i) => { if (f.properties.name === name && f.properties.country === country && (!region || f.properties.region === region)) out.push(i); });
      return out;
    });
    // (a name two places bear -- Sullivan, Quebec's and British Columbia's: the one nearest the set's sure members)
    const sure = cands.filter((c) => c.length === 1).map(([i]) => F[i].geometry.coordinates);
    const mid = sure.length ? [0, 1].map((k) => d3.median(sure, (p) => p[k])) : null;
    const far = (i) => mid ? d3.geoDistance(F[i].geometry.coordinates, mid) : 0;
    const members = cands.filter((c) => c.length).map((c) => c.length === 1 ? c[0] : c.reduce((a, b) => far(b) < far(a) ? b : a));
    const w = members.reduce((a, i) => a + weight(F[i].properties), 0) || 1;
    const at = [0, 1].map((k) => members.reduce((a, i) => a + F[i].geometry.coordinates[k] * weight(F[i].properties), 0) / w);
    return { ...s, members, population: w, at, area: members.length ? setArea(members.map((i) => F[i].geometry.coordinates), at) : null };
  }).filter((s) => s.members.length);
}
export function citiesOf(t) {
  const rows = citiesRows(t), d = pointsOf(rows);
  d.sets = setsOf(rows.sets, d.features, (p) => p.population);
  return d;
}
// data/map/mines.csv's MINING DISTRICTS ("{Witwatersrand} Mine; ...", code/tools/map/mines.py DISTRICTS, 2026-12-04): a set each, as a
// conurbation -- at its mines' middle, its area their hull (labels.js mineDistricts)
export function minesOf(t) {
  const rows = minesRows(t), d = pointsOf(rows);
  d.sets = setsOf(rows.sets, d.features, () => 1);
  return d;
}
export const POINT_FILES = { cities: "cities", monuments: "monuments", nature: "natural_points", airports: "airports", events: "events", mines: "mines", dams: "dams", nuclear: "nuclear", caves: "caves", bridges: "bridges", ports: "ports" };   // (lists: <name>.main.csv + .more.csv)
S.redrawing = false;
export const redraw = () => { if (S.redrawing) return; S.redrawing = true;                // (a layer come: drawn once, not while the map is moved)
  requestAnimationFrame(() => { S.redrawing = false; if (!S.drag && !S.moving) draw(); }); };
export function showStats() {
  const n = (k, t) => S.src[k] ? ` · ${S.src[k].features.length} ${t}` : "";
  let t = `${Map0.countries.length} countries · ${Map0.regions.length} states · ${Map0.lakes.length} lakes · ${Map0.areas.length} areas · ` +
    `${(S.src.world.xy.length / 2).toLocaleString("en")} points` +
    (Map0.rivers.length ? ` · ${new Set(Map0.rivers.map((f) => f.properties.river)).size} rivers` : "") +
    n("cities", "cities") + n("monuments", "monuments") + n("nature", "peaks, capes…") + n("airports", "airports") + n("mines", "mines") + n("dams", "dams") + n("nuclear", "nuclear plants") + n("caves", "caves") + n("bridges", "bridges") + n("ports", "ports") + n("events", "historical events");
  if (B0.realms.length) t += ` · ${B0.ecoregions.length} ecoregions in ${B0.biomes.length} biomes, ${B0.realms.length} realms`;
  if (S.H0) t += ` · ${S.H0.periods.length} country-periods ${showYear(Math.min(...S.H0.periods.map((p) => yearOf(p.from))))}–2019 in ${S.H0.regions.length} regions`;
  $("stats").textContent = t;
}
// a copy of a line layer, read when asked for: `objectsOf[name]`, what its Things point at, gets the copy's numbers. Stays
// when the layer is let go (RELEASE), as its names stay to be found: read again, it only gets the numbers again.
export const BASE = { bio: "world", history: "world", rivers: "world" }, lineFiles = {}, objectsOf = {};
export function readCopy(name, lv) {
  const c = lineFiles[name] ??= [];
  return c[lv] ??= (async () => {
    const f = `${COPIES[lv].dir}${name}.txt`, t = await fetchText(f);
    delete fetched[f];
    const full = lv ? await readCopy(name, 0) : true, base = BASE[name] ? await readCopy(BASE[name], lv) : null;
    if (t == null || !full || lineFiles[name] !== c || (BASE[name] && !base)) return null;   // (let go meanwhile: not wanted any more)
    const T = parseLite(t, base, objectsOf[name]), O = objectsOf[name] ??= {};
    if (name === "rivers" && !lv && T.tables.rivers) await riverFacts(T.tables.rivers);
    for (const k in T.objects) { const o = O[k] ??= { kind: T.objects[k].kind, n: T.objects[k].n, rows: T.objects[k].rows, geos: [] }; o.geos[lv] = T.objects[k].g; attachRows(T, o.geos[lv], o.kind); }
    delete T.objects; delete T.tables;
    if (lv) redraw();
    return T;
  })();
}
// THE RIVERS' FACTS (2026-12-10): rivers.txt has each river's id and its lines; its names, lengths, level, width, mouth and
// the lakes it flows through are rivers.main.csv and .more.csv (code/tools/map/lite.py river_list) -- put on the river's row,
// which its pieces take theirs from
const LISTED = (v) => v ? v.split("|") : undefined;
async function riverFacts(heads) {
  const main = await listText("rivers", "main"), t = mergeList(main, await listText("rivers", "more")), out = outOfFocus(main, "river");
  if (t == null) return;
  const by = new Map();
  for (const r of csvRows(t)) {
    const p = {};
    for (const k in r) {
      const v = r[k];
      if (v === "" || v == null) continue;
      p[k] = k === "names_local" || k === "lakes" ? LISTED(v) : /^(river_km|drawn_km|show_km|lvl|width_m|width_max_m|mouth_lon|mouth_lat)$/.test(k) ? +long(v) : v;
    }
    if (/^Q\d+$/.test(p.river)) p.wikidata = p.river;
    if (out?.(p.river)) p.unfocused = true;   // (a river's id is its Wikidata item where it has one: code/tools/map/lite.py river_ids)
    by.set(p.river, p);
  }
  for (const h of heads) Object.assign(h, by.get(h.river));
}
// a layer of its own file: its full copy, its rows (and, the first time, their names in the index), its trees; the coarser copies after it
// (`used`: what keeps it from being let go: RELEASE)
export async function addLayer(name) {
  const L = LAYERS[name], T = await readCopy(name, 0);
  if (!T) return null;
  if (!L.known) { for (const k of L.keys) Map0[k] = thingsOf(objectsOf[name], k); L.indexIt(Map0); L.known = true; }
  for (const k of L.keys) trees[k] = tree(Map0[k]);
  L.ready = true; L.last = Date.now();
  readCopy(name, 1); readCopy(name, 2);
  showStats(); redraw();
  return T;
}
export const LAYERS = {
  rivers: { keys: ["rivers"], used: () => on("rivers"), indexIt: (L) => indexRivers(L) },
  transport: { keys: ["motorways", "railways"], used: () => on("motorways") || on("railways"), indexIt: (L) => indexLines(L, ["motorways", "railways"]) },
  roads: { keys: ["roads"], used: () => on("motorways") && S.zoom >= ROAD_TIERS[0], indexIt: (L) => indexLines(L, ["roads"]) },
  pipelines: { keys: ["pipelines"], used: () => on("pipelines"), indexIt: (L) => indexLines(L, ["pipelines"]) },
  parks: { keys: ["parks"], used: () => on("monuments") && S.zoom >= PARK_ZOOM, indexIt: () => { } },   // (parks.js: the monuments' areas, found as their points)
  bio: { keys: ["realms", "biomes", "ecoregions"], read: () => loadBio(), used: () => mode() === "bio" || ["realms", "biomes", "ecoregions"].some(groupsOn) },
  history: { keys: ["hregions"], read: () => loadHistory(), used: () => mode() === "history" },
};
export const FILE_OF = { hperiods: "history", ...Object.fromEntries(Object.entries(LAYERS).flatMap(([name, L]) => L.keys.map((k) => [k, name]))) };
export const loads = {}, layerLoad = (name) => loads[name] ??= (LAYERS[name].read ?? (() => addLayer(name)))();
S.restLoaded = false;
// (#find=Amazonas&id=BR-AM: of the things of that name the one with that wikidata or iso id -- the state of Brazil, not
//  Venezuela's, nor the river -- else, as without an id, the first, one of the day shown before)
const idsOf = (e) => { const p = e.feats?.[0]?.properties ?? {}; return [p.wikidata, p.iso]; };
const byId = (r, id) => id && r.find((e) => idsOf(e).includes(id));
export function foundWhenCome() {                                          // (#find=...: what the link names, once a layer of it has come)
  if (!S.pendingFind) return;
  const r = search(S.pendingFind), e = byId(r, S.pendingId) || r.find(inSpan) || r[0];
  if (e) { S.pendingFind = S.pendingId = null; $("q").value = e.name; select(e); }
}
export function wanted() {
  if (!S.src || !S.restLoaded) return;
  loadPlates(redraw).then(foundWhenCome);
  loadZones(redraw).then(foundWhenCome);
  loadVoyages(redraw).then(foundWhenCome);
  loadCurrents(redraw).then(foundWhenCome);                        // (the ocean currents: one small file)                         // (the voyages of discovery: one small file, read once)                           // (the time zones: a small table, read once -- found by name on any map)                          // (the plates: one small file, read once -- found by name with their layer off)
  for (const name in LAYERS) if (LAYERS[name].used() || S.pendingFind) layerLoad(name).then(foundWhenCome);
}
// RELEASE: a layer not in use for a few minutes is let go -- its points (tens of MB, the historical map's more) -- and read
// again when wanted (from the browser's cache, in a moment). Its names stay in the index, so it is still found: chosen, it comes back first.
export const RELEASE_MS = 3 * 60 * 1000;
export function letGo(name) {
  const L = LAYERS[name];
  if (name === "history") { for (const k in objectsOf.history ?? {}) for (const g of objectsOf.history[k].geos) if (g) releaseRows(g); S.H0 = null; S.histNow = null; delete objectsOf.history; L.known = false; }
  else for (const k in objectsOf[name]) { for (const g of objectsOf[name][k].geos) if (g) releaseRows(g); objectsOf[name][k].geos = []; }
  for (const k of L.keys) { freeTree(trees[k]); delete trees[k]; }
  delete lineFiles[name]; delete loads[name];
  L.ready = false;
  if (name === "bio") S.src.bio = null;
  if (name === "history") S.src.hist = null;
}
export function releaseUnused() {
  const now = Date.now();
  for (const name in LAYERS) { const L = LAYERS[name];
    if (L.used() || !L.ready || S.keepLayer?.(name)) L.last = now;   // (S.keepLayer: ranks.js -- a ranking or its game of rivers)
    else if (now - L.last > RELEASE_MS) letGo(name);
  }
}
// START WHERE THE VISITOR IS (no #at= link): the browser's position, asked once and used only to turn the view to it --
// never sent anywhere, never kept -- at the full map's first step in from the small copy's (geom.js COPIES: the small
// copy is drawn down to 4 km a pixel, view.js; a step in, twice as close, 2 km a pixel: a country round the visitor).
// On a refusal, an error or no answer in HERE_MS the world view stays; once the map has been moved, zoomed or
// something chosen, a late answer turns nothing.
const HERE_MS = 5000;
function startHere() {
  if (!navigator.geolocation) return;
  const r0 = [...S.rotate], z0 = S.zoom;
  const untouched = () => S.rotate[0] === r0[0] && S.rotate[1] === r0[1] && S.zoom === z0 && !S.sel && !S.drag && !S.pinch;
  navigator.geolocation.getCurrentPosition((p) => {
    if (!untouched() || !S.proj) return;
    const { longitude: lon, latitude: lat } = p.coords, km = COPIES[1].km / 1.25 / 2, base = S.proj.scale() / S.zoom;
    S.rotate = [-lon, -lat, 0]; S.zoom = Math.min(MAX_ZOOM, R_KM / (km * base)); setup(); draw();
  }, () => { }, { timeout: HERE_MS, maximumAge: 10 * 60 * 1000 });
}
// THE NAMED AREAS' FILES (2026-12-03, code/tools/map/lite.py named_files): data/map/islands.csv, ranges.csv, deserts.csv, peninsulas.csv, areas.csv --
// a row an item, its `shapes` its rows of world.txt's @areas and @islands (which hold only their shapes): the names put
// back on those rows (an item in parts: the same names on each). A world.txt of the old kind, its names its own, is kept.
const NAMED = ["islands", "ranges", "deserts", "peninsulas", "seas", "areas"];
async function namesOn(O) {
  const pairs = await Promise.all(NAMED.map((n) => Promise.all([listText(n, "main"), listText(n, "more")])));
  const texts = pairs.map(([a, b]) => mergeList(a, b)), outs = pairs.map(([a]) => outOfFocus(a));
  if (texts.some((t) => t == null) || O.areas?.rows || O.islands?.rows) return;
  const rows = { areas: Array.from({ length: O.areas?.n || 0 }, () => ({})), islands: Array.from({ length: O.islands?.n || 0 }, () => ({})), lakes: Array.from({ length: O.lakes?.n || 0 }, () => ({})) };
  const num = (v) => v === "" ? undefined : +long(v), str = (v) => v || undefined, list = (v) => v ? v.split("|") : undefined;
  for (const [ti, t] of texts.entries()) {
   const every = Object.fromEntries((/^# every row: (.*)$/m.exec(t)?.[1] || "").split(", ").filter(Boolean).map((kv) => [kv.slice(0, kv.indexOf(" ")), kv.slice(kv.indexOf(" ") + 1)]));   // (said once: "kind desert, mask land")
   for (const r0 of csvRows(t)) {
    const r = new Proxy(r0, { get: (o, k) => o[k] ?? every[k] ?? "" });
    const p = { name: r.name.replace(/^-\s+/, "").replace(/\s*\[[^\]]*\]\s*$/, ""), kind: r.kind,   // (an archipelago's island: "- Gozo [Maltese Islands]" -- code/tools/map/lite.py archipelagos)
                mask: r.mask, rank: num(r.rank), wikidata: str(r.wikidata), wikipedias: num(r.wikipedias), label: [+r.lon, +r.lat],
                name_en: str(r.name_en), name_local: list(r.name_local), part_of: str(r.part_of), src: str(r.src), area_km2: num(r.area_km2), area_all_km2: num(r.area_all_km2), countries: list(r.countries) || [], unfocused: outs[ti]?.(r.shapes) };
    for (const sh of r.shapes.split("|")) { const [o, i] = sh.split(" "); if (rows[o]?.[+i]) rows[o][+i] = p; }
   }
  }
  if (outs[NAMED.indexOf("islands")]) for (const r of rows.islands) if (!r.name) r.unfocused = true;   // (FOCUS: an island of no row is in no main file either)
  if (outs.some(Boolean)) for (const r of rows.areas) if (!r.name && !r.kind) r.unfocused = true;   // (nor an area of no list's row: 2026-12-18)
  if (O.areas) O.areas.rows = rows.areas;
  if (O.islands) O.islands.rows = rows.islands;
  const lakesMain = await listText("lakes", "main"), lakes = mergeList(lakesMain, await listText("lakes", "more")), lakeOut0 = outOfFocus(lakesMain);   // (the lakes: world.txt's rows their shapes only)
  // (2026-12-17, the user's: "the Missouri has a gap past the Cheyenne" -- Lake Oahe, not in lakes.main.csv, was hidden in
  //  focus and the river with it: a lake a river of rivers.main.csv flows through -- its `lakes`, items or names -- is in focus too)
  const riversMain = await listText("rivers", "main"), through = new Set(riversMain ? csvRows(riversMain).flatMap((r) => (r.lakes || "").split("|").filter(Boolean)) : []);
  const lakeOut = lakeOut0 && ((shapes, r) => lakeOut0(shapes) && !through.has(r.wikidata) && !through.has(r.name));
  if (lakes != null && O.lakes) {
    for (const r of csvRows(lakes)) {
      const p = { name: r.name || undefined, type: r.kind || "lake", area_km2: num(r.area_km2), countries: list(r.countries) || [], label: [+r.lon, +r.lat],
                  name_local: str(r.name_local), wikidata: str(r.wikidata), unfocused: lakeOut?.(r.shapes, r) };
      for (const sh of r.shapes.split("|")) {
        const [o, i] = sh.split(" ");
        if (!rows[o]?.[+i]) continue;
        // (a lake that is also a water area -- the Caspian, lite.py: Natural Earth's sea, its whole outline -- is a lake there too,
        //  named as a sea of its size is)
        rows[o][+i] = o === "areas" ? { ...p, kind: "lake", mask: "water", rank: p.area_km2 >= 1e5 ? 1 : p.area_km2 >= 1e4 ? 2 : 3 } : p;
      }
    }
    O.lakes.rows = rows.lakes;
  }
}
export async function load() {
  const kept = await startOffline();
  await loadWasm();
  showVersion(kept);
  // (2026-12-17, the user's: "the map is slow to load -- main first and more afterwards, small first, large after") THE
  // ORDER OF THE FILES: all of them were asked for at once, the 15 MB world.txt queued behind the rivers, the transport
  // and 40 lists (six at a time to a server); now the world first and alone at high priority, with the main lists (a few
  // kB: their names are the first drawn), and the rest -- the more lists, the other line layers, the flags -- once the
  // world is in, at low priority
  const names = [...Object.values(POINT_FILES), ...NAMED, "rivers", "lakes"];
  fetchText(`${COPIES[0].dir}world.txt`, "high");
  for (const n of names) fetchText(`${n}.main.csv`, "high");
  fetchText(`${COPIES[0].dir}world.txt`).then(() => {
    for (const f of [...names.map((n) => `${n}.more.csv`), "rivers.txt", "transport.txt", ...Flags.FILES.map((f) => `flags/${f}.txt`)]) fetchText(f, "low");
  });
  const world = await readCopy("world", 0);
  if (!world) { $("stats").textContent = "no data/world.txt yet (README.md)"; return; }
  S.src = { world };
  const L = Map0, O = objectsOf.world;
  await namesOn(O);
  const islands = thingsOf(O, "islands");
  // (the land is the continents and the islands; a named island is an area too -- one row in the file, its name on it)
  Object.assign(L, { land: [...thingsOf(O, "continents"), ...islands], countries: thingsOf(O, "countries"), regions: thingsOf(O, "regions"), lakes: thingsOf(O, "lakes"), cb: thingsOf(O, "country_borders"), rb: thingsOf(O, "region_borders"),
    areas: [...thingsOf(O, "areas"), ...islands.filter((f) => f.properties.name).map((f) => f.named({ kind: "island", mask: "land", ...f.properties }))] });
  for (const k of ["land", "countries", "lakes", "cb", "rb", "areas", "regions"]) trees[k] = tree(L[k]);
  buildIndex();
  idOf.countries = new Map(L.countries.map((f, i) => [f.properties.iso, i]));
  legend(); showStats();
  const h = new URLSearchParams(location.hash.slice(1));      // (#find=Alps&proj=Mollweide: a link to one thing)
  if (h.get("proj") && PROJ[h.get("proj")]) $("proj").value = h.get("proj");
  // (#groups=[...]: a map of groups; #bio=PA,E345,B7 or #countries=SK,CZ: one list shown -- a range, say)
  if (h.get("groups")) { try { S.groups = JSON.parse(h.get("groups")); S.linked = true; } catch (e) { } }
  const list = (s, layerOf) => s.split(",").map((x) => x.trim()).filter(Boolean).map((x) => `${layerOf(x)}:${x}`);
  if (h.get("bio")) { const items = list(h.get("bio"), bioLayerOf); S.groups.push({ name: "shown", color: GROUP_COLOURS[S.groups.length % GROUP_COLOURS.length], items }); S.linked = true;
    if (!h.get("mode")) h.set("mode", "bio"); if (!h.get("level") && items.length) h.set("level", items[0].split(":")[0]); }
  if (h.get("countries")) { S.groups.push({ name: "shown", color: GROUP_COLOURS[S.groups.length % GROUP_COLOURS.length], items: list(h.get("countries"), () => "countries") }); S.linked = true;
    if (!h.get("mode")) h.set("mode", "political"); }
  if (h.get("level") && $("biolevel").querySelector(`[value="${h.get("level")}"]`)) $("biolevel").value = h.get("level");
  if (h.get("date")) setDay(h.get("date"));
  if (h.get("mode") && $("mode").querySelector(`[value="${h.get("mode")}"]`)) { $("mode").value = h.get("mode"); modeChanged(false); }
  renderGroups();
  // (2026-12-17: SMALL FIRST -- the first frame waited for nothing but the full world, and a whole-world view drew all of
  //  its 15 MB of lines before the coarse copies were read: 17 s headless. The copy the view wants is read first --
  //  and a link's own view (#view=, #at=) is set before that: at its zoom the full copy may be the one wanted)
  const coarse = [null, readCopy("world", 1), readCopy("world", 2)], ready = async () => { const need = pick(); if (need) await coarse[need]; };
  let view = null; try { view = h.get("view") && JSON.parse(h.get("view")); } catch (e) { }   // (#view=: a view copied with Shift+D -- ui.js copyView)
  if (view) {
    if (view.proj && PROJ[view.proj]) $("proj").value = view.proj;
    if (view.mode && $("mode").querySelector(`[value="${view.mode}"]`) && view.mode !== $("mode").value) { $("mode").value = view.mode; modeChanged(false); }
    S.rotate = view.rotate; S.zoom = view.zoom; setup(); await ready(); draw();
  } else if (h.get("at") && !h.get("find")) {                          // (#at=lat,lon[,zoom]: what is at that spot)
    const [lat, lon, z] = h.get("at").split(",").map(Number);
    S.rotate = [-lon, -lat, 0]; S.zoom = Math.min(MAX_ZOOM, z || 4); setup();
    if (z > MAX_ZOOM) { S.zoom = Math.min(zoomCap([lon, lat]), z); setup(); }   // (closer only in a city with a detail map: city.js)
    await ready(); draw(); identifyAt([lon, lat], S.proj([lon, lat]));
  } else { setup(); await ready(); draw(); if (!h.get("find")) startHere(); }
  readCopy("world", 1); readCopy("world", 2);                     // (not waited for: the full file draws till then)
  await Promise.all([
    layerLoad("rivers"), layerLoad("transport"),
    ...Object.entries(POINT_FILES).map(([k, f]) => getList(f, (d) => { if (S.src[k]) return; S.src[k] = d; points[k] = pointTree(d); redraw(); })   // (main's rows: drawn at once)
      .then((d) => { if (!d) return; S.src[k] = d; points[k] = pointTree(d); indexPoints(k); showStats(); redraw();     // (all: drawn, found)
      if (k === "events") return loadWars(); })),                // (the wars: groups of the events, found by name)
    fetchText("unions.csv").then((t) => { if (t) { indexUnions(t); showResults(); } }),   // (the EU, ASEAN...: search.js)
    Promise.all(Flags.FILES.map((f) => fetchText(`flags/${f}.txt`))).then((ts) => { if (ts.some((t) => t == null)) return;   // (data/flags/*.txt, joined)
      S.flagLib = Flags.library(ts.join("\n")); if (S.flagLib.errors.length) console.warn("data/flags/*.txt:", S.flagLib.errors);
      showResults(); }),
  ]);
  S.restLoaded = true;
  // (#find=Alps: once all but the two maps of their own are in -- the Rhine is no state's name, Berlin the city before the state)
  if (h.get("find")) {
    const r = search(h.get("find")), e = byId(r, h.get("id")) || r.find(inSpan) || r[0];
    if (e) { $("q").value = e.name; select(e); } else { S.pendingFind = h.get("find"); S.pendingId = h.get("id"); }
  }
  wanted();
}
// a table of points (data/map/cities.csv, monuments.csv, natural_points.csv, airports.csv, events.csv: a header line, one a line,
// `lon` and `lat` its place) read into one shape, so all of them are drawn, found and named alike
export function pointsOf(rows) {
  const NUM = new Set(["population", "visitors", "visitors_year", "wikipedias", "level", "passengers", "passengers_year", "elevation_m", "rank", "reactors", "capacity", "length", "depth", "span", "lon1", "lat1", "lon2", "lat2"]);
  return { features: rows.map((r) => {
    const p = {};
    for (const k of rows.columns) if (k !== "lon" && k !== "lat" && r[k] !== "") p[k] = NUM.has(k) ? +r[k] : r[k];
    return { geometry: { coordinates: [+r.lon, +r.lat] }, properties: p };
  }) };
}
// the biogeographic layer (generated/map/bio.txt): only when wanted (its map, a group of its, a link), as it is only for its
// own map, its names and the ecoregion under a click
S.pendingFind = null;
export const bioLayerOf = (id) => /^E\d+$/.test(id) ? "ecoregions" : /^B\d+$/.test(id) ? "biomes" : "realms";
export async function loadBio() {
  const L = LAYERS.bio, first = !L.known, bio = await readCopy("bio", 0);
  if (!bio) { $("mode").querySelector('[value="bio"]').disabled = true; return; }
  if (first) { const O = objectsOf.bio; for (const k of L.keys) B0[k] = thingsOf(O, k); }
  const B = B0;
  for (const k of L.keys) trees[k] = tree(B[k]);
  S.src.bio = bio; L.known = true; L.ready = true; L.last = Date.now();
  readCopy("bio", 1); readCopy("bio", 2);
  if (first) {
    for (const k of ["realms", "biomes", "ecoregions"]) idOf[k] = new Map(B[k].map((f, i) => [f.properties.id, i]));
    const realm = Object.fromEntries(B.realms.map((f) => [f.properties.id, f.properties.name])), biome = Object.fromEntries(B.biomes.map((f) => [f.properties.id, f.properties.name]));
    const count = (k, v) => B.ecoregions.filter((f) => f.properties[k] === v).length;
    B.realms.forEach((f, i) => addToIndex({ cat: "bio", name: f.properties.name, alt: f.properties.id, kind: "biogeographic realm", feats: [f], ids: [i], layer: "realms", mask: "land", at: f.properties.label, weight: 5e9, info: [`${count("realm", f.properties.id)} ecoregions`] }));
    B.biomes.forEach((f, i) => addToIndex({ cat: "bio", name: f.properties.name, alt: f.properties.id, kind: "biome", feats: [f], ids: [i], layer: "biomes", mask: "land", weight: 4e9, info: [`${count("biome", f.properties.id)} ecoregions`] }));
    B.ecoregions.forEach((f, i) => { const p = f.properties;
      addToIndex({ cat: "bio", name: p.name, alt: p.id, kind: `ecoregion · ${realm[p.realm] || "no realm"}`, feats: [f], ids: [i], layer: "ecoregions", mask: "land", at: p.label, weight: 1e6 + (p.area_km2 || 0),
                   info: [biome[p.biome], p.area_km2 ? `${fmt(p.area_km2)} km²` : null, p.id] }); });
  }
  showStats();
  legend(); renderGroups();
  if (mode() === "bio" || S.groups.length) draw();
}
// the historical map (generated/map/history.txt): only when wanted (its map, a link), as it is only for its own map; each country-period
// is found by name (chosen, the map shows a day in its span), a region under a click
S.historyIndexed = false;
export async function loadHistory() {
  const L = LAYERS.history, hist = await readCopy("history", 0);
  if (!hist || !objectsOf.history?.regions) { $("mode").querySelector('[value="history"]').disabled = true; return; }
  S.histNow = null;
  const O = objectsOf.history, P = O.periods.rows, regions = thingsOf(O, "regions"), byState = new Map();
  P.forEach((p, i) => { p._f = dayNum(p.from); p._t = dayNum(p.to); if (!byState.has(p.state)) byState.set(p.state, []); byState.get(p.state).push(i); });
  // (each region's owners as numbers, all in one array: the text it comes as was a third of what this map took)
  const start = new Int32Array(regions.length + 1), from = [], state = [];
  regions.forEach((f, r) => { start[r] = from.length; for (const x of f.properties.held || []) { const k = x.lastIndexOf(":"), s = x.slice(k + 1); from.push(dayNum(x.slice(0, k))); state.push(s === "" ? -1 : +s); } delete f.properties.held; });
  start[regions.length] = from.length;
  S.H0 = { periods: P, byState, held: { start, from: Int32Array.from(from), state: Int32Array.from(state) }, pairs: new Map(), regions };
  trees.hregions = tree(regions);
  S.src.hist = hist; L.ready = true; L.last = Date.now();
  readCopy("history", 1); readCopy("history", 2);
  if (!S.historyIndexed) {
    S.historyIndexed = true;
    const name = new Map(P.map((p) => [p.state, p.name]));
    const years = (p) => `${showYear(yearOf(p.from))}–${showYear(yearOf(p.to))}`;
    P.forEach((p, i) => {
      addToIndex({ cat: "history", name: p.name, kind: `${p.status === "independent" || !p.status ? "state" : p.status} ${years(p)}`, feats: [], ids: [], layer: "hperiods", period: i,
                   mask: "land", at: p.label, weight: 1e5 + (p.area_km2 || 0) / 1e3, span: [p.from, p.to],
                   info: [p.owner != null ? `of ${name.get(p.owner) || p.owner}` : null, p.capital ? `capital ${p.capital}` : null, p.area_km2 ? `${fmt(p.area_km2)} km²` : null,
                          p.source === "basemaps" ? `as mapped for ${showYear(yearOf(p.from))}, until the next map` : `${p.from} to ${p.to}`, p.precision === 1 ? "borders approximate" : null] }); });
  }
  showStats();
  if (mode() === "history") draw();
}
export const inSpan = (e) => e.span && dayNum(e.span[0]) <= dayNum(histDay()) && dayNum(histDay()) <= dayNum(e.span[1]);

// the wiring that ran at the script's top level, in its order (main.js calls the modules' inits in section order)
export function init() {
  setInterval(releaseUnused, 30000);
}
