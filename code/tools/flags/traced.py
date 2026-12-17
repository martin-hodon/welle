#!/usr/bin/env python3
"""traced.py -- how much of each flag is hard-coded outline: for a code, over it and every part it uses, the points
written into polys and paths (a traced shape) against the charges and engine calls (built logic). To choose what to
rebuild of parts:   python3 code/tools/flags/traced.py [CODE ...] [--top 60]"""
import argparse, glob, os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../.."))
defs, where = {}, {}
for fn in sorted(glob.glob(os.path.join(ROOT, "data/flags/*.txt"))):
    cur = None
    for l in open(fn):
        if not l.strip() or l.lstrip().startswith("#"): continue
        if not l.startswith(" "):
            m = re.match(r"([\w.-]+)", l); cur = m.group(1) if m else None
            if cur: defs[cur] = l; where[cur] = os.path.basename(fn)
        elif cur: defs[cur] += l
def own(body):
    pts = 0
    for p in re.findall(r'path "([^"]*)"', body): pts += len(re.findall(r"-?\d*\.?\d+", p)) // 2
    for seg in re.findall(r"\bpoly\b(?: smooth)?((?:\s+-?[\d.]+,-?[\d.]+!?|\s*/)+)", body): pts += len(re.findall(r"-?[\d.]+,-?[\d.]+", seg))
    return pts
def refs(body): return set(re.findall(r"@([\w.-]+)", body))
def closure(c, seen=None):
    seen = seen or set()
    if c in seen or c not in defs: return seen
    seen.add(c)
    for r in refs(defs[c]): closure(r, seen)
    return seen
a = argparse.ArgumentParser(); a.add_argument("codes", nargs="*"); a.add_argument("--top", type=int, default=60); a = a.parse_args()
codes = a.codes or [c for c in defs if where[c] in ("countries.txt", "dependencies.txt", "unions.txt", "states.txt", "arms.txt")]
rows = []
for c in codes:
    cl = closure(c); t = sum(own(defs[d]) for d in cl)
    worst = sorted(((own(defs[d]), d) for d in cl), reverse=True)[:3]
    rows.append((t, c, where.get(c, "?"), ", ".join(f"{d}:{n}" for n, d in worst if n)))
rows.sort(reverse=True)
for t, c, w, ws in rows[:a.top]: print(f"{t:5d} {c:12s} {w:16s} {ws}")
