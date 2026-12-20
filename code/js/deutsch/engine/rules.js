// THE GRAMMAR'S RULES (the Rules view of the grammar page): the grammar files of data/rules/<lang>/, to look up -- a
// SECTION chosen (#rules-what), then what of it (#rules-type), shown in the card's place as tables. German, a file a
// section (each table as the file writes it, nothing added):
//   VERBS         verbs.txt: each kind of form its rules, the standard first, then its exceptions -- the word ending,
//                 the cut, the ending for each person; the tenses, moods and voices of more than one verb, conjugated
//                 with the file's example verbs; the verbs with forms of their own (sein, haben, the modals)
//   IRREGULAR VERBS     irregular-verbs.txt, by group
//   NOUNS         nouns.txt: the genitive's -s or -es, the n-declension, the mixed one
//   ADJECTIVES    adjectives.txt: the endings after der (weak), after ein (mixed), alone (strong); the comparison; the
//                 stem before an ending; those with no ending, own stems, the ordinals; irregular-adjectives.txt
//   ARTICLES      articles.txt: der die das; the der-words' and the ein-words' endings
//   PRONOUNS      pronouns.txt: personal, indefinite and demonstrative, reflexive, relative, possessive, question words
//   PREPOSITIONS  prepositions.txt: by case, the contractions, the da-words, her-/hin-/r-; the words that take one
//   CONJUNCTIONS  conjunctions.txt: by where the verb goes, each with an example
//   WORD ORDER    grammar.txt: the clauses field by field, the front field, the middle field's order, the phrases;
//                 adjectives.txt: the adjectives' order
//   WORD FORMATION  derive.txt;  IN SHORT  notes.txt: each structure's rule in a line
// The rule examples (the commonest word a rule is for) and the meanings of a list's words come from the dictionary
// where it is loaded; everything else from the files alone. Every other language: a section a grammar file of tables
// (verbs.txt, nouns.txt, adjectives.txt, articles.txt, pronouns.txt, prepositions.txt, word-order.txt:
// engine/grammarfile.js), each group a table as the file writes it, with its lists (irregular verbs, irregular
// comparisons, the prepositions' words, conjunctions.txt). Every language: the sections its files have. The
// tables of a section share their columns. A word of a list clicked opens it in the dictionary.
//
//   await showRules(lang, dict)
import { t, has } from "./text.js";
import { overviewBox } from "./ui.js";
import { listKinds, listLabel, listOf, loadLists, fileForms, fileColumns } from "./lists.js";
import { ruleTables, table, raw, det, adj, degree, finite, participle, infinitive, noun, regularForm, subj2Own } from "../de/morph.js";
import { parseAdjOrder } from "./adjorder.js";
import { parseGrammarFile, formula } from "./grammarfile.js";
import { shown } from "./data.js";

const $ = (id) => document.getElementById(id);
const node = (tag, cls, ...kids) => { const x = document.createElement(tag); if (cls) x.className = cls; for (const k of kids) if (k != null) x.append(k); return x; };
const KEY = "grammar:rules";
let state = (() => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; } })();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* (storage blocked) */ } };
const label = (key, fallback) => (has(key) ? t(key) : fallback ?? key);

const PERSONS = ["ich", "du", "er/sie", "wir", "ihr", "sie"], PERSON_KEYS = ["1sg", "2sg", "3sg", "1pl", "2pl", "3pl"];   // (German's own words for the persons, cases and genders)
const CASES = ["nom", "acc", "dat", "gen"], CASE_NAME = { nom: "Nom.", acc: "Akk.", dat: "Dat.", gen: "Gen.", A: "Akk.", D: "Dat.", G: "Gen." };
const GENDERS = ["m", "f", "n", "pl"], GENDER_NAME = { m: "m", f: "f", n: "n", pl: "Pl." };
const byRank = (a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1) || a.order - b.order;
let made = null;   // (German's rule tables, made once: the examples looked for over its whole dictionary)
const rulesOf = (dict) => (made ??= ruleTables([...(dict?.entries ?? [])].sort(byRank)));
// (a language's grammar file as text, once; "" where it has none)
const texts = {};
const fileText = (lang, name) => (texts[`${lang}/${name}`] ??= fetch(`data/rules/${lang}/${name}.txt`).then((r) => (r.ok ? r.text() : "")).catch(() => ""));
// (every other language: its grammar files of tables, a section a file -- code/js/deutsch/engine/grammarfile.js)
const FILE_OF = { V: "verbs", N: "nouns", AN: "adjectives", ART: "articles", P: "pronouns", PRE: "prepositions", ORDER: "word-order" };
const groupsOf = async (lang, name) => parseGrammarFile(await fileText(lang, name));
const titleOf = (key) => label(key, key.replace(/[.-]/g, " "));
const commonest = (dict, pos, ok) => [...(dict?.entries ?? [])].filter((e) => e.pos === pos && ok(e)).sort(byRank)[0] ?? null;

