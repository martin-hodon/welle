// THE GRAMMAR FILES' TABLES AGAINST THE ENGINES: every row of data/rules/<lang>/*.txt with an `@spec`
// (code/js/deutsch/engine/grammarfile.js) made by the language's own morphology (code/js/deutsch/<lang>/morph.js, its irregular.txt)
// and the realizer's closed words (rules/<lang>/neutral.txt), cell by cell -- what the Rules view shows is what the
// trainer and the sentences say. German's files are its morphology's own (code/tools/deutsch/check.py), not checked here.
//
//   node tests/deutsch/grammarcheck.mjs [lang ...]        -> each wrong cell; exit 1 if any
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseGrammarFile } from "../../code/js/deutsch/engine/grammarfile.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
globalThis.fetch = async (url) => {   // (the engines read their files by URL: here from the disk)
  const p = path.join(ROOT, String(url).replace(/^\.?\//, ""));
  return fs.existsSync(p) ? { ok: true, text: async () => fs.readFileSync(p, "utf8") } : { ok: false, status: 404, text: async () => "" };
};
const LANGS = ["en", "es", "fr", "it", "pl", "ru", "zh"];
const FILES = ["verbs", "nouns", "adjectives", "articles", "pronouns", "prepositions", "word-order"];
const PERSONS_EN = ["1sg", "2sg", "3sg", "1pl", "2pl", "3pl"];

function dictionary(lang) {
  const [head, ...lines] = fs.readFileSync(path.join(ROOT, `generated/dictionaries/${lang}/dict.tsv`), "utf8").trim().split("\n");
  const cols = head.split("\t"), by = new Map();
  for (const l of lines) {
    const f = l.split("\t"), e = Object.fromEntries(cols.map((c, i) => [c, f[i] ?? ""]));
    const k = `${e.word}|${e.pos}`;
    if (!by.has(k)) by.set(k, e);
  }
  return (word, pos) => by.get(`${word}|${pos}`) ?? { word, pos };
}
function closedWords(lang) {   // (neutral.txt: `pron 1sg = yo/me/...`, `det def = el/la/los/las`)
  const out = {};
  for (const l of fs.readFileSync(path.join(ROOT, `data/rules/${lang}/neutral.txt`), "utf8").split("\n")) {
    const m = l.match(/^(pron|det)\s+(\S+)\s*=\s*(.*)$/);
    if (m) out[`${m[1]}:${m[2]}`] = m[3].split("|")[0].trim().split("/");
  }
  return out;
}

async function engine(lang) {
  if (lang === "zh") return null;
  const entry = dictionary(lang);
  if (lang === "en") {
    const M = await import(pathToFileURL(path.join(ROOT, "code/js/deutsch/en/morph.js")));
    return { entry, form: (w, f, i) => (f === "comp" || f === "sup" ? M.compare(entry(w, "AN"), f) : M.verbForm(entry(w, "V"), f, PERSONS_EN[i])) };
  }
  const M = await import(pathToFileURL(path.join(ROOT, `code/js/deutsch/${lang}/morph.js`)));
  const m = await M.loadMorphology(`data/rules/${lang}/irregular.txt`);
  const ONE = new Set(["pp", "ger", "inf"]);
  if (lang === "es" || lang === "fr" || lang === "it") {
    return { entry, M, form: (w, f, i) => {
      const e = entry(w, "V"), opts = { model: e.model ?? "", pp: e.forms ?? "" };   // (the dictionary's: a stem change, an irregular participle)
      return f === "inf" ? w : m.conj(w, f, ONE.has(f) ? 2 : i, opts);
    } };
  }
  // (Russian, Polish: the past and the participle by gender -- columns m f n pl; Polish's past and conditional by
  //  person in one gender: past.m, past.f)
  return { entry, m, form: (w, f, i) => {
    const [t, g] = f.split(".");
    if (t === "inf") return w;
    if (t === "gerp") return m.conj(w, "ger", 2, { perfective: true });   // (a perfective verb's gerund: прочитав, przeczytawszy)
    if (lang === "ru" && (t === "past" || t === "ppp")) return m.conj(w, t, 2, { g: ["m", "f", "n", "m"][i], pl: i === 3 });
    if (lang === "ru" && t === "imp") return m.conj(w, "imp", 2, { pl: i === 1 });
    if (lang === "pl" && (t === "past" || t === "cond")) return m.conj(w, t, i, { g: g ?? "m", pl: i >= 3 });
    if (lang === "pl" && t === "ppp") return m.conj(w, "ppp", 2, { g: ["m", "f", "n", "m"][i], pl: i === 3, person: i === 3 });
    if (lang === "pl" && t === "imp") return m.conj(w, "imp", 2, { pl: i === 1, we: i === 2 });
    return m.conj(w, t, ONE.has(t) ? 2 : i);
  } };
}

// a row's cells as the engine makes them: null where the spec is not one it knows
function make(lang, E, closed, spec, n) {
  const [kind, rest] = spec.includes(":") ? spec.split(/:(.*)/s) : ["", spec];
  if (kind === "pron" || kind === "det") return closed[`${kind}:${rest}`] ?? null;
  if (!E) return null;
  if (kind === "noun") {
    const [w, num, flag] = rest.split(".");
    const CASES = E.m.noun ? (lang === "ru" ? ["nom", "gen", "dat", "acc", "ins", "prep"] : ["nom", "gen", "dat", "acc", "ins", "loc"]) : [];
    return CASES.map((k) => E.m.noun(E.entry(w, "N"), k, num === "pl", { animate: flag === "animate" || flag === "person", person: flag === "person" }));
  }
  if (kind === "adj") {
    const [w, g, flag] = rest.split(".");
    const CASES = lang === "ru" ? ["nom", "gen", "dat", "acc", "ins", "prep"] : ["nom", "gen", "dat", "acc", "ins", "loc"];
    return CASES.map((k) => E.m.adj(E.entry(w, "AN"), k, g === "pl" || g === "vir" ? "m" : g, g === "pl" || g === "vir", { animate: flag === "animate", person: g === "vir" }));
  }
  if (kind === "agree") {
    const a = E.entry(rest, "AN");
    return [["m", false], ["f", false], ["m", true], ["f", true]].map(([g, p]) => E.M.adjForm(a, g, p));
  }
  if (kind === "art") {   // (Italian: the article before a word -- art:def.m.studente: singular, plural)
    const [k, g, next] = rest.split(".");
    return [E.M.article(k, g, false, next), E.M.article(k, g, true, next)];
  }
  if (kind === "contract") return ["il", "lo", "l'", "la", "i", "gli", "le"].map((a) => E.M.contract(rest, a));   // (Italian: di + il = del ...)
  if (kind === "comp") {   // (Russian, Polish: the comparative and superlative)
    const a = E.entry(rest, "AN");
    if (lang === "en") return [E.form(rest, "comp"), E.form(rest, "sup")];
    return lang === "ru" ? [E.m.compare(a)] : [E.m.compare(a), E.m.compare(a, { sup: true })];
  }
  // WORD.FORM + WORD.FORM ... (a token without a dot: a word as it is)
  const toks = spec.split("+");
  return Array.from({ length: n }, (_, i) => toks.map((tk) => {
    const at = tk.indexOf(".");
    return at < 0 ? tk : E.form(tk.slice(0, at), tk.slice(at + 1), i);
  }).join(" "));
}
const same = (cell, got) => {
  if (cell.includes(" ~ ")) {   // (an ending and its example: the form itself, or the form and its noun -- il ~ il libro)
    const [form, ex] = cell.split(" ~ ").map((c) => c.trim());
    return same(form, got) && got != null && (ex === got || ex.startsWith(got));
  }
  if (cell === "-" || cell === "–" || cell === "") return true;
  if (got == null) return false;
  const flat = (x) => x.replace(/,\s*/g, ",");   // (mon, ma, mes = the file's mon,ma,mes)
  if (flat(cell) === flat(got)) return true;
  const alts = cell.split(" / ").map((x) => x.trim());
  return alts.some((a) => (a.startsWith("-") ? got.endsWith(a.slice(1)) : a === got)) || cell === got;
};

let bad = 0, checked = 0;
for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : LANGS) {
  const E = await engine(lang), closed = closedWords(lang);
  for (const file of FILES) {
    const p = path.join(ROOT, `data/rules/${lang}/${file}.txt`);
    if (!fs.existsSync(p)) continue;
    for (const g of parseGrammarFile(fs.readFileSync(p, "utf8"))) for (const r of g.rows) {
      if (!r.spec) continue;
      let got;
      try { got = make(lang, E, closed, r.spec, r.cells.length); } catch (err) { got = null; console.log(`${lang}/${file} ${g.key} ${r.label}: ${r.spec} -- ${err.message}`); }
      if (!got) { bad++; console.log(`${lang}/${file} ${g.key} ${r.label}: @${r.spec} -- not a spec the check knows`); continue; }
      r.cells.forEach((c, i) => { checked++; if (!same(c, got[i])) { bad++; console.log(`${lang}/${file} ${g.key} ${r.label} [${i + 1}]: the file ${c}, the engine ${got[i]}`); } });
    }
  }
}
// (the irregular comparisons' list, irregular-adjectives.txt: `word = comparative / superlative` -- where the engine
//  makes them: English, Polish, Russian's comparative)
for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : LANGS) {
  const p = path.join(ROOT, `data/rules/${lang}/irregular-adjectives.txt`);
  if (!["en", "pl", "ru"].includes(lang) || !fs.existsSync(p)) continue;
  const E = await engine(lang);
  for (const l of fs.readFileSync(p, "utf8").split("\n")) {
    const m = l.replace(/#.*/, "").match(/^(.+?)\s*=\s*(.+?)\s*\/\s*(.+)$/);
    if (!m) continue;
    const a = E.entry(m[1].trim(), "AN");
    const got = lang === "en" ? [E.form(a.word, "comp"), E.form(a.word, "sup")] : lang === "pl" ? [E.m.compare(a), E.m.compare(a, { sup: true })] : [E.m.compare(a), null];
    [m[2], m[3]].forEach((c, i) => { if (got[i] == null) return; checked++; if (!same(c.trim(), got[i])) { bad++; console.log(`${lang}/irregular-adjectives ${m[1]} [${i + 1}]: the file ${c}, the engine ${got[i]}`); } });
  }
}
// (the irregular verbs' list of Spanish, irregular-verbs.txt: `verb = yo pres / él pres / yo pret / yo fut / pp / ger`
//  -- each form the engine's, with the dictionary's model and participle)
for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : LANGS) {
  const p = path.join(ROOT, `data/rules/${lang}/irregular-verbs.txt`);
  if (lang !== "es" || !fs.existsSync(p)) continue;
  const entry = dictionary(lang), M = await import(pathToFileURL(path.join(ROOT, "code/js/deutsch/es/morph.js")));
  const m = await M.loadMorphology("data/rules/es/irregular.txt"), PARTS = [["pres", 0], ["pres", 2], ["pret", 0], ["fut", 0], ["pp", 2], ["ger", 2]];
  for (const l of fs.readFileSync(p, "utf8").split("\n")) {
    const x = l.replace(/#.*/, "").match(/^(\S+)\s*=\s*(.+)$/);
    if (!x || x[1] === "columns") continue;
    const e = entry(x[1], "V").model !== undefined ? entry(x[1], "V") : entry(x[1] + "se", "V");
    if (e.model === undefined) { bad++; console.log(`es/irregular-verbs ${x[1]}: not in the dictionary`); continue; }
    x[2].split("/").map((c) => c.trim()).forEach((c, i) => {
      const got = m.conj(x[1], PARTS[i][0], PARTS[i][1], { model: e.model, pp: e.forms });
      checked++; if (c !== got) { bad++; console.log(`es/irregular-verbs ${x[1]} [${i + 1}]: the file ${c}, the engine ${got}`); }
    });
  }
}
// (the conjunctions' list, conjunctions.txt: every conjunction of the dictionary there, every word there the
//  dictionary's -- a pair's first word will do: ni… ni)
for (const lang of process.argv.slice(2).length ? process.argv.slice(2) : LANGS) {
  const p = path.join(ROOT, `data/rules/${lang}/conjunctions.txt`);
  if (!fs.existsSync(p)) continue;
  const [head, ...lines] = fs.readFileSync(path.join(ROOT, `generated/dictionaries/${lang}/dict.tsv`), "utf8").trim().split("\n");
  const W = head.split("\t").indexOf("word"), P = head.split("\t").indexOf("pos"), words = new Set(), conj = new Set();
  for (const l of lines) { const f = l.split("\t"); words.add(f[W]); if (f[P] === "CON") conj.add(f[W]); }
  const listed = new Set();
  for (const l of fs.readFileSync(p, "utf8").split("\n")) {
    const t = l.replace(/#.*/, "").trim();
    if (!t || t.endsWith(":") || !t.includes(" = ")) continue;
    const w = t.split(" = ")[0].trim();
    if (listed.has(w)) { bad++; console.log(`${lang}/conjunctions ${w}: twice`); }
    listed.add(w);
    if (!words.has(w) && !words.has(w.split(/…|\.\./)[0].trim())) { bad++; console.log(`${lang}/conjunctions ${w}: not in the dictionary`); }
  }
  for (const w of conj) if (!listed.has(w)) { bad++; console.log(`${lang}/conjunctions: the dictionary's conjunction ${w} is not listed`); }
}
console.log(`${checked} cells checked, ${bad} wrong`);
process.exit(bad ? 1 : 0);
