// Réseau d'abord, cache en secours : une nouvelle version publiée est prise
// en compte sans numéro de version à gérer, et l'appli s'ouvre hors ligne.
const CACHE = 'yt-md';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Un partage arrive en ./?text=... : même page, on ignore les paramètres.
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // key et non e.request : le lien partagé reste ainsi sur le téléphone,
      // au lieu de partir vers GitHub dans l'adresse de la page.
      const res = await fetch(key);
      if (res.ok) e.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (err) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
