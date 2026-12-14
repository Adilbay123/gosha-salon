// Service Worker: приложение открывается даже при плохом интернете.
// Стратегия «сначала сеть»: всегда свежая версия, а без сети — из кэша.
const CACHE = 'gosha-v2';
const SHELL = [
  '/', '/index.html', '/css/style.css', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png',
  '/js/app.js', '/js/config.js', '/js/i18n.js',
  '/js/data/repository.js', '/js/data/localRepo.js', '/js/data/supabaseRepo.js', '/js/data/seed.js',
  '/js/logic/analytics.js', '/js/logic/dates.js', '/js/logic/slots.js', '/js/logic/validation.js',
  '/js/ui/helpers.js', '/js/ui/components.js',
  '/js/pages/home.js', '/js/pages/services.js', '/js/pages/serviceDetail.js', '/js/pages/masters.js',
  '/js/pages/masterDetail.js', '/js/pages/booking.js', '/js/pages/myBookings.js', '/js/pages/profile.js', '/js/pages/admin.js', '/js/pages/welcome.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase и CDN — напрямую
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('/index.html')))
  );
});
