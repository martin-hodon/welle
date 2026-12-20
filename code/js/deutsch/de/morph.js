// MORPHOLOGY: a word's forms, spelled and spoken -- the tables and rules of data/rules/de/ (morphology.txt and a file a part of speech: MORPHOLOGY_FILES) applied to the
// dictionary's entries (data.js). Every form is { w, ipa }: the spelling and the IPA (what speak.js says).
//
//   await loadMorphology("data/rules/de/")
//   noun(entry, "dat", "pl")              -> den Kindern's noun: { w: "Kindern", ipa: "ˈkɪndɐn" }
//   det("def", "dat", "pl")               -> { w: "den", ipa: "deːn", decl: "weak" }
//   adj(entry, "weak", "dat", "pl")       -> { w: "kleinen", ... }
//   finite(entry, "present", "3sg")       -> { w: "spricht", ipa, prefix }   (prefix: a separable verb's, or null)
//   participle(entry), infinitive(entry), imperative(entry, "2sg"), pron("3sg.f", "dat"), relpron("m", "acc")
//
// cases nom acc dat gen; genders m f n, and pl for the plural; persons 1sg 2sg 3sg 1pl 2pl 3pl
const CASE = { nom: 0, acc: 1, dat: 2, gen: 3 }, GENDER = { m: 0, f: 1, n: 2, pl: 3 };
const PERSON = { "1sg": 0, "2sg": 1, "3sg": 2, "1pl": 3, "2pl": 4, "3pl": 5 };
let M = null;

// (the file's GROUPS read as the keys they stand for: `NAME:` in capitals and its lines up to an empty line, `key =
//  value` -- name.key = value; in a rule group `RULE.KIND:`, `pattern = ...` -- rule.KIND pattern = ..., `*` the
//  standard; `->` as `>`)
export function flatMorphology(text) {
  let group = null;
  return text.split("\n").map((line) => {
    const s = line.trim();
    if (!s) { group = null; return line; }   // (an empty line ends a group)
    if (s.startsWith("#")) return line;
    const head = s.match(/^([A-Z][A-Z0-9.-]*):$/);
    if (head) { group = head[1].toLowerCase(); return ""; }
    if (!group || !s.includes(" = ")) return s;   // (a line of its own; not a form's -- adjectives.txt's order: a kind a line)
    const at = s.indexOf(" = "), key = s.slice(0, at).trim(), value = s.slice(at + 3).replace(/(^|\s)->(\s|$)/g, "$1>$2");
    return group.startsWith("rule.") ? `${group}${key === "*" ? "" : " " + key} = ${value}` : `${group}.${key} = ${value}`;
  }).join("\n");
}

