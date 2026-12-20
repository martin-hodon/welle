// LISTS OF WORDS PICKED OUT BY WHAT THEY HAVE (the grammar's Rules view) -- what is listed, then of which type:
//   PREPOSITIONS     the words that take one (a verb, noun or adjective with `(auf A)`, `(на + В)` in its dictionary
//                    line: its `comb`), of every preposition or of one; the language's prepositions are its PRE words
//   IRREGULAR VERBS  with their forms (geht · ging · gegangen), the irregular ones in red, to learn by heart -- German:
//                    the verbs and their groups of data/rules/de/irregular-verbs.txt; the others: the verbs with forms of
//                    their own that are not regular, a prefixed one left off where its base is listed
//   IRREGULAR ADJECTIVES  German: data/rules/de/irregular-adjectives.txt (gut · besser · am besten)
//   CONJUNCTIONS     German: data/rules/de/conjunctions.txt, by where the verb goes, each with its example
// A list of a FILE is the file's: its words, groups and forms -- the dictionary only gives a word its meanings and its
// link (none there: the word alone); the others are the dictionary's. The commonest first (order.tsv's rank).
//
//   await loadLists(lang)                        (the language's own list files, those it keeps)
//   listKinds(lang)                              -> ["prep", "irregular", ...]: the lists the language has
//   listOf(lang, dict, what, type)               -> { types: [{ value, label, count }] | null, all, rows: [{ e, sk, extra }] }
//                                                   (`extra`: a node -- the forms, the prepositions --; `sk`: the meanings,
//                                                    several entries of one verb's merged)
import { t, has } from "./text.js";
import { verbRules, verbMarks } from "./verbrules.js";

const IRREGULAR_LANGS = new Set(["de", "en", "es", "fr", "it"]);   // (pl, ru: `forms` is the aspect partner, not irregular forms)
export const OTHER = "~other";
const node = (tag, cls, ...kids) => { const x = document.createElement(tag); if (cls) x.className = cls; x.append(...kids); return x; };

