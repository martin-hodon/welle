#!/usr/bin/env python3
"""index.py -- the WELLE notes (/home/martin/store/welle: plain-text outlines, one topic a file) read, never written,
into what the viewer (code/html/notes.html, js/) shows and looks things up by:

    python3 build/index.py [WELLE]          # -> data/notes.json, data/index.json, data/pics/

generated/welle/notes.json -- the notes as they are, each line classified:
    {"built", "source", "folders": [{"id", "name", "files": [file index]}],
     "files": [{"id": "history/history_4_antiquity", "folder", "name", "title", "lines": [line]}]}
  a line: [kind, text, parent, term, years]
    kind    "H" a file's title (its first line, a header alone), "##", "#", "=" headers (as written), "t" a plain line,
            "-", "--", "---" items by depth, "|" a separator (a bare `=`, `#`, `--`), "" a blank line
    parent  the line it belongs to (its header, the term above an item...), -1 none -- the breadcrumb, the folding
    term    the length of its term (`Satrap: governor of province` -> 6), 0 none
    years   [from, to] (650 BC is -650; deep time as 1950 - years ago: 66 My is -65998050), or 0
generated/welle/index.json -- what is looked up:
    {"entries": [[name, file, line, kind]], "mentions": {entry: [[file, line]]}, "dates": [[from, to, file, line, precision]],
     "places": [[lat, lon, file, line]], "pics": {"file:line": "pics/stories/Frozen.webp"}, "chem": [[file, line, formula, name]]}
    entries   every header, every term, and the other names of one ([Platypus], Marakanda=Samarkand), by name
    mentions  where else an entry's name is written (a whole word, in another line; names written in 40 lines or more
              are left out: too common to point anywhere)
    chem      the formulas written (H2O, CaCO3, CH3-CH2-OH, {C6}-CH3; code/js/welle/mol.js reads the structures) and what their line
              calls them (Hydrogen cyanide (HCN) -> "Hydrogen cyanide"), for the periodic table's lists (code/js/welle/chem.js)
data/pics/ -- welle's pics/ as small WebP (640 px), each shown beside the line naming it (pics/stories/Frozen.jpg: the
line `Frozen` or `Frozen: ...`).

The notes' own conventions (welle report/README.md, report/history.md): `#` and `=` headers, `##` above `#` in a few
files; `=` is taken below `#` (the scheme the report proposes) unless a file mostly writes `=` before its `#` sections
(an era file: `=Early modern period` over its states); `Term: fact` (the first `: `); `- `/`-- ` items; dates in
`( )` or `[ ]`. Left out: languages/ (superseded by the dictionary), apps/, data/, pics/ (but its images), report/.
"""
import json, os, re, subprocess, sys, unicodedata
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
WELLE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "data", "notes")   # (the notes: data/notes/)
OUT = os.path.join(ROOT, "generated", "welle")
FOLDERS = ["history", "science", "biology", "nature", "geography", "economy", "culture", "stories", "it", "life", "abstract",
           "topten", "todo", "review/biology"]
NAMES = {"review/biology": "biology (redo)"}
MOST_MENTIONS = 40


# ---- a line --------------------------------------------------------------------------------------------------------
def kind_of(s):
    if not s.strip(): return ""
    if re.fullmatch(r"\s*(=+|#+|-{2,}|_{2,})\s*", s): return "|"
    if s.startswith("##"): return "##"
    if s.startswith("#"): return "#"
    if s.startswith("="): return "="
    m = re.match(r"(-{1,3})\s*\S", s)
    if m and (s[len(m.group(1))] == " " or len(m.group(1)) > 1): return m.group(1)
    return "t"


def strip_mark(s, k):
    return s[len(k):].strip() if k in ("##", "#", "=", "-", "--", "---") else s.strip()


def term_len(text):     # `Term: fact` / `Term:` -- the term's length, 0 none
    m = re.match(r"([^:]{1,80}?):(\s|$)", text)
    if not m or "http" in m.group(1) or m.group(1).count("(") != m.group(1).count(")"): return 0
    return len(m.group(1))


