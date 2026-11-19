// chem.js -- the ELEMENTS (#/elements, #/elements/Na): the periodic table coloured by the elements' kinds, each main-group
// element's valence electrons as dots round its symbol; an element chosen shows
//   its electrons   -- the shells as rings round the nucleus, the full inner ones a ring and a number, the outer one's
//                      electrons as dots (Lewis' pairs); its configuration and the outer subshells' orbitals as boxes
//                      with their spins (Hund: each box one ↑ before any gets its ↓);
//   its isotopes    -- those found in nature, by their share: the notes' own (science/elements: `- Rb87: 28%,
//                      radioactive, half-life 50 Gy`) first, else Wikidata's (build/elements.py -> data/elements.json);
//   the notes on it -- the lines naming it (Sodium: yellow color in fire);
//   its compounds   -- the formulas the notes write with it (build/index.py `chem`), by their kind: carbonates,
//                      silicates, oxides... organic ones by their group (alcohols, acids, aromatics); each to its lines.
// And a MOLECULE in 3D (js/mol.js): a ⚛ beside a formula the notation reads -- in the table's lists and in the notes.
import { D, $, el, fold, fileHash, label, crumbs, isHead, colour } from "./data.js";
import { molecule, formulaOf, viewer, CPK, BOND, bondKind } from "./mol.js";
import { mentionsPop } from "./reader.js";
import { showViz, vizWidth } from "./viz.js";

export const SYMBOLS = `H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc
Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac
Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`.split(/\s+/);
const NAMES = `Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus
Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium
Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver
Cadmium Indium Tin Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium
Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold
Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium
Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium
Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson`.split(/\s+/);
const ALSO = { Aluminium: ["Aluminum"], Sulfur: ["Sulphur"], Caesium: ["Cesium"], Tungsten: ["Wolfram"] };
export const Z = Object.fromEntries(SYMBOLS.map((s, i) => [s, i + 1]));

// ---- the kinds (as science/chemistry names them under #Elements), each its colour ----------------------------------
const KINDS = [
  ["alkali", "Alkali metals", "#e8604c", [3, 11, 19, 37, 55, 87]],
  ["earth", "Alkaline earth metals", "#f0a032", [4, 12, 20, 38, 56, 88]],
  ["transition", "Transition metals", "#d4b13c", []],
  ["post", "Post-transition metals", "#7fb069", [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]],
  ["metalloid", "Metalloids", "#3fa796", [5, 14, 32, 33, 51, 52]],
  ["nonmetal", "Nonmetals", "#4a90d9", [1, 6, 7, 8, 15, 16, 34]],
  ["halogen", "Halogens", "#8b6fd0", [9, 17, 35, 53, 85, 117]],
  ["noble", "Noble gases", "#c561b4", [2, 10, 18, 36, 54, 86, 118]],
  ["lanth", "Lanthanides", "#d98a6c", range(57, 71)],
  ["actin", "Actinides", "#b08a5a", range(89, 103)],
];
function range(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
const kindOf = (z) => KINDS.find((k) => k[3].includes(z)) ?? KINDS[2];

// where it stands: [row 1-7, or 9-10 the f-block's rows; column 1-18]
function place(z) {
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  if (z >= 57 && z <= 71) return [9, z - 57 + 3];
  if (z >= 89 && z <= 103) return [10, z - 89 + 3];
  const starts = [3, 11, 19, 37, 55, 87], p = starts.findLastIndex((s) => z >= s), k = z - starts[p];
  const period = p + 2;
  if (period <= 3) return [period, k < 2 ? k + 1 : k + 11];
  if (period <= 5) return [period, k + 1];
  return [period, k < 2 ? k + 1 : k - 14 + 1];                       // (after the 15 of the f-block: Hf in column 4)
}

// ---- the electrons: subshells filled in Madelung's order, the elements that differ as measured --------------------
const ORDER = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s", "4d", "5p", "6s", "4f", "5d", "6p", "7s", "5f", "6d", "7p"];
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const SHIFT = {                                                       // (from one subshell to another: Cr 4s¹ 3d⁵)
  24: [["4s", -1], ["3d", 1]], 29: [["4s", -1], ["3d", 1]], 41: [["5s", -1], ["4d", 1]], 42: [["5s", -1], ["4d", 1]], 44: [["5s", -1], ["4d", 1]],
  45: [["5s", -1], ["4d", 1]], 46: [["5s", -2], ["4d", 2]], 47: [["5s", -1], ["4d", 1]], 78: [["6s", -1], ["5d", 1]], 79: [["6s", -1], ["5d", 1]],
  57: [["4f", -1], ["5d", 1]], 58: [["4f", -1], ["5d", 1]], 64: [["4f", -1], ["5d", 1]], 89: [["5f", -1], ["6d", 1]], 90: [["5f", -2], ["6d", 2]],
  91: [["5f", -1], ["6d", 1]], 92: [["5f", -1], ["6d", 1]], 93: [["5f", -1], ["6d", 1]], 96: [["5f", -1], ["6d", 1]], 103: [["6d", -1], ["7p", 1]],
};
export function config(z) {
  const c = new Map(); let left = z;
  for (const o of ORDER) { if (left <= 0) break; const n = Math.min(CAP[o[1]], left); c.set(o, n); left -= n; }
  for (const [o, d] of SHIFT[z] || []) c.set(o, (c.get(o) || 0) + d);
  for (const [o, n] of c) if (n <= 0) c.delete(o);
  return [...c].sort((a, b) => a[0][0] - b[0][0] || "spdf".indexOf(a[0][1]) - "spdf".indexOf(b[0][1]));
}
const shells = (cfg) => { const s = []; for (const [o, n] of cfg) s[+o[0] - 1] = (s[+o[0] - 1] || 0) + n; return s.map((x) => x || 0); };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
const sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]);
// [Ne] 3s¹: the noble gas before it, then the rest
function short(z, cfg) {
  const core = [86, 54, 36, 18, 10, 2].find((g) => g < z);
  if (!core) return cfg.map(([o, n]) => o + sup(n)).join(" ");
  const inner = new Map(config(core));
  return `[${SYMBOLS[core - 1]}] ` + cfg.filter(([o, n]) => inner.get(o) !== n).map(([o, n]) => o + sup(n)).join(" ");
}
// the valence electrons a main-group element shows round its symbol (1, 2; 3-8 in columns 13-18; helium's 2)
const valence = (z) => { const [, col] = place(z); return z === 2 ? 2 : col <= 2 ? col : col >= 13 && place(z)[0] <= 7 ? col - 10 : 0; };

