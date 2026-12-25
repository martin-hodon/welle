#!/usr/bin/env python3
"""Check the German-Slovak database (deutsch/README.md): every line read as the app will read it.

    python3 code/tools/deutsch/check.py [file ...]        # default: every topic (its .main.txt + .more.txt read as one: pairs.py) and the phrases

Prints each line that does not read, with why, then counts (by POS, by FREQ, families). Exit 1 if any line failed.
The parser here IS the reference reader: `parse_line` turns a line into a dict.
"""
import os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pairs   # (a topic is two files read as one: <file>.main.txt + <file>.more.txt)

HERE = os.path.dirname(os.path.abspath(__file__))
TOP = os.path.normpath(os.path.join(HERE, "..", "..", ".."))   # welle/: the pages; code/js/deutsch (the engine), data/ (a folder per kind, then per language)
DICTS = os.path.join(TOP, "data", "dictionaries")      # a folder per language: its topic files (dict.tsv, order.tsv: gen_dict_dir)
ROOT = os.path.join(DICTS, "de")           # the German dictionary (its topic folders)
WORLD = os.path.join(TOP, "data", "world")   # the language-free world: categories, meanings, scenes, stories
CONCEPTS = os.path.join(TOP, "data", "dictionaries", "concepts")   # the concept index, the pictures' list, their flags and animals
ENGINE = os.path.join(TOP, "code", "js", "deutsch", "engine")
LOCAL = os.path.join(TOP, "local", "language")   # the corpora, recordings and books as downloaded (not committed)
def dict_dir(lang): return os.path.join(DICTS, lang)
def rules_dir(lang): return os.path.join(TOP, "data", "rules", lang)
def ui_file(lang): return os.path.join(TOP, "data", "ui", lang + ".txt")
# WHAT THE TOOLS MAKE (2026-12-10): under generated/, in the same places -- made again from data/ and the sources, never
# edited by hand: each language's dict.tsv and order.tsv, the world's meaning.tsv and scenes.tsv, the concepts' flags and
# animals, the books, the voices, the listening models
GEN = os.path.join(TOP, "generated")
WORLD_GEN = os.path.join(GEN, "world")       # meaning.tsv, scenes.tsv
CONCEPTS_GEN = os.path.join(GEN, "concepts")  # flags.txt, beasts.json
def gen_dict_dir(lang): return os.path.join(GEN, "dictionaries", lang)   # dict.tsv, order.tsv
def books_dir(lang): return os.path.join(GEN, "books", lang)
def voice_dir(lang): return os.path.join(GEN, "voices", lang)
def listen_dir(lang): return os.path.join(GEN, "listen", lang)
def phrases_file(lang): return os.path.join(TOP, "data", "phrases", lang + ".txt")   # a language's phrases: one file, by topic (`# abstract/time`)
def category(path, heading, root):
    """the topic an entry stands in: its file's (abstract/time) -- in the phrases' file the `# folder/file` heading above it"""
    if os.path.basename(os.path.dirname(path)) == "phrases": return heading if re.fullmatch(r"[a-z-]+/[a-z-]+", heading) else ""
    return os.path.splitext(os.path.relpath(path, root))[0].replace(os.sep, "/")
def made(path): os.makedirs(os.path.dirname(path), exist_ok=True); return path   # (a file to write: its folder made)

POS = {"N", "V", "AN", "AV", "P", "PRE", "CON", "ART", "NUM", "PAR", "INT", "PHR"}
ARTICLES = {"der", "die", "das", "der/das", "der/die", "die/das", "der/die/das", "(das)"}
AUX = {"hat", "ist", "hat/ist"}
CASES = {"N", "A", "D", "G"}
PREP_CASES = {"A", "D", "G", "A/D", "D/G", "A/G"}



class Bad(Exception):
    pass


# the regions a word may be marked with, at the end of its line: their names are `region-CODE` in <lang>/ui.txt
REGIONS = set("AT CH DE-N DE-S UK US AU IE SCOT ES LATAM MX AR BE CA AF IT-N IT-S PL-S PL-W SIL TW HK CN-N CN-S".split())


