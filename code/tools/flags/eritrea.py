"""eritrea.py -- Eritrea's emblem of its parts, placed (2026-12-12, the user's: "fit only the parts, then place and scale
them to get the branches"): writes the er-* lines of data/flags/components.txt from code/tools/flags/eritrea.json (fitted to
the official drawing by code/tools/flags/eritrea_fit.py):

    python3 code/tools/flags/eritrea.py

  er-half     the half-leaf of the wreath -- the shape of the pairs: its bowed edge out, thick at its base, its tip up,
              its base at its middle (the inner half of a pair is it mirrored; the right side the left mirrored)
  (the end leaf: the general `leaf` of code/tools/flags/cyprus.py, unpaired -- placed from its base to its tip)
  er-side     a side: the stem through the pairs' bases and on past the crossing to its stub; 7 pairs, each two halves
              from one base (the outer one, the inner one mirrored), each placed by its base and its tip; the end leaf --
              15 leaves, from the foot up, each over the one below; one pair to a line
  er-trefoil  the three-lobed leaf: one of the official ones, its outline in the fewest curves, pointing up, its base at
              its middle
  er-branch   the wavy stalk (wider at its foot), six trefoils (each with its own short stalk) off it: one atop, five in turn right and
              left (the left ones mirrored)
  er-olive    the two sides (the right one the left flipped) and the branch, in the emblem's box
"""
import json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from eritrea_fit import half_path, STALK_Y, catmull, stroke, half_pins, PAIRS0, side_regions
import numpy as np

ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
FILE = os.path.join(ROOT, "data/flags/components.txt")
f3 = lambda v: (f"{v:.3f}".rstrip("0").rstrip(".") or "0") if abs(v) >= 5e-4 else "0"
f1 = lambda v: f"{v:.1f}".rstrip("0").rstrip(".") or "0"
pt = lambda p: f"{f3(p[0])},{f3(p[1])}"


def lines(J):
    """{code: its definition, one charge or one pair to a line (a line that starts with a space goes on the one before)}"""
    S, B, T = J["side"], J["branch"], J["trefoil"]
    xy = lambda P, a, i="": (P[f"{a}x{i}"], P[f"{a}y{i}"])
    # ---- the side: the stem, the pairs from the foot up (each over the one below), the end leaf
    nodes = [xy(S, "e"), xy(S, "c")] + [xy(S, "n", i) for i in range(1, len(PAIRS0))] + [xy(S, "en")]
    stem = f"line smooth {' '.join(pt(p) for p in nodes)} w {f3(S['sw'])}"
    half = lambda i, flip: "@er-half pins " + " ".join(pt(p) for p in half_pins(S, i, flip))   # (its tip, then where it leaves the stem)
    outer = [half(i, False) for i in range(len(PAIRS0))]
    inner = [half(i, True) for i in range(len(PAIRS0))]
    out_r, in_r = side_regions(S)
    within = lambda R: "within " + " ".join(pt(p) for p in R)
    side = [stem, f"@er-outer {within(out_r)}", f"@er-inner {within(in_r)}", f"@leaf from {pt(xy(S, 'en'))} to {pt(xy(S, 'et'))} w {f3(S['t_w'])}" + (f" skew {S['t_k']:.0f}" if abs(S['t_k']) >= 0.5 else "")]
    # ---- the branch: the stalk, the leaves' short stalks, the six leaves
    stalk = [(B[f"s{i}"], y) for i, y in enumerate(STALK_Y[:-1])] + [xy(B, "", 0)]
    outline = stroke(catmull(stalk, 2), B["w0"], B["w1"])
    n = len(outline) // 2
    branch = ["poly smooth " + " ".join(pt(p) + ("!" if k in (0, n - 1, n, 2 * n - 1) else "") for k, p in enumerate(outline))]
    branch += [f"@er-trefoil at {pt(xy(B, '', i))} size {f3(B[f'z{i}'])} rot {f1(B[f'r{i}'])}" + (" flip" if B[f"f{i}"] > 0.5 else "") for i in range(6)]
    many = lambda head, xs: head + ": [1:1]\n" + "\n".join("    + " + x for x in xs)
    return {
        "er-half": f'er-half Half a leaf of Eritrea\'s wreath -- its tip at the top left, its base along the bottom, where it leaves the stalk (placed with pins; fitted by code/tools/flags/eritrea_fit.py): [1:1] + path "{half_path(S)}" from 0,0 to 100,100',
        "er-outer": many(f"er-outer The outer halves of a side of Eritrea's wreath, the pairs' from the foot up -- each pinned by its tip and the two points where it leaves the stem", outer),
        "er-inner": many(f"er-inner The inner halves of a side of Eritrea's wreath (the half mirrored), the pairs' from the foot up, from the same bases -- pinned the same way, so mirrored", inner),
        "er-side": many("er-side A side of Eritrea's wreath -- the stem past the crossing, the outer halves kept outside it, the inner ones inside (7 pairs), the end leaf", side),
        "er-trefoil": f'er-trefoil A three-lobed leaf of Eritrea\'s olive branch on its short stalk, pointing up, its base at the middle (the official outline, fitted; the stalk the same on all six): [1:1]\n    + path "{T["path"]}" from 0,0 to 100,100\n    + line 0.5,0.5 {f3(B["g_x"] / 100)},{f3(B["g_y"] / 100)} w {f3(B["g_w"] / 100)}',
        "er-branch": many("er-branch Eritrea's olive branch -- the wavy stalk, six three-lobed leaves on their stalks (one atop, five in turn right and left)", branch),
        "er-olive": "er-olive Olive branch and wreath (Eritrea) of its parts -- the two sides crossing at the foot, the branch between: [1:1] + @er-side + @er-side flip + @er-branch",
    }


def main():
    new = lines(json.load(open(os.path.join(HERE, "eritrea.json"))))
    text = open(FILE, encoding="utf-8").read().split("\n")
    at = next(i for i, l in enumerate(text) if re.match(r"er-[a-z]+ ", l))
    keep, ours = [], False                                # (the old er-* definitions dropped, their lines after them too)
    for l in text:
        if re.match(r"er-[a-z]+ ", l): ours = True; continue
        if ours and l[:1] in (" ", "\t") and l.strip(): continue
        ours = False; keep.append(l)
    at = sum(1 for l in text[:at] if not re.match(r"er-[a-z]+ ", l))
    out = keep[:at] + list(new.values()) + keep[at:]
    open(FILE, "w", encoding="utf-8").write("\n".join(out))
    print("\n".join(f"{k}: {len(v)} chars" for k, v in new.items()))


if __name__ == "__main__":
    main()