// ---- the compounds the notes write, by element, by kind ------------------------------------------------------------
const SYM_RE = /[A-Z][a-z]?/g;
// what a formula is made of, counted (Ca(CN)2 -> Ca 1, C 2, N 2; a structure as js/mol.js reads it)
function counts(tok, m) {
  if (m) { const n = {}; for (const a of m.atoms) if (a.el !== "R") n[a.el] = (n[a.el] || 0) + 1; return n; }
  const go = (s) => {
    const n = {}; let i = 0;
    while (i < s.length) {
      let part;
      if (s[i] === "(") { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "(") d++; else if (s[j] === ")" && --d === 0) break; } part = go(s.slice(i + 1, j)); i = j + 1; }
      else if (/[A-Z]/.test(s[i])) { const sym = /^[A-Z][a-z]?/.exec(s.slice(i))[0]; part = { [sym]: 1 }; i += sym.length; }
      else { i++; continue; }
      let d = ""; while (/\d/.test(s[i] ?? "")) d += s[i++];
      for (const [k, v] of Object.entries(part)) n[k] = (n[k] || 0) + v * (d ? +d : 1);
    }
    return n;
  };
  return go(tok.replace(/[.·]/g, ""));
}
const formulaText = (n) => Object.keys(n).sort((a, b) => (a === "C" ? -2 : a === "H" ? -1 : 0) - (b === "C" ? -2 : b === "H" ? -1 : 0) || a.localeCompare(b))
  .map((k) => k + (n[k] > 1 ? n[k] : "")).join("");
export const pretty = (tok) => tok.replace(/([A-Za-z)\]}>])(\d+)/g, (_, a, d) => a + d.replace(/\d/g, (x) => SUB[x]));

