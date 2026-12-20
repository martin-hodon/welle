"""notescheck.py -- the notes' holes, per file: what the viewer misses (docs/notes-structure.md, section 8). Reads only.

    python3 tests/welle/notescheck.py [RULE ...] [--file PATH] [--all]   # a summary per rule and file; --all: every line

The rules (each a list of `file:line  text`):
  undated     a term among dated siblings with no date -- a hole in the time lens (a run: 4 or more sibling terms, 3/4 dated)
  baddate     a bracket that looks like a year (a 3-4 digit number, BC, century) the date reader cannot read
  group       a plain line with no colon over a run of `-` items: a term without its colon (it is then no entry)
  stub        `Term:` with nothing after it
  emptyhead   a header with nothing under it (but a file's title)
  dupehead    the same header twice in a file
  orphan      `--` with no `-` above it in its term; a `-` cut from its term by a blank line
What the grammar allows is not reported: ##/###, headers with facts, `X = Y:` definitions, ( ) or [ ] dates.
"""
import os, re, sys
from collections import Counter, defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "code", "tools", "welle"))
import index   # noqa: E402

DATEISH = re.compile(r"(?:[~c.\s\d,?–—\-]|BCE?|AD|CE|since|until|from|to|ca|s\b|st|nd|rd|th|century|centuries|early|late|mid)+", re.I)
YEARLIKE = re.compile(r"[(\[]([^()\[\]]*?(\b\d{3,4}\b|\bBC\b|century)[^()\[\]]*)[)\]]")


def check(rel, path):
    raw = open(path, encoding="utf-8", errors="replace").read().replace("\r", "").split("\n")
    L = index.parse(path)
    out = defaultdict(list)
    kids = defaultdict(list)
    for i, (k, t, parent, tl, y) in enumerate(L):
        kids[parent].append(i)
    # undated: runs of sibling terms under one parent, mostly dated
    for p, ch in kids.items():
        terms = [i for i in ch if L[i][0] in ("t", "-") and L[i][3]]
        if len(terms) >= 4:
            dated = [i for i in terms if L[i][4]]
            if len(dated) >= 0.75 * len(terms):
                out["undated"] += [i for i in terms if not L[i][4] and not L[i][1].rstrip().endswith(":")]
    for i, (k, t, parent, tl, y) in enumerate(L):
        if not k: continue
        if not y and k in ("t", "-", "--", "#", "=", "##"):
            for m in YEARLIKE.finditer(t):
                c = m.group(1).strip()
                if DATEISH.fullmatch(c) and not re.search(r"\d\.\d|^0|^-?\d+,\s*-?\d+$", c) and re.search(r"\d{3,4}|century", c) and not (m.start() and t[m.start() - 1].isalpha()):
                    out["baddate"].append(i); break
        if k == "t" and not tl and i + 1 < len(L) and L[i + 1][0] == "-" and L[i + 1][2] == i:
            out["group"].append(i)
        if k in ("t", "-", "--") and tl and not t[tl + 1:].strip() and t.rstrip().endswith(":") and not kids.get(i):
            out["stub"].append(i)
        if k in ("#", "=", "##", "###") and not kids.get(i):
            nxt = next((j for j in range(i + 1, len(L)) if L[j][0]), None)
            if nxt is not None or i > 0: out["emptyhead"].append(i)
        if k == "--":
            prev = next((L[j][0] for j in range(i - 1, -1, -1) if L[j][0]), "")
            if prev not in ("-", "--", "---"): out["orphan"].append(i)
        if k == "-" and i and not L[i - 1][0] and L[i][2] == -1:
            out["orphan"].append(i)
    seen = Counter((k, t.split(":")[0].strip()) for k, t, *_ in L if k in ("#", "=", "##"))
    for i, (k, t, *_) in enumerate(L):
        if k in ("#", "=", "##") and seen[(k, t.split(":")[0].strip())] > 1: out["dupehead"].append(i)
    return {r: [(i + 1, raw[i].strip()) for i in sorted(set(v))] for r, v in out.items()}


def main():
    args = sys.argv[1:]
    show_all = "--all" in args
    only = [a for a in args if not a.startswith("--") and not os.sep in a]
    one = args[args.index("--file") + 1] if "--file" in args else None
    root = os.path.join(ROOT, "data", "notes")
    total, per = Counter(), defaultdict(Counter)
    for folder in index.FOLDERS:
        d = os.path.join(root, folder)
        for dp, _, fs in os.walk(d):
            if folder == "biology" and "/review" in dp: continue
            for f in sorted(fs):
                if "." in f: continue
                rel = os.path.relpath(os.path.join(dp, f), root)
                if one and rel != one: continue
                res = check(rel, os.path.join(dp, f))
                for r, v in res.items():
                    if only and r not in only: continue
                    total[r] += len(v); per[r][rel] += len(v)
                    if show_all or one:
                        for n, t in v: print(f"{r:9} {rel}:{n}  {t[:110]}")
    print("\n".join(f"{r:9} {n:5}   worst: " + ", ".join(f"{f} {c}" for f, c in per[r].most_common(4)) for r, n in total.most_common()))


if __name__ == "__main__":
    main()
