// Повторно используемые элементы интерфейса (карточки, бейджи)
import { t, loc, fmtPrice } from '../i18n.js';
import { esc, avatar, stars, favButton, serviceThumb } from './helpers.js';
import { masterRating } from '../logic/analytics.js';

export const CAT_ICONS = { hair: '✂️', nails: '💅', makeup: '💄', brows: '👁️', face: '🌸' };

export function serviceCard(s) {
  return `
    <a class="card service-card" href="#/service/${s.id}">
      ${serviceThumb(s)}
      <div class="grow">
        <div class="card-title">${esc(loc(s, 'name'))}</div>
        <div class="muted small">${t('cat_' + s.category)} · ${s.duration} ${t('min')}</div>
      </div>
      <div class="price">${fmtPrice(s.price)}</div>
      ${favButton('services', s.id)}
    </a>`;
}

export function masterCard(m, reviews, branches = []) {
  const r = masterRating(reviews, m.id);
  const br = branches.find((b) => b.id === Number(m.branch_id));
  return `
    <a class="card master-card" href="#/master/${m.id}">
      ${avatar(m)}
      <div class="grow">
        <div class="card-title">${esc(m.name)}</div>
        <div class="muted small">${esc(loc(m, 'role'))} · ${m.experience} ${t('years')}</div>
        ${br ? `<div class="xsmall branch-tag">📍 ${esc(loc(br, 'name'))}</div>` : ''}
        <div class="small">${r.count ? `${stars(r.avg)} <b>${r.avg}</b> <span class="muted">(${r.count})</span>` : `<span class="muted">${t('no_reviews').split('.')[0]}</span>`}</div>
      </div>
      ${favButton('masters', m.id)}
    </a>`;
}

export function statusBadge(status) {
  return `<span class="badge badge-${status}">${t('status_' + status)}</span>`;
}

export function pageHeader(title, back = true) {
  return `<div class="page-head">${back ? `<button class="icon-btn" data-back aria-label="back">‹</button>` : ''}<h1>${esc(title)}</h1></div>`;
}

export function emptyState(icon, text) {
  return `<div class="empty"><div class="empty-icon">${icon}</div><p>${esc(text)}</p></div>`;
}

export const mapLink = (b) => `https://2gis.kg/bishkek/search/${encodeURIComponent(b.address_ru || b.address_ky || '')}`;

export function branchCard(b) {
  return `
    <div class="card branch-card">
      <div class="card-title">📍 ${esc(loc(b, 'name'))}</div>
      <div class="small">${esc(loc(b, 'address'))}</div>
      <div class="row gap wrap small">
        ${b.phone ? `<a href="tel:${esc(b.phone)}">📞 ${esc(b.phone)}</a>` : ''}
        <a href="${mapLink(b)}" target="_blank" rel="noopener">🗺️ ${t('on_map')}</a>
      </div>
    </div>`;
}
