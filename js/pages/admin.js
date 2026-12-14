// Экран 9 — Панель администратора: аналитика, записи, услуги, мастера
import { t, loc, fmtPrice, fmtDate, fmtDateShort } from '../i18n.js';
import { repo, resetCatalog } from '../data/repository.js';
import { computeAnalytics } from '../logic/analytics.js';
import { toDateStr } from '../logic/dates.js';
import { CATEGORIES, STATUSES, validateService, validateMaster, validateBranch, formatPhone, normalizePhone } from '../logic/validation.js';
import { $, $$, esc, toast, errorText, openModal, confirmDialog, showErrors, avatar, serviceThumb, resizeImage, setRole, getClient } from '../ui/helpers.js';
import { pageHeader, statusBadge, CAT_ICONS } from '../ui/components.js';

const ui = { tab: 'analytics', period: '30', date: undefined, status: 'all', branch: 'all', q: '' };
let charts = [];

export async function render({ rerender }) {
  if (!(await repo.isAdmin())) {
    setRole('');
    return { html: '<div class="loader"><div class="spinner"></div></div>', mount() { location.replace('#/welcome?as=admin'); } };
  }

  const [bookings, services, masters, branches, clients] = await Promise.all([
    repo.getAllBookings(), repo.getServices({ all: true }), repo.getMasters({ all: true }),
    repo.getBranches({ all: true }), repo.getClients(),
  ]);
  const data = { bookings, services, masters, branches, clients };
  const tabs = ['analytics', 'bookings', 'services', 'masters', 'branches', 'clients'];

  return {
    html: `
    <div class="page-head">
      <button class="icon-btn" data-back aria-label="back">‹</button>
      <h1>${t('admin_panel')}</h1>
      <button class="btn btn-sm btn-ghost" id="logout">${t('logout')}</button>
    </div>
    <div class="tabs tabs-scroll">
      ${tabs.map((x) => `<button class="tab ${ui.tab === x ? 'active' : ''}" data-tab="${x}">${t('tab_' + x)}</button>`).join('')}
    </div>
    <div id="tab-body"></div>`,

    mount(root) {
      const body = $('#tab-body', root);
      const draw = () => {
        charts.forEach((c) => c.destroy());
        charts = [];
        const views = { analytics: analyticsTab, bookings: bookingsTab, services: servicesTab, masters: mastersTab, branches: branchesTab, clients: clientsTab };
        views[ui.tab](body, data, rerender);
      };
      $$('[data-tab]', root).forEach((b) => b.addEventListener('click', () => {
        ui.tab = b.dataset.tab;
        $$('[data-tab]', root).forEach((x) => x.classList.toggle('active', x === b));
        draw();
      }));
      $('#logout', root).addEventListener('click', async () => {
        await repo.signOut().catch(() => {});
        setRole('');
        location.hash = getClient().phone ? '#/profile' : '#/welcome';
      });
      draw();
    },
  };
}

// ---------------- Фильтр по филиалу ----------------
const bookingBranch = (b, masters) => Number(b.branch_id ?? masters.find((m) => m.id === Number(b.master_id))?.branch_id);
const filterBranch = (list, masters) => (ui.branch === 'all' ? list : list.filter((b) => bookingBranch(b, masters) === ui.branch));

function branchChips(branches) {
  if (branches.filter((b) => b.active).length < 2) return '';
  return `<div class="chips">
    <button class="chip ${ui.branch === 'all' ? 'active' : ''}" data-fbr="all">${t('all_branches')}</button>
    ${branches.filter((b) => b.active).map((b) => `<button class="chip ${ui.branch === b.id ? 'active' : ''}" data-fbr="${b.id}">📍 ${esc(loc(b, 'name'))}</button>`).join('')}
  </div>`;
}
function bindBranchChips(body, redraw) {
  $$('[data-fbr]', body).forEach((b) => b.addEventListener('click', () => {
    ui.branch = b.dataset.fbr === 'all' ? 'all' : Number(b.dataset.fbr);
    charts.forEach((c) => c.destroy()); charts = [];
    redraw();
  }));
}

