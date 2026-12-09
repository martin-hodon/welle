// lenses/compare.js -- COMPARE: the items of a section that each say a QUANTITY after their colon, as bars on one scale
// -- Jupiter's moons by size (`Ganymede: 5.3 Mm`), the brain's waves by frequency (`Theta wave: 4-8 Hz`), a drug's trial
// phases by subjects (`phase II: 100-300 subjects`), a market's parts (`oncology: 100 B$`), physics' ladders of energy
// and distance. No data: the notes' own numbers. A range is a bar from its low to its high end, a bound (`<90`, `>180`)
// a bar fading out; numbers of very different sizes (50 times and more) are on a log scale. The chosen item marked, a
// click on another chooses its line.
//
// Only the value right after the colon counts (`Name: 5.3 Mm, largest`) -- or, where there is none, after a definition's
// ` = ` (`Light year (ly): distance light travels in year = 9.5 Pm`): a year in brackets is the time lens's, a list of
// names after the colon the place lens's. A section is compared where 3 or more of its items say a quantity in one
// measure; items in another (a minority) are left out.
import { D, el, label } from "../data.js";
import { caption, fillArea, factRow, rovingFocus } from "./util.js";
import { chooseLine } from "../select.js";

const MIN_ITEMS = 3, MAX_ITEMS = 40, LOG_SPREAD = 50;
const VALUED = 0.5;                                                     // (of a section's items, at least half say one)
const SAME = 0.6;                                                       // (of those, most in the measure compared)

// ---- reading a quantity ------------------------------------------------------------------------------------------------

// a NUMBER as the notes write it: `1,000` and `20 000` (thousands), `1,5` and `1.5` (a decimal), `1/100` (a fraction)
const NUM = String.raw`\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?(?:\/\d+)?`;
// a UNIT right after it: `%`, `B$` or `T$` (money), a word with its powers and per-what (`km`, `l/day`, `m/s`, `km²`)
const UNIT = String.raw`%|[kMBT]\s?\$|[a-zA-Zµ°$][a-zA-Zµ°²³]*(?:\/[a-zA-Z]+)?`;
// the value's start: [bound, a, a's unit, b, b's unit] -- `>100%`, `under 10 pm`, `20-100 subjects`, `10 pm - 10 nm`,
// `100+ My`
const QUANTITY = new RegExp(String.raw`^\s*([<>≤≥]|under |below |over |above )?[~≈]?\s*(${NUM})\+?\s?(${UNIT})?(?:\s*[-–]\s*(${NUM})\s?(${UNIT})?)?`);
const BOUND = { "under ": "<", "below ": "<", "over ": ">", "above ": ">", "≤": "<", "≥": ">" };

const YEARS = /^(BC|AD|BCE|CE|ka|kya|ky|Ma|Mya|Ga|Gya)$/;               // (dates and ages: the time lens's)
const NO_UNIT = /^(st|nd|rd|th|x|right)$/;                              // (`15th century`, `3x lobes`, `2 right angles`)
// (a number GLUED to k, M, B, T is that many: `5M` people, `25k` planes -- spaced, `5 T` is tesla, left a unit)
const GLUED = { k: 1e3, M: 1e6, B: 1e9, T: 1e12 };
// (one measure in its several sizes -- `Triton: 2.7 Mm` among moons of `420 km`, nJ beside J -- compared in its base)
const PREFIX = { f: 1e-15, p: 1e-12, n: 1e-9, µ: 1e-6, u: 1e-6, m: 1e-3, c: 1e-2, k: 1e3, M: 1e6, G: 1e9, T: 1e12, P: 1e15, E: 1e18 };
const BASES = new Set(["m", "g", "t", "s", "J", "W", "Wh", "Hz", "V", "A", "l", "L", "Pa", "eV", "B", "bar"]);
const ALIASES = { MT: "Mt" };
const OTHER = { ly: ["m", 9.4607e15], pc: ["m", 3.0857e16] };          // (a measure's other units: light years, parsecs in metres)