def take_region(s):
    """a line's end -> (the line without it, its codes): `... = január REG_AT`, `REG_DE-S REG_AT`; `REG` alone: a dialect, no one region"""
    m = re.search(r"(?: REG(?:_\S+)?)+$", s)
    if not m: return s, ""
    marks = m[0].split()
    if marks == ["REG"]: return s[:m.start()], "dialect"
    codes = [x[4:] for x in marks]
    if any(c not in REGIONS for c in codes): raise Bad(f"not a region: {m[0].strip()}")
    return s[:m.start()], " ".join(codes)


def split_word(s):
    """'wo|rd [ipa]' + ', rest' -> (word, parts, ipa, [rest items]); `|` a joint, `_` where a prefix separates: auf_stehen"""
    m = re.match(r"^(?P<w>[^{}\[\]()=]+?) \[(?P<ipa>[^\[\]]+)\](?P<rest>.*)$", s)
    if not m:
        raise Bad("no `word [ipa]`")
    parts, ipa, rest = m["w"].replace("_", "·"), m["ipa"], m["rest"]
    w = parts.replace("|", "").replace("·", "")
    nuclei = re.findall(r"[aeiouyæɛɪɔʊøœɐəʏ]", re.sub(r"aɪ|aʊ|ɔʏ|eɪ|oʊ|[aiyeøuoɛɔʊɪʏ]ːɐ|[aiyeøuoɛɔʊɪʏ]ɐ", "a", ipa))   # (a diphthong, a vowel and its vocalised r: one)
    if "ˈ" not in ipa and " " not in w and len(nuclei) > 1:
        raise Bad(f"[{ipa}] has no stress mark")
    items = []
    if rest:
        if not rest.startswith(", "):
            raise Bad(f"after the pronunciation: {rest!r} (expected `, …`)")
        items = rest[2:].split(", ")
    return w, parts, ipa, items


