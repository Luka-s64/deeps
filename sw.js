// Hors connexion : on prend la dernière version en ligne si possible, sinon la copie en cache (à la salle sans réseau).
const CACHE = 'deeps-v10';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'data.js', 'figures.js', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isShell = url.origin === location.origin;
  const isLib = /gstatic\.com\/firebasejs|cdn\.jsdelivr\.net/.test(url.href);
  if (!isShell && !isLib) return; // les échanges avec la base Firebase passent directement
  e.respondWith(caches.open(CACHE).then(async cache => {
    if (isLib) { // bibliothèques versionnées : le cache suffit
      const hit = await cache.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request); if (res.ok) cache.put(e.request, res.clone()); return res;
    }
    try { // fichiers de l'appli : réseau d'abord (max 3 s), pour toujours avoir la dernière version
      const res = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, ko) => setTimeout(ko, 3000))]);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) || (await cache.match('index.html')) || Response.error();
    }
  }));
});
