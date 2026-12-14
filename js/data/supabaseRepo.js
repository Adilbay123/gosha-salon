// Репозиторий для общей базы Supabase.
// Клиенты работают только через серверные функции (RPC) — они не видят чужие записи.
// Администратор входит через Supabase Auth и видит все данные (правила RLS + таблица admins).
import { CONFIG } from '../config.js';

let client;
async function sb() {
  if (!client) {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    client = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  }
  return client;
}

/** Ошибки Postgres вида "slot_taken" превращаем в коды, понятные интерфейсу */
function check({ data, error }) {
  if (error) {
    const known = ['slot_taken', 'invalid_name', 'invalid_phone', 'invalid_service', 'invalid_master', 'invalid_date', 'invalid_time', 'not_allowed'];
    const code = known.find((k) => String(error.message).includes(k)) || 'generic';
    const e = new Error(error.message);
    e.code = code;
    throw e;
  }
  return data;
}

const normTime = (b) => ({ ...b, time: String(b.time ?? b.slot_time).slice(0, 5) });

export const supabaseRepo = {
  mode: 'supabase',

  async getServices({ all = false } = {}) {
    let q = (await sb()).from('services').select('*').order('id');
    if (!all) q = q.eq('active', true);
    return check(await q);
  },
  async getBranches({ all = false } = {}) {
    let q = (await sb()).from('branches').select('*').order('id');
    if (!all) q = q.eq('active', true);
    return check(await q);
  },

  async registerClient(name, phone) {
    check(await (await sb()).rpc('register_client', { p_name: name.trim(), p_phone: phone }));
  },

  async getMasters({ all = false } = {}) {
    let q = (await sb()).from('masters').select('*').order('id');
    if (!all) q = q.eq('active', true);
    return check(await q);
  },
  async getReviews(masterId) {
    let q = (await sb()).from('reviews').select('*').order('created_at', { ascending: false });
    if (masterId) q = q.eq('master_id', masterId);
    return check(await q);
  },
  async addReview({ masterId, name, rating, text }) {
    check(await (await sb()).from('reviews').insert({ master_id: Number(masterId), client_name: name.trim(), rating: Number(rating), text: text.trim() }));
  },

  async getBusy(masterId, date) {
    const rows = check(await (await sb()).rpc('get_busy_slots', { p_master: Number(masterId), p_date: date }));
    return rows.map((r) => ({ time: r.slot_time, duration: r.duration }));
  },

  async createBooking({ name, phone, serviceId, masterId, date, time, comment }) {
    return check(await (await sb()).rpc('create_booking', {
      p_name: name.trim(), p_phone: phone, p_service: Number(serviceId), p_master: Number(masterId),
      p_date: date, p_time: time, p_comment: comment || '',
    }));
  },

  async getMyBookings(phone) {
    return check(await (await sb()).rpc('get_my_bookings', { p_phone: phone })).map(normTime);
  },
  async cancelMyBooking(id, phone) {
    check(await (await sb()).rpc('cancel_my_booking', { p_id: id, p_phone: phone }));
  },
  async rescheduleMyBooking(id, phone, date, time) {
    check(await (await sb()).rpc('reschedule_my_booking', { p_id: id, p_phone: phone, p_date: date, p_time: time }));
  },

  // ----- Администратор -----
  async signIn(email, password) {
    const { error } = await (await sb()).auth.signInWithPassword({ email, password });
    if (error) { const e = new Error(error.message); e.code = 'login'; throw e; }
    if (!(await this.isAdmin())) { await this.signOut(); const e = new Error('not admin'); e.code = 'login'; throw e; }
  },
  async signOut() { await (await sb()).auth.signOut(); },
  async isAdmin() {
    const c = await sb();
    const { data } = await c.auth.getSession();
    if (!data.session) return false;
    const { data: ok } = await c.rpc('is_admin');
    return ok === true;
  },

  async getAllBookings() {
    return check(await (await sb()).from('bookings').select('*').order('date').order('time').range(0, 9999)).map(normTime);
  },
  async updateBookingStatus(id, status) {
    check(await (await sb()).from('bookings').update({ status }).eq('id', id));
  },
  async saveService(s) {
    const { id, ...data } = s;
    const row = { ...data, price: Number(s.price), duration: Number(s.duration) };
    const c = await sb();
    check(id ? await c.from('services').update(row).eq('id', id) : await c.from('services').insert(row));
  },
  async deleteService(id) {
    check(await (await sb()).from('services').update({ active: false }).eq('id', id));
  },
  async saveMaster(m) {
    const { id, ...data } = m;
    const row = { ...data, experience: Number(m.experience) };
    const c = await sb();
    check(id ? await c.from('masters').update(row).eq('id', id) : await c.from('masters').insert(row));
  },
  async saveBranch(b) {
    const { id, ...row } = b;
    const c = await sb();
    check(id ? await c.from('branches').update(row).eq('id', id) : await c.from('branches').insert(row));
  },
  async deleteBranch(id) {
    check(await (await sb()).from('branches').update({ active: false }).eq('id', id));
  },
  async getClients() {
    return check(await (await sb()).from('clients').select('*').order('created_at', { ascending: false }).range(0, 9999));
  },

  /** Загружает фото в Supabase Storage (папка photos) и возвращает публичную ссылку */
  async uploadPhoto(blob, folder = 'misc') {
    const c = await sb();
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await c.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) { const e = new Error(error.message); e.code = 'photo'; throw e; }
    return c.storage.from('photos').getPublicUrl(path).data.publicUrl;
  },

  async deleteMaster(id) {
    check(await (await sb()).from('masters').update({ active: false }).eq('id', id));
  },
};