# ---- years -----------------------------------------------------------------------------------------------------------
ORD = r"(\d{1,2})(?:st|nd|rd|th)?\.?\s*(?:century|c\.)"
def _one(s, bc_all, small=False):
    """a single date: 1066, 650 BC, 27BC, 8th century (BC), 1990s, ~1200 -> [from, to] or None; a number under 100 is a
    year only when `small` (in a range with a bigger one: Alans (45-418))"""
    s = s.strip().lstrip("~c. ").strip()
    bc = bool(re.search(r"(BC|BCE|B\.C\.)\s*$", s)) or bc_all
    s = re.sub(r"\s*(BC|BCE|B\.C\.|AD|CE)\s*$", "", s).strip()
    m = re.fullmatch(ORD, s, re.I)
    if m:
        c = int(m.group(1))
        return [-c * 100, -(c - 1) * 100 - 1] if bc else [(c - 1) * 100 + 1, c * 100]
    m = re.fullmatch(r"(\d{3,4})s", s)
    if m:
        y = int(m.group(1)); w = 9 if y % 100 or y == 2000 else 99                # (1800s a century, 2000s a decade)
        return [-(y + w), -y] if bc else [y, y + w]                               # (300s BC: -399..-300)
    m = re.fullmatch(r"(\d{1,4})", s) or (bc and re.fullmatch(r"(\d{5,6})", s))   # (25000 BC: a year of its own only BC)
    if m:
        y = int(m.group(1))
        if not bc and y < 100 and not small: return None          # (a count, not a year: (46), (3))
        return [-y, -y] if bc else [y, y]
    if re.fullmatch(r"now|today|present", s, re.I): return [date.today().year] * 2
    return None


# (deep time: millions -- `66 My`, `300-250 Ma` -- billions -- `4-2.5 Gy`, `4.5-4 By` -- and thousands -- `~10 ka`)
DEEP_UNIT = r"(My|Ma|Mya|million years(?: ago)?|Gy|By|Ga|Gya|ky|kY|ka|kya)\b"
DEEP_ONE = re.compile(r"(?:^|\s)[~>≈]?\s*([\d.]+)\s*" + DEEP_UNIT)
DEEP_RANGE = re.compile(r"(?:^|\s)~?\s*([\d.]+)\s*-\s*([\d.]+)\s*" + DEEP_UNIT)
PRESENT = 1950                                                         # (`before present` as the dating sciences count it)

def ago(n, unit):
    """years before present as a year: `66 My` -> -65998050, `1 ka` -> 950, `0 Gy` -> 1950 -- one rule for every unit"""
    return PRESENT - round(float(n) * (1e9 if unit[0] in "GB" else 1e3 if unit[0] == "k" else 1e6))

def precision(a, b, text=""):
    """what a [from, to] stands for: year, decade (1990s), century (8th century, 1800s), deep (before 10,000 BC), else
    range -- a decade or century only when the line writes it so (`2000-2009` is a range)"""
    if a < -10000: return "deep"
    if a == b: return "year"
    if b - a == 9 and re.search(r"\d0s\b", text): return "decade"
    if b - a == 99 and re.search(r"centur|\d00s\b|\bc\.", text, re.I): return "century"
    return "range"

