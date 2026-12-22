// Takes the place of the app's worker at the old address, for good. It keeps nothing. The Lab Notebook has its own worker and caches here.
self.addEventListener('install', e => {
  self.skipWaiting();
  e.addRoutes?.({ condition: { urlPattern: new URLPattern({}) }, source: 'fetch-event' }); // the reason is in public/sw.js
});
// The app's worker may have put its offline copy back after src/data/leave.js deleted it.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n.startsWith('budget-shell-')).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// A phone that still shows the old Share option puts the shop, amount and card digits after a "?". That must not reach the web host.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin === location.origin && url.search) e.respondWith(Response.redirect(url.origin + url.pathname));
});
// The page (src/moved.js) reports as soon as this worker has taken over. A window that doesn't still shows the old app: it loads the page, too.
const reported = new Set();
self.addEventListener('message', e => {
  reported.add(e.source.id);
  if (reported.size > 1) return;
  e.waitUntil(new Promise(r => { setTimeout(r, 1000); }).then(() => self.clients.matchAll({ type: 'window' }))
    .then(windows => Promise.all(windows.filter(w => !reported.has(w.id)).map(w => w.navigate(self.registration.scope)))));
});
