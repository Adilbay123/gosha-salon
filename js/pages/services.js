// Экран 2 — Список услуг: поиск, фильтр по категории, сортировка
import { t, loc } from '../i18n.js';
import { getCatalog } from '../data/repository.js';
import { CATEGORIES } from '../logic/validation.js';
import { $, $$ } from '../ui/helpers.js';
import { serviceCard, pageHeader, emptyState } from '../ui/components.js';

export async function render({ query }) {
  const { services } = await getCatalog();
  const state = { cat: CATEGORIES.includes(query.cat) ? query.cat : 'all', q: '', sort: 'popular' };

  const html = `
    ${pageHeader(t('nav_services'), false)}
    <div class="search">
      <span aria-hidden="true">🔍</span>
      <input type="search" id="q" placeholder="${t('search_ph')}" autocomplete="off">
    </div>
    <div class="chips" id="cats">
      ${['all', ...CATEGORIES].map((c) => `<button class="chip ${c === state.cat ? 'active' : ''}" data-cat="${c}">${t('cat_' + c)}</button>`).join('')}
    </div>
    <div class="row between small-gap">
      <span class="muted small" id="count"></span>
      <select id="sort" class="select-sm" aria-label="sort">
        <option value="popular">${t('sort_popular')}</option>
        <option value="price_asc">${t('sort_price_asc')}</option>
        <option value="price_desc">${t('sort_price_desc')}</option>
        <option value="duration">${t('sort_duration')}</option>
      </select>
    </div>
    <div class="list" id="list"></div>`;

  function draw(root) {
    const q = state.q.trim().toLowerCase();
    let list = services.filter((s) =>
      (state.cat === 'all' || s.category === state.cat) &&
      (!q || [s.name_ky, s.name_ru, s.desc_ky, s.desc_ru].some((x) => x?.toLowerCase().includes(q))));
    if (state.sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === 'duration') list = [...list].sort((a, b) => a.duration - b.duration);
    $('#list', root).innerHTML = list.length ? list.map(serviceCard).join('') : emptyState('🔎', t('nothing_found'));
    $('#count', root).textContent = `${list.length} / ${services.length}`;
  }

  return {
    html,
    mount(root) {
      draw(root);
      $('#q', root).addEventListener('input', (e) => { state.q = e.target.value; draw(root); });
      $('#sort', root).addEventListener('change', (e) => { state.sort = e.target.value; draw(root); });
      $$('[data-cat]', root).forEach((b) => b.addEventListener('click', () => {
        state.cat = b.dataset.cat;
        $$('[data-cat]', root).forEach((x) => x.classList.toggle('active', x === b));
        draw(root);
      }));
    },
  };
}
