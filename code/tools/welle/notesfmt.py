"""notesfmt.py -- the notes' mechanical fixes (docs/notes-structure.md section 8): shown as a diff, written only with --write.

    python3 code/tools/welle/notesfmt.py [--write] [--colons] [FILE ...]     # FILE: data/notes/<id>, or none: every file read

Always (safe, meaning kept):
  * an em dash in a range of years -> a hyphen: (1908—1913) -> (1908-1913)
  * trailing spaces
  * `Term : fact` -> `Term: fact` (a space before the first colon of a term)
  * an item's missing space: `-Likud: …` -> `- Likud: …` (not `-8:`, a number)
  * `[36,-112]` -> `[36/-112]` (a place)
  * tonnes: `100Mt`/`100 MT` -> `100 Mt`, `400 kT` -> `400 kt`
With --colons (decision 2 of notes-structure.md: a file at a time):
  * a plain line over a run of `-` items gets its colon -- `Warring States period (475-221 BC)` -> `… (475-221 BC):`
    -- so it is a term (an entry, dated)
Never: `Term - fact`, `=`, stubs, wording. data/notes is the master: the files there are what is written.
"""
import difflib, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, HERE)
import index   # noqa: E402

NOTES = os.path.join(ROOT, "data", "notes")
RULES = [
    (re.compile(r"(\(\s*\d{3,4})\s*—\s*(\d{2,4}\s*\))"), r"\1-\2"),
    (re.compile(r"[ \t]+$"), ""),
    (re.compile(r"^(-{0,3}\s*[^:\s][^:]*?)\s+:(\s)"), r"\1:\2"),
    (re.compile(r"^(-{1,3})(?=[A-Za-z])"), r"\1 "),
    (re.compile(r"\[(-?\d{2}(?:\.\d+)?)\s*,\s*(-?\d{2,3}(?:\.\d+)?)\]"), r"[\1/\2]"),
    (re.compile(r"(\d)\s?(?:MT|Mt)\b"), r"\1 Mt"),
    (re.compile(r"(\d)\s?(?:kT|kt)\b"), r"\1 kt"),
]


def fix(path, colons):
    raw = open(path, encoding="utf-8").read()
    lines = raw.split("\n")
    out = []
    for s in lines:
        for rx, to in RULES:
            s = rx.sub(to, s)
        out.append(s)
    if colons:
        L = index.parse(path)
        for i, (k, t, parent, tl, y) in enumerate(L):
            if k == "t" and not tl and i + 1 < len(L) and L[i + 1][0] == "-" and L[i + 1][2] == i and not out[i].rstrip().endswith(":"):
                out[i] = out[i].rstrip() + ":"
    return raw, "\n".join(out)


def main():
    args = sys.argv[1:]
    write, colons = "--write" in args, "--colons" in args
    files = [a for a in args if not a.startswith("--")]
    if not files:
        for folder in index.FOLDERS:
            for dp, _, fs in os.walk(os.path.join(NOTES, folder)):
                if folder == "biology" and "/review" in dp: continue
                files += [os.path.join(dp, f) for f in sorted(fs) if "." not in f]
    changed = 0
    for p in files:
        p = p if os.path.isabs(p) or os.path.exists(p) else os.path.join(NOTES, p)
        a, b = fix(p, colons)
        if a == b: continue
        changed += 1
        rel = os.path.relpath(p, NOTES)
        if write:
            open(p, "w", encoding="utf-8").write(b)
        else:
            for line in difflib.unified_diff(a.split("\n"), b.split("\n"), rel, rel, n=0, lineterm=""): print(line)
    print(f"{changed} files {'written' if write else 'would change (--write writes them)'}", file=sys.stderr)


if __name__ == "__main__":
    main()