// ---------------- Аналитика ----------------
const PINK = '#E75480', WINE = '#8B1E3F', GOLD = '#C9A227';
const PALETTE = ['#E75480', '#8B1E3F', '#C9A227', '#D9668F', '#B04A6E', '#F2A7BF', '#A8576F'];

async function loadChart() {
  if (window.Chart) return window.Chart;
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  const C = window.Chart;
  C.defaults.font.family = getComputedStyle(document.body).fontFamily;
  C.defaults.color = '#7A5566';
  C.defaults.plugins.legend.display = false;
  return C;
}

async function analyticsTab(body, d) {
  const { services, masters, branches } = d;
  const bookings = filterBranch(d.bookings, masters);
  const today = toDateStr();
  const a = computeAnalytics(bookings, ui.period, today);
  const sName = (id) => { const s = services.find((x) => x.id === Number(id)); return s ? loc(s, 'name') : '—'; };
  const mName = (id) => masters.find((x) => x.id === Number(id))?.name.split(' ')[0] || '—';

  body.innerHTML = `
    ${branchChips(branches)}
    <div class="chips">
      ${['today', '7', '30', 'all'].map((p) => `<button class="chip ${ui.period === p ? 'active' : ''}" data-period="${p}">${t('period_' + p)}</button>`).join('')}
    </div>
    <div class="kpis">
      ${kpi('💰', t('kpi_revenue'), fmtPrice(a.revenue), 'accent')}
      ${kpi('🧾', t('kpi_bookings'), a.total - a.cancelled)}
      ${kpi('📊', t('kpi_avg'), fmtPrice(a.avgCheck))}
      ${kpi('❌', t('kpi_cancel'), a.cancelRate + '%')}
      ${kpi('🆕', t('kpi_new'), a.newClients)}
      ${kpi('💖', t('kpi_returning'), a.returningClients)}
    </div>
    <div class="muted small">🗓️ ${t('kpi_upcoming')}: <b>${a.upcoming}</b></div>
    ${ui.period !== 'today' ? `<div class="card chart-card"><h3>${t('chart_revenue')}</h3><div class="chart-box"><canvas id="c-rev"></canvas></div></div>` : ''}
    <div class="card chart-card"><h3>${t('chart_services')}</h3><div class="chart-box tall"><canvas id="c-svc"></canvas></div></div>
    <div class="card chart-card"><h3>${t('chart_masters')}</h3><div class="chart-box"><canvas id="c-mst"></canvas></div>
      <table class="mini-table">
        ${a.masters.map((m) => `<tr><td>${esc(mName(m.id))}</td><td>${m.count} ${t('bookings_count')}</td><td><b>${fmtPrice(m.revenue)}</b></td></tr>`).join('')}
      </table>
    </div>
    <div class="card chart-card"><h3>${t('chart_hours')}</h3><div class="chart-box"><canvas id="c-hrs"></canvas></div></div>`;

  $$('[data-period]', body).forEach((b) => b.addEventListener('click', () => {
    ui.period = b.dataset.period;
    charts.forEach((c) => c.destroy()); charts = [];
    analyticsTab(body, d);
  }));
  bindBranchChips(body, () => analyticsTab(body, d));

  let Chart;
  try { Chart = await loadChart(); } catch { toast(t('err_network'), 'err'); return; }
  if (!body.isConnected || !$('#c-svc', body)) return;
  const opts = (extra = {}) => ({ responsive: true, maintainAspectRatio: false, ...extra });

  if ($('#c-rev', body)) {
    charts.push(new Chart($('#c-rev', body), {
      type: 'line',
      data: {
        labels: a.revenueByDay.map((d) => fmtDateShort(d.date).split(' ')[1].slice(0, 5)),
        datasets: [{ data: a.revenueByDay.map((d) => d.value), borderColor: PINK, backgroundColor: 'rgba(231,84,128,.15)', fill: true, tension: 0.35, pointRadius: 0, borderWidth: 2 }],
      },
      options: opts({ scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 6 } }, y: { beginAtZero: true, ticks: { callback: (v) => (v >= 1000 ? v / 1000 + 'k' : v) } } },
        plugins: { tooltip: { callbacks: { label: (c) => fmtPrice(c.raw) } } } }),
    }));
  }
  const top = a.topServices.slice(0, 6);
  charts.push(new Chart($('#c-svc', body), {
    type: 'bar',
    data: { labels: top.map((s) => sName(s.id)), datasets: [{ data: top.map((s) => s.count), backgroundColor: PALETTE, borderRadius: 6 }] },
    options: opts({ indexAxis: 'y', scales: { x: { beginAtZero: true, grid: { display: false } }, y: { grid: { display: false }, ticks: { callback(v) { const l = this.getLabelForValue(v); return l.length > 18 ? l.slice(0, 17) + '…' : l; } } } } }),
  }));
  charts.push(new Chart($('#c-mst', body), {
    type: 'bar',
    data: { labels: a.masters.map((m) => mName(m.id)), datasets: [{ data: a.masters.map((m) => m.count), backgroundColor: a.masters.map((m) => masters.find((x) => x.id === Number(m.id))?.color || PINK), borderRadius: 6 }] },
    options: opts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } } }),
  }));
  const maxH = Math.max(...a.peakHours.map((h) => h.count));
  charts.push(new Chart($('#c-hrs', body), {
    type: 'bar',
    data: { labels: a.peakHours.map((h) => `${h.hour}:00`), datasets: [{ data: a.peakHours.map((h) => h.count), backgroundColor: a.peakHours.map((h) => (h.count === maxH && maxH > 0 ? WINE : GOLD)), borderRadius: 6 }] },
    options: opts({ scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } } }),
  }));
}

