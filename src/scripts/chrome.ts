import { reducedMotion } from './util';

/** Header background appears once you scroll past the first screen. */
export function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.25);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/** A line slides under whichever main link you point at. */
export function initNavHighlight() {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  const hl = nav?.querySelector<HTMLElement>('.nav__hl');
  if (!nav || !hl) return;
  const moveTo = (a: HTMLElement) => {
    const n = nav.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    hl.style.width = `${r.width}px`;
    hl.style.transform = `translateX(${r.left - n.left}px)`;
    hl.classList.add('on');
  };
  const current = nav.querySelector<HTMLElement>('a[aria-current="page"]');
  const rest = () => (current ? moveTo(current) : hl.classList.remove('on'));
  nav.querySelectorAll<HTMLElement>('a').forEach((a) => {
    a.addEventListener('pointerenter', () => moveTo(a));
    a.addEventListener('focus', () => moveTo(a));
  });
  nav.addEventListener('pointerleave', rest);
  window.addEventListener('resize', rest);
  document.fonts?.ready.then(rest);
  rest();
}

/** Full-screen menu on phones. */
export function initMobileMenu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu]');
  const panel = document.querySelector<HTMLElement>('[data-mnav]');
  if (!btn || !panel) return;
  const root = document.documentElement;
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.sr')!.textContent = open ? 'Close menu' : 'Menu';
    root.classList.toggle('menu-open', open);
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add('on'));
      panel.querySelector<HTMLElement>('a')?.focus();
    } else {
      panel.classList.remove('on');
      window.setTimeout(() => {
        if (!panel.classList.contains('on')) panel.hidden = true;
      }, reducedMotion() ? 0 : 500);
    }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia('(min-width: 881px)').addEventListener('change', (e) => e.matches && set(false));
}

/** Back-to-top button with a ring that fills as you scroll. */
export function initToTop() {
  const btn = document.querySelector<HTMLElement>('[data-totop]');
  const bar = btn?.querySelector<SVGElement>('[data-bar]');
  if (!btn || !bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.strokeDashoffset = String(138.2 * (1 - p));
    btn.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }));
}
