#!/usr/bin/env python3
"""Haiti: the six flags as one ht-flag cloth (flag 1 carried into a square frame, foot to knot), hung from where each fell to up to its knot; run once after haiti.py on the old outline (python3 code/tools/flags/htflag.py from the welle root)."""
import re, math
A=0.806
p="data/flags/components.txt"; s=open(p).read()
i=s.index("\nht-arms ")+1; j=s.index("\n",i); ch=s[i:j].split(" + ")
P=lambda c:[tuple(map(float,m)) for m in re.findall(r"(-?[\d.]+),(-?[\d.]+)",c)]
body=[c for c in ch if c.startswith("#00209f #222222 poly smooth") and "0.740" in c]
knots=[c for c in ch if c.startswith(("#d21034 #222222 poly smooth","#00209f #222222 poly smooth")) and "0.740" not in c and "mirror" in c]
assert len(body)==3 and len(knots)==9, (len(body),len(knots))
flags=[]
for k in range(3):
    b=P(body[k]); kn=knots[3*k:3*k+3]
    bot=[q for q in b if abs(q[1]-.74)<1e-6]; foot=((min(q[0] for q in bot)+max(q[0] for q in bot))/2,.74)
    tie=tuple(sum(v)/len(v) for v in zip(*P(kn[0])))
    flags.append((foot,tie,body[k],kn))
# the part from flag 1: square frame, foot at (.5,1), tie at (.5,0)
foot,tie,b,kn=flags[0]
fx,fy=foot[0],foot[1]*A; tx,ty=tie[0],tie[1]*A; L=math.hypot(tx-fx,ty-fy); ux,uy=(tx-fx)/L,(ty-fy)/L  # along, foot->tie
def loc(q):
    x,y=q[0]-fx,q[1]*A-fy; a=x*ux+y*uy; c=-x*uy+y*ux   # c: to the right of the axis
    return (.5+c/L, 1-a/L)
def conv(c, col):
    pts=P(c); tail=re.search(r" edge [\d.]+",c).group(0)
    e=float(tail.split()[1])/(L/A)
    return f"{col} poly smooth "+" ".join(f"{x:.3f},{y:.3f}" for x,y in map(loc,pts))+f" edge {e:.4f}"
part=("ht-flag A flag of Haiti's trophy, furled and hanging from its lance -- the cloth falling from a knot (red, blue, red) tied below the head; placed from where it falls to (the foot) to its knot: [1:1]\n"
      "    + "+conv(b,"#00209f #222222")+"\n    + "+"\n    + ".join(conv(c,c.split()[0]+" #222222") for c in kn))
f=lambda v:f"{v:.3f}"
refs=[]
for side in (0,1):
    for foot,tie,_,_ in flags:
        if side: foot=(1-foot[0],foot[1]); tie=(1-tie[0],tie[1])
        Lk=math.hypot(tie[0]-foot[0],(tie[1]-foot[1])*A)
        refs.append(f"@ht-flag from {f(foot[0])},{f(foot[1])} to {f(tie[0])},{f(tie[1])} w {L/Lk:.3f}"+(" flip" if side else ""))
out=[]; done=False
for c in ch:
    if c in body or c in knots:
        if not done: out+=refs; done=True
        continue
    out.append(c)
s=s[:i]+part+"\n"+" + ".join(out).replace("six lances (ht-spear)","six lances (ht-spear), six flags (ht-flag, one cloth hung three times a side)")+s[j:]
open(p,"w").write(s)
print(part[:400]); print(refs)
