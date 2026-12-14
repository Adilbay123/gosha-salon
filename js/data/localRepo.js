// Репозиторий демо-режима: данные в localStorage телефона.
// Повторяет все правила серверных функций Supabase, чтобы поведение было одинаковым.
import { SERVICES, MASTERS, REVIEWS, generateDemoBookings } from './seed.js';
import { toDateStr, addDays } from '../logic/dates.js';
import { isSlotFree } from '../logic/slots.js';

const KEY = 'gosha_db_v1';
const ADMIN_KEY = 'gosha_demo_admin';
const DEMO_PASSWORD = 'admin'; // только для демо-режима без базы

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + Math.random().toString(16).slice(2));

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* повреждённые данные — создадим заново */ }
  const today = toDateStr();
  const db = {
    services: SERVICES,
    masters: MASTERS,
    reviews: REVIEWS.map(({ daysAgo, ...r }) => ({ ...r, created_at: addDays(today, -daysAgo) })),
    bookings: generateDemoBookings(today).map(({ dayOffset, ...b }) => b),
  };
  save(db);
  return db;
}

function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

const fail = (code) => { const e = new Error(code); e.code = code; throw e; };
const busyOf = (db, masterId, date, excludeId) =>
  db.bookings.filter((b) => b.master_id === Number(masterId) && b.date === date && b.status !== 'cancelled' && b.id !== excludeId);

export const localRepo = {
  mode: 'local',

  async getServices({ all = false } = {}) {
    const db = load();
    return all ? db.services : db.services.filter((s) => s.active);
  },
  async getMasters({ all = false } = {}) {
    const db = load();
    return all ? db.masters : db.masters.filter((m) => m.active);
  },
  async getReviews(masterId) {
    const db = load();
    const list = masterId ? db.reviews.filter((r) => r.master_id === Number(masterId)) : db.reviews;
    return [...list].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  },
  async addReview({ masterId, name, rating, text }) {
    const db = load();
    const id = Math.max(0, ...db.reviews.map((r) => r.id)) + 1;
    db.reviews.push({ id, master_id: Number(masterId), client_name: name.trim(), rating: Number(rating), text: text.trim(), created_at: toDateStr() });
    save(db);
  },

  async getBusy(masterId, date) {
    return busyOf(load(), masterId, date).map((b) => ({ time: b.time, duration: b.duration }));
  },

  async createBooking({ name, phone, serviceId, masterId, date, time, comment }) {
    const db = load();
    const s = db.services.find((x) => x.id === Number(serviceId) && x.active);
    const m = db.masters.find((x) => x.id === Number(masterId) && x.active);
    if (!s) fail('invalid_service');
    if (!m || !m.categories.includes(s.category)) fail('invalid_master');
    if (!isSlotFree(busyOf(db, masterId, date), time, s.duration)) fail('slot_taken');
    const booking = {
      id: uid(), client_name: name.trim(), phone, service_id: s.id, master_id: m.id, date, time,
      duration: s.duration, price: s.price, status: 'pending', comment: comment || '', created_at: new Date().toISOString(),
    };
    db.bookings.push(booking);
    save(db);
    return booking.id;
  },

  async getMyBookings(phone) {
    return load().bookings.filter((b) => b.phone === phone);
  },

  async cancelMyBooking(id, phone) {
    const db = load();
    const b = db.bookings.find((x) => x.id === id && x.phone === phone);
    if (!b || !['pending', 'confirmed'].includes(b.status)) fail('not_allowed');
    b.status = 'cancelled';
    save(db);
  },

  async rescheduleMyBooking(id, phone, date, time) {
    const db = load();
    const b = db.bookings.find((x) => x.id === id && x.phone === phone);
    if (!b || !['pending', 'confirmed'].includes(b.status)) fail('not_allowed');
    if (!isSlotFree(busyOf(db, b.master_id, date, b.id), time, b.duration)) fail('slot_taken');
    Object.assign(b, { date, time, status: 'pending' });
    save(db);
  },

  // ----- Администратор -----
  async signIn(_email, password) {
    if (password !== DEMO_PASSWORD) fail('login');
    sessionStorage.setItem(ADMIN_KEY, '1');
  },
  async signOut() { sessionStorage.removeItem(ADMIN_KEY); },
  async isAdmin() { return sessionStorage.getItem(ADMIN_KEY) === '1'; },

  async getAllBookings() { return load().bookings; },

  async updateBookingStatus(id, status) {
    const db = load();
    const b = db.bookings.find((x) => x.id === id);
    if (b) { b.status = status; save(db); }
  },

  async saveService(s) {
    const db = load();
    const data = { ...s, price: Number(s.price), duration: Number(s.duration) };
    if (s.id) Object.assign(db.services.find((x) => x.id === Number(s.id)), data, { id: Number(s.id) });
    else db.services.push({ ...data, id: Math.max(0, ...db.services.map((x) => x.id)) + 1, active: true });
    save(db);
  },
  async deleteService(id) {
    const db = load();
    db.services.find((x) => x.id === Number(id)).active = false; // мягкое удаление — история и аналитика сохраняются
    save(db);
  },
  async saveMaster(m) {
    const db = load();
    const data = { ...m, experience: Number(m.experience) };
    if (m.id) Object.assign(db.masters.find((x) => x.id === Number(m.id)), data, { id: Number(m.id) });
    else db.masters.push({ ...data, id: Math.max(0, ...db.masters.map((x) => x.id)) + 1, active: true });
    save(db);
  },
  async deleteMaster(id) {
    const db = load();
    db.masters.find((x) => x.id === Number(id)).active = false;
    save(db);
  },
};