const METAL = (s) => !["H", "B", "C", "N", "O", "F", "Si", "P", "S", "Cl", "As", "Se", "Br", "Te", "I", "He", "Ne", "Ar", "Kr", "Xe", "Rn", "R"].includes(s);
const HALO = ["F", "Cl", "Br", "I"];
// its kind: an organic one by its group (from its structure), an inorganic one by its anion
function kindOfCompound(tok, n, m) {
  const els = Object.keys(n), has = (e) => e in n, only = (...a) => els.every((e) => a.includes(e));
  if (/^-|R/.test(tok) && m) return "Functional groups, side chains";
  if (els.length === 1) return "The element itself";
  if (has("C") && (has("H") || m && m.atoms.some((a) => a.el === "C") && !/^(CO|CO2|CS2)$/.test(formulaText(n))) && !/CO3/.test(tok) && !/^(H|Na|K|Ca)?\(?CN\)?\d?$/.test(tok) && !(els.length === 2 && els.every((e) => e === "C" || METAL(e)))) {
    if (!m) return "Organic compounds";
    const A = m.atoms, nb = m.nb, B = m.bonds, ord = (a, b) => B.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))?.o ?? 0;
    const carbonyl = A.map((a, i) => a.el === "C" && nb[i].some((j) => A[j].el === "O" && ord(i, j) === 2));
    const OH = (i) => A[i].el === "O" && nb[i].some((j) => A[j].el === "H");
    if (carbonyl.some((c, i) => c && nb[i].some((j) => OH(j)))) return "Carboxylic acids";
    if (carbonyl.some((c, i) => c && nb[i].some((j) => A[j].el === "O" && ord(i, j) === 1))) return "Esters";
    if (carbonyl.some((c, i) => c && nb[i].some((j) => A[j].el === "N"))) return "Amides";
    if (B.some((b) => b.ar)) return "Aromatic compounds";
    if (carbonyl.some(Boolean)) return "Aldehydes and ketones";
    if (A.some((a, i) => OH(i) && nb[i].some((j) => A[j].el === "C"))) return "Alcohols and sugars";
    if (has("N")) return "Amines";
    if (has("S")) return "Sulfur compounds";
    if (HALO.some(has)) return "Halocarbons";
    if (only("C", "H")) return "Hydrocarbons";
    return "Organic compounds";
  }
  if (/CO3/.test(tok)) return "Carbonates";
  if (/CN/.test(tok) && !/CNO/.test(tok)) return "Cyanides";
  if (has("Si") && has("O") && els.length >= 3) return "Silicates";
  if (/SO4/.test(tok)) return "Sulfates";
  if (/NO3/.test(tok)) return "Nitrates";
  if (/PO4/.test(tok)) return "Phosphates";
  if (/(Cr|Mo|W|Mn)O4/.test(tok)) return "Chromates, molybdates, permanganates";
  if (/Cl?O[234]/.test(tok) && has("Cl")) return "Chlorates";
  if (has("O") && has("H") && !has("C") && els.some(METAL) && /OH/.test(tok)) return "Hydroxides";
  if (els.every(METAL)) return "Alloys";
  if (has("O") && (els.length === 2 || only("O", ...els.filter(METAL)))) return "Oxides";
  if (has("S") && only("S", ...els.filter(METAL))) return "Sulfides";
  if (HALO.some(has) && !has("O")) return "Halides";
  if (has("H") && els.length === 2) return "Hydrides";
  if (has("C") && els.length === 2) return "Carbides";
  if (has("N") && els.length === 2) return "Nitrides";
  return "Other compounds";
}
let ALL = null;                                                       // ([{name, toks, lines, n, m, kind}], by element)
const MOLS = new Map();
// (a molecule js/mol.js reads -- silica's SiO2 not: a crystal's lattice, no molecule of three atoms)
export const mol = (tok) => { if (!MOLS.has(tok)) { const m = molecule(tok); MOLS.set(tok, m && !/^SiO\d*$/.test(formulaOf(m).replace(/O(\d*)Si/, "SiO$1")) ? m : null); } return MOLS.get(tok); };
function compounds() {
  if (ALL) return ALL;
  const named = new Map(), plain = new Map(), byFormula = new Map();
  for (const [fi, li, tok, name] of D.chem) {
    const m = mol(tok), n = counts(tok, m), f = formulaText(n);
    if (!Object.keys(n).length) continue;
    const key = name ? fold(name) : f, box = name ? named : plain;
    let c = box.get(key);
    if (!c) { c = { name, toks: [], lines: [], n, f, m: null }; box.set(key, c); if (name && !byFormula.has(f)) byFormula.set(f, c); }
    if (!c.toks.includes(tok)) c.toks.push(tok);
    c.lines.push([fi, li]);
    const frag = (t) => /^-|R/.test(t);                               // (-H2O, a part: only where there is no whole)
    if (m && (!c.m || frag(c.mtok) && !frag(tok) || frag(c.mtok) === frag(tok) && m.atoms.length > c.m.atoms.length)) { c.m = m; c.mtok = tok; }
  }
  for (const [f, c] of plain) {                                       // (H2O written in a reaction: Water's, where a line names it)
    const to = byFormula.get(f);
    if (to) { for (const t of c.toks) if (!to.toks.includes(t)) to.toks.push(t); to.lines.push(...c.lines); to.m ??= c.m; to.mtok ??= c.mtok; }
    else named.set("~" + f, c);
  }
  ALL = { list: [...named.values()], by: {} };
  for (const c of ALL.list) {
    c.kind = kindOfCompound(c.mtok || c.toks[0], c.n, c.m);
    for (const e of Object.keys(c.n)) (ALL.by[e] ??= []).push(c);
  }
  return ALL;
}

