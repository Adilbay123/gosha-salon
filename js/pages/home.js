// Экран 1 — Главная
import { t, loc, getLang, fmtDate } from '../i18n.js';
import { repo, getCatalog } from '../data/repository.js';
import { PROMOS } from '../data/seed.js';
import { CONFIG } from '../config.js';
import { CATEGORIES } from '../logic/validation.js';
import { toDateStr } from '../logic/dates.js';
import { esc, avatar, getClient } from '../ui/helpers.js';
import { serviceCard, CAT_ICONS, branchCard } from '../ui/components.js';

const POPULAR_IDS = [6, 1, 11, 9];

export async function render() {
  const { services, masters, branches } = await getCatalog();
  const lang = getLang();

  // Ближайшая запись клиента (если он уже записывался с этого телефона)
  let next = null;
  const client = getClient();
  if (client.phone) {
    try {
      const today = toDateStr();
      next = (await repo.getMyBookings(client.phone))
        .filter((b) => b.date >= today && ['pending', 'confirmed'].includes(b.status))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
    } catch { /* без интернета просто не показываем */ }
  }
  const nextService = next && services.find((s) => s.id === Number(next.service_id));

  const popular = POPULAR_IDS.map((id) => services.find((s) => s.id === id)).filter(Boolean);
  if (popular.length < 4) popular.push(...services.filter((s) => !popular.includes(s)).slice(0, 4 - popular.length));

  return {
    html: `
    <section class="hero">
      <div class="hero-deco" aria-hidden="true"></div>
      <div class="logo-big">GOSHA</div>
      <div class="hero-sub">${t('tagline')}</div>
      ${client.name ? `<div class="hello">${esc(t('hello', { name: client.name }))}</div>` : ''}
      <h1 class="hero-title">${t('hero_title')}</h1>
      <p class="hero-text">${t('hero_text')}</p>
      <div class="row gap">
        <a class="btn btn-primary" href="#/book">${t('book_now')}</a>
        <a class="btn btn-light" href="#/services">${t('all_services')}</a>
      </div>
    </section>

    ${next ? `
    <a class="card next-visit" href="#/bookings">
      <div class="next-icon">📅</div>
      <div class="grow">
        <div class="muted small">${t('next_visit')}</div>
        <div class="card-title">${esc(loc(nextService, 'name'))}</div>
        <div class="small">${fmtDate(next.date)} · <b>${next.time}</b></div>
      </div>
      <span class="chev">›</span>
    </a>` : ''}

    <h2 class="section-title">${t('promos')}</h2>
    <div class="h-scroll">
      ${PROMOS.map((p) => `
        <div class="promo">
          <div class="promo-icon">${p.icon}</div>
          <div class="promo-title">${esc(p[lang].title)}</div>
          <div class="promo-text">${esc(p[lang].text)}</div>
        </div>`).join('')}
    </div>

    <h2 class="section-title">${t('categories')}</h2>
    <div class="cat-grid">
      ${CATEGORIES.map((c) => `
        <a class="cat" href="#/services?cat=${c}">
          <span class="cat-icon">${CAT_ICONS[c]}</span>
          <span>${t('cat_' + c)}</span>
        </a>`).join('')}
    </div>

    <div class="section-row">
      <h2 class="section-title">${t('popular')}</h2>
      <a href="#/services" class="link">${t('see_all')} ›</a>
    </div>
    <div class="list">${popular.map(serviceCard).join('')}</div>

    <div class="section-row">
      <h2 class="section-title">${t('our_masters')}</h2>
      <a href="#/masters" class="link">${t('see_all')} ›</a>
    </div>
    <div class="h-scroll">
      ${masters.map((m) => `
        <a class="master-chip" href="#/master/${m.id}">
          ${avatar(m, 'lg')}
          <div class="small center"><b>${esc(m.name.split(' ')[0])}</b></div>
          <div class="muted xsmall center">${esc(loc(m, 'role'))}</div>
        </a>`).join('')}
    </div>

    <h2 class="section-title">${t('our_branches')}</h2>
    <div class="list">${branches.map(branchCard).join('')}</div>

    <div class="quick-contacts">
      <a class="btn btn-light" href="tel:${CONFIG.SALON.phone}">📞 ${t('call')}</a>
      <a class="btn btn-light" href="https://wa.me/${CONFIG.SALON.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp</a>
      <a class="btn btn-light" href="https://instagram.com/${CONFIG.SALON.instagram}" target="_blank" rel="noopener">📷 Instagram</a>
    </div>`,
  };
}
