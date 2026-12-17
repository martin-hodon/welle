"""Sweep the flag data for composition faults the user flagged (2026-12-13):
  1. repeats  -- one traced shape (path / poly) appearing more than once, as is or moved, turned, scaled or
                 mirrored: it should be one part placed several times
  2. cutouts  -- a white traced shape laid after other fills: an opening painted over, where an outline of
                 some width (or the shape's own holes) should define it
  3. traced   -- how many traced shapes each definition holds (where structure is most missing)

  python3 code/tools/flags/sweep.py [--top N]      writes temp/flags/sweep.txt, prints a summary
"""
import math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
FILES = ["states", "countries", "dependencies", "unions", "components", "arms", "crowns"]
EXEMPT = {"KZ", "kz-eagle", "LB", "lb-cedar"}          # (the user's agreed exceptions: traced lines stay)

NUM = r"-?\d*\.?\d+(?:e-?\d+)?"


def path_pts(d):
    """a path's points (ends of each command; curves' end points) -- enough to compare shapes"""
    t = re.findall(r"[A-Za-z]|" + NUM, d); i, cmd, cur, start, out = 0, "", (0.0, 0.0), (0.0, 0.0), []
    arity = {"M": 2, "L": 2, "T": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "A": 7, "Z": 0}
    while i < len(t):
        if t[i].isalpha(): cmd = t[i]; i += 1
        if cmd in "Zz": cur = start; continue
        n = arity.get(cmd.upper(), 0)
        if n == 0 or i + n > len(t): break
        v = [float(x) for x in t[i:i + n]]; i += n; rel = cmd.islower()
        if cmd.upper() == "H": p = (cur[0] + v[0] if rel else v[0], cur[1])
        elif cmd.upper() == "V": p = (cur[0], cur[1] + v[0] if rel else v[0])
        else: p = (cur[0] + v[-2], cur[1] + v[-1]) if rel else (v[-2], v[-1])
        if cmd.upper() == "M": start = p
        out.append(p); cur = p
        if cmd == "m": cmd = "l"
        elif cmd == "M": cmd = "L"
    return out


def signature(pts):
    """a shape's fingerprint, the same when moved, turned, scaled or mirrored: its points' distances from their
    centre, over their spread, in order round from the farthest (either way round)"""
    if len(pts) < 4: return None
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    r = [math.hypot(p[0] - cx, p[1] - cy) for p in pts]; s = max(r) or 1; r = [x / s for x in r]
    k = r.index(max(r)); a = r[k:] + r[:k]; b = list(reversed(r)); kb = b.index(max(b)); b = b[kb:] + b[:kb]
    q = lambda v: tuple(round(x, 2) for x in v)
    return min(q(a), q(b)), len(pts)


def charges(body):
    """(colour words, kind, points) for each traced charge in a definition's body"""
    for ch in re.split(r"\s\+\s", body):
        m = re.search(r'\bpath\s+"([^"]+)"', ch)
        if m:
            yield ch[:m.start()].split(), "path", path_pts(m.group(1)); continue
        m = re.search(r"\bpoly\b((?:\s+(?:smooth|mirror))*)\s+((?:" + NUM + "," + NUM + r"\s*/?\s*)+)", ch)
        if m:
            pts = [tuple(map(float, p.split(","))) for p in re.findall(NUM + "," + NUM, m.group(2))]
            yield ch[:m.start()].split(), "poly", pts


def main():
    defs = []
    for f in FILES:
        txt = open(os.path.join(ROOT, "data/flags", f + ".txt")).read().replace("\n    + ", " + ")
        for line in txt.split("\n"):
            m = re.match(r"([A-Za-z0-9][\w.-]*)\s", line)
            if not m or ":" not in line: continue
            body = line[line.index(":", line.index(" ")) + 1:]
            defs.append((f, m.group(1), body))
    rep, cut, cnt = [], [], []
    for f, code, body in defs:
        if code in EXEMPT: continue
        cs = list(charges(body)); cnt.append((len(cs), code, f))
        sigs = {}
        for j, (cols, kind, pts) in enumerate(cs):
            s = signature(pts)
            if s: sigs.setdefault(s, []).append(j)
            if j and cols and cols[0] in ("white", "#fff", "#ffffff"): cut.append((code, f, kind, len(pts)))
        for s, js in sigs.items():
            if len(js) > 1: rep.append((code, f, len(js), s[1]))
    out = ["REPEATS (one traced shape several times -- should be one part, placed): code file copies points"]
    out += ["  %-24s %-11s x%d  (%d pts)" % r for r in sorted(rep, key=lambda r: -r[2])]
    out += ["", "CUTOUTS (a white traced shape over earlier fills): code file kind points"]
    out += ["  %-24s %-11s %s %d" % c for c in cut]
    out += ["", "TRACED SHAPES per definition (most first):"]
    out += ["  %3d %-24s %s" % c for c in sorted(cnt, reverse=True) if c[0] >= 3]
    os.makedirs(os.path.join(ROOT, "temp/flags"), exist_ok=True)
    open(os.path.join(ROOT, "temp/flags/sweep.txt"), "w").write("\n".join(out) + "\n")
    print("repeats %d defs, cutouts %d, defs with 3+ traced %d -> temp/flags/sweep.txt" % (len({r[0] for r in rep}), len(cut), sum(1 for c in cnt if c[0] >= 3)))


if __name__ == "__main__":
    main()
