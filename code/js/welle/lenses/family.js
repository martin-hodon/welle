// lenses/family.js -- FAMILY: who is whose child, as the stories write it -- `Anu (sky) + Ki (earth) => Enlil (air)`,
// `Geb + Nut => Osiris + Isis + Set + Nephthys`, `Audhumbla (cow) => Búri => Borr` -- drawn as a family tree, the
// generations as columns left to right. A section's header shows all of its family (scrolling where it is large: the
// Greeks are some 270); a line shows its own people with their parents, partners and children, and a click on one
// chooses the line they are born in -- so one walks the tree a step at a time. Read from the lines in the page: no build.
import { D, label, svgOf, headerAbove } from "../data.js";
import { chooseLine } from "../select.js";
import { caption, fillArea, factRow, rovingFocus } from "./util.js";

// (elsewhere `=>` is a reaction, a rule, and `X and Y` a title -- `Brother and Sister` in stories/books: not kin)
const FAMILY_FILES = /^stories\/mythology$/;
// the layout, in px: a column a generation, a row a person; their names right of their dots
const ROW = 24, PAD = 14, CHAR = 6.8, GAP = 46, R = 4.5, MAX_PASSES = 30;

// (`Zeus +2 Themis`: his second wife; `Telamon and Periboea => Ajax`: `and` a partner only in a line of children)
const BORN = /\s*=>\s*/, PLUS = /\s+\+\d*\s+/, PLUS_AND = /\s+(?:\+\d*|and)\s+/;
// A line's brackets set aside before it is split -- `Graeae (1 eye, Deino + Enyo)`, `Pan (goat legs and horns)`,
// `3000 Oceanids (Callirhoe, (…))` -- each a mark `\u0001n\u0002` in the text, nested ones inside it, and read back after.
function setAside(t) {
  const kept = [];
  let out = "", depth = 0, cur = "";
  for (const c of t) {
    if (c === "(" || c === "[") { if (depth++) cur += c; else cur = c; continue; }
    if ((c === ")" || c === "]") && depth) { cur += c; if (!--depth) { out += `\u0001${kept.length}\u0002`; kept.push(cur); } continue; }
    if (depth) cur += c; else out += c;
  }
  if (depth) { out += `\u0001${kept.length}\u0002`; kept.push(cur); }   // (a bracket left open: to the end)
  return { text: out, kept };
}
const MARK = /\u0001(\d+)\u0002/g;
// NAMESAKES: two of one name in one section, told apart by the line that names the other -- the notes write `Phoebe`
// for the Titan and for Tyndareus's daughter. Each: a name -> [[words of the line that names the other, who that one
// is]]; that line's person gets it as its key and role (its name shown as written; a role in brackets kept after it).
// The line found by its words, not its number: a line written above it later does not undo the split. A name on any
// other line is the first one.
// (A rule could not tell them: of the people born of two unions, Eros and Aphrodite are one figure's variant myths.)
const NAMESAKES = {
  "stories/mythology": {
    Phoebe: [["Tyndareus + Leda =>", "daughter of Tyndareus"]],
    Perses: [["Helios + oceanid Perse =>", "son of Helios"]],
    Phoenix: [["Phoenix (bird", "the bird"]],
  },
};
const namesakeAt = (fi, name, li) => NAMESAKES[D.files[fi].id]?.[name]?.find(([w]) => D.files[fi].lines[li][1].includes(w))?.[1];