// ---- THE SECTIONS: [value, label, its own tables [[value, label]], its list [label, [[value, label]]] | null] -- a
// list's values `list:WHAT:` and its type
async function sections(lang, dict) {
  const lists = listKinds(lang), de = lang === "de", out = [];
  const list = (what) => {
    if (!lists.includes(what)) return null;
    const got = listOf(lang, dict, what, "");
    return [listLabel(what), [[`list:${what}:`, got.types ? got.types[0].label : `${listLabel(what)} (${got.rows.length})`], ...(got.types ?? []).slice(1).map((x) => [`list:${what}:${x.value}`, x.label])]];
  };
  const of = (pairs) => pairs.map(([v, k]) => [v, t(k)]);
  const tables = async (sec) => (de || !FILE_OF[sec] ? [] : (await groupsOf(lang, FILE_OF[sec])).map((g, i) => [`file:${FILE_OF[sec]}:${i}`, titleOf(g.key)]));
  const put = async (sec, label, own = [], lst = null) => { const all = [...own, ...(await tables(sec))]; if (all.length || lst) out.push([sec, label, all, lst]); };
  if (de) out.push(["V", t("pos.V"), [...of([["rule:stem", "rule.stem"], ["endings", "rule.endings"], ["joins", "rule.joins"]]),
    ...of([["tense:indicative", "tense.indicative"], ["tense:subjunctive", "tense.subjunctive"], ["tense:passive", "tense.passive"], ["tense:passive-subjunctive", "tense.passive-subjunctive"], ["subj2-own", "verb.subj2-own"], ["own", "verb.own"]])], null]);
  if (!de) await put("V", t("pos.V"));
  if (lists.includes("irregular")) out.push(["IRR", listLabel("irregular"), [], list("irregular")]);
  if (!de) {
    await put("N", t("pos.N"));
    await put("AN", t("pos.AN"));
    if (lists.includes("irregular-adj")) out.push(["IRRA", listLabel("irregular-adj"), [], list("irregular-adj")]);
    await put("ART", t("pos.ART"));
    await put("P", t("pos.P"));
  }
  if (de) {
    out.push(["N", t("pos.N"), of([["noun:genitive", "noun.genitive"], ["noun:weak", "noun.weak"], ["noun:mixed", "noun.mixed"]]), null]);
    out.push(["AN", t("pos.AN"), of([["adj:weak", "adj.weak"], ["adj:mixed", "adj.mixed"], ["adj:strong", "adj.strong"], ["adj:comparison", "adj.comparison"], ["rule:adj-stem", "rule.adj-stem"], ["adj:other", "adj.other"]]), null]);
    // (the irregular comparisons a section of their own after the adjectives, as the irregular verbs after the verbs --
    //  2026-12-18, the user's: "have irregular adjectives as separate section in grammar - as we have verbs")
    if (lists.includes("irregular-adj")) out.push(["IRRA", listLabel("irregular-adj"), [], list("irregular-adj")]);
    out.push(["ART", t("pos.ART"), of([["art:def", "art.def"], ["art:der", "art.der"], ["art:ein", "art.ein"]]), null]);
    out.push(["P", t("pos.P"), of([["pron:personal", "pron.personal"], ["pron:other", "pron.other"], ["pron:reflexive", "pron.reflexive"], ["pron:relative", "pron.relative"], ["pron:possessive", "pron.possessive"], ["pron:wh", "pron.wh"]]), null]);
  }
  if (!de) await put("PRE", t("pos.PRE"), [], list("prep"));
  else out.push(["PRE", t("pos.PRE"), of([["prep:cases", "prep.cases"], ["prep:contractions", "prep.contractions"], ["prep:da", "prep.da-words"], ["prep:direction", "prep.direction"]]), list("prep")]);
  if (lists.includes("conj")) out.push(["CON", t("conjunctions"), [], list("conj")]);
  const order = [...(de ? of([["order:clauses", "order.clauses"], ["order:front", "order.front"], ["order:middle", "order.middle"], ["order:phrases", "order.phrases"]]) : await tables("ORDER")),
    ...(((o) => o.before.length + o.after.length)(parseAdjOrder(await fileText(lang, "adjectives"))) ? [["order:adjectives", t("order.adjectives")]] : [])];
  if (order.length) out.push(["ORDER", t("rules-order"), order, null]);
  if ((await fileText(lang, "derive")).trim()) out.push(["DERIVE", t("rules-derive"), [["derive", t("rules-derive")]], null]);
  if ((await fileText(lang, "notes")).trim()) out.push(["NOTES", t("rules-notes"), [["notes", t("rules-notes")]], null]);
  return out;
}
const own = (sec) => sec[2].map(([v]) => v);

