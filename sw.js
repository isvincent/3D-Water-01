// 離線快取。更新任何檔案後，請把 VERSION 加一再上傳，使用者才會收到新版。
const VERSION = 'drop-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/huninn-tw.woff2',
  'icons/drop.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'js/main.js', 'js/kit.js', 'js/terrain.js', 'js/flora.js', 'js/props.js', 'js/stations-a.js', 'js/stations-b.js', 'js/content.js', 'js/drop.js', 'js/audio.js', 'js/learn.js', 'js/physics.js', 'js/live.js', 'js/map.js', 'js/pwa.js',
  'data/waterways.js', 'lib/three.bundle.js', 'lib/gsap.min.js', 'lib/Tone.js', 'lib/rapier.mjs', 'lib/maplibre-gl.mjs', 'lib/maplibre-gl-worker.mjs', 'lib/maplibre-gl.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('drop-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // 水利署即時資料與地圖圖磚一律走網路
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    try { return await fetch(e.request); } catch (err) { if (e.request.mode === 'navigate') return c.match('index.html'); throw err; }
  }));
});
