// English for Engineers — Service Worker: يخزّن ملفات التطبيق والدروس
// على الهاتف من أول زيارة، فتفتح الدروس حتى بدون نت. نسخة مُرقّمة:
// عند تحديث التطبيق غيّر رقم النسخة هنا فيحذف القديم ويخزّن الجديد.
const CACHE_NAME = "ea-v10";
const FILES = ["./", "index.html", "styles.css", "app.js", "app2.js", "app2b.js", "app3.js", "app3b.js", "app4.js", "app5.js", "app6.js", "app7.js", "app8.js", "content.js", "config.js", "icon.svg", "icon-192.png", "icon-512.png", "manifest.json"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).catch(() => {}));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match("index.html")))
  );
});