export async function showRules(lang, dict) {
  await loadLists(lang);
  const secs = await sections(lang, dict);
  const what = secs.some((s) => s[0] === state[lang]?.what) ? state[lang].what : secs[0][0];
  const sec = secs.find((s) => s[0] === what);
  const values = [...own(sec), ...(sec[3]?.[1].map(([v]) => v) ?? [])];
  const type = values.includes(state[lang]?.type) ? state[lang].type : own(sec).length ? "" : values[0];
  const choose = (w, ty) => { state[lang] = { what: w, type: ty }; keep(); showRules(lang, dict); };
  $("rules-what").replaceChildren(...secs.map(([v, l]) => new Option(l, v)));
  $("rules-what").value = what;
  $("rules-what").onchange = () => choose($("rules-what").value, "");
  // (the second select: every table of the section, each table, then its list and the list's types -- a list alone:
  //  its types as they are; a section of one table and no list: none)
  const many = own(sec).length > 1 || (own(sec).length && sec[3]);
  const opts = many ? [new Option(t("rules-all-kinds"), ""), ...sec[2].map(([v, l]) => new Option(l, v))] : [];
  if (sec[3]) { const os = sec[3][1].map(([v, l]) => new Option(l, v)); if (own(sec).length) { const g = document.createElement("optgroup"); g.label = sec[3][0]; g.append(...os); opts.push(g); } else opts.push(...os); }
  $("rules-type").replaceChildren(...opts); $("rules-type").hidden = !opts.length;
  $("rules-type").value = type;
  $("rules-type").onchange = () => choose(what, $("rules-type").value);
  const box = overviewBox("rules");
  if (type.startsWith("list:")) { const [, w, ty] = type.split(":"); return showList(box, lang, dict, w, ty); }
  if (!type && what === "V" && lang === "de") box.append(node("p", "mute ov-help", t("rules-forms-help")));
  for (const ty of type ? [type] : own(sec)) await showTable(box, lang, dict, ty);
}

async function showTable(box, lang, dict, type) {
  const [kind, name] = type.split(":");
  if (kind === "file") return showFileTable(box, lang, name, Number(type.split(":")[2]));
  if (kind === "rule") return showForms(box, dict, name);
  if (kind === "tense") return showTenses(box, lang, name);
  if (kind === "own") return showOwn(box);
  if (kind === "subj2-own") return showSubj2Own(box, dict);
  if (kind === "endings") return showEndings(box, dict);
  if (kind === "joins") return showJoins(box, dict);
  if (kind === "noun") return showNouns(box, dict, name);
  if (kind === "adj") return showAdj(box, dict, name);
  if (kind === "art") return showArticles(box, name);
  if (kind === "pron") return showPronouns(box, name);
  if (kind === "prep") return showPrepositions(box, name);
  if (kind === "order") return showOrder(box, lang, name);
  if (kind === "derive") return showDerive(box, lang);
  if (kind === "notes") return showNotes(box, lang);
}

// ---- A TABLE: a head column, then 4 columns (every table but the verbs' and the clauses': they line up), a cell
// `text` or [text, example]; `span`: a row's one cell over them all; `help`: the file's words about it, under the title
function grid(box, title, heads, rows, { span = false, help = null, n = 4 } = {}) {
  if (title) box.append(node("h3", "", title));
  if (help) box.append(node("p", "mute rules-help", help));
  const cell = (c) => (Array.isArray(c) ? node("td", "", node("code", "", c[0]), c[1] ? node("div", "rule-example", c[1]) : null) : node("td", "", c ?? ""));
  const fill = (k) => (k < n ? [Object.assign(node("td", "", ""), { colSpan: n - k })] : []);
  const cols = node("colgroup", "", node("col", "col-head"), ...Array.from({ length: n }, () => Object.assign(node("col", "col-cell"), { style: `width: ${84 / n}%` })));
  const head = heads.length ? node("thead", "", node("tr", "", node("th", "", ""), ...heads.map((h) => node("th", "", h)), ...fill(heads.length))) : null;
  const body = node("tbody", "", ...rows.map(([lab, cells]) => node("tr", "", node("th", "row-head", lab),
    ...(span ? [Object.assign(cell(cells[0]), { colSpan: n })] : [...cells.map(cell), ...fill(cells.length)]))));
  box.append(node("div", "table-wrap", node("table", "rules-table rules-grid", cols, head, body)));
}
// ---- A TABLE OF A GRAMMAR FILE (every language but German): the group's rows as the file writes them -- a row's name
// (its note, its formula under it), its cells (`ending ~ example`: the example under the ending; `-` none); the tables
// of one file as wide as its widest, so that their columns line up
async function showFileTable(box, lang, name, i) {
  const groups = await groupsOf(lang, name), g = groups[i];
  if (!g) return;
  const n = Math.max(4, ...groups.map((x) => Math.max(x.columns.length, ...x.rows.map((r) => r.cells.length))));
  const span = !g.columns.length && g.rows.every((r) => r.cells.length === 1);
  const cell = (c) => (c === "-" ? "" : c.includes(" ~ ") ? c.split(" ~ ").map((x) => x.trim()) : [c, ""]);
  const head = (r) => { const f = formula(r.spec), sub = [r.note, f].filter(Boolean).join(" · "); return sub ? node("span", "", r.label, node("div", "rule-example", sub)) : r.label; };
  grid(box, titleOf(g.key), g.columns.map((c) => (c === "-" ? "" : c)), g.rows.map((r) => [head(r), r.cells.map(cell)]), { span, help: g.help || null, n });
}
const caseRows = (rows, example) => CASES.map((k) => [CASE_NAME[k], (rows.find((r) => r.key === k)?.cells ?? []).map((c, gi) => [c, example?.(k, GENDERS[gi]) ?? ""])]);
const genderHeads = GENDERS.map((g) => GENDER_NAME[g]);
const words = (key) => table(key)[0]?.cells.join(", ") ?? "";

