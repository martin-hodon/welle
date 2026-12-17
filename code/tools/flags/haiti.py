#!/usr/bin/env python3
"""Haiti's arms, their repeated arms made parts (the trophy round the palm):

  ht-spear   a gold lance, its point a barbed head -- six, fanned from the drum's foot, three a side
  ht-musket  a musket with its bayonet: a dark stock, a white barrel, a gold band -- six, fanned behind the palm
  the gun wheels   the wheel engine (eight spokes), one under each cannon
Each placed from its foot to its tip (flip for the right side's); the widths measured on the old lines.

  python3 code/tools/flags/haiti.py   (ran once on the old outline: it reads its lines; then htflag.py)
"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

A = 0.806                                                     # (the arms' height over width)
def f(v): return f"{v:.4f}".rstrip("0").rstrip(".") if abs(v) >= 0.00005 else "0"
def L(a, b): return math.hypot(b[0] - a[0], (b[1] - a[1]) * A)   # (in widths)
def line_of(path, name):
    for l in open(path).read().split("\n"):
        if l.startswith(name + " "): return l
    raise SystemExit(name)

SPEAR_FOOT = (.5, .72); SPEAR_TIPS = [(.232, .273), (.143, .37), (.094, .475)]
GUN_FOOT = (.5, .68); GUN_TIPS = [(.365, .34), (.41, .33), (.455, .36)]

def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    ch = line_of(comp, "ht-arms").split(" + "); fr = line_of(comp, "ht-arms-front").split(" + ")
    out = []; spears = guns = False
    for c in ch:
        if re.match(r"#f1b517 (line 0\.500,0\.720|#222222 poly 0\.\d+,0\.\d+ 0\.\d+,0\.\d+ 0\.\d+,0\.\d+ edge \.002$)", c):
            if not spears:
                spears = True
                for flip in (False, True):
                    for x, y in SPEAR_TIPS:
                        t = (1 - x, y) if flip else (x, y)
                        out.append(f"#f1b517 #8a6a10 @ht-spear from {f(SPEAR_FOOT[0])},{f(SPEAR_FOOT[1])} to {f(t[0])},{f(t[1])} w .055" + (" flip" if flip else ""))
            continue
        if re.match(r"(#222222|white) line \.500,\.680|#f1b517 line \.(4|5)\d\d,\.\d+ \.\d+,\.\d+ w \.012", c):
            if not guns:
                guns = True
                for flip in (False, True):
                    for x, y in GUN_TIPS:
                        t = (1 - x, y) if flip else (x, y)
                        out.append(f"#222222 white #f1b517 @ht-musket from {f(GUN_FOOT[0])},{f(GUN_FOOT[1])} to {f(t[0])},{f(t[1])} w .045" + (" flip" if flip else ""))
            continue
        out.append(c)
    assert spears and guns
    fout = []; wheels = 0
    for c in fr:
        if c.startswith(("#f1b517 line .245,.755 ", "#f1b517 line .755,.755 ", "#f1b517 line smooth .309,.755 ", "#f1b517 line smooth .819,.755 ")): continue
        m = re.match(r"#f1b517 disc size \.03 at (\.\d+),\.755$", c)
        if m:
            fout.append(f"#f1b517 wheel n 8 size .17 at {m.group(1)},.755"); wheels += 1; continue
        fout.append(c)
    assert wheels == 2, wheels
    Ls = sum(L(SPEAR_FOOT, t) for t in SPEAR_TIPS) / 3; Lg = sum(L(GUN_FOOT, t) for t in GUN_TIPS) / 3
    # (in the part, sizes are of its length: the old widths, in arms heights, over the mean length in heights)
    sw = .008 / (Ls / A); gw1 = .014 / (Lg / A); gw2 = .009 / (Lg / A); gb = .012 / (Lg / A)
    spear = ("ht-spear A lance of Haiti's trophy -- a gold shaft, a barbed head; placed from its foot to its point: [1:1]\n"
             f"    + first line .5,1 .5,.08 w {f(sw)}\n    + first second poly .5,0 .9,.11 .5,.07 .1,.11 edge .012")
    musket = ("ht-musket A musket of Haiti's trophy with its bayonet -- a dark stock, the white barrel and blade, a gold band near its middle; placed from its butt to the bayonet's point: [1:1]\n"
              f"    + first line .5,1 .5,0 w {f(gw1)}\n    + second line .5,1 .5,.01 w {f(gw2)}\n    + third line .5,.45 .5,.4 w {f(gb)}")
    d = {"ht-spear": spear, "ht-musket": musket,
         "ht-arms": " + ".join(out).replace("built of their parts (2026-12-09)", "built of their parts -- six lances (ht-spear), six muskets (ht-musket)"),
         "ht-arms-front": " + ".join(fout).replace("cannons, shot", "cannons on their wheels (the wheel engine), shot")}
    replace_defs(comp, d)
    for k, v in d.items(): print(k, len(v))

if __name__ == "__main__":
    main()
