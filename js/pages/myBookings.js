// Экран 7 — Мои записи: просмотр, перенос (Update), отмена, бонусы
import { t, loc, fmtPrice, fmtDate, fmtDateShort } from '../i18n.js';
import { repo, getCatalog } from '../data/repository.js';
import { toDateStr, addDays } from '../logic/dates.js';
import { freeSlots } from '../logic/slots.js';
import { normalizePhone, formatPhone } from '../logic/validation.js';
import { loyalty, LOYALTY_EVERY } from '../logic/analytics.js';
import { $, $$, esc, toast, errorText, getClient, setClient, confirmDialog, openModal, showErrors, downloadIcs } from '../ui/helpers.js';
import { pageHeader, statusBadge, emptyState } from '../ui/components.js';

export async function render({ rerender }) {
  const client = getClient();
  if (!client.phone) return phoneForm(rerender);

  const { services, masters, branches } = await getCatalog();
  const all = await repo.getMyBookings(client.phone);
  const today = toDateStr();
  const byKey = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
  const upcoming = all.filter((b) => b.date >= today && ['pending', 'confirmed'].includes(b.status)).sort(byKey);
  const history = all.filter((b) => !upcoming.includes(b)).sort(byKey).reverse();
  const loy = loyalty(all);

  const card = (b, actions) => {
    const s = services.find((x) => x.id === Number(b.service_id)) || {};
    const m = masters.find((x) => x.id === Number(b.master_id)) || { name: '—' };
    const br = branches.find((x) => x.id === Number(b.branch_id ?? m.branch_id));
    return `
      <div class="card booking" data-id="${esc(b.id)}">
        <div class="row between">
          <b>${esc(s.icon || '')} ${esc(loc(s, 'name'))}</b>
          ${statusBadge(b.status)}
        </div>
        <div class="small">${esc(m.name)}${br ? ` · <span class="muted">📍 ${esc(loc(br, 'name'))}</span>` : ''}</div>
        <div class="row between small">
          <span>📅 ${fmtDate(b.date)} · <b>${b.time}</b></span>
          <b>${fmtPrice(b.price)}</b>
        </div>
        ${actions ? `
        <div class="row gap actions">
          <button class="btn btn-sm btn-light" data-act="move">${t('reschedule')}</button>
          <button class="btn btn-sm btn-light" data-act="ics">📅</button>
          <button class="btn btn-sm btn-danger-ghost" data-act="cancel">${t('cancel_booking')}</button>
        </div>` : b.status === 'done' ? `
        <a class="link small" href="#/master/${b.master_id}">★ ${t('leave_review')}</a>` : ''}
      </div>`;
  };

  return {
    html: `
    ${pageHeader(t('my_bookings'), false)}
    <div class="card loyalty">
      <div class="row between"><b>⭐ ${t('loyalty_title')}</b><span class="muted small">${loy.visits} ${t('visits')}</span></div>
      <div class="dots">${Array.from({ length: LOYALTY_EVERY }, (_, i) => `<span class="dot ${i < loy.inCycle ? 'on' : ''} ${i === LOYALTY_EVERY - 1 ? 'gift' : ''}">${i === LOYALTY_EVERY - 1 ? '🎁' : ''}</span>`).join('')}</div>
      <div class="small">${loy.nextIsDiscount ? t('loyalty_next') : t('loyalty_left', { n: loy.left })}</div>
    </div>

    <div class="muted small">📱 ${esc(formatPhone(client.phone))}</div>
    <h2 class="section-title">${t('upcoming')}</h2>
    <div class="list">${upcoming.length ? upcoming.map((b) => card(b, true)).join('') : emptyState('🗓️', t('no_bookings'))}</div>
    <a class="btn btn-primary btn-block" href="#/book">${t('book_now')}</a>
    <h2 class="section-title">${t('history')}</h2>
    <div class="list">${history.length ? history.map((b) => card(b, false)).join('') : `<p class="muted">${t('no_bookings')}</p>`}</div>`,

    mount(root) {
      $$('.booking [data-act]', root).forEach((btn) => btn.addEventListener('click', async () => {
        const b = all.find((x) => String(x.id) === btn.closest('.booking').dataset.id);
        const s = services.find((x) => x.id === Number(b.service_id));
        const m = masters.find((x) => x.id === Number(b.master_id));
        const br = branches.find((x) => x.id === Number(b.branch_id ?? m?.branch_id));
        if (btn.dataset.act === 'cancel') {
          if (!(await confirmDialog(t('confirm_cancel')))) return;
          try {
            await repo.cancelMyBooking(b.id, client.phone);
            toast(t('cancelled_ok'));
            rerender();
          } catch (err) { toast(errorText(err), 'err'); }
        }
        if (btn.dataset.act === 'ics') {
          downloadIcs({ title: `GOSHA: ${loc(s, 'name')} (${m?.name})`, date: b.date, time: b.time, duration: b.duration, location: br ? loc(br, 'address') : 'GOSHA' });
        }
        if (btn.dataset.act === 'move') rescheduleModal(b, client.phone, rerender);
      }));
    },
  };
}

