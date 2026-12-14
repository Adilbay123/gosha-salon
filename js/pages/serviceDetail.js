// Экран 3 — Подробности услуги
import { t, loc, fmtPrice } from '../i18n.js';
import { getCatalog } from '../data/repository.js';
import { esc, favButton, serviceThumb } from '../ui/helpers.js';
import { masterCard, pageHeader, emptyState } from '../ui/components.js';

export async function render({ params }) {
  const { services, masters, reviews, branches } = await getCatalog();
  const s = services.find((x) => x.id === Number(params.id));
  if (!s) return { html: pageHeader(t('not_found')) + emptyState('🤷', t('not_found')) };
  const team = masters.filter((m) => m.categories.includes(s.category));

  return {
    html: `
    ${pageHeader(t('cat_' + s.category))}
    <div class="detail-hero">
      ${serviceThumb(s, s.photo_url ? 'detail-photo' : 'detail-icon')}
      <h1 class="detail-title">${esc(loc(s, 'name'))}</h1>
      ${favButton('services', s.id)}
    </div>
    <div class="stats">
      <div class="stat"><div class="muted small">${t('price')}</div><div class="stat-val">${fmtPrice(s.price)}</div></div>
      <div class="stat"><div class="muted small">${t('duration')}</div><div class="stat-val">${s.duration} ${t('min')}</div></div>
    </div>
    <p class="desc">${esc(loc(s, 'desc'))}</p>
    <h2 class="section-title">${t('masters_for_service')}</h2>
    <div class="list">${team.map((m) => masterCard(m, reviews, branches)).join('')}</div>
    <div class="sticky-cta">
      <a class="btn btn-primary btn-block" href="#/book?service=${s.id}">${t('book_service')}</a>
    </div>`,
  };
}
