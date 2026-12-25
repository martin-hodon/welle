#!/usr/bin/env python3
"""pairscheck.py -- CHECKS the dictionaries' topic files in two halves (code/tools/deutsch/pairs.py): every topic of every
language, data/dictionaries/<lang>/<folder>/<file>.main.txt + <file>.more.txt, changing nothing.

    python3 tests/deutsch/pairscheck.py                  # against git HEAD
    python3 tests/deutsch/pairscheck.py --against REV    # against another git revision
    python3 tests/deutsch/pairscheck.py --old DIR        # against a copy of the old folders (DIR/<lang>/<folder>/<file>.txt)

THE HALVES: each topic has both files, and no old <file>.txt beside them (nor a half without its partner); in each half
a `- ` line stands under a root line of its own section (a family is never parted); every section heading has entries
under it and stands once; nothing but comments before the first section.

LOSSLESS: where the reference has a topic as ONE file (before the split), the two halves hold exactly its lines -- the
same entry lines as a multiset, the same section headings (a heading may stand in both halves) -- and read as one
(pairs.text) they give back the old file; a topic the reference has as a pair already is not compared (a move between
the halves loses nothing by construction; an edit is no fault). Exit 1 on any fault.
"""
import collections, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "code", "tools", "deutsch"))
import pairs


def git_old(rev):
    """(a file's text by its rel under data/dictionaries, the revision's files) for the reference revision"""
    names = set(subprocess.run(["git", "-C", ROOT, "ls-tree", "-r", "--name-only", rev, "data/dictionaries"], capture_output=True, text=True, check=True).stdout.split("\n"))
    def old(rel):
        if f"data/dictionaries/{rel}" not in names: return None
        return subprocess.run(["git", "-C", ROOT, "show", f"{rev}:data/dictionaries/{rel}"], capture_output=True, text=True, check=True).stdout
    return old, names


def main():
    a = sys.argv[1:]
    if "--old" in a:
        d = a[a.index("--old") + 1]
        old = lambda rel: open(os.path.join(d, rel), encoding="utf-8").read() if os.path.exists(os.path.join(d, rel)) else None
        has = lambda rel: os.path.exists(os.path.join(d, rel))
        ref = d
    else:
        ref = a[a.index("--against") + 1] if "--against" in a else "HEAD"
        old, names = git_old(ref)
        has = lambda rel: f"data/dictionaries/{rel}" in names
    faults, compared, skipped, counts = [], 0, 0, {}
    for lang in pairs.LANGS:
        root = os.path.join(pairs.DICTS, lang)
        n, lines = 0, [0, 0]
        for p in pairs.topics(root):
            rel = os.path.relpath(p, pairs.DICTS)
            hv = pairs.halves(p)
            if os.path.exists(p): faults.append(f"{rel}: the old one file is still there" + (" beside its halves" if pairs.is_pair(p) else " (not split)"))
            if not pairs.is_pair(p): continue
            for half, f in zip(pairs.PARTS, hv):
                if not os.path.exists(f): faults.append(f"{rel}: no {os.path.basename(f)}"); continue
                at, heads, prev = os.path.relpath(f, pairs.DICTS), collections.Counter(), None
                for i, s in enumerate(open(f, encoding="utf-8").read().split("\n"), 1):
                    if s.startswith("#"):
                        if prev is not None and prev[0] == "#": faults.append(f"{at}:{i - 1}: a section with no entries: {prev}")
                        heads[s] += 1; prev = s
                        if heads[s] == 2: faults.append(f"{at}:{i}: {s} twice in one half")
                    elif s.strip():
                        if prev is None: faults.append(f"{at}:{i}: an entry before the first section"); prev = s; continue
                        if s.startswith("- ") and prev[0] == "#": faults.append(f"{at}:{i}: a `- ` line with no root line above it in its section")
                        lines[half == "more"] += 1; prev = s
                if prev is not None and prev[0] == "#": faults.append(f"{at}: a section with no entries at the end: {prev}")
            n += 1
            # lossless: against the reference's one file
            if not has(rel) or any(has(os.path.relpath(h, pairs.DICTS)) for h in hv):
                skipped += 1; continue
            t, (main, more) = old(rel), (open(h, encoding="utf-8").read() for h in hv)
            ent = lambda x: collections.Counter(s for s in x.split("\n") if s.strip() and not s.startswith("#"))
            hd = lambda x: {s for s in x.split("\n") if s.startswith("#")}
            e_old, e_new = ent(t), ent(main) + ent(more)
            if e_old != e_new:
                faults += [f"{rel}: lost: {s}" for s in (e_old - e_new)] + [f"{rel}: not in the old file: {s}" for s in (e_new - e_old)]
            if hd(t) != hd(main) | hd(more): faults.append(f"{rel}: the headings differ: " + ", ".join(sorted(hd(t) ^ (hd(main) | hd(more)))))
            if pairs.text(p) != t: faults.append(f"{rel}: the halves read as one do not give back the old file (same lines, another order)")
            compared += 1
        counts[lang] = (n, *lines)
    for f in faults: print(f)
    print("; ".join(f"{l} {n} topics, {a_:,} entry lines in main, {b:,} in more" for l, (n, a_, b) in counts.items()))
    print(f"{compared} topics compared with {ref}'s one file, {skipped} not (no one file there); {len(faults)} faults")
    sys.exit(1 if faults else 0)


if __name__ == "__main__":
    main()