const kpi = (icon, label, value, cls = '') => `
  <div class="kpi ${cls}"><div class="kpi-label">${icon} ${esc(label)}</div><div class="kpi-val">${esc(value)}</div></div>`;

// ---------------- Записи ----------------
function bookingsTab(body, d) {
  const { bookings, services, masters, branches } = d;
  if (ui.date === undefined) ui.date = toDateStr();
  const list = filterBranch(bookings, masters)
    .filter((b) => (!ui.date || b.date === ui.date) && (ui.status === 'all' || b.status === ui.status))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  body.innerHTML = `
    ${branchChips(branches)}
    <div class="row gap filters">
      <input type="date" id="b-date" value="${ui.date}" aria-label="${t('date')}">
      <select id="b-status" aria-label="${t('filter_status')}">
        <option value="all">${t('all_statuses')}</option>
        ${STATUSES.map((s) => `<option value="${s}" ${ui.status === s ? 'selected' : ''}>${t('status_' + s)}</option>`).join('')}
      </select>
    </div>
    <label class="small row gap"><input type="checkbox" id="b-alldates" ${ui.date ? '' : 'checked'}> ${t('all_dates')}</label>
    <div class="muted small">${ui.date ? fmtDate(ui.date) + ' · ' : ''}${list.length} ${t('bookings_count')}</div>
    <div class="list">
      ${list.slice(0, 200).map((b) => {
        const s = services.find((x) => x.id === Number(b.service_id)) || {};
        const m = masters.find((x) => x.id === Number(b.master_id)) || { name: '—' };
        return `
        <div class="card booking admin-booking">
          <div class="row between"><b>${b.time}${ui.date ? '' : ' · ' + fmtDateShort(b.date)}</b>${statusBadge(b.status)}</div>
          <div>${esc(s.icon || '')} ${esc(loc(s, 'name'))} — <b>${fmtPrice(b.price)}</b></div>
          <div class="small muted">✂️ ${esc(m.name)}${(() => { const br = branches.find((x) => x.id === bookingBranch(b, masters)); return br ? ' · 📍 ' + esc(loc(br, 'name')) : ''; })()}</div>
          <div class="small">👤 ${esc(b.client_name)} · <a href="tel:${esc(b.phone)}">${esc(formatPhone(b.phone))}</a></div>
          ${b.comment ? `<div class="small muted">💬 ${esc(b.comment)}</div>` : ''}
          <select class="status-select" data-id="${esc(b.id)}" aria-label="${t('filter_status')}">
            ${STATUSES.map((st) => `<option value="${st}" ${b.status === st ? 'selected' : ''}>${t('status_' + st)}</option>`).join('')}
          </select>
        </div>`;
      }).join('') || `<p class="muted">${t('no_bookings')}</p>`}
    </div>`;

  const redraw = () => bookingsTab(body, d);
  bindBranchChips(body, redraw);
  $('#b-date', body).addEventListener('change', (e) => { ui.date = e.target.value; redraw(); });
  $('#b-status', body).addEventListener('change', (e) => { ui.status = e.target.value; redraw(); });
  $('#b-alldates', body).addEventListener('change', (e) => { ui.date = e.target.checked ? '' : toDateStr(); redraw(); });
  $$('.status-select', body).forEach((sel) => sel.addEventListener('change', async () => {
    try {
      await repo.updateBookingStatus(sel.dataset.id, sel.value);
      bookings.find((b) => String(b.id) === sel.dataset.id).status = sel.value;
      toast(t('status_changed'));
      redraw();
    } catch (err) { toast(errorText(err), 'err'); }
  }));
}

