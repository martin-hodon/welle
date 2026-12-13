#!/usr/bin/env python3
"""THE MAP'S OFFLINE PACKAGE: generated/offline/map.json -- every file the map needs, and a version (a hash of their
contents). The page keeps exactly these in the browser (js/map/offline.js; sw.js, shared by all pages, answers from
them); it compares this version with its own copy's and offers the update.

    python3 tools/map/offline.py          (after tools/map/lite.py or a point layer changed; then commit and push)
"""
import glob, hashlib, json, os, subprocess, time

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
OUT = "generated/offline/map.json"
# what the page loads: itself, its libraries (js/lib/: kept here so the map opens offline), the light line layers
# (generated/map/*.txt; their small copies generated/map/*/*.txt) and the point layers, the flags (js/flags/flags.js, data/flags/,
# their gallery flags.html) (sw.js itself is the browser's to keep -- but it is hashed, so a change to it is a new version)
PATTERNS = ["map.html", "js/nav.js", "js/map/*.js", "js/map/*.wasm", "js/lib/*.js", "generated/map/*.txt", "generated/map/*/*.txt", "data/map/*.csv", "generated/map/*.csv", "generated/map/*.json",
            "js/flags/flags.js", "flags.html", "data/flags/*.txt", "generated/flags/groups.json", "data/map/city/index.csv", "generated/welle/back.json"]
# ...but not the city detail maps (generated/map/city/<wikidata>.txt, tools/map/citymaps.py): a city's is read only when the map is
# zoomed in on it, and all of them would be tens of MB for the few a visitor looks at -- the service worker keeps each
# one the first time it is read (sw.js), in the copy of the version it came with; only their index is in the package
LAZY = ["generated/map/city/*.txt"]


def main():
    lazy = {os.path.relpath(p, ROOT) for pat in LAZY for p in glob.glob(os.path.join(ROOT, pat))}
    files = sorted({os.path.relpath(p, ROOT) for pat in PATTERNS for p in glob.glob(os.path.join(ROOT, pat))} - lazy)
    if not os.path.exists(os.path.join(ROOT, "js/map/mapgeo.wasm")): raise SystemExit("js/map/mapgeo.wasm missing: rust/mapgeo/build.sh")
    # every file of the package must be ONLINE: one git ignores is never pushed, the site answers 404 and every update
    # fails on it (the language trainer's engine/listen.json did); one not yet added is a reminder before pushing
    ignored = subprocess.run(["git", "-C", ROOT, "check-ignore", "--no-index", *files], capture_output=True, text=True).stdout.split()
    if ignored: raise SystemExit(f"{OUT}: these are in the package but git ignores them -- fix .gitignore: " + ", ".join(ignored))
    tracked = set(subprocess.run(["git", "-C", ROOT, "ls-files"], capture_output=True, text=True).stdout.split())
    new = [f for f in files if f not in tracked]
    if new: print(f"{OUT}: not in git yet -- `git add` them before pushing, or every update fails on them: " + ", ".join(new))
    h = hashlib.sha1()
    for f in files + ["sw.js"]:
        h.update(f.encode()); h.update(open(os.path.join(ROOT, f), "rb").read())
    out = {"version": h.hexdigest()[:10], "made": time.strftime("%Y-%m-%d %H:%M"), "files": files + [OUT]}
    open(os.path.join(ROOT, OUT), "w", encoding="utf-8").write(json.dumps(out, indent=1) + "\n")
    size = sum(os.path.getsize(os.path.join(ROOT, f)) for f in files)
    print(f"{OUT}: version {out['version']}, {len(files)} files, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
