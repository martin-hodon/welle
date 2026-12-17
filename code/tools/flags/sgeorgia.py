#!/usr/bin/env python3
"""South Georgia's arms of their parts (measured on local/map/raw/flags_official/svg/GS.svg, 750 x 375):

  the shield    lozengy white and blue, a green pile, the lion rampant with its torch, two stars (unchanged)
  the helm      the helm engine -- steel, its mantling blue lined white -- its torse
  the crest     a reindeer (the beast engine, antlers, facing the hoist) on a mound of tussock
  supporters    a fur seal (fur-seal: its body sitting up, the head and snout, a fore-flipper, the hind flippers) and a
                macaroni penguin (penguin: the body, the white front, head, beak, its yellow crest, a flipper, feet)
  compartment   rock under the seal (hatched), a tussock in the middle (a fan of blades), ice under the penguin
  the motto     the scroll engine, LEO TERRAM PROPRIAM PROTEGAT, its back red

  python3 code/tools/flags/sgeorgia.py
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
from sanmarino import replace_defs

def f(v): return f"{v:.3f}".rstrip("0").rstrip(".") if abs(v) >= 0.0005 else "0"
BX, BY, BW, BH = 469.3, 37.5, 186.3, 300.0                           # (the arms' box in the flag)
def p(x, y): return f"{f((x - BX) / BW)},{f((y - BY) / BH)}"
def box(x0, y0, x1, y1): return f"size {f((x1 - x0) / BW)},{f((y1 - y0) / BH)} at {p((x0 + x1) / 2, (y0 + y1) / 2)}"


def seal_def():
    return ("fur-seal A fur seal sitting up, facing the fly -- its body from the tail up to the neck, the head and snout, a "
            "fore-flipper, the hind flippers along the ground, whiskers; colours its coat, its darker back, its lines: [1.776:1]\n"
            "    + first third poly smooth .33,.07 .21,.25 .06,.55 .03,.8 .18,.99! .6,.96 .81,.8 .85,.55 .78,.34 .63,.2 edge .012\n"
            "    + second poly smooth .3,.12 .17,.32 .08,.6 .1,.85 .2,.95 .25,.7 .28,.45 .38,.25\n"
            "    + first third disc size .4,.16 at .53,.1 edge .012\n"
            "    + first third disc size .26,.085 at .72,.125 rot 15 edge .012\n"
            "    + third disc size .05,.025 at .55,.08\n"
            "    + third line .78,.13 .98,.1 / .78,.15 .98,.17 w .006\n"
            "    + second third line smooth .64,.4 .8,.55 .95,.72 w .07,.03 edge .012\n"
            "    + second third poly smooth .12,.94 .5,.93 .98,.97! .5,1 edge .012")


def penguin_def():
    return ("penguin A macaroni penguin standing, facing the hoist -- its black body, the white front, the head, the beak, "
            "the yellow crest swept back from over its eye, a flipper out, the feet; colours black, white, its beak and feet, its crest: [1.79:1]\n"
            "    + first poly smooth .45,.15 .85,.25 .98,.55 .93,.85 .7,.98 .35,.97 .18,.8 .15,.45 .25,.22\n"
            "    + second poly smooth .3,.25 .5,.3 .56,.6 .5,.9 .3,.95 .18,.75 .17,.45\n"
            "    + first disc size .42,.17 at .48,.1\n"
            "    + third poly smooth .3,.07 .07,.11! .3,.13\n"
            "    + fourth line smooth .55,.05 .7,.02 .85,.01 / .55,.06 .72,.05 .9,.06 / .55,.07 .7,.09 .82,.11 w .012\n"
            "    + #c8102e disc size .05,.028 at .45,.09\n"
            "    + first second line smooth .3,.32 .12,.37 -.05,.42 w .09,.04 edge .01\n"
            "    + third poly smooth .3,.96 .62,.95 .7,1! .25,1!")


def arms_def(old_shield):
    L = [f"#7d8288 #1f3fd0 white helm \"n 3 long .55\" size {f(160 / BH)} at {p(563, 146)}",                       # (the helm, its mantling)
         f"#6b5a4a poly smooth {p(543, 112)} {p(552, 101)} {p(574, 100)} {p(583, 112)}",                       # (the crest's mound)
         f"#8b3a10 #3a1a08 #c8a060 beast \"antlers walk\" size {f(75 / BH)} at {p(558, 76)} flip",           # (the reindeer)
         f"#7a5a3a poly smooth {p(472, 262)} {p(490, 225)} {p(530, 217)} {p(548, 240)} {p(547, 274)}! {p(476, 274)}!",   # (the rock)
         f"#4a3020 line {p(490, 230)} {p(482, 268)} / {p(505, 226)} {p(497, 270)} / {p(520, 222)} {p(512, 272)} / {p(535, 230)} {p(530, 272)} w .004",
         f"white #8fb8e0 poly smooth {p(581, 255)} {p(600, 243)} {p(630, 245)} {p(652, 262)} {p(648, 270)}! {p(583, 270)}! edge .003",
         f"#8a8f96 #55595f black @fur-seal {box(468, 140, 535, 259)}",
         f"black white #f07a10 #f7e020 @penguin {box(595, 140, 662, 260)}",
         old_shield + f" size {f(64 / BW)},{f(83 / BH)} at {p(563, 215.5)}",
         "#1a7a2a line " + " / ".join(f"{p(570, 274)} {p(570 + dx, 252 + abs(dx) * 0.3)}" for dx in (-22, -15, -8, -2, 4, 10, 17, 24)) + " w .006",   # (the tussock)
         f"#f2b200 black black #c8102e scroll \"LEO TERRAM PROPRIAM PROTEGAT\" size {f(150 / BW)},{f(13 / BH)} at {p(563, 300)} r {f(-140 / BH)} roman"]
    return ("gs-arms Arms of South Georgia of their parts -- the helm and mantling, torse, the reindeer on its mound, the fur seal and the "
            "macaroni penguin (supporters), rock, tussock and ice, the shield, the motto: [1.610:1]\n" + "\n".join("    + " + x for x in L))


if __name__ == "__main__":
    comp = os.path.join(ROOT, "data/flags/components.txt"); s = open(comp).read()
    i = s.index("    + shield(lozengy(6, 4, white, ocean)", s.index("\ngs-arms ")); j = s.index("\n", i); old = s[i + 6:j].strip()
    d = {"fur-seal": seal_def(), "penguin": penguin_def(), "gs-arms": arms_def(old)}
    replace_defs(comp, d)
    for k, v in d.items(): print(k, len(v))
