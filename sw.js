// Service worker : un petit programme que le navigateur garde en arrière-plan.
// Il intercepte les requêtes de l'app pour pouvoir répondre depuis un cache,
// ce qui permet d'utiliser l'app hors ligne.
// Stratégie « stale-while-revalidate » : on répond tout de suite avec la copie
// en cache (si elle existe) et on va chercher en parallèle la version à jour
// pour la prochaine fois. Tous les fichiers JS étant importés au premier
// lancement, ils sont tous mis en cache dès la première visite.

const CACHE = 'pilotprep-v1';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    return cached || fresh;
  }));
});
