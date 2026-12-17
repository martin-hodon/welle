#!/usr/bin/env python3
"""Cyprus's olive branches as parts (the user's, 2026-12-13: "it misses leaves in center ... misplaced berries ...
paired leaves count is wrong ... reuse ... a general simple single leaf"): writes into data/flags/components.txt from
code/tools/flags/cyprus.json (fitted by code/tools/flags/cyprus_fit.py):

  leaf        the general simple leaf: symmetric, its tip at the top middle, its blunt base at the bottom -- placed
              `from BASE to TIP w WIDTH` (skew K: lopsided); Cyprus's leaves, Eritrea's end leaf
  cy-branch   the left branch: six berries, then twelve leaves -- four nodes from the crossing up, each a leaf below,
              one along the branch and one above
  cy-cross    the stems' ends crossing at the foot (traced, the fewest curves)
  cy-olive    the two branches (the right one the left flipped) and the crossing, the box centred on the flag
  cy-emblem   the island alone (the wreath was in it)

and the CY line of data/flags/countries.txt.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from cyprus_fit import leaf_path, BOX

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
COMP, COUNTRIES = (os.path.join(ROOT, "data/flags", f) for f in ("components.txt", "countries.txt"))


def f3(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
def bx(x, y): return f"{f3((x - BOX[0]) / BOX[2])},{f3((y - BOX[1]) / BOX[3])}"


def replace_defs(path, defs, after):
    """drop the named definitions (and their continuation lines), put the new ones after the line of `after`"""
    L = open(path).read().split("\n"); out, skip = [], False
    for l in L:
        m = re.match(r"([\w.-]+)[ :]", l)
        if m and not l.startswith(" "): skip = m.group(1) in defs
        if skip and (l.startswith(" ") or m): continue
        skip = False; out.append(l)
    i = next(k for k, l in enumerate(out) if l.startswith(after + " "))
    while i + 1 < len(out) and out[i + 1].startswith(" "): i += 1
    out[i + 1:i + 1] = list(defs.values())
    open(path, "w").write("\n".join(out))


def main():
    J = json.load(open(os.path.join(ROOT, "code/tools/flags/cyprus.json"))); P = J["P"]
    many = lambda head, xs: head + "\n" + "\n".join("    + " + x for x in xs)
    berries = [f"disc size {f3(2 * P[f'ea{j}'] / BOX[2])},{f3(2 * P[f'eb{j}'] / BOX[3])} at {bx(P[f'ex{j}'], P[f'ey{j}'])} rot {P[f'er{j}']:.0f}"
               for j in range(J["nberry"])]
    leaves = []
    for i in range(J["nleaf"]):
        k = P.get(f"k{i}", 0)
        leaves.append(f"@leaf from {bx(P[f'bx{i}'], P[f'by{i}'])} to {bx(P[f'tx{i}'], P[f'ty{i}'])} w {f3(P[f'w{i}'])}"
                      + (f" skew {k:.0f}" if abs(k) >= 0.5 else ""))
    pw, ph = J["px"]
    defs = {
        "leaf": f'leaf A simple leaf -- symmetric, its tip at the top middle, its blunt base at the bottom (fitted to Cyprus\'s olive leaves); placed from its base to its tip, w wide: [1:1] + path "{leaf_path(P)}" from 0,0 to 100,100',
        "cy-branch": many("cy-branch Cyprus's left olive branch -- six berries (one above, one below each gap), twelve leaves -- four nodes from the foot up, each a leaf below, one along the branch, one above: [0.4:1]", berries + leaves),
        "cy-cross": f'cy-cross The two stems\' ends crossing at the foot of Cyprus\'s branches (traced, the fewest curves): [0.4:1] + path "{J["cross"]}" from 0,0 to {pw},{ph}',
        "cy-olive": "cy-olive Cyprus's olive branches -- the left one, it mirrored, the crossing (the box centred on the flag): [0.4:1] + @cy-branch + @cy-branch flip + @cy-cross",
    }
    s = open(COMP).read()                                              # (the emblem: the island alone -- its wreath's line dropped)
    s = s.replace("cy-emblem Island and olive branches (Cyprus):", "cy-emblem The island (Cyprus):")
    s = re.sub(r"\n    \+ moss moss moss branch [^\n]*", "", s, count=1)
    open(COMP, "w").write(s)
    replace_defs(COMP, defs, "cy-emblem")
    c = open(COUNTRIES).read()
    c = re.sub(r"^CY Cyprus: .*$", f"CY Cyprus: [2:3] white + @cy-emblem at 0.533,0.500 size 0.793 + moss @cy-olive at 0.5,{f3((BOX[1] + BOX[3] / 2) / 800)} size {f3(BOX[3] / 800)}", c, count=1, flags=re.M)
    open(COUNTRIES, "w").write(c)
    for k, v in defs.items(): print(f"{k}: {len(v)} chars")


if __name__ == "__main__":
    main()
