// Валидация форм. Функции возвращают объект ошибок: { поле: 'ключ_перевода' }.
// Пустой объект — данные корректны.
import { addDays } from './dates.js';

export const CATEGORIES = ['hair', 'nails', 'makeup', 'brows', 'face'];
export const STATUSES = ['pending', 'confirmed', 'done', 'cancelled'];
export const MAX_DAYS_AHEAD = 30;

/** Приводит номер к формату +996XXXXXXXXX или возвращает null */
export function normalizePhone(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.startsWith('996')) digits = digits.slice(3);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  return digits.length === 9 ? '+996' + digits : null;
}

export function formatPhone(p) {
  const m = String(p).match(/^\+996(\d{3})(\d{3})(\d{3})$/);
  return m ? `+996 ${m[1]} ${m[2]} ${m[3]}` : p;
}

export function isValidName(s) {
  const v = String(s ?? '').trim();
  return v.length >= 2 && v.length <= 40 && /^[\p{L}\s'.-]+$/u.test(v);
}

export function validateBooking(b, today) {
  const e = {};
  if (!isValidName(b.name)) e.name = 'err_name';
  if (!normalizePhone(b.phone)) e.phone = 'err_phone';
  if (!b.branchId) e.branch = 'err_branch';
  if (!b.serviceId) e.service = 'err_service';
  if (!b.masterId) e.master = 'err_master';
  if (!b.date || b.date < today || b.date > addDays(today, MAX_DAYS_AHEAD)) e.date = 'err_date';
  if (!b.time) e.time = 'err_time';
  if (b.comment && String(b.comment).length > 300) e.comment = 'err_comment';
  return e;
}

export function validateReview(r) {
  const e = {};
  if (!isValidName(r.name)) e.name = 'err_name';
  const rating = Number(r.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) e.rating = 'err_rating';
  const text = String(r.text ?? '').trim();
  if (text.length < 3 || text.length > 500) e.text = 'err_review_text';
  return e;
}

export function validateService(s) {
  const e = {};
  if (!CATEGORIES.includes(s.category)) e.category = 'err_required';
  if (String(s.name_ky ?? '').trim().length < 3) e.name_ky = 'err_min3';
  if (String(s.name_ru ?? '').trim().length < 3) e.name_ru = 'err_min3';
  const price = Number(s.price);
  if (!Number.isInteger(price) || price < 100 || price > 100000) e.price = 'err_price';
  const d = Number(s.duration);
  if (!Number.isInteger(d) || d < 30 || d > 300 || d % 30 !== 0) e.duration = 'err_duration';
  return e;
}

export function validateMaster(m) {
  const e = {};
  if (!isValidName(m.name)) e.name = 'err_name';
  if (String(m.role_ky ?? '').trim().length < 3) e.role_ky = 'err_min3';
  if (String(m.role_ru ?? '').trim().length < 3) e.role_ru = 'err_min3';
  const x = Number(m.experience);
  if (!Number.isInteger(x) || x < 0 || x > 50) e.experience = 'err_experience';
  if (!Array.isArray(m.categories) || m.categories.length === 0) e.categories = 'err_categories';
  if (!m.branch_id) e.branch_id = 'err_branch';
  return e;
}

export function validateBranch(b) {
  const e = {};
  if (String(b.name_ky ?? '').trim().length < 3) e.name_ky = 'err_min3';
  if (String(b.name_ru ?? '').trim().length < 3) e.name_ru = 'err_min3';
  if (String(b.address_ky ?? '').trim().length < 5) e.address_ky = 'err_address';
  if (String(b.address_ru ?? '').trim().length < 5) e.address_ru = 'err_address';
  if (b.phone && !normalizePhone(b.phone)) e.phone = 'err_phone';
  return e;
}

export function validateClient(c) {
  const e = {};
  if (!isValidName(c.name)) e.name = 'err_name';
  if (!normalizePhone(c.phone)) e.phone = 'err_phone';
  return e;
}
