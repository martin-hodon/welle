#!/usr/bin/env python3
"""Kazakhstan's steppe eagle of its parts: two wings raised round the sun, the right the left's mirror -- each a curved
arm from the shoulder to its tip, eight feathers (`feather`, a blade placed from its root to its tip) fanned from it
out and down; the body flying left -- head and hooked beak, back to the tail -- the neck up to the shoulders, the
tail's and the belly's feathers in rows. Hard-coded: the arm's key points, each feather's root and tip, the body's key
points. Measured on local/map/raw/flags_official/svg/KZ.svg (1000 x 500).

  python3 code/tools/flags/kzeagle.py
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
BH = 278.5; BW = BH / 0.898; BX, BY = 540 - BW / 2, 246 - BH / 2          # (the eagle's box in the flag)
MX = 539.5                                                            # (the wings' mirror line)
def p(x, y): return f"{f((x - BX) / BW)},{f((y - BY) / BH)}"
def l(v): return f(v / BH)
def m(q): return (2 * MX - q[0], q[1])

ARM = [(540, 329), (507, 320), (478, 311), (447, 294), (424, 265), (408, 240), (401, 222)]
FEATHERS = [((436, 266), (418, 229), .22), ((425, 262), (387, 239), .3), ((432, 276), (383, 259), .3), ((445, 290), (395, 285), .3),   # (root, tip, width:
            ((462, 302), (408, 305), .28), ((480, 310), (426, 323), .26), ((500, 318), (441, 333), .24), ((525, 326), (484, 347), .22)]   #  swept back)
BODY = "{beak} {crown} {nape} {back} {rump} {tail} {tail2} {vent} {belly} {chin}"
BODYP = dict(beak=(496, 370), crown=(511, 356), nape=(528, 361), back=(560, 365), rump=(584, 357), tail=(628, 357), tail2=(627, 370),
             vent=(590, 373), belly=(552, 374), chin=(509, 375))
NECK = [(510, 362), (528, 348), (548, 329)]
UNDER = [((530 + 12.5 * i, 370), (522 + 12.5 * i, 385)) for i in range(6)]      # (the belly's and the tail's feathers, a row)


def feather_def():
    return ("feather A feather, a blade pointed at its tip, broadest a third out from its root; placed from its root to its tip: [1:1]\n"
            "    + poly smooth 0.5,1! 0.15,0.65 0.3,0.25 0.5,0! 0.75,0.3 0.8,0.68")


def eagle_def(K=1.6):                                                  # (K: the feathers broadened till they overlap -- a hand, not a fern)
    L = [f"line smooth {' '.join(p(*q) for q in ARM)} w {l(13)},{l(4)}",
         f"line smooth {' '.join(p(*m(q)) for q in ARM)} w {l(13)},{l(4)}"]
    L += [f"@feather from {p(*b)} to {p(*t)} w {f(w * K)}" for b, t, w in FEATHERS]
    L += [f"@feather from {p(*m(b))} to {p(*m(t))} w {f(w * K)} flip" for b, t, w in FEATHERS]
    L += [f"line smooth {' '.join(p(*q) for q in NECK)} w {l(14)},{l(9)}",
          "poly smooth " + " ".join(p(*BODYP[k]) + ("!" if k in ("beak", "tail", "tail2") else "") for k in BODY.replace("{", "").replace("}", "").split())]
    L += [f"@feather from {p(*b)} to {p(*t)} w .55" for b, t in UNDER]
    return ("kz-eagle Steppe eagle (Kazakhstan) of its parts -- two wings raised round the sun (the right the left's mirror), each "
            "an arm and eight feathers fanned from it, the body flying left, its neck, the belly's and tail's feathers in a row: [0.898:1]\n"
            + "\n".join("    + " + x for x in L))


if __name__ == "__main__":
    d = {"feather": feather_def(), "kz-eagle": eagle_def()}
    replace_defs(os.path.join(ROOT, "data/flags/components.txt"), d)
    for k, v in d.items(): print(k, len(v))