// a person as a line names them: `Enki/Ea (wisdom)`; `mortal Aethra`: the words before the name its role; `nymph`,
// `giants`, `?` (no name): someone of that line alone. Its key: the first name -- but `Khepri / Ra / Atum`, where Ra is
// met already, is Ra; `Hermes/Dionysus`, both met, is either: one of its own (`known`: the keys met so far)
function personOf(s, kept, li, known) {
  const brackets = [...s.matchAll(MARK)].map((m) => kept[m[1]]);
  const role = (brackets.find((b) => b[0] === "(") ?? "").slice(1, -1).trim();
  const words = s.replace(MARK, "").trim().split(/\s+/), at = words.findIndex((w) => /^\p{Lu}/u.test(w));
  if (at < 0) { const name = words.join(" "); return { key: `${name}#${li}`, name, role, anon: true }; }
  const name = words.slice(at).join(" "), names = name.split("/").map((n) => n.trim());
  const met = names.filter((n) => known.has(n));
  const key = names.length < 2 || !met.length ? names[0] : met.length === 1 ? met[0] : name;
  return { key, name, role: role || words.slice(0, at).join(" "), anon: false };
}
// (a couple without children -- `Ninurta + Gula (medicine)` -- only where each is but a name of a few capitalised
//  words: not `X + Y: …`, a sum, nor a sentence)
const NAMEISH = /^\p{Lu}[\p{L}\-']*(?:\s*\/\s*\p{Lu}[\p{L}\-']*|\s\p{Lu}[\p{L}\-']*){0,2}$/u;

// a section's families: { people: Map(key -> person), unions: [{ li, parents: [key], kids: [key] }], lines: Map(li -> keys) }
const cache = new Map();
function familyOf(fi, head) {
  const k = fi + ":" + head;
  if (cache.has(k)) return cache.get(k);
  const L = D.files[fi].lines, from = head >= 0 ? head + 1 : 0, to = head >= 0 ? D.files[fi].end[head] : L.length - 1;
  const people = new Map(), unions = [], lines = new Map();
  const meet = (s, kept, li) => {
    const p = personOf(s, kept, li, people), other = namesakeAt(fi, p.key, li);
    if (other) Object.assign(p, { key: `${p.key} (${other})`, role: [other, p.role].filter(Boolean).join(", ") });
    if (!people.has(p.key)) people.set(p.key, { ...p, first: li });
    return p.key;
  };
  for (let li = from; li <= to; li++) {
    const [kind, t, , tl] = L[li];
    if (kind !== "-" || tl) continue;                                   // (a term's line -- `Amani = Amun: …` -- says what one is)
    const { text, kept } = setAside(t.replace(/:.*$/, ""));
    const born = BORN.test(text), split = (g) => g.split(born ? PLUS_AND : PLUS).map((s) => s.trim()).filter(Boolean);
    const gens = text.split(BORN).map(split);
    if (!born && !(gens[0].length > 1 && gens[0].every((s) => NAMEISH.test(s.replace(MARK, "").trim())))) continue;
    const keys = gens.map((g) => g.map((s) => meet(s, kept, li)));
    if (gens.length < 2) unions.push({ li, parents: keys[0], kids: [] });
    for (let g = 1; g < keys.length; g++) {
      unions.push({ li, parents: keys[g - 1], kids: keys[g] });
      for (const c of keys[g]) people.get(c).born ??= li;
    }
    lines.set(li, keys.flat());
  }
  const out = { fi, people, unions, lines };
  cache.set(k, out);
  return out;
}

// the generations: a child one column after its latest parent (partners not made one column: the gods marry across
// them -- Gaia, mother of Uranus, his wife, Poseidon's too -- and pulled together they would push each other on for
// ever) -- but one the notes give no parents (Leto, Metis, a mortal) stands beside their partner, not back in the first
// column, their children moved on after them. A few passes: the notes' order is mostly parents first; a loop -- one
// their own forebear -- stops at the cap.
function generations(unions) {
  const gen = new Map(), isKid = new Set(unions.flatMap((u) => u.kids));
  for (const u of unions) for (const p of [...u.parents, ...u.kids]) gen.set(p, 0);
  const raise = (p, g) => { if (gen.get(p) < g) { gen.set(p, g); return true; } return false; };
  for (let pass = 0, moved = true; moved && pass < MAX_PASSES; pass++) {
    moved = false;
    for (const u of unions) {
      for (const p of u.parents) if (!isKid.has(p)) for (const q of u.parents) if (q !== p) moved = raise(p, gen.get(q)) || moved;
      const g = Math.max(...u.parents.map((p) => gen.get(p)));
      for (const c of u.kids) moved = raise(c, g + 1) || moved;
    }
  }
  return gen;
}

// the tree as an SVG: each column its people in the order they come, a child as near its parents' height as there is room
function drawFamily(fam, unions, focus, chosenLine) {
  const gen = generations(unions), cols = Array.from({ length: Math.max(...gen.values()) + 1 }, () => []);
  for (const [p, g] of gen) cols[g].push(p);
  const parentsOf = new Map(), besides = new Map();                   // (besides: a person -> the parentless partners under them)
  for (const u of unions) for (const c of u.kids) parentsOf.set(c, u.parents);
  for (const u of unions) for (const p of u.parents) {
    const q = u.parents.find((o) => o !== p && gen.get(o) === gen.get(p));
    if (q && !parentsOf.has(p)) besides.set(q, [...(besides.get(q) ?? []), p]);
  }
  const y = new Map(), width = (p) => fam.people.get(p).name.length * CHAR;
  cols.forEach((col, g) => {
    const want = (p) => { const ps = parentsOf.get(p)?.filter((q) => y.has(q)); return ps?.length ? ps.reduce((a, q) => a + y.get(q), 0) / ps.length : Infinity; };
    // (children under their parents, not crossing; each followed by the partners they have who have no parents)
    const order = [], seen = new Set();
    const put = (p) => { if (seen.has(p)) return; seen.add(p); order.push(p); (besides.get(p) ?? []).forEach(put); };
    (g ? [...col].sort((a, b) => want(a) - want(b)) : col).forEach(put);
    let last = -Infinity;
    // (each a row below the last at least -- lower where its parents are lower down)
    for (const p of order) {
      const w = want(p), at = Math.max(last + ROW, PAD + ROW / 2);
      last = w === Infinity ? at : Math.max(at, w);
      y.set(p, last);
    }
  });
  const colW = cols.map((col) => Math.max(0, ...col.map(width)) + GAP);
  const xs = colW.reduce((a, w, g) => (a.push(a[g] + w + 12), a), [PAD + R]);
  const W = xs[cols.length - 1] + colW[cols.length - 1] + PAD, H = Math.max(...y.values()) + ROW;

  const { svg, mk } = svgOf({ viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fam" });
  const x = (p) => xs[gen.get(p)];
  // (a union: a small dot just past its parents' names, lines from each name's end to it, and on to each child -- a
  //  parent columns before the other along the gap above their row, not through the names between; marked where it
  //  is the chosen line's)
  for (const u of unions) {
    const ux = Math.max(...u.parents.map((p) => x(p) + width(p))) + GAP / 2;
    const uy = u.parents.reduce((a, p) => a + y.get(p), 0) / u.parents.length;
    const on = u.li === chosenLine || (u.parents.some((p) => focus.has(p)) && u.kids.some((c) => focus.has(c)));
    const cls = "fam-line" + (u.kids.length ? "" : " pair") + (on ? " on" : "");
    for (const p of u.parents) {
      const from = x(p) + width(p) + 12, py = y.get(p), far = gen.get(p) < Math.max(...u.parents.map((q) => gen.get(q)));
      mk("path", { d: far ? `M${from} ${py} L${from + 8} ${py - ROW / 2} L${ux - 16} ${py - ROW / 2} L${ux} ${uy}` : `M${from} ${py} L${ux} ${uy}`, class: cls });
    }
    for (const c of u.kids) mk("path", { d: `M${ux} ${uy} C${ux + 24} ${uy} ${x(c) - 30} ${y.get(c)} ${x(c) - R - 2} ${y.get(c)}`, class: cls });
    if (u.kids.length) mk("circle", { cx: ux, cy: uy, r: 2.2, class: "fam-union" });
  }
  for (const [p] of gen) {
    const who = fam.people.get(p), at = who.born ?? who.first;
    const hint = who.name + (who.role ? ` -- ${who.role}` : "");
    // (one stop in the tab order a tree -- its first, or a chosen one; ↑ ↓ from one to the next: util.js `rovingFocus`)
    const g = mk("g", { class: "fam-node" + (focus.has(p) ? " on" : "") + (who.anon ? " anon" : ""), tabindex: -1, role: "button", "aria-label": hint });
    mk("title", {}, g).textContent = hint;
    mk("circle", { cx: x(p), cy: y.get(p), r: R }, g);
    const t = mk("text", { x: x(p) + 8, y: y.get(p), "dominant-baseline": "middle" }, g);
    t.textContent = who.name;
    g.onclick = () => chooseLine(fam.fi, at);
    g.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); chooseLine(fam.fi, at); } };
  }
  return svg;
}

