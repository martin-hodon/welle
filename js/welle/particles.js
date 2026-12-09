// particles.js -- the SUBATOMIC PARTICLES, under the periodic table (#/elements/electron): the Standard Model's table --
// three generations of quarks and leptons, the force carriers, the Higgs -- and the hadrons the notes name, made of
// quarks (proton, neutron, pion). A particle chosen: its properties, what it is made of, its forces and the notes' lines
// on it in the bottom pane (`particleFacts`); its picture on the right (lenses/particle.js). The values are the
// textbook's (Particle Data Group, rounded), a small table as the elements' names are -- the notes say the particles
// (science/physics `#Particles`, `#Composite particles`) but not their masses.
import { D, el, noteLink, card, entriesNamed } from "./data.js";

// [id, symbol, name, kind, generation, charge (in e, as text), spin, mass in MeV/c² (0: none; `bound`: at most), anti]
// (kinds: quark, lepton, gauge -- a force's carrier --, scalar -- the Higgs --, hadron -- made of quarks)
const ROWS = [
  ["up", "u", "up quark", "quark", 1, "+2/3", "1/2", 2.16, "ū"],
  ["charm", "c", "charm quark", "quark", 2, "+2/3", "1/2", 1273, "c̄"],
  ["top", "t", "top quark", "quark", 3, "+2/3", "1/2", 172570, "t̄"],
  ["down", "d", "down quark", "quark", 1, "-1/3", "1/2", 4.7, "d̄"],
  ["strange", "s", "strange quark", "quark", 2, "-1/3", "1/2", 93.5, "s̄"],
  ["bottom", "b", "bottom quark", "quark", 3, "-1/3", "1/2", 4183, "b̄"],
  ["electron", "e", "electron", "lepton", 1, "-1", "1/2", 0.511, "positron e⁺"],
  ["muon", "μ", "muon", "lepton", 2, "-1", "1/2", 105.66, "μ⁺"],
  ["tau", "τ", "tau", "lepton", 3, "-1", "1/2", 1776.9, "τ⁺"],
  ["nu-e", "νe", "electron neutrino", "lepton", 1, "0", "1/2", { bound: 8e-7 }, "ν̄e"],
  ["nu-mu", "νμ", "muon neutrino", "lepton", 2, "0", "1/2", { bound: 0.19 }, "ν̄μ"],
  ["nu-tau", "ντ", "tau neutrino", "lepton", 3, "0", "1/2", { bound: 18.2 }, "ν̄τ"],
  ["gluon", "g", "gluon", "gauge", 0, "0", "1", 0, "itself"],
  ["photon", "γ", "photon", "gauge", 0, "0", "1", 0, "itself"],
  ["z", "Z", "Z boson", "gauge", 0, "0", "1", 91188, "itself"],
  ["w", "W", "W boson", "gauge", 0, "±1", "1", 80369, "W⁺ ↔ W⁻"],
  ["higgs", "H", "Higgs boson", "scalar", 0, "0", "0", 125200, "itself"],
  ["proton", "p", "proton", "hadron", 0, "+1", "1/2", 938.27, "antiproton p̄"],
  ["neutron", "n", "neutron", "hadron", 0, "0", "1/2", 939.57, "antineutron n̄"],
  ["pion", "π⁺", "pion", "hadron", 0, "+1", "0", 139.57, "π⁻"],
];
export const PARTICLES = ROWS.map(([id, sym, name, kind, gen, charge, spin, mass, anti]) => ({ id, sym, name, kind, gen, charge, spin, mass, anti }));
export const particle = (id) => PARTICLES.find((p) => p.id === id);

