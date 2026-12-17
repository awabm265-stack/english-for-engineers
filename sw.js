// English for Engineers — Service Worker: يخزّن ملفات التطبيق والدروس
// على الهاتف من أول زيارة، فتفتح الدروس حتى بدون نت. نسخة مُرقّمة:
// عند تحديث التطبيق غيّر رقم النسخة هنا فيحذف القديم ويخزّن الجديد.
const CACHE_NAME = "ea-v22";
const FILES = ["./", "index.html", "styles.css", "app.js", "app2.js", "app2b.js", "app3.js", "app3b.js", "app4.js", "app5.js", "app6.js", "app7.js", "app8.js", "app9.js", "app10.js", "app11.js", "app12.js", "app13.js", "content.js", "config.js", "icon-192.png", "icon-512.png", "logo-inner.png", "manifest.json"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).catch(() => {}));
  self.clients.claim();
});
// يخزّن ملفات التطبيق فقط (نفس المصدر). طلبات Supabase وأي جهة خارجية
// تمر للشبكة مباشرة دون تخزين — وإلا يبقى التطبيق يعرض إجابات قديمة
// مخزّنة (كما حدث 7 ديسمبر: لوحة الأدمن ظلت تعرض طلبات مرفوضة ولا
// تُظهر الجديد، لأن رد profiles كان مخزّناً من أول جلب).
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match("index.html")))
  );
});

// ===== إشعارات فورية (Web Push) — طلبات انضمام جديدة للأدمن =====
// تُرسل من دالة Supabase notify-admin عند تسجيل عضو جديد.
// تعمل حتى لو التطبيق مغلق، لأن Service Worker يعيش في المتصفح.
self.addEventListener("push", (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch {}
  const title = data.title || "ENGLISH PRIME";
  const body = data.body || "وصل طلب انضمام جديد — افتح لوحة الأدمن للموافقة عليه.";
  const url = data.url || "./?admin=1";
  e.waitUntil(self.registration.showNotification(title, {
    body,
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: "ea-join-request",
    renotify: true,
    data: { url }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./?admin=1";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ("focus" in c) { try { c.navigate(url); } catch {} return c.focus(); } }
    if (clients.openWindow) return clients.openWindow(url);
  }));
});
