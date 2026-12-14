// Экран 5 — Профиль мастера: услуги, рейтинг, отзывы, форма отзыва
import { t, loc } from '../i18n.js';
import { repo, getCatalog, resetCatalog } from '../data/repository.js';
import { masterRating } from '../logic/analytics.js';
import { validateReview } from '../logic/validation.js';
import { $, $$, esc, avatar, stars, favButton, showErrors, toast, errorText, getClient } from '../ui/helpers.js';
import { serviceCard, pageHeader, emptyState } from '../ui/components.js';

export async function render({ params, rerender }) {
  const { services, masters, branches } = await getCatalog();
  const m = masters.find((x) => x.id === Number(params.id));
  if (!m) return { html: pageHeader(t('not_found')) + emptyState('🤷', t('not_found')) };
  const reviews = await repo.getReviews(m.id);
  const r = masterRating(reviews, m.id);
  const list = services.filter((s) => m.categories.includes(s.category));
  const client = getClient();

  return {
    html: `
    ${pageHeader(t('nav_masters'))}
    <div class="profile-hero">
      ${avatar(m, 'xl')}
      <h1>${esc(m.name)}</h1>
      <div class="muted">${esc(loc(m, 'role'))}</div>
      ${(() => { const br = branches.find((b) => b.id === Number(m.branch_id)); return br ? `<div class="small branch-tag">📍 ${esc(loc(br, 'name'))} — ${esc(loc(br, 'address'))}</div>` : ''; })()}
      <div class="row center-x gap small">
        <span>🏅 ${t('experience')}: <b>${m.experience} ${t('years')}</b></span>
        ${r.count ? `<span>${stars(r.avg)} <b>${r.avg}</b> (${r.count})</span>` : ''}
      </div>
      ${favButton('masters', m.id)}
    </div>

    <h2 class="section-title">${t('master_services')}</h2>
    <div class="list">${list.map(serviceCard).join('')}</div>

    <h2 class="section-title">${t('reviews')}</h2>
    <div class="list">
      ${reviews.length ? reviews.map((rv) => `
        <div class="card review">
          <div class="row between"><b>${esc(rv.client_name)}</b>${stars(rv.rating)}</div>
          <p>${esc(rv.text)}</p>
        </div>`).join('') : `<p class="muted">${t('no_reviews')}</p>`}
    </div>

    <form class="card form" id="review-form" novalidate>
      <h3>${t('leave_review')}</h3>
      <div class="field" data-field="name">
        <label for="rv-name">${t('your_name')}</label>
        <input id="rv-name" name="name" maxlength="40" value="${esc(client.name || '')}">
      </div>
      <div class="field" data-field="rating">
        <label>${t('your_rating')}</label>
        <div class="star-input" role="radiogroup">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn" data-star="${n}" aria-label="${n}">☆</button>`).join('')}
        </div>
      </div>
      <div class="field" data-field="text">
        <label for="rv-text">${t('your_review')}</label>
        <textarea id="rv-text" name="text" rows="3" maxlength="500"></textarea>
      </div>
      <button class="btn btn-primary btn-block" type="submit">${t('send')}</button>
    </form>

    <div class="sticky-cta">
      <a class="btn btn-primary btn-block" href="#/book?master=${m.id}">${t('book_master')}</a>
    </div>`,

    mount(root) {
      let rating = 0;
      const starBtns = $$('[data-star]', root);
      starBtns.forEach((b) => b.addEventListener('click', () => {
        rating = Number(b.dataset.star);
        starBtns.forEach((x) => { x.textContent = Number(x.dataset.star) <= rating ? '★' : '☆'; x.classList.toggle('on', Number(x.dataset.star) <= rating); });
      }));
      const form = $('#review-form', root);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = { name: $('#rv-name', root).value, rating, text: $('#rv-text', root).value };
        if (!showErrors(form, validateReview(data))) return;
        const btn = form.querySelector('[type=submit]');
        btn.disabled = true;
        try {
          await repo.addReview({ masterId: m.id, ...data });
          resetCatalog();
          toast(t('review_thanks'));
          rerender();
        } catch (err) {
          toast(errorText(err), 'err');
          btn.disabled = false;
        }
      });
    },
  };
}