def parse_line(line):
    """one entry line -> dict (raises Bad)"""
    d = {"derived": False}
    s = line.rstrip("\n")
    if s != s.strip():
        raise Bad("spaces at the start or the end")
    if s.startswith("- "):
        d["derived"] = True; s = s[2:]
    s, d["region"] = take_region(s)
    tok = s.split(" ", 2)
    if len(tok) < 3:
        raise Bad("too short")
    freq, pos, rest = tok
    if freq not in {"1", "2", "3"}:
        raise Bad(f"FREQ {freq!r} (1, 2 or 3)")
    if pos not in POS:
        raise Bad(f"POS {pos!r}")
    d["freq"], d["pos"] = int(freq), pos
    if rest.count(" = ") != 1:
        raise Bad("needs exactly one ` = `")
    de, sk = rest.split(" = ")
    d["sk"] = sk.split(", ")
    if not sk or any(not t.strip() or t != t.strip() for t in d["sk"]):
        raise Bad("an empty Slovak translation")
    if ";" in sk or ";" in de:
        raise Bad("a `;` (not used)")
    if any(t.count("(") != t.count(")") for t in d["sk"]):   # (a note with a comma split in two: `hrať (na scéne, v ...)`)
        raise Bad("a Slovak translation with unbalanced parentheses (no `, ` inside them)")
    # the combinations: a final (...)
    d["comb"] = []
    m = re.match(r"^(.*\]|.*\], [^()]*) \((?P<c>[^()]+)\)$", de)
    if m:
        de = m.group(1)
        d["comb"] = m["c"].split(", ")
        for c in d["comb"]:
            words = c.split(" ")
            if not any(w in CASES for w in words) and not re.match(r"^(sich|haben|machen|sein|werden|lassen|geben|kommen|gehen|bringen|nehmen|halten|stellen|setzen|legen|tun|stehen|liegen|es)\b", c):
                raise Bad(f"combination {c!r} has no case (N A D G) and is no fixed word")
            for w in words:
                if len(w) == 1 and w.isupper() and w not in CASES:
                    raise Bad(f"combination {c!r}: case {w!r}")
    elif "(" in de.split("]")[-1]:
        raise Bad("parentheses that are not a final combination list")
    if pos == "N":
        m2 = re.match(r"^(der/die/das|der/das|der/die|die/das|der|die|das|\(das\)) (.+)$", de)
        if not m2:
            raise Bad("a noun begins with its article (der die das)")
        d["article"], de = m2.group(1), m2.group(2)
    w, parts, ipa, items = split_word(de)
    d.update(word=w, parts=parts, ipa=ipa)
    if pos == "N":
        if len(items) != 1:
            raise Bad("a noun has its plural (or `-`, `PL`) after the pronunciation, and only that")
        d["plural"] = items[0]
        if not w[0].isupper():
            raise Bad("a noun is capitalised")
        if items[0] not in ("-", "PL") and not items[0][0].isupper():
            raise Bad(f"plural {items[0]!r}")
    elif pos == "V":
        if not items or items[-1] not in AUX:
            raise Bad("a verb ends in its auxiliary (hat, ist, hat/ist)")
        d["aux"] = items[-1]
        if len(items) == 2:
            # the forms, and (an irregular verb's) their IPA: `spricht/sprach/gesprochen [ʃpʁɪçt/ʃpʁaːx/ɡəˈʃpʁɔxən]`
            m3 = re.match(r"^(.*?)(?: \[([^\[\]]+)\])?$", items[0])
            forms = m3.group(1).split("/")
            if len(forms) != 3 or not all(forms):
                raise Bad(f"verb forms {items[0]!r}: 3rd person/past/participle")
            d["forms"] = forms
            if m3.group(2) is not None:
                fi = m3.group(2).split("/")
                if len(fi) != 3 or not all(fi):
                    raise Bad(f"verb forms' IPA [{m3.group(2)}]: one for each of the three forms")
                for f, i in zip(forms, fi):
                    if f.count(" ") != i.count(" "):
                        raise Bad(f"the IPA {i!r} is not of the form {f!r} (a separable verb's prefix: its own word in both)")
                d["formsIpa"] = fi
        elif len(items) > 2:
            raise Bad("a verb has at most FORMS and AUX")
    elif pos in ("AN", "AV"):   # (an adverb too: gern, lieber/am liebsten)
        if len(items) == 1:
            cs = items[0].split("/")
            if len(cs) != 2 or not cs[1].startswith("am "):
                raise Bad(f"comparison {items[0]!r}: comparative/am superlative")
            d["comparison"] = cs
        elif items:
            raise Bad("an adjective or adverb has at most its comparison")
    elif pos == "PRE":
        if len(items) != 1 or items[0] not in PREP_CASES:
            raise Bad("a preposition has its case (A, D, G, A/D)")
        d["case"] = items[0]
    elif items:
        raise Bad(f"a {pos} has no grammar after the pronunciation")
    return d


LANG = os.path.join(os.path.dirname(TOP), "lang-data")
TOPICS = ["abstract", "natural-world", "life", "cognitive", "humans"]


def lang_owners():
    """a German word of ../lang/ -> the file it belongs to here (the first it appears in, in TOPICS order)"""
    own = {}
    for t in TOPICS:
        d = os.path.join(LANG, t)
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            for line in open(os.path.join(d, f), encoding="utf-8"):
                p = line.strip().split(", ")
                if len(p) > 1 and not line.startswith("#"):
                    own.setdefault(re.sub(r" \{.*", "", p[1]), f"{t}/{f}")
    return own


def files(args):
    if args:
        return args
    # (the topics: each <folder>/<file>.txt by its name, its two halves read as one by pairs.lines -- not the staging, the
    #  rules, de's own files)
    return pairs.topics(ROOT) + [p for p in [phrases_file("de")] if os.path.exists(p)]   # (and the phrases, a file of their own)


