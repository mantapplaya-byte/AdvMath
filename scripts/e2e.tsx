/*
 * End-to-end interaction test in jsdom: answers every question in every mode through the real UI.
 * Run:  npm i --no-save jsdom@24
 *       npx esbuild scripts/e2e.tsx --bundle --platform=node --format=cjs --jsx=automatic \
 *         --external:jsdom --outfile=scripts/.e2e.cjs --define:process.env.NODE_ENV='"development"'
 *       node scripts/.e2e.cjs
 */
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});
const w = dom.window as unknown as Window & typeof globalThis;
Object.assign(globalThis, {
  window: w,
  document: w.document,
  navigator: w.navigator,
  HTMLElement: w.HTMLElement,
  HTMLInputElement: w.HTMLInputElement,
  Node: w.Node,
  Event: w.Event,
  MouseEvent: w.MouseEvent,
  KeyboardEvent: w.KeyboardEvent,
  localStorage: w.localStorage,
  requestAnimationFrame: w.requestAnimationFrame.bind(w),
  cancelAnimationFrame: w.cancelAnimationFrame.bind(w),
  IS_REACT_ACT_ENVIRONMENT: true,
});
w.scrollTo = () => {};
w.confirm = () => true;

const run = async () => {
  const React = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: App } = await import('../src/App');
  const { QUESTIONS } = await import('../src/data');
  const { allBlanks } = await import('../src/lib/scoring');
  type AnswerSpec = import('../src/lib/types').AnswerSpec;
  const { act } = React;

  let failures = 0;
  const fail = (m: string) => {
    failures++;
    console.log('FAIL:', m);
  };

  const root = createRoot(document.getElementById('root')!);
  await act(async () => root.render(<App />));

  const buttons = () => [...document.querySelectorAll('button')] as HTMLButtonElement[];
  const btn = (text: string) => buttons().find((b) => b.textContent?.includes(text));
  const click = async (el: Element | undefined | null, label = '') => {
    if (!el) throw new Error(`Element not found: ${label}`);
    await act(async () => {
      (el as HTMLElement).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    });
  };
  const typeInto = async (input: HTMLInputElement, value: string) => {
    const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value')!.set!;
    await act(async () => {
      setter.call(input, value);
      input.dispatchEvent(new w.Event('input', { bubbles: true }));
    });
  };
  const texOf = (el: Element) => el.querySelector('annotation')?.textContent ?? '';
  const currentQuestion = () => {
    const title = document.querySelector('article h2')?.textContent;
    return QUESTIONS.find((q) => q.title === title);
  };
  const specText = (s: AnswerSpec) =>
    s.type === 'set' || s.type === 'tuple' ? s.value.join(', ') : s.type === 'matrix' ? '' : s.value;

  const fillMatrix = async (scope: Element, spec: AnswerSpec) => {
    if (spec.type !== 'matrix') return;
    const cells = [...scope.querySelectorAll('input[aria-label^="Row"]')] as HTMLInputElement[];
    const flat = spec.value.flat();
    for (let i = 0; i < flat.length; i++) await typeInto(cells[i], flat[i]);
  };

  for (const mode of ['Easy', 'Medium', 'Hard'] as const) {
    // Home: choose mode, all questions, start
    await click(buttons().find((b) => b.getAttribute('aria-pressed') !== null && b.textContent?.startsWith(mode)), `${mode} card`);
    await click(btn('All ('), 'All count');
    await click(btn(`Start ${mode} quiz`), 'start');

    for (let n = 0; n < QUESTIONS.length; n++) {
      const q = currentQuestion();
      if (!q) {
        fail(`${mode}: could not identify question ${n + 1}`);
        break;
      }
      const blanks = allBlanks(q);
      if (mode === 'Easy') {
        for (const b of blanks) {
          const gap = [...document.querySelectorAll('button[aria-label^="Empty gap"]')][0];
          await click(gap, 'gap');
          const tile = buttons().find((x) => x.className.includes('cursor-grab') && texOf(x) === b.tile);
          await click(tile, `tile ${b.tile} for ${q.id}`);
        }
        await click(btn('Check answer'), 'check');
      } else if (mode === 'Medium') {
        const steps = [...document.querySelectorAll('article ol > li')];
        let bi = 0;
        for (let si = 0; si < q.steps.length; si++) {
          for (const p of q.steps[si].parts) {
            if (typeof p === 'string') continue;
            const b = blanks[bi++];
            if (b.answer.type === 'matrix') await fillMatrix(steps[si], b.answer);
            else await typeInto(document.getElementById(`inp-${b.id}`) as HTMLInputElement, specText(b.answer));
          }
        }
        await click(btn('Check working'), 'check working');
      } else {
        if (q.final.type === 'matrix') await fillMatrix(document.querySelector('article')!, q.final);
        else await typeInto(document.getElementById('final-answer') as HTMLInputElement, specText(q.final));
        await click(btn('Submit answer'), 'submit');
      }
      const text = document.body.textContent ?? '';
      if (!text.includes('Full marks!')) fail(`${mode} ${q.id}: expected full marks`);
      await click(btn('Next question') ?? btn('See my results'), 'next');
    }
    const resultsText = document.body.textContent ?? '';
    if (!resultsText.includes('100%') || !resultsText.includes('A*')) fail(`${mode}: results page not 100% / A*`);
    else console.log(`${mode}: all ${QUESTIONS.length} questions answered correctly -> 100%, A*`);
    // open a review item
    await click(buttons().find((b) => b.getAttribute('aria-expanded') === 'false' && b.textContent?.includes('Q1.')), 'review');
    if (!(document.body.textContent ?? '').includes('Mark scheme & full working')) fail(`${mode}: review mark scheme not shown`);
    await click(btn('Home'), 'home');
  }

  // Wrong answers: hard mode + easy give-up
  await click(buttons().find((b) => b.getAttribute('aria-pressed') !== null && b.textContent?.startsWith('Hard')), 'hard');
  await click(btn('Start Hard quiz'), 'start hard');
  {
    const q = currentQuestion()!;
    if (q.final.type === 'matrix') await fillMatrix(document.querySelector('article')!, { type: 'matrix', value: [['9', '9'], ['9', '9']] });
    else await typeInto(document.getElementById('final-answer') as HTMLInputElement, '12345');
    await click(btn('Submit answer'), 'submit wrong');
    const text = document.body.textContent ?? '';
    if (!text.includes('Not quite right') || !text.includes('Exam lesson') || !text.includes('Mark scheme & full working'))
      fail('hard wrong answer feedback missing');
    else console.log('Hard wrong answer: feedback + neutral mark placement + exam lesson shown');
  }
  await click(btn('Quit'), 'quit');
  await click(buttons().find((b) => b.getAttribute('aria-pressed') !== null && b.textContent?.startsWith('Easy')), 'easy');
  await click(btn('Start Easy quiz'), 'start easy');
  {
    await click(btn("I'm stuck"), 'give up');
    const text = document.body.textContent ?? '';
    if (!text.includes("here's how it's done") || !text.includes('(left blank)')) fail('easy give-up feedback missing');
    else console.log('Easy give-up: full working with red-pen "left blank" annotations shown');
  }
  // Syntax error handling in hard mode
  await click(btn('Quit'), 'quit');
  await click(buttons().find((b) => b.getAttribute('aria-pressed') !== null && b.textContent?.startsWith('Hard')), 'hard');
  await click(btn('Start Hard quiz'), 'start hard');
  {
    const q = currentQuestion()!;
    if (q.final.type !== 'matrix') {
      await typeInto(document.getElementById('final-answer') as HTMLInputElement, '2*(3');
      await click(btn('Submit answer'), 'submit invalid');
      const text = document.body.textContent ?? '';
      if (!text.includes('bracket is missing') || text.includes('Not quite right')) fail('syntax error not caught before marking');
      else console.log('Invalid syntax: friendly error shown and attempt not consumed');
    }
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nE2E PASSED');
  process.exit(failures ? 1 : 0);
};

run().catch((e) => {
  console.error('E2E crashed:', e);
  process.exit(1);
});
