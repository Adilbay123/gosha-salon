// Экран 6 — Онлайн-запись: филиал → услуга → мастер → дата и время → контакты
import { t, loc, fmtPrice, fmtDate, fmtDateShort } from '../i18n.js';
import { repo, getCatalog } from '../data/repository.js';
import { CONFIG } from '../config.js';
import { toDateStr, addDays } from '../logic/dates.js';
import { freeSlots } from '../logic/slots.js';
import { validateBooking, normalizePhone, MAX_DAYS_AHEAD } from '../logic/validation.js';
import { $, $$, esc, avatar, showErrors, toast, errorText, getClient, setClient, downloadIcs } from '../ui/helpers.js';
import { pageHeader } from '../ui/components.js';

export async function render({ query }) {
  const { services, masters, branches } = await getCatalog();
  const client = getClient();
  const today = toDateStr();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  const presetMaster = masters.find((m) => m.id === Number(query.master));
  const hasBranch = (id) => branches.some((b) => b.id === Number(id));
  const state = {
    branchId: hasBranch(query.branch) ? Number(query.branch)
      : presetMaster && hasBranch(presetMaster.branch_id) ? Number(presetMaster.branch_id)
      : hasBranch(client.branchId) ? Number(client.branchId)
      : branches.length === 1 ? branches[0].id : '',
    serviceId: services.some((s) => s.id === Number(query.service)) ? Number(query.service) : '',
    masterId: presetMaster ? presetMaster.id : '',
    date: new Date().getHours() >= 19 ? addDays(today, 1) : today, // вечером сразу предлагаем завтра
    time: '',
  };

  const html = `
    ${pageHeader(t('booking_title'))}
    <form id="book-form" class="form" novalidate>
      <div class="card step">
        <div class="step-head"><span class="step-num">1</span>${t('step_branch')}</div>
        <div class="field" data-field="branch">
          <div class="branch-pick">
            ${branches.map((b) => `
              <button type="button" class="bp ${b.id === state.branchId ? 'active' : ''}" data-branch="${b.id}">
                <b>📍 ${esc(loc(b, 'name'))}</b><span class="xsmall muted">${esc(loc(b, 'address'))}</span>
              </button>`).join('')}
          </div>
        </div>
      </div>

      <div class="card step">
        <div class="step-head"><span class="step-num">2</span>${t('step_service')}</div>
        <div class="field" data-field="service">
          <select name="service" id="f-service" aria-label="${t('step_service')}"></select>
          <div class="muted small" id="f-service-note"></div>
        </div>
      </div>

      <div class="card step">
        <div class="step-head"><span class="step-num">3</span>${t('step_master')}</div>
        <div class="field" data-field="master"><div class="master-pick" id="f-masters"></div></div>
      </div>

      <div class="card step">
        <div class="step-head"><span class="step-num">4</span>${t('step_datetime')}</div>
        <div class="field" data-field="date">
          <div class="h-scroll days" id="f-days">
            ${days.map((d) => `<button type="button" class="day ${d === state.date ? 'active' : ''}" data-date="${d}">
              <span class="xsmall">${fmtDateShort(d).split(' ')[0]}</span><b>${Number(d.slice(8))}</b></button>`).join('')}
          </div>
          <label class="xsmall muted" for="f-date">${t('date')}</label>
          <input type="date" id="f-date" min="${today}" max="${addDays(today, MAX_DAYS_AHEAD)}" value="${state.date}">
        </div>
        <div class="field" data-field="time">
          <div class="muted small">${t('free_slots')}</div>
          <div class="slots" id="f-slots"></div>
        </div>
      </div>

      <div class="card step">
        <div class="step-head"><span class="step-num">5</span>${t('step_contacts')}</div>
        <div class="field" data-field="name">
          <label for="f-name">${t('your_name')}</label>
          <input id="f-name" name="name" autocomplete="given-name" maxlength="40" value="${esc(client.name || '')}">
        </div>
        <div class="field" data-field="phone">
          <label for="f-phone">${t('phone')}</label>
          <input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="${t('phone_ph')}" value="${esc(client.phone || '')}">
        </div>
        <div class="field" data-field="comment">
          <label for="f-comment">${t('comment')}</label>
          <textarea id="f-comment" name="comment" rows="2" maxlength="300" placeholder="${t('comment_ph')}"></textarea>
        </div>
      </div>

      <div class="summary card" id="f-summary"></div>
      <button class="btn btn-primary btn-block btn-lg" type="submit">${t('confirm_booking')}</button>
    </form>`;

  return {
    html,
    mount(root) {
      const form = $('#book-form', root);
      const service = () => services.find((s) => s.id === Number(state.serviceId));
      const branch = () => branches.find((b) => b.id === Number(state.branchId));
      const branchMasters = () => masters.filter((m) => !state.branchId || Number(m.branch_id) === Number(state.branchId));

      function drawServices() {
        const cats = new Set(branchMasters().flatMap((m) => m.categories));
        const list = services.filter((s) => cats.has(s.category) && (!presetMaster || presetMaster.categories.includes(s.category)));
        const note = $('#f-service-note', root);
        note.textContent = '';
        if (state.serviceId && !list.some((s) => s.id === Number(state.serviceId))) {
          note.textContent = t('no_service_in_branch');
          state.serviceId = '';
        }
        $('#f-service', root).innerHTML = `<option value="">${t('choose')}</option>` + list.map((s) =>
          `<option value="${s.id}" ${s.id === Number(state.serviceId) ? 'selected' : ''}>${esc(s.icon)} ${esc(loc(s, 'name'))} — ${fmtPrice(s.price)}</option>`).join('');
      }

      function drawMasters() {
        const s = service();
        const list = s ? branchMasters().filter((m) => m.categories.includes(s.category)) : [];
        if (!list.some((m) => m.id === Number(state.masterId))) state.masterId = list.length === 1 ? list[0].id : '';
        $('#f-masters', root).innerHTML = !state.branchId
          ? `<p class="muted small">${t('err_branch')}</p>`
          : !s ? `<p class="muted small">${t('err_service')}</p>`
          : list.length ? list.map((m) => `
            <button type="button" class="mp ${m.id === Number(state.masterId) ? 'active' : ''}" data-master="${m.id}">
              ${avatar(m, 'sm')}
              <span class="small"><b>${esc(m.name.split(' ')[0])}</b><br><span class="muted xsmall">${esc(loc(m, 'role'))}</span></span>
            </button>`).join('')
          : `<p class="muted small">${t('no_masters_branch')}</p>`;
        $$('[data-master]', root).forEach((b) => b.addEventListener('click', () => {
          state.masterId = Number(b.dataset.master);
          state.time = '';
          drawMasters();
          drawSlots();
        }));
      }

      let slotReq = 0;
      async function drawSlots() {
        const box = $('#f-slots', root);
        const s = service();
        if (!s || !state.masterId || !state.date) {
          box.innerHTML = `<p class="muted small">${t('choose_master_first')}</p>`;
          drawSummary();
          return;
        }
        box.innerHTML = `<div class="spinner sm"></div>`;
        const req = ++slotReq;
        try {
          const busy = await repo.getBusy(state.masterId, state.date);
          if (req !== slotReq) return; // пользователь уже выбрал другое
          const slots = freeSlots(busy, s.duration, state.date);
          if (!slots.includes(state.time)) state.time = '';
          box.innerHTML = slots.length
            ? slots.map((x) => `<button type="button" class="slot ${x === state.time ? 'active' : ''}" data-time="${x}">${x}</button>`).join('')
            : `<p class="muted small">${t('no_slots')}</p>`;
          $$('[data-time]', box).forEach((b) => b.addEventListener('click', () => {
            state.time = b.dataset.time;
            $$('[data-time]', box).forEach((x) => x.classList.toggle('active', x === b));
            drawSummary();
          }));
        } catch (err) {
          box.innerHTML = `<p class="error-text small">${errorText(err)}</p>`;
        }
        drawSummary();
      }

      function drawSummary() {
        const s = service();
        const m = masters.find((x) => x.id === Number(state.masterId));
        const b = branch();
        $('#f-summary', root).innerHTML = s ? `
          <div class="row between"><span>${esc(loc(s, 'name'))}</span><b>${fmtPrice(s.price)}</b></div>
          ${b ? `<div class="muted small">📍 ${esc(loc(b, 'name'))}</div>` : ''}
          <div class="muted small">${m ? esc(m.name) + ' · ' : ''}${fmtDate(state.date)}${state.time ? ' · ' + state.time : ''} · ${s.duration} ${t('min')}</div>`
          : `<span class="muted small">${t('total')}: —</span>`;
      }

      function setDate(d) {
        state.date = d;
        state.time = '';
        $('#f-date', root).value = d;
        $$('[data-date]', root).forEach((x) => x.classList.toggle('active', x.dataset.date === d));
        drawSlots();
      }

      $$('[data-branch]', root).forEach((b) => b.addEventListener('click', () => {
        state.branchId = Number(b.dataset.branch);
        state.time = '';
        $$('[data-branch]', root).forEach((x) => x.classList.toggle('active', x === b));
        drawServices();
        drawMasters();
        drawSlots();
      }));
      $('#f-service', root).addEventListener('change', (e) => {
        state.serviceId = e.target.value;
        state.time = '';
        $('#f-service-note', root).textContent = '';
        drawMasters();
        drawSlots();
      });
      $$('[data-date]', root).forEach((b) => b.addEventListener('click', () => setDate(b.dataset.date)));
      $('#f-date', root).addEventListener('change', (e) => e.target.value && setDate(e.target.value));

      drawServices();
      drawMasters();
      drawSlots();

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
          name: $('#f-name', root).value, phone: $('#f-phone', root).value, comment: $('#f-comment', root).value,
          branchId: state.branchId, serviceId: state.serviceId, masterId: state.masterId, date: state.date, time: state.time,
        };
        if (!showErrors(form, validateBooking(data, today))) return;
        const phone = normalizePhone(data.phone);
        const btn = form.querySelector('[type=submit]');
        btn.disabled = true;
        btn.textContent = t('loading');
        try {
          await repo.createBooking({ ...data, phone });
          setClient({ ...getClient(), name: data.name.trim(), phone, branchId: state.branchId });
          showSuccess(root, { ...data, phone }, service(), masters.find((m) => m.id === Number(state.masterId)), branch());
        } catch (err) {
          toast(errorText(err), 'err');
          if (err.code === 'slot_taken') drawSlots();
          btn.disabled = false;
          btn.textContent = t('confirm_booking');
        }
      });
    },
  };
}

