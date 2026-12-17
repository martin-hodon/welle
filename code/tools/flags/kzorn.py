"""Restructure Kazakhstan's koshkar-muiz ornament into logical parts (2026-12-13).

The old kz-orn-cell wrote every horn, curl and heart out in full. The strip is in truth
three ram's-horn knots (kz-horns) alternating with two pairs of hearts (kz-heart, the lower
of each pair flipped). A knot is one horn group (kz-horn) four times: mirrored left/right
and flipped up/down about a small lozenge at its waist. This reads kz-orn-cell once,
cuts its charges into those boxes (coordinates, sizes and stroke widths, which are
fractions of the box height, rescaled) and writes the parts; kz-orn-cell is dropped.
"""
import re, sys
sys.path.insert(0, "code/tools/flags")

P = "data/flags/components.txt"
S = open(P).read()
i = S.index("\nkz-orn-cell ") + 1; j = S.index("\n", i)
cell = S[i:j].split(" + ")[1:]
H = 1334.5                                   # (the cell's path units: 359 wide, 1334.5 tall)
NUM = r"(-?\d*\.?\d+)"


def cut(c, y0, y1):
    """A cell charge moved into the full-width box of cell rows y0..y1."""
    f = 1 / (y1 - y0)
    c = c.replace(f"from 0,0 to 359,{H}", f"FROMTO")
    path = re.search(r'"[^"]*"', c); c = re.sub(r'"[^"]*"', "PATH", c)       # (a path's own numbers are its units, kept)
    c = re.sub(NUM + "," + NUM, lambda m: f"{float(m.group(1)):.3f},{(float(m.group(2)) - y0) * f:.4f}", c)
    c = re.sub(r"\b(w|size) " + NUM + r"\b", lambda m: f"{m.group(1)} {float(m.group(2)) * f:.4f}", c)
    c = c.replace("FROMTO", f"from 0,{y0 * H:.1f} to 359,{y1 * H:.1f}")
    return c.replace("PATH", path.group(0)) if path else c


def pick(start, n):
    k = next(t for t, c in enumerate(cell) if c.startswith(start))
    return cell[k:k + n]


def mirror(c):
    return c if c.endswith(" mirror") else c + " mirror"


# one horn group (the cell's top left): its curl, volute, star, horn blade and two feathers
horn = [cut(c, 0, .196) for c in pick('path "M 119,140', 6)]
# the heart: its frame, bud, stem, crossbar, curl, the curl's tie to the stem, the star
hrt = pick("line smooth 0.501,0.296", 8)
Y0, Y1 = .28, .6035
heart = [cut(hrt[0], Y0, Y1), cut(hrt[1], Y0, Y1), cut(hrt[2], Y0, Y1),
         mirror(cut(hrt[3], Y0, Y1)), mirror(cut(hrt[4], Y0, Y1)), mirror(cut(hrt[5], Y0, Y1)),
         re.sub(r"at " + NUM + "," + NUM, lambda m: f"places {m.group(1)},{m.group(2)} {1 - float(m.group(1)):.3f},{m.group(2)}", cut(hrt[6], Y0, Y1))]
waist = cut(cell[0], 0, .393)
crest = [cut(c, 0, .196) for c in pick("line smooth 0.501,0.036", 1)]

R = 3.7175                                   # (the cell's height over its width)
defs = {
    "kz-horn": ("A ram's horn of the koshkar-muiz ornament (Kazakhstan) -- the horn blade with two feathers at its foot, "
                "the curl beside it with a volute and a star; the top left of a knot",
                .196 * R, horn),
    "kz-horns": ("A ram's-horn knot of the koshkar-muiz ornament (Kazakhstan) -- kz-horn four times, mirrored and flipped "
                 "about a small lozenge at the waist",
                 .393 * R, ["@kz-horn size 1,.5 at .5,.25", "@kz-horn size 1,.5 at .5,.25 flip",
                            "@kz-horn size 1,.5 at .5,.75 flipv", "@kz-horn size 1,.5 at .5,.75 flip flipv", waist]),
    "kz-crest": ("The heart crowning each end of Kazakhstan's ornament -- two lobes meeting in a point between the end "
                 "knot's upper horns, its strokes crossing below", .196 * R, crest),
    "kz-heart": ("A heart of the koshkar-muiz ornament (Kazakhstan) -- a frame pointed above and two lobes below, "
                 "within it a bud on a stem, a crossbar and two curls tied to the stem's foot",
                 (Y1 - Y0) * R, heart),
}
W = .9938                                    # (the cell's width in the ornament's)
c1 = (Y0 + Y1) / 2; c2 = 2 * Y1 - c1           # (the two hearts' middles in the cell; they touch at Y1)
hh = (Y1 - Y0) * .5
orn = ["@kz-horns size %.4f,.1965 at .5,.0983" % W,
       "@kz-heart size %.4f,%.4f at .5,%.4f" % (W, hh, c1 * .5),
       "@kz-heart size %.4f,%.4f at .5,%.4f flipv" % (W, hh, c2 * .5),
       "@kz-horns size %.4f,.1965 at .5,.5" % W,
       "@kz-heart size %.4f,%.4f at .5,%.4f" % (W, hh, 1 - c2 * .5),
       "@kz-heart size %.4f,%.4f at .5,%.4f flipv" % (W, hh, 1 - c1 * .5),
       "@kz-horns size %.4f,.1965 at .5,.9017" % W,
       "@kz-crest size %.4f,.098 at .5,.049" % W, "@kz-crest size %.4f,.098 at .5,.951 flipv" % W]
lines = [f"{n} {d}: [{r:.4f}:1]\n    + " + "\n    + ".join(ch) for n, (d, r, ch) in defs.items()]
k = S.index("\nkz-ornament ") + 1
S = S[:k] + ("kz-ornament Koshkar-muiz ornament (Kazakhstan) -- three ram's-horn knots (kz-horns) alternating "
             "with two pairs of hearts (kz-heart, the lower of each pair flipped), a heart (kz-crest) crowning each end: [7.389:1]\n    + canary "
             + "\n    + canary ".join(orn) + "\n" + "\n".join(lines)) + S[j:]
open(P, "w").write(S)
print("\n".join(lines)); print(orn)
