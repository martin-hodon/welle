#!/usr/bin/env python3
"""THE TOPIC FILES IN TWO HALVES (2026-12-23), as the map's lists are (code/tools/map/lists.py): every topic file of a
language's dictionary -- data/dictionaries/<lang>/<folder>/<file> -- is two files of one format (<lang>/README.md):

    <folder>/<file>.main.txt     the most important entries: the user moves families here (and back) BY HAND
    <folder>/<file>.more.txt     all the others -- where a NEW entry goes

Together they are the topic, and every reader reads them as ONE text: the topic's name stays `<folder>/<file>.txt`
(life/animals.txt) -- in the tools' messages, in dict.tsv's `category` (life/animals), everywhere -- and its text is

    main's leading lines (comments before the first section), then more's;
    each `# section` once, its families main's first, then more's;
    the sections in the order of the two files: a section in both stands where both put it; between two such, a
    section only one half has stands by the concept index (data/dictionaries/concepts/<folder>/<file>.txt: the
    order of its sections), else main's before more's;
    the sections parted by one blank line, as the files were written before the split.

A FAMILY (a root line and the `- ` lines under it) is never parted: it stands in one half. Each half keeps only the
section headings it has families under. Not split: the concept index (data/dictionaries/concepts/), zh's chars.txt,
composition.txt, names.txt (top level, no topic), de/_staging/, the rules, the phrases (data/phrases/<lang>.txt).

    topics(root)        the topic paths of a language's folder (<root>/<folder>/<file>.txt -- the name, not a file),
                        sorted as the old files were; a topic not split yet is its one file
    text(path)          a topic as one text (the above); a real file (a half, a staging file): that file
    lines(path)         text(path) as open() gives it, a line each with its "\\n"
    write(path, text)   a whole topic as a tool wrote it -> the two halves: a family stays in the half its root line
                        is in now (the same line, else the same word, POS and first translation, else a half one of its
                        `- ` lines is in), a new family goes to more; leading comments to main
    split(path)         <file>.txt -> <file>.main.txt + <file>.more.txt (refuses if a half is there): a family to main
                        when its root's FREQ is 1 or 2, to more when 3 -- and to more as well when a 3 family stands
                        before it in its section (so that the two read as one give back the old file EXACTLY; the
                        README's order has the 3s last: such a 1 or 2 is out of that order, and the user moves it)

    python3 code/tools/deutsch/pairs.py split [LANG ...]     every topic of these languages (default: all eight)
    python3 code/tools/deutsch/pairs.py cat TOPIC            a topic as one text (data/dictionaries/de/life/animals.txt)
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DICTS = os.path.normpath(os.path.join(HERE, "..", "..", "..", "data", "dictionaries"))
LANGS = ["de", "en", "es", "fr", "it", "pl", "ru", "zh"]
PARTS = ("main", "more")


def halves(path):
    """a topic's name (<file>.txt) -> (its main file, its more file)"""
    stem = path[:-len(".txt")] if path.endswith(".txt") else path
    return stem + ".main.txt", stem + ".more.txt"


def is_pair(path):
    return any(os.path.exists(p) for p in halves(path))


def topic_of(name):
    """a file name -> its topic's name (animals.main.txt -> animals.txt), or None for no .txt"""
    m = re.fullmatch(r"(.+?)(?:\.(main|more))?\.txt", name)
    return m and m[1] + ".txt"


def topics(root):
    """the topics of a language's folder: <root>/<folder>/<file>.txt, every folder below the language's (not its own files,
    not _staging/ or rules/), sorted -- a pair named once, by the name the one file had"""
    out = set()
    for dp, dn, fn in os.walk(root):
        rel = os.path.relpath(dp, root)
        if dp == root or rel.split(os.sep)[0].startswith("_") or rel.split(os.sep)[0] == "rules":
            continue
        out |= {os.path.join(dp, t) for t in map(topic_of, fn) if t}
    return sorted(out)


def _read(p):
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def parse(t):
    """a file's text -> (leading lines, [[heading, [families]]]): a family a list of lines, its root first; blank lines
    dropped (they part the sections only)"""
    lead, secs = [], []
    for s in t.split("\n"):
        if s.startswith("#"):
            secs.append([s, []]); continue
        if not s.strip():
            continue
        if not secs:
            lead.append(s); continue
        fams = secs[-1][1]
        if s.startswith("- ") and fams: fams[-1].append(s)
        else: fams.append([s])
    return lead, secs


def render(lead, secs):
    """the inverse of parse(): the leading lines, then the sections parted by a blank line"""
    body = "\n\n".join("\n".join([h] + [s for f in fams for s in f]) for h, fams in secs)
    t = "\n".join(lead + ([body] if body else []))
    return t + "\n" if t else ""


def _concept_order(path):
    """the concept index's sections of a topic, by place (data/dictionaries/concepts/<folder>/<file>.txt): the stable key
    for a section only one half has"""
    rel = os.path.relpath(path, DICTS).split(os.sep)
    if len(rel) < 3 or rel[0] == "..": return {}
    c = os.path.join(DICTS, "concepts", *rel[1:])
    heads = [s.rstrip("\n") for s in open(c, encoding="utf-8") if s.startswith("#")] if os.path.exists(c) else []
    return {h: i for i, h in reversed(list(enumerate(heads)))}


