#!/usr/bin/env python3
"""San Marino's arms of simple parts and common logic (the user's, 2026-12-13: "reusing leaves to make branches ...
reusing crown engine ... build with simple parts and common logic instead of tracing every leaf or color").

  laurel-leaf, oak-leaf   general leaves: each one shape (the most typical leaf of the official branch, fitted with the
                          fewest curves; the oak's made symmetric), placed `from BASE to TIP w W (flip) edge E`
  berry, acorn, plume     general parts: a berry two golds, an acorn a nut in its cup, a curled white plume
  sm-laurel, sm-oak       the branches: one stem each (`line smooth`), each leaf where the official's is (read by
                          code/tools/flags/branchfit.py into code/tools/flags/branch-sm-*.json), light or dark, the fruits
  the crown               the crown engine (acanthus, studded, pearl, cabochons: words learnt for it)
  the towers              the castle engine, one tower seen on its corner (corner, foot, top, corbel: words learnt for it)
  sm-field                the official's sky (four curves), hatched (`hatch` within it), three hills (circle arcs) striped
  sm-cartouche            a heart-shaped band (one line, its outer strip lighter), two curls (spirals), a bridge, a knot
  sm-motto                the official's tape outline (one shape), its hem, hatching and folds as lines, mirrored; the
                          words by the text engine

  python3 code/tools/flags/sanmarino.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
FRAME = (248.5, 86.2, 302.8, 363.5)                                  # (the arms' box on the official 800 x 600 flag)
EDGE = 0.933                                                          # (the official's outline, in its units)
LIGHT, DARK, STEM, GOLD, GOLD2 = "#658d5c", "#466343", "#a48253", "#f1bf31", "#d99f31"
TOWER = '#f1f1f2 black black #bdbfc1 castle "n 1 wall 0 tall 0.6 wide 0.26 corner foot 0.22 bricks 8 slits line 3.5 m 3 top 1.5 corbel"'
PLUME = ("plume A plume, white, its top curled over, hatched on its inner side: [0.56:1]\n"
         '    + white black path "M40,100 C10,85 0,60 2,30 C4,8 22,0 50,0 C78,0 98,8 99,26 C100,36 86,44 74,48 C78,36 72,22 56,20 '
         'C40,19 34,26 34,34 C40,48 54,60 54,78 C54,90 48,98 40,100 Z" from 0,0 to 100,100 edge 0.06\n'
         "    + black line 0.4,0.07 0.62,0.08 0.76,0.15 w 0.02\n"
         + "\n".join(f"    + black line {0.15 + 0.01 * k:.2f},{0.33 + 0.065 * k:.3f} {0.36 - 0.015 * k:.3f},{0.3 + 0.07 * k:.3f} w 0.028" for k in range(5)))
TAPE_D = ("M401.7,427.2 C409.4,427.1 415.2,426.3 421.8,425 C420.2,430.3 417.1,440.3 429.5,440.3 C438.5,440.3 448.1,434.9 457.4,439.7 "
          "C477.7,450.1 493,442.7 505.4,428.7 C505.4,428.7 496.3,430.7 486.8,430.3 C486.8,430.3 493.9,424.3 494.6,416.3 "
          "C488.4,421 482.2,421.7 476,421.7 C469.8,421.7 465.8,417.9 457.7,416.6 C458.2,413.8 458.7,411 459.4,407 "
          "C460.2,402.7 459,399.2 452.7,398.5 C439.1,396.9 425.9,404.8 401.9,405.1 C377.6,404.8 361,396.9 347.4,398.5 "
          "C341.1,399.2 339.9,402.7 340.7,407 C341.4,411 341.9,413.8 342.4,416.6 C334.3,417.9 330.3,421.7 324.1,421.7 "
          "C317.9,421.7 311.7,421 305.5,416.3 C306.2,424.3 313.3,430.3 313.3,430.3 C303.8,430.7 294.7,428.7 294.7,428.7 "
          "C307.1,442.7 322.4,450.1 342.7,439.7 C352,434.9 361.6,440.3 370.6,440.3 C383,440.3 379.9,430.3 378.3,425 "
          "C385.4,426.4 393.2,427.2 401.7,427.2 Z")   # (the official's own tape: one outline, the same both sides)
TB = (290.0, 395.0, 220.0, 57.0)                                     # (the tape's box, in the official's units)
CROWN = dict(x=400.0, y=151.0, h=136.0, words="arches 5 orb pearl studded acanthus n 9 wide 1.45 thick 1.6 band 1 orn 1.8 ornw 1.1 high 0.95 line budded cabochons")


def f(v): return f"{v:.4f}".rstrip("0").rstrip(".") if abs(v) >= 0.00005 else "0"
def fx(x): return f((x - FRAME[0]) / FRAME[2])
def fy(y): return f((y - FRAME[1]) / FRAME[3])
def pt(p): return f"{fx(p[0])},{fy(p[1])}"


def leaf_def(name, desc, J, rib):
    """a general leaf: the branch's shape in its box (base at the bottom middle, tip at the top), a midrib"""
    return (f"{name} {desc} -- placed from its base to its tip (w its width, of its length; edge e outlines it): [1:1]\n"
            f'    + path "{J["shape"]["d"]}" from 0,0 to 100,100\n'
            f"    + second line 0.5,0.97 0.5,{rib} w 0.018")


