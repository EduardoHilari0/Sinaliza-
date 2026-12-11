// Guarda o app no aparelho para abrir rápido e funcionar mesmo com internet fraca.
const VERSAO = 'sinalizai-v1';
const ARQUIVOS = ['./', 'index.html', 'app.html', 'css/estilo.css', 'css/site.css', 'js/app.js', 'js/libras.js', 'js/desenho.js', 'js/camera.js',
  'manifest.webmanifest', 'img/icone-192.png', 'img/icone-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// Arquivos do app: usa a versão nova se tiver internet, senão a guardada.
// Reconhecimento de mãos (MediaPipe, arquivos grandes): guarda na primeira vez e reaproveita.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const externo = new URL(req.url).origin !== location.origin;
  e.respondWith(externo
    ? caches.match(req).then(r => r || fetch(req).then(resp => { if (resp.ok) caches.open(VERSAO).then(c => c.put(req, resp.clone())); return resp; }))
    : fetch(req).then(resp => { caches.open(VERSAO).then(c => c.put(req, resp.clone())); return resp; }).catch(() => caches.match(req)));
});