// a unit as a base and a factor: `km/s` -> m/s × 1000, `Mt` -> t × 1e6, `subjects` -> subjects × 1 -- prefixes as many
// as the notes stack where SI has none so big or small (`µfJ`, a millionth of a femtojoule; `kPPJ`, the Sun's year)
function unitScale(unit) {
  const [top, per] = unit.split("/"), u = ALIASES[top] ?? top, tail = per ? "/" + per : "";
  let i = 0, k = 1;
  while (!BASES.has(u.slice(i)) && !OTHER[u.slice(i)] && PREFIX[u[i]]) k *= PREFIX[u[i++]];
  const b = u.slice(i);
  if (!BASES.has(b) && !OTHER[b]) return { base: unit, k: 1 };
  return OTHER[b] ? { base: OTHER[b][0] + tail, k: k * OTHER[b][1] } : { base: b + tail, k };   // (`Mly` -> m × 9.5e21)
}

function number(s) {
  if (s.includes("/")) { const [a, b] = s.split("/").map(Number); return a / b; }   // (`1/100`: a frequency)
  if (/^\d{1,3}([ ,]\d{3})+(\.\d+)?$/.test(s)) return Number(s.replace(/[ ,]/g, ""));
  return Number(s.replace(",", "."));
}

// a line's quantity, or null: { lo, hi, bound, unit (its base), shown (as written), text, code }
function quantityOf(fi, li) {
  const t = D.files[fi].lines[li][1], colon = t.indexOf(": ");
  if (colon < 0) return null;
  // (right after the colon -- else after a definition's last ` = `: `Astronomical unit (AU): Sun to Earth = 150 Gm`)
  //  -- words before it, one phrase: not an equation's terms, nor a number in its last two words -- `1atm = 760mm`,
  //  `1 kcal = 4.184 kJ`, `p² + 2pq + q² = 1`; not a list's or a chain's last part -- `…, IV = 100%`, `… -> Equus = …`;
  //  `angle of one second = 30 Pm` a definition, its `1AU` before them)
  const eq = t.lastIndexOf(" = "), after = t.slice(colon + 2), lhs = t.slice(colon + 2, Math.max(colon + 2, eq));
  const defined = eq > colon && !/[\^²³+*,;>→]/.test(lhs) && !/\d/.test(lhs.split(/\s+/).slice(-2).join(" "));
  const value = QUANTITY.test(after) || !defined ? after : t.slice(eq + 3), m = QUANTITY.exec(value);
  if (!m) return null;
  const rest = value.slice(m[0].length);
  // (not a quantity: an expression -- `2π` -- or a mix -- `64% Fe + 36% Ni`, the first number one part of it --
  //  or a run of numbers -- `0/1/P+Q`, a sequence's first terms)
  if (/^\s*[π×^·*/]/.test(rest) || /^[^,]*(\+\s*\d|\d\s*%)/.test(rest)) return null;
  const [, written, a, unitA, b, unitB] = m, bound = BOUND[written] ?? written ?? "";
  let unit = (unitB || unitA || "").replace(/\s/g, ""), k = 1;
  if (YEARS.test(unit) || NO_UNIT.test(unit) || (!unit && /^(1\d{3}|20\d{2})$/.test(a))) return null;   // (`1815`: a year)
  const glued = !/\s/.test(m[0].slice(m[0].indexOf(a) + a.length, m[0].indexOf(unit)));
  if (GLUED[unit[0]] && (unit.length === 1 ? glued : unit.slice(1) === "$")) { k = GLUED[unit[0]]; unit = unit.slice(1); }
  const shown = unit, size = unitScale(unit);
  // (each end in its own unit where it says one: `700 nm - 1 mm`)
  const kA = unitA && unitB ? unitScale(unitA.replace(/\s/g, "")).k : size.k;
  const lo = number(a) * k * kA, hi = b ? number(b) * k * size.k : lo;
  if (!isFinite(lo) || !isFinite(hi)) return null;
  // (a bare whole number -- no unit, no bound, no range, no `5M` -- is a code more than an amount: a phone's prefix, a
  //  colour's digit, a tale's type)
  const code = !unit && k === 1 && !bound && !b && /^\d+$/.test(a);
  return { lo: Math.min(lo, hi), hi: Math.max(lo, hi), bound, unit: size.base, shown, text: m[0].trim(), code };
}

