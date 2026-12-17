// lenses/particle.js -- PARTICLE: a subatomic particle (code/js/welle/particles.js) -- chosen in the table under the elements, or a
// line of science/physics that names one (`Electron:`, `Proton:`) or a family of them (`Quarks:`, `Leptons:`, `Bosons:`).
// Drawn: the particle itself (its symbol, charge, spin; a hadron as its quarks, their charges summed) over the masses of
// all of them on one scale -- from a neutrino's < 1 eV to the top quark's 173 GeV, eleven powers of ten -- the chosen
// ones marked. No data beyond particles.js's table.
import { D, el, svgOf } from "../data.js";
import { PARTICLES, particle, KIND, MADE_OF, nice, massText, massOf, chargeOf, particleFacts } from "../particles.js";
import { caption, fillArea, whenSized, termKey } from "./util.js";

// the notes' terms (science/physics), and the particles each is about
const of = (kind) => PARTICLES.filter((p) => p.kind === kind).map((p) => p.id);
const TERMS = {
  electron: ["electron"], muon: ["muon"], tau: ["tau"], photon: ["photon"], proton: ["proton"], neutron: ["neutron"], pion: ["pion"],
  quarks: of("quark"), leptons: of("lepton"), neutrinos: ["nu-e", "nu-mu", "nu-tau"], bosons: [...of("gauge"), "higgs"],
  fermions: [...of("quark"), ...of("lepton")], hadrons: of("hadron"), baryons: ["proton", "neutron"], mesons: ["pion"],
  particles: PARTICLES.filter((p) => p.kind !== "hadron").map((p) => p.id), "composite particles": of("hadron"),
};
const subjectAt = (fi, li) => {
  if (D.files[fi].id !== "science/physics") return null;
  const ids = TERMS[termKey(fi, li)];
  return ids && { ids, own: true, name: D.files[fi].lines[li][1].split(":")[0] };
};

// ---- the drawing --------------------------------------------------------------------------------------------------
const COLOUR_CHARGE = ["#e8604c", "#3fa796", "#4a90d9"];   // (a baryon's three quarks: red, green, blue -- together white)
const ANTI_RED = "#36b5c9";                                 // (a meson's antiquark: the anticolour of its quark's)

// one particle large: a hadron as its quarks in a ring, else its symbol in a disc, its numbers beside it
function drawOne(mk, p, w, top) {
  const cx = w / 2, cy = top + 78;
  if (MADE_OF[p.id]) {
    const qs = MADE_OF[p.id], R = 62;
    mk("circle", { cx, cy, r: R, class: "pv-ring", style: `--k:${KIND.hadron.c}` });
    qs.forEach((q, i) => {
      const a = (qs.length === 2 ? Math.PI : -Math.PI / 2) + (i * 2 * Math.PI) / qs.length,   // (a meson's two side by side)
        x = cx + Math.cos(a) * R * 0.48, y = cy + Math.sin(a) * R * 0.48;
      mk("circle", { cx: x, cy: y, r: 20, class: "pv-quark", fill: qs.length === 2 && i === 1 ? ANTI_RED : COLOUR_CHARGE[i] });
      mk("text", { x, y: y + 1, class: "pv-qsym" }).textContent = q;
      mk("text", { x, y: y + 33, class: "pv-qq" }).textContent = nice(chargeOf(q));
    });
    mk("text", { x: cx, y: cy + R + 26, class: "pv-sum" }).textContent = `${qs.map((q) => nice(chargeOf(q))).join(" ")} = ${nice(p.charge)}`;
    return cy + R + 34;
  }
  mk("circle", { cx: cx - 60, cy, r: 46, class: "pv-disc", style: `--k:${KIND[p.kind].c}` });
  mk("text", { x: cx - 60, y: cy + 2, class: "pv-sym" }).textContent = p.sym;
  [["charge", nice(p.charge)], ["spin", nice(p.spin)], ["mass", massText(p.mass)]].forEach(([k, v], i) => {
    const t = mk("text", { x: cx + 6, y: cy - 22 + i * 24, class: "pv-prop" });
    t.textContent = k + "  "; mk("tspan", { class: "pv-val" }, t).textContent = v;
  });
  return cy + 56;
}