// ---- the isotopes: the notes' own, else Wikidata's ------------------------------------------------------------------
let EXTRA = null;
const loadExtra = async () => EXTRA ??= await fetch("data/elements.json").then((r) => r.json()).catch(() => ({}));
// `- Rb87: 28%, radioactive, half-life 50 Gy` -> [87, 0.28, "50 Gy", line]
function notedIsotopes(sym) {
  const out = [], f = D.files.findIndex((x) => x.id === "science/elements");
  if (f < 0) return out;
  D.files[f].lines.forEach(([, t], li) => {
    const m = new RegExp(`^${sym}(\\d+):\\s*([\\d.]+)%\\s*,\\s*(stable|radioactive)(?:,\\s*half-life\\s*([^,]+))?`).exec(t);
    if (m) out.push({ a: +m[1], share: +m[2] / 100, half: m[4]?.trim() || (m[3] === "radioactive" ? "radioactive" : null), at: [f, li] });
  });
  return out;
}
function halfLife(s) {
  const y = s / 3.156e7;
  if (y >= 1e12) { const e = Math.floor(Math.log10(y)); return `${(y / 10 ** e).toFixed(1)}×10${sup(e)} years`; }
  if (y >= 1e9) return `${+(y / 1e9).toPrecision(3)} billion years`;
  if (y >= 1e6) return `${+(y / 1e6).toPrecision(3)} million years`;
  if (y >= 1) return `${Math.round(y).toLocaleString("en-US")} years`;
  return s >= 86400 ? `${+(s / 86400).toPrecision(3)} days` : `${+s.toPrecision(3)} s`;
}