// what a line shows: its own families, its people's parents, its children's children -- or, a line naming one person,
// all of that one's families (Zeus's line `Zeus +7 Hera` is not all of Zeus's children; `Zeus` alone would be)
function near(fam, li, focus) {
  const own = fam.unions.filter((u) => u.li === li);
  if (!own.length) return fam.unions.filter((u) => [...u.parents, ...u.kids].some((p) => focus.has(p)));
  const kids = new Set(own.flatMap((u) => u.kids));
  return fam.unions.filter((u) => u.li === li || u.kids.some((c) => focus.has(c) && !kids.has(c)) || u.parents.some((p) => kids.has(p)));
}

// a section's families apart: those of no kin to each other (Echo and Narcissus, Cepheus's line) each a tree of its
// own, the largest first -- drawn as one they cross each other's lines from top to bottom
function apart(unions) {
  const root = new Map(), find = (p) => { while (root.get(p) !== p) p = root.get(p); return p; };
  for (const u of unions) for (const p of [...u.parents, ...u.kids]) if (!root.has(p)) root.set(p, p);
  for (const u of unions) { const [a, ...rest] = [...u.parents, ...u.kids].map(find); for (const b of rest) root.set(b, a); }
  const groups = new Map();
  for (const u of unions) { const k = find(u.parents[0]); groups.set(k, [...(groups.get(k) ?? []), u]); }
  return [...groups.values()].sort((a, b) => b.length - a.length);
}

