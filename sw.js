// Fa funzionare Canto anche senza connessione: tiene una copia dei file dell'app (font compresi)
// e la aggiorna in background quando c'è rete. I tuoi brani stanno in IndexedDB e non passano da qui.
// A ogni modifica dell'app cambia il numero qui sotto: così il telefono sa che c'è una versione nuova.
const CACHE = 'canto-v8';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './fonts/atkinson-hyperlegible-latin-400-italic.woff2',
  './fonts/atkinson-hyperlegible-latin-400-normal.woff2',
  './fonts/atkinson-hyperlegible-latin-700-italic.woff2',
  './fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  './fonts/bricolage-grotesque-latin-600-normal.woff2',
  './fonts/bricolage-grotesque-latin-800-normal.woff2',
];

self.addEventListener('install', e => {
  // 'reload' salta la cache del browser: senza, una versione nuova potrebbe salvare i file vecchi
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // cancella solo le copie vecchie di Canto: Studio, Daily e le altre app sullo stesso sito hanno le loro
      .then(keys => Promise.all(keys.filter(k => k.startsWith('canto-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // la pagina delle prove non va in copia: serve solo a chi sviluppa
  if (url.pathname.endsWith('/test.html')) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      // 'no-cache' chiede sempre al server se il file è cambiato (se non lo è, risponde in un attimo)
      const net = fetch(e.request.url, { cache: 'no-cache' }).then(res => {
        if (res.ok && FILES.some(f => url.pathname.endsWith(f.slice(1)) )) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
