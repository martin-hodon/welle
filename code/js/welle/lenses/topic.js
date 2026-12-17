// lenses/topic.js -- TOPIC: the live picture of what a science term is about -- one of `../mathphys`'s topics (a plot to
// drag, sliders, its equations), in a kept frame: the next topic is a change of the frame's address (`#/conics`), no new
// page. code/tools/welle/links.py matched the terms to the topics' titles and tags.
import { D } from "../data.js";
import { onLine, linkOf, caption, outLink } from "./util.js";
import { showFrame } from "../frames.js";

const subjectAt = (fi, li) => { const id = linkOf(fi, li)?.topic; return id ? { id, name: D.links.topics[id]?.[0] ?? id, branch: D.links.topics[id]?.[1] ?? "" } : null; };
const APP = "../../../mathphys/index.html";

export default {
  id: "topic", label: "live", icon: "∿",
  find: (choice) => onLine(choice, subjectAt),
  show(s, stage) {
    caption(stage, s.name, `mathphys · ${s.branch}`, outLink("open ↗", `${APP}#/${s.id}`));
    return showFrame("topic", `${APP}#/${s.id}`, (win) => { if (win.location.hash !== `#/${s.id}`) win.location.replace(`#/${s.id}`); }, stage);
  },
};
