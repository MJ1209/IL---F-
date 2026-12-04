import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { reducedMotion } from './util';

gsap.registerPlugin(SplitText);

const root = document.documentElement;
const lines = new WeakMap<Element, Element[]>();
const shown = new WeakSet<Element>();

/** Headings marked data-split rise in line by line. */
export function initSplitHeadings() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    if (reducedMotion()) {
      el.classList.add('ready');
      return;
    }
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      maskClass: 'mask',
      autoSplit: true,
      onSplit(self) {
        lines.set(el, self.lines);
        gsap.set(self.lines, { yPercent: shown.has(el) ? 0 : 115 });
        el.classList.add('ready');
      },
    });
  });
}

function revealHeading(el: Element) {
  if (shown.has(el)) return;
  shown.add(el);
  const l = lines.get(el);
  if (l) gsap.to(l, { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: 0.12 });
}

/** Fade elements in as they scroll into view. */
export function initReveal() {
  const els = document.querySelectorAll('.clr, .clr-img, [data-split]');
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.hasAttribute('data-split')) revealHeading(e.target);
        else e.target.classList.add('is-in');
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  els.forEach((el) => io.observe(el));
}

/** The page colours follow whichever section sits in the middle of the screen. */
export function initTones() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) root.dataset.tone = (e.target as HTMLElement).dataset.toneSection ?? 'cream';
      });
    },
    { rootMargin: '-48% 0px -51% 0px' },
  );
  document.querySelectorAll('[data-tone-section]').forEach((el) => io.observe(el));
}

/** Play the logo intro (first visit to the home page only), then start the page. */
export function runPreloader(done: () => void) {
  const el = document.querySelector('[data-preloader]');
  if (!el || !root.classList.contains('preloading')) {
    el?.remove();
    done();
    return;
  }
  const start = performance.now();
  let loaded = document.readyState === 'complete';
  if (!loaded) window.addEventListener('load', () => (loaded = true), { once: true });
  let fonts = false;
  (document.fonts?.ready ?? Promise.resolve()).then(() => (fonts = true));

  const finish = () => {
    window.setTimeout(() => {
      el.classList.add('out');
      root.classList.add('preloader-out');
      root.classList.remove('preloading');
      window.setTimeout(done, 700);
      window.setTimeout(() => {
        root.classList.remove('preloader-out');
        el.remove();
      }, 2200);
    }, 250);
  };
  const timer = window.setInterval(() => {
    const t = performance.now() - start;
    if ((t >= 2900 && loaded && fonts) || t >= 6500) {
      window.clearInterval(timer);
      finish();
    }
  }, 120);
}
