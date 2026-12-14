// Экран 8 — Профиль: язык, мои данные, избранное, контакты, вход администратора
import { t, getLang, setLang } from '../i18n.js';
import { repo, getCatalog } from '../data/repository.js';
import { CONFIG } from '../config.js';
import { formatPhone } from '../logic/validation.js';
import { $, esc, getClient, clearClient, getFavs, confirmDialog, getRole } from '../ui/helpers.js';
import { serviceCard, masterCard, pageHeader, branchCard } from '../ui/components.js';

export async function render({ rerender }) {
  const { services, masters, reviews, branches } = await getCatalog();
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

    <div class="card row between">
      <div>
        <b>👤 ${esc(client.name || t('role_admin'))}</b>
        ${client.phone ? `<div class="muted small">${esc(formatPhone(client.phone))}</div>` : ''}
      </div>
      <button class="btn btn-sm btn-danger-ghost" id="logout">${t('logout_client')}</button>
    </div>
    ${getRole() === 'admin' ? `<a class="card admin-link" href="#/admin">🔐 ${t('admin_panel')} <span class="chev">›</span></a>` : ''}

    <h2 class="section-title">♥ ${t('favorites')}</h2>
    ${favServices.length + favMasters.length ? `
      <div class="list">${favServices.map(serviceCard).join('')}${favMasters.map((m) => masterCard(m, reviews, branches)).join('')}</div>`
      : `<p class="muted small">${t('no_favorites')}</p>`}

    <h2 class="section-title">${t('our_branches')}</h2>
    <div class="list">${branches.map(branchCard).join('')}</div>

    <h2 class="section-title">${t('contacts')}</h2>
    <div class="card contact-list">
      <div>🕘 <span class="muted small">${t('work_hours')}</span><br>${t('work_hours_val')}</div>
      <div>📞 <a href="tel:${CONFIG.SALON.phone}">${formatPhone(CONFIG.SALON.phone)}</a></div>
      <div>📷 <a href="https://instagram.com/${CONFIG.SALON.instagram}" target="_blank" rel="noopener">@${CONFIG.SALON.instagram}</a></div>
      <div class="row gap wrap">
        <a class="btn btn-sm btn-light" href="https://wa.me/${CONFIG.SALON.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp</a>
      </div>
    </div>

    <p class="muted xsmall center">${repo.mode === 'local' ? '⚠️ ' + t('demo_mode') + '<br>' : ''}GOSHA · ${t('app_version')} ${CONFIG.VERSION}</p>`,

    mount(root) {
      root.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
      $('#logout', root).addEventListener('click', async () => {
        if (!(await confirmDialog(t('logout_client') + '?'))) return;
        if (getRole() === 'admin') await repo.signOut().catch(() => {});
        clearClient();
        location.hash = '#/welcome';
      });
    },
  };
}
