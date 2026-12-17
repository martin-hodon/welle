// lenses/molecule.js -- MOLECULE: a formula the notes write and code/js/welle/mol.js reads, turning in 3D (drag to turn it,
// double-click hides the hydrogens), with the keys of its atoms and bonds. A line has one tab a molecule (only its own:
// a molecule is not what the lines under it are about); a molecule chosen in the elements view is one itself.
import { el, fileHash } from "../data.js";
import { viewer, CPK, BOND, bondKind, formulaOf } from "../mol.js";
import { mol, lineMolecules } from "../chem.js";
import { caption, fillArea, whenSized } from "./util.js";

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const subs = (s) => s.replace(/\d/g, (d) => SUB[d]);

export default {
  id: "molecule", label: "molecule", icon: "⚛",
  find(choice) {
    if (choice.kind === "molecule") return mol(choice.tok) ? [{ tok: choice.tok, name: choice.name, fi: choice.at?.[0], li: choice.at?.[1], own: true }] : [];   // (`at`: the line it was opened from, if any)
    if (choice.kind !== "line") return [];
    return lineMolecules(choice.fi, choice.li).map(({ tok, name, short }) => ({ tok, name, fi: choice.fi, li: choice.li, own: true, tab: short }));
  },
  show(s, stage) {
    const m = mol(s.tok);
    const link = s.fi != null ? Object.assign(el("a", "", "in the notes →"), { href: fileHash(s.fi, s.li) }) : null;
    caption(stage, s.name, subs(formulaOf(m)) + (s.tok !== formulaOf(m) ? " · " + s.tok : ""), link);
    const area = fillArea(stage);
    whenSized(area, (size) => area.append(viewer(m, size)), 220, 200);   // (the area laid out first: the canvas fills it)
    stage.append(keys(m));
    // (the canvas stops turning by itself once it is out of the page: mol.js)
  },
};

// the atoms' colours and the bonds' kinds this molecule has, drawn as in the picture
function keys(m) {
  const atoms = el("div", "mol-key");
  for (const e of new Set(m.atoms.map((a) => a.el))) { const s = el("span", "", el("i"), e); s.querySelector("i").style.background = CPK[e] ?? "#e64980"; atoms.append(s); }
  const kinds = new Set(m.bonds.map(bondKind)), bonds = el("div", "mol-key");
  for (const k of ["1", "2", "3", "ar"]) if (kinds.has(k === "ar" ? k : +k)) {
    const B = BOND[k], sw = el("b", "bond-sw");
    sw.style.cssText = `background:${k === "ar" ? `linear-gradient(${B.color} 0 0) top/100% ${B.width}px no-repeat, repeating-linear-gradient(90deg, ${B.color} 0 3px, transparent 3px 6px) bottom/100% ${B.width}px no-repeat` : `repeating-linear-gradient(${B.color} 0 ${B.width}px, transparent ${B.width}px ${B.width + 2}px)`}; height:${k === "ar" ? 2 * B.width + 2 : B.off.length * (B.width + 2) - 2}px`;
    bonds.append(el("span", "", sw, B.name));
  }
  return el("div", "viz-cap mol-foot", atoms, bonds, el("span", "", "drag to turn · double-click: hydrogens hidden"));
}
