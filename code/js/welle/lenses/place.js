// lenses/place.js -- PLACE: a country, region, sea, range, island, lake, river, city, peak, monument or battle the notes
// name, on a globe turned to it (lenses/globe.js): its outline filled, a river's line, a point -- with the other places
// of its section as dots beside it (a click on one chooses its line). A line naming no place but with places under it
// (a header, a war's battles, a country's cities) shows them ALL, the globe fitted round them. Else the place of a line
// above it (the items under `Rome` stay on Rome). code/tools/welle/links.py matched the names to the map's.
import { D, el, label, isHead, headerAbove } from "../data.js";
import { onLine, linkOf, caption, fillArea, sizeOf, canvas, outLink, factRow } from "./util.js";
import { loadGeo, globe } from "./globe.js";
import { chooseLine } from "../select.js";

const GROUP_MIN = 3, GROUP_MAX = 80;                                    // (places under a line: shown together from 3, at most 80)

// a place of a line: [name, kind, lon, lat, what, the map's name where not the same] from links.json
function placeById(id, fi, li) {
  const place = D.links.places[id];
  return place ? { id, name: place[0], kind: place[1], lon: place[2], lat: place[3], what: place[4], onMap: place[5] ?? place[0], fi, li } : null;
}
const placeOf = (fi, li) => { const id = linkOf(fi, li)?.place; return id ? placeById(id, fi, li) : null; };
// the places a line LISTS after its colon (`Hoover Dam: USA, Colorado River, Lake Mead`; code/tools/welle/links.py) -- on the
// line's own globe without a line to choose (it is this one); among a section's places with it (`line`: that line)
const listedIn = (fi, li, line = null) => (linkOf(fi, li)?.places ?? []).map((id) => placeById(id, fi, line)).filter(Boolean);
// (with its id where the map has it too -- wikidata, iso -- so the map opens this one of the namesakes: code/tools/welle/links.py)
const MAP_ID = /^(Q\d+|[A-Z]{2,3}(-[A-Z0-9]+)?)$/;
const onMapLink = (s, title) => {
  const id = s.id.slice(2), find = `#find=${encodeURIComponent(s.onMap)}` + (MAP_ID.test(id) ? `&id=${id}` : "");
  return outLink("on the map ↗", `map.html${find}`, title);
};

// the places named in lines a..b (each place once, at its first line), cached
const named = new Map();
function placesIn(fi, a, b) {
  const k = `${fi}:${a}:${b}`;
  if (!named.has(k)) {
    const out = [], seen = new Set();
    for (let j = a; j <= b && out.length < GROUP_MAX; j++) {
      for (const p of [placeOf(fi, j), ...listedIn(fi, j, j)]) if (p && !seen.has(p.id)) { seen.add(p.id); out.push(p); }
    }
    named.set(k, out);
  }
  return named.get(k);
}
const placesUnder = (fi, li) => placesIn(fi, li + 1, D.files[fi].end[li]);

// the section a line is in: its nearest header above
// (not the file's title, `H`: all of the file is under it)
const sectionOf = (fi, li) => headerAbove(fi, li, (k) => k !== "H" && isHead(k));
// a line's neighbours: the places of its section -- or, in a file without headers (economy/states: a country a line,
// a blank line between the Gulf's and North Africa's), of its paragraph
function neighboursOf(fi, li) {
  const head = sectionOf(fi, li);
  if (head >= 0) return placesUnder(fi, head);
  const L = D.files[fi].lines; let a = li, b = li;
  while (a > 0 && L[a - 1][0]) a--;
  while (b < L.length - 1 && L[b + 1][0]) b++;
  return placesIn(fi, a, b);
}

const subjectAt = (fi, li) => {
  const own = placeOf(fi, li), listed = listedIn(fi, li);
  if (own) {
    // (the others: those it lists -- the dam's river and lake; else of its section -- a header naming a place, `France`,
    //  its own: its cities)
    const under = isHead(D.files[fi].lines[li][0]) ? placesUnder(fi, li) : [];
    const near = listed.length ? listed : under.length ? under : neighboursOf(fi, li);
    return { ...own, others: near.filter((p) => p.id !== own.id) };
  }
  if (listed.length) return { group: true, name: label(fi, li, 40), others: listed, tab: `map · ${listed.length}`, listed: true };
  const all = placesUnder(fi, li);
  if (all.length < GROUP_MIN) return null;
  return { group: true, name: label(fi, li, 40), others: all, tab: `map · ${count(all)}` };
};
const count = (ps) => ps.length + (ps.length >= GROUP_MAX ? "+" : "");   // (`80+`: the first 80 only are kept)

export default {
  id: "place", label: "map", icon: "◍",
  find: (choice) => onLine(choice, subjectAt),
  show(s, stage) {
    if (s.group) caption(stage, s.name, s.listed ? `${s.others.length} places it names` : `${count(s.others)} places named under it · a click on one chooses its line`);
    else caption(stage, s.name, s.what, onMapLink(s, "the whole map, at this place"));
    const area = fillArea(stage); area.append(el("div", "viz-wait", "loading the globe…"));
    let stop = null, gone = false;
    loadGeo().then((geo) => {
      if (gone) return;
      const { w, h } = sizeOf(area, 220, 200), { c, g } = canvas(w, h - 4);
      c.className = "globe"; c.title = "drag to turn · wheel to zoom · double-click: back to it";
      area.replaceChildren(c);
      const pick = (o) => chooseLine(o.fi, o.li);
      const water = new Set(["river", "lake"]);                         // (a river's course, a lake's outline drawn too)
      const others = s.others.map((o) => (water.has(o.kind) ? { ...o, ...shapeOf(geo, o) } : o));
      const thing = s.group
        ? { lon: 0, lat: 0, point: false, others, fit: true, pick }
        : { lon: s.lon, lat: s.lat, name: s.name, others, pick, ...shapeOf(geo, s) };
      stop = globe(c, g, w, h - 4, geo, thing);
    }).catch((e) => {
      console.warn("welle globe:", e);
      if (!gone) area.replaceChildren(el("div", "pane-hint", "The globe's data could not be loaded (data/geo.json: build/links.py writes it)."));
    });
    return () => { gone = true; stop?.(); };
  },
  facts(s) {
    if (s.group) return factRow(`${count(s.others)} places`, " " + s.others.slice(0, 12).map((p) => p.name).join(", ") + (s.others.length > 12 ? " …" : ""));
    const coord = s.lon || s.lat ? `${Math.abs(s.lat).toFixed(2)}° ${s.lat >= 0 ? "N" : "S"}, ${Math.abs(s.lon).toFixed(2)}° ${s.lon >= 0 ? "E" : "W"}` : "";
    return factRow(s.name, ` ${s.what}${coord ? " · " + coord : ""} · `,
      onMapLink(s));
  },
};

// a place's outline (a country, a lake) or line (a river), from geo.json's shapes
function shapeOf(geo, s) {
  const shape = geo.shapes[s.id];
  if (!shape) return {};
  return s.kind === "river" ? { line: shape } : { rings: shape };
}