// THE FILES of the forms, in data/rules/de/: the notation and what every part of speech shares first, then each part
// of speech's own (one text: a group's name is the same in any of them)
export const MORPHOLOGY_FILES = ["morphology", "articles", "pronouns", "adjectives", "nouns", "verbs", "prepositions"];
export async function loadMorphology(dir) {
  const texts = await Promise.all(MORPHOLOGY_FILES.map(async (f) => { const r = await fetch(`${dir}${f}.txt`); if (!r.ok) throw new Error(`${dir}${f}.txt: ${r.status}`); return r.text(); }));
  const text = flatMorphology(texts.join("\n\n"));
  M = {};
  for (const line of text.split("\n")) {
    const s = line.trim();
    if (!s || s.startsWith("#")) continue;
    const at = s.indexOf(" = ");
    if (at > 0) M[s.slice(0, at)] = s.slice(at + 3);
  }
  readRules(text.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")));
  readUmlaut();
  return M;
}

// ---- RULES: a form made by replacing a word's end (morphology.txt: group.*, pattern.*, rule.KIND *pattern /sound/ =
// -cut > -ending | ... -- as flatMorphology gives them; the file writes `->` under a group `RULE.KIND:`). The exceptions of a kind in their order, then its standard (no pattern): the first that fits
// the word -- its pattern (a regular expression with {group} and {pattern}), its /sound/, its cut -- and does not say
// `.` for the person, wins.
let RULES = {}, GROUPS = {}, PATTERN = () => null, supEst = null, UNITS = [], NAMED = {}, JOINS = [];   // (PATTERN(name): a named pattern's test of a word's end)
// A WORD IN UNITS: split from its start, each unit of several letters a group has (sch, ch, ie, ei, au, üh) taken
// whole, the longest first, else a letter -- knien k·n·ie·n, schreien sch·r·ei·e·n, früh f·r·üh. A pattern is matched
// against these: its letters are units too (ien: ie·n -- knien, not schreien), a {group} one unit of its members
const unitsOf = (w) => { const out = []; for (let i = 0; i < w.length;) { const x = UNITS.find((u) => w.startsWith(u, i)) ?? w[i]; out.push(x); i += x.length; } return out; };
const spelled = (w) => unitsOf(w).map((x) => "·" + x).join("");   // (·k·n·ie·n: what a pattern's expression reads)
const soundOf = (x) => M["ipa.-" + x] ?? M["ipa." + x] ?? x.replace(/e/g, "ə").replace(/r/g, "ʁ");   // (an ending's IPA: its own, else its letters)
function readRules(lines) {
  const patterns = {};
  RULES = {}; GROUPS = {}; JOINS = [];
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const unit = (alts) => `·(?:${alts})(?=·|$)`;
  // (a pattern as an expression over the units: {group} one of its members, [lru] one of those letters, ( | ) as
  //  written, the letters between them split into units as a word is)
  const expand = (p) => p.split(/(\{[\w-]+\}|\[[^\]]*\]|[()|])/).map((x) => {
    if (!x) return "";
    const g = x.match(/^\{([\w-]+)\}$/);
    if (g && GROUPS[g[1]]) return unit([...GROUPS[g[1]]].sort((a, b) => b.length - a.length).map(esc).join("|"));
    if (g && patterns[g[1]]) return `(?:${expand(patterns[g[1]])})`;
    if (g) throw new Error(`morphology: no group or pattern {${g[1]}}`);
    if (/^\[.*\]$/.test(x)) return unit(x);
    if (/^[()|]$/.test(x)) return x === "(" ? "(?:" : x;
    return unitsOf(x).map((u) => unit(esc(u))).join("");
  }).join("");
  // a group: members (letters, units of several letters, other groups' members: {s-sound} sch), with other groups and
  // [letters] taken away ({consonant} - {liquid} - [hj])
  const members = (part) => (/^\[(.*)\]$/.test(part) ? [...part.slice(1, -1)] : part.split(/\s+/).flatMap((x) => {
    const g = x.match(/^\{([\w-]+)\}$/);
    if (g && !GROUPS[g[1]]) throw new Error(`morphology: no group {${g[1]}}`);
    return g ? [...GROUPS[g[1]]] : [x];
  }));
  const letters = (v) => v.split(/\s+-\s+/).map((part) => new Set(members(part.trim()))).reduce((a, b) => new Set([...a].filter((x) => !b.has(x))));
  // (an ending is written as one, -st; `-` alone: none, `.`: the next rule's)
  const ending = (c, line) => {
    const x = c.trim();
    if (x !== "-" && x !== "." && !x.startsWith("-")) throw new Error(`morphology: an ending "${x}" not written -${x} in "${line}"`);
    return piece(x === "-" || x === "." ? x : x.slice(1));
  };
  const piece = (c) => { const m = c.trim().match(/^(\S+)(?: \[([^\]]*)\])?$/); return !m || m[1] === "-" ? { w: "", ipa: "" } : m[1] === "." ? { next: true } : { w: m[1], ipa: m[2] ?? soundOf(m[1]) }; };
  for (const line of lines) {
    let m = line.match(/^group\.([\w-]+) = (.+)$/);
    if (m) { GROUPS[m[1]] = letters(m[2].trim()); UNITS = [...new Set(Object.values(GROUPS).flatMap((g) => [...g]).filter((x) => x.length > 1))].sort((a, b) => b.length - a.length); continue; }
    if ((m = line.match(/^pattern\.([\w-]+) = (.+)$/))) { patterns[m[1]] = m[2].trim(); continue; }
    if ((m = line.match(/^join\.(.+?) = (.+)$/))) { JOINS.push(readJoin(m[1].trim(), m[2].trim(), line, expand)); continue; }
    if (!(m = line.match(/^rule\.([\w-]+)(.*?) = (.*)$/))) continue;
    const head = m[2].trim(), sound = head.match(/\/([^/]*)\/$/), pattern = head.replace(/\/[^/]*\/$/, "").trim();
    const body = m[3].match(/^(umlaut\s+)?(stem\s+)?(?:-(\S+(?: \[[^\]]*\])?)\s*)?>\s*(.*)$/);
    if (!body) throw new Error(`morphology: cannot read "${line}"`);
    // (a pattern `*ien`: a word ending so; without its * the word itself; the standard `*` alone, every word)
    const whole = pattern && !pattern.startsWith("*");
    const bare = (c) => c.trim().replace(/ \[[^\]]*\]$/, "");   // (as written, without its IPA: for the rules' tables)
    const text = { head: pattern || "*", sound: sound ? sound[1] : "", cut: (body[1] ? "umlaut " : "") + (body[2] ? "stem " : "") + (body[3] ? "-" + bare(body[3]) : ""), ends: body[4].split("|").map(bare) };
    (RULES[m[1]] ??= []).push({ text, re: new RegExp((whole ? "^" : "") + expand(pattern.replace(/^\*/, "")) + "$"), sound: sound ? new RegExp(sound[1] + "$") : null, standard: !pattern && !sound,
      umlaut: !!body[1], fromStem: !!body[2], cut: body[3] ? piece(body[3]) : { w: "", ipa: "" }, ends: body[4].split("|").map((c) => ending(c, line)) });
  }
  for (const k in RULES) RULES[k].sort((a, b) => a.standard - b.standard);   // (the standard last, wherever it is written)
  supEst = null; NAMED = { ...Object.fromEntries(Object.entries(GROUPS).map(([k, v]) => [k, [...v].join(" ")])), ...patterns };
  PATTERN = (name) => { if (!patterns[name]) return null; const re = new RegExp(`(?:${expand(patterns[name])})$`); return { test: (w) => re.test(spelled(w)) }; };
}
// A JOIN (verbs.txt JOIN:): `*stem|cut + -ending = *stem + -ending [ipa] in KIND ...` -- the stem's pattern as a
// rule's (its literal end replaced when the right side writes another), the cut the infinitive lost (|n), the ending's
// literal start, then one of [letters], then `*` the rest; on the right `*` all after that literal start
function readJoin(left, right, line, expand) {
  const l = left.match(/^\*(.*?)(?:\|(\w+))? \+ -([^[*\s]*)(\[[^\]]*\])?(\*)?$/);
  const r = right.match(/^\*(\S*) \+ -([^[*\s]*)(\*)?(?: \[([^\]]*)\])?(?:\s+in\s+(.+))?$/);
  if (!l || !r) throw new Error(`morphology: cannot read the join "${line}"`);
  if (!r[1]) r[1] = l[1];   // (`*` alone: the stem as it is)
  if (r[1] !== l[1] && !/^[a-zäöüß]*$/.test(l[1])) throw new Error(`morphology: a join changes a stem only where it writes its letters: "${line}"`);
  return { text: { stem: "*" + l[1] + (l[2] ? "|" + l[2] : ""), end: "-" + l[3] + (l[4] ?? "") + (l[5] ?? ""), to: right.replace(/\s+in\s+.*$/, ""), kinds: r[5]?.trim() ?? "" },
    re: new RegExp(expand(l[1]) + "$"), cut: l[2] ?? null, from: l[1], lit: l[3], cls: l[4] ? new RegExp("^" + l[4]) : null, rest: !!l[5],
    toStem: r[1], toLit: r[2], toRest: !!r[3], toIPA: r[4] ?? null, kinds: r[5] ? new Set(r[5].trim().split(/\s+/)) : null };
}
// the join's test of a stem (the cut its infinitive lost) and an ending: what is after its literal start, or null
function joinFits(j, kind, stem, cut, end) {
  if (j.kinds && !j.kinds.has(kind)) return null;
  if (j.cut !== null && j.cut !== cut) return null;
  if (!j.re.test(spelled(stem.w)) || !end.w.startsWith(j.lit)) return null;
  const after = end.w.slice(j.lit.length);
  if (j.cls ? !j.cls.test(after) || (!j.rest && after.length !== 1) : !j.rest && after) return null;
  return after;
}
// A VERB'S FORM by its rule: the stem (from the infinitive's when the rule says `stem`), the umlaut, the ending, the
// joins in their order -> { stem, end, cut, changed, joins: [the joins' indexes] }
function verbMake(kind, word, i) {
  const r = (RULES[kind] ?? []).find((x) => x.re.test(spelled(word.w)) && (!x.sound || x.sound.test(word.ipa)) && word.w.endsWith(x.cut.w));
  if (!r) return null;
  let stem = word, cut = "", changed = false;
  let cutPiece = null;
  if (r.fromStem) { const s = byRule("stem", word); if (!s) return null; stem = s.plain; cut = s.cut.w; cutPiece = s.cut; changed = true; }
  if (r.umlaut) { const w = umlautWord(stem.w); if (w && w !== stem.w) { stem = { w, ipa: umlautIPA(stem.ipa) ?? stem.ipa }; changed = true; } }
  if (r.cut.w) { stem = { w: stem.w.slice(0, -r.cut.w.length), ipa: stem.ipa.endsWith(r.cut.ipa) ? stem.ipa.slice(0, -r.cut.ipa.length) : stem.ipa }; changed = true; }
  let end = r.ends[Math.min(i, r.ends.length - 1)];
  const joins = [];
  JOINS.forEach((j, k) => {
    const after = joinFits(j, kind, stem, cut, end);
    if (after === null) return;
    joins.push(k);
    if (j.toStem !== j.from) {
      const a = soundOf(j.from), b = soundOf(j.toStem);
      stem = { w: stem.w.slice(0, stem.w.length - j.from.length) + j.toStem, ipa: stem.ipa.endsWith(a) ? stem.ipa.slice(0, stem.ipa.length - a.length) + b : stem.ipa };
      changed = true;
    }
    const w = j.toLit + (j.toRest ? after : "");
    end = { w, ipa: j.toIPA ?? (w ? soundOf(w) : "") };
  });
  // (what the cut and the ending share stays as the infinitive says it: lotsen -> lotse [ˈloːtsə], wir nerven
  //  [ˈnɛʁfən] -- the stem's sound not made again before a vowel)
  if (cutPiece && !joins.some((k) => JOINS[k].toStem !== JOINS[k].from)) {
    let k = 0;
    while (k < cut.length && k < end.w.length && cut[k] === end.w[k]) k++;
    const restIPA = soundOf(cut.slice(k)), whole = sayable(word.ipa);
    if (k && whole.endsWith(restIPA) && end.ipa.startsWith(soundOf(end.w.slice(0, k)))) {
      stem = { w: stem.w + cut.slice(0, k), ipa: whole.slice(0, whole.length - restIPA.length) };
      end = { w: end.w.slice(k), ipa: end.ipa.slice(soundOf(end.w.slice(0, k)).length) };
    }
  }
  return { stem, end, cut, changed, joins };
}
// the stem of a verb (the infinitive without its -en or -n): halt, knie, sammel
const stemOf = (word) => byRule("stem", word)?.plain ?? word;

