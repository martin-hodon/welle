#!/usr/bin/env python3
"""Find charges drawn twice -- a poly or line and its mirror image about the box's middle written out as two charges --
and (with --apply) keep the left one with `mirror`, the copy dropped: the same thing drawn by one logic.

  python3 code/tools/flags/mirrorize.py [NAME ...] [--apply]
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
FILES = ["components", "arms", "crowns", "countries", "dependencies", "unions", "subdivisions"]
PT = re.compile(r"^(-?\d*\.?\d+),(-?\d*\.?\d+)(!?)$")
TOL = 0.0035


def split_top(s):
    out, d, q, cur, i = [], 0, False, "", 0
    while i < len(s):
        c = s[i]
        if c == '"': q = not q
        elif not q and c in "([{": d += 1
        elif not q and c in ")]}": d -= 1
        if not q and d == 0 and s.startswith(" + ", i): out.append(cur); cur = ""; i += 3; continue
        cur += c; i += 1
    out.append(cur); return out


def shape(ch):
    """(the charge's words, its rings of points) -- or None if it is not a plain poly/line of points"""
    t = ch.split()
    if not any(w in ("poly", "line") for w in t) or any(w in ("at", "from", "to", "mirror", "rot", "places", "flip", "pins", "within", "under") for w in t): return None
    words, rings, ring = [], [], []
    for w in t:
        m = PT.match(w)
        if m: ring.append((float(m.group(1)), float(m.group(2)), m.group(3))); continue
        if w == "/": rings.append(ring); ring = []; continue
        if ring: rings.append(ring); ring = []
        words.append(w)
    if ring: rings.append(ring)
    return (tuple(words), rings) if rings else None


def close(r, s):
    return len(r) == len(s) and all(abs(a[0] - b[0]) < TOL and abs(a[1] - b[1]) < TOL for a, b in zip(r, s))


def is_mirror(a, b):
    if a[0] != b[0] or len(a[1]) != len(b[1]): return False
    for r, s in zip(a[1], b[1]):
        m = [(1 - x, y, k) for x, y, k in r]
        if not (close(m, s) or close(m[::-1], s)): return False
    return True


def box(a):
    xs = [p[0] for r in a[1] for p in r]; ys = [p[1] for r in a[1] for p in r]; return min(xs), min(ys), max(xs), max(ys)


def meets(a, b, pad=0.01):
    return not (a[2] + pad < b[0] or b[2] + pad < a[0] or a[3] + pad < b[1] or b[3] + pad < a[1])


def left(a):
    xs = [p[0] for r in a[1] for p in r]; return sum(xs) / len(xs) < 0.5


def defs(text):
    lines, i = text.split("\n"), 0
    while i < len(lines):
        if lines[i] and not lines[i][0].isspace() and not lines[i].startswith("#"):
            j = i + 1
            while j < len(lines) and lines[j].startswith(" ") and lines[j].strip(): j += 1
            yield i, j
            i = j
        else: i += 1


def main():
    apply = "--apply" in sys.argv; only = {a for a in sys.argv[1:] if not a.startswith("--")}; total = 0
    for fn in FILES:
        path = os.path.join(ROOT, f"data/flags/{fn}.txt")
        if not os.path.exists(path): continue
        text = open(path).read(); lines = text.split("\n"); changed = False
        for i, j in reversed(list(defs(text))):
            name = lines[i].split()[0]
            if only and name not in only: continue
            head, body = (lines[i].split(": ", 1) + [""])[:2] if ": " in lines[i] else (lines[i], "")
            whole = " ".join([body] + [l.strip() for l in lines[i + 1:j]])
            ch = split_top(whole); S = [shape(c.strip()) for c in ch]; drop, keep = set(), {}
            for a in range(len(ch)):
                if S[a] is None or a in drop or a in keep: continue
                for b in range(a + 1, len(ch)):
                    if S[b] is None or b in drop or b in keep: continue
                    if is_mirror(S[a], S[b]) and not is_mirror(S[a], S[a]) and \
                       all(S[k] is not None and not meets(box(S[k]), box(S[b])) for k in range(a + 1, b) if k not in drop):   # (nothing drawn between
                        #  them over the copy: moving it up to the original's place changes nothing)
                        L, R = (a, b) if left(S[a]) else (b, a); keep[L] = 1; drop.add(R); break
            if not drop: continue
            total += len(drop); print(f"{fn}: {name} -- {len(drop)} mirrored copies")
            if apply:
                out = [ch[k].rstrip() + (" mirror" if k in keep else "") for k in range(len(ch)) if k not in drop]
                first = out[0].strip()
                new = [f"{head}: {first}" if first else f"{head}:"] + ["    + " + c.strip() for c in out[1:]] if lines[i + 1:j] else [f"{head}: " + " + ".join(c.strip() for c in out)]
                if not first: new = [f"{head}:"] + ["    + " + c.strip() for c in out[1:]]
                lines[i:j] = new; changed = True
        if changed: open(path, "w").write("\n".join(lines))
    print(total, "copies")


if __name__ == "__main__":
    main()
