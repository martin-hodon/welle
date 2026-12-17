#!/usr/bin/env python3
"""Equatorial Guinea's God tree (the silk-cotton, ceiba) of its parts: a trunk tapering from its buttressed foot, three
buttress roots, two boughs forking at its head, and the crown a cloud of foliage clumps -- each a disc edged black,
those behind first so the front ones' edges scallop the mass. Hard-coded: the trunk's and boughs' key points and each
clump's middle and size. Measured on local/map/raw/flags_official/svg/GQ.svg (3600 x 2400) in the shield's box.

  python3 code/tools/flags/gqtree.py
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
X0, Y0, W, H = 1602.0, 968.0, 397.0, 517.0                          # (the shield's box)
def p(x, y): return f"{f((x - X0) / W)},{f((y - Y0) / H)}"
def l(v): return f(v / H)

TRUNK = [(1790, 1418), (1788, 1300), (1784, 1200), (1782, 1140)]; TW = (62, 22)
ROOTS = [((1786, 1340), (1750, 1418)), ((1792, 1340), (1832, 1418)), ((1790, 1360), (1795, 1424))]
BOUGHS = [((1782, 1150), (1760, 1128), (1735, 1112)), ((1784, 1150), (1808, 1128), (1838, 1112))]
# (the clumps, back to front: x, y, radius)
CLUMPS = [(1792, 1028, 33), (1752, 1050, 28), (1845, 1060, 28), (1885, 1062, 28), (1720, 1078, 28), (1925, 1085, 28), (1955, 1108, 28),
          (1690, 1100, 26), (1820, 1092, 32), (1770, 1095, 32), (1660, 1118, 20), (1635, 1140, 18), (1975, 1125, 20),
          (1705, 1130, 26), (1745, 1115, 28), (1870, 1110, 28), (1915, 1130, 26), (1955, 1142, 20), (1665, 1148, 22),
          (1700, 1160, 22), (1730, 1150, 20), (1770, 1135, 20), (1800, 1125, 22), (1640, 1105, 16), (1675, 1080, 18), (1735, 1045, 20), (1820, 1040, 22), (1975, 1095, 18), (1845, 1128, 20), (1890, 1145, 18), (1925, 1150, 16)]
FRONT = 13                                                            # (the clumps from here on: the front ones)


def tree_def():
    E = l(4)
    L = ["#73452b black line smooth " + " ".join(p(*q) for q in TRUNK) + f" w {l(TW[0] + 8)},{l(TW[1] + 8)}"]
    L += [f"#73452b black line smooth {p(*a)} {p(*b)} w {l(30)},{l(12)}" for a, b in ROOTS]
    L += ["#73452b black line smooth " + " ".join(p(*q) for q in b) + f" w {l(24)},{l(12)}" for b in BOUGHS]
    L += ["#73452b line smooth " + " ".join(p(*q) for q in TRUNK) + f" w {l(TW[0])},{l(TW[1])}"]
    L += [f"#73452b line smooth {p(*a)} {p(*b)} w {l(22)},{l(5)}" for a, b in ROOTS]
    L += ["#a36629 line smooth " + " ".join(p(x - 12, y) for x, y in TRUNK[:3]) + f" {p(TRUNK[3][0] - 4, TRUNK[3][1])} w {l(18)},{l(5)}",   # (its lit side)
          f"#a36629 line smooth {p(*ROOTS[0][0])} {p(*ROOTS[0][1])} w {l(14)},{l(4)}"]
    L += ["#73452b line smooth " + " ".join(p(*q) for q in b) + f" w {l(16)},{l(5)}" for b in BOUGHS]
    K = 0.92                                                          # (the mass: every clump's outline, then every clump's fill -- one canopy edged
    L += [f"black disc size {l(2 * r * K + 8)} at {p(x, y)}" for x, y, r in CLUMPS]                 #  round its outside; then the front ones again,
    L += [f"#090 disc size {l(2 * r * K)} at {p(x, y)}" for x, y, r in CLUMPS]                       #  their edges the scallops inside it)
    L += [f"#090 black disc size {l(2 * r * K)} at {p(x, y)} edge {l(2.5)}" for x, y, r in CLUMPS[FRONT:]]
    return ("gq-tree The silk-cotton God tree of Equatorial Guinea of its parts -- its trunk tapering from a buttressed foot, three "
            "roots, two boughs forking at its head, the crown a cloud of clumps edged black (back ones first), in the shield box: [1.319:1]\n"
            + "\n".join("    + " + x for x in L))


if __name__ == "__main__":
    d = tree_def(); replace_defs(os.path.join(ROOT, "data/flags/components.txt"), {"gq-tree": d}); print(len(d))
