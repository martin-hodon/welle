// THE RULES OF THE IRREGULAR VERBS (data/rules/de/irregular-verbs.txt, above its "=====" line) -- what a group's
// verbs are expected to do, so the list marks only what they do OTHERWISE (2026-12-18, the user's: "this way we only
// highlight exceptional instead of expected irregularities"):
//
//   X: aeiouäöü                     the vowels: a verb's X is the last run of them in its stem (bleib|en: ei)
//   regular (-t):                   the forms of a regular verb, one a line in the order of the forms, each from the
//   - *X_en -> *X_t                 infinitive's parts: * what comes before X, _ the consonants after it, then the
//   ...                             ending (-en); "ge" before * where the form has it
//   irregular:                      the same for an irregular verb; a form's (e -> i, a -> ä, au -> äu) the changes of
//   - *X_en -> *X_t (e -> i, ...)   X it may make (an X matched whole: "e -> i" says nothing of ie); with
//                                   consonants after X (eh -> ieh) those too: the start of _, the rest of it kept
//
// A GROUP's name says what its verbs do to X: "e -> a -> o" -- the infinitive's X (any where it is "X"), the past's,
// the participle's ("X": the infinitive's own); "i[n_] -> a -> u" the consonants after it too (_ in the brackets: any
// consonants); "ei_ -> i__ -> i__" a single consonant after it doubled (griff); "(-t)" its verbs' endings the regular ones. A group without arrows (modal (-t), other) keeps X.
//
//   verbRules(text)                         -> the rules | null (no "=====")
//   verbMarks(rules, group, word, forms)    -> { word: segs | null, forms: [segs] } -- segs: [[text, odd], ...], the
//                                              odd ones: what differs from the group's rules (the vowels, the
//                                              consonants after them, the ending: each on its own)

export function verbRules(text) {
  const at = text.split("\n").findIndex((l) => /^=====/.test(l.trim()));
  if (at < 0) return null;
  const R = { vowels: "aeiouäöü", regular: [], irregular: [] };
  let block = null;
  for (const raw of text.split("\n").slice(0, at)) {
    const l = raw.replace(/#.*/, "").trim();
    if (!l) { block = null; continue; }
    const v = l.match(/^X:\s*(\S+)$/);
    if (v) { R.vowels = v[1]; continue; }
    if (/:$/.test(l)) { block = /\(-t\)/.test(l) ? R.regular : R.irregular; continue; }
    const m = block && l.match(/^-\s*\S+\s*->\s*(\S*?)\*X_(\S*)\s*(?:\((.*)\))?$/);
    if (!m) continue;
    const mods = new Map((m[3] ?? "").split(",").map((x) => x.split("->").map((y) => y.trim())).filter((x) => x.length === 2 && x[0]));
    block.push({ pre: m[1], end: m[2], mods });
  }
  return R;
}

// a group's name -> { t, x: { v, cons } | null, past, part, dbl: [past's, participle's] } (past, part null: as the
// infinitive's). (2026-12-18, the user's: "ei_ -> i__ -> i__ ... it doubles consonant part -- triggers only if there is
// single consonant and sharf s does not count as single") "_" the consonants after X as they are, "__" doubled where
// they are one letter (greifen griff; not gleichen glich, nor reißen riss: ß is ss)
function groupOf(name) {
  const t = /\(-t\)/.test(name), parts = name.replace(/\(-t\)/, "").split(/->|→/).map((x) => x.trim());   // (lists.js keeps it with → )
  if (parts.length !== 3) return { t, x: null, past: null, part: null, dbl: [false, false] };
  const dbl = parts.map((x) => /__$/.test(x)), bare = parts.map((x) => x.replace(/_+$/, ""));
  const m = bare[0].match(/^([^[\]]*)(?:\[([^\]]*)\])?$/) ?? [];
  const v = m[1] && m[1] !== "X" ? m[1] : null, cons = m[2] ?? null;
  const own = (x) => (x === "X" ? null : x);
  return { t, x: v || cons ? { v, cons } : null, past: own(bare[1]), part: own(bare[2]), dbl: dbl.slice(1) };
}

// (the u of qu is no vowel: quellen's X is e -- read with qu as one letter, \x01, given back in the parts)
const QU = (w) => w.replace(/qu/g, "q\x01"), UQ = (w) => w.replace(/\x01/g, "u");
// a word's parts: [*, X, _, ending] | null
function split(R, w) {
  const V = `[${R.vowels}]`, end = /en$/.test(w) ? "en" : /n$/.test(w) ? "n" : "";
  const m = QU(w.slice(0, w.length - end.length)).match(new RegExp(`^(.*?)(${V}+)([^${R.vowels}]*)$`));
  return m ? [UQ(m[1]), m[2], UQ(m[3]), end] : null;
}

