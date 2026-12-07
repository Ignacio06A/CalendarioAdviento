// Service worker: solo sirve para mostrar las notificaciones que mandas desde el Taller de Santa.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { texto: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Tu calendario de adviento 🎄", {
    body: d.texto || "Hay algo nuevo esperándote 💙",
    icon: "/iconos/icono-192.png",
    badge: "/iconos/insignia.png",
    tag: "aviso-calendario",
    renotify: true,
    data: { url: d.url || "/" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ventanas) => {
    for (const v of ventanas) if (v.url.startsWith(self.location.origin) && "focus" in v) { v.navigate(url).catch(() => {}); return v.focus(); }
    return self.clients.openWindow(url);
  }));
});