// (a syllabic n, l, m the dictionary writes -- bilden [ˈbɪldn̩] -- as ə and it, so that a cut -en [ən] takes it)
const sayable = (ipa) => ipa.replace(/([lʁ])n\u0329$/, "ə$1n").replace(/([nlm])\u0329/g, "ə$1");   // (pökeln [ˈpøːkln̩]: -keln)

// the rule of a kind for a word ({ w, ipa }): the stem its cut leaves and the ending for person i (or the only one)
function byRule(kind, word, i = 0) {
  if (kind === "stem") word = { w: word.w, ipa: sayable(word.ipa) };
  const units = spelled(word.w);
  const fits = (x) => x.re.test(units) && (!x.sound || x.sound.test(word.ipa)) && word.w.endsWith(x.cut.w);
  const r = (RULES[kind] ?? []).find((x) => fits(x) && !x.ends[Math.min(i, x.ends.length - 1)].next);   // (`.`: the next that fits)
  if (!r) return null;
  if (r.umlaut) word = { w: umlautWord(word.w) ?? word.w, ipa: umlautIPA(word.ipa) ?? word.ipa };   // (kam -> käm; ging stays)
  let cut = r.cut, end = r.ends[Math.min(i, r.ends.length - 1)];
  const plain = { w: word.w.slice(0, word.w.length - cut.w.length), ipa: word.ipa.endsWith(cut.ipa) ? word.ipa.slice(0, word.ipa.length - cut.ipa.length) : word.ipa };   // (the stem the cut leaves: halt)
  const ended = !!end.w;
  // (what the cut and the ending share stays on the stem: -eln > elst is -n > st -- sammelst, wechselst [ˈvɛksəlst])
  let k = 0;
  while (k < cut.w.length && k < end.w.length && cut.w[k] === end.w[k]) k++;
  const shared = soundOf(cut.w.slice(0, k));
  if (k && cut.ipa.startsWith(shared) && end.ipa.startsWith(shared)) {
    cut = { w: cut.w.slice(k), ipa: cut.ipa.slice(shared.length) };
    end = { w: end.w.slice(k), ipa: end.ipa.slice(shared.length) };
  }
  const ipa = word.ipa.endsWith(cut.ipa) ? word.ipa.slice(0, word.ipa.length - cut.ipa.length) : word.ipa;
  return { stem: { w: word.w.slice(0, word.w.length - cut.w.length), ipa }, end, cut, plain, ended };
}
const inGroup = (g, letter) => !!GROUPS[g]?.has(letter);

const cells = (key) => (M[key] ?? "").split("|").map((c) => c.trim());
const list = (key) => cells(key).filter(Boolean);
// a cell `form [ipa]`, or `form [ipa] / form [ipa]` (a stem and its form before a vowel); `-`: nothing
function cell(c) {
  if (!c || c === "-") return null;
  const [a, b] = c.split(" / ").map((x) => { const m = x.match(/^(\S+)(?: \[([^\]]*)\])?$/); return { w: m[1], ipa: m[2] ?? m[1] }; });
  return b ? { ...a, beforeVowel: b } : a;
}
const ending = (key, i) => { const e = cells(key)[i]; return e === "-" ? "" : e.replace(/^-/, ""); };   // (a table's cell -en: en; `-` none)
const endingIPA = (e) => M["ipa.-" + e] ?? M["ipa." + e] ?? e;
const suffixes = (key) => list(key).map((x) => x.replace(/^-/, ""));   // (a list of word ends, -ent | -ant: ent, ant)