// what the kinds are, their colour (as the elements' kinds have theirs), the forces they feel
export const KIND = {
  quark: { name: "quarks", one: "quark", c: "#8b6fd0", forces: "strong, electromagnetic, weak" },
  lepton: { name: "leptons", one: "lepton", c: "#3fa796", forces: "electromagnetic, weak" },
  gauge: { name: "force carriers", one: "gauge boson (a force's carrier)", c: "#e8604c", forces: "" },
  scalar: { name: "the Higgs", one: "scalar boson", c: "#d4b13c", forces: "" },
  hadron: { name: "hadrons", one: "hadron (made of quarks)", c: "#4a90d9", forces: "strong, electromagnetic, weak" },
};
const NEUTRINO_FORCES = "weak only (and gravity)";
const CARRIES = { gluon: "the strong force, between quarks (it carries colour itself: 8 kinds)", photon: "the electromagnetic force",
  z: "the weak force, neutral", w: "the weak force, charged: it turns one quark or lepton into another (beta decay)",
  higgs: "no force: its field gives the W, the Z, the quarks and the leptons their mass" };
// a hadron's quarks (a bar: an antiquark), and the quarks' charges summed
export const MADE_OF = { proton: ["u", "u", "d"], neutron: ["u", "d", "d"], pion: ["u", "d̄"] };

// (a charge or spin as written: `-1/3` -> −⅓)
const FRACTION = { "1/2": "½", "1/3": "⅓", "2/3": "⅔" };
export const nice = (t) => t.replace(/(\d\/\d)/, (f) => FRACTION[f] ?? f).replace("-", "−");
// (a mass in its best unit: eV, keV, MeV, GeV; a bound with `<`)
export function massText(m) {
  if (m === 0) return "0";
  const v = m.bound ?? m, [n, u] = v >= 1000 ? [v / 1000, "GeV"] : v >= 1 ? [v, "MeV"] : v >= 1e-3 ? [v * 1000, "keV"] : [v * 1e6, "eV"];
  return `${m.bound ? "< " : ""}${+n.toPrecision(n >= 100 ? 4 : 3)} ${u}`;
}
export const massOf = (p) => p.mass.bound ?? p.mass;   // (for a scale: a bound at its bound)

// the notes' lines on it: the terms named as it (or its plural) in science/
const NAMES_OF = { "nu-e": ["electron neutrino", "neutrinos"], "nu-mu": ["muon neutrino", "neutrinos"], "nu-tau": ["tau neutrino", "neutrinos"],
  up: ["up quark", "quarks"], down: ["down quark", "quarks"], charm: ["charm quark", "quarks"], strange: ["strange quark", "quarks"],
  top: ["top quark", "quarks"], bottom: ["bottom quark", "quarks"], gluon: ["gluon", "bosons"], z: ["z boson", "bosons"], w: ["w boson", "bosons"],
  higgs: ["higgs boson", "bosons"] };
export function linesOn(p) {
  return [p.name, ...(NAMES_OF[p.id] || [])].flatMap(entriesNamed).filter(([, fi]) => D.files[fi].id.startsWith("science/")).map(([, fi, li]) => [fi, li]);
}

// ---- the table (the elements' view, under the periodic table) ---------------------------------------------------------
// rows: up-type quarks, down-type quarks, charged leptons, neutrinos; columns: generations I-III, then the force carriers,
// the Higgs beside them; the hadrons in a row of their own under it
const GRID = [["up", "charm", "top", "gluon"], ["down", "strange", "bottom", "photon"], ["electron", "muon", "tau", "z"], ["nu-e", "nu-mu", "nu-tau", "w"]];
const cell = (p) => {
  const a = el("a", "pt-cell"); a.href = `#/elements/${p.id}`; a.dataset.particle = p.id; a.style.setProperty("--k", KIND[p.kind].c);
  a.title = `${p.name} · ${massText(p.mass)} · charge ${nice(p.charge)} · spin ${nice(p.spin)}`;
  a.append(el("span", "pt-props", el("span", "", massText(p.mass)), el("span", "", nice(p.charge)), el("span", "", nice(p.spin))),
    el("b", "pt-sym", p.sym), el("span", "pt-name", p.name));
  return a;
};
export function particleTable() {
  const grid = el("div", "pt-grid");
  const head = (t, col, row = 1, span = 1) => { const h = el("div", "pt-head", t); h.style.gridColumn = `${col} / span ${span}`; h.style.gridRow = row; grid.append(h); };
  head("I", 2); head("II", 3); head("III", 4); head("forces", 5); head("", 6);
  GRID.forEach((row, r) => row.forEach((id, c) => { const x = cell(particle(id)); x.style.gridRow = r + 2; x.style.gridColumn = c + 2; grid.append(x); }));
  const h = cell(particle("higgs")); h.style.gridRow = "2"; h.style.gridColumn = "6"; grid.append(h);
  for (const [t, r] of [["quarks", 2], ["leptons", 4]]) { const s = el("div", "pt-side", t); s.style.gridRow = `${r} / span 2`; s.style.gridColumn = 1; grid.append(s); }
  const hadrons = el("div", "pt-hadrons", el("span", "pt-side", "made of quarks"), ...["proton", "neutron", "pion"].map((id) => cell(particle(id))));
  return el("section", "particles", el("h2", "pt-title", "Subatomic particles"),
    el("div", "view-sub", "the Standard Model: three generations of matter, the forces' carriers and the Higgs; each cell its mass, charge and spin"),
    el("div", "pt-wrap", grid), hadrons);
}
export function markParticle(id) {
  for (const c of document.querySelectorAll(".pt-cell.on")) c.classList.remove("on");
  if (id) document.querySelector(`.pt-cell[data-particle="${id}"]`)?.classList.add("on");
}

