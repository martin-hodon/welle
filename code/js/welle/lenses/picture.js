// lenses/picture.js -- PICTURE: one of welle's own pictures (data/pics: code/tools/welle/index.py gives a line the picture named by
// it), for a line or a line above it, and for a taxon (the picture of any of its lines).
import { D, el, label, fileHash } from "../data.js";
import { onLine, caption, fillArea } from "./util.js";

const picAt = (fi, li) => { const src = D.pics[fi + ":" + li]; return src ? { src: welleRoot("generated/welle/" + src), name: label(fi, li), fi, li } : null; };

export default {
  id: "picture", label: "picture", icon: "▣",
  find(choice) {
    if (choice.kind === "taxon") { const line = D.tree[choice.i][4].find(([fi, li]) => D.pics[fi + ":" + li]); return line ? [{ ...picAt(...line), own: true }] : []; }
    return onLine(choice, picAt);
  },
  show(s, stage) {
    const a = el("a", "", "in the notes →"); a.href = fileHash(s.fi, s.li);
    caption(stage, s.name, "", a);
    const img = el("img", "viz-pic"); img.src = s.src; img.alt = s.name;
    fillArea(stage).append(img);
  },
};
