import { renderToString } from 'react-dom/server';
import App from '../src/App';
import { QuestionCard } from '../src/components/QuestionCard';
import { Results } from '../src/components/Results';
import { QUESTIONS, TOPICS } from '../src/data';
import { allBlanks, guidedResult, hardResult } from '../src/lib/scoring';
import { createSession } from '../src/lib/session';
import type { Mode, QuestionResult } from '../src/lib/types';

let errors = 0;
const run = (label: string, fn: () => string) => {
  try {
    const html = fn();
    if (!html || html.length < 50) throw new Error('empty render');
  } catch (e) {
    errors++;
    console.log('RENDER FAIL:', label, (e as Error).message);
  }
};

run('App home', () => renderToString(<App />));

const modes: Mode[] = ['easy', 'medium', 'hard'];
const noop = () => {};
for (const q of QUESTIONS) {
  for (const mode of modes) {
    run(`${q.id}/${mode} unanswered`, () =>
      renderToString(
        <QuestionCard question={q} mode={mode} index={0} count={5} onSubmit={noop} onNext={noop} isLast={false} />,
      ),
    );
    const blanks = allBlanks(q);
    const bc = Object.fromEntries(blanks.map((b, i) => [b.id, i % 2 === 0]));
    const entries = Object.fromEntries(blanks.map((b) => [b.id, { tex: b.distractors[0] ?? null, raw: 'x' }]));
    const results: QuestionResult[] =
      mode === 'hard'
        ? [hardResult(q, false, { raw: 'x', tex: 'x' }), hardResult(q, true, { raw: 'x', tex: 'x' }, 'note')]
        : [guidedResult(q, mode, bc, entries), guidedResult(q, mode, {}, {}, true)];
    results.forEach((r, k) =>
      run(`${q.id}/${mode} marked#${k}`, () =>
        renderToString(
          <QuestionCard question={q} mode={mode} index={4} count={5} result={r} onSubmit={noop} onNext={noop} isLast />,
        ),
      ),
    );
  }
}

const session = createSession({ mode: 'medium', topics: TOPICS.map((t) => t.id), count: 'all' });
const res = session.questions.map((q, i) =>
  i % 3 === 0 ? hardResult(q, true, { tex: 'x' }) : guidedResult(q, 'medium', {}, {}),
);
run('Results', () =>
  renderToString(<Results session={session} results={res} elapsed={93000} onRetry={noop} onNew={noop} onHome={noop} />),
);

console.log(`Session picked ${session.questions.length} questions; topics order: ${session.questions.slice(0, 8).map((q) => q.topic).join(',')}`);
const s5 = createSession({ mode: 'easy', topics: TOPICS.map((t) => t.id), count: 5 });
console.log(`5-question session topics: ${s5.questions.map((q) => q.topic).join(', ')}`);
console.log(errors ? `${errors} render failure(s)` : 'ALL RENDERS OK');
process.exit(errors ? 1 : 0);
