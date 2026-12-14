// Точка входа: маршрутизация (навигация между экранами) и общий каркас
import { t, getLang, setLang, onLangChange } from './i18n.js';
import { bindFavs, closeAllModals, $$, esc, getClient, getRole } from './ui/helpers.js';
import * as home from './pages/home.js';
import * as services from './pages/services.js';
import * as serviceDetail from './pages/serviceDetail.js';
import * as masters from './pages/masters.js';
import * as masterDetail from './pages/masterDetail.js';
import * as booking from './pages/booking.js';
import * as myBookings from './pages/myBookings.js';
import * as profile from './pages/profile.js';
import * as admin from './pages/admin.js';
import * as welcome from './pages/welcome.js';

const routes = [
  { path: /^\/$/, page: home, nav: 'home' },
  { path: /^\/services$/, page: services, nav: 'services' },
  { path: /^\/service\/(?<id>\d+)$/, page: serviceDetail, nav: 'services' },
  { path: /^\/masters$/, page: masters, nav: 'masters' },
  { path: /^\/master\/(?<id>\d+)$/, page: masterDetail, nav: 'masters' },
  { path: /^\/book$/, page: booking, nav: 'bookings' },
  { path: /^\/bookings$/, page: myBookings, nav: 'bookings' },
  { path: /^\/profile$/, page: profile, nav: 'profile' },
  { path: /^\/admin$/, page: admin, nav: 'admin' },
  { path: /^\/welcome$/, page: welcome, nav: 'welcome' },
];

const app = document.getElementById('app');
let renderId = 0;

async function router() {
  const hash = location.hash.slice(1) || '/';
  const [path, qs] = hash.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  // Без входа доступны только экран входа и админ-панель (она сама просит войти)
  const signedIn = Boolean(getClient().phone) || getRole() === 'admin';
  if (!signedIn && path !== '/welcome' && path !== '/admin') {
    location.replace('#/welcome');
    return;
  }
  const route = routes.find((r) => r.path.test(path));
  const id = ++renderId;
  document.body.classList.toggle('no-nav', route?.nav === 'welcome' || (route?.nav === 'admin' && !getClient().phone));
  closeAllModals();

  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === route?.nav));

  if (!route) {
    app.innerHTML = `<div class="empty"><div class="empty-icon">🤷</div><p>${t('not_found')}</p><a class="btn btn-primary" href="#/">${t('go_home')}</a></div>`;
    return;
  }

  app.innerHTML = `<div class="loader"><div class="spinner"></div></div>`;
  try {
    const params = path.match(route.path).groups || {};
    const view = await route.page.render({ params, query, rerender: router });
    if (id !== renderId) return; // пользователь уже перешёл на другой экран
    app.innerHTML = `<div class="page">${view.html}</div>`;
    view.mount?.(app.firstElementChild);
  } catch (err) {
    console.error(err);
    if (id !== renderId) return;
    const net = err instanceof TypeError || /fetch|network/i.test(err?.message);
    app.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><p>${esc(net ? t('err_network') : t('err_generic'))}</p>
      <button class="btn btn-primary" id="retry">${t('retry')}</button></div>`;
    document.getElementById('retry').onclick = router;
  }
}

function drawChrome() {
  document.documentElement.lang = getLang();
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-setlang]').forEach((b) => b.classList.toggle('active', b.dataset.setlang === getLang()));
}

// «Назад» на внутренних экранах
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-back]')) {
    if (history.length > 1) history.back();
    else location.hash = '#/';
  }
});
$$('[data-setlang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.setlang)));
bindFavs(document);

onLangChange(() => { drawChrome(); router(); });
window.addEventListener('hashchange', () => { router(); window.scrollTo(0, 0); });

drawChrome();
router();

// PWA: офлайн-кэш и установка на главный экран
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
