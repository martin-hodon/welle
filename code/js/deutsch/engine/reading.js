// THE READING VIEW (deutsch.html #reading): a text pasted in a language is shown word by word; a word under the mouse shows what
// the dictionary knows of it -- the dictionary word it is a form of (läuft -> laufen) and which form it is (Präsens ·
// er/sie/es: engine/layouts.js), its meanings, its IPA; an English clitic (dog's, it's, don't) as the word and what the
// clitic is --, a click
// says it (speak.js, the form's own sound by the language's letter rules, engine/sounds.js), a 📖 in the tip opens its
// dictionary entry, and each paragraph has a 🔊 that reads it whole. Forms are found through an index of every word's
// forms (engine/wordforms.js, shared with the dictionary) built once for the language; Chinese text is cut into dictionary words by the longest match.
// The text is kept in the browser (localStorage) for the next visit.
import { loadLanguage, shown } from "./data.js";
import { LANGS } from "./langs.js";
import { onLearn, learning, el, chooseLearn } from "./header.js";
import { BOOK_LANGS } from "./books.js";
import { formsIndex, fold, ELISIONS } from "./wordforms.js";
import { cellsLabel } from "./layouts.js";
import { loadDerivations, derivationText } from "./derive.js";
import { loadSounds } from "./sounds.js";
import { loadCharMeanings } from "./hanzi.js";
import { createVoice, loadProsody, phrase } from "./speak.js";
import { t } from "./text.js";
import * as DE from "../de/morph.js";   // (pluralIPA: a German plural's sound)

const $ = (id) => document.getElementById(id);
const dicts = {}, voice = createVoice();
let lang = "de", dict = null;

// a language's dictionary with an index of every form it knows: form (folded) -> entries
async function loadLang(l) {
  if (dicts[l]) return dicts[l];
  const d = await loadLanguage(l);
  if (l === "de") await DE.loadMorphology("data/rules/de/");
  d.ipaOf = await loadSounds(`data/rules/${l}/sounds.txt`, new Map(d.entries.map((e) => [e.word, e])));
  await formsIndex(d, l);   // (every form -> its entries: engine/wordforms.js, shared with the dictionary)
  d.derive = (await loadDerivations(l)).derive;   // (a word it has not: a known word + a regular derivation -- roughly)
  d.maxLen = l === "zh" ? Math.max(...d.entries.map((e) => e.word.length)) : 0;
  if (l === "zh") d.charMeanings = await loadCharMeanings("data/dictionaries/zh/chars.txt");   // (a character that is no word: its meaning)
  return (dicts[l] = d);
}