// ---- sounds joined ---------------------------------------------------------------------------------------------------
const VOWEL = /^[əɐaeiouɛɔʊɪʏøœy]/;
const syllables = (ipa) => (ipa.replace(/aɪ|aʊ|ɔʏ|[aeiouɛɔʊɪʏøœyɐə]ː?/g, "V").match(/V/g) ?? []).length;
// THE STEM AND ITS ENDING, in sound: before a vowel, a final consonant spelled voiced is voiced again (Tag [taːk] ->
// Tage [taːɡə], Haus -> Häuser, König -> Könige) and a vocalised r comes back (unser [ˈʊnzɐ] -> unsere [ˈʊnzəʁə], ihr
// -> ihre [ˈiːʁə]); before a consonant, a voiced one is devoiced (leben -> lebt [leːpt], beruhigen -> beruhigt
// [-ɪçt]). A word grown past one syllable gets its stress mark on the stem.
export function joinIPA(stemW, stemIPA, end, e = endingIPA(end)) {
  if (!end) return stemIPA;
  let s = stemIPA;
  if (VOWEL.test(e)) {
    if (/ɐ$/.test(s)) s = /[ːaeiouɛɔʊɪʏøœy]ɐ$/.test(s) ? s.slice(0, -1) + "ʁ" : s.slice(0, -1) + "əʁ";
    else if (/[bdgsv]$/.test(stemW) && !/ss$/.test(stemW)) {
      const m = s.match(/(ç|[ptksf])$/);
      if (m) s = s.slice(0, -m[1].length) + { p: "b", t: "d", k: "ɡ", s: "z", f: "v", "ç": "ɡ" }[m[1]];
    }
  } else if (!/^[lʁ].*[əaeiouɛɔʊɪʏøœy]/.test(e)) s = devoiced(s);   // (not before l/r and a vowel: bündle [ˈbʏndlə], regle)
  return stressed(s + e);
}
// a consonant at the end, before a consonant or the word's end: voiceless (studieren -> studiert [-iːɐt]: an r after a
// vowel, vocalised)
const devoiced = (s) => s.replace(/ɪɡ$/, "ɪç").replace(/[bdɡzv]$/, (c) => ({ b: "p", d: "t", "ɡ": "k", z: "s", v: "f" })[c])
  .replace(/([ːaeiouɛɔʊɪʏøœy])ʁ$/, "$1ɐ");
const stressed = (ipa) => (syllables(ipa) < 2 ? ipa.replace(/ˈ/g, "") : ipa.includes("ˈ") ? ipa : "ˈ" + ipa);
// a stem as a word of its own (beug! [bɔʏk])
const asWord = (stem) => ({ w: stem.w, ipa: stressed(devoiced(stem.ipa)) });
const join = (stem, end) => ({ w: stem.w + end, ipa: joinIPA(stem.w, stem.ipa, end) });
const joinEnd = (stem, end) => ({ w: stem.w + end.w, ipa: joinIPA(stem.w, stem.ipa, end.w, end.ipa) });   // (an ending with its sound)
// a verb form by its rule: the stem and the ending -- no ending: the stem as a word (komm!, sprach, ich knie)
// (nothing cut and nothing put -- the dictionary's sprach -- the form as it is; cut and ending the same -- dachte --
//  the form as a word)
const verbForm = (kind, word, i) => { const x = verbMake(kind, word, i); return !x ? null : x.end.w ? joinEnd(x.stem, x.end) : x.changed ? asWord(x.stem) : word; };

// ---- nouns -----------------------------------------------------------------------------------------------------------
// THE PLURAL'S IPA, from the singular's (the dictionary writes only the singular's): its ending (-e, -en, -er...), the
// umlaut of one vowel of the stem (Haus -> Häuser, also in a compound), a Latin or Greek ending swapped (Museum ->
// Museen, Stadion -> Stadien). null when the plural is something else.
const PL_ENDINGS = new Set(["", "e", "en", "n", "er", "s", "nen", "se", "ten"]);
const SWAPS = [["um", /[ʊu]ː?m$/, "en", "ən"], ["us", /[ʊu]ː?s$/, "en", "ən"], ["um", /[ʊu]ː?m$/, "a", "a"], ["us", /[ʊu]ː?s$/, "i", "i"],
  ["a", /aː?$/, "en", "ən"], ["o", /oː?$/, "en", "ən"], ["is", /ɪs$/, "en", "ən"], ["on", /(oː|ɔ)n$/, "ien", "iən"], ["on", /(oː|ɔ)n$/, "en", "ən"]];
// the UMLAUT (morphology.txt umlaut, umlaut-ipa): of a letter (capitals too), of a sound
let UMLAUT = {}, UMLAUT_IPA = [];
function readUmlaut() {
  UMLAUT = {};
  for (const [a, b] of cells("umlaut").map((c) => c.split(/\s+/))) Object.assign(UMLAUT, { [a]: b, [a.toUpperCase()]: b.toUpperCase() });
  UMLAUT_IPA = cells("umlaut-ipa").map((c) => c.split(/\s+/));
}
function umlautIPA(ipa) {   // the stem's LAST vowel that can take an umlaut (a diphthong's whole: aʊ, not its ʊ)
  for (let k = ipa.length - 1; k >= 0; k--) for (const [from, to] of UMLAUT_IPA)
    if (ipa.startsWith(from, k) && !(from === "ʊ" && ipa[k - 1] === "a")) return ipa.slice(0, k) + to + ipa.slice(k + from.length);
  return null;
}
export function pluralIPA(e) {
  const sg = e.word, pl = e.plural.split("/")[0];
  if (!pl || pl === "-" || pl === "PL" || pl.includes(" ")) return null;
  if (pl === sg) return e.ipa;
  for (const [tail, re, plTail, plIPA] of SWAPS)
    if (sg.endsWith(tail) && pl === sg.slice(0, -tail.length) + plTail && re.test(e.ipa)) return e.ipa.replace(re, "") + plIPA;
  let stem = null, ipa = e.ipa;
  if (pl.startsWith(sg)) stem = sg;
  else for (let i = sg.length - 1; i >= 0 && !stem; i--) {
    if (!UMLAUT[sg[i]] || (sg[i] === "u" && sg[i - 1] === "a")) continue;   // (in au the a takes the umlaut)
    const cand = sg.slice(0, i) + UMLAUT[sg[i]] + sg.slice(i + 1);
    if (pl.startsWith(cand)) { stem = cand; ipa = umlautIPA(e.ipa); }
  }
  const end = stem && pl.slice(stem.length);
  if (!ipa || end === null || !PL_ENDINGS.has(end)) return null;
  const ss = end.startsWith("s") && ipa.endsWith("s");   // (Bus -> Busse: one s, and voiceless -- as after ss)
  return joinIPA(ss ? sg + "s" : sg, ipa, ss ? end.slice(1) : end);
}

// a masculine noun of the N-DECLENSION (der Junge, den Jungen, dem Jungen, des Jungen)
// (a compound declines as its last part: Stausee as See, Vorname as Name)
const endsAs = (word, key) => list(key).some((x) => word.toLowerCase().endsWith(x.toLowerCase()));
function isWeak(e) {
  if (e.article !== "der" || endsAs(e.word, "noun.mixed") || endsAs(e.word, "noun.not-weak")) return false;
  if (list("noun.weak-words").includes(e.word)) return true;
  const pl = e.plural.split("/")[0];
  return (pl === e.word + "n" || pl === e.word + "en") && suffixes("noun.weak-endings").some((x) => e.word.endsWith(x));
}

// an ADJECTIVAL noun: declined as an adjective (der Beteiligte, ein Beteiligter, die Beteiligten) -- one the dictionary
// writes with its plural as itself, ending in -e, a person's (der, der/die)
export const isAdjectival = (e) => e.word.endsWith("e") && e.plural === e.word && /^der(\/die)?$/.test(e.article ?? "");

