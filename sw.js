// Blue Jay Buddy moved into Green Jays. This worker clears the old offline copy so the redirect shows,
// and keeps delivering any deadline reminders that were already set up, until Green Jays takes them over.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("bjb-v")).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: e.data?.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Green Jays", { body: d.body || "", tag: d.tag, icon: "assets/icon-192.png", badge: "assets/icon-192.png" }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.openWindow("https://sahiljangra12.github.io/jhu-sustainability-app/#classes"));
});
