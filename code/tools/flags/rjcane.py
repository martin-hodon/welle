#!/usr/bin/env python3
"""Rio de Janeiro's sugar cane: its seven leaves one `cane-leaf`, each from its node on the stalk (the leaf's point
nearest the stalk) to its tip (its farthest), flipped where it curls the other way; the stalk and its node rings kept.

  python3 code/tools/flags/rjcane.py   (ran once on the old outline)
"""
import math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
K = 10 / 7
def P(c): return [tuple(map(float, m)) for m in re.findall(r"(-?[\d.]+),(-?[\d.]+)", c.split(" edge ")[0].split(" w ")[0])]
def f(v): return f"{v:.3f}"
def d(a, b): return math.hypot((a[0] - b[0]) * K, a[1] - b[1])

def frame(base, tip):
    bx, by = base[0] * K, base[1]; tx, ty = tip[0] * K, tip[1]; L = math.hypot(tx - bx, ty - by); ux, uy = (tx - bx) / L, (ty - by) / L
    def g(q):
        x, y = q[0] * K - bx, q[1] - by; a = x * ux + y * uy; c = -x * uy + y * ux
        return (c / L, 1 - a / L)
    return g, L

def main():
    st = os.path.join(ROOT, "data/flags/states.txt"); s = open(st).read()
    i = s.index("\nBR-RJ ") + 1; j = s.index("\n", i); ch = s[i:j].split(" + ")
    stalk = P(ch[1]); leaves = [(k, P(c)) for k, c in enumerate(ch) if c.startswith("#4caf3a #1b5e20 poly smooth")]
    refs = []; part = None; s0 = None; W = None
    for k, pts in leaves:
        base = min(pts, key=lambda q: min(d(q, p) for p in stalk)); tip = max(pts, key=lambda q: d(q, base))
        g, L = frame(base, tip); loc = [g(q) for q in pts]; side = 1 if sum(c for c, a in loc) > 0 else -1
        if part is None:
            W = max(abs(c) for c, a in loc) * 2.2; s0 = side
            part = ("cane-leaf A sugar cane's leaf -- long, curving, narrowing to its tip; placed from its node on the stalk to its tip: [1:1]\n"
                    "    + first second poly smooth " + " ".join(f"{f(.5 + c / W)},{f(a)}" for c, a in loc) + " edge .02")
        refs.append(f"#4caf3a #1b5e20 @cane-leaf from {f(base[0])},{f(base[1])} to {f(tip[0])},{f(tip[1])} w {f(W)}" + (" flip" if side != s0 else ""))
    first = leaves[0][0]; out = []
    for k, c in enumerate(ch):
        if any(k == q for q, _ in leaves):
            if k == first: out += refs
            continue
        out.append(c)
    out[0] = out[0].replace("BR-RJ Rio de Janeiro:", "BR-RJ Rio de Janeiro -- the arms between the sugar cane (its stalk ringed at the nodes, a cane-leaf from each, alternating) and the coffee branch:")
    s = s[:i] + " + ".join(out) + s[j:]; open(st, "w").write(s)
    comp = os.path.join(ROOT, "data/flags/components.txt"); c = open(comp).read(); n = c.index("\nwheat-ear ") + 1
    open(comp, "w").write(c[:n] + part + "\n" + c[n:])
    print("\n".join(refs))

if __name__ == "__main__":
    main()