// a noun's form; an adjectival noun's by the declension of its determiner (`decl`) and its gender (`g`)
export function noun(e, kase, num, decl = "strong", g = "m") {
  if (isAdjectival(e)) return adj(e, decl, kase, num === "pl" ? "pl" : g);
  if (num === "pl") {
    const w = e.plural === "PL" ? e.word : e.plural.split("/")[0], base = { w, ipa: e.plural === "PL" ? e.ipa : pluralIPA(e) ?? e.ipa };
    // (the dative plural's -n: after -e, -el, -er or a consonant -- not after -n, -s or another vowel: den USA, den Autos)
    return kase === "dat" && !/[ns]$/i.test(w) && !/[aiouyäöü]$/i.test(w) ? join(base, "n") : base;   // (den USA)
  }
  const base = { w: e.word, ipa: e.ipa };
  if (isWeak(e)) {   // its ending: the plural's (Nachbar -> Nachbarn, Mensch -> Menschen; der Herr, den Herrn)
    const pl = e.plural.split("/")[0], tail = e.word !== "Herr" && pl.startsWith(e.word) && pl.slice(e.word.length);
    return kase === "nom" ? base : join(base, tail || (/e$|r$/.test(e.word) ? "n" : "en"));
  }
  if (e.article === "der" && endsAs(e.word, "noun.mixed")) return kase === "nom" ? base : join(base, kase === "gen" ? "ns" : "n");   // (der Name, den Namen, des Namens)
  if (kase === "gen" && /^(der|das)$/.test(e.article ?? "")) {
    const es = !list("noun.gen-s-only").includes(e.word) && (suffixes("noun.gen-es-after").some((x) => e.word.endsWith(x)) || syllables(e.ipa) < 2);
    return join(base, es ? "es" : "s");
  }
  return base;
}

// ---- determiners -----------------------------------------------------------------------------------------------------
// def (der), indef (ein), kein, a possessive (its stem: mein, ihr...), a der-word (dies, jed, welch). `decl`: how the
// adjectives after it are declined
export function det(kind, kase, g, stemName) {
  const ci = CASE[kase], gi = GENDER[g];
  if (kind === "def") return { ...cell(cells("det.def." + kase)[gi]), decl: "weak" };
  if (kind === "der-word") {
    const stem = cell(M["derword." + stemName]);
    return { ...join(stem, ending("ending.der." + kase, gi)), decl: "weak" };
  }
  // ein, kein, possessives: a stem and the ein-endings (ein has no plural: none)
  const name = kind === "indef" ? "ein" : kind === "kein" ? "kein" : stemName;
  if (name === "ein" && g === "pl") return null;
  const stem = cell(M["einword." + name]), end = ending("ending.ein." + kase, gi);
  const before = end && VOWEL.test(endingIPA(end)) && stem.beforeVowel;
  return { w: (before ? stem.beforeVowel.w : stem.w) + end, ipa: before ? joinIPA(stem.beforeVowel.w, stem.beforeVowel.ipa, end) : joinIPA(stem.w, stem.ipa, end), decl: "mixed" };
}
// the possessive stem for a possessor (1sg, 3sg.f, formal...)
export const possessive = (who) => Object.fromEntries(cells("possessive").map((c) => c.split(" ")))[who];

// ---- adjectives ------------------------------------------------------------------------------------------------------
// an adjective's DEGREE stems: comparative (größer), superlative (größt -- am größten, der größte): the entry's
// comparison (größer/am größten) or the rule (schneller, am schnellsten; after -d, -t, -s, -z: am ältesten), spoken as
// the positive's sounds with the umlaut the spelling shows (größer [ˈɡʁøːsɐ]); the suppletive ones from adj.degree-ipa
const SUP_EST = () => (supEst ??= PATTERN("sup-est") ?? (() => { throw new Error("morphology: no pattern {sup-est}"); })());
export function degree(e, which) {
  const [cw, sw] = (e.comparison ?? "").split("/");
  const form = which === "comp" ? cw : sw?.replace(/^am /, "").replace(/en$/, "");   // (am größten -> größt)
  if (!form) {
    if (which === "comp") return join(adjStem(e, "er"), "er");
    return join({ w: e.word, ipa: e.ipa }, SUP_EST().test(e.word) ? "est" : "st");   // (am ältesten, am neuesten: adjectives.txt PATTERN sup-est)
  }
  const own = cells("adj.degree-ipa").map(cell).find((c) => c.w === form);
  if (own) return own;
  const stem = adjStem(e, "er"), um = umlautWord(e.word);
  for (const [w, ipa] of [[e.word, e.ipa], [stem.w, stem.ipa], [um, umlautIPA(e.ipa)]])
    if (w && ipa && form.startsWith(w)) return { w: form, ipa: joinIPA(w, ipa, form.slice(w.length)) };
  return { w: form, ipa: e.ipa };
}
const umlautWord = (w) => { for (let i = w.length - 1; i >= 0; i--) if (UMLAUT[w[i]] && !(w[i] === "u" && w[i - 1] === "a")) return w.slice(0, i) + UMLAUT[w[i]] + w.slice(i + 1); return null; };
// an adjective's stem before an ending: its own (adj.stem.hoch), or by rule.adj-stem (dunkel -> dunkl, leise -> leis)
function adjStem(e, end) {
  const special = M["adj.stem." + e.word] && cell(M["adj.stem." + e.word]);
  if (special) return special;
  const word = { w: e.word, ipa: e.ipa }, x = end ? byRule("adj-stem", word) : null;
  return !x ? word : { w: x.stem.w + x.end.w, ipa: x.stem.ipa + x.end.ipa };   // (a stem: its sounds as they are -- flexibl [flɛˈksiːbl])
}

// the adjective before a noun, declined; `deg` comp or sup (ein größeres Haus, der größte Baum)
export function adj(e, decl, kase, g, deg = null) {
  if (list("adj.invariant").includes(e.word)) return { w: e.word, ipa: e.ipa };
  const end = ending(`ending.adj.${decl}.${kase}`, GENDER[g]);
  if (deg) { const s = degree(e, deg); return s.w === "mehr" ? s : join(s, end); }   // (mehr: no ending)
  return join(adjStem(e, end), end);
}

// ---- pronouns --------------------------------------------------------------------------------------------------------
export const pron = (who, kase) => cell(cells("pron." + who)[CASE[kase]]);
export const reflexive = (who, kase) => cell(cells("reflexive." + (/^3|formal/.test(who) ? "3" : who))[kase === "dat" ? 1 : 0]);
export const relpron = (g, kase) => cell(cells((kase === "dat" || kase === "gen" ? "relative." : "det.def.") + kase)[GENDER[g]]);
export const wh = (kind, kase = "nom") => cell(cells("wh." + kind)[CASE[kase] ?? 0]);