// ---------------- Услуги (CRUD) ----------------
function servicesTab(body, data, rerender) {
  const list = data.services.filter((s) => s.active);
  body.innerHTML = `
    <button class="btn btn-primary btn-block" id="add">＋ ${t('add')}</button>
    <div class="list">
      ${list.map((s) => `
        <div class="card row gap">
          ${serviceThumb(s)}
          <div class="grow"><b>${esc(loc(s, 'name'))}</b><div class="small muted">${t('cat_' + s.category)} · ${s.duration} ${t('min')} · ${fmtPrice(s.price)}</div></div>
          <button class="icon-btn" data-edit="${s.id}" aria-label="${t('edit')}">✏️</button>
          <button class="icon-btn" data-del="${s.id}" aria-label="${t('delete')}">🗑️</button>
        </div>`).join('')}
    </div>`;
  $('#add', body).addEventListener('click', () => serviceForm({}, rerender));
  $$('[data-edit]', body).forEach((b) => b.addEventListener('click', () => serviceForm(list.find((s) => s.id === Number(b.dataset.edit)), rerender)));
  $$('[data-del]', body).forEach((b) => b.addEventListener('click', async () => {
    if (!(await confirmDialog(t('confirm_delete')))) return;
    try { await repo.deleteService(b.dataset.del); resetCatalog(); toast(t('deleted_ok')); rerender(); } catch (err) { toast(errorText(err), 'err'); }
  }));
}

function serviceForm(s, rerender) {
  const { el, close } = openModal(`
    <h3>${t('service_form')}</h3>
    <form class="form" novalidate>
      <div class="field" data-field="category"><label>${t('category')}</label>
        <select name="category">${CATEGORIES.map((c) => `<option value="${c}" ${s.category === c ? 'selected' : ''}>${CAT_ICONS[c]} ${t('cat_' + c)}</option>`).join('')}</select></div>
      <div class="field" data-field="name_ky"><label>${t('name_ky')}</label><input name="name_ky" value="${esc(s.name_ky)}"></div>
      <div class="field" data-field="name_ru"><label>${t('name_ru')}</label><input name="name_ru" value="${esc(s.name_ru)}"></div>
      <div class="field"><label>${t('desc_ky')}</label><textarea name="desc_ky" rows="2">${esc(s.desc_ky)}</textarea></div>
      <div class="field"><label>${t('desc_ru')}</label><textarea name="desc_ru" rows="2">${esc(s.desc_ru)}</textarea></div>
      <div class="row gap">
        <div class="field grow" data-field="price"><label>${t('price')} (${t('som')})</label><input name="price" type="number" inputmode="numeric" value="${esc(s.price)}"></div>
        <div class="field grow" data-field="duration"><label>${t('duration')}</label>
          <select name="duration">${[30, 60, 90, 120, 150, 180, 240].map((d) => `<option value="${d}" ${Number(s.duration) === d ? 'selected' : ''}>${d} ${t('min')}</option>`).join('')}</select></div>
        <div class="field" style="width:70px"><label>${t('icon')}</label><input name="icon" maxlength="4" value="${esc(s.icon || '✨')}"></div>
      </div>
      ${photoField(s.photo_url)}
      <div class="row gap"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button><button class="btn btn-primary">${t('save')}</button></div>
    </form>`);
  const form = $('form', el);
  bindPhotoField(form, 'services');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.uploading) return;
    const v = Object.fromEntries(new FormData(form));
    delete v.photo_file;
    const data = { ...v, price: Number(v.price), duration: Number(v.duration), id: s.id };
    if (!showErrors(form, validateService(data))) return;
    try { await repo.saveService(data); resetCatalog(); close(); toast(t('saved_ok')); rerender(); } catch (err) { toast(errorText(err), 'err'); }
  });
}

