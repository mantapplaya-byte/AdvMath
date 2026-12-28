import { Check, ClipboardCheck, X } from 'lucide-react';
import type { Question, QuestionResult } from '../lib/types';
import { lostCode, stepBlanks, stepLatex, stepValue } from '../lib/scoring';
import { cn } from '../utils/cn';
import { RichText, Tex } from './Tex';

export type MarkState = 'neutral' | 'earned' | 'lost';

/** An exam-style mark code, annotated like an examiner's red pen once marked. */
export function MarkBadge({ code, state }: { code: string; state: MarkState }) {
  if (state === 'neutral') {
    return (
      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-500">
        {code}
      </span>
    );
  }
  const earned = state === 'earned';
  return (
    <span
      className={cn('inline-flex items-center gap-0.5 animate-pop', earned ? 'text-emerald-700' : 'text-pen')}
      title={earned ? `${code} awarded` : `${code} not awarded`}
    >
      <span className="font-pen text-[1.45rem] font-bold leading-none">{earned ? code : lostCode(code)}</span>
      {earned ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />}
    </span>
  );
}

interface MarkSchemeProps {
  question: Question;
  result?: QuestionResult;
  compact?: boolean;
}

export function MarkScheme({ question, result, compact }: MarkSchemeProps) {
  const total = question.totalMarks;
  // In hard mode we can't see the student's working, so a wrong answer shows neutral mark placement
  const answerOnlyWrong = !!result && result.mode === 'hard' && result.status !== 'correct';
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-3 bg-ink px-4 py-3 text-white sm:px-5">
        <div className="flex items-center gap-2.5">
          <ClipboardCheck className="h-5 w-5 text-amber-300" />
          <div>
            <h3 className="font-serif text-lg leading-tight">Mark scheme &amp; full working</h3>
            {!compact && <p className="text-xs text-slate-400">Where every mark is awarded, line by line</p>}
          </div>
        </div>
        <div className="text-right">
          {result ? (
            <span className="font-pen text-3xl font-bold leading-none text-amber-300">
              {result.earned}/{total}
            </span>
          ) : (
            <span className="text-sm text-slate-300">{total} marks</span>
          )}
        </div>
      </header>

      {answerOnlyWrong && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 sm:px-5">
          <strong>Exam lesson:</strong> an answer on its own scores nothing when it's wrong. Writing out these lines
          could still earn you the <span className="font-mono font-semibold">M</span> and{' '}
          <span className="font-mono font-semibold">B</span> marks shown below.
        </p>
      )}

      <div className="hidden grid-cols-[minmax(0,1.25fr)_7.5rem_minmax(0,1fr)] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 md:grid">
        <div>Working</div>
        <div className="text-center">Marks</div>
        <div>Guidance</div>
      </div>

      <ol>
        {question.steps.map((s, i) => {
          const earned = result?.stepEarned[i];
          const state: MarkState =
            result === undefined || answerOnlyWrong ? 'neutral' : earned ? 'earned' : 'lost';
          const wrongBlanks =
            result && result.mode !== 'hard' ? stepBlanks(s).filter((b) => !result.blankCorrect[b.id]) : [];
          return (
            <li
              key={i}
              className={cn(
                'grid gap-x-4 gap-y-2 border-b border-dashed border-slate-200 px-4 py-4 last:border-b-0 sm:px-5 md:grid-cols-[minmax(0,1.25fr)_7.5rem_minmax(0,1fr)]',
                state === 'lost' && 'bg-rose-50/40',
              )}
            >
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <span>Step {i + 1}</span>
                  {s.marks.length > 0 && (
                    <span className="text-slate-300">
                      · {stepValue(s)} mark{stepValue(s) === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
                <div className="tex-scroll py-1 text-[1.02rem]">
                  <Tex tex={stepLatex(s)} />
                </div>
                {wrongBlanks.map((b) => {
                  const entry = result?.entries[b.id];
                  return (
                    <div key={b.id} className="mt-1.5 flex flex-wrap items-center gap-2 text-pen">
                      <span className="font-pen text-xl font-bold leading-none">You put:</span>
                      {entry?.tex ? (
                        <span className="tex-scroll rounded-md border border-rose-200 bg-white px-2 py-0.5 line-through decoration-pen/60">
                          <Tex tex={entry.tex} />
                        </span>
                      ) : entry?.raw ? (
                        <code className="rounded bg-white px-1.5 py-0.5 text-sm">{entry.raw}</code>
                      ) : (
                        <span className="font-pen text-xl leading-none">(left blank)</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-center md:justify-start md:gap-1.5 md:pt-5">
                {s.marks.map((m, j) => (
                  <MarkBadge key={j} code={m.code} state={state} />
                ))}
              </div>

              <ul className="space-y-1.5 text-sm text-slate-600 md:pt-5">
                {s.marks.map((m, j) => (
                  <li key={j} className="flex gap-2">
                    <span className="mt-px shrink-0 font-mono text-[11px] font-semibold text-slate-800">{m.code}</span>
                    <RichText text={m.note} />
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <footer className="flex flex-wrap items-center gap-3 border-t border-slate-200 bg-amber-50/70 px-4 py-4 sm:px-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Final answer</span>
        <span className="tex-scroll max-w-full rounded-lg border-2 border-ink bg-white px-3 py-1.5">
          <Tex tex={question.finalLatex} />
        </span>
        <span className="ml-auto text-sm text-slate-500">
          Total: <strong className="text-ink">{total}</strong> marks
        </span>
      </footer>
    </section>
  );
}

const KEY_ITEMS: [string, string][] = [
  ['M', 'Method mark — for using a correct method, even if there is a slip later.'],
  ['A', 'Accuracy mark — for a correct answer or expression that follows from the method.'],
  ['B', 'Independent mark — for a correct result or statement on its own.'],
  ['d', 'Dependent — e.g. dM1 can only be earned if the previous M mark was earned.'],
  ['ft', 'Follow through — credit for correct work using an earlier wrong value.'],
  ['o.e.', 'Or equivalent — any equivalent correct form is accepted.'],
  ['cao', 'Correct answer only — no other form accepted.'],
  ['awrt', 'Anything which rounds to — e.g. awrt 46.2.'],
];

export function MarkKey({ className }: { className?: string }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-2.5 sm:grid-cols-2', className)}>
      {KEY_ITEMS.map(([k, v]) => (
        <div key={k} className="flex gap-3">
          <dt className="w-11 shrink-0">
            <span className="inline-block min-w-[2.25rem] rounded-md bg-ink px-1.5 py-0.5 text-center font-mono text-xs font-semibold text-white">
              {k}
            </span>
          </dt>
          <dd className="text-sm text-slate-600">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