// the unions a subject draws: a line's part, or the section's all
const shown = (s) => (s.focus.length ? near(s.fam, s.li, new Set(s.focus)) : s.fam.unions);

// the section a line is in: its `#` header, or the line itself if one (-1: above the first, no family)
const headOf = (fi, li) => (D.files[fi].lines[li][0] === "#" ? li : headerAbove(fi, li));

export default {
  id: "family", label: "family", icon: "⚭",
  find(choice) {
    if (choice.kind !== "line" || !FAMILY_FILES.test(D.files[choice.fi].id)) return [];
    const { fi, li } = choice, head = headOf(fi, li);
    if (head < 0) return [];
    const fam = familyOf(fi, head);
    if (!fam.unions.some((u) => u.kids.length)) return [];               // (a family: one child at least -- Slavic's one line is)
    const all = { fi, li, head, fam, focus: [], name: label(fi, head, 40), tab: `family · ${fam.people.size}` };
    if (li === head) return [{ ...all, own: true }];
    // (a line of the family: its people; a line naming one of them -- `Nun (water)`, `Hermes: …`; else the section's all, ↑)
    const named = label(fi, li, 80).replace(/\s*[([].*$/, "").trim();
    const other = namesakeAt(fi, named, li), key = other ? `${named} (${other})` : named;
    const keys = fam.lines.get(li) ?? (fam.people.has(key) ? [key] : null);
    return keys ? [{ ...all, focus: keys, name: label(fi, li, 40), tab: "family", own: true }] : [{ ...all, own: false }];
  },
  show(s, stage) {
    const focus = new Set(s.focus), unions = shown(s);
    caption(stage, s.name, focus.size ? "parents, partners, children · a click chooses where one is born" : `${s.fam.people.size} people in ${s.fam.unions.length} families · a click chooses where one is born`);
    const area = fillArea(stage); area.classList.add("fam-area");
    // (a line's part one tree; the section's, its families apart -- a tab stop the first of them)
    for (const group of focus.size ? [unions] : apart(unions)) area.append(drawFamily(s.fam, group, focus, s.li));
    rovingFocus(area, ".fam-node");
    // (the chosen ones in sight: a large family scrolls -- the pane alone, not the page round it)
    requestAnimationFrame(() => {
      const on = area.querySelector(".fam-node.on circle");
      if (!on) return;
      const a = area.getBoundingClientRect(), b = on.getBoundingClientRect();
      area.scrollTo({ left: area.scrollLeft + b.left - a.left - a.width / 2, top: area.scrollTop + b.top - a.top - a.height / 2 });
    });
  },
  facts(s) {
    if (s.focus.length !== 1) {                                         // (what the stage shows: the section, or the line's part)
      const unions = shown(s), people = new Set(unions.flatMap((u) => [...u.parents, ...u.kids]));
      return factRow(`${people.size} people`, ` in ${unions.length} families`);
    }
    // (one person: their parents, partners, children in words)
    // (a namesake said with who it is: `Perses (son of Helios)`, the other one plain)
    const p = s.focus[0], nameOf = (k) => (k.startsWith(s.fam.people.get(k).name + " (") ? k : s.fam.people.get(k).name);
    const parents = [], partners = new Set(), kids = new Set();
    for (const u of s.fam.unions) {
      if (u.kids.includes(p)) parents.push(u.parents.map(nameOf).join(" + "));
      if (u.parents.includes(p)) { u.parents.filter((q) => q !== p).forEach((q) => partners.add(nameOf(q))); u.kids.forEach((c) => kids.add(nameOf(c))); }
    }
    const part = (what, xs) => (xs.length ? ` · ${what}: ${xs.join(", ")}` : "");
    return factRow(nameOf(p), part("of", parents) + part("with", [...partners]) + part("children", [...kids]));
  },
};