// ---- VERBS: a table a kind of form (every table the same columns -- the ending, the cut, six persons; a table of one
// form has it under the first person, the rest of the row empty)
// (the persons' COLUMNS: wir and sie one -- the same in every tense; in the subjunctive ich and er/sie one too)
const COLS = [[0], [1], [2], [3, 5], [4]], SUBJ_COLS = [[0, 2], [1], [3, 5], [4]];
const colHead = (c) => node("th", "", c.map((i) => PERSONS[i]).join(", "));
const verbCols = (cols = COLS) => node("colgroup", "", node("col", "col-pattern"), node("col", "col-cut"), ...cols.map(() => Object.assign(node("col", "col-person"), { style: `width: ${72 / cols.length}%` })));
function showForms(box, dict, kind) {
  const { tables, named } = rulesOf(dict), T = tables.find((x) => x.kind === kind);
  if (!T) return;
  box.append(node("h3", "", t("rule." + kind)));
  const rest = () => (T.persons < COLS.length ? Object.assign(node("td", "", ""), { colSpan: COLS.length - T.persons }) : null);
  const head = node("tr", "", node("th", "", t("rule-ending")), node("th", "", t("rule-cut")),
    ...(T.persons > 1 ? COLS.slice(0, T.persons).map(colHead) : [node("th", "", t("rule-form"))]), rest());
  const body = T.rules.map((r) => {
    const ex = r.example;
    const pattern = node("td", "rule-pattern", node("code", "", r.head + (r.sound ? ` /${r.sound}/` : "")),
      ex ? node("div", "rule-example", ex.from !== ex.word ? `${ex.word} (${ex.from})` : ex.word) : null);
    const names = [...r.head.matchAll(/\{([\w-]+)\}/g)].map((m) => `{${m[1]}} = ${named[m[1]] ?? "?"}`);
    if (names.length) pattern.title = names.join("\n");
    const cells = [...Array(T.persons).keys()].map((i) => {
      const end = r.ends[Math.min(i, r.ends.length - 1)];
      const td = node("td", end === "." ? "rule-next" : "", node("code", "", end), ex ? node("div", "rule-example", ex.forms[i]) : null);
      if (end === ".") td.title = t("rule-next");
      return td;
    });
    return node("tr", r.standard ? "rule-standard" : "", pattern, node("td", "", node("code", "", r.cut)), ...cells, rest());
  });
  box.append(node("div", "table-wrap", node("table", "rules-table rules-forms", verbCols(), node("thead", "", head), node("tbody", "", ...body))));
}

// (the ENDINGS of the regular verb, a row a form: what it is made from -- the stem, a past, with the umlaut -- and its
//  ending for each person; under them the forms of a verb no join changes)
function showEndings(box, dict) {
  const { endings } = rulesOf(dict);
  box.append(node("h3", "", t("rule.endings")));
  const head = node("tr", "", node("th", "", ""), node("th", "", t("rule-from")), ...COLS.map(colHead));
  const body = endings.map((x) => {
    const ex = x.example, n = x.ends.length;
    const cells = (n > 1 ? COLS.map((c) => c[0]) : [0]).map((i) => node("td", "", node("code", "", x.ends[i]), ex ? node("div", "rule-example", ex.forms[i]) : null));
    return node("tr", "", node("td", "rule-pattern", t("rule." + x.kind), ex ? node("div", "rule-example", ex.word) : null),
      node("td", "", node("code", "", x.cut || (x.kind === "past-persons" ? "er …" : "-"))), ...cells, n === 1 ? Object.assign(node("td", "", ""), { colSpan: COLS.length - 1 }) : null);
  });
  box.append(node("div", "table-wrap", node("table", "rules-table rules-forms", verbCols(), node("thead", "", head), node("tbody", "", ...body))));
}
// (the JOINS of a stem and its ending, in their order: the stem's end, the ending's start, what they become, the forms
//  it is only in; examples, and the irregular verbs whose present says otherwise)
function showJoins(box, dict) {
  const { joins, named } = rulesOf(dict);
  box.append(node("h3", "", t("rule.joins")));
  const head = node("tr", "", ...["rule-join-stem", "rule-join-end", "rule-join-to", "rule-join-in", "rule-join-examples", "rule-join-except"].map((k) => node("th", "", t(k))));
  const body = joins.map((j) => {
    const stem = node("td", "rule-pattern", node("code", "", j.stem));
    const names = [...j.stem.matchAll(/\{([\w-]+)\}/g)].map((m) => `{${m[1]}} = ${named[m[1]] ?? "?"}`);
    if (names.length) stem.title = names.join("\n");
    const list = (xs) => node("td", "rule-example", xs.map((x) => `${x.form} (${x.word})`).join(", "));
    return node("tr", "", stem, node("td", "", node("code", "", j.end)), node("td", "", node("code", "", j.to)),
      node("td", "", j.kinds.split(/\s+/).filter(Boolean).map((k) => t("rule." + k)).join(", ")), list(j.examples), list(j.except));
  });
  box.append(node("div", "table-wrap", node("table", "rules-table rules-joins", node("thead", "", head), node("tbody", "", ...body))));
}

