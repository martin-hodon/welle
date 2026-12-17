#!/usr/bin/env python3
"""The Vatican's arms of their parts -- what they are, not how the drawing's lines fall:

  papal-key      one key, in its own frame (u along it from the bow's middle to the tip, v across, + the bit's side):
                 the bow a ring pierced in a quatrefoil, a knob each quarter; a collar of the other metal; the knop; a
                 flange each side where the keys cross; the shaft, a second collar; the bit a plate pierced with a cross,
                 notched at its sides, standing off the shaft; the cap and the knob at the tip. Its colours given: the
                 metal, its shade, the other metal (collars), outlines. Shaded as a solid: the bow's and the bit's
                 depth a copy in the shade, set off the same way.
  va-arms        the two keys in saltire, the gold over the silver -- one the other's mirror (the same part, flipped,
                 its metals swapped); the tiara (the crown engine) over the crossing; its lappets, one the other's
                 mirror, hanging over the keys, each looped and its end turned out, fringed, crossed; the red cord:
                 knotted round the crossing (its back turns under the keys), a loop down round each bow and across,
                 two strands hanging to a tassel -- every stretch one cord of eyes, a later eye over an earlier.

Measured on local/map/raw/flags_official/svg/VA.svg (units of its 1000 x 1000), the gold key's points only: the silver
key, the right lappet, the right half of the cord are the mirrors (about x = 750).

  python3 code/tools/flags/vatican.py
"""
import math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.4f}".rstrip("0").rstrip(".") if abs(v) >= 0.00005 else "0"

# ---- the key in its own frame: u from -U0 (the bow's foot) to U1 (past the tip), v from -V to V
U0, U1, V = 75.0, 378.0, 110.0
KL = U0 + U1                                                          # (the frame's length: its height)
def kx(v): return f((v + V) / (2 * V))
def ky(u): return f((U1 - u) / KL)
def kp(u, v): return f"{kx(v)},{ky(u)}"
def kl(x): return f(x / KL)                                           # (a length, of the frame's height)
E = kl(1.7)                                                           # (the outline)
SHADE = (-2.0, 8.5)                                                   # (the depth: the shade copy's offset, u, v)
BIT = dict(u0=244, u1=314, v0=6, v1=78, notch=10, nw=13, cu=279, cv=43, arm=17, hw=5.5)


def bit_rings(du=0.0, dv=0.0):
    """the bit: a plate standing off the shaft, a notch in the middle of each of its three free sides; a cross through it"""
    b = BIT; u0, u1, v0, v1, n, w = b["u0"] + du, b["u1"] + du, b["v0"] + dv, b["v1"] + dv, b["notch"], b["nw"] / 2
    um, vm = (u0 + u1) / 2, (v0 + v1) / 2 + 5
    outer = [(u0, v0), (u0, vm - w), (u0 + n, vm - w), (u0 + n, vm + w), (u0, vm + w), (u0, v1),
             (um - w, v1), (um - w, v1 - n), (um + w, v1 - n), (um + w, v1),
             (u1, v1), (u1, vm + w), (u1 - n, vm + w), (u1 - n, vm - w), (u1, vm - w), (u1, v0)]
    cu, cv, a, h = b["cu"] + du, b["cv"] + dv, b["arm"], b["hw"]
    cross = [(cu - h, cv - a), (cu + h, cv - a), (cu + h, cv - h), (cu + a, cv - h), (cu + a, cv + h), (cu + h, cv + h),
             (cu + h, cv + a), (cu - h, cv + a), (cu - h, cv + h), (cu - a, cv + h), (cu - a, cv - h), (cu - h, cv - h)]
    return " ".join(kp(u, v) for u, v in outer) + " / " + " ".join(kp(u, v) for u, v in cross)


