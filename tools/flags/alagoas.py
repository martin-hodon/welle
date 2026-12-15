"""Alagoas (BR-AL) of parts (2026-12-13): the cane's seven leaves the shared cane-leaf (from its node on the
stalk to its tip, flipped on the right), the three fish one `fish` part, the three cotton bolls one `cotton-boll`."""
import re
P = "data/flags/states.txt"
S = open(P).read()
i = S.index("\nBR-AL ") + 1; j = i
while True:
    j = S.index("\n", j + 1)
    if not S[j + 1:].startswith("    +"): break
blk = S[i:j]
NUM = r"([\d.]+),([\d.]+)"

# the cane's leaves: an arch from its node to its tip (the tip the repeated point)
def leaf(m):
    pts = [(float(a), float(b)) for a, b in re.findall(NUM, m.group(0).split(" edge")[0])]
    base, tip = pts[0], pts[6]
    return f"#0a9440 #066a2c @cane-leaf from {base[0]:.3f},{base[1]:.3f} to {tip[0]:.3f},{tip[1]:.3f} w 1.1" + (" flip" if tip[0] > base[0] else "")
blk = re.sub(r"#0a9440 #066a2c poly smooth 0\.4[0-9,. ]*?edge 0\.002", leaf, blk)

# the fish: body, tail and eye three times -> one part
fish = re.findall(r"white #555555 poly smooth ([\d.]+),([\d.]+) [^+]*?edge 0\.004 \+ white #555555 poly [^+]*?edge 0\.004 \+ black disc size 0\.015 at [\d.,]+", blk)
pos = []
for m in re.finditer(r"white #555555 poly smooth ([\d.]+),([\d.]+) [^+]*?edge 0\.004 \+ white #555555 poly [^+]*?edge 0\.004 \+ black disc size 0\.015 at [\d.,]+", blk):
    x0, y0 = float(m.group(1)), float(m.group(2))          # (the snout: the body's first point, at its middle height)
    pos.append((x0 + .105, y0))
for k, (x, y) in enumerate(pos):
    blk = re.sub(r"white #555555 poly smooth [\d.]+,[\d.]+ [^+]*?edge 0\.004 \+ white #555555 poly [^+]*?edge 0\.004 \+ black disc size 0\.015 at [\d.,]+",
                 f"white #555555 @fish size .21,.07 at {x:.3f},{y:.3f}", blk, count=1)

# the cotton bolls: five discs and a middle three times -> one part
bolls = []
def boll(m):
    bolls.append((float(m.group(1)), float(m.group(2)))); return ""
blk = re.sub(r" \+ white #9a9a9a disc size \.017 edge \.003 places [\d., ]+? \+ white disc size \.016 at ([\d.]+),([\d.]+)", boll, blk)
blk = blk.replace("#0a9440 #066a2c branch from 0.565,0.78", "white #9a9a9a @cotton-boll size .0267,.04 places " + " ".join(f"{x:.3f},{y:.3f}" for x, y in bolls) + "\n    + #0a9440 #066a2c branch from 0.565,0.78", 1)
blk = blk.replace("BR-AL Alagoas:", "BR-AL Alagoas -- the arms, a shield party per pale (a tower on red hills, hills), three fish (fish) in a wavy chief, waves in base, a star over it; a sugar cane (cane-leaf) and a cotton branch with its bolls (cotton-boll) crossed under it:", 1)
S = S[:i] + blk + S[j:]
open(P, "w").write(S)

C = "data/flags/components.txt"; c = open(C).read(); n = c.index("\nwheat-ear ") + 1
c = c[:n] + ("fish A fish swimming to the hoist, plain -- the body a long oval, a forked tail, an eye: [0.4:1]\n"
             "    + first second poly smooth 0,.5! .19,.143 .619,.214 .762,.5 .619,.786 .19,.857 edge .057\n"
             "    + first second poly .714,.5 1,0 .952,1 edge .057\n"
             "    + black disc size .214 at .143,.429\n"
             "cotton-boll A cotton boll burst open -- five white locks round a middle: [1:1]\n"
             "    + first second disc size .425 edge .075 places .5,.275 .725,.425 .675,.675 .325,.675 .275,.425\n"
             "    + first disc size .4 at .5,.5\n") + c[n:]
open(C, "w").write(c)
print(len(pos), bolls)
