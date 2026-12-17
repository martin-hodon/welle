#!/usr/bin/env python3
"""Angkor Wat's tower (Cambodia) of its parts: the bud is six tiers, each the same tier (kh-tier -- a band, a horn at
each end, the left mirrored, a pointed petal in its middle with its inner line) scaled across as the bud narrows, all
the same height and a step apart; the finial three stacked blocks and a knob; under it the pedestal and side posts.

  python3 code/tools/flags/angkor.py
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
N, W0, W1, Y0, STEP, TH = 6, 0.312, 0.78, 0.172, 0.1016, 0.117      # (tiers; the top's and the bottom's width; the top's foot, the step, a tier's height)


def tier_def():
    # (measured on the bottom tier, in its own box: horn tip to horn tip across, petal tip to foot down)
    X = lambda x: (x - 0.11) / 0.78; Y = lambda y: (y - 0.563) / TH
    P = lambda *q: " ".join(f"{f(X(q[i]))},{f(Y(q[i + 1]))}" + ("!" if q[i + 1] in (0.583, 0.563) or (q[i + 1] == 0.680 and q[i] in (0.344, 0.656)) else "") for i in range(0, len(q), 2))
    return ("kh-tier A tier of an Angkor tower's bud -- a band, a horn curling up at each end (the right the left's mirror), "
            "a pointed petal in its middle with its inner line: [1:1]\n"
            f"    + white black poly smooth {P(0.266, 0.680, 0.172, 0.655, 0.110, 0.624, 0.133, 0.583, 0.204, 0.619, 0.266, 0.629)} edge .045 mirror\n"
            f"    + white black poly {P(0.219, 0.680, 0.781, 0.680, 0.757, 0.619, 0.243, 0.619)} edge .045\n"
            f"    + white black poly smooth {P(0.344, 0.680, 0.344, 0.634, 0.438, 0.594, 0.500, 0.563, 0.562, 0.594, 0.656, 0.634, 0.656, 0.680)} edge .045\n"
            f"    + black line {P(0.422, 0.680, 0.422, 0.639, 0.5, 0.604, 0.578, 0.639, 0.578, 0.680)} w .03")


def tower_def(old):
    keep = [c for c in old.split("\n    + ")[1:4]]                      # (the side posts, the pedestal, its lines)
    T = [(W0 + (W1 - W0) * i / (N - 1), Y0 + STEP * i) for i in range(N)]
    bud = " ".join(f"{f(0.5 - w * 0.47)},{f(y)}" for w, y in reversed(T)) + " 0.5,0.06 " + " ".join(f"{f(0.5 + w * 0.47)},{f(y)}" for w, y in T)
    L = keep + [f"white poly smooth {bud}"]
    L += [f"@kh-tier size {f(w)},{f(TH)} at 0.5,{f(y - TH / 2)}" for w, y in T]
    L += ["white black poly 0.44,0.07 0.56,0.07 0.56,0.048 0.44,0.048 / 0.46,0.045 0.54,0.045 0.54,0.023 0.46,0.023 / 0.475,0.025 0.525,0.025 0.525,0.003 0.475,0.003 edge .008",
          "white black disc size .03,.02 at 0.5,0 edge .008"]
    return ("kh-tower One of Angkor Wat's towers (Cambodia) -- its bud six tiers (kh-tier) narrowing up, a finial, its pedestal and side posts: [1.7:1]\n"
            + "\n".join("    + " + x.strip() for x in L))


if __name__ == "__main__":
    comp = os.path.join(ROOT, "data/flags/components.txt")
    old = next(l for l in open(comp).read().split("\n") if l.startswith("kh-tower "))
    old = old.replace(" + ", "\n    + ")
    d = {"kh-tier": tier_def(), "kh-tower": tower_def(old)}
    replace_defs(comp, d)
    for k, v in d.items(): print(k, len(v))