// ---- the view ---------------------------------------------------------------------------------------------------------
let chosen = 0, dimmed = null;
export async function showElements(sym) {
  const z = Z[sym] || 0, main = $("main");
  await loadExtra();
  document.onkeydown = (ev) => {                                      // (← → the elements before and after)
    if (ev.target.closest?.("input, textarea") || !chosen) return;
    const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    if (d && chosen + d >= 1 && chosen + d <= 118) { ev.preventDefault(); location.hash = `#/elements/${SYMBOLS[chosen + d - 1]}`; }
  };
  if (main.dataset.view === "elements" && $("ptable")) { pick(z, true); return; }
  main.replaceChildren(); main.dataset.view = "elements"; document.title = "elements · welle"; window.scrollTo(0, 0);
  const C = compounds();
  main.append(el("h1", "view-title", "Elements"),
    el("div", "view-sub", `the periodic table, its kinds coloured; dots: a main-group element's valence electrons · ${C.list.length} compounds and molecules the notes write, by element`));
  const legend = el("div", "chips kinds");
  for (const [id, name, c] of KINDS) {
    const b = el("button", "chip", el("span", "dot"), " " + name); b.style.setProperty("--c", c); b.querySelector(".dot").style.background = c;
    b.dataset.kind = id; b.title = fact(name) || name;
    b.onclick = () => { dimmed = dimmed === id ? null : id; for (const x of legend.children) x.classList.toggle("on", x.dataset.kind === dimmed); $("ptable").dataset.dim = dimmed ?? ""; };
    legend.append(b);
  }
  const wrap = el("div", "ptable-wrap"), grid = el("div", "ptable"); grid.id = "ptable";
  for (let z = 1; z <= 118; z++) {
    const [r, c] = place(z), k = kindOf(z), a = el("a", "el-cell"); a.href = `#/elements/${SYMBOLS[z - 1]}`;
    a.style.gridRow = r; a.style.gridColumn = c; a.style.setProperty("--k", k[2]); a.dataset.kind = k[0]; a.dataset.z = z;
    a.title = `${NAMES[z - 1]} (${z})`;
    const s = el("span", "el-sym", SYMBOLS[z - 1]), v = valence(z);
    if (v) s.append(lewis(v, z === 2));                               // (round the symbol, as Lewis drew them)
    a.append(el("span", "el-z", String(z)), s, el("span", "el-name", NAMES[z - 1]));
    const nc = (C.by[SYMBOLS[z - 1]] || []).length;
    if (nc) { const b = el("span", "el-n", String(nc)); b.title = `${nc} compound${nc > 1 ? "s" : ""} in the notes`; a.append(b); }
    a.onmouseenter = () => focus(z);
    grid.append(a);
  }
  for (const [r, txt, k] of [[6, "57–71", "lanth"], [7, "89–103", "actin"]]) {
    const s = el("span", "el-cell el-gap", txt); s.style.gridRow = r; s.style.gridColumn = 3; s.style.setProperty("--k", KINDS.find((x) => x[0] === k)[2]); grid.append(s);
  }
  const box = el("div", "el-focus"); box.id = "el-focus"; grid.append(box);
  grid.onmouseleave = () => focus(chosen);
  wrap.append(grid);
  const detail = el("div", "el-detail"); detail.id = "el-detail";
  main.append(legend, wrap, detail, gallery(C));
  pick(z || 0, false);
}
const fact = (name) => { const e = D.entries.find((x) => fold(x[0]) === fold(name)); if (!e) return ""; const [, t, , tl] = D.files[e[1]].lines[e[2]]; return tl ? t.slice(tl + 1).trim() : ""; };
function lewis(v, pair) {
  const s = el("span", "lewis"), sides = [0, 0, 0, 0];               // (top, right, bottom, left: singles first, then pairs)
  if (pair) sides[0] = 2; else for (let i = 0; i < v; i++) sides[i % 4]++;
  ["t", "r", "b", "l"].forEach((k, i) => { if (sides[i]) { const d = el("span", "lw " + k); for (let j = 0; j < sides[i]; j++) d.append(el("i")); s.append(d); } });
  return s;
}
function pick(z, scroll) {
  chosen = z;
  for (const c of document.querySelectorAll(".el-cell.on")) c.classList.remove("on");
  if (z) document.querySelector(`.el-cell[data-z="${z}"]`)?.classList.add("on");
  focus(z); details(z); fillGallery(z);
  if (scroll && z && innerWidth < 820) $("el-detail").scrollIntoView({ behavior: "smooth", block: "start" });
}
// the box in the table's gap: what is pointed at (or chosen)
function focus(z) {
  const box = $("el-focus"); if (!box) return;
  if (!z) { box.replaceChildren(el("div", "ef-hint", "Point at an element; click it for its electrons, isotopes and compounds.")); box.style.removeProperty("--k"); return; }
  const k = kindOf(z), cfg = config(z), x = EXTRA?.[z];
  box.style.setProperty("--k", k[2]);
  box.replaceChildren(el("div", "ef-big", el("span", "ef-z", String(z)), el("b", "", SYMBOLS[z - 1])),
    el("div", "ef-text", el("div", "ef-name", NAMES[z - 1]), el("div", "ef-kind", k[1].replace(/s$/, "") + (x?.mass ? ` · ${x.iso?.length ? "" : "["}${x.mass}${x.iso?.length ? "" : "]"} u` : "")),
      el("div", "ef-cfg", short(z, cfg)), el("div", "ef-shells", shells(cfg).join(" · "))), bohr(z, 150));
}

