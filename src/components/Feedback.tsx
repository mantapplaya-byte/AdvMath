import { useState } from 'react';
import { ChevronDown, CircleAlert, Lightbulb, PartyPopper, Target } from 'lucide-react';
import type { Question, QuestionResult } from '../lib/types';
import { cn } from '../utils/cn';
import { MarkScheme } from './MarkScheme';
import { RichText, Tex } from './Tex';

export function Feedback({ question, result }: { question: Question; result: QuestionResult }) {
  const [showScheme, setShowScheme] = useState(result.status !== 'correct');
  const { status, earned, total, mode } = result;

  const tone = {
    correct: {
      wrap: 'border-emerald-200 bg-emerald-50',
      icon: 'bg-emerald-500',
      title: 'text-emerald-900',
      Icon: PartyPopper,
      heading: 'Full marks!',
    },
    partial: {
      wrap: 'border-amber-200 bg-amber-50',
      icon: 'bg-amber-500',
      title: 'text-amber-900',
      Icon: Target,
      heading: 'Partly there — some marks dropped',
    },
    incorrect: {
      wrap: 'border-rose-200 bg-rose-50',
      icon: 'bg-rose-500',
      title: 'text-rose-900',
      Icon: CircleAlert,
      heading: result.gaveUp ? "No problem — here's how it's done" : 'Not quite right',
    },
  }[status];

  const body =
    status === 'correct'
      ? mode === 'hard'
        ? 'Correct final answer under exam conditions.'
        : 'Every line of your working earns its marks.'
      : status === 'partial'
        ? 'The mark scheme below shows exactly which lines earned marks and which lost them.'
        : 'Study the full working below — each line shows the marks an examiner would award.';

  return (
    <div className="space-y-4 animate-rise">
      <div className={cn('rounded-2xl border p-4 sm:p-5', tone.wrap)}>
        <div className="flex items-start gap-3 sm:gap-4">
          <div className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white animate-pop', tone.icon)}>
            <tone.Icon className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className={cn('font-serif text-xl font-semibold', tone.title)}>{tone.heading}</h3>
              <span className="font-pen text-3xl font-bold leading-none text-pen">
                {earned}/{total}
                <span className="ml-1 text-xl">marks</span>
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-700">{body}</p>

            {mode === 'hard' && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-white/80 bg-white/70 px-3 py-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your answer</div>
                  <div className={cn('tex-scroll mt-0.5', status === 'correct' ? 'text-emerald-800' : 'text-rose-700')}>
                    {result.finalEntry?.tex ? (
                      <Tex tex={result.finalEntry.tex} />
                    ) : (
                      <span className="text-sm italic text-slate-500">No answer given</span>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-white/80 bg-white/70 px-3 py-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Correct answer</div>
                  <div className="tex-scroll mt-0.5 text-emerald-800">
                    <Tex tex={question.finalLatex} />
                  </div>
                </div>
              </div>
            )}

            {result.note && (
              <p className="mt-3 rounded-lg bg-white/70 px-3 py-2 text-sm font-medium text-amber-900">{result.note}</p>
            )}
          </div>
        </div>

        {question.tip && (
          <div className="mt-4 flex gap-2.5 rounded-xl border border-white bg-white/80 px-3.5 py-3 text-sm text-slate-700">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <p>
              <span className="font-semibold text-ink">Examiner's tip: </span>
              <RichText text={question.tip} />
            </p>
          </div>
        )}
      </div>

      {status === 'correct' && (
        <button
          type="button"
          onClick={() => setShowScheme((s) => !s)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-ink"
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform', showScheme && 'rotate-180')} />
          {showScheme ? 'Hide' : 'View'} the full mark scheme
        </button>
      )}
      {showScheme && <MarkScheme question={question} result={result} />}
    </div>
  );
}