def key_def():
    su, sv = SHADE
    bar = lambda u0, u1, w, col: f"{col} black line {kp(u0, 0)} {kp(u1, 0)} w {kl(w)} edge {E}"
    L = [f"second black disc size {kl(96)} at {kp(su, sv)} edge {E}",                              # (the bow's depth)
         *[f"first black line {kp(44 * cu, 44 * cv)} {kp(56 * cu, 56 * cv)} w {kl(7)} edge {E}" for cu, cv in ((1, 0), (0, 1), (-1, 0), (0, -1))],
         *[f"first black disc size {kl(18)} at {kp(62 * cu, 62 * cv)} edge {E}" for cu, cv in ((1, 0), (0, 1), (-1, 0), (0, -1))],   # (a knob each quarter)
         f"first black disc size {kl(96)} at {kp(0, 0)} edge {E}",                                 # (the bow)
         *[f"white disc size {kl(32)} at {kp(14.1 * cu, 14.1 * cv)}" for cu, cv in ((1, 1), (1, -1), (-1, 1), (-1, -1))],   # (pierced in a quatrefoil)
         f"white disc size {kl(32)} at {kp(0, 0)}",
         *[f"first disc size {kl(16)} at {kp(14.1 * cu, 14.1 * cv)}" for cu, cv in ((1, 1), (1, -1), (-1, 1), (-1, -1))],
         *[f"second disc size {kl(6)},{kl(20)} at {kp(29.5 * cu, 29.5 * cv)} rot {45 * (1 if cu * cv > 0 else -1)}" for cu, cv in ((1, 1), (1, -1), (-1, 1), (-1, -1))],
         bar(60, 82, 27, "third"), f"black line {kp(66, -13)} {kp(66, 13)} / {kp(76, -13)} {kp(76, 13)} w {kl(1.4)}",   # (the collar, of the other metal)
         bar(88, 142, 30, "first"), f"second disc size {kl(9)},{kl(28)} at {kp(115, 0)}",             # (the knop)
         f"first black @leaf from {kp(150, 4)} to {kp(182, 30)} w 0.55 edge {kl(1.2)}",              # (a flange each side, where the keys cross)
         f"first black @leaf from {kp(150, -4)} to {kp(182, -30)} w 0.55 edge {kl(1.2)}",
         f"second black poly {bit_rings(su, sv)} edge {E}",                                         # (the bit's depth)
         bar(145, 340, 15, "first"),                                                                # (the shaft)
         f"first black poly {bit_rings()} edge {E}",                                                # (the bit)
         bar(203, 214, 23, "third"), bar(326, 331, 22, "third"), bar(333, 350, 20, "first"),        # (the collars, the cap)
         f"first black disc size {kl(18)} at {kp(366, 0)} edge {E}"]                                # (the tip)
    return (f"papal-key A key as on the papal arms -- the bow pierced in a quatrefoil, a knob each quarter; collars of the other metal; "
            f"the knop; flanges where the keys cross; the bit a plate pierced with a cross; placed from its foot to its tip; "
            f"its colours the metal, its shade, the other metal: [{KL / (2 * V):.4f}:1]\n" + "\n".join("    + " + x for x in L))


# ---- the arms, in the official's units: their box
A = (550.0, 240.0, 400.0, 560.0)
def ax(x): return f((x - A[0]) / A[2])
def ay(y): return f((y - A[1]) / A[3])
def ap(p): return f"{ax(p[0])},{ay(p[1])}"
def aps(P): return " ".join(ap(p) for p in P)
def al(x): return f(x / A[3])
def mir(P): return [(1500 - x, y) for x, y in P]

GOLD_BOW, GOLD_TIP = (641.0, 600.0), (920.0, 360.0)                    # (the gold key: its bow's middle, its tip's knob)


def key_ends(bow, tip):
    dx, dy = tip[0] - bow[0], tip[1] - bow[1]; d = math.hypot(dx, dy); ux, uy = dx / d, dy / d; k = (366.0 / d)
    s = d / 366.0                                                       # (the frame's units to the official's)
    return (bow[0] - ux * U0 * s, bow[1] - uy * U0 * s), (bow[0] + ux * U1 * s, bow[1] + uy * U1 * s), 2 * V / KL


CORD_LOOP = [(745, 512), (722, 548), (700, 582), (675, 607), (645, 628), (615, 645), (598, 657), (604, 667), (640, 671), (700, 673), (750, 674)]
CORD_HANG = [(746, 515), (745, 600), (746, 705)]
KNOT = [(724, 500), (750, 495), (776, 503), (778, 511), (750, 506), (722, 510), (724, 519), (750, 515), (776, 522)]   # (round the crossing: front, back, front)
LAPPET = [(706, 352), (694, 400), (692, 452), (686, 484), (670, 490), (658, 470), (655, 420), (656, 370), (660, 338), (648, 326), (630, 332), (614, 347)]
BAND = [(737, 410), (722, 442), (706, 468), (695, 478)]


