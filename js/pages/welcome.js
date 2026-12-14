// Экран входа: клиент входит по номеру телефона, администратор — по email и паролю
import { t, getLang, setLang } from '../i18n.js';
import { repo, resetCatalog } from '../data/repository.js';
import { validateClient, normalizePhone } from '../logic/validation.js';
import { $, $$, esc, showErrors, toast, errorText, getClient, setClient, setRole } from '../ui/helpers.js';

export async function render({ query }) {
  const client = getClient();
  const tab = query.as === 'admin' ? 'admin' : 'client';
  const local = repo.mode === 'local';
  const lang = getLang();

  return {
    html: `
    <section class="welcome">
      <div class="hero welcome-hero">
        <div class="hero-deco" aria-hidden="true"></div>
        <div class="logo-big">GOSHA</div>
        <div class="hero-sub">${t('tagline')}</div>
        <h1 class="hero-title">${t('welcome_title')}</h1>
        <p class="hero-text">${t('welcome_text')}</p>
      </div>

      <div class="seg seg-big" role="tablist">
        <button role="tab" data-role="client" class="${tab === 'client' ? 'active' : ''}">👤 ${t('role_client')}</button>
        <button role="tab" data-role="admin" class="${tab === 'admin' ? 'active' : ''}">🔐 ${t('role_admin')}</button>
      </div>

      <form class="card form" id="client-form" novalidate ${tab === 'admin' ? 'hidden' : ''}>
        <h3>${t('client_login_title')}</h3>
        <p class="muted small">${t('client_login_hint')}</p>
        <div class="field" data-field="name">
          <label for="w-name">${t('your_name')}</label>
          <input id="w-name" autocomplete="given-name" maxlength="40" value="${esc(client.name || '')}">
        </div>
        <div class="field" data-field="phone">
          <label for="w-phone">${t('phone')}</label>
          <input id="w-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="${t('phone_ph')}" value="${esc(client.phone || '')}">
        </div>
        <button class="btn btn-primary btn-block btn-lg">${t('enter')}</button>
      </form>

      <form class="card form" id="admin-form" novalidate ${tab === 'client' ? 'hidden' : ''}>
        <h3>${t('admin_login')}</h3>
        ${local ? '' : `<div class="field" data-field="email"><label for="w-email">${t('email')}</label><input id="w-email" type="email" autocomplete="username"></div>`}
        <div class="field" data-field="password"><label for="w-pass">${t('password')}</label><input id="w-pass" type="password" autocomplete="current-password"></div>
        ${local ? `<p class="muted xsmall">${t('demo_password_hint')}</p>` : ''}
        <button class="btn btn-primary btn-block btn-lg">${t('login')}</button>
      </form>

      <div class="seg center-x">
        <button class="${lang === 'ky' ? 'active' : ''}" data-lang="ky">Кыргызча</button>
        <button class="${lang === 'ru' ? 'active' : ''}" data-lang="ru">Русский</button>
      </div>
    </section>`,

    mount(root) {
      const cf = $('#client-form', root);
      const af = $('#admin-form', root);
      $$('[data-role]', root).forEach((b) => b.addEventListener('click', () => {
        $$('[data-role]', root).forEach((x) => x.classList.toggle('active', x === b));
        cf.hidden = b.dataset.role !== 'client';
        af.hidden = b.dataset.role !== 'admin';
      }));
      $$('[data-lang]', root).forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

      cf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = { name: $('#w-name', root).value.trim(), phone: $('#w-phone', root).value };
        if (!showErrors(cf, validateClient(data))) return;
        const phone = normalizePhone(data.phone);
        const btn = cf.querySelector('button');
        btn.disabled = true;
        try {
          await repo.registerClient(data.name, phone);
          setClient({ name: data.name, phone });
          setRole('client');
          location.hash = '#/';
        } catch (err) {
          toast(errorText(err), 'err');
          btn.disabled = false;
        }
      });

      af.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = af.querySelector('button');
        btn.disabled = true;
        try {
          await repo.signIn($('#w-email', root)?.value.trim() || '', $('#w-pass', root).value);
          setRole('admin');
          resetCatalog();
          location.hash = '#/admin';
        } catch (err) {
          showErrors(af, { password: err.code === 'login' ? 'login_error' : 'err_network' });
          btn.disabled = false;
        }
      });
    },
  };
}
