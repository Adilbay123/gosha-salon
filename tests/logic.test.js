// Модульные тесты бизнес-логики: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, validateBooking, validateReview, validateService, validateMaster, validateBranch, validateClient, isValidName } from '../js/logic/validation.js';
import { freeSlots, isSlotFree } from '../js/logic/slots.js';
import { computeAnalytics, loyalty, masterRating } from '../js/logic/analytics.js';
import { addDays } from '../js/logic/dates.js';
import { generateDemoBookings } from '../js/data/seed.js';

const TODAY = '2026-12-14';

test('номер телефона приводится к +996XXXXXXXXX', () => {
  assert.equal(normalizePhone('0555 123 456'), '+996555123456');
  assert.equal(normalizePhone('+996 (700) 12-34-56'), '+996700123456');
  assert.equal(normalizePhone('555123456'), '+996555123456');
  assert.equal(normalizePhone('12345'), null);
  assert.equal(normalizePhone(''), null);
});

test('имя: кириллица и латиница, 2–40 букв', () => {
  assert.ok(isValidName('Айгерим'));
  assert.ok(isValidName('Anna Lee'));
  assert.ok(!isValidName('А'));
  assert.ok(!isValidName('<script>'));
  assert.ok(!isValidName('   '));
});

test('валидация записи: пустая форма даёт все ошибки', () => {
  const e = validateBooking({}, TODAY);
  assert.deepEqual(Object.keys(e).sort(), ['branch', 'date', 'master', 'name', 'phone', 'service', 'time']);
});

test('валидация записи: корректные данные проходят', () => {
  const e = validateBooking({ name: 'Айжан', phone: '0555123456', branchId: 1, serviceId: 1, masterId: 1, date: TODAY, time: '10:00' }, TODAY);
  assert.deepEqual(e, {});
});

test('нельзя записаться в прошлое или дальше 30 дней', () => {
  const base = { name: 'Айжан', phone: '0555123456', branchId: 1, serviceId: 1, masterId: 1, time: '10:00' };
  assert.ok(validateBooking({ ...base, date: addDays(TODAY, -1) }, TODAY).date);
  assert.ok(validateBooking({ ...base, date: addDays(TODAY, 31) }, TODAY).date);
  assert.ok(!validateBooking({ ...base, date: addDays(TODAY, 30) }, TODAY).date);
});

test('отзыв: оценка 1–5 и текст 3–500 символов', () => {
  assert.deepEqual(validateReview({ name: 'Асель', rating: 5, text: 'Супер!' }), {});
  assert.ok(validateReview({ name: 'Асель', rating: 0, text: 'ok' }).rating);
  assert.ok(validateReview({ name: 'Асель', rating: 3, text: 'ok' }).text);
});

test('услуга и мастер: валидация админ-форм', () => {
  assert.deepEqual(validateService({ category: 'hair', name_ky: 'Кыркуу', name_ru: 'Стрижка', price: 500, duration: 30 }), {});
  const e = validateService({ category: 'x', name_ky: '', name_ru: 'ab', price: 50, duration: 45 });
  assert.deepEqual(Object.keys(e).sort(), ['category', 'duration', 'name_ky', 'name_ru', 'price']);
  assert.ok(validateMaster({ name: 'Айгерим', role_ky: 'Чебер', role_ru: 'Мастер', experience: 3, categories: [] }).categories);
  assert.ok(validateMaster({ name: 'Айгерим', role_ky: 'Чебер', role_ru: 'Мастер', experience: 3, categories: ['hair'] }).branch_id);
  assert.deepEqual(validateMaster({ name: 'Айгерим', role_ky: 'Чебер', role_ru: 'Мастер', experience: 3, categories: ['hair'], branch_id: 1 }), {});
});

test('свободные слоты: занятое время не предлагается', () => {
  const now = new Date(2026, 11, 13, 12, 0); // вчера — все слоты сегодня доступны
  const slots = freeSlots([{ time: '10:00', duration: 60 }], 60, TODAY, now);
  assert.ok(!slots.includes('10:00'));
  assert.ok(!slots.includes('09:30')); // пересекается с 10:00
  assert.ok(!slots.includes('10:30'));
  assert.ok(slots.includes('09:00'));
  assert.ok(slots.includes('11:00'));
  assert.equal(slots.at(-1), '19:00'); // 60 мин должны закончиться до 20:00
});

