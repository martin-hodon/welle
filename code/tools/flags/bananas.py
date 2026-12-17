#!/usr/bin/env python3
"""Fiji's bunch of bananas of its parts: the stalk hooked over at its top; down the bunch's axis six hands, one under
another, each a row of fingers (`banana`, one curved finger placed from its foot to its tip) across the axis, their tips
up toward the stalk -- fewer and shorter down toward the bud; the top hand ripe (yellow), the rest green, each lower
hand over the feet of the one above; the bud at the foot. Hard-coded: the axis's two ends and the counts.

  python3 code/tools/flags/bananas.py
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
TOP, BUD = (0.64, 0.3), (0.22, 0.84)                                 # (the bunch's axis, top to bud)
HANDS = [7, 7, 6, 6, 5, 4]                                           # (fingers in each hand, top down)
RIPE, GREEN, STALK = "#f2c230 #7a5a10", "#00a651 #00562a", "#7a2e3a #3d0f17"


def banana_def():
    return ("banana A banana, one finger -- curved, thickest past its middle, its tip blunt; placed from its foot to its tip: [1:1]\n"
            "    + first second poly smooth 0.5,1! 0.12,0.8 0.08,0.45 0.3,0.1 0.62,0! 0.8,0.12 0.74,0.42 0.86,0.78 edge .05")


def bunch_def():
    ux, uy = TOP[0] - BUD[0], TOP[1] - BUD[1]; Lx = math.hypot(ux, uy); ux, uy = ux / Lx, uy / Lx; vx, vy = -uy, ux
    L = [f"{STALK} line smooth {f(TOP[0])},{f(TOP[1])} .72,.14 .82,.07 .9,.1 .92,.16 w .055 edge .008"]       # (the stalk, hooked over)
    for i, k in enumerate(HANDS):
        s = 0.03 + 0.145 * i; cx, cy = TOP[0] - ux * Lx * s, TOP[1] - uy * Lx * s
        W, Lf = 0.44 * (1 - 0.11 * i), 0.19 * (1 - 0.06 * i)
        col = RIPE if i == 0 else GREEN
        for j in range(k):
            t = j / (k - 1) - 0.5; bx, by = cx + vx * W * t, cy + vy * W * t
            tx, ty = bx + ux * Lf + vx * 0.14 * t, by + uy * Lf + vy * 0.14 * t
            L.append(f"{col} @banana from {f(bx)},{f(by)} to {f(tx)},{f(ty)} w .62")
    ex, ey = BUD; L.append(f"{STALK} poly smooth {f(ex + vx * .05 + ux * .06)},{f(ey + vy * .05 + uy * .06)} {f(ex - ux * .09)},{f(ey - uy * .09)}! "
                           f"{f(ex - vx * .05 + ux * .06)},{f(ey - vy * .05 + uy * .06)} edge .008")                # (the bud)
    return ("bananas A bunch of bananas of its parts -- the stalk hooked over, six hands of fingers (banana) across its axis, "
            "fewer and shorter toward the bud, the top hand ripe, each lower one over the one above, the bud: [1:1]\n"
            + "\n".join("    + " + x for x in L))


if __name__ == "__main__":
    d = {"banana": banana_def(), "bananas": bunch_def()}
    replace_defs(os.path.join(ROOT, "data/flags/components.txt"), d)
    for k, v in d.items(): print(k, len(v))
