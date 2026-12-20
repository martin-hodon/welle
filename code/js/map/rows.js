// rows.js -- a map list (its .main.csv and .more.csv texts) as typed rows: the JS half of the reader that
// docs/data-structure.md proposes (step 2); the same rows as code/tools/data.py gives (tests/map/rowscheck.mjs checks it).
//
//   import { typedRows } from "./rows.js";
//   const rows = typedRows(mainText, moreText, "cities");   // (the name: for a list's own readings, mines' output)          // [{name, lon, lat, population, country, country_name, main...}]
//
// What it gives beyond csvRows (data.js):
//  * numbers as numbers: a column whose every filled cell is a whole number as integers (years, levels, ranks), one with
//    decimals or short numbers (6.7k, 1.4M) as numbers; an empty cell null;
//  * the group lines as fields: <Africa> / <gold> as `group`, [DE] Germany as `country` and `country_name`, [DE-BW] Baden-
//    Württemberg as `region` (when the row has none) and `region_name`;
//  * the name cleaned: "- Omdurman [Khartoum]" -> name Omdurman, beside Khartoum, child true; "Al Ahsa/Hofuf" -> aka;
//  * `|` cells as arrays for the listed columns; `main`: true for the .main.csv's rows.
// No d3 and no fetch here: the texts come in, so node runs it too.

const SHORT = /^-?\d+(\.\d+)?[kM]?$/, WHOLE = /^-?\d+$/, TYPES = /^#\s*types:\s*(.*)$/;
const DECOR = /^(-\s+)?(.*?)(?:\s*\[([^\]]*)\])?$/;
export const LISTED = new Set(["countries", "names_local", "lakes", "shapes", "classes", "label"]);
export const TEXT = new Set(["wikidata", "osm", "iata", "icao", "river", "mouth_id", "name", "region", "country", "keep", "date",
  "precision", "calendar", "kind", "place", "status", "type", "lvl_name"]);

// (one CSV line -> its cells, quotes as Python's csv module reads them: "a ""b""", c)
export function cells(line) {
  const out = []; let i = 0;
  for (;;) {
    let v = "";
    if (line[i] === '"') {
      i++;
      for (;;) {
        const j = line.indexOf('"', i);
        if (j < 0) { v += line.slice(i); i = line.length; break; }
        v += line.slice(i, j);
        if (line[j + 1] === '"') { v += '"'; i = j + 2; } else { i = j + 1; break; }
      }
      const k = line.indexOf(",", i);                       // (anything after the closing quote, up to the comma: kept)
      v += k < 0 ? line.slice(i) : line.slice(i, k); i = k < 0 ? line.length : k;
    } else {
      const k = line.indexOf(",", i);
      v = k < 0 ? line.slice(i) : line.slice(i, k); i = k < 0 ? line.length : k;
    }
    out.push(v);
    if (i >= line.length) return out;
    i++;                                                    // (the comma)
  }
}

const long = (v) => { const m = { M: 1e6, k: 1e3 }[v.slice(-1)]; return m ? parseFloat(v) * m : parseFloat(v); };

function declared(text) {
  for (const line of text.split("\n")) {
    const m = TYPES.exec(line);
    if (m) return Object.fromEntries(m[1].split(/\s+/).filter((w) => w.includes("=")).map((w) => [w.slice(0, w.indexOf("=")), w.slice(w.indexOf("=") + 1)]));
  }
  return {};
}

function groups(line, at) {
  if (line[0] === "<") return { group: line.slice(1, line.indexOf(">")) };
  const close = line.indexOf("]"), code = line.slice(1, close < 0 ? undefined : close), name = close < 0 ? "" : line.slice(close + 1).trim();
  if (code.includes("-") && at.country && code.startsWith(at.country + "-")) return { ...at, region_group: code, region_name: name };
  const keep = "group" in at ? { group: at.group } : {};
  if (code.includes("-")) return { ...keep, country: code.split("-")[0], country_name: "", region_group: code, region_name: name };   // (a region under no line of its country)
  return { ...keep, country: code, country_name: name };
}

// (each column's unit, as the files' headers say it in words: code/tools/data.py UNITS, the same)
export const UNITS = {
  "*": { lon: "°", lat: "°", mouth_lon: "°", mouth_lat: "°", lon1: "°", lat1: "°", lon2: "°", lat2: "°", opened: "year", closed: "year", wikipedias: "Wikipedias" },
  cities: { population: "people" }, airports: { passengers: "passengers/year" }, bridges: { length: "m", span: "m" },
  caves: { length: "m", depth: "m", visitors: "visitors/year" }, dams: { height: "m" }, nuclear: { capacity: "MW", reactors: "reactors" },
  mines: { output: "t/year, or ct/year where output_unit is ct" }, natural_points: { elevation_m: "m" },
  monuments: { visitors: "visitors/year", visitors_year: "year" },
};
const SUFFIX = [["_km2", "km²"], ["_km", "km"], ["_mw", "MW"], ["_m", "m"]], OUTPUT = /^([\d.]+[kM]?)\s*(t|kt|Mt|ct)$/;

