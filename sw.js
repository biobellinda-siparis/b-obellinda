// Otomatik güncellenen servis çalışanı.
// Sayfa (index.html) her açılışta önce internetten alınır: sitede yaptığınız
// değişiklikler müşterinin uygulamasına kendiliğinden gelir, yeniden yükleme gerekmez.
// İnternet yoksa son kaydedilen sürüm açılır.
const CACHE = "biobellinda-v5";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === "navigate" || /\.(html|json|js)$/.test(new URL(req.url).pathname) || new URL(req.url).pathname.endsWith("/");
  if (isPage) {
    // Önce internet, olmazsa önbellek
    e.respondWith(fetch(req, {cache: "no-store"}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match("./"))));
  } else {
    // Resimler: önbellekten hızlı göster, arka planda yenile
    e.respondWith(caches.open(CACHE).then(x => x.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) x.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
  }
});
