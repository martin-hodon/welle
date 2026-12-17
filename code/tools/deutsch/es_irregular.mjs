// SPANISH IRREGULAR VERBS' LIST, data/rules/es/irregular-verbs.txt, written again from the engine (es/morph.js with
// rules/es/irregular.txt and the dictionary's model and participle): every verb of the dictionary with one of the six
// forms the regular endings do not make, under what makes it irregular. The file's header (its lines before the first
// group) is kept. After a fix to irregular.txt or the dictionary: run it, then tests/deutsch/grammarcheck.mjs.
//
//   node code/tools/deutsch/es_irregular.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
globalThis.fetch = async (u) => { const p = path.join(ROOT, String(u)); return { ok: fs.existsSync(p), text: async () => fs.readFileSync(p, "utf8") }; };
const [head, ...lines] = fs.readFileSync(`${ROOT}/generated/dictionaries/es/dict.tsv`, "utf8").trim().split("\n");
const cols = head.split("\t");
const M = await import(pathToFileURL(`${ROOT}/code/js/deutsch/es/morph.js`));
const m = await M.loadMorphology("data/rules/es/irregular.txt");
const PARTS = [["pres", 0], ["pres", 2], ["pret", 0], ["fut", 0], ["pp", 2], ["ger", 2]];
const seen = new Map(), order = [];
for (const l of lines) {
  const f = l.split("\t"), e = Object.fromEntries(cols.map((c, i) => [c, f[i] ?? ""]));
  if (e.pos !== "V" || /\s/.test(e.word)) continue;
  const inf = e.word.replace(/se$/, "");
  if (!/(ar|er|ir|ír)$/.test(inf) || seen.has(inf)) continue;
  const o = { model: e.model, pp: e.forms };
  const forms = PARTS.map(([t, p]) => m.conj(inf, t, p, o)), reg = PARTS.map(([t, p]) => m.conj(inf, t, p, { regular: true }));
  if (forms.every((x, i) => x === reg[i])) continue;
  const ir = m.irregular(inf) ?? {}, model = (e.model && e.model !== "irr" ? e.model : "") || ir.model || "";
  const diff = forms.map((x, i) => x !== reg[i]);
  // (its group: the first that fits)
  const plain = (x) => x.normalize("NFD").replace(/[\u0301]/g, "").normalize("NFC");
  const g = /uyo$/.test(forms[0]) && !/uyo$/.test(reg[0]) ? "-uir: y"
    : plain(forms[0]) === reg[0] && forms[0] !== reg[0] ? (/í/.test(forms[0]) ? "i > í" : "u > ú")
    : ir.pretstem ? "strong preterite"
    : model === "c>zc" ? "-zco" : model && !ir.pret ? model.replace(">", " > ")
    : ir.pres || ir.pret ? "own forms"
    : /go$/.test(forms[0]) && !/go$/.test(reg[0]) ? "-go"
    : /zco$/.test(forms[0]) ? "-zco"
    : diff[4] && !diff.some((d, i) => d && i !== 4) ? "participle"
    : diff[3] ? "future" : "other";
  seen.set(inf, { g, forms }); order.push(inf);
}
const GROUPS = ["own forms", "strong preterite", "-go", "-zco", "e > ie", "o > ue", "e > i", "u > ue", "i > ie", "-uir: y", "i > í", "u > ú", "participle", "future", "other"];
// (a prefixed verb whose forms are its base's with the prefix -- mantener, devolver -- is left out: its base is here)
for (const v of [...order]) for (const b of order) if (b !== v && v.endsWith(b) && seen.has(b) && seen.get(v).forms.every((f, i) => f === v.slice(0, -b.length) + seen.get(b).forms[i])) { seen.delete(v); order.splice(order.indexOf(v), 1); break; }
const by = new Map(GROUPS.map((g) => [g, []]));
for (const v of order) { const x = seen.get(v); (by.get(x.g) ?? by.set(x.g, []).get(x.g)).push(v); }
const FILE = `${ROOT}/data/rules/es/irregular-verbs.txt`, old = fs.readFileSync(FILE, "utf8").split("\n");
let out = old.slice(0, old.findIndex((l) => /^[^#=]+:$/.test(l.trim()))).join("\n").replace(/\n+$/, "\n");
for (const [g, vs] of by) {
  if (!vs.length) continue;
  out += `\n${g}:\n` + vs.map((v) => `${v.padEnd(14)}= ${seen.get(v).forms.join(" / ")}`).join("\n") + "\n";
  console.log(g, vs.length);
}
fs.writeFileSync(FILE, out);
