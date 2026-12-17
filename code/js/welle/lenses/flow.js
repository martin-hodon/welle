// lenses/flow.js -- FLOW: a line that writes a sequence with arrows -- `Water cycle: evaporation -> condensation ->
// precipitation -> infiltration -> runoff`, `grasses -> hares -> fox + cat -> birds of prey`, `citric acid => … =>
// citric acid` -- drawn as its steps in order, one under another, an arrow between. A line of several chains
// (`Thebes -> Amarna -> Memphis, Hatshepsut -> Thutmose`) a column each; one that comes back to its start marked as a
// cycle. Read from the line in the page: no build, nothing kept.
import { el, label, D, clip } from "../data.js";
import { caption, fillArea, factRow } from "./util.js";

// (`->`, `=>`, `→` -- not the end of `-->` or `<->`, whose steps would end in `-`, `<`)
const ARROW = /\s*(?<![<-])(?:->|=>|→)\s*/;
const ARROWS = /(?<![<-])(?:->|=>|→)/g;
const MIN_STEPS = 3, MAX_STEPS = 12, MAX_CHAINS = 4, STEP_CHARS = 60, TITLE_CHARS = 60;

// (a comma, a `+`, an arrow in brackets -- `(Ca + P)`, `(mammals, front -> back)` -- none of the line's own: the
//  brackets set aside first, each a mark, and put back after)
function outside(t, fn) {
  const kept = [];
  const text = t.replace(/\([^()]*\)|\[[^\]]*\]/g, (m) => `\u0001${kept.push(m) - 1}\u0002`);
  return fn(text, kept).map((s) => s.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i]));
}
const arrowsIn = (t) => (t.match(ARROWS) ?? []).length;

// one stretch of text's chains: [[step...]...]. A comma before another arrow starts another chain; so does a contrast's
// ` <> ` where both sides are chains (`hypertonic -> shrinks -> plasmolysis <> hypotonic -> swells -> bursts`; one of a
// single arrow a side -- `polyp <> medusa -> larva -> polyp` -- is one chain, the `<>` part of a step). The last step
// ends at its comma: `… -> 2He4, temperature 18-25 MK` -- the rest says more of it, not a step.
function chainsIn(body) {
  const pieces = outside(body, (t) => {
    const sides = t.split(/\s+<>\s+/);
    const apart = sides.length > 1 && sides.every((x) => arrowsIn(x) >= MIN_STEPS - 1);
    return (apart ? sides : [t]).flatMap((x) => x.split(/[,;]\s+(?=[^,;]*(?:->|=>|→))/));
  });
  const chains = [];
  for (const p of pieces) {
    const steps = outside(p, (t) => { const s = t.split(ARROW); s.push(s.pop().split(/[,;]\s/)[0]); return s; })
      .map((s) => s.trim().replace(/[.,;]$/, ""));
    // (a step that is a title -- `Bioaccumulation -> Biomagnification: stored in body -> …` -- no sequence)
    if (steps.every(Boolean) && !steps.some((s) => /:\s/.test(s)) && (stepCount(steps) >= MIN_STEPS || isLoop(steps))) chains.push(steps.slice(0, MAX_STEPS + 1));
  }
  return chains;
}
// (a cycle's steps: its last is its first again -- `heart -> periphery -> heart` is two, a sequence still: it returns)
const isLoop = (c) => c.length > 2 && c[0] === c[c.length - 1];
const stepCount = (c) => c.length - (isLoop(c) ? 1 : 0);

// a line's chains and title: the words before a colon that comes before its first arrow (outside brackets: `Tooth
// types (mammals, front -> back): incisors -> …`); where the line's own text has none, a chain in its brackets
// (`Trophic cascade: … (wolves -> elk -> willows)`)
function chainsOf(text) {
  const [head] = outside(text, (t) => { const c = t.search(/:\s/), a = t.search(ARROW); return [c > 0 && (a < 0 || c < a) ? t.slice(0, c) : ""]; });
  const body = head ? text.slice(head.length + 1) : text;
  let chains = chainsIn(body);
  if (!chains.length) for (const [, inner] of body.matchAll(/[([]([^()[\]]*)[)\]]/g)) if (arrowsIn(inner) >= MIN_STEPS - 1) chains.push(...chainsIn(inner));
  return { title: head.trim(), chains: chains.slice(0, MAX_CHAINS) };
}

const cut = (s, n = STEP_CHARS) => clip(s, n);

export default {
  id: "flow", label: "flow", icon: "⇣",
  find(choice) {
    if (choice.kind !== "line") return [];
    const t = D.files[choice.fi].lines[choice.li][1];
    if (!t || arrowsIn(t) < MIN_STEPS - 1) return [];                  // (a quick no: fewer arrows than a chain has)
    const { title, chains } = chainsOf(t);
    if (!chains.length) return [];
    const steps = chains.reduce((a, c) => a + stepCount(c), 0);
    return [{ own: true, name: cut(title || label(choice.fi, choice.li, 80), TITLE_CHARS), chains, tab: `flow · ${steps}` }];
  },
  show(s, stage) {
    const cycles = s.chains.filter(isLoop).length;
    caption(stage, s.name, `${s.chains.length > 1 ? s.chains.length + " sequences" : stepCount(s.chains[0]) + " steps"}${cycles ? " · back to its start" : ""}`);
    const area = fillArea(stage); area.classList.add("flow-area");
    const row = el("div", "flow-row");
    for (const c of s.chains) {
      const col = el("ol", "flow" + (isLoop(c) ? " loop" : ""));
      c.slice(0, stepCount(c)).forEach((step, k) => {
        // (`fox + cat`: one step of two -- side by side in it; a `+` in its brackets not)
        const box = el("li", "flow-step");
        const parts = outside(step, (t) => t.split(/\s+\+\s+/));
        if (parts.length > 1) for (const p of parts) box.append(el("span", "flow-part", cut(p)));
        else box.textContent = cut(step);
        box.title = step; box.dataset.n = k + 1;
        col.append(box);
      });
      if (isLoop(c)) col.append(el("li", "flow-back", `↺ back to ${cut(c[0], 30)}`));
      row.append(col);
    }
    area.append(row);
  },
  facts: (s) => factRow(s.chains.map(stepCount).join(" + ") + " steps",
    " " + s.chains.map((c) => `${cut(c[0], 40)} … ${cut(c[c.length - 1], 40)}`).join(" · ")),
};