// the ways an ending may be written: -t also -et (bittet) and none after a t (hält, tritt); -te also -ete; -en also -n (geschrien)
const VARIANTS = (end, cons) => end === "t" ? ["t", "et", ...(/t$/.test(cons) ? [""] : [])] : end === "te" ? ["te", "ete"] : end === "en" ? ["en", ...(cons ? [] : ["n"])] : [end];
const OTHERS = ["ete", "te", "et", "en", "st", "t", "n", "e", ""];

// (2026-12-18, the user's: "ß = ss (dont consider that as difference)" -- compared with ß as ss: aß, riss, ließ)
const SS = (x) => x.replace(/ß/g, "ss");
// is h the form's * -- the infinitive's (kam: k), with ge (gekommen), ge after a separable prefix (ausgeschieden), or
// the prefix gone to the end (scheidet aus: sch + aus)?
function starOk(star, h, rest, pre) {
  const S = SS(star), H = SS(h), moved = SS(rest.join(""));
  if (H === S || (moved && moved + H === S)) return true;
  if (!pre) return false;
  for (let k = 0; k <= S.length; k++) if (S.slice(0, k) + pre + S.slice(k) === H) return true;
  return false;
}
// a form against what is expected of it: [[text, odd], ...] -- its * not the infinitive's: the whole word odd
// (2026-12-18, the user's: "where * part (prefix) doesnt match mark whole word")
function markForm(R, [star, , cons], f, want, end, pre) {
  const [word, ...rest] = f.trim().split(" "), V = `[${R.vowels}]`;
  const ok = VARIANTS(end, cons);
  let best = null;
  for (const e of [...ok, ...OTHERS.filter((x) => !ok.includes(x))]) {
    if (!word.endsWith(e) || word.length === e.length) continue;
    const m = QU(word.slice(0, word.length - e.length)).match(new RegExp(`^(.*?)(${V}+)([^${R.vowels}]*)$`));
    if (!m) continue;
    const [h, v, c] = [UQ(m[1]), m[2], UQ(m[3])];
    const vc = want.map((w) => [w.v === v, SS(c) === SS(w.c)]).reduce((a, b) => (b[0] + b[1] > a[0] + a[1] ? b : a));
    const head = starOk(star, h, rest, pre), good = [...vc, ok.includes(e)];
    const score = (head ? 4 : 0) + good.filter(Boolean).length;
    if (!best || score > best.score) best = { score, head, segs: [[h, false], [v, !good[0]], [c, !good[1]], [e, !good[2]]] };
  }
  let segs = best?.head ? best.segs : [[word, true]];
  // (what is odd by being missing -- kann: no -t; gegeben's h -- marked on the letters beside it)
  if (best?.head) for (const k of [2, 3]) if (segs[k][1] && !segs[k][0]) { const n = k === 3 ? (segs[2][0] ? 2 : 1) : segs[3][0] ? 3 : 1; segs[n][1] = true; }
  if (rest.length) segs = [...segs, [" " + rest.join(" "), false]];
  return segs.filter(([s]) => s);
}

// what a form's X and _ may be: as they are, or as a change of the form's rule makes them -- "a -> ä" on X whole (not
// on ie, ei); "eh -> ieh" (2026-12-18, the user's: "careful it shouldnt match ieh") on X whole with _ starting h, the
// consonants after it kept (stiehlt: X e, _ hl) -> [{ v, c }]
function expected(R, pat, v, cons) {
  const out = [{ v, c: cons }], vow = new RegExp(`^[${R.vowels}]+`);
  for (const [a, b] of pat.mods) {
    const av = a.match(vow)?.[0] ?? "", ac = a.slice(av.length), bv = b.match(vow)?.[0] ?? "", bc = b.slice(bv.length);
    if (av === v && cons.startsWith(ac)) out.push({ v: bv, c: bc + cons.slice(ac.length) });
  }
  return out;
}

export function verbMarks(R, group, word, forms) {
  if (!R) return null;
  const w = word.replace(/^sich /, ""), p = split(R, w);
  if (!p) return null;
  const g = groupOf(group ?? ""), pats = g.t ? R.regular : R.irregular, [star, X, cons, end] = p;
  // (the infinitive: its X, and the consonants after it, as the group's name has them)
  let wordSegs = null;
  if (g.x) {
    const badV = !!g.x.v && g.x.v !== X;
    const badC = g.x.cons != null && !new RegExp(`^${g.x.cons.replace(/_/g, `[^${R.vowels}]+`)}$`).test(cons);
    if (badV || badC) wordSegs = [[star, false], [X, badV], [cons, badC], [end, false]].filter(([s]) => s);
  }
  const out = forms.map((f, i) => {
    const pat = pats[i];
    if (!pat) return [[f, false]];
    const v = i === 1 ? g.past ?? X : i === 2 ? g.part ?? X : X;
    const c = i && g.dbl[i - 1] && SS(cons).length === 1 ? cons + cons : cons;   // (i__: one consonant doubled)
    return markForm(R, [star, X, c, end], f, expected(R, pat, v, c), pat.end, pat.pre);
  });
  return { word: wordSegs, forms: out };
}
