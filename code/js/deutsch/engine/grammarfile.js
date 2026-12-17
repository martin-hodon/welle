// A GRAMMAR FILE OF TABLES (data/rules/<lang>/verbs.txt, nouns.txt, adjectives.txt, articles.txt, pronouns.txt,
// prepositions.txt, word-order.txt of every language but German, whose files are its morphology's own): the tables the
// Rules view shows as the file writes them, a table a group --
//
//   # the comment lines just above a group: what the table is about (shown under its title)
//   tense.present:                          a group: its key (the page's word for it, data/ui: `tense.present`)
//   columns = yo | tú | él | nosotros | vosotros | ellos      (its columns' heads; none: no head)
//   # a comment just above a row: a note under the row's name
//   -ar @hablar.pres = -o ~ hablo | -as ~ hablas | ...         (a row: its name, the cells split by ` | `; a cell
//   hablar @hablar.pres = hablo | hablas | habla | ...         `ending ~ example`: the example under it)
//
// `@spec` (not shown but as the row's formula where it joins forms with `+`): what the row's cells ARE in the
// language's engine -- tests/deutsch/grammarcheck.mjs makes each and compares: a cell `-o` the form's ending, any
// other cell the form itself (`a / b` either), `-` none. Specs: `WORD.FORM` (+ `WORD.FORM` ...: a form a person, joined
// by spaces), `noun:WORD.sg|pl`, `adj:WORD.GENDER`, `agree:WORD` (m, f, m pl, f pl), `pron:CODE`, `det:CODE` (the
// realizer's rules/neutral.txt rows). Lines outside a group and without ` = ` (adjectives.txt's order) are not tables.
//
//   parseGrammarFile(text) -> [{ key, help, columns, rows: [{ label, note, spec, cells }] }]

export function parseGrammarFile(text) {
  const out = []; let g = null, note = [];
  for (const raw of text.split("\n")) {
    const s = raw.trim();
    if (!s) { note = []; continue; }
    if (s.startsWith("#")) { if (!/^#\s*-{3,}/.test(s)) note.push(s.replace(/^#\s?/, "")); continue; }   // (not a ruler: # ---- verbs ----)
    const h = s.match(/^([a-z][\w.-]*):$/);
    if (h) { out.push(g = { key: h[1], help: note.join(" "), columns: [], rows: [] }); note = []; continue; }
    const at = s.indexOf(" = ");
    if (!g || at < 0) { note = []; continue; }
    const left = s.slice(0, at).trim(), cells = s.slice(at + 3).split(" | ").map((c) => c.trim());
    if (left === "columns") { g.columns = cells; note = []; continue; }
    const m = left.match(/^(.*?)\s*@(\S+)$/);
    g.rows.push({ label: m ? m[1] : left, spec: m ? m[2] : "", note: note.join(" "), cells });
    note = [];
  }
  return out;
}
// (a row's formula as shown: haber.pres+hablar.pp -> haber.pres + pp -- the example verb's own forms by their name only)
export const formula = (spec) => (spec.includes("+") ? spec.split("+").map((x, i, all) => (i && x.split(".")[0] === all.at(-1).split(".")[0] ? x.split(".").slice(1).join(".") : x)).join(" + ") : "");