def resample(P, n=12):
    """a line's points again, n of them evenly along it, each the mean of its stretch (smoothed)"""
    import math
    d = [0.0]
    for a, b in zip(P, P[1:]): d.append(d[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    if len(P) <= n or d[-1] == 0: return P
    out = []
    for i in range(n):
        lo, hi = d[-1] * max(0, i - 0.5) / (n - 1), d[-1] * min(n - 1, i + 0.5) / (n - 1)
        q = [p for p, t in zip(P, d) if lo <= t <= hi] or [min(zip(P, d), key=lambda z: abs(z[1] - d[-1] * i / (n - 1)))[0]]
        out.append((sum(p[0] for p in q) / len(q), sum(p[1] for p in q) / len(q)))
    out[0], out[-1] = P[0], P[-1]
    return out


def branch_def(name, desc, J, leaf, fruit):
    e = f(EDGE / FRAME[3])
    items = []
    for s in sorted(J["stems"], key=lambda s: -s["area"]):
        if len(s["pts"]) < 2: continue
        items.append(f"{STEM} black line smooth {' '.join(pt(p) for p in resample(s['pts']))} w {f(s['w'] / FRAME[3])} edge {e}")
    for lf in J["leaves"]:
        col = DARK if lf["dark"] > 0.5 else LIGHT
        items.append(f"{col} black @{leaf} from {pt(lf['base'])} to {pt(lf['tip'])} w {f(lf['w'])} edge {e}" + (" flip" if lf.get("flip") else ""))
    for fr in J["fruits"]:
        c = fr["c"]
        if fruit == "berry":
            items.append(f"@berry size {f(2 * fr['r'] / FRAME[3])} at {pt(c)}")
        else:                                                         # (an acorn: its cup the nearest brown patch -- base at the cup, tip past the nut)
            cup = min(J["cups"], key=lambda q: (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2) if J["cups"] else (c[0], c[1] + fr["r"])
            dx, dy = c[0] - cup[0], c[1] - cup[1]; d = (dx * dx + dy * dy) ** 0.5 or 1; ux, uy = dx / d, dy / d
            L = 2 * fr["r"] / 0.62 * 1.15                            # (the nut 0.62 of the acorn's length, partly in its cup; its way from the cup)
            base = (c[0] - ux * 0.62 * L, c[1] - uy * 0.62 * L); tip = (c[0] + ux * 0.38 * L, c[1] + uy * 0.38 * L)
            items.append(f"@acorn from {pt(base)} to {pt(tip)} w 0.78")
    return f"{name} {desc}: [{FRAME[3] / FRAME[2]:.4f}:1]\n" + "\n".join("    + " + x for x in items)


def replace_defs(path, defs, drop=(), anchor=None):
    """drop the definitions named in defs or drop (and their lines after), put the new ones where the first of them was"""
    for k, v in defs.items():                                         # (a definition's name and description: no colon but the one before its body)
        head = v.split("\n")[0]; m = re.match(r"[\w.-]+ ([^\n]*?): (?:\[|[a-z#@(])", head)
        if m and ":" in m.group(1): raise SystemExit(f"{k}: a colon in its description -- {m.group(1)[:80]}")
    L = open(path).read().split("\n"); out, skip, at = [], False, None
    for l in L:
        m = re.match(r"([\w.-]+)[ :]", l)
        if m and not l.startswith(" "):
            skip = m.group(1) in defs or m.group(1) in drop
            if skip and at is None: at = len(out)
        if skip and (l.startswith(" ") or m): continue
        skip = False; out.append(l)
    if at is None: at = next(i for i, l in enumerate(out) if l.startswith(anchor + " ")) if anchor else len(out)
    out[at:at] = list(defs.values())
    open(path, "w").write("\n".join(out))


def motto_def():
    """the motto's tape: its outline, then the same few lines each side (mirror) -- the hem under the words ending in a
    curl, the hatching where the tail turns under, the folds across its underside"""
    bx = lambda x: f((x - TB[0]) / TB[2]); by = lambda y: f((y - TB[1]) / TB[3]); P = lambda pts: " ".join(f"{bx(x)},{by(y)}" for x, y in pts)
    w = lambda v: f(v / TB[3])
    L = [f'white black path "{TAPE_D}" from {TB[0]:g},{TB[1]:g} to {TB[0] + TB[2]:g},{TB[1] + TB[3]:g} edge {w(1.9)}',
         f"black line smooth {P([(400.05, 423.4), (384, 421.4), (366, 421.4), (353.5, 423.2), (349.6, 426.4), (352.4, 428.4), (354.6, 426.4)])} w {w(1.1)} mirror"]
    for k in range(5):
        L.append(f"black line {P([(335.5 + 1.2 * k, 419.8 + 2.4 * k), (343.2, 418.6 + 2.3 * k)])} w {w(0.8)} mirror")
    for k in range(4):
        L.append(f"black line smooth {P([(341 + 2 * k, 430.6 + 2.2 * k), (360, 430.2 + 2.2 * k), (374, 430.6 + 2 * k), (377.6, 433 + 1.4 * k)])} w {w(0.8)} mirror")
    return f"sm-motto San Marino's motto tape -- the panel raised, its tails forked behind, hatched where they turn under: [{TB[3] / TB[2]:.4f}:1]\n" + "\n".join("    + " + x for x in L)


B = (312.3, 210.4, 175.3, 198.3)                                       # (the cartouche's box, in the official's units)
SKY_D = "M398.8,227.5 C412.3,227.3 470.6,217.5 470.6,298.4 C470.6,375.7 400,406.5 400,406.5 C400,406.5 329.5,376.7 329.5,292.6 C329.5,217.5 398.8,227.5 398.8,227.5 Z"
HILLS = [(401.2, 366.8, 27.2), (365.0, 371.4, 27.3), (436.0, 370.0, 25.5)]   # (each hill a circle: its middle, its radius -- the middle one behind)


def bez(p0, p1, p2, p3, n=8):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n))]