// ---- a section's comparison ----------------------------------------------------------------------------------------------

// how often each value is in a list, most first: [[value, count], ...]
const tally = (xs) => { const n = new Map(); for (const x of xs) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1]); };

// the lines directly under a line (the first MAX_ITEMS; `more`: there were others)
function childrenOf(fi, p) {
  const f = D.files[fi], out = [];
  let j = p + 1;
  for (; j <= f.end[p] && out.length < MAX_ITEMS; j = f.end[j] + 1) out.push(j);
  return { items: out, more: j <= f.end[p] };
}

// a section's comparison, or null (cached by its header: every item of it asks)
const made = new Map();
function comparisonUnder(fi, p) {
  const key = fi + ":" + p;
  if (made.has(key)) return made.get(key);
  const { items, more } = childrenOf(fi, p);
  // (a signed scale -- stars' magnitudes, temperatures -- not as bars from 0: a section with a value below 0 left out)
  if (items.some((j) => /:\s*[<>~≈]?\s*[-−]\d/.test(D.files[fi].lines[j][1]))) { made.set(key, null); return null; }
  const got = items.map((j) => ({ li: j, q: quantityOf(fi, j) })).filter((x) => x.q);
  const [unit, n] = tally(got.map((x) => x.q.unit))[0] ?? ["", 0];
  const rows = got.filter((x) => x.q.unit === unit);
  const ok = n >= MIN_ITEMS && got.length >= VALUED * items.length && n >= SAME * got.length && !rows.every((x) => x.q.code);
  // (the caption's unit: as most of the items write it -- `km`, though compared in metres)
  const out = ok ? { head: p, unit: tally(rows.map((x) => x.q.shown))[0][0], rows, more } : null;
  made.set(key, out);
  return out;
}

// a line's comparisons: the one it is an item of (itself marked), and the one of its own items -- `cancer: 15%` is both,
// a cause of death among the others and a header of the cancers
function comparisonsAt(fi, li) {
  const L = D.files[fi].lines, out = [], p = L[li][2];
  const among = p >= 0 && L[p][0] !== "H" ? comparisonUnder(fi, p) : null;   // (not the file's own items: no one section)
  if (among?.rows.some((r) => r.li === li)) out.push({ ...among, fi, chosen: li });
  const own = comparisonUnder(fi, li);
  if (own) out.push({ ...own, fi, chosen: -1, under: true });
  return out;
}

// ---- drawing ------------------------------------------------------------------------------------------------------------

// a number to read, short: 0.1, 20, 1k, 10M, 1T
function short(v) {
  for (const [k, s] of [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "k"]]) if (v >= k) return +(v / k).toPrecision(3) + s;
  return String(+v.toPrecision(3));
}