test('свободные слоты: сегодня прошедшее время скрыто', () => {
  const now = new Date(2026, 11, 14, 15, 10);
  const slots = freeSlots([], 30, TODAY, now);
  assert.equal(slots[0], '16:00'); // 15:10 + 30 мин запаса
});

test('isSlotFree: границы рабочего дня', () => {
  assert.ok(!isSlotFree([], '19:30', 60));
  assert.ok(isSlotFree([], '19:30', 30));
  assert.ok(!isSlotFree([], '08:30', 30));
});

test('демо-записи не пересекаются у одного мастера', () => {
  const list = generateDemoBookings(TODAY).filter((b) => b.status !== 'cancelled');
  const byKey = new Map();
  for (const b of list) {
    const k = `${b.master_id}|${b.date}`;
    byKey.set(k, [...(byKey.get(k) || []), b]);
  }
  for (const day of byKey.values()) {
    for (const b of day) {
      const others = day.filter((x) => x !== b);
      assert.ok(isSlotFree(others, b.time, b.duration), `пересечение ${b.date} ${b.time}`);
    }
  }
});

test('аналитика: выручка, средний чек, процент отмен', () => {
  const b = [
    { date: TODAY, time: '10:00', price: 1000, status: 'done', phone: '1', service_id: 1, master_id: 1 },
    { date: TODAY, time: '11:00', price: 2000, status: 'done', phone: '2', service_id: 1, master_id: 2 },
    { date: TODAY, time: '12:00', price: 500, status: 'cancelled', phone: '3', service_id: 2, master_id: 1 },
    { date: addDays(TODAY, -10), time: '10:00', price: 700, status: 'done', phone: '1', service_id: 2, master_id: 1 },
    { date: addDays(TODAY, 2), time: '10:00', price: 700, status: 'pending', phone: '4', service_id: 2, master_id: 1 },
  ];
  const a = computeAnalytics(b, 'today', TODAY);
  assert.equal(a.revenue, 3000);
  assert.equal(a.avgCheck, 1500);
  assert.equal(a.cancelRate, 33);
  assert.equal(a.newClients, 1);       // клиент «2» впервые сегодня
  assert.equal(a.returningClients, 1); // клиент «1» был 10 дней назад
  assert.equal(a.upcoming, 1);
  assert.equal(computeAnalytics(b, '30', TODAY).revenue, 3700);
  assert.equal(a.topServices[0].id, 1);
});

test('бонусная программа: каждый 5-й визит', () => {
  const done = (n) => Array.from({ length: n }, () => ({ status: 'done' }));
  assert.equal(loyalty(done(0)).left, 4);
  assert.equal(loyalty(done(4)).nextIsDiscount, true);
  assert.equal(loyalty(done(5)).left, 4);
  assert.equal(loyalty([...done(2), { status: 'cancelled' }]).visits, 2);
});

test('рейтинг мастера', () => {
  const r = masterRating([{ master_id: 1, rating: 5 }, { master_id: 1, rating: 4 }, { master_id: 2, rating: 1 }], 1);
  assert.deepEqual(r, { avg: 4.5, count: 2 });
});

test('филиал: название, адрес, телефон', () => {
  assert.deepEqual(validateBranch({ name_ky: 'Борбор', name_ru: 'Центр', address_ky: 'Чүй пр., 100', address_ru: 'пр. Чуй, 100', phone: '0700119590' }), {});
  const e = validateBranch({ name_ky: 'Б', name_ru: '', address_ky: '', address_ru: 'x', phone: '123' });
  assert.deepEqual(Object.keys(e).sort(), ['address_ky', 'address_ru', 'name_ky', 'name_ru', 'phone']);
});

test('вход клиента: имя и номер', () => {
  assert.deepEqual(validateClient({ name: 'Айгерим', phone: '0700 119 590' }), {});
  assert.deepEqual(Object.keys(validateClient({ name: '', phone: '12' })).sort(), ['name', 'phone']);
});

test('демо-записи получают филиал мастера', () => {
  const list = generateDemoBookings(TODAY);
  assert.ok(list.every((b) => b.branch_id === 1 || b.branch_id === 2));
});
