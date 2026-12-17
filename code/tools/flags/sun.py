#!/usr/bin/env python3
"""The Sun of May of its parts -- Argentina's and Uruguay's are the same sun, counted differently:

  sun-ray      a straight ray, a long wedge (split: one half in the second colour -- Uruguay's)
  sun-wave     a wavy ray, a flame narrowing to its tip, waving one and a half times
  sun-face     the face: a disc, and on it -- the left of each mirrored to the right -- an almond eye with its pupil, a
               brow, the nose, the lips, the chin
  sol-de-mayo  Argentina's: 32 rays, straight and wavy by turns (16 + 16), round the face
  uy-sol       Uruguay's: 16 rays, straight and wavy by turns (8 + 8), each split gold and brown, round the face

Each sun is the face and two `around` rings of rays: counts, radii and widths are all that differ. Measured on the
official drawings (AR: the sun at 400,250, the face 26.5 round, straight rays to 69, wavy to 61; UY: at 170,170, the
face 42, straight to 132, wavy to 126).

  python3 code/tools/flags/sun.py
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.4f}".rstrip("0").rstrip(".") if abs(v) >= 0.00005 else "0"


def wave_pts(amp=7.0, waves=1.5, n=9):
    return " ".join(f"{f((50 + amp * math.sin(2 * math.pi * waves * t)) / 100)},{f(1 - t)}" for t in (i / (n - 1) for i in range(n)))


def ray_def():
    return ("sun-ray A straight ray of a sun, a long wedge from its base to its point, edged in the second colour: [1:1]\n"
            "    + first second poly 0,1 0.5,0 1,1 edge 0.012")


def ray_split_def():
    return ("sun-ray-split A straight ray split along its length -- its left half the first colour, its right the second (Uruguay's): [1:1]\n"
            "    + @sun-ray size 1,1 at 0.5,0.5\n    + second poly 0.5,1 0.5,0 1,1")


def wave_def():
    P = wave_pts()
    return ("sun-wave A wavy ray of a sun, a flame narrowing from its base to its tip, waving one and a half times, edged "
            "in the second colour: [1:1]\n"
            f"    + second line smooth {P} w 0.19,0.04\n    + first line smooth {P} w 0.13,0.014")


def wave_split_def():
    P = wave_pts(); Q = " ".join(f"{f(float(a.split(',')[0]) + 0.025)},{a.split(',')[1]}" for a in P.split())
    return ("sun-wave-split A wavy ray split along its length -- the second colour down one side (Uruguay's): [1:1]\n"
            f"    + second line smooth {P} w 0.27,0.05\n    + first line smooth {Q} w 0.12,0.012")


def face_def():
    # (in the face's box, its disc filling it; the left eye, brow, nose side and lip, mirrored)
    return ("sun-face The face of a sun -- the disc edged, and on it an almond eye with its pupil and a brow each side, the "
            "nose, the lips, the chin (the left drawn, the right its mirror): [1:1]\n"
            "    + first second disc size 1 at 0.5,0.5 edge 0.035\n"
            "    + second line smooth 0.2,0.5 0.3,0.43 0.4,0.47 / 0.2,0.5 0.3,0.55 0.4,0.5 w 0.025 mirror\n"
            "    + second disc size 0.075 at 0.3,0.49\n    + second disc size 0.075 at 0.7,0.49\n"
            "    + second line smooth 0.17,0.42 0.27,0.35 0.4,0.38 w 0.03 mirror\n"
            "    + second line smooth 0.43,0.41 0.45,0.55 0.43,0.64 0.47,0.67 0.5,0.66 w 0.025 mirror\n"
            "    + second line smooth 0.33,0.76 0.42,0.72 0.5,0.74 w 0.03 mirror\n"
            "    + second line smooth 0.35,0.77 0.43,0.83 0.5,0.84 w 0.025 mirror\n"
            "    + second line smooth 0.4,0.9 0.5,0.92 w 0.02 mirror")


def sun_def(name, desc, n, face, straight, wavy, rw, ww, split, cols):
    """n rays of each kind; face: its radius; straight, wavy: the rays' reach -- all of the box's half (the box 2 x the reach)"""
    S = max(straight, wavy) * 1.04; k = 0.5 / S                       # (the box: the rays' reach, a little more)
    ray = "@sun-ray-split" if split else "@sun-ray"; wave = "@sun-wave-split" if split else "@sun-wave"
    L = [f"{cols} {wave} around {n} radii {f(face * 0.9 * k)},{f(wavy * k)} w {f(ww)} start {f(180 / n)}",
         f"{cols} {ray} around {n} radii {f(face * 0.9 * k)},{f(straight * k)} w {f(rw)}",
         f"{cols} @sun-face size {f(2 * face * k)} at 0.5,0.5"]
    return f"{name} {desc}: [1:1]\n" + "\n".join("    + " + x for x in L)


def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    defs = {"sun-ray": ray_def(), "sun-ray-split": ray_split_def(), "sun-wave": wave_def(), "sun-wave-split": wave_split_def(), "sun-face": face_def(),
            "sol-de-mayo": sun_def("sol-de-mayo", "Sun of May (Argentina) of its parts -- the face, 16 straight rays and 16 wavy by turns",
                                   16, 26.5, 69, 61, 0.1, 1, False, "sol-mayo-gold sol-mayo-red"),
            "uy-sol": sun_def("uy-sol", "Uruguay's Sun of May of its parts -- the face, 8 straight rays and 8 wavy by turns, each split gold and brown",
                              8, 42, 132, 126, 0.24, 1, True, "uy-sol-gold uy-sol-brown")}
    replace_defs(comp, defs, {"uy-sol-1", "uy-sol-2", "uy-sol-3"})
    for k, v in defs.items(): print(k, len(v))


if __name__ == "__main__":
    main()
