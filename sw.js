// Teste descartável. Responde pela cópia guardada; a versão nova chega por um service worker novo.
const VERSAO = 7; // muda junto com index.html e versao.json
const CACHE = 'teste-atalho-v' + VERSAO;
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', (e) => {
  // cache: 'reload' busca cada arquivo na rede, sem a memória do navegador
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.endsWith('versao.json')) {
    // o número da versão nunca vem da cópia guardada
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .catch(() => new Response('{"versao":0}', { headers: { 'Content-Type': 'application/json' } }))
    );
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((guardado) => guardado || fetch(e.request)));
});