def check_irregular(known, name="irregular-verbs.txt", what="a verb with forms of its own"):
    """a list of data/rules/de/ (irregular-verbs.txt, irregular-adjectives.txt) by group: `word = form / form ...`, each
    word named once, and in the dictionary with these forms (`known`: word -> its form tuples) -> the number of faults"""
    path, bad, named = os.path.join(rules_dir("de"), name), 0, {}
    if not os.path.exists(path):
        return 0
    rel, group = os.path.relpath(path, TOP), None
    lines = open(path, encoding="utf-8").read().split("\n")
    # (the irregular verbs' rules -- what a group's verbs are expected to do -- above a "=====" line: not verbs;
    #  code/js/deutsch/engine/verbrules.js reads them)
    cut = next((k for k, l in enumerate(lines) if l.strip().startswith("=====")), -1)
    for i, line in enumerate(lines, 1):
        if i <= cut + 1 and not line.startswith("columns = "):
            continue
        t = line.split("#")[0].strip()
        if not t:
            group = None
            continue
        if t.endswith(":"):
            group = t[:-1]
            continue
        v, _, f = (x.strip() for x in t.partition("="))
        v = v.lstrip("!")                      # ("!": irregular by its prefix, its base regular -- the list marks the prefix)
        if v == "columns" and group is None:   # (what each form is: the page shows it over the list)
            continue
        forms = tuple(x.strip() for x in f.split("/"))
        why = ("before any group" if group is None else f"twice: also line {named[v]}" if v in named
               else f"not in the dictionary as {what}" if v not in known
               else f"forms not the dictionary's: {' / '.join(sorted(known[v])[0])}" if forms not in known[v] else None)
        named.setdefault(v, i)
        if why:
            bad += 1
            print(f"{rel}:{i}: {v!r} {why}")
    return bad


def check_conjunctions(conj, words):
    """data/rules/de/conjunctions.txt (`word = example` by group): each word the dictionary's (a pair's words each: um …
    zu), every conjunction of the dictionary there -> the number of faults"""
    path, bad, listed, group = os.path.join(rules_dir("de"), "conjunctions.txt"), 0, {}, None
    rel = os.path.relpath(path, TOP)
    for i, line in enumerate(open(path, encoding="utf-8"), 1):
        t = line.split("#")[0].strip()
        if not t:
            group = None
            continue
        if t.endswith(":"):
            group = t[:-1]
            continue
        w = t.split(" = ")[0].strip()
        why = ("before any group" if group is None else f"twice: also line {listed[w]}" if w in listed
               else "not in the dictionary" if w not in conj and not all(x in words for x in re.split(r" … | ", w)) else None)
        listed.setdefault(w, i)
        if why:
            bad += 1
            print(f"{rel}:{i}: {w!r} {why}")
    for w in sorted(set(conj) - set(listed) - {k.split(" … ")[0] for k in listed}):
        bad += 1
        print(f"{rel}: the dictionary's conjunction {w!r} is not listed")
    return bad


def check_cases(cases):
    """data/rules/de/prepositions.txt CASE (a case, = its prepositions |-separated): each the dictionary's preposition
    with that case, every one of the dictionary's there (but the contractions: im, zum) -> the number of faults"""
    path, bad, listed, group = os.path.join(rules_dir("de"), "prepositions.txt"), 0, {}, None
    rel, folded = os.path.relpath(path, TOP), set()
    for i, line in enumerate(open(path, encoding="utf-8"), 1):
        t = line.split("#")[0].strip()
        if t.startswith("contraction = "):
            folded |= {c.split(":")[1].split("[")[0].strip() for c in t.split(" = ", 1)[1].split("|")}
        group = None if not t else t[:-1] if re.fullmatch(r"[A-Z][A-Z.-]*:", t) else group
        if group != "CASE" or " = " not in t:
            continue
        case, words = (x.strip() for x in t.split(" = ", 1))
        for w in (x.strip() for x in words.split("|")):
            why = (f"twice: also {listed[w]}" if w in listed else "not a preposition of the dictionary" if w not in cases
                   else f"the dictionary's case is {cases[w]}" if cases[w] != case else None)
            listed.setdefault(w, case)
            if why:
                bad += 1
                print(f"{rel}:{i}: {w!r} {why}")
    for w in sorted(set(cases) - set(listed) - folded):
        bad += 1
        print(f"{rel}: CASE: the dictionary's preposition {w!r} ({cases[w]}) is not listed")
    return bad


