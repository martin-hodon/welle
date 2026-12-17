#!/usr/bin/env python3
"""The heraldic dolphin (Dauphiné), of its parts: a spine curving from the head over the back and down to the tail
(a C, embowed), the body a tapering band along it; one fin (dl-fin) set along the back, two under the belly, the tail
two of it splaying from the spine's end; the head -- a blunt brow, the snout turned up, an open mouth, an eye, the gill.

  python3 code/tools/flags/dolphin.py
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

H = 1.254                                                     # (the box's height over its width)
def T(x, y): return (.5 + (x - .5) * .7, .52 + (y - .5) * .7)       # (the whole drawn a little smaller, lower: room for the fins)
SPINE = [T(*q) for q in [(.24, .26), (.36, .15), (.54, .12), (.71, .2), (.82, .37), (.83, .56), (.75, .74), (.62, .87), (.52, .93)]]
def f(v): return f"{v:.3f}"
HEAD = [(.3, .17), (.2, .12), (.1, .16), (.06, .22), (.0, .26, 1), (.03, .29), (.1, .285), (.16, .3, 1), (.06, .32), (.02, .35, 1), (.12, .37), (.26, .36)]
MOUTH = [(.16, .3, 1), (.07, .322), (.04, .335, 1), (.12, .325)]
def G(x, y): return T(.3 + (x - .3) * 1.25, .26 + (y - .26) * 1.25)   # (the head a little fuller about its neck)
def P(pts): return " ".join(f"{f(G(q[0], q[1])[0])},{f(G(q[0], q[1])[1])}" + ("!" if len(q) > 2 else "") for q in pts)

def along(t):
    """a point on the spine (its polyline, t 0..1 by length), its unit tangent, in real units (y times H)"""
    P = [(x, y * H) for x, y in SPINE]; L = [math.dist(P[i], P[i + 1]) for i in range(len(P) - 1)]; s = t * sum(L)
    for i, l in enumerate(L):
        if s <= l or i == len(L) - 1:
            k = s / l; a, b = P[i], P[i + 1]
            return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k), ((b[0] - a[0]) / l, (b[1] - a[1]) / l)
        s -= l

def W(t): return .3 - .23 * t                                   # (the body's width along it, of the box's height)

def fin(t, side, length, back):
    """a fin rooted on the body's edge at t: out from it (side +1 the back, -1 the belly), swept back toward the tail by back degrees"""
    (x, y), (ux, uy) = along(t); nx, ny = -uy * side, ux * side                  # (outward: the back is left of the way to the tail)
    r = W(t) * H / 2 * .8; bx, by = x + nx * r, y + ny * r
    a = math.radians(back); dx, dy = nx * math.cos(a) + ux * math.sin(a), ny * math.cos(a) + uy * math.sin(a)
    tx, ty = bx + dx * length, by + dy * length
    return f"@dl-fin from {f(bx)},{f(by / H)} to {f(tx)},{f(ty / H)} w .7" + (" flip" if side < 0 else "")

def main():
    comp = os.path.join(ROOT, "data/flags/components.txt")
    finp = ("dl-fin A dolphin's fin, heraldic -- a flame of three points curling back; placed from its root to its tip: [1:1]\n"
            "    + gules poly smooth .25,1! .3,.75 .15,.5 .05,.3! .3,.42 .4,.2 .5,0! .62,.3 .7,.45 .9,.35! .82,.62 .8,1!")
    fins = [fin(t, 1, .22, 45) for t in (.28, .5, .72)] + [fin(.16, -1, .24, 40), fin(.6, -1, .2, 45)]
    (ex, ey), (ux, uy) = along(1)
    tail = [f"@dl-fin from {f(ex)},{f(ey / H)} to {f(ex + (ux * .6 - uy * .8) * .3)},{f((ey + (uy * .6 + ux * .8) * .3) / H)} w .8",
            f"@dl-fin from {f(ex)},{f(ey / H)} to {f(ex + (ux * .6 + uy * .8) * .3)},{f((ey + (uy * .6 - ux * .8) * .3) / H)} w .8 flip"]
    spine = " ".join(f"{f(x)},{f(y)}" for x, y in SPINE)
    bl = []
    for k in range(6):                                          # (the belly's line: inside the body, toward its belly side)
        t = .3 + .5 * k / 5; (x, y), (ux, uy) = along(t); r = W(t) * H / 2 * .45; bl.append(f"{f(x + uy * r)},{f((y - ux * r) / H)}")
    belly = " ".join(bl)
    d = {"dl-fin": finp,
         "dolphin": "dolphin Dolphin (Dauphiné), embowed -- a spine from the head over the back down to the tail, the body a band tapering along it, three fins (dl-fin) along the back, two under the belly, the tail two more splaying, the head with its turned-up snout, open mouth, eye and gill: [1.254:1]\n"
                    "    + " + "\n    + ".join(fins + tail) + "\n"
                    f"    + #1a3a9e line smooth {spine} w {W(0)},{W(1)}\n"
                    "    + #1a3a9e poly smooth " + P(HEAD) + "\n"
                    "    + gules poly smooth " + P(MOUTH) + "\n"
                    f"    + white disc size .03 at {P([(.17, .2)])}\n    + black disc size .015 at {P([(.172, .2)])}\n"
                    f"    + black line smooth {P([(.28, .17), (.3, .27), (.27, .36)])} w .008\n"
                    f"    + black line smooth {belly} w .01"}
    replace_defs(comp, d)

if __name__ == "__main__":
    main()
