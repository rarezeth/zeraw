/* Zera Day Planner service worker
   Strateji:
   - Uygulama kabuğu (aynı sitedeki dosyalar) sürümlü önbellekte, önce önbellek (çevrimdışı çalışır).
   - Google Fonts ayrı bir önbellekte, "önce önbellek, arkada yenile". İnternet yoksa ve font hiç inmediyse
     tarayıcı CSS'teki sistem fontuna düşer.
   - Güncelleme: app.js / style.css / index.html değişince aşağıdaki VERSION'u artır. Yeni SW kurulur ve bekler;
     uygulama "Yeni sürüm hazır" kartı gösterir, kullanıcı dokununca SKIP_WAITING ile geçilir ve sayfa yenilenir.
   - Hiçbir kullanıcı verisi (ölçü, foto) ağa gönderilmez; SW sadece GET isteklerini önbellekten sunar. */
const VERSION = 'zdp-shell-2.0.0';
const FONTS = 'zdp-fonts';
const SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('zdp-shell-') && k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith((async () => {
      const c = await caches.open(FONTS);
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      const r = await net;
      return r || new Response('', { status: 504, statusText: 'offline' });
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      return r;
    } catch (err) {
      if (req.mode === 'navigate') {
        const shell = await c.match('./index.html') || await c.match('./');
        if (shell) return shell;
      }
      return new Response('Çevrimdışı', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
