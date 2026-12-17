// lenses/body.js -- BODY: an organ, bone or muscle shown in `../atlas` (the human body in 3D, the structure picked out)
// in a kept frame: the next one is a change of the frame's address (`#FMA13359|left`, the atlas's key of it).
// code/tools/welle/links.py matched the anatomy files' names to the atlas's structures.
import { onLine, linkOf, caption, outLink } from "./util.js";
import { showFrame } from "../frames.js";

const subjectAt = (fi, li) => { const b = linkOf(fi, li)?.body; return b ? { name: b[0], key: b[1] } : null; };
const APP = "../../../atlas/index.html";

export default {
  id: "body", label: "body", icon: "♥",
  find: (choice) => onLine(choice, subjectAt),
  show(s, stage) {
    const hash = "#" + encodeURIComponent(s.key);
    caption(stage, s.name, "atlas · the human body", outLink("open ↗", APP + hash));
    // (turned only where it shows another part: the atlas writes its own address with the `|` bare -- and each turn
    //  frames the part anew, the user's own turn and zoom lost)
    const turn = (win) => { if (decodeURIComponent(win.location.hash) !== "#" + s.key) win.location.replace(hash); };
    return showFrame("body", APP + hash, turn, stage);
  },
};
