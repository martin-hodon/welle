#!/usr/bin/env python3
"""Papua New Guinea's bird of paradise (a Raggiana, in flight) of its parts, in one colour: the head with its beak, the
neck curving down to the body; one wing raised, its five feathers fanned from its root; the other spread down to the
left, six feathers; the flank plumes, a fan of twelve from the flank up, out and down; the two tail wires curling down
and back, broadening to their ends. Every feather is the one `feather` part placed from its root to its tip;
hard-coded: roots, tips and the body's few key points. Measured on local/map/raw/flags_official/svg/PG.svg (768 x 576).

  python3 code/tools/flags/pgbird.py
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
BH = 0.499 * 576; BW = BH / 1.119; BX, BY = 0.674 * 768 - BW / 2, 0.357 * 576 - BH / 2
def p(x, y): return f"{f((x - BX) / BW)},{f((y - BY) / BH)}"
def l(v): return f(v / BH)

BODY = [(480, 160), (505, 138), (545, 134), (575, 160), (585, 200), (570, 238), (545, 255), (515, 248), (495, 225), (478, 190)]
UPPER = ((528, 142), [(547, 62), (549, 80), (551, 97), (550, 113), (547, 128)], .3)          # (the raised wing: its root, its feathers' tips)
LOWER = [((478, 172), (389, 218)), ((482, 180), (408, 214)), ((486, 188), (423, 218)), ((490, 196), (439, 218)),
         ((494, 204), (456, 218)), ((498, 210), (469, 205))]                               # (the spread wing: each feather's root and tip)
PLUMES = ((560, 205), [(595, 132), (606, 146), (613, 160), (621, 180), (628, 200), (634, 218), (615, 230), (597, 248),
                       (582, 266), (568, 283), (550, 280), (530, 268)], .2)                  # (the flank plumes: their root, their tips)
WIRES = [[(575, 215), (615, 244), (621, 275), (606, 301), (584, 314), (560, 303)],
         [(585, 215), (623, 236), (639, 283), (643, 318), (628, 340), (586, 346)]]
EDGE_LO = [(482, 165), (473, 160), (437, 162), (410, 175), (397, 192), (389, 218)]          # (the wings' leading edges, root to tip)
EDGE_UP = [(500, 140), (504, 127), (504, 105), (510, 88), (528, 73), (547, 62)]
FLANK = ((548, 140), (522, 245))                                    # (the plumes' roots, spread along the flank)
HEAD = (464, 140, 10); BEAK = [(430, 133), (462, 133), (462, 146)]; NECK = [(466, 146), (476, 165), (494, 168)]


def bird_def():
    L = [f"line smooth {' '.join(p(*q) for q in w)} w {l(3)},{l(10)}" for w in WIRES]
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    r, tips, w = PLUMES; n = len(tips); (ax, ay), (bx, by) = FLANK
    L += [f"@feather from {p(ax + (bx - ax) * i / (n - 1), ay + (by - ay) * i / (n - 1))} to {p(*t)} w .4" for i, t in enumerate(tips)]
    L += ["poly smooth " + " ".join(p(*q) for q in EDGE_LO + [mid(a, b) for a, b in LOWER[1:]] + [(500, 215)])]       # (the wing's web)
    L += [f"@feather from {p(*a)} to {p(*b)} w .35" for a, b in LOWER]
    L += ["poly smooth " + " ".join(p(*q) for q in BODY)]
    r, tips, w = UPPER
    L += ["poly smooth " + " ".join(p(*q) for q in EDGE_UP + [mid(r, t) for t in tips[1:]] + [(545, 138)])]
    L += [f"@feather from {p(*r)} to {p(*t)} w {f(w)}" for t in tips]
    L += [f"line smooth {' '.join(p(*q) for q in NECK)} w {l(15)},{l(22)}", f"disc size {l(2 * HEAD[2])} at {p(*HEAD[:2])}",
          "poly " + " ".join(p(*q) for q in BEAK)]
    return ("png-bird Bird of paradise (Papua New Guinea) of its parts, in flight -- head and beak, the neck, the body; one wing raised "
            "(five feathers fanned), one spread down (six); the flank plumes fanned (twelve); two tail wires curling back: [1.119:1]\n"
            + "\n".join("    + " + x for x in L))


if __name__ == "__main__":
    d = bird_def(); replace_defs(os.path.join(ROOT, "data/flags/components.txt"), {"png-bird": d}); print(len(d))