// a preposition and a thing as its object, in one word (mit ihm -> damit; auf A -> darauf), or null (in A: none)
export function daWord(prep, kase) {
  const c = cells("da-word").find((x) => [prep, `${prep}.${kase}`].includes(x.split(":")[0].trim()));
  return c ? cell(c.split(":")[1].trim()) : null;
}

// ... the question's (womit, worauf): the da-word's form with wo
export function woWord(prep, kase) {
  const d = daWord(prep, kase);
  return d && { w: d.w.replace(/^da/, "wo"), ipa: d.ipa.replace(/^da/, "vo") };
}

// a preposition and the definite article it folds with (in dem -> im), or null
export function contraction(prep, article) {
  const c = cells("contraction").find((x) => x.split(":")[0].trim() === `${prep} ${article}`);
  return c ? cell(c.split(":")[1].trim()) : null;
}

// ---- verbs -----------------------------------------------------------------------------------------------------------
// a verb's PARTS: its separable prefix (an·rufen), whether it is reflexive (sich freuen) and its core (rufen) -- each
// spelled and spoken; the forms of the core: the rules (rule.present ...)
function parts(e) {
  const refl = e.word.startsWith("sich "), word = e.word.replace(/^sich /, ""), wordIPA = e.ipa.replace(/^zɪç /, "");
  let prefix = null, core = { w: word, ipa: wordIPA };
  if ((e.parts ?? "").includes("·")) {
    const pw = e.parts.replace(/^sich /, "").split("·")[0].replace(/\|/g, "");
    const known = list("verb.separable").map(cell).find((p) => p.w === pw);
    const bare = wordIPA.replace(/ˈ/g, "");
    if (known && bare.startsWith(known.ipa.replace(/ˈ/g, ""))) {
      prefix = known;
      const rest = bare.slice(known.ipa.replace(/ˈ/g, "").length), cw = word.slice(pw.length);
      // (the core's stress: on its first syllable, or past a never-stressed prefix -- be·wahren [bəˈvaːʁən])
      const un = list("verb.unstressed-prefix").map(cell).find((p) => cw.startsWith(p.w) && rest.startsWith(p.ipa));
      core = { w: cw, ipa: syllables(rest) < 2 ? rest : un ? un.ipa + "ˈ" + rest.slice(un.ipa.length) : "ˈ" + rest };
    }
  }
  return { refl, prefix, core, modal: list("verb.modal").includes(core.w) };
}
// an irregular form from the entry (its first word: `spricht an` -> spricht), with its IPA
function given(e, k) {
  if (!e.forms) return null;
  const w = e.forms.split("/")[k].split(" ")[0], ipa = (e.formsIpa ?? "").split("/")[k]?.split(" ")[0];
  return { w, ipa: ipa || w };
}

// the FINITE form: tense present, past, subj1 (Konjunktiv I: er sei, er komme) or subj2 (Konjunktiv II: hätte,
// wäre, könnte -- only the verbs with a paradigm for it; null for the rest, which take würde + infinitive)
export function finite(e, tense, person) {
  const p = parts(e), pi = PERSON[person];
  const paradigm = M[`paradigm.${p.core.w}.${tense}`];
  if (paradigm) return { ...cell(cells(`paradigm.${p.core.w}.${tense}`)[pi]), prefix: p.prefix, refl: p.refl };
  if (tense === "subj2") {   // (käme, fände, bräuchte, stünde: verb.subj2-own; null: würde + infinitive)
    const er = subj2Of(e, p);
    return er ? { ...persons(er, pi), prefix: apart(p.prefix), refl: p.refl } : null;
  }
  let form;
  if (tense === "present") form = present(e, p, pi);
  else if (tense === "subj1") form = verbForm("subj1", p.core, pi);
  else form = past(e, p, pi);
  return { ...form, prefix: apart(p.prefix), refl: p.refl };
}
// a separated prefix as it is written: two words where it is two prefixes (wiederher -> stellt es wieder her)
const apart = (pre) => {
  if (!pre || !list("verb.separable-apart").includes(pre.w)) return pre;
  const first = list("verb.separable").map(cell).find((x) => x.w !== pre.w && pre.w.startsWith(x.w));
  return first ? { ...pre, w: first.w + " " + pre.w.slice(first.w.length) } : pre;
};
// a PARTICIPLE before a noun, declined: I (lachend -> die lachenden Kinder), II (gekocht -> das gekochte Ei), zu + I
// (das zu lesende Buch, die anzurufende Frau) -- tokens
export function participleAdj(e, kind, decl, kase, g) {
  const end = ending(`ending.adj.${decl}.${kase}`, GENDER[g]), inf = infinitive(e), p = parts(e);
  const one = { w: inf.w + "d", ipa: inf.ipa + "t" };   // (Partizip I: the infinitive and -d)
  if (kind === "II") { const pt = participle(e); return [join(pt, end)]; }
  if (kind === "I") return [join(one, end)];
  if (p.prefix) { const z = zuInfinitive(e)[0]; return [join({ w: z.w + "d", ipa: z.ipa + "t" }, end)]; }   // (anzurufende)
  return [{ w: "zu", ipa: M["ipa.zu"] ?? "tsu" }, join(one, end)];
}
// an ORDINAL declined (der dritte, am dritten): its stem from `ordinal`, by number 1-12 or 20
export function ordinal(n, decl, kase, g) {
  const stems = cells("ordinal").map(cell), stem = stems[n <= 12 ? n - 1 : 12];
  return join(stem, ending(`ending.adj.${decl}.${kase}`, GENDER[g]));
}
// the passive's participle of werden: worden
export const passiveParticiple = () => cell(M["verb.passive-participle"]);

// the present by rule.present -- but a STEM CHANGE the dictionary gives (er spricht): du and er from it
function present(e, p, pi) {
  const third = given(e, 0), regular3 = verbForm("present", p.core, 2), stem = stemOf(p.core);
  if (third && third.w !== regular3.w && (pi === 1 || pi === 2)) {
    if (pi === 2) return third;
    const s = inGroup("s-sound", third.w.replace(/t$/, "").slice(-1));
    // (er spricht -> du sprichst; but a stem in -t keeps it: er hält -> du hältst, er rät -> du rätst)
    const base = third.w.endsWith("t") && !/tt$/.test(third.w) && !stem.w.endsWith("t") ? { w: third.w.slice(0, -1), ipa: third.ipa.replace(/t$/, "") } : third;
    return s && base !== third ? third : join(base, "st");
  }
  return verbForm("present", p.core, pi);
}

