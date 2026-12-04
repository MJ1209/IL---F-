import { initReveal, initSplitHeadings, initTones, runPreloader } from './motion';
import { initMobileMenu, initNavHighlight, initNavScroll, initToTop } from './chrome';
import { initFacials, initNotes, initPointerEffects, initResults, initVisit } from './sections';
import { initQuiz } from './quiz';
import { initReviews } from './reviews';
import { initBooking } from './booking';

declare global {
  interface Window { __ileife?: boolean }
}
window.__ileife = true;

// Each init only runs if its section is on the current page.
initSplitHeadings();
initTones();
initNavHighlight();
initNavScroll();
initMobileMenu();
initToTop();
initFacials();
initQuiz();
initReviews();
initBooking();
initVisit();
initNotes();
initResults();
initPointerEffects();

runPreloader(() => {
  // The first screen's text comes in one piece at a time, then the rest reveals on scroll.
  document.querySelectorAll('.hero .clr, .ph .clr').forEach((el, i) => {
    window.setTimeout(() => el.classList.add('is-in'), 120 * i);
  });
  initReveal();
});