// all the masses on one log scale (eV to TeV), the massless named at its start; the chosen ones marked
const LO = -7, HI = 6;                                     // (powers of ten of MeV: 0.1 eV .. 1 TeV)
const DECADES = [[-6, "1 eV"], [-3, "1 keV"], [0, "1 MeV"], [3, "1 GeV"], [6, "1 TeV"]];
function drawScale(mk, ids, w, top) {
  const L = 54, R = w - 16, X = (m) => L + ((Math.log10(m) - LO) / (HI - LO)) * (R - L), y = top + 66;
  mk("text", { x: L - 8, y: y - 30, class: "pv-axis-t", "text-anchor": "start" }).textContent = "mass (log scale)";
  mk("line", { x1: L, y1: y, x2: R, y2: y, class: "pv-axis" });
  for (const [d, t] of DECADES) { mk("line", { x1: X(10 ** d), y1: y - 4, x2: X(10 ** d), y2: y + 4, class: "pv-axis" }); mk("text", { x: X(10 ** d), y: y + 18, class: "pv-tick" }).textContent = t; }
  // (the massless: at the axis's start, not on a log scale)
  const massless = PARTICLES.filter((p) => p.mass === 0);
  const z = mk("text", { x: 8, y: y + 4, class: "pv-tick", "text-anchor": "start" });
  massless.forEach((p, i) => { const s = mk("tspan", { class: ids.includes(p.id) ? "pv-on" : "" }, z); s.textContent = (i ? " " : "") + p.sym; });
  mk("text", { x: 8, y: y + 18, class: "pv-tick", "text-anchor": "start" }).textContent = "0";
  // (the others: a dot each -- the hadrons only where chosen, their masses the quarks' binding, not a fundamental's;
  //  names in rows above, a row further up where it would touch the one before)
  const rows = [], placed = PARTICLES.filter((p) => p.mass !== 0 && (p.kind !== "hadron" || ids.includes(p.id))).sort((a, b) => massOf(a) - massOf(b));
  for (const p of placed) {
    const x = X(massOf(p)), on = ids.includes(p.id), row = [0, 1, 2, 3].find((r) => !(rows[r] > x - 20)) ?? 0;
    rows[row] = x;
    if (p.mass.bound) mk("line", { x1: x, y1: y, x2: x - 18, y2: y, class: "pv-bound" + (on ? " pv-on" : ""), style: `--k:${KIND[p.kind].c}` });
    mk("circle", { cx: x, cy: y, r: on ? 6 : 3.5, class: "pv-dot" + (on ? " pv-on" : ""), style: `--k:${KIND[p.kind].c}` });
    const t = mk("text", { x, y: y - 10 - row * 13, class: "pv-lab" + (on ? " pv-on" : "") });
    t.textContent = (p.mass.bound ? "<" : "") + p.sym;
    if (row) mk("line", { x1: x, y1: y - 6, x2: x, y2: y - 7 - row * 13 + 4, class: "pv-lead" });
  }
  return y + 26;
}

export default {
  id: "particle", label: "particle", icon: "⚬",
  find(choice) {
    if (choice.kind === "particle") { const p = particle(choice.id); return p ? [{ ids: [p.id], own: true, name: p.name }] : []; }
    if (choice.kind !== "line") return [];
    const s = subjectAt(choice.fi, choice.li);
    return s ? [s] : [];
  },
  show(s, stage) {
    const one = s.ids.length === 1 && particle(s.ids[0]);
    if (one) { const a = el("a", "", "in the table →"); a.href = `#/elements/${one.id}`;
      caption(stage, one.name, `${KIND[one.kind].one} · ${massText(one.mass)} · charge ${nice(one.charge)} · spin ${nice(one.spin)}`, a); }
    else caption(stage, s.name, `${s.ids.length} particles · ${s.ids.map((id) => particle(id).sym).join(" ")} · marked among all the masses`);
    const area = fillArea(stage); area.classList.add("pv-area");
    whenSized(area, ({ w }) => {
      const W = Math.min(w - 8, 560), { svg, mk } = svgOf({ class: "pv", width: W });
      const y = drawScale(mk, s.ids, W, one ? drawOne(mk, one, W, 4) : 4);
      svg.setAttribute("height", y); svg.setAttribute("viewBox", `0 0 ${W} ${y}`);
      area.append(svg);
    }, 240, 160);
  },
  // (a line about one particle: its properties under the line's text, as an element's line has the element's)
  facts: (s) => (s.ids.length === 1 && particleFacts(particle(s.ids[0]))) || null,
};