// the text cut into tokens: words (letters, with ' and - inside) and the rest; Chinese by the longest dictionary word
function tokenize(text) {
  if (lang === "zh") {
    const out = [];
    for (let i = 0; i < text.length; ) {
      if (!/[一-鿿]/.test(text[i])) { const m = text.slice(i).match(/^[^一-鿿]+/); out.push({ w: m[0] }); i += m[0].length; continue; }
      let n = Math.min(dict.maxLen || 4, text.length - i);
      while (n > 1 && !dict.index.has(text.slice(i, i + n))) n--;
      out.push({ w: text.slice(i, i + n), word: true }); i += n;
    }
    return out;
  }
  const out = [], re = /\p{L}[\p{L}\p{M}'’-]*|[^\p{L}]+/gu;
  for (const m of text.matchAll(re)) {
    const el = ELISIONS[lang] && m[0].match(/^(\p{L}{1,5})['’](\p{L}.*)$/u);   // (d'un: d' + un -- when d' is an elided word)
    if (el && ELISIONS[lang][el[1].toLowerCase() + "'"]) { out.push({ w: el[1] + "'", word: true }, { w: el[2], word: true }); continue; }
    out.push({ w: m[0], word: /^\p{L}/u.test(m[0]) });
  }
  return out;
}
// what the dictionary knows of a token: the entries it is a form of (the word itself first, then its forms) -- none: the
// known words it is derived from (engine/derive.js: roughly -> rough + -ly), each hit with its `derived` reading
function know(w) {
  const k = fold(w.replace(/’/g, "'"));
  if (!dict.index.has(k) && lang === "en") { const c = clitic(k, w); if (c.length) return c; }
  const found = dict.index.get(k) ?? dict.index.get(k.replace(/'$/, "")) ?? [], low = w.replace(/’/g, "'").toLowerCase();
  const exactly = (h) => h.e.word.toLowerCase() === low || (h.cells ?? []).some((c) => c.form.toLowerCase() === low);
  const hits = found.some(exactly) ? found.filter(exactly) : found;   // (großen: groß, not Größe -- the index folds ö to o)
  if (!hits.length) return dict.derive(w, dict).slice(0, 2).map((x) => ({ e: x.e, cell: "", ipa: "", derived: x }));
  const exact = hits.filter((h) => fold(h.e.word) === k), rest = hits.filter((h) => fold(h.e.word) !== k);
  return [...exact, ...rest].sort((a, b) => a.e.freq - b.e.freq || a.e.rank - b.e.rank).slice(0, 5);
}
// ENGLISH CLITICS: a word with 's, ', n't, 're, 've, 'll, 'd or 'm -- the word's own hits, each with what the clitic is
// (`note`), then the dictionary words the clitic stands for (is, has, not ...: the forms index finds them, so the tip
// says which form). 's after a noun or a name is the possessive (dog's), after a pronoun or there / here / where ... it is
// "is" or "has" (it's), after let "us"; ' after a plural noun is its possessive (dogs')
const CLITICS = [[/^(.+)n't$/, "n't", ["not"]], [/^(.+)'s$/, "'s", null], [/^(.+s)'$/, "'", null], [/^(.+)'re$/, "'re", ["are"]],
                 [/^(.+)'ve$/, "'ve", ["have"]], [/^(.+)'ll$/, "'ll", ["will"]], [/^(.+)'d$/, "'d", ["would", "had"]], [/^(.+)'m$/, "'m", ["am"]]];
const NOT_BASE = { ca: "can", wo: "will", sha: "shall", ai: "am" };   // (can't, won't, shan't, ain't)
function clitic(k, w) {
  for (const [re, cl, means] of CLITICS) {
    const m = k.match(re);
    if (!m) continue;
    const base = cl === "n't" ? NOT_BASE[m[1]] ?? m[1] : m[1];
    let hits = dict.index.get(base) ?? [];
    if (cl === "n't") hits = hits.filter((h) => h.e.pos === "V");                     // (can't: the verb, not the tin)
    const noun = hits.some((h) => h.e.pos === "N"), closed = hits.some((h) => /^(P|AV|CON|ART)$/.test(h.e.pos));
    if (cl === "'" && !noun) return [];                                               // (a closing quote: 'this')
    const stands = cl === "'s" ? (base === "let" ? ["us"] : closed ? ["is", "has"] : null) : means;
    const note = stands ? `${cl} = ${stands.join(" / ")}` : cl === "'s" ? "possessive (or 's = is / has)" : "possessive";
    // (the word's own forms only for a noun -- dog's: singular, dogs': plural; dog's: the noun, not to dog)
    const own = (stands ? hits : hits.filter((h) => h.e.pos === "N" || !noun)).map((h) => ({ ...h, note, cells: h.e.pos === "N" ? h.cells : [] }));
    const meant = (stands ?? []).flatMap((s) => (dict.index.get(s) ?? []).filter((h) => /^(V|AV|PAR|P)$/.test(h.e.pos))
      .map((h) => ({ ...h, note: base !== m[1] ? `${k} = ${base} ${s}` : `${cl} = ${s}` })));   // (won't = will not)
    if (!own.length && !meant.length && !stands) return [{ e: null, note: `${w.slice(0, w.length - cl.length)} + ${cl} · ${note}` }];   // (John's: a name)
    return [...own, ...meant].slice(0, 5);
  }
  return [];
}
// how a token sounds: the entry's IPA for the word itself, else the form by the letter rules, else nothing
const soundOf = (w, hit) => (hit?.e && fold(hit.e.word) === fold(w) ? hit.e.ipa : hit?.ipa || dict.ipaOf(w) || hit?.e?.ipa || "");

// ---- the page --------------------------------------------------------------------------------------------------------------
let tip = null, tipFor = null;
function showTip(span, hits) {
  hideTip();
  tip = el("div", "tip");
  const asChar = hits.length ? [] : dict.charMeanings?.get(span.textContent) ?? [];   // (data/dictionaries/zh/chars.txt: 们 [men] = ...)
  for (const r of asChar) tip.append(el("div", "tip-word", span.textContent, el("span", "tip-pos", ` ${r.pinyin}`)), el("div", "", r.meanings.join(", ")));
  if (!hits.length && !asChar.length) tip.append(el("div", "tip-word mute", "?"));
  for (const h of hits.slice(0, 4)) {
    if (!h.e) { tip.append(el("div", "tip-gram", h.note)); continue; }   // (no word of the dictionary: what is known of the form)
    if (h.derived) tip.append(el("div", "tip-derived", `${span.textContent} = ${derivationText(h.derived)}`));
    const e = h.e, head = el("div", "tip-word", shown(e), el("span", "tip-pos", ` ${e.pos}`));
    const a = el("a", "tip-open", "📖"); a.href = `#${lang}/${encodeURIComponent(e.id)}`;   // (the dictionary view, on this page) a.title = t("dictionary"); head.append(" ", a);
    tip.append(head);
    tip.append(el("div", "tip-ipa", (e.pinyin ? e.pinyin + " · " : "") + (e.ipa ? `[${e.ipa}]` : "")));
    const w = span.textContent.toLowerCase(), cells = h.cells ?? [], exact = cells.filter((c) => c.form.toLowerCase() === w);   // (läuft, not lauft)
    const form = fold(e.word) !== fold(w) ? cellsLabel(lang, e.pos, (exact.length ? exact : cells).map((c) => c.cell)) : "";   // (which form of it the word is)
    const gram = [h.note, form].filter(Boolean).join(" · ");
    if (gram) tip.append(el("div", "tip-gram", gram));
    tip.append(el("div", "tip-sk", e.sk.slice(0, 3).join(", ")));
  }
  document.body.append(tip);
  const r = span.getBoundingClientRect(), tw = tip.offsetWidth;
  tip.style.left = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + window.scrollX)) + "px";
  tip.style.top = (r.bottom + window.scrollY + 6) + "px";
  tipFor = span;
}
function hideTip() { tip?.remove(); tip = null; tipFor = null; }

function renderText(text) {
  const out = $("text"); out.replaceChildren();
  for (const para of text.split(/\n\s*\n|\n/)) {
    if (!para.trim()) continue;
    const toks = tokenize(para), p = el("p", "para"), sayAll = el("button", "say-para", "🔊");
    sayAll.title = t("say-again");
    sayAll.onclick = () => { const words = toks.filter((x) => x.word).map((x) => { const h = know(x.w)[0]; return { w: x.w, ipa: soundOf(x.w, h) }; }); voice.say(phrase(words, voice.prosody)); document.body.dataset.said = "para"; };
    p.append(sayAll);
    for (const tk of toks) {
      if (!tk.word) { p.append(tk.w); continue; }
      const hits = know(tk.w), span = el("span", "w" + (!hits.length ? " unknown" : hits[0].derived ? " derived" : ""), tk.w);
      span.onmouseenter = () => showTip(span, hits);
      span.onmouseleave = () => { if (tipFor === span) hideTip(); };
      span.onclick = () => { const ipa = soundOf(tk.w, hits[0]); if (ipa) { voice.say(ipa); document.body.dataset.said = ipa; } showTip(span, hits); };
      p.append(span);
    }
    out.append(p);
  }
  $("text").hidden = false;
}

async function useLang(l) {
  lang = l;
  $("read-status").textContent = t("making");
  dict = await loadLang(l);
  voice.prosody = await loadProsody(LANGS[l].speech);
  $("read-status").textContent = "";
}
// ---- THE BOOKS (generated/books/LANG/; data/books/LANG/list.txt names them, a book a file, a sentence a line, a blank line a paragraph's end) ----
// #reading/books: the library, every language's books; #reading/de/winnetou-1/120: a passage of a book from its 120th
// sentence, read like a text of one's own -- the book's language becomes the one learned, so its words are looked up in
// its dictionary. Where one was in each book is kept (trainer:book:de/winnetou-1); ← and → turn the passages.
const PASSAGE = 30;   // (sentences a passage, then on to its paragraph's end)
const lists = {}, bookText = {};
let mode = "own", book = null, opening = null;   // (book: { lang, stem, title, author, sents, paraEnd: Set, at })
const listOf = (l) => lists[l] ??= fetch(`data/books/${l}/list.txt`).then((r) => r.ok ? r.text() : "").then((t) =>
  t.split("\n").filter((s) => s && s[0] !== "#" && !s.startsWith("- ")).map((s) => { const [stem, title, author, n] = s.split("\t"); return { lang: l, stem, title: title ?? stem, author: author ?? "", n: +n || 0 }; }));
const keptAt = (l, stem) => { try { return +(localStorage.getItem(`trainer:book:${l}/${stem}`) ?? 0) || 0; } catch { return 0; } };
async function loadBook(l, stem) {
  const t = await (bookText[`${l}/${stem}`] ??= fetch(`generated/books/${l}/${stem}.txt`).then((r) => r.ok ? r.text() : Promise.reject(new Error(`${l}/${stem}`))));
  const lines = t.split("\n"), head = lines[0].startsWith("#\t") ? lines.shift().split("\t") : ["#", stem, ""];
  const sents = [], paraEnd = new Set();
  for (const s of lines) { if (s.trim()) sents.push(s); else if (sents.length) paraEnd.add(sents.length - 1); }
  paraEnd.add(sents.length - 1);
  return { lang: l, stem, title: head[1], author: head[2], sents, paraEnd };
}
function setMode(m) {
  mode = m;
  $("mode-own").classList.toggle("current", m === "own"); $("mode-books").classList.toggle("current", m !== "own");
  $("input").hidden = m !== "own"; $("library").hidden = m !== "library";
  $("passage-head").hidden = $("passage-bar").hidden = m !== "passage";
  if (m === "library") $("text").hidden = true;
}
async function showLibrary() {
  setMode("library");
  const box = $("library"); box.replaceChildren(el("p", "mute books-intro", t("books-intro")));
  const order = [learning(), ...BOOK_LANGS.filter((l) => l !== learning())].filter((l) => BOOK_LANGS.includes(l));
  for (const l of order) {
    const books = await listOf(l); if (!books.length) continue;
    const shelf = el("div", "shelf");
    for (const b of books) {
      const at = keptAt(l, b.stem), a = el("a", "book-card");
      a.href = `#reading/${l}/${b.stem}/${at}`;
      a.append(el("span", "book-title", b.title), el("span", "book-author", b.author),
        el("span", "book-meta mute", t("book-sentences", { n: b.n.toLocaleString() }) + (at ? " · " + t("book-read", { p: Math.round(100 * at / Math.max(1, b.n)) }) : "")));
      shelf.append(a);
    }
    box.append(el("h3", "shelf-lang", `${LANGS[l].flag} ${LANGS[l].name}`), shelf);
  }
}
async function showPassage(l, stem, at) {
  setMode("passage");
  if (learning() !== l) { opening = l; chooseLearn(l); opening = null; }   // (its words looked up in its language: the header's flag follows)
  if (lang !== l) await useLang(l);
  try { book = await loadBook(l, stem); } catch { $("read-status").textContent = `${l}/${stem}?`; return; }
  const n = book.sents.length, from = Math.max(0, Math.min(n - 1, at | 0));
  let to = Math.min(n, from + PASSAGE);
  for (let k = to - 1; k < Math.min(n - 1, from + PASSAGE + 12); k++) if (book.paraEnd.has(k)) { to = k + 1; break; }   // (on to a paragraph's end, if near)
  book.at = from; book.to = to;
  try { localStorage.setItem(`trainer:book:${l}/${stem}`, String(from)); } catch { /* (storage blocked) */ }
  const paras = []; let cur = [];
  for (let k = from; k < to; k++) { cur.push(book.sents[k]); if (book.paraEnd.has(k)) { paras.push(cur.join(" ")); cur = []; } }
  if (cur.length) paras.push(cur.join(" "));
  $("passage-head").replaceChildren(el("span", "book-title", book.title), el("span", "book-author", book.author));
  renderText(paras.join("\n"));
  Object.assign($("passage-at"), { max: String(Math.max(0, n - 1)), value: String(from) });
  $("passage-where").textContent = t("passage-where", { from: (from + 1).toLocaleString(), to: to.toLocaleString(), n: n.toLocaleString() });
  $("passage-prev").disabled = from === 0; $("passage-next").disabled = to >= n;
}
const go = (at) => { if (book) location.hash = `#reading/${book.lang}/${book.stem}/${Math.max(0, at)}`; };
// the address -> what the view shows (main.js calls it on every change of the hash)
export async function route(hash) {
  const m = hash.match(/^#reading\/(\w\w)\/([\w-]+)(?:\/(\d+))?$/);
  if (m) return showPassage(m[1], m[2], m[3] != null ? +m[3] : keptAt(m[1], m[2]));
  if (hash === "#reading/books") return showLibrary();
  setMode("own");
  if ($("input").value.trim()) renderText($("input").value); else $("text").hidden = true;
}

export async function start() {
  const kept = JSON.parse(localStorage.getItem("trainer:reading") ?? "null");
  $("passage-prev").onclick = () => go(book.at - PASSAGE);
  $("passage-next").onclick = () => go(book.to);
  $("passage-at").onchange = () => go(+$("passage-at").value);
  document.addEventListener("keydown", (ev) => {
    if (mode !== "passage" || document.body.dataset.view !== "reading" || ev.target.closest?.("input, textarea, select") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === "ArrowRight" && !$("passage-next").disabled) { ev.preventDefault(); go(book.to); }
    if (ev.key === "ArrowLeft" && !$("passage-prev").disabled) { ev.preventDefault(); go(book.at - PASSAGE); }
  });
  onLearn((code) => {   // (the header's flag: the text read in it -- a book's passage stays in its own language)
    if (code === lang || code === opening) return;
    if (mode === "passage") { location.hash = "#reading/books"; return; }
    useLang(code).then(() => { if (mode === "own" && $("input").value.trim()) renderText($("input").value); if (mode === "library") showLibrary(); });
  });
  await useLang(learning());   // (the one language chosen across the views, not the text's: a kept text of another language is just shown)
  if (kept?.text) $("input").value = kept.text;   // (shown by route(), when the address asks for one's own text)
  // the text is shown as soon as it is pasted, or when typing pauses (no button)
  const show = () => { const text = $("input").value; try { localStorage.setItem("trainer:reading", JSON.stringify({ lang, text })); } catch { /* (storage blocked) */ } if (text.trim()) renderText(text); else { $("text").hidden = true; $("text").replaceChildren(); } };
  let timer = null;
  $("input").oninput = () => { clearTimeout(timer); timer = setTimeout(show, 700); };
  $("input").onpaste = () => { clearTimeout(timer); timer = setTimeout(show, 50); };
  $("input").onkeydown = (ev) => { if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) { clearTimeout(timer); show(); } };
  document.addEventListener("click", (ev) => { if (!ev.target.closest(".w, .tip")) hideTip(); });
}
