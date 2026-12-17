#!/usr/bin/env python3
"""Saskatchewan's western red lily, of its parts (fitted on the old outline, its box [2:1]):

  lily-tepal   one tepal -- the red wavy blade, its gold throat, three dark spots; placed from the flower's heart out
  lily-bloom   six tepals `around` a heart, six stamens (a green filament, a dark anther) rising together, fanned -- a round flower,
               seen from a little below: placed squashed (size w,h) so the side tepals rise toward the top
  lily-leaf    one long leaf; each of the whorl's six (and the two bracts under the flower) placed from its foot on the stem
               to its tip, flipped where it curls the other way
  the stem     one tapering line

  python3 code/tools/flags/sklily.py   (ran once on the old outline: it reads its shapes)
"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

K = 0.5                                                         # (the box's width over its height)
def P(c): return [tuple(map(float, m)) for m in re.findall(r"(-?[\d.]+),(-?[\d.]+)", c.split(" edge ")[0])]
def f(v): return f"{v:.3f}"
def line_of(path, name):
    for l in open(path).read().split("\n"):
        if l.startswith(name + " "): return l
    raise SystemExit(name)

def frame(base, tip):
    """into a part's square frame: base (.5,1), tip (.5,0); real units (x scaled by K)"""
    bx, by = base[0] * K, base[1]; tx, ty = tip[0] * K, tip[1]; L = math.hypot(tx - bx, ty - by); ux, uy = (tx - bx) / L, (ty - by) / L
    def g(q):
        x, y = q[0] * K - bx, q[1] - by; a = x * ux + y * uy; c = -x * uy + y * ux
        return (.5 + c / L, 1 - a / L)
    return g, L

def side(pts, base, tip):
    """which side of base->tip the shape bulges to (+1 right)"""
    g, _ = frame(base, tip); return 1 if sum(g(q)[0] - .5 for q in pts) > 0 else -1

def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    lv = line_of(comp, "sk-lily-leaves").split(" + "); fl = line_of(comp, "sk-lily").split(" + ")
    stem = lv[1]; leaves = [P(c) for c in lv[2:]]
    # the leaf template: the first whorl leaf
    t = leaves[0]; base = t[0]; tip = max(t, key=lambda q: math.hypot((q[0] - base[0]) * K, q[1] - base[1]))
    g, L = frame(base, tip); s0 = side(t, base, tip)
    leaf = ("lily-leaf A lily's leaf, long and narrow, a little curled -- placed from its foot on the stem to its tip: [1:1]\n"
            "    + first second poly smooth " + " ".join(f"{f(x)},{f(y)}" for x, y in map(g, t)) + " edge .012")
    refs = []
    for pts in leaves:
        b = pts[0]; tp = max(pts, key=lambda q: math.hypot((q[0] - b[0]) * K, q[1] - b[1]))
        refs.append(f"#1e7a2a #0e4a1a @lily-leaf from {f(b[0])},{f(b[1])} to {f(tp[0])},{f(tp[1])} w 1" + (" flip" if side(pts, b, tp) != s0 else ""))
    # the tepal: the top one (its tip straight up), its throat and spots
    petal = P(fl[2]); throat = P(fl[3]); spots = [re.search(r"at ([\d.]+),([\d.]+)", c).groups() for c in fl[4:7]]
    hb = (.5, .2); ht = (.5, min(q[1] for q in petal)); g, Lp = frame(hb, ht)
    sp = " ".join(f"{f(x)},{f(y)}" for x, y in (g((float(a), float(b))) for a, b in spots))
    tepal = ("lily-tepal A tepal of the western red lily -- a red blade, wavy-edged, its throat gold, three dark spots on it; placed from the flower's heart to its tip: [1:1]\n"
             "    + #e0281a #8a0a0a poly smooth " + " ".join(f"{f(x)},{f(y)}" for x, y in map(g, petal)) + " edge .02\n"
             "    + #f6c020 poly smooth " + " ".join(f"{f(x)},{f(y)}" for x, y in map(g, throat)) + "\n"
             f"    + #2a0a0a disc size {f(.011 / Lp)},{f(.022 * K / Lp)} places {sp}")
    stamen = ("lily-stamen A stamen -- a green filament, a dark anther at its end; placed from the heart out: [1:1]\n"
              "    + #3a7a2a line .5,1 .5,.12 w .06\n    + #2a0a0a disc size .2,.13 at .5,.1")
    R = Lp                                                       # (the top tepal's length -- the bloom's radius before squashing)
    bloom = ("lily-bloom The western red lily's flower, round -- six tepals about its heart, six stamens rising together in a fan: [1:1]\n"
             "    + @lily-tepal around 6 radii .02,.36 w 1\n    + @lily-stamen around 6 radii .015,.3 span 50 w .3")
    # the bloom's box (a ref clips to its box: the tepals reach .36 of it, room for their width): side = R / .36, the
    # sides a little longer (the side tepals are); squashed so the side tepals rise as they do (64 deg, not 60); a size's
    # width is of the parent's width
    sq = math.tan(math.radians(60)) / math.tan(math.radians(64))
    side_ = R / .36 * 1.2
    flower = f"@lily-bloom size {f(side_ / K)},{f(side_ * sq)} at .5,.2"
    stemline = "#1e7a2a #0e4a1a line smooth .5,.99 .505,.75 .5,.5 .5,.21 w .028 edge .004"
    d = {"lily-leaf": leaf, "lily-tepal": tepal, "lily-stamen": stamen, "lily-bloom": bloom,
         "sk-lily-leaves": "sk-lily-leaves The western red lily's stem and its leaves -- a whorl of six about a node, two bracts under the flower, each the one lily-leaf: [2:1] + " + " + ".join([stemline] + refs),
         "sk-lily": "sk-lily Saskatchewan's western red lily -- its leafy stem (sk-lily-leaves), the flower (lily-bloom) seen from a little below: [2:1] + @sk-lily-leaves size 1 at .5,.5 + " + flower}
    replace_defs(comp, d)
    for k, v in d.items(): print(k, len(v))

if __name__ == "__main__":
    main()