function phoneForm(rerender) {
  return {
    html: `
      ${pageHeader(t('my_bookings'), false)}
      <form class="card form" id="phone-form" novalidate>
        <p>${t('enter_phone')}</p>
        <div class="field" data-field="phone">
          <input id="p-phone" type="tel" inputmode="tel" placeholder="${t('phone_ph')}" autocomplete="tel">
        </div>
        <button class="btn btn-primary btn-block">${t('show')}</button>
      </form>`,
    mount(root) {
      const form = $('#phone-form', root);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = normalizePhone($('#p-phone', root).value);
        if (!showErrors(form, phone ? {} : { phone: 'err_phone' })) return;
        setClient({ ...getClient(), phone });
        rerender();
      });
    },
  };
}

function rescheduleModal(b, phone, rerender) {
  const today = toDateStr();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  let date = b.date >= today ? b.date : today;
  let time = '';
  const { el, close } = openModal(`
    <h3>${t('reschedule')}</h3>
    <div class="h-scroll days">
      ${days.map((d) => `<button type="button" class="day ${d === date ? 'active' : ''}" data-date="${d}">
        <span class="xsmall">${fmtDateShort(d).split(' ')[0]}</span><b>${Number(d.slice(8))}</b></button>`).join('')}
    </div>
    <div class="slots" id="m-slots"></div>
    <div class="row gap">
      <button class="btn btn-ghost" data-close>${t('cancel')}</button>
      <button class="btn btn-primary" id="m-save" disabled>${t('save')}</button>
    </div>`);

  async function draw() {
    const box = $('#m-slots', el);
    box.innerHTML = '<div class="spinner sm"></div>';
    try {
      // своё текущее время не считаем занятым
      const busy = (await repo.getBusy(b.master_id, date)).filter((x) => !(date === b.date && x.time === b.time));
      const slots = freeSlots(busy, b.duration, date);
      box.innerHTML = slots.length
        ? slots.map((x) => `<button type="button" class="slot" data-time="${x}">${x}</button>`).join('')
        : `<p class="muted small">${t('no_slots')}</p>`;
      $$('[data-time]', box).forEach((btn) => btn.addEventListener('click', () => {
        time = btn.dataset.time;
        $$('[data-time]', box).forEach((x) => x.classList.toggle('active', x === btn));
        $('#m-save', el).disabled = false;
      }));
    } catch (err) { box.innerHTML = `<p class="error-text">${errorText(err)}</p>`; }
  }
  $$('[data-date]', el).forEach((btn) => btn.addEventListener('click', () => {
    date = btn.dataset.date; time = '';
    $('#m-save', el).disabled = true;
    $$('[data-date]', el).forEach((x) => x.classList.toggle('active', x === btn));
    draw();
  }));
  $('#m-save', el).addEventListener('click', async () => {
    try {
      await repo.rescheduleMyBooking(b.id, phone, date, time);
      close();
      toast(t('rescheduled_ok'));
      rerender();
    } catch (err) { toast(errorText(err), 'err'); draw(); }
  });
  draw();
}
