"""pair.py -- a flag or coat of arms of ours beside its official drawing, to judge by eye (temp/flags/CODE.png):

    python3 code/tools/flags/pair.py CODE [CODE ...] [--h 700] [--crop x0,y0,x1,y1]

Ours: drawn by code/js/flags/flags.js (node) from data/flags/*.txt; the official one: local/map/raw/flags_official/svg/
(fetched by tests/map/flagcheck.py --fetch). Both at the same height; --crop is a share of each (0..1), e.g. the
crown of Spain's arms: --crop 0.2,0,0.8,0.3. A code without an official drawing is drawn alone. Also takes
`CODE=ours-only` motifs (lower-case components, crowns) -- drawn alone.
"""
import argparse, os, subprocess, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
OFFICIAL = os.path.join(ROOT, "local/map/raw/flags_official/svg")
OUT = os.path.join(ROOT, "temp", "flags")
JS = """const fs=require('fs'),F=require(process.argv[1]+'/js/flags/flags.js');
const lib=F.library(F.FILES.map(f=>fs.readFileSync(process.argv[1]+'/data/flags/'+f+'.txt','utf8')).join('\\n'));
if(lib.errors?.length) console.error(lib.errors.slice(0,5).map(e=>'line '+e.line+' '+e.code+': '+e.msg).join('\\n'));
for(const c of process.argv.slice(3)) if(lib.has(c)) fs.writeFileSync(process.argv[2]+'/'+c+'.ours.svg',lib.svg(c,{outline:'none'}));
  else console.error('no such code: '+c);"""


def png(svg, h, out):
    subprocess.run(["rsvg-convert", "-h", str(h), "-b", "#c8c8c8", svg, "-o", out], check=True, capture_output=True)
    return Image.open(out).convert("RGB")


def crop(im, c):
    if not c: return im
    w, h = im.size
    return im.crop((int(c[0] * w), int(c[1] * h), int(c[2] * w), int(c[3] * h)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("codes", nargs="+"); ap.add_argument("--h", type=int, default=700)
    ap.add_argument("--crop", type=lambda s: [float(v) for v in s.split(",")])
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    for c in a.codes:   # (a stale drawing must not stand in for a code that no longer parses)
        if os.path.exists(os.path.join(OUT, c + ".ours.svg")): os.remove(os.path.join(OUT, c + ".ours.svg"))
    subprocess.run(["node", "-e", JS, ROOT, OUT, *a.codes], check=True)
    for c in a.codes:
        mine = os.path.join(OUT, c + ".ours.svg")
        if not os.path.exists(mine): continue
        ims = [crop(png(mine, a.h, os.path.join(OUT, c + ".ours.png")), a.crop)]
        off = os.path.join(OFFICIAL, c + ".svg")
        if os.path.exists(off):
            try: ims.append(crop(png(off, a.h, os.path.join(OUT, c + ".official.png")), a.crop))
            except subprocess.CalledProcessError: print(f"{c}: the official drawing would not render", file=sys.stderr)
        hh = max(i.height for i in ims)
        ims = [i.resize((round(i.width * hh / i.height), hh)) for i in ims]
        sheet = Image.new("RGB", (sum(i.width for i in ims) + 12 * (len(ims) - 1), hh), "white")
        x = 0
        for i in ims: sheet.paste(i, (x, 0)); x += i.width + 12
        p = os.path.join(OUT, c + ".png"); sheet.save(p); print(p)


if __name__ == "__main__":
    main()
