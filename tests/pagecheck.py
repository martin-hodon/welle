#!/usr/bin/env python3
"""pagecheck.py -- every page of welle opened in headless Chromium over a local server: the files a page asked for and
did not get (404), and the errors its console wrote. Nothing found: every page loads whole.

    python3 tests/pagecheck.py [PAGE.html[?query] ...]     (index.html and every page of code/html/ by default)

The browser's profile lives in temp/pagecheck-profile and is removed afterwards.
"""
import http.server, os, re, shutil, socketserver, subprocess, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
missing = []


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, fmt, *args): pass
    def send_error(self, code, message=None, explain=None):
        if code == 404: missing.append(self.path)
        super().send_error(code, message, explain)


def main():
    # (the way in, index.html, and every page of code/html/; or the pages named: map.html, code/html/map.html)
    pages = [p if "/" in p or p == "index.html" else "code/html/" + p for p in sys.argv[1:]] or \
        ["index.html"] + sorted("code/html/" + f for f in os.listdir(os.path.join(ROOT, "code", "html")) if f.endswith(".html"))
    socketserver.TCPServer.allow_reuse_address = True
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_address[1]
    profile = os.path.join(ROOT, "temp", "pagecheck-profile")
    browser = shutil.which("chromium-browser") or shutil.which("chromium") or shutil.which("google-chrome")
    bad = 0
    try:
        for page in pages:
            missing.clear()
            r = subprocess.run([browser, "--headless", "--disable-gpu", f"--user-data-dir={profile}", "--enable-logging=stderr", "--v=0",
                                "--virtual-time-budget=15000", "--dump-dom", f"http://127.0.0.1:{port}/{page}"],
                               capture_output=True, text=True, timeout=120)
            errors = sorted({m.group(1)[:220] for m in re.finditer(r'CONSOLE[:(]\d+\)?\] "(.*?)", source', r.stderr)
                             if not re.search(r"favicon|DevTools|Download the React", m.group(1))})
            nf = sorted(set(m for m in missing if "favicon" not in m))
            ok = not errors and not nf
            bad += not ok
            print(f"{'ok ' if ok else 'BAD'} {page}  ({len(r.stdout) // 1000} kB of page)")
            for m in nf: print(f"      404 {m}")
            for e in errors: print(f"      console: {e}")
    finally:
        srv.shutdown(); shutil.rmtree(profile, ignore_errors=True)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