def span(inner):
    """one bracket's dates: 664-525 BC, 8th-3rd century BC, 60 BC-150, 2334-2279 (falling: BC), 2013-, since 1996"""
    # (2026-12-17, the notes survey: `since 1980s`, `1908—1913` with an em dash, `73-28 BC` and `30 BC-23` -- small
    #  numbers that are years because an era says so -- were not read)
    inner = re.sub(r"^(since|from)\s+(\d{3,4})s?$", r"\2-", inner.strip(), flags=re.I).replace("—", "-")
    inner = re.sub(r"(\d{1,3}) (\d{3})\b", r"\1\2", inner)                 # (30 000 BC)
    # (deep time, in a bracket of its own or among words -- `Carboniferous ~312 Ma`, `dog domesticated >15 ka`)
    d = DEEP_RANGE.search(inner)
    if d: return sorted([ago(d.group(1), d.group(3)), ago(d.group(2), d.group(3))])
    d = DEEP_ONE.search(inner)
    if d: y = ago(d.group(1), d.group(2)); return [y, y]
    m = re.fullmatch(r"~?(\d{3,4})\s*[-–]", inner)
    if m: return [int(m.group(1)), date.today().year]                # (2013-: still)
    parts = re.split(r"\s*[-–]\s*(?=[~\d]|now|present|today)|\s+to\s+", inner, maxsplit=1)
    if len(parts) == 1: return _one(inner, False)
    a_txt, b_txt = parts
    a_n, b_n = re.fullmatch(r"~?(\d{3,4})", a_txt.strip()), re.fullmatch(r"(\d{1,2})", b_txt.strip())
    if a_n and b_n and len(b_n.group(1)) < len(a_n.group(1)):              # (1914-18, 1066-87: the second year cut short)
        y = a_n.group(1); b_txt = y[:len(y) - len(b_n.group(1))] + b_n.group(1)
    if re.search(r"century", b_txt, re.I) and not re.search(r"century", a_txt, re.I) and re.fullmatch(r"\d{1,2}(st|nd|rd|th)?", a_txt.strip()):
        a_txt += " century"                                        # (8th-3rd century BC, 9-15th century: the word once)
    b_bc, a_era = bool(re.search(r"(BC|BCE)\s*$", b_txt)), re.search(r"(BC|AD)\s*$", a_txt)
    a, b = _one(a_txt, b_bc and not a_era, True), _one(b_txt, False, True)
    if not a or not b: return None
    if a[0] > b[1] and not b_bc and not a_era and a[0] >= 100:     # (2334-2279: falling, so BC)
        a, b = [-a[1], -a[0]], [-b[1], -b[0]]
    return [a[0], b[1]] if a[0] <= b[1] and (max(abs(a[0]), abs(b[1])) >= 100 or b_bc or a_era) else None


LEAD = re.compile(r"^[-=#\s]*(~?\d[\d\s]*\s*(?:BC|BCE|AD|CE)|~?\d{4}s?|~?\d{1,2}(?:st|nd|rd|th)\s+century(?:\s+BC)?)"
                  r"(\s*[-–]\s*~?\d[\d\s]*\s*(?:BC|BCE|AD|CE)?)?\s*:")
def years(text):
    """the first span of years a line gives, in ( ) or [ ] -- the bracket's first part that is one (APOC, 1909-1954) --
    else a date as the line's term (`700 BC: Nineveh`, `1453: Constantinople`); a call's brackets are no date
    (`rgb(255, 0, 0)`)"""
    for m in re.finditer(r"[(\[]([^()\[\]]{1,60})[)\]]", text):
        if m.start() and text[m.start()] == "(" and text[m.start() - 1].isalpha() and "," in m.group(1): continue
        for part in m.group(1).split(","):
            y = span(part)
            if y: return y
    m = LEAD.match(text)
    if m:
        y = span((m.group(1) + (m.group(2) or "")).strip())
        if y and (y[0] >= -5000 or "BC" in m.group(0)): return y     # (`8859-1: english...`: a name, not 8859 BC)
    return 0


def places(text):       # [48.14/11.58] -> (lat, lon)
    m = re.search(r"\[(-?\d{1,2}(?:\.\d+)?)\s*/\s*(-?\d{1,3}(?:\.\d+)?)\]", text) or \
        re.search(r"\[(-?\d{2}(?:\.\d+)?)\s*,\s*(-?\d{2,3}(?:\.\d+)?)\]", text)          # (or a comma: [36,-112] -- not [1,2], a citation)
    if m and abs(float(m.group(1))) <= 90 and abs(float(m.group(2))) <= 180: return [float(m.group(1)), float(m.group(2))]
    return None