def main():
    bad, seen, owners = 0, {}, lang_owners()
    # (what each file writes, by word and POS: another POS of the same spelling -- verlegen the verb beside verlegen
    #  the adjective -- is another word, not the owner's)
    owned_pos = {}
    for path in files(sys.argv[1:] if False else []):
        r = os.path.relpath(path, ROOT)
        for line in pairs.lines(path):
            t = line.rstrip("\n")
            if t.strip() and not t.startswith(("#", "@ ")):
                try:
                    q = parse_line(t); owned_pos.setdefault(r, set()).add((q["word"], q["pos"]))
                except Bad:
                    pass
    by_pos, by_freq, n, fam = collections.Counter(), collections.Counter(), 0, 0
    irregular, compared, cases, conj, words = {}, {}, {}, set(), set()   # (the verbs with forms of their own, the irregular comparisons, the prepositions' cases: data/rules/de/'s lists)
    for path in files(sys.argv[1:]):
        rel = os.path.relpath(path, ROOT)
        root = None
        for i, line in enumerate(pairs.lines(path), 1):
            s = line.rstrip("\n")
            if not s.strip():
                continue
            if s.startswith("#"):
                root = None
                continue
            if s.startswith("@ "):         # (a staging file's target line: _staging/, merged by code/tools/deutsch/merge.py)
                root = None
                continue
            try:
                d = parse_line(s)
                if d["derived"] and root is None:
                    raise Bad("a derived line with no root word before it")
                if not d["derived"]:
                    root = d; fam += 1
                if (path == phrases_file("de")) != (d["pos"] == "PHR") and not rel.startswith("_staging"):
                    raise Bad("only phrases here" if d["pos"] != "PHR" else "a phrase belongs in data/phrases/de.txt")
                # (one place a word: a word ../lang/ has belongs to the file of the same name it is in there)
                o = owners.get(d["word"])
                if o and o != rel and rel.split(os.sep)[0] in TOPICS and (d["word"], d["pos"]) in owned_pos.get(o, set()):
                    raise Bad(f"{d['word']!r} belongs to {o} (../lang/ lists it there)")
                key = (d["word"], d["pos"], d["sk"][0])
                if key in seen:
                    raise Bad(f"twice: also {seen[key]}")
                seen[key] = f"{rel}:{i}"
                n += 1; by_pos[d["pos"]] += 1; by_freq[d["freq"]] += 1
                if d["pos"] == "V" and "forms" in d:
                    irregular.setdefault(re.sub(r"^sich ", "", d["word"]), set()).add(tuple(d["forms"]))
                if d["pos"] in ("AN", "AV") and d.get("comparison"):
                    compared.setdefault(d["word"], set()).add(tuple(d["comparison"]))
                words.add(d["word"])
                if d["pos"] == "CON":
                    conj.add(d["word"])
                if d["pos"] == "PRE" and d.get("case"):
                    cases.setdefault(d["word"], d["case"])
            except Bad as e:
                bad += 1
                print(f"{rel}:{i}: {e}\n    {s}")
    if not sys.argv[1:]:
        bad += check_irregular(irregular)
        bad += check_irregular(compared, "irregular-adjectives.txt", "an adjective or adverb with a comparison of its own")
        bad += check_cases(cases)
        bad += check_conjunctions(conj, words)
    print(f"\n{n} entries in {fam} families; " + " ".join(f"{k} {v}" for k, v in sorted(by_pos.items(), key=lambda x: -x[1])))
    print("FREQ " + " ".join(f"{k}: {by_freq[k]}" for k in (1, 2, 3)) + (f"; {bad} lines FAILED" if bad else "; all lines read"))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
