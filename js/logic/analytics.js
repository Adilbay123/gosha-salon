// Аналитика для администратора. Чистые функции — их легко тестировать.
import { addDays } from './dates.js';

export const LOYALTY_EVERY = 5; // каждый 5-й визит со скидкой
export const LOYALTY_DISCOUNT = 20;

/** Границы периода: 'today' | '7' | '30' | 'all' */
export function periodRange(period, today) {
  if (period === 'today') return [today, today];
  if (period === '7') return [addDays(today, -6), today];
  if (period === '30') return [addDays(today, -29), today];
  return ['0000-01-01', today];
}

export function computeAnalytics(bookings, period, today) {
  const [from, to] = periodRange(period, today);
  const inPeriod = bookings.filter((b) => b.date >= from && b.date <= to);
  const done = inPeriod.filter((b) => b.status === 'done');
  const cancelled = inPeriod.filter((b) => b.status === 'cancelled');
  const active = inPeriod.filter((b) => b.status !== 'cancelled');

  const revenue = done.reduce((s, b) => s + Number(b.price), 0);
  const avgCheck = done.length ? Math.round(revenue / done.length) : 0;
  const cancelRate = inPeriod.length ? Math.round((cancelled.length / inPeriod.length) * 100) : 0;

  // Выручка по дням
  const byDay = new Map();
  const start = period === 'all'
    ? (inPeriod.reduce((m, b) => (b.date < m ? b.date : m), today))
    : from;
  for (let d = start; d <= to; d = addDays(d, 1)) byDay.set(d, 0);
  done.forEach((b) => byDay.set(b.date, (byDay.get(b.date) || 0) + Number(b.price)));
  const revenueByDay = [...byDay].map(([date, value]) => ({ date, value }));

  // Топ услуг и загрузка мастеров
  const group = (key) => {
    const m = new Map();
    active.forEach((b) => {
      const g = m.get(b[key]) || { id: b[key], count: 0, revenue: 0 };
      g.count += 1;
      if (b.status === 'done') g.revenue += Number(b.price);
      m.set(b[key], g);
    });
    return [...m.values()].sort((a, b) => b.count - a.count);
  };

  // Пиковые часы
  const hours = new Map();
  for (let h = 9; h < 20; h++) hours.set(h, 0);
  active.forEach((b) => {
    const h = Number(String(b.time).slice(0, 2));
    hours.set(h, (hours.get(h) || 0) + 1);
  });

  // Новые / постоянные клиенты: новый — первая запись за всё время попала в период
  const firstVisit = new Map();
  bookings
    .filter((b) => b.status !== 'cancelled')
    .forEach((b) => {
      const f = firstVisit.get(b.phone);
      if (!f || b.date < f) firstVisit.set(b.phone, b.date);
    });
  const clients = new Set(active.map((b) => b.phone));
  let newClients = 0;
  clients.forEach((p) => {
    if (firstVisit.get(p) >= from) newClients += 1;
  });

  const upcoming = bookings.filter((b) => b.date > today && b.status !== 'cancelled').length;

  return {
    total: inPeriod.length,
    done: done.length,
    cancelled: cancelled.length,
    revenue,
    avgCheck,
    cancelRate,
    revenueByDay,
    topServices: group('service_id'),
    masters: group('master_id'),
    peakHours: [...hours].map(([hour, count]) => ({ hour, count })),
    clients: clients.size,
    newClients,
    returningClients: clients.size - newClients,
    upcoming,
  };
}

/** Средний рейтинг мастера */
export function masterRating(reviews, masterId) {
  const list = reviews.filter((r) => Number(r.master_id) === Number(masterId));
  if (!list.length) return { avg: 0, count: 0 };
  const avg = list.reduce((s, r) => s + Number(r.rating), 0) / list.length;
  return { avg: Math.round(avg * 10) / 10, count: list.length };
}

/** Бонусная программа: сколько визитов осталось до скидки */
export function loyalty(bookings) {
  const visits = bookings.filter((b) => b.status === 'done').length;
  const inCycle = visits % LOYALTY_EVERY;
  const left = LOYALTY_EVERY - 1 - inCycle; // следующий визит после 4-х — со скидкой
  return { visits, inCycle, left: left < 0 ? 0 : left, nextIsDiscount: inCycle === LOYALTY_EVERY - 1 };
}
