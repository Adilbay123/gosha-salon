// Repository — единая точка доступа к данным.
// Экраны не знают, откуда берутся данные: из Supabase или из localStorage.
import { isDbConfigured } from '../config.js';
import { localRepo } from './localRepo.js';
import { supabaseRepo } from './supabaseRepo.js';

export const repo = isDbConfigured() ? supabaseRepo : localRepo;

// Небольшой кэш справочников (услуги, мастера) — чтобы экраны открывались быстрее
let cache = null;
export async function getCatalog(force = false) {
  if (!cache || force) {
    const [services, masters, reviews, branches] = await Promise.all([repo.getServices(), repo.getMasters(), repo.getReviews(), repo.getBranches()]);
    cache = { services, masters, reviews, branches };
  }
  return cache;
}
export const resetCatalog = () => { cache = null; };