def sky_pts():
    """the sky's outline as points (its four curves, sampled): what the hatching and the hills are kept within"""
    nums = [float(v) for v in re.findall(r"-?[\d.]+", SKY_D)]; P = [(nums[0], nums[1])]; out = []
    for i in range(2, len(nums), 6):
        c = nums[i:i + 6]; out += bez(P[-1], (c[0], c[1]), (c[2], c[3]), (c[4], c[5])); P.append((c[4], c[5]))
    return out


def field_def():
    """the field: the sky, hatched; three hills (circles), striped lighter; all kept within the sky's outline"""
    import math
    bx = lambda x: f((x - B[0]) / B[2]); by = lambda y: f((y - B[1]) / B[3]); P = lambda pts: " ".join(f"{bx(x)},{by(y)}" for x, y in pts)
    sky = sky_pts(); within = "within " + P(sky)
    L = [f'#a0cfeb path "{SKY_D}" from {B[0]:g},{B[1]:g} to {B[0] + B[2]:g},{B[1] + B[3]:g}',
         f"#4c819a hatch n 18 size {f(150 / B[2])},{f(66.8 / B[3])} at 0.5,{by(262)} w {f(0.78 / B[3])} {within}"]
    (mx, my, mr), (lx, ly, lr), (rx, ry, rr) = HILLS
    hills = (f"M300,420 L300,{ly:g} L{lx - lr:g},{ly:g} A{lr:g},{lr:g} 0 0 1 380.6,349.4 A{mr:g},{mr:g} 0 0 1 421.7,348.4 "
             f"A{rr:g},{rr:g} 0 0 1 {rx + rr:g},{ry:g} L500,{ry:g} L500,420 Z")
    L.append(f'#658d5c black path "{hills}" from {B[0]:g},{B[1]:g} to {B[0] + B[2]:g},{B[1] + B[3]:g} edge {f(1.25 / B[3])} {within}')
    low = [q for q in sky if q[1] > 352]                              # (the stripes: within the field's foot, under the hills' tops)
    for cx, cy, r in HILLS:
        top = [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(200, 341, 20)]
        L.append(f"#94bb79 hatch n 2 size {f(1.6 * r / B[2])},{f(1.2 * r / B[3])} at {bx(cx + r * 0.25)},{by(cy - r * 0.05)} w {f(r * 0.24 / B[3])} rot 35 "
                 f"within {P(top + [(cx + r, cy + 40), (cx - r, cy + 40)])}")
    return f"sm-field San Marino's field -- the sky hatched, three green hills striped lighter: [{B[3] / B[2]:.4f}:1]\n" + "\n".join("    + " + x for x in L)