// the past: its er-form -- weak by rule.past (sagte), strong (sprach) and mixed (brachte) the dictionary's -- and every
// person from it (rule.past-persons: du sprachst, wir brachten); the Konjunktiv II so from its own er-form (käme)
function past(e, p, pi) {
  return persons(given(e, 1) ?? verbForm("past", p.core, 0), pi);
}
const persons = (er, pi) => (er ? verbForm("past-persons", er, pi) : null);
// THE VERBS WITH A KONJUNKTIV II OF THEIR OWN (verb.subj2-own: `stehen (stünde [ˈʃtʏndə])` -- its own er-form where
// written) -> Map name -> { w, ipa } | null; a verb's er-form: its own, else its past (the dictionary's, or the weak:
// brauchte) with the umlaut by rule.subj2 -- käme, bräuchte; null for a verb not in the list
export const subj2Own = () => new Map(list("verb.subj2-own").map((x) => { const m = x.match(/^(\S+)(?:\s*\((.+)\))?$/); return [m[1], m[2] ? cell(m[2].trim()) : null]; }));
function subj2Of(e, p) {
  const own = subj2Own();
  if (!own.has(p.core.w)) return null;
  if (own.get(p.core.w)) return own.get(p.core.w);
  const past = given(e, 1) ?? (e.forms ? null : verbForm("past", p.core, 0));
  return past ? verbForm("subj2", past, 0) : null;
}
// what the rules would make of a verb of its own (paradigm.*) for a person -- the present and Konjunktiv I from its
// infinitive, the past and Konjunktiv II from its er-form -- to see which of its forms are really its own
export function regularForm(verb, tense, person) {
  const pi = PERSON[person], v = { w: verb, ipa: "" };
  if (tense === "present" || tense === "subj1") return verbForm(tense, v, pi)?.w ?? null;
  const er = cell(cells(`paradigm.${verb}.${tense}`)[2]);
  return er ? persons(er, pi)?.w ?? null : null;
}

export function participle(e) {
  const g = given(e, 2);
  if (g) return { w: e.forms.split("/")[2].split(" ").pop(), ipa: (e.formsIpa ?? "").split("/")[2]?.split(" ").pop() || g.ipa };
  // ge- only where the stress is on the first syllable: not besuchen, wiederholen, studieren [bəˈzuːxən, viːdɐˈhoːlən]
  const p = parts(e), ge = !p.core.ipa.startsWith("ˈ") && p.core.ipa.includes("ˈ") ? "" : "ge";
  const { stem, end } = verbMake("participle", p.core, 0);   // (its ending: rule.participle -- gearbeitet, gekniet)
  const core = { w: ge + stem.w, ipa: (ge ? "ɡə" : "") + stem.ipa.replace(/ˈ/g, "") };
  const done = { w: core.w + end.w, ipa: joinIPA(core.w, core.ipa, end.w, end.ipa) };
  const stressed = done.ipa.replace(/ˈ/g, ""), stemStart = ge ? 2 : 0;
  const ipa = ge ? "ɡəˈ" + stressed.slice(stemStart) : (stem.ipa.includes("ˈ") ? stem.ipa.replace(/ˈ.*/, "") + "ˈ" + stressed.slice(stem.ipa.indexOf("ˈ")) : done.ipa);
  return p.prefix ? { w: p.prefix.w + done.w, ipa: "ˈ" + p.prefix.ipa.replace(/ˈ/g, "") + ipa.replace(/ˈ/g, "") } : { w: done.w, ipa };
}

// the zu-INFINITIVE: zu before the infinitive (zu lesen), inside a separable one (anzurufen [ˈantsuʁuːfən])
export function zuInfinitive(e) {
  const p = parts(e), zu = { w: "zu", ipa: M["ipa.zu"] ?? "tsu" };
  if (!p.prefix) return [zu, infinitive(e)];
  return [{ w: p.prefix.w + "zu" + p.core.w, ipa: "ˈ" + p.prefix.ipa.replace(/ˈ/g, "") + zu.ipa + p.core.ipa.replace(/ˈ/g, "") }];
}

export function infinitive(e) {
  return { w: e.word.replace(/^sich /, ""), ipa: e.ipa.replace(/^zɪç /, "") };
}

// the imperative: du (the stem, or a changed e -> i stem: sprich!), ihr (as the present), Sie (the infinitive)
export function imperative(e, person) {
  const p = parts(e);
  const own = { sein: { "2sg": ["sei", "zaɪ"], "2pl": ["seid", "zaɪt"], formal: ["seien", "ˈzaɪən"] }, haben: { "2sg": ["hab", "haːp"] }, werden: { "2sg": ["werd", "veːɐt"] } }[p.core.w]?.[person];
  if (own) return { w: own[0], ipa: own[1], prefix: p.prefix, refl: p.refl };
  if (person === "formal") return { ...infinitiveCore(p), prefix: p.prefix, refl: p.refl };
  if (person === "2pl") return { ...present(e, p, 4), prefix: p.prefix, refl: p.refl };
  // (a stem changed to i -- er spricht: sprich!; else rule.imperative: arbeite! sammle! komm!)
  const third = given(e, 0), stem = stemOf(p.core);
  if (third && /i/.test(third.w) && !/i/.test(stem.w) && third.w.endsWith("t")) return { w: third.w.slice(0, -1), ipa: third.ipa.replace(/t$/, ""), prefix: p.prefix, refl: p.refl };
  return { ...verbForm("imperative", p.core, 0), prefix: p.prefix, refl: p.refl };
}
const infinitiveCore = (p) => p.core;

export const isModal = (e) => parts(e).modal;
export const separable = (e) => parts(e).prefix;
export const isReflexive = (e) => parts(e).refl;
// a finite form with its separable prefix joined to it (in a subordinate clause: ..., dass er anruft)
export const joined = (f) => (f.prefix ? { w: f.prefix.w.replace(" ", "") + f.w, ipa: "ˈ" + f.prefix.ipa.replace(/ˈ/g, "") + f.ipa.replace(/ˈ/g, "") } : f);