// the shells round the nucleus: full inner ones a ring and their number, the outer one's electrons as dots
function bohr(z, size) {
  const S = shells(config(z)), n = S.length, NS = "http://www.w3.org/2000/svg", R = size / 2;
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `${-R} ${-R} ${size} ${size}`); svg.setAttribute("class", "bohr"); svg.setAttribute("width", size); svg.setAttribute("height", size);
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  const r0 = size * 0.12, step = (R - r0 - size * 0.05) / Math.max(1, n);
  const cap = (i) => { const c = config(z).filter(([o]) => +o[0] === i + 1); return c.every(([o, e]) => e === CAP[o[1]]); };   // (its subshells all full)
  mk("circle", { r: r0, class: "nuc" });
  if (size > 120) { const t = mk("text", { class: "nuc-t", "text-anchor": "middle", dy: "0.35em" }); t.textContent = `${z}+`; }
  S.forEach((e, i) => {
    const r = r0 + step * (i + 1), outer = i === n - 1;
    mk("circle", { r, class: "shell" + (outer ? " outer" : cap(i) ? "" : " open") });
    if (!outer) {                                                       // (an inner shell: its count on the ring)
      const a = -Math.PI / 2 + (i % 2 ? 0.55 : -0.55), x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (size > 120) { mk("circle", { cx: x, cy: y, r: 8.5, class: "shell-n" + (cap(i) ? "" : " open") }); const t = mk("text", { x, y, dy: "0.35em", "text-anchor": "middle", class: "shell-t" }); t.textContent = e; }
      else mk("circle", { cx: x, cy: y, r: 2.2, class: "e-in" });
      return;
    }
    const pos = [];                                                     // (Lewis: four sides, singles first, then pairs)
    const sides = [0, 0, 0, 0]; if (z === 2) sides[0] = 2; else for (let k = 0; k < Math.min(e, 8); k++) sides[k % 4]++;
    sides.forEach((m, sIdx) => { const base = -Math.PI / 2 + sIdx * Math.PI / 2; if (m === 1) pos.push(base); else if (m === 2) pos.push(base - 0.17, base + 0.17); });
    for (const a of pos) mk("circle", { cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: size > 120 ? 5 : 3, class: "e-out" });
  });
  return svg;
}
// the outer subshells' orbitals, a box each, its electrons' spins
function boxes(z) {
  const cfg = config(z), top = Math.max(...cfg.map(([o]) => +o[0]));
  const shown = cfg.filter(([o, n]) => +o[0] === top || n < CAP[o[1]] && o[1] !== "s" || (o[1] === "d" && +o[0] === top - 1 && n) || (o[1] === "f" && +o[0] === top - 2 && n < 14));
  const wrap = el("div", "orbitals");
  for (const [o, n] of shown) {
    const k = CAP[o[1]] / 2, row = el("div", "orb", el("span", "orb-name", o));
    for (let b = 0; b < k; b++) { const up = n > b, down = n > k + b; row.append(el("span", "orb-box", (up ? "↑" : "") + (down ? "↓" : ""))); }
    wrap.append(row);
  }
  return wrap;
}
function details(z) {
  const box = $("el-detail"); if (!box) return;
  if (!z) { box.replaceChildren(); return; }
  const sym = SYMBOLS[z - 1], name = NAMES[z - 1], k = kindOf(z), cfg = config(z), x = EXTRA?.[z] || {};
  box.style.setProperty("--k", k[2]);
  // electrons
  const S = shells(cfg), outer = S.at(-1), v = valence(z);
  const ec = card("Electrons", el("div", "el-elec", bohr(z, 230), el("div", "",
    el("div", "kv", el("span", "", "configuration"), el("b", "", short(z, cfg))),
    el("div", "kv", el("span", "", "full"), el("span", "mono", cfg.map(([o, n]) => o + sup(n)).join(" "))),
    el("div", "kv", el("span", "", "shells"), el("b", "", S.join(" · "))),
    el("div", "kv", el("span", "", "outer shell"), el("b", "", `${outer} electron${outer > 1 ? "s" : ""}`), el("span", "mute", v ? (v === 8 || z === 2 ? " · full: unreactive" : ` · in bonds: ${v <= 3 ? `gives up ${v}` : v === 4 ? "shares 4" : `takes ${8 - v}`}`) : " · (and the d or f shell beneath them)")),
    el("div", "orb-head", "outer orbitals (a box each: ↑↓ two electrons of opposite spin)"), boxes(z))));
  // isotopes
  const noted = notedIsotopes(sym), wd = (x.iso || []).map(([a, share, h]) => ({ a, share, half: h ? halfLife(h) : null }));
  const iso = noted.length ? noted : wd;
  const ic = card(`Isotopes${iso.length ? "" : " in nature"}`, iso.length ? isoBar(sym, iso, noted.length ? "the notes (science/elements)" : "Wikidata") :
    el("div", "mute", `None lasts in nature: every ${name.toLowerCase()} isotope is radioactive and made${z > 94 ? " in a laboratory" : ""}${x.mass ? `; the longest-lived has mass ${x.mass}` : ""}.`));
  // the notes on it
  const names = [name, ...(ALSO[name] || [])].map(fold);
  const lines = D.entries.filter((e) => names.includes(fold(e[0])));
  const nc = card(`${name} in the notes`, lines.length ? el("div", "", ...lines.slice(0, 12).map(([, fi, li]) => noteLink(fi, li))) : el("div", "mute", `No line is about ${name.toLowerCase()} itself.`));
  // compounds
  const list = (compounds().by[sym] || []).slice().sort((a, b) => b.lines.length - a.lines.length);
  const cc = card(`Compounds with ${name.toLowerCase()}`, list.length ? groups(list) : el("div", "mute", "None written in the notes."));
  if (list.length) cc.querySelector(".card-title").append(el("span", "count", `${list.length}`));
  const head = el("div", "el-head", el("div", "el-tile", el("span", "el-z", String(z)), el("b", "", sym)),
    el("div", "", el("h2", "", name), el("div", "mute", `${k[1].replace(/s$/, "")} · atomic number ${z}${x.mass ? ` · mass ${x.mass} u` : ""} · period ${place(z)[0] > 7 ? place(z)[0] - 3 : place(z)[0]}${place(z)[0] <= 7 ? `, group ${place(z)[1]}` : ""}`)));
  box.replaceChildren(head, el("div", "el-cards", ec, ic, cc, nc));
}
const card = (t, body) => { const c = el("section", "card"); c.append(el("h2", "card-title", t), el("div", "card-body", body)); return c; };
function noteLink(fi, li) {
  const f = D.files[fi], a = el("a", "pop-row"); a.href = fileHash(fi, li);
  const cr = crumbs(fi, li).filter((p) => isHead(f.lines[p][0])).map((p) => label(fi, p, 30));
  a.append(el("span", "pop-where", [f.name, ...cr].join(" › ")), el("span", "pop-text", f.lines[li][1]));
  a.querySelector(".pop-where").style.color = colour(f.folder);
  return a;
}
function isoBar(sym, iso, src) {
  const wrap = el("div", ""), bar = el("div", "iso-bar"), shown = iso.filter((i) => i.share > 0);
  const hues = ["var(--k)", "color-mix(in srgb, var(--k) 60%, var(--ink))", "color-mix(in srgb, var(--k) 45%, var(--card))", "color-mix(in srgb, var(--k) 30%, var(--ink))"];
  shown.forEach((i, k) => {
    const s = el("span", "iso-seg"); s.style.flexGrow = Math.max(i.share, 0.004); s.style.background = hues[k % hues.length];
    s.title = `${sym}-${i.a}: ${pct(i.share)}`; if (i.share > 0.08) s.textContent = `${sup(i.a)}${sym}`;
    bar.append(s);
  });
  const rows = el("div", "iso-rows");
  shown.forEach((i, k) => {
    const sw = el("span", "iso-sw"); sw.style.background = hues[k % hues.length];
    const r = el(i.at ? "a" : "div", "iso-row", sw, el("b", "", `${sup(i.a)}${sym}`), el("span", "", pct(i.share)), el("span", "mute", i.half ? `☢ radioactive, half-life ${i.half}` : "stable"));
    if (i.at) r.href = fileHash(...i.at);
    rows.append(r);
  });
  wrap.append(bar, rows, el("div", "src", `from ${src}`));
  return wrap;
}
const pct = (x) => x >= 0.995 ? "100%" : x >= 0.1 ? `${+(x * 100).toFixed(1)}%` : x >= 0.001 ? `${+(x * 100).toPrecision(2)}%` : `${+(x * 100).toPrecision(2)}%`;
// the compounds by kind: a kind of one shown as itself, those of more a group to open (few in all: all open)
function groups(list) {
  const by = new Map(); for (const c of list) { if (!by.has(c.kind)) by.set(c.kind, []); by.get(c.kind).push(c); }
  const kinds = [...by].sort((a, b) => b[1].length - a[1].length), out = el("div", "cgroups");
  for (const [kind, cs] of kinds) {
    const d = el("details", "cgroup"); d.open = list.length <= 10 || kinds.length === 1;
    const s = el("summary", "", el("b", "", kind), el("span", "count", String(cs.length)));
    s.append(el("span", "cg-peek", cs.slice(0, 4).map((c) => c.name || pretty(c.toks[0])).join(", ") + (cs.length > 4 ? "…" : "")));
    d.append(s);
    for (const c of cs) d.append(compoundRow(c));
    out.append(d);
  }
  return out;
}
function compoundRow(c) {
  const row = el("div", "crow"), nm = el("button", "c-name", c.name || pretty(c.toks[0]));
  nm.title = `in ${c.lines.length} line${c.lines.length > 1 ? "s" : ""}`;
  nm.onclick = (ev) => { ev.stopPropagation(); if (c.lines.length === 1) location.hash = fileHash(...c.lines[0]); else mentionsPop(nm, [c.name || c.toks[0]], c.lines); };
  const shown = c.mtok && /[-=(){}<>|]/.test(c.mtok) ? c.mtok : c.toks.find((t) => !/^-/.test(t)) || c.toks[0];
  row.append(nm, el("span", "c-f", pretty(shown)));
  if (c.toks.length > 1 || !/[-=(){}<>|]/.test(c.toks[0])) row.querySelector(".c-f").title = c.toks.join("  ·  ") + `  (${formulaText(c.n)})`;
  if (c.m) row.append(molButton(c.mtok, c.name || formulaText(c.n)));
  if (c.lines.length > 1) row.append(el("span", "count", `×${c.lines.length}`));
  return row;
}
// the molecules the notes draw (a structure written): a chip each to see it turn. With an element chosen, only the
// molecules with it in (and a way back to all); fillGallery redoes the chips whenever the choice changes (pick)
let DRAWN = [];
function gallery(C) {
  DRAWN = C.list.filter((c) => c.m && c.name && c.m.atoms.filter((a) => a.el !== "H").length >= 3 && !/^-|R/.test(c.mtok)).sort((a, b) => (a.name || a.f).localeCompare(b.name || b.f));
  const sec = el("section", "mol-gallery"); sec.id = "mol-gallery";
  return sec;
}
function fillGallery(z) {
  const sec = $("mol-gallery"); if (!sec) return;
  const sym = z ? SYMBOLS[z - 1] : null, ms = sym ? DRAWN.filter((c) => c.n[sym]) : DRAWN;
  const sub = el("div", "view-sub", sym
    ? `${ms.length} of the ${DRAWN.length} the notes write with their structure have ${NAMES[z - 1].toLowerCase()} (${sym}) -- ⚛ turns one in 3D · `
    : `${ms.length} the notes write with their structure (or small enough to have but one) -- ⚛ turns one in 3D; README: Molecules for the notation`);
  if (sym) { const all = el("a", "", "all molecules"); all.href = "#/elements"; sub.append(all); }
  const chips = el("div", "chips");
  for (const c of ms) { const b = el("button", "chip mol-chip", c.name || pretty(c.mtok)); b.title = c.mtok; b.onclick = () => openMol(c.mtok, c.name || formulaText(c.n), c.lines[0]); chips.append(b); }
  sec.replaceChildren(el("h2", "part", sym ? `Molecules with ${sym}` : "Molecules"), sub, ms.length ? chips : el("div", "mute", "none drawn yet"));
}

