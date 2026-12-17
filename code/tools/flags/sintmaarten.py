#!/usr/bin/env python3
"""Sint Maarten's arms, their drawn parts made logical (measured on the old outline, in the flag's own place):

  the motto      the scroll engine -- three parts, the outer up, the middle dropped -- SEMPER | PRO | GREDIENS, its folds' backs mustard
  the sage       five yellow flowers (sx-flower: five petals round a heart, `around`), each where it was; the leaves the
                 one `leaf`, each from its foot (the point nearest the bunch's middle) to its tip (the farthest)
  kept           the shield, the courthouse, the monument, the sun, the pelican

  python3 code/tools/flags/sintmaarten.py
"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.4f}".rstrip("0").rstrip(".") if abs(v) >= 0.00005 else "0"
A = 0.6667                                                            # (the box's height over its width)
def pts(c): return [tuple(map(float, m)) for m in re.findall(r"(-?[\d.]+),(-?[\d.]+)", c)]
def line_of(path, name):
    for l in open(path).read().split("\n"):
        if l.startswith(name + " "): return l
    raise SystemExit(name)


def main():
    comp = os.path.join(ROOT, "data/flags/components.txt"); cnt = os.path.join(ROOT, "data/flags/dependencies.txt")
    if not os.path.exists(cnt) or "\nSX " not in open(cnt).read(): cnt = os.path.join(ROOT, "data/flags/countries.txt")
    f1 = line_of(comp, "sint-maarten-flag-1").split(" + "); f2 = line_of(comp, "sint-maarten-flag-2").split(" + ")
    head1 = f1[0]; keep1 = [f1[1]] + [c for c in f1[12:]]             # (the hoist's white triangle; then the sun, the pelican, the shield's rim)
    assert f1[1].startswith("white poly 0,0 0,1 .5,.5") and f1[12].startswith("sunflower sunflower black sun"), f1[12][:40]
    flowers, leaves, rest = [], [], []
    for c in f2[1:]:
        if c.startswith("sunflower black poly smooth"): flowers.append(pts(c))
        elif c.startswith("#c08000 disc"): continue
        elif c.startswith("sea-green black poly"): leaves.append(pts(c))
        elif c.startswith("@sx-piece"): leaves.append(("piece", c))
        else: rest.append(c)
    piece = pts(line_of(comp, "sx-piece").split(" + ")[1])
    L2 = []
    allp = [q for fl in flowers for q in fl]; cx = sum(q[0] for q in allp) / len(allp); cy = sum(q[1] for q in allp) / len(allp)
    for lf in leaves:
        if isinstance(lf, tuple):
            m = re.search(r"at ([\d.]+),([\d.]+)", lf[1]); dx, dy = float(m.group(1)) - 0.5, float(m.group(2)) - 0.5
            lf = [(x + dx, y + dy) for x, y in piece]
        d = lambda q: math.hypot(q[0] - cx, (q[1] - cy) * A)
        b = min(lf, key=d); t = max(lf, key=d); Ln = math.hypot(t[0] - b[0], (t[1] - b[1]) * A) or 1
        ux, uy = (t[0] - b[0]) / Ln, (t[1] - b[1]) * A / Ln
        W = max(abs(-(q[0] - b[0]) * uy + (q[1] - b[1]) * A * ux) for q in lf) * 2
        L2.append(f"sea-green black @leaf from {f(b[0])},{f(b[1])} to {f(t[0])},{f(t[1])} w {f(min(.8, W / Ln))} edge .0007")
    for fl in flowers:
        x = sum(q[0] for q in fl) / len(fl); y = sum(q[1] for q in fl) / len(fl); r = max(math.hypot(q[0] - x, (q[1] - y) * A) for q in fl)
        L2.append(f"sunflower black #c08000 @sx-flower size {f(2 * r / A * 1.45)} at {f(x)},{f(y)}")
    i = next(k for k, c in enumerate(rest) if c.startswith("white black poly .1784"))  # (the building, after the bunch)
    new2 = rest[:i] + L2 + rest[i:]
    flower = ("sx-flower A yellow sage flower of Sint Maarten's arms -- five round petals about a heart, edged: [1:1]\n"
              "    + first second @petal around 5 radii .06,.5 w .7\n    + third disc size .2 at .5,.5")
    petal = "petal A petal, round at its end, narrow at its foot; placed from its foot to its end: [1:1]\n    + first second poly smooth .5,1! .2,.7 .12,.35 .3,.05 .5,0 .7,.05 .88,.35 .8,.7 edge .06"
    d = {"petal": petal, "sx-flower": flower,
         "sint-maarten-flag-1": f"{head1} + " + " + ".join(keep1),
         "sint-maarten-flag-2": f2[0] + " + " + " + ".join(new2)}
    replace_defs(comp, d, {"sx-piece"})
    s = open(cnt).read(); i = s.index("\nSX ") + 1; j = s.index("\n", i)
    ch = [c for c in s[i:j].split(" + ") if not c.startswith("wv-blue text")]
    ch.append('sunflower wv-blue black mustard scroll "SEMPER|PRO|GREDIENS" size .29,.034 at .178,.655 r -.2 roman mid .3 drop .7')
    open(cnt, "w").write(s[:i] + " + ".join(ch) + s[j:])
    for k, v in d.items(): print(k, len(v))


if __name__ == "__main__":
    main()
