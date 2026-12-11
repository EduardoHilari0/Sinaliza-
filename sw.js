// Guarda o app no aparelho para abrir rápido e funcionar mesmo com internet fraca.
const VERSAO = 'sinalizai-v3';
const ARQUIVOS = ['./', 'index.html', 'app.html', 'css/estilo.css', 'css/site.css', 'js/app.js', 'js/libras.js', 'js/desenho.js', 'js/camera.js',
  'manifest.webmanifest', 'img/icone-192.png', 'img/icone-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// A cópia é feita na hora (clone): depois que a página lê a resposta, não dá mais para copiar.
function guardar(req, resp) {
  if (resp.ok) { const copia = resp.clone(); caches.open(VERSAO).then(c => c.put(req, copia)).catch(() => {}); }
  return resp;
}

// Arquivos do app: usa a versão nova se tiver internet, senão a guardada.
// Reconhecimento de mãos (MediaPipe, arquivos grandes): guarda na primeira vez e reaproveita.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const externo = new URL(req.url).origin !== location.origin;
  e.respondWith(externo
    ? caches.match(req).then(r => r || fetch(req).then(resp => guardar(req, resp)))
    : fetch(req).then(resp => guardar(req, resp)).catch(() => caches.match(req)));
});