// {column: unit} for a list's columns that have one
export function units(name, cols) {
  const out = {};
  for (const c of cols) {
    const u = UNITS[name]?.[c] ?? UNITS["*"][c] ?? SUFFIX.find(([s]) => c.endsWith(s))?.[1];
    if (u) out[c] = u;
  }
  return out;
}

// (the facts table's values behind a list's short column: code/tools/data.py EXACT, the same)
export const EXACT = { cities: { population: ["population", "wikidata", ""] }, airports: { passengers: ["passengers", "iata", "iata:"] } };
// generated/map/facts.csv's text -> Map "id property" -> value
export function factsOf(text) {
  const out = new Map(); let head = null;
  for (const line of (text || "").split("\n")) {
    if (!line || line[0] === "#") continue;
    const v = cells(line);
    if (!head) { head = v; continue; }
    out.set(v[0] + " " + v[1], parseFloat(v[2]));
  }
  return out;
}
// (a number to two significant digits, halves up: lists.py short's rounding, without its writing)
const two = (v) => { if (!v) return 0; const e = Math.floor(Math.log10(Math.abs(v))) - 1, r = Math.floor(Math.abs(v) / 10 ** e + 0.5) * 10 ** e; return v < 0 ? -r : r; };
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));

// facts (factsOf's Map): a short cell takes the exact value where it rounds to it, as data.py rows(name, exact=True)
export function typedRows(mainText, moreText, name = "", facts = null) {
  const out = [], sets = []; let cols = null, types = {}, head = null;
  for (const [part, text] of [["main", mainText || ""], ["more", moreText || ""]]) {
    types = { ...types, ...declared(text) };
    let at = {};
    for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
      if (!line || line[0] === "#") continue;
      if (cols === null || line === head) { head = line; cols = cells(line); continue; }   // (the .more.csv's own header: the same as the main's)
      if (line[0] === "[" || line[0] === "<") { at = groups(line, at); continue; }
      if (line[0] === "{") {                                // (a hand line, "{Patagonian Archipelago} Chiloé Archipelago; ...": out.sets, its group's)
        const [nm, ...aka] = line.slice(1, line.indexOf("}")).split("/");
        sets.push({ name: nm.trim(), aka: aka.map((a) => a.trim()), group: at.group ?? at.country ?? "", main: part === "main",
                    members: line.slice(line.indexOf("}") + 1).split(";").map((m) => m.trim()).filter(Boolean) });
        continue;
      }
      const v = cells(line), r = {};
      cols.forEach((c, i) => { r[c] = v[i]; });             // (a short row: its missing cells undefined, as zip leaves them out)
      if (v.length < cols.length) for (const c of cols.slice(v.length)) delete r[c];
      const m = DECOR.exec(r.name ?? "");
      if (m && r.name !== undefined) {
        const parts = m[2].split("/");
        r.name = parts[0].trim();
        if (parts.length > 1) r.aka = parts.slice(1).map((p) => p.trim());
        if (m[3]) r.beside = m[3];
        if (m[1]) r.child = true;
      }
      for (const [k, x] of Object.entries(at)) {
        if (k === "region_group") { if (!r.region) r.region = x; } else if (!r[k]) r[k] = x;
      }
      r.main = part === "main";
      out.push(r);
    }
  }
  out.sets = sets;                                          // (the hand lines: a conurbation, a mining district, an archipelago of archipelagos)
  if (!out.length) return out;
  const raw = Object.fromEntries(Object.keys(EXACT[name] || {}).map((c) => [c, out.map((r) => r[c] || "")]));
  if (name === "mines") for (const r of out) {                // (output with its unit in the cell: `12 kt` -> 12000, t)
    const m = OUTPUT.exec(r.output || "");
    if (m) { r.output = long(m[1]) * { t: 1, kt: 1e3, Mt: 1e6, ct: 1 }[m[2]]; r.output_unit = m[2] === "ct" ? "ct" : "t"; }
    else { r.output = null; r.output_unit = null; }
  }
  for (const c of cols) {
    if (name === "mines" && c === "output") continue;
    const t = types[c] || "";
    if (LISTED.has(c) || t.endsWith("[]")) { for (const r of out) r[c] = r[c] ? r[c].split("|") : []; continue; }
    if (TEXT.has(c) || ["text", "id", "iso2", "date", "cols"].includes(t) || /^(enum|ref|group)/.test(t)) continue;
    const vals = out.map((r) => r[c]).filter((x) => x);
    if (vals.length && vals.every((x) => WHOLE.test(x))) for (const r of out) r[c] = r[c] ? parseInt(r[c], 10) : null;
    else if (vals.length && vals.every((x) => SHORT.test(x))) for (const r of out) r[c] = r[c] ? long(r[c]) : null;
  }
  if (facts) for (const [c, [prop, idcol, pre]] of Object.entries(EXACT[name] || {})) {
    out.forEach((r, i) => {
      const cell = raw[c][i];
      if (!cell || WHOLE.test(cell) || !r[idcol]) return;   // (a whole number as written is exact already)
      const got = facts.get(pre + r[idcol] + " " + prop);
      if (got !== undefined && near(two(got), two(long(cell)))) { r[c] = got; (r.exact ??= []).push(c); }
    });
  }
  return out;
}
