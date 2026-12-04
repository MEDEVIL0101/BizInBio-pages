// KorkBoard's notifications: shows each one sent to this device, sets the number on the app's icon,
// and opens the right page when a notification is tapped. It never caches pages or files.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  const base = self.registration.scope;
  const badge = typeof d.badge === "number" && self.navigator.setAppBadge
    ? (d.badge > 0 ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge()).catch(() => {})
    : Promise.resolve();
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || "KorkBoard", {
      body: d.body || "", icon: base + "icons/icon-192.png", badge: base + "icons/icon-192.png",
      tag: d.tag, renotify: !!d.tag, data: { url: base + (d.url || "") },
    }),
    badge,
  ]));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
    // KorkBoard already open (not a single app opened from its own icon): there, on that page.
    const open = wins.find((w) => w.url.startsWith(self.registration.scope) && !/[?&]app=/.test(w.url));
    if (open) return open.focus().then((w) => (w && "navigate" in w ? w.navigate(url) : null)).catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});