// THE TENSES (verbs.txt TENSE.*): each line a chain -- its parts said for each example verb, person by person (the
// example's forms: irregular-verbs.txt; its haben or sein: the example line's "(ist)")
function showTenses(box, lang, group) {
  const rows = table("tense." + group).filter((r) => r.key !== "example");
  const examples = (raw(`tense.${group}.example`) ?? "").split("|").map((x) => x.trim()).filter(Boolean).map((x) => {
    const [, word, aux] = x.match(/^(\S+)(?:\s*\((\w+)\))?/);
    return { word, ipa: "", pos: "V", forms: fileForms(lang, "irregular", word) ?? "", aux: aux ?? "hat" };
  });
  const verb = (w) => ({ word: w, ipa: "", pos: "V", forms: "" });
  const say = (chain, e, pi) => {
    const out = [];
    for (const p of chain.split(" + ").map((x) => x.trim())) {
      const [who, tense] = p.split(".");
      if (tense) {
        const f = finite(who === "verb" ? e : verb(who === "aux" ? (e.aux === "ist" ? "sein" : "haben") : who), tense, PERSON_KEYS[pi]);
        if (!f) return null;
        out.push(f.w);
      } else if (p === "part") out.push(participle(e).w);
      else if (p === "inf") out.push(infinitive(e).w);
      else if (p === "aux") out.push(e.aux === "ist" ? "sein" : "haben");
      else if (p === "worden") out.push(table("verb.passive-participle")[0]?.cells[0] ?? p);
      else out.push(p);
    }
    return out.join(" ");
  };
  const form = (key, e, pi) => { for (const alt of (raw(`tense.${group}.${key}`) ?? "").split(" / ")) { const w = say(alt, e, pi); if (w) return w; } return ""; };
  // (how much it is used -- verbs.txt TENSE.USE: spoken, written, rare -- after the tense's name)
  const use = (key) => { const u = raw(`tense.use.${group}.${key}`); return u ? node("span", "tense-use", ` (${t("tense-use." + u)})`) : null; };
  // (ONE TABLE a group: a tense its row, made of the first example verb -- but a tense with haben or sein (the perfects)
  //  a row for each example, one taking haben and one sein: machen (hat), kommen (ist))
  const cols = group.endsWith("subjunctive") ? SUBJ_COLS : COLS;
  box.append(node("h3", "", t("tense." + group)));
  const head = node("tr", "", node("th", "", ""), node("th", "", ""), ...cols.map(colHead));
  const body = rows.flatMap((r) => {
    // (also a tense of alternatives -- verb.subj2 / würde + inf: käme, würde machen -- a row for each example)
    const chain = raw(`tense.${group}.${r.key}`) ?? "", withAux = /(^|[\s+])aux(\.|\s|$)/.test(chain), both = examples.length > 1 && (withAux || chain.includes(" / "));
    return (both ? examples : examples.slice(0, 1)).map((e, k) => node("tr", k ? "" : "rule-first",
      node("td", "rule-pattern", ...(k ? [] : [label("tense." + r.key, r.key), use(r.key), node("div", "rule-example", chain)])),
      node("td", "rule-example", both && withAux ? `${e.word} (${e.aux})` : e.word),
      ...cols.map((c) => node("td", "", form(r.key, e, c[0])))));
  });
  box.append(node("div", "table-wrap", node("table", "rules-table rules-forms", verbCols(cols), node("thead", "", head), node("tbody", "", ...body))));
}
// (the KONJUNKTIV II OF ITS OWN: the verbs that say it so in everyday German -- sein, haben, werden, the modals,
//  wissen (paradigm.*.subj2), then verb.subj2-own (käme, ginge) -- each its er-form, every other person from it as in
//  the past; the rest würde + infinitive)
function showSubj2Own(box, dict) {
  box.append(node("h3", "", t("verb.subj2-own")));
  box.append(node("p", "mute rules-help", t("verb.subj2-own-help")));
  const own = table("paradigm").filter((r) => r.key.endsWith(".subj2")).map((r) => [r.key.split(".")[0], r.cells[2]]);
  const rest = [...subj2Own().keys()].filter((v) => !own.some(([w]) => w === v)).map((v) => {
    const e = commonest(dict, "V", (x) => x.word === v);
    return [v, e ? finite(e, "subj2", "3sg")?.w ?? "" : ""];
  });
  const all = [...own, ...rest], n = 4, rows = [];
  for (let k = 0; k < all.length; k += n) rows.push(all.slice(k, k + n));
  const body = rows.map((r) => node("tr", "", ...r.flatMap(([v, f]) => [node("td", "rule-example", v), node("td", "", node("b", "", f))]),
    ...(r.length < n ? [Object.assign(node("td", "", ""), { colSpan: 2 * (n - r.length) })] : [])));
  box.append(node("div", "table-wrap", node("table", "rules-table rules-subj2", node("tbody", "", ...body))));
}