# ---- a file ----------------------------------------------------------------------------------------------------------
def parse(path):
    raw = open(path, encoding="utf-8", errors="replace").read().replace("\r", "").split("\n")
    while raw and not raw[-1].strip(): raw.pop()
    kinds = [kind_of(s) for s in raw]
    texts = [strip_mark(s, k) for s, k in zip(raw, kinds)]
    # the file's title: its first line, a header with nothing under it (a blank line or another header next)
    first = next((i for i, k in enumerate(kinds) if k), None)
    title = first if first is not None and kinds[first] in ("=", "#", "##") and (kinds[first + 1:first + 2] or [""])[0] in ("", "#", "=", "##") else None
    # (= over # or # over =: by which the file mostly writes first)
    heads = [k for i, k in enumerate(kinds) if k in ("#", "=") and i != title]
    eq_first = sum(1 for a, b in zip(heads, heads[1:]) if a == "=" and b == "#") > sum(1 for a, b in zip(heads, heads[1:]) if a == "#" and b == "=") + 1
    rank = {"H": 0, "##": 1, "#": 3 if eq_first else 2, "=": 2 if eq_first else 3}
    lines, stack, last_at = [], [], {}   # stack: (rank, line) of headers; last_at: depth -> line
    for i, (k, t) in enumerate(zip(kinds, texts)):
        if i == title: k = "H"
        parent = -1
        if k in rank:
            while stack and stack[-1][0] >= rank[k]: stack.pop()
            parent = stack[-1][1] if stack else -1
            stack.append((rank[k], i)); last_at = {}
        elif k in ("t", "-", "--", "---"):
            d = 0 if k == "t" else len(k)
            parent = next((last_at[x] for x in range(d - 1, -1, -1) if x in last_at), stack[-1][1] if stack else -1)
            last_at = {x: v for x, v in last_at.items() if x < d}; last_at[d] = i
        elif k == "|":
            last_at = {}
        lines.append([k, t, parent, term_len(t) if k in ("t", "-", "--", "---") else 0, years(t) if k else 0])
    return lines


# ---- deep time's names ---------------------------------------------------------------------------------------------
# The notes date a period once, in the geologic time scale (`Permian (300-250 My)`), and elsewhere head a section with its
# name alone (history/fauna's `Permian`, its animals under it). So: the scale's undated groups spanning their dated parts
# (`Paleogene`, its epochs under it) -- where no part named as a period is undated: `Quaternary`'s `Holocene` has no
# years, so the Quaternary has none rather than the Pleistocene's; then every undated line that is but such a name
# (`Permian`, `Hadean eon`, `Quaternary: glacial periods`) its span. These are for the lenses (the time lens, a section's
# period); the timeline has the scale's own dated lines already, not a copy a file. Returns the lines dated so.
TIME_SCALE = "history/geologic_time_scale"
# (not culture's `Permian`, a people; not chemistry's `Quaternary`, a protein's structure)
DEEP_FILES = re.compile(r"^(history|geography|nature|biology|review/biology|science)/(?!.*chem)")
DEEP = -100_000                                                       # (a span older than this is deep time's)
PERIOD = re.compile(r"[A-Z][a-z]{4,}")                                # (a period's name: one word, `Permian` -- not `Paleo`)
RANK = re.compile(r"\s+(eon|era|period|epoch)s?$", re.I)              # (`Hadean eon`: the Hadean)
period_key = lambda name: RANK.sub("", name.strip()).lower().replace("palae", "pale")   # (Palaeozoic = Paleozoic)