// an axis end, a power of ten: in SI's prefixes where the measure has them (`1 pm`, `1 km`; past them `10⁻²¹ J`), else
// short in the caption's unit (`1k subjects`)
const SI = [[1e15, "P"], [1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"], [1e-15, "f"]];
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
function axisEnd(p10, s) {
  const base = s.rows[0].q.unit, [top, per] = base.split("/"), v = 10 ** p10;
  if (!BASES.has(top)) return short(v / unitScale(s.unit).k);
  const tail = per ? "/" + per : "", [k, prefix] = SI.find(([k]) => v >= k * 0.999) ?? [];
  if (prefix != null && v < k * 1000 * 0.999) return `${+(v / k).toPrecision(3)} ${prefix}${top}${tail}`;
  return `10${String(p10).replace(/./g, (c) => SUP[c])} ${top}${tail}`;
}

// the track's scale: where a value is on it, 0..1 -- from 0 linearly, or logarithmically from a power of ten below the
// smallest (so the smallest still shows a bar), where the values span LOG_SPREAD times or more (a 0 at the start)
function scaleOf(rows) {
  // (a `>180` reaching on: room after it for its fading bar, to twice it)
  const values = rows.flatMap((r) => [r.q.lo, r.q.bound === ">" ? 2 * r.q.hi : r.q.hi]), max = Math.max(...values), positive = values.filter((v) => v > 0);
  const min = Math.min(...positive);
  const log = values.every((v) => v >= 0) && positive.length > 1 && max / min >= LOG_SPREAD;
  if (!log) return { log, x: (v) => v / (max || 1) };
  const lo10 = Math.ceil(Math.log10(min)) - 1, hi10 = Math.ceil(Math.log10(max));
  return { log, lo10, hi10, x: (v) => (v > 0 ? (Math.log10(v) - lo10) / (hi10 - lo10) : 0) };
}

let refocus = "";                                                       // (`fi:li` of a row clicked: that row focused again when drawn)

export default {
  id: "compare", label: "compare", icon: "▤",
  find(choice) {
    if (choice.kind !== "line") return [];
    return comparisonsAt(choice.fi, choice.li).map((s) => ({
      ...s, own: true, name: label(choice.fi, s.head, 40),
      tab: s.under ? `${label(choice.fi, s.head, 14)} · ${s.rows.length}` : `compare · ${s.rows.length}`,
    }));
  },
  show(s, stage) {
    const clicked = refocus; refocus = "";                              // (a click's focus for this draw only)
    const { log, lo10, hi10, x } = scaleOf(s.rows);
    const sub = [`${s.rows.length}${s.more ? " (the first)" : ""} compared`, s.unit && "in " + s.unit, log && "log scale", "a click chooses its line"];
    caption(stage, s.name, sub.filter(Boolean).join(" · "));
    const area = fillArea(stage); area.classList.add("cmp");
    const list = el("div", "cmp-rows");
    for (const r of s.rows) list.append(rowOf(s, r, x));
    if (log) {                                                          // (the log scale's ends, under the tracks)
      const ends = el("span", "cmp-ends", el("span", "", axisEnd(lo10, s)), el("span", "", axisEnd(hi10, s)));
      list.append(el("div", "cmp-row cmp-axis", el("span"), ends, el("span")));
    }
    area.append(list);
    rovingFocus(list, ".cmp-row:not(.cmp-axis)");
    // (the chosen row in sight -- a list of 29 in a phone's sheet -- and focused again where a click chose it)
    requestAnimationFrame(() => {
      const on = list.querySelector(".on");
      on?.scrollIntoView({ block: "nearest" });
      if (on && clicked === `${s.fi}:${s.chosen}`) on.focus({ preventScroll: true });
    });
  },
  facts(s) {
    const top = [...s.rows].sort((a, b) => b.q.hi - a.q.hi)[0];
    return factRow(`${s.rows.length} compared`, ` the most: ${label(s.fi, top.li, 30)} (${top.q.text})`);
  },
};

// one item's row: its name, its bar on the track, its value as written
function rowOf(s, r, x) {
  const { lo, hi, bound } = r.q, a = Math.max(0, x(lo)), b = Math.max(a, x(hi));
  // (a value a bar from the start; a range from its low end; `<90` fading in towards 90, `>180` fading out after it --
  //  at least a sliver, so a small one shows)
  const [from, to] = bound === "<" ? [0, b] : bound === ">" ? [a, 1] : lo !== hi ? [a, b] : [0, b];
  const bar = el("span", "cmp-bar" + (bound === "<" ? " below" : bound === ">" ? " above" : ""));
  bar.style.left = from * 100 + "%";
  bar.style.width = Math.max(0.6, (to - from) * 100) + "%";
  const row = el("button", "cmp-row" + (r.li === s.chosen ? " on" : ""),
    el("span", "cmp-name", label(s.fi, r.li, 28)), el("span", "cmp-track", bar), el("span", "cmp-val", r.q.text));
  row.title = D.files[s.fi].lines[r.li][1];
  row.onclick = () => { refocus = `${s.fi}:${r.li}`; chooseLine(s.fi, r.li); };
  return row;
}
