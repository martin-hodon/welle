// THE OFFLINE COPIES: one service worker for every page of welle. Two pages keep a copy of all their files in the
// browser and are then answered from there, so they open with no network at all:
//
//   the map (map.html)                       caches "map-<version>",     its files: generated/offline/map.json (code/tools/map/offline.py)
//   the language trainer (deutsch.html ...)  caches "trainer-<version>", its files: generated/offline/deutsch.json (code/tools/deutsch/offline.py)
//
// A copy never updates on its own: the page checks for a newer version and offers it (code/js/map/offline.js,
// code/js/deutsch/engine/offline.js), and the page also makes the first copy -- this worker only answers from them. The
// other pages (the notes, the sky, the flags, the signs) keep nothing and go to the network.

const PREFIXES = ["map-", "trainer-"];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// every request: the kept copy if one holds it (a query string ignored; a folder is its index.html), the newest first,
// else the network -- and a city's detail map (generated/map/city/<wikidata>.txt: not in the package, read only when the map
// is zoomed in on that city) is kept from the network into the newest map copy, so a city once looked at opens offline
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  if (event.request.cache === "no-store" || event.request.cache === "reload") return;   // (an update asking the network itself)
  event.respondWith((async () => {
    const req = url.pathname.endsWith("/") ? new Request(url.origin + url.pathname + "index.html") : event.request;
    const all = await caches.keys();
    for (const prefix of PREFIXES) {
      for (const k of all.filter((k) => k.startsWith(prefix)).reverse()) {   // (the newest first: during an update both may be there for a moment)
        const hit = await (await caches.open(k)).match(req, { ignoreSearch: true });
        if (hit) return hit;
      }
    }
    const r = await fetch(event.request);
    const maps = all.filter((k) => k.startsWith("map-"));
    if (r.ok && /\/generated\/map\/city\/[^/]+\.txt$/.test(url.pathname) && maps.length) (await caches.open(maps[maps.length - 1])).put(req, r.clone()).catch(() => { });
    return r;
  })());
});
