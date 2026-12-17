#!/usr/bin/env python3
"""Santa Catarina's wheat: each stalk's ear the one `wheat-ear` (kernels in pairs, an awn off each), set on the stalk's
top -- fitted from where the old ear's kernels lay (its axis through the lowest and highest); the stalks and leaves kept.

  python3 code/tools/flags/scwheat.py   (ran once on the old outline: it reads the kernels)
"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

K = 11 / 8                                                      # (the box's width over its height: x times K is in heights)
def P(c): return [tuple(map(float, m)) for m in re.findall(r"(-?[\d.]+),(-?[\d.]+)", c.split(" edge ")[0].split(" w ")[0])]
def f(v): return f"{v:.3f}"

def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    line = next(l for l in open(comp).read().split("\n") if l.startswith("sc-wheat "))
    ch = line.split(" + ")
    stalks = [P(c) for c in ch if c.startswith("#2e8b3a line smooth")]
    kern = [c for c in ch if c.startswith("#e8b820 #a07a10 poly")]
    groups = {i: [] for i in range(len(stalks))}
    for c in kern:
        q = P(c); cx = sum(p[0] for p in q) / len(q); cy = sum(p[1] for p in q) / len(q)
        i = min(groups, key=lambda i: min(math.hypot((cx - x) * K, cy - y) for x, y in stalks[i]))
        groups[i].append((cx, cy))
    refs = []
    for i, g in groups.items():
        if not g: continue
        top = stalks[i][-1]; bot = max(g, key=lambda p: p[1])
        ux, uy = (top[0] - bot[0]) * K, top[1] - bot[1]; d = math.hypot(ux, uy); ux, uy = ux / d, uy / d
        al = [((p[0] - bot[0]) * K * ux + (p[1] - bot[1]) * uy) for p in g]; E = max(al) - min(al)
        Lp = E / .55                                             # (the part's kernels' centres span .18-.73 of its length)
        b0 = min(al) - .27 * Lp; t0 = min(al) + .82 * Lp          # (its foot .27 below the lowest centre, its tip .82 above)
        B = (bot[0] + b0 * ux / K, bot[1] + b0 * uy); T = (bot[0] + t0 * ux / K, bot[1] + t0 * uy)
        refs.append(f"@wheat-ear from {f(B[0])},{f(B[1])} to {f(T[0])},{f(T[1])} w .3")
        print(i, len(g), refs[-1])
    out = []
    for c in ch[1:]:
        if c.startswith("#e8b820 #a07a10 poly") or c.startswith("#c8a020 line"): continue
        out.append(c)
    head = ch[0].replace("three stalks with kernelled ears and awns", "three stalks, each topped by its ear (the one wheat-ear)")
    replace_defs(comp, {"sc-wheat": head + " + " + " + ".join(out + refs)})

if __name__ == "__main__":
    main()
