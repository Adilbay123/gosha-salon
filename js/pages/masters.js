// Экран 4 — Мастера
import { t } from '../i18n.js';
import { getCatalog } from '../data/repository.js';
import { masterCard, pageHeader } from '../ui/components.js';

export async function render() {
  const { masters, reviews } = await getCatalog();
  return {
    html: `
      ${pageHeader(t('nav_masters'), false)}
      <div class="list">${masters.map((m) => masterCard(m, reviews)).join('')}</div>`,
  };
}
