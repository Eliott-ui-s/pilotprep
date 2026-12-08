// Service worker : un petit programme que le navigateur garde en arrière-plan.
// Il intercepte les requêtes de l'app pour pouvoir répondre depuis un cache,
// ce qui permet d'utiliser l'app hors ligne.
// Stratégie : « réseau d'abord » pour les fichiers de l'app (copie gardée en cache),
// et repli sur cette copie quand il n'y a pas de réseau.
// Tous les fichiers JS étant importés au premier
// lancement, ils sont tous mis en cache dès la première visite.

const CACHE = 'pilotprep-v3';
// Photos de la reconnaissance d'aéronefs : mises en cache dès l'installation, pour marcher hors ligne (≈ 1,8 Mo).
const AERO = ['tigre', 'caiman', 'gazelle', 'cougar', 'puma', 'caracal', 'guepard', 'colibri', 'fennec', 'panther', 'rafale', 'mirage', 'alphajet', 'a400m']
  .flatMap(k => [1, 2, 3].map(i => `img/aero/${k}-${i}.jpg`));
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => c.addAll(AERO).catch(() => {}))).then(() => self.skipWaiting()));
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
    // « no-cache » : le navigateur redemande toujours au serveur si le fichier a changé
    // (GitHub Pages autorise sinon 10 min de copie locale, et une mise à jour pourrait
    // mélanger anciens et nouveaux fichiers). Si rien n'a changé, la réponse est minuscule.
    const fresh = (fonts ? fetch(req) : fetch(req.url, { cache: 'no-cache' })).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    });
    // Fichiers de l'app : réseau d'abord (les mises à jour arrivent tout de suite),
    // cache si hors ligne. Polices : cache d'abord (elles ne changent jamais).
    if (fonts) return cached || fresh;
    return fresh.catch(() => cached || Response.error());
  }));
});
