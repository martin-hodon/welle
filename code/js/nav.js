// nav.js -- THE WAY BETWEEN THE APPS: one launcher on every page of welle, a menu of all of them (the current one
// marked), so the notes, the map, the flags, the sky, the signs, the dictionary and the books are one click apart.
// A plain script, no module: a page adds it with
//
//   <script src="code/js/nav.js" data-brand=".brand"></script>    the page's own "welle" wordmark becomes the button (a header)
//   <script src="code/js/nav.js" data-theme="dark"></script>      else a small round button, fixed top right (a full-screen app)
//
//   <script src="code/js/nav.js" data-into="header.top"></script>  the round button at the end of a header row, in its flow
//
// data-corner="tr|tl|br|bl" moves the round button, data-offset="12,12" its distance from the corner (px: x,y).
// A page may add its own links for what it shows (window.welleNav.here([{ label, href, title }]): "this country's flag",
// "the sky over this city") -- they head the menu. Keys: Escape closes it, `g` then a letter jumps (shown in the menu).
(() => {
  const APPS = [
    { group: "Knowledge" },
    { key: "n", id: "notes", label: "Notes", icon: "📝", href: "notes.html", title: "The notes: read, searched, on a timeline, as cards", match: /\/notes\.html$/ },
    { key: "m", id: "map", label: "Map", icon: "🗺️", href: "map.html", title: "The world map: countries, rivers, ranges, cities, history", match: /\/map\.html$/ },
    { key: "f", id: "flags", label: "Flags", icon: "🏳️", href: "flags.html", title: "Flags and coats of arms, and the language they are written in", match: /\/flags\.html$/ },
    { key: "s", id: "sky", label: "Sky", icon: "✨", href: "sky.html", title: "The night sky over any place, at any moment", match: /\/sky\.html$/ },
    { key: "r", id: "signs", label: "Road signs", icon: "🚸", href: "signs.html", title: "The road signs of Europe's countries", match: /\/signs\.html$/ },
    { group: "Languages" },
    { key: "t", id: "trainer", label: "Trainer", icon: "🎓", href: "deutsch.html#grammar", title: "Grammar drills in eight languages", match: /\/(deutsch|trainer)\.html$/, hash: (h) => !h || h === "#" || /^#grammar/.test(h) },
    { key: "d", id: "dictionary", label: "Dictionary", icon: "📖", href: "deutsch.html#dictionary", title: "Words in eight languages, with pictures, forms and examples", match: /\/(deutsch|dictionary)\.html$/, hash: (h) => /^#(dictionary|\w\w(\/|$))/.test(h) || /dictionary\.html$/.test(location.pathname) },
    { key: "e", id: "reading", label: "Reading", icon: "📄", href: "deutsch.html#reading", title: "A text read word by word, each word looked up", match: /\/(deutsch|reading)\.html$/, hash: (h) => h === "#reading" || /reading\.html$/.test(location.pathname) },
    { key: "b", id: "books", label: "Books", icon: "📚", href: "deutsch.html#reading/books", title: "Public-domain novels in six languages, read word by word", match: /\/deutsch\.html$/, hash: (h) => /^#reading\//.test(h) },
  ];
  const me = document.currentScript, cfg = me?.dataset ?? {};
  const here = [];
  const isCurrent = (a) => a.match?.test(location.pathname) && (!a.hash || a.hash(location.hash));

  const css = `
.wn-btn { cursor: pointer; border: 0; display: inline-flex; align-items: center; gap: 6px; }
.wn-round { position: fixed; z-index: 2147483000; width: 36px; height: 36px; justify-content: center; border-radius: 9px;
  background: var(--wn-bg); color: var(--wn-ink); box-shadow: 0 1px 6px #0003; }
.wn-round:hover, .wn-round[aria-expanded="true"] { background: var(--wn-hover); }
.wn-round svg { width: 16px; height: 16px; flex: 0 0 16px; }
.wn-round.wn-inline { position: static; flex: 0 0 auto; box-shadow: none; border: 1px solid var(--wn-line); }
.wn-brand { background: none; padding: 4px 6px; margin: -4px -6px; border-radius: 6px; }
.wn-brand:hover, .wn-brand[aria-expanded="true"] { background: #0000000d; }
.wn-brand .wn-caret { font-size: 10px; opacity: .55; }
.wn-pop { box-sizing: border-box; position: fixed; z-index: 2147483001; width: 300px; max-height: calc(100vh - 80px); overflow: auto; padding: 8px;
  background: var(--wn-bg); color: var(--wn-ink); border-radius: 12px; box-shadow: 0 8px 30px #0004, 0 0 0 1px var(--wn-line);
  font: 14px/1.3 system-ui, sans-serif; }
.wn-pop[hidden] { display: none; }
.wn-group { font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--wn-mute); padding: 10px 10px 4px; }
.wn-item { display: grid; grid-template-columns: 28px 1fr auto; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 8px;
  color: inherit; text-decoration: none; }
.wn-item:hover, .wn-item:focus-visible { background: var(--wn-hover); outline: none; }
.wn-item[aria-current="page"] { background: var(--wn-cur); }
.wn-item .wn-icon { font-size: 18px; text-align: center; }
.wn-item .wn-sub { display: block; font-size: 12px; color: var(--wn-mute); margin-top: 1px; }
.wn-item kbd { font: 11px ui-monospace, monospace; color: var(--wn-mute); border: 1px solid var(--wn-line); border-radius: 4px; padding: 1px 4px; }
.wn-here { border-bottom: 1px solid var(--wn-line); margin-bottom: 4px; padding-bottom: 4px; }
.wn-light { --wn-bg: #fff; --wn-ink: #222; --wn-mute: #777; --wn-line: #e3e3e3; --wn-hover: #f1f1f1; --wn-cur: #fdeee6; }
.wn-dark { --wn-bg: #1b2030; --wn-ink: #e8e8ee; --wn-mute: #9aa0b4; --wn-line: #2e3550; --wn-hover: #262c40; --wn-cur: #33293a; }
@media (max-width: 520px) { .wn-pop { left: 8px !important; right: 8px !important; width: auto; } }`;
  const style = document.createElement("style"); style.textContent = css; document.head.append(style);
  const theme = cfg.theme === "dark" ? "wn-dark" : "wn-light";

  // the button: the page's wordmark, or a round one in a corner
  let btn;
  const brand = cfg.brand && document.querySelector(cfg.brand);
  if (brand) {
    btn = document.createElement("button");
    btn.className = `wn-btn wn-brand ${brand.className}`;
    btn.innerHTML = `<span>${brand.textContent.trim() || "welle"}</span><span class="wn-caret">▾</span>`;
    brand.replaceWith(btn);
  } else {
    btn = document.createElement("button");
    btn.className = `wn-btn wn-round ${theme}`;
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${[2, 8, 14].flatMap((y) => [2, 8, 14].map((x) => `<circle cx="${x}" cy="${y}" r="1.7" fill="currentColor"/>`)).join("")}</svg>`;
    const into = cfg.into && document.querySelector(cfg.into);
    if (into) { btn.classList.add("wn-inline"); into.append(btn); }
    else {
      const [ox, oy] = (cfg.offset ?? "12,12").split(",").map(Number), c = cfg.corner ?? "tr";
      btn.style[c[0] === "t" ? "top" : "bottom"] = oy + "px"; btn.style[c[1] === "r" ? "right" : "left"] = ox + "px";
      document.body.append(btn);
    }
  }
  btn.title = "All the apps (g)"; btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");

  const pop = document.createElement("nav");
  pop.className = `wn-pop ${theme}`; pop.hidden = true; pop.setAttribute("aria-label", "welle apps");
  document.body.append(pop);
  const item = (a) => {
    const x = document.createElement("a");
    x.className = "wn-item"; x.href = a.href; x.title = a.title ?? "";
    if (a.id && isCurrent(a)) x.setAttribute("aria-current", "page");
    x.innerHTML = `<span class="wn-icon">${a.icon ?? "→"}</span><span>${a.label}${a.sub ? `<span class="wn-sub">${a.sub}</span>` : ""}</span>${a.key ? `<kbd>g ${a.key}</kbd>` : "<span></span>"}`;
    x.querySelector("span:nth-child(2)").firstChild.textContent = a.label;   // (the label as text, never as markup)
    x.addEventListener("click", () => close());
    return x;
  };
  function fill() {
    pop.replaceChildren();
    if (here.length) {
      const box = document.createElement("div"); box.className = "wn-here";
      const g = document.createElement("div"); g.className = "wn-group"; g.textContent = "From here"; box.append(g);
      for (const h of here) box.append(item({ icon: h.icon ?? "↗", label: h.label, href: h.href, title: h.title, sub: h.sub }));
      pop.append(box);
    }
    for (const a of APPS) {
      if (a.group) { const g = document.createElement("div"); g.className = "wn-group"; g.textContent = a.group; pop.append(g); }
      else pop.append(item(a));
    }
  }
  function place() {
    const r = btn.getBoundingClientRect(), w = 300;
    const left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w > 8 && r.left > innerWidth / 2 ? r.right - w : r.left));
    pop.style.left = left + "px"; pop.style.right = "auto";
    if (r.top > innerHeight / 2) { pop.style.bottom = (innerHeight - r.top + 6) + "px"; pop.style.top = "auto"; }
    else { pop.style.top = (r.bottom + 6) + "px"; pop.style.bottom = "auto"; }
  }
  function open() { fill(); pop.hidden = false; place(); btn.setAttribute("aria-expanded", "true"); (pop.querySelector("[aria-current]") ?? pop.querySelector("a"))?.focus(); }
  function close() { if (pop.hidden) return; pop.hidden = true; btn.setAttribute("aria-expanded", "false"); }
  btn.addEventListener("click", (ev) => { ev.stopPropagation(); pop.hidden ? open() : close(); });
  document.addEventListener("click", (ev) => { if (!pop.contains(ev.target)) close(); });
  addEventListener("resize", () => { if (!pop.hidden) place(); });
  // keys: Escape closes; `g` opens, `g` + an app's letter goes there (not while typing)
  let gAt = 0;
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !pop.hidden) { close(); btn.focus(); return; }
    const t = ev.target, typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (typing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === "g" && Date.now() - gAt > 900) { gAt = Date.now(); return; }
    if (Date.now() - gAt < 900) {
      gAt = 0;
      const a = APPS.find((x) => x.key === ev.key.toLowerCase());
      if (a) { ev.preventDefault(); ev.stopImmediatePropagation(); location.href = a.href; }
      else if (ev.key === "g") open();
    }
  }, true);

  window.welleNav = {
    // links for what the page shows now (replacing the last ones): [{ label, href, title?, icon?, sub? }]
    here(links) { here.splice(0, here.length, ...(links ?? [])); if (!pop.hidden) fill(); },
    open, close,
  };
})();