// ---- the text (the bottom pane) ---------------------------------------------------------------------------------------
const kv = (k, ...v) => el("div", "kv", el("span", "", k), ...v);
export function particleFacts(p) {
  const K = KIND[p.kind], neutrino = p.id.startsWith("nu-");
  const props = [kv("kind", el("b", "", K.one)),
    p.gen ? kv("generation", el("b", "", "I II III".split(" ")[p.gen - 1]), el("span", "mute", p.gen > 1 ? " · heavier copy of the first; decays to it" : " · the stable one: ordinary matter")) : null,
    kv("mass", el("b", "", massText(p.mass) + (p.mass ? "/c²" : "")), el("span", "mute", p.mass === 0 ? " · massless" : p.id === "electron" ? " · 1/1836 of a proton" : "")),
    kv("charge", el("b", "", nice(p.charge) + (p.charge === "0" ? "" : " e"))),
    kv("spin", el("b", "", nice(p.spin)), el("span", "mute", p.spin === "1/2" ? " · a fermion: no two in one state (Pauli)" : " · a boson")),
    kv("antiparticle", el("b", "", p.anti))].filter(Boolean);
  const how = CARRIES[p.id] ? kv("carries", el("b", "", CARRIES[p.id])) : kv("feels", el("b", "", neutrino ? NEUTRINO_FORCES : K.forces + " (and gravity)"));
  const made = MADE_OF[p.id] ? kv("made of", el("b", "", MADE_OF[p.id].join(" ")), el("span", "mute", ` · ${MADE_OF[p.id].map(chargeOf).map(nice).join(" ")} = ${nice(p.charge)}`)) : null;
  const lines = linesOn(p), Name = p.name[0].toUpperCase() + p.name.slice(1);
  const head = el("div", "el-head", el("div", "el-tile", el("b", "", p.sym)),
    el("div", "", el("h2", "", Name), el("div", "mute", `${K.one} · ${massText(p.mass)} · charge ${nice(p.charge)} · spin ${nice(p.spin)}`)));
  const box = el("div", "el-detail", head, el("div", "el-cards",
    card("Properties", el("div", "", ...props, how, ...(made ? [made] : []))),
    card(`${Name} in the notes`, lines.length ? el("div", "", ...lines.slice(0, 12).map(([fi, li]) => noteLink(fi, li))) : el("div", "mute", "No line is about it by name."))));
  box.style.setProperty("--k", K.c);
  return box;
}
// (a quark's charge by its symbol: an antiquark's the opposite)
const Q = { u: "+2/3", c: "+2/3", t: "+2/3", d: "-1/3", s: "-1/3", b: "-1/3" };
export const chargeOf = (q) => (q.length > 1 ? (Q[q[0]][0] === "+" ? "-" : "+") + Q[q[0]].slice(1) : Q[q]);