def offset(pts, d):
    """a line's points moved d to its left (of its way along)"""
    import math
    out = []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; h = math.hypot(dx, dy) or 1
        out.append((x + dy / h * d, y - dx / h * d))
    return out


def spiral(c, r0, r1, a0, turns, n=14):
    """a curl: from r0 out at angle a0 (degrees) round turns times clockwise, in to r1"""
    import math
    return [(c[0] + (r0 + (r1 - r0) * t) * math.cos(math.radians(a0 + 360 * turns * t)), c[1] + (r0 + (r1 - r0) * t) * math.sin(math.radians(a0 + 360 * turns * t))) for t in (i / n for i in range(n + 1))]


def cartouche_def():
    """the cartouche: a heart-shaped band, darker inside, a light strip on its outer side; each top end rolled into a
    curl (a spiral), a bridge between the curls, a knot in its middle"""
    bx = lambda x: f((x - B[0]) / B[2]); by = lambda y: f((y - B[1]) / B[3]); P = lambda pts: " ".join(f"{bx(x)},{by(y)}" for x, y in pts)
    w = lambda v: f(v / B[3]); M = lambda pts: [(800.1 - x, y) for x, y in pts]   # (mirrored about the middle, 400.05)
    left = [(350, 229), (337, 240), (330, 256), (326.2, 280), (326.8, 308), (331, 334), (340, 357), (354, 376), (372, 391), (400.05, 402.5)]
    band = left + M(left[:-1])[::-1]
    strip = offset(left, -5.2)                                       # (the light strip: the band's outer side)
    curl = spiral((367, 235), 18, 5, 190, 1.2, 18)
    L = [f"#d99f31 black line smooth {P(band)} w {w(19)} edge {w(1.4)}",
         f"#f1bf31 line smooth {P(strip[:-1])} w {w(8.2)} mirror",
         f"#f1bf31 black line smooth {P(curl)} w {w(10)} edge {w(1.4)} mirror",
         f"#f1bf31 black line smooth {P([(372, 217.5), (387, 221.5), (400.05, 227.5)])} w {w(6)} edge {w(1.4)} mirror",
         f"#f1bf31 black disc size {w(10)} at {bx(400.05)},{by(227.5)} edge {w(1.4)}"]
    return f"sm-cartouche San Marino's cartouche -- a heart of gold, darker inside, its top ends rolled into curls, a knot between: [{B[3] / B[2]:.4f}:1]\n" + "\n".join("    + " + x for x in L)