// ---- THE RULES AS TABLES (the grammar's Rules view), each with an EXAMPLE: the commonest word of `entries` (in their
// order) it is for.
//   tables   a rule table as the file writes it -- the verbs' stem, the adjective's stem: [{ kind, persons, rules: [{
//            head, sound, cut, ends, standard, example: { word, from, forms } | null }] }]
//   endings  each form's standard endings, from the stem or a past: [{ kind, cut, ends, example: { word, forms } }]
//   joins    each join of a stem and its ending: [{ stem, end, to, kinds, examples: [form (word, kind)], except: [...] }]
//            -- except: the irregular verbs whose present says otherwise (er hält, not "hältet": the dictionary's)
//   named    what a {group} or {pattern} stands for
const VERB_KINDS = ["present", "past", "subj2", "past-persons", "participle", "subj1", "imperative"];
const RULE_INPUTS = {   // (what each kind is made from -- the infinitive without its prefix, a past -- and which verbs)
  stem: (e, p) => p.core,
  present: (e, p) => !M[`paradigm.${p.core.w}.present`] && (!given(e, 0) || given(e, 0).w === verbForm("present", p.core, 2).w) && p.core,
  past: (e, p) => !e.forms && !M[`paradigm.${p.core.w}.past`] && p.core,
  participle: (e, p) => !e.forms && p.core,
  subj1: (e, p) => !M[`paradigm.${p.core.w}.subj1`] && p.core,
  imperative: (e, p) => !(given(e, 0) && /i/.test(given(e, 0).w) && !/i/.test(p.core.w)) && p.core,   // (not sprich!: the dictionary's)
  subj2: (e, p) => subj2Own().has(p.core.w) && !subj2Own().get(p.core.w) && given(e, 1),
  "past-persons": (e, p) => !M[`paradigm.${p.core.w}.past`] && (given(e, 1) ?? (!e.forms && verbForm("past", p.core, 0))),   // (the er-form: kam, sagte)
};
export function ruleTables(entries) {
  // (the verbs of the examples: no prefix, not reflexive, none of their own tables -- sein, können, wissen)
  const own = new Set(Object.keys(M).filter((k) => k.startsWith("paradigm.")).map((k) => k.split(".")[1]));
  const verbs = entries.filter((e) => e.pos === "V" && !e.word.includes(" ", e.word.startsWith("sich ") ? 5 : 0)).map((e) => ({ e, p: parts(e) }))
    .filter((x) => !x.p.prefix && !x.p.refl && !own.has(x.p.core.w) && !["haben", "werden"].includes(x.p.core.w));
  const adjs = entries.filter((e) => e.pos === "AN" && !e.word.includes(" "));
  const inputs = (kind) => verbs.map(({ e, p }) => ({ e, w: RULE_INPUTS[kind]?.(e, p) })).filter((x) => x.w);
  const used = (kind, w, i) => {   // (the rule a word takes for person i: its index)
    const units = spelled(w.w);
    return RULES[kind].findIndex((x) => x.re.test(units) && (!x.sound || x.sound.test(w.ipa)) && w.w.endsWith(x.cut.w) && !x.ends[Math.min(i, x.ends.length - 1)].next);
  };
  const formOf = (kind, e, w, i) => (kind === "participle" ? participle(e).w : verbForm(kind, w, i)?.w ?? "");
  const persons = (kind) => Math.max(...RULES[kind].map((r) => r.ends.length));
  const tables = ["stem", "adj-stem"].filter((k) => RULES[k]).map((kind) => {
    const n = persons(kind), cands = kind === "adj-stem" ? adjs.map((e) => ({ e, w: { w: e.word, ipa: e.ipa } })) : inputs(kind);
    const show = (e, w, i) => {
      if (kind === "stem") return stemOf(w).w + "-";
      const x = byRule(kind, w); return x ? x.stem.w + x.end.w + "e" : w.w;   // (the stem before an ending: dunkl-e)
    };
    const order = [...RULES[kind].keys()].sort((a, b) => RULES[kind][b].standard - RULES[kind][a].standard);   // (the standard first)
    return { kind, persons: n, rules: order.map((k) => {
      const r = RULES[kind][k], ns = [...Array(n).keys()];
      const hit = cands.find(({ w }) => (r.standard ? ns.every((i) => used(kind, w, i) === k) : ns.some((i) => used(kind, w, i) === k)));
      return { ...r.text, standard: r.standard, example: hit ? { word: hit.e.word, from: hit.w.w, forms: ns.map((i) => show(hit.e, hit.w, i)) } : null };
    }) };
  });
  // (the endings: a row a form, its example a verb no join changes -- machen, kam, brachte)
  const endings = VERB_KINDS.filter((k) => RULES[k]).map((kind) => {
    const r = RULES[kind].find((x) => x.standard) ?? RULES[kind][0], n = persons(kind), ns = [...Array(n).keys()];
    const hit = inputs(kind).find(({ w }) => ns.every((i) => verbMake(kind, w, i)?.joins.length === 0));
    return { kind, cut: r.text.cut, ends: r.text.ends, example: hit ? { word: hit.e.word, forms: ns.map((i) => formOf(kind, hit.e, hit.w, i)) } : null };
  });
  const PERSON_OF = ["ich", "du", "er", "wir", "ihr", "sie"];
  const joins = JOINS.map((j, k) => {
    const examples = [];
    for (const kind of VERB_KINDS) {
      if (!RULES[kind] || (j.kinds && !j.kinds.has(kind))) continue;
      const n = persons(kind);
      for (const { e, w } of inputs(kind)) {
        const i = [...Array(n).keys()].find((x) => verbMake(kind, w, x)?.joins.includes(k));
        if (i === undefined) continue;
        const who = kind === "participle" || kind === "imperative" ? "" : (n > 1 ? PERSON_OF[i] : "er") + " ";
        const form = who + formOf(kind, e, w, i) + (kind === "imperative" ? "!" : "");
        if (!examples.some((x) => x.form === form)) examples.push({ form, word: e.word, kind });
        break;
      }
    }
    // (the irregular verbs whose er-form the join would make otherwise: halten -> er hält, not "hältet")
    const except = [];
    if (!j.kinds || j.kinds.has("present")) for (const { e, p } of verbs) {
      const third = given(e, 0);
      if (!third || M[`paradigm.${p.core.w}.present`]) continue;
      const stem = stemOf(p.core), end = { w: "t", ipa: "t" }, after = joinFits(j, "present", stem, byRule("stem", p.core)?.cut.w ?? "", end);
      if (after === null) continue;
      const want = j.toLit + (j.toRest ? after : "");
      if (!third.w.endsWith(want) && !except.some((x) => x.word === e.word || e.word.endsWith(x.word))) except.push({ form: "er " + third.w, word: e.word });
    }
    return { ...j.text, examples, except };
  });
  return { named: NAMED, tables, endings, joins };
}

// (a line of the files as written: a tense's chain, with its alternatives -- verb.subj2 / werden.subj2 + inf)
export const raw = (key) => M[key] ?? null;

// ---- A TABLE AS WRITTEN (the grammar's Rules view): the lines of a group -- `det.def`, `pron`, `ending.adj.weak`,
// `paradigm.sein.present` (one line) -- in the file's order, each its key and its cells' forms without their IPA
export function table(prefix) {
  const out = [];
  for (const k of Object.keys(M)) {
    if (k !== prefix && !k.startsWith(prefix + ".")) continue;
    out.push({ key: k.slice(prefix.length + 1), cells: M[k].split("|").map((c) => c.trim().replace(/ \[[^\]]*\](?= \/|$)/g, "").replace(/ \/ .*$/, "")) });
  }
  return out;
}
