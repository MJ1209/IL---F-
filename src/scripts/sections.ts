import { finePointer, fx, reducedMotion } from './util';

/** Facial accordion, plus a photo that follows the cursor over the list. */
export function initFacials() {
  const list = document.querySelector<HTMLElement>('[data-tx]');
  if (!list) return;
  const items = [...list.querySelectorAll<HTMLElement>('.tx')];
  const set = (el: HTMLElement, open: boolean) => {
    el.classList.toggle('open', open);
    el.querySelector('.tx__btn')?.setAttribute('aria-expanded', String(open));
  };
  items.forEach((el) => {
    el.querySelector('.tx__btn')?.addEventListener('click', () => {
      const open = !el.classList.contains('open');
      items.forEach((x) => set(x, false));
      set(el, open);
    });
  });

  const peek = document.querySelector<HTMLElement>('[data-peek]');
  if (!peek || !finePointer() || reducedMotion()) return;
  const imgs = [...peek.querySelectorAll<HTMLElement>('img')];
  let tx = 0, ty = 0, x = 0, y = 0, active = false, raf = 0;
  const tick = () => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    peek.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    raf = active || Math.abs(tx - x) > 0.5 ? requestAnimationFrame(tick) : 0;
  };
  const show = (id?: string) => {
    imgs.forEach((i) => i.classList.toggle('on', i.dataset.id === id));
    peek.classList.add('on');
    active = true;
    raf ||= requestAnimationFrame(tick);
  };
  const hide = () => {
    peek.classList.remove('on');
    active = false;
  };
  list.addEventListener('pointermove', (e) => {
    const btn = (e.target as HTMLElement).closest('.tx__btn');
    if (!btn || !fx('peek')) return hide();
    const w = peek.offsetWidth;
    const h = peek.offsetHeight;
    const right = e.clientX + 36;
    tx = right + w > innerWidth - 12 ? e.clientX - w - 36 : right;
    ty = Math.min(Math.max(e.clientY - h / 2, 12), innerHeight - h - 12);
    if (!active) {
      x = tx;
      y = ty;
    }
    show(btn.closest<HTMLElement>('.tx')?.dataset.id);
  });
  list.addEventListener('pointerleave', hide);
  addEventListener('scroll', () => active && hide(), { passive: true });
}

/** Before and after slider, with a small nudge the first time it is seen. */
export function initResults() {
  const root = document.querySelector<HTMLElement>('[data-results]');
  if (!root) return;
  const pairs = [...root.querySelectorAll<HTMLElement>('.cmp')];
  const tabs = [...root.querySelectorAll<HTMLElement>('.results__tab')];
  pairs.forEach((p) => {
    const range = p.querySelector<HTMLInputElement>('.cmp__range');
    if (!range) return;
    const update = () => p.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', update);
    update();
  });

  const range = pairs[0]?.querySelector<HTMLInputElement>('.cmp__range');
  if (range && 'IntersectionObserver' in window && !reducedMotion()) {
    const io = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1800);
          range.value = String(50 + Math.sin(t * Math.PI * 2) * 14 * (1 - t));
          range.dispatchEvent(new Event('input'));
          if (t < 1) requestAnimationFrame(step);
          else {
            range.value = '50';
            range.dispatchEvent(new Event('input'));
          }
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.55 },
    );
    io.observe(range);
  }

  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.toggle('on', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      pairs.forEach((p) => p.classList.toggle('on', p.dataset.pair === tab.dataset.pair));
    }),
  );
}

/** First visit: on wide screens the steps change as you scroll through the section. */
export function initVisit() {
  const root = document.querySelector<HTMLElement>('[data-visit]');
  const track = root?.querySelector<HTMLElement>('.visit__track');
  if (!root || !track) return;
  const imgs = [...root.querySelectorAll('.visit__img')];
  const texts = [...root.querySelectorAll('.visit__text')];
  const btns = [...root.querySelectorAll<HTMLElement>('[data-go]')];
  const fill = root.querySelector<HTMLElement>('[data-fill]');
  const n = imgs.length;
  const wide = window.matchMedia('(min-width: 881px)');
  let current = -1;
  const show = (i: number) => {
    if (i === current) return;
    current = i;
    [imgs, texts, btns].forEach((group) => group.forEach((el, k) => el.classList.toggle('on', k === i)));
  };
  const update = () => {
    if (!wide.matches) return;
    const r = track.getBoundingClientRect();
    const span = track.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / span));
    show(Math.min(n - 1, Math.floor(p * n)));
    if (fill) fill.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  btns.forEach((b, i) =>
    b.addEventListener('click', () => {
      const span = track.offsetHeight - window.innerHeight;
      const top = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (span * (i + 0.5)) / n, behavior: reducedMotion() ? 'auto' : 'smooth' });
    }),
  );
}

/** Skin notes accordion; the photo changes with the open note. */
export function initNotes() {
  const root = document.querySelector('[data-notes]');
  if (!root) return;
  const notes = [...root.querySelectorAll<HTMLElement>('.note2')];
  const imgs = [...root.querySelectorAll('.notes__img')];
  const open = (i: number) => {
    notes.forEach((n, k) => {
      n.classList.toggle('open', k === i);
      n.querySelector('.note2__btn')?.setAttribute('aria-expanded', String(k === i));
    });
    imgs.forEach((img, k) => img.classList.toggle('on', k === i));
  };
  notes.forEach((n, i) => {
    const btn = n.querySelector<HTMLElement>('.note2__btn');
    btn?.addEventListener('click', () => open(i));
    btn?.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && open(i));
  });
}

/** Soft glow that follows the cursor on dark sections, and buttons that lean toward it. */
export function initPointerEffects() {
  if (!finePointer() || reducedMotion()) return;
  const glow = document.querySelector<HTMLElement>('[data-glow]');
  let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, seen = false;
  addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        seen = true;
        x = tx;
        y = ty;
      }
      glow?.classList.toggle('live', fx('glow'));
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => glow?.classList.remove('live'));
  const tick = () => {
    x += (tx - x) * 0.07;
    y += (ty - y) * 0.07;
    if (glow) glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  let magnet: HTMLElement | null = null;
  document.addEventListener(
    'pointermove',
    (e) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-magnet]') ?? null;
      if (magnet && magnet !== el) {
        magnet.style.transform = '';
        magnet = null;
      }
      if (!el || !fx('magnet')) return;
      magnet = el;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.transform = `translate(${dx * 7}px, ${dy * 5}px)`;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    if (magnet) magnet.style.transform = '';
    magnet = null;
  });
}
