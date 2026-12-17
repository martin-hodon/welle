#!/usr/bin/env python3
"""Lebanon's cedar of its parts: a trunk widening to its foot, three roots spreading from it; boughs in tiers, six a
side and the spire, each one bough (cedar-bough: a pad of foliage thick at the trunk, its underside lobed, its tip
turned up) placed from where it leaves the trunk to its tip -- the right side's the same bough flipped; the light
through the crown, spots placed by their middles. Measured on local/map/raw/flags_official/svg/LB.svg (2880 x 1920).

  python3 code/tools/flags/lebanon.py
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.4f}".rstrip("0").rstrip(".") if abs(v) >= 0.00005 else "0"
B = (960.0, 480.0, 960.0)                                             # (the cedar's box: the white band's square)
def p(q): return f"{f((q[0] - B[0]) / B[2])},{f((q[1] - B[1]) / B[2])}"
def l(x): return f(x / B[2])

# (each bough: where it leaves the trunk, its tip, its width of its length)
LEFT = [((1424, 575), (1300, 615), 0.42), ((1418, 650), (1245, 690), 0.42), ((1418, 770), (1105, 840), 0.42),
        ((1422, 935), (1030, 1035), 0.36), ((1426, 1075), (1000, 1185), 0.3), ((1430, 1160), (1012, 1245), 0.28)]
RIGHT = [((1436, 580), (1680, 660), 0.32), ((1440, 660), (1722, 738), 0.3), ((1446, 790), (1810, 890), 0.36),
         ((1448, 880), (1842, 955), 0.3), ((1450, 1000), (1882, 1118), 0.3), ((1452, 1100), (1885, 1215), 0.28)]
SPIRE = ((1430, 700), (1426, 480), 0.55)
GAPS = [(1295, 752, 13, 9, 0), (1415, 712, 25, 12, -10), (1478, 697, 15, 10, 0), (1530, 707, 15, 13, 0), (1330, 822, 24, 16, -40),
        (1268, 818, 18, 22, 20), (1385, 822, 20, 9, -15), (1432, 822, 13, 16, 30), (1532, 842, 28, 18, 0), (1625, 917, 20, 18, 0),
        (1338, 955, 15, 9, 30), (1402, 950, 10, 14, 0), (1455, 975, 16, 22, -30), (1492, 985, 7, 14, 0), (1215, 1010, 45, 18, -10),
        (1580, 1072, 35, 19, -10), (1680, 1100, 30, 20, -30), (1300, 1117, 14, 28, -5), (1362, 1135, 12, 15, 0), (1420, 1125, 18, 26, 25)]


def bough_def():
    return ("cedar-bough A bough of a cedar, a pad of foliage -- broad where it leaves the trunk, a slender arm out to its "
            "tip turned up, its underside lobed; placed from the trunk to its tip (flip for the other side's): [1:1]\n"
            '    + path "M0,100 C2,76 16,60 28,46 C35,36 38,22 36,8 C36,4 37,0 40,0 C44,8 46,16 48,26 C51,35 56,41 62,46 '
            'C70,52 74,57 69,62 C80,66 88,72 83,78 C94,82 100,90 98,100 Z" from 0,0 to 100,100')


def cedar_def():
    K = 1.45                                                          # (the pads broad enough to meet: the crown one mass, the light through its gaps)
    L = [f"@cedar-bough from {p(b)} to {p(t)} w {f(w * K)}" for b, t, w in LEFT]
    L += [f"@cedar-bough from {p(b)} to {p(t)} w {f(w * K)} flip" for b, t, w in RIGHT]
    L += [f"@cedar-bough from {p(SPIRE[0])} to {p(SPIRE[1])} w {f(SPIRE[2])}"]
    L += [f"line smooth {p((1426, 540))} {p((1430, 900))} {p((1436, 1300))} {p((1440, 1440))} w {l(14)},{l(120)}",   # (the trunk, up through the crown, widening to its foot)
          f"line smooth {p((1415, 1340))} {p((1330, 1395))} {p((1210, 1425))} {p((1125, 1445))} w {l(60)},{l(8)}",   # (the roots)
          f"line smooth {p((1462, 1330))} {p((1540, 1385))} {p((1620, 1420))} {p((1668, 1445))} w {l(55)},{l(8)}",
          f"line smooth {p((1440, 1380))} {p((1480, 1420))} {p((1515, 1442))} w {l(40)},{l(8)}"]
    L += [f"white disc size {l(2 * rx)},{l(2 * ry)} at {p((x, y))} rot {r}" for x, y, rx, ry, r in GAPS]
    return ("lb-cedar Cedar of Lebanon of its parts -- the trunk and its roots, six boughs a side in tiers and the spire, "
            "the light through the crown: [1:1]\n" + "\n".join("    + " + x for x in L))


def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    defs = {"cedar-bough": bough_def(), "lb-cedar": cedar_def()}
    replace_defs(comp, defs)
    for k, v in defs.items(): print(k, len(v))


if __name__ == "__main__":
    main()
