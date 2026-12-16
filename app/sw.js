/* NEXUS Intech — trabajador de la app: guarda la app para que abra rápido y con mala señal */
const V = 'nexus-app-v2';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './img/logo.jpg', './img/icon-192.png', './img/icon-512.png',
  './fotos/casa-lujo.jpg', './fotos/gruas-obra.jpg', './fotos/dron-aereo.jpg', './fotos/apreton-manos.jpg',
  './fotos/azotea-06-sala-comedor.jpg', './video/portada.mp4', './video/portada.jpg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) {
    // fuentes y 3D: usar copia guardada si existe, si no, red
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => m)));
    return;
  }
  if (r.mode === 'navigate') {
    // páginas: primero la red (para ver cambios), si no hay señal, la copia guardada
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
});
