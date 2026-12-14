// Экран 8 — Профиль: язык, мои данные, избранное, контакты, вход администратора
import { t, getLang, setLang } from '../i18n.js';
import { repo, getCatalog } from '../data/repository.js';
import { CONFIG } from '../config.js';
import { formatPhone } from '../logic/validation.js';
import { $, esc, getClient, clearClient, getFavs, confirmDialog } from '../ui/helpers.js';
import { serviceCard, masterCard, pageHeader } from '../ui/components.js';

export async function render({ rerender }) {
  const { services, masters, reviews } = await getCatalog();
  const client = getClient();
  const favs = getFavs();
  const favServices = services.filter((s) => favs.services.includes(s.id));
  const favMasters = masters.filter((m) => favs.masters.includes(m.id));
  const lang = getLang();

  return {
    html: `
    ${pageHeader(t('profile_title'), false)}

    <div class="card">
      <div class="row between">
        <b>🌐 ${t('language')}</b>
        <div class="seg">
          <button class="${lang === 'ky' ? 'active' : ''}" data-lang="ky">Кыргызча</button>
          <button class="${lang === 'ru' ? 'active' : ''}" data-lang="ru">Русский</button>
        </div>
      </div>
    </div>

    <div class="card">
      <b>👤 ${t('my_data')}</b>
      ${client.phone ? `
        <p>${esc(client.name || '')}<br><span class="muted">${esc(formatPhone(client.phone))}</span></p>
        <button class="btn btn-sm btn-danger-ghost" id="clear">${t('clear_data')}</button>`
        : `<p class="muted small">${t('not_saved')}</p>`}
    </div>

    <h2 class="section-title">♥ ${t('favorites')}</h2>
    ${favServices.length + favMasters.length ? `
      <div class="list">${favServices.map(serviceCard).join('')}${favMasters.map((m) => masterCard(m, reviews)).join('')}</div>`
      : `<p class="muted small">${t('no_favorites')}</p>`}

    <h2 class="section-title">${t('contacts')}</h2>
    <div class="card contact-list">
      <div>📍 <span class="muted small">${t('address')}</span><br>${t('address_val')}</div>
      <div>🕘 <span class="muted small">${t('work_hours')}</span><br>${t('work_hours_val')}</div>
      <div>📞 <a href="tel:${CONFIG.SALON.phone}">${formatPhone(CONFIG.SALON.phone)}</a></div>
      <div>📷 <a href="https://instagram.com/${CONFIG.SALON.instagram}" target="_blank" rel="noopener">@${CONFIG.SALON.instagram}</a></div>
      <div class="row gap wrap">
        <a class="btn btn-sm btn-light" href="https://wa.me/${CONFIG.SALON.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp</a>
        <a class="btn btn-sm btn-light" href="${CONFIG.SALON.map2gis}" target="_blank" rel="noopener">📍 ${t('map')}</a>
      </div>
    </div>

    <a class="card admin-link" href="#/admin">🔐 ${t('admin_panel')} <span class="chev">›</span></a>
    <p class="muted xsmall center">${repo.mode === 'local' ? '⚠️ ' + t('demo_mode') : '✅ ' + t('db_mode')}<br>GOSHA · ${t('app_version')} ${CONFIG.VERSION}</p>`,

    mount(root) {
      root.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
      $('#clear', root)?.addEventListener('click', async () => {
        if (await confirmDialog(t('clear_data') + '?')) { clearClient(); rerender(); }
      });
    },
  };
}