// (a word without its marks and reflexive: ver|stehen, sich freuen -> verstehen, freuen)
const plainVerb = (s) => s.replace(/\|/g, "").replace(/^(sich|se|s'|si) /, "").trim();
// (the order of BY FREQUENCY: the language's order.tsv rank, the words it has no rank for after, in the file's order)
const byFrequency = (a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1) || a.order - b.order;

// ---- A LANGUAGE'S OWN LISTS, data/rules/<lang>/NAME.txt -- German's irregular verbs by their vowels (ei -> ie -> ie),
// its irregular comparisons, its conjunctions: each word under its group, with what the list shows of it. A group:
// "name:" on a line, its words on the lines after, one a line (bleiben = bleibt / blieb / geblieben), a blank line its
// end; "other:" last
const FILES = { irregular: "irregular-verbs", "irregular-adj": "irregular-adjectives", conj: "conjunctions" };
const files = {};
const fileOf = (lang, what) => files[lang]?.[what] ?? null;
export async function loadLists(lang) {
  if (lang in files) return;
  files[lang] = {};
  await Promise.all(Object.entries(FILES).map(async ([what, name]) => {
    const r = await fetch(`data/rules/${lang}/${name}.txt`).catch(() => null);
    if (!r?.ok) return;
    const groups = new Map(), forms = new Map(), uses = new Map(), order = [], prefixed = new Set(); let g = null, columns = null;
    const text = await r.text(), rules = verbRules(text);   // (the irregular verbs' rules, above "=====": verbrules.js)
    let head = !!rules;
    for (const raw of text.split("\n")) {
      const line = raw.replace(/#.*/, "").trim();
      if (head && /^=====/.test(line)) { head = false; continue; }
      if (!line) { g = null; continue; }
      if (!g && line.startsWith("columns = ")) { columns = line.slice(10).split("/").map((x) => x.trim()); continue; }   // (what each form is)
      if (head) continue;
      const m = line.match(/^([^=]+):$/);
      if (m) { g = m[1].trim() === "other" ? OTHER : m[1].trim().replace(/\s*->\s*/g, " → "); order.push(g); continue; }
      if (!g) continue;
      const at = line.indexOf("="), v0 = (at < 0 ? line : line.slice(0, at)).trim(), f = at < 0 ? "" : line.slice(at + 1).trim();
      const v = v0.replace(/^!/, ""); if (v !== v0) prefixed.add(v);   // ("!": a verb irregular by its prefix -- its base regular: verbWord)
      // (a conjunction: its uses, `|`-separated, each what it joins, the comma, an example -- `und = clauses, comma
      //  optional: Ich koche, und du deckst den Tisch. | members, no comma: Wir kaufen Brot und Milch.`)
      const u = what === "conj" ? f.split(" | ").map((x) => x.match(/^(clauses|members), (comma|no comma|comma optional|comma if first): (.*)$/)) : [];
      if (u.length && u.every(Boolean)) uses.set(v, u.map((m) => ({ joins: m[1], comma: m[2].replace(/ /g, "-"), example: m[3] })));
      groups.set(v, g); if (f) forms.set(v, uses.has(v) ? uses.get(v).map((x) => x.example).join(" · ") : what === "conj" ? f : f.split("/").map((x) => x.trim()).join("/"));
    }
    files[lang][what] = { groups, forms, uses, columns, rules, prefixed, words: [...groups.keys()], order: order.filter((x) => x !== OTHER).concat(order.includes(OTHER) ? [OTHER] : []) };
  }));
}
// (a word's forms as its list file writes them: kommen -> kommt/kam/gekommen; null where it is not listed)
// (what each form of a list is, as its file says: presente (yo) / presente (él) / ...; null where it does not)
export const fileColumns = (lang, what) => fileOf(lang, what)?.columns ?? null;
export const fileForms = (lang, what, word) => fileOf(lang, what)?.forms.get(word) ?? null;
// (a group's name: the page's word for it where it has one -- conj.coordinating --, else as the file writes it)
const groupLabel = (what, g) => { const k = `${what}.${g.replace(/ /g, "-")}`; return g === OTHER ? t("lists-other") : has(k) ? t(k) : g; };   // (another word: irregular-adj.another-word)

// ---- WHICH FORMS ARE REGULAR: what the rules make -- German present -t, past -te, participle (ge)-t; English -ed
function formRegular(lang, e, i, form) {
  const f = form.split(" ")[0];
  if (lang === "en") {
    const b = e.word.split(" ")[0];
    return [b + "ed", ...(b.endsWith("e") ? [b + "d"] : []), b.slice(0, -1) + "ied", b + b.slice(-1) + "ed"].includes(f);
  }
  if (lang === "es") {   // (the six forms of irregular-verbs.txt by the regular endings: hablo habla hablé hablaré hablado hablando)
    const inf = e.word.replace(/se$/, ""), ar = /ar$/.test(inf), st = inf.slice(0, -2), v = /[aeo]$/.test(st);
    const soft = (x) => (ar ? x.replace(/c$/, "qu").replace(/g$/, "gu").replace(/z$/, "c") : x);   // (busqué, pagué, empecé)
    const hard = (x) => (ar ? x : /gu$/.test(x) ? x.slice(0, -1) : x.replace(/g$/, "j").replace(/([^z])c$/, "$1z"));   // (sigo, cojo, venzo)
    return form === [hard(st) + "o", st + (ar ? "a" : "e"), soft(st) + (ar ? "é" : "í"), inf.replace("í", "i") + "é", st + (ar ? "ado" : v ? "ído" : "ido"), st + (ar ? "ando" : v ? "yendo" : "iendo")][i];
  }
  if (lang !== "de") return false;
  const st = (e.parts || e.word).replace(/^sich /, "").split(" ").pop().split(/[|·]/).pop().replace(/e?n$/, "");
  if (i === 0) return f.endsWith(st + "t") || f.endsWith(st + "et");   // (ent|scheidet: the prefix kept)
  if (i === 1) return f.endsWith(st + "te") || f.endsWith(st + "ete");
  return new RegExp(st + "e?t$").test(form.replace(/ /g, ""));
}
// (a verb whose forms are all regular -- legt fest/legte fest/festgelegt, folgt/folgte/gefolgt: not listed; not wissen
//  weiß wusste, nor the mixed bringen brachte; English: not led, fled, fed, bred)
function regularForms(lang, e) {
  const f = e.forms.split("/");
  if (lang === "de" && f.length < 3) return false;
  return (lang === "de" || lang === "en") && f.every((x, i) => formRegular(lang, e, i, x));
}
// (a PREFIXED verb -- separable auf·schreiben, think·about; inseparable be|kommen -- left off where its base verb is
//  listed: its forms are the base's with the prefix (bekam: kam). Its base: what follows a prefix, a phrase's last word
//  (weich werden: werden) -- in English the verb before a particle; the base's past must end its own)
const bases = {};
function baseListed(lang, dict, e) {
  const irr = (bases[lang] ??= (() => { const m = new Map(); for (const x of dict.entries) if (x.pos === "V" && x.forms && !m.has(plainVerb(x.word))) m.set(plainVerb(x.word), x); return m; })());
  const parts = (e.parts || e.word).replace(/^(sich|se|s'|si) /, "").trim();
  if (!/[|· ]/.test(parts)) return false;
  const past = (x) => (x.forms.split("/")[1] ?? x.forms.split("/")[0] ?? "").split(" ")[0];
  const cands = [];
  if (lang === "en" && parts.includes("·")) cands.push(parts.split("·")[0].replace(/\|/g, ""));
  if (lang !== "en" && parts.includes(" ")) cands.push(parts.split(" ").pop().replace(/[|·]/g, ""));
  const segs = parts.split(/[|·]/);
  for (let k = 1; k < segs.length; k++) cands.push(segs.slice(k).join(""));
  for (const c of cands) { const b = irr.get(c.trim()); if (b && b !== e && past(e).endsWith(past(b))) return true; }
  return parts.includes("·") && regularForms(lang, e);
}
// (an irregular verb's forms, the IRREGULAR ones in red -- haut · haute · GEHAUEN: what to learn stands out. Spanish,
//  French, Italian: the one form given is the irregular participle)
// (2026-12-18: with the file's rules -- German, verbrules.js -- only what the verb's group does not lead one to expect:
//  the vowel, the consonants after it, the ending, each on its own -- nimmt: the mm, not the i)
const segsOf = (segs) => segs.map(([s, odd]) => (odd ? node("span", "irregular-form", s) : s));
function marksOf(lang, word) {
  const F = fileOf(lang, "irregular"), f = F?.forms.get(word);
  return F?.rules && f ? verbMarks(F.rules, F.groups.get(word), word, f.split("/").map((x) => x.trim())) : null;
}
// an irregular verb's infinitive in its list: what is odd in it (bitten under e -> a -> e) in red, and its PREFIX marked
// where the file says "!" -- a verb irregular by its prefix, its base a regular one (befehlen: fehlen fehlte; 2026-12-18,
// the user's: "if only verb with preposition is irregular and without regular lets prefix such line with '!'"); the
// prefix where the dictionary's marks end it (be|fehlen) -> a node | null (as it is)
function verbWord(lang, w, e) {
  const odd = marksOf(lang, w)?.word, m = (e?.parts || e?.word || "").replace(/^sich /, "").match(/^(.*)[|_·]([^|_·]+)$/);
  const pre = fileOf(lang, "irregular")?.prefixed.has(w) && m && m[1].replace(/[|_·]/g, "") + m[2] === w ? m[1].replace(/[|_·]/g, "").length : 0;
  if (!odd && !pre) return null;
  const out = node("span", ""); let at = 0;
  for (const [text, bad] of odd ?? [[w, false]]) {
    for (const [a, b] of [[at, Math.min(at + text.length, pre)], [Math.max(at, pre), at + text.length]]) {
      if (b <= a) continue;
      const piece = text.slice(a - at, b - at), cls = [a < pre ? "verb-prefix" : "", bad ? "irregular-form" : ""].filter(Boolean).join(" ");
      out.append(cls ? node("span", cls, piece) : piece);
    }
    at += text.length;
  }
  return out;
}
function formsShown(lang, e) {
  const forms = (fileOf(lang, "irregular")?.forms.get(plainVerb(e.word)) ?? e.forms).split("/"), out = document.createDocumentFragment();
  const marks = marksOf(lang, plainVerb(e.word));
  forms.forEach((f, i) => { if (i) out.append(" · "); out.append(...(marks ? segsOf(marks.forms[i]) : [formRegular(lang, e, i, f) ? f : node("span", "irregular-form", f)])); });
  if (lang === "de" && e.aux === "ist") out.append(" (ist)");
  return out;
}

const preps = {};
function prepsOf(lang, dict, e) {
  const set = (preps[lang] ??= new Set(dict.entries.filter((x) => x.pos === "PRE").map((x) => x.word.replace(/\|/g, "").toLowerCase())));
  if (!e.comb?.length) return [];
  const out = new Set();
  for (const c of e.comb) for (const w of c.toLowerCase().split(/[\s+]+/)) if (set.has(w)) out.add(w);
  return [...out];
}

// ---- THE LISTS: each its label, the words on it, what a row shows beside the word; `types`: a word's types for the
// second select (none: no select)
const LISTS = {
  prep: { label: "lists-prepositions", all: "lists-all-prepositions", has: () => true,
          types: (lang, dict, e) => prepsOf(lang, dict, e), extra: (lang, e) => e.comb.join(", "), once: (e) => e.pos + "|" + e.comb.join(", ") },
  irregular: { label: "irregular-verbs", all: "lists-all-patterns", has: (lang) => IRREGULAR_LANGS.has(lang) || !!fileOf(lang, "irregular"), once: (e) => e.forms,
               pos: ["V"], on: (lang, dict, e) => e.pos === "V" && !!e.forms && !baseListed(lang, dict, e) && !regularForms(lang, e),
               extra: (lang, e) => formsShown(lang, e), types: () => null },
  "irregular-adj": { label: "irregular-adjectives", all: "lists-all", has: (lang) => !!fileOf(lang, "irregular-adj"), pos: ["AN", "AV"],
               extra: (lang, e) => fileOf(lang, "irregular-adj").forms.get(e.word).split("/").join(" · ") },
  conj: { label: "conjunctions", all: "lists-all", has: (lang) => !!fileOf(lang, "conj"), pos: ["CON", "AV", "PRE"],
          extra: (lang, e) => fileOf(lang, "conj").forms.get(e.word) ?? "" },
};
export const listKinds = (lang) => Object.keys(LISTS).filter((k) => LISTS[k].has(lang));
export const listLabel = (what) => t(LISTS[what].label);

// ---- A FILE'S LIST: its words in its groups (the group chosen: its words), the commonest first (the irregular verbs and comparisons: as the file has them); each word's
// dictionary entry (its meanings, all its entries' of that part of speech; its link) where it has one
function fileList(lang, dict, what, type) {
  const L = LISTS[what], F = fileOf(lang, what), byWord = new Map();
  for (const e of dict?.entries ?? []) if (L.pos.includes(e.pos)) { const k = plainVerb(e.word); (byWord.get(k) ?? byWord.set(k, []).get(k)).push(e); }
  const count = new Map();
  for (const w of F.words) count.set(F.groups.get(w), (count.get(F.groups.get(w)) ?? 0) + 1);
  const types = [{ value: "", label: `${t(L.all)} (${F.words.length})` }, ...F.order.filter((g) => count.has(g)).map((g) => ({ value: g, label: `${groupLabel(what, g)} (${count.get(g)})` }))];
  if (type && !count.has(type)) type = "";
  const rank = (w) => byWord.get(w)?.[0]?.rank ?? Infinity;
  // (the irregular verbs and comparisons as their file has them -- 2026-12-18, the user's: "list the irregular lists
  //  based on order in file, not dictionary frequency"; the others the commonest first)
  const asFile = what === "irregular" || what === "irregular-adj";
  const words = F.words.filter((w) => !type || F.groups.get(w) === type).map((w, i) => [w, i]).sort((a, b) => (asFile || rank(a[0]) === rank(b[0]) ? 0 : rank(a[0]) < rank(b[0]) ? -1 : 1) || a[1] - b[1]).map(([w]) => w);
  const rows = words.map((w) => {
    // (of the list's parts of speech, the first the word has: da the conjunction, not the adverb too)
    const all = byWord.get(w) ?? byWord.get(w + "se") ?? [], pos = L.pos.find((p) => all.some((x) => x.pos === p));
    const es = all.filter((x) => x.pos === pos).sort(byFrequency), e = es[0] ?? { word: w, pos: L.pos[0], sk: [], forms: F.forms.get(w) ?? "" };
    return { e, linked: !!es[0], group: F.groups.get(w), uses: F.uses.get(w) ?? null, sk: [...new Set(es.flatMap((x) => x.sk))], extra: L.extra(lang, { ...e, word: w }),
             word: what === "irregular" ? verbWord(lang, w, es[0]) : null };
  });
  return { types, type, rows, groupLabel: (g) => groupLabel(what, g) };
}

export function listOf(lang, dict, what, type) {
  const L = LISTS[what];
  if (fileOf(lang, what)) return fileList(lang, dict, what, type);
  let pool = dict.entries.filter((e) => !L.on || L.on(lang, dict, e)).sort(byFrequency);
  // (a word of several meanings -- several entries, the same word and forms (kosten), the same prepositions (sehen
  //  A, nach D) -- one row, the commonest's, with all their meanings)
  const sk = new Map();
  if (L.once) {
    const first = new Map();
    pool = pool.filter((e) => {
      const k = plainVerb(e.word) + "|" + L.once(e), f = first.get(k);
      if (!f) { first.set(k, e); sk.set(e, [...e.sk]); return true; }
      for (const s of e.sk) if (!sk.get(f).includes(s)) sk.get(f).push(s);
      return false;
    });
  }
  const typed = pool.map((e) => [e, L.types(lang, dict, e)]);
  let types = null, rows = typed.map(([e]) => e);
  if (typed.some(([, ts]) => ts)) {
    const count = new Map(); let any = 0;
    for (const [, ts] of typed) { if (ts?.length) any++; for (const x of ts ?? []) count.set(x, (count.get(x) ?? 0) + 1); }
    const fixed = files[lang] && what === "irregular" ? files[lang].order : null;
    const order = fixed ? (a, b) => fixed.indexOf(a) - fixed.indexOf(b) : (a, b) => a.localeCompare(b, lang);
    types = [{ value: "", label: `${t(L.all)} (${any})` }, ...[...count.keys()].sort(order).map((x) => ({ value: x, label: `${x === OTHER ? t("lists-other") : x} (${count.get(x)})` }))];
    if (type && !count.has(type)) type = "";
    rows = typed.filter(([, ts]) => (type ? ts?.includes(type) : ts?.length)).map(([e]) => e);
  }
  return { types, type: types ? type : "", rows: rows.map((e) => ({ e, linked: true, sk: sk.get(e) ?? e.sk, extra: L.extra(lang, e) })) };
}
