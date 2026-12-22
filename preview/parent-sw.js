/* service worker for the parent page only (scope: parent.html). Handles push notifications. */
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CN).then(c => Promise.all(SH.map(u => fetch(u, {cache: "reload"}).then(r => r && r.ok && c.put(new URL(u, self.location.href).href, r)).catch(() => 0)))).catch(() => 0)); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k === "hq-shell-v1" || k === "hq-shell-v2").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const CN="hq-shell-v3",SH=["parent.html","parent-icon2-192.png","../favicon.ico"];
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const hu = new URL(r.url).hostname; if (hu === "fonts.googleapis.com" || hu === "fonts.gstatic.com") { e.respondWith(caches.open(CN).then(c => c.match(r).then(hit => { const f = fetch(r).then(x => { if (x && (x.ok || x.type === "opaque")) c.put(r, x.clone()); return x; }).catch(() => hit || Response.error()); return hit || f; }))); return; }
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (!/parent\.html$|parent-icon2-192\.png$|favicon\.ico$/.test(u.pathname)) return;
  e.respondWith(caches.open(CN).then(c =>
    fetch(r).then(x => { if (x && x.ok) { c.put(u.origin + u.pathname, x.clone()); return x; } return c.match(r, {ignoreSearch: true}).then(hit => hit || x); })
      .catch(() => c.match(r, {ignoreSearch: true}).then(hit => hit || Response.error()))
  ));
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  if (!d || typeof d !== "object") d = {};
  if (d.kind === "tilawa") return;
  const summaries = new Map([
    ["daily_report", "نُشر تقرير يومي جديد. افتح التطبيق للاطّلاع عليه."],
    ["weekly_report", "نُشر تقرير أسبوعي جديد. افتح التطبيق للاطّلاع عليه."],
    ["week_table", "نُشر تقرير أسبوعي جديد. افتح التطبيق للاطّلاع عليه."],
    ["monthly_report", "نُشر تقرير شهري جديد. افتح التطبيق للاطّلاع عليه."],
    ["chat", "وصلتك رسالة جديدة من المحفّظ. افتح التطبيق لقراءتها."],
    ["follow_alert", "فيه تنبيه متابعة جديد. افتح التطبيق للتفاصيل."]
  ]);
  const icon = new URL("parent-icon2-192.png", self.location.href).href;
  e.waitUntil(self.registration.showNotification("حلقتي", {
    body: summaries.get(d.kind) || "فيه تحديث جديد في حلقتي. افتح التطبيق للتفاصيل.", tag: d.tag || undefined, icon: icon, badge: icon,
    dir: "rtl", lang: "ar", requireInteraction: false,
    data: { url: self.registration.scope, kind: d.kind || "", ws: d.ws || "", sid: d.sid || "" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const dt = e.notification.data || {};
  if (dt.kind === "tilawa") return;
  const base = dt.url || self.registration.scope;
  const kind = dt.kind || "", ws = dt.ws || "", sid = dt.sid || "";
  const q = kind ? (base + (base.indexOf("?") < 0 ? "?" : "&") + "n=" + encodeURIComponent(kind + "|" + ws + "|" + sid)) : base;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.indexOf("parent.html") >= 0 && "focus" in c) {
        return c.focus().then(() => { try { c.postMessage({ t: "nav", kind: kind, ws: ws, sid: sid }); } catch (x) {} });
      }
    }
    return self.clients.openWindow(q);
  }));
});
