#!/usr/bin/env python3
"""THE TRAINER'S OFFLINE PACKAGE: generated/offline/deutsch.json -- every file the trainer needs, and a version (a hash of
their contents). The page keeps exactly these in the browser (code/js/deutsch/engine/offline.js; code/html/sw.js, shared by all
pages, answers from them), and the trainer's Update compares this version with its own copy's.

    python3 code/tools/deutsch/offline.py          (code/tools/deutsch/compile.py runs it too: compile, then push)
"""
import glob, hashlib, json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check

# what the trainer and the speech bench load (code/html/sw.js itself is the browser's to keep)
LANGS = ["de", "en", "es", "fr", "it", "pl", "ru", "zh"]   # (the languages the trainer drills: engine/langs.js)
PATTERNS = ["code/html/deutsch.html", "code/js/nav.js", "code/html/trainer.html", "code/html/dictionary.html", "code/html/reading.html", "code/html/speak.html", "code/html/sentences.html", "code/js/deutsch/engine/*.js", "code/css/deutsch/*.css",
            "generated/listen/profiles.json", "generated/listen/net.json", "data/world/*.txt", "generated/world/*.tsv", "data/ui/sk.txt",
            "data/dictionaries/concepts/labels.txt", "data/dictionaries/concepts/pictures.txt", "code/js/flags/flags.js", "data/flags/*.txt", "generated/concepts/beasts.json"] + \
    [p.format(l=l) for l in LANGS for p in ("code/js/deutsch/{l}/*.js", "generated/dictionaries/{l}/dict.tsv", "generated/dictionaries/{l}/order.tsv", "data/ui/{l}.txt",
                                            "data/dictionaries/{l}/composition.txt", "data/dictionaries/{l}/chars.txt", "generated/books/{l}/*.txt", "data/books/{l}/list.txt", "data/rules/{l}/*.txt",
                                            "generated/voices/{l}/stimme.json", "generated/voices/{l}/stimme.ogg", "generated/voices/{l}/stimme.bin")]
OUT = "generated/offline/deutsch.json"


def main():
    files = sorted({os.path.relpath(p, check.TOP) for pat in PATTERNS for p in glob.glob(os.path.join(check.TOP, pat))})
    # every file of the package must be ONLINE: one that git ignores is never pushed, the site answers 404, and every
    # learner's update fails on it (engine/listen.json did, caught by `*/listen.json` meant for the languages' templates)
    ignored = subprocess.run(["git", "-C", check.TOP, "check-ignore", "--no-index", *files], capture_output=True, text=True).stdout.split()
    if ignored: raise SystemExit(f"{OUT}: these are in the package but git ignores them -- fix .gitignore: " + ", ".join(ignored))
    tracked = set(subprocess.run(["git", "-C", check.TOP, "ls-files"], capture_output=True, text=True).stdout.split())
    new = [f for f in files if f not in tracked]
    if new: print(f"{OUT}: {len(new)} files not in git yet -- `git add` them before pushing, or every update fails on them")
    h = hashlib.sha1()
    for f in files + ["code/html/sw.js"]:
        h.update(f.encode()); h.update(open(os.path.join(check.TOP, f), "rb").read())
    out = {"version": h.hexdigest()[:10], "made": time.strftime("%Y-%m-%d %H:%M"), "files": files + [OUT]}
    open(os.path.join(check.TOP, OUT), "w", encoding="utf-8").write(json.dumps(out, indent=1) + "\n")
    print(f"{OUT}: version {out['version']}, {len(files)} files")


if __name__ == "__main__":
    main()
