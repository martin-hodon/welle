# THE BOOKS (2026-12-06): public-domain novels in each language, a source of example sentences for the dictionary
# (engine/books.js). Reads local/language/books/LANG/*.txt (README.md there: where each comes from) and writes
# generated/books/LANG/STEM.txt, a plain text file a book (its volumes joined) -- cleaned, ONE SENTENCE A LINE, a blank line
# between paragraphs, opened by a line "#<TAB>title<TAB>author". WHICH books, in what order, and where each story starts:
# data/books/LANG/list.txt, picked by hand (2026-12-10) -- a book a record, stem<TAB>title<TAB>author<TAB>sentences, and under
# it a line `- start<TAB>end` for the book, or one a volume (STEM-1.txt, STEM-2.txt ... in order): start, the story's first
# sentence (the front matter before it left out); end, the story's last sentence (what comes after its
# paragraph -- notes, advertisements, a bibliography, a table of contents -- left out). Always given, even for a clean text;
# the tool writes back only the sentences (the reading view's library lists them from it). No index: the page
# searches the text for a word's forms.
#
#   python3 -I code/tools/deutsch/books.py [LANG ...]          (every language with a list by default; then code/tools/deutsch/offline.py)
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TOP = os.path.join(HERE, "..", "..", "..")
SRC = os.path.join(TOP, "local", "language", "books")
LIST = os.path.join(TOP, "data", "books")   # (data/books/LANG/list.txt: the books picked by hand -- the tool never adds or drops one)


def listed(lang):
    """data/books/LANG/list.txt -> (its comment lines, [[stem, title, author, sentences, [(start, end) ...]]]): a record a
    book, its `- start<TAB>end` lines under it (one, or one a volume)"""
    path = os.path.join(LIST, lang, "list.txt")
    lines = open(path, encoding="utf-8").read().split("\n")
    rows = []
    for l in lines:
        if not l or l[0] == "#": continue
        if l.startswith("- "):
            if not rows: raise SystemExit(f"{path}: {l!r} under no book")
            rows[-1][4].append(tuple((l[2:].split("\t") + [""])[:2])); continue
        rows.append((l.split("\t") + [""] * 4)[:4] + [[]])
    return [l for l in lines if l.startswith("#")], rows


def unlisted(comments, rows):
    """the list's text again: the comments, then each record and its start/end lines"""
    return "".join(c + "\n" for c in comments) + "".join("\t".join(r[:4]) + "\n" + "".join(f"- {a}\t{b}\n" for a, b in r[4]) for r in rows)


# words before a full stop that end no sentence (lower-cased, the stop left off)
ABBR = {"mr", "mrs", "dr", "st", "mt", "messrs", "capt", "col", "gen", "lieut", "sr", "jr", "vs", "etc", "no", "m", "mm", "mme", "mlle",
        "z", "b", "bzw", "usw", "vgl", "ca", "hr", "fr", "nr", "s", "d", "h", "u", "sra", "sres", "ud", "uds", "vd", "dña", "sig", "sigg", "ecc",
        "т", "г", "гг", "др", "пр", "см", "т.е", "им", "ул", "e", "i", "a", "c", "p", "v"}


def paragraphs(text):
    """the text's paragraphs, each one line: Gutenberg's hard-wrapped lines joined (a blank line between paragraphs);
    a file with a paragraph a line (Winnetou, Wikisource) taken line by line; then page numbers and footnotes left out
    and a paragraph a page cut joined again"""
    lines = text.split("\n")
    longs = sum(1 for l in lines if len(l) > 200)
    if longs > len([l for l in lines if l.strip()]) * .3: raw = [l.strip() for l in lines]
    else:
        raw, cur = [], []
        for l in lines:
            if not l.strip() or l.startswith("\t"):
                if cur: raw.append(" ".join(cur)); cur = []
            if l.strip(): cur.append(l.strip())
        if cur: raw.append(" ".join(cur))
    out = []
    for l in raw:
        if not l or re.fullmatch(r"- ?\d+ ?-( ?\[unpag\.\])?", l) or l.startswith("*)"): continue   # (page numbers, footnotes)
        if out and re.search(r"\w-$", out[-1]) and l[:1].islower():      # (a word cut at a page's end: Friedens- / richter [Friedensrichter])
            m = re.match(r"\S+ \[(\w+)\]", l)
            out[-1] = re.sub(r"\S+-$", m.group(1), out[-1]) + l[m.end():] if m else out[-1][:-1] + l
        elif out and l[:1].islower() and not re.search(r"[.!?…:»\"”]$", out[-1]): out[-1] += " " + l   # (a sentence going on over a page)
        else: out.append(l)
    return out


def clean(p):
    p = re.sub(r"\[(Illustr|Chromotafel|Footnote|Anmerkung|Fußnote|Nota|Grabado|Gravure)[^\]]*\]", "", p)
    p = re.sub(r"- ?\d+ ?- ?(\[unpag\.\])?", " ", p)              # (Winnetou's page numbers: - 12 -)
    p = re.sub(r"\[\d+\]|\{\d+\}|\s?\*+\)", "", p)                # (footnote marks: [1], *))
    p = re.sub(r"\[([^\]\w]*)\]", "", p)                           # (an editor's [,] [?] [ ])
    p = re.sub(r"\[(\w[^\]\[]{0,40})\]", r"\1", p)                  # (an editor's word put in: [dem] -> dem)
    p = re.sub(r"(?<!\w)_(.+?)_(?!\w)", r"\1", p)                    # (_italic_)
    p = p.replace("«", "«").replace("­", "")
    return " ".join(p.split())