// ---------------- Мастера (CRUD) ----------------
function mastersTab(body, data, rerender) {
  const list = data.masters.filter((m) => m.active);
  body.innerHTML = `
    <button class="btn btn-primary btn-block" id="add">＋ ${t('add')}</button>
    <div class="list">
      ${list.map((m) => `
        <div class="card row gap">
          ${avatar(m)}
          <div class="grow"><b>${esc(m.name)}</b><div class="small muted">${esc(loc(m, 'role'))} · ${m.categories.map((c) => CAT_ICONS[c]).join(' ')}</div>
            <div class="xsmall branch-tag">📍 ${esc(loc(data.branches.find((b) => b.id === Number(m.branch_id)), 'name') || '—')}</div></div>
          <button class="icon-btn" data-edit="${m.id}" aria-label="${t('edit')}">✏️</button>
          <button class="icon-btn" data-del="${m.id}" aria-label="${t('delete')}">🗑️</button>
        </div>`).join('')}
    </div>`;
  const brs = data.branches.filter((b) => b.active);
  $('#add', body).addEventListener('click', () => masterForm({ categories: [], color: '#E75480', branch_id: ui.branch === 'all' ? brs[0]?.id : ui.branch }, brs, rerender));
  $$('[data-edit]', body).forEach((b) => b.addEventListener('click', () => masterForm(list.find((m) => m.id === Number(b.dataset.edit)), brs, rerender)));
  $$('[data-del]', body).forEach((b) => b.addEventListener('click', async () => {
    if (!(await confirmDialog(t('confirm_delete')))) return;
    try { await repo.deleteMaster(b.dataset.del); resetCatalog(); toast(t('deleted_ok')); rerender(); } catch (err) { toast(errorText(err), 'err'); }
  }));
}

function masterForm(m, branches, rerender) {
  const { el, close } = openModal(`
    <h3>${t('master_form')}</h3>
    <form class="form" novalidate>
      <div class="field" data-field="name"><label>${t('full_name')}</label><input name="name" value="${esc(m.name)}"></div>
      <div class="field" data-field="branch_id"><label>${t('branch')}</label>
        <select name="branch_id"><option value="">${t('choose')}</option>${branches.map((b) => `<option value="${b.id}" ${Number(m.branch_id) === b.id ? 'selected' : ''}>${esc(loc(b, 'name'))}</option>`).join('')}</select></div>
      <div class="field" data-field="role_ky"><label>${t('role_ky')}</label><input name="role_ky" value="${esc(m.role_ky)}"></div>
      <div class="field" data-field="role_ru"><label>${t('role_ru')}</label><input name="role_ru" value="${esc(m.role_ru)}"></div>
      <div class="row gap">
        <div class="field grow" data-field="experience"><label>${t('experience_years')}</label><input name="experience" type="number" inputmode="numeric" value="${esc(m.experience ?? 1)}"></div>
        <div class="field"><label>${t('color')}</label><input name="color" type="color" value="${esc(m.color)}"></div>
      </div>
      <div class="field" data-field="categories"><label>${t('categories')}</label>
        <div class="check-grid">${CATEGORIES.map((c) => `<label class="check"><input type="checkbox" name="cat" value="${c}" ${m.categories.includes(c) ? 'checked' : ''}> ${CAT_ICONS[c]} ${t('cat_' + c)}</label>`).join('')}</div>
      </div>
      ${photoField(m.photo_url)}
      <div class="row gap"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button><button class="btn btn-primary">${t('save')}</button></div>
    </form>`);
  const form = $('form', el);
  bindPhotoField(form, 'masters');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.uploading) return;
    const fd = new FormData(form);
    const data = {
      id: m.id, name: fd.get('name').trim(), role_ky: fd.get('role_ky'), role_ru: fd.get('role_ru'),
      experience: Number(fd.get('experience')), color: fd.get('color'), categories: fd.getAll('cat'),
      branch_id: fd.get('branch_id') ? Number(fd.get('branch_id')) : null, photo_url: fd.get('photo_url') || '',
    };
    if (!showErrors(form, validateMaster(data))) return;
    try { await repo.saveMaster(data); resetCatalog(); close(); toast(t('saved_ok')); rerender(); } catch (err) { toast(errorText(err), 'err'); }
  });
}