// (the VERBS NO RULE MAKES -- paradigm.* -- only what neither the rules nor the other tables give: not a past (its
//  er-form is on the irregular verbs' list, every person from it), not a Konjunktiv II (the table above), not a present
//  the modals' rule makes -- ich as er, du er + -st: kann, kannst; weiß, weißt -- nor one the rules make (tue, tust);
//  a plural only where it is its own -- sein's sind, seid)
function showOwn(box) {
  box.append(node("h3", "", t("verb.own")));
  const rows0 = table("paradigm"), verbs0 = [...new Set(rows0.map((r) => r.key.split(".")[0]))];
  const sg = (r) => r.cells.slice(0, 3);
  const modal = (c) => c[0] === c[2] && (c[1] === c[2] + "st" || (/[sß]$/.test(c[2]) && c[1] === c[2] + "t"));
  const ruled = (v, tense, c) => [0, 1, 2].every((i) => c[i] === regularForm(v, tense, PERSON_KEYS[i]));
  const rows = rows0.filter((r) => { const [v, tense] = r.key.split("."), c = sg(r);
    return tense !== "subj2" && tense !== "past" && !(tense === "present" && modal(c)) && !ruled(v, tense, c); });
  const verbs = verbs0.filter((v) => rows.some((r) => r.key.startsWith(v + ".")));
  const head = node("tr", "", node("th", "", ""), node("th", "", ""), ...COLS.map(colHead));
  const ownPlural = new Set(verbs.filter((v) => rows0.some((r) => r.key.startsWith(v + ".") && [3, 4].some((i) => (r.cells[i] ?? "") !== regularForm(v, r.key.split(".")[1], PERSON_KEYS[i])))));
  const plural = (v, r, i) => (i >= 3 && !ownPlural.has(v) ? "" : r.cells[i] ?? "");
  const body = verbs.flatMap((v) => rows.filter((r) => r.key.startsWith(v + ".")).map((r, i) =>
    node("tr", i ? "" : "rule-first", node("td", "rule-pattern", i ? "" : node("code", "", v)), node("td", "rule-example", label("tense." + r.key.split(".")[1])),
      ...COLS.map((c) => node("td", "", plural(v, r, c[0]))))));
  box.append(node("p", "mute rules-help", t("verb.own-help")));
  box.append(node("div", "table-wrap", node("table", "rules-table rules-forms", verbCols(), node("thead", "", head), node("tbody", "", ...body))));
}

// ---- NOUNS (nouns.txt): the lists of the file, each a row as written; the first word's four cases where the
// dictionary has it
function showNouns(box, dict, name) {
  const rows = table("noun"), row = (k) => [k, [rows.find((r) => r.key === k)?.cells.join(", ") ?? ""]];
  const declined = (word) => {
    const e = commonest(dict, "N", (x) => x.word === word);
    return e ? [[`der ${word}`, CASES.map((k) => [`${det("def", k, "m")?.w ?? ""} ${noun(e, k, "sg", "weak", "m").w}`, ""])]] : [];
  };
  const first = (k) => rows.find((r) => r.key === k)?.cells[0];
  if (name === "genitive") return grid(box, t("noun.genitive"), [], [row("gen-es-after"), row("gen-s-only")], { span: true });
  if (name === "weak") {
    grid(box, t("noun.weak"), [], [row("weak-endings"), row("weak-words"), row("not-weak")], { span: true });
    const ex = declined(first("weak-words"));
    return ex.length && grid(box, "", CASES.map((k) => CASE_NAME[k]), ex);
  }
  grid(box, t("noun.mixed"), [], [row("mixed")], { span: true });
  const ex = declined(first("mixed"));
  if (ex.length) grid(box, "", CASES.map((k) => CASE_NAME[k]), ex);
}