def tassel_def():
    return ("tassel A tassel -- the knob it hangs from, its head, the skirt of threads widening down, a rim: [1.2:1]\n"
            '    + first black disc size 0.22 at 0.5,0.1 edge 0.03\n'
            '    + first black path "M30,14 C10,22 8,40 10,60 L6,96 C30,102 70,102 94,96 L90,60 C92,40 90,22 70,14 Z" from 0,0 to 100,100 edge 0.03\n'
            "    + black line 0.38,0.5 0.36,0.95 / 0.5,0.5 0.5,0.97 / 0.62,0.5 0.64,0.95 w 0.02\n"
            "    + black line smooth 0.1,0.55 0.5,0.6 0.9,0.55 w 0.025")


def arms_def():
    gb, gt, kw = key_ends(GOLD_BOW, GOLD_TIP); sb, st = (1500 - gb[0], gb[1]), (1500 - gt[0], gt[1])
    cw = al(7.5); e = al(1.1)
    L = []
    L += [f"silver #555 gold #9a7a2a @papal-key from {ap(sb)} to {ap(st)} w {f(kw)} flip",       # (the silver key, under)
          f"gold #9a7a2a silver #555 @papal-key from {ap(gb)} to {ap(gt)} w {f(kw)}"]               # (the gold key over it)
    for P, B, cr in ((LAPPET, BAND, [(668, 400), (628, 338), (719, 438)]), (mir(LAPPET), mir(BAND), [(832, 400), (872, 338), (781, 438)])):
        L += [f"gold black line smooth {aps(B)} w {al(11)} edge {e}", f"white line smooth {aps(B)} w {al(6)}",
              f"gold black line smooth {aps(P)} w {al(12)} edge {e}", f"white line smooth {aps(P)} w {al(6.5)}"]
        end = P[-1]; L.append(f"gold black line {ap((end[0] - 4 * (1 if end[0] < 750 else -1), end[1] - 8))} {ap((end[0] + 4 * (1 if end[0] < 750 else -1), end[1] + 8))} w {al(4)} edge {e}")
        L.append(f"gold black line {ap((end[0] - 8 * (1 if end[0] < 750 else -1), end[1] - 4))} {ap((end[0] - 18 * (1 if end[0] < 750 else -1), end[1] + 2))} w {al(9)} edge {e}")   # (the fringe)
        L += [f"gold black @pattee size {al(11)} at {ap(c)} edge {al(0.8)}" for c in cr]
    L += [f"@va-tiara size {al(215)} at {ap((750, 330))}"]                   # (the tiara: the crown engine's)
    loop = CORD_LOOP + mir(CORD_LOOP)[::-1][1:]
    L += [f"#c8202a black line smooth {aps(loop)} w {cw} cord",
          f"#c8202a black line smooth {aps(CORD_HANG)} w {cw} cord",
          f"#c8202a black line smooth {aps([(p[0] + 9, p[1]) for p in CORD_HANG])} w {cw} cord",
          f"#c8202a black line smooth {aps(KNOT)} w {cw} cord under 0.36,0.64",           # (the knot: its back turn under the keys)
          f"#c8202a black @tassel size {al(40)},{al(48)} at {ap((760, 735))}",
          f"#c8202a black @tassel size {al(40)},{al(48)} at {ap((751, 730))}"]
    return (f"va-arms The keys and tiara (Vatican City) -- the gold key over the silver in saltire, one the other's mirror; the tiara "
            f"over them, its lappets looped over the keys; the red cord knotted round the crossing, looped round the bows, "
            f"hanging to a tassel: [{A[3] / A[2]:.4f}:1]\n" + "\n".join("    + " + x for x in L))


def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    defs = {"papal-key": key_def(), "tassel": tassel_def(), "va-arms": arms_def()}
    replace_defs(comp, defs, {"va-key"})
    t = open(comp).read(); t = re.sub(r"\n\n\n+", "\n\n", t); open(comp, "w").write(t)
    C = os.path.join(ROOT, "data/flags/countries.txt"); s = open(C).read()
    s = re.sub(r"(VA Vatican City: \[1:1\] canary \| \(white \+ @va-arms) size [^)]*\)", rf"\1 size {f(A[2] / 500)},{f(A[3] / 1000)} at {f((A[0] + A[2] / 2 - 500) / 500)},{f((A[1] + A[3] / 2) / 1000)})", s)
    open(C, "w").write(s)
    for k, v in defs.items(): print(k, len(v))


if __name__ == "__main__":
    main()
