// frames.js -- the OTHER APPS shown in the visual pane (mathphys's topics, the game's models, the atlas): an iframe each,
// made when first wanted and then KEPT, so the next topic or model is a change of that frame's address (or a call into
// it), never a page loaded again (docs/welle-design.md "Speed"). They live in a box of their own beside the stage: the stage is
// redrawn at every choice, the frames are only shown and hidden. A hidden frame is `display: none`, so it is not drawn.
import { el } from "./data.js";
import { P, PHONE } from "./panes.js";

const kept = new Map();                                                 // (app -> { frame, ready })
function holder() {
  let h = P.vizBody.querySelector(":scope > .viz-frames");
  if (!h) { h = el("div", "viz-frames"); P.vizBody.append(h); }
  return h;
}

// app: a name; url: its page for the first time; go(win): turns a loaded frame to the thing wanted
export function showFrame(app, url, go, stage) {
  for (const [name, other] of kept) if (name !== app) hide(other);
  let k = kept.get(app);
  const wait = el("div", "viz-wait", "loading…"); stage.append(wait);
  holder().style.top = (stage.querySelector(".viz-cap")?.offsetHeight || 0) + "px";   // (under the stage's caption)
  if (!k) {
    const frame = el("iframe"); frame.src = url; frame.title = app; frame.allow = "fullscreen";
    k = { frame, ready: false, want: null, shown: false, retry: 0 }; kept.set(app, k);
    frame.onload = () => { k.ready = true; if (k.shown) settle(k); };
    holder().append(frame);
  }
  k.want = go; k.shown = true; k.frame.style.display = "";
  k.wait?.remove(); k.wait = wait;
  if (k.ready) settle(k);                                                // (else once loaded; "loading…" meanwhile)
  return () => hide(k);
}

// (a frame's own code may still be starting when it has loaded: tried again until it takes -- and only then shown, so
//  a page half set up is never seen; after TRIES × EVERY ms it is given up, with a link to open it on its own)
const TRIES = 120, EVERY = 250;
function settle(k, n = 0) {
  clearTimeout(k.retry);
  if (!k.shown) return;
  let ok = true;
  try { ok = k.want(k.frame.contentWindow) !== false; } catch (e) { console.warn("welle frame:", e); }
  if (ok) { k.frame.classList.add("on"); k.wait?.remove(); return; }
  if (n < TRIES) k.retry = setTimeout(() => settle(k, n + 1), EVERY);
  else if (k.wait) k.wait.textContent = "could not be shown here -- open it on its own ↗ (above)";
}
const hide = (k) => { clearTimeout(k.retry); k.shown = false; k.frame.classList.remove("on"); k.frame.style.display = "none"; };

// (the visual pane moves into the sheet on a phone and back: an iframe moved in the page LOADS AGAIN, so each kept
//  frame waits for its load before it is turned and shown)
matchMedia(PHONE).addEventListener("change", () => { for (const k of kept.values()) { k.ready = false; k.frame.classList.remove("on"); } });
export function hideFrames() { for (const k of kept.values()) hide(k); }
