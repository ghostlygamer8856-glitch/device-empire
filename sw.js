// Offline play. The network always comes first, so updates show up right away; the saved copy is only used without a connection.
const C = 'device-empire', FILES = ['./', 'style.css', 'tree.css', 'app.webmanifest', 'icons/192.png', 'lib/three.min.js', ...[400, 500, 600, 700].map(w => `fonts/saira-${w}.woff2`), ...['data', 'extras', 'kit', 'models', 'dev_phones', 'dev_big', 'dev_small', 'wires', 'brands', 'econ', 'tree', 'caps', 'bench', 'hq', 'show', 'more', 'rivals', 'yapper', 'people', 'social', 'comments', 'chatter', 'apps', 'fix', 'store', 'ai', 'guide', 'fun', 'saves', 'studio', 'lab', 'game'].map(f => 'js/' + f + '.js')];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