def merge(main, more, order=None):
    """two halves' texts -> the topic as one text (the rules above); order: heading -> place, the tie-break"""
    (la, sa), (lb, sb) = parse(main), parse(more)
    order = order or {}
    A, B = {}, {}
    for h, f in sa: A.setdefault(h, []).extend(f)   # (a heading twice in one half: one section)
    for h, f in sb: B.setdefault(h, []).extend(f)
    M, O = list(A), list(B)
    heads, i, j = [], 0, 0
    while i < len(M) or j < len(O):
        if i < len(M) and M[i] in heads: i += 1; continue
        if j < len(O) and O[j] in heads: j += 1; continue
        if i < len(M) and j < len(O) and M[i] == O[j]:
            heads.append(M[i]); i += 1; j += 1; continue
        a_free = i < len(M) and M[i] not in O[j:]       # (main's next is only main's: it may come now)
        b_free = j < len(O) and O[j] not in M[i:]
        if a_free and b_free:   # (both free: by the concept index, else main's)
            take_b = M[i] in order and O[j] in order and order[O[j]] < order[M[i]]
        else:
            take_b = b_free and not a_free
        if take_b: heads.append(O[j]); j += 1
        else: heads.append(M[i]); i += 1   # (neither free -- the halves order two sections both ways: main's order)
    return render(la + lb, [[h, A.get(h, []) + B.get(h, [])] for h in heads])


def text(path):
    """a topic as one text: its two halves merged; a file that is no pair (a topic not split yet, a half, a staging
    file, the phrases): itself"""
    if not is_pair(path):
        return open(path, encoding="utf-8").read()
    a, b = halves(path)
    return merge(_read(a), _read(b), _concept_order(path))


def lines(path):
    """text(path) as iterating open(path) gives it: each line with its "\\n" (the last one without, if the text has none)"""
    return text(path).splitlines(keepends=True)


def _key(line):
    """an entry's identity across an edit of its other fields: from its POS to its first translation (no FREQ)"""
    s = re.sub(r"^(- )?\S+ ", "", line)
    g, _, sk = s.partition(" = ")
    return g + " = " + sk.split(", ")[0].split(" REG")[0]


def write(path, t):
    """a whole topic's text (as text() gives it, edited) -> its two halves, each family in the half it is in now, a new
    one in more (and a topic not split yet: its one file, as it was)"""
    if not is_pair(path) and os.path.exists(path):
        open(path, "w", encoding="utf-8").write(t); return
    a, b = halves(path)
    now = [parse(_read(a)), parse(_read(b))]
    exact, key, kids, heads = {}, {}, {}, {}
    for half, (_, secs) in enumerate(now):
        for h, fams in secs:
            heads.setdefault(h, half)
            for f in fams:
                exact.setdefault(f[0], half); key.setdefault(_key(f[0]), half)
                for s in f[1:]: kids.setdefault(s, half)
    lead, secs = parse(t)
    out = [[lead, []], [[], []]]   # (main: the leading lines; more)
    for h, fams in secs:
        if not fams:   # (an empty section: where its heading is now)
            out[heads.get(h, 1)][1].append([h, []]); continue
        parts = [[], []]
        for f in fams:
            half = exact.get(f[0], key.get(_key(f[0]), next((kids[s] for s in f[1:] if s in kids), 1)))
            parts[half].append(f)
        for half in (0, 1):
            if parts[half]: out[half][1].append([h, parts[half]])
    for p, (l, s) in zip((a, b), out):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w", encoding="utf-8").write(render(l, s))


def split_text(t, order=None):
    """a topic file's text -> (main's text, more's text), by the initial rule (split() above)"""
    lead, secs = parse(t)
    out = [[lead, []], [[], []]]
    for h, fams in secs:
        parts, late = [[], []], False
        for f in fams:
            late = late or f[0].split(" ")[0] == "3"
            parts[1 if late else 0].append(f)
        for half in (0, 1):
            if parts[half]: out[half][1].append([h, parts[half]])
        if not fams: out[0][1].append([h, []])
    return render(*out[0]), render(*out[1])


def split(path):
    """<file>.txt -> its two halves; refuses if a half exists, and writes nothing if the two do not read as the file"""
    a, b = halves(path)
    if is_pair(path): raise SystemExit(f"{path}: already split ({os.path.basename(a)}, {os.path.basename(b)})")
    old = open(path, encoding="utf-8").read()
    main, more = split_text(old, order := _concept_order(path))
    if merge(main, more, order) != old: raise SystemExit(f"{path}: the two halves would not read as the file -- not split")
    open(a, "w", encoding="utf-8").write(main); open(b, "w", encoding="utf-8").write(more)
    os.remove(path)
    return main, more


def cli():
    if sys.argv[1:2] == ["cat"]:
        for p in sys.argv[2:]: sys.stdout.write(text(p))
    elif sys.argv[1:2] == ["split"]:
        for lang in sys.argv[2:] or LANGS:
            n, lines_ = 0, [0, 0]
            for p in topics(os.path.join(DICTS, lang)):
                if is_pair(p): raise SystemExit(f"{p}: already split -- nothing done for {lang}")
            for p in topics(os.path.join(DICTS, lang)):
                for k, t in enumerate(split(p)): lines_[k] += sum(1 for s in t.split("\n") if s.strip() and not s.startswith("#"))
                n += 1
            print(f"{lang}: {n} topics split; {lines_[0]} entry lines in main, {lines_[1]} in more")
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    cli()
