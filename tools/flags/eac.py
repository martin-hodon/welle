"""East African Community (2026-12-13): the wreath's 13 traced leaves (each mirrored) become the shared
`leaf`, placed from its base to its tip (base: the end further round the ring from the top -- the branches
grow up from the handshake), its width measured; the motto and "EAC" the text engine's capitals."""
import re, math
P = "data/flags/components.txt"; S = open(P).read()
A = 1 / 0.55                                   # (the box's width over its height: x to true units)
CX, CY = .5, .4793
i = S.index("\nunion-eac-2 ") + 1; j = S.index("\n", i); ch = S[i:j].split(" + ")
out = []
for c in ch:
    if not (c.startswith("forest black poly") and "mirror" in c): out.append(c); continue
    p = [(float(a), float(b)) for a, b in re.findall(r"([\d.]+),([\d.]+)", c.split(" edge")[0].replace(" mirror", ""))]
    best = max(((a, b) for a in p for b in p), key=lambda ab: math.hypot((ab[0][0] - ab[1][0]) * A, ab[0][1] - ab[1][1]))
    ang = lambda q: abs(math.atan2((q[0] - CX) * A, CY - q[1]))
    base, tip = sorted(best, key=ang, reverse=True)
    L = math.hypot((tip[0] - base[0]) * A, tip[1] - base[1]); ux, uy = (tip[0] - base[0]) * A / L, (tip[1] - base[1]) / L
    W = 2 * max(abs(((q[0] - base[0]) * A) * -uy + (q[1] - base[1]) * ux) for q in p)
    out.append(f"forest black @leaf from {base[0]:.4f},{base[1]:.4f} to {tip[0]:.4f},{tip[1]:.4f} w {W / L * 1.05:.2f} mirror")
out[0] = out[0].replace("East African Community's flag, part 2:", "East African Community's emblem, part 2 -- the gold ring, the handshake, the wreath of two mirrored branches of thirteen leaves each (leaf, from its base to its tip), the cogwheel, the map's disc:")
S = S[:i] + " + ".join(out) + S[j:]; open(P, "w").write(S)
print(sum(1 for c in out if "@leaf" in c))