// ---------------- Фото (услуги и мастера) ----------------
function photoField(url = '') {
  return `
    <div class="field photo-field">
      <label>${t('photo')}</label>
      <div class="photo-row">
        <div class="photo-preview">${url ? `<img src="${esc(url)}" alt="">` : '📷'}</div>
        <div class="photo-actions">
          <label class="btn btn-sm btn-light file-btn">⬆️ <span data-photo-label>${url ? t('change_photo') : t('upload_photo')}</span>
            <input type="file" name="photo_file" accept="image/*" hidden></label>
          <button type="button" class="btn btn-sm btn-danger-ghost" data-photo-remove ${url ? '' : 'hidden'}>${t('remove_photo')}</button>
        </div>
      </div>
      <input type="hidden" name="photo_url" value="${esc(url)}">
    </div>`;
}

function bindPhotoField(form, folder) {
  const input = $('input[type=file]', form);
  const hidden = $('input[name=photo_url]', form);
  const preview = $('.photo-preview', form);
  const removeBtn = $('[data-photo-remove]', form);
  const label = $('[data-photo-label]', form);
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    form.dataset.uploading = '1';
    preview.innerHTML = '<div class="spinner sm"></div>';
    label.textContent = t('uploading');
    try {
      const blob = await resizeImage(file, 800);
      const url = await repo.uploadPhoto(blob, folder);
      hidden.value = url;
      preview.innerHTML = `<img src="${esc(url)}" alt="">`;
      removeBtn.hidden = false;
      label.textContent = t('change_photo');
    } catch (err) {
      console.error(err);
      toast(t('photo_error'), 'err');
      preview.innerHTML = hidden.value ? `<img src="${esc(hidden.value)}" alt="">` : '📷';
      label.textContent = hidden.value ? t('change_photo') : t('upload_photo');
    } finally {
      delete form.dataset.uploading;
      input.value = '';
    }
  });
  removeBtn.addEventListener('click', () => {
    hidden.value = '';
    preview.innerHTML = '📷';
    removeBtn.hidden = true;
    label.textContent = t('upload_photo');
  });
}

// ---------------- Филиалы (CRUD) ----------------
function branchesTab(body, data, rerender) {
  const list = data.branches.filter((b) => b.active);
  body.innerHTML = `
    <button class="btn btn-primary btn-block" id="add">＋ ${t('add')}</button>
    <div class="list">
      ${list.map((b) => {
        const cnt = data.masters.filter((m) => m.active && Number(m.branch_id) === b.id).length;
        return `
        <div class="card row gap">
          <div class="service-icon">📍</div>
          <div class="grow"><b>${esc(loc(b, 'name'))}</b>
            <div class="small muted">${esc(loc(b, 'address'))}</div>
            <div class="xsmall muted">${b.phone ? esc(formatPhone(b.phone)) + ' · ' : ''}👩‍🎨 ${cnt}</div></div>
          <button class="icon-btn" data-edit="${b.id}" aria-label="${t('edit')}">✏️</button>
          <button class="icon-btn" data-del="${b.id}" aria-label="${t('delete')}">🗑️</button>
        </div>`;
      }).join('')}
    </div>`;
  $('#add', body).addEventListener('click', () => branchForm({}, rerender));
  $$('[data-edit]', body).forEach((b) => b.addEventListener('click', () => branchForm(list.find((x) => x.id === Number(b.dataset.edit)), rerender)));
  $$('[data-del]', body).forEach((b) => b.addEventListener('click', async () => {
    if (!(await confirmDialog(t('confirm_delete')))) return;
    try { await repo.deleteBranch(b.dataset.del); resetCatalog(); toast(t('deleted_ok')); rerender(); } catch (err) { toast(errorText(err), 'err'); }
  }));
}

