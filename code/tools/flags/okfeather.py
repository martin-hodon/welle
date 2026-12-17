#!/usr/bin/env python3
"""Oklahoma: the seven eagle feathers hung from the Osage shield, one `eagle-feather` part (the quill, its two brown
bars, its shaft), each placed from its root (where it hangs) to its tip -- fitted from the old four-charge groups.

  python3 code/tools/flags/okfeather.py   (ran once on the old outline)
"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs
K = 1.5
def P(c): return [tuple(map(float, m)) for m in re.findall(r"(-?[\d.]+),(-?[\d.]+)", c.split(" edge ")[0].split(" w ")[0])]
def f(v): return f"{v:.3f}"

def main():
    st = os.path.join(ROOT, "data/flags/states.txt"); s = open(st).read()
    i = s.index("\nUS-OK ") + 1; j = s.index("\n", i); ch = s[i:j].split(" + ")
    groups = []; k = 1
    while k < len(ch) and ch[k].startswith("#f0e6c8 #1a1a1a poly smooth"):
        groups.append(ch[k:k + 4]); k += 4
    rest = ch[k:]
    def frame(top, bot):
        tx, ty = top[0] * K, top[1]; bx, by = bot[0] * K, bot[1]; L = math.hypot(bx - tx, by - ty)
        ux, uy = (tx - bx) / L, (ty - by) / L                     # (foot = the tip, at the part's bottom; the root at its top)
        def g(q):
            x, y = q[0] * K - bx, q[1] - by; a = x * ux + y * uy; c = -x * uy + y * ux
            return (.5 + c / L, 1 - a / L)
        return g, L
    refs = []; part = None
    for q, m1, m2, ln in groups:
        pts = P(q); top = pts[0]; bot = max(pts, key=lambda p: p[1])
        if part is None:
            g, L = frame(top, bot); W = .14
            sx = lambda xy: (f(.5 + (xy[0] - .5) / W), f(xy[1]))
            fr = lambda c: " ".join(",".join(sx(g(p))) for p in P(c))
            part = ("eagle-feather An eagle feather hung from the Osage shield -- the white quill, two brown bars across it, its dark shaft; placed from its root to its tip: [1:1]\n"
                    f"    + first second poly smooth {fr(q).replace(' ', '! ', 0)} edge .012\n    + third poly smooth {fr(m1)}\n    + third poly smooth {fr(m2)}\n"
                    f"    + second line {fr(ln)} w .006")
        refs.append(f"#f0e6c8 #1a1a1a #9a3a28 @eagle-feather from {f(top[0])},{f(top[1])} to {f(bot[0])},{f(bot[1])} w {W}")
    head = ch[0].replace("US-OK Oklahoma:", "US-OK Oklahoma -- the Osage shield, seven eagle feathers (one eagle-feather) hung from it, the calumet and the olive branch across it:")
    s = s[:i] + " + ".join([head] + refs + rest) + s[j:]; open(st, "w").write(s)
    comp = os.path.join(ROOT, "data/flags/components.txt"); c = open(comp).read(); n = c.index("\nwheat-ear ") + 1
    open(comp, "w").write(c[:n] + part + "\n" + c[n:])
    print(part); print(refs)

if __name__ == "__main__":
    main()
