import { ARROW, esc } from './util';

type Scores = Record<string, number>;
interface QuizData {
  questions: { q: string; a: { t: string; s: Scores }[] }[];
  personas: Record<string, { name: string; line: string }>;
  treatments: { id: string; name: string; price: string; for: string }[];
}

/** Four questions, then a suggested facial with links to its page and the booking form. */
export function initQuiz() {
  const root = document.querySelector<HTMLElement>('[data-quiz]');
  const stage = root?.querySelector<HTMLElement>('[data-stage]');
  if (!root || !stage) return;
  const dots = [...root.querySelectorAll('[data-dots] i')];
  const data: QuizData = JSON.parse(root.dataset.quizData ?? '{}');
  const intro = stage.innerHTML;
  let step = 0;
  let totals: Scores = {};
  let first: Scores = {};

  const swap = (html: string, then?: () => void) => {
    stage.classList.add('swap');
    window.setTimeout(() => {
      stage.innerHTML = html;
      stage.classList.remove('swap');
      stage.querySelector<HTMLElement>('h3, .opt')?.focus({ preventScroll: true });
      then?.();
    }, 520);
  };
  const progress = (n: number) => dots.forEach((d, i) => d.classList.toggle('done', i < n));

  const question = (i: number) => {
    const q = data.questions[i];
    return `
      <h3 class="quiz__q" tabindex="-1">${esc(q.q)}</h3>
      <div class="quiz__a">
        ${q.a.map((a, k) => `<button class="opt" type="button" data-k="${k}"><span>${esc(a.t)}</span></button>`).join('')}
      </div>`;
  };

  const result = () => {
    const id = data.treatments
      .map((t) => t.id)
      .sort((a, b) => (totals[b] ?? 0) - (totals[a] ?? 0) || (first[b] ?? 0) - (first[a] ?? 0))[0];
    const persona = data.personas[id];
    const t = data.treatments.find((x) => x.id === id)!;
    return `
      <div class="quiz__result">
        <h3 class="h2" tabindex="-1">${esc(persona.name)}</h3>
        <p class="lede">${esc(persona.line)} We would suggest the <span class="ac">${esc(t.name)}</span>, ${esc(t.price)}, for ${esc(t.for.toLowerCase())}.</p>
        <div class="quiz__act">
          <a class="btn btn--lg" href="/book/?facial=${esc(id)}" data-magnet><span class="lbl">Request ${esc(t.name)}</span><span class="arr" aria-hidden="true">${ARROW}</span></a>
          <a class="link" href="/facials/${esc(id)}/">About the ${esc(t.name)}</a>
          <button class="quiz__restart link" type="button" data-restart>Start again</button>
        </div>
      </div>`;
  };

  const next = () => {
    if (step < data.questions.length) {
      progress(step);
      swap(question(step));
    } else {
      progress(data.questions.length);
      swap(result());
    }
  };

  root.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-start]')) {
      step = 0;
      totals = {};
      first = {};
      next();
      return;
    }
    const opt = target.closest<HTMLElement>('.opt');
    if (opt) {
      const answer = data.questions[step].a[Number(opt.dataset.k)];
      Object.entries(answer.s).forEach(([k, v]) => (totals[k] = (totals[k] ?? 0) + v));
      if (step === 0) first = { ...answer.s };
      step += 1;
      next();
    } else if (target.closest('[data-restart]')) {
      progress(0);
      swap(intro);
    }
  });
}