def deep_time(files):
    at = next((fi for fi, f in enumerate(files) if f["id"] == TIME_SCALE), None)
    if at is None: return set()
    L, made = files[at]["lines"], set()
    name_of = lambda t: re.split(r"\s*[(:]", t)[0].strip()
    for i in reversed(range(len(L))):                                 # (children first: an era after its periods)
        if L[i][4] or L[i][0] not in ("#", "=", "t"): continue
        kids = [l for l in L if l[2] == i and l[1]]
        parts = [l[4] for l in kids if l[4] and l[4][0] < DEEP]
        missing = [l for l in kids if not l[4] and PERIOD.fullmatch(name_of(l[1]))]
        if len(parts) >= 2 and not missing: L[i][4] = [min(p[0] for p in parts), max(p[1] for p in parts)]; made.add((at, i))
    named = {}
    for _, t, _, _, y in L:
        if y and y[0] < DEEP and PERIOD.fullmatch(name_of(t)): named.setdefault(period_key(name_of(t)), y)
    for fi, f in enumerate(files):
        if not DEEP_FILES.match(f["id"]): continue
        for li, line in enumerate(f["lines"]):
            k, t, _, tl, y = line
            if y or not k or k == "|": continue
            key = period_key(name_of(t[:tl] if tl else t))
            if key in named: line[4] = list(named[key]); made.add((fi, li))
    return made


# ---- the index ---------------------------------------------------------------------------------------------------
def names_of(text, tl, kind):
    """a line's names: a header's text, a term (Ornithorhynchidae [Platypus] -> both; Media (Ecbatana/Hamadan) -> Media;
    Sogdia (Marakanda=Samarkand) -> Sogdia, Marakanda, Samarkand)"""
    head = re.sub(r":\s.*$", "", text) if kind in ("H", "##", "#", "=") else text[:tl] if tl else None
    if not head: return []
    out, base = [], re.sub(r"\s*[(\[].*?[)\]]", "", head).strip(" :")
    if base: out.append(base)
    for b in re.findall(r"\[([^\]\d][^\]]{1,40})\]", head): out.append(b.strip())
    for b in re.findall(r"\(([^)]{2,40})\)", head):
        if "=" in b or "/" in b:
            out += [x.strip() for x in re.split(r"[=/]", b) if x.strip() and not re.search(r"\d", x)]
    return [n for n in dict.fromkeys(out) if 2 <= len(n) <= 60]


WORD = re.compile(r"[\w'’-]+", re.U)
def fold(s): return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(c))



# ---- chemistry: the formulas written in the notes (H2O, CaCO3, CH3-CH2-OH, {C6}-CH3), for the periodic table --------
ELEMENTS = """H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb
Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi
Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og""".split()
EL = set(ELEMENTS)
NONMETAL = {"H", "B", "C", "N", "O", "F", "Si", "P", "S", "Cl", "As", "Se", "Br", "Te", "I", "He", "Ne", "Ar", "Kr", "Xe", "Rn"}
ORGANIC = {"H", "C", "N", "O", "S", "P", "B", "Si", "F", "Cl", "Br", "I", "Se", "As", "Xe"}   # (code/js/welle/mol.js draws these)
VALENCE = {"H": 1, "B": 3, "C": 4, "N": 3, "O": 2, "F": 1, "Si": 4, "P": 3, "S": 2, "Cl": 1, "Br": 1, "I": 1, "Se": 2}
ALONE = {"H2", "N2", "O2", "O3", "F2", "Cl2", "Br2", "I2", "P4", "S8", "C60"}   # (an element alone, so many: a molecule)
ALKALI = {"Li", "Na", "K", "Rb", "Cs"}
NOT_FORMULA = {"SI", "PC", "PS", "UV", "NS", "CNS", "IF", "US", "UK", "OK", "CHONPS", "NPK", "SC", "BC", "NB", "RuBP", "IP3", "HN2", "R-CHOP"}
# (where a formula without a count or a bond is one -- HCN, NaCl, CO -- and not an acronym: the chemistry files)
CHEM_FILES = re.compile(r"^(science/(chem|elem|mater)|nature/minerals|.*/chemistry$|biology/materials$|review/biology/metabolism$)")
CHEM_SKIP = re.compile(r"^(it|economy|culture|stories|topten|todo|life|abstract|geography)/|^science/(logic|math|probability|puzzles|arithmetic|geometry|graph)")
FTOKEN = re.compile(r"(?<![\w\-])[-(\[{<]*[A-Z][A-Za-z0-9(){}<>\[\]|\\/=#\-.,]*")
SYMBOL = re.compile(r"[A-Z][a-z]?")
SHUT = {")": "(", "]": "[", "}": "{", ">": "<"}; OPEN = {v: k for k, v in SHUT.items()}


