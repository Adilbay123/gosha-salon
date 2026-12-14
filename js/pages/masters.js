// Экран 4 — Мастера, с фильтром по филиалам
import { t, loc } from '../i18n.js';
import { getCatalog } from '../data/repository.js';
import { $, $$, esc } from '../ui/helpers.js';
import { masterCard, pageHeader, emptyState } from '../ui/components.js';

let selected = 'all';

export async function render() {
  const { masters, reviews, branches } = await getCatalog();
  if (selected !== 'all' && !branches.some((b) => b.id === selected)) selected = 'all';
  return {
    html: `
      ${pageHeader(t('nav_masters'), false)}
      ${branches.length > 1 ? `
      <div class="chips">
        <button class="chip ${selected === 'all' ? 'active' : ''}" data-br="all">${t('all_branches')}</button>
        ${branches.map((b) => `<button class="chip ${selected === b.id ? 'active' : ''}" data-br="${b.id}">📍 ${esc(loc(b, 'name'))}</button>`).join('')}
      </div>` : ''}
      <div class="list" id="m-list"></div>`,
    mount(root) {
      const draw = () => {
        const list = masters.filter((m) => selected === 'all' || Number(m.branch_id) === selected);
        $('#m-list', root).innerHTML = list.length ? list.map((m) => masterCard(m, reviews, branches)).join('') : emptyState('👩‍🎨', t('no_masters_branch'));
      };
      $$('[data-br]', root).forEach((b) => b.addEventListener('click', () => {
        selected = b.dataset.br === 'all' ? 'all' : Number(b.dataset.br);
        $$('[data-br]', root).forEach((x) => x.classList.toggle('active', x === b));
        draw();
      }));
      draw();
    },
  };
}