def main():
    JL = json.load(open(os.path.join(HERE, "branch-sm-laurel.json"))); JO = json.load(open(os.path.join(HERE, "branch-sm-oak.json")))
    defs = {
        "laurel-leaf": leaf_def("laurel-leaf", "A laurel leaf (San Marino's, the most typical of its branch)", JL, 0.3),
        "oak-leaf": leaf_def("oak-leaf", "An oak leaf, lobed (San Marino's, the most typical of its branch, made symmetric)", JO, 0.35),
        "berry": f"berry A berry, gold -- its shaded side and a light one, outlined: [1:1]\n    + {GOLD2} black disc size 1 edge 0.1\n    + {GOLD} disc size 0.5 at 0.42,0.38",
        "acorn": (f"acorn An acorn -- the nut, gold, in its cup (its base at the bottom, its tip at the top): [1.3:1]\n"
                  f"    + {GOLD} black disc size 0.86,0.62 at 0.5,0.38 edge 0.05\n"
                  f'    + {STEM} black path "M5,58 C5,90 27,100 50,100 C73,100 95,90 95,58 C72,64 28,64 5,58 Z" from 0,0 to 100,100 edge 0.05'),
        "sm-laurel": branch_def("sm-laurel", "San Marino's laurel branch -- its stems, thirteen laurel leaves where the official's are, five berries", JL, "laurel-leaf", "berry"),
        "sm-oak": branch_def("sm-oak", "San Marino's oak branch -- its stems, fourteen oak leaves where the official's are, five acorns", JO, "oak-leaf", "acorn"),
    }
    comp = os.path.join(ROOT, "data/flags/components.txt")
    defs["plume"] = PLUME; defs["sm-motto"] = motto_def(); defs["sm-field"] = field_def(); defs["sm-cartouche"] = cartouche_def()
    traced = set(re.findall(r"^(sm-(?:laurel|oak|crown|tower|plume|scroll|shield|shield-front)(?:-\d+)?) ", open(comp).read(), re.M)) - set(defs)   # (the traced layers: gone)
    replace_defs(comp, defs, traced)
    t = open(comp).read(); t = re.sub(r"\n\n\n+", "\n\n", t); open(comp, "w").write(t)
    # ---- the arms: the crown of the engine; the branches in the arms' own box
    A = os.path.join(ROOT, "data/flags/arms.txt"); s = open(A).read()
    c = CROWN
    s = re.sub(r"    \+ (?:@sm-crown|\S+ \S+ \S+ \S+ crown) [^\n]*", f'    + {GOLD} {GOLD2} white black crown "{c["words"]}" size {f(c["h"] / FRAME[3])} at {fx(c["x"])},{fy(c["y"])}', s, count=1)
    s = re.sub(r"(    \+ @sm-(?:laurel|oak)) size [^\n]*", r"\1", s)
    s = re.sub(r"    \+ (?:@sm-tower|\S+ \S+ \S+ \S+ castle \"[^\"]*\") size [\d.,]+ at", "    + " + TOWER + " size 0.165 at", s)
    s = re.sub(r"    \+ @(?:sm-)?plume size", "    + @plume size", s)
    s = re.sub(r"    \+ @sm-(?:shield|field) size [^\n]*", f"    + @sm-field size {f(B[2] / FRAME[2])},{f(B[3] / FRAME[3])} at {fx(B[0] + B[2] / 2)},{fy(B[1] + B[3] / 2)}", s)
    s = re.sub(r"    \+ @sm-(?:shield-front|cartouche) size [^\n]*", f"    + @sm-cartouche size {f(B[2] / FRAME[2])},{f(B[3] / FRAME[3])} at {fx(B[0] + B[2] / 2)},{fy(B[1] + B[3] / 2)}", s)
    s = re.sub(r"    \+ @sm-(?:scroll|motto) size [^\n]*", f"    + @sm-motto size {f(TB[2] / FRAME[2])},{f(TB[3] / FRAME[3])} at {fx(TB[0] + TB[2] / 2)},{fy(TB[1] + TB[3] / 2)}", s)
    s = re.sub(r'(black text "LIBERTAS" [^\n]*) w [\d.]+', r"\1 w 0.0072", s)
    open(A, "w").write(s)
    for k, v in defs.items(): print(f"{k}: {len(v)} chars")


if __name__ == "__main__":
    main()