SPLIT = re.compile(r"(?<=[.!?…])([»\"”’)]*)\s+(?=[«\"“‘(¿¡—–-]?\s*[\p{Lu}\d—–«\"“¿¡])".replace(r"\p{Lu}", "A-ZÀ-ÞĀ-ŽА-ЯЁ"))


def sentences(p):
    """a paragraph's sentences: cut after . ! ? … (and a closing quote) before a capital or a dash; not after an
    abbreviation or an initial"""
    out, start = [], 0
    for m in SPLIT.finditer(p):
        end = m.start() + len(m.group(1)) if m.group(1) else m.start()
        head = p[start:end]
        last = re.search(r"(\S+)\.[»\"”’)]*$", head)
        if last and last.group(1).lower().strip("«\"“(") in ABBR: continue
        out.append(head.strip()); start = m.end()
    out.append(p[start:].strip())
    return [s for s in out if s]


def heading(p):
    """a chapter heading, a title page line, a table of contents: no sentence's end and short"""
    words = p.split()
    return len(words) <= 30 and not re.search(r"[.!?…:;,»\"”’)—–]$", p) or p.isupper() and len(words) <= 16 or p.startswith("#")   # (Quijote's chapter titles: long)


PLATT = {"dat", "un", "wat", "ick", "ik", "nich", "hett", "sik", "sick", "wier", "dar", "een", "mien", "dien", "Fru", "Fro", "lütt", "de", "di", "he", "se",
         "to", "nu", "wöören", "aver", "bi", "siener", "sienem", "hest", "kumm", "dohn", "up", "un", "em", "ehren", "nah", "gung", "nicks", "ook", "mi"}
def foreign(lang, s):
    """a sentence not in the language: Low German in Grimm (two of its marker words), French in War and Peace (more
    Latin letters than Cyrillic)"""
    if lang == "de": return sum(1 for w in re.findall(r"\w+", s) if w in PLATT) >= 2
    if lang == "ru": return bool(re.search(r"[A-Za-zÀ-ÿ’']+[\s,]+[A-Za-zÀ-ÿ’']+[\s,]+[A-Za-zÀ-ÿ’']+", s))
    return False


def write(path, text):
    with open(path + ".new", "w", encoding="utf-8") as f: f.write(text)
    os.replace(path + ".new", path)


def build(lang):
    out = os.path.join(TOP, "generated", "books", lang)
    os.makedirs(out, exist_ok=True)
    comments, rows = listed(lang)
    stems, total, size = [], 0, 0
    for row in rows:
        stem, title, author, _, marks = row
        files = sorted(glob.glob(os.path.join(SRC, lang, f"{stem}.txt")) + glob.glob(os.path.join(SRC, lang, f"{stem}-[0-9].txt")))
        if not files: print(f"{lang}: {stem} missing (its row kept, its count as it was)"); continue
        if not marks: print(f"  {lang}/{stem}: no `- start<TAB>end` line -- the whole text kept"); marks = [("", "")]
        each = len(files) > 1 and len(marks) == len(files)   # (a start and an end a volume)
        if len(marks) not in (1, len(files)): print(f"  {lang}/{stem}: {len(files)} volumes, {len(marks)} start/end lines -- give one, or one a volume; the first taken"); marks = marks[:1]
        vols = []
        for f in files:
            v = []
            for p in paragraphs(open(f, encoding="utf-8").read()):
                p = clean(p)
                if not p or heading(p): continue
                ss = [s.replace("\t", " ") for s in sentences(p) if re.search(r"\w", s) and not foreign(lang, s)]
                if ss: v += ss + [""]   # (a blank line: the paragraph's end)
            vols.append(v)
        if not each: vols = [[s for v in vols for s in v]]
        lines = [f"#\t{title}\t{author}"]
        for k, v in enumerate(vols):
            a, b = (x.strip() for x in marks[k])
            name = f"{lang}/{stem}" + (f" volume {k + 1}" if each else "")
            if a:   # (the front matter before the story: out)
                at = next((i for i, s in enumerate(v) if s.startswith(a)), None)
                if at is None: print(f"  {name}: its start {a!r} not found -- all kept")
                else: v = v[at:]
            if b:   # (the back matter after the story's last line -- its paragraph kept: out)
                at = next((i for i in range(len(v) - 1, -1, -1) if v[i].startswith(b)), None)
                if at is None: print(f"  {name}: its end {b!r} not found -- all kept")
                else: v = v[:next((i for i in range(at, len(v)) if not v[i]), len(v)) + 1]
            lines += v
        n = sum(1 for s in lines[1:] if s)
        write(os.path.join(out, f"{stem}.txt"), "\n".join(lines).rstrip("\n") + "\n")
        row[3] = str(n); stems.append(stem); total += n; size += os.path.getsize(os.path.join(out, f"{stem}.txt"))
        print(f"  {lang}/books/{stem}.txt: {n:,} sentences")
    for f in glob.glob(os.path.join(out, "*.txt")):   # (a book no longer in the list: its text gone)
        if os.path.basename(f)[:-4] not in stems: os.remove(f)
    write(os.path.join(LIST, lang, "list.txt"), unlisted(comments, rows))   # (the counts only)
    print(f"{lang}/books: {len(stems)} books, {total:,} sentences, {size / 1e6:.1f} MB")

if __name__ == "__main__":
    for lang in sys.argv[1:] or sorted(d for d in os.listdir(LIST) if os.path.exists(os.path.join(LIST, d, "list.txt"))):
        build(lang)
