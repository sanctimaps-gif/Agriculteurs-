/* Service worker AgriTerre : cache « réseau d'abord » des pages et ressources statiques.
   Les API (/api/*) ne sont jamais mises en cache. Les chemins sont résolus depuis la portée
   du service worker, ce qui fonctionne aussi sous un sous-chemin (GitHub Pages). */
const CACHE = "agriterre-v2";
const SCOPE = new URL(self.registration.scope);
const BASE = SCOPE.pathname.replace(/\/$/, "");
const OFFLINE_PAGES = ["", "hors-ligne/", "pro/"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // Chaque page est ajoutée séparément : une page absente n'empêche pas l'installation.
      .then((c) => Promise.all(OFFLINE_PAGES.map((p) => c.add(new URL(p, SCOPE)).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

function isPage(req) {
  return req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
}

function variants(url) {
  const u = new URL(url); u.search = "";
  const alt = new URL(u);
  alt.pathname = u.pathname.endsWith("/") ? u.pathname.slice(0, -1) : u.pathname + "/";
  return [u.href, alt.href];
}

async function fromCache(req) {
  const c = await caches.open(CACHE);
  for (const v of variants(req.url)) {
    const r = await c.match(v);
    if (r) return r;
  }
  if (isPage(req)) {
    for (const p of ["hors-ligne/", "hors-ligne"]) {
      const r = await c.match(new URL(p, SCOPE).href);
      if (r) return r;
    }
  }
  return undefined;
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith(BASE + "/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const cacheable = res.ok && (url.pathname.startsWith(BASE + "/_next/static/") || isPage(e.request));
        if (cacheable) {
          // Réponse après redirection (ex. ajout du « / » final) : rangée sous son adresse finale,
          // recopiée sans l'indicateur de redirection pour pouvoir servir une navigation.
          const key = new URL(res.redirected ? res.url : url); key.search = "";
          const copy = res.clone();
          copy.blob().then((body) => caches.open(CACHE).then((c) => c.put(key.href, new Response(body, { status: copy.status, statusText: copy.statusText, headers: copy.headers }))));
        }
        return res;
      })
      .catch(() => fromCache(e.request).then((r) => r || Response.error())),
  );
});
