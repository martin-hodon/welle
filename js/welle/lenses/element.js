// lenses/element.js -- ELEMENT: its shells round the nucleus (the full inner ones a ring and a number, the outer one's
// electrons as Lewis's dots) and its outer orbitals as boxes; at the bottom its text (configuration, isotopes,
// compounds, its lines: chem.js elementFacts). An element chosen in the table, or a line whose name is one (`Sodium:`).
import { D, el } from "../data.js";
import { SYMBOLS, NAMES, elementNamed, bohr, boxes, elementFacts, elementKind, shortConfig } from "../chem.js";
import { onLine, caption, fillArea, whenSized } from "./util.js";

const byLine = (fi, li) => {
  for (const e of D.byLine.get(fi + ":" + li) || []) { const z = elementNamed(D.entries[e][0]); if (z) return { z, name: NAMES[z - 1] }; }
  return null;
};

export default {
  id: "element", label: "atom", icon: "◉",
  find(choice) {
    if (choice.kind === "element") return [{ z: choice.z, name: NAMES[choice.z - 1], own: true }];
    return onLine(choice, byLine, { up: false });
  },
  show(s, stage) {
    const k = elementKind(s.z), a = el("a", "", "in the table →"); a.href = `#/elements/${SYMBOLS[s.z - 1]}`;
    caption(stage, `${SYMBOLS[s.z - 1]} · ${s.name}`, `${k[1].replace(/s$/, "")} · ${shortConfig(s.z)}`, a);
    const area = fillArea(stage); area.classList.add("el-viz"); area.style.setProperty("--k", k[2]);
    whenSized(area, ({ w, h }) => area.append(bohr(s.z, Math.min(w - 20, h - 90, 420)), boxes(s.z)), 200, 200);
  },
  facts: (s) => elementFacts(s.z),
};