def formulas(text, chem):
    """the formulas in a line: [(formula, at)] -- each symbol an element's, its counts believable (never a 1; a metal
    before the non-metals), acronyms (CNS, HIV, H1N1, B12, RS-24) and isotopes (K40, U-235) left out"""
    out = []
    # (arrows apart; a slash is "or" -- CO2/N2 -- but between rings a fusion: <C6>\<C6>/<C5>)
    for m in FTOKEN.finditer(re.sub(r"(?<![>}])[/\\]|[/\\](?![<{])", " ", re.sub(r"->|<-|=>|<>|<=", "  ", text))):
        t, at = m.group(0).rstrip(".,="), m.start()
        if t.endswith("-") and not t.startswith("-"): t = t.rstrip("-")      # (NO3- an ion: its charge not part of it)
        while t and t[-1] in SHUT and t.count(SHUT[t[-1]]) < t.count(t[-1]): t = t[:-1]   # (cut out of "(see NaCl)")
        while t and t[0] in OPEN and t.count(t[0]) > t.count(OPEN[t[0]]): t, at = t[1:], at + 1
        if len(t) > 2 and t[0] in "([" and t[-1] == OPEN[t[0]] and t.count(t[0]) == 1: t, at = t[1:-1], at + 1
        if t.endswith("-") and not t.startswith("-"): t = t.rstrip("-")      # ((NO3-))
        if not t or "," in t or re.search(r"-\d", t): continue                 # (RS-24, U-235: names, isotopes)
        letters = re.sub(r"[^A-Za-z]", "", t)
        if not letters or re.fullmatch(r"[IVXLCDM]+", letters) or t in NOT_FORMULA or letters in NOT_FORMULA: continue
        syms = SYMBOL.findall(letters)
        if "".join(syms) != letters: continue                                 # (a lowercase letter not a symbol's second: a word)
        struct = bool(re.search(r"[-=#(){}<>|\\/]", t))
        if "R" in syms and not struct: continue
        syms = [x for x in syms if x != "R"]
        if not syms or any(x not in EL for x in syms) or struct and any(x not in ORGANIC for x in syms): continue
        counts = [(e, int(n)) for e, n in re.findall(r"([A-Z][a-z]?)(\d+)", t)]
        if any(n == 1 or n > 20 or n > 8 and e not in "CHO" or n > 3 and e in ALKALI for e, n in counts): continue
        atoms = len(syms) + sum(n - 1 for _, n in counts)
        if atoms < 2 or len(set(syms)) == 1 and not struct and t not in ALONE: continue   # (Ca2 an ion, B12 a vitamin)
        if not counts and not struct and (not chem or len(syms) > 4): continue           # (CNS, HIV: acronyms)
        if not struct:
            seen_non, ok = False, True                                        # (CHK2, CYP: a metal after the non-metals)
            for x in syms:
                if x in NONMETAL: seen_non = True
                elif seen_non: ok = False
            if not ok: continue
            if not chem and all(x in VALENCE for x in syms):                  # (SPO11: no molecule's valences add up so; ClO2 a radical, in chemistry)
                n = {x: 0 for x in syms}
                for x in syms: n[x] += 1
                for e, c in counts: n[e] += c - 1
                if sum(VALENCE[e] * c for e, c in n.items()) % 2: continue
        out.append((t, at))
    return out