function showSuccess(root, b, s, m, br) {
  // меняем адрес без перерисовки: кнопка «＋» снова откроет пустую форму, а обновление страницы покажет «Мои записи»
  history.replaceState(null, '', '#/bookings?new=1');
  const msg = encodeURIComponent(`Саламатсызбы! ${b.name}, ${loc(s, 'name')}, ${b.date} ${b.time}, ${m.name}${br ? ', ' + loc(br, 'name') : ''}`);
  root.innerHTML = `
    <div class="success">
      <div class="success-icon">✓</div>
      <h1>${t('booking_success')}</h1>
      <p class="muted">${t('booking_success_text')}</p>
      <div class="card summary">
        <div class="row between"><span>${esc(loc(s, 'name'))}</span><b>${fmtPrice(s.price)}</b></div>
        <div class="small">${esc(m.name)}</div>
        ${br ? `<div class="small">📍 ${esc(loc(br, 'name'))} — ${esc(loc(br, 'address'))}</div>` : ''}
        <div class="small"><b>${fmtDate(b.date)} · ${b.time}</b></div>
      </div>
      <button class="btn btn-light btn-block" id="ics">📅 ${t('add_calendar')}</button>
      <a class="btn btn-light btn-block" href="https://wa.me/${CONFIG.SALON.whatsapp}?text=${msg}" target="_blank" rel="noopener">💬 ${t('write_whatsapp')}</a>
      <a class="btn btn-primary btn-block" href="#/bookings">${t('my_bookings')}</a>
    </div>`;
  $('#ics', root).addEventListener('click', () => downloadIcs({
    title: `GOSHA: ${loc(s, 'name')} (${m.name})`, date: b.date, time: b.time, duration: s.duration,
    location: br ? loc(br, 'address') : 'GOSHA',
  }));
  window.scrollTo(0, 0);
}