// ---- ADJECTIVES (adjectives.txt): the endings by case x gender, each with an example -- after der (der gute), ein (ein
// guter; Pl.: keine guten), alone (guter); the comparison by the rules (the dictionary's commonest adjectives that
// follow them, -sten and -esten -- not one in -er, a comparative's look: weiter); those with no ending, own stems, the ordinals
function showAdj(box, dict, decl) {
  if (decl === "comparison") {
    const regular = (est) => commonest(dict, "AN", (e) => !e.comparison && !/ |er$/.test(e.word) && degree(e, "sup").w.endsWith("est") === est);
    const rows = [false, true].map(regular).filter(Boolean).map((e) => [e.word, [[degree(e, "comp").w, ""], [`am ${degree(e, "sup").w}en`, ""], [`der ${degree(e, "sup").w}e`, ""]]]);
    return grid(box, t("adj.comparison"), [t("adj.comp"), t("adj.sup"), ""], rows);
  }
  if (decl === "other") {
    const stems = table("adj").filter((r) => r.key.startsWith("stem.")).map((r) => [r.key.slice(5), [r.cells[0]]]);
    return grid(box, t("adj.other"), [], [["invariant", [words("adj.invariant")]], ...stems, ["ordinal", [words("ordinal")]]], { span: true });
  }
  const gut = { word: "gut", ipa: "", pos: "AN" };
  const art = (k, g) => (decl === "weak" ? det("def", k, g)?.w : decl === "mixed" ? (det("indef", k, g) ?? det("kein", k, g))?.w : "") ?? "";
  grid(box, t("adj." + decl), genderHeads, caseRows(table("ending.adj." + decl), (k, g) => `${art(k, g)} ${adj(gut, decl, k, g).w}`.trim()));
}
// ---- ARTICLES (articles.txt): der die das; the der-words' endings (dieser), the ein-words' (ein; kein in the plural)
function showArticles(box, name) {
  if (name === "def") return grid(box, t("art.def"), genderHeads, caseRows(table("det.def")));
  if (name === "der") return grid(box, `${t("art.der")} · ${table("derword").map((r) => r.key + "-").join(", ")}`, genderHeads, caseRows(table("ending.der"), (k, g) => det("der-word", k, g, "dies")?.w));
  grid(box, `${t("art.ein")} · ${table("einword").map((r) => r.key).join(", ")}`, genderHeads, caseRows(table("ending.ein"), (k, g) => (det("indef", k, g) ?? det("kein", k, g))?.w));
}
// ---- PRONOUNS (pronouns.txt): each row by its key in the file (1sg, 3sg.m, formal; man)
const PERSONAL = ["1sg", "2sg", "3sg.m", "3sg.f", "3sg.n", "1pl", "2pl", "3pl", "formal"];
function showPronouns(box, name) {
  const caseHeads = (n) => CASES.slice(0, n).map((k) => CASE_NAME[k]);
  const rowsOf = (rows) => rows.map((r) => [r.key, r.cells]);
  if (name === "personal") return grid(box, t("pron.personal"), caseHeads(3), rowsOf(table("pron").filter((r) => PERSONAL.includes(r.key))));
  if (name === "other") return grid(box, t("pron.other"), caseHeads(3), rowsOf(table("pron").filter((r) => !PERSONAL.includes(r.key))));
  if (name === "reflexive") return grid(box, t("pron.reflexive"), [CASE_NAME.acc, CASE_NAME.dat], rowsOf(table("reflexive")));
  if (name === "relative") {   // (the definite article, but for its own lines: the dative plural, the genitive)
    const rel = table("relative"), def = table("det.def");
    return grid(box, t("pron.relative"), genderHeads, CASES.map((k) => [CASE_NAME[k], (rel.find((r) => r.key === k) ?? def.find((r) => r.key === k)).cells]));
  }
  if (name === "possessive")   // (whose: the possessor -> the stem, with the ein-endings: mein, meine, mein, meine)
    return grid(box, `${t("pron.possessive")} · Nom.`, genderHeads, table("possessive")[0].cells.map((c) => c.split(" ")).map(([who, stem]) => [who, GENDERS.map((g) => det("possessive", "nom", g, stem)?.w ?? "")]));
  if (name === "wh") return grid(box, t("pron.wh"), caseHeads(3), rowsOf(table("wh")));
}
// ---- PREPOSITIONS (prepositions.txt): by case, with the file's example; the words they make
function showPrepositions(box, name) {
  const caseName = (c) => c.split("/").map((x) => CASE_NAME[x] ?? x).join(" / ");
  if (name === "cases") return grid(box, t("prep.cases"), [], table("case").map((r) => [caseName(r.key), [[r.cells.join(", "), raw("example." + r.key) ?? ""]]]), { span: true });
  const pairs = (key) => table(key)[0].cells.map((c) => { const [a, b] = c.split(":"); return [a.replace(".", " + "), [[b.trim(), ""]]]; });
  if (name === "contractions") return grid(box, t("prep.contractions"), [], pairs("contraction"));
  if (name === "da") return grid(box, t("prep.da-words"), [], pairs("da-word"));
  // (a preposition a row, its her-, hin- and r- word in the columns: the file's lines)
  const lines = table("direction"), of = (c) => c.split(":").map((x) => x.trim());
  const preps = [...new Set(lines.flatMap((l) => l.cells.map((c) => of(c)[0])))];
  grid(box, t("prep.direction"), lines.map((l) => l.key + "-"), preps.map((p) => [p, lines.map((l) => l.cells.map(of).find(([q]) => q === p)?.[1] ?? "")]));
}

