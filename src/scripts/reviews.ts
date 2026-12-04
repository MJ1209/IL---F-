import { pad, reducedMotion } from './util';

/** Review carousel: arrows, and a slow auto-advance while visible and not being read. */
export function initReviews() {
  const root = document.querySelector<HTMLElement>('[data-reviews]');
  if (!root) return;
  const list: { n: string; d: string; t: string }[] = JSON.parse(root.dataset.reviewsData ?? '[]');
  const stage = root.querySelector('[data-stage]');
  const text = root.querySelector('[data-text]');
  const name = root.querySelector('[data-name]');
  const date = root.querySelector('[data-date]');
  const count = root.querySelector('[data-count]');
  if (!stage || !text || !name || !date || !count || list.length < 2) return;

  let i = 0;
  let paused = false;
  let visible = false;
  let busy = false;
  const go = (to: number) => {
    if (busy) return;
    busy = true;
    i = (to + list.length) % list.length;
    stage.classList.add('swap');
    window.setTimeout(() => {
      text.textContent = list[i].t;
      name.textContent = list[i].n;
      date.textContent = list[i].d;
      count.textContent = `${pad(i + 1)} / ${pad(list.length)}`;
      stage.classList.remove('swap');
      busy = false;
    }, 560);
  };

  root.querySelector('[data-next]')?.addEventListener('click', () => go(i + 1));
  root.querySelector('[data-prev]')?.addEventListener('click', () => go(i - 1));
  root.addEventListener('pointerenter', () => (paused = true));
  root.addEventListener('pointerleave', () => (paused = false));
  root.addEventListener('focusin', () => (paused = true));
  root.addEventListener('focusout', () => (paused = false));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((e) => (visible = e[0].isIntersecting), { threshold: 0.3 }).observe(root);
  } else visible = true;
  if (!reducedMotion()) window.setInterval(() => !paused && visible && go(i + 1), 9000);
}