// ---- a molecule turning: the box over the page ----------------------------------------------------------------------
export function molButton(tok, name, at) {
  const b = el("button", "mol-btn", "⚛"); b.title = `${name}: in 3D`;
  b.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); openMol(tok, name, at); };
  return b;
}
export function openMol(tok, name, at) {
  const m = mol(tok); if (!m) return;
  const w = vizWidth(), cv = viewer(m, { w, h: Math.round(w * 0.85) });
  const els = [...new Set(m.atoms.map((a) => a.el))], key = el("div", "mol-key");
  for (const e of els) { const s = el("span", "", el("i"), e); s.querySelector("i").style.background = CPK[e] ?? "#e64980"; key.append(s); }
  // (the bonds' key: a swatch of each kind the molecule has, drawn as in the picture)
  const kinds = new Set(m.bonds.map(bondKind)), bkey = el("div", "mol-key");
  for (const k of ["1", "2", "3", "ar"]) if (kinds.has(k === "ar" ? k : +k)) {
    const B = BOND[k], sw = el("b", "bond-sw");
    sw.style.cssText = `background:${k === "ar" ? `linear-gradient(${B.color} 0 0) top/100% ${B.width}px no-repeat, repeating-linear-gradient(90deg, ${B.color} 0 3px, transparent 3px 6px) bottom/100% ${B.width}px no-repeat` : `repeating-linear-gradient(${B.color} 0 ${B.width}px, transparent ${B.width}px ${B.width + 2}px)`}; height:${k === "ar" ? 2 * B.width + 2 : B.off.length * (B.width + 2) - 2}px`;
    bkey.append(el("span", "", sw, B.name));
  }
  const foot = el("div", "mol-foot", key, bkey, el("span", "mute", "drag to turn · double-click: hydrogens hidden"));
  if (at) { const a = el("a", "", "in the notes →"); a.href = fileHash(...at); foot.append(a); }
  showViz(name, formulaOf(m).replace(/\d+/g, (d) => d.replace(/\d/g, (x) => SUB[x])) + " · " + tok, cv, foot);
}
// the ⚛ of a line's formulas the notation reads (a molecule, not a salt; each once)
export function molChips(row, fi, li) {
  const toks = D.chemAt?.get(fi + ":" + li); if (!toks) return;
  const seen = new Set();
  for (const [tok, name] of toks) {
    const m = mol(tok); if (!m || /^-|R/.test(tok)) continue;
    const f = formulaOf(m); if (seen.has(f)) continue; seen.add(f);
    const b = molButton(tok, name || f, null); b.textContent = "⚛ " + pretty(tok.length > 14 ? f : tok);
    row.append(b);
  }
}
