// Общие функции интерфейса: экранирование, тосты, модальные окна, избранное
import { t } from '../i18n.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Защита от XSS: всё, что ввёл пользователь, выводим только через esc() */
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 2600);
}

/** Закрывает все открытые окна (при переходе на другой экран) */
export function closeAllModals() {
  $$('.modal-backdrop').forEach((m) => m.remove());
  document.body.classList.remove('no-scroll');
}

/** Открывает модальное окно, возвращает { el, close } */
export function openModal(innerHtml) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${innerHtml}</div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('no-scroll');
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const close = () => { wrap.remove(); document.body.classList.remove('no-scroll'); document.removeEventListener('keydown', onKey); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  return { el: wrap.firstElementChild, close };
}

export function confirmDialog(text) {
  return new Promise((resolve) => {
    const { el, close } = openModal(`
      <p class="confirm-text">${esc(text)}</p>
      <div class="row gap">
        <button class="btn btn-ghost" data-no>${t('no')}</button>
        <button class="btn btn-primary" data-yes>${t('yes')}</button>
      </div>`);
    el.querySelector('[data-yes]').onclick = () => { close(); resolve(true); };
    el.querySelector('[data-no]').onclick = () => { close(); resolve(false); };
  });
}

/** Показывает ошибки валидации под полями формы */
export function showErrors(form, errors) {
  $$('.field-error', form).forEach((e) => e.remove());
  $$('.invalid', form).forEach((e) => e.classList.remove('invalid'));
  let first = null;
  for (const [field, key] of Object.entries(errors)) {
    const host = form.querySelector(`[data-field="${field}"]`);
    if (!host) continue;
    host.classList.add('invalid');
    const msg = document.createElement('div');
    msg.className = 'field-error';
    msg.textContent = t(key);
    host.appendChild(msg);
    first ??= host;
  }
  first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return Object.keys(errors).length === 0;
}

export function errorText(e) {
  if (e?.code === 'slot_taken') return t('err_slot_taken');
  if (e?.code === 'invalid_date') return t('err_date');
  if (e instanceof TypeError || /fetch|network/i.test(e?.message)) return t('err_network');
  return t('err_generic');
}

export function initials(name) {
  return name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export function avatar(m, size = '') {
  if (m.photo_url) return `<div class="avatar ${size} has-photo" style="--c:${esc(m.color)}"><img src="${esc(m.photo_url)}" alt="${esc(m.name)}" loading="lazy"></div>`;
  return `<div class="avatar ${size}" style="--c:${esc(m.color)}">${esc(initials(m.name))}</div>`;
}

/** Картинка услуги: загруженное фото или значок */
export function serviceThumb(s, cls = 'service-icon') {
  if (s?.photo_url) return `<div class="${cls} has-photo"><img src="${esc(s.photo_url)}" alt="" loading="lazy"></div>`;
  return `<div class="${cls}">${esc(s?.icon || '✨')}</div>`;
}

/** Уменьшает фото перед загрузкой (до 800 px, JPEG) — быстрее на мобильном интернете */
export function resizeImage(file, max = 800) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) { reject(new Error('not image')); return; }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
    img.src = url;
  });
}

// ----- Роль: клиент или администратор -----
const ROLE_KEY = 'gosha_role';
export function getRole() { try { return localStorage.getItem(ROLE_KEY) || ''; } catch { return ''; } }
export function setRole(r) { if (r) localStorage.setItem(ROLE_KEY, r); else localStorage.removeItem(ROLE_KEY); }

export function stars(avg) {
  const full = Math.round(avg);
  return `<span class="stars" aria-label="${avg}/5">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`;
}

// ----- Локальные данные клиента (имя, телефон, избранное) -----
const CLIENT_KEY = 'gosha_client';
const FAV_KEY = 'gosha_favs';

export function getClient() {
  try { return JSON.parse(localStorage.getItem(CLIENT_KEY)) || {}; } catch { return {}; }
}
export function setClient(data) { localStorage.setItem(CLIENT_KEY, JSON.stringify(data)); }
export function clearClient() { localStorage.removeItem(CLIENT_KEY); setRole(''); }

export function getFavs() {
  try { return JSON.parse(localStorage.getItem(FAV_KEY)) || { services: [], masters: [] }; } catch { return { services: [], masters: [] }; }
}
export function toggleFav(type, id) {
  const f = getFavs();
  id = Number(id);
  f[type] = f[type].includes(id) ? f[type].filter((x) => x !== id) : [...f[type], id];
  localStorage.setItem(FAV_KEY, JSON.stringify(f));
  return f[type].includes(id);
}
export const isFav = (type, id) => getFavs()[type].includes(Number(id));

export function favButton(type, id) {
  const on = isFav(type, id);
  return `<button class="fav ${on ? 'on' : ''}" data-fav="${type}:${id}" aria-label="favorite" aria-pressed="${on}">${on ? '♥' : '♡'}</button>`;
}

/** Делегированный обработчик для кнопок ♡ */
export function bindFavs(root) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const [type, id] = btn.dataset.fav.split(':');
    const on = toggleFav(type, id);
    btn.classList.toggle('on', on);
    btn.textContent = on ? '♥' : '♡';
    btn.setAttribute('aria-pressed', on);
  });
}

/** Файл .ics для добавления записи в календарь телефона */
export function downloadIcs({ title, date, time, duration, location }) {
  const d = date.replace(/-/g, '');
  const [h, m] = time.split(':').map(Number);
  const end = h * 60 + m + Number(duration);
  const fmt = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}${String(min % 60).padStart(2, '0')}00`;
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GOSHA//Salon//KY',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@gosha`,
    `DTSTART;TZID=Asia/Bishkek:${d}T${fmt(h * 60 + m)}`,
    `DTEND;TZID=Asia/Bishkek:${d}T${fmt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${location}`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gosha.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
