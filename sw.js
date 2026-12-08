// Otomatik güncellenen servis çalışanı.
// Sayfa (index.html) her açılışta önce internetten alınır: sitede yaptığınız
// değişiklikler müşterinin uygulamasına kendiliğinden gelir, yeniden yükleme gerekmez.
// İnternet yoksa son kaydedilen sürüm açılır.
const CACHE = "biobellinda-v6";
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

// Telefon bildirimi (FCM)
self.addEventListener("push", e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { try { j = {notification: {body: e.data.text()}}; } catch (y) {} }
  const n = j.notification || {}, d = j.data || {};
  const title = n.title || d.title || "BioBellinda";
  e.waitUntil(self.registration.showNotification(title, {body: n.body || d.body || "", icon: "icons/icon-192.png", data: {url: (j.fcmOptions && j.fcmOptions.link) || d.url || "./"}}));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(l => { for (const c of l) { if ("focus" in c) return c.focus(); } return clients.openWindow(u); }));
});