def chem_names(files):
    """[file, line, formula, name]: each formula written, with what the line calls it (`Hydrogen cyanide (HCN)`,
    `Halite = NaCl: cubic`, `Formaldehyde: CH2=O`; a formula alone on its line: the line above, its paragraph's name)"""
    out = []
    for fi, f in enumerate(files):
        if CHEM_SKIP.match(f["id"]): continue
        chem, L = bool(CHEM_FILES.match(f["id"])), f["lines"]
        for li, (k, t, p, tl, _) in enumerate(L):
            if not k or k == "|": continue
            for tok, at in formulas(t, chem):
                name, before, after = "", t[:at].rstrip(), t[at + len(tok):].lstrip()
                if before.strip(" -") == "" and not after:                     # (alone: the line above names it)
                    j = li - 1
                    while j >= 0 and L[j][0] and L[j][0] != "|" and not formulas(L[j][1], chem) and j > li - 4:
                        name = L[j][1]; j -= 1
                        if L[j + 1][0] in ("#", "=", "##") or (j >= 0 and not L[j][0]): break
                elif re.search(r"[(:=\-]\s*\[?\(?$", before) and re.match(r"^([)\]:,]|$)", after):
                    name = re.sub(r"\s*\(R\s*=?$", "", before)                 # (Threonine (R = -CH(OH)-CH3))
                    name = re.sub(r"\s*[(:=\-]\s*\[?\(?$", "", name)
                    if re.search(r"[:,(]|->", name): name = ""                  # (heavy atmosphere (H2O): words about, not its name)
                name = re.sub(r"^[#=\-\s]+|[\s:(]+$", "", name)
                name = re.sub(r"\s*\([^)]*\)\s*$", "", name).strip()
                if len(name) > 40 or not re.match(r"^[A-Z0-9a-z]", name) or formulas(name, True): name = ""
                out.append([fi, li, tok, name])
    return out