// ---- WORD ORDER (grammar.txt): its rules -- `NAME -> symbol ...`, each with the comment above it, as the file says it
function grammarRules(text) {
  const out = [];
  let note = [];
  for (const line of text.split("\n")) {
    const s = line.trim();
    if (!s) { note = []; continue; }
    if (s.startsWith("#")) { if (!/^#\s*-{3,}/.test(s)) note.push(s.replace(/^#\s?/, "")); continue; }   // (not a section's ruler: ---- phrases ----)
    const m = s.match(/^([A-Z][A-Z0-9]*)\s*->\s*(.*?)\s*(?:\{([\d/.]+)\})?\s*(@[\w-]+)?$/);
    if (m) out.push({ name: m[1], syms: m[2].split(/\s+/).filter(Boolean), weight: m[3] ?? "", feature: m[4] ?? "", note: note.join(" ") });
    note = [];
  }
  return out;
}
async function showOrder(box, lang, name) {
  const text = await fileText(lang, name === "adjectives" ? "adjectives" : "grammar");
  if (name === "adjectives") {   // (adjectives.txt: the kinds in their order, the noun's place among them, a word of each)
    const lines = text.split("\n").map((l) => l.trim()).filter((l) => /^[a-z]+\s+--/.test(l));
    const ex = text.split("\n").find((l) => /^#\s+e\.g\./.test(l))?.replace(/^#\s+e\.g\.\s*/, "");
    return grid(box, t("order.adjectives"), [], lines.map((l, i) => { const [k, w] = l.split(/\s+--\s+/); return [`${i + 1}. ${k}`, [[w ?? "", ""]]]; }), { span: true, help: ex });
  }
  const rules = grammarRules(text), clauses = text.match(/^CLAUSES:\s*(.*)$/m)?.[1].trim().split(/\s+/) ?? [];
  if (name === "clauses") {   // (the fields: before the finite verb, the finite verb in second place, the middle field, the end)
    box.append(node("h3", "", t("order.clauses")));
    const head = node("tr", "", node("th", "", ""), ...["field.front", "field.verb", "field.middle", "field.end"].map((k) => node("th", "", t(k))));
    const body = rules.filter((r) => clauses.includes(r.name)).map((r) => {
      const v = r.syms.indexOf("vfin"), mid = r.syms.indexOf("MIDDLE"), second = v >= 0 && (mid < 0 || v < mid);
      const front = r.syms.slice(0, second ? v : Math.max(mid, 0)), end = mid < 0 ? r.syms.slice(second ? v + 1 : 0) : r.syms.slice(mid + 1);
      const c = (xs) => node("td", "", xs.length ? node("code", "", xs.join(" ")) : "");
      return node("tr", "", node("td", "rule-pattern", node("code", "", r.name), r.note ? node("div", "rule-example", r.note) : null),
        c(front), c(second ? ["vfin"] : []), c(mid < 0 ? [] : ["MIDDLE"]), c(end));
    });
    const cols = node("colgroup", "", node("col", "col-order-name"), node("col", "col-order"), node("col", "col-order-verb"), node("col", "col-order"), node("col", "col-order"));
    box.append(node("div", "table-wrap", node("table", "rules-table rules-order", cols, node("thead", "", head), node("tbody", "", ...body))));
    return;
  }
  if (name === "front") {
    const fr = rules.filter((r) => r.name === "FRONT");
    return grid(box, t("order.front"), [t("order.weight"), ""], fr.map((r) => [r.syms.join(" "), [r.weight || "1", r.feature]]), { help: fr[0]?.note || null });
  }
  if (name === "middle") {
    const mid = rules.find((r) => r.name === "MIDDLE");
    return mid && grid(box, t("order.middle"), [], mid.syms.map((s, i) => [`${i + 1}.`, [[s, ""]]]), { span: true, help: mid.note });
  }
  grid(box, t("order.phrases"), [], rules.filter((r) => !clauses.includes(r.name) && !["FRONT", "MIDDLE"].includes(r.name)).map((r) => [r.name, [[r.syms.join(" "), r.note]]]), { span: true });
}

// ---- WORD FORMATION (derive.txt): `KIND TARGET < BASE : patterns -- label` -- a kind a row: what it makes from what,
// the patterns, what it means
async function showDerive(box, lang) {
  const rows = (await fileText(lang, "derive")).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => {
    const [main, meaning = ""] = l.split(/\s+--\s+/), m = main.match(/^(\S+)\s+(\S+)\s*<\s*(.+?)\s*:\s*(.*)$/);
    return m ? [m[1] === "COMPOUND" ? t("derive.compound") : m[1], [`${m[3]} → ${m[2]}`, [m[4], ""], meaning]] : null;
  }).filter(Boolean);
  grid(box, t("rules-derive"), [t("derive.from"), t("derive.how"), t("derive.means")], rows);
}
// ---- IN SHORT (notes.txt): each structure's rule in a line, with its example
async function showNotes(box, lang) {
  const rows = (await fileText(lang, "notes")).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.includes(" = ")).map((l) => {
    const at = l.indexOf(" = ");
    return [l.slice(0, at), [l.slice(at + 3)]];
  });
  grid(box, t("rules-notes"), [], rows, { span: true });
}

// (a conjunction's use: its example, under it what it joins and the comma -- joins clauses · comma)
const useOf = (u) => node("div", "rule-use", u.example, node("div", "rule-example", `${t(`conj.joins-${u.joins}`)} · ${t(`conj.${u.comma}`)}`));
// ---- A LIST: a row a word -- the word (to the dictionary, where it has it), what the list shows of it, its meanings;
// the same columns in every table. Every type of a list with types: a table each, under its name
function showList(box, lang, dict, what, type) {
  const got = listOf(lang, dict, what, type);
  const parts = !type && got.types && got.rows.some((r) => r.group) ? got.types.slice(1).map((x) => [x.label, got.rows.filter((r) => r.group === x.value)]) : [[null, got.rows]];
  box.append(node("p", "mute ov-help", `${listLabel(what)} · ${got.rows.length}`));
  if (fileColumns(lang, what)) box.append(node("p", "mute ov-help", fileColumns(lang, what).join(" · ")));   // (what each form is)
  const wide = what === "conj";   // (a sentence for each: the example's column the widest)
  for (const [title, rows] of parts) {
    if (title) box.append(node("h3", "", title));
    const body = rows.map(({ e, linked, sk, extra, uses, word: marked }) => {
      const word = marked ?? shown(e);   // (an irregular verb's infinitive with what is odd in it marked: lists.js)
      const a = linked ? Object.assign(node("a", "rule-link", word), { href: `#${lang}/${encodeURIComponent(e.id)}` }) : word;   // (the word in the dictionary)
      return node("tr", "", node("td", "rule-word", a), node("td", "rule-extra", ...(uses ? uses.map(useOf) : [extra])), node("td", "mute", sk.slice(0, 4).join(", ")));
    });
    const cols = node("colgroup", "", node("col", "col-word"), node("col", wide ? "col-sentence" : "col-extra"), node("col", wide ? "col-sk-narrow" : "col-sk"));
    box.append(rows.length ? node("div", "table-wrap", node("table", "rules-table rules-list", cols, node("tbody", "", ...body))) : node("p", "mute", t("no-results")));
  }
}
