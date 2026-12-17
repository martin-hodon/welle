#!/usr/bin/env python3
"""shot.py -- screenshots of welle's pages in headless Chromium over a local server, into temp/shots/.

    python3 code/tools/shot.py PAGE.html[?query][#hash] [...] [--size 1400x900]
"""
import http.server, os, re, shutil, subprocess, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass


def main():
    args, size, wait = [], "1400,900", 12000
    it = iter(sys.argv[1:])
    for a in it:
        if a == "--size": size = next(it).replace("x", ",")
        elif a == "--wait": wait = int(float(next(it)) * 1000)   # (seconds of the page's own time before the shot)
        else: args.append(a)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out = os.path.join(ROOT, "temp", "shots"); os.makedirs(out, exist_ok=True)
    profile = os.path.join(ROOT, "temp", "shot-profile")
    browser = shutil.which("chromium-browser") or shutil.which("chromium")
    try:
        for page in args:
            name = re.sub(r"[^\w.-]+", "_", page)[:80] + ".png"
            subprocess.run([browser, "--headless", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={profile}", f"--window-size={size}",
                            f"--virtual-time-budget={wait}", f"--screenshot={os.path.join(out, name)}", f"http://127.0.0.1:{srv.server_address[1]}/{page}"],
                           capture_output=True, timeout=120)
            print(os.path.join(out, name))
    finally:
        srv.shutdown(); shutil.rmtree(profile, ignore_errors=True)


if __name__ == "__main__":
    main()