def main():
    folders, files = [], []
    for fo in FOLDERS:
        d = os.path.join(WELLE, fo)
        if not os.path.isdir(d): continue
        ids = []
        for name in sorted(os.listdir(d), key=str.lower):
            p = os.path.join(d, name)
            if not os.path.isfile(p) or name.startswith(".") or name.endswith((".md", ".zip", ".py", ".json")): continue
            try: lines = parse(p)
            except UnicodeDecodeError: continue
            if not any(l[0] for l in lines): continue
            ids.append(len(files))
            files.append({"id": f"{fo}/{name}", "folder": fo, "name": name.replace("_", " "), "lines": lines})
        folders.append({"id": fo, "name": NAMES.get(fo, fo), "files": ids})

    by_name = deep_time(files)                                         # (dated by a period's name: not the timeline's)
    entries, dates, where = [], [], []
    for fi, f in enumerate(files):
        for li, (k, t, p, tl, y) in enumerate(f["lines"]):
            for n in names_of(t, tl, k):
                entries.append([n, fi, li, "h" if k in ("H", "##", "#", "=") else "t"])
            if y and (fi, li) not in by_name: dates.append([y[0], y[1], fi, li, precision(*y, t)])
            pl = places(t)
            if pl: where.append([pl[0], pl[1], fi, li])
    entries.sort(key=lambda e: (fold(e[0]), e[1], e[2]))

    # mentions: an entry's name as whole words in another line (by its first word; folded)
    by_first, line_words = {}, []
    for ei, (n, fi, li, _) in enumerate(entries):
        w = [fold(x) for x in WORD.findall(n)]
        if not w or (len(w) == 1 and len(w[0]) < 4): continue
        by_first.setdefault(w[0], []).append((tuple(w), ei))
    hits = {}
    for fi, f in enumerate(files):
        for li, (k, t, *_ ) in enumerate(f["lines"]):
            if not k or k == "|": continue
            w = [fold(x) for x in WORD.findall(t)]
            seen = set()
            for i, x in enumerate(w):
                for words, ei in by_first.get(x, ()):
                    if ei in seen or tuple(w[i:i + len(words)]) != words: continue
                    seen.add(ei)
                    if (entries[ei][1], entries[ei][2]) != (fi, li): hits.setdefault(ei, []).append([fi, li])
    # (one name, many entries: the same mentions -- kept once, on the first; too common: none)
    mentions, by_name = {}, {}
    for ei, hs in hits.items(): by_name.setdefault(fold(entries[ei][0]), []).append(ei)
    for n, eis in by_name.items():
        own = {(entries[e][1], entries[e][2]) for e in eis}
        hs = [h for h in hits[eis[0]] if tuple(h) not in own]
        if 0 < len(hs) < MOST_MENTIONS: mentions[eis[0]] = hs

    # pics: welle's images, small, by the line naming them
    pics, pdir = {}, os.path.join(WELLE, "pics")
    # (the line naming it: one whose name is the image's, else one beginning with it, else one with it as a word)
    folded = [(fi, li, fold(t)) for fi, f in enumerate(files) for li, (k, t, *_) in enumerate(f["lines"]) if k and k != "|"]
    # (and in the folders of its kind first: Kilimanjaro the mountain, not the trachyte it is made of)
    HOME = {"animals": ("biology", "review/biology"), "plants": ("biology", "life", "review/biology"), "architecture": ("culture", "history"),
            "geography": ("geography",), "minerals": ("nature", "science"), "stories": ("stories",)}
    def line_of(key, sub):
        pat = re.compile(r"(^|\W)" + re.escape(key) + r"(\W|$)")
        for pref in (HOME.get(sub, ()), None):
            ok = lambda fi: pref is None or files[fi]["folder"] in pref
            hit = next(((fi, li) for n, fi, li, _ in entries if ok(fi) and fold(n) == key), None) \
                or next(((fi, li) for fi, li, t in folded if ok(fi) and t.startswith(key) and pat.match(t[:len(key) + 1] + " ")), None) \
                or next(((fi, li) for fi, li, t in folded if ok(fi) and pat.search(t)), None)
            if hit: return hit
    os.makedirs(os.path.join(OUT, "pics"), exist_ok=True)
    for sub in sorted(os.listdir(pdir)) if os.path.isdir(pdir) else []:
        for img in sorted(os.listdir(os.path.join(pdir, sub))):
            stem = os.path.splitext(img)[0]; key = fold(stem.replace("_", " "))
            at = line_of(key, sub)
            if not at: continue
            rel = f"pics/{sub}/{stem}.webp"; dst = os.path.join(OUT, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst):
                subprocess.run(["magick", os.path.join(pdir, sub, img) + "[0]", "-resize", "640x640>", "-quality", "80", dst], check=True)
            pics[f"{at[0]}:{at[1]}"] = rel

    notes = {"built": date.today().isoformat(), "source": WELLE, "folders": folders, "files": files}
    chem = chem_names(files)
    index = {"entries": entries, "mentions": mentions, "dates": sorted(dates), "places": where, "pics": pics, "chem": chem}
    for name, obj in (("notes.json", notes), ("index.json", index)):
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh: json.dump(obj, fh, ensure_ascii=False, separators=(",", ":"))
    n_lines = sum(len(f["lines"]) for f in files)
    print(f"notes.json: {len(folders)} folders, {len(files)} files, {n_lines} lines; index.json: {len(entries)} entries, "
          f"{len(mentions)} with mentions, {len(dates)} dated lines, {len(where)} places, {len(pics)} pics, {len(chem)} formulas")
    import tree; tree.main()                                             # (data/tree.json: the taxa of the biology files, one tree)
    links()


def links():
    """data/links.json and data/geo.json (build/links.py: the lines' places, models, topics, body parts) -- in the map's
    Python, which has shapely; skipped, saying so, where it is not (the page then shows the lenses without links)"""
    here = os.path.dirname(os.path.abspath(__file__))
    py = os.path.join(here, "..", "..", "..", "local", "venv", "bin", "python")
    if not os.path.exists(py): print("links.py skipped: local/venv (with shapely) not found"); return
    sys.stdout.flush()                                                   # (its lines after ours)
    subprocess.run([py, "-W", "ignore", os.path.join(here, "links.py")], check=False)


if __name__ == "__main__":
    main()
