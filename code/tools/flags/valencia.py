#!/usr/bin/env python3
"""Valencia's border ornament (the franja on the blue), of its parts -- measured on the official (its viewBox units, the
gold line at X 170; our strip's gold line .2155 of the width), x scaled so the gold lines meet.

The ornament runs down the blue in a period of 160 (of 450): a great unit, then a lesser, each symmetric about its
own level line -- so each is a cell, its upper half a part drawn twice (the second flipv), the whole repeated.

  vc-leaf      the acanthus-vine leaf, three lobes a side (its left half, mirrored), pointing up; placed from its foot to its tip
  vc-bud       a tulip bud -- a middle point, two petals curling out; placed from its stalk to its tip
  vc-great     the great unit: the leaf on its stem out from the gold line, and (its half, twice) a C-scroll off the leaf's
               back curling out, a bud on the gold line, an arm from the leaf's foot to the line
  vc-lesser    the lesser unit: the stem, a smaller leaf, a collar, a bud for its finial; (its half, twice) a small scroll
  set: vc-great three times, vc-lesser twice, each `repeat ... by 0,P`

  python3 code/tools/flags/valencia.py
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

KX = .2155 * 1.5 / 170                                         # (official X to our height units: the gold line at X 170)
KY = 1 / 450
P = 160 * KY                                                   # (the period)
S = P                                                          # (a cell: square, the period tall, its right side on the gold line)
X0 = 170 * KX - S                                              # (the cell's left, in heights)
def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= .0005 else "0"
def cell(X, Y, Yc):
    """official X,Y to a cell's own fractions, the cell's middle level at Yc"""
    return ((X * KX - X0) / S, (Y - Yc) * KY / S + .5)
def C(X, Y, Yc): u, v = cell(X, Y, Yc); return f"{f(u)},{f(v)}"

def upframe(pts, X_tip, X_base, Ya, w):
    """a left-pointing shape's upper half (official units) into an up-pointing part's left half: tip (.5,0), foot (.5,1)"""
    L = (X_base - X_tip) * KX
    return " ".join(f"{f(.5 - (Ya - Y) * KY / (w * L))},{f((X - X_tip) * KX / L)}" + ("!" if sharp else "") for X, Y, sharp in pts)

LEAF = [(63, 64, 1), (72, 58, 0), (80, 47, 1), (88, 53, 0), (100, 36, 1), (110, 47, 0), (122, 22, 1), (136, 28, 0),
        (146, 40, 0), (152, 52, 0), (160, 60, 0), (165, 64, 1)]
LEAF_W = 1.06
BUD = [(136, 22, 1), (141, 18, 0), (147, 8, 1), (151, 15, 0), (158, 19, 0), (164, 21, 0), (172, 22, 1)]
BUD_W = 1.0
SCROLL = [(118, 32), (106, 15), (92, 6), (77, 6), (67, 13), (68, 22), (75, 24), (78, 17)]
LSCROLL = [(106, 139), (102, 130), (95, 125), (88, 127), (87, 134), (92, 136)]

def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    G, Lc = 64, 144                                            # (the great's and the lesser's levels)
    leaf = ("vc-leaf Valencia's vine leaf -- three pointed lobes a side, notched between, broadest at its back, pointing up (the left half mirrored); placed from its foot to its tip: [1:1]\n"
            "    + first second poly mirror smooth " + upframe(LEAF, 63, 165, 64, LEAF_W) + " edge .015\n"
            "    + second line .5,.04 .5,1 w .01")
    bud = ("vc-bud A tulip bud -- a middle point, two petals curling out; placed from its stalk to its tip: [1:1]\n"
           "    + first second poly mirror smooth " + upframe(BUD, 136, 172, 22, BUD_W) + " edge .03")
    gold = "#f6d80a #5a4a00"
    half = ("vc-great-half The upper half of Valencia's great unit -- a C-scroll off the leaf's back curling out, a bud on the gold line, the arm from the leaf's foot up to the line; in the unit's cell: [1:1]\n"
            f"    + {gold} line smooth " + " ".join(C(X, Y, G) for X, Y in SCROLL) + " w .024 edge .006\n"
            f"    + {gold} line smooth {C(150, 64, G)} {C(160, 56, G)} {C(166, 46, G)} {C(171, 40, G)} w .02 edge .006\n"
            f"    + {gold} @vc-bud from {C(172, 22, G)} to {C(136, 22, G)} w {BUD_W}")
    great = ("vc-great Valencia's great unit -- the vine leaf on its stem out from the gold line, its halves (vc-great-half) above and below, mirrored: [1:1]\n"
             f"    + {gold} line {C(171, 64, G)} {C(150, 64, G)} w .02 edge .006\n"
             "    + @vc-great-half size 1 at .5,.5\n    + @vc-great-half size 1 at .5,.5 flipv\n"
             f"    + {gold} @vc-leaf from {C(165, 64, G)} to {C(63, 64, G)} w {LEAF_W}")
    lhalf = ("vc-lesser-half The upper half of Valencia's lesser unit -- a small scroll by the collar; in the unit's cell: [1:1]\n"
             f"    + {gold} line smooth " + " ".join(C(X, Y, Lc) for X, Y in LSCROLL) + " w .018 edge .006")
    lesser = ("vc-lesser Valencia's lesser unit -- its stem out from the gold line, a smaller vine leaf, a collar, a bud for its finial, a small scroll above and below: [1:1]\n"
              f"    + {gold} line {C(171, Lc, Lc)} {C(100, Lc, Lc)} w .016 edge .006\n"
              "    + @vc-lesser-half size 1 at .5,.5\n    + @vc-lesser-half size 1 at .5,.5 flipv\n"
              f"    + {gold} @vc-leaf from {C(168, Lc, Lc)} to {C(116, Lc, Lc)} w {LEAF_W}\n"
              f"    + {gold} @vc-bud from {C(101, Lc, Lc)} to {C(77, Lc, Lc)} w {BUD_W}\n"
              f"    + {gold} disc size {f(7 * KX / S)},{f(22 * KY / S)} at {C(101, Lc, Lc)} edge .006")
    cx = (X0 + S / 2) / 1.5                                    # (the cells' middle, of the flag's width)
    leaves = ("es-vc-leaves Valencia's border ornament on the blue -- three great units (vc-great), two lesser between (vc-lesser), each repeated down a period of 160 of 450: [2:3]\n"
              f"    + @vc-great size {f(S)} at {f(cx)},{f(G * KY)} repeat 3 by 0,{f(P)}\n"
              f"    + @vc-lesser size {f(S)} at {f(cx)},{f(Lc * KY)} repeat 2 by 0,{f(P)}")
    d = {"vc-leaf": leaf, "vc-bud": bud, "vc-great-half": half, "vc-great": great, "vc-lesser-half": lhalf, "vc-lesser": lesser, "es-vc-leaves": leaves}
    replace_defs(comp, d, {"es-vc-buds"})
    s = open(comp).read().replace("\n    + @es-vc-buds size 1,1 at .5,.5", "").replace(" + @es-vc-buds size 1,1 at .5,.5", "")
    open(comp, "w").write(s)
    for k, v in d.items(): print(k, len(v))

if __name__ == "__main__":
    main()
