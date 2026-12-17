// lenses/model.js -- MODEL: an animal, plant, cloud, building, ship or garment the game models, in 3D -- the game's own
// asset viewer (`../multiverse/assets.html?embed=1`) in a kept frame: its first model loads the page (WebGPU, a few
// seconds), each next one is a call into it (`__assets.show(path)`). code/tools/welle/links.py linked the lines and taxa to them.
import { D } from "../data.js";
import { onLine, linkOf, caption, outLink } from "./util.js";
import { showFrame } from "../frames.js";

const subjectAt = (fi, li) => { const p = linkOf(fi, li)?.model; return p ? { path: p, name: D.links.models[p]?.[0] ?? p, group: D.links.models[p]?.[1] ?? "" } : null; };
const VIEWER = "../../../multiverse/assets.html";

export default {
  id: "model", label: "3D", icon: "◆",
  find(choice) {
    if (choice.kind === "taxon") { const p = D.links.taxa?.[choice.i]?.model; return p ? [{ path: p, name: D.links.models[p]?.[0] ?? p, group: D.links.models[p]?.[1] ?? "", own: true }] : []; }
    return onLine(choice, subjectAt);
  },
  show(s, stage) {
    caption(stage, s.name, `the game's model · ${s.group}`, outLink("open the viewer ↗", `${VIEWER}?a=${encodeURIComponent(s.path)}`));
    return showFrame("model", `${VIEWER}?embed=1&a=${encodeURIComponent(s.path)}`, (win) => {
      if (!win.__assets) return false;                                  // (still starting: tried again)
      const shown = win.__shown ?? new URLSearchParams(win.location.search).get("a");   // (the page's first: its address's)
      if (shown !== s.path) { win.__assets.show(s.path); win.__shown = s.path; }
    }, stage);
  },
};