function branchForm(b, rerender) {
  const { el, close } = openModal(`
    <h3>${t('branch_form')}</h3>
    <form class="form" novalidate>
      <div class="field" data-field="name_ky"><label>${t('name_ky')}</label><input name="name_ky" value="${esc(b.name_ky)}"></div>
      <div class="field" data-field="name_ru"><label>${t('name_ru')}</label><input name="name_ru" value="${esc(b.name_ru)}"></div>
      <div class="field" data-field="address_ky"><label>${t('address_ky')}</label><input name="address_ky" value="${esc(b.address_ky)}"></div>
      <div class="field" data-field="address_ru"><label>${t('address_ru')}</label><input name="address_ru" value="${esc(b.address_ru)}"></div>
      <div class="field" data-field="phone"><label>${t('phone')}</label><input name="phone" type="tel" inputmode="tel" placeholder="${t('phone_ph')}" value="${esc(b.phone ? formatPhone(b.phone) : '')}"></div>
      <div class="row gap"><button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button><button class="btn btn-primary">${t('save')}</button></div>
    </form>`);
  const form = $('form', el);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form));
    if (!showErrors(form, validateBranch(v))) return;
    const data = { ...v, phone: v.phone ? normalizePhone(v.phone) : '', id: b.id };
    try { await repo.saveBranch(data); resetCatalog(); close(); toast(t('saved_ok')); rerender(); } catch (err) { toast(errorText(err), 'err'); }
  });
}

// ---------------- Клиенты ----------------
function clientsTab(body, { clients, bookings }) {
  const stats = new Map();
  bookings.forEach((b) => {
    const st = stats.get(b.phone) || { visits: 0, last: '' };
    if (b.status === 'done') { st.visits += 1; if (b.date > st.last) st.last = b.date; }
    stats.set(b.phone, st);
  });
  const draw = () => {
    const q = ui.q.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    const list = clients.filter((c) => !q || c.name.toLowerCase().includes(q) || (digits && c.phone.includes(digits)));
    $('#c-list', body).innerHTML = list.slice(0, 300).map((c) => {
      const st = stats.get(c.phone) || { visits: 0, last: '' };
      return `
        <div class="card row gap">
          <div class="avatar sm" style="--c:#E75480">${esc(c.name.slice(0, 1).toUpperCase())}</div>
          <div class="grow"><b>${esc(c.name)}</b>
            <div class="small"><a href="tel:${esc(c.phone)}">${esc(formatPhone(c.phone))}</a></div>
            <div class="xsmall muted">${t('registered')}: ${esc(String(c.created_at).slice(0, 10))}${st.last ? ' · ' + t('last_visit') + ': ' + esc(st.last) : ''}</div></div>
          <div class="center"><div class="kpi-val small-kpi">${st.visits}</div><div class="xsmall muted">${t('visits')}</div></div>
        </div>`;
    }).join('') || `<p class="muted">${t('nothing_found')}</p>`;
  };
  body.innerHTML = `
    <div class="kpis one">${kpi('👥', t('clients_total'), clients.length, 'accent')}</div>
    <div class="search"><span aria-hidden="true">🔍</span><input type="search" id="c-q" placeholder="${t('search_client')}" value="${esc(ui.q)}"></div>
    <div class="list" id="c-list"></div>`;
  $('#c-q', body).addEventListener('input', (e) => { ui.q = e.target.value; draw(); });
  draw();
}
