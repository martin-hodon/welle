// FLAGS AND COATS OF ARMS FROM TEXT: a flag written as a line -- France `blue | white | red`, Germany `[3:5] black /
// red / gold`, Japan `white + red disc size 0.6` -- drawn to SVG or onto a canvas, the same shapes either way. A coat of
// arms is the same language in a shield (`[shield] ...`), and a part of one can be another flag or arms (`@castile`).
// The whole language is in flags.html (the gallery and an editor); the definitions are data/flags/*.txt (Flags.FILES:
// colors -- every colour by name, `name #rgb` --, components -- the parts and motifs --, crowns -- those of the crown engine --,
// countries, dependencies, states, unions, arms; read in that order and joined).
// Any number may be written as a fraction, its parts touching the slash: `size 1/9 at 1/6,1/3`.
//
//   const lib = Flags.library(text)                 the definitions file: `CODE: definition` a line (# a comment)
//   lib.svg("FR", { height: 20 })                    an <svg> string;  Flags.svg("blue | white | red", ...) one alone
//   lib.draw(ctx, "FR", x, y, w, h)                  onto a canvas (w or h null: from the flag's own ratio)
//   lib.image("FR", 20)                              a canvas of it, kept: for drawImage on a map
//   lib.has("FR"), lib.ratio("FR"), lib.codes, lib.gaps (the codes defined as `-`: no flag), lib.errors
(function (root) {
"use strict";

// ---- colours: by name, from data/flags/colors.txt (Flags.FILES' first: `name #rgb`, one hex digit a channel), read by
// library() before the definitions; or written out, #rgb / #rrggbb
const COLORS = {};
const COLOR_LINE = /^([a-z][a-z0-9-]*)\s+(#[0-9a-f]{3}|#[0-9a-f]{6})$/i;
const GIVEN = ["first", "second", "third", "fourth", "fifth", "sixth"];   // (in a part: the colours its ref gives, by place -- "gold black #a07 @key" makes first gold, third #a07)
const color = (name) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(name) ? name : GIVEN.includes(name) ? "@" + GIVEN.indexOf(name) : COLORS[name];
const isColor = (name) => !!color(name);

class FlagError extends Error { constructor(msg, at) { super(at == null ? msg : `${msg} (at ${at + 1})`); this.at = at; } }

// ---- the language ----------------------------------------------------------------------------------------------
//   def      := [shape] {styles} expr         [2:3] (height:width, the default), [1:1], [shield] (iberian, french, clipped: other
//                                             shields; any with its own h:w: [iberian 6:5]; [iberian 0.25 1.214:1]: its foot a half ellipse a quarter of the height deep), [pennant], [round], [burgee] (Ohio's)
//                                             [shield above 0.2 @crown]: the top 0.2 of the frame kept above the shield, @crown drawn there unclipped
//                                             {gold #c8b100}: a style named for a colour repaints it throughout, and in all it uses
//   expr     := field ('+' charge)*           charges drawn over the field, in order
//             | ('+' charge)+                a motif: charges alone, no field (a constellation), used as + @name
//   field    := cols ('/' cols)*              bands top to bottom
//   cols     := part ('|' part)*              bands hoist to fly
//   part     := atom ['*' weight]             a band's share (1 by default): red / yellow*2 / red
//   atom     := colour | '(' expr ')' | @name | division '(' args ')'
//   charge   := [colour [colour]] shape {modifier}    or   canton|box|shield|circle '(' expr ')' {modifier}   or  @name {modifier}
//   modifier := at x,y | size s | size w,h | w s | n k | rot deg | points k | r s | span deg | t s | from x,y | to x,y | near | far (a ring: its lower / upper half alone)
//             | ring | row | arc | grid r,c | flip | flipv | outline (a shape as lines, w wide: a star as its line star)
//             | repeat n by dx,dy (n copies, each shifted by dx,dy: a poly's in its box, any other charge's at)
//             | aim x,y (the charge turned to face that point: a star's top point, a crescent's opening; rot adds to it)
//             | out d (its middle d from `at` toward the aim) | back d (its middle d short of the aim point)
//             | hole s (a crescent's inner disc, s wide; with aim, out / back place the hole's middle, not the crescent's)
//             | skew deg (a motif sheared in its own frame, before rot and flip: y moved by tan(deg) times x from its
//                       middle -- the one leaf drawn fuller toward its base or its tip; 2026-12-12)
//             | pins A B C (a motif placed by three points: its box's top-left corner on A, bottom-left on B, bottom-right
//                       on C -- moved, turned, stretched, sheared, mirrored as they fall; a half-leaf by its tip and the
//                       two points where it leaves the stalk; 2026-12-12)
//             | from BASE to TIP (a motif -- a leaf -- by two points: its box's bottom middle on BASE, its top middle on
//                       TIP; w: its width, of its length; skew k: lopsided, its left side moved toward the tip; flip:
//                       its mirror image; edge e: its fills outlined e wide in the second colour; 2026-12-13)
//             | halo W (the charge on a white rim W wide, of the box's height: an emblem fimbriated on its field) [rimdark: the rim in its second colour]
//             | engrave (the charge as an engraving: every fill white, thin lines black, thick ones white outlined black -- a silver medal's relief)
//             | around N radii r0,r1 [start d] (a part N times round the box's middle -- or at x,y -- each from r0 out to
//                       r1, of the box's height: rays, petals, spokes; start: the first's bearing, degrees from the top)
//             | cord (a line drawn as a twisted cord: small slanted eyes along it, outlined in the 2nd colour, each over the one
//                       before; twist deg: their slant) | under a,b c,d … (a cord's stretches, shares of its length from its
//                       start, passing beneath the charges drawn before it in the definition: a cord tied round keys)
//             | within x,y x,y … | within oval X,Y W,H (drawn only inside that outline, in its box's shares: what falls outside is left out --
//                       a leaf kept to its side of a stalk; 2026-12-12)
//             | masoned dy,dx (a closed shape masoned: courses every dy of the box's height, joints every dx of its width, staggered
//                       half a stone, in the second colour -- a castle's walls; 2026-12-13)
//   {unit U} after the [shape]: its numbers in a drawing's own units, the field U high (a construction sheet's: Pakistan
//             {unit 20}) -- at x,y from its part's top left corner, size, w, aim, out, back, hole in them too
//             | smooth (a poly's or line's points joined by a curve through them; x,y! a corner in it)
//             | mirror (the charge again, mirrored about its middle: for a poly or line give one side, and an outline
//                       that starts and ends on the middle, x = 0.5, is joined to its mirror image as one)
//             | mirrorv (a path: it, and its mirror if any, again mirrored about the box's level middle -- a quarter given once, placed four ways)
//   poly x,y x,y … [/ x,y x,y …]               outlines, filled even-odd (a / starts the next: a hole, or another piece)
//   path "M … A … Z"                          an SVG path's data (M L H V A Q T C S Z, true arcs and curves), filled nonzero; from x,y
//                                             to x,y: its own units' corners laid on the box (0,0 to 1,1); mirror: again mirrored about
//                                             the box's middle; open: its lines drawn w wide (flat: butt ends, sharp corners); repeat n by;
//                                             turn n; edge e: outlined e wide in the second colour (an SVG's stroke)
//   line x,y x,y … [/ x,y x,y …]               lines w wide, with round ends: a stroke of a pen
//                                             w a,b: tapering from a wide to b wide, a filled band (a tusk, a horn)
//   bar from x,y to x,y w a,b                 a bar a wide at its start, b at its end, its edges bowing out to the wide end
//                                             (the flared arms of Slovakia's cross; w a: straight)
//   steps x,y dy dx dy dx … [/ …]             outlines of right angles: from x,y down dy, across dx, down… (grid gx,gy: the
//                                             numbers in those units -- a drawing's own: Belarus's ornament, grid 200,900)
//   text "WORDS"                              letters (A-Z, 0-9, accents) drawn as strokes, size their height, w the pen's width;
//                                             r bends their line round a circle that wide (of the height; minus: the other way)
//                                             slide d: the words moved d (of the height) along their line, `at` still its circle's top
//   strings x,y … / x,y …                     n lines straight down, evenly spaced, from the first curve to the second (a harp's)
//   streamer "WORDS@f|~WORDS@f" x,y x,y …   one band along a smooth path, its ends forked, each word centred at its share f of the
//                                             length and read along the path (~: the other way, upright where it runs right to left);
//                                             w the band's width, edge e a rim in the third colour -- a motto from a beak (Illinois's)
//                                             folded: straight stretches, a point x,y! ending a fold (the tape's back), one phrase a face (Iowa's)
//                                             unfolded, a point x,y! starts a new curved face, the back (4th colour) between (Illinois's)
//   quills x,y … / x,y …                      n strokes w wide with round ends, the i-th from the first curve to the second, each
//                                             at the same share along both (a row of feathers, a fanned tail); edge e: a rim in c1
//                                             taper: each a pointed feather w wide at its base; mirror: the fan again about the middle
//                                             spike: (with taper) straight-sided to the point, a thorn (the saw-toothed plumes of PNG's bird)
//   arch                                      a round arch's band, size its outer width,height (from the springing up), t its
//                                             thickness (of the half-width, 0.3), span deg (180); edge e: a rim in c1
//   crancelin                                 a crown of rue -- Saxony's: a band corner to corner of its box (top left to foot
//                                             right; flip: the other bend), n leaves on curled stalks above it; colours: green, its lines
//   hatch                                     n even lines across its box (size w,h; 20), w wide: an engraving's
//                                             hatching (with within: kept inside a shape; rot: slanted)
//   compony                                   a bordure compony: a band w round the box, nx pieces across top and foot, ny down each side, mitred, alternating
//   volute                                    a scroll: a spiral n turns (2.25) in from size wide, a line w wide (flip: the other way)
//                                             inner k: it ends k of its starting radius from the middle (0.1); rot: where it starts
//   ribbon "WORDS"                            a band size length,width (of the field's width, height), its ends forked, r bent as
//                                             text; its words on it in the second colour (roman: in serif capitals, bold K)
//   scroll "A|B|C"                           a motto scroll: one tape, one width and colour, a word on each part, painted back to
//                                             front -- curled ends, outer parts sloping down, the dropped middle over them (mid K, drop K, lift K, notch K, roman, bold K)
const SHAPES = ["rect", "shield", "iberian", "french", "heart", "clipped", "pennant", "round", "burgee", "sling", "slant"];
const ARMS = new Set(["shield", "iberian", "french", "heart", "clipped"]);    // (the shields: a coat of arms' shapes)
const DIVISIONS = new Set(["quarterly", "up", "down", "x", "stripes", "pales", "checky", "lozengy"]);
const BOXES = new Set(["canton", "box", "shield", "circle", "iberian", "french", "heart", "clipped"]);   // (iberian(...), french(...): a shield of that shape as a charge -- Croatia's round-footed one)
const MODS_NUM = new Set(["lobes", "rise", "narrow", "peak", "tuft", "tuftd", "ny", "nx", "knoth", "sides", "glory", "links", "linkk", "knotk", "fringe", "fringek", "markk", "endk", "step", "dwindle", "roll", "curl", "letter", "fold", "tails", "wind", "amp", "halo", "phase", "around", "start", "twist", "bold", "chamfer", "mid", "drop", "lift", "notch", "rope", "out", "size", "w", "n", "rot", "points", "r", "span", "t", "inner", "leaf", "k", "d", "turn", "tilt", "repeat", "cross", "edge", "big", "small", "space", "out", "back", "hole", "fruit", "slide", "arch", "skew", "lean"]);
const MODS_PAIR = new Set(["depth", "at", "from", "to", "grid", "by", "aim", "radii", "masoned"]);
const WORDS = new Set(["text", "path", "ribbon", "scroll", "streamer", "figure", "beast", "bird", "crown", "crux", "tree", "ship", "wreath", "eagle", "lion", "castle", "helm", "anchor", "vine", "spray", "cog"]);   // (the charges that take "words"; a figure or beast its pose)
const OPTIONAL_WORDS = new Set(["anchor", "helm", "vine", "spray", "cog"]);                     // (these take words if given: a plain anchor)
// an oak leaf's half-width at t along it (0 its stalk, 1 its tip), of its greatest: narrow at the stalk, widest past the middle, its tip rounded,
// rounded lobes between narrow notches -- the one oak leaf, for the tree engine's sprigs and the branch engine's oak alike
const oakHalf = (t, n = 3.5) => (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08))) * (0.55 + 0.45 * Math.sqrt(Math.abs(Math.sin(n * Math.PI * t))));   // (n: lobes a side, the half one at the tip)
const MODS_FLAG = new Set(["level", "even", "joined", "plain", "club", "tape", "twoface", "massover", "folded", "alt", "flames", "stripes", "rimdark", "engrave", "torse", "cord", "bare", "ring", "row", "arc", "flip", "flipv", "outline", "smooth", "mirror", "mirrorv", "edgeunder", "knots", "facets", "grain", "taper", "oval", "blunt", "spike", "radial", "near", "far", "oak", "open", "flat", "rising", "wavy", "scallop", "curved", "roman"]);

// a number as written: 0.25, -.5, or a fraction 1/3, 2.5/14 (its parts touching the slash: "a / b" with spaces divides stripes)
const num = (s) => { const k = String(s).indexOf("/"); return k > 0 ? parseFloat(s.slice(0, k)) / parseFloat(s.slice(k + 1)) : parseFloat(s); };
const NUM1 = /^-?[\d.]+(?:\/[\d.]+)?$/, NUM2 = /^-?[\d.]+(?:\/[\d.]+)?,-?[\d.]+(?:\/[\d.]+)?$/;
function tokenize(s) {
  const out = [], re = /\s*(?:(#[0-9a-fA-F]{3,6}\b)|(-?\d*\.?\d+(?:\/\d*\.?\d+)?)|(@?[A-Za-z_][\w.-]*)|([|/+*(),\[\]:!{}])|"([^"]*)")/y;
  let m, i = 0;
  while (i < s.length) {
    re.lastIndex = i;
    if (/^\s*$/.test(s.slice(i))) break;
    if (!(m = re.exec(s))) throw new FlagError(`can't read "${s.slice(i).trim().slice(0, 12)}"`, i);
    const at = m.index + m[0].length - (m[5] != null ? m[5].length + 2 : (m[1] || m[2] || m[3] || m[4]).length);
    if (m[5] != null) out.push({ t: "str", v: m[5], at });
    else if (m[1]) out.push({ t: "word", v: m[1].toLowerCase(), at });
    else if (m[2]) out.push({ t: "num", v: num(m[2]), at });
    else if (m[3]) out.push(m[3][0] === "@" ? { t: "ref", v: m[3].slice(1), at } : { t: "word", v: m[3].toLowerCase(), at });
    else out.push({ t: m[4], at });
    i = re.lastIndex;
  }
  out.push({ t: "end", at: s.length });
  return out;
}

function parse(text) {
  const T = tokenize(text);
  let p = 0;
  const peek = (k = 0) => T[p + k], next = () => T[p++];
  const want = (t) => { const x = next(); if (x.t !== t) throw new FlagError(`expected "${t}" but found ${show(x)}`, x.at); return x; };
  const show = (x) => x.t === "end" ? "the end" : x.t === "word" || x.t === "ref" ? `"${x.v}"` : x.t === "num" ? x.v : `"${x.t}"`;
  const num = () => { const x = next(); if (x.t !== "num") throw new FlagError(`expected a number but found ${show(x)}`, x.at); return x.v; };

  let shape = "rect", ratio = 2 / 3, cut = 0.75, above = 0, aboveRef = null;
  if (peek().t === "[") {
    next();
    if (peek().t === "num") { const h = num(); want(":"); const w = num(); ratio = h / w; }
    else { const x = next(); if (x.t !== "word" || !SHAPES.includes(x.v)) throw new FlagError(`unknown shape ${show(x)}`, x.at); shape = x.v;
           ratio = { shield: 1.2, iberian: 1.15, french: 1.12, heart: 1.05, clipped: 1.15, pennant: 1.22, round: 1, burgee: 8 / 13, slant: 1 / 2, rect: ratio }[shape];
           if (shape === "iberian" || shape === "french" || shape === "shield") cut = 0;
           if ((shape === "slant" || shape === "iberian" || shape === "french") && peek().t === "num" && peek(1).t !== ":") cut = num();
           if (shape === "french" && peek().t === "num" && peek(1).t !== ":") cut = [cut, num()];   // ([french 0.86 0.91]: the Russian arms' foot -- the sides straight to 0.86, a rounded corner into a flat base at 0.91, the point swept down from its middle)   // ([slant 0.73]: where the cut fly meets the foot, of the width; [iberian 0.25]: the foot a half ellipse that deep, of the height; [french 0.9]: the sides straight that far down (0.8))
           if (peek().t === "num") { const h = num(); want(":"); const w = num(); ratio = h / w; } }
    if (peek().t === "word" && peek().v === "above") { next(); above = num();   // ([shield above 0.2 @crown]: the top 0.2 of the frame kept for what stands on the shield -- its crown)
      if (!(above > 0 && above < 0.8)) throw new FlagError("above wants a share of the height, 0 to 0.8", peek().at);
      if (peek().t === "ref") { const x = next(); aboveRef = { k: "ref", name: x.v, at: x.at }; }
      ratio /= 1 - above; }
    want("]");
  }
  const styles = {}; let unit = 0;                                    // ({star points 7}: how every star of it is drawn; {name …}: style name)
  while (peek().t === "{") { next(); const x = next(); if (x.t !== "word") throw new FlagError(`a style wants a name: {star …}`, x.at);
    if (x.v === "unit") { unit = num(); if (!(unit > 0)) throw new FlagError("{unit U} wants a number above 0", x.at); want("}"); continue; }   // ({unit 20}: the field 20 high)
    const st = { colors: [], mods: {}, at: x.at, from: isColor(x.v) ? color(x.v) : null }; while (peek().t === "word" && isColor(peek().v)) st.colors.push(color(next().v));
    modifiers(st); want("}"); styles[x.v] = st; }
  const body = expr();
  if (peek().t !== "end") throw new FlagError(`unexpected ${show(peek())}`, peek().at);
  return { shape, ratio, cut, body, styles, unit, above, aboveRef, motif: body.k === "layer" && !body.base };

  function expr() {
    const base = peek().t === "+" ? null : field(), charges = [];
    while (peek().t === "+") { next(); const ch = charge();
      if (ch.mods.places && ch.shape !== "stars") charges.push(...ch.mods.places.map(([x, y, r]) => {   // (places on any charge but stars: the one charge copied to each point, turned its own r more)
        const m = { ...ch.mods, at: [x, y] }; delete m.places; if (r) m.rot = (m.rot || 0) + r; return { ...ch, mods: m }; }));
      else charges.push(ch); }
    return charges.length ? { k: "layer", base, charges } : base;
  }
  // (each level gives {node, wt}: a lone band keeps its weight for the level above -- the yellow*2 of red / yellow*2 / red)
  function field() { return split("/", "h", () => split("|", "v", part)).node; }
  function split(op, dir, sub) {
    const items = [sub()];
    while (peek().t === op) { next(); items.push(sub()); }
    return items.length === 1 ? items[0] : { node: { k: "split", dir, parts: items.map((q) => ({ node: q.node, wt: q.wt ?? 1 })) } };
  }
  function part() {
    const node = atom();
    if (peek().t === "*") { next(); return { node, wt: num() }; }
    return { node, wt: undefined };
  }
  function atom() {
    const x = next();
    if (x.t === "(") { const e = expr(); want(")"); return e; }
    if (x.t === "ref") return { k: "ref", name: x.v, at: x.at };
    if (x.t === "word" && isColor(x.v)) return { k: "color", c: color(x.v) };
    if (x.t === "word" && DIVISIONS.has(x.v) && peek().t === "(") {
      next(); const args = [];
      do { args.push(peek().t === "num" ? next().v : expr()); } while (peek().t === "," && next());
      want(")");
      return { k: "div", name: x.v, args, at: x.at };
    }
    throw new FlagError(`expected a colour, "(", @name or a division but found ${show(x)}`, x.at);
  }
  function charge() {
    const colors = [];
    while (peek().t === "word" && isColor(peek().v)) colors.push(color(next().v));
    const x = next(), ch = { colors, mods: {}, at: x.at };
    if (x.t === "ref") { ch.shape = "ref"; ch.sub = { k: "ref", name: x.v, at: x.at }; }
    else if (x.t === "word" && BOXES.has(x.v) && peek().t === "(") { next(); ch.shape = x.v; ch.sub = expr(); want(")"); }
    else if (x.t === "word" && CHARGES[x.v]) ch.shape = x.v;
    else throw new FlagError(`unknown charge ${show(x)}`, x.at);
    if (x.t === "word" && peek().t === "num" && (x.v === "stars" || x.v === "trigram")) ch.mods.n = next().v;   // (stars 12, trigram 101)
    if (WORDS.has(ch.shape) && !(OPTIONAL_WORDS.has(ch.shape) && peek().t !== "str")) { const q = next(); if (q.t !== "str") throw new FlagError(`${ch.shape} wants its words in quotes: ${ch.shape} "…"`, q.at); ch.text = q.v; }
    modifiers(ch);
    if (ch.shape === "path") {                                          // path "M … A … Z": SVG path data, its from x,y → to x,y the box
      const [x0, y0] = ch.mods.from || [0, 0], [x1, y1] = ch.mods.to || [1, 1]; delete ch.mods.from; delete ch.mods.to;
      ch.rings = svgRings(ch.text, x.at).map((q) => Object.assign(q.map(([u, v]) => [(u - x0) / (x1 - x0), (v - y0) / (y1 - y0)]), { closed: q.closed }));
    }
    if (ch.shape === "steps") {                                         // steps x,y dy dx dy …: from a corner, down, across, down…
      ch.rings = [];
      do {
        const a = num(); want(","); const ring = [a, num()];
        while (peek().t === "num") ring.push(num());
        if (ring.length < 4) throw new FlagError("steps wants a corner and two moves or more", x.at);
        ch.rings.push(ring);
      } while (peek().t === "/" && peek(1).t === "num" && next());
      modifiers(ch);
    }
    if (ch.shape === "poly" || ch.shape === "line" || ch.shape === "strings" || ch.shape === "quills" || ch.shape === "streamer") {   // poly x,y x,y x,y ... (fractions of the field; x,y! a corner)
      ch.rings = [];
      do {
        const ring = [];
        while (peek().t === "num") { const a = num(); want(","); const q = [a, num()]; if (peek().t === "!") { next(); q.push(true); } ring.push(q); }
        if (ring.length < (ch.shape === "poly" ? 3 : 2)) throw new FlagError(`${ch.shape} wants ${ch.shape === "poly" ? "three" : "two"} points or more`, x.at);
        ch.rings.push(ring);
      } while (peek().t === "/" && peek(1).t === "num" && next());
      modifiers(ch);
    }
    return ch;
  }
  function modifiers(ch) { for (;;) {
      const m = peek();
      if (m.t !== "word") break;
      if (m.v === "places") { next(); const L = [];                       // (places x,y x,y,rot ...: stars at each point, each turned rot degrees if given -- one colour and size for them all)
        while (peek().t === "num") { const x = num(); want(","); const y = num(); let r = 0; if (peek().t === "," && peek(1).t === "num") { next(); r = num(); } L.push([x, y, r]); }
        if (!L.length) throw new FlagError(`places wants points x,y (x,y,rot)`, m.at); ch.mods.places = L; continue; }
      if (m.v === "pins") { next(); const L = [];                        // (pins A B C: a motif's box's top-left, bottom-left and bottom-right corners put on those points)
        while (L.length < 3 && peek().t === "num") { const x = num(); want(","); L.push([x, num()]); }
        if (L.length < 3) throw new FlagError(`pins wants three points x,y: where its box's top-left, bottom-left, bottom-right go`, m.at); ch.mods.pins = L; continue; }
      if (m.v === "facing" || m.v === "marks") { next(); const L = [];   // (facing a b c ...: a tape's turn at each of its points, degrees -- 0 face on, 90 edge on, 180 its back; marks t t ...: shares of its length)
        while (peek().t === "num") L.push(num());
        if (!L.length) throw new FlagError(`${m.v} wants numbers`, m.at); ch.mods[m.v] = L; continue; }
      if (m.v === "end") { next(); const q = next(); if (q.t !== "ref") throw new FlagError(`end wants a part: end @tassel`, q.at); ch.mods.end = q.v; continue; }   // (end @name: that part hung from the line's last point, along its last stretch -- a cord's tassel)
      if (m.v === "part") { next(); const q = next(); if (q.t !== "ref") throw new FlagError(`part wants a part: part @leaf`, q.at); ch.mods.part = q.v; continue; }   // (part @name: an engine's leaves drawn as that part)
      if (m.v === "under") { next(); const L = [];                      // (under a,b c,d ...: a cord's stretches -- shares of its length -- passing beneath what was drawn before it)
        while (peek().t === "num") { const a = num(); want(","); L.push([a, num()]); }
        if (!L.length) throw new FlagError(`under wants stretches a,b (shares of the cord's length)`, m.at); ch.mods.under = L; continue; }
      if (m.v === "within") { next(); const L = [];                     // (within x,y x,y ...: the charge drawn only inside that outline -- in its box's shares, as a poly's -- what falls outside left out)
        if (peek().v === "oval") { next(); const x = num(); want(","); const y = num(), w = num(); want(","); ch.mods.within = { oval: [x, y, w, num()] }; continue; }   // (within oval X,Y W,H: inside an oval, its middle X,Y, W wide, H high -- a scene in its frame)
        if (peek().v === "smooth") { next(); L.smooth = true; }      // (within smooth x,y ...: the outline a closed curve through those points -- a cartouche's)
        while (peek().t === "num") { const x = num(); want(","); L.push([x, num()]); }
        if (L.length < 3) throw new FlagError(`within wants three points x,y or more`, m.at); ch.mods.within = L; continue; }
      if (m.v === "style") { next(); const q = next(); if (q.t !== "word") throw new FlagError(`style wants a name`, q.at); ch.mods.style = q.v; continue; }
      if (MODS_FLAG.has(m.v)) { next(); ch.mods[m.v] = true; continue; }
      if (MODS_NUM.has(m.v) || MODS_PAIR.has(m.v)) {
        next(); const a = num();
        if (peek().t === "," && peek(1).t === "num") { next(); ch.mods[m.v] = [a, num()]; }
        else if (MODS_PAIR.has(m.v)) throw new FlagError(`"${m.v}" wants two numbers: x,y`, m.at);
        else ch.mods[m.v] = a;
        continue;
      }
      break;
  } }
}

// ---- drawing: a definition becomes OPS -- fills, strokes and clipped groups of them, with SVG path data in the
// flag's own units -- which svg() writes as elements and draw() paints with Path2D ---------------------------------
const f2 = (v) => Math.round(v * 100) / 100;
const darker = (c, k = 0.6) => { if (/^#[0-9a-f]{3}$/i.test(c)) c = "#" + [...c.slice(1)].map((h) => h + h).join("");   // (#rgb: the colour names' form)
  const m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return c;   // (a colour's shade: a beast's far legs, its hooves)
  return "#" + [0, 2, 4].map((i) => Math.round(parseInt(m[1].slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join(""); };
const rectD = (x, y, w, h) => `M${f2(x)} ${f2(y)}H${f2(x + w)}V${f2(y + h)}H${f2(x)}Z`;
const polyD = (pts) => "M" + pts.map((q) => `${f2(q[0])} ${f2(q[1])}`).join("L") + "Z";
// path data (absolute M L H V C Q Z) with every point moved by f -- an affine f keeps curves exact; null if it has arcs
function mapD(d, f) {
  const t = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; let i = 0, cmd = "", cx = 0, cy = 0, o = "";
  const num = () => +t[i++], pt = (x, y) => { cx = x; cy = y; const [a, b] = f([x, y]); return `${f2(a)} ${f2(b)}`; };
  while (i < t.length) {
    if (/[A-Za-z]/.test(t[i])) { cmd = t[i++]; if (cmd === "Z" || cmd === "z") { o += "Z"; continue; } }
    if (cmd === "M" || cmd === "L") o += cmd + pt(num(), num());
    else if (cmd === "H") o += "L" + pt(num(), cy);
    else if (cmd === "V") o += "L" + pt(cx, num());
    else if (cmd === "C") o += "C" + [0, 1, 2].map(() => pt(num(), num())).join(" ");
    else if (cmd === "Q") o += "Q" + [0, 1].map(() => pt(num(), num())).join(" ");
    else return null;
  }
  return o;
}
function edged(ops, w, col) {                                      // (each fill also drawn as an outline w wide)
  return ops.flatMap((q) => q.ops ? [{ ...q, ops: edged(q.ops, w, col) }] : q.fill ? [q, { stroke: col, width: w, d: q.d, join: "round" }] : [q]);
}
function edgedUnder(ops, w, col) {                                 // (a shape of several pieces outlined as one: every outline first, twice w wide, the fills over them)
  const fills = (o) => o.flatMap((q) => q.ops && !q.turn ? fills(q.ops) : q.fill ? [q] : []);   // (the outlines outside any clip -- a part's box would cut them at its edges)
  return [...fills(ops).map((q) => ({ stroke: col, width: w * 2, d: q.d, join: "round" })), ...ops];
}
function mapOps(ops, f) {                                           // (ops with their points moved; null if any can't be: a turn, an arc)
  const out = [];
  for (const q of ops) {
    if (q.turn) return null;
    if (q.ops) { const c = q.clip != null ? mapD(q.clip, f) : null, o = mapOps(q.ops, f); if (o == null || (q.clip != null && c == null)) return null; out.push({ ...q, ...(q.clip != null ? { clip: c } : {}), ops: o }); continue; }
    const d = mapD(q.d, f); if (d == null) return null; out.push({ ...q, d });
  }
  return out;
}
const lineD = (pts) => "M" + pts.map((q) => `${f2(q[0])} ${f2(q[1])}`).join("L");
// a charge given depth: each fill a solid slab -- its outline again D behind, and the side between them at each edge (the side's quad: the edge, its copy D behind, the
// corners joined); only the sides turned toward D are seen, the nearer (further along D) over the farther; in the side colour (else the fill's shade), edged; then the charge itself
function extrude(ops, D, sideCol, ink, ew) {
  const rings = (d) => { const out = []; let cur = null; for (const m of d.matchAll(/([MLZ])\s*(-?[\d.]+)?[ ,]?(-?[\d.]+)?/g)) {
      if (m[1] === "M") { cur = [[+m[2], +m[3]]]; out.push(cur); } else if (m[1] === "L" && cur) cur.push([+m[2], +m[3]]); } return out.filter((r) => r.length > 2); };
  const inside = (p, rs) => { let k = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) k = !k; } return k; };
  const sides = [];
  for (const q of ops) { if (!q.fill || !q.d || /[CQ]/.test(q.d)) continue; const rs = rings(q.d);
    for (const r0 of rs) { const r = r0.filter((p, i) => Math.hypot(p[0] - r0[(i + 1) % r0.length][0], p[1] - r0[(i + 1) % r0.length][1]) > 1e-6), n = r.length; if (n < 3) continue;
      const E = r.map((a, i) => { const b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = l * 0.02 + 1e-4; if (inside([mid[0] + nx * e, mid[1] + ny * e], rs)) { nx = -nx; ny = -ny; }   // (outward)
        return { a, b, mid, ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l, vis: nx * D[0] + ny * D[1] > 1e-9 }; });
      const corner = (i) => { const p = E[(i - 1 + n) % n], q = E[i]; return Math.acos(Math.max(-1, Math.min(1, p.ux * q.ux + p.uy * q.uy))) > 0.35; };   // (a corner at edge i's start: the outline turning more than 20 degrees)
      E.forEach((g, i) => { if (!g.vis) return; const { a, b, mid } = g, aD = [a[0] + D[0], a[1] + D[1]], bD = [b[0] + D[0], b[1] + D[1]], j = (i + 1) % n;
        const lines = [[aD, bD]]; if (corner(i) || !E[(i - 1 + n) % n].vis) lines.push([a, aD]); if (corner(j) || !E[j].vis) lines.push([b, bD]);   // (the back edge; the corners' joins where the outline turns or the seen side ends -- none along a curve)
        sides.push({ key: mid[0] * D[0] + mid[1] * D[1], d: polyD([a, b, bD, aD]), ln: lines.map(lineD).join(""), col: sideCol || darker(q.fill, 0.62) }); }); } }
  sides.sort((x, y) => x.key - y.key);
  return [...sides.flatMap((s) => [{ fill: s.col, d: s.d }, { stroke: s.col, width: ew * 0.5, d: s.d, join: "round" }, { stroke: ink, width: ew, d: s.ln, cap: "round" }]), ...ops];
}
// a curve through the points, each one's tangent along the way from the point before it to the one after; at a corner
// (q[2]) or an open end none, so the curve comes straight at it
// the same curve as points, each piece in k steps (to find where a line meets it)
function convexHull(P) {   // (the convex hull of points, counter-clockwise -- monotone chain)
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function curvePts(pts, closed, k = 12) {
  const n = pts.length, at = (i) => pts[(i + n) % n], out = [pts[0]];
  const along = (i) => { if (at(i)[2] || (!closed && (i === 0 || i === n - 1))) return null;
    const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p = at(i), q = at(i + 1), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) / 3, s = along(i), e = along(i + 1);
    const c1 = s ? [p[0] + s[0] * l, p[1] + s[1] * l] : [p[0] + dx / 3, p[1] + dy / 3], c2 = e ? [q[0] - e[0] * l, q[1] - e[1] * l] : [q[0] - dx / 3, q[1] - dy / 3];
    for (let j = 1; j <= k; j++) { const t = j / k, u = 1 - t;
      out.push([0, 1].map((a) => u * u * u * p[a] + 3 * u * u * t * c1[a] + 3 * u * t * t * c2[a] + t * t * t * q[a])); } }
  return out;
}
function curveD(pts, closed) {
  const n = pts.length, at = (i) => pts[(i + n) % n];
  const along = (i) => { if (at(i)[2] || (!closed && (i === 0 || i === n - 1))) return null;
    const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  let d = `M${f2(pts[0][0])} ${f2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p = at(i), q = at(i + 1), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) / 3, s = along(i), e = along(i + 1);
    d += `C${f2(s ? p[0] + s[0] * l : p[0] + dx / 3)} ${f2(s ? p[1] + s[1] * l : p[1] + dy / 3)} ${f2(e ? q[0] - e[0] * l : q[0] - dx / 3)} ${f2(e ? q[1] - e[1] * l : q[1] - dy / 3)} ${f2(q[0])} ${f2(q[1])}`;
  }
  return closed ? d + "Z" : d;
}
// a poly's or line's outline and its mirror image about the middle: one outline if it ends on the middle, else two
// SVG path data to rings of points: M L H V A Q T C S Z, absolute and relative; arcs a point every 3 degrees, curves 16 points
function svgRings(d, at) {
  const tk = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [], out = []; let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = "", cur = null, lc = null, lq = null;
  const n = () => { const v = parseFloat(tk[i++]); if (!isFinite(v)) throw new FlagError(`path: a number expected in "${d.slice(0, 30)}…"`, at); return v; };
  const flush = (closed) => { if (cur && cur.length > 1) { cur.closed = closed; out.push(cur); } cur = null; };
  const bez = (pts, t) => { let q = pts; while (q.length > 1) q = q.slice(1).map((p, k) => [q[k][0] + (p[0] - q[k][0]) * t, q[k][1] + (p[1] - q[k][1]) * t]); return q[0]; };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "Z") { flush(true); x = sx; y = sy; lc = lq = null; continue; }
    if (!cur) cur = [[x, y]];
    if (C === "M") { flush(false); x = ox + n(); y = oy + n(); sx = x; sy = y; cur = [[x, y]]; cmd = rel ? "l" : "L"; lc = lq = null; continue; }
    if (C === "L") { x = ox + n(); y = oy + n(); cur.push([x, y]); lc = lq = null; }
    else if (C === "H") { x = ox + n(); cur.push([x, y]); lc = lq = null; }
    else if (C === "V") { y = (rel ? y : 0) + n(); cur.push([x, y]); lc = lq = null; }
    else if (C === "C" || C === "S" || C === "Q" || C === "T") {
      const p0 = [x, y]; let ps;
      if (C === "C") ps = [p0, [ox + n(), oy + n()], [ox + n(), oy + n()]];
      else if (C === "S") ps = [p0, lc ? [2 * x - lc[0], 2 * y - lc[1]] : p0, [ox + n(), oy + n()]];
      else if (C === "Q") ps = [p0, [ox + n(), oy + n()]];
      else ps = [p0, lq ? [2 * x - lq[0], 2 * y - lq[1]] : p0];
      const e = [ox + n(), oy + n()]; ps.push(e);
      for (let k = 1; k <= 16; k++) cur.push(bez(ps, k / 16));
      if (C === "C" || C === "S") { lc = ps[2]; lq = null; } else { lq = ps[1]; lc = null; }
      x = e[0]; y = e[1];
    } else if (C === "A") {
      let rx = Math.abs(n()), ry = Math.abs(n()); const ph = n() * Math.PI / 180, fa = n(), fs = n(), ex = ox + n(), ey = oy + n();
      const cp = Math.cos(ph), sp = Math.sin(ph), dx = (x - ex) / 2, dy = (y - ey) / 2, x1 = cp * dx + sp * dy, y1 = -sp * dx + cp * dy;
      const lam = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
      const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1, co = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
      const cxp = co * rx * y1 / ry, cyp = -co * ry * x1 / rx, ccx = cp * cxp - sp * cyp + (x + ex) / 2, ccy = sp * cxp + cp * cyp + (y + ey) / 2;
      const ang = (ux, uy) => Math.atan2(uy, ux), t1 = ang((x1 - cxp) / rx, (y1 - cyp) / ry); let dt = ang((-x1 - cxp) / rx, (-y1 - cyp) / ry) - t1;
      if (fs && dt < 0) dt += 2 * Math.PI; if (!fs && dt > 0) dt -= 2 * Math.PI;
      const k = Math.max(12, Math.ceil(Math.abs(dt) / (Math.PI / 120)));   // (a long flat arc -- a shield side -- still smooth)
      for (let j = 1; j <= k; j++) { const t = t1 + dt * j / k; cur.push([ccx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, ccy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp]); }
      x = ex; y = ey; lc = lq = null;
    } else throw new FlagError(`path: unknown command ${cmd}`, at);
  }
  flush(false); return out;
}

function mirrored(q, closed, tapered) {
  const onIt = (p) => Math.abs(p[0] - 0.5) < 0.002, back = q.map(([x, y, c]) => [1 - x, y, c]).reverse();
  if (tapered) return [q, q.map(([x, y, c]) => [1 - x, y, c])];   // (a tapering line: its mirror a second stroke tapering the same way from the same end -- never joined, which would run the taper across both)
  if (onIt(q[0]) && onIt(q[q.length - 1])) return closed ? [[...q, ...back.slice(1, -1)]] : [q, back];
  if (!closed && onIt(q[q.length - 1])) return [[...q, ...back.slice(1)]];
  if (!closed && onIt(q[0])) return [[...back.slice(0, -1), ...q]];
  return [q, back];
}
function outlineD(shape, x, y, w, h, cut) {
  if (shape === "slant") return polyD([[x, y], [x + w, y], [x + w * (cut ?? 0.75), y + h], [x, y + h]]);   // (the fly cut aslant: Greater Poland's)
  if (shape === "shield" && cut?.peak) { const k = h * cut.peak; return `M${f2(x)} ${f2(y + k)}Q${f2(x + w * 0.32)} ${f2(y + k * 0.8)} ${f2(x + w / 2)} ${f2(y)}Q${f2(x + w * 0.68)} ${f2(y + k * 0.8)} ${f2(x + w)} ${f2(y + k)}V${f2(y + h * 0.5)}C${f2(x + w)} ${f2(y + h * 0.78)} ${f2(x + w * 0.62)} ${f2(y + h * 0.9)} ${f2(x + w / 2)} ${f2(y + h)}` +   // (peak K: the top rising from each corner, K of the height, to a point at its middle, each half a little hollow -- Egypt's)
                                 `C${f2(x + w * 0.38)} ${f2(y + h * 0.9)} ${f2(x)} ${f2(y + h * 0.78)} ${f2(x)} ${f2(y + h * 0.5)}Z`; }
  if (shape === "shield" && cut < 0) { const k = -h * cut; return `M${f2(x)} ${f2(y + k)}Q${f2(x + w / 2)} ${f2(y - k)} ${f2(x + w)} ${f2(y + k)}V${f2(y + h * 0.5)}C${f2(x + w)} ${f2(y + h * 0.78)} ${f2(x + w * 0.62)} ${f2(y + h * 0.9)} ${f2(x + w / 2)} ${f2(y + h)}` +
                                 `C${f2(x + w * 0.38)} ${f2(y + h * 0.9)} ${f2(x)} ${f2(y + h * 0.78)} ${f2(x)} ${f2(y + h * 0.5)}Z`; }
  if (shape === "shield" && cut > 0) { const k = w * cut;   // (chamfer K: the top corners cut off, K of the width -- New York's)
    return `M${f2(x + k)} ${f2(y)}H${f2(x + w - k)}L${f2(x + w)} ${f2(y + k)}V${f2(y + h * 0.5)}C${f2(x + w)} ${f2(y + h * 0.78)} ${f2(x + w * 0.62)} ${f2(y + h * 0.9)} ${f2(x + w / 2)} ${f2(y + h)}` +
      `C${f2(x + w * 0.38)} ${f2(y + h * 0.9)} ${f2(x)} ${f2(y + h * 0.78)} ${f2(x)} ${f2(y + h * 0.5)}V${f2(y + k)}Z`; }
  if (shape === "shield") return `M${f2(x)} ${f2(y)}H${f2(x + w)}V${f2(y + h * 0.5)}C${f2(x + w)} ${f2(y + h * 0.78)} ${f2(x + w * 0.62)} ${f2(y + h * 0.9)} ${f2(x + w / 2)} ${f2(y + h)}` +
                                 `C${f2(x + w * 0.38)} ${f2(y + h * 0.9)} ${f2(x)} ${f2(y + h * 0.78)} ${f2(x)} ${f2(y + h * 0.5)}Z`;
  if (shape === "iberian") { const r = cut > 0 && cut < 1 ? h * cut : Math.min(w / 2, h / 2);   // (round at the foot: Spain's, Portugal's; cut: a flatter foot, that deep)
    return polyD([[x, y], [x + w, y], ...arc(x + w / 2, y + h - r, w / 2, r, 0, Math.PI, 32), [x, y]]); }
  if (shape === "french" && Array.isArray(cut)) { const [A, B] = cut, P = (u, v) => `${f2(x + w * u)} ${f2(y + h * v)}`, rx = (B - A) * h / w, k = 0.115;   // (the accolade foot: corners rounded as wide as deep, the base flat to k either side of the middle, then curving down into the point)
    return `M${P(0, 0)}L${P(1, 0)}L${P(1, A)}Q${P(1, B)} ${P(1 - rx, B)}L${P(0.5 + k, B)}Q${P(0.505, B)} ${P(0.5, 1)}Q${P(0.495, B)} ${P(0.5 - k, B)}L${P(rx, B)}Q${P(0, B)} ${P(0, A)}Z`; }
  if (shape === "french" && cut < 0) { const A = -cut;   // (a minus cut: the sides straight that far down, then two straight lines to the point -- Alberta's)
    const t = 0.14, r = h * (1 - A) * t, ex = w / 2 * t, ey = h * (1 - A) * t;   // (each shoulder rounded: the side's last stretch and the slant's first, a curve between)
    return `M${f2(x)} ${f2(y)}H${f2(x + w)}V${f2(y + h * A - r)}Q${f2(x + w)} ${f2(y + h * A)} ${f2(x + w - ex)} ${f2(y + h * A + ey)}L${f2(x + w / 2)} ${f2(y + h)}` +
      `L${f2(x + ex)} ${f2(y + h * A + ey)}Q${f2(x)} ${f2(y + h * A)} ${f2(x)} ${f2(y + h * A - r)}Z`; }
  if (shape === "french") { const A = cut > 0 && cut < 1 ? cut : 0.8, [B, C, D] = A === 0.8 ? [0.9, 0.91, 0.92] : [0.5, 0.55, 0.6].map((k) => A + (1 - A) * k);   // (cut: the sides straight that far down)
    return `M${f2(x)} ${f2(y)}H${f2(x + w)}V${f2(y + h * A)}Q${f2(x + w)} ${f2(y + h * B)} ${f2(x + w * 0.64)} ${f2(y + h * C)}` +   // (square, a point at the foot)
                                 `Q${f2(x + w * 0.54)} ${f2(y + h * D)} ${f2(x + w / 2)} ${f2(y + h)}Q${f2(x + w * 0.46)} ${f2(y + h * D)} ${f2(x + w * 0.36)} ${f2(y + h * C)}` +
                                 `Q${f2(x)} ${f2(y + h * B)} ${f2(x)} ${f2(y + h * A)}Z`; }
  if (shape === "heart") { const P = (u, v) => `${f2(x + w * u)} ${f2(y + h * v)}`;   // (a heart-shaped shield: a dip at the top's middle, round shoulders, the sides bowed out to a point -- Oregon's seal)
    return `M${P(0.5, 0.045)}C${P(0.34, -0.015)} ${P(0.06, -0.03)} ${P(0, 0.16)}C${P(-0.02, 0.6)} ${P(0.22, 0.88)} ${P(0.5, 1)}C${P(0.78, 0.88)} ${P(1.02, 0.6)} ${P(1, 0.16)}C${P(0.94, -0.03)} ${P(0.66, -0.015)} ${P(0.5, 0.045)}Z`; }
  if (shape === "clipped") { const P = (u, v) => `${f2(x + w * u)} ${f2(y + h * v)}`, side = [[0.86, 0.036], [1, 0.176], [0.96, 0.22, 0.925, 0.25, 0.93, 0.3], [0.935, 0.36, 1.0, 0.41, 0.995, 0.52], [0.99, 0.7, 0.76, 0.86, 0.5, 1]];   // (Brazilian arms', Ceará's: the top arched a little, its corners clipped, each flank pinched in under the shoulder then bulging, curving to the point -- one side given, the other its mirror)
    const seg = (q, m) => q.length === 2 ? `L${P(m(q[0]), q[1])}` : `C${P(m(q[0]), q[1])} ${P(m(q[2]), q[3])} ${P(m(q[4]), q[5])}`, R = (u) => u, L = (u) => 1 - u;
    const back = [...side].reverse().map((q, i, a) => { const to = i + 1 < a.length ? a[i + 1] : [0.5, 0.017]; const end = to.length === 2 ? to : to.slice(4);
      return q.length === 2 ? `L${P(L(end[0]), end[1])}` : `C${P(L(q[2]), q[3])} ${P(L(q[0]), q[1])} ${P(L(end[0]), end[1])}`; });
    return `M${P(0.5, 0.017)}Q${P(0.7, 0.02)} ${P(0.86, 0.036)}` + side.slice(1).map((q) => seg(q, R)).join("") + back.slice(0, -1).join("") + `Q${P(0.3, 0.02)} ${P(0.5, 0.017)}Z`; }
  if (shape === "round") return `M${f2(x)} ${f2(y + h / 2)}A${f2(w / 2)} ${f2(h / 2)} 0 1 0 ${f2(x + w)} ${f2(y + h / 2)}A${f2(w / 2)} ${f2(h / 2)} 0 1 0 ${f2(x)} ${f2(y + h / 2)}Z`;   // (a true ellipse: two arcs, never a polygon)
  if (shape === "sling") return `M${f2(x + w / 2)} ${f2(y)}C${f2(x + w * 0.8)} ${f2(y + h * 0.12)} ${f2(x + w)} ${f2(y + h * 0.3)} ${f2(x + w)} ${f2(y + h * 0.52)}` +   // (a sling stone, pointed at both ends: Guam's seal)
                               `C${f2(x + w)} ${f2(y + h * 0.74)} ${f2(x + w * 0.78)} ${f2(y + h * 0.9)} ${f2(x + w / 2)} ${f2(y + h)}C${f2(x + w * 0.22)} ${f2(y + h * 0.9)} ${f2(x)} ${f2(y + h * 0.74)} ${f2(x)} ${f2(y + h * 0.52)}` +
                               `C${f2(x)} ${f2(y + h * 0.3)} ${f2(x + w * 0.2)} ${f2(y + h * 0.12)} ${f2(x + w / 2)} ${f2(y)}Z`;
  if (shape === "burgee") return polyD([[x, y], [x + w, y + h * 3 / 16], [x + w * 10 / 13, y + h / 2], [x + w, y + h * 13 / 16], [x, y + h]]);   // (swallow-tailed: Ohio's)
  if (shape === "pennant") return polyD([[x, y], [x + w, y + h * 0.5137], [x + w * 0.3687, y + h * 0.5137], [x + w * 0.9615, y + h], [x, y + h]]);   // (Nepal's, its border's outer edge by the constitution's construction)
  return rectD(x, y, w, h);
}
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
// a line from a to b carried on past both ends (so a wide stroke's square ends lie outside the field)
const longLine = (a, b, k = 3) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return [[a[0] - dx * k, a[1] - dy * k], [b[0] + dx * k, b[1] + dy * k]]; };

// the charges: each a default size and place (fractions of the field; size of its height), and how it is drawn
const CHARGES = {
  // lines across the field (w: their width, of the field's height)
  bar:     { w: 0.1 },                                                 // (from x,y to x,y; w a,b: wide a at the start, b at the end)
  cross:   { w: 0.2, line: (R, c, m) => [longLine([R.x, c[1]], [R.x + R.w, c[1]], 0.1), longLine([c[0], R.y], [c[0], R.y + R.h], 0.1)] },
  nordic:  { w: 0.2, at: [0.37, 0.5], line: (R, c) => CHARGES.cross.line(R, c) },
  saltire: { w: 0.2, line: (R) => [longLine([R.x, R.y], [R.x + R.w, R.y + R.h], 0.1), longLine([R.x + R.w, R.y], [R.x, R.y + R.h], 0.1)] },
  band:    { w: 0.2, line: (R, c) => [longLine([R.x, c[1]], [R.x + R.w, c[1]], 0.1)] },
  pale:    { w: 0.2, line: (R, c) => [longLine([c[0], R.y], [c[0], R.y + R.h], 0.1)] },
  // a wave across: n waves over the width, r high (of the height); lean k (-0.9 to 0.9): each wave rising slowly and falling steeply toward the fly, as wind-driven (each point moved along by k cos θ of a wave's length/2π; negative: toward the hoist)
  wave:    { w: 0.06, line: (R, c, m) => { const n = m.n ?? 4, a = (m.r ?? 0.03) * R.h, q = [], kl = m.lean || 0, cw = Math.cos;
    if (m.rot) {                                                   // (rot: turned about `at`, a crest there, long enough to cross the flag; n waves a width)
      const L = Math.hypot(R.w, R.h), per = R.w / n, k = Math.ceil(L / per) * 24, t = m.rot * Math.PI / 180, ct = Math.cos(t), st = Math.sin(t);
      for (let i = -k; i <= k; i++) { const u = (i / 24 + kl * Math.cos(2 * Math.PI * i / 24) / (2 * Math.PI)) * per, v = -a * cw(2 * Math.PI * i / 24); q.push([c[0] + u * ct - v * st, c[1] + u * st + v * ct]); } return [q]; }
    for (let i = -2; i <= n * 24 + 2; i++) { const x = R.x + (i / 24 + kl * Math.cos(2 * Math.PI * i / 24) / (2 * Math.PI)) / n * R.w; q.push([x, c[1] - a * cw(2 * Math.PI * i / 24)]); } return [q]; } },   // (a crest at the hoist)
  // (the diagonals, through `at`: the middle unless moved)
  bend:    { w: 0.25, line: (R, c) => [longLine([c[0] - R.w / 2, c[1] - R.h / 2], [c[0] + R.w / 2, c[1] + R.h / 2], 0.2)] },
  rise:    { w: 0.25, line: (R, c) => [longLine([c[0] - R.w / 2, c[1] + R.h / 2], [c[0] + R.w / 2, c[1] - R.h / 2], 0.2)] },
  // a Y on its side: from the hoist's two corners to `at`, and on to the fly
  pall:    { w: 0.2, at: [0.33, 0.5], line: (R, c) => [[R.x, R.y], [R.x, R.y + R.h]].map((k) => [[k[0] - (c[0] - k[0]) * 0.3, k[1] - (c[1] - k[1]) * 0.3], c, [R.x + R.w * 1.1, c[1]]]), join: "miter" },
  border:  { w: 0.1, outline: true },
  // shapes at a place (at: their middle) of a size
  disc: { size: 0.5 }, oakleaf: { size: [1, 1] }, pie: { size: 0.5, span: 45 }, ring: { size: 0.5 }, star: { size: 0.3 }, stars: { size: 0.12 }, crescent: { size: 0.5 }, plus: { size: 0.6 },
  square: { size: 0.5 }, diamond: { size: [0.86, 0.8] }, sun: { size: 0.5 }, wheel: { size: 0.5 }, chakra: { size: 0.5 }, taegeuk: { size: 0.5 },
  triangle: { size: 0.5 }, rainbow: { size: 0.4, w: 0.016 }, poly: {}, path: { w: 0.02 }, line: { w: 0.02 }, hatch: { size: [1, 1], w: 0.004 }, compony: { size: [1, 1], w: 0.15 }, quills: { w: 0.03 }, branch: { size: 0.08, w: 0.012 }, steps: {}, text: { size: 0.1 }, ribbon: { size: [0.6, 0.08] }, scroll: { size: [0.6, 0.08] }, streamer: { w: 0.05 }, script: { size: [0.55, 0.22] }, triskele: { size: 0.7 }, trigram: { size: 0.25 }, figure: { size: 0.8 }, beast: { size: 0.6 }, bird: { size: 0.6 }, crown: { size: 0.3 }, tree: { size: 0.6 }, ship: { size: 0.6 }, wreath: { size: 0.6 }, eagle: { size: 0.6 }, lion: { size: 0.6 }, castle: { size: 0.6 }, helm: { size: 0.6 }, anchor: { size: 0.3 }, vine: { size: 0.3 }, spray: { size: 0.15 }, crux: { size: 0.6667 }, strings: { w: 0.01 }, arch: { size: [0.8, 0.4] }, volute: { size: 0.1, w: 0.008 }, crancelin: { size: 1, w: 0.004 },
  // a field within the field: canton (from the top left: size its width and height), box, shield, circle (at their middle)
  canton: { size: [0.5, 0.5] }, box: { size: [0.5, 0.5] }, shield: { size: 0.5 }, cog: { size: 0.5 }, iberian: { size: 0.5 }, french: { size: 0.5 }, heart: { size: 0.5 }, clipped: { size: 0.5 }, circle: { size: 0.5 }, ref: { size: 0.5 },
};

// {gold #c8b100}: a style named for a colour repaints that colour, in the definition and all it uses (Spain's arms: their own darker gold)
function recolor(ops, styles) {
  const map = {}; for (const k in styles || {}) if (styles[k].from && styles[k].colors[0]) map[styles[k].from] = styles[k].colors[0];   // (from: the named colour, read with the definition)
  if (!Object.keys(map).length) return ops;
  const walk = (list) => list.map((o) => o.ops ? { ...o, ops: walk(o.ops) } : { ...o, ...(o.fill && map[o.fill] ? { fill: map[o.fill] } : {}), ...(o.stroke && map[o.stroke] ? { stroke: map[o.stroke] } : {}) });
  return walk(ops);
}
function compile(def, lib, x, y, w, h) {
  const out = [], seen = [];
  let given = { colors: [], points: null, styles: def.styles || {}, unit: def.unit ? h / def.unit : 0 };   // (what a motif's charges take when they say none; the flag's star styles)
  const top = (def.above || 0) * h, R0 = { x, y: y + top, w, h: h - top, outline: outlineD(def.shape, x, y + top, w, h - top, def.cut) };
  out.push({ clip: R0.outline, ops: recolor(node(def.body, R0), def.styles) });
  if (def.aboveRef) out.push(...recolor(node(def.aboveRef, { x, y, w, h: top * 1.12, outline: rectD(x - w, y - top, w * 3, top * 3) }), def.styles));   // (the crown on it: its band a little over the shield's top)
  return out;

  function resolve(name, at) {
    const d = lib && lib.def(name);
    if (!d) throw new FlagError(`no flag "@${name}"`, at);
    if (seen.includes(name)) throw new FlagError(`"@${name}" refers to itself`, at);
    return d;
  }
  // an engine's part frames (its leaves', with part @name): that part drawn in each -- its box's top-left, bottom-left and
  // bottom-right corners on the frame's three points, its points moved (as pins), in the frame's colours
  function partsAt(ops, ch) {
    if (!ops.some((q) => q.part)) return ops;
    return ops.flatMap((q) => { if (!q.part) return [q];
      const name = q.partName || ch.mods.part; if (!name) return [];   // (partName: an op's own part -- a line's marks, its end)
      const d = resolve(name, ch.at); seen.push(name);
      try {
      const [A, B, C] = q.part, H0 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, W0 = Math.hypot(C[0] - B[0], C[1] - B[1]) || H0 / d.ratio;
      const was = given; given = { colors: [q.col, q.col2 || ch.colors[1] || "#000000", ...ch.colors.slice(2)], points: given.points, styles: { ...(d.styles || {}), ...given.styles }, unit: d.unit ? H0 / d.unit : 0 };
      try { const M = [(C[0] - B[0]) / W0, (C[1] - B[1]) / W0, (B[0] - A[0]) / H0, (B[1] - A[1]) / H0, A[0], A[1]];
        const o = recolor(node(d.body, { x: 0, y: 0, w: W0, h: H0, outline: rectD(-3 * W0, -3 * H0, 7 * W0, 7 * H0) }), d.styles);
        const out = mapOps(o, ([x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]) || [{ turn: true, matrix: M, ops: o }];
        /* (edgeW: an op's own part outlined as one shape that wide -- a tape's marks) */ return q.edgeW ? edgedUnder(out, q.edgeW, q.col2 || "#000") : ch.mods.edge && !q.partName ? edged(out, ch.mods.edge * ch.box.h, q.col2 || "#000") : out; } finally { given = was; } }
      finally { seen.pop(); } });
  }
  function fc(c) { return c && c[0] === "@" ? given.colors[+c.slice(1)] || (c === "@1" ? "#000000" : "#ffffff") : c; }   // (a field colour in a part: first, second ... the ref's colours)
  function node(n, R) {
    if (n.k === "color") return [{ fill: fc(n.c), d: rectD(R.x, R.y, R.w, R.h) }];
    if (n.k === "ref") { const d = resolve(n.name, n.at); seen.push(n.name); const was = given; given = { ...given, unit: d.unit ? R.h / d.unit : 0 };
      try { return recolor(node(d.body, R), d.styles); } finally { given = was; seen.pop(); } }   // (another definition: its own units, if any)
    if (n.k === "split") return split(n.dir, n.parts, R);
    if (n.k === "div") return division(n, R);
    if (n.k === "layer") {
      const o = n.base ? node(n.base, R) : [], b0 = o.length; let nu = 0;
      for (const ch of n.charges) for (const op of charge(ch, R)) {   // (a cord's stretches marked under: beneath all the charges before it)
        if (op.under) { delete op.under; o.splice(b0 + nu++, 0, op); } else { if (op.under === false) delete op.under; o.push(op); } }
      return [{ clip: R.outline, ops: o }];
    }
    throw new FlagError("?");
  }
  // bands: a plain colour is filled on to the field's far edge, the next band over it (no seam between two)
  function split(dir, parts, R) {
    const total = parts.reduce((a, q) => a + q.wt, 0), o = [];
    let at = 0;
    for (const q of parts) {
      const a = at / total, b = (at + q.wt) / total; at += q.wt;
      const S = dir === "v" ? sub(R, R.x + a * R.w, R.y, (b - a) * R.w, R.h) : sub(R, R.x, R.y + a * R.h, R.w, (b - a) * R.h);
      const n = q.node, base = n.k === "layer" ? n.base : n;       // (a band with charges of its own: its colour so too, the charges over it)
      if (!base || base.k !== "color") { o.push(...node(n, S)); continue; }
      o.push({ fill: fc(base.c), d: dir === "v" ? rectD(S.x, S.y, R.x + R.w - S.x, S.h) : rectD(S.x, S.y, S.w, R.y + R.h - S.y) });
      if (n !== base) o.push({ clip: S.outline, ops: n.charges.flatMap((ch) => charge(ch, S)) });
    }
    return o;
  }
  function piece(n, R, pts, many) {                               // (a part cut out of the field: a triangle, or many diamonds)
    const d = many ? many.map(polyD).join("") : polyD(pts);
    if (n.k === "color") return [{ fill: fc(n.c), d }];
    return [{ clip: d, ops: node(n, R) }];
  }
  function division(n, R) {
    const A = n.args, want = (k, nums = 0) => { if (A.length !== k) throw new FlagError(`${n.name}() wants ${k} parts`, n.at);
      for (let i = 0; i < k; i++) if ((i < nums) !== (typeof A[i] === "number")) throw new FlagError(`${n.name}(): ${i < nums ? "a number" : "a colour or field"} as part ${i + 1}`, n.at); };
    const { x, y, w, h } = R, TL = [x, y], TR = [x + w, y], BL = [x, y + h], BR = [x + w, y + h], C = [x + w / 2, y + h / 2];
    switch (n.name) {
      case "quarterly": want(4); return split("h", [{ node: { k: "split", dir: "v", parts: [{ node: A[0], wt: 1 }, { node: A[1], wt: 1 }] }, wt: 1 },
                                                    { node: { k: "split", dir: "v", parts: [{ node: A[2], wt: 1 }, { node: A[3], wt: 1 }] }, wt: 1 }], R);
      case "up": want(2); return [...node(A[1], R), ...piece(A[0], R, [TL, TR, BL])];       // (a above the line rising to the fly's top)
      case "down": want(2); return [...node(A[1], R), ...piece(A[0], R, [TL, TR, BR])];     // (a above the line falling to the fly's foot)
      case "x": want(4); return [...node(A[0], R), ...piece(A[1], R, [TR, BR, C]), ...piece(A[2], R, [BL, BR, C]), ...piece(A[3], R, [TL, BL, C])];
      case "stripes": case "pales": {
        want(3, 1); const k = Math.max(1, Math.round(A[0]));
        return split(n.name === "stripes" ? "h" : "v", Array.from({ length: k }, (_, i) => ({ node: A[1 + i % 2], wt: 1 })), R);
      }
      case "lozengy": {                                           // (diamonds of b on a, r rows and c columns; a fifth number turns them by
        // that many degrees about the top of the hoist, r and c then any numbers: Bavaria's lozenges, bendwise)
        const turn = A.length === 5 && typeof A[4] === "number" ? A[4] : 0;
        if (A.length !== (turn ? 5 : 4) || typeof A[0] !== "number" || typeof A[1] !== "number" || typeof A[2] === "number" || typeof A[3] === "number")
          throw new FlagError("lozengy() wants rows, columns, two colours or fields, and a turn (degrees) if any", n.at);
        const r = turn ? A[0] : Math.round(A[0]), c = turn ? A[1] : Math.round(A[1]), o = node(A[2], R), dw = w / c, dh = h / r, ps = [];
        const t = turn * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), to = ([u, v]) => [x + u * cs - v * sn, y + u * sn + v * cs];
        let i0 = 0, i1 = r, j0 = 0, j1 = c;
        if (turn) {                                               // (every cell the turned grid needs to cover the field)
          const uv = [[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => [a * cs + b * sn, -a * sn + b * cs]);
          j0 = Math.floor(Math.min(...uv.map((q) => q[0])) / dw) - 1; j1 = Math.ceil(Math.max(...uv.map((q) => q[0])) / dw) + 1;
          i0 = Math.floor(Math.min(...uv.map((q) => q[1])) / dh) - 1; i1 = Math.ceil(Math.max(...uv.map((q) => q[1])) / dh) + 1;
        }
        for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) { const pu = (j + 0.5) * dw, pv = (i + 0.5) * dh;   // (tip to tip: a shows between)
          ps.push([[pu, pv - dh / 2], [pu + dw / 2, pv], [pu, pv + dh / 2], [pu - dw / 2, pv]].map(to)); }
        return [...o, { clip: R.outline, ops: piece(A[3], R, null, ps) }];
      }
      case "checky": {
        want(4, 2); const r = Math.round(A[0]), c = Math.round(A[1]), o = node(A[2], R);
        for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if ((i + j) % 2) o.push(...node(A[3], sub(R, x + j * w / c, y + i * h / r, w / c, h / r)));
        return o;
      }
    }
    throw new FlagError(`unknown division ${n.name}`, n.at);
  }
  function sub(R, x, y, w, h, shape = "rect", cut) { return { x, y, w, h, outline: outlineD(shape, x, y, w, h, cut) }; }

  function charge(ch, R) {                                       // (outline: the shape's fills drawn as lines instead)
    ch = construct(ch, R);
    if (ch.mods.within) {                                              // (within: clipped to that outline -- one side of a stalk, an area)
      const W = ch.mods.within, ov = W.oval, clip = ov ? (([x, y, w, h]) => { const cx = R.x + x * R.w, cy = R.y + y * R.h, rx = w * R.w / 2, ry = h * R.h / 2;
        return `M${f2(cx - rx)},${f2(cy)}A${f2(rx)},${f2(ry)} 0 1 0 ${f2(cx + rx)},${f2(cy)}A${f2(rx)},${f2(ry)} 0 1 0 ${f2(cx - rx)},${f2(cy)}Z`; })(ov)
        : "M" + (W.smooth ? curvePts(W, true, 12) : W).map(([x, y]) => `${f2(R.x + x * R.w)},${f2(R.y + y * R.h)}`).join("L") + "Z";
      const { within, ...rest } = ch.mods;
      return [{ clip, ops: charge({ ...ch, mods: rest }, R) }];
    }
    if (ch.mods.repeat > 1 && !ch.rings && ch.mods.by) {               // (any charge n times, each shifted by dx,dy of the box: a chain's links)
      const { repeat, by, ...rest } = ch.mods, at = rest.at || (CHARGES[ch.shape] || {}).at || [0.5, 0.5], o = [];
      const sh = (p, i) => p && [p[0] + by[0] * i, p[1] + by[1] * i];   // (a part placed from/to: both its key points moved -- a tail's feathers side by side)
      for (let i = 0; i < Math.round(repeat); i++) o.push(...charge({ ...ch, mods: rest.from && rest.to ? { ...rest, from: sh(rest.from, i), to: sh(rest.to, i) } : { ...rest, at: sh(at, i) } }, R));
      return o;
    }
    const rc = (c) => c && c[0] === "@" ? given.colors[+c.slice(1)] || "#000000" : c;   // (a part's colours: first, second ...)
    const m = ch.mods, o = m.depth ? extrude(partsAt(shapeOps(ch, R), { ...ch, box: R }), [m.depth[0] * R.w, m.depth[1] * R.h], rc(ch.colors[2]), rc(ch.colors[1]) || "#000000", (m.edge || 0) * R.h || 0.004 * R.h)
      : partsAt(shapeOps(ch, R), { ...ch, box: R });   // (depth dx,dy: the charge a solid -- its outline again dx,dy behind, joined to it at every corner)
    if (m.mirror && !ch.rings) o.push({ turn: true, rot: 0, sx: -1, sy: 1, cx: R.x + 0.5 * R.w, cy: R.y, ops: o.slice() });   // (mirror: the charge and its image across the box's middle -- a pair, as a poly's)
    if (m.halo) {                                                     // (halo W: the whole of it on a rim of white W wide (of the box's height) -- an emblem
      const c1 = ch.colors[1], hc = !m.rimdark ? "#ffffff" : c1 && c1[0] === "@" ? given.colors[+c1.slice(1)] || "#000000" : c1 || given.colors[1] || "#000000";
      const hw = m.halo * R.h;                                         //  fimbriated, every part's outline grown, drawn under it: Cayman's arms on the blue;
                                                                       //  rimdark: the rim in its second colour -- parts drawn over one another as one outline)
      const halo = (l) => l.flatMap((q) => q.ops ? [{ ...q, ops: halo(q.ops) }] : q.fill ? [{ fill: hc, d: q.d, eo: q.eo }, { stroke: hc, width: 2 * hw, d: q.d, join: "round" }]
        : q.d ? [{ stroke: hc, width: (q.width || 0) + 2 * hw, d: q.d, join: "round", cap: "round" }] : []);
      o.unshift(...halo(o));
    }
    if (m.engrave) {                                                  // (engrave: the whole charge as an engraving -- every fill white, every line black: a silver medal's relief, Malta's George)
      const e = 0.0015 * R.h;                                          //  (a thin line an edge, black; a thick one a thing -- a lance, a limb -- white, outlined black)
      const eng = (l) => l.flatMap((q) => q.ops ? [{ ...q, ops: eng(q.ops) }] : q.fill ? [{ ...q, fill: "#ffffff" }] : q.stroke ? ((q.width || 0) > 2.5 * e ? [{ ...q, stroke: "#111111", width: q.width + e }, { ...q, stroke: "#ffffff", width: q.width - e }] : [{ ...q, stroke: "#111111" }]) : [q]);
      o.splice(0, o.length, ...eng(o));
    }
    if (!m.outline) return o;
    const w = (m.w ?? 0.03) * R.h;
    const lined = (l) => l.map((q) => q.ops ? { ...q, ops: lined(q.ops) } : q.fill ? { stroke: q.fill, width: w, d: q.d, join: "miter" } : q);
    return lined(o);
  }
  // a charge given in a drawing's units ({unit U}) or by aim / out / back / hole: the same in the field's shares
  function construct(ch, R) {
    const m = ch.mods, u = given.unit;
    if (m.built || (!u && !m.aim && m.hole == null)) return ch;   // (built: done once already -- a repeated charge's copies)
    const n = { ...m }, D = CHARGES[ch.shape] || {};
    const pt = (q) => u ? [R.x + q[0] * u, R.y + q[1] * u] : [R.x + q[0] * R.w, R.y + q[1] * R.h];
    const len = (v) => v * (u || R.h);
    if (u && m.size != null) n.size = Array.isArray(m.size) ? [m.size[0] * u / R.w, m.size[1] * u / R.h] : m.size * u / R.h;
    if (u && m.w != null) n.w = Array.isArray(m.w) ? m.w.map((v) => v * u / R.h) : m.w * u / R.h;
    for (const k of ["from", "to"]) if (u && m[k]) n[k] = [m[k][0] * u / R.w, m[k][1] * u / R.h];
    if (u && m.by && !ch.rings) n.by = [m.by[0] * u / R.w, m.by[1] * u / R.h];
    const A = m.at ? pt(m.at) : [R.x + (D.at || [0.5, 0.5])[0] * R.w, R.y + (D.at || [0.5, 0.5])[1] * R.h];
    const S = (Array.isArray(n.size) ? n.size[1] : n.size ?? (Array.isArray(D.size) ? D.size[1] : D.size ?? 0.5)) * R.h;   // (its size, in the field's units)
    let C = A;
    if (m.aim) {
      const P = pt(m.aim), th = Math.atan2(P[1] - A[1], P[0] - A[0]), e = [Math.cos(th), Math.sin(th)];
      const moved = m.out != null ? [A[0] + e[0] * len(m.out), A[1] + e[1] * len(m.out)] : m.back != null ? [P[0] - e[0] * len(m.back), P[1] - e[1] * len(m.back)] : null;
      if (ch.shape === "crescent") { if (moved) n.d = Math.hypot(moved[0] - A[0], moved[1] - A[1]) / S; }
      else if (moved) C = moved;
      n.rot = th * 180 / Math.PI + (STARRY.has(ch.shape) ? 90 : 0) + (m.rot || 0);   // (a star's top point, a crescent's opening, toward it)
    }
    if (m.hole != null) n.k = len(m.hole) / S;
    if (m.at || m.aim) n.at = [(C[0] - R.x) / R.w, (C[1] - R.y) / R.h];
    delete n.aim; delete n.out; delete n.back; delete n.hole; n.built = true;
    return { ...ch, mods: n };
  }
  function passOn(cs) { return cs.length ? cs.map((c) => c[0] === "@" ? given.colors[+c.slice(1)] || (c === "@1" ? "#000000" : "#ffffff") : c) : given.colors; }   // (a part inside a part: first, second ... in its colours are its parent's)
  function shapeOps(ch, R) {
    if (STARRY.has(ch.shape)) { const st = given.styles[ch.mods.style || "star"];   // (a star takes its flag's style: its own words first)
      if (st) ch = { ...ch, colors: ch.colors.length ? ch.colors : st.colors, mods: { ...st.mods, ...ch.mods } }; }
    if (ch.colors.some((c) => c[0] === "@")) ch = { ...ch, colors: ch.colors.map((c) => c[0] === "@" ? given.colors[+c.slice(1)] || (c === "@1" ? "#000000" : "#ffffff") : c) };   // (first, second ...: the ref's colours)
    else if (!ch.colors.length && WORDS.has(ch.shape) && given.colors?.length > 1) ch = { ...ch, colors: given.colors };   // (an engine with no colours of its own in a part: all the part's caller's colours, slot for slot -- not its first alone)
    const D = CHARGES[ch.shape], m = ch.mods, c0 = ch.colors[0] || given.colors[0] || "#ffffff", c1 = ch.colors[1] || given.colors[1] || "#000000";
    const points = m.points || given.points || 5;
    const at = m.at || D.at || [0.5, 0.5], cx = R.x + at[0] * R.w, cy = R.y + at[1] * R.h;
    const size = m.size ?? D.size ?? 0.5;
    const [sw, sh] = Array.isArray(size) ? [size[0] * R.w, size[1] * R.h] : [size * R.h, size * R.h];
    const lw = (m.w ?? D.w ?? 0.1) * R.h;
    const rot = (m.rot || 0) * Math.PI / 180, fx = m.flip ? -1 : 1, fy = m.flipv ? -1 : 1;
    // local (x right, y down, both -0.5..0.5 of the charge's box) to the field
    const place = (pts, bx = cx, by = cy, w = sw, h = sh) => pts.map(([u, v]) => { u *= w * fx; v *= h * fy;
      return [bx + u * Math.cos(rot) - v * Math.sin(rot), by + u * Math.sin(rot) + v * Math.cos(rot)]; });
    place.w = sw; place.h = sh;                                      // (so a point of the field can go through it: bender)
    const fillP = (polys, col = c0, eo = false) => ({ fill: col, d: polys.map(polyD).join(""), eo });

    if ((m.wavy || m.scallop) && (D === CHARGES.pale || D === CHARGES.band)) {   // (scallop: the waves round below, cusped above -- n scallops, r deep: Leningrad Oblast's sea)     // (wavy, on a pale or a band: both edges the same wave, shifted -- a river's
      const n = m.n ?? 4, a = (m.r ?? 0.03) * R.h, v = D === CHARGES.pale, L = v ? R.h : R.w, k = Math.ceil(n * (m.scallop ? 60 : 24)), E = [], F = [];   //  pale, Omsk's; n waves along it, r high; phase: shifted, of a wave)
      for (let i = m.even ? -Math.ceil(k / 20) : 0; i <= (m.even ? k + Math.ceil(k / 20) : k); i++) { const t = i / k, th = 2 * Math.PI * (n * t + (m.phase || 0)), o = m.scallop ? a * Math.abs(Math.sin(Math.PI * n * t)) ** 0.8 : a * Math.sin(th), s = (v ? R.y : R.x) + t * L;
        const sl = m.even && !m.scallop ? a * 2 * Math.PI * n / L * Math.cos(th) : 0, nn = Math.hypot(1, sl), du = sl / nn * lw / 2, dv = 1 / nn * lw / 2;   // (even: the band as wide everywhere across the wave -- its edges offset along the centre line's normal, the crests above broad, those below narrow: Amur's)
        if (v) { E.push([cx + o - dv, s - du]); F.push([cx + o + dv, s + du]); } else { E.push([s + du, cy + o - dv]); F.push([s - du, cy + o + dv]); } }
      const out = [];   // (a second colour: the field before the band -- above it, or to the hoist -- to its edge; a third: the field beyond it -- the band the boundary between, no gap left: Amur's)
      if (ch.colors[1]) out.push(fillP([v ? [[R.x, R.y], ...E, [R.x, R.y + R.h]] : [[R.x, R.y], ...E, [R.x + R.w, R.y]]], ch.colors[1]));
      if (ch.colors[2]) out.push(fillP([v ? [[R.x + R.w, R.y], ...F, [R.x + R.w, R.y + R.h]] : [[R.x, R.y + R.h], ...F, [R.x + R.w, R.y + R.h]]], ch.colors[2]));
      return [...out, fillP([[...E, ...F.reverse()]])]; }
    if (D.line) return [{ stroke: c0, width: lw, d: D.line(R, [cx, cy], m).map(lineD).join(""), join: D.join }];
    if (D.outline) { if (!m.edge) return [{ stroke: c0, width: lw * 2, d: R.outline }];   // (edge e: the rim lined e wide each side in the second colour -- one rim, not shields stacked: Ceará's)
      const e = m.edge * R.h, c1 = ch.colors[1] || "#000"; return [{ stroke: c1, width: 2 * (lw + e), d: R.outline }, { stroke: c0, width: lw * 2, d: R.outline }, { stroke: c1, width: 2 * e, d: R.outline }]; }
    switch (ch.shape) {
      case "canton": {
        const S = Array.isArray(size) ? sub(R, R.x, R.y, sw, sh) : sub(R, R.x, R.y, R.w * size, R.h * size);
        return node(ch.sub, S);
      }
      case "ref": {                                                  // (a motif: its charges in a box of its ratio, size 1 -- the field's height -- unless given; rot turns it about its centre, flip flipv mirror it)
        const d = resolve(ch.sub.name, ch.sub.at);
        if (!d.motif) break;
        const z = m.size ?? 1, [w, h] = Array.isArray(z) ? [z[0] * R.w, z[1] * R.h] : [z * R.h / d.ratio, z * R.h];
        const was = given; given = { colors: passOn(ch.colors), points: m.points || given.points, styles: { ...(d.styles || {}), ...given.styles }, unit: d.unit ? h / d.unit : 0 };
        if (m.around > 0 && m.radii) {                                  // (around N radii r0,r1: N of it round the box's middle -- each from r0 out to r1 (of the
          //  box's height), w wide; start d: the first's bearing, degrees clockwise from the top; a ray, a petal, a spoke;
          //  span S: a fan instead -- the N spread evenly over S degrees, centred on start: leaves fanned from a fruit)
          const { around, radii, start, span, level, ...rest } = m, cx0 = R.x + (m.at ? m.at[0] : 0.5) * R.w, cy0 = R.y + (m.at ? m.at[1] : 0.5) * R.h, o = [];
          for (let i = 0; i < Math.round(around); i++) { const N = Math.round(around), a = ((start || 0) + (span ? (N > 1 ? span * (i / (N - 1) - 0.5) : 0) : 360 * i / N)) * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a);
            const lv = level ? 1 / Math.cos(a - (start || 0) * Math.PI / 180) : 1, P = (r) => [(cx0 + ux * r * lv * R.h - R.x) / R.w, (cy0 + uy * r * lv * R.h - R.y) / R.h];   // (level: the radii stretched as the copy turns from start -- their ends on a straight line, not an arc: a sheaf's ears cut level)
            o.push(...charge({ ...ch, mods: { ...rest, at: undefined, from: P(radii[0]), to: P(radii[1]) } }, R)); }
          given = was; return o; }
        let pins = m.pins;
        if (m.from && m.to && !pins) {                               // (from BASE to TIP: its box's bottom middle on the base, its top middle on the tip, w times as wide as long; skew k: its left side moved tan k of half its width toward the tip)
          const P = (q) => [R.x + q[0] * R.w, R.y + q[1] * R.h], A = P(m.from), B = P(m.to), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
          const dh = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], r = [-dh[1], dh[0]], half = (m.w ?? 1 / d.ratio) * L / 2, k = Math.tan((m.skew || 0) * Math.PI / 180) * half;
          const fl = m.flip ? -1 : 1, q = (o, sr, sk) => [o[0] + r[0] * sr * fl * half + dh[0] * sk * k, o[1] + r[1] * sr * fl * half + dh[1] * sk * k];   // (flip: its mirror image)
          pins = [q(B, -1, 1), q(A, -1, 1), q(A, 1, -1)].map(([x, y]) => [(x - R.x) / R.w, (y - R.y) / R.h]);
        }
        if (pins) {                                                    // (pins: the box mapped onto three points -- moved, turned, stretched, sheared, mirrored as they fall)
          const [A, B, C] = pins.map(([x, y]) => [R.x + x * R.w, R.y + y * R.h]);
          const H0 = Math.hypot(B[0] - A[0], B[1] - A[1]) || R.h, W0 = Math.hypot(C[0] - B[0], C[1] - B[1]) || H0 / d.ratio;   // (its box its own size: widths in it as at any size)
          const was2 = given; given = { ...given, points: m.points || given.points, styles: { ...(d.styles || {}), ...given.styles }, unit: d.unit ? H0 / d.unit : 0 };
          try { const M = [(C[0] - B[0]) / W0, (C[1] - B[1]) / W0, (B[0] - A[0]) / H0, (B[1] - A[1]) / H0, A[0], A[1]];
            let o = node(ch.sub, { x: 0, y: 0, w: W0, h: H0, outline: rectD(-3 * W0, -3 * H0, 7 * W0, 7 * H0) });
            const moved = mapOps(o, ([x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]);   // (its points moved: lines keep their widths)
            const out = moved || [{ turn: true, matrix: M, ops: o }], ecol = ch.colors[1] || was2.colors?.[1] || "#000";
            return m.edge ? (m.joined ? edgedUnder(out, m.edge * R.h / 2, ecol) : edged(out, m.edge * R.h, ecol)) : out; } finally { given = was; }   // (joined: its pieces outlined as one shape)   // (edge e: its fills outlined e wide -- of the box it's set in -- in the second colour)   // (not clipped to its box: a leaf bows out past the line from its tip to its base)
        }
        try { const o = node(ch.sub, sub(R, cx - w / 2, cy - h / 2, w, h));
          return m.rot || m.flip || m.flipv || m.skew ? [{ turn: true, rot: m.rot || 0, sx: m.flip ? -1 : 1, sy: m.flipv ? -1 : 1, skew: m.skew || 0, cx, cy, ops: o }] : o; } finally { given = was; }
      }
    }
    switch (ch.shape) {
      case "box": case "shield": case "iberian": case "french": case "heart": case "clipped": case "circle": case "ref": {
        let shape = ch.shape === "box" ? "rect" : ch.shape === "circle" ? "round" : ch.shape, w = sw, h = sh;
        let cut; if (ch.shape === "ref") { const d = resolve(ch.sub.name, ch.sub.at); shape = d.shape; cut = d.cut; if (!Array.isArray(size)) w = sh / d.ratio; }
        else if (ARMS.has(ch.shape) && !Array.isArray(size)) w = sh / { shield: 1.2, iberian: 1.15, french: 1.12, heart: 1.05, clipped: 1.15 }[ch.shape];
        if (ch.shape === "french" && m.sides) cut = -m.sides;   // (sides K: a French box's sides straight K of its height, then straight to the point -- Navarre's)
        if (ch.shape === "shield" && m.arch) cut = -m.arch; if (ch.shape === "shield" && m.peak) cut = { peak: m.peak };   if (ch.shape === "shield" && m.chamfer) cut = m.chamfer;   // (chamfer K: the top corners cut off)   // (arch K: the shield's top bowed up, K of its height -- Saint Helena's)
        const S = sub(R, cx - w / 2, cy - h / 2, w, h, shape, cut);
        const o = [{ clip: S.outline, ops: node(ch.sub, S) }];   // (a definition's units go with it: node's ref)      // (a shield or arms gets a fine line round it)
        if (m.edge) o.push({ stroke: ch.colors[1] || ch.colors[0] || "#000", width: m.edge * R.h * 2, d: S.outline, join: "miter" });   // (edge e: the box outlined e wide in its second colour (else its first) -- one outline, not a black shield behind it)
        else if (ARMS.has(shape) && !m.bare) o.push({ stroke: "#00000033", width: Math.max(0.3, h * 0.012), d: S.outline });   // (bare: no faint rim -- shields nested as borders, Croatia's)
        if (m.rot && ch.shape !== "circle") return [{ turn: true, cx, cy, rot: m.rot, sx: 1, sy: 1, ops: o }];   // (rot: the shield turned about its middle, its field with it -- Illinois's, leaning)
        return o;
      }
      case "disc": { const q = place(arc(0, 0, 0.5, 0.5, 0, 2 * Math.PI, 144)), ew = (m.edge || 0) * R.h;   // (edge e: a rim of the second colour under it, e/2 showing)
        return [...(ew ? [{ stroke: c1, width: ew, d: polyD(q), join: "round" }] : []), fillP([q])]; }
      case "oakleaf": {                                             // the one oak leaf (oakHalf) on its own: its stalk at the box's foot, its tip at its top, as wide as the box; lobes n a side (3.5)
        const n = m.lobes ?? 3.5, N = 128, q = [];
        for (let i = 0; i <= N; i++) { const s = i <= N / 2 ? i / (N / 2) : (N - i) / (N / 2); q.push([(i <= N / 2 ? -1 : 1) * 0.5 * oakHalf(s, n), 0.5 - s]); }
        const pq = place(q), ew = (m.edge || 0) * R.h;
        return [...(ew ? [{ stroke: c1, width: ew, d: polyD(pq), join: "round" }] : []), fillP([pq])]; }
      case "pie": {                                                 // a disc less a slice span degrees wide, its middle toward the fly (rot turns it)
        const g = (m.span ?? D.span) * Math.PI / 360;
        return [fillP([place([[0, 0], ...arc(0, 0, 0.5, 0.5, g, 2 * Math.PI - g, 64)])])];
      }
      case "bar": {                                                 // a bar from one point to the other, w at the first, w2 at the second (w a,b), its edges bowed out toward the wider end
        const [a, b] = (Array.isArray(m.w) ? m.w : [m.w ?? D.w, m.w ?? D.w]).map((v) => v * R.h / 2);
        const P = [R.x + (m.from || [0, 0.5])[0] * R.w, R.y + (m.from || [0, 0.5])[1] * R.h], Q = [R.x + (m.to || [1, 0.5])[0] * R.w, R.y + (m.to || [1, 0.5])[1] * R.h];
        const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, e = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], nn = [-e[1], e[0]], N = 24, left = [], right = [];
        const half = (t) => a < b ? a + (b - a) * t * t : b + (a - b) * (1 - t) * (1 - t);   // (flat where it is narrow, flaring to the wide end)
        for (let i = 0; i <= N; i++) { const t = i / N, h = half(t), x = P[0] + e[0] * L * t, y = P[1] + e[1] * L * t;
          left.push([x + nn[0] * h, y + nn[1] * h]); right.push([x - nn[0] * h, y - nn[1] * h]); }
        return [fillP([[...left, ...right.reverse()]])];
      }
      case "ring": if (m.near || m.far) return [{ stroke: c0, width: m.w != null ? lw : sh * 0.12, d: lineD(place(arc(0, 0, 0.5, 0.5, m.near ? 0 : Math.PI, m.near ? Math.PI : 2 * Math.PI, 40))) }];   // (near / far: its lower or upper half alone -- a band seen
        if (m.rope) { const wd = m.w != null ? lw : sh * 0.12, hw = wd / 2, [c] = place([[0, 0]]), ticks = [];   // (rope n: n slanted twists in the second colour across the band -- a cord)
          for (let i = 0; i < m.rope; i++) { const t = i / m.rope * 2 * Math.PI, [p] = place([[0.5 * Math.cos(t), 0.5 * Math.sin(t)]]);
            const L = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1, n = [(p[0] - c[0]) / L, (p[1] - c[1]) / L], g = [-n[1], n[0]];
            ticks.push(lineD([[p[0] - n[0] * hw - g[0] * hw * 0.8, p[1] - n[1] * hw - g[1] * hw * 0.8], [p[0] + n[0] * hw + g[0] * hw * 0.8, p[1] + n[1] * hw + g[1] * hw * 0.8]])); }
          return [{ stroke: c0, width: wd, d: curveD(place(arc(0, 0, 0.5, 0.5, 0, 2 * Math.PI, 96).slice(0, -1)), true) }, { stroke: c1, width: wd * 0.22, d: ticks.join(""), cap: "round" }]; }
        { const wd = m.w != null ? lw : sh * 0.12, d = curveD(place(arc(0, 0, 0.5, 0.5, 0, 2 * Math.PI, 96).slice(0, -1)), true), ew = (m.edge || 0) * R.h;   // (edge e: the band rimmed e wide each side in the second colour)
        return [...(ew ? [{ stroke: c1, width: wd + 2 * ew, d }] : []), { stroke: c0, width: wd, d }]; }   // (smooth: a curve through its points, no facets on a big ring)   // (size w,h an ellipse; rot turns it)   //  passing in front of, or behind, another: Portugal's sphere)
      case "arch": {                                                // (a round arch's band: size its outer width, height; t its thickness, of the half-width)
        const k = 1 - (m.t ?? 0.3), g = (m.span ?? 180) * Math.PI / 360, ew = (m.edge || 0) * R.h;
        const d = polyD(place([...arc(0, 0.5, 0.5, 1, -Math.PI / 2 - g, -Math.PI / 2 + g, 72), ...arc(0, 0.5, 0.5 * k, k, -Math.PI / 2 + g, -Math.PI / 2 - g, 72)]));
        return [{ fill: c0, d }, ...(ew ? [{ stroke: c1, width: ew, d, join: "round" }] : [])];
      }
      case "crancelin": {                                           // (the band, then each leaf: a stalk curling up from it, a five-petalled
        const n = Math.round(m.n ?? 4), ink = c1 || "#000", fx = m.flip ? -1 : 1, o = [];   //  rose, a small trefoil between)
        const P0 = [-0.5 * fx, -0.5], P1 = [0.5 * fx, 0.5], dx = P1[0] - P0[0], dy = P1[1] - P0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const nx = uy * fx, ny = -ux * fx, bw = m.band ?? 0.075;          // (the normal toward the band's upper side)
        const at = (t, d) => [P0[0] + dx * t + nx * d * fx, P0[1] + dy * t + ny * d];
        const nrm = [fx * uy, -ux], at2 = (t, d) => [P0[0] + dx * t + nrm[0] * d, P0[1] + dy * t + nrm[1] * d];
        const band = [at2(-0.05, bw / 2), at2(1.05, bw / 2), at2(1.05, -bw / 2), at2(-0.05, -bw / 2)];
        o.push({ fill: c0, d: polyD(place(band)) }, { stroke: ink, width: lw, d: polyD(place(band)), join: "round" });
        for (const k of [-0.18, 0.18]) o.push({ stroke: ink, width: lw * 0.7, d: lineD(place([at2(-0.05, bw * k), at2(1.05, bw * k)])) });
        const flower = (c, r, petals) => { for (let i = 0; i < petals; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / petals + Math.atan2(nrm[1], nrm[0]) + Math.PI / 2;
            const p = [c[0] + Math.cos(a) * r * 0.62, c[1] + Math.sin(a) * r * 0.62], q = place(arc(p[0], p[1], r * 0.45, r * 0.45, 0, 2 * Math.PI, 20));
            o.push({ fill: c0, d: polyD(q) }, { stroke: ink, width: lw * 1.2, d: polyD(q) }); }
          const ctr = place(arc(c[0], c[1], r * 0.28, r * 0.28, 0, 2 * Math.PI, 16)); o.push({ fill: c0, d: polyD(ctr) }, { stroke: ink, width: lw * 1.2, d: polyD(ctr) }); };
        for (let i = 0; i < 2 * n - 1; i++) { const t = (i + 1) / (2 * n), big = i % 2 === 0, h = big ? 0.075 : 0.045, r = big ? 0.085 : 0.042;
          const base = at2(t, bw / 2), tip = at2(t + 0.02, bw / 2 + h), mid = at2(t - 0.045, bw / 2 + h * 0.55);
          o.push({ stroke: ink, width: lw * 6, d: curveD(place([base, mid, tip]), false), cap: "round" }, { stroke: c0, width: lw * 3.6, d: curveD(place([base, mid, tip]), false), cap: "round" });
          flower(at2(t + 0.02, bw / 2 + h + r * 0.7), r, big ? 5 : 3); }
        return o;
      }
      case "rainbow": {                                             // (a rainbow: its bands in the colours, the first outermost, each w wide, step (w) in from the last;
        const st = (m.step ?? m.w ?? D.w) * R.h, span = (m.span ?? 180) * Math.PI / 180, o = [];   //  size its outer width, at the middle of its foot, span degrees (180) about its top)
        ch.colors.forEach((col, k) => { const d = lw / 2 + k * st, pts = [];
          for (let j = 0; j <= 48; j++) { const a = Math.PI / 2 - span / 2 + span * j / 48; pts.push([Math.cos(a) * (sw / 2 - d) / sw, -Math.sin(a) * (sh / 2 - d) / sh]); }
          o.push({ stroke: col, width: lw, d: lineD(place(pts)), cap: "butt" }); });
        return o;
      }
      case "volute": {                                              // (a scroll: a spiral n turns in from size wide, w its pen; flip turns it the other way; inner k: it ends k of its first radius out, 0.1)
        const n = m.n ?? 2.25, N = Math.round(n * 48), pts = [];
        for (let i = 0; i <= N; i++) { const f = i / N, th = f * n * 2 * Math.PI, r = 0.5 * (1 - (1 - (m.inner ?? 0.1)) * f); pts.push([r * Math.cos(th), r * Math.sin(th)]); }
        return [{ stroke: c0, width: lw, d: lineD(place(pts)), join: "round", cap: "round" }];
      }
      case "compony": {                                             // (a bordure compony: a band w (of the height) round its box, each side cut in equal pieces along the band's middle -- nx across top and foot, ny down each side -- the corners mitred; the pieces alternate round it, the first (top, from the hoist) the first colour, the rest the second (none: left open) -- Burgundy's)
        const W = (m.w ?? 0.15) * R.h, nx = Math.round(m.nx ?? 6), ny = Math.round(m.ny ?? 3), x0 = R.x, y0 = R.y, x1 = R.x + R.w, y1 = R.y + R.h;
        const sides = [[[x0, y0], [x1, y0], [x0 + W, y0 + W], [x1 - W, y0 + W], nx], [[x1, y0], [x1, y1], [x1 - W, y0 + W], [x1 - W, y1 - W], ny],
          [[x1, y1], [x0, y1], [x1 - W, y1 - W], [x0 + W, y1 - W], nx], [[x0, y1], [x0, y0], [x0 + W, y1 - W], [x0 + W, y0 + W], ny]];
        const L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], pieces = [[], []];
        let k = 0;
        for (const [O0, O1, I0, I1, n] of sides) {
          const M0 = L(O0, I0, 0.5), M1 = L(O1, I1, 0.5), dx = O1[0] - O0[0], dy = O1[1] - O0[1], dl = Math.hypot(dx, dy), nrm = [dy / dl * W / 2, -dx / dl * W / 2];   // (nrm: the outward half-width)
          const cut = (i) => { if (i === 0) return [O0, I0]; if (i === n) return [O1, I1]; const M = L(M0, M1, i / n); return [[M[0] + nrm[0], M[1] + nrm[1]], [M[0] - nrm[0], M[1] - nrm[1]]]; };
          for (let i = 0; i < n; i++, k++) { const [a0, b0] = cut(i), [a1, b1] = cut(i + 1); pieces[k % 2].push([a0, a1, b1, b0]); } }
        return [fillP(pieces[0], c0), ...(ch.colors[1] ? [fillP(pieces[1], c1)] : [])];
      }
      case "hatch": {                                               // (hatching: n even lines across its box, w wide -- the engraver's sky; with within: kept inside a shape)
        const n = Math.max(1, Math.round(m.n ?? 20)), q = [];
        for (let i = 0; i < n; i++) { const v = -0.5 + (i + 0.5) / n; q.push(lineD(place([[-0.5, v], [0.5, v]]))); }
        return [{ stroke: c0, width: lw, d: q.join(""), cap: "butt" }];
      }
      case "square": { const q = place([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]), ew = (m.edge || 0) * R.h;   // (edge e: a rim of the second colour under it, e/2 showing)
        return [...(ew ? [{ stroke: c1, width: ew, d: polyD(q), join: "round" }] : []), fillP([q])]; }
      case "diamond": return [fillP([place([[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]])])];
      case "triangle": {                                            // from the hoist (flip: from the fly) to a point size of the width in
        const d = (Array.isArray(m.size) ? m.size[0] : m.size ?? 0.5) * R.w, x0 = m.flip ? R.x + R.w : R.x, s = m.flip ? -1 : 1;
        const ty = m.at ? cy : R.y + R.h / 2, half = (m.size && Array.isArray(m.size) ? m.size[1] : 1) * R.h / 2;
        return [fillP([[[x0, ty - half], [x0 + s * d, ty], [x0, ty + half]]])];
      }
      case "poly": case "line": {
        const closed = ch.shape === "poly";
        let rings = ch.rings;
        if (m.repeat > 1) { const [dx, dy] = m.by || [0, 0], k = Math.round(m.repeat);   // (n copies, each shifted by dx,dy of the box -- before mirror: the row mirrored whole)
          rings = rings.flatMap((q) => Array.from({ length: k }, (_, i) => q.map(([x, y, c]) => [x + i * dx, y + i * dy, c]))); }
        if (m.mirrorv) rings = rings.flatMap((q) => [q, Object.assign(q.map(([u, v, c]) => [u, 1 - v, c]), { closed: q.closed })]);   // (mirrorv: a copy reflected top to bottom -- Serbia's firesteel's two scrolls)
        rings = (m.mirror ? rings.flatMap((q) => mirrored(q, closed, !closed && (Array.isArray(m.w) || !!m.end || !!m.tape)))   /* (a line with an end or a tape: its mirror runs the same way, its own end) */ : rings).map((q) => q.map(([u, v, c]) => [R.x + u * R.w, R.y + v * R.h, c]));
        if (m.turn > 1) { const k = Math.round(m.turn), ox = R.x + R.w / 2, oy = R.y + R.h / 2, sx = m.oval ? R.w / R.h : 1;   // (n copies turned round the box's middle; oval: round an oval the box's shape)
          rings = rings.flatMap((q) => Array.from({ length: k }, (_, i) => { const a = i * 2 * Math.PI / k, c = Math.cos(a), sn = Math.sin(a);
            return q.map(([x, y, cc]) => { const u = (x - ox) / sx; return [ox + (u * c - (y - oy) * sn) * sx, oy + u * sn + (y - oy) * c, cc]; }); })); }
        const ends = !m.end || closed ? [] : rings.map((q) => {          // (end @name: that part hung from the line's last point, its top there, turned along the last stretch -- a cord's tassel, its prolongation; endk K: K line-widths long)
          const c = m.smooth ? curvePts(q, false, 16) : q, E = c[c.length - 1], F = c[c.length - 2] || E, l = Math.hypot(E[0] - F[0], E[1] - F[1]) || 1, t = [(E[0] - F[0]) / l, (E[1] - F[1]) / l], nv = [-t[1], t[0]];
          const H = (Array.isArray(m.w) ? m.w[1] * R.h : lw) * (m.endk ?? 6), hw = H / (resolve(m.end, ch.at).ratio || 1) / 2, P = (a, b) => [E[0] + t[0] * a + nv[0] * b, E[1] + t[1] * a + nv[1] * b];
          return { part: [P(0, -hw), P(H, -hw), P(H, hw)], partName: m.end, col: c0, col2: c1 }; });
        if (!closed && Array.isArray(m.w)) {                          // (w a,b on a line: tapering from a wide at its start to b at its end, a filled band -- a tusk, a horn)
          const [wa, wb] = m.w; return rings.map((q) => { const c = m.smooth ? curvePts(q, false, 12) : q, n = c.length, L = [], Rr = [];
            for (let i = 0; i < n; i++) { const p0 = c[Math.max(0, i - 1)], p1 = c[Math.min(n - 1, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], dd = Math.hypot(dx, dy) || 1, hw = (wa + (wb - wa) * i / Math.max(1, n - 1)) * R.h / 2;
              L.push([c[i][0] - dy / dd * hw, c[i][1] + dx / dd * hw]); Rr.push([c[i][0] + dy / dd * hw, c[i][1] - dx / dd * hw]); }
            const d = polyD([...L, ...Rr.reverse()]), ew = (m.edge || 0) * R.h;   // (edge e: outlined in the second colour -- a limb)
            return ew ? [{ fill: c0, d }, { stroke: c1, width: ew, d, join: "round" }] : [{ fill: c0, d }]; }).flat().concat(ends); }   // (end @name on a tapering line: K of its end width)
        if (!closed && (m.stripes || m.wind > 0)) {                    // (stripes: the line a band of parallel stripes along it, one a colour, the first on its
          //  left -- a tricolour ribbon (edge: the last colour its rim); wind N amp A: the band wound N turns round the line, A (of the box's height) to
          //  either side, its back halves passing beneath what was drawn before it (under) -- a ribbon twined round a branch)
          const cols = ch.colors.length ? ch.colors.slice() : [c0], ecol = m.edge ? cols.pop() || c1 : null, N = m.stripes ? Math.max(1, cols.length) : 1;
          const o = [];
          for (const q of rings) for (const b of woundRibbon(m.smooth ? curvePts(q, false, 16) : q, lw, (m.amp ?? 0.02) * R.h, m.wind || 0, cols.slice(0, N), ecol, (m.edge || 0) * R.h, c0))
            o.push({ fill: b.col, d: polyD(b.pts), under: b.under || undefined });
          return o; }

        if (m.links && !closed) {                                     // (links N: each piece of the line a run of chain -- the bar w wide, N links along it (linkk K: each K w long, 5.2; 2.6 w across),
          //  the bar stopping at each link's ends so its hole shows the field; knots: a ring at each end of the run (knotk K: its outer radius K w, 1.45; knoth K: its hole K of that, 0.45); edge e: all rimmed e in the second colour,
          //  every rim drawn first, the gold over them -- Navarre's chains)
          const nL = m.links === true ? 1 : Math.round(m.links), LK = lw * (m.linkk ?? 5.2), WK = lw * 1.3, KR = lw * (m.knotk ?? 1.45), ew = (m.edge || 0) * R.h, rims = [], fills = [];
          const strokeBar = (pts) => { if (pts.length < 2) return; const d = lineD(pts); rims.push({ stroke: c1, width: lw + 2 * ew, d, cap: "butt", join: "round" }); fills.push({ stroke: c0, width: lw, d, cap: "butt", join: "round" }); };
          const shape = (d) => { if (ew) rims.push({ stroke: c1, width: 2 * ew, d, join: "miter" }); fills.push({ fill: c0, d, eo: true }); };
          for (const q of rings) { const c = m.smooth ? curvePts(q, false, 16) : q.map(([x, y]) => [x, y]), cum = [0];
            for (let i = 1; i < c.length; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
            const L = cum[cum.length - 1]; if (!(L > 0)) continue;
            const at = (sv) => { let i = 1; while (i < c.length - 1 && cum[i] < sv) i++; const t = (sv - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), A = c[i - 1], B = c[i];
              const dx = B[0] - A[0], dy = B[1] - A[1], dd = Math.hypot(dx, dy) || 1; return { p: [A[0] + dx * t, A[1] + dy * t], t: [dx / dd, dy / dd] }; };
            const sub = (s0, s1) => { if (s1 <= s0) return []; const o = [at(s0).p]; for (let i = 1; i < c.length - 1; i++) if (cum[i] > s0 && cum[i] < s1) o.push(c[i]); o.push(at(s1).p); return o; };
            const k0 = m.knots ? KR * 0.9 : 0, mids = Array.from({ length: nL }, (_, i) => L * (i + 0.5) / nL);
            let s0 = k0; for (const sm of mids) { strokeBar(sub(s0, sm - LK / 2 + lw * 0.3)); s0 = sm + LK / 2 - lw * 0.3; } strokeBar(sub(s0, L - k0));
            for (const sm of mids) { const { p, t } = at(sm), nv = [-t[1], t[0]], P = (u, v) => [p[0] + t[0] * u + nv[0] * v, p[1] + t[1] * u + nv[1] * v];   // (a link: a ring of four sides, its hole 1.6 w long, 1.4 across)
              const hu = LK / 2, hv = WK, iu = lw * 0.8, iv = lw * 0.7; shape(polyD([P(-hu, -hv), P(hu, -hv), P(hu, hv), P(-hu, hv)]) + polyD([P(-iu, -iv), P(-iu, iv), P(iu, iv), P(iu, -iv)])); }
            if (m.knots) for (const E of [c[0], c[c.length - 1]]) shape(polyD(arc(E[0], E[1], KR, KR, 0, 2 * Math.PI, 32)) + polyD(arc(E[0], E[1], KR * (m.knoth ?? 0.45), KR * (m.knoth ?? 0.45), 2 * Math.PI, 0, 24))); }
          return [...rims, ...fills]; }
        if (m.tape && !closed) {                                      // (tape: the line the middle of a tape -- a strip of cloth in space, seen at each point turned facing a (degrees: 0 face on, 90 edge on, 180 its back),
          //  so it narrows as it turns and crosses over itself, a later stretch over an earlier (under a,b: stretches beneath what came before); its face the first colour rimmed in the second,
          //  its back the third (plain: no rim, the face one colour; twoface: the back drawn as the face, its marks too -- an embroidered lappet), its edges the fourth (black); marks t ...: part @name on its middle at those shares of its length, turned and narrowed with it, only where its face shows (markk K: K of
          //  its width); fringe N: N straps on past its end, under a band (fringek K: K widths long) -- the papal tiara's lappets)
          const o = [], cR = ch.colors[1] || c0, cB = ch.colors[2] || darker(cR, 0.8), cI = ch.colors[3] || "#000000", ow = (m.edge || 0) * R.h || lw * 0.08, fac = m.facing || [0], K = m.smooth ? 16 : 1;
          for (const q of rings) { const cl = m.smooth ? curvePts(q, false, K) : q, c = [], ox = [], pen = [], cin = [];
            // (the tape drawn as a tool dragged along its line: its cross-section a segment of the tape's whole width, square to the line; at a corner of the line
            //  (a fold flat over) the segment turned about the corner a few degrees at a time -- the outer edge an arc round it, the stretch after laid over the one
            //  before, its white over the rim it crosses; where the line turns tight, and where the face turns to the back, drawn a step at a time, each over the last)
            const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
            for (let i = 0; i < cl.length; i++) {
              const t = dir(cl[Math.max(0, i - 1)], cl[Math.min(cl.length - 1, i + 1)]), din = i ? dir(cl[i - 1], cl[i]) : t, dout = i < cl.length - 1 ? dir(cl[i], cl[i + 1]) : t;
              const turnA = Math.atan2(din[0] * dout[1] - din[1] * dout[0], din[0] * dout[0] + din[1] * dout[1]);
              const steps = Math.abs(turnA) > 0.3 ? Math.ceil(Math.abs(turnA) / 0.1) : 0, a0 = Math.atan2(din[1], din[0]);
              const tv = steps ? Array.from({ length: steps + 1 }, (_, k) => a0 + turnA * k / steps).map((a) => [Math.cos(a), Math.sin(a)]) : [t];
              for (const d of tv) { let v = [-d[1], d[0]]; if (pen.length && v[0] * pen[pen.length - 1][0] + v[1] * pen[pen.length - 1][1] < 0) v = [-v[0], -v[1]];   // (the ends kept on their sides)
                c.push(cl[i]); ox.push(i); pen.push(v); cin.push(steps ? Math.sign(v[0] * -d[1] * Math.sign(turnA) + v[1] * d[0] * Math.sign(turnA)) : 0); } }   // (cin: at a corner, the side the turn is toward -- its edge sweeps back under the face, no line drawn along it)
            const n = c.length, acc = [0];
            for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
            const oi = (i) => { const a = ox[Math.max(0, Math.min(n - 1, Math.floor(i)))], b = ox[Math.max(0, Math.min(n - 1, Math.ceil(i)))]; return a + (b - a) * (i - Math.floor(i)); };
            const T = acc[n - 1] || 1, phi = (i) => { const u = Math.min(fac.length - 1, oi(i) / K), j = Math.floor(u), f = u - j; return (fac[j] + ((fac[Math.min(fac.length - 1, j + 1)]) - fac[j]) * f) * Math.PI / 180; };
            const tan = (i) => { const v = pen[Math.max(0, Math.min(n - 1, i))]; return [v[1], -v[0]]; };   // (the line's way, from the segment's)
            const cre = [];
            for (let i = 0; i < n - 1; i++) if ((Math.cos(phi(i)) >= 0) !== (Math.cos(phi(i + 1)) >= 0)) cre.push(i);
            const turn = (i) => { if (i <= 0 || i >= n - 1) return false; const a = tan(i - 1), b = tan(i + 1), da = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]));
              return da / ((acc[i + 1] - acc[i - 1]) || 1e-9) * lw > 1; };   // (a tight turn: the line's radius there under the tape's width)
            const inFold = (i) => cre.some((k) => Math.abs(acc[i] - acc[k]) < lw * 0.5) || turn(i);
            const hv = (i) => [pen[i][0] * lw / 2, pen[i][1] * lw / 2], side = (i, sg) => { const h = hv(i); return [c[i][0] + h[0] * sg, c[i][1] + h[1] * sg]; };
            const under = (i) => (m.under || []).some(([a, b]) => acc[i] / T >= a && acc[i] / T <= b) || undefined;
            const held = [], marks = (m.marks || []).map((f) => { let i = 0; while (i < n - 1 && acc[i] < f * T) i++; return i; }), pend = [];
            for (let i0 = 0; i0 < n - 1;) { const fr = Math.cos(phi(i0 + 0.5)) >= 0; let i1 = i0 + 1;   // (a run: a few steps facing one way, each run over the one before, sharing its first step with it)
              while (i1 < n - 1 && i1 - i0 < 4 && !inFold(i1) && (Math.cos(phi(i1 + 0.5)) >= 0) === fr) i1++;   // (in a fold a step at a time: each over the last)
              const ix = Array.from({ length: i1 - i0 + 1 }, (_, k) => i0 + k), fx = i0 > 0 ? [i0 - 1, ...ix] : ix, u = under((i0 + i1) >> 1),   // (fx: its fill reaching a step back under the run before -- no seam)
                band = (sc, x = fx) => polyD(inFold(i0) ? convexHull(x.flatMap((i) => [side(i, sc), side(i, -sc)])) : [...x.map((i) => side(i, sc)), ...x.slice().reverse().map((i) => side(i, -sc))]),   /* (in a turn each step the hull of the segment's two places: the ground it sweeps, never a bow-tie) */ fx2 = i0 > 1 ? [i0 - 2, ...fx] : fx;   // (fx2: the face's middle a step further back -- its edge over the last run's middle, unseen)
              const sw = inFold(i0);   // (in a turn or at a crease: a step at a time, each its own hull)
              if (!cin[i0] && held.length) { const a0 = Math.max(0, Math.min(...held) - 3), a1 = Math.max(...held), xs = Array.from({ length: a1 - a0 + 1 }, (_, k) => a0 + k), s0 = cin[held[0]], u0 = under(held[0]);
                for (const sg of m.plain ? [1] : [0.79, 1, 0.62]) o.push({ stroke: sg === 0.79 ? cR : cI, width: sg === 0.79 ? lw * 0.15 : sg === 1 ? ow : ow * 0.8, d: lineD(xs.map((i) => side(i, -s0 * sg))), join: "round", cap: "butt", under: u0 });
                const L = a1, F0 = Math.min(...held), dO = tan(L), dI = tan(F0), sP = (i, k) => side(i, s0 * k), so = side(F0, -s0), e1 = sP(L, 1);   // (and the flap's inner edge laid straight back over the fold till it meets the strip's outer edge -- a fold flat over)
                const crs = dI[0] * dO[1] - dI[1] * dO[0], tb = Math.abs(crs) < 1e-6 ? 0 : Math.max(0, Math.min(2 * lw, ((e1[0] - so[0]) * dI[1] - (e1[1] - so[1]) * dI[0]) / -crs));
                const back = (k, t) => { const e = sP(L, k); return [e[0] - dO[0] * t, e[1] - dO[1] * t]; };
                if (tb > 0 && !m.plain) { o.push({ fill: cR, d: polyD([back(1, tb), back(0.62, tb), sP(L, 0.62), sP(L, 1)]), under: u0 });
                  for (const [k, wd] of [[1, ow], [0.62, ow * 0.8]]) o.push({ stroke: cI, width: wd, d: lineD([back(k, tb), sP(L, k)]), cap: "butt", under: u0 }); }
                held.length = 0; }   // (a corner's outer lines, once its last step is down: one stroke each along its arc)
              const o0 = o.length;
              const face = fr || m.twoface;
              if (sw && face) { o.push({ fill: c0, d: band(1), under: u });   // (in a turn: the step white, its rims gold strokes along its edges -- a rim swept round
                if (!m.plain) for (const sg of [0.79, -0.79]) if (Math.sign(sg) !== cin[i0]) o.push({ stroke: cR, width: lw * 0.15, d: lineD(fx2.map((i) => side(i, sg))), join: "round", cap: "butt", under: u }); }   //  a point inside the tape would fan over the face)
              else { o.push({ fill: face ? cR : cB, d: band(1), under: u }); 
                if (face) o.push({ fill: c0, d: band(0.62, Math.cos(phi(i0 - 1.5)) >= 0 ? fx2 : fx), under: u }); }
              for (const sg of [1, -1]) if (sg !== cin[i0]) o.push({ stroke: cI, width: ow, d: lineD(fx.map((i) => side(i, sg))), join: "round", cap: sw ? "round" : "butt", under: u });
              if ((fr || m.twoface) && !m.plain) for (const sg of [0.62, -0.62]) if (Math.sign(sg) !== cin[i0]) o.push({ stroke: cI, width: ow * 0.8, d: lineD((!sw && Math.cos(phi(i0 - 1.5)) >= 0 ? fx2 : fx).map((i) => side(i, sg))), join: "round", cap: "round", under: u });   // (the rim's inner edge, between it and the face)
              if (i0 > 0 && !m.twoface && (Math.cos(phi(i0 - 0.5)) >= 0) !== fr) o.push({ stroke: cI, width: ow, d: lineD([side(i0, 1), side(i0, -1)]), cap: "round", under: u });   // (the crease: the fold's edge)
              if (cin[i0]) { o.push(...o.splice(o0).filter((q) => !q.stroke)); held.push(i0, i1); }   // (at a corner the steps' fills only, each over the last; its lines after them, unbroken)
              for (const i of marks) if ((Math.cos(phi(i)) >= 0 || m.twoface) && m.part && i >= i0 && i < i1) { const t = tan(i), cs = Math.abs(Math.cos(phi(i))), z = lw * (m.markk ?? 0.7), hw = z / 2 * cs, nv = [-t[1], t[0]];
                const P = (a, b) => [c[i][0] + t[0] * a + nv[0] * b, c[i][1] + t[1] * a + nv[1] * b];
                pend.push({ upto: acc[i] + z / 2, op: { part: [P(-z / 2, -hw), P(z / 2, -hw), P(z / 2, hw)], partName: m.part, col: cR, col2: cI, edgeW: ow } }); }
              const ready = i1 >= n - 1 ? Infinity : acc[i1 - 1];   // (a mark goes down once the tape is drawn past its far end -- the next run reaches back to i1 - 1 -- and before any later stretch over it)
              for (let k = pend.length - 1; k >= 0; k--) if (pend[k].upto <= ready) { o.push(pend[k].op); pend.splice(k, 1); }
              i0 = i1; }
            for (const q of pend.splice(0)) o.push(q.op);
            if (m.fringe > 0) { const N = Math.round(m.fringe), t = tan(n - 1), h = hv(n - 1), E = c[n - 1], Lf = lw * (m.fringek ?? 0.9), hb = Lf * 0.2, sw = Math.hypot(h[0], h[1]) * 2 / N * 0.62;
              for (let j = 0; j < N; j++) { const k = -1 + (2 * j + 1) / N, a = [E[0] + h[0] * k + t[0] * hb, E[1] + h[1] * k + t[1] * hb], b = [a[0] + t[0] * Lf + h[0] * k * 0.15, a[1] + t[1] * Lf + h[1] * k * 0.15];
                o.push({ stroke: cI, width: sw + 2 * ow, d: lineD([a, b]), cap: "round" }, { stroke: cR, width: sw, d: lineD([a, b]), cap: "round" }); }
              const hd = polyD([[E[0] + h[0], E[1] + h[1]], [E[0] + h[0] + t[0] * hb, E[1] + h[1] + t[1] * hb], [E[0] - h[0] + t[0] * hb, E[1] - h[1] + t[1] * hb], [E[0] - h[0], E[1] - h[1]]]);
              o.push({ fill: cR, d: hd }, { stroke: cI, width: ow, d: hd, join: "round" }); } }
          return [...o, ...ends]; }
        if (m.cord && !closed) {                                      // (cord: a twisted cord -- small eyes along the line, each slanted across it, outlined in the
          //  second colour, a later one over an earlier; torse: a heraldic wreath, broader twists, the third colour every other; under a,b: those stretches passing beneath what came before; twist: the eyes' slant, degrees; space K: the eyes K times as far apart -- beads on a string, a braid's locks; alt: every other eye slanted the other way -- a plait)
          const o = [], sl = (m.twist ?? 40) * Math.PI / 180, ow = (m.edge || 0) * R.h || lw * 0.14;
          for (const q of rings) { const c = m.smooth ? curvePts(q, false, 16) : q, acc = [0];
            for (let i = 1; i < c.length; i++) acc.push(acc[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
            const tor = m.torse, T = acc[acc.length - 1], step = lw * 0.62 * (m.space ?? 1), n = Math.max(1, Math.round(T / step));   // (torse: a heraldic wreath -- broader twists, the third colour every other)
            if (tor) {                                                  // (a torse: one roll, its top and bottom edges smooth along the line, its ends round (the end twists closed by a half circle); cut into twists by seams laid slantwise across it -- each seam from the top edge down to the bottom edge further along, bowed a little (twist: the slant off upright, degrees) -- neighbouring twists sharing their seams, the colours by turns)
              const at = (s0) => { s0 = Math.max(0, Math.min(T, s0)); let i = 1; while (i < c.length - 1 && acc[i] < s0) i++; const a = c[i - 1], b = c[i], f = (s0 - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), g = Math.atan2(b[1] - a[1], b[0] - a[0]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, g]; };
              const h = lw / 2, P = (s0, off) => { const [x, y, g] = at(s0); return [x - Math.sin(g) * off, y + Math.cos(g) * off]; };   // (off: across the roll, minus its top edge)
              const nt = Math.max(1, Math.round(T / (lw * 1.05 * (m.space ?? 1)))), gap = T / nt, L = h * Math.tan(Math.min(sl, 1.4)), bow = gap * 0.18;
              const seam = (s0) => Array.from({ length: 9 }, (_, j) => { const t = j / 8, sa = s0 - L + 2 * L * t + bow * Math.sin(Math.PI * t); return P(Math.max(0, Math.min(T, sa)), -h + 2 * h * t); });   // (top to bottom)
              const edge = (s0, s1, off) => Array.from({ length: 7 }, (_, j) => P(s0 + (s1 - s0) * j / 6, off));
              const col = (k) => k % 2 ? ch.colors[2] || c0 : c0, end = (s0, sg) => { const [x, y, g] = at(s0); return Array.from({ length: 13 }, (_, j) => { const f = g - Math.PI / 2 - sg * Math.PI * j / 12; return [x + h * Math.cos(f), y + h * Math.sin(f)]; }); };   // (a round end: a half circle from the top edge round the outside to the bottom)
              for (let k = 0; k < nt; k++) { const s0 = k * gap, s1 = (k + 1) * gap, A = k ? seam(s0) : end(0, 1), B = k < nt - 1 ? seam(s1) : end(T, -1);
                const e = [...A, ...edge(s0 + (k ? L : 0), s1 + (k < nt - 1 ? L : 0), h), ...B.slice().reverse(), ...edge(s1 - (k < nt - 1 ? L : 0), s0 - (k ? L : 0), -h)];
                const fr = (k + 0.5) / nt, under = (m.under || []).some(([u0, u1]) => fr >= u0 && fr <= u1), d = polyD(e);
                o.push({ fill: col(k), d, under }, { stroke: c1, width: ow, d, join: "round", under }); }
              continue; }
            for (let k = 0; k <= n; k++) { const s0 = T * k / n; let i = 1; while (i < c.length - 1 && acc[i] < s0) i++;
              const a = c[i - 1], b = c[i], f = (s0 - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
              const th = Math.atan2(b[1] - a[1], b[0] - a[0]) + (m.alt && k % 2 ? -sl : sl), ct = Math.cos(th), st = Math.sin(th), rx = lw * (tor ? 0.6 : 0.62), ry = lw * (tor ? 0.36 : 0.3);
              const e = Array.from({ length: 14 }, (_, j) => { const t = j / 14 * 2 * Math.PI, u = rx * Math.cos(t), v = ry * Math.sin(t); return [x + u * ct - v * st, y + u * st + v * ct]; });
              const fr = T ? s0 / T : 0, under = (m.under || []).some(([u0, u1]) => fr >= u0 && fr <= u1), d = polyD(e);
              o.push({ fill: tor && k % 2 ? ch.colors[2] || c0 : c0, d, under }, { stroke: c1, width: ow, d, join: "round", under }); } }
          return [...o, ...ends]; }
        if (m.depth && !closed && !m.smooth) {                        // (depth on a line: the line as the band it draws, square-ended -- so it can be given depth)
          const ew = (m.edge || 0) * R.h, d = rings.map((q) => { const L = [], Rr = [];
            for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * lw / 2, ny = (b[0] - a[0]) / l * lw / 2;
              L.push([q[i][0] + nx, q[i][1] + ny]); Rr.push([q[i][0] - nx, q[i][1] - ny]); }
            return polyD([...L, ...Rr.reverse()]); }).join("");
          return [{ fill: c0, d }, ...(ew ? [{ stroke: c1, width: ew, d, join: "round" }] : [])]; }
        const d = rings.map((q) => m.smooth ? curveD(q, closed) : closed ? polyD(q) : lineD(q)).join("");
        const ew = (m.edge || 0) * R.h;                               // (edge: a rim of the second colour, round a poly or under a line)
        if (closed && m.masoned) {                                   // (masoned dy,dx: masonry -- courses every dy of the box's height, joints every dx of its
          //  width, each course's half a stone along from the last's; drawn in the second colour, inside the shape -- heraldry's "masoned")
          const [my, mx] = m.masoned, all = rings.flat(), x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
          const dy = my * R.h, dx = mx * R.w, segs = [];
          for (let r = 0, y = y0; y < y1 - 1e-6; r++, y += dy) { const yb = Math.min(y1, y + dy); if (r) segs.push(`M${f2(x0)},${f2(y)}L${f2(x1)},${f2(y)}`);
            for (let x = x0 + (r % 2 ? dx / 2 : dx); x < x1 - 1e-6; x += dx) segs.push(`M${f2(x)},${f2(y)}L${f2(x)},${f2(yb)}`); }
          return [{ fill: c0, d, eo: true }, { clip: d, ops: [{ stroke: c1, width: ew ? ew * 0.85 : 0.004 * R.h, d: segs.join("") }] }, ...(ew ? [{ stroke: c1, width: ew, d, join: "round" }] : [])]; }
        if (closed) return [{ fill: c0, d, eo: true }, ...(ew ? [{ stroke: c1, width: ew, d, join: "round" }] : [])];
        const j = m.flat ? "miter" : "round", cp = m.flat ? "butt" : "round";   // (flat: sharp corners, square ends -- a fret's bands, the Mari sign's)
        return [...(ew ? [{ stroke: c1, width: lw + 2 * ew, d, join: j, cap: cp }] : []), { stroke: c0, width: lw, d, join: j, cap: cp }, ...ends];
      }
      case "path": {                                                // (each copy, and the mirror image, a fill of its own: nonzero within it)
        let rings = ch.rings.map((q) => Object.assign(q.map(([u, v]) => [R.x + u * R.w, R.y + v * R.h]), { closed: q.closed }));
        if (m.repeat > 1) { const [dx, dy] = m.by || [0, 0]; rings = Array.from({ length: Math.round(m.repeat) }, (_, i) => rings.map((q) => Object.assign(q.map(([x, y]) => [x + i * dx * R.w, y + i * dy * R.h]), { closed: q.closed }))).flat(); }
        if (m.turn > 1) { const k = Math.round(m.turn), ox = R.x + R.w / 2, oy = R.y + R.h / 2;   // (turn n: n copies turned round the box's middle)
          rings = Array.from({ length: k }, (_, i) => { const a = i * 2 * Math.PI / k, c = Math.cos(a), sn = Math.sin(a);
            return rings.map((q) => Object.assign(q.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * sn, oy + (x - ox) * sn + (y - oy) * c]), { closed: q.closed })); }).flat(); }
        const sets = [rings]; if (m.mirror) { const mx = 2 * R.x + R.w; sets.push(rings.map((q) => Object.assign(q.map(([x, y]) => [mx - x, y]), { closed: q.closed }))); }
        if (m.mirrorv) { const my = 2 * R.y + R.h; sets.push(...sets.map((rs) => rs.map((q) => Object.assign(q.map(([x, y]) => [x, my - y]), { closed: q.closed })))); }   // (mirrorv: all again mirrored about the box's level middle -- with mirror, a quarter given placed four ways: Kenya's shield's lights)
        const ew = (m.edge || 0) * R.h;                               // (edge e: filled and outlined e wide in the second colour, as an SVG's stroke)
        const c2 = ch.colors[2];                                      // (a third colour with edge: the rim itself rimmed in it, a quarter of its width each side -- a bordure outlined: Auvergne's gonfanon)
        if (ew && !m.open && m.edgeunder) { const ds = sets.map((rs) => rs.map(polyD).join(""));   // (edgeunder: every edge drawn first, twice e wide, the fills over them -- pieces given apart (turn, mirror) outlined as one shape, no line where they meet: Amapá's fort)
          return [...ds.map((d) => ({ stroke: c1, width: ew * 2, d, join: "miter" })), ...ds.map((d) => ({ fill: c0, d, eo: false }))]; }
        if (ew && !m.open) return sets.flatMap((rs) => { const d = rs.map(polyD).join(""); return [{ fill: c0, d, eo: false }, ...(c2 ? [{ stroke: c2, width: ew * 1.5, d, join: "miter" }] : []), { stroke: c1, width: ew, d, join: "miter" }]; });
        if (m.open) return sets.flatMap((rs) => { const d = rs.map((q) => q.closed ? polyD(q) : lineD(q)).join(""), j = m.flat ? "miter" : "round", cp = m.flat ? "butt" : "round";   // (open with edge e: the stroke rimmed e wide each side in the second colour -- a ring outlined)
          return [...(ew ? [{ stroke: c1, width: lw + 2 * ew, d, join: j, cap: cp }] : []), { stroke: c0, width: lw, d, join: j, cap: cp }]; });   // (open: its lines drawn w wide; flat: butt ends, sharp corners, as an SVG's)
        return sets.map((rs) => ({ fill: c0, d: rs.map(polyD).join(""), eo: false }));
      }
      case "strings": {                                             // n lines straight down, evenly spaced, from the first curve to the second
        const [A, B] = ch.rings.map((q) => { const f = q.map(([u, v, c]) => [R.x + u * R.w, R.y + v * R.h, c]); return m.smooth ? curvePts(f, false) : f; });
        if (!B) throw new FlagError("strings want two curves: x,y x,y … / x,y x,y …", ch.at);
        const span = (q) => [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0]))], [a0, a1] = span(A), [b0, b1] = span(B);
        const x0 = Math.max(a0, b0), x1 = Math.min(a1, b1), n = Math.max(1, Math.round(m.n ?? 10)), d = [];
        const yAt = (q, x) => { for (let i = 1; i < q.length; i++) { const [p, r] = [q[i - 1], q[i]]; if ((p[0] - x) * (r[0] - x) <= 0 && p[0] !== r[0]) return p[1] + (r[1] - p[1]) * (x - p[0]) / (r[0] - p[0]); } return null; };
        for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n, y0 = yAt(A, x), y1 = yAt(B, x); if (y0 != null && y1 != null) d.push(lineD([[x, y0], [x, y1]])); }
        return [{ stroke: c0, width: lw, d: d.join(""), cap: "butt" }];
      }
      case "quills": {                                              // n strokes, the i-th from the first curve to the second, at (i+.5)/n along each
        if (ch.rings.length < 2) throw new FlagError("quills want two curves: x,y x,y … / x,y x,y …", ch.at);
        const side = (rs) => rs.map((q) => { const f = q.map(([u, v]) => [R.x + u * R.w, R.y + v * R.h]); return m.smooth ? curvePts(f, false) : f; });
        const sets = [side(ch.rings.slice(0, 2)), ...(m.mirror ? [side(ch.rings.slice(0, 2).map((q) => q.map(([u, v]) => [1 - u, v])))] : [])];   // (mirror: the same fan about the middle)
        const along = (q, t) => { const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
          const g = t * L[L.length - 1]; let i = 1; while (i < q.length - 1 && L[i] < g) i++; const k = (g - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
          return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k]; };
        const n = Math.max(1, Math.round(m.n ?? 8)), ew = (m.edge || 0) * R.h;   // (each quill on its own rim, so they overlap like feathers)
        if (m.taper) return sets.flatMap(([A, B], si) => Array.from({ length: n }, (_, i) => {   // (taper: each a feather, its base w wide, pointed at its tip; k: bowed that share of its length, to its left)
          const [ax, ay] = along(A, (i + 0.5) / n), [bx, by] = along(B, (i + 0.5) / n), L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L * lw / 2, ny = (bx - ax) / L * lw / 2;
          const bow = (m.k || 0) * (si ? -1 : 1) * L * 4 / lw * 2;   // (in half-widths; the mirrored fan bowed the mirrored way)
          const at = (t, k) => { k += bow * t * (1 - t); return [ax + (bx - ax) * t + nx * k, ay + (by - ay) * t + ny * k]; };
          const d = m.spike ? polyD([at(-0.04, 0), at(0, 1), at(0.5, 0.5), [bx, by], at(0.5, -0.5), at(0, -1)])   // (spike: straight to its point, a thorn)
            : polyD(curvePts(m.blunt ? [at(-0.06, 0), at(0, 0.95), at(0.55, 1.05), at(0.86, 0.95), at(0.97, 0.6), [bx, by], at(0.97, -0.6), at(0.86, -0.95), at(0.55, -1.05), at(0, -0.95)]   // (blunt: a round tip)
            : [at(-0.06, 0), at(0, 0.95), at(0.55, 1.05), at(0.88, 0.55), [bx, by], at(0.88, -0.55), at(0.55, -1.05), at(0, -0.95)], true));
          return [{ fill: c0, d }, ...(ew ? [{ stroke: c1, width: ew, d, join: "round" }] : [])]; }).flat());
        return sets.flatMap(([A, B]) => Array.from({ length: n }, (_, i) => { const d = lineD([along(A, (i + 0.5) / n), along(B, (i + 0.5) / n)]);
          return [...(ew ? [{ stroke: c1, width: lw + 2 * ew, d, cap: "round" }] : []), { stroke: c0, width: lw, d, cap: "round" }]; }).flat());
      }
      case "steps": {                                               // (each ring: corner, then moves down and across in turn)
        const [gx, gy] = m.grid || [1, 1];
        const rings = ch.rings.map((q) => { let px = q[0], py = q[1]; const o = [[px / gx, py / gy]];
          for (let i = 2; i < q.length; i++) { if (i % 2) px += q[i]; else py += q[i]; o.push([px / gx, py / gy]); } return o; });
        const all = (m.mirror ? rings.flatMap((q) => mirrored(q, true)) : rings).map((q) => q.map(([u, v]) => [R.x + u * R.w, R.y + v * R.h]));
        return [{ fill: c0, d: all.map(polyD).join(""), eo: true }];
      }
      case "text": {                                                // (letters size high at `at`, along a line or bent round r)
        if (m.roman) { const k = m.bold ?? 1, ew = (m.edge || 0) * R.h, L = romanWords(ch.text, sh, cx, cy, place, m.space ?? 1.5, m.r != null ? m.r * R.h : 0, 0, m.narrow ?? 1);   // (narrow K: the letters K times as wide)   // (roman: carved capitals; bold K: K times as heavy; edge e: a rim in the second colour)
          return [...(ew ? L.map(({ d, w }) => ({ stroke: c1, width: w * k + 2 * ew, d, join: "miter", cap: "butt" })) : []), ...L.map(({ d, w }) => ({ stroke: c0, width: w * k, d, join: "miter", cap: "butt" }))]; }
        const H = sh, d = words(ch.text, H, m.r != null ? m.r * R.h : 0, cx, cy, place, undefined, m.space ?? 1.5, (m.slide || 0) * R.h), tw = m.w != null ? lw : H * 0.13, ew = (m.edge || 0) * R.h;
        const j = m.flat ? "bevel" : "round", cp = m.flat ? "butt" : "round";   // (flat: square ends, corners cut (bevelled) -- block letters, North Carolina's N and C)
        return [...(ew ? [{ stroke: c1, width: tw + 2 * ew, d, join: j, cap: cp }] : []), { stroke: c0, width: tw, d, join: j, cap: cp }];   // (edge: a rim in c1)
      }
      case "ribbon": {                                              // (a band along the same line, its ends forked; its words on it)
        const [L, Wd] = Array.isArray(size) ? [sw, sh] : [sh * 6, sh], rr = m.r != null ? m.r * R.h : 0, bend = bender(rr, cx, cy, place);
        const band = [], n = 40, fork = Wd * 0.6;
        if (m.fold) {                                                // (fold K: each end folded behind -- the middle cut square at a crease, a tail K of the width long coming out from behind it, dropping toward the curve's inside, its end forked: North Carolina's)
          const T = m.fold * Wd, sg = (m.r ?? 0) >= 0 ? -1 : 1, tails = [], mid = [];
          for (const e of [-1, 1]) {                                 // (each tail straight out along the end's tangent, from behind the crease, dropping a little)
            const p1 = bend(e * L / 2, 0), p0 = bend(e * (L / 2 - Wd * 0.3), 0), q1 = bend(e * L / 2, Wd / 2), tl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, nl = Math.hypot(q1[0] - p1[0], q1[1] - p1[1]) || 1;
            const t = [(p1[0] - p0[0]) / tl, (p1[1] - p0[1]) / tl], nv = [(q1[0] - p1[0]) / nl, (q1[1] - p1[1]) / nl], hw = nl, Tp = T / Wd * 2 * hw;   // (t: along, nv: across, in drawing units)
            const B = [p1[0] + nv[0] * sg * hw * 0.55 - t[0] * hw * 0.8, p1[1] + nv[1] * sg * hw * 0.55 - t[1] * hw * 0.8], dir = [t[0] - nv[0] * sg * 0.12, t[1] - nv[1] * sg * 0.12], dl = Math.hypot(...dir), D = [dir[0] / dl, dir[1] / dl], Nn = [-D[1], D[0]];
            const E = [B[0] + D[0] * Tp, B[1] + D[1] * Tp], at = (P, s, k = 1) => [P[0] + Nn[0] * hw * s * k, P[1] + Nn[1] * hw * s * k];
            tails.push([at(B, 1), at(E, 1), [E[0] - D[0] * hw * 0.7, E[1] - D[1] * hw * 0.7], at(E, -1), at(B, -1)]); }
          const xo = (v) => L / 2 - (v * sg > 0 ? Wd * 0.4 : 0);   // (the middle's end cut along the crease)
          for (let i = 0; i <= n; i++) mid.push(bend(-xo(Wd / 2) + 2 * xo(Wd / 2) * i / n, Wd / 2));
          for (let i = n; i >= 0; i--) mid.push(bend(-xo(-Wd / 2) + 2 * xo(-Wd / 2) * i / n, -Wd / 2));
          const o = [fillP(tails, ch.colors[2] || c0), ...(m.edge ? [{ stroke: c1, width: m.edge * R.h, d: fillP(tails).d, join: "round" }] : []), fillP([mid]), ...(m.edge ? [{ stroke: c1, width: m.edge * R.h, d: fillP([mid]).d, join: "round" }] : [])];
          for (const e of [-1, 1]) o.push({ stroke: c1, width: (m.edge || 0.003) * R.h, d: lineD([bend(e * L / 2, -sg * Wd / 2), bend(e * (L / 2 - Wd * 0.4), sg * Wd / 2)]) });   // (the crease, slanting from the outer corner to the tail's foot)
          if (ch.text) o.push({ stroke: c1, width: m.w != null ? lw : Wd * 0.56 * 0.13, d: words(ch.text, Wd * 0.56, rr, cx, cy, place, L * 0.84), join: "round", cap: "round" });
          return o; }
        for (let i = 0; i <= n; i++) band.push(bend(-L / 2 + L * i / n, Wd / 2));
        band.push(bend(L / 2 + fork, Wd / 2), bend(L / 2 + fork * 0.3, 0), bend(L / 2 + fork, -Wd / 2));
        for (let i = n; i >= 0; i--) band.push(bend(-L / 2 + L * i / n, -Wd / 2));
        band.push(bend(-L / 2 - fork, -Wd / 2), bend(-L / 2 - fork * 0.3, 0), bend(-L / 2 - fork, Wd / 2));
        const o = [...(m.edge ? [{ stroke: ch.colors[2] || c1, width: 2 * m.edge * R.h, d: fillP([band]).d, join: "round" }] : []), fillP([band])], H = Wd * 0.56;   // (edge: a rim in the third colour, under it)
        if (ch.text && m.roman) {                                      // (roman: the words in serif capitals, shrunk to fit the band; bold K: heavier)
          const gap = m.space ?? 1.3; let x = 0;
          for (const c of [...ch.text.toUpperCase()]) { if (c === " ") { x += 3; continue; } x += (GLYPH[c] || GLYPH["-"]).w + gap + 0.6; }
          const Hr = Math.min(H, L * 0.94 * 6 / Math.max(1, x - gap - 0.6)), k = m.bold ?? 1;
          for (const { d, w } of romanWords(ch.text, Hr, cx, cy, place, gap, rr)) o.push({ stroke: c1, width: w * k, d, join: "miter", cap: "butt" });
          return o; }
        if (ch.text) o.push({ stroke: c1, width: m.w != null ? lw : H * 0.13, d: words(ch.text, H, rr, cx, cy, place, L * 0.94), join: "round", cap: "round" });
        return o;
      }
      case "streamer": {                                            // (streamer "WORDS@f|WORDS@f" x,y x,y ... w W: one band along a smooth path -- a motto held in a beak and
        //  winding round; each word centred at its share f of the length, read along the path; the ends forked. Colours: the band, the words, its rim)
        if (m.folded) {                                              // (folded: a flat tape in straight stretches between its points -- a point marked ! ends a stretch that is
          //  the tape turned over, its back showing (in the rim's colour) from the end of the face before it to the start of the
          //  face after; the faces drawn in order, each over the last, a word or phrase on each ("A|B|…", "" for none), set
          //  upright; the outer end swallow-tailed -- Iowa's motto, stacked to and fro)
          const P = ch.rings[0].map(([u, v, c]) => [R.x + u * R.w, R.y + v * R.h, c]), W = (m.w ?? 0.05) * R.h, oc = ch.colors[2] || c1, ew = (m.edge || 0) * R.h;
          const runs = [[P[0]]], backs = [];
          for (let i = 1; i < P.length; i++) { if (P[i][2]) { backs.push([P[i - 1], P[i]]); runs.push([P[i]]); } else runs[runs.length - 1].push(P[i]); }
          const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l * W / 2, -dx / l * W / 2]; };
          const ends = (a, b) => { const [nx, ny] = nrm(a, b); return [[b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny]]; };
          const hull = (q) => { const c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]); return q.slice().sort((p, r) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(r[1] - c[1], r[0] - c[0])); };
          const o = [];
          for (let k = 0; k < backs.length; k++) { const A = runs[k], B = runs[k + 1];   // (the back: the face before's end edge to the face after's start edge)
            const q = hull([...ends(A[A.length - 2] || A[0], A[A.length - 1]), ...ends(B[1] || B[0], B[0])]);
            o.push({ fill: oc, d: polyD(q) }, ...(ew ? [{ stroke: oc, width: ew, d: polyD(q), join: "miter" }] : [])); }
          const tail = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, [nx, ny] = nrm(a, b), f = W * 0.6;   // (a swallow-tailed end past b)
            return [[b[0] + nx, b[1] + ny], [b[0] + nx + ux * f, b[1] + ny + uy * f], [b[0] + ux * f * 0.3, b[1] + uy * f * 0.3], [b[0] - nx + ux * f, b[1] - ny + uy * f], [b[0] - nx, b[1] - ny]]; };
          const texts = String(ch.text || "").split("|"); let ti = 0;
          runs.forEach((run, k) => {
            if (k === runs.length - 1 && run.length > 1) o.push({ fill: c0, d: polyD(tail(run[run.length - 2], run[run.length - 1])) }, ...(ew ? [{ stroke: oc, width: ew, d: polyD(tail(run[run.length - 2], run[run.length - 1])), join: "miter" }] : []));
            const d = lineD(run.map(([x, y]) => [x, y]));
            if (ew) o.push({ stroke: oc, width: W + 2 * ew, d, join: "miter", cap: "butt" });
            o.push({ stroke: c0, width: W, d, join: "miter", cap: "butt" });
            for (let i = 1; i < run.length; i++) { const t = (texts[ti++] || "").trim(); if (!t) continue;
              const a = run[i - 1], b = run[i], back = b[0] < a[0], [p, q] = back ? [b, a] : [a, b], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
              const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ux = dx / l, uy = dy / l;
              o.push({ stroke: c1, width: W * 0.56 * 0.13, d: words(t, W * 0.56, (u, v) => [mx + ux * u + uy * v, my + uy * u - ux * v], 0, 0, null, l * 0.9, m.space ?? 1.5), join: "round", cap: "round" }); } });
          return o; }
        // (a point marked x,y! starts a new face: the tape turned over there, its back -- in the fourth colour, else the rim's -- showing
        //  between the face before and this one; each face a smooth band over the last, its own words on it; only the outer ends forked -- Illinois's)
        const runs = [[]]; ch.rings[0].forEach(([u, v, c], i) => { if (c && i > 0) runs.push([]); runs[runs.length - 1].push([R.x + u * R.w, R.y + v * R.h]); });
        const Wd = (m.w ?? 0.05) * R.h, oc = ch.colors[2] || c1, bc = ch.colors[3] || oc, fork = Wd * 0.6, H = Wd * 0.56;
        const geo = runs.map((run) => { const pts = run.length > 1 ? curvePts(run, false, 16) : [run[0], run[0]], acc = [0];
          for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
          return { pts, acc, L: acc[acc.length - 1] }; });
        const along = (g, sv) => { const { pts, acc, L } = g, t = Math.max(0, Math.min(L, sv)); let i = 1; while (i < acc.length - 1 && acc[i] < t) i++;
          const f = (t - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dl = Math.hypot(x1 - x0, y1 - y0) || 1;
          return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, tx: (x1 - x0) / dl, ty: (y1 - y0) / dl }; };
        const off = (g, sv, v) => { const q = along(g, sv); return [q.x + q.ty * v, q.y - q.tx * v]; };   // (v: to the band's left -- up for a path running left to right)
        const o = [], tot = geo.reduce((a, g) => a + g.L, 0), said = geo.map(() => []);
        for (const part of String(ch.text || "").split("|")) { if (!part.trim()) continue; const [wd0, fs] = part.split("@"); let sv = (fs != null ? +fs : 0.5) * tot, k = 0;
          while (k < geo.length - 1 && sv > geo[k].L) sv -= geo[k++].L; said[k].push([wd0, sv]); }
        for (let k = 0; k + 1 < geo.length; k++) { const A = geo[k], B = geo[k + 1], q = [off(A, A.L, Wd / 2), off(A, A.L, -Wd / 2), off(B, 0, Wd / 2), off(B, 0, -Wd / 2)];   // (the backs, under the faces)
          const c = q.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); q.sort((p, r) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(r[1] - c[1], r[0] - c[0]));
          o.push({ fill: bc, d: polyD(q) }, ...(m.edge ? [{ stroke: oc, width: m.edge * R.h, d: polyD(q), join: "round" }] : [])); }
        geo.forEach((g, k) => { const n = Math.max(8, Math.round(g.L / (Wd * 0.25))), top = [], bot = [];
          for (let i = 0; i <= n; i++) { const sv = g.L * i / n; top.push(off(g, sv, Wd / 2)); bot.push(off(g, sv, -Wd / 2)); }
          const e0 = along(g, 0), e1 = along(g, g.L), tip = (q, sg, v) => [q.x + sg * q.tx * fork + q.ty * v, q.y + sg * q.ty * fork - q.tx * v];
          const band = [...top, ...(k === geo.length - 1 ? [tip(e1, 1, Wd / 2), tip(e1, 0.3, 0), tip(e1, 1, -Wd / 2)] : []), ...bot.reverse(), ...(k === 0 ? [tip(e0, -1, -Wd / 2), tip(e0, -0.3, 0), tip(e0, -1, Wd / 2)] : [])];
          o.push(...(m.edge ? [{ stroke: oc, width: 2 * m.edge * R.h, d: polyD(band), join: "round" }] : []), { fill: c0, d: polyD(band) });
          for (const [wd0, s0] of said[k]) { const back = wd0.trim()[0] === "~", wd = back ? wd0.trim().slice(1) : wd0;
            const bendP = back ? (u, v) => off(g, s0 - u, -v) : (u, v) => off(g, s0 + u, v);   // (~WORDS: read the other way along the path, upright where it runs right to left)
            o.push({ stroke: c1, width: m.lw != null ? m.lw * R.h : H * 0.13, d: words(wd.trim(), H, bendP, 0, 0, null, undefined, m.space ?? 1.5), join: "round", cap: "round" }); } });
        return o;
      }
      case "scroll": {                                              // (a motto scroll: one tape, one width and colour, a word on each part -- "A|B|C". Laid as
        //  a pen would, from each end inward and a short stretch at a time, its top and bottom edges drawn as it goes: each end
        //  curling up behind, the outer part, a steep S down whose later stretch lies over its earlier one, the dropped middle
        //  last. mid K: the middle part's share of the length; drop K: how far it drops, of the width; lift K: the ends'
        //  height, of the width; fold K: the back showing where each end's S turns over (that share of it); roll K: a roll of the back standing at each end of the middle, K of the width high; notch K: the tips' notch, of the half-width (0 square); curl K: each end wound into a roll K of the width across; rise K: each end folded back up behind, K of the width high, curling out at its top; letter K: the letters' height, of the width (.56); roman, bold K, space. Colours: the tape, the words, the outline (else the words'), its back (where the ends curl: Cayman's red))
        const [L, Wd] = Array.isArray(size) ? [sw, sh] : [sh * 6, sh], rr = m.r != null ? m.r * R.h : 0, w = Wd / 2, oc = ch.colors[2] || c1;
        const parts = String(ch.text || "").split("|").map((s) => s.trim()), n = parts.length, ow = m.w != null ? lw : Wd * 0.05;
        const dv = n === 1 ? 0 : -Wd * (m.drop ?? 0.6), Lm = L * (m.mid ?? (n === 2 ? 0.5 : 0.34)), lift = Wd * (m.lift ?? 1.3);
        const bend0 = bender(rr, cx, cy, place), o = [], tape = c0, line = (q) => "M" + q.map((p) => `${f2(p[0])} ${f2(p[1])}`).join("L");
        const U0 = Lm / 2 + Wd * 0.55, bend = m.tails != null && rr && n > 2 ? (u, v) => {   // (tails K: only the middle part bent -- each outer part laid in a frame
          if (Math.abs(u) <= U0) return bend0(u, v);                                         //  set at the bent middle's end, turned K of that end's slant: tails
          const sg = Math.sign(u), du = u - sg * U0, R0 = Math.abs(rr), a0 = sg * U0 / R0, at = a0 * m.tails;   //  hanging out, not swung up; the width across the
          const P = (x, y) => place([[(x - cx) / place.w, (y - cy) / place.h]])[0];                          //  tail's own line)
          return rr > 0 ? P(cx + R0 * Math.sin(a0) + v * Math.sin(at) + du * Math.cos(at), cy + rr - R0 * Math.cos(a0) - v * Math.cos(at) + du * Math.sin(at))
            : P(cx + R0 * Math.sin(a0) - v * Math.sin(at) + du * Math.cos(at), cy - R0 + R0 * Math.cos(a0) - v * Math.cos(at) - du * Math.sin(at)); } : bend0;
        const bez = (a, b, c, d, k) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k, u = 1 - t;
          return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; });
        const half = (s, mid, lv) => {                                        // (one side's centre line, from its tip in to x = mid; s -1 left, 1 right)
          const e = s * L / 2, X = (x) => s * x, q = [];
          if (m.rise && mid == null) {                                         // (rise K: the end folded back and standing up behind the tape, K of the width high, curling out at its top;
            const H = Wd * m.rise, tl = rr ? Math.sign(rr) * Math.tan(L / 2 / Math.abs(rr)) * 0.6 : 0, T = (y) => -X(tl * (y - lv));   //  the back showing in the curl and at the fold -- South Georgia's;
            const Q = (x, y) => [x + T(y), y];                                 //  leant in against the arch's turn, so it stands upright)
            q.push(...bez(Q(e + X(Wd * 0.95), lv + H - Wd * 0.45), Q(e + X(Wd * 0.85), lv + H + Wd * 0.25), Q(e + X(Wd * 0.05), lv + H + Wd * 0.3), Q(e - X(Wd * 0.05), lv + H - Wd * 0.4), 14));
            q.push(...bez(Q(e - X(Wd * 0.05), lv + H - Wd * 0.4), Q(e - X(Wd * 0.05), lv + H * 0.6), Q(e - X(Wd * 0.1), lv + H * 0.4), Q(e - X(Wd * 0.1), lv + Wd * 0.55), 8).slice(1));
            const f0 = q.length; q.push(...bez(Q(e - X(Wd * 0.1), lv + Wd * 0.55), [e - X(Wd * 0.1), lv + Wd * 0.1], [e - X(Wd * 0.3), lv], [e - X(Wd * 0.8), lv], 8).slice(1));
            q.rb = [[0, 12], [f0 - 1, q.length - 2]]; return q; }
          q.push(...bez([e + X(Wd * 0.75), lv + lift], [e + X(Wd * 0.55), lv + lift * 0.45], [e + X(Wd * 0.25), lv - Wd * 0.1], [e - X(Wd * 0.5), lv], 16));   // (the end, curling up and out)
          if (mid == null) return q;
          const xa = s * (Lm / 2 + Wd * 0.55);                                 // (the S down: its later stretch over its earlier)
          q.push(...bez([xa, lv], [xa - X(Wd * 0.75), lv], [xa - X(-Wd * 0.05), dv], [xa - X(Wd * 0.75), dv], 14).slice(0));
          q.push([mid, dv]); return q; };
        const back = ch.colors[3], BK = 10;                                  // (a fourth colour: the tape's back, seen where each end curls up -- its first BK steps)
        const lay = (q0, b0 = 0, b1 = 0) => {                                 // (the tape laid along q, a few steps at a time; b0, b1: its back showing for that many
          const q = [q0[0]], src = [0];                                       //  of q0's points at its start, at its end)
          for (let i = 1; i < q0.length; i++) { const a = q0[i - 1], b = q0[i], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (Wd * 0.2)));
            for (let j = 1; j <= k; j++) { q.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); src.push(i); } }   // (no long straight steps: the line bends)
          const FS = 17, FK = m.fold != null && q0.length > FS ? Math.round(15 * m.fold) : 0;   // (fold K: the back showing also where the S turns over, the first K of it -- the roll at the middle's end)
          const rb = q0.rb, colAt = (i) => back && (rb ? rb.some(([r0, r1]) => src[i] >= r0 && src[i] <= r1) : src[i] < b0 || src[i] >= q0.length - b1 || (src[i] >= FS && src[i] < FS + FK)) ? back : tape;
          const nrm = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy) || 1; return [-dy / h, dx / h]; });
          const E = (i, s) => bend(q[i][0] + s * nrm[i][0] * w, q[i][1] + s * nrm[i][1] * w), K = 3;
          const dq = [q[1][0] - q[0][0], q[1][1] - q[0][1]], hq = Math.hypot(dq[0], dq[1]) || 1, nd = m.notch ?? 0.7;   // (the tip: notched -- notch K, of the half-width; 0 cut square)
          const V = bend(q[0][0] + dq[0] / hq * w * nd, q[0][1] + dq[1] / hq * w * nd);
          o.push({ stroke: oc, width: ow, d: line(nd ? [E(0, 1), V, E(0, -1)] : [E(0, 1), E(0, -1)]), join: "miter", cap: "round" });
          for (let i0 = 0; i0 < q.length - 1; i0 += K) { const i1 = Math.min(q.length - 1, i0 + K), top = [], bot = [];
            for (let i = i0; i <= i1; i++) { top.push(E(i, 1)); bot.push(E(i, -1)); }
            const ft = i0 ? [E(i0 - 1, 1), ...top] : top, fb = i0 ? [E(i0 - 1, -1), ...bot] : bot;   // (the fill a step back over the last: no seam)
            o.push(fillP([[...ft, ...fb.reverse(), ...(i0 === 0 && nd ? [V] : [])]], colAt(Math.min(q.length - 1, i0 + 1)))); o.push({ stroke: oc, width: ow, d: line(ft) + line(fb.reverse()), join: "round", cap: "round" }); } };
        if (n === 1) { const q = half(-1, null, 0), r0 = half(1, null, 0), r = r0.slice().reverse(), qq = [...q, ...r];
          if (q.rb) qq.rb = [...q.rb, ...r0.rb.map(([a, b]) => [q.length + r0.length - 1 - b, q.length + r0.length - 1 - a])];   // (rise: the back's stretches, both ends)
          lay(qq, BK, BK); }
        else if (n === 2) { lay(half(-1, L / 2, 0), BK); const r = half(1, null, dv); lay(r, BK); }
        else { lay(half(-1, 0, 0), BK); lay(half(1, 0, 0), BK); }
        if (m.curl) for (const sg of [-1, 1]) {                           // (curl K: each end of the tape wound into a roll lying across it, K of the width across -- an oval
          const hq = half(sg, null, n === 2 && sg > 0 ? dv : 0), p0 = hq[0], p1 = hq[2], tl = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) || 1;   //  along the tape at its tip, over the
          const tx = (p0[0] - p1[0]) / tl, ty = (p0[1] - p1[1]) / tl, r = Wd * m.curl * 0.54, ra = r * 1.25, A = 48;   //  tip (the back's colour, if given), outlined; the coil a spiral at its outer end)
          const c = [p0[0] - tx * ra * 0.3, p0[1] - ty * ra * 0.3], at = (a, b, k) => bend(c[0] + tx * a * k - ty * b, c[1] + ty * a * k + tx * b);
          const ring = Array.from({ length: A }, (_, i) => { const a = 2 * Math.PI * i / A; return at(ra * Math.cos(a), r * Math.sin(a), 1); });
          o.push(fillP([ring], back || tape)); o.push({ stroke: oc, width: ow, d: line([...ring, ring[0]]), join: "round" });
          const sp = Array.from({ length: 31 }, (_, i) => { const k = i / 30, a = Math.PI * 0.5 + k * Math.PI * 1.9, rr2 = r * (0.72 - 0.5 * k);
            return at(ra * 0.42 + rr2 * 0.85 * Math.cos(a), -sg * rr2 * Math.sin(a), 1); });
          o.push({ stroke: oc, width: ow, d: line(sp), join: "round", cap: "round" }); }
        if (m.roll && back && n > 2) for (const sg of [-1, 1]) {           // (roll K: the tape rolled up at each end of the middle -- a cylinder of its back K of the width long,
          const u = sg * (Lm / 2 + Wd * 0.4), q = Array.from({ length: 7 }, (_, i) => bend(u - sg * Wd * m.roll * i / 6, dv));   //  lying along the tape's end, as wide as the tape,
          o.push({ stroke: oc, width: Wd * 1.05 + ow * 2, d: line(q), cap: "round" }); o.push({ stroke: back, width: Wd * 1.05, d: line(q), cap: "round" }); }   //  outlined)
        const placeM = Object.assign((pts) => place(pts.map(([a, b]) => [a, b - dv / place.h])), place), xa = Lm / 2 + Wd * 0.55;
        const cw = m.curl ? Wd * m.curl * 0.25 : 0, segs = n === 1 ? [{ t: parts[0], a: -L / 2 + w + cw, b: L / 2 - w - cw }] : n === 2 ? [{ t: parts[0], a: -L / 2 + w, b: -xa }, { t: parts[1], a: -xa + Wd * 0.9, b: L / 2 - w, mid: true }]
          : [{ t: parts[0], a: -L / 2 + w * 0.6, b: -xa - w * 0.3 }, { t: parts.slice(1, -1).join(" "), a: -xa + Wd * (0.8 + (m.roll ? 0.4 : 0)), b: xa - Wd * (0.8 + (m.roll ? 0.4 : 0)), mid: true }, { t: parts[n - 1], a: xa + w * 0.3, b: L / 2 - w * 0.6 }];
        const H = Wd * (m.letter ?? 0.56), gap = m.space ?? (m.roman ? 1.3 : 1.5);
        for (const g of segs) { if (!g.t) continue; const uc = (g.a + g.b) / 2, fit = (g.b - g.a) * 0.95, pl = g.mid ? placeM : place;
          if (m.roman) { let x = 0; for (const c of [...g.t.toUpperCase()]) { if (c === " ") { x += 3; continue; } x += (GLYPH[c] || GLYPH["-"]).w + gap + 0.6; }
            const Hr = Math.min(H, fit * 6 / Math.max(1, x - gap - 0.6)), k = m.bold ?? 1;
            for (const { d, w: sw2 } of romanWords(g.t, Hr, cx, cy, pl, gap, rr, uc)) o.push({ stroke: c1, width: sw2 * k, d, join: "miter", cap: "butt" }); }
          else o.push({ stroke: c1, width: H * 0.13, d: words(g.t, H, rr, cx, cy, pl, fit, gap, uc), join: "round", cap: "round" }); }
        return o;
      }
      case "plus": { const t = (m.t ?? 0.3) / 2;
        const q = place([[-t, -0.5], [t, -0.5], [t, -t], [0.5, -t], [0.5, t], [t, t], [t, 0.5], [-t, 0.5], [-t, t], [-0.5, t], [-0.5, -t], [-t, -t]]), ew = (m.edge || 0) * R.h;   // (edge e: a rim of the second colour under it)
        return [...(ew ? [{ stroke: c1, width: ew, d: polyD(q), join: "miter" }] : []), fillP([q])]; }
      case "star": {
        const facets = () => m.facets ? [{ stroke: c1, width: sh * 0.012, d: star(points, m.inner, m.cross, m.leaf).map((p) => lineD(place([[0, 0], p]))).join(""), cap: "round" }] : [];   // (facets: a thin line from the middle to every point and every inner corner, in the second colour -- a faceted star, Croatia's)
        if (m.edge && !m.outline) { const k = 1 + m.edge / (Array.isArray(size) ? size[1] : size);   // (edge: a rim of the second colour, that much wider)
          return [fillP([place(star(points, m.inner, m.cross, m.leaf).map(([u, v]) => [u * k, v * k]))], c1), fillP([place(star(points, m.inner, m.cross, m.leaf))]), ...facets()]; }
        if (!m.outline && m.facets) return [fillP([place(star(points, m.inner, m.cross, m.leaf))]), ...facets()];
        if (!m.outline) return [fillP([place(star(points, m.inner, m.cross, m.leaf))])];
        const o = star(points, m.inner, m.cross, m.leaf).filter((_, i) => i % 2 === 0), lines = [];   // (the line star: each point to the next but one)
        for (let s0 = 0; s0 < (points % 2 ? 1 : 2); s0++) { const q = []; for (let i = s0; q.length < (points % 2 ? points : points / 2); i += 2) q.push(o[i % points]); lines.push(place(q)); }
        return [fillP(lines)];
      }
      case "trigram": {                                             // three bars (n: 1 whole, 0 broken, top to bottom), size their length
        const bits = String(Math.round(m.n ?? 111)).padStart(3, "0").slice(-3), [L, T] = Array.isArray(size) ? [sw, sh] : [sh, sh * 2 / 3], q = [];
        for (let i = 0; i < 3; i++) { const v0 = -0.5 + i * 0.375, v1 = v0 + 0.25;
          for (const [u0, u1] of bits[i] === "1" ? [[-0.5, 0.5]] : [[-0.5, -1 / 24], [1 / 24, 0.5]]) q.push(place([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], cx, cy, L, T)); }
        return [fillP(q)];
      }
      case "branch": {                                              // a stalk from `from` to `to` (bowed by span degrees), n pairs of
        // leaves along it and one at its tip, all alike: size a leaf's length, k its width (of the length), rot its angle off the stalk; part @name: each leaf that part (ears of wheat -- Stavropol)
        const P = (q) => [R.x + q[0] * R.w, R.y + q[1] * R.h], a = m.from ? P(m.from) : [cx, cy + R.h / 4], b = m.to ? P(m.to) : [cx, cy - R.h / 4];
        const th = (m.span || 0) * Math.PI / 180, c = Math.hypot(b[0] - a[0], b[1] - a[1]);
        let at_ = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dir = () => Math.atan2(b[1] - a[1], b[0] - a[0]);
        if (Math.abs(th) > 1e-3) {                                  // (an arc: bowed to the right of the way from `from` to `to`; minus, the left)
          const nx = -(b[1] - a[1]) / c, ny = (b[0] - a[0]) / c, d = c / 2 / Math.tan(th / 2);
          const C = [(a[0] + b[0]) / 2 - nx * d, (a[1] + b[1]) / 2 - ny * d], rr = Math.hypot(a[0] - C[0], a[1] - C[1]);
          const a0 = Math.atan2(a[1] - C[1], a[0] - C[0]), s1 = ((Math.atan2(b[1] - C[1], b[0] - C[0]) - a0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
          const sweep = Math.abs(s1 - Math.abs(th)) < 1e-6 ? s1 : s1 - 2 * Math.PI;
          at_ = (t) => [C[0] + rr * Math.cos(a0 + sweep * t), C[1] + rr * Math.sin(a0 + sweep * t)];
          dir = (t) => a0 + sweep * t + Math.sign(sweep) * Math.PI / 2;
        }
        const L0 = sh, W0 = L0 * (m.k ?? 0.36), off = (m.rot ?? 40) * Math.PI / 180, n = Math.round(m.n ?? 5), leaves = [];
        const leaf = ([x0, y0], g, z = 1) => { const o = [], L = L0 * z, W = W0 * z;   // (pointed at both ends, its base on the stalk; z: this leaf's scale)
          const N = m.oak ? 64 : 16;                               // (oak: its edges lobed -- the one oak leaf, oakHalf)
          for (let i = 0; i <= N; i++) { const s = i <= N / 2 ? i / (N / 2) : (N - i) / (N / 2), e = (i <= N / 2 ? 1 : -1) * W / 2 * (m.oak ? oakHalf(s) : Math.sin(Math.PI * s));
            o.push([x0 + s * L * Math.cos(g) - e * Math.sin(g), y0 + s * L * Math.sin(g) + e * Math.cos(g)]); }
          return o; };
        const frames = [], frame = ([x0, y0], g, z = 1) => { const ux = Math.cos(g), uy = Math.sin(g), hw = W0 * z / 2, L = L0 * z;   // (part @name: each leaf that part instead, its foot on the stalk, its top at the leaf's tip, W wide)
          return { part: true, w: 0, col: c0, col2: c1, pts: null, partAt: [[x0 + ux * L + uy * hw, y0 + uy * L - ux * hw], [x0 + uy * hw, y0 - ux * hw], [x0 - uy * hw, y0 + ux * hw]] }; };
        const fruits = [], cups = [], fr = (m.fruit || 0) * L0;               // (fruit f: a berry -- an acorn, oak -- f of a leaf long by each pair, in the third colour)
        const tz = (t) => 1 - (m.dwindle ?? 0) * t;                // (dwindle T: each leaf 1 - T*t as long, t its place along the stalk -- an araucaria's plume, narrowing to its tip)
        for (let i = 0; i < n; i++) { const t = n > 1 ? 0.12 + 0.76 * i / (n - 1) : 0.5, p = at_(t), g = dir(t), z = tz(t);
          const sp = Math.max(1, Math.round(m.tuft ?? 1)), sd = (m.tuftd ?? 18) * Math.PI / 180;   // (tuft N: N leaves a side at each node, fanned tuftd D degrees apart about rot, the outer ones a little shorter -- a laurel's sprays, Guatemala's)
          for (let j = 0; j < sp; j++) { const e = (j - (sp - 1) / 2) * sd, zz = z * (1 - 0.12 * Math.abs(j - (sp - 1) / 2));
            leaves.push(leaf(p, g - off - e, zz), leaf(p, g + off + e, zz)); frames.push(frame(p, g - off - e, zz), frame(p, g + off + e, zz)); }
          if (fr) { const t2 = n > 1 ? t + 0.38 / (n - 1) : t, q = at_(Math.min(1, t2)), g2 = dir(Math.min(1, t2)) + (i % 2 ? 1 : -1) * 1.2, c = [q[0] + Math.cos(g2) * fr * (m.out ?? 0.9), q[1] + Math.sin(g2) * fr * (m.out ?? 0.9)];   // (out K: the fruit K of its length off the stalk -- Cyprus's olives, out among the leaves)
            const put = (q) => q.map(([u, v]) => [c[0] + u * Math.cos(g2) - v * Math.sin(g2), c[1] + u * Math.sin(g2) + v * Math.cos(g2)]);
            if (m.oak) {                                            // (an acorn: the nut, pointed outward, sat in its cup by the stalk)
              const nut = []; for (let j = 0; j <= 16; j++) { const t = j / 8 - 1, sw = 1 - Math.abs(t); nut.push([fr * (-0.15 + 0.8 * Math.sin(Math.PI / 2 * sw)), Math.sign(t) * fr * 0.3 * Math.cos(Math.PI / 2 * sw) ** 0.7]); }   // (an ogive: round at the cup, pointed at its tip)
              fruits.push(put(nut)); cups.push(put([[0, -fr * 0.4], ...arc(-fr * 0.06, 0, fr * 0.3, fr * 0.4, -Math.PI / 2, -3 * Math.PI / 2, 12).slice(1, -1), [0, fr * 0.4], [fr * 0.06, fr * 0.2], [fr * 0.06, -fr * 0.2]]));
            } else fruits.push(put(arc(0, 0, fr * 0.5, fr * 0.5, 0, 2 * Math.PI, 16))); } }
        leaves.push(leaf(b, dir(1), tz(1))); frames.push(frame(b, dir(1), tz(1)));
        const ew = (m.edge || 0) * R.h, stalk = { stroke: c0, width: lw, d: lineD(Array.from({ length: 49 }, (_, i) => at_(i / 48))) };   // (edge e: each leaf outlined in the second colour)
        const lv = m.part ? frames.map((f) => ({ part: f.partAt, col: c0, col2: c1 })) : ew ? leaves.flatMap((q) => { const tp = q[q.length >> 1], mid = m.oak ? [{ stroke: c1, width: ew * 0.8, d: polyD([q[0], [q[0][0] + (tp[0] - q[0][0]) * 0.82, q[0][1] + (tp[1] - q[0][1]) * 0.82]]), cap: "round" }] : [];   // (oak: a midrib from its stalk most of the way to its tip)
            return [{ fill: c0, d: polyD(q) }, { stroke: c1, width: ew, d: polyD(q), join: "round" }, ...mid]; }) : [fillP(leaves)];
        const fu = [...fruits.map((q) => [q, ch.colors[2] || "#d4a017"]), ...cups.map((q) => [q, ch.colors[3] || "#8a6a2e"])].flatMap(([q, f]) => [{ fill: f, d: polyD(q) }, ...(ew ? [{ stroke: c1, width: ew, d: polyD(q), join: "round" }] : [])]);   // (cups: in the fourth colour)
        return [...(ew ? [{ stroke: c1, width: lw + 2 * ew, d: stalk.d, cap: "round" }] : []), stalk, ...lv, ...fu];
      }
      case "stars": {
        const n = m.places ? m.places.length : Math.max(1, Math.round(m.n || 5)), pts = starPlaces(n, m, R, cx, cy, sh);
        const S = star(points, m.inner, m.cross, m.leaf), k = 1 + (m.edge || 0) / (Array.isArray(size) ? size[1] : size);
        // (radial: each turned to point away from the ring's middle -- the Cook Islands')
        const turn = (Q, px, py, own = 0) => { if (!m.radial && !own) return Q; const a = (m.radial ? Math.atan2(py - cy, px - cx) + Math.PI / 2 : 0) + own * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return Q.map(([u, v]) => [u * c - v * s, u * s + v * c]); };   // (own: a place's own turn, degrees)
        return [...(m.edge ? [fillP(pts.map(([px, py, r]) => place(turn(S.map(([u, v]) => [u * k, v * k]), px, py, r), px, py)), c1)] : []), fillP(pts.map(([px, py, r]) => place(turn(S, px, py, r), px, py)))];
      }
      case "crescent": {
        // a disc less a smaller one (k: its size, of the first) moved toward the fly by d (of the size); rot turns it
        const k = m.k ?? 0.8, r = 0.5, ri = r * k, dd = m.d ?? 0.2;
        const xi = (r * r - ri * ri + dd * dd) / (2 * dd), yi = Math.sqrt(Math.max(0, r * r - xi * xi));
        const t0 = Math.atan2(yi, xi), p0 = Math.atan2(yi, xi - dd);
        const pts = [...arc(0, 0, r, r, t0, 2 * Math.PI - t0, 40), ...arc(dd, 0, ri, ri, 2 * Math.PI - p0, p0, 40)], q = place(pts), ew = (m.edge || 0) * R.h;   // (edge e: a rim of the second colour under it, e/2 showing)
        return [...(ew ? [{ stroke: c1, width: ew, d: polyD(q), join: "round" }] : []), fillP([q])];
      }
      case "sun": {                                                 // a disc and n rays (r: their reach, of the size)
        const n = Math.round(m.n || 16), r = 0.5, rin = (m.inner ?? 0.62) * r, ray = [], o = [];
        if (m.grain) {                                              // (grains: one kernel -- a broad foot, a point out -- turned n
          const u = r / 210.1, q = [], k = [], bz = (a, b, c, d, t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;   //  times round, clear of the disc:
          const rd = 0.6404 * r;   // (Kazakhstan's, exactly: the official kernel, two curves a side, of the tip's radius 210.1)
          for (const sd of [-1, 1]) { const h = [];
            for (let i = 0; i <= 8; i++) { const t = i / 8; h.push([bz(152.9, 153, 158.1, 164, t), bz(0, 8, 11, 11, t)]); }
            for (let i = 1; i <= 10; i++) { const t = i / 10; h.push([bz(164, 172, 210.1, 210.1, t), bz(11, 11, 0, 0, t)]); }
            const hs = h.map(([a, b]) => [a * u, sd * b * u]); k.push(...(sd < 0 ? hs : hs.reverse())); }
          for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n, c = Math.cos(a), sn = Math.sin(a);
            q.push(place(k.map(([u, v]) => [u * c - v * sn, u * sn + v * c]))); }
          return [fillP(q), fillP([place(arc(0, 0, rd, rd, 0, 2 * Math.PI, 48))], ch.colors[1] || c0)];
        }
        if (m.glory) {                                              // (glory K: n thin tapering rays, each from a polygon round the middle out to the outline of a star of points p (5) and inner K (0.55) -- the North Star's glory, Maine's; inner: the polygon's radius share; k: the rays' width)
          const p = Math.round(m.points ?? 5), q = m.glory === true ? 0.55 : m.glory, ri = (m.inner ?? 0.36) * r, d = Math.PI / n * (m.k ?? 0.45);
          const env = Array.from({ length: 2 * p }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / p, rr = i % 2 ? r * q : r; return [rr * Math.cos(a), rr * Math.sin(a)]; });
          const pent = Array.from({ length: p }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / p; return [ri * Math.cos(a), ri * Math.sin(a)]; });
          const hit = (poly, a) => { const c = Math.cos(a), sn = Math.sin(a); let best = Infinity;   // (how far out along a the outline lies)
            for (let i = 0; i < poly.length; i++) { const [px, py] = poly[i], [qx, qy] = poly[(i + 1) % poly.length], ex = qx - px, ey = qy - py, den = c * ey - sn * ex;
              if (Math.abs(den) < 1e-12) continue; const t = (px * ey - py * ex) / den, u = (px * sn - py * c) / den; if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9) best = Math.min(best, t); }
            return best; };
          const rays = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r0 = hit(pent, a), r1 = hit(env, a);
            const rm = r0 + (r1 - r0) * 0.35, P2 = (rr, b) => [rr * Math.cos(b), rr * Math.sin(b)];   // (each a spindle: pointed at both ends, broadest a third of the way out)
            if (m.club) { const L = [], Rr = [], T = [0, 0.3, 0.55, 0.75, 0.88, 0.95]; for (const t of T) { const rr = r0 + (r1 - r0) * t, w = d * (0.3 + 0.7 * Math.sin(t * Math.PI / 2)); L.push(P2(rr, a - w)); Rr.push(P2(rr, a + w)); }   // (club: each ray widening from its foot to a rounded head -- Maine's)
              return place([...L, P2(r1 - (r1 - r0) * 0.015, a - d * 0.55), P2(r1, a), P2(r1 - (r1 - r0) * 0.015, a + d * 0.55), ...Rr.reverse()]); }
            return place([P2(r0, a), P2(rm, a - d), P2(r1, a), P2(rm, a + d)]); });
          return [fillP(rays)]; }
        if (m.rising || m.flames) {                                 // (rising: the upper half over its horizon, n rays fanned (k K: each K times as wide -- small, thin rays: Ceará's)
          const full = !m.rising, cy = full ? 0 : 0.25, rr = 0.5, ri = (m.inner ?? 0.45) * rr, d = (full ? 2 : 1) * Math.PI / n * 0.5 * (m.k ?? 1), rays = [];   // (flames k K: each flame K times its share of the round wide)   //  from horizontal to horizontal;
          // (flames, not rising: the whole round, every ray a waved flame, every other one shorter -- the Star of India's glory)
          for (let i = 0; i < n; i++) { const a = full ? -Math.PI / 2 + i * 2 * Math.PI / n : -Math.PI + (i + 0.5) * Math.PI / n, wv = full || (m.wavy && i % 2), R = full ? (i % 2 ? rr * 0.9 : rr) : wv ? rr * 0.86 : rr;   //  wavy: every other ray a flame,
            const P2 = (t, s) => { const b = a + s * d * (1 - t) + (wv ? (m.curved ? 0.09 * Math.sin(t * Math.PI) : 0.035 * Math.sin(t * 2 * Math.PI)) : 0), q = ri + (R - ri) * t; return [q * Math.cos(b), cy + q * Math.sin(b)]; };   //  shorter, waved -- Latvia's; curved: bowed once, a scimitar -- Kiribati's)
            const k = 10, L = [], Rt = [];
            for (let j = 0; j <= k; j++) { L.push(P2(j / k, -1)); Rt.push(P2(j / k, 1)); }
            rays.push(place([...L, ...Rt.reverse()])); }
          const disc = fillP([place([...arc(0, cy, ri * (m.edge ? 1.01 : 0.97), ri * (m.edge ? 1.01 : 0.97), full ? 0 : Math.PI, 2 * Math.PI, full ? 80 : 40)])], ch.colors[1] || c0);
          if (!m.edge) return [fillP(rays), disc];                   // (edge e: each ray and the disc outlined, e wide, in the third colour)
          const ew = m.edge * R.h, ec = ch.colors[2] || "#000";
          return [...rays.map((q) => fillP([q])).flatMap((f) => [f, { stroke: ec, width: ew, d: f.d, join: "round" }]), disc, { stroke: ec, width: ew, d: disc.d, join: "round" }];
        }
        for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + i * Math.PI / n; ray.push([(i % 2 ? rin * 0.92 : r) * Math.cos(a), (i % 2 ? rin * 0.92 : r) * Math.sin(a)]); }
        o.push(fillP([place(ray)]), fillP([place(arc(0, 0, rin * 0.82, rin * 0.82, 0, 2 * Math.PI, 40))], ch.colors[1] || c0));
        return o;
      }
      case "wheel": {                                               // a ring with n spokes
        const n = Math.round(m.n || 24), d = [];
        for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; d.push(place([[0, 0], [0.5 * Math.cos(a), 0.5 * Math.sin(a)]])); }
        return [{ stroke: c0, width: sh * 0.07, d: polyD(place(arc(0, 0, 0.47, 0.47, 0, 2 * Math.PI, 48))) },
                { stroke: c0, width: sh * 0.025, d: d.map(lineD).join("") }, fillP([place(arc(0, 0, 0.08, 0.08, 0, 2 * Math.PI, 16))])];
      }
      case "chakra": {                                              // the Ashoka Chakra (India): a rim, n tapered spokes, a hub, n small discs on the rim between the spokes (the official sheet's measures)
        const n = Math.round(m.n || 24), u = 0.5 / 9.25, spokes = [], dots = [], P = (r, a) => [r * u * Math.sin(a), -r * u * Math.cos(a)];
        for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, t = (x, y) => { const r = Math.hypot(x, y), b = Math.atan2(x, -y); return P(r, a + b); };
          spokes.push(place([t(0, -8), t(0.3, -3.18591), t(0, -0.80235), t(-0.3, -3.18591)]));   // (the sheet's spoke: m0-8 .3 4.81409 is relative -- to .3,-3.18591 -- both sides alike)
          const [dx, dy] = P(8, a + Math.PI / n); dots.push(place(arc(dx, dy, 0.35 * u, 0.35 * u, 0, 2 * Math.PI, 16))); }
        return [fillP([place(arc(0, 0, 0.5, 0.5, 0, 2 * Math.PI, 96)), place(arc(0, 0, 8 * u, 8 * u, 0, 2 * Math.PI, 96))], c0, true),
                fillP(spokes), fillP(dots), fillP([place(arc(0, 0, 1.6 * u, 1.6 * u, 0, 2 * Math.PI, 32))])];
      }
      case "script": {                                              // writing, as a mere impression: a line and strokes up from it
        const n = Math.round(m.n || 14), d = [lineD(place([[-0.5, 0.42], [0.5, 0.42]]))];
        for (let i = 0; i < n; i++) { const u = -0.47 + 0.94 * (i + 0.5) / n, f = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
          d.push(lineD(place([[u, 0.42], [u + (f > 0.7 ? 0.03 : 0), 0.42 - (0.25 + 0.6 * f)]]))); if (f < 0.25) d.push(lineD(place([[u + 0.02, -0.4], [u + 0.04, -0.46]]))); }
        return [{ stroke: c0, width: sh * 0.1, d: d.join(""), join: "round" }];
      }
      case "triskele": {                                            // three running legs (Man, Sicily)
        const d = [];
        for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 3, b = a + Math.PI * 0.55;
          const k = [0.26 * Math.cos(a), 0.26 * Math.sin(a)], f = [k[0] + 0.24 * Math.cos(b), k[1] + 0.24 * Math.sin(b)], t = [f[0] + 0.1 * Math.cos(b + Math.PI / 2), f[1] + 0.1 * Math.sin(b + Math.PI / 2)];
          d.push(lineD(place([[0, 0], k, f, t]))); }
        return [{ stroke: c0, width: sh * 0.1, d: d.join(""), join: "round" }, fillP([place(arc(0, 0, 0.08, 0.08, 0, 2 * Math.PI, 16))])];
      }
      case "bird": return bird(ch.text, place, c0, ch.colors[1] || c0, ch.colors[2] || "#f2b632");
      case "beast": return beast(ch.text, place, c0, ch.colors[1] || darker(c0));
      case "crux": {                                                // the Southern Cross: γ above α size apart, β δ ε about them as on the flag named
        const L = CRUX[(ch.text || "au").trim()]; if (!L) throw new FlagError(`crux "${ch.text}": the layouts are ${Object.keys(CRUX).join(" ")}`, ch.at);
        const g = L[0][2], kb = m.big != null ? m.big / g : 1, o = [];
        for (const [i, [x, y, d0, p, inn]] of L.entries()) { const eps = i === 4, d = eps ? (m.small ?? d0) : d0 * kb; if (!d) continue;
          const S = star(p ?? (eps ? 5 : points), inn ?? m.inner, m.cross, m.leaf), at_ = (k) => place(S.map(([u, v]) => [x + u * k, y + v * k]));
          if (m.edge) o.push(fillP([at_(d + m.edge)], c1));
          o.push(fillP([at_(d)])); }
        return o;
      }
      case "crown": return crown(ch.text, place, c0, ch.colors[1] || "#a8232e", ch.colors[2] || "#ffffff", ch.colors[3], ch.colors[4]);
      case "cog": return [fillP([place(cog(ch.text))])];   // (a cogwheel, whole or a part of its round: Angola's, Mozambique's)
      case "wreath": return wreath(ch.text, place, c0, ch.colors[1] || darker(c0, 0.75), ch.colors[2] || darker(c0, 0.5), ch.colors[3] || "#c8102e", m.part, ch.colors[4], ch.colors[5], ch.colors[6]);
      case "ship": return ship(ch.text, place, c0, ch.colors[1] || "#f2c230", ch.colors[2] || "#ffffff", ch.colors[3] || "#1a1a1a", ch.colors[4] || "#d21f2f");
      case "helm": return helm(ch.text, place, c0, ch.colors[1] || "#c8102e", ch.colors[2] || "#ffffff");
      case "anchor": return anchor(ch.text, place, c0, ch.colors[1]);
      case "vine": return vine(ch.text, place, c0, ch.colors[1] || "#8e1f8e", ch.colors[2] || "#7a2a1a", ch.colors[3]);
      case "spray": return spray(ch.text, place, c0, ch.colors[1] || "#f2c230", ch.colors[2]);
      case "castle": return castle(ch.text, place, c0, ch.colors[1] || "#1a1a1a", ch.colors[2], ch.colors[3]);
      case "eagle": return eagle(ch.text, place, c0, ch.colors[1] || "#f2c230", ch.colors[2], ch.colors[3] || "#3a7d2c", ch.colors[4] || ch.colors[1] || "#f2c230", ch.colors[5] || "#c8102e");
      case "lion": { const red = (c) => { const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c || ""); if (!h) return false; const x = h[1].length === 3 ? [...h[1]].map((k) => parseInt(k + k, 16)) : [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16)); return x[0] > 140 && x[0] > 1.8 * x[1] && x[0] > 1.8 * x[2]; };
        const cs = ch.colors.length ? ch.colors : given.colors;      // (a lion of a motif given none: the motif's colours, all of them -- its claws, tongue, crown, lines)
        const arm = cs[1] || (red(c0) ? "#0033a0" : "#c8102e");   // (armed and langued gules -- azure on a red lion)
        return lion(ch.text, place, c0, arm, cs[2] || arm, cs[3] || "#f2c230", cs[4], cs[5] || "#c0c0c0", cs[6]); }
      case "tree": return tree(ch.text, place, c0, ch.colors[1] || "#7a4a22", ch.colors[2] || "#f08a1c", ch.colors[3]);
      case "figure": return figure(ch.text, place, c0, ch.colors[1] || c0, ch.colors[2] || c0, ch.colors[3], ch.colors[4], ch.colors[5], ch.colors[6]);
      case "taegeuk": {                                             // the first colour above, the second below, an S between
        const top = [...arc(0, 0, 0.5, 0.5, Math.PI, 2 * Math.PI, 40), ...arc(0.25, 0, 0.25, 0.25, 0, Math.PI, 20), ...arc(-0.25, 0, 0.25, 0.25, 0, -Math.PI, 20)];
        return [fillP([place(arc(0, 0, 0.5, 0.5, 0, 2 * Math.PI, 64))], c1), fillP([place(top)], c0)];
      }
    }
    throw new FlagError(`can't draw ${ch.shape}`, ch.at);
  }
}
// ---- THE SOUTHERN CROSS (crux "layout"): its stars as each flag sets them -- γ at 0,-0.5 above α at 0,0.5 (size: the
// distance between them, of the height; at: the middle of it), then β δ ε; each x, y, its size (all of that distance),
// and for some its points and notch (inner). big: γ's size, the rest as many times theirs; small: ε's (0: none). The
// stars take the flag's style ({star points 7 inner 0.444}: Australia's; {star crimson white edge 0.09}: New Zealand's).
const STARRY = new Set(["star", "stars", "crux"]);
const CRUX = {
  au: [[0, -0.5, 0.2143], [-0.375, -0.0938, 0.2143], [0.3333, -0.1938, 0.2143], [0, 0.5, 0.2143], [0.15, 0.0625, 0.125, 5]],     // (Australia: ε five-pointed)
  nz: [[0, -0.5, 0.1752], [-0.3851, -0.1126, 0.1752], [0.3301, -0.2131, 0.146], [0, 0.5, 0.2045]],                                // (New Zealand, Tokelau)
  ws: [[0, -0.5, 0.3427], [-0.4482, -0.1333, 0.3427], [0.4584, -0.2051, 0.3213], [0, 0.5, 0.4284], [0.2241, 0.1181, 0.2142]],  // (Samoa)
  pg: [[0, -0.5, 0.2857], [-0.3143, -0.0714, 0.2857], [0.2857, -0.1, 0.2857], [0, 0.5, 0.2857], [0.1429, 0.1857, 0.1429]],     // (Papua New Guinea)
  vic: [[0, -0.5, 0.2316, 7, 0.5], [-0.4275, -0.0368, 0.2316, 7, 0.5], [0.397, -0.1526, 0.1985, 6, 0.509], [0, 0.5, 0.2526, 8, 0.5], [0.1737, 0.0789, 0.139, 5, 0.5]],   // (Victoria: points by brightness)
  nt: [[0, -0.5, 0.27, 7, 0.593], [-0.3967, -0.08, 0.27, 7, 0.593], [0.3533, -0.16, 0.24, 6, 0.45], [0, 0.5, 0.3, 8, 0.533], [0.1533, 0.04, 0.16, 5, 0.5625]],          // (Northern Territory)
};
// ---- A CROWN of its parts (crown "words": size high -- or size wide, if wider -- at its middle): a band round the head, seen a little from above
// (its front lower), ornaments standing on it, arches over a cap, an orb and a cross where they meet, a lining below.
// Colours: its metal, its cap (velvet), its lining (ermine). Words:
//   royal       arches 3, a cap, an orb and cross, crosses and fleurs, jewels, ermine (a king's crown)
//   high K      the arches K times as high (0.8: lower, as Serbia's); wide K: bulging out K times past the band; thick K: K times as broad;
//   arches N    the half-arches seen (3: the two sides and the front; 5 with two between); dip: they sag where they
//               meet (St Edward's), else round; pearls along them
//   fleurs crosses leaves points pearls towers   the ornaments on the band, n of them seen (5), in turn from the
//               middle out (crosses fleurs: a cross in the middle, fleurs beside it, ...); towers: a mural crown
//   mitre       the cap in two halves with an arch between (arches 1: Austria's imperial crown, Russia's)
//   hat         the princely hat (Liechtenstein's): a brim of five lobes flaring to points, ermine tails on it, a fringe
//               at its foot; two loops, pearls round them (hatched: their insides lined with the metal); a middle arch of
//               pearls; lozenge: the cross of lozenges; banded: the orb banded
//   bent        the cross on top leaning left (Hungary's; bent N: N degrees, + to the right); budded: its arms ending in knobs
//   pendants    chains hanging at the sides;  flat: the band straight (seen square on);  band K: the band K times as tall
//   arcs gables (ornaments) round-topped and gabled plates;  orn K: the ornaments K times as tall (ornw K: as wide); gem: a white oval in each;  stones: a gem on a stalk
//               over each ornament (enamel: the plates' faces coloured);  beads: pearls along the band's edges;  panels: enamels on the band between the jewels
//   tiara       a tall hive in the lining's colour, three crowns round it (of the ornament named: leaves), an orb and
//               cross, two lappets (the cap's colour on the metal): the papal tiara
//   cap  orb  jewels  ermine   the parts by themselves (globe: the orb in the cap's colour, banded; gilt: jewels of the metal);  line: every part edged in black (or the 4th colour);  plain: all of the metal (no
//   cap, jewels or lining: a crown as a silhouette, a charge of one colour)
const ORN = (() => {                                                // (each ornament standing on 0,0, 1 high, up is -y)
  const half = [[.5, .13], [.55, .2], [.58, .3], [.57, .41], [.54, .54], [.58, .54], [.6, .44], [.66, .34], [.75, .3], [.85, .32], [.91, .4], [.89, .5],
    [.83, .55], [.84, .47], [.8, .41], [.73, .41], [.67, .46], [.64, .54], [.72, .54], [.72, .63], [.58, .63], [.62, .72], [.7, .8], [.77, .82], [.68, .87], [.59, .84], [.54, .76], [.5, .82]];
  const fl = half.map(([x, y]) => [(x - 0.5) / 0.74, (y - 0.87) / 0.74]);
  return {
    fleurs: [...fl, ...fl.slice().reverse().map(([x, y]) => [-x, y])],
    crosses: [[-.12, 0], [.12, 0], [.07, -.36], [.32, -.26], [.32, -.74], [.07, -.62], [.16, -1], [-.16, -1], [-.07, -.62], [-.32, -.74], [-.32, -.26], [-.07, -.36]],
    leaves: [[-.1, 0], [.1, 0], [.08, -.3], [.4, -.24], [.5, -.42], [.36, -.6], [.2, -.56], [.26, -.82], [0, -1], [-.26, -.82], [-.2, -.56], [-.36, -.6], [-.5, -.42], [-.4, -.24], [-.08, -.3]],
    points: [[-.26, 0], [.26, 0], [0, -.82]],
    acanthus: (() => { const h = [[.2, 0], [.24, -.16], [.5, -.3], [.3, -.34], [.44, -.6], [.2, -.5], [.24, -.8], [.08, -.62], [0, -1]];   // (a spiky leaf: three pointed lobes a side, a tall tip)
      return [...h, ...h.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; })(),
    pearls: [[-.05, 0], [.05, 0], [.03, -.7], [-.03, -.7]],
    trio: [[-.16, 0], [.16, 0], [.05, -.42], [-.05, -.42]],   // (a short point bearing three pearls, two and one -- a marquess's crown, Ceuta's)
    arcs: [[-.32, 0], [.32, 0], ...Array.from({ length: 13 }, (_, i) => [.32 * Math.cos(Math.PI * i / 12), -.64 - .34 * Math.sin(Math.PI * i / 12)])],   // (a round-topped plate)
    gables: [[-.36, 0], [.36, 0], [.36, -.42], [0, -1], [-.36, -.42]],                                                            // (a gabled plate)
    towers: [[-.34, 0], [.34, 0], [.34, -1], [.2, -1], [.2, -.86], [.07, -.86], [.07, -1], [-.07, -1], [-.07, -.86], [-.2, -.86], [-.2, -1], [-.34, -1]],
  };
})();
// (the crown language, word by word: [the word as written, a crown showing it, what it does] -- flags.html draws each
// sample with and without its word; a word the engine learns belongs here too)
// THE LION'S AND THE EAGLE'S LANGUAGES, word by word ([word, sample, what it does]: flags.html shows each sample without
// its word, then with it -- as the crowns')
const LION_WORDS = [
  ["rampant", "rampant tongue", "up on one hind leg, the forepaws raised (the default)"],
  ["salient", "salient tongue", "leaping: both hind feet down, both forepaws up"],
  ["springing", "springing horse", "a horse rearing forward, its body at a slant, hind hooves down, forelegs bent up (the Saxon steed)"],
  ["passant", "passant tongue", "walking, a forepaw raised"],
  ["fur", "rampant bear fur", "the engraving's hatching: short pale strokes over a dark coat (Yaroslavl's bear); fur K: K as dense"],
  ["manecurl K", "passant tongue mane 12 manecurl 1", "each lock of the mane wavy, curling over at its end, the locks fanned at alternate angles (K how much)"],
  ["locklines", "rampant tongue mane 13 manek 1.4 locklines", "a line down each lock of the mane, parting it from the next"],
  ["shaggy", "rampant tongue shaggy", "locks of fur along the back and down each near leg's back edge"],
  ["detail", "rampant tongue detail", "the engraving's lines: down each near leg, the ribs, the haunch"],
  ["tiger", "passant tiger tongue", "a tiger: no mane, striped (stripes K), the tail long and thick, ringed dark, its end round and dark, no tuft (Primorsky's)"],
  ["stripes", "rampant mane 0 tongue stripes", "a tiger's dark bands across the body, neck and legs (with mane 0: Malaysia's tigers); stripes K: K times as many"],
  ["narrow K", "rampant narrow 0.7", "the beast K times as wide, as tall as before (a rampant beast standing taller)"],
  ["spots", "passant tongue spots", "a leopard's rosettes over the body and neck (Pskov's); spots K: K times as big"],
  ["belly", "passant tongue spots belly", "the chest and belly pale (a leopard's)"],
  ["statant", "statant tongue", "standing on all four"],
  ["sejant", "sejant tongue", "sitting"],
  ["erect", "erect tongue", "sitting up, the forepaws raised"],
  ["couchant", "couchant", "lying down, the head up"],
  ["forebehind", "couchant forebehind", "the near foreleg drawn behind the body and head too: the head laid over the paws"],
  ["guardant", "passant guardant tongue", "the head full face to the viewer (England's)"],
  ["regardant", "rampant regardant tongue", "looking back over its shoulder"],
  ["shut", "rampant shut", "the jaws shut"],
  ["clawcurl K", "rampant tongue clawcurl -1", "the claws hooked the other way round (K -1) -- León's"],
  ["tonguehook", "rampant heraldic tongue tonguehook gape 1.8", "heraldic: the tongue's tip hooked up and back over itself (Finland's); gape K opens the heraldic jaws K times as wide"],
  ["heraldic", "rampant heraldic tongue", "the heraldic profile: a rounded brow over a short straight nose, the jaws wide, no teeth, the tongue long, out level and curled up at its tip (Finland's); tonguek K: K as long"],
  ["tongue", "rampant tongue", "langued: the tongue out, in its colour"],
  ["crown", "rampant crown tongue", "crowned: a coronet in its colour"],
  ["attired", "passant stag attired", "the antlers in the crown's colour (Nizhny Novgorod's black)"],
  ["stretched", "stretched guardant tongue", "passant, long and low (a leopard of the arms of England's line, Veneto's lion)"],
  ["winggear", "passant winged winggear", "the wing in the gear's colour (Veneto's silver wing)"],
  ["winged", "passant winged tongue", "with wings (Venice's lion of St Mark)"],
  ["nimbus", "passant winged nimbus guardant face shut", "a gold halo round the head (St Mark's lion)"],
  ["wingover", "passant dragon winged sail farwing wingover", "a dragon's near wing drawn over the body (under the neck), laid along the back (Wales's)"],
  ["farwing", "passant winged farwing guardant face shut", "both wings, the far one behind the forequarters (Veneto's lion of St Mark)"],
  ["barry", "rampant crown barry 10", "the coat in n bars of the coat's and gear's colours (Hesse's lion)"],
  ["armoured", "rampant crown armoured sword swordang -8", "the sword arm a man's arm in armour, of the gear's colour (Finland's); swordang D: the blade at D degrees, swordlen k"],
  ["upright", "passant sword upright gilt", "the sword held straight up (gilt: the blade of the gear's colour) -- Sri Lanka's"],
  ["bands N", "passant dragon winged tongue bands 9", "dragon: N scale bands down the throat and N along the belly, each a curve bowed in (Wales's); bandk K: the belly's K as deep"],
  ["dragon", "passant dragon winged tongue", "a dragon: a reptile's head, bat's wings (with winged), an arrow-tipped tail, spines (Wales's)"],
  ["headonly", "guardant face crown headonly tongue", "only the head (and its crown): a beast's head as a charge -- Dalmatia's leopards' heads"],
  ["bridle", "springing horse bridle", "a horse's bridle and reins in the gear's colour (red by default: Pennsylvania's)"],
  ["harness", "rampant horse bridle harness", "a horse's breast collar and girth in the gear's colour (Pennsylvania's)"],
  ["fan", "passant dragon winged fan", "a dragon's bat wing fanned from a low wrist by the shoulder: the first finger up to the top point, the rest out to a long trailing edge (Wales's)"],
  ["sail", "passant dragon winged sail", "a dragon's bat wing as a tall sail: the arm up to a high wrist, the first spar on to the top point, the others falling back (Wales's)"],
  ["bison", "statant bison", "a bison: the cow's body heavier, a great dark shaggy hump over the shoulders (drawn over the neck), short hooked horns, a shaggy poll and a beard, no bell"],
  ["neckbow du,dv", "passant camel neckbow -0.1,0.12", "the neck's middle moved du,dv -- bowed; a camel's is by default, forward and down, a U from the chest to the head"],
  ["unicorn", "rampant horse unicorn", "the horse made a unicorn: a spiral horn from the brow (unicorn K: its length), a goat's beard, the lion's tufted tail, a coronet collar and a chain hanging from it (chainto x,y: where it ends) -- the royal arms' supporter"],
  ["horse", "salient horse", "a horse: hooved, a long head with pricked ears, a mane in locks down the neck, a long full tail (tailk: its length) -- the Saxon steed"],
  ["ox", "statant ox", "an ox: the cow's rig without the collar and bell (Delaware's)"],
  ["halberd", "rampant bear halberd", "a halberd in the near forepaw: the haft K long, at halberddeg D from upright toward the back; the blade, fluke and spike as key points along the haft (Yaroslavl's)"],
  ["cow", "passant cow", "a cow: heavy, short horns curving up (the claws' colour), a collar and bell in the gear's (Béarn's)"],
  ["sheep", "passant sheep", "a sheep: a ram without horns, heavy in its wool (the Falklands')"],
  ["goat", "passant goat fleece", "a goat: the stag's body, bearded, its long ridged horns swept back in the claws' colour (Istria's); ram: horns curled round the ear (the Faroes'); fleece: the coat in locks"],
  ["stag", "passant stag", "a stag: slim, hooved (the claws' colour), antlered -- tines n a side (Åland's)"],
  ["palmate", "passant stag palmate", "a moose's antlers: each beam widening into a flat palm, short points along its top (Michigan's moose)"],
  ["knobs", "springing goat knobs", "a goat's horns knobbed along their front edge, in their colour -- the ibex's, seen in silhouette (Graubünden's)"],
  ["tineback K", "passant stag tineback 1", "the antlers' tines curving back along the beam, K how far (Lublin's)"],
  ["antlerk K", "passant stag antlerk 0.7", "the antlers K times as big"],
  ["facelen K", "springing horse facelen 0.7", "a horse's face, forward of the brow, K as long (short-headed, Lower Saxony's steed)"],
  ["hornup D", "salient ram hornk 2.4 hornup 70", "a ram's horns turned D degrees up and back about their root -- standing off the poll, curling above and behind the head (Schaffhausen's)"],
  ["hornspiral T", "salient ram hornspiral 1.6", "a ram's horn wound as T turns of a tightening spiral (Schaffhausen's)"],
  ["hoofk K", "salient ram hoofk 0.6", "the hooves K times as big (a slim-legged ram's, Schaffhausen's)"],
  ["antlerspread D", "rampant stag antlerup 20 antlerspread 40", "the far antler turned D degrees further up than the near, the pair opening into a V (Michigan's elk)"],
  ["antlerup D", "rampant stag antlerup 40", "each antler turned D degrees up about its root (Michigan's elk and moose)"],
  ["lung", "lung tongue", "a Chinese dragon: a scaled serpent with flames on its back, four clawed legs holding pearls, a maned, horned head (Bhutan's Druk, the Qing's)"],
  ["lungw K", "lung tongue lungw 0.75", "lung: the body K times as thick"],
  ["lungs", "lung tongue lungs", "lung: the body in a longer S, arched between the legs, the tail reaching further (Bhutan's)"],
  ["spine", "lung fly nopearls spine 0.93,0.27 0.84,0.36 0.8,0.5 0.72,0.6 0.6,0.6 0.5,0.5 0.4,0.48 0.3,0.58 0.2,0.6 0.1,0.5 0.04,0.36", "lung: the body's path x,y ..., head end first (the Qing's lying long); llegN x,y x,y x,y a leg's shoulder elbow wrist (1, 2 far fore and hind, 3, 4 near), lpawN D its paw's heading, lhead x,y the head's place, lheadk K its size"],
  ["nopearls", "lung nopearls", "lung: the claws open, holding no pearls"],
  ["dog", "statant dog", "a dog, malamute or wolf: sturdy, no mane, pricked ears, a bushy tail curled over its back, padded paws without claws (Yukon's malamute)"],
  ["marten", "erect marten tongue", "a marten, sable or weasel: slim, no mane, a small pointed head, a long bushy tail (Croatia's kuna, Novosibirsk's sables)"],
  ["bib", "stretched marten shut bib", "a marten's pale throat patch under the jaw, in the third colour (Croatia's kuna)"],
  ["bear", "rampant bear tongue", "a bear: no mane, heavy, a stub of a tail, a bear's head (Berlin's, Bern's, Appenzell's)"],
  ["plain", "statant bison plain", "one colour: a bison's hump and poll in the coat's own colour, not darker -- a silhouette (Wyoming's)"],
  ["gape K", "rampant bear gape 1.8", "a bear's mouth opened wider: the jaw dropped K times as far"],
  ["griffin", "rampant griffin winged tongue sword", "an eagle's head, the beak hooked (with winged: a griffin, Livonia's)"],
  ["forked", "rampant forked tongue", "queue fourchée: two tails from the root (Bohemia's)"],
  ["twined", "rampant twined tufts 5 tuftk 1.5", "Bohemia's two tails: twined up into a long loop, crossing at its top, each ending in a great tuft (twined K: its size; tuftk: the tufts')"],
  ["gothic", "gothic twined mane 9 shag 7 slim 0.75", "rampant in the Gothic manner: slim, the legs spread wide (Bohemia's)"],
  ["clawk K", "rampant toes 3 clawk 1.8", "the claws K times as long (León's)"],
  ["talons", "passant dragon talons", "a dragon's feet: a small pad, three long toes splayed forward and one turned back, each tapering to a hooked claw (Wales's); talons K: the toes K as long"],
  ["slim K", "rampant slim 0.7", "the body, neck and legs K as thick"],
  ["shag N", "rampant shag 7", "N locks down the chest's front"],
  ["crossed", "rampant crossed tongue", "the two tails crossed in saltire (Luxembourg's)"],
  ["nowed", "rampant nowed tongue", "the tail knotted"],
  ["down", "statant down", "the tail hanging"],
  ["coward", "passant coward", "the tail between the legs"],
  ["tufts N", "rampant tufts 5 tongue", "the tail's tuft in N locks"],
  ["tailcurl T", "rampant tailcurl 0.5", "a second, shorter branch off the tail T of the way along, curling out to one side and up, tufted (Lviv's); tailcurlside -1: the other side"],
  ["mane N", "rampant mane 0 tongue", "the mane's locks (0: none)"],
  ["sinhala", "passant sinhala tongue mane 11 locklines", "Sri Lanka's head: a tall round skull, a short blunt muzzle with the lip curled up, open jaws, curls at brow and cheek"],
  ["toes N", "rampant toes 3 tongue", "toes a paw (4, or 3)"],
  ["pawk K", "passant tiger pawk 0.6", "the paws K times as large (Primorsky's tiger: small, flat)"],
  ["smooth", "rampant smooth tongue", "no flame-locks at elbows and knees"],
  ["big K", "rampant big 1.6 tongue", "the head K times as big (1.25)"],
  ["sword", "rampant crown sword tongue", "a sword in the raised paw (the Netherlands', Sri Lanka's)"],
  ["ornate", "passant ornate tongue", "the tail a broad leafy scroll rolled forward over the back (Sri Lanka's); ornate K: K as big"],
  ["back", "passant ornate back tongue", "ornate: the scroll as Sri Lanka's is drawn -- forward over the back, rolled up at the front, back along the top as a lobed leaf"],
  ["swordw K", "passant sword kastane swordw 1.4 swordlen 0.8 gilt", "kastane: the blade K times as broad, the guard an oval and the pommel flared -- Sri Lanka's"],
  ["kastane", "passant sword kastane gilt tongue", "sword: Sri Lanka's -- a long blade held high, a knobbed hilt below the paw"],
  ["axe", "rampant crown axe tongue", "a Norwegian axe (axe K: its haft K times as long)"],
  ["arrows N", "rampant crown sword arrows 7 tongue", "a sheaf of n arrows in the other forepaw, points up, bound (the Netherlands')"],
  ["sceptre", "rampant sceptre", "a sceptre"],
  ["orb", "sejant orb", "an orb"],
  ["cross", "passant cross crown", "a cross on a staff (Ethiopia's)"],
  ["plain", "rampant plain", "no outline: a silhouette"],
  ["fly", "rampant fly tongue", "facing the fly"],
];
const EAGLE_WORDS = [
  ["up", "up tongue", "the wings raised (the default)"],
  ["out", "out tongue", "the wings spread level"],
  ["down", "down tongue", "the wings lowered"],
  ["sclean K", "up heads 2 sceptre orb regalia 1 sclean 0.3", "regalia: the sceptre's lean, K across for its height (0.17; more: further out from the body, 0: upright)"],
  ["heads N", "up heads 2 tongue", "two heads (the Byzantine, Russian, Albanian eagle)"],
  ["crown", "up crown tongue", "the head crowned"],
  ["crowns", "up heads 2 crowns tongue", "each head crowned"],
  ["nimbus", "up heads 2 nimbus", "haloed (the Holy Roman Empire's)"],
  ["tongue", "up tongue", "the tongue out"],
  ["open", "up open", "the beak open"],
  ["bald", "out bald", "a white head (the American eagle)"],
  ["regardant", "up regardant tongue", "looking back"],
  ["headtilt N", "up heads 2 headtilt 12 tongue", "each head turned N degrees about its middle, the beak raised (minus: lowered) -- Montenegro's"],
  ["checky K", "up checky 0.06", "the body chequered, squares K wide, in the third colour (Moravia's)"],
  ["feettongue", "up legs 40 claws tongue feettongue", "the legs and claws in the tongue's colour (Silesia's red)"],
  ["moon K", "up moon 0.32 moony -0.36", "Silesia's crescent: across breast and wings, K wide, its horns ending in trefoils, a cross on its middle (moony: its height; moonk: the trefoils' size)"],
  ["moongilt", "up moon 0.32 moongilt nocross", "moon: in the gilt colour; nocross: without the cross (Greater Poland's band)"],
  ["massover", "up comb sabre massover mass 0.1,-0.1 0.3,-0.4 0.45,-0.2 roots 0.4,-0.2 0.2,-0.2 ends 0.45,0.3 0.2,0.2", "drawn wing: the mass laid over the quills roots, the first-given set (the coverts) over the mass -- the feathers hang from under the arch (Romania)"],
  ["moonunder", "up moon 0.32 moongilt nocross moonunder", "moon: over the wings but under the breast, so each half runs from the shoulder along its wing (Greater Poland's band)"],
  ["moonplain", "up moon 0.32 moonplain", "moon: the horns plain, without trefoils (Lower Silesia's)"],
  ["crescent", "up crescent tongue", "a crescent across the breast and wings (Silesia's)"],
  ["scales", "up scales tongue", "the breast feathered in scales"],
  ["collar", "up fan bald collar", "a white ruff round the neck's base (the condor's: Ecuador's)"],
  ["caruncle", "up fan bald collar caruncle", "the condor's comb, red and lobed along the crown (Ecuador's, Bolivia's)"],
  ["side", "side feathers 10 tongue claws", "in profile, standing, its wings raised behind it (a supporter)"],
  ["pitch K", "side feathers 12 pitch 35 club whisk", "side: the body, wings and head turned K degrees forward about the hips -- a swoop; the feet and what they hold stay level"],
  ["stoop K", "side feathers 12 stoop 0.6 grip claws", "side: the neck bent forward and down, the head lowered, K of the way (Mexico's); grip: the near foot raised forward"],
  ["tones", "side feathers 12 tones claws", "side: the plumage layered -- the quills dark and light by turns, the coverts in bands, the light one in the fourth colour (Mexico's)"],
  ["claws", "up claws tongue", "armed: the talons in their colour"],
  ["fan", "up fan tongue", "the wing feathers fanned"],
  ["round", "up round tongue", "the wings rounded"],
  ["comb", "up comb curl feathers 7 drop 0.36 broad 1.5", "the wing out level, then up; its quills hung straight down side by side (the Bundesadler's)"],
  ["curl", "up comb curl tongue", "the wing's tip hooked over"],
  ["drop N", "up comb drop 0.4", "how low the comb's quills hang"],
  ["spikes", "up heads 2 spikes feathers 7 necks 0.1", "the wing square: level along the top, its feathers straight out to one upright line, each end turned down there (the Albanian eagle's)"],
  ["necks N", "up heads 2 necks 0.16", "two heads that far apart, the necks diverging"],
  ["broad N", "up broad 1.5 tongue", "the body that much wider"],
  ["long N", "up long 1.3 tongue", "the tail's feathers that much longer"],
  ["strips", "up strips tongue", "the wings in strips of feathers"],
  ["rows N", "up rows 3 tongue", "rows of feathers a wing"],
  ["feathers N", "up feathers 5 tongue", "the long feathers a wing"],
  ["frondw K", "up fronds 5 frondw 1.8", "fronds: the feathers K times as broad"],
  ["fronds N", "up fan span -90,50 feathers 11 sharp fronds 5", "the tail a column parting into n feathers, each curving out, curled up at its tip (Brandenburg's)"],
  ["tail N", "up tail 9 tongue", "the tail's feathers"],
  ["trefoil", "up trefoil tongue", "the tail a trefoil"],
  ["pointed", "up pointed tongue", "the tail pointed"],
  ["spine", "up spikes feathers 7 tail 7 spine", "the tail a middle feather with a pointed end, pairs of feathers slanting off it (the Albanian eagle's)"],
  ["blunt", "up heads 2 spikes blunt bend 0.2 feathers 7 necks 0.1", "spikes: each feather's end rounded, the feather square to its own curve"],
  ["droop K", "up spikes feathers 7 tail 7 spine droop 0.3 bend 0.2", "spine: the side feathers' slope down (0.95; 0: level)"],
  ["splay", "up legs 48 ankle 92 splay hind 1", "the front toes spread evenly round the shank's way"],
  ["under N", "up spikes blunt feathers 7 under 2 bend 0.2", "spikes: short feathers out of the body's side below the wing, pointing up and out (the Albanian's two)"],
  ["root N", "up spikes blunt feathers 7 tail 7 spine root 0.27 bend 0.2", "spine with blunt: where the side feathers fan out of the stem, all from there (0.19)"],
  ["tilt N", "up legs 30 ankle 88 splay 0.65 tilt 10 toe 0.11 balls", "splay: the toes' fan turned that many degrees down"],
  ["hindto N", "up hind 1 hindto 150 balls", "the hind toe's angle from the shank's way (162)"],
  ["hipsx N", "up hipsx 0.12 legs 25", "the legs that far out from the middle (0.06): room between thigh and tail"],
  ["thighw K", "up thighw 0.6 legs 30", "the thighs that much as wide"],
  ["pinch K", "up legs 30 thighw 1 pinch 0.35", "the thigh square-ended, its sides hollowed in by that share (0.3)"],
  ["flat K", "up flat 0.75 tongue", "the head that much as high: long and low"],
  ["clubbed", "up heads 2 spikes blunt clubbed bend 0.2 feathers 7 necks 0.1", "blunt feathers thin at the root, broad at the end"],
  ["tailbend K", "up spikes blunt feathers 7 tail 7 spine tailbend -0.3", "the tail's own bend (as bend; minus: arched, the ends hooked down)"],
  ["stem N", "up spikes blunt feathers 7 tail 7 spine stem 0.035", "spine with blunt: the column's half width (0.05)"],
  ["kite N", "up spikes blunt feathers 7 tail 7 spine kite 0.1", "spine with blunt: the tail's body one long diamond, that half wide at its widest, low down"],
  ["kitey K", "up spikes blunt feathers 7 tail 7 spine kitey 0.3", "spine with blunt: where the tail's diamond is widest, that share of the way down (0.42)"],
  ["endw N", "up spikes blunt feathers 7 tail 7 spine endw 0.1", "spine with blunt: the end feather, a second diamond under the tail's, that half wide"],
  ["tailw K", "up spikes blunt feathers 7 tail 7 spine tailw 0.7", "the tail's side feathers that much as broad"],
  ["tailstep N", "up spikes blunt feathers 7 tail 7 spine tailstep 0.06", "spine with blunt: the side feathers that far apart down the tail"],
  ["endl N", "up spikes blunt feathers 7 tail 7 spine endl 0.1", "spine with blunt: the end diamond that long (0.13)"],
  ["wedge", "up comb wedge head 1.5", "the head angular: a flat crown, the nape a point jutting back (the Bundesadler's)"],
  ["veye", "up comb wedge veye head 1.5", "the eye a small white V"],
  ["neckb N", "up comb neck 0.1 neckw 0.16 neckb 0.3", "the neck that wide where it meets the body (0.12)"],
  ["toew K", "up legs 40 toew 1.8 hooked claws", "the toes that much as thick"],
  ["hooked", "up legs 40 toew 1.6 hooked claws", "the claws hooks (without balls' pads)"],
  ["curls N", "up fan span -50,60 tail 7 curls 9 fan 90 long 1.3", "the tail n feathers fanned down, each rolled over at its end, a shorter row over them (Austria's)"],
  ["beard N", "up head 1.5 beard 4", "curled feathers down the front of the neck, under the beak"],
  ["span lo,hi", "up fan span -50,60 flen 0.4 feathers 10", "fan: the feathers from lo to hi degrees above level, outward; flen: their length"],
  ["sharp", "up fan span -50,60 feathers 10 sharp", "pointed feather ends"],
  ["ragged", "up fan span -50,60 feathers 10 sharp ragged", "each feather split, barbs off its edge (Austria's)"],
  ["grip K", "up legs 50 ankle 82 shank 0.2 grip 1.2 sickle hammer tools 1.3", "the feet fists round upright handles (the held things upright in them; tools k: those that much larger)"],
  ["chains N", "up legs 50 ankle 82 shank 0.2 grip chains 7", "broken chains of n links hanging from the ankles"],
  ["tiers N", "up comb sabre feathers 9 tiers 2 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "drawn wings: rows of feathers, each shorter one over the last"],
  ["sabre", "up comb sabre ragged lines feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "drawn wings: the feathers long, curved and pointed (Austria's); lines: a light shaft down each"],
  ["mane N", "up head 1.3 mane 5", "ragged curled feathers down the back of the neck"],
  ["cuff", "up legs 50 ankle 70 shank 0.2 grip chains 7 cuff", "a band round each wrist, in the chains' colour"],
  ["starang D", "up comb legs 50 thigh 0.2 shank 0.09 ankle 40 star starang 58 toe 0.1 toew 1.6 claws", "star: the toes that many degrees apart (72)"],
  ["leafy", "up comb sabre leafy feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "sabre: the feathers leaf-shaped, narrow at the root, broadest two thirds out"],
  ["hook K", "up comb sabre leafy hook 0.5 feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "sabre: each feather's tip bent down, k radians"],
  ["ruff N", "up comb sabre ruff 7 feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "drawn wings: n small curled coverts down the column"],
  ["leafdown D", "up tail 7 acanthus 3 leafdown 25 lines", "acanthus: the top pair's angle below level, degrees (38)"],
  ["leafsteep D", "up tail 7 acanthus 3 leafsteep 50 lines", "acanthus: how much steeper the lowest pair hangs, degrees (40)"],
  ["leafstep K", "up tail 7 acanthus 3 leafstep 0.15 lines", "acanthus: the pairs' spacing down the stem, in leaf lengths (0.3)"],
  ["leaflen K", "up tail 7 acanthus 3 leaflen 1.6 lines", "acanthus: the top pair's length, in tail lengths (1.15)"],
  ["lbend K", "up tail 7 acanthus 3 lbend 1.2 lines", "acanthus: how far each leaf turns outward before its volute, radians (0.9)"],
  ["vol K", "up tail 7 acanthus 3 vol 1.8 lines", "acanthus: the volutes' size (1)"],
  ["sleaf K", "up tail 7 acanthus 3 sleaf 0.65 lines", "acanthus: how much of each leaf runs before it rolls into its volute (0.5)"],
  ["acanthus N", "up tail 7 acanthus 3 long 1.6 lines", "the tail a stem with n pairs of acanthus leaves -- broad, scrolled up and outward at their ends, lobed -- and a flame leaf at its foot (Austria's)"],
  ["toesbody", "up claws toesbody", "the shanks and toes in the body's colour, the claws in the tongue's (Poland's)"],
  ["inklines", "up comb sabre lines inklines feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "lines: in the outline's colour, not light (a white eagle's)"],
  ["lineW N", "up comb sabre lines lineW 0.01 feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "lines: their width (0.006)"],
  ["roundtip", "up comb sabre roundtip feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "sabre: the feathers even, their ends rounded (Serbia's)"],
  ["arm x,y ...", "up comb sabre feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26 arm 0.05,0.0 0.15,-0.05 0.23,-0.2 armw 0.08", "drawn wings: the wing's bone over the feathers' roots, shoulder to wrist (right wing, mirrored)"],
  ["armw N", "up comb sabre feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26 arm 0.05,0.0 0.15,-0.05 0.23,-0.2 armw 0.12", "arm: its width (0.07)"],
  ["knot K", "up comb sabre feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26 arm 0.05,0.0 0.15,-0.05 0.23,-0.2 knot 1.2", "arm: a four-pointed star on the wrist, k its size (Poland's)"],
  ["gape K", "up gape 0.45 tongue", "the beak long and agape: the upper mandible hooked at its tip, the lower hinged at the gape and dropped K radians, the tongue between them, its tip rolled up (Geneva's)"],
  ["deep", "up deep crown", "the beak short and deep, hooked sharply down (Poland's)"],
  ["brow", "up brow crown", "a frowning ridge over the eye"],
  ["crown5 K", "up crown crown5 1.3", "the crown a royal one of five points on a band, k its size (Poland's)"],
  ["trousers N", "up trousers 4 legs 55 thigh 0.24", "the thigh a stack of n pointed feathers down the leg (Poland's)"],
  ["scalek K", "up scales 6 scalek 1.4", "scales: their size"],
  ["scaley N", "up scales 6 scaley -0.2", "scales: the top row's height (-0.1)"],
  ["outlined", "up comb sabre roundtip outlined feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "sabre: each feather edged in the outline's colour, over those under it"],
  ["flamewave K", "up tail 7 acanthus 3 flamewave 0", "acanthus: the foot leaf's waving (1; 0 straight)"],
  ["flame K", "up tail 7 acanthus 3 flame 0.5", "acanthus: the foot leaf that much as long"],
  ["scalew N", "up scales 6 scalew 0.13", "scales: the rows that wide each side of the middle"],
  ["tailrows N", "up tail 9 fan 50 tailout tailrows 3", "fan tail: in n layers, each over the one under it shorter"],
  ["tailout", "up tail 9 fan 50 tailout", "fan tail: each feather outlined, the middle ones over the outer"],
  ["tailw2 K", "up tail 9 fan 50 tailout tailw2 0.7", "fan tail: the feathers that much as wide"],
  ["tailpoint K", "up tail 9 fan 50 tailout tailpoint 0.4", "fan tail: each feather longer toward the middle, by K at most -- the fan pointed"],
  ["roundk K", "up comb sabre roundtip roundk 0.5 feathers 9 mass 0.07,0.06 0.12,-0.25 0.22,-0.38 0.27,-0.33 0.2,0.06 roots 0.23,-0.33 0.16,0.04 ends 0.4,-0.36 0.5,0.05 0.42,0.26", "roundtip: the share of each feather rounded at its end (0.2); roundk2, roundk3...: per feather set"],
  ["tuft K", "up trousers 4 tuft 0.8 legs 55 thigh 0.24", "trousers: the tufts that long (0.55)"],
  ["regalia K", "up sceptre orb regalia 1.2", "the sceptre long and knobbed with a cross, slanting out; the orb a banded sphere in the fourth colour with a cross; k their size (Montenegro's)"],
  ["star", "up comb legs 50 thigh 0.2 shank 0.09 ankle 40 star toe 0.1 toew 1.6 claws", "the feet stars: four toes spread evenly, the shank the fifth arm, each claw bent square (the Bundesadler's)"],
  ["tailtop N", "up tail 7 curls 7 tailtop 0.15", "curls: where the tail's leaves start, down the body (0.06)"],
  ["roll K", "up tail 7 curls 7 roll 1", "curls: how far the leaves' tips curl, in half turns (0.55)"],
  ["currows N", "up tail 7 curls 7 currows 1", "curls: that many rows of tail feathers (2)"],
  ["head K", "up comb head 1.5", "the head (beak, tongue, eye) that much larger"],
  ["torso x,y ...", "up comb torso 0,-0.3 0.1,-0.25 0.1,-0.05 0.07,0.2 0.05,0.35", "the body's outline, its right half top to bottom (mirrored)"],
  ["tailshape x,y ...", "up comb tailshape 0,0.08 0.05,0.1 0.05,0.2 0.2,0.26 0.3,0.4 0.3,0.4 0.15,0.4 0.04,0.42 0,0.5", "the tail's outline, its right half top to bottom (mirrored); a point given twice: a sharp corner (Moravia's, Silesia's)"],
  ["flare N", "up comb tail 3 flare 0.16 stem 0.06", "the tail a column down from the body, then a short fan, that half wide, ending in as many points as the tail's feathers"],
  ["mass x,y ...", "up comb feathers 5 mass 0.08,-0.06 0.1,-0.24 0.3,-0.29 0.37,-0.4 0.25,-0.45 0.3,-0.53 0.45,-0.49 0.47,-0.18 0.2,-0.11 roots 0.44,-0.21 0.15,-0.11 ends 0.44,0.4 0.15,0.16", "comb, drawn: the wing's outline (right wing, eagle units, y down); with roots and ends (the feathers' roots and ends, outermost first) the feathers hang between"],
  ["fw N", "up heads 2 spikes blunt fw 0.035 feathers 7 necks 0.1", "spikes: the feathers' width (0.05)"],
  ["toe N", "up legs 48 ankle 92 splay toe 0.11 balls", "the toes' length (0.075)"],
  ["balls", "up claws toe 0.1 balls", "a round pad at each toe's end, the claw out of it"],
  ["smooth", "up smooth claws", "no feather tips over the knees"],
  ["hind K", "up hind 1 claws", "the hind toe that long of a front toe's (0.77): 1, as big (the Albanian's)"],
  ["pale K", "up comb sabre mass 0.1,-0.1 0.3,-0.4 0.4,-0.1 roots 0.2,-0.2 0.3,-0.1 ends 0.4,-0.4 0.5,-0.1 pale 0.6", "a drawn wing: its flight feathers -- every row but the coverts on top -- that share of the way to a pale buff (two-tone)"],
  ["wingk K", "up comb sabre mass 0.1,-0.1 0.3,-0.4 0.4,-0.1 roots 0.2,-0.2 0.3,-0.1 ends 0.4,-0.4 0.5,-0.1 wingk 0.8", "a drawn wing K as large about the shoulder, its quills' widths too"],
  ["wingrot K", "up comb sabre mass 0.1,-0.1 0.3,-0.4 0.4,-0.1 roots 0.2,-0.2 0.3,-0.1 ends 0.4,-0.4 0.5,-0.1 wingrot 30", "a drawn wing turned K degrees about the shoulder, down and out -- one wing's feathers raised or level"],
  ["patch K", "up fan sharp feathers 16 lift 80 patch 0.3", "the innermost K share of a wing's quills in the third colour (the piping shrike's white)"],
  ["shoulder K", "up fan shoulder 0.4", "the coverts on the first K of the wing's bone (by the body) in the third colour: a pale shoulder (the piping shrike's)"],
  ["bars", "up tail 11 fan 80 tailout bars", "every other tail feather in the third colour (a barred tail)"],
  ["bow K", "out bald bow 0.6", "the head lowered toward the breast and turned aside, K of the way (Iowa's, holding the streamer)"],
  ["neck N", "up heads 2 neck 0.06 curve 0.25 necks 0.12", "the necks that much longer"],
  ["curve K", "up heads 2 curve 0.3 necks 0.12", "the necks bowed out (minus: in), that share of their length"],
  ["dot", "up dot tongue", "the eye a plain round, no pupil, in the colour of what it holds (Albania's)"],
  ["noeye", "up noeye tongue", "no eye drawn"],
  ["hooks", "up heads 2 spikes hooks feathers 7 necks 0.1", "spikes: each feather's end turned down at the outer line (without: cut square)"],
  ["crest N", "up crest 3 tongue", "small pointed feathers out of the back of the head"],
  ["ankle N", "up legs 20 ankle 80 thigh 0.2 shank 0.12", "the shank's angle out from straight down (40): the toes turn with it"],
  ["mural", "up crown mural tongue", "the crown a mural crown: a wall and three towers (Austria's)"],
  ["sickle", "up sickle hammer", "a sickle in one foot (the hammer: in the other) -- Austria's"],
  ["hammer", "up hammer", "a hammer"],
  ["chains", "up chains claws", "broken chains hanging from the ankles, in the leaves' colour (Austria's)"],
  ["fess", "up fess tongue", "on the breast a shield red, a white band across (Austria's)"],
  ["bend K", "up spikes feathers 7 tail 7 spine bend 0.12", "every feather, of the wings and the tail, curved: sagging that share of its length, its end lifted up"],
  ["thigh N", "up thigh 0.24 shank 0.14", "the legs' lengths: the thigh (0.16) and the shank (0.09), in the eagle's own units"],
  ["hips N", "up hips 0.12 legs 60", "where the legs leave the body, down from its middle (0.07)"],
  ["inner, outer", "up spikes feathers 7 inner 0.2,-0.28 0.16,0.04 outer 0.5,-0.3 0.5,0 0.42,0.3", "the curves the feathers run between, top to bottom, x,y in the eagle's own units (the right wing's, mirrored): how long each is"],
  ["olive", "out olive arrows 3", "an olive branch in a claw"],
  ["arrows N", "out arrows 3", "arrows in a claw"],
  ["shieldk K", "up us shieldk 1.4", "the shield on the breast (shield, us, fess) K times as large"],
  ["olive N", "up olive 13 olives 13 olivek 1.6 oliveup 60", "an olive branch in the claw, N leaves by turns either side; olives N its berries (3); olivek K its length; oliveup D how steeply it rises (25)"],
  ["sword", "up heads 2 sword orb crowns", "a sword"],
  ["sceptre", "up heads 2 sceptre orb crowns", "a sceptre"],
  ["orb", "up heads 2 orb crowns", "an orb"],
  ["shield", "up shield tongue", "a shield on the breast"],
  ["plain", "up plain", "no outline"],
  ["fly", "up fly tongue", "facing the fly"],
];
const CROWN_WORDS = [
  ["royal", "royal", "a king's crown: arches 3, cap, orb and cross, crosses and fleurs, jewels, pearls, ermine"],
  ["arches N", "fleurs cap orb arches 3", "the half-arches seen over the cap: 3 (the sides and the front), 5 (two between)"],
  ["high K", "royal high 1.5", "the arches K times as high (0.8: lower, as Serbia's)"],
  ["dip", "royal dip", "the arches sag where they meet (St Edward's), else round"],
  ["pearls", "fleurs arches 3 pearls", "pearls along the arches; alone, pearls on stalks as the ornament"],
  ["fleurs", "fleurs", "fleurs-de-lis on the band"],
  ["crosses", "crosses", "crosses pattée on the band; with fleurs, in turn from the middle out"],
  ["leaves", "leaves", "strawberry leaves on the band"],
  ["trio", "leaves trio n 5", "a marquess's crown: strawberry leaves by turns with short points of three pearls (Ceuta's)"],
  ["points", "points", "plain points on the band (a coronet)"],
  ["bare", "points bare", "the points without their pearls (Sarawak's)"],
  ["towers", "towers", "towers on the band: a mural crown"],
  ["arcs", "arcs", "round-topped plates on the band"],
  ["gables", "gables", "gabled plates on the band"],
  ["n N", "fleurs n 9", "how many ornaments are seen (5)"],
  ["orn K", "fleurs orn 1.6", "the ornaments K times as tall"],
  ["band K", "fleurs band 1.8", "the band K times as tall"],
  ["flat", "fleurs flat", "the band straight, seen square on"],
  ["cap", "arches 3 cap", "the velvet cap under the arches (the second colour)"],
  ["orb", "fleurs cap orb", "the orb and cross on top (arches always have one where they meet)"],
  ["jewels", "fleurs jewels", "gems along the band"],
  ["ermine", "fleurs ermine", "the ermine lining below the band (the third colour)"],
  ["beads", "fleurs beads", "pearls along the band's edges"],
  ["panels", "fleurs jewels panels", "enamels on the band between the jewels"],
  ["acanthus", "acanthus n 9 line", "spiky acanthus leaves standing on the band (San Marino's)"],
  ["splay K", "leaves n 5 orn 2 splay 0.6", "each ornament leaning out, K times its bearing: a fanned crown (Mari El's)"],
  ["gems", "leaves orn 2.2 ornw 1.5 gems", "a coloured stone set in each ornament, red and green by turns (Ivanovo's)"],
  ["stones", "arcs stones", "a gem on a stalk over each ornament"],
  ["enamel", "arcs gables enamel", "the plates' faces coloured"],
  ["pendants", "fleurs arches 3 orb pendants", "chains hanging at the sides"],
  ["bent", "arches 3 cap orb bent", "the cross on top leaning (Hungary's); bent N: N degrees, + to the right"],
  ["ball", "arches 5 studded orb ball", "the arches meeting under a plain ball, no cross on it (Geneva's); ballk K: the ball K times as big"],
  ["budded", "arches 3 cap orb budded", "the cross's arms ending in knobs"],
  ["beadarch K", "arches 3 beadarch 0.75 orb line", "each arch a row of large touching beads of the metal, K their radius in arch widths (Geneva's)"],
  ["studded", "arches 5 acanthus n 9 studded line", "pearls along the arches, none standing on the band (pearls does both)"],
  ["pearl", "arches 5 studded orb pearl line", "the orb a pearl (white), on a heart of the metal"],
  ["cabochons", "acanthus n 9 cabochons line", "the band's stones square-cut, of the metal, with rosettes of four pearls between"],
  ["mitre", "mitre arches 1 jewels fleurs", "the cap in two halves, an arch between (Austria's, Russia's)"],
  ["tiara", "tiara", "the papal tiara: a hive, three crowns round it, orb and cross, lappets"],
  ["lappets 0", "tiara lappets 0", "the tiara without its lappets (drawn on their own, as the Vatican's arms have them)"],
  ["hat", "hat", "the princely hat (Liechtenstein's): a lobed ermine brim, loops, an arch of pearls"],
  ["hatched", "hat hatched", "the hat's loops lined with the metal"],
  ["lozenge", "hat lozenge", "the hat's cross of lozenges"],
  ["banded", "hat banded", "the hat's orb banded"],
  ["fringe 0", "hat fringe 0", "the hat without the fringe at its foot"],
  ["line", "royal line", "every part edged in black, or in the crown's fourth colour (gold red white #c86d1c crown \"... line\")"],
  ["globe", "arches 5 pearls globe line", "the orb in the cap's colour, banded in the metal (Montenegro's)"],
  ["gilt", "arches 5 pearls fleurs jewels gilt line", "the jewels and pearls of the metal (pearls set on the arches), not coloured stones"],
  ["wide K", "arches 5 pearls fleurs wide 1.3", "the arches bulging out past the band, K times as wide at half height"],
  ["thick K", "arches 5 fleurs thick 1.8", "the arches K times as broad"],
  ["plain", "royal plain", "all of the metal: a silhouette, a charge of one colour"],
  ["spanish", "spanish line", "the royal crown of Spain, its own drawing: five pearled arches over a bulging cap, acanthus fleurons on swags, the jewelled band, the orb in the third colour"],
  ["bandgems", "spanish bandgems line", "with spanish: the band's stones blue and red by turns, pearls between (Serbia's)"],
  ["lozenges", "spanish bandgems lozenges line", "with spanish: the band a trellis of lozenges, one round each stone, pearls above and below where they meet (Serbia's)"],
  ["fleurk K", "spanish fleurk 0.7 set line", "with spanish: the fleurons K times as big; set: each one's boss a stone of the orb's colour in a ring of the metal (Serbia's)"],
  ["dropk K", "spanish dropk 1.5 line", "with spanish: the pearls on the rim's points K times as big (Serbia's drops)"],
  ["open", "spanish open line", "with spanish: no cap -- the field shows between the arches (Serbia's)"],
  ["imperial", "spanish imperial line", "with spanish: the cap rising in a mitre's two halves, the arches plain gold, no pearls on them, only the ones lying on the cap from rim to crest (the imperial crown, Spain's dexter pillar)"],
];
function crown(pose, place, metal, capc, lining, lineCol, archCol) {
  const P = {}, toks = String(pose || "").trim().split(/\s+/);
  for (let i = 0; i < toks.length; i++) { const t = toks[i]; if (!t) continue; if (NUM1.test(toks[i + 1] ?? "")) P[t] = num(toks[++i]); else P[t] = true; }
  if (P.royal) { P.arches ??= 3; P.cap ??= true; P.orb ??= true; P.jewels ??= true; P.ermine ??= true; P.pearls ??= true; }
  let kinds = toks.filter((t) => ORN[t]); if (!kinds.length && P.royal) kinds = ["crosses", "fleurs"];
  if (P.plain) { P.cap = P.jewels = P.ermine = false; }
  if (P.studded) P.pearls = true;                                    // (studded: pearls along the arches, no pearl ornaments on the band)
  const o = [], ink = "#161111", dark = darker(metal, 0.45);          // (parts gathered, then the whole fitted to size high)
  const lc = lineCol || ink;                                        // (line: the edges in the fourth colour, else black)
  const fill = (pts, col) => { o.push({ pts, col, w: 0 }); if (P.line) o.push({ pts, col: lc, w: 0.014, ring: true }); };
  const pen = (pts, w, col) => { if (P.line) o.push({ pts, col: lc, w: w + 0.028 }); o.push({ pts, col, w }); };
  const ball = (x, y, r, col) => fill(arc(x, y, r, r, 0, 2 * Math.PI, 20), col);
  const tall = kinds.includes("towers"), R = 0.42, e = P.flat ? 0 : 0.045;                   // (the band: half as wide as the crown, its front e lower)
  const rimY = P.arches ? 0.12 : tall ? 0.02 : 0.0, bandH = (P.ermine ? 0.15 : 0.2) * (P.band ?? 1), top = (th) => [P.flat ? R * 0.86 * th / (Math.PI * 0.42) : R * Math.sin(th), rimY + e * Math.cos(th)];   // (flat: seen square on -- the ornaments evenly spaced)
  const n = Math.max(1, Math.round(P.n ?? 5)), spread = Math.PI * 0.42, ths = Array.from({ length: n }, (_, i) => n === 1 ? 0 : -spread + 2 * spread * i / (n - 1));
  // (the arches: each at its bearing th, from the band up over the crown; dip sags them to their meeting)
  const A = Math.round(P.arches ?? 0), H = rimY + 0.36 * (P.high ?? 1), meet = P.dip ? 0.72 : 1;
  const archPts = (th) => Array.from({ length: 17 }, (_, i) => { const f = i / 16 * Math.PI / 2, h = H * Math.sin(f) * (P.dip ? 1 - 0.3 * Math.pow(f / (Math.PI / 2), 6) : 1);
    return [R * 0.97 * Math.cos(f) * Math.sin(th) * (1 + ((P.wide ?? 1) - 1) * Math.sin(2 * f)), rimY + e * Math.cos(th) * Math.cos(f) - h]; });
  const bearings = A >= 5 ? [-90, -45, 0, 45, 90] : A >= 3 ? [-90, 0, 90] : A >= 2 ? [-90, 90] : A ? [0] : [];
  function orbCross(oy, r) {                                        // (the orb at oy, r round, and its cross; banded: a band round it and up over it)
    if (P.pearl) fill([[0, oy + r * 2.1], [r * 0.9, oy + r * 1.1], [r * 1.05, oy + r * 0.55], [r * 0.5, oy + r * 0.7], [0, oy + r * 0.9], [-r * 0.5, oy + r * 0.7], [-r * 1.05, oy + r * 0.55], [-r * 0.9, oy + r * 1.1]], metal);   // (pearl: a heart under it)
    ball(0, oy, r, P.pearl ? "#f4f1ea" : P.globe ? capc : metal);   // (globe: the orb in the cap's colour, banded in the metal)
    if (P.banded || P.globe) { pen([[-r * 0.96, oy], [r * 0.96, oy]], r * 0.16, metal); pen([[0, oy], [0, oy - r * 0.96]], r * 0.16, metal); }
    if (P.ball) return;                                             // (ball: the arches meeting under a plain ball, no cross -- Geneva's)
    const k = r / 0.065, cy = oy - r;
    const bt = P.bent === true ? -0.45 : (P.bent || 0) * Math.PI / 180, cb = Math.cos(bt), sb = Math.sin(bt);   // (bent: the cross leaning left, Hungary's; bent N: N degrees, + to the right)
    const turn = ([x, y]) => [x * cb - (y - cy) * sb, cy + x * sb + (y - cy) * cb];
    if (P.lozenge) {                                                // (lozenge: the cross of four lozenges round a small one, Liechtenstein's)
      const c = cy - 1.3 * r, d0 = 0.32 * r, hw = 0.5 * r;
      for (const [ux, uy, L] of [[0, -1, 1.9 * r], [1, 0, 1.9 * r], [-1, 0, 1.9 * r], [0, 1, 1.3 * r]]) {
        const at = (a, b) => turn([ux * a - uy * b, c + uy * a + ux * b]);
        fill([at(d0, 0), at((d0 + L) / 2, hw), at(L, 0), at((d0 + L) / 2, -hw)], metal); }
      fill([[0, c - 0.26 * r], [0.26 * r, c], [0, c + 0.26 * r], [-0.26 * r, c]].map(turn), metal); return; }
    const cr = [[-0.022, cy], [0.022, cy], [0.022, cy - 0.04], [0.06, cy - 0.04], [0.06, cy - 0.08], [0.022, cy - 0.08], [0.022, cy - 0.13], [-0.022, cy - 0.13], [-0.022, cy - 0.08], [-0.06, cy - 0.08], [-0.06, cy - 0.04], [-0.022, cy - 0.04]];
    fill(cr.map(([x, y]) => [x * k, cy + (y - cy) * k]).map(turn), metal);
    if (P.budded) for (const q of [[0, cy - 0.14 * k], [-0.066 * k, cy - 0.06 * k], [0.066 * k, cy - 0.06 * k]]) { const [x, y] = turn(q); ball(x, y, 0.026 * k, metal); }
  }
  if (P.tiara) {                                                    // (the tiara: a tall hive, three crowns round it, an orb and cross, two lappets)
    const W = 0.36, base = rimY + 0.2, topY = rimY - 0.78, hw = (t) => W * (1 - 0.3 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 4))), yOf = (t) => base + (topY - base) * t;
    const cross = (x, y, t, b, a, up, dn) => fill([[x - t, y + dn], [x + t, y + dn], [x + t, y + b], [x + a, y + b], [x + a, y - b], [x + t, y - b], [x + t, y - up], [x - t, y - up], [x - t, y - b], [x - a, y - b], [x - a, y + b], [x - t, y + b]], metal);   // (a cross at x,y: the upright t, the bar b half thick, its arms a out, up and dn from the bar's middle -- the lappets' and the top's)
    for (const sx of P.lappets === 0 ? [] : [-1, 1]) { const q = quad([sx * 0.2, base], [sx * 0.24, base + 0.22], [sx * 0.42, base + 0.3], 10); pen(q, 0.08, metal); pen(q, 0.035, capc);   // (the lappets curling out, a cross at each end)
      const [ex, ey] = q[q.length - 1], c = 0.022; cross(ex, ey, c, c, 3 * c, 3 * c, 3 * c); }
    const ts = Array.from({ length: 25 }, (_, i) => i / 24);
    fill([...ts.map((t) => [-hw(t), yOf(t)]), ...ts.slice().reverse().map((t) => [hw(t), yOf(t)])], lining);
    [0.05, 0.38, 0.68].forEach((t, j) => { const y = yOf(t), w = hw(t) * 1.04, bh = (0.07 - j * 0.008) * (P.band ?? 1), oh = (0.11 - j * 0.015) * (P.orn ?? 1), m = 5;   // (orn K, band K: the crowns' ornaments, bands K as tall)
     
      for (let i = 0; i < m; i++) { const x = -w * 0.8 + 1.6 * w * i / (m - 1), sx = Math.max(0.4, Math.cos(Math.asin(Math.min(1, x / w)))) * oh;
        fill((kinds[0] ? ORN[kinds[0]] : ORN.leaves).map(([u, v]) => [x + u * sx, y - bh / 2 + 0.005 + v * oh]), metal); }
      fill([[-w, y - bh / 2], [w, y - bh / 2], [w, y + bh / 2], [-w, y + bh / 2]], metal);
      if (P.jewels) for (let i = 0; i < 3; i++) fill(arc(-w * 0.5 + w * 0.5 * i, y, 0.025, 0.018, 0, 2 * Math.PI, 12), ["#2040a0", "#c8102e", "#1a7a4a"][i]); });
    ball(0, topY - 0.045, 0.055, metal); const cy = topY - 0.09;
    cross(0, cy - 0.0515, 0.018, 0.0165, 0.05, 0.0585, 0.0515);
  } else if (P.hat) {                                              // (the princely hat, Liechtenstein's: units of its width, from its middle)
    const L = (pts) => pts.map(([x, y, c]) => [x / 1000, y / 1000, c]), both = (half) => [...half, ...half.slice(1, -1).reverse().map(([x, y, c]) => [-x, y, c])];
    // (the loops: their insides in the cap's colour, hatched with the metal; the loop's band; pearls round its outside)
    const loop = [[-55, 300], [-200, 300], [-320, 315], [-385, 360], [-405, 430], [-405, 520]].map(([x, y]) => [x / 1000, y / 1000]), lc = curvePts(loop, false, 10);
    const lineY = (x) => { for (let i = 1; i < lc.length; i++) { const [x0, y0] = lc[i - 1], [x1, y1] = lc[i]; if ((x0 - x) * (x1 - x) <= 0) return y0 + (y1 - y0) * ((x - x0) / ((x1 - x0) || 1)); } return 0.52; };
    for (const sx of [-1, 1]) {
      fill([...lc, [-0.43, 0.6], [-0.055, 0.6]].map(([x, y]) => [sx * x, y]), capc);   // (down under the brim: no field between its lobes)
      if (P.hatched) for (let x = -0.08; x > -0.38; x -= 0.032) o.push({ w: 0, col: metal, pts: [[x, lineY(x) + 0.02], [x - 0.015, lineY(x - 0.015) + 0.02], [x - 0.015, 0.52], [x, 0.52]].map(([u, v]) => [sx * u, v]) });   // (no rim: they'd drown in it)
      pen(lc.map(([x, y]) => [sx * x, y]), 0.028, metal);
      const out = curvePts(L([[-45, 262], [-200, 260], [-330, 272], [-410, 320], [-445, 420], [-438, 500]]), false, 20);
      const len = [0]; for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
      for (let j = 0; j < 12; j++) { const g = len[len.length - 1] * j / 11; let i = 1; while (i < out.length - 1 && len[i] < g) i++; ball(sx * out[i][0], out[i][1], 0.02, metal); } }
    // (the middle arch: two bars, pearls between)
    fill(L([[-55, 300], [55, 300], [45, 600], [-45, 600]]), capc);
    for (const sx of [-1, 1]) pen([[sx * 0.055, 0.3], [sx * 0.045, 0.49]], 0.026, metal);
    for (const y of [0.292, 0.33, 0.37, 0.41, 0.45]) ball(0, y, 0.013, metal);
    orbCross(0.215, 0.05);
    // (the brim: five lobes, flaring to points at its sides; ermine tails on it; a fringe at its foot)
    fill(curvePts(L(both([[0, 798, 1], [-350, 798, 1], [-455, 580], [-495, 555, 1], [-440, 530], [-360, 520], [-310, 540], [-285, 570, 1], [-260, 525], [-190, 500], [-120, 525], [-95, 570, 1], [-70, 520], [0, 492]])), true, 8), metal);
    const tail = [[0, 0], [10, 28], [42, 22], [22, 50], [3, 140], [-3, 140], [-22, 50], [-42, 22], [-10, 28]];
    for (const [x, y, rot, k] of [[0, 555, 0, 1], [-200, 572, -0.12, 0.95], [200, 572, 0.12, 0.95], [-370, 605, -0.4, 0.85], [370, 605, 0.4, 0.85]])
      fill(tail.map(([u, v]) => [(x + k * (u * Math.cos(rot) - v * Math.sin(rot))) / 1000, (y + k * (u * Math.sin(rot) + v * Math.cos(rot))) / 1000]), ink);
    if (P.fringe ?? true) { const fr = []; for (let i = 0; i <= 56; i++) { const x = -340 + 680 * i / 56, base = 798 - 32 * (1 - (x / 345) ** 2); fr.push([x / 1000, (i % 2 ? base - 22 : base) / 1000]); }
      fill([...fr, [0.345, 0.798], [-0.345, 0.798]], ink); }
  } else if (P.spanish) {                                          // (the royal crown of Spain: its parts measured on the official arms, units of 550 from its middle)
    spanishCrown(P, o, metal, capc, lining, lc);
  } else {
  if (P.mitre) for (const sx of [-1, 1]) {                         // (a mitre crown: the cap in two halves, the arch between them)
    const a = 0.035, b = R * 0.9, cx = sx * (a + b) / 2;
    fill([...arc(cx, rimY + 0.03, (b - a) / 2, H * 0.86, Math.PI, 2 * Math.PI, 20)], capc); }
  else if (P.cap && A) { const side = archPts(-Math.PI / 2), ck = P.caplow ?? 1; fill([...side, ...side.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x * 0.96, rimY + (y + 0.03 - rimY) * ck]).concat([[R * 0.9, rimY + 0.1], [-R * 0.9, rimY + 0.1]]).slice(0), capc); }
  else if (P.cap) fill([...arc(0, rimY, R * 0.92, 0.3, Math.PI, 2 * Math.PI, 24), [R * 0.9, rimY + 0.06], [-R * 0.9, rimY + 0.06]], capc);
  const aw = 0.05 * (P.thick ?? 1);                                  // (thick K: the arches K times as broad)
  const ac = archCol || metal, pk = P.pearlk ?? 1;                    // (a 5th colour: the arches in it -- Astrakhan's orange; pearlk K: their pearls K times as big; caplow K: the cap K times as high)
  for (const b of bearings) { const th = b * Math.PI / 180, q = archPts(th);
    if (P.beadarch) {                                                // (beadarch K: each arch a row of large beads of the metal, touching, K the bead's radius in arch widths -- Geneva's)
      const cum = [0]; for (let i = 1; i < q.length; i++) cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
      const rb = aw * (P.beadarch === true ? 0.75 : P.beadarch) * (Math.abs(b) === 90 ? 1 : 0.85), n = Math.max(2, Math.round(cum[cum.length - 1] / (rb * 1.9)));
      for (let k = 0; k <= n; k++) { const d = cum[cum.length - 1] * k / n; let i = 1; while (i < q.length - 1 && cum[i] < d) i++;
        const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); ball(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f, rb, ac); }
      continue; }
    if (archCol) pen(q, aw + 0.02, metal); pen(q, aw, ac);
    if (P.pearls && P.gilt) { for (let i = 2; i < 16; i += 2) ball(q[i][0], q[i][1], aw * 0.3, metal); continue; }   // (gilt: pearls of the metal, on the arch)
    if (P.pearls) for (let i = 2; i < 16; i += 2) { const [x, y] = q[i], side = Math.abs(b) === 90;
      const [nx, ny] = side ? (() => { const [x2, y2] = q[i + 1], [x0, y0] = q[i - 1], dx = x2 - x0, dy = y2 - y0, l = Math.hypot(dx, dy); return [dy / l * Math.sign(b), -dx / l * Math.sign(b)]; })() : [0, 0];
      ball(x - nx * 0.045, y - ny * 0.045, (side ? 0.022 : 0.016) * pk, P.plain ? metal : "#f4f1ea"); } }
  const meetY = rimY - H * meet;
  if (P.orb || A) orbCross((A || !P.cap ? meetY : rimY - 0.3) - 0.055 * (P.ballk ?? 1), 0.065 * (P.ballk ?? 1));   // (no arches: the orb sits on the cap's top)
  // (the ornaments, standing on the band; those round the side narrower)
  const oh = (tall ? 0.3 : 0.2) * (P.orn ?? 1);
  ths.forEach((th, i) => { const k = kinds.length ? kinds[Math.abs(Math.round(i - (n - 1) / 2)) % kinds.length] : null; if (!k) return;
    const [bx, by] = top(th), sx = (P.flat ? 1 : Math.max(0.35, Math.cos(th))) * (tall ? 0.9 : 1) * oh * (P.ornw ?? 1);   // (ornw K: the ornaments K times as wide)
    const sa = (P.splay ?? 0) * th, cs = Math.cos(sa), sn = Math.sin(sa);   // (splay K: each ornament leaning out about its foot, K times its bearing -- a fanned crown, Mari El's)
    fill(ORN[k].map(([x, y]) => { const u = x * sx, v = 0.01 + y * oh; return [bx + u * cs - v * sn, by + u * sn + v * cs]; }), metal);
    if (P.enamel && (k === "arcs" || k === "gables")) fill(ORN[k].map(([x, y]) => [bx + x * sx * 0.7, by - 0.01 + y * oh * 0.8]), k === "arcs" ? "#1a7a4a" : "#2040a0");   // (enamel: the plates' coloured faces)
    if (P.gem) fill(arc(bx, by + 0.01 - oh * 0.42, sx * 0.13, oh * 0.17, 0, 2 * Math.PI, 16), P.plain ? metal : "#f4f1ea");   // (gem: a white oval set in each ornament's face -- Astrakhan's)
    if (P.gems) { const gy = by + 0.01 - oh * 0.55, c = ["#c8102e", "#1a7a4a"][Math.abs(Math.round(i - (n - 1) / 2)) % 2];   // (gems: a coloured stone in each, red and green by turns, set in white -- Ivanovo's)
      fill(arc(bx, gy, sx * 0.17, oh * 0.2, 0, 2 * Math.PI, 16), P.plain ? metal : "#f4f1ea"); fill(arc(bx, gy, sx * 0.11, oh * 0.14, 0, 2 * Math.PI, 16), P.plain ? metal : c); }
    if (k === "trio") for (const [u, v] of [[-0.17, 0.55], [0.17, 0.55], [0, 0.8]]) ball(bx + u * sx / (P.ornw ?? 1), by - oh * v, oh * 0.15, P.plain ? metal : "#f4f1ea");
    if ((k === "points" && !P.bare) || k === "pearls") ball(bx, by - oh * (k === "points" ? 0.86 : 0.76), oh * 0.13, P.plain ? metal : "#f4f1ea");
    if (k === "towers") fill([[bx - 0.08 * sx / oh * 0.5, by], [bx + 0.08 * sx / oh * 0.5, by], [bx + 0.08 * sx / oh * 0.5, by - oh * 0.4], [bx - 0.08 * sx / oh * 0.5, by - oh * 0.4]], dark);
    if (P.stones) { const ty = by + 0.01 - oh, c = ["#c8102e", "#2040a0"][Math.abs(Math.round(i - (n - 1) / 2)) % 2];   // (stones: a gem on a stalk over each)
      pen([[bx, ty + 0.01], [bx, ty - 0.035]], 0.01, metal); fill(arc(bx, ty - 0.065, 0.024 * Math.max(0.5, Math.cos(th)), 0.034, 0, 2 * Math.PI, 14), c); } });
  // (the band, its jewels; the lining under it)
  const edge = (y0) => Array.from({ length: 17 }, (_, i) => top(-Math.PI / 2 + Math.PI * i / 16)).map(([x, y]) => [x, y + y0]);
  fill([...edge(0), ...edge(bandH).reverse()], metal);
  if (tall) for (const th of ths.slice(0, -1)) { const [x, y] = top(th + spread / (n - 1)); fill([[x - 0.008, y + 0.03], [x + 0.008, y + 0.03], [x + 0.008, y + bandH - 0.03], [x - 0.008, y + bandH - 0.03]], dark); }
  if (P.panels) ths.slice(0, -1).forEach((th, i) => { const t2 = th + spread / (n - 1), [x, y] = top(t2), w = 0.045 * Math.max(0.35, Math.cos(t2)), h = bandH * 0.3;   // (panels: enamels between)
    fill([[x - w, y + bandH / 2 - h], [x + w, y + bandH / 2 - h], [x + w, y + bandH / 2 + h], [x - w, y + bandH / 2 + h]], ["#c8102e", "#1a7a4a", "#2040a0"][i % 3]); });
  if (P.beads) for (const y0 of [0.014, bandH - 0.014]) for (let i = 1; i < 32; i++) { const [x, y] = top(-Math.PI / 2 + Math.PI * i / 32);   // (beads: pearls along the band's edges)
    const r = 0.0105 * Math.max(0.5, Math.sqrt(Math.abs(Math.cos(-Math.PI / 2 + Math.PI * i / 32)))); o.push({ pts: arc(x, y + y0, r, r, 0, 2 * Math.PI, 12), col: P.plain ? metal : "#f4f1ea", w: 0 }); }   // (beads: pearls along the band's edges)
  if (P.jewels) ths.forEach((th, i) => { const [x, y] = top(th), c = P.gilt ? metal : ["#2040a0", "#1a7a4a", "#c8102e"][Math.abs(Math.round(i - (n - 1) / 2)) % 3], w = 0.038 * Math.max(0.4, Math.cos(th));
    fill(arc(x, y + bandH / 2, w, 0.03, 0, 2 * Math.PI, 16), c); });
  if (P.cabochons) ths.forEach((th, i) => { const [x, y] = top(th), c = Math.max(0.4, Math.cos(th)), yc = y + bandH / 2;   // (cabochons: square-cut stones of the metal, a facet inside, by turns with rosettes of four pearls)
    if (Math.abs(Math.round(i - (n - 1) / 2)) % 2 === 0) { const w = 0.05 * c, h = bandH * 0.24;
      fill([[x - w, yc - h], [x + w, yc - h], [x + w, yc + h], [x - w, yc + h]], metal);
      fill([[x - w * 0.55, yc - h * 0.45], [x + w * 0.55, yc - h * 0.45], [x + w * 0.55, yc + h * 0.45], [x - w * 0.55, yc + h * 0.45]], metal); }
    else { const r = 0.012 * c, d = 0.02; ball(x, yc, r, metal); for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ball(x + u * d * c * 1.3, yc + v * d, r, metal); } });
  if (P.ermine) { const lo = edge(bandH).map(([x, y]) => [x * 0.96, y]); fill([...lo, ...lo.slice().reverse().map(([x, y]) => [x, y + 0.12])], lining);
    for (const th of ths) { const [x, y] = top(th), yy = y + bandH + 0.06;
      fill([[x, yy - 0.02], [x + 0.014, yy + 0.03], [x - 0.014, yy + 0.03]], ink); for (const dx of [-0.016, 0, 0.016]) ball(x + dx, yy - 0.03 + Math.abs(dx) * 0.6, 0.006, ink); } }
  if (P.pendants) for (const sx of [-1, 1]) for (const f of [0.97, 0.84]) {   // (pendants: chains hanging at the sides, each ending in a drop)
    const [x, y] = top(sx * Math.asin(f)), y0 = y + bandH, y1 = y0 + 0.17; pen([[x, y0], [x, y1]], 0.012, metal); fill(arc(x, y1 + 0.02, 0.018, 0.028, 0, 2 * Math.PI, 12), metal); }
  }
  let y0 = Infinity, y1 = -Infinity, x1 = 0;
  for (const q of o) for (const [x, y] of q.pts) { y0 = Math.min(y0, y - q.w / 2); y1 = Math.max(y1, y + q.w / 2); x1 = Math.max(x1, Math.abs(x) + q.w / 2); }
  const k = 1 / (P.spanish ? y1 - y0 : Math.max(y1 - y0, x1 * 2)), my = (y0 + y1) / 2, fit = (pts) => place(pts.map(([x, y]) => [x * k, (y - my) * k]));   // (spanish: wider than high, its height fills the box -- a motif of the crown's own aspect)
  return o.map((q) => q.w === 0 ? { fill: q.col, d: polyD(fit(q.pts)) }
    : { stroke: q.col, width: q.w * k * place.h, d: q.ring ? polyD(fit(q.pts)) : lineD(fit(q.pts)), join: "round", cap: q.ring ? undefined : "round" });
}
// The royal crown of Spain (crown "spanish"): measured on the official arms (the crown's box 720 x 444, its middle at 359),
// every part a shape of its own, the left half mirrored: the cap bulging between five arches (two wide outer bows, two
// inner loops, the front one tapering, all pearled), acanthus fleurons with red bosses on a rim of swags and pearled
// points, the band with its pearls and cabochons, the red lining seen under it, the orb banded under its cross.
// Colours: metal, the cap's, the orb's (else blue); edged in the line colour.
function spanishCrown(P, o, metal, capc, orbc, lc) {
  const S = 550, U = ([x, y]) => [(x - 359) / S * 0.92, y / S], M = ([x, y]) => [718 - x, y], lw = 0.0055, white = "#ffffff";   // (0.92: the flag's drawing is narrower than the arms')
  const fill = (pts, col) => { pts = pts.map(U); o.push({ pts, col, w: 0 }); if (P.line ?? true) o.push({ pts, col: lc, w: lw, ring: true }); };
  const pen = (pts, w, col) => { pts = pts.map(U); if (P.line ?? true) o.push({ pts, col: lc, w: w / S + lw * 2 }); o.push({ pts, col, w: w / S }); };
  const both = (f) => { f((p) => p); f(M); };                       // (a part, then its mirror)
  const ellipse = (x, y, rx, ry, rot = 0) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * Math.PI, u = rx * Math.cos(a), v = ry * Math.sin(a);
    return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });
  const pearl = (x, y, r = 7) => fill(ellipse(x, y, r, r), white);
  // the cap, under all
  const capHalf = P.imperial ? [[112, 352], [70, 318], [62, 292], [64, 250], [74, 236], [100, 220], [130, 210], [165, 207], [195, 200], [225, 160], [255, 128], [290, 112], [325, 118], [345, 150]]   // (imperial: a mitre's two halves)
    : [[112, 352], [70, 318], [62, 292], [64, 250], [74, 236], [100, 220], [130, 210], [165, 207], [195, 210], [225, 205], [250, 196], [280, 187], [310, 181], [340, 178]];
  if (!P.open) fill(curvePts([...capHalf, [359, P.imperial ? 175 : 177], ...capHalf.slice().reverse().map(M)], true, 6), capc);   // (open: no cap, the field seen between the arches -- Serbia's)
  // the outer bows, the pearls round them; the inner loops, theirs; the front arch and its pearls
  const outer = [[76, 276], [60, 250], [54, 224], [57, 200], [69, 181], [95, 160], [132, 147], [170, 143], [196, 147]];
  const outerPearls = [[46, 277], [36, 261], [31, 241], [30, 221], [35, 200], [45, 181], [59, 166], [75, 154], [94, 143], [114, 136], [136, 132], [156, 131], [177, 131], [198, 132]];
  const inner = [[222, 234], [205, 205], [198, 175], [201, 150], [215, 133], [240, 122], [270, 116], [300, 116], [330, 121], [350, 128]];
  const innerPearls = [[214, 119], [232, 109], [252, 103], [273, 99], [294, 99], [315, 103], [336, 110], [188, 150], [184, 170], [183, 190], [189, 208], [200, 224]];
  const groove = (pts) => o.push({ pts: pts.map(U), col: lc, w: lw * 0.55 });   // (an arch's inner line)
  const pk = P.pearlk ?? 1;                                          // (pearlk K: the arches' pearls K times as big -- Serbia's, a row of large pearls)
  const bare = P.imperial;                                          // (imperial: the arches plain gold, no pearls on them -- Charles V's crown)
  if (!bare) both((m) => { for (const p of outerPearls) pearl(...m(p), 7 * pk); const q = curvePts(outer.map(m), false, 6); pen(q, 12, metal); groove(q); });   // (imperial: no outer bows -- its arches lie on the cap, rim to crest)
  both((m) => { if (!bare) for (const p of innerPearls) pearl(...m(p), 7 * pk); const q = curvePts(inner.map(m), false, 6); pen(q, 13, metal); groove(q); });
  const front = [[359, 104], [347, 107], [341, 116], [339, 140], [336, 175], [331, 205], [324, 225], [314, 240]];
  fill(curvePts([...front, ...front.slice(1).reverse().map(M)], true, 6), metal);
  const slot = [[359, 118], [351, 121], [349, 140], [347, 175], [343, 205], [338, 226]];
  o.push({ pts: curvePts([...slot, ...slot.slice(1).reverse().map(M)], true, 6).map(U), col: lc, w: lw * 0.8, ring: true });
  if (!bare) for (const [y, r] of [[131, 5], [150, 6.5], [171, 8.5], [194, 10], [216, 10]]) pearl(359, y, r * Math.min(pk, 1.3));
  // the orb and cross
  pen([[359, 82], [359, 8]], 10, metal); pen([[339, 24], [379, 24]], 11, metal);
  fill(ellipse(359, 80, 26, 26), orbc || "#0047ab");
  const chord = (y) => Math.sqrt(Math.max(0, 26 * 26 - (y - 80) ** 2)), ys = [82, 85, 88, 91, 94];   // (its equator: a band of the disc)
  fill([...ys.map((y) => [359 + chord(y), y]), ...ys.slice().reverse().map((y) => [359 - chord(y), y])], metal);
  pen([[359, 82], [359, 54]], 10, metal);
  // the rim: swags between the fleurons, a pearl on a point where two meet
  const swag = (a, low, b) => { const c = [2 * low[0] - (a[0] + b[0]) / 2, 2 * low[1] - (a[1] + b[1]) / 2]; return quad(a, c, b, 16); };
  const rim = [[[94, 324], [125, 350], [159, 322]], [[159, 322], [190, 338], [220, 287]], [[220, 287], [255, 330], [290, 300]], [[290, 300], [325, 326], [359, 275]]];
  both((m) => { for (const [a, l, b] of rim) pen(swag(m(a), m(l), m(b)), 13, metal); });
  const dk = P.dropk ?? 1;                                            // (dropk K: the pearls on the points K times as big, standing higher -- Serbia's)
  both((m) => { for (const [x, y, r] of [[159, 310, 7.5], [290, 289, 8.5]]) { pen([m([x, y + 10]), m([x, y + 2 - r * (dk - 1)])], 5, metal); fill(ellipse(...m([x, y - r * 1.25 * (dk - 1)]), r * 0.8 * dk, r * 1.25 * dk), white); if (P.line && P.dropk) o.push({ pts: ellipse(...m([x, y - r * 1.25 * (dk - 1)]), r * 0.8 * dk, r * 1.25 * dk).map(U), col: lc, w: lw * 0.6, ring: true }); } });
  // the fleurons: a toothed upright lobe, a toothed leaf each side, a red boss; the two at the sides seen aslant
  const fleuron = (cx, cy, k, lean, m) => {
    const at = ([x, y]) => m([cx + x * k, cy + y * k]);
    // (acanthus: lobes cut to sharp tips (the third number), the side leaves' tips curling up)
    const UP = [[-9, 2], [-19, -12], [-30, -22, 1], [-15, -25], [-13, -42], [0, -66, 1], [13, -42], [15, -25], [30, -22, 1], [19, -12], [9, 2]];
    const SIDE = [[0, -8], [16, -17], [27, -32, 1], [32, -17], [48, -22, 1], [48, -8], [68, -6, 1], [48, 5], [36, 16, 1], [22, 9], [0, 8]];
    const leaf = (pts, sx, rot) => fill(curvePts(pts.map(([x, y, c]) => [sx * (x * Math.cos(rot) - y * Math.sin(rot)), x * Math.sin(rot) + y * Math.cos(rot), c]).map(([x, y, c]) => [...at([x, y]), c]), true, 5), metal);
    leaf(UP, 1, lean * 0.006);
    leaf(SIDE, 1, 0);
    if (lean > -10) leaf(SIDE, -1, 0);
    else leaf(SIDE.map(([x, y, c]) => [x * 0.6, y * 0.8, c]), -1, 0.5);   // (aslant: the near leaf foreshortened, curling back)
    const bx = 13 * k * (lean < -10 ? 0.8 : 1), by = 13 * k * (lean < -10 ? 0.65 : 1), br = lean < -10 ? -0.5 : 0;
    if (P.set) { fill(ellipse(...at([0, 0]), bx * 1.35, by * 1.35, br), metal); o.push({ pts: ellipse(...at([0, 0]), bx * 1.35, by * 1.35, br).map(U), col: lc, w: lw * 0.6, ring: true }); }   // (set: the boss a stone set in a ring of the metal)
    fill(ellipse(...at([0, 0]), bx, by, br), P.set ? (orbc || capc) : capc);
  };
  const fk = P.fleurk ?? 1;                                           // (fleurk K: the fleurons K times as big -- Serbia's small ones)
  both((m) => { fleuron(94, 324, 0.8 * fk, -20, m); fleuron(220, 287, fk, 0, m); });
  fleuron(359, 275, fk, 0, (p) => p);
  // the band: its curve, its pearls and cabochons; the lining under it, hatched, and the lower rim
  const mid = (x) => 360 + 6 * ((x - 359) / 153) ** 2, xs = Array.from({ length: 33 }, (_, i) => 145 + 428 * i / 32);   // (the band only gently curved, its top along the swags' feet -- not a deep lens parted from them)
  const lens = (x) => Math.max(0, 1 - ((x - 359) / 196) ** 2);
  const bk = P.bandk ?? 1, lx = xs.filter((x) => lens(x) > 0), low = (x) => mid(x) + 16 * bk + 38 * lens(x);   // (bandk K: the band K times as deep -- Serbia's)   // (the opening under the band: a lens, closed by the lower rim)
  fill([...lx.map((x) => [x, mid(x) + 16 * bk]), ...lx.slice().reverse().map((x) => [x, low(x)])], capc);
  for (let i = -14; i <= 14; i++) { const x = 359 + 190 * Math.sin(i / 15 * Math.PI / 2), y0 = mid(x) + 16 * bk, y1 = low(x);
    if (y1 - y0 > 4) o.push({ pts: [[x, y0], [x, y1]].map(U), col: lc, w: 1.6 / S }); }
  pen(lx.map((x) => [x, low(x) + 4]), 10, metal);
  const taper = (x) => Math.min(1, (216 - Math.abs(x - 359)) / 34) ** 0.6;   // (its ends drawn to points)
  fill([...xs.map((x) => [x, mid(x) - 4 - 17 * bk * taper(x)]), [579, mid(579) + 2], ...xs.slice().reverse().map((x) => [x, mid(x) + 4 + 19 * bk * taper(x)]), [139, mid(139) + 2]], metal);
  o.push({ pts: xs.slice(2, -2).map((x) => U([x, mid(x) + 4 + 14 * bk * taper(x)])), col: lc, w: lw * 0.8 });
  const sb = P.bandgems;                                             // (bandgems: the band's stones blue and red by turns, pearls between -- Serbia's)
  if (P.lozenges) {                                                  // (lozenges: the band a trellis -- a lozenge round each stone, the lozenges meeting point to point, a pearl above and below each meeting -- Serbia's)
    const cs = sb ? [-178, -94, 0, 94, 178] : [-102, 0, 102], hw = 44, hh = 13 * bk;
    for (const dx of cs) { const x = 359 + dx, y = mid(x) - 1;
      o.push({ pts: [[x - hw, y], [x, y - hh], [x + hw, y], [x, y + hh]].map(U), col: lc, w: lw * 0.7, ring: true }); }
    for (let i = 0; i + 1 < cs.length; i++) { const x = 359 + (cs[i] + cs[i + 1]) / 2, y = mid(x) - 1; pearl(x, y - 10 * bk, 5 * Math.sqrt(bk)); pearl(x, y + 10 * bk, 5 * Math.sqrt(bk)); }
  } else for (const dx of sb ? [-136, -52, 52, 136] : [-153, -52, 52, 153]) pearl(359 + dx, mid(359 + dx) - 1, 7);
  for (const [dx, col, L] of sb ? [[-178, "#0c4076", 22], [-94, "#c8102e", 38], [0, "#0c4076", 30], [94, "#c8102e", 38], [178, "#0c4076", 22]] : [[-102, "#006b3f", 40], [0, "#c8102e", 44], [102, "#006b3f", 40]]) {
    const x = 359 + dx, y = mid(x) - 1, tilt = Math.atan(12 * dx / 153 ** 2);
    const c = Math.cos(tilt), s = Math.sin(tilt), r = 6 * (P.lozenges ? bk : 1), h = Math.max(0, L / 2 - r);   // (a cabochon: a long stone with round ends, along the band)
    fill([...arc(h, 0, r, r, -Math.PI / 2, Math.PI / 2, 8), ...arc(-h, 0, r, r, Math.PI / 2, 1.5 * Math.PI, 8)].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), col); }
}
// ---- shared by the drawing engines (tree, ...): a pose's words -- a word alone (true) or a word and its number --,
// and the parts gathered in the engine's own units ({pts, col, w}: w 0 filled, else a line that wide; ring: closed)
// fitted to the charge's box, the larger of their width and height filling it, centred
function poseWords(pose) {
  const P = {}, toks = String(pose || "").trim().split(/\s+/);
  for (let i = 0; i < toks.length; i++) { const t = toks[i]; if (!t) continue;
    if (NUM1.test(toks[i + 1] ?? "")) P[t] = num(toks[++i]);
    else if (NUM2.test(toks[i + 1] ?? "")) { P[t] = []; while (NUM2.test(toks[i + 1] ?? "")) P[t].push(toks[++i].split(",").map(num)); }   // (a curve: x,y x,y ...)
    else P[t] = true; }
  return P;
}
function fitArt(o, place, keep = false, only = null) {   // (keep: its own proportions in a box not square -- as large as fits, centred; else stretched to the box)   // (only (i): draw only those parts, fitted as the whole -- a slice drawn where it stands in the whole)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const q of o) for (const [x, y] of q.pts) { x0 = Math.min(x0, x - q.w / 2); x1 = Math.max(x1, x + q.w / 2); y0 = Math.min(y0, y - q.w / 2); y1 = Math.max(y1, y + q.w / 2); }
  const s = keep && place.w && place.h ? Math.min(place.w / (x1 - x0), place.h / (y1 - y0)) : 0;
  const kx = s ? s / place.w : 1 / Math.max(x1 - x0, y1 - y0), ky = s ? s / place.h : kx, k = kx;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, fit = (pts) => place(pts.map(([x, y]) => [(x - mx) * kx, (y - my) * ky]));
  const checks = (q) => { let a = Infinity, b = -Infinity, c = Infinity, e = -Infinity; for (const [x, y] of q.pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); }
    const z = q.checks, sq = [];                                       // (a checky part's squares: those of the whole grid over its box, clipped to it)
    for (let i = Math.floor(a / z); i * z < b; i++) for (let j = Math.floor(c / z); j * z < e; j++) if ((i + j) % 2 === 0) sq.push(polyD(fit([[i * z, j * z], [(i + 1) * z, j * z], [(i + 1) * z, (j + 1) * z], [i * z, (j + 1) * z]])));
    return { clip: polyD(fit(q.pts)), ops: sq.length ? [{ fill: q.col, d: sq.join("") }] : [] }; };
  const bars = (q) => { let c = Infinity, e = -Infinity, a = Infinity, b = -Infinity; for (const [x, y] of q.pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); }
    const z = q.bars, sq = [];                                         // (a barry part's bars: those of the whole set of bars over its box, clipped to it)
    for (let j = Math.floor(c / z); j * z < e; j++) if (j % 2 !== 0) sq.push(polyD(fit([[a, j * z], [b, j * z], [b, (j + 1) * z], [a, (j + 1) * z]])));
    return { clip: polyD(fit(q.pts)), ops: sq.length ? [{ fill: q.col, d: sq.join("") }] : [] }; };
  return o.map((q) => q.part ? { part: fit(q.pts), col: q.col, col2: q.col2 } : q.checks ? checks(q) : q.bars ? bars(q) : q.w === 0 ? { fill: q.col, d: polyD(fit(q.pts)) }
    : { stroke: q.col, width: q.w * (s || k * place.h), d: q.ring ? polyD(fit(q.pts)) : lineD(fit(q.pts)), join: "round", cap: q.ring ? undefined : "round" }).filter((_, i) => !only || only(i));
}
// a band along a path of points, w0 wide at its start to w1 at its end (a trunk, a limb, a neck): its outline
function band(path, w0, w1) {
  const L = [], R = [], n = path.length;
  for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -dy / d * w, ny = dx / d * w; L.push([path[i][0] + nx, path[i][1] + ny]); R.push([path[i][0] - nx, path[i][1] - ny]); }
  return [...L, ...R.reverse()];
}
// a quadratic curve a -> b bowed through m, n + 1 points
const quad = (a, m, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]]; });
// a leaf or frond along a spine (points): leaflets cut into both edges, teeth of them a side, w its widest (at
// `belly` of its length); the teeth swept toward the tip. teeth 0: a smooth leaf.
function frond(spine, w, teeth, belly = 0.45, inner = 0.3) {
  const n = spine.length - 1, at = (t) => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), r = f - i, a = spine[i], b = spine[i + 1];
    return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r, b[0] - a[0], b[1] - a[1]]; };
  const prof = (t) => w * (t < belly ? Math.sin(Math.PI / 2 * t / belly) : Math.cos(Math.PI / 2 * (t - belly) / (1 - belly))) ** 0.8;
  const side = (s) => { const out = [], m = teeth ? teeth * 2 : 24;
    for (let j = 0; j <= m; j++) { let t = j / m; const tooth = teeth && j % 2 === 1, k = teeth ? (tooth ? 1 : inner) : 1;
      if (tooth) t = Math.min(1, t + 0.5 / m);
      const [x, y, dx, dy] = at(t), d = Math.hypot(dx, dy) || 1, r = prof(t) * k / 2; out.push([x - dy / d * r * s, y + dx / d * r * s]); }
    return out; };
  return [...side(1), ...side(-1).reverse()];
}
// ---- A TREE of its parts (tree "words": size its height or width, the larger): a trunk, then its leaves. palm: fronds
// fanned from the top, each a drooping spine with leaflets (n fronds, droop, long: their length, rings on the trunk,
// arch K: each frond's middle raised K of its length (0.12; an areca's high arch, its tip curling over); // open N: no frond within N degrees of upright (a coconut's arched crown); fans n: fan leaves instead, n segments spread from a stalk's end -- a palmetto's; fw their width,
// nuts under the crown); pine: tiers of level branches with needles, short at the top (n tiers: Norfolk Island's);
// broad: a crown of round clumps, shaded (n clumps, clump their size, lobes n: each clump lobed, an oak's; boughs n, fruit n: round fruits among them; roots n: the foot flared); cedar: flat layers, tier on
// tier (Lebanon's). line (n: its width): every part edged in the trunk's colour, darkened. trunk: its height (a share), wide: its width, lean: degrees to the fly (- to the hoist), bend: its
// bow; ground: a mound under it. Colours: leaves, trunk, fruit, the leaves' shade.
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };   // (a seeded random: a drawing the same each time)
function tree(pose, place, leaf, wood, fruit, shade) {
  const P = poseWords(pose), o = [], pen = (pts, w, col) => o.push({ pts, col, w });
  const fill = (pts, col) => { o.push({ pts, col, w: 0 }); if (P.line) o.push({ pts, col: darker(wood, 0.6), w: 0.007 * P.line, ring: true }); };
  const kind = P.palm ? "palm" : P.pine ? "pine" : P.cedar ? "cedar" : P.fir ? "fir" : "broad", sh = shade || darker(leaf, 0.72), dw = darker(wood, 0.6);
  const th = P.trunk ?? { palm: 0.66, pine: 0.98, cedar: 0.3, fir: 0.15, broad: 0.42 }[kind], lean = (P.lean ?? 0) * Math.PI / 180;
  const top = [Math.sin(lean) * th, -Math.cos(lean) * th], mid = [top[0] / 2 + (P.bend ?? 0) * th, top[1] / 2];
  const stem = quad([0, 0], mid, top, 20), w0 = P.wide ?? { palm: 0.06, pine: 0.04, cedar: 0.08, fir: 0.1, broad: 0.09 }[kind];
  if (P.ground) fill(arc(0, 0.01, 0.3 * P.ground, 0.06 * P.ground, Math.PI, 2 * Math.PI, 24), sh);
  if (P.roots) for (const sx of [-1, 1]) fill([[sx * w0 * 0.3, -0.12], [sx * w0 * (0.5 + P.roots), 0.005], [sx * w0 * 0.1, -0.01]], wood);   // (roots: the foot flared)
  fill(band(stem, w0, w0 * (kind === "palm" ? 0.65 : kind === "broad" ? 0.55 : 0.2)), wood);
  if (P.rings) for (let i = 1; i <= P.rings; i++) { const j = Math.round(20 * i / (P.rings + 1)), [x, y] = stem[j], w = (w0 - w0 * 0.35 * j / 20) / 2;
    pen(quad([x - w, y - w * 0.2], [x, y + w * 0.5], [x + w, y - w * 0.2], 6), w0 * 0.12, dw); }
  const n = Math.max(1, Math.round(P.n ?? { palm: 9, pine: 7, cedar: 4, fir: 3, broad: 9 }[kind]));
  if (kind === "palm") {                                            // (the fronds, the far ones -- hanging -- first, in the shade)
    const L = P.long ?? 0.5, drop = (P.drop ?? 35) * Math.PI / 180, droop = P.droop ?? 0.45, teeth = Math.round(P.teeth ?? 9);
    const fr = Array.from({ length: n }, (_, i) => -Math.PI / 2 + (n === 1 ? 0 : -1 + 2 * i / (n - 1)) * (Math.PI / 2 + drop));
    if (P.open) { const o = P.open * Math.PI / 180, M = Math.PI / 2 + drop;            // (open N: none within N degrees of upright -- a coconut's crown, its fronds arched out
      for (let i = 0; i < fr.length; i++) { const f = fr[i] + Math.PI / 2, sg = f < 0 || (f === 0 && i % 2) ? -1 : 1; fr[i] = -Math.PI / 2 + sg * (o + Math.abs(f) * (M - o) / M); } }
    fr.sort((a, b) => Math.abs(Math.cos(b)) - Math.abs(Math.cos(a)));
    for (const a of fr) { const tip = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L], h = Math.abs(Math.cos(a));
      const sp = quad(top, [top[0] + Math.cos(a) * L * 0.55, top[1] + Math.sin(a) * L * 0.55 - L * (P.arch ?? 0.12)], [tip[0], tip[1] + droop * L * h], 14);   // (arch K: the frond's middle raised K of its length -- high-arched, curling over: an areca's)
      if (P.pinnate) { const c = h > 0.85 ? sh : leaf; pen(sp, L * 0.03, c);   // (pinnate: the frond a midrib, a leaflet off each side at each of teeth points along it -- shortening to the tip, swept forward and hanging down: a royal palm's)
        for (let j = 1; j <= teeth; j++) { const t = j / (teeth + 1), q = t * (sp.length - 1), i0 = Math.floor(q), f = q - i0, a0 = sp[i0], a1 = sp[Math.min(sp.length - 1, i0 + 1)];
          const p0 = [a0[0] + (a1[0] - a0[0]) * f, a0[1] + (a1[1] - a0[1]) * f], dl = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, d = [(a1[0] - a0[0]) / dl, (a1[1] - a0[1]) / dl], ll = L * (P.fw ?? 0.34) * (1 - 0.55 * t);
          for (const sg of [-1, 1]) { const v = [d[0] * 0.55 - d[1] * sg, d[1] * 0.55 + d[0] * sg + droop * 0.9], vl = Math.hypot(v[0], v[1]), e = [p0[0] + v[0] / vl * ll, p0[1] + v[1] / vl * ll];
            const q = quad(p0, [p0[0] + v[0] / vl * ll * 0.5, p0[1] + v[1] / vl * ll * 0.5 - ll * 0.08], e, 6), hw = ll * (P.blade ?? 0);
            if (!hw) { pen(q, L * 0.03, c); continue; }   // (blade K: each leaflet a blade K of its length wide at its base, tapering to its tip, edged dark -- Haiti's)
            const sd = q.map((pt, k) => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = hw * (1 - k / (q.length - 1)); return [-(b[1] - a[1]) / g * r, (b[0] - a[0]) / g * r]; });
            const bl = [...q.map((pt, k) => [pt[0] + sd[k][0], pt[1] + sd[k][1]]), ...q.slice().reverse().map((pt, k) => [pt[0] - sd[q.length - 1 - k][0], pt[1] - sd[q.length - 1 - k][1]])];
            o.push({ pts: bl, col: c, w: 0 }, { pts: bl, col: darker(leaf, 0.35), w: 0.004 * (P.line ?? 1), ring: true }); } }
        continue; }
      if (!P.fans) { fill(frond(sp, L * (P.fw ?? 0.34), teeth, 0.4, 0.25), h > 0.85 ? sh : leaf); continue; }
      const k = Math.round(P.fans === true ? 9 : P.fans), end = sp[Math.round(P.stalk ?? 6)], ga = Math.atan2(sp[8][1] - sp[4][1], sp[8][0] - sp[4][0]);   // (a fan leaf: a stalk, segments spread from its end)
      pen(sp.slice(0, Math.round(P.stalk ?? 6) + 1), L * 0.05, h > 0.85 ? sh : leaf);
      for (let j = 0; j < k; j++) { const b = ga + (j / (k - 1) - 0.5) * 1.9, sl = L * 0.6 * (0.75 + 0.25 * Math.sin(Math.PI * j / (k - 1))), sg = sl * (P.fw ?? 0.1);
        const tip = [end[0] + Math.cos(b) * sl, end[1] + Math.sin(b) * sl + droop * sl * 0.4 * h], nx = -Math.sin(b) * sg, ny = Math.cos(b) * sg;
        fill([end, [end[0] + Math.cos(b) * sl * 0.5 + nx, end[1] + Math.sin(b) * sl * 0.5 + ny], [tip[0] + nx * 0.4, tip[1] + ny * 0.4], [tip[0] - Math.cos(b) * sl * 0.12, tip[1] - Math.sin(b) * sl * 0.12],
          [tip[0] - nx * 0.4, tip[1] - ny * 0.4], [end[0] + Math.cos(b) * sl * 0.5 - nx, end[1] + Math.sin(b) * sl * 0.5 - ny]], h > 0.85 ? sh : leaf); } }
    if (P.nuts) for (const dx of [-0.035, 0.035, 0]) fill(arc(top[0] + dx, top[1] + 0.045 + (dx ? 0 : 0.03), 0.032, 0.035, 0, 2 * Math.PI, 16), fruit);
  } else if (kind === "pine") {                                     // (branches each side, tier on tier, the lower longer; needles cut in)
    const W = P.span ?? 0.42, b0 = P.base ?? 0.12;
    for (let i = 0; i < n; i++) { const t = i / (n - 1 || 1), [x, y] = stem[Math.round(20 * (b0 + (1 - b0) * (1 - t)) * 0.999)], L = W * (0.25 + 0.75 * t);
      for (const s of [-1, 1]) { const sp = quad([x, y], [x + s * L * 0.5, y - L * 0.08], [x + s * L, y + L * 0.12 * (P.droop ?? 1)], 10);
        fill(frond(sp, (P.fw ?? 0.16) * (0.5 + 0.5 * L / W) * W, Math.round(P.teeth ?? 7), 0.55, 0.45), i % 2 ? sh : leaf); } }
    fill(frond(quad(top, [top[0], top[1] - 0.04], [top[0], top[1] - 0.09], 6), 0.05, 3), leaf);
  } else if (kind === "fir") {                                      // (fir: n solid tiers, each a triangle on a scalloped base, its corners
    const W = P.span ?? 0.5, H = P.high ?? 0.75, step = H / (n + 0.6);     //  drooping -- the lowest widest; a fir on arms)
    for (let i = n - 1; i >= 0; i--) { const yb = top[1] - i * step, half = W * (1 - 0.55 * i / Math.max(1, n - 1)), apex = yb - step * 1.75, pts = [[0, apex]];
      for (const [u, v] of [[0.45, 0.45], [0.8, 0.85], [1, 1.02]]) pts.push([u * half, apex + (yb - apex) * v]);
      const sc = 4; for (let k = 0; k <= 2 * sc; k++) { const u = 1 - k / sc, dip = k % 2 ? step * 0.12 : 0; pts.push([u * half * 0.98, yb - dip - (1 - Math.abs(u)) * step * 0.15]); }
      for (const [u, v] of [[1, 1.02], [0.8, 0.85], [0.45, 0.45]]) pts.push([-u * half, apex + (yb - apex) * v]);
      fill(pts.slice(0, -3).concat(pts.slice(-2)), leaf); }
  } else if (kind === "cedar" && P.ragged) {                       // (ragged: Lebanon's -- tiers overlapping to a point, each an arched top and a
    const W = P.span ?? 0.5, H = P.high ?? 0.62, rnd = rng(7);        //  toothed underside, its ends drooping; flecks in the fruit's colour)
    const tiers = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1 || 1), y = top[1] - t * H, half = W * (1 - 0.8 * t) + 0.05, d = (P.thick ?? 1) * (0.035 + 0.035 * (1 - t));
      const up = [], dn = [], R = half * (P.slope ?? 0.45), h = (u) => (1 - Math.abs(u)) ** 1.4 * R;   // (a chevron band: high in the middle)
      for (let k = 0; k <= 16; k++) { const u = -1 + k / 8; up.push([u * half, y - d * 0.7 * (1 - u * u) - h(u) + u * u * d * 1.2]); }
      for (let k = 24; k >= 0; k--) { const u = -1 + k / 12; dn.push([u * half * (k % 2 ? 0.97 : 1), y + d * (k % 2 ? 0.1 : 0.7) * (0.7 + 0.6 * rnd()) * (1 - u * u) - h(u) + u * u * d * 1.3]); }
      tiers.push({ pts: [...up, ...dn], y, half, d }); }
    fill(band([[0, top[1]], [0, top[1] - H]], w0 * 0.6, w0 * 0.15), wood);
    fill([[0, top[1] - H - 0.1], [0.045, top[1] - H + 0.02], [-0.045, top[1] - H + 0.02]], leaf);
    for (const T of tiers) fill(T.pts, leaf);
    if (fruit) for (const T of tiers) for (let k = 0; k < Math.round(T.half * 14); k++) { const x = (rnd() * 2 - 1) * T.half * 0.75, y = T.y - T.d * (0.2 + 0.6 * rnd());
      fill(arc(x, y, 0.008 + 0.008 * rnd(), 0.005 + 0.004 * rnd(), 0, 2 * Math.PI, 10), fruit); }
  } else if (kind === "cedar") {                                    // (flat layers, wide below, a little lift at their ends)
    const W = P.span ?? 0.5, H = P.high ?? 0.62;
    for (let i = 0; i < n; i++) { const t = i / (n - 1 || 1), y = top[1] - t * H, half = W * (1 - 0.7 * t), d = 0.06 + 0.04 * (1 - t);
      fill([[0, y - d * 1.3], ...quad([0, y - d * 1.3], [half * 0.6, y - d * 0.9], [half, y - d * 1.5], 10).slice(1), ...quad([half, y - d * 1.5], [half * 0.5, y + d * 0.4], [0, y + d * 0.1], 10).slice(1),
        ...quad([0, y + d * 0.1], [-half * 0.5, y + d * 0.4], [-half, y - d * 1.5], 10).slice(1), ...quad([-half, y - d * 1.5], [-half * 0.6, y - d * 0.9], [0, y - d * 1.3], 10).slice(1)], leaf); }
  } else {                                                          // (round clumps filling an oval crown, a golden-angle spiral
    if (P.oak) {                                                    // (oak N: the tree of its limbs -- the trunk forks at its top into N boughs fanned upward, each bough forks
      const nb = Math.round(P.oak === true ? 3 : P.oak), depth = Math.round(P.forks ?? 2), sp = (P.sprig ?? 5), rx = P.span ?? 0.4;   //  again (forks D times, each fork shorter and thinner), each twig ends in a sprig of lobed oak
      const ends = [], limbs = [], S = (P.fan ?? 55) * Math.PI / 180, L0 = rx * (P.reach ?? 0.62);   //  leaves fanned about its way (sprig n); acorns K: that many sprigs with an acorn; the limbs show between the sprigs -- Prince Edward Island's)
      const limb = (p, a, len, w, d) => { const e = [p[0] + Math.sin(a) * len, p[1] - Math.cos(a) * len], m = [(p[0] + e[0]) / 2 - Math.cos(a) * len * 0.08, (p[1] + e[1]) / 2 - Math.sin(a) * len * 0.08];
        limbs.push(band(quad(p, m, e, 10), w, w * 0.62));
        if (d > 0) { const k = (P.split ?? 0.5), ko = k * (P.round ?? 1), out = a < -0.01 ? -1 : a > 0.01 ? 1 : 0;   // (round K: the fork on a limb's outer side split K times wider -- the crown's flanks filled down its sides, an oval, not a dome)
          limb(e, a - (out < 0 ? ko : k), len * 0.66, w * 0.62, d - 1); limb(e, a + (out > 0 ? ko : k), len * 0.66, w * 0.62, d - 1);
          ends.push([m, a + (a < 0 ? -1.1 : 1.1), 0.8]); }   // (a sprig from each limb's middle too, outward: the crown full between the limbs)
        else ends.push([e, a, 1]); };
      for (let j = 0; j < nb; j++) limb(top, nb === 1 ? 0 : -S + 2 * S * j / (nb - 1), L0 * (j === 0 || j === nb - 1 ? 0.9 : 1), w0 * 0.55, depth);
      for (const q of limbs) fill(q, wood);
      const L = (P.leaf ?? 0.075) * rx / 0.4, W = L * 0.48, ink = darker(wood, 0.6);
      const oakLeaf = (e, g, z) => { const q = []; for (let i = 0; i <= 64; i++) { const t = i <= 32 ? i / 32 : (64 - i) / 32, sg = i <= 32 ? 1 : -1, hw = W * z / 2 * oakHalf(t);   // (round lobes, narrow notches between: an oak leaf)
        q.push([e[0] + Math.sin(g) * L * z * t + Math.cos(g) * hw * sg, e[1] - Math.cos(g) * L * z * t + Math.sin(g) * hw * sg]); } return q; };
      ends.forEach(([e, g, z], i) => { for (let j = 0; j < sp; j++) { const gg = g + (j - (sp - 1) / 2) * (2.4 / sp); o.push({ pts: oakLeaf(e, gg, z * (1 - 0.15 * Math.abs(j - (sp - 1) / 2) / sp)), col: leaf, w: 0 }, { pts: oakLeaf(e, gg, z * (1 - 0.15 * Math.abs(j - (sp - 1) / 2) / sp)), col: ink, w: 0.004 * (P.line ?? 1), ring: true }); } });
      const na = Math.round(P.acorns ?? 0);
      for (let i = 0; i < na && ends.length; i++) { const [e, g] = ends[Math.floor((i + 0.5) * ends.length / na)], c = [e[0] + Math.sin(g + 0.5) * L * 0.25, e[1] - Math.cos(g + 0.5) * L * 0.25 + L * 0.2];
        fill(arc(c[0], c[1] + L * 0.18, L * 0.19, L * 0.27, 0, 2 * Math.PI, 14), fruit); fill(arc(c[0], c[1] - L * 0.01, L * 0.22, L * 0.15, Math.PI, 2 * Math.PI, 10), wood); }
      return fitArt(o, place); }
    const rx = P.span ?? 0.4, ry = P.high ?? 0.3, cy = top[1] - ry * 0.7, f = stem[14], cs = [];   //  of them -- each first in the shade,
    const r = (P.clump ?? 0.42) * Math.min(rx, ry) * Math.sqrt(9 / n);                     //  a little lower right, then lit --; boughs under them)
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + 0.6, d = Math.sqrt((i + 0.5) / n); cs.push([Math.cos(a) * (rx - r) * d, cy + Math.sin(a) * (ry - r) * d, r * (1.1 - 0.2 * d)]); }
    const nb = Math.round(P.boughs ?? 2);
    for (let j = 0; j < nb; j++) { const a = -Math.PI / 2 + (nb === 1 ? 0 : -1 + 2 * j / (nb - 1)) * 1.0, t = [Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.55];
      fill(band(quad(f, [f[0] + (t[0] - f[0]) * 0.25, f[1] + (t[1] - f[1]) * 0.6], t, 10), w0 * 0.5, w0 * 0.12), wood); }
    if (P.leafy) { const m = Math.round(P.leafy === true ? 60 : P.leafy), L = (P.leaf ?? 0.11) * Math.sqrt(Math.min(rx, ry) / 0.3), ink = "#1a1a1a", lw = 0.0045, ls = [];   // (leafy n: the crown of n flame-shaped leaves, outlined, an outlined drop inside each, pointing out from its middle -- Lipetsk's)
      for (let i = 0; i < m; i++) { const a = i * 2.39996 + 0.3, d = Math.sqrt((i + 0.5) / m), x = Math.cos(a) * (rx - L * 0.5) * d, y = cy + Math.sin(a) * (ry - L * 0.5) * d;
        const out = Math.atan2(y - cy, x), up = out + Math.atan2(Math.sin(-Math.PI / 2 - out), Math.cos(-Math.PI / 2 - out)) * (y < cy ? 0.3 : 0), ang = (d < 0.2 ? -Math.PI / 2 : up) + Math.sin(i * 7.3) * 0.5; ls.push([x, y, ang, d]); }   // (each turned out from the middle, those above it three tenths of the way up: flames rising)
      ls.sort((p, q) => q[3] - p[3]);   // (the outer ones first, those in the middle over them)
      o.push({ pts: arc(0, cy, rx * 0.62, ry * 0.6, 0, 2 * Math.PI, 40), col: leaf, w: 0 });   // (a ground under them: no gaps)
      ls.forEach(([x, y, ang], i) => { const c = Math.cos(ang), sn = Math.sin(ang), s = i % 2 ? 1 : -1, at = (u, v) => [x + c * u * L - sn * v * s * L * 1.1, y + sn * u * L + c * v * s * L * 1.1];   // (each a flame: round at its foot, its tip drawn out and curled to one side -- alternately left and right)
        const pts = [...curvePts([[-0.5, 0], [-0.42, 0.22], [-0.2, 0.3], [0.04, 0.25], [0.24, 0.15], [0.42, 0.13], [0.6, 0.22]].map(([u, v]) => at(u, v)), false, 5), ...curvePts([[0.6, 0.22], [0.42, 0.04], [0.22, -0.1], [0, -0.22], [-0.22, -0.3], [-0.43, -0.21], [-0.5, 0]].map(([u, v]) => at(u, v)), false, 5)];
        const drop = curvePts([[-0.3, 0], [-0.26, 0.065], [-0.16, 0.075], [-0.02, 0.05], [0.14, 0.08], [-0.01, -0.01], [-0.16, -0.065], [-0.26, -0.065]].map(([u, v]) => at(u, v)), true, 5);   // (inside it a drop, outlined: round by the foot, its point toward the tip, curled with it)
        o.push({ pts, col: leaf, w: 0 }, { pts, col: ink, w: lw, ring: true }, { pts: drop, col: ink, w: lw * 0.7, ring: true }); });
      return fitArt(o, place); }
    cs.sort((p, q) => q[1] - p[1]);
    const lobe = Math.round(P.lobes ?? 0), clump = (x, y, rr) => Array.from({ length: 36 }, (_, i) => { const a = i * Math.PI / 18, k = 1 + (lobe ? 0.16 * Math.cos(lobe * a) : 0);
      return [x + Math.cos(a) * rr * k, y + Math.sin(a) * rr * k]; });
    for (const [x, y, rr] of cs) fill(clump(x + rr * 0.12, y + rr * 0.14, rr), sh);
    for (const [x, y, rr] of cs) fill(clump(x - rr * 0.06, y - rr * 0.08, rr * 0.86), leaf);
    if (P.fruit) for (let i = 0; i < P.fruit; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / P.fruit);
      fill(arc(Math.cos(a) * rx * 0.78 * d, cy + Math.sin(a) * ry * 0.72 * d, 0.028, 0.028, 0, 2 * Math.PI, 12), fruit); }
  }
  return fitArt(o, place);
}
// ---- A COG (cog "words": size across its teeth): a ring with square teeth round it, whole or from A to B degrees
// (clockwise from the top; the ends cut along the radius). n N: teeth on the whole round (12); first A: the first tooth's
// middle (half a step); tooth K: a tooth's width, of a step (0.5); depth K: the teeth's height, of the radius (0.1);
// hole K: the hole's radius, of the radius (0.75); from A to B: only that part of the round (Angola's: from 0 to 222).
function cog(words) {
  const P = poseWords(words), n = Math.max(3, Math.round(P.n ?? 12)), step = 360 / n, rad = Math.PI / 180;
  const a0 = P.from ?? 0, a1 = P.to ?? a0 + 360, whole = a1 - a0 >= 360, first = P.first ?? step / 2, half = step * (P.tooth ?? 0.5) / 2;
  const R = 0.5, r0 = R * (1 - (P.depth ?? 0.1)), ri = R * (P.hole ?? 0.75);
  const at = (a, r) => [Math.sin(a * rad) * r, -Math.cos(a * rad) * r];
  const arcTo = (pts, b0, b1, r) => { const k = Math.max(1, Math.ceil(Math.abs(b1 - b0) / 3)); for (let i = 0; i <= k; i++) pts.push(at(b0 + (b1 - b0) * i / k, r)); };
  const out = [];
  let a = a0;
  const teeth = [];
  for (let c = first - Math.ceil((first - a0) / step) * step; c <= a1 + step; c += step) if (Math.min(a1, c + half) - Math.max(a0, c - half) >= half) teeth.push(c);   // (a sliver of a tooth at an end: none)
  for (const c of teeth) {                                           // (the root between teeth, then the tooth: up, across, down)
    const t0 = Math.max(a0, c - half), t1 = Math.min(a1, c + half);
    if (t0 > a) arcTo(out, a, t0, r0);
    out.push(at(t0, r0)); arcTo(out, t0, t1, R); out.push(at(t1, r0)); a = t1;
  }
  if (a < a1) arcTo(out, a, a1, r0);
  if (whole) return out;                                             // (a whole wheel: its hole is cut by the caller -- not used yet)
  arcTo(out, a1, a0, ri);                                            // (back along the hole's edge)
  return out;
}

// A band along the points c (width W), wound `turns` times round them, A to either side, in stripes cols (the first on its left), edged
// ew in ecol: its stretches, each a polygon with its colour, under: true for the back halves (behind what it is wound round) -- one
// logic for every ribbon twined round a branch, a line's (stripes wind) or a wreath's (wound)
function woundRibbon(c0p, W, A, turns, cols, ecol, ew, dflt) {
  const N = Math.max(1, cols.length), out = [], acc = [0];
  const nrm = (c, i) => { const p0 = c[Math.max(0, i - 1)], p1 = c[Math.min(c.length - 1, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], dd = Math.hypot(dx, dy) || 1; return [-dy / dd, dx / dd]; };
  for (let i = 1; i < c0p.length; i++) acc.push(acc[i - 1] + Math.hypot(c0p[i][0] - c0p[i - 1][0], c0p[i][1] - c0p[i - 1][1]));
  const T = acc[acc.length - 1] || 1, M = Math.max(24, Math.round(T / (W * 0.25))), c = [], front = [];
  for (let k = 0, i = 1; k <= M; k++) { const s0 = T * k / M; while (i < c0p.length - 1 && acc[i] < s0) i++;
    const a = c0p[i - 1], b = c0p[i], f = (s0 - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1), p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const ph = 2 * Math.PI * turns * k / M, dx = b[0] - a[0], dy = b[1] - a[1], dd = Math.hypot(dx, dy) || 1;
    c.push(turns ? [p[0] - dy / dd * A * Math.sin(ph), p[1] + dx / dd * A * Math.sin(ph)] : p); front.push(!turns || Math.cos(ph) >= 0); }
  const ns = c.map((_, i) => nrm(c, i)), off = (i, t) => [c[i][0] + ns[i][0] * t, c[i][1] + ns[i][1] * t];
  const band = (i0, i1, t0, t1) => { const L = [], Rr = []; for (let i = i0; i <= i1; i++) { L.push(off(i, t0)); Rr.push(off(i, t1)); } return [...L, ...Rr.reverse()]; };
  for (let i0 = 0; i0 < M;) { let i1 = i0 + 1; while (i1 < M && front[i1] === front[i0]) i1++;
    const under = !front[i0 + (i1 - i0 >> 1)];
    if (ecol) out.push({ col: ecol, pts: band(i0, i1, -W / 2 - ew, W / 2 + ew), under });
    for (let k = 0; k < N; k++) out.push({ col: cols[k] || dflt, pts: band(i0, i1, -W / 2 + W * k / N, -W / 2 + W * (k + 1) / N + (k < N - 1 ? W * 0.02 : 0)), under });
    i0 = i1; }
  return out;
}
// ---- A WREATH of its parts (wreath "words": size across): two branches up from its foot round a circle, leaves in
// pairs along them, smaller to the tips. laurel, olive (narrow), oak (lobed), palm (long, leaflets cut in) -- two kinds:
// the left branch's, then the right's; n leaves a branch, span (degrees up from the foot, 150), open (the gap at the
// foot, degrees), leaf (its length), wide (its width, of its length), stem (the stem drawn), veins (each leaf's mid-
// rib), berries n (cluster k: k at each; berryk k: each k as big), tie (a ribbon bow at the foot), bare k (the first k of each branch leafless: with
// open below 0, where the stems cross -- each running out off the circle past the middle, an X; splay k, how fast: 0.8), angle d (the leaves' angle off the stem, 30), even (the leaves all one size, not smaller to the tips: Belize's), sprays (n leaves on a twig, the twigs n along the branch: Russia's).
// line: each leaf edged in the stem's colour (Greece's: white leaves drawn in blue). part @name: each leaf that part
// (laurel-leaf, oak-leaf, leaf ...), placed from its stalk to its tip, in the leaves' colour and the fifth (its lines).
// Colours: leaves, their shaded half, stem and veins, tie and berries, the leaves' lines, the right branch's wound ribbon (else the tie's), the berries (else the tie's).
function wreath(pose, place, leaf, shade, stemc, tiec, part, linec, tie2, berryc) {
  const bc = berryc || tiec;   // (the berries their own colour, else the tie's -- El Salvador's red berries, blue bow)
  const P = poseWords(pose), kinds = String(pose || "").split(/\s+/).filter((t) => ["laurel", "olive", "oak", "palm"].includes(t));
  const o = [], fill = (pts, col) => o.push({ pts, col, w: 0 }), pen = (pts, w, col) => o.push({ pts, col, w });
  const n = Math.max(1, Math.round(P.n ?? 9)), span = (P.span ?? 150) * Math.PI / 180, gap = (P.open ?? 20) * Math.PI / 180, R = 0.4;
  const oneLeaf = (kind, x, y, a, L) => {                           // (from its stalk at x,y, pointing a; the far half shaded)
    const W = L * (P.wide ?? { laurel: 0.36, olive: 0.24, oak: 0.5, palm: 0.2 }[kind]), c = Math.cos(a), s = Math.sin(a), m = 14;
    if (part) { const hw = W / 2, r = [-s, c];                         // (part @name: the leaf that part, its box from the stalk to the tip, W wide)
      o.push({ part: true, w: 0, col: leaf, col2: linec || stemc, pts: [[x + c * L - r[0] * hw, y + s * L - r[1] * hw], [x - r[0] * hw, y - r[1] * hw], [x + r[0] * hw, y + r[1] * hw]] }); return; }
    const lobes = kind === "oak" ? 3 : 0, side = (sg) => Array.from({ length: m + 1 }, (_, i) => { const t = i / m;
      let w = W / 2 * Math.sin(Math.PI * Math.min(1, t * 1.08)) ** 0.8; if (lobes) w *= 0.75 + 0.25 * Math.abs(Math.cos(t * Math.PI * lobes));
      if (kind === "palm" && i % 2) w *= 0.4; return [x + c * L * t - s * w * sg, y + s * L * t + c * w * sg]; });
    const a1 = side(1), a2 = side(-1);
    fill([...a1, ...a2.slice().reverse()], leaf); fill([...a2, [x + c * L, y + s * L]], shade);
    if (P.veins) pen([[x, y], [x + c * L * 0.9, y + s * L * 0.9]], L * 0.04, stemc);
    if (P.line) { const q = [...a1, ...a2.slice().reverse()]; pen([...q, q[0]], L * 0.05, stemc); }   // (line: each leaf edged in the stem's colour -- Greece's white leaves)
  };
  for (const sg of [-1, 1]) {                                        // (the left branch, then the right: up from the foot)
    const kind = (sg < 0 ? kinds[0] : kinds[1] ?? kinds[0]) ?? "laurel", L0 = P.leaf ?? 0.17;
    const ang = (t) => Math.PI / 2 - sg * (gap / 2 + (span - gap / 2) * t);   // (the angle round the circle at t from foot to tip)
    const past = (t) => Math.max(0, -(gap / 2 + (span - gap / 2) * t));   // (open below 0: the stretch past the foot's middle, where the stems cross --
    const at = (t) => { const r = R * (1 + (P.splay ?? 0.8) * past(t)); return [r * Math.cos(ang(t)), r * Math.sin(ang(t))]; };   //  there each runs out off the circle, so the two cross as an X, not along one arc; splay k: how fast)
    if (P.stem) pen(Array.from({ length: 25 }, (_, i) => at(i / 24 * 0.97)), 0.012, stemc);
    if (P.sprays) {                                                  // (twigs off the branch, leaves along each)
      const k = Math.round(P.sprays);
      for (let i = 0; i < n; i++) { const t = (i + 0.3) / n, [x, y] = at(t), tan = ang(t) - sg * Math.PI / 2, sc = 1 - 0.35 * t;
        for (let j = 0; j < k; j++) { const u = j / k, px = x + Math.cos(tan) * L0 * 0.9 * u * sc, py = y + Math.sin(tan) * L0 * 0.9 * u * sc;
          for (const side of [-1, 1]) oneLeaf(kind, px, py, tan + side * 0.75, L0 * 0.55 * sc * (1 - 0.3 * u)); }
        oneLeaf(kind, x + Math.cos(tan) * L0 * 0.9 * sc, y + Math.sin(tan) * L0 * 0.9 * sc, tan, L0 * 0.5 * sc); }
    } else for (let i = 0; i < n; i++) {                              // (a pair at each step: one out, one in, along the branch; bare K: the first K of it leafless -- where the stems cross)
      const b0 = P.bare ?? 0, t = b0 + (1 - b0) * (i + 0.5) / n, [x, y] = at(t), tan = ang(t) - sg * Math.PI / 2, L = L0 * (1 - (P.even ? 0 : 0.4) * t), aa = (P.angle ?? 30) * Math.PI / 180;
      oneLeaf(kind, x, y, tan - sg * aa * 1.1, L); oneLeaf(kind, x, y, tan + sg * aa * 0.9, L * 0.92); }   // (angle D: the leaves' angle off the stem)
    if (P.tip ?? true) { const [x, y] = at(1), tan = ang(1) - sg * Math.PI / 2; oneLeaf(kind, x, y, tan, L0 * 0.55); }
    if (P.berries) for (let i = 0; i < P.berries; i++) { const b0 = P.bare ?? 0, t = b0 + (1 - b0) * (i + 0.8) / (P.berries + 0.5), r = R + 0.035 * (i % 2 ? 1 : -1), k = Math.round(P.cluster ?? 1);
      const cx = r * Math.cos(ang(t)), cy = r * Math.sin(ang(t)), rb = 0.016 * (k > 1 ? 0.75 : 1) * (P.berryk ?? 1);   // (cluster K: K berries at each, round a point -- Greece's threes; berryk K: each K as big)
      if (kind === "oak") { const A = ang(t) + (i % 2 ? 0.35 : -0.35), ux = Math.cos(A), uy = Math.sin(A), E = (u, rx, ry) => Array.from({ length: 16 }, (_, q) => { const g = q / 16 * 2 * Math.PI; return [ux * (u + rx * Math.cos(g)) - uy * ry * Math.sin(g), uy * (u + rx * Math.cos(g)) + ux * ry * Math.sin(g)]; }),
          b = [R * Math.cos(ang(t)), R * Math.sin(ang(t))], sh = (pts) => pts.map(([x, y]) => [b[0] + x, b[1] + y]), lc = linec || stemc;   // (oak: an acorn on a stalk out from the stem, the nut along it, the cup at its foot)
        pen(sh([[0, 0], [ux * 0.03, uy * 0.03]]), 0.008, stemc);
        const nut = sh(E(0.062, 0.024, 0.016)), cup = sh(E(0.04, 0.013, 0.019)); fill(nut, bc); if (lc) pen([...nut, nut[0]], 0.004, lc); fill(cup, shade); if (lc) pen([...cup, cup[0]], 0.004, lc);
        continue; }
      for (let j = 0; j < k; j++) { const a = j * 2 * Math.PI / k + ang(t), d = k > 1 ? rb * 1.15 : 0; fill(arc(cx + d * Math.cos(a), cy + d * Math.sin(a), rb, rb, 0, 2 * Math.PI, 10), bc); } }
  }
  if (P.wound) for (const sg of [-1, 1]) {                           // (wound K: the tie's ribbon wound round each branch, K turns from the foot up -- the
    //  shared wound ribbon along the stem, its back halves under the leaves (the right branch's in the last colour, if given) -- Krasnoyarsk's, Bryansk's)
    const ang = (t) => Math.PI / 2 - sg * (gap / 2 + (span - gap / 2) * t), stem = Array.from({ length: 25 }, (_, i) => { const t = 0.04 + 0.9 * i / 24; return [R * Math.cos(ang(t)), R * Math.sin(ang(t))]; });
    const col = sg > 0 && tie2 ? tie2 : tiec;
    for (const b of woundRibbon(stem, 0.05 * (P.woundw ?? 1), 0.04, Math.round(P.wound),   /* (woundw K: the ribbon K as wide) */ [col], darker(col, 0.55), 0.006, col)) { const it = { pts: b.pts, col: b.col, w: 0 }; if (b.under) o.unshift(it); else o.push(it); } }
  if (P.tie) { const k = P.tie === true ? 1 : P.tie, y = R + 0.02 * k;   // (a bow: two loops and two ends; tie K: the bow K as big, still on the stems' foot)
    for (const sg of [-1, 1]) { fill([[0, y], [sg * 0.09 * k, y - 0.05 * k], [sg * 0.11 * k, y + 0.03 * k]], tiec); fill([[sg * 0.01 * k, y + 0.01 * k], [sg * 0.08 * k, y + 0.14 * k], [sg * 0.05 * k, y + 0.15 * k], [0, y + 0.03 * k]], tiec); }
    fill(arc(0, y, 0.025 * k, 0.025 * k, 0, 2 * Math.PI, 10), tiec); }
  return fitArt(o, place);
}
// ---- A HELM above arms (helm "words": size its width or height, the larger): a helmet seen from the front, a torse
// (the twisted wreath) on it, mantling (the cloth cut in leafy scrolls) flowing out and down both sides -- room left
// between for the shield, which goes under it. barred (the visor's bars, else slits), n scrolls a side (4), long (the
// mantling's length, 1), tassels (at its ends), torse 0, mantling 0; flare: short mantling, a winglike leaf and a curl a side. Colours: the helmet, the mantling, its lining (the
// torse twists the two).
function helm(pose, place, steel, cloth, lining) {
  const P = poseWords(pose), o = [], fill = (pts, col) => o.push({ pts, col, w: 0 }), pen = (pts, w, col) => o.push({ pts, col, w });
  const dark = darker(steel, 0.65), n = Math.max(1, Math.round(P.n ?? 4)), L = P.long ?? 1;
  if (P.flare) for (const sg of [-1, 1]) {                          // (flare: short mantling, no stem -- each side a broad leaf of the lining flaring up and out from the
    //  helmet's crown like a wing, curling up at its tip, and under it one of the cloth springing out and curling down and back in by the helmet: South Georgia's)
    const leaf = (x0, y0, ang, len, curl, wd, col, inner, w0 = 0.02) => { const path = Array.from({ length: 16 }, (_, k) => { const u = k / 15, a = ang + curl * u * u;
        return [sg * (x0 + Math.cos(a) * len * u), y0 - Math.sin(a) * len * u]; });   // (w0: its width at the root, wd at the tip)
      fill(band(path, w0, wd), col); fill(band(path.slice(4), Math.min(w0, wd) * 0.3, Math.min(w0, wd) * 0.3), inner);
      const [ex, ey] = path[15], [px, py] = path[13];
      for (const d of [-0.6, 0, 0.6]) { const dx = ex - px, dy = ey - py, c = Math.cos(d), s = Math.sin(d), L = Math.hypot(dx, dy) || 1;
        fill([[ex - dy / L * wd * 0.3, ey + dx / L * wd * 0.3], [ex + (dx * c - dy * s) / L * 0.06, ey + (dx * s + dy * c) / L * 0.06], [ex + dy / L * wd * 0.3, ey - dx / L * wd * 0.3]], col); } };
    leaf(0.08, -0.14, 0.6, 0.42 * L, -0.45, 0.16, lining, cloth, 0.03);   // (the wing: narrow at its root, broadening out to its cut tip)
    leaf(0.12, -0.1, -0.2, 0.24 * L, -1.9, 0.02, cloth, lining, 0.11);    // (the curl: broad at its root, tapering as it rolls down and in)
  }
  else if (P.mantling !== 0) for (const sg of [-1, 1]) {                 // (a broad stem out from the helmet and down; leaves off it)
    const at = (t) => t < 0.25 ? [sg * (0.08 + 0.26 * Math.sin(t / 0.25 * Math.PI / 2)), -0.12 + 0.1 * (1 - Math.cos(t / 0.25 * Math.PI / 2))]
      : [sg * (0.34 + 0.05 * Math.sin((t - 0.25) / 0.75 * Math.PI * 2)), -0.02 + 0.92 * L * (t - 0.25) / 0.75];
    const stem = Array.from({ length: 31 }, (_, i) => at(i / 30));
    fill(band(stem, 0.16, 0.07), cloth); fill(band(stem.slice(2), 0.05, 0.02), lining);
    const leaf = (t, ang, len, col, inner) => {                       // (a leaf off the stem at t: out at ang, curling back at its tip)
      const [x, y] = at(t), path = Array.from({ length: 12 }, (_, k) => { const u = k / 11, a = ang + (P.droop ? -1.3 : ang > 1 ? -1.1 : 1.1) * u * u;
        return [x + sg * Math.cos(a) * len * u, y - Math.sin(a) * len * u + 0.04 * u * u]; });
      fill(band(path, 0.17 * len / 0.2, 0.03), col); fill(band(path.slice(3), 0.05 * len / 0.2, 0.01), inner);
      const [ex, ey] = path[11];                                        // (the tip cut in three points)
      for (const d of [-0.5, 0, 0.5]) fill([[ex, ey], [ex + sg * Math.cos(ang - d) * 0.05, ey - Math.sin(ang - d) * 0.07], [ex + 0.012, ey + 0.012]], col);
    };
    leaf(0.1, 1.1, 0.28, cloth, lining);                              // (one up beside the helmet)
    for (let i = 0; i < n; i++) { const t = 0.28 + 0.7 * i / n, out = i % 2 === 0;
      leaf(t, out ? 0.25 : 0.85, 0.3 * (1 - 0.3 * i / n), out ? lining : cloth, out ? cloth : lining); }
    if (P.tassels) { const [x, y] = at(1); fill([[x - 0.035, y + 0.11], [x, y], [x + 0.035, y + 0.11]], lining); }
  }
  const h0 = o.length;                                              // (the helmet, its visor and torse: scaled down onto the shield)
  if (P.profile) {                                                  // (profile: a close helm turned to the fly (the viewer's right) -- the skull rounded over, the visor to a point
    //  in front with its eye-slit, the chin drawn back to the gorget flaring at the foot, the pivot of the visor a rivet)
    const skull = [...arc(-0.01, 0.0, 0.11, 0.13, Math.PI, 2 * Math.PI, 18), [0.115, 0.0], [0.165, 0.035], [0.12, 0.07], [0.09, 0.1], [0.15, 0.15], [-0.15, 0.15], [-0.11, 0.08], [-0.12, 0.0]];
    fill(skull, steel); fill([[-0.01, -0.13], ...arc(-0.01, 0.0, 0.11, 0.13, 1.5 * Math.PI, 2 * Math.PI, 8), [0.115, 0.0], [0.165, 0.035], [0.12, 0.07], [0.09, 0.1], [0.15, 0.15], [0.02, 0.15], [0.02, 0.0]], darker(steel, 0.85));
    pen([[0.02, 0.012], [0.15, 0.03]], 0.014, dark); pen([[0.04, 0.05], [0.12, 0.06]], 0.008, dark);
    pen([[0.02, 0.0], [0.115, 0.0], [0.165, 0.035], [0.12, 0.07], [0.09, 0.1]], 0.008, dark);
    fill(arc(-0.03, 0.03, 0.018, 0.018, 0, 2 * Math.PI, 10), dark);
  } else {
  const dome = [...arc(0, -0.02, 0.11, 0.12, Math.PI, 2 * Math.PI, 16), [0.1, 0.08], [0.15, 0.15], [-0.15, 0.15], [-0.1, 0.08]];
  fill(dome, steel); fill([[0, -0.14], ...arc(0, -0.02, 0.11, 0.12, 1.5 * Math.PI, 2 * Math.PI, 8), [0.1, 0.08], [0.15, 0.15], [0, 0.15]], darker(steel, 0.85));
  if (P.barred) for (let k = -2; k <= 2; k++) pen([[k * 0.03, -0.01], [k * 0.03, 0.07]], 0.012, dark);
  else for (let k = 0; k < 3; k++) pen([[-0.08, -0.01 + k * 0.03], [0.08, -0.01 + k * 0.03]], 0.012, dark);
  }
  if (P.torse !== 0) for (let k = 0; k < 6; k++) { const x = -0.15 + k * 0.05;   // (six twists, slanted, the two colours in turn)
    fill([[x, -0.11], [x + 0.05, -0.11], [x + 0.065, -0.16], [x + 0.015, -0.16]], k % 2 ? cloth : lining); }
  for (const q of o.slice(h0)) { q.pts = q.pts.map(([x, y]) => [x * 1.35, (y - 0.15) * 1.35 + 0.25]); q.w *= 1.35; }
  return fitArt(o, place);
}
// ---- AN ANCHOR (anchor "words": size its height): a shank, a ring at its head, a stock across it, two arms curving up
// from its foot to flukes. stock 0, ring 0, w (the line's width, .07), wide (the arms' span, of the height: .7);
// vee [k]: the arms a shallow V rising k of the half-span (.6) from a pointed crown; curl [k]: the arms curling back over (sweep D,
// arms N to a side: a grapnel's), point [k]: the crown drawn out to a point; eye [r]: the ring set on the stock round the shank's
// end, parted by gaps in the second colour (Rhode Island's).
function anchor(pose, place, c, kc) {
  const P = poseWords(pose), o = [], w = P.w ?? 0.07, R = (P.wide ?? 0.7) / 2;
  o.push({ pts: [[-w * 0.4, -0.38], [w * 0.4, -0.38], [w * 0.62, 0.46], [-w * 0.62, 0.46]], col: c, w: 0 });   // (the shank, widening to the crown)
  o.push({ pts: arc(0, 0.47, w * 0.75, w * 0.75, 0, 2 * Math.PI, 14), col: c, w: 0 });                         // (the crown, where the arms meet)
  if (P.ring !== 0 && !P.eye) o.push({ pts: arc(0, -0.44, 0.06, 0.06, 0, 2 * Math.PI, 16), col: c, w: w * 0.6, ring: true });
  if (P.ring2) o.push({ pts: arc(-0.07, -0.47, 0.065, 0.065, 0, 2 * Math.PI, 16), col: c, w: w * 0.6, ring: true });   // (ring2: a second ring through the first -- Leningrad Oblast's)
  const sr = (P.stockrot ?? 0) * Math.PI / 180, S = (u, v) => [u * Math.cos(sr) - v * Math.sin(sr), -0.28 + u * Math.sin(sr) + v * Math.cos(sr)];   // (stockrot D: the stock turned D degrees)
  if (P.stock !== 0 && P.wood) { const L = R * (P.stockk ?? 1);               // (wood: a wooden stock -- thick, tapering to its ends, bound by two bands)
    o.push({ pts: [S(-L, -w * 0.45), S(-w, -w * 0.9), S(w, -w * 0.9), S(L, -w * 0.45), S(L, w * 0.45), S(w, w * 0.9), S(-w, w * 0.9), S(-L, w * 0.45)], col: c, w: 0 });
    if (!P.plain) for (const u of [-L * 0.8, -L * 0.7]) o.push({ pts: [S(u, -w * 0.6), S(u, w * 0.6)], col: P.inkc || "#00000055", w: w * 0.12 }); }   // (plain: no bands -- an iron stock, Rhode Island's)
  else if (P.stock !== 0) { const L = R * 0.75 * (P.stockk ?? 1); o.push({ pts: [S(-L, 0), S(L, 0)], col: c, w: w * 0.9 });   // (the stock, a ball at each end; stockk K: K times as long)
    for (const s of [-1, 1]) { const q = S(s * L, 0); o.push({ pts: arc(q[0], q[1], w * 0.7, w * 0.7, 0, 2 * Math.PI, 12), col: c, w: 0 }); } }
  const flukeAt = (p, dx, dy, s, k = 1, tip = 0.12, barb = 0.09) => { const nx = -dy * s, ny = dx * s, T = (a, b) => [p[0] + (dx * a + nx * b) * k, p[1] + (dy * a + ny * b) * k];   // (a fluke: an arrowhead
    o.push({ pts: [T(tip, 0), T(-0.05, barb), T(0.0, 0.02), T(-0.02, -w * 0.55), T(0.04, -w * 0.5)], col: c, w: 0 }); };   //  going on from p along dx,dy, its barb to side s -- every arm's)
  const fluke = (arm, s, k = 1) => { const p = arm[arm.length - 1], q = arm[arm.length - 2], L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; flukeAt(p, (p[0] - q[0]) / L, (p[1] - q[1]) / L, s, k); };   // (off an arm's last stretch)
  if (P.point) o.push({ pts: [[-w * 1.1, 0.47], [w * 1.1, 0.47], [0, 0.5 + w * (P.point === true ? 1.4 : P.point)]], col: c, w: 0 });   // (point [k]: the crown drawn out to a point past the arms)
  if (P.curl) {                                                     // (curl [k]: each arm leaving the crown square to the shank and curling up, over and back toward it,
    const n = Math.max(1, Math.round(P.arms ?? 1)), sweep = (P.sweep ?? 125) * Math.PI / 180;   //  k (.35) of the half-span its radius, sweep degrees (125) of a turn,
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {          //  its fluke at the end; arms N: N to a side, each inner one nest K (.24) smaller -- a grapnel's (Saint Petersburg's))
      const r = R * (P.curl === true ? 0.35 : P.curl) * (1 - (P.nest ?? 0.24) * i), e = (P.dip ?? 0) * Math.PI / 180, q = P.long ?? 1, arm = [];   // (dip D: it leaves the crown D degrees below square; long K: the curl K times as tall as wide)
      for (let j = 0; j <= 24; j++) { const th = Math.PI / 2 + e - sweep * j / 24; arm.push([s * r * (Math.sin(e) + Math.cos(th)), 0.47 - q * (r * Math.cos(e) - r * Math.sin(th))]); }
      o.push({ pts: arm, col: c, w: w * (1 - 0.12 * i) }); fluke(arm, s, (P.fluke ?? 1) * (1 - 0.12 * i)); }   // (fluke K: the flukes K times as big)
    return fitArt(o, place);
  }
  if (P.eye) {                                                      // (eye [r]: the ring set on the stock, the shank's end rising through it -- a ring r (.085) round,
    const k = kc || "#ffffff", ey = -0.28 - (P.eyelift ?? 0.046), rr = P.eye === true ? 0.085 : P.eye, rw = rr * 0.3, g = rr * 0.08, h = rr - rw / 2 - g, sw = w * 0.58, top = ey - rr * 2.1;
    o.push({ pts: arc(0, ey, rr + rw / 2 + g, rr + rw / 2 + g, 0, 2 * Math.PI, 28), col: k, w: 0 });   //  parted from what is under it by a gap in the second colour (the field's); within
    o.push({ pts: arc(0, ey, rr, rr, 0, 2 * Math.PI, 28), col: c, w: rw, ring: true });              //  it the eye's lower half, and the shank's square end above, parted from both)
    o.push({ pts: [[h, ey], ...arc(0, ey, h, h, 0, Math.PI, 14).slice(1, -1), [-h, ey]], col: c, w: 0 });
    o.push({ pts: [[-sw / 2 - g, top - g], [sw / 2 + g, top - g], [sw / 2 + g, ey], [-sw / 2 - g, ey]], col: k, w: 0 });
    o.push({ pts: [[-sw / 2, top], [sw / 2, top], [sw / 2, ey - g], [-sw / 2, ey - g]], col: c, w: 0 }); }
  if (P.vee) {                                                      // (vee: the arms a shallow V from a pointed crown -- Rhode Island's)
    const lift = R * (P.vee === true || P.vee === 1 ? 0.6 : P.vee), arm = [];
    for (let i = 0; i <= 16; i++) { const u = -1 + 2 * i / 16; arm.push([u * R, 0.5 - lift * Math.abs(u) ** 1.5]); }
    o.push({ pts: arm, col: c, w });
    o.push({ pts: [[-w * 1.1, 0.47], [w * 1.1, 0.47], [0, 0.5 + w * 1.4]], col: c, w: 0 });   // (the crown's point)
    for (const s of [-1, 1]) fluke(s < 0 ? [arm[1], arm[0]] : [arm[15], arm[16]], s);   // (each end's fluke, its barb outward-down)
    return fitArt(o, place);
  }
  const arm = arc(0, 0.5 - R, R, R, 0.1 * Math.PI, 0.9 * Math.PI, 20);  // (the arms: the lower part of a circle)
  o.push({ pts: arm, col: c, w });
  for (const th of [0.1 * Math.PI, 0.9 * Math.PI]) { const sg = th < Math.PI / 2 ? 1 : -1;   // (each fluke going on up the arm's curve, its barb out and back)
    flukeAt([Math.cos(th) * R, 0.5 - R + Math.sin(th) * R], sg * Math.sin(th), -sg * Math.cos(th), sg, 1, 0.14, 0.085); }
  return fitArt(o, place);
}
// a vine's or an oak's lobed leaf at x,y on its stalk, pointing a, L long: lobes 5 (a vine's, palmate) or 3
function lobedLeaf(x, y, a, L, lobes = 5) {
  const pts = [], m = lobes * 2, c = Math.cos(a), s = Math.sin(a), cx = x + c * L * 0.5, cy = y + s * L * 0.5;
  for (let i = 0; i <= m * 3; i++) { const t = i / (m * 3), ang = a + Math.PI + (t - 0.5) * 2 * Math.PI * 0.92;
    const lobe = Math.abs(Math.cos(t * Math.PI * lobes)), r = L * 0.5 * (0.6 + 0.4 * lobe ** 2);
    pts.push([cx + Math.cos(ang + Math.PI) * r, cy + Math.sin(ang + Math.PI) * r]); }
  return [[x, y], ...pts];
}
// ---- A VINE on its pole (vine "words": size its height): the pole, the vine twisting up round it, bunches of grapes
// hanging off it to either side, its leaves between, the ground at its foot. n bunches (4), turns (of the vine, 1.5),
// ground 0, pole 0. Colours: leaves, grapes, the wood, the ground (the leaves').
function vine(pose, place, leaf, grape, wood, ground) {
  const P = poseWords(pose), o = [], fill = (pts, col) => o.push({ pts, col, w: 0 }), pen = (pts, w, col) => o.push({ pts, col, w });
  const n = Math.max(1, Math.round(P.n ?? 4)), turns = P.turns ?? 1.5, A = 0.1;
  const at = (t) => [A * Math.sin(t * turns * 2 * Math.PI) * (0.4 + 0.6 * t), 0.44 - t * 0.86];   // (t 0 the foot, 1 the top)
  if (P.ground !== 0) fill([[-0.26, 0.47], [-0.1, 0.43], [0.1, 0.43], [0.26, 0.47], [0.1, 0.49], [-0.1, 0.49]], ground || leaf);
  if (P.pole !== 0) pen([[0, 0.46], [0, -0.42]], 0.035, wood);
  for (let i = 0; i < n; i++) {                                     // (a bunch to one side, a leaf to the other, up the vine)
    const t = 0.3 + 0.62 * i / Math.max(1, n - 1), [x, y] = at(t), s = i % 2 ? 1 : -1, bx = s * 0.26, by = y + 0.03;
    pen([[x, y], [bx * 0.7, y - 0.03], [bx, by - 0.05]], 0.012, wood);
    for (let r = 0; r < 4; r++) for (let k = 0; k <= 3 - r; k++)   // (the grapes: rows of 4, 3, 2, 1 down to a point)
      fill(arc(bx + (k - (3 - r) / 2) * 0.052, by - 0.045 + r * 0.045, 0.03, 0.03, 0, 2 * Math.PI, 10), grape);
    fill(lobedLeaf(x, y, s > 0 ? Math.PI * 1.1 : -Math.PI * 0.1, 0.25), leaf);
  }
  pen(Array.from({ length: 40 }, (_, i) => at(i / 39)), 0.028, darker(wood, 0.8));
  const [tx, ty] = at(1); fill(lobedLeaf(tx, ty, -Math.PI / 2 - 0.7, 0.19), leaf); fill(lobedLeaf(tx, ty, -Math.PI / 2 + 0.7, 0.18), leaf);
  return fitArt(o, place);
}
// ---- A SPRAY of leaves and fruit (spray "words": size across): n leaves fanned up and out from a point, k fruits on
// them. n (5), k (3), span (degrees, 160), lobes (3 an oak's, 5 a vine's). Colours: the leaves, the fruit, its rim.
function spray(pose, place, leaf, fruit, rim) {
  const P = poseWords(pose), o = [], n = Math.max(1, Math.round(P.n ?? 5)), k = Math.round(P.k ?? 3), span = (P.span ?? 160) * Math.PI / 180;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (n > 1 ? (i / (n - 1) - 0.5) * span : 0);
    o.push({ pts: lobedLeaf(0, 0, a, 0.45 * (1 - 0.2 * Math.abs(i / Math.max(1, n - 1) - 0.5)), P.lobes ?? 5), col: leaf, w: 0 }); }
  for (let j = 0; j < k; j++) { const x = (j - (k - 1) / 2) * 0.16, y = -0.05 - (j % 2 ? 0.08 : 0);
    if (rim) o.push({ pts: arc(x, y, 0.1, 0.1, 0, 2 * Math.PI, 20), col: rim, w: 0 });
    o.push({ pts: arc(x, y, rim ? 0.085 : 0.1, rim ? 0.085 : 0.1, 0, 2 * Math.PI, 20), col: fruit, w: 0 }); }
  return fitArt(o, place);
}
// ---- A SHIP of its parts (ship "words": size its length or height, the larger; bow to the fly, flip to the hoist): a
// hull -- galley (low, its ends raised: a lymphad), carrack (high, round, a castle at the stern), canoe (long, thin,
// its ends curled up) --, masts n with square sails (sails n a mast, stacked; furl: the top one furled; tilt: the yard's
// slope, degrees; yards n: bare yards, the sails furled; gilt: masts and yards in the trim colour), castles (a deck house at each end, fans n along it), oars n, ports n (round ports along the hull),
// bands n (stripes along it), pennant (a long streamer from the main mast), flags (small flags at the ends), rig
// (stays from the mastheads to the ends), ratlines K (a net of shrouds under each mast, K as large), bundles K (furled sails under the yards), sprit (a bowsprit), ensign (a flag at the stern, white, a cross in the flag colour). Colours: hull, trim (bands, fans), sails, lines, flags.
function ship(pose, place, hullc, trim, sailc, ink, flagc) {
  const P = poseWords(pose), o = [], fill = (pts, col) => o.push({ pts, col, w: 0 }), pen = (pts, w, col) => o.push({ pts, col, w });
  const edged = (pts, col, w = 0.008) => { fill(pts, col); o.push({ pts, col: ink, w, ring: true }); };
  const kind = P.carrack ? "carrack" : P.canoe ? "canoe" : "galley";
  const T = P.deck ?? { galley: 0.1, carrack: 0.14, canoe: 0.04 }[kind], D = P.depth ?? { galley: 0.1, carrack: 0.14, canoe: 0.05 }[kind];
  const R = P.rise ?? { galley: 0.1, carrack: 0.08, canoe: 0.16 }[kind], half = 0.5;
  const topY = (x) => -T - R * (Math.abs(x) / half) ** (kind === "canoe" ? 3 : 4), botY = (x) => D * (1 - (Math.abs(x) / half) ** (kind === "canoe" ? 1.6 : 2.4));
  const xs = Array.from({ length: 41 }, (_, i) => -half + i / 40);
  const hull = [...xs.map((x) => [x, topY(x)]), ...xs.slice().reverse().map((x) => [x * (kind === "canoe" ? 1 : 0.94), botY(x)])];
  // (the masts, their sails and yards -- behind the castles' rails, before the hull)
  const nm = Math.max(0, Math.round(P.masts ?? 1)), H = P.mast ?? 0.62, tilt = (P.tilt ?? 0) * Math.PI / 180, spar = P.gilt ? trim : ink;
  const mx = nm === 1 ? [P.mx ?? 0] : Array.from({ length: nm }, (_, i) => -0.25 + 0.5 * i / (nm - 1));
  const tops = [];
  for (const [i, x] of mx.entries()) { const h = H * (nm > 2 && i !== Math.floor(nm / 2) ? 0.82 : 1), y0 = topY(x), y1 = y0 - h; tops.push([x, y1]);
    pen([[x, y0], [x, y1]], 0.018, spar);
    if (P.rig) for (const e of [-0.46, 0.46]) pen([[x, y1 + 0.02], [e, topY(e)]], 0.005, ink);
    if (P.ratlines) { const k = P.ratlines === true ? 1 : P.ratlines, ap = [x, y0 - h * 0.42 * k], fw = 0.075 * k, ft = (u) => [x + u * fw, topY(x + u * fw)];   // (ratlines: the shrouds a net,
      for (const u of [-1, -0.5, 0, 0.5, 1]) pen([ap, ft(u)], 0.005, ink);                                                                                //  fanned from the mast to the rail, rungs across)
      for (let j = 1; j <= 6; j++) { const t = j / 7, l = ft(-1), r = ft(1); pen([[ap[0] + (l[0] - ap[0]) * t, ap[1] + (l[1] - ap[1]) * t], [ap[0] + (r[0] - ap[0]) * t, ap[1] + (r[1] - ap[1]) * t]], 0.004, ink); } }
    const ns = Math.max(0, Math.round(P.sails ?? 1)), W = (P.wide ?? (nm > 1 ? 0.2 : 0.46)) * (nm > 2 && i !== Math.floor(nm / 2) ? 0.85 : 1);
    for (let k = 0; k < ns; k++) {                                   // (sail k from the top: each lower one wider and taller)
      const sh = (h * 0.8) / ns, yt = y1 + 0.05 + k * sh, yb = yt + sh * 0.92, w = W * (0.75 + 0.25 * (k + 1) / ns), c = Math.cos(tilt), sn = Math.sin(tilt);
      const yard = (u) => [x + u * c, yt + u * sn];
      if (P.furl && k === 0 && ns > 1) { pen([yard(-w / 2), yard(w / 2)], 0.03, sailc); pen([yard(-w / 2), yard(w / 2)], 0.012, ink); continue; }
      const belly = P.billow ?? 0.25, l = yard(-w / 2), r = yard(w / 2), bl = [x - w * 0.47, yb], br = [x + w * 0.47, yb];
      const sail = [...quad(l, [l[0] - w * belly * 0.4, (l[1] + bl[1]) / 2], bl, 10), ...quad(bl, [x, yb + sh * belly * 0.5], br, 10).slice(1), ...quad(br, [r[0] + w * belly * 0.6, (r[1] + br[1]) / 2], r, 10).slice(1)];
      edged(sail, sailc); pen([yard(-w / 2 - 0.02), yard(w / 2 + 0.02)], 0.016, ink); }
    if (P.yards) { const ny = Math.round(P.yards); for (let k = 0; k < ny; k++) {   // (bare yards, the sails furled: shorter up the mast)
      const yy = y1 + 0.04 + (h * 0.62) * k / Math.max(1, ny - 1), w = (P.wide ?? 0.2) * (0.6 + 0.4 * k / Math.max(1, ny - 1));
      pen([[x - w / 2, yy + 0.008], [x + w / 2, yy + 0.008]], 0.006, darker(spar, 0.25)); pen([[x - w / 2, yy], [x + w / 2, yy]], 0.014, spar);
      if (P.bundles) { const nb = Math.max(2, Math.round(w / 0.05)), hb = 0.026 * (P.bundles === true ? 1 : P.bundles), bot = [];   // (bundles K: the sail furled under the yard, a roll scalloped below, K times as deep)
        for (let i = 0; i <= nb * 6; i++) { const t = i / (nb * 6); bot.push([x - w * 0.46 + w * 0.92 * t, yy + 0.006 + hb * (0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * nb)))]); }
        edged([[x - w / 2, yy - 0.004], [x + w / 2, yy - 0.004], ...bot.reverse()], spar); } } }
    pen([[x - 0.015, y1], [x + 0.015, y1]], 0.02, spar);
  }
  if (P.ensign) { const x = -0.47, y = topY(x) - (kind === "carrack" ? 0.1 : 0.02);   // (a flag at the stern: white, a cross of the flag colour)
    pen([[x, y], [x - 0.02, y - 0.16]], 0.01, darker(hullc, 0.5)); const f = [[x - 0.02, y - 0.16], [x - 0.15, y - 0.16], [x - 0.15, y - 0.08], [x - 0.02, y - 0.08]];
    fill(f, "#ffffff"); fill([[x - 0.075, y - 0.16], [x - 0.095, y - 0.16], [x - 0.095, y - 0.08], [x - 0.075, y - 0.08]], flagc); fill([[x - 0.02, y - 0.13], [x - 0.15, y - 0.13], [x - 0.15, y - 0.11], [x - 0.02, y - 0.11]], flagc); }
  if (P.pennant && tops.length) { const [x, y] = tops[Math.floor(tops.length / 2)], L = P.pennant === true ? 0.4 : P.pennant;   // (a streamer, waving to the stern)
    const up = Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [x - L * t, y + 0.01 - 0.03 * Math.sin(t * Math.PI * 2.2) + t * 0.0]; });
    fill([...up.map(([u, v], i) => [u, v - 0.012 * (1 - i / 16)]), ...up.slice().reverse().map(([u, v], i) => [u, v + 0.012 * (i / 16)])], flagc); }
  if (P.sprit) pen([[0.44, topY(0.44)], [0.62, topY(0.44) - 0.12]], 0.014, ink);
  if (P.oars) { const n = Math.round(P.oars); for (let i = 0; i < n; i++) { const x = -0.12 + 0.3 * (n === 1 ? 0.5 : i / (n - 1));
    pen([[x, topY(x) + 0.02], [x + 0.05, D + 0.12]], 0.016, ink); pen([[x + 0.04, D + 0.07], [x + 0.055, D + 0.14]], 0.03, ink); } }
  edged(hull, hullc);
  if (P.bands) { const n = Math.round(P.bands);                       // (stripes along the hull, between its top and its keel)
    for (let i = 1; i <= n; i++) { const f = i / (n + 1), pts = xs.slice(2, -2).map((x) => [x * (1 - 0.06 * f), topY(x) + (botY(x) - topY(x)) * f * 0.9]); pen(pts, 0.012, trim); } }
  if (P.ports) { const n = Math.round(P.ports); for (let i = 0; i < n; i++) { const x = -0.3 + 0.6 * (n === 1 ? 0.5 : i / (n - 1)); fill(arc(x, topY(x) + (botY(x) - topY(x)) * 0.3, 0.018, 0.018, 0, 2 * Math.PI, 12), ink); } }
  if (P.castles || kind === "carrack") for (const s of P.castles ? [-1, 1] : [-1]) {   // (a deck house at each end: its box, a rail, fans along it)
    const x0 = s * 0.47, x1 = s * (kind === "carrack" ? 0.22 : 0.26), y0 = Math.min(topY(x0), topY(x1)) + 0.02, h = P.castle ?? 0.1;
    const box = [[x0, y0], [x1, y0], [x1, y0 - h], [x0 + s * 0.03, y0 - h]]; edged(box, hullc);
    pen([[x0 + s * 0.04, y0 - h - 0.012], [x1 - s * 0.01, y0 - h - 0.012]], 0.014, ink);
    const nf = Math.round(P.fans ?? 3); for (let i = 0; i < nf; i++) { const u = x1 + (x0 - x1) * (i + 0.5) / nf;
      fill(arc(u, y0 - h * 0.3, 0.035, 0.04, Math.PI, 2 * Math.PI, 10), trim); }
    pen([[x1, y0 - h * 0.62], [x0 + s * 0.02, y0 - h * 0.62]], 0.008, trim);
    if (P.flags) { const fx = (x0 + x1) / 2 + s * 0.02, fy = y0 - h; pen([[fx, fy], [fx, fy - 0.16]], 0.012, ink);
      fill([[fx, fy - 0.16], [fx - s * 0.0 - 0.09, fy - 0.15], [fx - 0.09, fy - 0.11], [fx, fy - 0.115]], flagc); }
  }
  if (P.flip) for (const q of o) q.pts = q.pts.map(([x, y]) => [-x, y]);
  return fitArt(o, place);
}
// ---- A CASTLE of its parts (castle "words": size its width or height, the larger): n towers in a row on a wall,
// each crenellated (merlons n a tower), its top corbelled out a little (flat: not). tall: each tower's height, high:
// the middle one's height over the rest's (step: each tower nearer the middle that much higher), wide: a tower's
// width, keep: the middle one's width over the rest's; wall: the curtain wall's height (0: none), its merlons;
// base n: a plinth under it all; raised: the towers on the wall, behind its top (span: their row's width; flare n:
// the wall's foot spread out), shut: the gate shut, its doors drawn; gatew, gateh: its width, height. turret: a smaller tower on the middle one (turrets:
// on each), dome: the middle one domed (cross: a cross on it). gate: an arched gate in the wall's middle (gates: one
// in each tower), windows: an arched window in each tower (slits: narrow ones; flanking: two, either side of its gate), bricks: masonry drawn in, line: every
// part edged. corner: each tower seen on its corner -- its left face shaded (the fourth colour), a line down the corner,
// its slit on the right face; foot K: each tower's foot flaring out, K of its width a side (San Marino's); top K: the
// crenellated top K times as big; corbel: its overhang sloped out from the wall.
// Colours: the stone, the openings, the lines, the shade.
function castle(pose, place, stone, ink, lineCol, shadeCol) {
  const P = poseWords(pose), o = [], lc = lineCol || darker(stone, 0.55), lw = P.line ? 0.006 * (P.line === true ? 1 : P.line) : 0;
  const shade = shadeCol || darker(stone, 0.8), clipX = (pts, xm) => {   // (a shape's part left of xm: its shaded face)
    const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[0] <= xm, ib = b[0] <= xm;
      if (ia) out.push(a); if (ia !== ib) { const t = (xm - a[0]) / (b[0] - a[0]); out.push([xm, a[1] + (b[1] - a[1]) * t]); } } return out; };
  let xsC = [];
  const fill = (pts, col) => { o.push({ pts, col, w: 0 });
    if (P.corner && col === stone && xsC.length) { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, xm = xsC.reduce((b, x) => Math.abs(x - cx) < Math.abs(b - cx) ? x : b);
      const L = clipX(pts, xm); if (L.length > 2) o.push({ pts: L, col: shade, w: 0 }); }
    if (lw && col === stone) o.push({ pts, col: lc, w: lw, ring: true }); };
  const rect = (x0, y0, x1, y1, col) => fill([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col);
  const archD = (cx, y, w, h, pt) => pt ? (() => { const k = w * 0.866, s = y - h + k, R = (w * w / 4 + k * k) / w, c = R - w / 2, a0 = Math.atan2(-k, -c), q = [[cx - w / 2, y]];   // (pointed: a Gothic arch, equilateral -- two arcs of radius w, each centred on the far springing point, meeting at the top)
    for (let i = 0; i <= 10; i++) { const t = Math.PI + (a0 + 2 * Math.PI - Math.PI) * i / 10; q.push([cx + c + R * Math.cos(t), s + R * Math.sin(t)]); }
    for (let i = 10; i >= 0; i--) { const t = Math.PI + (a0 + 2 * Math.PI - Math.PI) * i / 10; q.push([cx - c - R * Math.cos(t), s + R * Math.sin(t)]); } q.push([cx + w / 2, y]); return q; })() : [[cx - w / 2, y], ...arc(cx, y - h + w / 2, w / 2, w / 2, Math.PI, 2 * Math.PI, 10), [cx + w / 2, y]];
  const n = Math.max(1, Math.round(P.n ?? 3)), mid = (n - 1) / 2, tw = P.wide ?? Math.min(0.26, 0.8 / n), T = P.tall ?? 0.62;
  const sp = P.span ?? 1, xs = Array.from({ length: n }, (_, i) => n === 1 ? 0 : (-0.5 + tw / 2 + (1 - tw) * i / (n - 1)) * sp);
  const hs = xs.map((_, i) => { const k = mid ? 1 - Math.abs(i - mid) / mid : 1; return T + (P.step ?? 0) * k * mid + (i === Math.round(mid) && n % 2 ? (P.high ?? 0) : 0); });
  const crown = (x0, x1, y, m, col) => {                            // (a crenellated top: merlons on a corbelled band)
    const K = P.top ?? 1, cap = P.flat ? 0 : (x1 - x0) * 0.08 * K, a = x0 - cap, b = x1 + cap, ch = 0.05 * K, mh = 0.055 * K, mw = (b - a) / (2 * m - 1);   // (top K: the band and merlons K times as big)
    if (cap && P.corbel) fill([[x0, y + ch * 0.9], [x1, y + ch * 0.9], [b, y], [a, y]], col);   // (corbel: the band's overhang sloped out from the wall)
    rect(a, y, b, y - ch, col);
    for (let j = 0; j < m; j++) rect(a + 2 * j * mw, y - ch + 0.002, a + (2 * j + 1) * mw, y - ch - mh, col);
    if (P.arcade) {                                                 // (arcade K: under the band a line, and a row of round-headed openings cut in the wall's top -- machicolation, Canberra's towers; K their size)
      const K2 = P.arcade === true ? 1 : P.arcade, ah = 0.05 * K2, k = Math.max(2, Math.round((x1 - x0) / (0.04 * K2))), aw = (x1 - x0) / k;
      o.push({ pts: [[x0, y + 0.008 * K2], [x1, y + 0.008 * K2]], col: ink, w: 0.006 * K2 });
      for (let j = 0; j < k; j++) o.push({ pts: archD(x0 + aw * (j + 0.5), y + 0.018 * K2 + ah, aw * 0.62, ah), col: ink, w: 0 }); }
    return y - ch - mh; };
  const wh = P.wall ?? 0.4, wm = Math.round(P.merlons ?? 3);
  const up = P.raised ? -wh : 0;                                    // (raised: the towers stand on the wall, behind its top)
  if (wh > 0 && n > 1 && !P.raised) for (let i = 0; i < n - 1; i++) { const a = xs[i] + tw / 2, b = xs[i + 1] - tw / 2; if (b <= a) continue;
    rect(a, 0, b, -wh, stone); crown(a + 0.01, b - 0.01, -wh, Math.max(1, Math.round(wm * (b - a) / tw)), stone); }
  if (wh > 0 && n === 1 && !P.raised) { rect(-0.5, 0, 0.5, -wh, stone); }
  const tops = [], holes = [], wins = []; if (P.corner) xsC = xs;   // (wins: windows dark -- the line's colour -- when dark is given, the gate still the openings' colour)
  for (let i = 0; i < n; i++) { const isMid = i === Math.round(mid) && n % 2, w = isMid ? tw * (P.keep ?? 1) : tw, x0 = xs[i] - w / 2, x1 = xs[i] + w / 2, h = hs[i];
    if (P.foot) { const f = w * P.foot, side = (sx, xe) => quad([xe, up - h * 0.32], [xe, up - h * 0.06], [xe + sx * f, up + 0.02], 8);
      fill([[x0, up - h], ...side(-1, x0), ...side(1, x1).reverse(), [x1, up - h]], stone); }
    else rect(x0, up + 0.02, x1, up - h, stone);
    let top = up - h;
    if (P.dome && isMid) { fill(arc(xs[i], up - h, tw / 2 + 0.01, tw * 0.55, Math.PI, 2 * Math.PI, 16), stone); top = up - h - tw * 0.55;
      if (P.cross) { rect(xs[i] - 0.008, top, xs[i] + 0.008, top - 0.09, stone); rect(xs[i] - 0.03, top - 0.05, xs[i] + 0.03, top - 0.066, stone); } }
    else top = crown(x0, x1, up - h, Math.round(P.m ?? 3), stone);
    if (P.turrets || (P.turret && isMid)) { const t0 = xs[i] - tw * 0.3, t1 = xs[i] + tw * 0.3, th = h * 0.35;
      rect(t0, top + 0.06, t1, top - th, stone); crown(t0, t1, top - th, 3, stone);
      if (P.windows || P.slits) holes.push(archD(xs[i], top - th * 0.25, tw * 0.16, th * 0.5)); }
    tops.push(top);
    if (P.windows && P.flanking) { const gh = P.gateh ? h * P.gateh : Math.min(h * 0.35, 0.2); for (const sx of [-1, 1]) holes.push(archD(xs[i] + sx * w * 0.3, -gh * 0.3 - (P.sill ?? 0) * h, w * 0.12, gh * 0.6)); }   // (flanking: a window each side of the gate, not one above it -- Fortaleza's fort, Ceará's)
    else if (typeof P.windows === "number" && P.windows > 1) { const k = Math.round(P.windows), sp = w * 0.8 / k;   // (windows N: a row of N narrow lancets high across the tower -- Stavropol's)
      for (let j = 0; j < k; j++) (P.dark ? wins : holes).push(archD(xs[i] - w * 0.4 + sp * (j + 0.5), up - h * (P.winy ?? 0.55), sp * 0.42, h * (P.winh ?? 0.3), true)); }
    else if (P.windows) holes.push(archD(xs[i], up - h * 0.45, w * 0.34, h * 0.28));
    if (P.slits) holes.push(archD(xs[i] + (P.corner ? w / 4 : 0), up - h * (P.corner ? 0.3 : 0.45), tw * 0.14, h * 0.3));
    if (P.gates) holes.push(archD(xs[i], -(P.sill ?? 0) * h, w * (P.gatew ?? 0.5), P.gateh ? h * P.gateh : Math.min(h * 0.35, 0.2), P.pointed)); }   // (pointed: the gate a pointed arch)   // (sill K: the gate, and its flanking windows, K of the tower's height above its foot -- the foot hidden behind a shield)
  if (P.raised) {                                                   // (the wall in front, its foot flared out: flare n)
    const f = (P.flare ?? 0) * 0.12, side = (sx) => quad([sx * 0.5, -wh], [sx * 0.5, -wh * 0.2], [sx * (0.5 + f), 0], 8);
    fill([...side(-1).reverse(), ...side(1)], stone); crown(-0.5, 0.5, -wh, Math.round(P.merlons ?? 7), stone); }
  if (P.base) rect(-0.5 - 0.03, 0, 0.5 + 0.03, 0.05 * P.base, stone);
  if (P.gate) { const gw = P.gatew ?? Math.min(0.2 * (P.keep ?? 1), (n > 1 ? xs[Math.ceil(mid)] - xs[Math.floor(mid)] || tw : tw) * 0.6 * (P.keep ?? 1)); const g = archD(0, 0, gw, (P.gateh ?? Math.min(wh || T, T) * 0.6), P.pointed);   // (pointed: the gate a pointed arch, its portcullis too)
    if (P.portcullis) {} else if (P.shut) { o.push({ pts: g, col: stone, w: 0 }, { pts: g, col: lc, w: 0.012, ring: true }, { pts: [[0, 0], [0, -(P.gateh ?? Math.min(wh || T, T) * 0.6)]], col: lc, w: 0.008 }); } else holes.push(g); }
  if (P.bricks) {                                                   // (masonry: courses across, joints staggered)
    const rows = Math.round(P.bricks === true ? 8 : P.bricks), bw = lw || 0.005;
    for (let i = 0; i < n; i++) { const x0 = xs[i] - tw / 2, x1 = xs[i] + tw / 2, h = hs[i], dy = h / rows;   // (raised: the courses on the tower itself, above the wall)
      for (let r = 1; r < rows; r++) o.push({ pts: [[x0, up - r * dy], [x1, up - r * dy]], col: lc, w: bw });
      for (let r = 0; r < rows; r++) for (let k = (r % 2 ? 0.25 : 0.5); k < 1; k += 0.5) o.push({ pts: [[x0 + (x1 - x0) * k, up - r * dy], [x0 + (x1 - x0) * k, up - (r + 1) * dy]], col: lc, w: bw }); }
    if (P.raised && wh > 0) { const rr = Math.max(2, Math.round(rows * wh / T)), dy = wh / rr, nb = Math.max(3, Math.round(1 / (dy * 1.8)));   // (the raised wall's own courses, the joints staggered)
      for (let r = 1; r < rr; r++) o.push({ pts: [[-0.5, -r * dy], [0.5, -r * dy]], col: lc, w: bw });
      for (let r = 0; r < rr; r++) for (let k = 1; k < nb + 1; k++) { const x = -0.5 + (k - (r % 2 ? 0.5 : 0)) / nb; if (x <= -0.5 || x >= 0.5) continue; o.push({ pts: [[x, -r * dy], [x, -(r + 1) * dy]], col: lc, w: bw }); } }
    if (wh > 0 && n > 1) for (let i = 0; i < n - 1; i++) { const a = xs[i] + tw / 2, b = xs[i + 1] - tw / 2, rr = Math.max(2, Math.round(rows * wh / T)), dy = wh / rr;
      for (let r = 1; r < rr; r++) o.push({ pts: [[a, -r * dy], [b, -r * dy]], col: lc, w: bw }); } }
  if (P.corner) for (let i = 0; i < n; i++) o.push({ pts: [[xs[i], up + 0.02], [xs[i], tops[i] + 0.055]], col: lc, w: lw || 0.006 });   // (the corner's line)
  if (P.crosses) for (let i = 0; i < n; i++) {                       // (crosses N: Latin crosses cut in each tower's face, N on the side towers, one on the middle -- Canberra's)
    const isMid = i === Math.round(mid) && n % 2, k = isMid ? 1 : Math.round(P.crosses), h = hs[i], cw = tw * 0.09, ch = Math.min(h * 0.16, tw * 0.42);
    for (let j = 0; j < k; j++) { const cy = up - h * (0.62 - 0.3 * j) * (isMid && wh > 0 ? 1 : 1), cx = xs[i] + (k > 1 ? (j % 2 ? 1 : -1) * tw * 0.14 : 0);
      holes.push([[cx - cw / 2, cy - ch / 2], [cx + cw / 2, cy - ch / 2], [cx + cw / 2, cy - ch * 0.2], [cx + ch * 0.32, cy - ch * 0.2], [cx + ch * 0.32, cy - ch * 0.2 + cw], [cx + cw / 2, cy - ch * 0.2 + cw],
        [cx + cw / 2, cy + ch / 2], [cx - cw / 2, cy + ch / 2], [cx - cw / 2, cy - ch * 0.2 + cw], [cx - ch * 0.32, cy - ch * 0.2 + cw], [cx - ch * 0.32, cy - ch * 0.2], [cx - cw / 2, cy - ch * 0.2]]); } }
  for (const h of holes) o.push({ pts: h, col: ink, w: 0 });
  for (const h of wins) o.push({ pts: h, col: lc, w: 0 });
  if (P.gate && P.portcullis) {                                     // (portcullis: the gate open, a grate of bars in it, clipped to the arch -- uprights and cross-bars in the stone's colour)
    const gw = P.gatew ?? 0.2, gh = P.gateh ?? Math.min(wh || T, T) * 0.6, r = gw / 2, cy = P.pointed ? -gh + gw * 0.866 : -gh + r, half = (y) => y >= cy ? r : P.pointed ? Math.max(0, Math.sqrt(Math.max(0, gw * gw - (y - cy) ** 2)) - (gw - r)) : Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
    const nv = Math.max(3, Math.round(gw / 0.035)), nh = Math.max(3, Math.round(gh / 0.04)), bw = gw * 0.045, inset = gw * 0.08;
    o.push({ pts: archD(0, 0, gw * 0.84, gh - gw * 0.08, P.pointed), col: ink, w: 0 });
    for (let j = 1; j < nv; j++) { const x = -r + inset + (gw - 2 * inset) * j / nv; let y0 = -gh + inset; for (let y = cy; y > -gh; y -= 0.002) if (Math.abs(x) > half(y) - inset) { y0 = y + 0.002; break; }
      o.push({ pts: [[x, -gw * 0.05], [x, y0]], col: stone, w: bw }); }
    for (let j = 1; j < nh; j++) { const y = -(gh - inset) * j / nh, hw = half(y) - inset; if (hw <= 0) continue; o.push({ pts: [[-hw, y], [hw, y]], col: stone, w: bw * 0.8 }); } }
  return fitArt(o, place);
}
// ---- AN EAGLE as on arms (eagle "words": size its span or height, the larger), of its parts: displayed -- the body
// upright, the wings spread each side, the head in profile turned to the hoist (fly: to the fly; heads 2: a two-headed
// eagle, one each way). WINGS: up (elevated, the tips over the head: the default), out (half raised: a seal's), down
// (inverted, lowered); side (in profile, standing, both wings raised behind: a Russian supporter's -- Ivanovo's); lift n (degrees); feathers n: the long quills a wing, hung from the wing's bone, longest at the
// tip; style: strips (the German manner: long straight quills side by side), fan (fanned out from the bone: the Polish,
// the Russian), round (short rounded quills); rows n: rows of short coverts along the bone. TAIL: tail n (its feathers),
// fan n (their spread, degrees), or tail round / trefoil / pointed. LEGS: feathered thighs, then the shanks and toes in
// the second colour; toes 3 (three forward and a hind one: the default 4 counts the hind one), claws (armed: the claws in
// the tongue's colour); legs n: how far apart (degrees). HEAD: tongue (langued, red), open (the beak open: with a
// tongue), crown (crowned; crowns: each head), bald (the head in the third colour), nimbus (a halo behind each head),
// regardant (looking back). In its claws: olive, sword, sceptre, club, arrows n, orb, whisk; swap: hands changed. On the
// breast: shield (a plain one), us (the United States' shield), crescent (Silesia's), scales (rows of breast feathers).
// plain: no outline. Colours: body and wings, beak and feet (gold), the head, the olive's leaves, what it holds, the
// tongue (and claws).
function eagle(pose, place, body, gilt, headc, leafc, gear, tonguec) {
  const P = poseWords(pose), o = [], ink = darker(body === "#000" || body === "#000000" ? "#555555" : body, 0.45), lw = P.plain ? 0 : (P.edge ?? 0.009);
  const d = P.fly ? 1 : -1, heads = P.heads === 2 ? [-1, 1] : [d], hc = P.bald ? (headc || "#ffffff") : body;
  let G = [];
  if ((P.wingrot || P.wingk) && Array.isArray(P.mass)) {              // (wingrot K: a drawn wing -- its mass, arm, every row's roots and ends -- turned K degrees about the shoulder,
    const t = (P.wingrot ?? 0) * Math.PI / 180, g = P.wingk ?? 1, c = Math.cos(t) * g, sn = Math.sin(t) * g, [px, py] = (Array.isArray(P.arm) ? P.arm : P.mass)[0];   //  down and out (minus: up) -- one wing raised or level;
    for (const k of Object.keys(P)) if (/^(mass|arm|roots\d?|ends\d?)$/.test(k) && Array.isArray(P[k])) P[k] = P[k].map(([x, y]) => [px + (x - px) * c - (y - py) * sn, py + (x - px) * sn + (y - py) * c]);
    if (g !== 1) for (const k of Object.keys(P)) if (/^(fw\d?|armw)$/.test(k) && typeof P[k] === "number") P[k] *= g; }   //  wingk K: the whole wing K as large about the shoulder, its quills' widths with it -- a smaller wing on a bigger bird)
  const fill = (pts, col, edge = lw) => G.push({ pts, col, edge });
  const flush = () => { for (const q of G) if (q.edge) o.push({ pts: q.pts, col: ink, w: q.edge * 2, ring: true });
    for (const q of G) { o.push({ pts: q.pts, col: q.col, w: 0 }); if (P.checky && q.col === body) o.push({ pts: q.pts, col: headc || "#ffffff", w: 0, checks: P.checky === true ? 0.055 : P.checky }); } G = []; };
  // (checky k: the body's every part chequered, squares k wide on one grid over the whole bird, of the third colour -- Moravia's)
  const pen = (pts, w, col) => { flush(); o.push({ pts, col, w }); };
  const ell = (x, y, rx, ry, col, a = 0, edge = lw) => fill(arc(0, 0, rx, ry, 0, 2 * Math.PI, 24).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), col, edge);
  const bend = P.bend ?? 0;                                           // (bend k: every feather sagging that share of its length, its end lifted up)
  const upward = (ang) => { const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2); return ny > 0 ? [-nx, -ny] : [nx, ny]; };
  const quill = (a, ang, len, w, blunt = 0.45) => {                  // (a feather from a, its end rounded)
    const b = [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len], up = upward(ang), k = bend ? bend : 0;
    const m = k ? [a[0] + (b[0] - a[0]) * 0.6 - up[0] * len * k, a[1] + (b[1] - a[1]) * 0.6 - up[1] * len * k] : [(a[0] + b[0]) / 2 + Math.cos(ang + 1.57) * len * 0.04, (a[1] + b[1]) / 2 + Math.sin(ang + 1.57) * len * 0.04];
    const s = band(quad(a, m, b, 8), w, w * 0.85), tip = arc(b[0], b[1], w * blunt, w * blunt, ang - Math.PI / 2, ang + Math.PI / 2, 8);
    return [...s.slice(0, 9), ...tip, ...s.slice(9)]; };
  const smooth = (pts, k = 6) => { const out = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); } }
    out.push(pts[pts.length - 1]); return out; };
  // a curled feather: from base at angle ang, length len, its end rolled over (dir: +1 clockwise, -1 counter), tapering from w
  const lights = [];                                                 // (light lines over black parts: lines -- the engraving's highlights)
  const curled = (base, ang, len, w, dir, roll = 1.3, tip = 0.35) => { const pts = [], r0 = len * 0.12, sx = len * 0.85;
    for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([base[0] + Math.cos(ang) * sx * t - Math.sin(ang) * dir * 0.06 * len * Math.sin(Math.PI * t), base[1] + Math.sin(ang) * sx * t + Math.cos(ang) * dir * 0.06 * len * Math.sin(Math.PI * t)]); }
    const e = pts[pts.length - 1], c = [e[0] - Math.sin(ang) * dir * r0, e[1] + Math.cos(ang) * dir * r0], a0 = Math.atan2(e[1] - c[1], e[0] - c[0]);
    for (let i = 1; i <= 14; i++) { const t = i / 14, r = r0 * (1 - 0.45 * t), a = a0 + dir * roll * Math.PI * t; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    if (P.lines) lights.push(pts.slice(2, -3));
    return band(pts, w, w * tip); };
  if (P.side) {                                                      // (side: an eagle in profile, standing, its wings raised behind it -- the supporter
    // of Russian arms (Ivanovo's): facing the hoist (fly: the fly), the far wing behind the near, feathers hung from each wing's bone)
    // (pitch K: the body, wings and head turned K degrees forward about the hips, head down toward the hoist -- a swoop; the feet and what they hold stay level, the legs bridging the two -- American Samoa's)
    const PI_ = (P.pitch ?? 0) * Math.PI / 180, pc = Math.cos(PI_), ps = Math.sin(PI_), X0 = (x, y) => [x * (P.fly ? -1 : 1), y];
    const s = P.fly ? -1 : 1, XB = (x, y) => { const dx = x, dy = y - 0.18; return X0(dx * pc + dy * ps, 0.18 - dx * ps + dy * pc); }, X = XB, n = P.feathers ?? 9, tc = tonguec || "#c8102e", H = P.hang ?? 0;   // (hang k: the quills swung down toward the fly, k of the way, and longer to the tip -- Mexico's)
    const wing = (dx, dy, k, mir) => { const S0 = [0.05 + dx, -0.14 + dy], Sp = XB(...S0), Sw = X0(...S0), X = (x, y) => { const q = X0(mir ? 2 * S0[0] - x : x, y); return [q[0] + Sp[0] - Sw[0], q[1] + Sp[1] - Sw[1]]; };   // (mir: the wing reflected about its shoulder -- spread to the other side)   // (pitch: the wing carried by its shoulder, keeping its own angle -- raised behind)
      const WB = P.wingbone, S = S0, E = WB ? [WB[0][0] + dx, WB[0][1] + dy] : [0.27 + dx, -0.3 + dy], W = WB ? [WB[1][0] + dx, WB[1][1] + dy] : [0.25 + dx, -0.66 + dy];   // (wingbone ex,ey wx,wy: the wing's bone through its elbow to its tip -- arched back over the body: Mexico's)
      const bone = quad(S, E, W, 16), at = (t) => bone[Math.min(bone.length - 1, Math.round(t * (bone.length - 1)))];
      for (let i = n - 1; i >= 0; i--) { const t = 0.12 + 0.88 * i / (n - 1), b = at(t), ang = 1.45 - 1.3 * t * (1 - H), len = (0.22 + 0.2 * Math.sin(Math.PI * (0.3 + 0.6 * t))) * k * (1 + H * 0.9 * t);
        fill(quill(X(...b), (s > 0) !== !!mir ? ang : Math.PI - ang, len, 0.062 * k, 0.5), P.tones && i % 2 ? darker(body, 0.6) : body); }   // (tones: the quills dark and light by turns -- Mexico's plumage)
      flush();
      const lobe = (f) => [...bone, ...bone.slice().reverse().map((q, i, a) => { const t = 1 - i / (a.length - 1), ang = 1.45 - 1.3 * t * (1 - H), l = (0.09 + 0.1 * Math.sin(Math.PI * t)) * k * f;
        return [q[0] + Math.cos(ang) * l, q[1] + Math.sin(ang) * l]; })];   // (the coverts: a lobe over the quills' roots)
      fill(smooth(lobe(1), 2).map((q) => X(...q)), P.tones ? (leafc || body) : body); flush();
      if (P.tones) { fill(smooth(lobe(0.62), 2).map((q) => X(...q)), body); flush(); fill(smooth(lobe(0.3), 2).map((q) => X(...q)), darker(body, 0.6)); flush(); }   // (tones: the coverts in bands, light outermost, then the body's, then dark at the bone)
      for (let i = 1; i < 3; i++) pen(quad(S, E, W, 10).slice(2, 10).map((q) => X(q[0] + 0.03 * i * k, q[1] + 0.022 * i * k)), lw * 0.6, ink); };
    // (the tail: quills fanned down and back)
    const TA = P.tailang != null ? P.tailang * Math.PI / 180 : 1.0;   // (tailang D: the tail's angle below the back, degrees -- minus: streaming back and up)
    for (let i = 0; i < 5; i++) fill(quill(X(0.06, 0.22), s > 0 ? TA + 0.16 * i : Math.PI - TA - 0.16 * i, 0.26 * (P.tailk ?? 1), 0.05 * Math.sqrt(P.tailk ?? 1)), P.bald && !P.caruncle ? hc : body);   // (bald: the tail white as the head -- a bald eagle's; tailk K: K times as long)
    flush(); wing(-0.07, -0.04, 0.88, P.spread);                      // (the far wing, higher and back; spread: reflected out the other way, the wings displayed -- Pennsylvania's crest)
    // (the legs: the far one back, the near one forward; feathered thighs, gilt shanks, three toes forward and one back, clawed)
    const leg = (hip, foot) => { const m = [(hip[0] + foot[0]) / 2, (hip[1] + foot[1]) / 2], a = Math.atan2(m[1] - hip[1], (m[0] - hip[0]) * s);
      fill(smooth([[hip[0] - 0.05, hip[1] - 0.02], [hip[0] + 0.05, hip[1]], [m[0] + 0.035, m[1] - 0.01], [m[0] + 0.01, m[1] + 0.03], [m[0] - 0.02, m[1] + 0.005], [m[0] - 0.045, m[1] + 0.025], [m[0] - 0.04, m[1] - 0.02], [hip[0] - 0.05, hip[1] - 0.02]], 3).map((q) => X(...q)), body);
      fill(band([X(m[0], m[1] + 0.01), X0(...foot)], 0.034, 0.03), gilt);   // (the shank: from the thigh, on the body, to the foot, level)
      for (const a of [-0.25, 0.15, 0.55]) { const tip = [foot[0] - Math.cos(a) * 0.085, foot[1] + Math.sin(a) * 0.085];
        fill(band([X0(...foot), X0(...tip)], 0.026, 0.016), gilt); if (P.claws) fill(band([X0(...tip), X0(tip[0] - 0.02, tip[1] + 0.025)], 0.012, 0.003), tc); }
      fill(band([X0(...foot), X0(foot[0] + 0.06, foot[1] + 0.02)], 0.024, 0.014), gilt); flush(); };
    const HELD = P.club || P.whisk, FT = Array.isArray(P.feet) && P.feet.length > 1 ? P.feet : null, FF = FT ? FT[0] : HELD ? [0.1, 0.4] : [0.14, 0.44], NF = FT ? FT[1] : HELD ? [-0.08, 0.34] : P.grip ? [-0.2, 0.3] : [-0.1, 0.44];   // (feet fx,fy nx,ny: the far foot and the near one set -- on two things, Illinois's on the rock and the shield)   // (club, whisk: held level, the club in the near foot, the whisk in the far one -- American Samoa's)
    if (P.whisk) { const y = FF[1] + 0.01; pen([X0(0.34, y), X0(-0.2, y)], 0.022, gilt);   // (the fly whisk: its handle level through the far foot, its fibres trailing from the hoist end, down and back)
      for (let i = 0; i < 7; i++) { const k = i / 6; pen(smooth([[-0.2, y], [-0.3, y + 0.04 + k * 0.03], [-0.24, y + 0.1 + k * 0.05], [-0.06 + k * 0.08, y + 0.14 + k * 0.05], [0.14 + k * 0.12, y + 0.12 + k * 0.08]], 5).map((q) => X0(...q)), 0.02, gilt); }
      flush(); }
    leg([0.08, 0.2], FF);
    // (the body: chest forward, a rounded back)
    fill(smooth([[-0.05, -0.24], [-0.13, -0.1], [-0.12, 0.06], [-0.05, 0.2], [0.07, 0.27], [0.14, 0.17], [0.12, -0.02], [0.06, -0.18], [-0.05, -0.24]], 6).map((q) => X(...q)), body); flush();
    for (let r = 0; r < (P.scales ?? 4); r++) for (let c = 0; c < 3; c++) {   // (the breast's feathers, rows of short arcs)
      const x = -0.09 + c * 0.05 + (r % 2) * 0.025, y = -0.1 + r * 0.06; if (x > 0.1) continue;
      pen(arc(x, y, 0.024, 0.02, 0.15, Math.PI - 0.15, 6).map((q) => X(...q)), lw * 0.6, ink); }
    if (P.club) { const y = NF[1] + 0.01; fill(band([X0(0.36, y), X0(-0.22, y)], 0.03, 0.026).map((q) => q), gilt);   // (the war club: a staff level through the near foot, a ring by the grip, a leaf-shaped blade at the hoist end)
      fill([X0(-0.22, y - 0.03), X0(-0.3, y - 0.04), X0(-0.46, y), X0(-0.3, y + 0.04), X0(-0.22, y + 0.03)], gilt); ell(...X0(-0.02, y), 0.022, 0.03, gilt); flush(); }
    leg([-0.04, 0.18], NF);   // (grip: the near foot raised forward, gripping -- Mexico's, the snake)
    wing(0, 0, 1);                                                   // (the near wing)
    // (the neck and head: the beak hooked down to the hoist, open with a tongue; stoop K: the neck bent forward and down, the head lowered -- Mexico's)
    const SK = P.stoop ?? 0, HD = (x, y) => { const w = Math.max(0, Math.min(1, (-y - 0.17) / 0.2)); return X(x - 0.13 * SK * w, y + 0.2 * SK * w); };
    fill(smooth([[0.04, -0.17], [-0.12, -0.17], [-0.16, -0.32], [-0.17, -0.4], [-0.07, -0.45], [-0.04, -0.32], [0.04, -0.17]], 4).map((q) => HD(...q)), hc); flush();
    for (let r = 0; r < 3; r++) pen(arc(-0.08 + r * 0.02, -0.34 + r * 0.06, 0.04, 0.025, 0.3, Math.PI - 0.3, 6).map((q) => HD(...q)), lw * 0.6, ink);   // (the neck's hackles)
    ell(...HD(-0.12, -0.42), 0.08, 0.066, hc); flush();
    if (P.tongue || P.open) fill(smooth([[-0.17, -0.41], [-0.26, -0.43], [-0.3, -0.38], [-0.24, -0.4], [-0.17, -0.39]], 4).map((q) => HD(...q)), tc);
    fill(smooth([[-0.16, -0.46], [-0.23, -0.46], [-0.28, -0.42], [-0.28, -0.37], [-0.25, -0.41], [-0.2, -0.42], [-0.16, -0.41]], 4).map((q) => HD(...q)), gilt);
    if (P.tongue || P.open) fill(smooth([[-0.16, -0.39], [-0.22, -0.38], [-0.21, -0.36], [-0.16, -0.36]], 3).map((q) => HD(...q)), gilt);
    flush(); ell(...HD(-0.13, -0.43), 0.012, 0.012, "#ffffff", 0, lw * 0.6); flush(); o.push({ pts: arc(...HD(-0.133, -0.43), 0.006, 0.006, 0, 2 * Math.PI, 10), col: "#000", w: 0 });
    if (P.crown) { const cy = -0.49; fill([HD(-0.17, cy), HD(-0.07, cy), HD(-0.06, cy - 0.06), HD(-0.09, cy - 0.03), HD(-0.12, cy - 0.07), HD(-0.15, cy - 0.03), HD(-0.18, cy - 0.06)], gilt); flush(); }
    return fitArt(o, place); }
  // an acanthus leaf: out from base, broad in its middle, its end rolled into a scroll (dir as curled), lobes off its outer edge
  const leafCurl = (base, ang, len, w, dir, roll = 1.1, lobes = 2) => { const pts = [base], out = [], N = 48;
    // (the leaf walked by its heading: first a gentle S, bowing down then back out; then its end rolled into a volute,
    // turning dir-wise -- for a leaf hanging down and out, that rolls up and outward -- the steps shortening as it winds)
    let a = ang, p = base;
    for (let i = 1; i <= N; i++) { const t = i / N, sl = P.sleaf ?? 0.5;
      if (t <= sl) a = ang + dir * (P.lbend ?? 0.9) * t / sl;   // (lbend: the turn over the leaf's run, radians -- hanging steeply, bending out)
      else { const u = (t - sl) / (1 - sl); a = ang + dir * ((P.lbend ?? 0.9) + roll * Math.PI * u ** 1.3); }
      const st = len / N * (t <= sl ? 1.1 : 1.25 * (P.vol ?? 1) * (1 - 0.6 * (t - sl) / (1 - sl)));   // (vol: the volutes' size)
      p = [p[0] + Math.cos(a) * st, p[1] + Math.sin(a) * st]; pts.push(p); }
    const L = [], R = [], n = pts.length;
    for (let j = 0; j < n; j++) { const t = j / (n - 1), a = pts[Math.min(n - 1, j + 1)], b = pts[Math.max(0, j - 1)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, nx = -(a[1] - b[1]) / l, ny = (a[0] - b[0]) / l;
      const hw = w / 2 * (t < 0.45 ? 0.45 + 0.55 * Math.sin(Math.PI / 2 * t / 0.45) : 0.12 + 0.88 * (1 - (t - 0.45) / 0.55) ** 1.6);
      L.push([pts[j][0] + nx * hw, pts[j][1] + ny * hw]); R.push([pts[j][0] - nx * hw, pts[j][1] - ny * hw]); }
    out.push([...L, ...R.reverse()]);
    for (let k = 0; k < lobes; k++) { const j = Math.round(n * (0.18 + 0.16 * k)), e0 = L[j], e1 = L[j + 3], dx = e1[0] - e0[0], dy = e1[1] - e0[1], l = Math.hypot(dx, dy) || 1;   // (lobes: small points off the leaf's upper edge, leaning toward its tip)
      out.push([e0, e1, [e1[0] + dx / l * w * 0.35 + dy / l * w * 0.45 * (P.lobeside ?? 1), e1[1] + dy / l * w * 0.35 - dx / l * w * 0.45 * (P.lobeside ?? 1)]]); }
    if (P.lines) lights.push(L.slice(3, Math.round(n * 0.75)).map((q, j) => [q[0] + (pts[j + 3][0] - q[0]) * 0.35, q[1] + (pts[j + 3][1] - q[1]) * 0.35]));
    return out; };
  const style = P.comb ? "comb" : P.spikes ? "spikes" : P.fan ? "fan" : P.round ? "round" : P.strips ? "strips" : (P.out || P.down) ? "fan" : "strips";
  const sharp = style === "spikes" || P.sharp ? 0.12 : 0.5;   // (sharp: pointed feathers anyway)                      // (spikes: pointed feathers, the tail's too)
  const lift = (P.lift ?? (P.down ? -25 : P.out ? 30 : 62)) * Math.PI / 180, nf = Math.round(P.feathers ?? (style === "strips" ? 7 : 8)), rows = Math.round(P.rows ?? 1);
  // ---- THE HEADS' PLACES first: the wings are kept clear of them (heads, beaks, tongues, crowns -- a margin round them)
  let rise = 0;                                                      // (the necks lengthened, when a wing would cover a head)
  // (bow K: the head lowered toward the breast, K of the way, and turned aside to the side it faces -- Iowa's, holding the streamer in its beak)
  const BOW = P.bow ?? 0;
  const neckTop = (h) => [h * (heads.length > 1 ? (P.necks ?? 0.1) : 0.035) + h * 0.07 * BOW, BOW * 0.2 - 0.27 - rise - (P.neck ?? 0) - (heads.length > 1 ? Math.max(0, (P.necks ?? 0.1) - 0.1) * 0.6 : 0)];   // (necks n: two heads that far apart, the necks diverging up)
  const headZone = () => heads.flatMap((h) => { const [hx, hy] = neckTop(h), F = (u, v) => [hx + h * u, hy + v], m = Array.isArray(P.inner) && Array.isArray(P.outer) ? 0.004 : 0.022;   // (drawn wings: only a touch kept clear)
    const z = [arc(hx, hy, 0.068 + m, 0.058 + m, 0, 2 * Math.PI, 20), [F(0.02, -0.04 - m), F(0.125 + m, -0.03 - m), F(0.135 + m, 0.05 + m), F(0.02, 0.05 + m)]];
    if (P.tongue) z.push([F(0.06, -0.005 - m), F(0.175 + m, -0.01 - m), F(0.18 + m, 0.06 + m), F(0.06, 0.05 + m)]);
    if (P.crowns || (P.crown && heads.length === 1)) z.push([[hx - 0.06 - m, hy - 0.115 - m], [hx + 0.06 + m, hy - 0.115 - m], [hx + 0.06 + m, hy - 0.03], [hx - 0.06 - m, hy - 0.03]]);
    if (P.nimbus) z.push(arc(hx, hy, 0.1 + m, 0.1 + m, 0, 2 * Math.PI, 20));
    return z; });
  const inPoly = ([x, y], q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const clash = (polys) => { const Z = headZone(); return polys.some((q) => Z.some((z) => q.some((p) => inPoly(p, z)) || z.some((p) => inPoly(p, q)))); };
  // a curve's point at a share of its length (the feathers' ends are spread evenly along an edge)
  const along = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return (t) => { const L = t * c[c.length - 1]; let i = 1; while (i < c.length - 1 && c[i] < L) i++; const r = (L - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]; }; };
  const ray = (a, b) => [a, Math.atan2(b[1] - a[1], b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1])];
  // ---- THE TAIL, from under the body: a fan (its feathers' ends on an arc), a trefoil, pointed, or spine: a middle
  // feather with a pointed end and pairs of feathers off it, slanting down and out, their ends on two straight lines
  const nt = Math.round(typeof P.tail === "number" ? P.tail : 5), spread = (typeof P.fan === "number" ? P.fan : 70) * Math.PI / 180, TL = P.long ?? 1;
  if (P.acanthus) { const np = Math.round(P.acanthus === true ? 3 : P.acanthus), top = P.tailtop ?? 0.12, L0 = 0.3 * TL, wq = 0.07 * (P.curlw ?? 1), stepY = L0 * (P.leafstep ?? 0.3);
    // (acanthus n: the tail a stem with n pairs of leaves down it -- broad, their ends scrolled up and outward, lobed --
    // the upper pairs out more level, the lower ones down; a flame-shaped leaf at its foot: Austria's)
    const yEnd = top + stepY * (np - 1) + L0 * 0.6;
    fill(band([[0, 0.05], [0, yEnd - L0 * 0.3]], 0.08, 0.05), body);   // (the stem)
    { const y0 = yEnd - L0 * 0.4, fl = L0 * 0.6 * (P.flame ?? 1),   // (flame k: the foot leaf that much as long)
      fw2 = wq * 1.5; { const wv = P.flamewave ?? 1; fill(band(smooth([[0, y0], [0.012 * wv, y0 + fl * 0.4], [-0.008 * wv, y0 + fl * 0.75], [0.004 * wv, y0 + fl]], 6), fw2, 0.004), body); }   // (flamewave k: its waving; 0 straight)   // (the flame leaf at its foot, waved)
      if (P.lines) lights.push([[-fw2 * 0.15, y0 + fl * 0.1], [0.005, y0 + fl * 0.45], [-0.012, y0 + fl * 0.8]]); }
    for (let k = 0; k < np; k++) { const f = np === 1 ? 0 : k / (np - 1), y = top + stepY * k, len = L0 * (P.leaflen ?? 1.15) * (1 - 0.35 * f), dn = ((P.leafdown ?? 38) + (P.leafsteep ?? 40) * f) * Math.PI / 180;   // (the top pairs longest and most outward, the lower ones hanging closer to the stem)   // (leafdown: the top pair's angle below level, degrees)
      for (const sd of [-1, 1]) { const a = sd > 0 ? dn : Math.PI - dn;
        const qs = leafCurl([sd * 0.02, y], a, len, wq * (1 - 0.15 * f), sd > 0 ? -1 : 1, P.roll ?? 1.1, 2);
        for (const q of qs) fill(q, body);
        if (P.lines) { flush(); o.push({ pts: qs[0].slice(4, -4), col: "#ffffff", w: 0.0035 }); } } }   // (lines: each leaf edged light, parting it from those under it)
    flush(); for (const q of lights.splice(0)) o.push({ pts: q, col: "#ffffff", w: 0.004 }); }
  else if (P.curls) { const n = Math.round(P.curls === true ? 9 : P.curls), sp = (typeof P.fan === "number" ? P.fan : 70) * Math.PI / 180, L0 = 0.3 * TL, wq = 0.06 * (P.curlw ?? 1);
    // (curls n: the tail leaves on a stem -- Austria's acanthus: rows of tapering leaves from points down the stem, the
    // outer ones out and down, their tips curled outward and down; the middle ones straight down; currows: how many rows)
    const rowsN = Math.round(P.currows ?? 2);
    fill(band([[0, 0.05], [0, (P.tailtop ?? 0.06) + L0 * 0.5]], 0.09, 0.04), body);   // (the stem)
    for (let row = 0; row < rowsN; row++) { const m = n - 2 * row; if (m < 1) break;
      for (let i = 0; i < m; i++) { const u = m === 1 ? 0.5 : i / (m - 1), off = (u - 0.5) * 2, a = Math.PI / 2 + off * sp / 2 * (1 - 0.25 * row), side = off < 0 ? 1 : -1;
        const base = [0, (P.tailtop ?? 0.06) + row * L0 * 0.22 + Math.abs(off) * 0.02],   // (tailtop: where the leaves start)
           len = L0 * (1 - 0.18 * row) * (1 - 0.25 * Math.abs(off));
        if (Math.abs(off) < 0.05) { const ln = len * (row ? 0.9 : 1.05); fill(band([base, [base[0] + 0.012, base[1] + ln * 0.5], [base[0], base[1] + ln]], wq * 1.6, 0.003), body);   // (the middle leaf, pointed)
          if (P.lines) lights.push([[base[0], base[1] + len * 0.2], [base[0], base[1] + len * 0.9]]); continue; }
        fill(curled(base, a, len, wq * (1 - 0.15 * row), side, P.roll ?? 0.55, 0.12), body); } }
    flush(); for (const q of lights.splice(0)) o.push({ pts: q, col: "#ffffff", w: 0.004 }); }   // (roll: how far the tips curl; the tail's light lines under what comes after)
  else if (P.fronds) { const cw = P.stem ?? 0.05, yF = 0.1 + 0.18 * TL, k = Math.max(3, Math.round(P.fronds === true ? 5 : P.fronds)), L = 0.16 * TL, W = (lw || 0.008);   // (fronds n: a column down from the body, then n feathers out of its end, each curving out and curled up at its tip -- Brandenburg's)
    fill([[-cw, 0.05], [cw, 0.05], [cw * 0.9, yF + 0.01], [-cw * 0.9, yF + 0.01]], body);
    for (let i = 0; i < k; i++) { const t = (i - (k - 1) / 2) / ((k - 1) / 2), sx = Math.sign(t) || 1, a = Math.abs(t), fs = P.fspread ?? 1, ex = t * 0.17 * fs, ey = yF + L * (1 - 0.35 * a * fs);   // (fspread K: the feathers K times as widely spread)
      const q = a < 0.01 ? [[0, yF], [0, yF + L * 0.6], [0.01, yF + L * 1.05]] : [[t * 0.02, yF], [t * 0.05 * fs, yF + L * 0.7], [ex, ey], [ex + sx * 0.04, ey - 0.03 - 0.02 * a], [ex + sx * 0.015, ey - 0.05 - 0.02 * a]];
      const fw = 0.05 * (P.frondw ?? 1), sp = smooth(q, 5); pen(sp, fw + W * 2, ink); pen(sp, fw, body); }   // (frondw K: the feathers K as broad -- Greater Poland's)
    fill([[-cw, 0.05], [cw, 0.05], [cw * 0.9, yF + 0.01], [-cw * 0.9, yF + 0.01]], body); }
  else if (P.flare) { const cw = P.stem ?? 0.06, yF = 0.1 + 0.2 * TL, fwid = typeof P.flare === "number" ? P.flare : 0.16, yB = yF + 0.17 * TL, lob = Math.max(1, nt);   // (flare: a column down from the body, then a short fan flaring to flare n half wide, its end in nt points -- the Bundesadler's)
    const bot = []; for (let i = 0; i <= 2 * lob; i++) { const x = fwid - 2 * fwid * i / (2 * lob), pt = i % 2 === 1; bot.push([x * (pt ? 1 : 0.92), yB + (pt ? 0.03 : -0.025) - 0.07 * (Math.abs(x) / fwid) ** 1.5]); }   // (the points on a curve, the middle lowest)
    const sideR = quad([cw, yF - 0.06], [cw, yF + 0.04], bot[0], 6);
    fill([[-cw, 0.05], [cw, 0.05], ...sideR, ...bot.slice(1, -1), ...sideR.slice().reverse().map(([x, y]) => [-x, y])], body); }
  else if (Array.isArray(P.tailshape)) { const t = P.tailshape; fill(smooth([...t, ...t.slice(0, -1).reverse().map(([x, y]) => [-x, y])], 4), body); }   // (tailshape x,y ...: the tail's outline, its right half top to bottom, mirrored; a point twice: a sharp corner -- Moravia's, Silesia's)
  else if (P.trefoil) for (const a of [-0.5, 0, 0.5]) ell(Math.sin(a) * 0.1, 0.25 + Math.cos(a) * 0.05, 0.06, 0.09, body, a);
  else if (P.pointed) fill([[-0.07, 0.12], [0.07, 0.12], [0.1, 0.3], [0, 0.42], [-0.1, 0.3]], body);
  else if (P.spine) { const pairs = Math.max(1, Math.floor((nt - 1) / 2)), y0 = 0.12, y1 = 0.12 + 0.32 * TL;
    const tb = P.tailbend ?? bend;                                  // (tailbend k: the tail's own bend -- minus: arched, the end hooked down)
    const side = (b, t, w, s) => { const L = Math.hypot(t[0] - b[0], t[1] - b[1]), up = upward(Math.atan2(t[1] - b[1], t[0] - b[0]));
      const c = quad(b, [b[0] + (t[0] - b[0]) * 0.6 - up[0] * L * tb, b[1] + (t[1] - b[1]) * 0.6 - up[1] * L * tb], t, 8);
      if (P.blunt) { const e = c[c.length - 1], p = c[c.length - 2], ea = Math.atan2(e[1] - p[1], e[0] - p[0]), bd = band(c, w * (P.clubbed ? 0.65 : 1), w * (P.clubbed ? 1.15 : 0.9)), cw = w * (P.clubbed ? 0.57 : 0.45);   // (blunt: as the wings' feathers)
        return [...bd.slice(0, c.length), ...arc(e[0], e[1], cw, cw, ea - Math.PI / 2, ea + Math.PI / 2, 8), ...bd.slice(c.length)]; }
      return [...c.map(([x, y]) => [x, y - w * 0.5]), [t[0] + s * w * 0.15, t[1] + w * 0.35], [t[0] - s * w * 0.5, t[1] + w * 0.15], ...c.slice(0, -1).reverse().map(([x, y]) => [x, y + w * 0.55])]; };
    const root = P.root ?? 0.19;                                    // (root y: where the side feathers leave the stem -- with blunt all from its end, fanned)
    const yd = y1 - 0.03, step = P.tailstep ?? (yd - 0.035 - root) / Math.max(1, pairs - 1);   // (tailstep: the side feathers that far apart)   // (blunt: from root down the column, evenly, above the diamond)
    for (let i = 0; i < pairs; i++) { const y = P.blunt ? root + step * i : 0.19 + (y1 - 0.21) * i / Math.max(1, pairs - 0.4), reach = P.blunt ? 0.175 - 0.022 * i ** 1.4 : 0.16 - 0.025 * i, w = (P.blunt ? 0.046 - 0.004 * i : 0.042) * (P.tailw ?? 1);   // (each lower one a little smaller; tailw: the side feathers that much as broad)
      const drop = reach * (P.droop ?? 0.95);
      for (const s of [-1, 1]) fill(side([s * 0.03, y], [s * reach, y + drop], w, s), body); }
    if (P.blunt) { const ws = P.stem ?? 0.05, W = P.kite ?? 0.085, tip = y1 + 0.075, yz = tip - (P.endl ?? 0.13), wz = ws * 0.9, yw = y0 + (yz - y0) * (P.kitey ?? 0.5), W2 = P.endw ?? 0.08;
      // (blunt: the tail's body a diamond -- stem: its half width at the body, kite: at its widest, kitey of the way down to
      // the waist --, the side feathers out of its sides; under a waist the end feather, a second diamond, endw wide)
      const half = [[ws * 1.6, y0 - 0.06], [ws, y0 + 0.02], [W, yw], [wz, yz], [W2, yz + 0.045], ...quad([W2, yz + 0.045], [W2 * 0.45, (yz + tip) / 2 + 0.03], [0, tip], 8).slice(1)];
      fill([...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])], body); }
    else { const w = 0.062; fill([[-w * 0.85, y0 - 0.04], [w * 0.85, y0 - 0.04], [w * 0.75, y1 - 0.06], [w * 1.35, y1 - 0.03], [0, y1 + 0.1], [-w * 1.35, y1 - 0.03], [-w * 0.75, y1 - 0.06]], body); } }
  else { const tips = along(arc(0, 0.1, 0.27 * TL, 0.27 * TL, Math.PI / 2 - spread / 2, Math.PI / 2 + spread / 2, 24));
    const ord = [...Array(nt).keys()]; if (P.tailout) ord.sort((a, b) => Math.abs(b - (nt - 1) / 2) - Math.abs(a - (nt - 1) / 2));   // (tailout: each feather outlined, the outer ones first, the middle on top -- Serbia's)
    const layers = Math.max(1, Math.round(P.tailrows ?? 1));   // (tailrows n: the fan in n layers, the longest under, each over it shorter and narrower -- Serbia's three)
    for (let k = 0; k < layers; k++) { const f = 1 - 0.24 * k, sp = spread * (1 - 0.18 * k), tk = along(arc(0, 0.1, 0.27 * TL * f, 0.27 * TL * f, Math.PI / 2 - sp / 2, Math.PI / 2 + sp / 2, 24)), n = Math.max(3, nt - k);
      const od = k ? [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2)) : ord;
      const pointed = (fn) => (u) => { const q = fn(u), g = 1 + (P.tailpoint ?? 0) * (1 - Math.abs(2 * u - 1)); return [q[0] * g, 0.1 + (q[1] - 0.1) * g]; };   // (tailpoint K: each feather longer toward the middle, by K at most -- the fan pointed, Romania's)
      for (const i of od) { fill(quill(...ray([0, 0.1], pointed(k ? tk : tips)(n === 1 ? 0.5 : i / (n - 1))), (P.tailw2 ?? 1) * (style === "comb" ? 0.06 : 0.075), sharp), ((P.bald && !P.caruncle) || (P.bars && i % 2)) && headc ? headc : body); if (P.tailout) flush(); } } }   // (bald: the tail white as the head -- the American eagle's)
  // ---- THE WINGS: the bone from the shoulder out to the tip (raised by `lift`), the long quills hung from it, their
  // ends spread evenly along the wing's trailing edge (a curve: the edge reads as one line), then the coverts over the
  // bone's root. spikes (the Albanian's): the wing square -- level along the top, its feathers straight out to one
  // upright line, each end turned down there. A wing that would cover a head is moved out (`push`) until it does not.
  const wing = (s, push) => {
    const S = [s * 0.07, -0.1], R0 = 0.44, tipA = lift, out = [];
    const put = (pts, col = body, edge = lw) => out.push({ pts, col, edge });
    if (style === "spikes") {                                       // (square: the top level, the feathers' ends on an upright)
      const X = s * (0.44 + push * 0.6), top = -0.29, I = [s * (0.19 + push), top], Lo = [s * 0.13, 0.12], w = P.fw ?? 0.05, Xin = X - s * 0.15;
      // (the feathers from the inner curve to the outer, both given top to bottom for the right wing in the eagle's
      // own units -- the body ~0.23 wide about 0,0, y down --, mirrored for the left; by default two uprights, the
      // wing square at both ends of its upper feathers, the top level; the lowest from the body's side)
      const pts = (v, def, sh) => Array.isArray(v) && v.length >= 2 ? v.map(([x, y]) => [s * x + s * sh, y]) : def;
      const curve = (q) => along(q.length > 2 ? smooth(q, 8) : q);
      const inQ = pts(P.inner, [[Xin, top + w / 2], [Xin, -0.04], [s * 0.2, 0.15]], push * 0.6), inner = curve(inQ), outer = curve(pts(P.outer, [[X, top + w / 2], [X, 0.1], [X - s * 0.07, 0.3]], push * 0.6));
      const q0 = inQ[0], qn = inQ[inQ.length - 1], given = Array.isArray(P.inner);
      const deep = Array.from({ length: 25 }, (_, j) => { const u = j / 24, a = inner(u), b = outer(u); return [a[0] + (b[0] - a[0]) * 0.18, a[1] + (b[1] - a[1]) * 0.18]; });   // (the gaps between feathers end inside the wing: its mass a little out along each)
      const nc = [s * (P.notch ?? 0.13), -0.23], hole = arc(0, 0, 0.038, 0.05, Math.PI, 0, 12).map(([x, y]) => [nc[0] + s * x, nc[1] + y]);   // (the hole between neck and wing: round at its bottom, the neck sweeping into the body)
      put(given ? [[s * 0.02, 0.14], [s * 0.04, -0.15], ...hole, [nc[0] + s * 0.04, nc[1] - 0.02], [q0[0] - s * 0.03, q0[1] - w * 0.1], [q0[0] + s * 0.012, q0[1] - w * 0.5], ...deep, [deep[24][0], deep[24][1] + w / 2], [qn[0] - s * 0.06, P.under ? 0.06 : qn[1]], [s * 0.1, P.under ? 0.05 : 0.03]]   // (given: up to the inner curve, a notch left between it and the neck; below the last feather open)
        : [[s * 0.02, 0.14], S, [s * 0.1, -0.2], I, [inQ[0][0] + s * 0.012, top], ...inQ.slice(0, -1).map(([x, y], i) => [x + s * 0.012, i ? y : top]), [qn[0] + s * 0.012, qn[1] + w / 2], Lo]);   // (the wing's inner mass, up to the inner curve)
      for (let i = nf - 1; i >= 0; i--) { const u = i / Math.max(1, nf - 1), b0 = inner(u), b = [b0[0] - s * 0.03, b0[1]], t = outer(u), L = Math.hypot(t[0] - b[0], t[1] - b[1]);
        const a = Math.atan2(t[1] - b[1], Math.abs(t[0] - b[0])), h = w / 2 / Math.cos(a), up = upward(Math.atan2(t[1] - b[1], t[0] - b[0]));
        const c = quad(b, [b[0] + (t[0] - b[0]) * 0.6 - up[0] * L * bend, b[1] + (t[1] - b[1]) * 0.6 - up[1] * L * bend], t, 10);
        if (P.hooks) { const dn = 0.05 + 0.02 * (1 - u), n2 = [t[0] - s * w * 0.55, t[1]], lower = quad(b, [b[0] + (n2[0] - b[0]) * 0.6 - up[0] * L * bend, b[1] + (n2[1] - b[1]) * 0.6 - up[1] * L * bend], n2, 10);
          put([...c.map(([x, y]) => [x, y - h]), [t[0] + s * 0.012, t[1] + h + dn], ...lower.reverse().map(([x, y]) => [x, y + h])]); }   // (hooks: each end turned down)
        else if (P.blunt) { const e = c[c.length - 1], p = c[c.length - 2], ea = Math.atan2(e[1] - p[1], e[0] - p[0]), bd = band(c, w * (P.clubbed ? 0.65 : 1), w * (P.clubbed ? 1.12 : 0.9));   // (clubbed: thin at the root, broad at the end)   // (blunt: the end rounded, the band square to its curve)
          const cw = w * (P.clubbed ? 0.56 : 0.45); put([...bd.slice(0, c.length), ...arc(e[0], e[1], cw, cw, ea - Math.PI / 2, ea + Math.PI / 2, 8), ...bd.slice(c.length)]); }
        else put([...c.map(([x, y]) => [x, y - h]), ...c.reverse().map(([x, y]) => [x, y + h])]); }   // (the end cut square on the outer curve)
      // (under n: short feathers out of the wing's underside, hanging down and out, an open space below them)
      for (let i = 0; i < Math.round(P.under ?? 0); i++) { const b = [s * (0.14 + 0.075 * i), 0.04], t = [s * (0.2 + 0.08 * i), P.undery ?? 0.15], L = Math.hypot(t[0] - b[0], t[1] - b[1]);
        const up = upward(Math.atan2(t[1] - b[1], t[0] - b[0])), c = quad(b, [b[0] + (t[0] - b[0]) * 0.6 - up[0] * L * bend, b[1] + (t[1] - b[1]) * 0.6 - up[1] * L * bend], t, 8);
        const e = c[c.length - 1], p = c[c.length - 2], ea = Math.atan2(e[1] - p[1], e[0] - p[0]), bd = band(c, w * 0.95, w * 0.8);
        put([...bd.slice(0, c.length), ...arc(e[0], e[1], w * 0.4, w * 0.4, ea - Math.PI / 2, ea + Math.PI / 2, 8), ...bd.slice(c.length)]); }
      return out; }
    if (style === "comb" && Array.isArray(P.mass) && Array.isArray(P.roots) && Array.isArray(P.ends)) {
      // (comb, drawn -- the Bundesadler's: mass, the wing's outline, round from the shoulder; roots and ends, the
      // feathers' roots and ends, outermost first; all for the right wing in the eagle's units, mirrored for the left.
      // The feathers hang from the mass, their ends cut along the ends' line; fw: their width)
      const M = (q) => q.map(([x, y]) => [s * (x + push * 0.6), y]), mass = M(P.mass);
      const massPts = smooth([...mass, mass[0], mass[1]], 6).slice(6); if (!P.massover) put(massPts);   // (massover: the mass laid over the feathers' roots, drawn after them -- the quills hang from under it)
      const hi = [], unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
      // (feather sets: roots/ends/feathers/fw, and roots2/ends2/feathers2/fw2, roots3...: groups drawn in turn, the later over the earlier -- Austria's shoulder, primaries, secondaries)
      const sets = [""].concat(["2", "3", "4"].filter((k) => Array.isArray(P["roots" + k]) && Array.isArray(P["ends" + k]))).reverse();
      const cov = P.massover && sets.length > 1 ? sets.shift() : null; if (cov !== null) sets.push(cov);   // (massover: the coverts -- the set first given last -- over the mass, the mass over the others' roots)
      const laid = () => { put(massPts); if (P.outlined || P.inklines) out.push({ pts: [...massPts, massPts[0]], col: ink, line: P.lineW ?? 0.006 }); };
      let R, En, w, nf, rk;
      const paleC = (() => { if (!P.pale) return body; const h = (c) => { c = /^#[0-9a-f]{3}$/i.test(c) ? "#" + [...c.slice(1)].map((x) => x + x).join("") : c; return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); };   // (pale K: the flight feathers -- every row but the top one of coverts -- that share of the way to a pale buff: North Dakota's two-tone wing)
        if (!/^#[0-9a-f]{3,6}$/i.test(body)) return body; const a = h(body), b = [0xd8, 0xd0, 0xbc]; return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * P.pale).toString(16).padStart(2, "0")).join(""); })();
      for (const key of sets) { if (P.massover && key === (cov ?? sets[sets.length - 1]) && !sets.laidDone) { sets.laidDone = true; if (cov === null) { /* one set: mass after it */ } else laid(); }
        const rowC = key ? paleC : body; R = along(M(P["roots" + key]).length > 2 ? smooth(M(P["roots" + key]), 8) : M(P["roots" + key])); { const Ecv = M(P["ends" + key]); En = along(Ecv.length > 2 ? smooth(Ecv, 8) : Ecv); }
        w = P["fw" + key] ?? P.fw ?? 0.055; nf = Math.round(P["feathers" + key] ?? P.feathers ?? 8); rk = P["roundk" + key] ?? P.roundk ?? 0.2;   // (roundk: the share of each feather rounded off at its end; roundk2... per set)
      const tiers = Math.max(1, Math.round(P.tiers ?? 1));
      for (let tier = 0; tier < tiers; tier++) for (let i = 0; i < nf - tier; i++) { const u = (nf - tier) === 1 ? 0.5 : (i + tier * 0.5) / (nf - 1), b = R(u), t0 = En(u), sh = 1 - 0.28 * tier, t = [b[0] + (t0[0] - b[0]) * sh, b[1] + (t0[1] - b[1]) * sh], d = unit([t[0] - b[0], t[1] - b[1]]), n = [-d[1], d[0]];
        const T = unit([En(Math.min(1, u + 0.01))[0] - En(Math.max(0, u - 0.01))[0], En(Math.min(1, u + 0.01))[1] - En(Math.max(0, u - 0.01))[1]]);
        const k = (w / 2) / Math.max(0.3, Math.abs(T[0] * n[0] + T[1] * n[1])), b0 = [b[0] - d[0] * 0.04, b[1] - d[1] * 0.04];   // (the end along the ends' line; the root up into the mass)
        if (P.sabre) { const L = Math.hypot(t[0] - b0[0], t[1] - b0[1]), bd = P.bend ?? 0.08, up = upward(Math.atan2(t[1] - b0[1], t[0] - b0[0])), c = quad(b0, [b0[0] + (t[0] - b0[0]) * 0.55 - up[0] * L * bd, b0[1] + (t[1] - b0[1]) * 0.55 - up[1] * L * bd], t, 10);   // (sabre: the feathers long, curved, tapering to a point -- Austria's)
          if (P.hook) { const piv = c[7], sg = Math.sign(d[0]) || 1;   // (hook k: the tip bent down, k radians over its last quarter)
            for (let j = 8; j < c.length; j++) { const an = P.hook * sg * (j - 7) / (c.length - 8), x = c[j][0] - piv[0], y = c[j][1] - piv[1]; c[j] = [piv[0] + x * Math.cos(an) - y * Math.sin(an), piv[1] + x * Math.sin(an) + y * Math.cos(an)]; } }
          { const L2 = [], R2 = []; for (let j = 0; j < c.length; j++) { const tt = j / (c.length - 1), a2 = c[Math.min(c.length - 1, j + 1)], a1 = c[Math.max(0, j - 1)], dd = unit([a2[0] - a1[0], a2[1] - a1[1]]), ww = w / 2 * (P.roundtip ? (tt < 1 - rk ? 1 : Math.sqrt(Math.max(0, 1 - ((tt - 1 + rk) / rk) ** 2))) : P.leafy ? (tt < 0.62 ? 0.35 + 0.65 * Math.sin(Math.PI / 2 * tt / 0.62) : Math.max(0, 1 - (tt - 0.62) / 0.38) ** 1.25) : tt < 0.35 ? 1 : Math.max(0, 1 - (tt - 0.35) / 0.65) ** 0.85);   // (leafy: narrow at the root, broadest two thirds out, then to a point)   // (a blade: broad most of its length, then to a point)
              L2.push([c[j][0] - dd[1] * ww, c[j][1] + dd[0] * ww]); R2.push([c[j][0] + dd[1] * ww, c[j][1] - dd[0] * ww]); }
            put([...L2, ...R2.slice().reverse()], rowC); if (P.outlined) out.push({ pts: [...L2.slice(1), ...R2.slice(1).reverse()], col: ink, line: P.lineW ?? 0.006, inorder: true });   // (outlined: each feather edged in the outline's colour, over those under it -- Serbia's)
            if (P.lines) { const lowE = L2.reduce((a, p) => a + p[1], 0) > R2.reduce((a, p) => a + p[1], 0) ? L2 : R2;   // (lines: a light line inside the feather's lower edge)
              hi.push(lowE.slice(2, -2).map(([x, y], j) => [x + (c[j + 2][0] - x) * 0.3, y + (c[j + 2][1] - y) * 0.3])); } }
          if (P.ragged) { const m = c[6], q = c[9]; put(band(quad(m, [(m[0] + q[0]) / 2 + n[0] * w * 0.6, (m[1] + q[1]) / 2 + n[1] * w * 0.6], [q[0] + n[0] * w * 1.1, q[1] + n[1] * w * 1.1], 4), w * 0.45, 0.002)); }   // (ragged: a barb split off near the tip)
          continue; }
        put([[b0[0] + n[0] * w / 2, b0[1] + n[1] * w / 2], [t[0] + T[0] * k * Math.sign(T[0] * n[0] + T[1] * n[1] || 1), t[1] + T[1] * k * Math.sign(T[0] * n[0] + T[1] * n[1] || 1)], [t[0] - T[0] * k * Math.sign(T[0] * n[0] + T[1] * n[1] || 1), t[1] - T[1] * k * Math.sign(T[0] * n[0] + T[1] * n[1] || 1)], [b0[0] - n[0] * w / 2, b0[1] - n[1] * w / 2]]); } }
      if (P.massover && cov === null) laid();
      if (P.scallops && Array.isArray(P.arm)) { const sl = P.scalon ? M(P["roots" + (P.scalon === 1 ? "" : P.scalon)] || P.arm) : M(P.arm), A0 = along(sl.length > 2 ? smooth(sl, 8) : sl), nr = Math.round(P.scallops), sz = P.scal ?? 0.032;
        // (scallops n: n rows of short rounded coverts hung under the wing's bone (scalon K: along the roots of feather set K instead), overlapping like scales -- Montenegro's, Serbia's; scal: their radius)
        let L = 0; for (let j = 1; j <= 40; j++) { const p0 = A0((j - 1) / 40), p1 = A0(j / 40); L += Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); }
        for (let r = nr - 1; r >= 0; r--) { const m = Math.max(2, Math.round(L * (1 - 0.12 * r) / (sz * 1.5)));
          for (let i = 0; i < m; i++) { const u = (i + (r % 2) * 0.5 + 0.25) / m * (1 - 0.12 * r); if (u > 1) continue;
            const c = A0(u), cy = c[1] + sz * (0.5 + 1.15 * r), cx = c[0] - s * sz * 0.4 * r, sc = arc(cx, cy, sz, sz * 1.1, 0, Math.PI, 10);
            put(sc); if (P.inklines || P.outlined) out.push({ pts: sc, col: ink, line: P.lineW ?? 0.006 }); } } }
      if (Array.isArray(P.arm)) { const A = smooth(M(P.arm), 8), aw = P.armw ?? 0.07;   // (arm x,y ...: the wing's bone over the feathers' roots, from the shoulder to the wrist; armw: its width)
        const ab = band(A, aw, aw * 0.8); put(ab);
        if (P.inklines) { const n2 = ab.length / 2; out.push({ pts: ab.slice(2, n2), col: ink, line: P.lineW ?? 0.006 }); out.push({ pts: ab.slice(n2, -2), col: ink, line: P.lineW ?? 0.006 }); }   // (its two sides edged)
        if (P.knot) { const c = A[A.length - 1], r = (P.knot === true ? 1 : P.knot) * aw * 0.9, st = [];   // (knot k: a four-pointed star on the wrist, curled -- Poland's)
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3, lc = [c[0] + Math.cos(a) * r * 0.85, c[1] + Math.sin(a) * r * 0.85], lb = arc(lc[0], lc[1], r * 0.42, r * 0.42, 0, 2 * Math.PI, 14); put(lb); if (P.inklines) out.push({ pts: arc(lc[0], lc[1], r * 0.42, r * 0.42, a - 1.3, a + 1.3, 8), col: ink, line: P.lineW ?? 0.006 }); }   // (only their outer edges lined: the lines lie over all)   // (the knot lobed: curls round it)
          { const dk = arc(c[0], c[1], r * 0.95, r * 0.95, 0, 2 * Math.PI, 24); put(dk); }
          for (let i = 0; i < 8; i++) { const a = Math.PI / 4 + i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r * 0.9; st.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
          put(st); if (P.inklines) out.push({ pts: [...st, st[0]], col: ink, line: P.lineW ?? 0.006 }); } }
      if (P.ruff) { const nr = Math.round(P.ruff === true ? 7 : P.ruff);   // (ruff n: small curled coverts down the wing's column, over the feathers' roots)
        for (let i = 0; i < nr; i++) { const u = 0.05 + 0.75 * i / Math.max(1, nr - 1), b = R(u), a = Math.atan2(1, s * 0.6);
          put(curled([b[0] - s * 0.03, b[1] - 0.02], a, 0.09, 0.04, s > 0 ? -1 : 1, 0.9)); } }
      for (const c of hi) out.push({ pts: c, col: P.inklines ? ink : "#ffffff", line: P.lineW ?? 0.006 });   // (inklines: the lines in the outline's colour -- for a light eagle)
      return out; }
    let W = [S[0] + s * Math.cos(tipA) * R0, S[1] - Math.sin(tipA) * R0];
    let E = [S[0] + s * R0 * 0.42, S[1] - Math.sin(tipA) * R0 * 0.62 - 0.1 * Math.cos(tipA)];   // (the elbow: the bone bowed up)
    if (style === "comb") { E = [S[0] + s * R0 * 0.6, S[1] - 0.05]; W = [S[0] + s * R0 * 0.66, S[1] - 0.05 - Math.sin(tipA) * R0 * 0.72]; }   // (out level, then the hand straight up)
    E = [E[0] + s * push * 0.7, E[1]]; W = [W[0] + s * push, W[1]];
    const bone = smooth([S, E, W], 6), at = (t) => { const f = t * (bone.length - 1), i = Math.min(bone.length - 2, Math.floor(f)), r = f - i; return [bone[i][0] + (bone[i + 1][0] - bone[i][0]) * r, bone[i][1] + (bone[i + 1][1] - bone[i][1]) * r]; };
    // (each style's quills at their own angles; their lengths then evened so the ends lie on one smooth curve through
    // the first, the middle and the last one's -- the trailing edge reads as a line, not a ragged row)
    const qs = [];
    for (let i = 0; i < nf; i++) { const u = i / Math.max(1, nf - 1), base = style === "comb" ? at(0.14 + 0.5 * u) : at(0.2 + 0.8 * u);
      let ang, len;
      if (style === "strips") { ang = Math.PI / 2 - s * (0.05 + 0.35 * u ** 1.4) * (P.down ? -0.5 : 1); len = 0.2 + 0.24 * u + (P.down ? 0 : 0.12 * Math.sin(tipA) * u); }
      else if (style === "comb") { ang = Math.PI / 2 + s * 0.03 * u; len = Math.max(0.1, (P.down ? 0.32 : (P.drop ?? 0.2)) - 0.05 * u - base[1]); }   // (straight down side by side, their ends near level)
      else if (style === "fan" && Array.isArray(P.span)) { const [lo, hi] = P.span[0], e = (lo + (hi - lo) * u) * Math.PI / 180; ang = s > 0 ? -e : Math.PI + e; len = (P.flen ?? 0.34) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, u * 1.3))); }   // (span lo,hi: the feathers from lo to hi degrees above level, outward -- Austria's fan; flen: their length)
      else if (style === "fan") { const a0 = Math.PI / 2 - s * 0.1, a1 = Math.PI / 2 - s * (Math.PI / 2 + tipA * 0.9); ang = a0 + (a1 - a0) * u ** 1.1; len = 0.2 + 0.14 * u; }
      else { ang = Math.PI / 2 - s * (0.2 + 1.0 * u); len = 0.12 + 0.06 * u; }
      qs.push([base, ang, len]); }
    if (style !== "comb" && nf > 2) {
      const end = ([b, a, l]) => [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l], m = (nf - 1) / 2, mid = (() => { const p = end(qs[Math.floor(m)]), q = end(qs[Math.ceil(m)]); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; })();
      const e0 = end(qs[0]), e1 = end(qs[nf - 1]), ext = (p, q) => [p[0] + (p[0] - q[0]) * 0.6, p[1] + (p[1] - q[1]) * 0.6];
      const edge = smooth([ext(e0, mid), e0, mid, e1, ext(e1, mid)], 10);
      for (const q of qs) { const [b, a] = q, dx = Math.cos(a), dy = Math.sin(a); let best = Infinity;
        for (let i = 1; i < edge.length; i++) { const [x1, y1] = edge[i - 1], [x2, y2] = edge[i], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
          const t = ((x1 - b[0]) * ey - (y1 - b[1]) * ex) / den, v = ((x1 - b[0]) * dy - (y1 - b[1]) * dx) / den; if (t > 0.04 && v >= 0 && v <= 1) best = Math.min(best, t); }
        if (best < q[2] * 1.6) q[2] = best; } }
    const fw = style === "comb" ? 0.62 * R0 * 0.5 * 0.62 / Math.max(1, nf - 1) * (P.gap ?? 1) : style === "strips" ? 0.048 : style === "fan" ? 0.058 : 0.07;
    const qc = (i) => P.patch && i < nf * P.patch ? (headc || "#ffffff") : body;   // (patch K: the innermost K share of the quills in the third colour -- the piping shrike's white)
    for (let i = nf - 1; i >= 0; i--) { put(quill(...qs[i], fw * (P.fwk ?? 1), sharp), qc(i));   // (fwk: the quills that much as broad)
      if (P.ragged) { const [b, a, l] = qs[i]; for (const k of [0.5]) put(quill([b[0] + Math.cos(a) * l * k * 0.6, b[1] + Math.sin(a) * l * k * 0.6], a + s * 0.16 * (k > 0.5 ? 1 : -1) * (style === "fan" ? -1 : 1), l * (1 - k * 0.55), fw * (P.fwk ?? 1) * 0.55, 0.12)); } }   // (ragged: each feather split, barbs off its edge -- Austria's)   // (the outer quills first, the inner over them)
    put([...band(bone, 0.13, 0.06)]);                                  // (the bone, its coverts)
    for (let r = 0; r < rows; r++) for (let j = 0; j < 6; j++) { const t = 0.1 + 0.13 * j + 0.05 * r; if (t > 0.85) continue;
      const [x, y] = at(t); put(quill([x, y + 0.02 + r * 0.04], Math.PI / 2 - s * 0.25, 0.08, 0.06, 0.5), P.shoulder && t < P.shoulder ? (headc || "#ffffff") : undefined); }   // (shoulder K: the coverts on the first K of the bone in the third colour -- the shrike's white shoulder)
    // (the wing's upper edge: a lobed tip at the end of the bone; curl: hooked over, out and down -- the Bundesadler's)
    if (P.curl) put(band(smooth([[W[0] - s * 0.04, W[1] + 0.03], [W[0], W[1] - 0.02], [W[0] + s * 0.06, W[1] - 0.01], [W[0] + s * 0.075, W[1] + 0.04], [W[0] + s * 0.045, W[1] + 0.065]], 5), 0.065, 0.035));
    else put(arc(W[0], W[1], 0.035, 0.03, 0, 2 * Math.PI, 24));
    return out; };
  let push = 0;                                                       // (the necks first lengthened, up to 0.08; then both
  const covered = () => [-1, 1].some((s) => clash(wing(s, push).map((q) => q.pts)));   //  wings moved out alike: the eagle stays symmetric)
  const drawn = (Array.isArray(P.inner) && Array.isArray(P.outer)) || Array.isArray(P.mass);   // (inner and outer given: the wing is where they say)
  while (!drawn && !BOW && rise < 0.08 && covered()) rise += 0.01;   // (bow: the head stays down, in front of the wings)           // (drawn: the necks as given -- neck, necks place the heads)
  while (!drawn && push < 0.3 && covered()) push += 0.01;
  const shafts = [];
  for (const s of [-1, 1]) for (const q of wing(s, push)) { if (q.line && q.inorder) { flush(); o.push({ pts: q.pts, col: q.col, w: q.line }); } else if (q.line) shafts.push(q); else fill(q.pts, q.col, q.edge); }   // (inorder: a line in its place among the feathers, hidden by those over it)
  if (shafts.length) { flush(); for (const q of shafts) o.push({ pts: q.pts, col: q.col, w: q.line }); }   // (the feathers' light shafts, over them)
  flush();
  // ---- THE LEGS, each joined to the next: the thigh from inside the body to the knee (feathered, its feathers' tips
  // round the knee), the shank in gilt from the knee to the foot, the toes from the foot, a claw on each toe's end
  const grips = {};
  const holdL = P.swap ? 1 : -1, feet = {}, spreadL = (P.legs ?? 35) * Math.PI / 180, armed = P.claws || P.armed;
  const HIP = P.hips ?? 0.07, THIGH = P.thigh ?? 0.16, SHANK = P.shank ?? 0.092, ANK = (P.ankle ?? 40.5) * Math.PI / 180;   // (ankle: the shank's angle out from straight down)   // (hips y: where the legs leave the body; thigh, shank: their lengths)
  const knee = (s) => [s * ((P.hipsx ?? 0.06) + Math.sin(spreadL) * THIGH), HIP + Math.cos(spreadL) * THIGH];
  for (const s of [-1, 1]) {
    const hip = [s * (P.hipsx ?? 0.06), HIP], k = knee(s), dir = Math.atan2(k[1] - hip[1], k[0] - hip[0]);
    const TL_ = Math.hypot(k[0] - hip[0], k[1] - hip[1]);             // (the thigh: a rounded lobe from inside the body to past the knee; thighw k: that much as wide)
    const tw = 0.1 * (P.thighw ?? 1.2), kx = [k[0] + Math.cos(dir) * 0.025, k[1] + Math.sin(dir) * 0.025], nx = -Math.sin(dir), ny = Math.cos(dir), pinch = P.pinch ?? 0.3;   // (the thigh: square-ended, as wide at the hip as at the knee, its sides hollowed in -- pinch: by that share)
    const h0 = [hip[0] - Math.cos(dir) * 0.06, hip[1] - Math.sin(dir) * 0.06];   // (its top end well inside the body)
    const side = (sg) => quad([h0[0] + sg * nx * tw / 2, h0[1] + sg * ny * tw / 2], [(h0[0] + kx[0]) / 2 + sg * nx * tw * (1 - 2 * pinch) / 2, (h0[1] + kx[1]) / 2 + sg * ny * tw * (1 - 2 * pinch) / 2], [kx[0] + sg * nx * tw / 2, kx[1] + sg * ny * tw / 2], 10);
    if (P.trousers) { const nt = Math.round(P.trousers === true ? 4 : P.trousers), dn = ny > 0 ? 1 : -1, ux = Math.cos(dir), uy = Math.sin(dir);
      // (trousers n: the thigh one feathered shape, tapering from the body to past the knee, its lower edge n pointed tufts hanging down -- Poland's, Serbia's)
      const tip = [kx[0] + ux * tw * 0.35, kx[1] + uy * tw * 0.35], up = [], lo = [];
      for (let j = 0; j <= 8; j++) { const u = j / 8, c = [h0[0] + (tip[0] - h0[0]) * u, h0[1] + (tip[1] - h0[1]) * u], hw = tw / 2 * (1 - 0.75 * u ** 1.5); up.push([c[0] - dn * nx * hw, c[1] - dn * ny * hw]); }
      for (let i = nt; i >= 0; i--) { const u = 0.2 + 0.8 * i / nt, c = [h0[0] + (tip[0] - h0[0]) * u, h0[1] + (tip[1] - h0[1]) * u], hw = tw / 2 * (1 - 0.75 * u ** 1.5), e = [c[0] + dn * nx * hw, c[1] + dn * ny * hw];
        if (i > 0) { const tl = tw * (P.tuft ?? 0.55) * (1 - 0.3 * u); lo.push(e, [e[0] + s * tl * 0.25 - ux * tl * 0.15, e[1] + tl]); }   // (a tuft: down, a little out)
        else lo.push(e); }
      lo.push([h0[0] + dn * nx * tw / 2, h0[1] + dn * ny * tw / 2]);
      fill([...up, ...lo], body); }
    else fill([...side(1), ...side(-1).reverse()], body);   // (the thigh: from inside the body to the knee)
    if (!P.smooth) for (let i = -1; i <= 1; i++) { const p = [k[0] - Math.cos(dir) * 0.025 - Math.sin(dir) * i * 0.026, k[1] - Math.sin(dir) * 0.025 + Math.cos(dir) * i * 0.026];
      fill(quill(p, (dir + Math.PI / 2) / 2 + i * 0.25, 0.065, 0.042), body); }   // (its feathers' tips over the knee, between the leg's way and down)
    feet[s] = [k[0] + s * Math.sin(ANK) * SHANK, k[1] + Math.cos(ANK) * SHANK];
  }
  flush(); const feetFrom = o.length;                                // (the feet, from here: nofeet leaves them out, feetonly draws them alone -- over what they hold)
  for (const s of [-1, 1]) {
    const k = knee(s), f = feet[s], legc = P.toesbody ? body : P.feettongue ? tonguec : gilt;   // (feettongue: the legs in the tongue's colour -- Silesia's red)   // (toesbody: the shanks and toes in the body's colour, only the claws gilt -- Poland's)
    fill(band([[k[0] - s * 0.01, k[1] - 0.015], f], 0.04 * (P.star ? (P.toew ?? 1) * 0.6 : 1), 0.032 * (P.star ? (P.toew ?? 1) * 0.75 : 1)), legc, lw * 0.7);   // (the shank: from under the knee's feathers)
    const th = Math.atan2(Math.cos(ANK), Math.sin(ANK)), R = (ang) => [s * Math.cos(ang), Math.sin(ang)];   // (the toes turned with the shank; right-wing frame, mirrored)
    if (P.star) { const TO = P.toe ?? 0.075, tw = 0.024 * (P.toew ?? 1);   // (star: four toes spread evenly round the foot, the shank the fifth arm; each claw bent square at its end -- the Bundesadler's)
      for (let i = 0; i < 4; i++) { const ar = th + (i - 1.5) * (P.starang ?? 72) * Math.PI / 180, [dx, dy] = R(ar), t = [f[0] + dx * TO, f[1] + dy * TO];
        fill(band([f, t], tw, tw * 0.9), legc, lw * 0.7);
        const [px, py] = R(ar + Math.PI / 2), cl = TO * (P.clawk ?? 0.38);   // (the claw: square off the toe's end, to one side, pointed)
        const Q = (a, b) => [t[0] + dx * a + px * b, t[1] + dy * a + py * b];   // (the claw a hook off the toe's end, curving to a sharp point)
        if (armed || !P.unarmed) fill([Q(-tw * 0.55, tw * 0.3), Q(tw * 0.45, tw * 0.3), Q(tw * 0.5, tw * 0.3 + cl * 0.55), Q(tw * 0.15, tw * 0.3 + cl * 1.05), Q(-tw * 0.1, tw * 0.3 + cl * 0.5)], armed ? tonguec : legc, lw * 0.5); }
      continue; }
    if (P.grip) { const g = P.grip === true ? 1 : P.grip, c = [f[0] + s * 0.035 * g, f[1] + 0.005];   // (grip: a fist round an upright handle -- the toes curled over it, the claws at the front)
      fill(smooth([[c[0] - 0.045 * g, c[1] - 0.04 * g], [c[0] + 0.03 * g, c[1] - 0.045 * g], [c[0] + 0.05 * g, c[1]], [c[0] + 0.035 * g, c[1] + 0.05 * g], [c[0] - 0.035 * g, c[1] + 0.05 * g], [c[0] - 0.05 * g, c[1]], [c[0] - 0.045 * g, c[1] - 0.04 * g]], 4), legc, lw * 0.7);
      for (let i = 0; i < 3; i++) { const y = c[1] - 0.028 * g + i * 0.028 * g; fill(band([[c[0] - s * 0.04 * g, y], [c[0] + s * 0.035 * g, y + 0.005]], 0.022 * g, 0.022 * g), legc, lw * 0.6);
        if (armed) fill([[c[0] + s * 0.035 * g, y - 0.008 * g], [c[0] + s * 0.06 * g, y + 0.012 * g], [c[0] + s * 0.03 * g, y + 0.01 * g]], tonguec, lw * 0.4); }
      if (P.cuff) fill(band([[c[0] - s * 0.07 * g, c[1] - 0.035 * g], [c[0] - s * 0.07 * g, c[1] + 0.03 * g]], 0.03 * g, 0.03 * g), leafc, lw * 0.6);   // (cuff: a band round the wrist, the chains' colour)
      grips[s] = c; continue; }
    for (let i = 0; i < 3; i++) { const ar = P.splay ? th + (i - 1) * (P.splay === true ? 0.62 : P.splay) + (P.tilt ?? 0) * Math.PI / 180 : th - 0.19 + i * 0.75,   // (splay k: the spread between toes; tilt: the fan turned, degrees)
        // (splay: spread evenly round the shank's way)
      [dx, dy] = R(ar), TO = P.toe ?? 0.075, t = [f[0] + dx * TO, f[1] + dy * TO * 0.87], a = Math.atan2(dy, dx);
      fill(band(quad(f, [(f[0] + t[0]) / 2, (f[1] + t[1]) / 2 - 0.01], t, 4), 0.024 * (P.toew ?? 1), 0.018 * (P.toew ?? 1)), legc, lw * 0.7);   // (toew k: the toes that much as thick)
      if (P.balls) { ell(t[0], t[1], 0.022, 0.014, legc, a, lw * 0.7); }   // (balls: a pad at the toe's end, long along it, the claw out of it)
      if (armed || !P.unarmed) { const [cx, cy] = R(ar + 0.6), c = [t[0] + cx * (P.balls ? 0.045 : 0.035), t[1] + cy * (P.balls ? 0.045 : 0.035)];
        if (P.balls || P.hooked) { const e = P.balls ? [t[0] + Math.cos(a) * 0.022, t[1] + Math.sin(a) * 0.022] : t;   // (hooked: the claw a hook, without the pad)
          const m = [e[0] + Math.cos(a) * 0.02, e[1] + Math.sin(a) * 0.02];
          fill(band(quad(e, m, [m[0] + Math.cos(a + s * 1.3) * 0.022, m[1] + Math.sin(a + s * 1.3) * 0.022], 6), 0.014 * (P.toew ?? 1), 0.002), armed ? tonguec : legc, lw * 0.5); }
        else if (false) { const e = [t[0] + Math.cos(a) * 0.022, t[1] + Math.sin(a) * 0.022], m = [e[0] + Math.cos(a) * 0.02, e[1] + Math.sin(a) * 0.02];   // (with balls: a hook, curving down)
          fill(band(quad(e, m, [m[0] + Math.cos(a + s * 1.3) * 0.022, m[1] + Math.sin(a + s * 1.3) * 0.022], 6), 0.014, 0.002), armed ? tonguec : legc, lw * 0.5); }
        else fill([[t[0] - Math.sin(a) * 0.009, t[1] + Math.cos(a) * 0.009], c, [t[0] + Math.sin(a) * 0.009, t[1] - Math.cos(a) * 0.009]], armed ? tonguec : legc, lw * 0.5); } }
    const HB = P.hind ?? 0.77, ah = th + (P.hindto ?? 162) * Math.PI / 180,   // (hindto: the hind toe's angle from the shank's way, degrees)
    [hx_, hy_] = R(ah), hb = [f[0] + hx_ * (P.toe ?? 0.075) * HB, f[1] + hy_ * (P.toe ?? 0.075) * 0.93 * HB];   // (the hind toe: hind k, its length of a front toe's)
    fill(band(quad(f, [(f[0] + hb[0]) / 2, (f[1] + hb[1]) / 2 - 0.01], hb, 4), (HB >= 0.95 ? 0.024 : 0.022) * (P.toew ?? 1), (HB >= 0.95 ? 0.018 : 0.016) * (P.toew ?? 1)), legc, lw * 0.7);
    if (P.balls) ell(hb[0], hb[1], 0.022, 0.014, legc, Math.atan2(hy_, hx_), lw * 0.7);
    if (armed || !P.unarmed) { const a = Math.atan2(hy_, hx_), [cx, cy] = R(ah - 0.6), cl = (P.balls ? 0.045 : 0.035) * Math.min(1, HB + 0.2), c = [hb[0] + cx * cl, hb[1] + cy * cl];
      fill([[hb[0] - Math.sin(a) * 0.009, hb[1] + Math.cos(a) * 0.009], c, [hb[0] + Math.sin(a) * 0.009, hb[1] - Math.cos(a) * 0.009]], armed ? tonguec : legc, lw * 0.5); }
  }
  flush(); const feetTo = o.length;
  const L = feet[holdL], Rf = feet[-holdL], sL = holdL, sR = -holdL;
  if (P.olive) { const NL = P.olive === true ? 11 : Math.max(3, Math.round(P.olive)), OK = P.olivek ?? 1, OU = (P.oliveup ?? 25) * Math.PI / 180;   // (olive N: N leaves; olivek K: the branch K long; oliveup D: rising D degrees from level -- the Great Seal's 13 leaves, 13 olives)
    const tip = [L[0] + sL * Math.cos(OU) * 0.285 * OK, L[1] - Math.sin(OU) * 0.285 * OK], st = quad([L[0] - sL * 0.03, L[1] - 0.04], [L[0] + sL * 0.12 * OK, L[1] + 0.02 - 0.06 * (OK - 1)], tip, NL + 1);
    pen(st, 0.016, darker(leafc, 0.7));
    // (the olive's leaves: lance-shaped -- broadest a third of the way out, a long point -- angled forward off the twig, by turns either side; berries among them)
    const lance = ([x, y], a, len, w) => { const ux = Math.cos(a), uy = Math.sin(a), at = (u, v) => [x + ux * u - uy * v, y + uy * u + ux * v];
      return curvePts([at(0, 0), at(len * 0.3, w * 0.5), at(len * 0.7, w * 0.36), at(len, 0), at(len * 0.7, -w * 0.36), at(len * 0.3, -w * 0.5)], true, 4); };
        const lk = Math.sqrt(OK), ta2 = Math.atan2(tip[1] - st[0][1], tip[0] - st[0][0]);
    for (let i = 2; i <= NL; i++) { const up = i % 2 ? -1 : 1; fill(lance(st[i], ta2 + up * 0.62, 0.085 * lk, 0.03 * lk), leafc, lw / 2); }
    fill(lance(st[NL], ta2, 0.07 * lk, 0.026 * lk), leafc, lw / 2);
    const NB = Math.round(P.olives ?? 3); flush();
    for (let j = 0; j < NB; j++) { const i = 2 + Math.round((NL - 3) * (j + 0.5) / NB), up = j % 2 ? 1 : -1, nx = -Math.sin(ta2) * up, ny = Math.cos(ta2) * up;
      ell(st[i][0] + nx * 0.02 * lk, st[i][1] + ny * 0.02 * lk, 0.011 * lk, 0.013 * lk, darker(leafc, 0.55), 0, 0); }
    flush(); }
  if (P.sword) { const a = [L[0] - sL * 0.02, L[1] + 0.03], b = [L[0] + sL * 0.06, L[1] - 0.36]; fill(band([a, b], 0.03, 0.012), "#d8d8d8"); flush();
    pen([[L[0] - sL * 0.05, L[1] - 0.02], [L[0] + sL * 0.05, L[1] - 0.005]], 0.018, gear); }
  if (P.sceptre && P.regalia) { const K = P.regalia === true ? 1 : P.regalia, a = [L[0] - sL * 0.035 * K, L[1] + 0.11 * K], b = [L[0] + sL * (P.sclean ?? 0.17) * K, L[1] - 0.36 * K], dx = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), dy = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    // (regalia k: the sceptre long, slanting out over the wing, a staff swelling to knobs, a cross on top; the orb a sphere in the fourth colour, banded, a cross on it -- Montenegro's, Russia's)
    const Pt = (t, v = 0) => [a[0] + (b[0] - a[0]) * t - dy * v, a[1] + (b[1] - a[1]) * t + dx * v];
    fill(band([Pt(0), Pt(0.3), Pt(0.85)], 0.016 * K, 0.026 * K), gear); for (const [t, r] of [[0.0, 0.024], [0.55, 0.03], [0.88, 0.022]]) ell(Pt(t)[0], Pt(t)[1], r * K, r * K, gear);   // (a foot knob, one knop, a collar under the cross)
    const c = Pt(1.0); fill(band([Pt(0.9), [c[0] + dx * 0.04 * K, c[1] + dy * 0.04 * K]], 0.014 * K, 0.014 * K), gear); fill(band([[c[0] - dy * 0.03 * K, c[1] + dx * 0.03 * K], [c[0] + dy * 0.03 * K, c[1] - dx * 0.03 * K]], 0.014 * K, 0.014 * K), gear); flush(); }
  else if (P.sceptre) { pen([[L[0] - sL * 0.02, L[1] + 0.1], [L[0] + sL * 0.05, L[1] - 0.3]], 0.018, gear); ell(L[0] + sL * 0.052, L[1] - 0.31, 0.022, 0.022, gear); flush(); }
  if (P.club) { fill(band([[L[0] - sL * 0.03, L[1] + 0.06], [L[0] + sL * 0.06, L[1] - 0.1], [L[0] + sL * 0.13, L[1] - 0.28]], 0.025, 0.07), gear); flush(); }
  if (P.arrows) { const n = Math.round(P.arrows === true ? 3 : P.arrows);
    const st = Math.min(0.035, 0.24 / Math.max(1, n - 1)), aw = Math.min(1, Math.sqrt(3 / n));   // (aw: many arrows, each the slimmer)   // (a sheaf: every arrow through the grip, the heads fanning above it and the fletchings below, the whole fan narrow however many)
    for (let i = 0; i < n; i++) { const a = -Math.PI * (0.3 + (i - (n - 1) / 2) * st), dx = Math.cos(a) * sR, dy = Math.sin(a), off = 0;
      const c = [Rf[0] - dy * off * sR, Rf[1] + dx * off * sR], b0 = [c[0] - dx * 0.14, c[1] - dy * 0.14], b1 = [c[0] + dx * (0.26 + 0.08 * (1 - aw)), c[1] + dy * (0.26 + 0.08 * (1 - aw))]; pen([b0, b1], 0.018 * aw, gear);
      fill([[b1[0] + dx * 0.08 * aw, b1[1] + dy * 0.08 * aw], [b1[0] - dy * 0.035 * aw, b1[1] + dx * 0.035 * aw], [b1[0] + dy * 0.035 * aw, b1[1] - dx * 0.035 * aw]], gear, 0); flush();
      for (const q of [-1, 1]) pen([[b0[0] + dx * 0.04, b0[1] + dy * 0.04], [b0[0] - q * dy * 0.04 - dx * 0.02, b0[1] + q * dx * 0.04 - dy * 0.02]], 0.014 * aw, gear); } }
  if (P.orb && P.regalia) { const K = P.regalia === true ? 1 : P.regalia, c = [Rf[0] + sR * 0.085 * K, Rf[1] - 0.01 * K], r = 0.07 * K;   // (held out, clear of the wing)
    ell(c[0], c[1], r, r, leafc); flush(); fill(band([[c[0] - r, c[1]], [c[0] + r, c[1]]], 0.016 * K, 0.016 * K), gear); fill(band([[c[0], c[1] - r], [c[0], c[1]]], 0.016 * K, 0.016 * K), gear);
    fill(band([[c[0], c[1] - r], [c[0], c[1] - r - 0.06 * K]], 0.016 * K, 0.016 * K), gear); fill(band([[c[0] - 0.025 * K, c[1] - r - 0.035 * K], [c[0] + 0.025 * K, c[1] - r - 0.035 * K]], 0.016 * K, 0.016 * K), gear); flush(); }
  else if (P.orb) { ell(Rf[0] + sR * 0.03, Rf[1] + 0.02, 0.045, 0.045, gear); flush(); pen([[Rf[0] + sR * 0.03, Rf[1] - 0.025], [Rf[0] + sR * 0.03, Rf[1] - 0.08]], 0.012, gear); pen([[Rf[0] + sR * 0.005, Rf[1] - 0.06], [Rf[0] + sR * 0.055, Rf[1] - 0.06]], 0.012, gear); }
  if (P.whisk) { const top = [Rf[0] + sR * 0.06, Rf[1] - 0.2]; pen([[Rf[0] - sR * 0.01, Rf[1] + 0.06], top], 0.016, gear);
    for (let i = -2; i <= 2; i++) pen(quad(top, [top[0] + sR * 0.04 + i * 0.012, top[1] - 0.04], [top[0] + sR * 0.1 + i * 0.02, top[1] + 0.04], 5), 0.008, gear); }
  // (sickle and hammer -- Austria's --, in what it holds' colour: the sickle in the hoist's foot, the hammer in the
  // other; local u is away from the body, v down)
  const at_ = (F0, sg) => ([u, v]) => [F0[0] + sg * u, F0[1] + v];
  const TK = P.tools ?? 1;                                           // (tools k: the held things that much larger)
  if (P.sickle && grips[sL]) { const g = grips[sL], X = (u, v) => [g[0] + sL * u * TK, g[1] + v * TK];   // (with grip: upright in the fist, the blade a crescent on top, its hollow toward the body)
    const hw = 0.024 * TK;                                          // (the handle slim; a collar under the blade, a knob at its foot)
    pen([X(0, 0.12), X(0, -0.15)], hw, gear); ell(X(0, 0.125)[0], X(0, 0.125)[1], hw * 0.9, hw * 0.9, gear); pen([X(-0.012, -0.1), X(0.012, -0.1)], hw * 1.2, gear);
    const cc = [-0.016, -0.235], R0 = 0.09, th0 = 0.046, blade = [];   // (a crescent of three quarters, thick at the heel, tapering to its point; its hollow toward the body)
    for (let j = 0; j <= 30; j++) { const t = j / 30, a = Math.PI * (0.55 + 1.45 * t); blade.push(X(cc[0] - Math.cos(a) * R0, cc[1] + Math.sin(a) * R0)); }
    for (let j = 30; j >= 0; j--) { const t = j / 30, a = Math.PI * (0.55 + 1.45 * t), r = R0 - th0 * (1 - t) ** 0.9; blade.push(X(cc[0] - Math.cos(a) * r, cc[1] + Math.sin(a) * r)); }
    fill(blade, gear, lw * 0.7); flush(); }
  else if (P.sickle) { const T = at_(L, sL); pen([T([-0.01, 0.05]), T([0.03, -0.07])], 0.022, gear);
    const c = [0.1, -0.12], blade = [...arc(c[0], c[1], 0.085, 0.09, 2.52, 2.52 + 1.4 * Math.PI, 20), ...arc(c[0] + 0.012, c[1] + 0.016, 0.066, 0.07, 2.52 + 1.4 * Math.PI, 2.62, 20)];
    fill(blade.map(T), gear, lw * 0.7); flush(); }
  if (P.hammer && grips[sR]) { const g = grips[sR], X = (u, v) => [g[0] + sR * u * TK, g[1] + v * TK];   // (with grip: upright in the fist, the head across its top)
    fill(band([X(0, 0.12), X(0, -0.2)], 0.026 * TK, 0.018 * TK), gear, lw * 0.7); fill([X(-0.035, -0.195), X(0.11, -0.195), X(0.11, -0.25), X(-0.035, -0.25)], gear, lw * 0.7); flush(); }   // (the head mostly outward)
  else if (P.hammer) { const T = at_(Rf, sR), top = [0.045, -0.15]; pen([T([-0.01, 0.05]), T(top)], 0.022, gear);
    const d = Math.hypot(0.055, 0.2), n = [0.2 / d, 0.055 / d];
    fill(band([T([top[0] - n[0] * 0.035, top[1] - n[1] * 0.035]), T([top[0] + n[0] * 0.06, top[1] + n[1] * 0.06])], 0.05, 0.045), gear, lw * 0.7); flush(); }
  if (P.chains) { flush();                                           // (broken chains: three links hanging from each ankle, the last open)
    const NL = Math.round(typeof P.chains === "number" ? P.chains : 3);   // (chains n: that many links, hanging from the ankle and swinging in)
    for (const s of [-1, 1]) { const f = grips[s] ? [grips[s][0] - s * 0.07, grips[s][1] + 0.02] : feet[s];
      for (let i = 0; i < NL; i++) { const cx = f[0] - s * (0.012 + (NL > 3 ? 0.004 * i + 0.0016 * i * i : 0.018 * i)), cy = f[1] - 0.035 + 0.036 * (i + 1), edge = i % 2 === 1;
        const pts = arc(0, 0, edge ? 0.009 : 0.017, 0.024, i === NL - 1 ? 0.5 : 0, i === NL - 1 ? 2 * Math.PI - 0.5 : 2 * Math.PI, 16).map(([x, y]) => [cx + x * Math.cos(0.35 * s) - y * Math.sin(0.35 * s), cy + x * Math.sin(0.35 * s) + y * Math.cos(0.35 * s)]);
        o.push({ pts, col: lw ? ink : leafc, w: 0.013 + lw * 2, ring: i !== NL - 1 }); o.push({ pts, col: leafc, w: 0.013, ring: i !== NL - 1 }); } } }
  // ---- THE BODY, the necks, the heads
  for (const h of heads) { const [hx, hy] = neckTop(h);
    if (P.nimbus) ell(hx, hy, 0.1, 0.1, gilt, 0); }
  flush();
  const bw = P.broad ?? 1;                                           // (broad n: the body that much wider -- the Bundesadler's)
  if (P.moon && P.moonunder) drawMoon();   // (moonunder: the band over the wings, under the breast -- each half running from the shoulder along its wing: Greater Poland's)
  if (Array.isArray(P.torso)) { const t = P.torso; fill(smooth([...t.map(([x, y]) => [x, y]), ...t.slice(0, -1).reverse().map(([x, y]) => [-x, y])], 4), body); }   // (torso x,y ...: the body's right half, top to bottom, mirrored)
  else fill(smooth([[0, -0.21], [0.085, -0.17], [0.115, -0.06], [0.095, 0.06], [0.045, 0.15], [0, 0.17], [-0.045, 0.15], [-0.095, 0.06], [-0.115, -0.06], [-0.085, -0.17], [0, -0.21]].map(([x, y]) => [x * bw, y]), 4), body);
  for (const h of heads) { const [hx, hy] = neckTop(h), A = [h * 0.015, -0.12], B = [hx, hy + 0.02], K = P.curve ?? 0;   // (neck n: that much longer; curve k: bowed out -- minus: in -- that share of its length)
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / len * h, ny = (B[0] - A[0]) / len * h, sg = nx * h >= 0 ? 1 : -1;
    const path = K ? smooth([A, [A[0] + (B[0] - A[0]) * 0.3 + sg * nx * K * len * 0.7, A[1] + (B[1] - A[1]) * 0.3 + sg * ny * K * len * 0.7], [A[0] + (B[0] - A[0]) * 0.65 + sg * nx * K * len, A[1] + (B[1] - A[1]) * 0.65 + sg * ny * K * len], B], 5) : quad(A, [h * 0.02, -0.2], B, 6);
    fill(band(path, P.neckb ?? 0.12, P.neckw ?? 0.085), P.bald ? hc : body); }   // (neckb: its width at the body)
  const hs = P.head ?? 1;                                           // (head k: the head, beak, tongue and eye that much larger)
  if (P.collar) { for (const h of heads) { const [hx, hy] = neckTop(h), cx = hx * 0.7, cy = hy + 0.075;   // (collar: a white ruff round the neck's base -- the Andean condor's, Ecuador's)
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + 0.9 * i / 8); ell(cx - Math.cos(a) * 0.08, cy + Math.sin(a) * 0.03 - 0.012, 0.036, 0.03, "#ffffff", 0, lw * 0.6); } }
    flush(); }
  if (P.beard) for (const h of heads) { const [hx, hy] = neckTop(h), nb = Math.round(P.beard === true ? 4 : P.beard);   // (beard n: curled feathers down the front of the neck, under the beak, rolled forward -- Austria's)
    for (let i = 0; i < nb; i++) { const b = [hx + h * (0.02 - 0.01 * i) * hs, hy + (0.05 + 0.035 * i) * hs], a = Math.atan2(1, h * (0.9 - 0.15 * i));
      fill(curled(b, a, (0.13 + 0.02 * i) * hs, 0.045 * hs, h > 0 ? -1 : 1, 1.0), hc); } }
  if (P.mane) for (const h of heads) { const [hx, hy] = neckTop(h), nm = Math.round(P.mane === true ? 5 : P.mane);   // (mane n: ragged curled feathers down the back of the neck, rolled back -- Austria's)
    for (let i = 0; i < nm; i++) { const b = [hx - h * (0.04 + 0.012 * i) * hs, hy + (0.0 + 0.04 * i) * hs], a = Math.atan2(1, -h * (1.1 - 0.12 * i));
      fill(curled(b, a, (0.11 + 0.012 * i) * hs, 0.04 * hs, h > 0 ? 1 : -1, 0.9), hc); } }
  for (const h of heads) { const [hx, hy] = neckTop(h), ht = -h * (P.headtilt ?? 0) * Math.PI / 180, hc0 = Math.cos(ht), hs0 = Math.sin(ht);   // (headtilt N: each head turned N degrees, its beak raised)
    const F = (u, v) => { const x = h * u * hs, y = v * hs; return [hx + x * hc0 - y * hs0, hy + x * hs0 + y * hc0]; };
    const nc = Math.round(P.crest === true ? 3 : P.crest ?? 0);       // (crest n: small pointed feathers out of the back of the head)
    for (let i = 0; i < nc; i++) { const p = F(-0.045 - 0.012 * i, 0.012 + 0.03 * i);              // (straight back from the nape, one under another down the neck)
      fill(quill(p, Math.atan2(0.12 + 0.1 * i, -h), 0.07, 0.028, 0.12), hc); }
    if (P.wedge) fill(smooth([F(0.05, -0.05), F(0.0, -0.06), F(-0.07, -0.05), F(-0.115, -0.005), F(-0.07, 0.02), F(-0.05, 0.06), F(0.04, 0.055), F(0.07, 0.0), F(0.05, -0.05)], 3), hc);   // (wedge: the head angular -- a flat crown, the nape a point jutting back: the Bundesadler's)
    else ell(hx, hy, 0.068 * hs * (P.flat ? 1.1 : 1), 0.058 * hs * (P.flat ?? 1), hc);   // (flat k: the head that much as high -- long, low)
    if (P.caruncle) fill(smooth([F(0.075, -0.035), F(0.07, -0.07), F(0.045, -0.085), F(0.03, -0.068), F(0.012, -0.088), F(-0.012, -0.07), F(-0.03, -0.084), F(-0.05, -0.06), F(-0.03, -0.045), F(0.03, -0.045), F(0.075, -0.035)], 3), P.caruncle === true ? "#c8202a" : P.caruncle, lw * 0.6);   // (caruncle: the male condor's comb -- red, fleshy, lobed along the crown from the brow back)
    // the beak: a hook from the brow forward and down; open: a lower mandible apart, the tongue between
    const fv = P.flat ?? 1, Fb = (u, v) => F(u, v * fv);             // (flat: the beak's hook shorter too)
    if (P.gape) { const K = P.gape === true ? 0.45 : P.gape, bk = P.beakk ?? 1, bd = P.beakd ?? 1, R = (u, v, t) => { const du = (u - 0.03) * bk, dv = (v - 0.02) * bd;   /* (beakk K, beakd D: the beak K as long, D as deep -- Montenegro's short deep hooked beaks) */ return Fb(0.03 + du * Math.cos(t) - dv * Math.sin(t), 0.02 + du * Math.sin(t) + dv * Math.cos(t)); };   // (gape K: the beak long and agape -- the upper mandible hooked at its tip, the lower hinged at the gape and dropped K radians, the tongue between, curled up at its end: Geneva's)
      fill(smooth([R(0.03, 0.016, K), R(0.1, 0.026, K), R(0.15, 0.034, K), R(0.155, 0.045, K), R(0.1, 0.042, K), R(0.03, 0.036, K)], 3), gilt, lw * 0.8);   // (the lower mandible)
      if (P.tongue) { const tk = P.tonguek ?? 1, ta = P.tonguerot ?? K / 2, T = (u, v) => R(0.04 + (u - 0.04) * tk / bk, 0.028 + (v - 0.028) * Math.sqrt(tk) / bd, ta)   /* (the tongue its own length whatever the beak's) */, c = smooth(P.tonguecurl ? [T(0.04, 0.028), T(0.12, 0.032), T(0.18, 0.03), T(0.215, 0.012), T(0.225, -0.012), T(0.21, -0.03), T(0.195, -0.022)] : [T(0.04, 0.028), T(0.12, 0.03), T(0.19, 0.03), T(0.215, 0.005), T(0.2, -0.02)], 4)   /* (tonguerot R: the tongue at R radians, not half the jaw's drop; tonguecurl: its tip rolled up and back over -- Montenegro's) */   /* (tonguek K: the tongue K as long, its curl K's root as deep -- Montenegro's) */, n = c.length, L = [], Rr = [];   // (a band along its middle line, tapering)
        for (let i = 0; i < n; i++) { const p = c[Math.max(0, i - 1)], q = c[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = (0.008 - 0.005 * i / (n - 1)) * hs;
          L.push([c[i][0] - (q[1] - p[1]) / d * w, c[i][1] + (q[0] - p[0]) / d * w]); Rr.push([c[i][0] + (q[1] - p[1]) / d * w, c[i][1] - (q[0] - p[0]) / d * w]); }
        fill([...L, ...Rr.reverse()], tonguec, lw * 0.6); }   // (the tongue, out between, its tip rolled up)
      { const U = (u, v) => Fb(0.03 + (u - 0.03) * bk, 0.01 + (v - 0.01) * bd); fill(smooth([U(0.02, -0.03), U(0.09, -0.036), U(0.15, -0.03), U(0.185, -0.008), U(0.19, 0.026), U(0.174, 0.022), U(0.166, 0.004), U(0.12, 0.0), U(0.05, 0.012)], 3), gilt, lw * 0.8); } }   // (the upper mandible, its tip hooked down)
    else if (P.deep) fill(smooth([Fb(0.025, -0.04), Fb(0.07, -0.045), Fb(0.1, -0.025), Fb(0.108, 0.015), Fb(0.095, 0.045), Fb(0.088, 0.018), Fb(0.065, 0.01), Fb(0.04, 0.025), Fb(0.025, 0.02)], 3), gilt, lw * 0.8);   // (deep: the beak short and deep, hooked sharply down -- Poland's)
    else fill(smooth([Fb(0.03, -0.03), Fb(0.08, -0.035), Fb(0.115, -0.015), Fb(0.125, 0.02), Fb(0.105, 0.035), Fb(0.1, 0.012), Fb(0.07, 0.005), Fb(0.035, 0.012)], 3), gilt, lw * 0.8);
    if ((P.tongue || P.open) && !P.gape) fill(smooth([F(0.04, 0.02), F(0.09, 0.035), F(0.085, 0.05), F(0.035, 0.035)], 3), gilt, lw * 0.8);
  }
  flush();
  if (P.scales) { const nr = P.scales === true ? 4 : Math.round(P.scales), k = P.scalek ?? 1, y0 = P.scaley ?? -0.1;   // (scales n: rows of breast feathers; scalek: their size; scaley: the top row's height)
    for (let r = 0; r < nr; r++) for (let i = -4; i <= 4; i++) { const x = (i * 0.035 + (r % 2) * 0.0175) * k, y = y0 + r * 0.055 * k; if (Math.abs(x) > (P.scalew ?? (0.08 - r * 0.005) * Math.max(1, k * 0.9)) - (P.scalew ? r * 0.008 : 0)) continue;   // (scalew: the rows that wide each side)
      o.push({ pts: arc(x, y, 0.02 * k, 0.02 * k, 0.1, Math.PI - 0.1, 8), col: ink, w: 0.006 }); } }
  for (const h of heads) { const [hx, hy] = neckTop(h), F = (u, v) => [hx + h * u * hs, hy + v * hs];
    if (P.tongue && !P.gape) { const tl = typeof P.tongue === "number" ? P.tongue : 1, G = (u, v) => F(0.07 + (u - 0.07) * tl, 0.02 + (v - 0.02) * Math.min(1, tl * 1.3));   // (tongue k: that long)
      fill(smooth([G(0.07, 0.022), G(0.13, 0.035), G(0.16, 0.0), G(0.175, 0.015), G(0.15, 0.05), G(0.07, 0.03)], 3), tonguec, lw * 0.6); flush(); }
    if (P.veye) { o.push({ pts: [F(-0.005, -0.03), F(0.012, -0.012), F(0.03, -0.03)], col: "#ffffff", w: 0.009 * hs }); flush(); }   // (veye: the eye a small white V -- the Bundesadler's)
    else if (P.dot) { ell(F(0.012, -0.012)[0], hy - 0.012 * hs * (P.flat ?? 1), 0.015 * hs, 0.009 * hs, gear, 0, 0); flush(); }   // (a small long oval)   // (dot: the eye a plain round, no pupil, in what it holds' colour -- Albania's)
    else if (!P.noeye) { ell(F(0.012, -0.012)[0], hy - 0.012 * hs, 0.011 * hs, 0.011 * hs, "#ffffff", 0, lw * 0.6); flush(); ell(F(0.014, -0.012)[0], hy - 0.012 * hs, 0.0055 * hs, 0.0055 * hs, "#1a1a1a", 0, 0); flush(); }
    if (P.mural && (P.crowns || P.crown)) { const cy = hy - 0.06, x0 = hx - 0.058, x1 = hx + 0.058;   // (a mural crown: a wall, three towers on it)
      fill([[x0, cy + 0.02], [x1, cy + 0.02], [x1, cy - 0.015], [x0, cy - 0.015]], gilt);
      for (const tx of [-0.042, 0, 0.042]) { const a = hx + tx - 0.016, b = hx + tx + 0.016, t0 = cy - 0.015, t1 = cy - 0.06 - (tx ? 0 : 0.008), m = 0.012;
        fill([[a, t0], [a, t1], [a + m * 0.9, t1], [a + m * 0.9, t1 + m * 0.8], [b - m * 0.9, t1 + m * 0.8], [b - m * 0.9, t1], [b, t1], [b, t0]], gilt); }
      flush(); fill([[hx - 0.007, cy + 0.02], [hx - 0.007, cy - 0.025], [hx + 0.007, cy - 0.025], [hx + 0.007, cy + 0.02]], ink, 0); flush(); }
    if (P.brow) { o.push({ pts: [F(-0.02, -0.03), F(0.01, -0.035), F(0.04, -0.022)], col: ink, w: 0.008 * hs }); }   // (brow: a frowning ridge over the eye)
    if (P.crown5 && (P.crowns || (P.crown && heads.length === 1))) { const k = P.crown5 === true ? 1 : P.crown5, cy = hy - 0.062 * hs, C = (u, v) => [hx + u * k, cy + v * k];   // (crown5 k: a royal crown of five points on a band, k its size -- Poland's)
      const pts = [C(-0.06, 0.012), C(0.06, 0.012), C(0.065, -0.03)]; for (let i = 4; i >= 0; i--) { const x = -0.06 + i * 0.03; pts.push(C(x, -0.07 + (i % 2 ? 0.015 : 0))); if (i) pts.push(C(x - 0.015, -0.035)); } pts.push(C(-0.065, -0.03));
      fill(pts, gilt); for (let i = 0; i < 5; i++) ell(C(-0.06 + i * 0.03, 0)[0], C(0, -0.075 + (i % 2 ? 0.015 : 0))[1], 0.009 * k, 0.009 * k, gilt, 0, lw * 0.5); flush();
      o.push({ pts: [C(-0.06, -0.01), C(0.06, -0.01)], col: darker(gilt, 0.7), w: 0.004 * k }); }
    else if (P.crowns || (P.crown && heads.length === 1)) { const cy = hy - 0.065;
      fill([[hx - 0.05, cy + 0.02], [hx + 0.05, cy + 0.02], [hx + 0.055, cy - 0.03], [hx + 0.025, cy - 0.005], [hx, cy - 0.045], [hx - 0.025, cy - 0.005], [hx - 0.055, cy - 0.03]], gilt); flush(); } }
  if (P.crown && heads.length > 1) { const cy = -0.36;                // (one crown over both heads)
    fill([[-0.08, cy + 0.04], [0.08, cy + 0.04], [0.09, cy - 0.03], [0.045, cy], [0, cy - 0.06], [-0.045, cy], [-0.09, cy - 0.03]], gilt); flush(); }
  // ---- on the breast
  if (P.moon && !P.moonunder) drawMoon();
  function drawMoon() { const r = P.moon === true ? 0.3 : P.moon, cy = P.moony ?? -0.38, c = P.moongilt ? gilt : "#ffffff", e = lw * 0.6;   // (moongilt: in the gilt colour -- Greater Poland's band)   // (moon r: Silesia's crescent -- across the breast and wings, r wide,
    fill([...arc(0, cy, r, r, 0, Math.PI, 40), ...arc(0, cy, r * 0.96, r - 0.075 * (P.moonw ?? 1), Math.PI, 0, 40)], c, e);   // (moonw: its band's width at the middle)   //  its middle cy+r, its horns ending in trefoils, a cross on its middle)
    for (const sx of P.moonplain ? [] : [-1, 1]) { const x = sx * r * 0.95, y = cy - 0.012, k = 0.02 * (P.moonk ?? 1);   // (moonplain: its horns plain points -- Lower Silesia's)
      fill(band([[x, y + 0.01], [x, y - 0.03 * (P.moonk ?? 1)]], 0.016, 0.016), c, e);
      for (const [u, v] of [[0, -2.2], [-1.15, -1.05], [1.15, -1.05]]) ell(x + u * k, y + v * k, k, k, c, 0, e); }
    const m = cy + r - 0.075 * (P.moonw ?? 1) - 0.055, a = 0.042;
    if (!P.nocross) { fill(band([[0, m - a], [0, m + a]], 0.022, 0.022), c, e); fill(band([[-a, m], [a, m]], 0.022, 0.022), c, e); } flush(); }   // (nocross: none on it)
  if (P.crescent) { const r1 = 0.075; fill([...arc(0, -0.02, r1, r1, 0, Math.PI, 16), ...arc(0, -0.045, r1 * 0.78, r1 * 0.72, Math.PI, 0, 16)], "#ffffff", lw * 0.6);
    fill(band([[0, -0.1], [0, 0.06]], 0.018, 0.018), "#ffffff", lw * 0.6); fill(band([[-0.035, -0.06], [0.035, -0.06]], 0.016, 0.016), "#ffffff", lw * 0.6); flush(); }
  if (P.shield || P.us || P.fess) { const SK = P.shieldk ?? 1, x0 = -0.105 * SK, x1 = 0.105 * SK, y0 = -0.12 * SK, yc = -0.05 * SK, bot = (x) => (0.08 + 0.08 * Math.cos(x / x1 * Math.PI / 2) ** 0.7) * SK;   // (shieldk K: the breast shield K times as large)
    const outline = [[x0, y0], [x1, y0], ...Array.from({ length: 13 }, (_, i) => { const x = x1 - (x1 - x0) * i / 12; return [x, bot(x)]; })];
    fill(outline, "#ffffff", lw); flush();
    if (P.fess) { o.push({ pts: [[x0, y0], [x1, y0], [x1, -0.048], [x0, -0.048]], col: tonguec, w: 0 });   // (fess: red, a white band across -- Austria's)
      o.push({ pts: [[x0, 0.015], [x1, 0.015], ...outline.slice(2).filter(([, y]) => y > 0.015)], col: tonguec, w: 0 }); o.push({ pts: outline, col: ink, w: lw * 2 || 0.006, ring: true }); }
    if (P.us) { o.push({ pts: [[x0, y0], [x1, y0], [x1, yc], [x0, yc]], col: "#1f3a93", w: 0 });
      for (let i = 0; i < 6; i++) { const a = x0 + (x1 - x0) * (2 * i + 1) / 13, b = x0 + (x1 - x0) * (2 * i + 2) / 13; o.push({ pts: [[a, yc], [b, yc], [b, bot(b)], [a, bot(a)]], col: "#c8102e", w: 0 }); }
      o.push({ pts: outline, col: darker(gilt, 0.7), w: 0.008, ring: true }); } }
  flush();
  for (const q of lights) o.push({ pts: q, col: "#ffffff", w: 0.004 });
  if (P.feetonly || P.nofeet) { const inF = (i) => i >= feetFrom && i < feetTo; return fitArt(o, place, false, P.feetonly ? inF : (i) => !inF(i)); }
  return fitArt(o, place);
}
// ---- A FIGURE of its parts (figure "pose": a person size high, at its middle): a head, a body, two arms of two parts
// each ending in a hand, two legs -- strokes and discs, not a traced outline. Colours: its clothes, its skin, its legs
// (trousers, boots), its hair or hat. The pose, words and numbers: la / ra the left / right upper arm's angle out from
// hanging (degrees; 90 straight out, 180 straight up), le / re the forearm's bend on from that (so la 30 le 60 holds the
// forearm level); ll / rl a leg's angle out; robe (a gown to the feet: no legs), skirt (to the knees), coat (to mid-shin);
// gown (a woman's: fitted, the skirt flaring; over: an overdress to the thigh, the skirt in the legs colour), bare (arms)
// hat, cap, helmet, hair, long (long hair); kneel (the right leg's knee down); seat (sitting astride, one leg seen, the thigh forward, the shin down: a rider); stream (the cape flying back); steel (the helmet in the clothes' colour); step K (the right foot raised K, set on something); left / right sets it facing (a nose
// shown); cape (a cloak behind, in the hair colour; with a robe in the legs colour); drawn (outlined thin in black, a face
// and a belt drawn in); brown, blond, dark (the hair that colour); tiara (a gold band set with pearls); sharovary (wide trousers into dark
// boots), sash (a broad waist band, its ends hanging), full (wide sleeves), moustache (long, drooping; with drawn) -- a Cossack's dress. beard (full, in the hair colour), frogs N (braid bars across the chest), chest (a bare chest, broad-shouldered, its muscles drawn), furcap (a prince's cap, its crown the clothes' colour, a fur band, a jewel). tricorn (a cocked hat, the brim turned up to three points: an 18th-century soldier's). barefoot (the feet bare: a woodcutter's). The left is the viewer's left.
function figure(pose, place, cloth, skin, legs, hair, sashc, gear, gear2) {
  const P = {}, toks = String(pose || "").trim().split(/\s+/);
  for (let i = 0; i < toks.length; i++) { const t = toks[i]; if (!t) continue; if (NUM1.test(toks[i + 1] ?? "")) P[t] = num(toks[++i]); else P[t] = true; }
  const rad = (d) => d * Math.PI / 180, o = [];
  const limb = (x0, y0, s, a, e, L1, L2) => {                       // (from a shoulder or hip: s -1 left, 1 right; angles out from down)
    const k = [x0 + s * Math.sin(rad(a)) * L1, y0 + Math.cos(rad(a)) * L1], h = [k[0] + s * Math.sin(rad(a + e)) * L2, k[1] + Math.cos(rad(a + e)) * L2];
    return [[x0, y0], k, h];
  };
  const stroke = (pts, w, col) => o.push({ stroke: col, width: w * place.h, d: lineD(place(pts)), join: "round", cap: "round" });
  const disc = (x, y, rx, ry, col) => o.push({ fill: col, d: polyD(place(arc(x, y, rx, ry, 0, 2 * Math.PI, 28))) });
  const fill = (pts, col) => o.push({ fill: col, d: polyD(place(pts)) });
  const HY = -0.43, SH = -0.34, HIP = 0.02, LEG = 0.47, ARM1 = 0.17, ARM2 = 0.15;
  const ll = P.ll ?? 6, rl = P.rl ?? 6, la = P.la ?? 10, ra = P.ra ?? 10, le = P.le ?? 10, re = P.re ?? 10;
  const hc = hair || legs, hcol = P.brown ? "#6a4022" : P.blond ? "#d8b04a" : P.dark ? "#2a1a10" : hc;   // (brown / blond / dark: the hair that colour, the cape still in the fourth)
  if (P.long) fill([[-0.05, HY - 0.02], [0.05, HY - 0.02], [0.062, SH + 0.05], [-0.062, SH + 0.05]], hcol);   // (long hair, behind)
  if (P.cape && P.stream) { const b = P.left ? 1 : -1;   // (stream: the cape flying back from the shoulders, away from the way it faces, in folds -- a rider's)
    fill(curvePts([[0.1 * b, SH - 0.02], [-0.06 * b, SH], [0.05 * b, SH + 0.12], [0.3 * b, SH + 0.1], [0.46 * b, SH + 0.2], [0.4 * b, SH + 0.26], [0.47 * b, SH + 0.34], [0.3 * b, SH + 0.33], [0.12 * b, SH + 0.28]], true, 4), hair || legs); }
  else if (P.cape) fill([[-0.1, SH], [0.1, SH], [0.2, 0.42], [-0.2, 0.42]], P.robe ? legs : hair || legs);   // (a robe hides the legs: its cape in their colour)
  // (the legs: under a robe none; a kneeling right leg folds back)
  if (!P.robe && !P.gown) {
    const Ll = limb(-0.045, HIP, -1, ll, -ll * 0.6, LEG * 0.5, LEG * 0.5);
    const Rl = P.kneel ? [[0.045, HIP], [0.08, HIP + 0.22], [0.2, HIP + 0.24]] : P.step ? [[0.045, HIP], [0.045 + 0.13 * P.step / 0.15, HIP + 0.2], [0.05 + 0.1 * P.step / 0.15, HIP + LEG - P.step]]   // (step K: the right foot raised K, the knee bent forward -- set on something: Virtue's foot on Tyranny)
      : limb(0.045, HIP, 1, rl, -rl * 0.6, LEG * 0.5, LEG * 0.5);
    // (seat: sitting astride, seen from the side -- the near thigh forward toward the way it faces, the shin hanging from the knee; the far leg hidden by the mount: a rider)
    const sd = P.left ? -1 : 1, Sl = [[0.02 * sd, HIP], [0.15 * sd, HIP + 0.1], [0.11 * sd, HIP + 0.1 + LEG * 0.5]];
    for (const L of P.seat ? [Sl] : [Ll, Rl]) { const f = L[2];
      if (P.sharovary) {                                              // (sharovary: wide trousers, ballooning from the hip below the knee, gathered into the boot -- the Cossack's)
        const pt = (t) => t < 0.5 ? [L[0][0] + (L[1][0] - L[0][0]) * t * 2, L[0][1] + (L[1][1] - L[0][1]) * t * 2] : [L[1][0] + (L[2][0] - L[1][0]) * (t - 0.5) * 2, L[1][1] + (L[2][1] - L[1][1]) * (t - 0.5) * 2];
        const ts = Array.from({ length: 12 }, (_, i) => i / 11 * 0.8), side = (sg) => ts.map((t) => { const p = pt(t), q = pt(Math.min(1, t + 0.02)), dx = q[0] - p[0], dy = q[1] - p[1], h = Math.hypot(dx, dy) || 1, w = 0.045 + 0.06 * Math.sin(Math.PI * Math.min(1, t / 0.8) * 0.92); return [p[0] - sg * dy / h * w, p[1] + sg * dx / h * w]; });
        fill(curvePts([...side(1), ...side(-1).reverse()], true, 4), legs); stroke([pt(0.76), f], 0.06, darker(legs, 0.55)); disc(f[0] + (L[2][0] < 0 ? -0.025 : 0.025), f[1] + 0.005, 0.045, 0.02, darker(legs, 0.55)); }   // (the boot below, dark)
      else { stroke(L, 0.075, legs); disc(f[0] + (P.left ? -0.02 : P.right ? 0.02 : 0), f[1] + 0.005, 0.04, 0.02, P.barefoot ? skin : legs); } }   // (barefoot: the feet in the skin's colour, the trousers to the ankle)
  }
  // (the body: shoulders to hips, or a gown flaring to the feet)
  const hem = P.robe ? 0.48 : P.coat ? 0.34 : P.skirt ? 0.24 : HIP + 0.03, flare = P.robe ? 0.17 : P.coat ? 0.13 : P.skirt ? 0.14 : 0.085;
  if (P.gown) {                                                      // (a woman's gown: a bodice, the waist in, the skirt flaring in folds)
    const W = -0.13, skirt = Array.from({ length: 9 }, (_, i) => [-0.16 + 0.04 * i, 0.48 + (i % 2 ? -0.012 : 0)]);
    fill([[-0.07, SH - 0.015], [0.07, SH - 0.015], [0.085, SH + 0.03], [0.055, W], [0.16, 0.48], ...skirt.reverse(), [-0.16, 0.48], [-0.055, W], [-0.085, SH + 0.03]], P.over ? legs : cloth);
    if (P.over) fill([[-0.07, SH - 0.015], [0.07, SH - 0.015], [0.085, SH + 0.03], [0.058, W], [0.12, 0.1], [0.03, 0.16], [-0.05, 0.12], [-0.12, 0.08], [-0.058, W], [-0.085, SH + 0.03]], cloth);
  } else if (P.chest) {                                             // (chest: a bare chest -- broad at the shoulders, narrowing to the waist; drawn, the pectorals and the line down the middle in the skin's shade)
    fill([[-0.08, SH - 0.02], [0.08, SH - 0.02], [0.118, SH + 0.025], [0.105, SH + 0.09], [0.075, HIP - 0.07], [-0.075, HIP - 0.07], [-0.105, SH + 0.09], [-0.118, SH + 0.025]], cloth); fill([[-0.078, HIP - 0.075], [0.078, HIP - 0.075], [0.085, hem], [-0.085, hem]], legs);   // (the trousers up to the waist)
    if (P.drawn) { const sh = darker(cloth, 0.72); for (const sg of [-1, 1]) stroke([[sg * 0.085, SH + 0.05], [sg * 0.07, SH + 0.085], [sg * 0.035, SH + 0.095], [sg * 0.006, SH + 0.085]], 0.007, sh); stroke([[0, SH + 0.1], [0, HIP - 0.1]], 0.006, sh); } }
  else fill([[-0.075, SH - 0.015], [0.075, SH - 0.015], [0.1, SH + 0.02], [0.09, HIP - 0.08], [flare, hem], [-flare, hem], [-0.09, HIP - 0.08], [-0.1, SH + 0.02]], cloth);
  if (P.sash) { const sc = sashc || darker(cloth, 0.72);   // (in the fifth colour, else the coat's shade)
    fill([[-0.095, HIP - 0.1], [0.095, HIP - 0.1], [0.098, HIP - 0.05], [-0.098, HIP - 0.05]], sc);   // (sash: a broad band at the waist, its ends hanging at the left)
    fill([[-0.07, HIP - 0.06], [-0.04, HIP - 0.06], [-0.05, HIP + 0.1], [-0.085, HIP + 0.09]], sc); }
  if (P.frogs) { const fc = sashc || "#f0c020", n = Math.round(P.frogs), y0 = SH + 0.035, y1 = HIP - 0.11;   // (frogs N: N braid bars across the chest, shoulders to waist -- a kaftan's frogging, in the fifth colour; under the arms)
    for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / Math.max(1, n - 1); stroke([[-0.045, y], [0.045, y]], 0.012, fc); } }
  // (the arms, sleeves to the wrist -- bare: no sleeves --, a hand at the end)
  if (P.apron) { const ac = sashc || darker(cloth, 0.62);   // (apron: a smith's leather apron, the bib from the chest, widening down past the knees, a strap round the neck; in the fifth colour, else the coat's shade)
    stroke([[-0.035, SH + 0.045], [0, SH - 0.03], [0.035, SH + 0.045]], 0.01, ac); fill([[-0.055, SH + 0.04], [0.055, SH + 0.04], [0.065, HIP - 0.06], [0.12, HIP + 0.24], [-0.12, HIP + 0.24], [-0.065, HIP - 0.06]], ac); }
  const HAND = {}, ELB = {};
  for (const [s, a, e] of [[-1, la, le], [1, ra, re]]) { const A = limb(s * 0.085, SH + 0.025, s, a, e, ARM1, ARM2); stroke(A, P.bare ? 0.045 : P.full ? 0.08 : 0.06, P.bare ? skin : cloth);   /* (full: wide sleeves) */ disc(A[2][0], A[2][1], 0.03, 0.03, skin); HAND[s] = A[2]; ELB[s] = A[1]; }
  // (held, each in the hand its arm ends in -- staff S, sword S, scales S: S -1 the left hand, 1 the right -- so the thing moves with the arm;
  //  the sixth colour the wood or metal, the seventh the cap; the hand drawn again over the grip)
  { const gc = gear || "#6a4a2a", g2 = gear2 || "#c8102e", grip = [];
    if (P.staff && HAND[Math.sign(P.staff)]) { const h = HAND[Math.sign(P.staff)], top = h[1] - (P.stafftop ?? 0.3);   // (staff: a pole standing on the ground, up through the hand; stafftop K: K above it)
      stroke([[h[0], 0.48], [h[0], top]], 0.014, gc); grip.push(h);
      if (P.pileus) fill(curvePts([[h[0] - 0.03, top + 0.012], [h[0] - 0.034, top - 0.03], [h[0] - 0.005, top - 0.058], [h[0] + 0.035, top - 0.05], [h[0] + 0.022, top - 0.03], [h[0] + 0.03, top + 0.012]], 4), g2); }   // (pileus: Liberty's cap on its top, its peak curled forward)
    if (P.sword && HAND[Math.sign(P.sword)]) { const h = HAND[Math.sign(P.sword)], L = P.swordlen ?? 0.3;   // (sword: upright in the fist, the guard just above it, the grip and pommel below)
      const tq = (P.swordtilt ?? 0) * Math.PI / 180, cq = Math.cos(tq), sq = Math.sin(tq), R = (dx, dy) => [h[0] + dx * cq - dy * sq, h[1] + dx * sq + dy * cq];   // (swordtilt D: the whole sword turned D degrees about the fist -- negative leans the blade to the viewer's left)
      fill([R(-0.011, -0.04), R(0.011, -0.04), R(0.009, -0.04 - L), R(0, -0.06 - L), R(-0.009, -0.04 - L)], gear2 || "#e4e4e4");   // (the blade the seventh colour, if given: a gold emblem's)
      stroke([R(-0.035, -0.035), R(0.035, -0.035)], 0.012, gc); stroke([R(0, -0.03), R(0, 0.04)], 0.012, gc); const pm = R(0, 0.045); disc(pm[0], pm[1], 0.011, 0.011, gc); grip.push(h); }
    if (P.scales && HAND[Math.sign(P.scales)]) { const h = HAND[Math.sign(P.scales)], bw = P.scalesw ?? 0.11, bt = [h[0], h[1] - 0.05], dr = P.scalesdrop ?? 0.12;   // (scales: a stem up from the hand, the beam across its top, a pan hung by cords from each end)
      stroke([h, bt], 0.008, gc); stroke([[bt[0] - bw, bt[1]], [bt[0] + bw, bt[1]]], 0.008, gc);
      for (const sg of [-1, 1]) { const e = [bt[0] + sg * bw, bt[1]], pc = [e[0], e[1] + dr];
        stroke([e, [pc[0] - 0.04, pc[1]]], 0.004, gc); stroke([e, [pc[0] + 0.04, pc[1]]], 0.004, gc); fill(arc(pc[0], pc[1], 0.048, 0.022, 0, Math.PI, 10), gc); }
      grip.push(h); }
    if (P.horn && HAND[Math.sign(P.horn)]) { const sg = Math.sign(P.horn), h = HAND[sg], L = P.hornlen ?? 0.26;   // (horn S: a cornucopia in hand S -- from its curled tip below the fist, widening up through it to the open mouth, fruit spilling from it)
      const c = quad([h[0] - sg * 0.03, h[1] + 0.09], [h[0] + sg * 0.03, h[1] - L * 0.35], [h[0] - sg * 0.005, h[1] - L], 14), Lf = [], Rt = [];
      for (let i = 0; i < c.length; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (0.004 + 0.042 * (i / (c.length - 1)) ** 1.2) * (P.hornw ?? 1);   // (hornw K: that much as wide)
        Lf.push([c[i][0] - dy / d * w, c[i][1] + dx / d * w]); Rt.push([c[i][0] + dy / d * w, c[i][1] - dx / d * w]); }
      fill([...Lf, ...Rt.reverse()], gc); const m = c[c.length - 1];
      for (const [dx, dy, r] of [[-0.03, -0.02, 0.022], [0.02, -0.03, 0.024], [0.0, -0.05, 0.02]]) disc(m[0] + dx, m[1] + dy, r, r, g2);
      disc(m[0], m[1], 0.044, 0.016, darker(gc, 0.7)); grip.push(h); }
    if (P.hammer && HAND[Math.sign(P.hammer)]) { const sg = Math.sign(P.hammer), h = HAND[sg], el = ELB[sg], L = P.hammerlen ?? 0.17;   // (hammer S: a hammer in hand S -- the handle out of the fist across the forearm's line, hammertilt D degrees on from it (90), the head across the handle's end)
      const f = Math.atan2(h[1] - el[1], h[0] - el[0]) + sg * (P.hammertilt ?? 90) * Math.PI / 180, ux = Math.cos(f), uy = Math.sin(f), e = [h[0] + ux * L, h[1] + uy * L];
      stroke([[h[0] - ux * 0.03, h[1] - uy * 0.03], e], 0.016, gc); const hw = 0.05, ht = 0.022;
      fill([[e[0] - uy * hw - ux * ht, e[1] + ux * hw - uy * ht], [e[0] + uy * hw * 0.7 - ux * ht, e[1] - ux * hw * 0.7 - uy * ht], [e[0] + uy * hw * 0.7 + ux * ht, e[1] - ux * hw * 0.7 + uy * ht], [e[0] - uy * hw + ux * ht, e[1] + ux * hw + uy * ht]], g2); grip.push(h); }
    for (const h of grip) disc(h[0], h[1], 0.03, 0.03, skin); }
  // (the head on its neck; hair or a hat over it)
  fill([[-0.022, SH - 0.02], [0.022, SH - 0.02], [0.02, HY + 0.04], [-0.02, HY + 0.04]], skin);
  disc(0, HY, 0.058, 0.068, skin);
  if (P.left || P.right) { const s = P.left ? -1 : 1; fill([[s * 0.05, HY - 0.01], [s * 0.075, HY + 0.02], [s * 0.05, HY + 0.025]], skin); }
  if (P.drawn) {                                                     // (drawn: a face -- eyes, brows, a mouth, or one eye facing aside -- and a belt)
    const ink = "#2a1a10", sd = P.left ? -1 : P.right ? 1 : 0;
    for (const x of sd ? [sd * 0.028] : [-0.022, 0.022]) { disc(x, HY - 0.004, 0.008, 0.009, ink); stroke([[x - 0.014, HY - 0.024], [x + 0.014, HY - 0.026]], 0.006, ink); }
    stroke([[sd * 0.02 - 0.014, HY + 0.034], [sd * 0.02 + 0.014, HY + 0.034]], 0.006, darker(skin, 0.6));
    if (!P.robe && !P.gown && !P.coat && !P.sash) stroke([[-0.092, HIP - 0.07], [0.092, HIP - 0.07]], 0.025, darker(legs, 0.55));
    if (P.moustache) for (const sg of [-1, 1]) stroke([[sd * 0.02, HY + 0.024], [sd * 0.02 + sg * 0.03, HY + 0.03], [sd * 0.02 + sg * 0.045, HY + 0.06]], 0.01, ink); }   // (moustache: long, drooping -- the Cossack's)
  if (P.hair || P.long) o.push({ fill: hcol, d: polyD(place(arc(0, HY - 0.005, 0.062, 0.07, Math.PI, 2 * Math.PI, 16))) });
  if (P.beard) { const bd = [[-0.058, HY - 0.005], [-0.054, HY + 0.05], [-0.035, HY + 0.095], [0, HY + 0.12], [0.035, HY + 0.095], [0.054, HY + 0.05], [0.058, HY - 0.005], [0.04, HY + 0.03], [0, HY + 0.045], [-0.04, HY + 0.03]];   // (beard: full, cheek to cheek, rounded to a point at the chin; its mouth and moustache over it)
    fill(bd, hcol); if (P.drawn) { const ink = "#2a1a10"; stroke([[-0.016, HY + 0.034], [0.016, HY + 0.034]], 0.006, darker(skin, 0.6)); for (const sg of [-1, 1]) stroke([[0, HY + 0.028], [sg * 0.025, HY + 0.034], [sg * 0.035, HY + 0.05]], 0.009, darker(hcol, 0.7)); } }
  if (P.tiara) { stroke(arc(0, HY + 0.005, 0.06, 0.075, Math.PI * 1.15, Math.PI * 1.85, 10), 0.016, "#e8c040");   // (tiara: a gold band over the hair, pearls along it)
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.2 + 0.15 * i); disc(Math.cos(a) * 0.066, HY + 0.005 + Math.sin(a) * 0.082, 0.009, 0.009, "#f4f1ea"); } }
  if (P.tricorn) fill([[-0.12, HY - 0.035], [0.12, HY - 0.035], [0.115, HY - 0.098], [0.06, HY - 0.072], [0.03, HY - 0.088], [0, HY - 0.082], [-0.03, HY - 0.088], [-0.06, HY - 0.072], [-0.115, HY - 0.098]], hc);   // (tricorn: a cocked hat seen from the front -- its brim turned up to a point at either side and to one over the brow)
  if (P.hat) { fill([[-0.1, HY - 0.04], [0.1, HY - 0.04], [0.1, HY - 0.055], [-0.1, HY - 0.055]], hc); fill([[-0.055, HY - 0.05], [0.055, HY - 0.05], [0.05, HY - 0.12], [-0.05, HY - 0.12]], hc); }
  if (P.cap) { o.push({ fill: hc, d: polyD(place(arc(0, HY - 0.02, 0.062, 0.06, Math.PI, 2 * Math.PI, 16))) }); fill([[0, HY - 0.035], [(P.left ? -1 : 1) * 0.1, HY - 0.025], [0, HY - 0.015]], hc); }
  if (P.furcap) { o.push({ fill: cloth, d: polyD(place(arc(0, HY - 0.035, 0.058, 0.06, Math.PI, 2 * Math.PI, 16))) });   // (furcap: a Russian prince's cap -- its crown in the clothes' colour, a band of dark fur round its foot, a jewel at its front)
    fill([[-0.068, HY - 0.05], [0.068, HY - 0.05], [0.068, HY - 0.02], [-0.068, HY - 0.02]], "#4a4038"); disc(0, HY - 0.068, 0.014, 0.014, "#e8b020"); disc(0, HY - 0.068, 0.006, 0.006, "#c8102e"); }
  if (P.helmet) { const kc = P.steel ? cloth : hc;   // (steel: the helmet in the clothes' colour -- armour -- not the hair's)
    o.push({ fill: kc, d: polyD(place(arc(0, HY - 0.01, 0.07, 0.075, Math.PI, 2 * Math.PI, 16))) }); fill([[-0.012, HY - 0.085], [0.012, HY - 0.085], [0.006, HY - 0.13], [-0.006, HY - 0.13]], kc); }
  if (P.drawn && !P.edge) { const e = 0.005 * place.h, ink = "#1a1a1a";   // (drawn: every part outlined thin in black, as an engraving's figure)
    return [...o.map((it) => it.stroke ? { ...it, stroke: ink, width: it.width + 2 * e } : { stroke: ink, width: 2 * e, d: it.d, join: "round", cap: "round" }), ...o]; }
  if (P.edge) { const e = (P.edge === true ? 0.012 : P.edge) * place.h, ink = darker(cloth, 0.45);   // (edge K: the whole figure outlined, K of its height, in its clothes' colour darkened -- a gold Cossack on red)
    return [...o.map((it) => it.stroke ? { ...it, stroke: ink, width: it.width + 2 * e } : { stroke: ink, width: 2 * e, d: it.d, join: "round", cap: "round" }), ...o]; }
  return o;
}
// ---- A LION as on arms (lion "words": size its height or length, the larger), of its parts -- a body, four legs each a
// band from thigh to paw, paws of toes and claws, a head in profile (or full face), a mane of locks, a tail -- facing the
// hoist (fly: the fly). The body: rampant (up on one hind leg, the forepaws raised -- the default), salient (leaping: both
// hind feet down, both forepaws up), passant (walking, a forepaw raised), statant (standing), sejant (sitting),
// erect (sejant erect: sitting up, forepaws raised), couchant (lying, the head up), coward (the tail between the legs).
// The head: guardant (full face to the viewer), regardant (looking back), open (the jaws open: the default with a tongue),
// shut. The tail: single (an S with a tuft: the default), forked (queue fourchée: two from the root), crossed (two crossed
// in saltire), nowed (knotted), down (hanging), tufts n (locks at its end). Paws: toes n (3 or 4, the default 4), claws
// (armed: the claws in their colour; none: plain paws). mane n (its locks, 0: none), crown (crowned: a coronet in its
// colour), tongue (langued: the tongue out in its colour), plain (no outline), edge K (the outline's width).
// Holding (in the raised forepaw): sword, axe (a Norwegian axe), sceptre, orb, cross. Colours: the coat, the claws, the
// tongue, the crown, the outline (a darker coat if none), what it holds.
function lion(pose, place, coat, clawc, tonguec, crownc, linec, gear, mouthc) {   // (mouthc, a 7th colour: the inside of open jaws -- the field's, as if seen through)
  const P = poseWords(pose), o = [], ink = linec || darker(coat, 0.45), lw = P.plain ? 0 : (P.edge ?? 0.011);
  const d = P.fly ? 1 : -1;                                          // (the head's side: -1 the hoist)
  const nk = P.narrow ?? 1, X = (p) => [-d * p[0] * nk, p[1]];       // (drawn facing the hoist, then turned; narrow K: K times as wide -- Malaysia's tall tigers)
  // (the parts are drawn in groups -- the far legs, the body with its head, the near legs: a group's outlines first,
  //  twice as wide, then its fills over them, so a group shows one outline round all its parts and no seams)
  let G = [];
  const fill = (pts, col, edge = lw) => G.push({ pts: pts.map(X), col, edge });
  const flush = () => { for (const q of G) if (q.edge) o.push({ pts: q.pts, col: ink, w: q.edge * 2, ring: true });
    for (const q of G) { o.push({ pts: q.pts, col: q.col, w: 0 }); if (P.barry && q.col === coat) o.push({ pts: q.pts, col: gear, w: 0, bars: 1.1 / (P.barry === true ? 10 : P.barry) }); } G = []; };   // (barry n: the coat in n bars, the second gear's colour -- Hesse's)
  const pen = (pts, w, col) => { flush(); o.push({ pts: pts.map(X), col, w }); };
  const ell = (x, y, rx, ry, col, a = 0, edge = lw) => fill(arc(0, 0, rx, ry, 0, 2 * Math.PI, 28).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), col, edge);
  // a smooth path through points (Catmull-Rom), k points a span
  const smooth = (pts, k = 8) => { const out = [];
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); } }
    out.push(pts[pts.length - 1]); return out; };
  // a band along a path, its widths given at the path's points (between: eased)
  const bandW = (pts, ws, k = 8) => { const path = smooth(pts, k), n = path.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dd = Math.hypot(dx, dy) || 1;
      const f = i / k, s = Math.min(ws.length - 2, Math.floor(f)), r = f - s, e = r * r * (3 - 2 * r), w = (ws[s] + (ws[s + 1] - ws[s]) * e) / 2;
      L.push([path[i][0] - dy / dd * w, path[i][1] + dx / dd * w]); R.push([path[i][0] + dy / dd * w, path[i][1] - dx / dd * w]); }
    const cap = (c, from, w) => { const t0 = Math.atan2(from[1] - c[1], from[0] - c[0]); return arc(c[0], c[1], w, w, t0, t0 - Math.PI, 8).slice(1, -1); };   // (round ends)
    return { out: [...L, ...cap(path[n - 1], L[n - 1], ws[ws.length - 1] / 2), ...R.reverse(), ...cap(path[0], R[R.length - 1], ws[0] / 2)], path }; };
  const toes = Math.max(2, Math.min(5, Math.round(P.toes ?? 4))), armed = !P.unarmed && !P.dog;   // (a dog's paws padded, no claws)
  // a paw at the end of a leg: a pad, its toes fanned forward along `ang`, a claw out of each
  const paw = (p, ang, r, col, dir) => {
    if (P.stag && dir && !P.blockhoof) { const d = dir, nf = [-d[1], d[0]], hk = P.hoofk ?? 1, T = (u, v) => [p[0] + (d[0] * u + nf[0] * v) * hk, p[1] + (d[1] * u + nf[1] * v) * hk];   // (hoofk K: the hoof K as big)   // (a hoof on the leg's end, its sole square to the
      fill([T(-0.012, -0.03), T(-0.012, 0.028), T(0.055, 0.048), T(0.062, -0.028)], clawc || col, lw * 0.8);                                                //  pastern, the toe forward: it turns as the leg does)
      pen([T(0.028, 0.014), T(0.062, 0.012)], (lw || 0.008) * 0.7, ink); return; }
    if (P.stag) { const c = Math.cos(ang), s = Math.sin(ang), T = (u, v) => [p[0] + c * u - s * v, p[1] + s * u + c * v];   // (a stag's: a cloven hoof)
      fill([T(-0.01, -0.028), T(0.06, -0.034), T(0.075, 0.0), T(0.06, 0.034), T(-0.01, 0.028)], clawc || col, lw * 0.8);
      pen([T(0.035, 0), T(0.075, 0)], (lw || 0.008) * 0.8, ink); return; }
    if (P.talons) {                                                  // (talons: a dragon's foot -- a small pad, three long toes splayed forward and one turned back, each tapering to a hooked claw: Wales's)
      const K = P.talons === true ? 1 : P.talons, claw = (q, a, k) => { const n = [-Math.sin(a), Math.cos(a)], hw = r * 0.11 * k, tip = [q[0] + Math.cos(a + 0.9) * r * 0.42 * k, q[1] + Math.sin(a + 0.9) * r * 0.42 * k],
        mid = [q[0] + Math.cos(a + 0.3) * r * 0.3 * k, q[1] + Math.sin(a + 0.3) * r * 0.3 * k];
        fill([[q[0] - n[0] * hw, q[1] - n[1] * hw], ...quad([q[0] - n[0] * hw, q[1] - n[1] * hw], [mid[0] - n[0] * hw * 0.7, mid[1] - n[1] * hw * 0.7], tip, 5).slice(1),
          ...quad(tip, [mid[0] + n[0] * hw * 0.2, mid[1] + n[1] * hw * 0.2], [q[0] + n[0] * hw, q[1] + n[1] * hw], 5).slice(1)], armed ? clawc : col, lw * 0.6); };
      const toe = (a, L, w) => { const e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], m = [p[0] + Math.cos(a) * L * 0.5, p[1] + Math.sin(a) * L * 0.5 - r * 0.12 * Math.abs(Math.cos(a))];   // (each toe knuckled up a little at its middle)
        fill(band(quad(p, m, e, 8), w, w * 0.45), col); claw(e, a, 0.9 * Math.sqrt(K)); };
      for (const [da, L] of [[-0.42, 1.15], [0, 1.35], [0.42, 1.2]]) toe(ang + da, r * L * K, r * 0.24);
      toe(ang + Math.PI * 0.85 * (Math.cos(ang) >= 0 ? -1 : 1), r * 0.6 * K, r * 0.2);
      ell(p[0], p[1], r * 0.3, r * 0.26, col, ang); return; }
    const c = [p[0] + Math.cos(ang) * r * 0.15, p[1] + Math.sin(ang) * r * 0.15], spread = toes > 3 ? 1.55 : 1.2, tips = [];
    for (let i = 0; i < toes; i++) { const a = ang + (toes === 1 ? 0 : (i / (toes - 1) - 0.5) * spread); tips.push([[c[0] + Math.cos(a) * r * 0.6, c[1] + Math.sin(a) * r * 0.6], a]); }
    if (armed) for (const [q, a] of tips) {                          // (a claw: a thorn curving down out of the toe)
      const ck = P.clawk ?? 1, base = [q[0] + Math.cos(a) * r * 0.18, q[1] + Math.sin(a) * r * 0.18], n = [-Math.sin(a), Math.cos(a)], hw = r * 0.13 * Math.sqrt(ck);   // (clawk k: the claws k as long)
      const cs = P.clawcurl ?? 1, tip = [base[0] + Math.cos(a + 0.55 * cs) * r * 0.5 * ck, base[1] + Math.sin(a + 0.55 * cs) * r * 0.5 * ck], mid = [base[0] + Math.cos(a + 0.1 * cs) * r * 0.32 * ck, base[1] + Math.sin(a + 0.1 * cs) * r * 0.32 * ck];   // (clawcurl -1: the claws hooked the other way -- León's)
      fill([[base[0] - n[0] * hw, base[1] - n[1] * hw], ...quad([base[0] - n[0] * hw, base[1] - n[1] * hw], [mid[0] - n[0] * hw * 0.8, mid[1] - n[1] * hw * 0.8], tip, 5).slice(1),
        ...quad(tip, [mid[0] + n[0] * hw * 0.3, mid[1] + n[1] * hw * 0.3], [base[0] + n[0] * hw, base[1] + n[1] * hw], 5).slice(1)], clawc, lw * 0.6); }
    ell(c[0], c[1], r * 0.62, r * 0.52, col, ang);
    for (const [q, a] of tips) ell(q[0], q[1], r * 0.3, r * 0.24, col, a);
  };
  if (P.ox) P.cow = true;   // (ox: the cow's rig, no collar or bell -- Delaware's)
  if (P.cow && !P.oldcow) return cowRig();   // (a cow: its own rig -- below)
  // ---- A COW'S RIG: the parts and what joins what -- the body; the neck on it at the withers, the head on the neck; the
  // forelegs at the shoulders, the hind legs at the hips; the tail at the tailhead. A leg is a chain of bones set by their
  // angles (degrees from straight down, + toward the tail), each joint held to how it can bend: a foreleg's elbow swings
  // the forearm forward, its knee folds the cannon back; a hind leg's stifle swings the shank back, its hock folds the
  // cannon forward -- so a raised foreleg folds as a cow's does. The hoof sits on the pastern, its sole square to it.
  // Outlines by the parts: the far legs behind, each outlined; the body, neck, head and near legs one shape in one outline
  // (the near foreleg grown out of the chest); inside it only the lines a drawing has -- the near thigh's front, the
  // elbow's back, the shoulder. bendN a,b c,d: leg N's bones' angles (1 far fore, 2 far hind, 3 near hind, 4 near fore);
  // statant: all four down; udder; colours: the coat, hooves and horns, -, -, the outline, the collar and bell.
  function cowRig() {
    const rad = Math.PI / 180, bw = P.bodyk ?? 1, lk = P.legk ?? 1;
    const LIM = { fore: [[-60, 40], [-140, 20], [0, 160], [-40, 60]], hind: [[-70, 20], [0, 160], [-160, 0], [-60, 40]] };   // (the first bone's own range, then each joint's: next - this)
    const LEN = { fore: [0.12, 0.16, 0.13, 0.04], hind: [0.17, 0.17, 0.17, 0.04] };
    const WID = { fore: [0.13, 0.088, 0.058, 0.048, 0.042], hind: [0.19, 0.12, 0.066, 0.048, 0.042] };
    const walk = { 1: [6, 2, 6, -25], 2: [-34, 24, -8, -30], 3: [-22, 42, 14, -18], 4: [-12, -48, 22, 40] };
    const stand = { 1: [6, 0, 2, -28], 2: [-30, 30, -2, -28], 3: [-24, 32, 4, -26], 4: [-4, 0, 2, -28] };
    const ROOT = { 1: [-0.23, 0.04], 2: [0.25, -0.02], 3: [0.3, -0.02], 4: [-0.28, 0.04] };
    const legOf = (n) => { const kind = n === 1 || n === 4 ? "fore" : "hind", given = Array.isArray(P["bend" + n]) ? P["bend" + n].flat() : null;
      const A = (given || (P.statant ? stand : walk)[n]).slice(0, 4); while (A.length < 4) A.push(A[A.length - 1]);
      const L = LIM[kind]; A[0] = Math.max(L[0][0], Math.min(L[0][1], A[0]));
      for (let i = 1; i < 4; i++) A[i] = A[i - 1] + Math.max(L[i][0], Math.min(L[i][1], A[i] - A[i - 1]));   // (each joint within its bend)
      const j = [ROOT[n].slice()]; A.forEach((a, i) => { const p = j[i], l = LEN[kind][i] * lk; j.push([p[0] + Math.sin(a * rad) * l, p[1] + Math.cos(a * rad) * l]); });
      return { n, kind, far: n < 3, j, A, w: WID[kind].map((w) => w * (P.legw ?? 1)) }; };
    const legs = [1, 2, 3, 4].map(legOf);
    const hoof = (L) => { const e = L.j[4], a = L.A[3] * rad, d = [Math.sin(a), Math.cos(a)], nf = [-d[1], d[0]];   // (d down the pastern, nf to the toe)
      const T = (u, v) => [e[0] + d[0] * u + nf[0] * v, e[1] + d[1] * u + nf[1] * v];
      fill([T(-0.012, -0.024), T(-0.012, 0.022), T(0.045, 0.04), T(0.05, -0.022)], clawc || coat, lw * 0.8);
      return [T(0.02, 0.012), T(0.05, 0.01)]; };                     // (the cleft)
    const legShape = (L) => bandW(L.j, L.w, 6);
    // the far legs, behind: each its own outline, its hoof
    const clefts = [];
    for (const L of legs.filter((L) => L.far)) { fill(legShape(L).out, coat); flush(); clefts.push(hoof(L)); flush(); }
    // the far horn and ear, behind the head
    const hc = clawc || coat, horn = (pts, w) => fill(bandW(pts, [w, w * 0.8, w * 0.5, 0.008], 6).out, hc);
    horn([[-0.455, -0.18], [-0.4, -0.235], [-0.39, -0.31], [-0.42, -0.355]], 0.036 * (P.hornk ?? 1)); flush();
    // the body, neck, head and near legs: one shape
    const body = smooth([[-0.2, -0.135], [0.05, -0.12], [0.22, -0.13], [0.33, -0.13], [0.39, -0.1], [0.425, -0.03], [0.42, 0.06], [0.38, 0.14], [0.26, 0.155],
      [0.05, 0.17], [-0.15, 0.165], [-0.26, 0.15], [-0.345, 0.1], [-0.385, 0.0], [-0.37, -0.07], [-0.3, -0.13], [-0.2, -0.135]].map(([x, y]) => [x, y * bw]), 6);
    fill(body, coat);
    const neck = smooth([[-0.16, -0.135], [-0.3, -0.165], [-0.44, -0.175], [-0.5, -0.1], [-0.47, -0.0], [-0.43, 0.05], [-0.39, 0.09], [-0.34, 0.06], [-0.28, -0.04]], 6);
    fill(neck, coat);
    const head = smooth([[-0.43, -0.185], [-0.5, -0.205], [-0.57, -0.165], [-0.62, -0.08], [-0.665, -0.01], [-0.67, 0.03], [-0.64, 0.06], [-0.59, 0.06],
      [-0.54, 0.035], [-0.48, 0.02], [-0.43, -0.04], [-0.42, -0.12], [-0.43, -0.185]], 6);
    fill(head, coat);
    fill([[-0.42, -0.16], [-0.33, -0.2], [-0.3, -0.175], [-0.35, -0.145], [-0.42, -0.13]], coat);          // (the ear, out to the side)
    if (P.udder !== 0) { fill(smooth([[0.2, 0.14], [0.215, 0.2], [0.27, 0.215], [0.31, 0.19], [0.31, 0.14]], 4), coat);
      for (const x of [0.225, 0.26, 0.295]) fill(bandW([[x, 0.2], [x, 0.235]], [0.016, 0.01], 3).out, coat); }
    for (const L of legs.filter((L) => !L.far)) fill(legShape(L).out, coat);
    flush();
    // the drawing's lines inside: the near thigh's front, the elbow's back, the shoulder, the dewlap's fold
    const ln = (lw || 0.008) * 0.8, L3 = legs.find((L) => L.n === 3), L4 = legs.find((L) => L.n === 4);
    { const s = L3.j[1], a = (L3.A[0] - 90) * rad, f = [s[0] + Math.sin(a) * L3.w[1] * 0.5, s[1] + Math.cos(a) * L3.w[1] * 0.5];
      pen(quad([L3.j[0][0] - 0.07, L3.j[0][1] - 0.06], [f[0] - 0.05, f[1] - 0.07], [f[0] + 0.005, f[1] + 0.02], 10), ln, ink); }
    { const e = L4.j[1], a = (L4.A[1] + 90) * rad, b = [e[0] + Math.sin(a) * L4.w[1] * 0.5, e[1] + Math.cos(a) * L4.w[1] * 0.5];
      pen(quad([L4.j[0][0] + 0.09, L4.j[0][1] + 0.05], [b[0] + 0.03, b[1] - 0.04], [b[0] + 0.004, b[1] + 0.03], 8), ln, ink); }
    pen(quad([-0.2, -0.12], [-0.17, -0.02], [-0.22, 0.08], 8), ln * 0.8, ink);
    pen(quad([-0.44, 0.02], [-0.39, 0.03], [-0.36, 0.07], 6), ln * 0.7, ink);
    for (const L of legs.filter((L) => !L.far)) clefts.push(hoof(L));
    flush();
    for (const c of clefts) pen(c, ln * 0.7, ink);
    // the tail: up off the tailhead, over the rump and down, then forward across the thigh to its tuft
    { const T = Array.isArray(P.tailpts) && P.tailpts.length > 1 ? P.tailpts : [[0.37, -0.115], [0.45, -0.12], [0.5, -0.06], [0.5, 0.02], [0.45, 0.055], [0.36, 0.035], [0.27, 0.005], [0.19, 0.0]];
      const q = smooth(T, 5), b = bandW(q, q.map((_, i) => 0.022 * (1 - 0.35 * i / (q.length - 1))), 1);
      fill(b.out, coat, lw * 0.6);
      const e = q[q.length - 1], f = q[q.length - 3], a = Math.atan2(e[1] - f[1], e[0] - f[0]);
      for (const k of [-0.45, 0, 0.45]) { const tip = [e[0] + Math.cos(a + k) * 0.07, e[1] + Math.sin(a + k) * 0.07], m = [e[0] + Math.cos(a + k * 0.4) * 0.04, e[1] + Math.sin(a + k * 0.4) * 0.04 + 0.006];
        fill([[e[0] - Math.sin(a) * 0.012, e[1] + Math.cos(a) * 0.012], ...quad(e, m, tip, 5).slice(1), [e[0] + Math.sin(a) * 0.012, e[1] - Math.cos(a) * 0.012]], coat, lw * 0.6); }
      flush(); }
    // the collar and its bell
    if (gear && !P.ox) { pen(quad([-0.455, -0.17], [-0.41, -0.06], [-0.435, 0.05], 10), 0.034, darker(gear, 0.6)); pen(quad([-0.455, -0.17], [-0.41, -0.06], [-0.435, 0.05], 10), 0.022, gear);
      fill([[-0.45, 0.05], [-0.42, 0.05], [-0.412, 0.085], [-0.395, 0.12], [-0.475, 0.12], [-0.458, 0.085]], gear, lw * 0.6);
      fill(arc(-0.435, 0.135, 0.012, 0.012, 0, 2 * Math.PI, 10), gear, lw * 0.5); flush(); }
    // the near horn, the face: the eye (its white, the pupil), the nostril, the mouth
    horn([[-0.5, -0.195], [-0.565, -0.25], [-0.57, -0.33], [-0.535, -0.37]], 0.04 * (P.hornk ?? 1)); flush();
    fill(smooth([[-0.585, -0.115], [-0.565, -0.132], [-0.535, -0.125], [-0.545, -0.104], [-0.57, -0.1], [-0.585, -0.115]], 3), "#ffffff", lw * 0.6); flush();
    fill(arc(-0.56, -0.116, 0.011, 0.011, 0, 2 * Math.PI, 12), ink, 0); flush();
    pen(quad([-0.59, -0.135], [-0.56, -0.15], [-0.525, -0.135], 6), ln * 0.8, ink);
    fill(smooth([[-0.655, 0.0], [-0.64, -0.014], [-0.628, 0.0], [-0.64, 0.012], [-0.655, 0.0]], 3), ink, 0);
    pen(quad([-0.665, 0.04], [-0.63, 0.05], [-0.59, 0.042], 6), ln * 0.8, ink);
    flush();
    return fitArt(o, place, true);
  }
  if (P.lung) {   // (lung: a Chinese dragon -- Bhutan's Druk, the Qing's: a scaled serpent along a spine, flames on its back and at
    //  its elbows, four clawed legs, a maned, horned, whiskered head, pearls in its claws; drawn head to the fly -- fly: to the hoist)
    const given = Array.isArray(P.spine) && P.spine.length > 2;   // (spine x,y ...: the body's own path, head end first -- the Qing's lying long)
    const sp = given ? P.spine : P.lungs   // (lungs: the body in a longer S, arched high between the legs -- Bhutan's)
      ? [[0.93, 0.27], [0.85, 0.33], [0.86, 0.42], [0.92, 0.5], [0.9, 0.57], [0.8, 0.57], [0.71, 0.5], [0.63, 0.43], [0.55, 0.45], [0.53, 0.55], [0.5, 0.64], [0.43, 0.68], [0.34, 0.7], [0.25, 0.76], [0.15, 0.82]]
      : [[0.93, 0.27], [0.85, 0.33], [0.86, 0.42], [0.92, 0.5], [0.9, 0.57], [0.8, 0.56], [0.72, 0.5], [0.63, 0.45], [0.57, 0.48], [0.54, 0.56], [0.52, 0.64], [0.47, 0.69], [0.38, 0.74], [0.27, 0.79]];
    const resample = (a, m) => Array.from({ length: m }, (_, i) => { const f = i / (m - 1) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(f)); return a[k] + (a[k + 1] - a[k]) * (f - k); });
    const ws = (given ? resample([0.1, 0.105, 0.11, 0.112, 0.112, 0.108, 0.104, 0.1, 0.095, 0.09, 0.082, 0.07, 0.056, 0.04, 0.022], sp.length) : P.lungs ? [0.1, 0.105, 0.11, 0.112, 0.112, 0.108, 0.104, 0.1, 0.095, 0.09, 0.082, 0.07, 0.056, 0.04, 0.022] : [0.1, 0.105, 0.11, 0.112, 0.112, 0.108, 0.104, 0.1, 0.095, 0.088, 0.078, 0.064, 0.046, 0.024]).map((w) => w * (P.lungw ?? 1));   // (lungw K: the body K as thick)
    const K = 8, body = bandW(sp, ws, K), path = body.path, n = path.length;
    const wAt = (i) => { const f = i / K, s = Math.min(ws.length - 2, Math.floor(f)), r = f - s, e = r * r * (3 - 2 * r); return ws[s] + (ws[s + 1] - ws[s]) * e; };
    const tan = (i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dd = Math.hypot(dx, dy) || 1; return [dx / dd, dy / dd]; };
    const at = (f) => Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
    const flame = (b, ang, len, w, curl = 0.6) => { const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
      const Pt = (t, k) => [b[0] + c * len * t + nx * curl * len * k, b[1] + s * len * t + ny * curl * len * k];   // (a tongue of flame: waving, an S)
      return bandW([b, Pt(0.3, 0.16), Pt(0.62, -0.06), Pt(1, 0.26)], [w, w * 0.95, w * 0.6, 0.001], 6).out; };
    const pearl = (c, r) => { ell(c[0], c[1], r, r, coat); flush();
      const sw = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 3, rr = r * 0.62 * (1 - i / 30); sw.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); }
      pen(sw, lw * 0.7, ink); };
    const legOf = (k, sh0, el0, wr0, ang, jewel0) => { const L = P['lleg' + k];   // (llegN x,y x,y x,y: leg N's shoulder (moved onto the spine), elbow, wrist; lpawN D its paw's heading; nopearls: open claws)
      if (Array.isArray(L) && L.length > 2) { const a = P['lpaw' + k]; return leg(L[0], L[1], L[2], typeof a === 'number' ? a : Math.atan2(L[2][1] - L[1][1], L[2][0] - L[1][0]), null); }
      return leg(sh0, el0, wr0, ang, P.nopearls ? null : jewel0); };
    const leg = (sh0, el0, wr0, ang, jewel0) => {   // (a leg from its shoulder ON the spine: the nearest point of the body's path; elbow, wrist, pearl kept where they lie from it)
      let bi = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(path[i][0] - sh0[0], path[i][1] - sh0[1]); if (d < bd) { bd = d; bi = i; } }
      const dx = path[bi][0] - sh0[0], dy = path[bi][1] - sh0[1], mv = (q) => [q[0] + dx, q[1] + dy];
      const sh = path[bi], el = mv(el0), wr = mv(wr0), jewel = jewel0 && [mv(jewel0[0]), jewel0[1]];
      for (let k = 0; k < 3; k++) fill(flame(el, Math.atan2(el[1] - sh[1], el[0] - sh[0]) + Math.PI + (k - 1) * 0.45, 0.05, 0.022, k - 1), coat);   // (flames at the elbow)
      fill(bandW([sh, el, wr], [0.062, 0.046, 0.036], 6).out, coat);
      if (jewel) { flush(); pearl(jewel[0], jewel[1]); }
      paw(wr, ang, 0.06, coat); flush(); };
    // the far legs, behind the body
    legOf(1, [0.8, 0.55], [0.75, 0.63], [0.71, 0.62], 2.2, [[0.69, 0.67], 0.045]);
    legOf(2, [0.57, 0.6], [0.56, 0.71], [0.58, 0.8], 1.45, [[0.59, 0.88], 0.058]);
    // the flames along its back, the tail's flame, then the body over them
    for (let f = 0.06; f < 0.92; f += 0.045) { const i = at(f), [tx, ty] = tan(i), w = wAt(i) / 2, e = [path[i][0] - ty * w * 0.9, path[i][1] + tx * w * 0.9];
      fill(flame(e, Math.atan2(tx, -ty) + 0.55, 0.035 + 0.02 * Math.sin(f * 9) ** 2, 0.03, 1), coat); }
    for (let k = 0; k < 9; k++) { const i = n - 1 - Math.round(k * 0.022 * (n - 1)), [tx, ty] = tan(Math.max(1, i - 1)), side = k % 2 ? 1 : -1, w = wAt(i) / 2 * (k ? 0.8 : 0);   // (the tail: tongues of flame
      fill(flame([path[i][0] - ty * w * side, path[i][1] + tx * w * side], Math.atan2(ty, tx) + side * (0.12 + 0.03 * k), 0.2 - 0.012 * k, 0.03, side * 0.7), coat); }   //  off its end, back along it)
    fill(body.out, coat); flush();
    // its scales: rows of arcs along the body, bulging to the tail
    for (let i = 3; i < n - 3; i += 2) { const [tx, ty] = tan(i), w = wAt(i), rows = Math.max(1, Math.round(w / 0.022)), r = w / (rows * 2) * 1.05, a = Math.atan2(ty, tx);
      for (let j = 0; j < rows; j++) { const v = (j + 0.5) / rows - 0.5 + ((i / 2) % 2 ? 0.5 / rows : 0); if (Math.abs(v) > 0.45) continue;
        const c = [path[i][0] - ty * v * w, path[i][1] + tx * v * w];
        pen(arc(c[0], c[1], r, r, a - 1.3, a + 1.3, 6), lw * 0.45, ink); } }
    // the near legs
    legOf(4, [0.87, 0.43], [0.97, 0.47], [1.07, 0.43], -0.35, [[1.17, 0.4], 0.052]);
    legOf(3, [0.89, 0.58], [0.96, 0.63], [1.0, 0.68], 0.5, [[1.07, 0.72], 0.058]);
    // the head, to the fly: the mane streaming back, horns, the snout with its curl, the open jaws, whiskers
    const hd = Array.isArray(P.lhead) ? P.lhead[0] : [0.975, 0.225], HK = 1.35 * (P.lheadk ?? 1), H = (u, v) => [hd[0] + u * HK, hd[1] + v * HK];   // (lhead x,y: where the head sits)
    for (let k = 0; k < 7; k++) fill(flame(H(-0.035, -0.04 + k * 0.015), Math.PI + 0.55 - k * 0.13, 0.16 + 0.05 * Math.sin(k * 2.1) ** 2, 0.032, 0.9), coat);   // (the mane, streaming back)
    for (let k = 0; k < 3; k++) fill(flame(H(0.02 + k * 0.02, 0.05), Math.PI / 2 + 0.3 + k * 0.2, 0.06, 0.022, -0.8), coat);   // (the beard)
    fill(bandW([H(0.0, -0.045), H(-0.06, -0.11), H(-0.12, -0.12)], [0.018, 0.013, 0.003], 6).out, coat);   // (the horns, with a tine)
    fill(bandW([H(-0.05, -0.1), H(-0.05, -0.14)], [0.01, 0.003], 4).out, coat);
    fill(smooth([H(-0.06, -0.03), H(-0.02, -0.06), H(0.04, -0.06), H(0.09, -0.04), H(0.135, -0.045), H(0.16, -0.025), H(0.15, -0.005), H(0.09, 0.005),
      H(0.04, 0.012), H(0.1, 0.03), H(0.125, 0.045), H(0.08, 0.06), H(0.0, 0.06), H(-0.06, 0.04), H(-0.06, -0.03)], 4), coat);
    flush();
    if (tonguec) { fill([H(0.05, 0.012), ...quad(H(0.09, 0.02), H(0.13, 0.015), H(0.16, 0.035), 5), H(0.1, 0.03)], tonguec, lw * 0.5); flush(); }
    pen(smooth([H(0.04, 0.012), H(0.09, 0.006), H(0.15, -0.004)], 4), lw * 0.6, ink);                                     // (the mouth)
    { const sw = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + i / 18 * Math.PI * 1.7, r = 0.016 * (1 - i / 26); sw.push(H(0.135 + Math.cos(a) * r, -0.03 + Math.sin(a) * r)); } pen(sw, lw * 0.6, ink); }   // (the nose's curl)
    ell(...H(0.045, -0.032), 0.014, 0.011, "#ffffff", 0.2); flush(); ell(...H(0.05, -0.032), 0.007, 0.007, ink, 0, 0); flush();
    for (const [a, b, c] of [[H(0.15, -0.03), H(0.2, -0.07), H(0.18, -0.12)], [H(0.16, -0.01), H(0.21, -0.02), H(0.24, 0.01)], [H(0.12, 0.04), H(0.16, 0.07), H(0.14, 0.1)]])
      { const q = quad(a, b, c, 10); pen(q, lw * 2.2, ink); pen(q, lw * 0.9, coat); }                                                     // (whiskers)
    return fitArt(o, place, true);
  }
  // ---- THE POSES: each joint facing the hoist (x to the left negative, y down) -- the chest and hip, the head, the
  // legs (shoulder or hip, elbow or knee, wrist or hock, paw) and their paws' direction, near or far, the tail's root
  const POSES = {
    gothic: { chest: [-0.07, -0.15], hip: [0.06, 0.1], head: [-0.06, -0.33], tilt: -0.2,   // (rampant in the Gothic manner, slim, its legs spread wide: Bohemia's)
      legs: [{ far: 1, j: [[-0.08, -0.08], [-0.27, -0.02], [-0.46, 0.02]], ang: -3.0 }, { far: 1, j: [[0.03, 0.12], [-0.17, 0.15], [-0.23, 0.27], [-0.42, 0.26]], ang: 3.0, hind: 1 },
        { j: [[0.08, 0.12], [0.06, 0.28], [0.12, 0.38], [0.03, 0.46]], ang: 2.5, hind: 1 }, { j: [[-0.1, -0.15], [-0.25, -0.27], [-0.4, -0.45]], ang: -2.0 }],
      tail: [[0.13, 0.1], [0.3, 0.05], [0.25, -0.1], [0.33, -0.25], [0.26, -0.38]] },
    rampant: { chest: [-0.05, -0.13], hip: [0.13, 0.2], head: [-0.03, -0.39], tilt: -0.35,
      legs: [{ far: 1, j: [[-0.02, -0.05], [-0.22, 0.01], [-0.42, -0.04]], ang: -2.8 }, { far: 1, j: [[0.09, 0.17], [-0.1, 0.18], [-0.12, 0.32], [-0.3, 0.31]], ang: 3.0, hind: 1 },
        { j: [[0.15, 0.22], [0.04, 0.35], [0.17, 0.45], [0.07, 0.54]], ang: 2.8, hind: 1 }, { j: [[-0.08, -0.12], [-0.3, -0.15], [-0.43, -0.33]], ang: -2.2 }],
      tail: [[0.22, 0.18], [0.38, 0.12], [0.31, -0.05], [0.4, -0.21], [0.32, -0.36]] },
    springing: { chest: [-0.2, -0.08], hip: [0.22, 0.05], head: [-0.27, -0.44], tilt: -0.3,   // (springing: a horse rearing forward, its body at a slant -- the Saxon steed)
      legs: [{ far: 1, j: [[-0.18, -0.05], [-0.34, -0.13], [-0.38, 0.0]], ang: 1.9 }, { far: 1, j: [[0.18, 0.08], [0.11, 0.25], [0.25, 0.39], [0.21, 0.54]], ang: 3.14, hind: 1 },
        { j: [[0.24, 0.1], [0.2, 0.28], [0.36, 0.41], [0.36, 0.55]], ang: 3.14, hind: 1 }, { j: [[-0.22, -0.02], [-0.43, -0.11], [-0.49, 0.03]], ang: 1.75 }],
      tail: [[0.3, 0.0], [0.4, 0.0]] },
    salient: { chest: [-0.12, -0.08], hip: [0.1, 0.18], head: [-0.24, -0.28], tilt: -0.5,
      legs: [{ far: 1, j: [[-0.08, -0.04], [-0.25, 0.0], [-0.38, -0.08]], ang: -2.6 }, { far: 1, j: [[0.06, 0.17], [0.0, 0.32], [0.14, 0.42], [0.05, 0.5]], ang: 3.14, hind: 1 },
        { j: [[0.12, 0.2], [0.04, 0.33], [0.18, 0.42], [0.1, 0.5]], ang: 3.14, hind: 1 }, { j: [[-0.12, -0.1], [-0.3, -0.12], [-0.42, -0.24]], ang: -2.3 }],
      tail: [[0.17, 0.15], [0.32, 0.1], [0.3, -0.06], [0.4, -0.18], [0.34, -0.3]] },
    passant: { chest: [-0.2, -0.02], hip: [0.22, 0.0], head: [-0.38, -0.17], tilt: 0,
      legs: [{ far: 1, j: [[-0.17, 0.04], [-0.19, 0.22], [-0.17, 0.36], [-0.24, 0.41]], ang: 3.14 }, { far: 1, j: [[0.19, 0.04], [0.1, 0.2], [0.15, 0.35], [0.08, 0.41]], ang: 3.14, hind: 1 },
        { j: [[0.24, 0.04], [0.29, 0.2], [0.25, 0.35], [0.18, 0.41]], ang: 3.14, hind: 1 }, { j: [[-0.22, 0.04], [-0.33, 0.18], [-0.46, 0.16]], ang: -2.7 }],
      tail: [[0.32, -0.04], [0.46, -0.06], [0.48, -0.22], [0.36, -0.29], [0.25, -0.24]] },
    statant: { chest: [-0.2, -0.02], hip: [0.22, 0.0], head: [-0.38, -0.17], tilt: 0,
      legs: [{ far: 1, j: [[-0.17, 0.04], [-0.17, 0.22], [-0.18, 0.36], [-0.25, 0.41]], ang: 3.14 }, { far: 1, j: [[0.19, 0.04], [0.12, 0.2], [0.17, 0.35], [0.1, 0.41]], ang: 3.14, hind: 1 },
        { j: [[0.24, 0.04], [0.27, 0.2], [0.27, 0.35], [0.2, 0.41]], ang: 3.14, hind: 1 }, { j: [[-0.22, 0.04], [-0.24, 0.22], [-0.26, 0.36], [-0.33, 0.41]], ang: 3.14 }],
      tail: [[0.32, -0.04], [0.46, -0.06], [0.48, -0.22], [0.36, -0.29], [0.25, -0.24]] },
    sejant: { chest: [-0.06, -0.12], hip: [0.12, 0.2], head: [-0.15, -0.34], tilt: -0.3,
      legs: [{ far: 1, j: [[-0.04, -0.06], [-0.08, 0.12], [-0.1, 0.3], [-0.16, 0.34]], ang: 3.14 }, { far: 1, j: [[0.12, 0.2], [-0.04, 0.24], [0.04, 0.32], [-0.04, 0.34]], ang: 3.14, hind: 1 },
        { j: [[0.14, 0.22], [-0.02, 0.27], [0.08, 0.33], [0.0, 0.35]], ang: 3.14, hind: 1 }, { j: [[-0.08, -0.08], [-0.14, 0.1], [-0.16, 0.3], [-0.22, 0.34]], ang: 3.14 }],
      tail: [[0.22, 0.28], [0.36, 0.3], [0.38, 0.16], [0.3, 0.06]] },
    erect: { chest: [-0.06, -0.12], hip: [0.12, 0.2], head: [-0.15, -0.34], tilt: -0.3,
      legs: [{ far: 1, j: [[-0.03, -0.06], [-0.2, -0.04], [-0.32, -0.14]], ang: -2.5 }, { far: 1, j: [[0.12, 0.2], [-0.04, 0.24], [0.04, 0.32], [-0.04, 0.34]], ang: 3.14, hind: 1 },
        { j: [[0.14, 0.22], [-0.02, 0.27], [0.08, 0.33], [0.0, 0.35]], ang: 3.14, hind: 1 }, { j: [[-0.07, -0.12], [-0.25, -0.16], [-0.3, -0.34]], ang: -2.0 }],
      tail: [[0.22, 0.28], [0.36, 0.26], [0.36, 0.1], [0.42, -0.04], [0.36, -0.14]] },
    couchant: { chest: [-0.2, 0.06], hip: [0.22, 0.08], head: [-0.36, -0.1], tilt: 0,
      legs: [{ far: 1, j: [[-0.18, 0.12], [-0.26, 0.2], [-0.4, 0.21]], ang: 3.14 }, { far: 1, j: [[0.2, 0.12], [0.06, 0.18], [0.0, 0.21]], ang: 3.14, hind: 1 },
        { j: [[0.24, 0.12], [0.12, 0.19], [0.06, 0.22]], ang: 3.14, hind: 1 }, { j: [[-0.22, 0.12], [-0.3, 0.21], [-0.46, 0.22]], ang: 3.14 }],
      tail: [[0.32, 0.1], [0.44, 0.16], [0.5, 0.1], [0.54, 0.02]] },
  };
  if (P.leopard) { P.passant = true;                                 // (leopard: the heraldic leopard's skeleton -- passant, long and low, the near foreleg raised and bent
    const J = (...v) => { const o = []; for (let i = 0; i < v.length; i += 2) o.push([v[i], v[i + 1]]); return o; };   //  at the elbow, the paw by the face; the far foreleg forward, the hind legs striding;
    P.chest ??= J(-0.283, 0); P.hip ??= J(0.467, 0); P.headat ??= J(-0.36, -0.13); P.big ??= 1.3;   //  the tail up over the back, forward, then back -- England's, Normandy's,
    P.leg4 ??= J(-0.44, 0.08, -0.66, 0.1, -0.72, -0.17); P.paw4 ??= -2.0;   //  Denmark's, Estonia's, the Staufer lions: each gives only what differs)
    P.leg1 ??= J(-0.333, 0.083, -0.567, 0.117, -0.783, 0.15); P.paw1 ??= 2.95;
    P.leg2 ??= J(0.333, 0.033, 0.1, 0.083, 0.067, 0.167, -0.1, 0.227); P.paw2 ??= 2.9;
    P.leg3 ??= J(0.5, 0.017, 0.633, 0.083, 0.6, 0.167, 0.667, 0.24); P.paw3 ??= 1.2;
    P.tailpts ??= J(0.567, -0.033, 0.717, -0.167, 0.6, -0.207, 0.167, -0.2, -0.1, -0.25, 0, -0.307, 0.333, -0.327, 0.467, -0.36);
    if (P.longk) { const K = P.longk, L = P.legk ?? Math.pow(K, 0.55);   // (legk S: the legs' own spread S instead -- stretched out with the body, the Canadian provinces' chiefs)
      // (longk K: the leopard drawn K times as long -- head, chest, hip and tail spread along the body,
      for (const w of ["chest", "hip", "headat", "tailpts"]) P[w] = P[w].map(([x, y]) => [x * K, y]);   //  each leg moved with its root, its own spread only K^0.55: the Canadian
      for (let i = 1; i <= 4; i++) { const j = P["leg" + i], r = j[0]; P["leg" + i] = j.map(([x, y]) => [r[0] * K + (x - r[0]) * L, y]); } } }   //  provinces' chiefs)
  if (P.stretched) { P.passant = true;                               // (stretched: passant, long and low -- the leopards of England's line, Veneto's lion)
    P.chest ??= [[-0.28, -0.04]]; P.hip ??= [[0.3, 0.0]]; P.headat ??= [[-0.44, -0.16]];
    P.leg1 ??= [[-0.25, 0.04], [-0.27, 0.22], [-0.25, 0.36], [-0.32, 0.41]]; P.leg2 ??= [[0.27, 0.04], [0.2, 0.2], [0.25, 0.35], [0.18, 0.41]];
    P.leg3 ??= [[0.32, 0.04], [0.38, 0.2], [0.35, 0.35], [0.28, 0.41]]; P.leg4 ??= [[-0.3, 0.04], [-0.42, 0.16], [-0.55, 0.12]]; }
  const kind = ["gothic", "springing", "salient", "passant", "statant", "sejant", "erect", "couchant"].find((k) => P[k]) || "rampant", S0 = POSES[kind];
  // (the pose's joints given: chest x,y; hip x,y; headat x,y; legN x,y ... -- N 1 the far foreleg, 2 the far hind leg, 3 the near
  //  hind leg, 4 the near foreleg, shoulder or hip to the paw --; pawN D: that paw's heading, radians; tailpts x,y ...: the tail's path)
  const S = { ...S0, legs: S0.legs.map((L, i) => ({ ...L, j: Array.isArray(P["leg" + (i + 1)]) ? P["leg" + (i + 1)] : L.j, ang: typeof P["paw" + (i + 1)] === "number" ? P["paw" + (i + 1)] : L.ang })) };
  for (const [w, k] of [["chest", "chest"], ["hip", "hip"], ["headat", "head"]]) if (Array.isArray(P[w])) S[k] = P[w][0];
  if (P.tiger) { P.mane ??= 0; P.stripes ??= 1.6; }   // (tiger: no mane, striped)
  if (Array.isArray(P.tailpts) && P.tailpts.length > 1) S.tail = P.tailpts;
  const level = kind === "passant" || kind === "statant" || kind === "couchant";
  if (P.dragon) { P.mane ??= 0; P.wingk ??= 1.7; }                     // (dragon: a reptile's head, bat's wings, an arrow-tipped tail, spines on the neck -- Wales's)
  if (P.horse) { P.stag = true; P.slim ??= 0.9; P.legw ??= 0.72; P.neckw ??= 1.5; P.bodyw ??= 1.35; P.big ??= 0.85; }   // (horse: the stag's hooved body, sturdier; its own head, mane and tail)
  if (P.bison) { P.cow = true; P.bodyw ??= 1.4; P.legw ??= 0.9; P.neckw ??= 1.4; }   // (bison: the cow's body, heavier; its hump, short horns, shaggy poll and beard)
  if (P.camel) { P.stag = true; P.slim ??= 0.95; P.legw ??= 0.6; P.neckw ??= 0.85; P.bodyw ??= 1.3; }   // (camel: a Bactrian -- the stag's legs, two humps, a drooping head on a long neck, a hanging tail)
  if (P.cow) { P.stag = true; P.slim ??= 1.0; P.bodyw ??= 1.45; P.legw ??= 0.85; P.neckw ??= 1.3; }   // (cow: a heavy body on the stag's legs, short horns, a collar and bell)
  if (P.sheep) { P.ram = true; P.fleece ??= true; P.bodyw ??= 1.9; P.neckw ??= 1.5; P.legw ??= 0.7; }   // (sheep: a ram without horns, its wool heavy -- the Falklands')
  if (P.goat || P.ram) P.stag = true;
  if (P.stag) { P.mane ??= 0; P.slim ??= 0.72; P.legw ??= 0.62; P.neckw ??= 0.75; P.smooth ??= true; }   // (stag: a deer -- slim, hooved, antlered, a short tail)
  if (P.dog) { P.mane ??= 0; P.bodyw ??= 1.3; P.legw ??= 1.15; P.neckw ??= 1.35; P.smooth ??= true; }   // (dog: a dog -- a malamute or wolf: no mane, sturdy, a bushy tail curled over the back, its own head, padded paws)
  if (P.marten) { P.mane ??= 0; P.bodyw ??= 0.72; P.legw ??= 0.7; P.neckw ??= 0.75; P.smooth ??= true; }   // (marten: a marten, sable or weasel -- slim, no mane, a bushy tail, its own head)
  if (P.bear) { P.mane ??= 0; P.bodyw ??= 1.35; P.legw ??= 1.4; P.neckw ??= 1.25; P.smooth ??= true; }   // (bear: a bear -- no mane, heavy, a stub of a tail, its own head)
  const blend = !P.noblend && (!!P.blend || (P.stag && !P.fleece) || (!P.fleece && !P.armoured && !P.shaggy && !P.lung && !P.sheep));   // (hooved beasts: the near legs grown out of the body, one outline -- noblend: each its own)
  const sl = P.slim ?? 1;                                            // (slim k: the body, neck and legs k as thick)
  const legW = (L) => (L.hind ? [0.2, 0.105, 0.07, 0.065] : [0.14, 0.085, 0.065, 0.065]).map((w, i) => (i < 2 ? w * sl : w) * (P.legw ?? 1));   // (legw k: the legs k as thick)
  const lock = (p, a, len, w, col) => { const tip = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len], m = [p[0] + Math.cos(a + 0.6) * len * 0.7, p[1] + Math.sin(a + 0.6) * len * 0.7];
    fill([[p[0] - Math.sin(a) * w / 2, p[1] + Math.cos(a) * w / 2], ...quad(p, m, tip, 6).slice(1), [p[0] + Math.sin(a) * w / 2, p[1] - Math.cos(a) * w / 2]], col || coat); };
  const drawLeg = (L) => { const ws = legW(L).slice(0, L.j.length).map((w) => P.armoured && !L.far && !L.hind ? w * 0.6 : w), b = bandW(L.j, ws);
    if (L.blended) { const sp = b.path, n = sp.length;               // (blended: drawn with the body -- here only the hind thigh's front line and the paw)
      if (L.hind) { const q = []; for (let i = 1; i < Math.round(n * 0.42); i++) { const u = sp[i - 1], v = sp[i + 1], dx = v[0] - u[0], dy = v[1] - u[1], dd = Math.hypot(dx, dy) || 1, w = ws[Math.min(ws.length - 1, Math.floor(i / n * ws.length))] * 0.42;
          const nx = -dy / dd, ny = dx / dd, s = nx < 0 ? 1 : -1; q.push([sp[i][0] + nx * w * s, sp[i][1] + ny * w * s]); }
        if (q.length > 2) pen(q, (lw || 0.008) * 0.8, ink); }
      const e = sp[n - 1], f = sp[n - 4] || sp[0], dl = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1; paw(e, L.ang ?? Math.atan2(e[1] - f[1], e[0] - f[0]), 0.095 * (P.pawk ?? 1), coat, [(e[0] - f[0]) / dl, (e[1] - f[1]) / dl]); return; }
    if (P.armoured && !L.far && !L.hind) {                           // (armoured: the sword arm a man's in armour, of the gear's colour -- plates across it, a gauntlet: Finland's)
      const sp = b.path, n = sp.length, gold = clawc || coat, near = (j) => { let k = 0, best = 1e9; for (let i = 0; i < n; i++) { const dd = Math.hypot(sp[i][0] - j[0], sp[i][1] - j[1]); if (dd < best) { best = dd; k = i; } } return k; };
      const dir = (i) => { const p = sp[Math.max(0, i - 1)], q = sp[Math.min(n - 1, i + 1)]; return Math.atan2(q[1] - p[1], q[0] - p[0]); };
      const frame = (i, a = dir(i)) => (u, v) => [sp[i][0] + Math.cos(a) * u - Math.sin(a) * v, sp[i][1] + Math.sin(a) * u + Math.cos(a) * v];
      const wd = (i) => ws[Math.min(ws.length - 1, Math.floor(i / n * ws.length))];
      fill(b.out, gear); flush();                                     // (the plates of the arm: the upper arm and the forearm, one piece)
      const ke = near(L.j[Math.min(L.j.length - 2, Math.max(1, Math.floor((L.j.length - 1) / 2)))]), E = frame(ke), we = wd(ke);   // (the elbow: the joint at the arm's middle)
      const side = Math.sin(dir(Math.max(0, ke - 3)) - dir(Math.min(n - 1, ke + 3))) > 0 ? 1 : -1;   // (its outer side: away from the bend)
      fill([E(-we * 0.9, 0), E(-we * 0.3, side * we * 0.55), E(0, side * we * 1.1), E(we * 0.3, side * we * 0.55), E(we * 0.9, 0), E(0, -side * we * 0.45)], gold); flush();   // (the couter: a gold cop over the elbow, fanning out)
      const kc = Math.round((n - 1) * 0.86), C = frame(kc), wc = wd(kc) * 0.62;   // (the cuff: a gold band round the wrist)
      fill([C(-0.016, -wc), C(0.016, -wc), C(0.016, wc), C(-0.016, wc)], gold); flush();
      const F = frame(n - 1), fw = 0.042, fl = 0.07;                  // (the gauntlet's fist: closed round the grip -- four fingers side by side across it, the thumb over them)
      fill(smooth([F(-0.02, -fw), F(fl * 0.7, -fw * 1.05), F(fl, -fw * 0.6), F(fl * 1.05, 0), F(fl, fw * 0.6), F(fl * 0.7, fw * 1.05), F(-0.02, fw)], 3), gear); flush();
      for (const v of [-0.5, 0, 0.5]) pen([F(fl * 0.35, v * fw * 1.1), F(fl * 0.98, v * fw * 0.9)], (lw || 0.008) * 0.6, ink);
      ell(...F(fl * 0.3, -side * fw * 0.9), 0.022, 0.016, gear, dir(n - 1)); flush(); return; }
    if (P.shaggy && !L.far) { const sp = b.path, n = sp.length, side = -1;   // (shaggy: locks along each near leg's back edge, under the leg so only their tips show)
      for (let i = 2; i < n - 5; i += 3) { const a0 = sp[i - 1], c = sp[i + 1], dx = c[0] - a0[0], dy = c[1] - a0[1], dd = Math.hypot(dx, dy) || 1, wi = ws[Math.min(ws.length - 1, Math.floor(i / n * ws.length))] * 0.5;
        const at = [sp[i][0] - dy / dd * wi * side, sp[i][1] + dx / dd * wi * side], ang = Math.atan2(dy, dx) - side * 0.9;
        lock(at, ang, 0.08, 0.05); } }
    fill(b.out, P.sheep && tonguec ? tonguec : coat);                  // (a sheep's legs bare, in the tongue's colour: its face's fawn)
    if (P.fur && !L.far) { flush(); const sp = b.path, n = sp.length, m = /^#([0-9a-f]{6})$/i.exec(coat), w0 = Math.min(...ws) * 0.32;   // (fur: the hatching down the near legs too)
      const pale = m ? "#" + [0, 2, 4].map((i) => { const v = parseInt(m[1].slice(i, i + 2), 16); return Math.round(v + (255 - v) * 0.42).toString(16).padStart(2, "0"); }).join("") : "#888888";
      for (let i = 2; i < n - 4; i += 2) for (const k of [-1, 0, 1]) { const a = sp[i - 1], c = sp[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
        const o0 = [sp[i][0] - uy * w0 * k + ((i * 7 + k * 3) % 3 - 1) * 0.004, sp[i][1] + ux * w0 * k];
        o.push({ pts: [o0, [o0[0] + ux * 0.022 + 0.004, o0[1] + uy * 0.022]].map(X), col: pale, w: (lw || 0.008) * 0.4 }); } }   // (through X: narrowed and turned with the beast)
    if (P.stripes) { flush(); const sp = b.path, n = sp.length;        // (stripes: bands across the legs too, the far ones as well)
      for (let i = 3; i < n - 6; i += 4) { const a = sp[i - 1], c = sp[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
        const wi = ws[Math.min(ws.length - 1, Math.floor(i / n * ws.length))] * 0.5;
        for (const sd of [-1, 1]) o.push({ pts: [[sp[i][0] - uy * wi * 0.92 * sd, sp[i][1] + ux * wi * 0.92 * sd], [sp[i][0] - uy * wi * 0.15 * sd + ux * wi * 0.25, sp[i][1] + ux * wi * 0.15 * sd + uy * wi * 0.25]], col: "#1a1008", w: wi * 0.3 }); } }
    if (P.detail && !L.far) { const sp = b.path, n = sp.length, w0 = Math.min(...ws) * 0.3, side = L.hind ? 1 : -1;   // (detail: the engraving's lines -- one down each near leg, along its back edge)
      const q = []; for (let i = 2; i < n - 4; i++) { const a = sp[i - 1], c = sp[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], dd = Math.hypot(dx, dy) || 1; q.push([sp[i][0] - dy / dd * w0 * side, sp[i][1] + dx / dd * w0 * side]); }
      if (q.length > 2) pen(q, (lw || 0.008) * 0.55, P.inlines ? "#ffffff" : ink); }
    if (P.fringe) { const sp = b.path, n = sp.length, m = Math.round(P.fringe === true ? 4 : P.fringe), side = (L.hind ? 1 : -1) * (P.fringeside ?? 1);   // (fringe N: N spiky locks off each leg's underside,
      for (let j = 0; j < m; j++) { const i = Math.round(n * (0.3 + 0.45 * j / Math.max(1, m - 1))), a0 = sp[Math.max(0, i - 1)], c0 = sp[Math.min(n - 1, i + 1)];   //  swept back toward the body -- Flanders')
        const dx = c0[0] - a0[0], dy = c0[1] - a0[1], dd = Math.hypot(dx, dy) || 1, fl = (-dx / dd * side) < 0 ? -1 : 1, nx = dy / dd * side * fl, ny = -dx / dd * side * fl, w = Math.min(...ws) * 0.45;   // (always the lower side: hanging)
        lock([sp[i][0] + nx * w, sp[i][1] + ny * w], Math.atan2(ny - dy / dd * 0.6, nx - dx / dd * 0.6), 0.055 * (P.fringek ?? 1), 0.022); } }   // (inlines: the detail lines white, the outline kept -- Flanders')
    if (!P.smooth && !P.sheep) { const k = L.j[1], u = L.j[0], v = L.j[2], a = Math.atan2(k[1] - u[1], k[0] - u[0]) + Math.atan2(k[1] - v[1], k[0] - v[0]);   // (a lock at the elbow or knee, pointing out of the bend)
      const bis = Math.atan2(Math.sin(Math.atan2(k[1] - u[1], k[0] - u[0])) + Math.sin(Math.atan2(k[1] - v[1], k[0] - v[0])), Math.cos(Math.atan2(k[1] - u[1], k[0] - u[0])) + Math.cos(Math.atan2(k[1] - v[1], k[0] - v[0])));
      lock(k, bis, 0.09, 0.05); }
    const e = b.path[b.path.length - 1], f = b.path[b.path.length - 4] || b.path[0], ang = L.ang ?? Math.atan2(e[1] - f[1], e[0] - f[0]);
    const dl = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1; paw(e, ang, 0.095 * (P.pawk ?? 1), P.sheep && tonguec ? tonguec : coat, P.sheep ? null : [(e[0] - f[0]) / dl, (e[1] - f[1]) / dl]); };
  // the tail: an S from the root, tufted; forked: two from the root; nowed: a loop in it; coward: between the legs
  const tufts = Math.round(P.tufts ?? 4);
  const tuft = (path) => { const e = path[path.length - 1], f = path[path.length - 3], a = Math.atan2(e[1] - f[1], e[0] - f[0]);
    if (P.dragon) { const c = Math.cos(a), s = Math.sin(a), T = (u, v) => [e[0] + c * u - s * v, e[1] + s * u + c * v];   // (a dragon's: an arrowhead)
      fill([T(-0.02, 0), T(-0.05, 0.065), T(0.1, 0), T(-0.05, -0.065)], coat); return; }
    for (let i = 0; i < tufts; i++) { const b = a + (i / Math.max(1, tufts - 1) - 0.5) * 1.5 * (P.tuftspread ?? 1), len = (0.13 - 0.025 * Math.abs(i - (tufts - 1) / 2)) * (P.tuftk ?? 1);
      lock([e[0] - Math.cos(a) * 0.02, e[1] - Math.sin(a) * 0.02], b, len, 0.05 * (P.tuftk ?? 1) ** 0.6); } };
  const tailOf = (pts, w = 0.032) => { const b = bandW(pts, pts.map((_, i) => w * (1 - 0.35 * i / (pts.length - 1)))); fill(b.out, coat); tuft(b.path);
    if (P.tailcurl) { const q = b.path, n = q.length, i = Math.min(n - 2, Math.round(n * (P.tailcurl === true ? 0.55 : P.tailcurl))), sd = P.tailcurlside ?? 1;   // (tailcurl T: a second, shorter branch off the tail T of the way along it, curling out
      const a0 = q[Math.max(0, i - 1)], c0 = q[i + 1], dx = c0[0] - a0[0], dy = c0[1] - a0[1], dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd, nx = uy * sd, ny = -ux * sd, o = q[i];   //  to one side and up, its own tuft at its end: Lviv's)
      const br = [o, [o[0] + nx * 0.05 + ux * 0.04, o[1] + ny * 0.05 + uy * 0.04], [o[0] + nx * 0.1 + ux * 0.05, o[1] + ny * 0.1 + uy * 0.05], [o[0] + nx * 0.13 + ux * 0.02, o[1] + ny * 0.13 + uy * 0.02]];
      const bb = bandW(br, br.map((_, j) => w * 0.75 * (1 - 0.4 * j / (br.length - 1)))); fill(bb.out, coat); tuft(bb.path); }
    if (P.leafy) { const q = b.path, n = q.length, k = P.leafy === true ? 1 : P.leafy, sd = P.leafyside ?? 1;   // (leafy K: flame-like lobes off the tail's outer side, sweeping
      for (let i = Math.round(n * 0.25); i < n - 3; i += Math.max(3, Math.round(n / 7))) { const a = q[i], c = q[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], dd = Math.hypot(dx, dy) || 1, nx = dy / dd * sd, ny = -dx / dd * sd;   //  back toward the root -- Flanders')
        const tip = [a[0] + nx * 0.09 * k - dx / dd * 0.05 * k, a[1] + ny * 0.09 * k - dy / dd * 0.05 * k];
        fill(smooth([[a[0] - dx / dd * 0.02, a[1] - dy / dd * 0.02], [a[0] + nx * 0.05 * k + dx / dd * 0.01, a[1] + ny * 0.05 * k + dy / dd * 0.01], tip, [a[0] + nx * 0.035 * k - dx / dd * 0.035 * k, a[1] + ny * 0.035 * k - dy / dd * 0.035 * k], [a[0] - dx / dd * 0.045, a[1] - dy / dd * 0.045]], 3), coat); } } };
  const drawTail = () => {
    if (P.horse && !P.unicorn) { const r = S.tail[0], s = P.tailk ?? 1, T = (u, v) => [r[0] + u * s, r[1] + v * s];   // (a horse's tail: long, full, falling in locks; a unicorn's is the lion's, tufted)
      if (P.tailhigh) {   // (tailhigh: carried high -- arched up from the root, a plume, its locks falling from the top: Tomsk's)
        fill(bandW([r, T(0.03, -0.1), T(0.08, -0.2), T(0.15, -0.24), T(0.2, -0.17), T(0.21, -0.05)], [0.05, 0.06, 0.08, 0.1, 0.09, 0.04]).out, coat);
        for (const [p, a, l] of [[T(0.2, -0.1), 1.5, 0.12], [T(0.22, -0.16), 1.1, 0.13], [T(0.17, -0.2), 1.9, 0.1], [T(0.24, -0.08), 0.8, 0.1]]) lock(p, a, l * s, 0.05 * s); }
      else { fill(bandW([r, T(0.07, -0.06), T(0.15, -0.05), T(0.19, 0.06), T(0.18, 0.22)], [0.05, 0.07, 0.09, 0.09, 0.04]).out, coat);   // (up from the root, then down)
      for (const [p, a, l] of [[T(0.18, 0.18), 1.7, 0.14], [T(0.2, 0.12), 1.2, 0.15], [T(0.16, 0.2), 2.1, 0.12], [T(0.21, 0.04), 0.9, 0.12]]) lock(p, a, l * s, 0.05 * s); }
      return; }
    if (P.cow) { const r = S.tail[0], f = P.fly ? -1 : 1, T = Array.isArray(P.tailpts) && P.tailpts.length > 1 ? S.tail : [r, [r[0] + f * 0.06, r[1] - 0.1], [r[0] - f * 0.04, r[1] - 0.17], [r[0] - f * 0.2, r[1] - 0.16]];   // (a cow's: thin, up off the rump and forward over the back, a tuft at its end -- Béarn's)
      const q = smooth(T.map((p) => p.slice()), 4); fill(bandW(q, q.map((_, i) => 0.026 * (1 - 0.4 * i / (q.length - 1)))).out, coat);
      const e = q[q.length - 1], d = q[q.length - 2], a = Math.atan2(e[1] - d[1], e[0] - d[0]); for (const b of [-0.5, 0, 0.5]) lock(e, a + b, 0.06, 0.03); return; }
    if (P.camel) { const r = S.tail[0]; pen(smooth([r, [r[0] + 0.035, r[1] + 0.08], [r[0] + 0.04, r[1] + 0.2]], 4), 0.022, coat);   // (a camel's tail: thin, hanging, a tuft at its end)
      fill(smooth([[r[0] + 0.025, r[1] + 0.16], [r[0] + 0.06, r[1] + 0.17], [r[0] + 0.055, r[1] + 0.25], [r[0] + 0.035, r[1] + 0.27], [r[0] + 0.025, r[1] + 0.21]], 3), coat); return; }
    if (P.stag && !P.unicorn) { const r = S.tail[0]; fill(bandW([r, [r[0] + 0.06, r[1] - 0.05], [r[0] + 0.1, r[1] - 0.03]], [0.05, 0.04, 0.01]).out, coat); return; }   // (a deer's short tail, cocked)
    if (P.marten || P.dog) { const T = smooth(S.tail.map((p) => p.slice()), 4), n = T.length;   // (a marten's: long and bushy, widest toward its rounded tip)
      fill(bandW(T, T.map((_, i) => { const t = i / Math.max(1, n - 1); return 0.04 + 0.13 * Math.sin(Math.PI * Math.min(1, t * 0.62 + 0.12)) * (t < 0.92 ? 1 : 0.6); })).out, coat); return; }
    if (P.tiger) { const T = smooth(S.tail.map((p) => p.slice()), 4), n = T.length;   // (tiger: the tail long and thick to its rounded end, no tuft, ringed dark)
      const W = T.map((_, i) => 0.05 - 0.018 * i / Math.max(1, n - 1)), bw = bandW(T, W); fill(bw.out, coat); flush();
      for (let k = 1; k <= 6; k++) { const i = Math.round((n - 1) * k / 7), p = T[i], q = T[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], h = Math.hypot(dx, dy) || 1, w = W[i] * 0.55;
        fill(band([[p[0] - dy / h * w, p[1] + dx / h * w], [p[0] + dy / h * w, p[1] - dx / h * w]], 0.012, 0.012), gear || "#1a1a1a"); }
      fill(arc(T[n - 1][0], T[n - 1][1], W[n - 1] * 0.5, W[n - 1] * 0.5, 0, 2 * Math.PI, 12), gear || "#1a1a1a"); return; }
    if (P.bear) { const r = S.tail[0], h = S.hip, d = [r[0] - h[0], r[1] - h[1]], L = Math.hypot(...d) || 1;   // (a bear's: a short stub off the rump)
      fill(bandW([r, [r[0] + d[0] / L * 0.07, r[1] + d[1] / L * 0.07 - 0.02]], [0.07, 0.04]).out, coat); return; }
    if (P.ornate) { const r = S.tail[0], k = P.ornate === true ? 1 : P.ornate, f = P.fly ? -1 : 1, X = (u, v) => [r[0] + f * u * k, r[1] + v * k];   // (ornate: Sri Lanka's -- the tail a broad scroll up off the rump, rolled forward over the back, lobed like a leaf)
      const R = P.tailreach || 0;   // (tailreach R: the scroll carried R forward over the back before it rolls)
      if (P.back) {                                                   // (back: Sri Lanka's as drawn -- up off the rump, forward over the back, rolled up at the front,
        //  then back along the top as a broad leaf, its lobes standing up, ending in a small curl over the rump)
        const sp = [X(0, 0), X(0.06, -0.08), X(0.03, -0.17), X(-0.07, -0.2), X(-0.17, -0.21), X(-0.22, -0.27), X(-0.18, -0.34), X(-0.1, -0.37), X(-0.02, -0.37), X(0.05, -0.34), X(0.09, -0.3)];
        const c = X(0.09, -0.335); for (let i = 1; i <= 8; i++) { const a = Math.PI * (0.5 - 1.6 * i / 8), rr = 0.035 * k * (1 - 0.5 * i / 8); sp.push([c[0] + f * Math.cos(a) * rr, c[1] - Math.sin(a) * rr]); }
        const path = smooth(sp, 4), n = path.length, w = (i) => { const t = i / n; return (0.04 + (t > 0.27 && t < 0.62 ? 0.075 * Math.sin(Math.PI * (t - 0.27) / 0.35) : 0)) * k * (t > 0.62 ? 1 - 0.5 * (t - 0.62) / 0.38 : 1); };
        fill(bandW(path, path.map((_, i) => w(i))).out, coat);
        for (let i = Math.round(n * 0.3); i < n * 0.6; i += 3) { const a = path[i], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dd = Math.hypot(dx, dy) || 1;
          let nx = -dy / dd, ny = dx / dd; if (ny > 0) { nx = -nx; ny = -ny; }   // (the lobes up, off the leaf's top edge, leaning back)
          const base = [a[0] + nx * w(i) * 0.45, a[1] + ny * w(i) * 0.45], tip = [base[0] + nx * 0.075 * k + dx / dd * 0.04 * k, base[1] + ny * 0.075 * k + dy / dd * 0.04 * k];
          fill([[base[0] - dx / dd * 0.03 * k, base[1] - dy / dd * 0.03 * k], tip, [base[0] + dx / dd * 0.03 * k, base[1] + dy / dd * 0.03 * k]], coat); }
        return; }
      const sp = R ? [X(0, 0), X(0.08, -0.1), X(0.08, -0.24), X(-0.03, -0.32), X(-0.12 - R * 0.5, -0.35), X(-0.12 - R, -0.38)] : [X(0, 0), X(0.09, -0.07), X(0.12, -0.19), X(0.05, -0.3), X(-0.08, -0.34)], c = R ? X(-0.15 - R, -0.3) : X(-0.1, -0.26);
      for (let i = 1; i <= 10; i++) { const a = Math.PI * (0.62 + 1.3 * i / 10), rr = 0.08 * k * (1 - 0.55 * i / 10); sp.push([c[0] + f * Math.cos(a) * rr, c[1] - Math.sin(a) * rr]); }
      const path = smooth(sp, 4), n = path.length, w = (i) => (0.04 + 0.06 * Math.sin(Math.PI * Math.min(1, i / n * 1.6))) * k * (1 - 0.7 * (i / n) ** 2);
      fill(bandW(path, path.map((_, i) => w(i))).out, coat);
      for (let i = 6; i < n * 0.75; i += 5) { const a = path[i], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dd = Math.hypot(dx, dy) || 1, nx = -dy / dd * f, ny = dx / dd * f;
        const base = [a[0] + nx * w(i) * 0.45, a[1] + ny * w(i) * 0.45], tip = [base[0] + nx * 0.07 * k + dx / dd * 0.04 * k, base[1] + ny * 0.07 * k + dy / dd * 0.04 * k];
        fill([[base[0] - dx / dd * 0.03 * k, base[1] - dy / dd * 0.03 * k], [tip[0] - nx * 0.01, tip[1] - ny * 0.01], tip, [base[0] + dx / dd * 0.035 * k, base[1] + dy / dd * 0.035 * k]], coat); }   // (its leafy lobes, outward)
      return; }
    let T = S.tail.map((p) => p.slice());
    if (P.coward) T = [S.tail[0], [S.hip[0] + 0.02, S.hip[1] + 0.16], [S.hip[0] - 0.12, S.hip[1] + 0.12], [S.hip[0] - 0.18, S.hip[1] - 0.02]];
    else if (P.down) T = [S.tail[0], [S.tail[0][0] + 0.1, S.tail[0][1] + 0.1], [S.tail[0][0] + 0.1, S.tail[0][1] + 0.25], [S.tail[0][0] + 0.16, S.tail[0][1] + 0.32]];
    if (P.twined) {                                                  // (twined: Bohemia's -- two tails up from one root, twined
      const r = T[0], k = P.twined === true ? 1 : P.twined, d = P.fly ? -1 : 1, X = (u, v) => [r[0] + d * u * k, r[1] - v * k];   //  into a long loop, crossing again at its top, each
      const cr = (pts) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];   //  ending in a great tuft turned out)
        for (let j = 0; j < 6; j++) { const t = j / 6, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); } }
        o.push(pts[pts.length - 1]); return o; };
      // (twinefoot u,v: where the loop starts, from the root (0.19,0.24); twinew, twineh k: the loop k as wide, as high;
      //  twineleaf: Gothic leaves -- one each side of the loop's foot, up along its strands, feathered on its outer edge,
      //  one at each strand's end for its tuft, a flame up inside the loop, a leaf down out of the foot; leafk k: their
      //  size; ring: a band round the loop's foot -- the Czech arms' lion)
      const F = Array.isArray(P.twinefoot) ? P.twinefoot[0] : [0.19, 0.24], tw = P.twinew ?? 1, th = P.twineh ?? 1, Y = (a, b) => X(F[0] + a * tw, F[1] + b * th);
      const foot = Array.isArray(P.twinefoot) ? [r, X(F[0] * 0.55, F[1] * 0.3), X(F[0] * 0.88, F[1] * 0.7), X(F[0], F[1])] : [r, X(0.1, 0.06), X(0.17, 0.16), X(0.19, 0.24)], top = Y(0.01, 0.42);
      const LEAF = [[-0.01, 0], [0.0, 0.08], [0.005, 0.17], [0.0, 0.24], [0.03, 0.28], [0.13, 0.3], [0.13, 0.3], [0.115, 0.25], [0.05, 0.205], [0.05, 0.205], [0.12, 0.19], [0.11, 0.17], [0.045, 0.145], [0.045, 0.145],
        [0.1, 0.12], [0.09, 0.1], [0.035, 0.085], [0.035, 0.085], [0.075, 0.055], [0.06, 0.04], [0.02, 0.03], [0.02, 0.03], [0.03, 0.006], [-0.01, 0]];   // (u out, v along: inner edge up, the tip, then the feathers' points down the outer edge)
      const leafAt = (b, ang, s, sc) => { const f = [Math.cos(ang), Math.sin(ang)], o = [-f[1] * d * s, f[0] * d * s], z = sc * k * (P.leafk ?? 1);
        fill(smooth(LEAF.map(([u, v]) => [b[0] + (o[0] * u + f[0] * v) * z, b[1] + (o[1] * u + f[1] * v) * z]), 4), coat); };
      const w0 = 0.03 * (P.tailw ?? 1), strand = (pts, s) => { const b = bandW(pts, pts.map((_, i) => w0 * (1 - 0.35 * i / (pts.length - 1)))); fill(b.out, coat);
        if (!P.twineleaf) return tuft(b.path); const e = b.path[b.path.length - 1]; leafAt(e, -Math.PI / 2 + d * s * 0.12, s, 0.8); };
      if (P.twineleaf) { flush(); for (const s of [-1, 1]) leafAt(Y(s * 0.1, 0.0), -Math.PI / 2, s, 1.1);
        leafAt(Y(0.0, -0.05), Math.PI / 2 - d * 1.0, -1, 0.6); fill(smooth([Y(-0.025, 0.02), Y(-0.03, 0.08), Y(-0.008, 0.14), Y(0.0, 0.19), Y(0.012, 0.12), Y(0.03, 0.06), Y(0.025, 0.02)], 4), coat); flush(); }
      const lf = P.twineleaf ? 0 : 1;                                // (with leaves, the strands end soon over the crossing, the leaves up from there)
      strand(cr([...foot, Y(-0.11, 0.14), Y(-0.09, 0.32), top, ...(lf ? [Y(0.11, 0.52), Y(0.17, 0.58)] : [Y(0.06, 0.48)])]), 1);
      strand(cr([...foot, Y(0.12, 0.14), Y(0.11, 0.32), top, ...(lf ? [Y(-0.09, 0.52), Y(-0.15, 0.6)] : [Y(-0.05, 0.48)])]), -1);
      if (P.ring) { flush(); fill([X(F[0] - 0.07, F[1] + 0.012), X(F[0] + 0.07, F[1] + 0.012), X(F[0] + 0.05, F[1] - 0.016), X(F[0] - 0.05, F[1] - 0.016)], coat); flush(); }
      return; }
    if (P.forked || P.crossed) { const r = T[1], sp = P.crossed ? -1 : 1;
      tailOf([T[0], r, ...T.slice(2).map(([x, y], i) => [x - 0.06 * sp * (i + 1) * 0.6, y])], 0.03);
      tailOf([T[0], r, ...T.slice(2).map(([x, y], i) => [x + 0.07 * sp * (i + 1) * 0.6, y + 0.02])], 0.03); return; }
    if (P.nowed) { const m = T[Math.floor(T.length / 2)];
      T = [...T.slice(0, Math.floor(T.length / 2)), [m[0] + 0.07, m[1] + 0.03], [m[0] + 0.09, m[1] - 0.06], [m[0] - 0.01, m[1] - 0.06], [m[0] + 0.03, m[1] + 0.04], ...T.slice(Math.floor(T.length / 2) + 1)]; }
    tailOf(T, 0.032 * (P.tailw ?? 1)); };   // (tailw K: the tail K as thick)
  // ---- drawn back to front: the far legs and the tail; the body, the mane, the neck and the head; the head's details;
  // the near legs
  if (P.nimbus) { const r = (P.nimbus === true ? 0.2 : P.nimbus) * sl, h0 = S.head, ring = arc(h0[0], h0[1] - r * 0.15, r, r, 0, Math.PI * 2, 40);   // (nimbus k: a saint's halo, gold, round the head
    fill(ring, "#f2c230"); flush(); pen(ring, (lw || 0.008) * 0.8, "#c9a227"); }                                                                           //  behind all -- St Mark's lion)
  let nearWing = null;
  if (P.winged && P.dragon) {                                        // (a dragon's: a bat's wing -- a leading arm up from the shoulder, four spars
    const g = P.wingk ?? 1.7, w0 = Array.isArray(P.wingat) ? P.wingat[0].slice() : [S.chest[0] * 0.55 + S.hip[0] * 0.45, S.chest[1] * 0.55 + S.hip[1] * 0.45 - 0.06];   // (wingat x,y: the wings' root on the back, a key point -- Wales's)   //  fanned from its wrist, the skin between them scalloped)
    const batWing = (W) => { const sail = P.sail;   // (sail: the wing a tall sail -- the arm up and back to a high wrist, the first spar on up to the top point, the others falling back to the trailing edge: Wales's)
      const fan = P.fan;   // (fan: the wrist low by the shoulder, the first finger the leading edge up to the top point, the rest fanned from it out to a trailing edge down the fly side: Wales's)
      const el = fan ? W(0.05, -0.13) : sail ? W(0.12, -0.26) : W(0.1, -0.2), wr = fan ? W(0.13, -0.22) : sail ? W(0.28, -0.46) : W(0.2, -0.32), root = W(0.22, 0.06);
      const tips = fan ? [W(0.36, -0.8), W(0.62, -0.66), W(0.72, -0.44), W(0.66, -0.22), W(0.5, -0.02)] : sail ? [W(0.6, -0.68), W(0.62, -0.45), W(0.63, -0.29), W(0.6, -0.14), W(0.52, 0.02)] : [W(0.1, -0.46), W(0.33, -0.41), W(0.5, -0.29), W(0.58, -0.13), W(0.52, 0.02)];
      const skin = [W(0, 0), el, wr, tips[0]];
      for (let i = 1; i < tips.length; i++) { const a = tips[i - 1], b = tips[i], m = [(a[0] + b[0]) / 2 * 0.75 + wr[0] * 0.25, (a[1] + b[1]) / 2 * 0.75 + wr[1] * 0.25]; skin.push(...quad(a, m, b, 6).slice(1)); }
      skin.push(...quad(tips[tips.length - 1], W(0.24, 0.0), root, 6).slice(1));
      fill(skin, P.winggear && gear ? gear : coat); flush();   // (winggear: the skin in the gear's colour -- Moscow Oblast's green)
      for (const t of tips) pen([wr, t], (lw || 0.008) * 0.9, ink);
      pen([W(0, 0), el, wr, tips[0]], (lw || 0.008) * 1.2, ink); };
    // (farwing du,dv, farwingdeg d: the far wing first, behind -- the near one moved du,dv along the back and turned d degrees about its root, 0.9 its size: Wales's two wings)
    if (P.farwing) { const [fu, fv] = Array.isArray(P.farwing) ? P.farwing[0] : [-0.12, -0.02], r = (P.farwingdeg ?? -25) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), k = g * 0.9, f0 = [w0[0] + fu * g, w0[1] + fv * g];
      batWing((u, v) => [f0[0] + (u * c - v * sn) * k, f0[1] + (u * sn + v * c) * k]); }
    { const r = (P.wingdeg ?? 0) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);   // (wingdeg d: the near wing turned d degrees about its root -- plus: swept back)
      const near = () => batWing((u, v) => [w0[0] + (u * c - v * sn) * g, w0[1] + (u * sn + v * c) * g]);
      if (P.wingover) nearWing = near; else near(); }   // (wingover: the near wing drawn over the body, under the neck -- laid along the back: Wales's)
  } else if (P.winged) {                                             // (a wing raised from the back: the lion of St Mark)
    const w0 = [S.chest[0] * 0.6 + S.hip[0] * 0.4 + 0.04, S.chest[1] * 0.6 + S.hip[1] * 0.4 - 0.08], n = Math.round(6 * Math.sqrt(P.wingk ?? 1)), g = P.wingk ?? 1;   // (wingk k: the wing k as large -- a griffin's)
    const W = (u, v) => [w0[0] + u * g, w0[1] + v * g];
    const wc = P.winggear && gear ? gear : coat;                     // (winggear: the wing in the gear's colour -- Veneto's silver)
    const wing = (W, sx, rot = 0) => { const r0 = W(0, 0); fill([r0, W(0.12, -0.12), W(0.3, -0.42), W(0.4, -0.36), W(0.26, -0.05)], wc);   // (one wing: a covert patch, n feathers fanned along its arm)
      for (let i = 0; i < n; i++) { const t = i / (n - 1), base = W(0.06 + 0.24 * t, -0.04 - 0.32 * t), a = -0.35 + 1.25 * (1 - t);
        lock(base, (sx > 0 ? a : Math.PI - a) + rot, (0.2 + 0.08 * (1 - t)) * g, 0.07 * Math.sqrt(g), wc); } flush(); };
    if (P.farwing) { const [fu, fv] = Array.isArray(P.farwing) ? P.farwing[0] : [-0.25, 0.08], fd = P.farwingdeg ?? -30, f0 = [w0[0] + fu * g, w0[1] + fv * g];   // (farwing du,dv, farwingdeg d: the far wing -- the near one reflected
      const rot = fd * Math.PI / 180, c = Math.cos(rot), sn = Math.sin(rot), k = g * 0.9;                             //  about its root, moved to the shoulder and turned deg there
      wing((u, v) => [f0[0] + (-u * c - v * sn) * k, f0[1] + (-u * sn + v * c) * k], -1, rot); }                                //  (hanging down before the chest, behind the body): St Mark's)
    wing(W, 1);
  }
  if (P.forebehind) for (const L of S.legs) if (!L.far && !L.hind) { L.early = true; drawLeg(L); }   // (forebehind: the near foreleg too behind the body and head -- a couchant lion's head laid over its paws, Andalusia's)
  for (const L of S.legs.filter((L) => L.far)) drawLeg(L);
  if (P.sheep) { flush(); for (const L of S.legs.filter((L) => !L.far)) drawLeg(L); }   // (a sheep's near legs too behind its wool)
  drawTail(); flush();
  const C = S.chest, H = S.hip, mid = [(C[0] + H[0]) / 2 + (level ? 0 : 0.03), (C[1] + H[1]) / 2 + (level ? 0.03 : 0)];
  const ext = (p, q, k) => [p[0] + (p[0] - q[0]) * k, p[1] + (p[1] - q[1]) * k];
  const bodyQ = bandW([ext(C, H, 0.15), C, mid, H, ext(H, C, 0.1)], (P.sheep ? [0.24, 0.29, 0.3, 0.3, 0.24] : [0.2, 0.3, 0.17, 0.24, 0.16]).map((w) => w * sl * (P.bodyw ?? 1))).out;
  if (P.shaggy) { const bw = 0.11 * sl * (P.bodyw ?? 1), ax = H[0] - C[0], ay = H[1] - C[1], al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al, nx = uy, ny = -ux;   // (shaggy: locks down the back, behind the body)
    for (let k = 0; k < 5; k++) { const t = 0.15 + 0.17 * k, q = [C[0] + ax * t, C[1] + ay * t];   // (each lock rooted on the body's own outline -- its back's highest point across from that step -- so a heavier body still wears them)
      let p = [q[0] + nx * bw * 2.15, q[1] + ny * bw * 2.15];
      if (Array.isArray(bodyQ) && bodyQ.length > 2) { let best = -Infinity; for (const r of bodyQ) { const du = (r[0] - q[0]) * ux + (r[1] - q[1]) * uy, dn = (r[0] - q[0]) * nx + (r[1] - q[1]) * ny; if (Math.abs(du) < al * 0.06 && dn > best) { best = dn; p = [q[0] + nx * (dn - 0.015), q[1] + ny * (dn - 0.015)]; } } }
      lock(p, Math.atan2(uy, ux) + 0.9, 0.08, 0.05); } flush(); }
  fill(bodyQ, coat);   // (bodyw k: the body k as thick)
  if (P.camel) { const bw = 0.15 * sl * (P.bodyw ?? 1), ax = H[0] - C[0], ay = H[1] - C[1], al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al, nx = uy, ny = -ux;
    const up = nx * (ux >= 0 ? 1 : -1) <= 0 ? [nx, ny] : [-nx, -ny];   // (the humps: two, on the back -- humps k their height)
    for (const t0 of [0.3, 0.68]) { const hk = (P.humps ?? 1) * 0.15, o = [C[0] + ax * t0 + up[0] * bw * 0.55, C[1] + ay * t0 + up[1] * bw * 0.55];
      const q = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, s = Math.cos(a), h = Math.sin(a) ** 0.8;
        q.push([o[0] - ux * s * 0.11 + up[0] * h * hk, o[1] - uy * s * 0.11 + up[1] * h * hk]); }
      fill([...q, [o[0] - ux * 0.11 - up[0] * 0.04, o[1] - uy * 0.11 - up[1] * 0.04], [o[0] + ux * 0.11 - up[0] * 0.04, o[1] + uy * 0.11 - up[1] * 0.04]], coat, 0);
      flush(); pen(q, lw || 0.008, ink); } }
  if (blend) for (const L of S.legs.filter((L) => !L.far && (L.hind || P.stag || L.j[L.j.length - 1][1] > S.chest[1] + 0.05))) { L.blended = true;   // (a lion's raised foreleg stays over its mane)
    fill(bandW(L.j, legW(L).slice(0, L.j.length)).out, coat); }   // (blend: the near legs one shape with the body, in its outline)
  if (P.detail) { const bw = 0.11 * sl * (P.bodyw ?? 1), ax = H[0] - C[0], ay = H[1] - C[1], al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al, nx = -uy, ny = ux;
    for (let k = 0; k < 3; k++) { const t = 0.32 + 0.11 * k, o = [C[0] + ax * t, C[1] + ay * t];   // (detail: the ribs, short curves across the flank)
      pen(quad([o[0] - nx * bw * 0.2, o[1] - ny * bw * 0.2], [o[0] + nx * bw * 0.5 - ux * 0.02, o[1] + ny * bw * 0.5 - uy * 0.02], [o[0] + nx * bw * 0.95, o[1] + ny * bw * 0.95], 6), (lw || 0.008) * 0.5, P.inlines ? "#ffffff" : ink); }
    pen(arc(H[0] - ux * 0.02, H[1] - uy * 0.02, bw * 0.95, bw * 0.95, Math.atan2(uy, ux) + 1.9, Math.atan2(uy, ux) + 4.2, 10), (lw || 0.008) * 0.55, P.inlines ? "#ffffff" : ink); }   // (the haunch)
  let bellyQ = null;
  if (P.belly) { const d = 0.075 * sl * (P.bodyw ?? 1), dn = (p, k) => [p[0], p[1] + d * k];   // (belly: the chest and belly pale -- Pskov's leopard)
    bellyQ = bandW([dn(ext(C, H, 0.18), 0.2), dn(ext(C, H, 0.05), 0.9), dn(C, 1.1), dn(mid, 0.7), dn(H, 0.45)], [0.1, 0.16, 0.13, 0.06, 0.01].map((w) => w * sl * (P.bodyw ?? 1))).out;
    fill(bellyQ, "#e8eef3", lw * 0.6); }
  const hd = S.head, regard = !!P.regardant, guard = !!P.guardant, K = P.big ?? 1.25;   // (the head's scale)
  // the neck, thick, from the chest to the head
  // (neckbow du,dv: the neck's middle moved du,dv -- bowed; a camel's by default forward and down, the neck a U from the chest down then up to the head)
  const nb = Array.isArray(P.neckbow) ? P.neckbow[0] : P.camel ? [-0.07, 0.09] : [0, 0];
  const neckPath = P.camel || Array.isArray(P.neckbow) ? smooth([C, [(C[0] + hd[0]) / 2 + 0.03 + nb[0], (C[1] + hd[1]) / 2 + nb[1]], [hd[0] + 0.05 * (regard ? -1 : 1), hd[1] + 0.03]], 6) : [C, [(C[0] + hd[0]) / 2 + 0.03, (C[1] + hd[1]) / 2], [hd[0] + 0.05 * (regard ? -1 : 1), hd[1] + 0.03]];
  const neckQ = bandW(neckPath, neckPath.map((_, i) => (0.24 - 0.09 * i / (neckPath.length - 1)) * sl * (P.neckw ?? 1))).out;
  if (nearWing) { flush(); nearWing(); }
  fill(neckQ, coat);   // (neckw k: the neck k as thick)
  if (P.dragon && P.bands) { flush();                               // (bands N: a dragon's scale bands -- N scallops down the throat, on the neck's front edge, and N along the belly from the chest to the hip, each a short curve between two points of the edge bowed in: Wales's)
    const NB = Math.round(P.bands === true ? 9 : P.bands), bl = (lw || 0.008) * 0.6, n = neckPath.length, edge = [], inw = [];
    for (let i = 0; i < n; i++) { const a = neckPath[Math.max(0, i - 1)], b = neckPath[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      let nx = dy / d, ny = -dx / d; if (nx > 0) { nx = -nx; ny = -ny; }   // (the front: away from the spines)
      const w = (0.24 - 0.09 * i / (n - 1)) * sl * (P.neckw ?? 1) / 2; edge.push([neckPath[i][0] + nx * w * 0.92, neckPath[i][1] + ny * w * 0.92]); inw.push([-nx * w * 0.5, -ny * w * 0.5]); }
    const strip = (E, V, m) => { const inner = E.map((e, k) => [e[0] + V[k][0], e[1] + V[k][1]]); pen(smooth(inner, 4), bl, P.inlines ? "#ffffff" : ink);   // (a strip: its inner border, then the bands across it, each bowed toward the strip's far end)
      for (let k = 1; k < m; k++) { const t = 0.04 + 0.92 * k / m, f = t * (E.length - 1), q = Math.floor(f), r = f - q, q1 = Math.min(E.length - 1, q + 1), L = (a, b) => [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
        const e = L(E[q], E[q1]), v = L(V[q], V[q1]), dir = [E[q1][0] - E[q][0], E[q1][1] - E[q][1]], dl = Math.hypot(...dir) || 1, sp = 0.35 * (E.length - 1) / m * dl;
        pen(quad(e, [e[0] + v[0] / 2 + dir[0] / dl * sp, e[1] + v[1] / 2 + dir[1] / dl * sp], [e[0] + v[0], e[1] + v[1]], 5), bl, P.inlines ? "#ffffff" : ink); } };
    strip(edge, inw, NB);
    const dd = 0.075 * sl * (P.bodyw ?? 1), dn = (p, k) => [p[0], p[1] + dd * k], bel = smooth([dn(ext(C, H, 0.08), 1.5), dn(C, 1.65), dn(mid, 1.35), dn(H, 0.9)], 6), bk = (P.bandk ?? 1) * dd * 0.6;
    strip(bel, bel.map(() => [0, -bk]), NB);
    flush(); }
  if (P.bison) { const dk = P.plain ? coat : darker(coat, 0.45), k = sl * (P.bodyw ?? 1), B = (u, v) => [C[0] + u * k, C[1] + v * k];   // (bison: the hump -- a great shaggy mass over the shoulders, darker, locks hanging off its front and under the chest)
    fill(smooth([B(-0.13, 0.13), B(-0.16, -0.06), B(-0.06, -0.2), B(0.08, -0.22), B(0.2, -0.12), B(0.24, 0.02), B(0.14, 0.16), B(0.0, 0.18)], 4), dk);
    for (let i = 0; i < 6; i++) { const t = i / 5; lock(B(-0.15 + 0.05 * t, -0.05 + 0.2 * t), 1.9 + 0.5 * t, 0.07 * k, 0.04 * k, dk); }
    flush(); }
  const shagL = [];
  if (P.shag && !guard) {                                            // (shag n: n locks down the chest's front, from under the jaw to the belly)
    const fr = smooth([[hd[0] + 0.01, hd[1] + 0.1], [C[0] - 0.08 * sl, C[1] - 0.02], [mid[0] - 0.06 * sl, mid[1] + 0.02]], 6), ns = Math.round(P.shag === true ? 7 : P.shag);
    for (let i = 0; i < ns; i++) { const t = i / Math.max(1, ns - 1), p = fr[Math.min(fr.length - 1, Math.round(t * (fr.length - 1)))];
      lock(p, 2.0 - 0.5 * t, 0.1 + 0.04 * Math.sin(Math.PI * t), 0.06);
      if (P.shaglines) { const a = 2.0 - 0.5 * t, L = 0.1 + 0.04 * Math.sin(Math.PI * t); shagL.push([[p[0] + Math.cos(a) * L * 0.15, p[1] + Math.sin(a) * L * 0.15], [p[0] + Math.cos(a + 0.45) * L * 0.55, p[1] + Math.sin(a + 0.45) * L * 0.55], [p[0] + Math.cos(a + 0.25) * L * 0.85, p[1] + Math.sin(a + 0.25) * L * 0.85]]); } } }   // (shaglines: a line in each lock, so the fringe shows in any colour)
  // the mane: locks from behind the head down the neck to the chest, each a flame curling back
  const nm = Math.round(P.mane ?? 11);
  if (P.dragon) {                                                    // (a dragon's spines: down the back of the neck)
    const bowed = Array.isArray(P.neckbow), sp = bowed ? (() => { const n = neckPath.length, out = [];   // (a bowed neck: the spines along its back edge, from behind the head down to the withers -- they follow the S)
      for (let i = n - 1; i >= 0; i--) { const a = neckPath[Math.max(0, i - 1)], b = neckPath[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
        let nx = dy / d, ny = -dx / d; if (nx < 0) { nx = -nx; ny = -ny; }
        const w = (0.24 - 0.09 * i / (n - 1)) * sl * (P.neckw ?? 1) / 2; out.push([neckPath[i][0] + nx * w * 0.9, neckPath[i][1] + ny * w * 0.9]); }
      return smooth(out, 4); })() : smooth([[hd[0] + 0.08, hd[1] - 0.04], [hd[0] + 0.13, hd[1] + 0.06], [C[0] + 0.09, C[1] - 0.04], [C[0] + 0.12, C[1] + 0.06]], 6);
    for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, p = sp[Math.round(t * (sp.length - 1))], q = sp[Math.min(sp.length - 1, Math.round(t * (sp.length - 1)) + 1)];
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2 + 0.5, L = 0.07;
      fill([[p[0] - Math.cos(a + 1.3) * 0.025, p[1] - Math.sin(a + 1.3) * 0.025], [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], [p[0] + Math.cos(a + 1.3) * 0.025, p[1] + Math.sin(a + 1.3) * 0.025]], coat); } }
  if (nm > 0 && !guard) {
    const sd = regard ? -1 : 1, neck = [[hd[0] + sd * 0.08, hd[1] - 0.08], [hd[0] + sd * 0.14, hd[1] + 0.03], [C[0] + 0.08, C[1] - 0.02], [C[0] + 0.02, C[1] + 0.08]];
    const sp = smooth(neck, 6), at = (t) => sp[Math.min(sp.length - 1, Math.round(t * (sp.length - 1)))];
    for (let i = nm - 1; i >= 0; i--) { const t = i / Math.max(1, nm - 1), p = at(t), q = at(Math.min(1, t + 0.1)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) - 1.1;
      const len = (0.13 + 0.06 * Math.sin(Math.PI * t)) * (P.manek ?? 1), w = 0.085 * (P.manek ?? 1) ** 0.6, tip = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len], m = [p[0] + Math.cos(a + 0.7) * len * 0.75, p[1] + Math.sin(a + 0.7) * len * 0.75];
      if (P.manecurl) { const K = P.manecurl === true ? 1 : P.manecurl, b = a + (i % 2 ? 0.22 : -0.22) * K, L = len * (i % 3 === 1 ? 0.85 : 1),   // (manecurl K: each lock wavy, curling over at its end,
          e = [p[0] + Math.cos(b) * L, p[1] + Math.sin(b) * L], mm = [p[0] + Math.cos(b - 0.35 * K) * L * 0.55, p[1] + Math.sin(b - 0.35 * K) * L * 0.55],   //  the locks fanning at alternate angles -- a lion's flowing mane, Tasmania's)
          h = [e[0] + Math.cos(b + 1.9) * L * 0.28 * K, e[1] + Math.sin(b + 1.9) * L * 0.28 * K], bd = bandW([p, mm, e, h], [w, w * 0.8, w * 0.4, 0.006], 4), c = bd.path;
        fill(bd.out, coat);
        if (P.locklines) { flush(); pen(c.slice(2, -1), (lw || 0.008) * 0.6, P.inlines ? "#ffffff" : ink); } continue; }
      fill([[p[0] - Math.sin(a) * w / 2, p[1] + Math.cos(a) * w / 2], ...quad(p, m, tip, 6).slice(1), [p[0] + Math.sin(a) * w / 2, p[1] - Math.cos(a) * w / 2]], coat);
      if (P.locklines) { flush(); pen(quad([p[0] - Math.sin(a) * w * 0.3, p[1] + Math.cos(a) * w * 0.3], m, tip, 6).slice(1), (lw || 0.008) * 0.6, P.inlines ? "#ffffff" : ink); } }   // (locklines: a line down each lock, parting it from the next)
  }
  // the head: a profile (an ear, the skull and brow, the upper jaw, the lower jaw -- apart when open) or a full face in its
  // ring of locks; then its details: the tongue, teeth, the nose, the eye
  if (P.fleece && !P.notufts) {                                     // (notufts: none; the fleece's edge: tufts round the body and neck, so it shows in any colour)
    const tuft = (Q, step, r) => { let acc = 0; for (let i = 1; i < Q.length; i++) { const [x0, y0] = Q[i - 1], [x1, y1] = Q[i], d = Math.hypot(x1 - x0, y1 - y0);
      acc += d; if (acc >= step) { acc = 0; ell(x1, y1, r, r, coat); } } };
    const tr = 0.045 * (P.tuft ?? 1); tuft(bodyQ, tr * 1.2, tr); tuft(neckQ, tr * 1.3, tr * 0.9); }   // (tuft K: the tufts K times as big)
  flush();
  if (P.fleece) {                                                    // (fleece: the coat in locks of hair, falling -- Istria's goat, the Faroe ram)
    const inQ = ([px, py], q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
    const st = 0.034, inside = (p) => inQ(p, bodyQ) || inQ(p, neckQ);
    for (let gx = -0.6; gx < 0.6; gx += st) for (let gy = -0.6; gy < 0.6; gy += st * 0.8) {
      const jx = Math.sin(gx * 91 + gy * 37) * st * 0.3, jy = Math.cos(gx * 53 - gy * 71) * st * 0.25, p = [gx + jx, gy + jy];
      const q = [[p[0], p[1]], [p[0] + 0.008, p[1] + 0.014], [p[0] + 0.002, p[1] + 0.03]];
      if (inside(q[0]) && inside(q[2])) pen(smooth(q, 3), lw * 0.45, ink); } }
  if (P.spots) {                                                     // (spots: a leopard's rosettes over the body and neck -- Pskov's; spots K: K times as big)
    const inQ = ([px, py], q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
    const k = P.spots === true ? 1 : P.spots, st = 0.05 * k, dk = darker(coat, 0.55), r0 = 0.012 * k;
    for (let gx = -0.6; gx < 0.6; gx += st) for (let gy = -0.6; gy < 0.6; gy += st * 0.85) {
      const p = [gx + Math.sin(gx * 91 + gy * 37) * st * 0.3, gy + Math.cos(gx * 53 - gy * 71) * st * 0.25];
      if (bellyQ && inQ(p, bellyQ) || !(inQ(p, bodyQ) || inQ(p, neckQ)) || !inQ([p[0] + r0 * 1.6, p[1]], bodyQ.concat()) && !inQ([p[0] + r0 * 1.6, p[1]], neckQ)) continue;
      const a = gx * 7 + gy * 5, rr = r0 * (0.8 + 0.4 * Math.abs(Math.sin(gx * 13 + gy * 29)));
      if (P.blotch) { o.push({ pts: Array.from({ length: 9 }, (_, i) => { const th = a + i * 2 * Math.PI / 9, q = rr * (1 + 0.35 * Math.sin(i * 2.3 + gx * 17));   // (blotch: solid
        return [p[0] + Math.cos(th) * q * 1.4, p[1] + Math.sin(th) * q]; }), col: darker(coat, 0.72), w: 0 }); continue; }   //  irregular spots, no rings -- Pskov's)
      o.push({ pts: arc(p[0], p[1], rr * 1.3, rr, a, a + 2 * Math.PI * 0.8, 10), col: dk, w: rr * 0.7 });   // (a rosette: a broken ring)
      o.push({ pts: arc(p[0], p[1], rr * 0.55, rr * 0.45, 0, 2 * Math.PI, 8), col: darker(coat, 0.8), w: 0 }); } }
  if (P.stripes) {                                                   // (stripes: a tiger's -- dark bands across the body and neck, waved; stripes K: K times as many)
    const inQ = ([px, py], q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
    const Q = bodyQ, n = Q.length, cx = Q.reduce((s, p) => s + p[0], 0) / n, cy = Q.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, syy = 0, sxy = 0; for (const [x, y] of Q) { sxx += (x - cx) ** 2; syy += (y - cy) ** 2; sxy += (x - cx) * (y - cy); }
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ax = Math.cos(th), ay = Math.sin(th), nx = -ay, ny = ax;   // (the body's long axis, and across it)
    const along = Q.map(([x, y]) => (x - cx) * ax + (y - cy) * ay), a0 = Math.min(...along), a1 = Math.max(...along), K = P.stripes === true ? 1 : P.stripes;
    const N = Math.round(9 * K), dk = "#1a1008", ww = (a1 - a0) / N * 0.32;
    const inside = (p) => (inQ(p, bodyQ) || inQ(p, neckQ)) && !(bellyQ && inQ(p, bellyQ));
    for (let i = 1; i < N; i++) { const t = a0 + (a1 - a0) * i / N; let run = [];
      const flushRun = () => { if (run.length > 2) { const m = run.length; o.push({ pts: run, col: dk, w: ww }); } run = []; };
      for (let s = -0.5; s <= 0.5; s += 0.01) { const wv = Math.sin(s * 18 + i * 1.7) * ww * 0.9, p = [cx + ax * (t + wv) + nx * s, cy + ay * (t + wv) + ny * s];
        if (inside(p)) run.push(p); else flushRun(); }
      flushRun(); } }
  if (P.fur) {                                                       // (fur: the engraving's hatching -- short pale strokes over the body and neck, for a dark coat: Yaroslavl's bear; fur K: K as dense)
    const inQ = ([px, py], q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
    const m = /^#([0-9a-f]{6})$/i.exec(coat.length === 4 ? "#" + [...coat.slice(1)].map((h) => h + h).join("") : coat), pale = m ? "#" + [0, 2, 4].map((i) => { const v = parseInt(m[1].slice(i, i + 2), 16); return Math.round(v + (255 - v) * 0.42).toString(16).padStart(2, "0"); }).join("") : "#888888";
    const st = 0.03 / (P.fur === true ? 1 : P.fur);
    for (let gx = -0.6; gx < 0.6; gx += st) for (let gy = -0.6; gy < 0.6; gy += st * 0.9) {
      const p = [gx + Math.sin(gx * 91 + gy * 37) * st * 0.35, gy + Math.cos(gx * 53 - gy * 71) * st * 0.3], q = [p, [p[0] + 0.006, p[1] + 0.012], [p[0] + 0.004, p[1] + 0.024]];
      if ((inQ(q[0], bodyQ) || inQ(q[0], neckQ)) && (inQ(q[2], bodyQ) || inQ(q[2], neckQ))) o.push({ pts: smooth(q, 3).map(X), col: pale, w: (lw || 0.008) * 0.4 }); } }
  for (const q of shagL) pen(smooth(q, 4), (lw || 0.008) * 0.9, ink);
  const headFrom = o.length;                                 // (headonly: only the head and its crown -- Dalmatia's leopards' heads)
  const [x, y] = hd, r = regard ? -1 : 1, ht = (P.headtilt ?? 0) * Math.PI / 180, hc = Math.cos(ht), hs = Math.sin(ht),   // (headtilt D: the head turned D degrees, the nose up)
    Q = (u, v) => [x + r * (u * hc - v * hs) * K, y + (u * hs + v * hc) * K], details = [];
  if (P.crest && !guard) { const n = Math.round(P.crest === true ? 5 : P.crest);   // (crest n: n flame-spikes up the back of the head, curling back -- a sea-dragon's, Kostroma's prow)
    for (let i = 0; i < n; i++) { const s = i / Math.max(1, n - 1), a0 = -2.2 + 2.0 * s, c = Q(0.02, -0.01), R0 = 0.07, R1 = 0.14 + 0.04 * Math.sin(Math.PI * s);
      const b = Q(0.02 + Math.cos(a0) * R0 * -1, -0.01 + Math.sin(a0) * R0), tip = Q(0.02 - Math.cos(a0 - 0.25) * R1, -0.01 + Math.sin(a0 - 0.25) * R1), m = Q(0.02 - Math.cos(a0 + 0.15) * R1 * 0.7, -0.01 + Math.sin(a0 + 0.15) * R1 * 0.7);
      const w = 0.045 * K, nx = Math.sin(a0) * w, ny = Math.cos(a0) * w;
      fill([[b[0] - nx, b[1] - ny], ...quad([b[0] - nx, b[1] - ny], m, tip, 6).slice(1), ...quad(tip, m, [b[0] + nx, b[1] + ny], 6).slice(1)], coat); }
    flush(); }
  if (guard && P.face) {                                             // (face: the full face drawn out -- a long face edged inside a ring of broad
    const F = (u, v) => [x + u * K, y + v * K];                      //  locks, brows over almond eyes, a broad nose, the jaws open, the tongue hanging: England's)
    for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * Math.PI, p = F(Math.cos(a) * 0.055, Math.sin(a) * 0.075), tip = F(Math.cos(a + 0.35) * 0.15, Math.sin(a + 0.35) * 0.17), w = 0.07 * K;
      const bl = [p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w], br = [p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w], m = F(Math.cos(a + 0.12) * 0.12, Math.sin(a + 0.12) * 0.135);
      fill([bl, ...quad(bl, [m[0] - Math.sin(a) * w * 0.4, m[1] + Math.cos(a) * w * 0.4], tip, 6).slice(1), ...quad(tip, [m[0] + Math.sin(a) * w * 0.3, m[1] - Math.cos(a) * w * 0.3], br, 6).slice(1)], coat); }
    for (const s of [-1, 1]) fill([F(s * 0.04, -0.065), F(s * 0.085, -0.115), F(s * 0.09, -0.05)], coat);
    flush();
    fill(smooth([F(0, -0.085), F(0.06, -0.075), F(0.075, -0.02), F(0.055, 0.05), F(0.04, 0.1), F(0, 0.115), F(-0.04, 0.1), F(-0.055, 0.05), F(-0.075, -0.02), F(-0.06, -0.075), F(0, -0.085)], 4), coat);
    flush();
    for (const s of [-1, 1]) { ell(x + s * 0.03 * K, y - 0.025 * K, 0.019 * K, 0.011 * K, "#ffffff", s * 0.25, lw * 0.5); ell(x + s * 0.028 * K, y - 0.024 * K, 0.007 * K, 0.007 * K, ink, 0, 0);
      flush(); pen([F(s * 0.01, -0.04), F(s * 0.035, -0.05), F(s * 0.058, -0.04)], (lw || 0.008) * 0.9, ink); }
    fill([F(-0.022, 0.03), F(0.022, 0.03), F(0.008, 0.052), F(-0.008, 0.052)], ink, 0);
    pen([F(0, 0.052), F(0, 0.066)], (lw || 0.008) * 0.7, ink);
    if (!P.shut) { fill(arc(x, y + 0.08 * K, 0.026 * K, 0.014 * K, 0, 2 * Math.PI, 16), ink, 0);
      if (P.tongue) { flush(); fill([...quad(F(-0.013, 0.078), F(-0.01, 0.15), F(0, 0.175), 6), ...quad(F(0, 0.175), F(0.01, 0.15), F(0.013, 0.078), 6).slice(1)], tonguec, lw * 0.5); } }
    flush();
  } else if (guard && P.stag) {                                      // (a deer's head guardant -- turned to face us: the antlers two beams mirrored, rising from the crown out and up,
    const F = (u, v) => [x + u * K, y + v * K], ac = P.attired ? crownc : coat, tines = Math.round(P.tines ?? 4), ak = P.antlerk ?? 1;   //  tines rising off each; an ear out at either side; the face long, broad at the brow, narrowing to the muzzle; two eyes, two nostrils)
    for (const s of [-1, 1]) {
      const beam = smooth([F(s * 0.035, -0.07), F(s * 0.14 * ak, -0.12 * ak), F(s * 0.23 * ak, -0.22 * ak), F(s * 0.25 * ak, -0.34 * ak), F(s * 0.19 * ak, -0.44 * ak)], 5);   // (each beam bowed out then in at its top -- a lyre)
      pen(beam, 0.03 * K, ac);
      for (let i = 0; i < tines; i++) { const tt = 0.25 + 0.7 * i / Math.max(1, tines - 1), p = beam[Math.round(tt * (beam.length - 1))], o = i % 2 ? 1 : -0.4;   // (the tines alternately out and in, all rising)
        pen([p, [p[0] + s * o * 0.04 * K * ak, p[1] - 0.09 * K * ak]], 0.02 * K, ac); } }
    for (const s of [-1, 1]) fill(smooth([F(s * 0.05, -0.05), F(s * 0.12, -0.085), F(s * 0.165, -0.07), F(s * 0.12, -0.03)], 3), coat);   // (the ears)
    fill(smooth([F(-0.075, -0.075), F(0, -0.09), F(0.075, -0.075), F(0.085, -0.01), F(0.05, 0.08), F(0.042, 0.135), F(0, 0.155), F(-0.042, 0.135), F(-0.05, 0.08), F(-0.085, -0.01)], 4), coat);   // (the face)
    flush();
    for (const s of [-1, 1]) { ell(x + s * 0.045 * K, y - 0.025 * K, 0.014 * K, 0.01 * K, "#ffffff", 0, lw * 0.5); ell(x + s * 0.045 * K, y - 0.025 * K, 0.006 * K, 0.006 * K, ink, 0, 0);
      ell(x + s * 0.018 * K, y + 0.135 * K, 0.008 * K, 0.006 * K, ink, 0, 0); }
    flush();
  } else if (guard) {
    const F = (u, v) => [x + u * K, y + v * K];
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, p = F(Math.cos(a) * 0.07, Math.sin(a) * 0.075), tip = F(Math.cos(a + 0.3) * 0.145, Math.sin(a + 0.3) * 0.15);
      fill([[p[0] - Math.sin(a) * 0.05 * K, p[1] + Math.cos(a) * 0.05 * K], ...quad(p, F(Math.cos(a + 0.05) * 0.13, Math.sin(a + 0.05) * 0.13), tip, 5).slice(1), [p[0] + Math.sin(a) * 0.05 * K, p[1] - Math.cos(a) * 0.05 * K]], coat); }
    for (const s of [-1, 1]) fill([F(s * 0.045, -0.06), F(s * 0.075, -0.105), F(s * 0.085, -0.05)], coat);
    fill(arc(x, y, 0.085 * K, 0.09 * K, 0, 2 * Math.PI, 28), coat);
    fill(arc(x, y + 0.04 * K, 0.045 * K, 0.035 * K, 0, 2 * Math.PI, 20), coat);
    flush();
    for (const s of [-1, 1]) { ell(x + s * 0.032 * K, y - 0.018 * K, 0.014 * K, 0.01 * K, "#ffffff", 0, lw * 0.5); ell(x + s * 0.032 * K, y - 0.018 * K, 0.006 * K, 0.006 * K, ink, 0, 0); }
    fill([F(-0.016, 0.018), F(0.016, 0.018), F(0, 0.034)], ink, 0);
    if (!P.shut) { fill([F(-0.025, 0.06), F(0.025, 0.06), F(0.012, 0.075), F(-0.012, 0.075)], ink, 0);
      if (P.tongue) fill(quad(F(-0.012, 0.068), F(0, 0.12), F(0.012, 0.068), 6), tonguec, lw * 0.5); }
    flush();
  } else if (P.dragon) {                                             // (a dragon's head: long jaws gaping, two horns back, a barbed tongue)
    const g = !P.shut ? 0.05 : 0;
    for (const [u, v, k] of [[0.02, -0.06, 1], [0.06, -0.04, 0.8]]) fill([Q(u, v), Q(u + 0.13 * k, v - 0.1 * k), Q(u + 0.06, v + 0.02)], coat);   // (the horns)
    fill(smooth([Q(0.07, 0.04), Q(0.085, -0.03), Q(0.03, -0.075), Q(-0.05, -0.07), Q(-0.13, -0.055), Q(-0.21, -0.05), Q(-0.24, -0.035), Q(-0.23, -0.01),
      Q(-0.13, 0.0), Q(-0.04, 0.02), Q(0.07, 0.04)], 4), coat);                                            // (the skull, the upper jaw)
    fill([Q(-0.03, 0.025), Q(-0.12, 0.02 + g * 0.6), Q(-0.21, 0.035 + g), Q(-0.21, 0.055 + g), Q(-0.1, 0.065 + g * 0.4), Q(0.04, 0.07)], coat);   // (the lower jaw)
    flush();
    if (P.tongue && g) { const a = Q(-0.06, 0.03 + g / 2), b = Q(-0.29, 0.02 + g / 2);
      pen([a, b], (lw || 0.008) * 2.2, tonguec); const d = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(d), s = Math.sin(d), T = (u, v) => [b[0] + c * u - s * v, b[1] + s * u + c * v];
      fill([T(-0.01, 0), T(-0.04, 0.035), T(0.05, 0), T(-0.04, -0.035)], tonguec, lw * 0.5); flush(); }
    for (const u of [-0.2, -0.16, -0.12]) fill([Q(u, -0.004), Q(u + 0.014, -0.004), Q(u + 0.007, 0.016)], "#ffffff", lw * 0.4);
    flush();
    ell(...Q(-0.22, -0.04), 0.007 * K, 0.006 * K, ink, 0, 0);
    ell(...Q(-0.04, -0.045), 0.016 * K, 0.01 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.045, -0.045), 0.006 * K, 0.006 * K, ink, 0, 0);
    flush(); pen([Q(-0.08, -0.064), Q(-0.0, -0.075)], (lw || 0.008) * 0.9, ink);
  } else if (P.horse) {                                              // (a horse's head: long, the ears pricked, a mane in locks down the
    const ha = -(P.headrot ?? 0.6) * r, hc_ = Math.cos(ha), hs_ = Math.sin(ha);   // (headrot a: the head turned, its nose down a radians)
    const Qh = (u, v) => { const [px, py] = Q(u, v); return [x + (px - x) * hc_ - (py - y) * hs_, y + (px - x) * hs_ + (py - y) * hc_]; };
    const fl = P.facelen ?? 1, Qf = (u, v) => Qh(u < 0 ? u * fl : u, v);   // (facelen K: the face before the brow K as long -- Lower Saxony's steed is short-headed)
    const W = [C[0] + 0.1 * sl, C[1] - 0.1 * sl], crest = smooth([Qh(0.07, -0.06), [(hd[0] + W[0]) / 2 + 0.06, (hd[1] + W[1]) / 2 - 0.02], W], 6);   //  crest of the neck, a forelock)
    for (let i = 0; i < 8; i++) { const t = i / 7, p = crest[Math.round(t * (crest.length - 1))]; lock(p, 0.6 + 0.4 * t, 0.12 - 0.03 * t, 0.07); }
    fill([Qh(0.04, -0.06), Qh(0.07, -0.19), Qh(0.1, -0.07)], coat);                                         // (the far ear, then the near)
    fill(smooth([Qf(0.09, 0.06), Qf(0.09, -0.03), Qf(0.04, -0.07), Qf(-0.04, -0.065), Qf(-0.16, 0.0), Qf(-0.23, 0.06), Qf(-0.255, 0.1), Qf(-0.235, 0.135),
      Qf(-0.18, 0.14), Qf(-0.12, 0.11), Qf(-0.04, 0.11), Qf(0.09, 0.06)], 4), coat);                         // (the head: brow, long face, muzzle, jaw)
    fill([Qh(0.0, -0.06), Qh(0.01, -0.2), Qh(0.06, -0.07)], coat);
    lock(Qh(-0.02, -0.06), 2.3, 0.08, 0.05);                                                             // (the forelock)
    flush();
    ell(...Qf(-0.215, 0.085), 0.012 * K, 0.008 * K, ink, -0.5, 0);                                       // (the nostril)
    pen([Qf(-0.245, 0.125), Qf(-0.2, 0.12)], lw * 0.6, ink);                                              // (the mouth)
    ell(...Qf(-0.06, -0.025), 0.016 * K, 0.011 * K, "#ffffff", -0.3, lw * 0.5); flush(); ell(...Qf(-0.065, -0.025), 0.007 * K, 0.007 * K, ink, 0, 0);
    pen(quad(Qf(0.02, 0.1), Qf(-0.06, 0.04), Qf(-0.15, 0.06), 8), lw * 0.5, ink);                          // (the cheek's line)
    if (P.bridle) { const bc = gear || "#c8102e", bw = 0.016 * K; flush();                                 // (bridle: noseband, cheek strap, throat strap and reins, in the gear's colour -- Pennsylvania's)
      pen([Qh(-0.17, -0.02), Qh(-0.165, 0.135)], bw, bc); pen([Qh(-0.165, 0.0), Qh(0.03, -0.055)], bw, bc); pen([Qh(0.03, -0.055), Qh(0.06, 0.09)], bw, bc);
      pen(quad(Qh(-0.165, 0.12), Qh(-0.02, 0.24), W, 10), bw * 0.8, bc); }
    if (P.harness) { const bc = gear || "#c8102e", c = S.chest, hp = S.hip, bw = 0.022 * K; flush();   // (harness: the breast collar round the chest from the withers, and the girth behind the forelegs -- Pennsylvania's)
      pen([X([c[0] + 0.09, c[1] - 0.1]), X([c[0] - 0.03, c[1] - 0.04]), X([c[0] - 0.02, c[1] + 0.06]), X([c[0] + 0.08, c[1] + 0.1])], bw, bc);
      const g = [c[0] + (hp[0] - c[0]) * 0.3, c[1] + (hp[1] - c[1]) * 0.3]; pen([X([g[0] + 0.05, g[1] - 0.09]), X([g[0] - 0.03, g[1] + 0.09])], bw, bc); }
    if (P.unicorn) { const gc = gear || clawc || "#e8b820", hn = clawc || coat;   // (unicorn: the horse's head with a spiral horn from the brow, a goat's beard,
      // a coronet for a collar round the neck, its chain hanging from a ring at the throat, back and down past the hind legs -- the royal arms' sinister supporter)
      const hb = Qh(-0.04, -0.07), ht = Qh(-0.2, -0.36 * (P.unicorn === true ? 1 : P.unicorn)), hp = [hb, [(2 * hb[0] + ht[0]) / 3, (2 * hb[1] + ht[1]) / 3], [(hb[0] + 2 * ht[0]) / 3, (hb[1] + 2 * ht[1]) / 3], ht];
      const hbw = bandW(hp, [0.026 * K, 0.018 * K, 0.01 * K, 0.002]); fill(hbw.out, hn); flush();
      for (let i = 1; i < 6; i++) { const t = i / 6, a = [hb[0] + (ht[0] - hb[0]) * t, hb[1] + (ht[1] - hb[1]) * t], dx = ht[0] - hb[0], dy = ht[1] - hb[1], dd = Math.hypot(dx, dy), w = 0.022 * K * (1 - t);
        pen([[a[0] - dy / dd * w - dx / dd * 0.012, a[1] + dx / dd * w - dy / dd * 0.012], [a[0] + dy / dd * w + dx / dd * 0.012, a[1] - dx / dd * w + dy / dd * 0.012]], lw * 0.5, ink); }   // (its spiral, slanting rings)
      lock(Qh(-0.17, 0.135), 1.75, 0.09, 0.03);                                                          // (the beard)
      const c0 = crest[Math.round((crest.length - 1) * 0.55)], c1 = Qh(-0.1, 0.2); pen([c0, c1], 0.04 * K, gc);                    // (the coronet collar: a band round the neck, crosses and leaves on it)
      for (let i = 0; i < 3; i++) { const t = 0.2 + 0.3 * i, q = [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t]; ell(q[0] - 0.02 * K, q[1], 0.012 * K, 0.01 * K, gc, 0, lw * 0.5); }
      flush(); const ring = [c1[0] - 0.005, c1[1] + 0.02], end = [x + (P.chainto?.[0] ?? 0.35), y + (P.chainto?.[1] ?? 0.85)], mid = [(ring[0] + end[0]) / 2 - 0.05, (ring[1] + end[1]) / 2 + 0.15];
      pen(arc(ring[0], ring[1], 0.022 * K, 0.022 * K, 0, 2 * Math.PI, 20), 0.009 * K, gc);
      const ch = quad(ring, mid, end, 24);                                                               // (the chain: oval links along a sagging curve, each turned to it)
      for (let i = 1; i < ch.length; i++) { const p0 = ch[i - 1], p1 = ch[i]; const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), cx = (p0[0] + p1[0]) / 2, cy = (p0[1] + p1[1]) / 2;
        pen(arc(0, 0, 0.022 * K, 0.011 * K, 0, 2 * Math.PI, 14).map(([u, v]) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]), 0.007 * K, gc); } }
    flush();
  } else if (P.cow) {                                                // (a cow's head: broad muzzle, short horns curving up in the claws'
    const hc = clawc || coat;                                        //  colour, ears out; a collar with a bell in the gear's colour -- Béarn's)
    if (P.bison) { const k = P.hornk ?? 1, B0 = Q(0.0, -0.05), S = (p) => [B0[0] + (p[0] - B0[0]) * k, B0[1] + (p[1] - B0[1]) * k];   // (a bison's: short, out and hooked up; hornk K: K as long, from the root -- Wyoming's barely show)
      fill(bandW([B0, S(Q(0.05, -0.08)), S(Q(0.04, -0.13))], [0.032 * K * Math.sqrt(k), 0.022 * K * Math.sqrt(k), 0.004]).out, hc); }
    else for (const k of [0.8, 1]) fill(bandW([Q(0.0, -0.06), Q(0.02 + 0.02 * k, -0.13), Q(-0.03, -0.18)], [0.03 * K * k, 0.02 * K * k, 0.004]).out, hc);
    fill([Q(0.03, -0.04), Q(0.13, -0.05), Q(0.13, -0.01), Q(0.04, -0.0)], coat);                         // (the ear)
    fill(smooth([Q(0.07, 0.06), Q(0.08, -0.03), Q(0.03, -0.07), Q(-0.05, -0.065), Q(-0.12, -0.02), Q(-0.17, 0.03), Q(-0.165, 0.08), Q(-0.12, 0.09),
      Q(-0.04, 0.08), Q(0.07, 0.06)], 4), coat);
    flush();
    ell(...Q(-0.15, 0.045), 0.009 * K, 0.007 * K, ink, 0, 0);
    ell(...Q(-0.04, -0.03), 0.012 * K, 0.009 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.045, -0.03), 0.006 * K, 0.006 * K, ink, 0, 0);
    if (P.bison) { const dk = P.plain ? coat : darker(coat, 0.45);   // (a bison's head: a shaggy poll over the brow, a beard under the jaw)
      lock(Q(0.02, -0.07), 2.6, 0.08 * K, 0.05 * K, dk); lock(Q(0.04, -0.04), 2.2, 0.07 * K, 0.05 * K, dk); lock(Q(-0.1, 0.08), 1.75, 0.1 * K, 0.045 * K, dk); flush(); }
    if (gear && !P.bison) { pen([Q(0.1, -0.02), Q(0.08, 0.06), Q(0.02, 0.12)], 0.03 * K, gear); flush();                // (the collar, its bell)
      ell(...Q(0.03, 0.16), 0.025 * K, 0.03 * K, gear, 0, lw * 0.6); flush(); }
    flush();
  } else if (P.goat || P.ram) {                                      // (a goat's head: short-muzzled, bearded, its horns long, ridged,
    const hc = clawc || coat;                                        //  sweeping back -- a ram's: curled round the ear; the horns in the claws' colour)
    const horn = (pts, w0, k) => { const b = bandW(pts, pts.map((_, i) => Math.max(0.004, w0 * k * (1 - 0.9 * i / (pts.length - 1)))), 8); fill(b.out, hc); flush();
      for (let i = 3; i < b.path.length - 3; i += 2) { const p = b.path[i], q = b.path[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dd = Math.hypot(dx, dy) || 1,
        f = 1 - i / b.path.length, w = w0 * k * (0.3 + 0.7 * f) * 0.5;
        pen([[p[0] - dy / dd * w, p[1] + dx / dd * w], [p[0] + dy / dd * w * 0.9 + dx / dd * w * 0.4, p[1] - dx / dd * w * 0.9 + dy / dd * w * 0.4]], lw * 0.5, ink); }
      if (P.knobs) { for (let i = 2; i < b.path.length - 2; i += 2) { const p = b.path[i], q = b.path[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dd = Math.hypot(dx, dy) || 1,   // (knobs: the ibex's -- rounded knobs along the
          f = 1 - i / b.path.length, w = w0 * k * (1 - 0.9 * i / (b.path.length - 1)) / 2, sg = dx / dd > 0 ? 1 : -1, nx = dy / dd * sg, ny = -dx / dd * sg;   //  horn's front (upper) edge, in its colour: seen in silhouette)
          ell(p[0] + nx * w, p[1] + ny * w, w * 0.75 + 0.004 * f, w * 0.75 + 0.004 * f, hc, 0, 0); } flush(); } };
    const hk = P.hornk ?? 1, H0 = Q(0.0, -0.06);                    // (hornk K: a ram's or goat's horns K times as large -- Schaffhausen's, Graubünden's)
    const spiral = (k) => { const T = P.hornspiral, cu = 0.07, cv = -0.0, a0 = Math.atan2(-0.06 - cv, 0 - cu), R0 = Math.hypot(0.07, 0.06), n = Math.round(10 * T) + 2;   // (hornspiral T: a ram's horn as T turns of a spiral --
      return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = a0 + t * T * 2 * Math.PI, R = R0 * (1 - 0.72 * t);   //  from the poll up and back over the ear, down and in, the radius shrinking as it winds -- Schaffhausen's)
        return Q(cu + Math.cos(a) * R, cv + Math.sin(a) * R); }).map((p) => [H0[0] + (p[0] - H0[0]) * hk, H0[1] + (p[1] - H0[1]) * hk]).map((p, i) => i ? [p[0] + (k - 1) * 0.02 * r, p[1] - (k - 1) * 0.03] : p); };
    let hornAt = (k) => P.ram && P.hornspiral ? spiral(k) : P.ram
      ? [Q(0.0, -0.06), Q(0.09, -0.1), Q(0.14, -0.04), Q(0.12, 0.05), Q(0.05, 0.07), Q(0.02, 0.02), Q(0.06, -0.01)].map((p) => [H0[0] + (p[0] - H0[0]) * hk, H0[1] + (p[1] - H0[1]) * hk]).map((p, i) => i ? [p[0] + (k - 1) * 0.02 * r, p[1] - (k - 1) * 0.03] : p)
      : [Q(0.0, -0.06), Q(0.1, -0.15), Q(0.25, -0.2), Q(0.4, -0.2), Q(0.53, -0.15)].map((p) => [H0[0] + (p[0] - H0[0]) * hk, H0[1] + (p[1] - H0[1]) * hk]).map((p, i) => i ? [p[0], p[1] - (1 - k) * 0.03] : p);   // (hornk: a goat's horns too, scaled from their root)
    const hu = (P.hornup ?? 0) * Math.PI / 180 * -r, hcs = Math.cos(hu), hsn = Math.sin(hu);   // (hornup D: a ram's horns turned D degrees up and back about their root -- standing up off the poll, curling above it: Schaffhausen's)
    const hornAt0 = hornAt; hornAt = (k) => hornAt0(k).map(([x, y]) => [H0[0] + (x - H0[0]) * hcs - (y - H0[1]) * hsn, H0[1] + (x - H0[0]) * hsn + (y - H0[1]) * hcs]);
    if (!P.sheep) horn(hornAt(0.85), 0.06 * K, 0.85);              // (the far horn)
    if (P.sheep) { const fc = tonguec || coat;                     // (a sheep's head: the face bare, in its fawn, long, the nose Roman (bowed); a cap of wool over the poll; the ear drooping sideways from under it)
      fill(smooth([Q(0.07, 0.06), Q(0.08, -0.03), Q(0.03, -0.08), Q(-0.04, -0.075), Q(-0.1, -0.05), Q(-0.14, -0.01), Q(-0.15, 0.03), Q(-0.13, 0.065), Q(-0.05, 0.08), Q(0.07, 0.06)], 4), fc);
      flush(); for (const [u, v, rr] of [[0.08, 0.05, 0.034], [0.075, 0.0, 0.034], [0.06, -0.045, 0.034], [0.02, -0.07, 0.032], [-0.015, -0.075, 0.024]]) ell(...Q(u, v), rr * K, rr * 0.9 * K, coat, 0, lw * 0.6);
      flush(); fill(smooth([Q(0.04, -0.01), Q(0.085, 0.005), Q(0.11, 0.04), Q(0.088, 0.05), Q(0.04, 0.025)], 3), fc); flush();
      ell(...Q(-0.137, 0.012), 0.008 * K, 0.006 * K, ink, 0, 0); pen([Q(-0.145, 0.045), Q(-0.105, 0.052)], lw * 0.5, ink);
      ell(...Q(-0.035, -0.035), 0.012 * K, 0.008 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.04, -0.035), 0.005 * K, 0.005 * K, ink, 0, 0); flush();
    } else {
    fill([Q(0.03, -0.03), Q(0.14, -0.0), Q(0.15, 0.03), Q(0.05, 0.02)], coat);                          // (the ear, out sideways)
    if (P.goat) fill([Q(-0.11, 0.04), Q(-0.09, 0.17), Q(-0.06, 0.15), Q(-0.04, 0.05)], coat);           // (the beard)
    fill(smooth([Q(0.07, 0.05), Q(0.08, -0.03), Q(0.03, -0.075), Q(-0.04, -0.07), Q(-0.11, -0.04), Q(-0.16, 0.0), Q(-0.165, 0.03), Q(-0.14, 0.055),
      Q(-0.06, 0.06), Q(0.07, 0.05)], 4), coat);                                                         // (the skull and short muzzle)
    flush();
    if (P.tongue && tonguec) { fill(bandW([Q(-0.14, 0.045), Q(-0.15, 0.09), Q(-0.135, 0.13)], [0.026 * K, 0.024 * K, 0.02 * K], 5).out, tonguec, lw * 0.6); flush(); }   // (the tongue, hanging)
    if (!P.sheep) horn(hornAt(1), 0.065 * K, 1);                     // (the near horn)
    ell(...Q(-0.155, 0.01), 0.008 * K, 0.006 * K, ink, 0, 0);
    ell(...Q(-0.045, -0.035), 0.013 * K, 0.009 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.05, -0.035), 0.006 * K, 0.006 * K, ink, 0, 0);
    pen([Q(-0.165, 0.035), Q(-0.12, 0.04)], lw * 0.5, ink);
    flush(); }
  } else if (P.camel) {                                              // (a camel's head: long, heavy-lidded, the muzzle blunt, the lower lip hanging, a small ear, a tuft on the crown)
    fill([Q(0.04, -0.06), Q(0.1, -0.11), Q(0.12, -0.065)], coat);                                         // (the ear)
    fill(smooth([Q(0.08, 0.05), Q(0.085, -0.04), Q(0.03, -0.085), Q(-0.06, -0.08), Q(-0.15, -0.055), Q(-0.22, -0.03), Q(-0.255, 0.005), Q(-0.245, 0.04),
      Q(-0.2, 0.05), Q(-0.215, 0.07), Q(-0.17, 0.085), Q(-0.09, 0.075), Q(0.0, 0.08), Q(0.08, 0.05)], 4), coat);   // (the skull, the muzzle and the hanging lip)
    for (let i = 0; i < 5; i++) pen([Q(-0.03 + i * 0.025, -0.08), Q(-0.045 + i * 0.03, -0.125 - (i % 2) * 0.015)], 0.012 * K, coat);   // (the tuft)
    flush();
    pen(smooth([Q(-0.24, 0.035), Q(-0.21, 0.045), Q(-0.18, 0.042)], 3), (lw || 0.008) * 0.6, ink);          // (the mouth)
    ell(...Q(-0.225, -0.008), 0.009 * K, 0.006 * K, ink, 0, 0);                                            // (the nostril)
    ell(...Q(-0.06, -0.045), 0.014 * K, 0.009 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.065, -0.045), 0.006 * K, 0.006 * K, ink, 0, 0);
    pen(smooth([Q(-0.08, -0.058), Q(-0.06, -0.064), Q(-0.04, -0.056)], 3), (lw || 0.008) * 0.7, ink);      // (the heavy lid)
    flush();
  } else if (P.stag) {                                               // (a stag's head: a long narrow muzzle, an ear back, antlers -- a beam
    const open = !P.shut, tines = Math.round(P.tines ?? 4), ac = P.attired ? crownc : coat;   //  sweeping back and up with tines forward off it; tines n a side;
                                                                      //  attired: the antlers in the crown's colour)
    if (P.rack) for (const [bx, pts, k, d] of [[0.035, [[0.1, -0.14], [0.2, -0.24], [0.27, -0.36], [0.29, -0.48]], 0.9, -1], [-0.005, [[-0.06, -0.14], [-0.1, -0.26], [-0.08, -0.38], [-0.04, -0.47]], 1, 1]]) {
      // (rack: the antlers upright in a V seen from the side -- each beam rising from the crown of the head, bowed, a brow tine forward
      //  low on it, tines rising forward off it, the last a fork at its top; Nizhny Novgorod's)
      const b0 = Q(bx, -0.07), beam = smooth([b0, ...pts.map(([u, v]) => Q(bx + u * 0.9, v))], 5);
      pen(beam, 0.028 * K * k, ac);
      const at = (t) => beam[Math.round(t * (beam.length - 1))];
      { const p = at(0.12), q = Q(bx - 0.13, -0.14); pen(smooth([p, [p[0] + (q[0] - p[0]) * 0.5, p[1] + (q[1] - p[1]) * 0.3 - 0.02 * K], q], 3), 0.02 * K * k, ac); }   // (the brow tine)
      for (let i = 0; i < Math.max(1, tines - 2); i++) { const t = 0.42 + 0.4 * i / Math.max(1, tines - 3), p = at(t);
        pen(smooth([p, [p[0] + d * r * 0.05 * K, p[1] - 0.04 * K], [p[0] + d * r * 0.1 * K, p[1] - 0.09 * K * k]], 3), 0.018 * K * k, ac); } }   // (d: each antler's tines turned into the V)
    else for (const [side, k0] of [[-1, 0.85], [1, 1]]) {                 // (the far antler, then the near; antlerk K: K times as big)
      const k = k0 * (P.antlerk ?? 1);
      const au = ((P.antlerup ?? 0) + (side < 0 ? P.antlerspread ?? 0 : 0)) * Math.PI / 180, ca = Math.cos(au), sa = Math.sin(au), u0 = side * 0.012, v0 = -0.075;   // (antlerup D: each beam turned D degrees up about its root -- the antlers standing up off the skull, not swept back: Michigan's)
      const R = (u, v) => Q(u0 + (u - u0) * ca + (v - v0) * sa, v0 - (u - u0) * sa + (v - v0) * ca);
      const b0 = Q(u0, v0), beam = smooth([b0, R(0.07, -0.15), R(0.17, -0.21), R(0.3, -0.23), R(0.42, -0.2)].map((p, i) => i ? [b0[0] + (p[0] - b0[0]) * k, b0[1] + (p[1] - b0[1]) * k] : p), 5);
      pen(beam, 0.03 * K * k, ac);
      if (P.palmate) {                                                  // (palmate: a moose's -- the beam widening into a flat palm, short points along its top)
        const n = beam.length, top = beam.map((p, i) => { const t = i / (n - 1), up = (0.015 + 0.075 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95))) * K * k;
          return i % 3 === 1 && t > 0.3 ? [p[0] - r * 0.012 * K * k, p[1] - up - 0.045 * K * k] : [p[0], p[1] - up]; });
        fill([...beam, ...top.reverse()], ac); continue; }
      for (let i = 0; i < tines; i++) { const t = 0.2 + 0.75 * i / Math.max(1, tines - 1), p = beam[Math.round(t * (beam.length - 1))];
        if (P.tineback) { const tb = P.tineback === true ? 1 : P.tineback, e = [p[0] + r * 0.07 * tb * K * k, p[1] - 0.1 * K * k];   // (tineback K: each tine rising, then curving back along the beam, K how far -- Lublin's)
          pen(smooth([p, [p[0] - r * 0.01 * K * k, p[1] - 0.06 * K * k], e], 4), 0.022 * K * k, ac); }
        else pen([p, [p[0] - r * 0.035 * K * k, p[1] - 0.11 * K * k]], 0.022 * K * k, ac); } }
    fill([Q(0.04, -0.05), Q(0.15, -0.1), Q(0.17, -0.07), Q(0.07, -0.02)], coat);                         // (the ear)
    fill(smooth([Q(0.07, 0.05), Q(0.08, -0.03), Q(0.03, -0.075), Q(-0.04, -0.07), Q(-0.12, -0.04), Q(-0.2, -0.01), Q(-0.23, 0.02), Q(-0.21, 0.045),
      Q(-0.12, 0.05), Q(-0.03, 0.07), Q(0.07, 0.05)], 4), coat);                                          // (the skull and muzzle)
    flush();
    if (open && P.tongue) { fill([...quad(Q(-0.15, 0.04), Q(-0.24, 0.07), Q(-0.3, 0.05), 6), ...quad(Q(-0.3, 0.05), Q(-0.23, 0.055), Q(-0.15, 0.035), 6).slice(1)], tonguec, lw * 0.6); flush(); }
    ell(...Q(-0.215, 0.012), 0.01 * K, 0.008 * K, ink, 0, 0);
    ell(...Q(-0.04, -0.035), 0.014 * K, 0.01 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.044, -0.035), 0.006 * K, 0.006 * K, ink, 0, 0);
    flush();
  } else if (P.dog) {                                                // (a dog's head: a broad skull, two pointed ears standing up, a muzzle of middling length, the nose at its tip)
    const open = !P.shut;
    for (const [u, v, w] of [[0.07, -0.05, 0.035], [0.02, -0.06, 0.03]]) fill([Q(u - w * 0.9, v), Q(u + 0.012, v - 0.1), Q(u + w * 0.9, v + 0.012)], coat);   // (the ears: two pricked triangles, the far one a little behind)
    fill(smooth([Q(0.085, 0.05), Q(0.095, -0.02), Q(0.05, -0.065), Q(-0.02, -0.07), Q(-0.08, -0.045), Q(-0.15, -0.025), Q(-0.19, -0.005), Q(-0.185, 0.025),
      Q(-0.12, 0.04), Q(-0.05, 0.055), Q(0.03, 0.065), Q(0.085, 0.05)], 5), coat);                          // (the skull and muzzle)
    flush();
    if (open && P.tongue) { fill([...quad(Q(-0.1, 0.035), Q(-0.17, 0.065), Q(-0.21, 0.04), 8), ...quad(Q(-0.21, 0.04), Q(-0.16, 0.045), Q(-0.1, 0.03), 8).slice(1)], tonguec, lw * 0.6); flush(); }
    ell(...Q(-0.185, 0.0), 0.014 * K, 0.011 * K, ink, 0, 0);                                               // (the nose)
    ell(...Q(-0.05, -0.035), 0.012 * K, 0.009 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.054, -0.035), 0.006 * K, 0.006 * K, ink, 0, 0);
    flush();
  } else if (P.marten) {                                             // (a marten's head: small, two round ears, a pointed muzzle, the nose at its tip)
    const open = !P.shut;
    for (const u of [0.065, 0.03]) fill(smooth([Q(u - 0.022, -0.06), Q(u - 0.012, -0.098), Q(u + 0.004, -0.104), Q(u + 0.02, -0.06)], 3), coat);   // (the ears: small, rounded at the tip, set back on the skull)
    fill(smooth([Q(0.075, 0.04), Q(0.085, -0.03), Q(0.04, -0.066), Q(-0.02, -0.064), Q(-0.1, -0.042), Q(-0.18, -0.016), Q(-0.225, 0.0), Q(-0.2, 0.016),
      Q(-0.11, 0.028), Q(-0.03, 0.045), Q(0.04, 0.052), Q(0.075, 0.04)], 5), coat);                          // (the skull and muzzle: the muzzle long and narrow)
    if (P.bib) { fill(smooth([Q(-0.02, 0.04), Q(0.06, 0.05), Q(0.11, 0.09), Q(0.09, 0.15), Q(0.03, 0.13), Q(-0.01, 0.08)], 4), tonguec); }   // (bib: the pale throat patch under the jaw, in the third colour -- a pine marten's)
    flush();
    if (open && P.tongue) { fill([...quad(Q(-0.1, 0.03), Q(-0.18, 0.06), Q(-0.23, 0.03), 8), ...quad(Q(-0.23, 0.03), Q(-0.17, 0.04), Q(-0.1, 0.025), 8).slice(1)], tonguec, lw * 0.6); flush(); }
    ell(...Q(-0.22, -0.003), 0.012 * K, 0.01 * K, ink, 0, 0);                                              // (the nose)
    ell(...Q(-0.07, -0.033), 0.013 * K, 0.009 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.074, -0.033), 0.006 * K, 0.006 * K, ink, 0, 0);
    flush();
  } else if (P.bear) {                                               // (a bear's head: a round skull, a round ear, a long snout, the nose at its tip, the mouth open, the tongue out)
    const open = !P.shut;
    if (P.polar) {                                                   // (polar: a polar bear's -- the skull long and low, the ear small and back, the snout long -- Greenland's)
      fill(arc(...Q(0.07, -0.06), 0.022 * K, 0.022 * K, 0, 2 * Math.PI, 14), coat);
      fill(smooth([Q(0.1, 0.06), Q(0.115, -0.02), Q(0.07, -0.065), Q(-0.02, -0.07), Q(-0.11, -0.055), Q(-0.2, -0.042), Q(-0.245, -0.025), Q(-0.25, 0.0),
        Q(-0.17, 0.015), Q(-0.07, 0.035), Q(0.02, 0.07), Q(0.1, 0.06)], 5), coat);
      const g = open ? 0.035 * (P.gape ?? 1) : 0;
      fill([Q(-0.06, 0.035), Q(-0.16, 0.02 + g), Q(-0.2, 0.04 + g), Q(-0.13, 0.075 + g * 0.3), Q(-0.02, 0.08)], coat); flush();
      if (open && P.tongue) { fill([...quad(Q(-0.1, 0.035), Q(-0.2, 0.07), Q(-0.26, 0.035), 8), ...quad(Q(-0.26, 0.035), Q(-0.19, 0.05), Q(-0.1, 0.03), 8).slice(1)], tonguec, lw * 0.6); flush(); }
      ell(...Q(-0.24, -0.016), 0.016 * K, 0.012 * K, ink, 0, 0);
      ell(...Q(-0.07, -0.04), 0.012 * K, 0.008 * K, ink, 0, 0); flush();
      pen(quad(Q(0.0, 0.065), Q(0.03, 0.0), Q(0.06, -0.035), 6), (lw || 0.008) * 0.8, ink);
    } else {
    fill(arc(...Q(0.05, -0.085), 0.034 * K, 0.034 * K, 0, 2 * Math.PI, 16), coat);                         // (the ear)
    fill(smooth([Q(0.08, 0.05), Q(0.095, -0.02), Q(0.06, -0.075), Q(0.0, -0.09), Q(-0.06, -0.075), Q(-0.12, -0.05), Q(-0.175, -0.035), Q(-0.19, -0.01),
      Q(-0.18, 0.01), Q(-0.12, 0.02), Q(-0.06, 0.035), Q(0.0, 0.06), Q(0.08, 0.05)], 5), coat);           // (the skull and snout)
    const gp = open ? 0.03 * (P.gape ?? 1) : 0;                       // (gape K: the jaw dropped K times as far)
    fill([Q(-0.05, 0.035), Q(-0.12, 0.02 + gp), Q(-0.15, 0.04 + gp), Q(-0.1, 0.07 + gp * 0.3), Q(-0.02, 0.075)], coat);   // (the lower jaw)
    flush();
    if (open && P.tongue) { fill([...quad(Q(-0.08, 0.035), Q(-0.16, 0.07), Q(-0.21, 0.04), 8), ...quad(Q(-0.21, 0.04), Q(-0.15, 0.05), Q(-0.08, 0.03), 8).slice(1)], tonguec, lw * 0.6); flush(); }
    ell(...Q(-0.185, -0.018), 0.018 * K, 0.014 * K, ink, 0, 0);                                           // (the nose)
    ell(...Q(-0.06, -0.045), 0.014 * K, 0.01 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.064, -0.045), 0.006 * K, 0.006 * K, ink, 0, 0);
    flush(); }
  } else if (P.griffin) {                                            // (griffin: an eagle's head -- a round skull, a pointed ear,
    const open = !P.shut, beakc = P.beaked ? clawc || coat : coat;   // (beaked: the beak of the claws' colour)
                        //  the beak hooked down, open, the tongue out -- Livonia's)
    fill([Q(0.02, -0.06), Q(0.1, -0.15), Q(0.085, -0.03)], coat);                                         // (the ear)
    fill(smooth([Q(0.07, 0.05), Q(0.085, -0.03), Q(0.04, -0.085), Q(-0.03, -0.09), Q(-0.075, -0.05), Q(-0.08, 0.0), Q(-0.05, 0.05), Q(0.0, 0.07), Q(0.07, 0.05)], 5), coat);
    flush();
    fill([Q(-0.07, -0.045), ...smooth([Q(-0.07, -0.045), Q(-0.14, -0.05), Q(-0.19, -0.01), Q(-0.19, 0.05), Q(-0.165, 0.075)], 6).slice(1),
      Q(-0.15, 0.03), Q(-0.12, 0.01), Q(-0.07, 0.015)], beakc);                                          // (the upper beak, hooked)
    if (open) { fill([Q(-0.07, 0.02), Q(-0.12, 0.045), Q(-0.13, 0.065), Q(-0.06, 0.05)], beakc);         // (the lower beak, apart)
      if (P.tongue) { flush(); fill([...quad(Q(-0.08, 0.035), Q(-0.17, 0.1), Q(-0.24, 0.06), 8), ...quad(Q(-0.24, 0.06), Q(-0.17, 0.075), Q(-0.08, 0.03), 8).slice(1)], tonguec, lw * 0.6); } }
    flush();
    ell(...Q(-0.025, -0.035), 0.017 * K, 0.013 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.03, -0.035), 0.008 * K, 0.008 * K, ink, 0, 0);
    flush(); pen([Q(-0.06, -0.058), Q(0.0, -0.062)], (lw || 0.008) * 0.9, ink);
  } else if (P.sinhala) {                                            // (sinhala: Sri Lanka's head -- a tall round skull, a short blunt muzzle, the upper lip
    //  curled up, the jaws open, the tongue out; spiral curls at the brow and over the cheek)
    const open = !P.shut, g = open ? 0.045 : 0;
    const curl = (cx, cy, r, turns, dir) => { const q = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = dir * (u * turns * 2 * Math.PI), rr = r * (1 - 0.75 * u); q.push(Q(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)); } return q; };
    fill([Q(0.04, -0.07), Q(0.07, -0.13), Q(0.095, -0.06)], coat);                                    // (the ear)
    fill(smooth([Q(0.1, 0.05), Q(0.1, -0.04), Q(0.06, -0.11), Q(-0.02, -0.125), Q(-0.08, -0.095), Q(-0.105, -0.05), Q(-0.135, -0.045), Q(-0.145, -0.01),
      Q(-0.12, 0.01), Q(-0.07, 0.025), Q(0.0, 0.04), Q(0.06, 0.07)], 5), coat);                           // (the skull, the short muzzle, the lip curled up at its tip)
    fill(smooth([Q(0.06, 0.07), Q(0.0, 0.05 + g * 0.5), Q(-0.07, 0.04 + g), Q(-0.1, 0.06 + g), Q(-0.07, 0.09 + g * 0.7), Q(0.0, 0.11), Q(0.05, 0.1)], 4), coat);   // (the lower jaw)
    flush();
    if (open && P.tongue) { fill([...quad(Q(-0.03, 0.05 + g / 2), Q(-0.12, 0.1), Q(-0.17, 0.05), 8), ...quad(Q(-0.17, 0.05), Q(-0.12, 0.07), Q(-0.03, 0.045 + g / 2), 8).slice(1)], tonguec, lw * 0.6); flush(); }
    if (open) for (const u of [-0.1, -0.075]) { fill([Q(u, 0.02), Q(u + 0.014, 0.02), Q(u + 0.007, 0.036)], "#ffffff", lw * 0.4); fill([Q(u + 0.012, 0.04 + g), Q(u + 0.026, 0.04 + g), Q(u + 0.019, 0.025 + g)], "#ffffff", lw * 0.4); }
    flush();
    const cw = (lw || 0.008) * 0.8;
    pen(curl(-0.03, -0.105, 0.03, 1.1, -1), cw, ink); pen(curl(0.04, -0.07, 0.028, 1.1, -1), cw, ink);   // (the brow's curls)
    pen(curl(0.03, 0.0, 0.03, 1.2, 1), cw, ink); pen(curl(-0.125, -0.06, 0.018, 1, 1), cw, ink);           // (the cheek's curl, the lip's)
    ell(...Q(-0.125, -0.022), 0.011 * K, 0.009 * K, ink, 0, 0);                                         // (the nose)
    ell(...Q(-0.05, -0.06), 0.017 * K, 0.011 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.055, -0.06), 0.007 * K, 0.007 * K, ink, 0, 0);
    flush();
  } else if (P.heraldic) {                                          // (heraldic: the heraldic lion's profile -- a rounded brow over a short straight
    const ga = P.shut ? 0 : 0.42 * (P.gape ?? 1), hx = 0.02, hy = 0.05;   // (the jaw hinged behind the mouth, swung down ga radians; gape K: K times as far)
    const J = (u, v) => { const du = u - hx, dv = v - hy, c = Math.cos(-ga), s = Math.sin(-ga); return Q(hx + du * c - dv * s, hy + du * s + dv * c); };
    const g = P.shut ? 0 : 0.12 * Math.sin(ga);                       //  nose, the jaws wide open, no teeth shown, the tongue long, out level and curled up at its tip: Finland's)
    { const nr = Math.round(P.ruff ?? 9), c0 = Q(0.0, 0.03 + g / 2);   // (the ruff: n locks framing the face -- from behind the ear round the cheek to a beard under the chin, each standing out from the face's middle; ruff 0: none)
      const arcP = smooth([Q(0.05, -0.1), Q(0.1, -0.02), Q(0.09, 0.08 + g / 2), Q(0.03, 0.14 + g), Q(-0.04, 0.15 + g), Q(-0.085, 0.13 + g)], 6);
      for (let i = 0; i < nr; i++) { const t = i / Math.max(1, nr - 1), p = arcP[Math.round(t * (arcP.length - 1))], a = Math.atan2(p[1] - c0[1], p[0] - c0[0]) + 0.35 * r;
        lock(p, a, (0.07 + 0.04 * Math.sin(Math.PI * t)) * K * (P.ruffk ?? 1), 0.05 * K); }
      flush(); if (P.locklines) for (let i = 0; i < nr; i++) { const t = i / Math.max(1, nr - 1), p = arcP[Math.round(t * (arcP.length - 1))], a = Math.atan2(p[1] - c0[1], p[0] - c0[0]) + 0.35 * r, L = (0.07 + 0.04 * Math.sin(Math.PI * t)) * K * (P.ruffk ?? 1);
        pen(quad(p, [p[0] + Math.cos(a + 0.6) * L * 0.6, p[1] + Math.sin(a + 0.6) * L * 0.6], [p[0] + Math.cos(a) * L * 0.9, p[1] + Math.sin(a) * L * 0.9], 5).slice(1), (lw || 0.008) * 0.6, ink); } }
    fill([Q(0.03, -0.06), Q(0.08, -0.12), Q(0.095, -0.04)], coat);                                     // (the ear)
    if (g && mouthc) { fill([Q(0.02, 0.05), Q(-0.06, 0.05), Q(-0.105, 0.055), J(-0.1, 0.055), J(-0.05, 0.05), Q(0.02, 0.06)], mouthc, 0); flush(); }   // (the mouth's inside, between the jaws)
    fill([Q(0.09, 0.03), ...smooth([Q(0.09, -0.04), Q(0.04, -0.1), Q(-0.03, -0.105), Q(-0.07, -0.085), Q(-0.085, -0.055), Q(-0.105, -0.02), Q(-0.125, 0.015), Q(-0.122, 0.035)], 5),
      Q(-0.1, 0.04), Q(-0.105, 0.055), Q(-0.06, 0.05), Q(0.0, 0.05), Q(0.05, 0.065)], coat);             // (the skull, the rounded brow, the nose drawn steeply down from it, the upper lip)
    fill(smooth([J(0.0, 0.05), J(-0.04, 0.05), J(-0.08, 0.05), J(-0.1, 0.06), J(-0.1, 0.085), J(-0.07, 0.1), J(-0.02, 0.1), Q(0.03, 0.09)], 3), coat);   // (the lower jaw, dropped: its lip, the deep chin, the throat)
    flush();
    if (g && P.tongue) { const L = P.tonguek ?? 1, v0 = 0.05 + g / 2, T = (u, v) => Q(-0.04 + (u + 0.04) * L, P.tonguehook ? v0 + (v - v0) * L : v);   // (tonguehook: the hook shrunk with the tongue's length)   // (tonguek K: the tongue K times as long)
      const q = smooth([T(-0.07, 0.05 + g / 2), T(-0.14, 0.055 + g / 2), T(-0.23, 0.05 + g / 2), ...(P.tonguehook ? [T(-0.29, 0.045 + g / 3), T(-0.32, 0.02), T(-0.31, -0.005), T(-0.285, -0.012), T(-0.268, -0.0)] : [T(-0.3, 0.03), T(-0.32, -0.01), T(-0.3, -0.035), T(-0.27, -0.025)])], 4), n = q.length;   // (from the front of the mouth, out level, the tip rolled up)
      fill(bandW(q, q.map((_, i) => { const t = i / (n - 1); return (0.026 - 0.016 * t) * K; })).out, tonguec || coat, lw * 0.6); flush(); }
    ell(...Q(-0.115, 0.022), 0.008 * K, 0.006 * K, ink, 0.4, 0);                                         // (the nostril)
    fill([Q(-0.07, -0.05), Q(-0.045, -0.062), Q(-0.02, -0.05), Q(-0.045, -0.042)], "#ffffff", lw * 0.5); flush();   // (the almond eye)
    ell(...Q(-0.045, -0.052), 0.006 * K, 0.006 * K, ink, 0, 0);
    pen(quad(Q(-0.085, -0.07), Q(-0.05, -0.085), Q(-0.01, -0.07), 6), (lw || 0.008) * 0.9, ink);       // (the brow)
    pen(quad(Q(-0.1, 0.02), Q(-0.085, 0.035), Q(-0.06, 0.035), 5), (lw || 0.008) * 0.6, ink);             // (the cheek's fold under the nose)
  } else {
    const open = !P.shut, g = open ? (P.tonguecurl ? 0.026 : 0.04) : 0;   // (tonguecurl: the jaws parted less)
    fill([Q(0.03, -0.05), Q(0.075, -0.115), Q(0.09, -0.035)], coat);                                   // (the ear)
    fill([Q(0.09, 0.03), ...smooth([Q(0.09, -0.03), Q(0.03, -0.085), Q(-0.05, -0.08), Q(-0.1, -0.045), Q(-0.14, -0.02), Q(-0.15, 0.005)], 5),
      Q(-0.14, 0.025), Q(-0.08, 0.03), Q(-0.01, 0.035), Q(0.05, 0.06)], coat);                             // (the skull, the upper jaw)
    fill([Q(0.05, 0.06), Q(-0.01, 0.035 + g * 0.6), Q(-0.09, 0.035 + g), Q(-0.115, 0.05 + g), Q(-0.08, 0.075 + g * 0.7), Q(0.0, 0.09), Q(0.04, 0.08)], coat);   // (the lower jaw)
    flush();
    if (open && P.tongue && P.tonguecurl) {                          // (tonguecurl: the tongue hanging out and forward, its end rolled up into a knob -- Flanders')
      const q = smooth([Q(-0.06, 0.045 + g / 2), Q(-0.11, 0.085), Q(-0.16, 0.09), Q(-0.185, 0.06), Q(-0.172, 0.034)], 4), n = q.length;   // (out of the jaws, down and forward, the knob standing clear of the muzzle)
      fill(bandW(q, q.map((_, i) => { const t = i / (n - 1); return (0.01 + 0.04 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.75))) * K; })).out, tonguec, lw * 0.6); flush(); }
    else if (open && P.tongue) {                                     // (the tongue, curling out of the open jaws)
      fill([...quad(Q(-0.04, 0.04 + g / 2), Q(-0.14, 0.11), Q(-0.2, 0.0), 8), ...quad(Q(-0.2, 0.0), Q(-0.14, 0.06), Q(-0.04, 0.035 + g / 2), 8).slice(1)], tonguec, lw * 0.6);
      flush(); }
    if (open) for (const u of [-0.115, -0.085]) { fill([Q(u, 0.028), Q(u + 0.016, 0.028), Q(u + 0.008, 0.046)], "#ffffff", lw * 0.4); fill([Q(u + 0.01, 0.034 + g), Q(u + 0.024, 0.034 + g), Q(u + 0.017, 0.018 + g)], "#ffffff", lw * 0.4); }
    flush();
    ell(...Q(-0.145, -0.012), 0.012 * K, 0.01 * K, ink, 0, 0);
    ell(...Q(-0.045, -0.045), 0.017 * K, 0.011 * K, "#ffffff", 0, lw * 0.5); flush(); ell(...Q(-0.05, -0.045), 0.007 * K, 0.007 * K, ink, 0, 0);
    flush(); pen([Q(-0.075, -0.064), Q(-0.015, -0.073)], (lw || 0.008) * 0.9, ink);
  }
  // a crown on the head
  if (P.crown || P.crowned) { const CK = P.crownk || 1, KC = K * CK, [cx, cy] = guard ? [x, y - 0.13 * K] : Q(0.0, -0.11 + 0.03 * (1 - CK)), w = 0.075 * KC, cc = crownc;   // (crownk: the crown's size, its band kept on the head)
    fill([[cx - w, cy + 0.03 * KC], [cx + w, cy + 0.03 * KC], [cx + w * 1.1, cy - 0.045 * KC], [cx + w * 0.55, cy - 0.005 * KC], [cx, cy - 0.06 * KC], [cx - w * 0.55, cy - 0.005 * KC], [cx - w * 1.1, cy - 0.045 * KC]], cc);
    flush(); for (const u of [-1.1, 0, 1.1]) ell(cx + u * w, cy - (u ? 0.05 : 0.065) * KC, 0.012 * KC, 0.012 * KC, cc, 0, lw * 0.6); flush(); }
  flush(); const headTo = o.length;
  if (P.headonly) return fitArt(o.slice(headFrom, headTo), place, true);
  if (!P.sheep) for (const L of S.legs.filter((L) => !L.far && !L.early)) drawLeg(L);
  flush();
  // in the raised forepaw: a sword, an axe, a sceptre, an orb, a cross
  const up = S.legs.filter((L) => !L.far && !L.hind)[0], tipP = bandW(up.j, [0, 0, 0]).path, hp = tipP[tipP.length - 1];
  if (P.sword && typeof P.swordang === "number") {                  // (swordang D: the blade at D degrees -- 0 to the right, -90 straight up; swordlen k: k as long)
    const d = P.swordang * Math.PI / 180, c = Math.cos(d), s = Math.sin(d), L = 0.5 * (P.swordlen ?? 1), T = (u, v) => [hp[0] + c * u - s * v, hp[1] + s * u + c * v];
    flush(); const n0 = o.length;
    fill([T(0.04, -0.018), T(L, -0.012), T(L + 0.05, 0), T(L, 0.012), T(0.04, 0.018)], "#e8e8e8");
    fill([T(0.03, -0.065), T(0.055, -0.065), T(0.055, 0.065), T(0.03, 0.065)], gear); fill([T(-0.07, -0.016), T(0.03, -0.016), T(0.03, 0.016), T(-0.07, 0.016)], gear);
    ell(...T(-0.08, 0), 0.022, 0.022, gear);
    if (P.swordback) { flush(); o.unshift(...o.splice(n0)); }        // (swordback: the sword behind the whole beast -- the blade behind the head, the grip in the closed paw -- Finland's)
  } else if (P.sword && P.kastane) {                                // (kastane: Sri Lanka's sword -- a long blade curving a little to the hoist, held high, a knobbed hilt below the paw)
    const g = P.gilt ? gear : "#e8e8e8", L = 0.62 * (P.swordlen ?? 1), b0 = [hp[0] + 0.01, hp[1] - 0.05], tip = [hp[0] - 0.03, hp[1] - 0.05 - L], m = [hp[0] + 0.035, hp[1] - 0.05 - L * 0.55];
    const sp = quad(b0, m, tip, 14), wd = (t) => 0.05 * (P.swordw ?? 1) * (1 - t * 0.55) * (t > 0.92 ? (1 - t) / 0.08 : 1) + 0.002;
    const lft = sp.map((q, i) => { const t = i / (sp.length - 1); return [q[0] - wd(t) / 2, q[1]]; }), rgt = sp.map((q, i) => { const t = i / (sp.length - 1); return [q[0] + wd(t) / 2, q[1]]; });
    fill([...lft, ...rgt.reverse()], g);
    pen(sp.slice(1, -2).map((q) => [q[0] - 0.004, q[1]]), lw * 0.5, darker(g, 0.6));   // (the blade's ridge)
    if (P.swordw) { ell(hp[0] + 0.01, hp[1] - 0.045, 0.07, 0.026, gear); }   // (swordw: the guard an oval -- the official kastane's)
    else fill(band([[hp[0] - 0.05, hp[1] - 0.045], [hp[0] + 0.07, hp[1] - 0.045]], 0.024, 0.024), gear);   // (the guard)
    for (const [dy, r] of [[0.06, 0.026], [0.11, 0.02], [0.155, 0.028], [0.205, 0.018]]) ell(hp[0] + 0.005, hp[1] + dy, r * 1.1, r, gear);   // (the hilt's knobs, below the paw)
    fill(band([[hp[0] + 0.005, hp[1]], [hp[0] + 0.005, hp[1] + 0.22]], 0.02, 0.016), gear);
    if (P.swordw) for (const [dx, dy, r] of [[-0.03, 0.235, 0.016], [0.04, 0.235, 0.016], [0.005, 0.255, 0.02]]) ell(hp[0] + dx, hp[1] + dy, r, r * 0.8, gear);   // (the pommel's flared lobes)
  } else if (P.sword) { const a = P.upright ? [hp[0], hp[1] + 0.1] : [hp[0] + 0.06, hp[1] + 0.12], b = P.upright ? [hp[0] - 0.02, hp[1] - 0.36] : [hp[0] - 0.08, hp[1] - 0.32];   // (upright: the blade straight up; gilt: of gear's colour -- Sri Lanka's)
    fill(band([a, b], 0.035, 0.012), P.gilt ? gear : "#e8e8e8");
    fill(band([[hp[0] - 0.05, hp[1] + 0.03], [hp[0] + 0.06, hp[1] + 0.06]], 0.022, 0.022), gear); }
  if (P.axe) { const al = P.axe === true ? 1 : P.axe, a = al > 1 ? [hp[0] - 0.03, hp[1] + 0.34 * al] : [hp[0] + 0.1, hp[1] + 0.34], b = [hp[0] - 0.05, hp[1] - 0.16]; fill(band(quad(a, [(a[0] + b[0]) / 2 - 0.05, (a[1] + b[1]) / 2], b, 10), 0.026, 0.026), gear);   // (the haft bowed a little, away from the lion)
      // (axe K: the haft K times as long -- Norway's reaches the feet)
    { const hx = a[0] - b[0], hy = a[1] - b[1], hl = Math.hypot(hx, hy) || 1, ux = hx / hl, uy = hy / hl, nx = -uy, ny = ux, at = (u, v) => [b[0] + ux * u + nx * v, b[1] + uy * u + ny * v];   // (the blade: a broad crescent edge, bearded down the haft -- Norway's)
      fill(smooth([at(0.0, 0.0), at(-0.02, 0.1), at(0.0, 0.17), at(0.09, 0.2), at(0.2, 0.17), at(0.25, 0.12), at(0.17, 0.08), at(0.12, 0.02)], 4), "#e8e8e8"); } }
  if (P.halberd) {   // (halberd K: a pole-arm in the near paw, the haft K long, at halberddeg D from upright toward the back -- Yaroslavl's bear)
    const L = P.halberd === true ? 1 : P.halberd, d = (P.halberddeg ?? 40) * Math.PI / 180, ux = Math.sin(d), uy = -Math.cos(d), nx = -uy, ny = ux,
      lo = [hp[0] - ux * 0.12 * L, hp[1] - uy * 0.12 * L], hi = [hp[0] + ux * 0.78 * L, hp[1] + uy * 0.78 * L],
      at = (u, v) => [hi[0] + ux * u + nx * v, hi[1] + uy * u + ny * v], steel = "#e8e8e8";   // (the head's key points in the haft's frame: u along it, v across, -v toward the front)
    fill(band([lo, hi], 0.02, 0.02), gear || "#c8102e");
    const blade = (sd, k) => fill([[-0.03, 0], [-0.05, -0.04], [-0.14, -0.06], [-0.11, -0.12], [-0.04, -0.15], [0.04, -0.14], [0.09, -0.09], [0.03, -0.065], [0.0, -0.035], [0.0, 0]]
      .map(([u, v]) => at(u * k - 0.03 * (1 - k), v * k * sd)), steel);   // (a crescent blade: horns at either end, the edge bowed out; sd the side, k its scale)
    blade(1, 1); blade(-1, 0.65);   // (the broad blade before, a smaller one behind)
    fill([at(0.0, -0.02), at(0.07, -0.025), at(0.16, 0), at(0.07, 0.025), at(0.0, 0.02)], steel);   // (the spike, a leaf of a blade)
    fill(band([[lo[0] - ux * 0.03, lo[1] - uy * 0.03], [lo[0] + ux * 0.01, lo[1] + uy * 0.01]], 0.026, 0.026), steel); flush(); }   // (the butt cap)
  if (P.arrows) { const far = S.legs.filter((L) => L.far && !L.hind)[0] || up, fp = bandW(far.j, [0, 0, 0]).path, ap = fp[fp.length - 1], n = Math.max(1, Math.round(P.arrows === true ? 7 : P.arrows));   // (arrows n: a sheaf of n arrows in the other forepaw, points up, bound -- the Netherlands')
    const lo = [ap[0] + 0.07, ap[1] + 0.17], hi = [ap[0] - 0.15, ap[1] - 0.2], dx = hi[0] - lo[0], dy = hi[1] - lo[1], dl = Math.hypot(dx, dy), ux = dx / dl, uy = dy / dl, nx = -uy, ny = ux;
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - 0.5 : 0, sp = t * 0.24, a0 = [lo[0] + nx * sp * 0.7, lo[1] + ny * sp * 0.7], a1 = [hi[0] + nx * sp, hi[1] + ny * sp], mid = [(lo[0] + hi[0]) / 2 + nx * sp * 0.15, (lo[1] + hi[1]) / 2 + ny * sp * 0.15];
      pen([a0, mid, a1], 0.02 + (lw || 0.008) * 2, ink); pen([a0, mid, a1], 0.02, "#e8e8e8"); fill([[a1[0] + nx * 0.022, a1[1] + ny * 0.022], [a1[0] + ux * 0.06, a1[1] + uy * 0.06], [a1[0] - nx * 0.022, a1[1] - ny * 0.022]], gear);
      fill([[a0[0] + nx * 0.012, a0[1] + ny * 0.012], [a0[0] - ux * 0.04 + nx * 0.016, a0[1] - uy * 0.04 + ny * 0.016], [a0[0] - ux * 0.04, a0[1] - uy * 0.04], [a0[0], a0[1]]], "#e8e8e8"); }
    const m = [lo[0] + dx * 0.5, lo[1] + dy * 0.5]; fill(band([[m[0] - nx * 0.04, m[1] - ny * 0.04], [m[0] + nx * 0.04, m[1] + ny * 0.04]], 0.02, 0.02), gear); flush(); }
  if (P.sceptre) { fill(band([[hp[0] + 0.05, hp[1] + 0.12], [hp[0] - 0.05, hp[1] - 0.22]], 0.022, 0.022), gear); ell(hp[0] - 0.055, hp[1] - 0.24, 0.025, 0.025, gear); }
  if (P.orb) { ell(hp[0] - 0.04, hp[1] - 0.05, 0.05, 0.05, gear); pen([[hp[0] - 0.04, hp[1] - 0.1], [hp[0] - 0.04, hp[1] - 0.16]], 0.016, gear); pen([[hp[0] - 0.065, hp[1] - 0.135], [hp[0] - 0.015, hp[1] - 0.135]], 0.016, gear); }
  if (P.cross) { fill(band([[hp[0] + 0.03, hp[1] + 0.12], [hp[0] - 0.05, hp[1] - 0.26]], 0.024, 0.024), gear); fill(band([[hp[0] - 0.11, hp[1] - 0.16], [hp[0] + 0.03, hp[1] - 0.12]], 0.024, 0.024), gear); }
  flush();
  return fitArt(o, place, true);
}
// ---- A BEAST of its parts (beast "pose": a four-legged animal size long, facing the fly; flip faces it the hoist): a
// body, a neck, a head, four legs, a tail -- the far legs darker. Colours: its coat, then its hooves, horns, mane (the
// coat darkened if none). The pose: horns, antlers, hump (a bison's, its head low), mane, long (a horse's neck and
// head), graze (head down), lie (legs folded), walk (legs apart), short (a dog's or a fox's snout, a bushy tail), ears,
// lion (a mane about the head in the second colour, the tail raised with a tuft).
function beast(pose, place, coat, dark) {
  const P = {}; for (const t of String(pose || "").trim().split(/\s+/)) if (t) P[t] = true;
  const o = [], stroke = (pts, w, col) => o.push({ stroke: col, width: w * place.h, d: lineD(place(pts)), join: "round", cap: "round" });
  const fill = (pts, col) => o.push({ fill: col, d: polyD(place(pts)) });
  const ell = (x, y, rx, ry, col, a = 0) => fill(arc(0, 0, rx, ry, 0, 2 * Math.PI, 28).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), col);
  const far = darker(coat, 0.8), L = P.lie ? 0.08 : P.long ? 0.3 : 0.26, spread = P.walk ? 0.05 : 0;
  const leg = (x, d, col) => { if (P.lie) { stroke([[x, 0.1], [x + 0.1, 0.16]], 0.055, col); return; }
    stroke([[x, 0.05], [x + d * 0.6, 0.05 + L * 0.5], [x + d, 0.05 + L]], 0.05, col); fill([[x + d - 0.028, 0.04 + L], [x + d + 0.028, 0.04 + L], [x + d + 0.03, 0.07 + L], [x + d - 0.03, 0.07 + L]], dark); };
  const by = P.lie ? 0.1 : 0;
  // (the far legs, the tail, the body, the near legs)
  leg(-0.2, spread, far); leg(0.21, -spread, far);
  if (P.lion) { stroke([[-0.3, -0.04], [-0.42, -0.1], [-0.44, -0.26], [-0.38, -0.32]], 0.03, coat); ell(-0.37, -0.34, 0.035, 0.05, dark, 0.5); }
  else stroke(P.short ? [[-0.3, -0.04], [-0.42, 0.02], [-0.47, 0.1]] : [[-0.31, -0.06 + by], [-0.36, 0.04 + by], [-0.37, 0.16 + by]], P.short ? 0.07 : 0.025, P.short ? coat : dark);
  ell(-0.03, by, 0.3, P.long ? 0.13 : 0.15, coat);
  if (P.hump) ell(0.12, -0.1 + by, 0.17, 0.13, P.mane ? dark : coat);
  leg(-0.26, -spread, coat); leg(0.15, spread, coat);
  // (the neck and the head: up and forward, or low for a bison, down for grazing)
  const hx = P.hump ? 0.33 : P.long ? 0.36 : 0.33, hy = (P.graze ? 0.14 : P.hump ? 0.05 : P.long ? -0.24 : -0.15) + by;
  fill([[0.06, -0.13 + by], [0.22, -0.02 + by], [hx + 0.04, hy + 0.04], [hx - 0.04, hy - 0.05]], coat);
  if (P.lion) ell(hx + 0.02, hy + 0.02, 0.11, 0.12, dark);
  const ha = P.graze ? 1.2 : P.long ? 0.9 : P.hump ? 0.9 : 0.6, hl = P.long ? 0.15 : P.short ? 0.1 : 0.13;
  ell(hx + Math.cos(ha) * hl * 0.5, hy + Math.sin(ha) * hl * 0.5, hl * 0.62, P.long ? 0.05 : 0.06, coat, ha);
  if (P.mane && !P.hump) stroke([[0.15, -0.14 + by], [hx - 0.04, hy - 0.06]], 0.04, dark);
  if (P.ears || P.short) fill([[hx - 0.03, hy - 0.04], [hx - 0.02, hy - 0.11], [hx + 0.02, hy - 0.04]], coat);
  if (P.horns) for (const s of [-1, 1]) stroke([[hx + s * 0.01, hy - 0.04], [hx - 0.05 + s * 0.02, hy - 0.08], [hx - 0.02 + s * 0.04, hy - 0.13]], 0.022, dark);
  if (P.antlers) for (const s of [-1, 1]) { const b = [hx - 0.02 + s * 0.015, hy - 0.04];
    stroke([b, [b[0] - 0.03 + s * 0.04, b[1] - 0.14], [b[0] - 0.12 + s * 0.06, b[1] - 0.24]], 0.02, dark);
    for (const t of [0.4, 0.75]) { const q = [b[0] + (-0.12 + s * 0.06) * t, b[1] - 0.24 * t + 0.03]; stroke([q, [q[0] + 0.07, q[1] - 0.08]], 0.015, dark); } }
  ell(hx + Math.cos(ha) * hl * 0.3 + Math.sin(ha) * 0.025, hy + Math.sin(ha) * hl * 0.3 - Math.cos(ha) * 0.025, 0.012, 0.012, dark);
  return o;
}
// ---- A BIRD of its parts (bird "pose": size its span or length): spread (displayed, as on arms: wings up and out, the
// head turned to the fly -- left: to the hoist), perch (seen from the side, wings folded, on its feet), fly (from the side,
// wings raised), glide (a frigatebird's long bent wings, forked tail; left: to the hoist), dive. Colours: its body and wings, its head and tail (a bald eagle's white), its beak and feet. long: a
// long beak (a pelican, a heron), crest, low (the head bowed: a pelican feeding her young).
function bird(pose, place, body, head, beak) {
  const P = {}; for (const t of String(pose || "").trim().split(/\s+/)) if (t) P[t] = true;
  const o = [], fill = (pts, col) => o.push({ fill: col, d: polyD(place(pts)) });
  const stroke = (pts, w, col) => o.push({ stroke: col, width: w * place.h, d: lineD(place(pts)), join: "round", cap: "round" });
  const ell = (x, y, rx, ry, col, a = 0) => fill(arc(0, 0, rx, ry, 0, 2 * Math.PI, 28).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), col);
  const wing = (s, up) => {                                          // (from the shoulder out to the tip, back along five fingers)
    const q = [[s * 0.07, -0.06], [s * 0.16, -0.16 * up], [s * 0.32, -0.3 * up], [s * 0.5, -0.36 * up]];
    for (let i = 0; i < 5; i++) { const t = i / 4; q.push([s * (0.5 - 0.3 * t + 0.03), -0.36 * up + 0.14 + 0.08 * t], [s * (0.47 - 0.3 * t - 0.02), -0.36 * up + 0.12 + 0.1 * t]); }
    q.push([s * 0.12, 0.08]); return q; };
  if (P.spread) {
    const d = P.left ? -1 : 1;
    fill([[-0.07, 0.14], [0.07, 0.14], [0.13, 0.36], [0.06, 0.33], [0, 0.37], [-0.06, 0.33], [-0.13, 0.36]], head);
    fill(wing(-1, 1), body); fill(wing(1, 1), body);
    for (const s of [-1, 1]) { stroke([[s * 0.04, 0.16], [s * 0.06, 0.25]], 0.03, beak); stroke([[s * 0.06, 0.25], [s * 0.1, 0.27]], 0.015, beak); stroke([[s * 0.06, 0.25], [s * 0.03, 0.28]], 0.015, beak); }
    ell(0, 0.03, 0.1, 0.17, body);
    fill([[-0.04, -0.12], [0.04, -0.12], [0.05, -0.05], [-0.05, -0.05]], head);
    if (P.low) {                                                    // (the head bowed to the breast, a long beak down along it)
      ell(d * 0.05, -0.13, 0.06, 0.055, head); fill([[d * 0.09, -0.15], [d * 0.04, 0.08], [d * 0.0, -0.1]], beak); ell(d * 0.07, -0.145, 0.009, 0.009, "#1a1a1a");
      return o;
    }
    ell(d * 0.015, -0.18, 0.065, 0.06, head);
    if (P.long) fill([[d * 0.05, -0.2], [d * 0.24, -0.15], [d * 0.05, -0.14]], beak);
    else fill([[d * 0.06, -0.2], [d * 0.13, -0.18], [d * 0.1, -0.15], [d * 0.06, -0.15]], beak);
    ell(d * 0.035, -0.195, 0.009, 0.009, "#1a1a1a");
    return o;
  }
  if (P.glide) {                                                    // (a frigatebird's: long narrow wings bent at the wrist, swept
    const m = P.left ? -1 : 1, F = (pts) => pts.map(([x, y]) => [m * x, y]);   //  back, a forked tail, a long hooked beak)
    fill(F([[0.02, -0.02], [0.12, -0.1], [0.44, -0.12], [0.2, -0.06], [0.1, 0.0]]), darker(body, 0.85));
    fill(F([[-0.16, 0.0], [-0.5, -0.04], [-0.22, 0.03], [-0.48, 0.07], [-0.15, 0.05]]), head === body ? darker(body, 0.9) : head);
    ell(0, 0.02, 0.2, 0.05, body, m * -0.08);
    fill(F([[0.07, 0.0], [-0.02, -0.12], [-0.22, -0.17], [-0.46, -0.24], [-0.14, -0.08], [-0.07, 0.03]]), body);
    ell(m * 0.21, -0.02, 0.05, 0.042, head);
    fill(F([[0.24, -0.04], [0.4, -0.02], [0.41, 0.01], [0.39, 0.0], [0.24, 0.0]]), beak);
    ell(m * 0.225, -0.03, 0.008, 0.008, "#1a1a1a");
    return o;
  }
  // (from the side, facing the fly: tail, legs, body, the far wing raised when flying, the near wing, the head)
  const lift = P.fly ? 1 : 0, low = P.low ? 1 : 0;
  fill([[-0.2, -0.02], [-0.42, 0.06 - lift * 0.06], [-0.4, 0.12 - lift * 0.04], [-0.18, 0.08]], head === body ? darker(body, 0.85) : head);
  if (!P.fly) for (const x of [-0.03, 0.04]) { stroke([[x, 0.1], [x, 0.25]], 0.022, beak); stroke([[x - 0.03, 0.26], [x + 0.05, 0.26]], 0.014, beak); }
  if (P.fly) fill([[-0.06, -0.06], [0.0, -0.3], [-0.16, -0.48], [-0.12, -0.3], [-0.12, -0.06]], darker(body, 0.8));
  ell(0, 0.02, 0.22, 0.11, body, P.fly ? 0 : -0.2);
  if (P.fly) fill([[0.02, -0.04], [0.1, -0.28], [0.0, -0.46], [-0.05, -0.28], [-0.08, -0.04]], body);
  else ell(-0.04, 0.02, 0.16, 0.07, darker(body, 0.85), -0.15);
  const hx = low ? 0.2 : 0.2, hy = low ? 0.02 : -0.14;
  fill([[0.1, -0.06], [0.18, -0.04], [hx + 0.02, hy + 0.04], [hx - 0.04, hy - 0.02]], head);
  ell(hx, hy, 0.065, 0.055, head);
  if (P.crest) fill([[hx - 0.05, hy - 0.03], [hx - 0.12, hy - 0.08], [hx - 0.03, hy - 0.06]], head);
  const bl = P.long ? 0.24 : 0.09, ba = low ? 1.1 : 0.15;
  fill([[hx + 0.04, hy - 0.02], [hx + 0.04 + Math.cos(ba) * bl, hy + Math.sin(ba) * bl], [hx + 0.03, hy + 0.025]], beak);
  if (P.long) fill([[hx + 0.04, hy + 0.02], [hx + 0.04 + Math.cos(ba) * bl * 0.85, hy + Math.sin(ba) * bl * 0.85 + 0.02], [hx + 0.05 + Math.cos(ba) * bl * 0.3, hy + Math.sin(ba) * bl * 0.3 + 0.06]], beak);
  ell(hx + 0.02, hy - 0.015, 0.01, 0.01, "#1a1a1a");
  return o;
}
// (cross: the four rays up, down and across at full length, the others that share of it -- the Marshall Islands' star)
function star(p, inner, cross, leaf) {   // (leaf W: each point a leaflet, its sides bulging W of the gap between points)
  const k = inner ?? (p <= 6 ? Math.cos(2 * Math.PI / p) / Math.cos(Math.PI / p) : 0.5), out = [];
  for (let i = 0; i < 2 * p; i++) { const a = -Math.PI / 2 + i * Math.PI / p, tip = cross != null && (i / 2) % (p / 4) !== 0 ? cross : 1;
    const r = i % 2 ? 0.5 * k : 0.5 * tip;
    if (leaf && i % 2 === 0) { const d = leaf * Math.PI / p, rs = 0.5 * (k + 0.62 * (tip - k));
      out.push([rs * Math.cos(a - d), rs * Math.sin(a - d)], [0.5 * (k + 0.9 * (tip - k)) * Math.cos(a - d * 0.45), 0.5 * (k + 0.9 * (tip - k)) * Math.sin(a - d * 0.45)]);
      out.push([r * Math.cos(a), r * Math.sin(a)]);
      out.push([0.5 * (k + 0.9 * (tip - k)) * Math.cos(a + d * 0.45), 0.5 * (k + 0.9 * (tip - k)) * Math.sin(a + d * 0.45)], [rs * Math.cos(a + d), rs * Math.sin(a + d)]); continue; }
    out.push([r * Math.cos(a), r * Math.sin(a)]); }
  return out;
}
// ---- letters: each a few strokes on a grid 4 wide, 6 high (y down); ~ a stroke drawn as a curve through its points
// (x,y! a corner in it), o closed. Enough for a motto on a ribbon (the Dominican Republic's) -- not a typeface.
const GLYPHS = {
  A: "0,6 2,0 4,6|.7,4 3.3,4", B: "0,0 0,6|~0,0 2.6,0 3.7,1.5 2.6,3 0,3|~0,3 2.9,3 4,4.5 2.9,6 0,6", C: "~4,1 2.2,0 0,3 2.2,6 4,5",
  D: "0,0 0,6|~0,0 1.8,0 4,3 1.8,6 0,6", E: "4,0 0,0 0,6 4,6|0,3 3,3", F: "4,0 0,0 0,6|0,3 3,3", G: "~4,1 2.2,0 0,3 2.2,6 4,4.6|4,6 4,3.4 2.3,3.4",
  H: "0,0 0,6|4,0 4,6|0,3 4,3", I: "0,0 0,6", J: "~3,0 3,4.5 1.5,6 0,4.8", K: "0,0 0,6|4,0 0,3.6|1.3,2.6 4,6", L: "0,0 0,6 3.6,6",
  M: "0,6 0,0 2,4 4,0 4,6", N: "0,6 0,0 4,6 4,0", O: "~o2,0 4,3 2,6 0,3", P: "0,6 0,0|~0,0 2.7,0 4,1.6 2.7,3.2 0,3.2",
  Q: "~o2,0 4,3 2,6 0,3|2.6,4.6 4.2,6.2", R: "0,6 0,0|~0,0 2.7,0 4,1.6 2.7,3.2 0,3.2|2,3.2 4,6", S: "~4,.9 2,0 .2,1.5 2,3 3.8,4.5 2,6 0,5.1",
  T: "0,0 4,0|2,0 2,6", U: "~0,0 0,4.2 2,6 4,4.2 4,0", V: "0,0 2,6 4,0", W: "0,0 1,6 2,2 3,6 4,0", X: "0,0 4,6|4,0 0,6",
  Y: "0,0 2,3 4,0|2,3 2,6", Z: "0,0 4,0 0,6 4,6", "0": "~o2,0 4,3 2,6 0,3", "1": "1,1 2.5,0 2.5,6", "2": "~0,1.2 2,0 3.8,1.5 0,6!|0,6 4,6",
  "3": "~0,.6 2,0 3.6,1.4 1.6,2.8|~1.6,2.8 3.8,4.2 2,6 0,5.3", "4": "3,6 3,0 0,4.2 4,4.2", "5": "3.8,0 .4,0 0,2.8|~0,2.8 2.2,2.4 4,4.2 2,6 0,5.4",
  "6": "~3.6,.4 1.6,.6 0,4 2,6 4,4.4 2,2.8 0,4", "7": "0,0 4,0 1.4,6", "8": "~o2,0 3.4,1.5 2,3 .6,1.5|~o2,3 4,4.5 2,6 0,4.5", "9": "~.4,5.6 2.4,5.4 4,2 2,0 0,1.6 2,3.2 4,2",
  ".": "2,5.8 2,6", "-": ".6,3.4 3.4,3.4", "'": "2,0 1.6,1.6", ",": "2,5.4 1.3,7",
  // (a few small letters, the x-height 2.2 down -- ordinals' endings, 20th, 1st, 2nd, 3rd: North Carolina's dates)
  t: "~1,.8 1,5 1.4,5.8 2.4,6|0,2.2 2.4,2.2", h: "0,0 0,6|~0,3.6 1.4,2.2 2.8,3.2 2.8,6", n: "0,2.2 0,6|~0,3.6 1.4,2.2 2.8,3.2 2.8,6",
  s: "~2.8,2.7 1.5,2.2 .2,3 1.5,4.1 2.8,5 1.5,6 0,5.5", r: "0,2.2 0,6|~0,3.8 1,2.5 2.4,2.2", d: "3,0 3,6|~3,3.4 1.5,2.2 0,4.1 1.5,6 3,4.8",
};
const GLYPH = {};                                                   // (each letter's strokes as points, and its width)
for (const [k, v] of Object.entries(GLYPHS)) { let x1 = 0;
  const strokes = v.split("|").map((t) => { const smooth = t[0] === "~", closed = smooth && t[1] === "o";
    const pts = t.replace(/^~o?/, "").split(" ").map((q) => { const c = q.endsWith("!"), [x, y] = q.replace("!", "").split(",").map(num); x1 = Math.max(x1, x); return c ? [x, y, true] : [x, y]; });
    return { smooth, closed, pts }; });
  GLYPH[k] = { strokes, w: x1 }; }
// Cyrillic capitals: those shaped as Latin ones share their strokes, the rest drawn on the same grid (4 wide, 6 high)
{ for (const [c, l] of Object.entries({ "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "Х": "X", "І": "I", "Ј": "J", "Ѕ": "S" })) GLYPH[c] = GLYPH[l];
  const CYR = { "Б": "4,0 0,0 0,6|~0,3 2.9,3 4,4.5 2.9,6 0,6", "Г": "4,0 0,0 0,6", "Ґ": "4,-1 4,0 0,0 0,6", "Д": "0,7 0,6 4.6,6 4.6,7|.6,6 1.2,0 3.8,0 3.8,6",
    "Є": "~4,1 2.2,0 0,3 2.2,6 4,5|0,3 2.8,3", "Ж": "0,0 2.5,3 0,6|5,0 2.5,3 5,6|2.5,0 2.5,6", "З": "~0,.8 2,0 3.6,1.4 1.6,2.8|~1.6,2.8 3.8,4.2 2,6 0,5.2",
    "И": "0,0 0,6 4,0 4,6", "Й": "0,0 0,6 4,0 4,6|~1,-1.4 2,-.6 3,-1.4", "Ї": "1,0 1,6|.2,-1 .3,-1|1.7,-1 1.8,-1", "Л": "0,6 .8,4 1.2,0 4,0 4,6",
    "П": "0,6 0,0 4,0 4,6", "У": "0,0 2,3.6|4,0 1,6", "Ф": "2,0 2,6|~o2,1 4,2.8 2,4.6 0,2.8", "Ц": "0,0 0,6 4,6 4,0|4,6 4.6,6 4.6,7",
    "Ч": "~0,0 0,2.4 1.6,3.3 4,3|4,0 4,6", "Ш": "0,0 0,6 5,6 5,0|2.5,0 2.5,6", "Щ": "0,0 0,6 5,6 5,0|2.5,0 2.5,6|5,6 5.6,6 5.6,7",
    "Ь": "0,0 0,6|~0,3 2.9,3 4,4.5 2.9,6 0,6", "Ъ": "0,0 1,0 1,6|~1,3 3.4,3 4.4,4.5 3.4,6 1,6", "Ы": "0,0 0,6|~0,3 2.3,3 3.2,4.5 2.3,6 0,6|4.4,0 4.4,6",
    "Э": "~0,1 1.8,0 4,3 1.8,6 0,5|1.2,3 4,3", "Ю": "0,0 0,6|0,3 1.6,3|~o3.3,0 4.9,3 3.3,6 1.7,3", "Я": "4,6 4,0|~4,0 1.3,0 0,1.6 1.3,3.2 4,3.2|2,3.2 0,6" };
  for (const [k, v] of Object.entries(CYR)) { let x1 = 0;
    const strokes = v.split("|").map((t) => { const smooth = t[0] === "~", closed = smooth && t[1] === "o";
      const pts = t.replace(/^~o?/, "").split(" ").map((q) => { const [x, y] = q.split(",").map(num); x1 = Math.max(x1, x); return [x, y]; });
      return { smooth, closed, pts }; });
    GLYPH[k] = { strokes, w: x1 }; } }
// accented capitals: the base letter and the mark's strokes over it (or the cedilla under it) -- PARANÁ, MARÇO, SÃO, ZÜRICH
{ const W = (g) => g.w / 2, MARK = {
    "́": (g) => [{ pts: [[W(g) - 0.3, -0.5], [W(g) + 0.7, -1.6]] }],
    "̀": (g) => [{ pts: [[W(g) + 0.3, -0.5], [W(g) - 0.7, -1.6]] }],
    "̂": (g) => [{ pts: [[W(g) - 0.9, -0.5], [W(g), -1.5], [W(g) + 0.9, -0.5]] }],
    "̃": (g) => [{ smooth: true, pts: [[W(g) - 1.1, -0.7], [W(g) - 0.5, -1.4], [W(g) + 0.5, -0.8], [W(g) + 1.1, -1.4]] }],
    "̈": (g) => [{ pts: [[W(g) - 0.8, -0.9], [W(g) - 0.7, -0.9]] }, { pts: [[W(g) + 0.7, -0.9], [W(g) + 0.8, -0.9]] }],
    "̊": (g) => [{ smooth: true, closed: true, pts: [[W(g), -1.6], [W(g) + 0.5, -1.1], [W(g), -0.6], [W(g) - 0.5, -1.1]] }],
    "̧": (g) => [{ smooth: true, pts: [[W(g), 6], [W(g) + 0.6, 6.6], [W(g), 7.1], [W(g) - 0.5, 7]] }] };
  for (const ch of "ÁÀÂÃÄÅÇÉÈÊËÍÌÎÏÑÓÒÔÕÖÚÙÛÜÝ") { const [base, ...marks] = [...ch.normalize("NFD")], g = GLYPH[base];
    if (!g || GLYPH[ch]) continue;
    GLYPH[ch] = { w: g.w, strokes: [...g.strokes, ...marks.flatMap((mk) => MARK[mk] ? MARK[mk](g) : [])] }; } }
// a line bent round a circle of radius r through (cx, cy) -- r > 0 bowed up (its middle highest), r < 0 down, 0 straight:
// (u along it, v up from it) to the field, by `place`'s turn and flips
function bender(r, cx, cy, place) {
  if (typeof r === "function") return r;   // (a path's own bender: a streamer's words along its curve)
  const P = (x, y) => place([[(x - cx) / place.w, (y - cy) / place.h]])[0];
  if (!r) return (u, v) => P(cx + u, cy - v);
  return (u, v) => { const a = u / Math.abs(r), k = Math.abs(r) + (r > 0 ? v : -v);
    return r > 0 ? P(cx + k * Math.sin(a), cy + r - k * Math.cos(a)) : P(cx + k * Math.sin(a), cy - Math.abs(r) + k * Math.cos(a)); };
}
// words as stroke path data: letters H high, their middles on the line (bent by r), centred on (cx, cy); squeezed to fit `fit`
function words(text, H, r, cx, cy, place, fit, gap = 1.5, slide = 0) {   // (slide: the words moved that far along their line)   // (gap: between letters, in sixths of their height: `space`)
  const s = H / 6, chars = [...text].flatMap((c) => /[\u0400-\u04ff]/.test(c) && GLYPH[c.toUpperCase()] ? [c] : [...c.normalize("NFD")]), lay = [];   // (a Cyrillic letter drawn whole -- Й, Ї -- kept whole; else its base and marks)
  let x = 0;
  for (let i = 0; i < chars.length; i++) { const c = /[a-z]/.test(chars[i]) && GLYPHS[chars[i]] ? chars[i] : chars[i].toUpperCase();   // (a small letter drawn small where it has strokes, else as its capital)
    if (c === " ") { x += 3; continue; }
    if (/[\u0300-\u036f]/.test(c)) { if (lay.length) lay[lay.length - 1].mark = c; continue; }
    const g = GLYPH[c] || GLYPH["-"]; lay.push({ g, x }); x += g.w + gap; }
  const total = Math.max(0, x - gap), k = fit && total * s > fit ? fit / (total * s) : 1, bend = bender(r, cx, cy, place);
  const at = (u, v) => bend((u - total / 2) * s * k + slide, (3 - v) * s);
  let d = "";
  for (const { g, x: x0, mark } of lay) {
    for (const st of g.strokes) { const q = st.pts.map(([u, v, c]) => [...at(x0 + u, v), c]);
      d += st.smooth ? curveD(q, st.closed) : lineD(q); }
    const m = g.w / 2 + x0;
    if (mark === "\u0301") d += lineD([at(m - 0.4, -0.7), at(m + 0.8, -2)]);
    else if (mark === "\u0300") d += lineD([at(m + 0.4, -0.7), at(m - 0.8, -2)]);
    else if (mark === "\u0308") d += lineD([at(m - 1, -1.2), at(m - 1, -1)]) + lineD([at(m + 1, -1.2), at(m + 1, -1)]);
    else if (mark === "\u0303") d += curveD([at(m - 1.5, -1), at(m - 0.5, -1.7), at(m + 0.5, -1), at(m + 1.5, -1.7)], false);
    else if (mark === "\u0302") d += lineD([at(m - 1, -0.7), at(m, -1.8), at(m + 1, -0.7)]);
    else if (mark === "\u0327") d += curveD([at(m, 6), at(m + 0.7, 6.7), at(m, 7.3), at(m - 0.6, 7.2)], false);   // (the cedilla: Ç)
    else if (mark === "\u030a") d += curveD([at(m, -2), at(m + 0.6, -1.4), at(m, -0.8), at(m - 0.6, -1.4)], true);
  }
  return d;
}

// words in roman capitals (Appenzell's V R): the same letters' strokes, but a stroke down (or down to the right) thick, one
// across or up to the right thin, a bowl between; serifs where a stroke stands on the top or the foot -> [{ d, w }]
function romanWords(text, H, cx, cy, place, gap = 1.5, r = 0, slide = 0, nx = 1) {   // (nx: each letter nx times as wide -- narrow K)   // (slide: moved that far along the line)   // (r: bent round a circle, as words(): a seal's legend in serif capitals)
  const s = H / 6, lay = []; let x = 0;
  for (const ch of [...text.toUpperCase()]) { if (ch === " ") { x += 3; continue; } const g = GLYPH[ch] || GLYPH["-"]; lay.push({ g, x }); x += g.w * nx + gap + 0.6; }
  const total = Math.max(0, x - gap - 0.6), bend = bender(r, cx, cy, place), at = (u, v) => bend((u - total / 2) * s + slide, (3 - v) * s);
  const thick = H * 0.15, thin = H * 0.055, out = [], serif = H * 0.045;
  for (const { g, x: x0 } of lay) for (const st of g.strokes) {
    if (st.smooth) { out.push({ d: curveD(st.pts.map(([u, v, c]) => [...at(x0 + nx * u, v), c]), st.closed), w: (thick + thin) / 2 }); continue; }
    const P = st.pts;
    for (let i = 0; i + 1 < P.length; i++) { const [u0, v0] = P[i], [u1, v1] = P[i + 1], du = u1 - u0, dv = v1 - v0;
      const heavy = Math.abs(du) < 0.3 * Math.abs(dv) || du * dv > 0;          // (an upright, or down to the right)
      const w = heavy ? thick : thin, dir = Math.sign(du || 0) * (dv < 0 ? -1 : 1);
      // (a stroke from the top or to the foot: its end pushed out half its width, so it meets the serif square)
      out.push({ d: lineD([at(x0 + nx * u0, v0), at(x0 + nx * u1, v1)]), w }); }
    for (const [k, [u, v]] of P.entries()) {                                  // (serifs: at a stroke's end on the top or the foot)
      if (k !== 0 && k !== P.length - 1) continue;
      const nb = P[k === 0 ? 1 : k - 1]; if (!(v === 0 || v === 6) || nb[1] === v) continue;
      const half = 0.85 + (Math.abs(nb[0] - u) > 0.3 ? 0.25 : 0);
      out.push({ d: lineD([at(x0 + nx * u - half, v), at(x0 + nx * u + half, v)]), w: serif * 1.6 }); }
  }
  return out;
}

// where n stars go: a ring (r: its radius, of the height), a row or line (from x,y to x,y, else spread round `at`), an
// arc (r, span degrees, over the top), a grid r,c (every other place of r rows and c columns: the US 9,11), or
// places x,y x,y,rot ... (each star where it is listed, turned rot degrees if a third number is given: Tuvalu's nine --
// on any other charge, places copies it to each point the same way: one colour and size, many positions)
function starPlaces(n, m, R, cx, cy, sh) {
  const out = [];
  if (m.places) return m.places.map(([x, y, r]) => [R.x + x * R.w, R.y + y * R.h, r]);
  if (m.grid) {
    const [rows, cols] = m.grid, mx = sh * 0.9, my = sh * 0.75;
    for (let i = 0; i < rows && out.length < n; i++) for (let j = 0; j < cols && out.length < n; j++)
      if ((i + j) % 2 === 0) out.push([R.x + mx + j * (R.w - 2 * mx) / Math.max(1, cols - 1), R.y + my + i * (R.h - 2 * my) / Math.max(1, rows - 1)]);
    return out;
  }
  if (m.from || m.to || m.row) {
    const a = m.from ? [R.x + m.from[0] * R.w, R.y + m.from[1] * R.h] : [cx - (n - 1) * sh * 0.75, cy];
    const b = m.to ? [R.x + m.to[0] * R.w, R.y + m.to[1] * R.h] : [cx + (n - 1) * sh * 0.75, cy];
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    return out;
  }
  const r = (m.r ?? 0.33) * R.h;
  if (m.arc) {                                                    // (centred at the top; tilt: turned that many degrees clockwise)
    const span = (m.span ?? 180) * Math.PI / 180;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (m.tilt ?? 0) * Math.PI / 180 - span / 2 + span * (n === 1 ? 0.5 : i / (n - 1)); out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}

// ---- output ------------------------------------------------------------------------------------------------------
let clipN = 0;
function toSvg(ops, W, H, opts = {}) {
  const defs = [], body = [];
  const walk = (list) => list.map((o) => {
    if (o.clip) { const id = `fc${++clipN}`; defs.push(`<clipPath id="${id}"><path d="${o.clip}"/></clipPath>`); return `<g clip-path="url(#${id})">${walk(o.ops)}</g>`; }
    if (o.matrix) return `<g transform="matrix(${o.matrix.map((v) => Math.round(v * 1e5) / 1e5).join(" ")})">${walk(o.ops)}</g>`;
    if (o.turn) return `<g transform="translate(${f2(o.cx)} ${f2(o.cy)}) rotate(${f2(o.rot)}) scale(${o.sx} ${o.sy})${o.skew ? ` skewY(${f2(o.skew)})` : ""} translate(${f2(-o.cx)} ${f2(-o.cy)})">${walk(o.ops)}</g>`;
    if (o.fill) return `<path d="${o.d}" fill="${o.fill}"${o.eo ? ' fill-rule="evenodd"' : ""}/>`;
    return `<path d="${o.d}" fill="none" stroke="${o.stroke}" stroke-width="${f2(o.width)}"${o.join ? ` stroke-linejoin="${o.join}"` : ""}${o.cap ? ` stroke-linecap="${o.cap}"` : ""}/>`;
  }).join("");
  body.push(walk(ops));
  const w = opts.width ?? (opts.height ? opts.height * W / H : W), h = opts.height ?? (opts.width ? opts.width * H / W : H);
  const title = opts.title ? `<title>${String(opts.title).replace(/[<&]/g, (c) => c === "<" ? "&lt;" : "&amp;")}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(W)} ${f2(H)}" width="${f2(w)}" height="${f2(h)}"${opts.cls ? ` class="${opts.cls}"` : ""}>${title}<defs>${defs.join("")}</defs>${body.join("")}</svg>`;
}
function toCanvas(ctx, ops) {
  for (const o of ops) {
    if (o.clip) { ctx.save(); ctx.clip(new Path2D(o.clip)); toCanvas(ctx, o.ops); ctx.restore(); }
    else if (o.matrix) { ctx.save(); ctx.transform(...o.matrix); toCanvas(ctx, o.ops); ctx.restore(); }
    else if (o.turn) { ctx.save(); ctx.translate(o.cx, o.cy); ctx.rotate(o.rot * Math.PI / 180); ctx.scale(o.sx, o.sy); if (o.skew) ctx.transform(1, Math.tan(o.skew * Math.PI / 180), 0, 1, 0, 0); ctx.translate(-o.cx, -o.cy); toCanvas(ctx, o.ops); ctx.restore(); }
    else if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(new Path2D(o.d), o.eo ? "evenodd" : "nonzero"); }
    else { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.width; ctx.lineJoin = o.join || "miter"; ctx.lineCap = o.cap || "butt"; ctx.stroke(new Path2D(o.d)); }
  }
}
const UNIT = 100;                                                   // (a flag is drawn 100 units high; svg scales it)
function frame(def, opts) {                                         // (its outline: a thin line round a flag, so white shows on white)
  if (opts.outline === false || def.motif) return [];
  const top = (def.above || 0) * UNIT;
  return [{ stroke: opts.outline || "#00000040", width: UNIT * 0.012, d: outlineD(def.shape, 0, top, UNIT / def.ratio, UNIT - top, def.cut) }];
}

// ---- a library: the definitions file -----------------------------------------------------------------------------
// `CODE Name: definition` a line (the name optional: `FR France: blue | white | red`); a line starting with a space goes
// on with the one before; # and a space start a comment
const MAX_DEF = 5000;                                              // (a definition longer than this is reported: traced emblems kept rough)
function library(text = "") {
  const defs = new Map(), src = new Map(), names = new Map(), errors = [], gaps = [], cache = new Map();
  const lines = text.split("\n"), rows = [];
  lines.forEach((l, i) => {
    const s = l.replace(/^\s*#.*$|\s#(\s.*)?$/, "").trimEnd();      // (# and a space: a comment; #ff0000 a colour)
    if (!s.trim()) return;
    if (/^\s/.test(s) && rows.length) rows[rows.length - 1].text += "\n    " + s.trim();   // (its lines kept: the viewer shows the definition as written)
    else rows.push({ text: s, line: i + 1 });
  });
  const colours = new Set();                                      // (the colour lines first: the definitions name them)
  for (const r of rows) { const c = COLOR_LINE.exec(r.text.trim()); if (!c) continue; r.colour = true;
    if (colours.has(c[1])) errors.push({ line: r.line, code: c[1], msg: "a colour named twice (the last counts)" });
    colours.add(c[1]); COLORS[c[1].toLowerCase()] = c[2].toLowerCase(); }
  for (const r of rows) {
    if (r.colour) continue;
    const m = /^\s*([\w.-]+)(?:\s+([^:\n]*?))?\s*:\s*([\s\S]*)$/.exec(r.text);
    if (!m) { errors.push({ line: r.line, msg: "not `CODE Name: definition`" }); continue; }
    if (defs.has(m[1]) || src.has(m[1])) errors.push({ line: r.line, code: m[1], msg: "defined twice (the last counts)" });
    if (m[2]) names.set(m[1], m[2]);
    src.set(m[1], m[3]);
    if (m[3] === "-") { gaps.push(m[1]); continue; }                // (`-`: no flag shown, e.g. a gap in a state's history)
    if (m[3].length > MAX_DEF) errors.push({ line: r.line, code: m[1], msg: `${m[3].length} characters: more than ${MAX_DEF} (simplify it, or build it of parts)` });
    try { defs.set(m[1], parse(m[3])); } catch (e) { errors.push({ line: r.line, code: m[1], msg: e.message }); }
  }
  const lib = {
    codes: [...defs.keys()], gaps, errors, names,
    def: (code) => defs.get(code),
    source: (code) => src.get(code),
    has: (code) => defs.has(code),
    ratio: (code) => { const d = get(code); return d.ratio; },
    shape: (code) => get(code).shape,
    motif: (code) => !!get(code).motif,                           // (charges alone: drawn on nothing)
    svg: (code, opts = {}) => render(get(code), opts),
    draw: (ctx, code, x, y, w, h, opts = {}) => paint(ctx, get(code), x, y, w, h, opts),
    image(code, height, opts = {}) {                                // a canvas of it, for drawImage (kept by code and size)
      const key = `${code}|${height}|${opts.outline}`;
      if (cache.has(key)) return cache.get(key);
      const d = get(code), dpr = opts.dpr || (typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
      const cv = document.createElement("canvas"), w = height / d.ratio;
      cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(height * dpr);
      const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr); paint(ctx, d, 0, 0, w, height, opts);
      cv.cssWidth = w; cv.cssHeight = height;
      cache.set(key, cv); return cv;
    },
  };
  function get(code) {
    if (typeof code !== "string") return code;
    const d = defs.get(code); if (!d) throw new FlagError(`no flag "${code}"`); return d;
  }
  function render(d, opts) { const W = UNIT / d.ratio; return toSvg([...compile(d, lib, 0, 0, W, UNIT), ...frame(d, opts)], W, UNIT, opts); }
  function paint(ctx, d, x, y, w, h, opts) {
    if (w == null) w = h / d.ratio; if (h == null) h = w * d.ratio;
    ctx.save(); ctx.translate(x, y); ctx.scale(w / (UNIT / d.ratio), h / UNIT);
    toCanvas(ctx, [...compile(d, lib, 0, 0, UNIT / d.ratio, UNIT), ...frame(d, opts)]);
    ctx.restore();
  }
  lib.render = render; lib.paint = paint;
  return lib;
}

// one definition alone (it may name others of `lib`)
const Flags = {
  COLORS, FlagError, parse, library, isArms: (shape) => ARMS.has(shape),
  FILES: ["colors", "components", "crowns", "countries", "dependencies", "states", "unions", "arms"],
  CROWN_WORDS, LION_WORDS, EAGLE_WORDS,                            // (the crown language: [word, sample, what it does])   // (data/flags/NAME.txt, joined in this order)
  charges: Object.keys(CHARGES), divisions: [...DIVISIONS],
  svg: (text, opts = {}, lib = library()) => lib.render(parse(text), opts),
  draw: (ctx, text, x, y, w, h, opts = {}, lib = library()) => lib.paint(ctx, parse(text), x, y, w, h, opts),
};
root.Flags = Flags;
if (typeof module === "object" && module.exports) module.exports = Flags;
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);   // (globalThis: imported as a module in node -- the trainer's checks)
