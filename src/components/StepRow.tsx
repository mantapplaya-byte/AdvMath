import { Fragment, useState, type ReactNode } from 'react';
import { Lightbulb } from 'lucide-react';
import type { Blank, Step } from '../lib/types';
import { stepValue } from '../lib/scoring';
import { cn } from '../utils/cn';
import { MarkBadge } from './MarkScheme';
import { RichText, Tex } from './Tex';

interface StepRowProps {
  index: number;
  step: Step;
  renderBlank: (b: Blank) => ReactNode;
  /** undefined = not yet marked */
  earned?: boolean;
  showHint?: boolean;
}

export function StepRow({ index, step, renderBlank, earned, showHint }: StepRowProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const marked = earned !== undefined;
  const value = stepValue(step);
  return (
    <li
      className={cn(
        'relative flex gap-3 rounded-2xl border bg-white p-3.5 transition-colors sm:gap-4 sm:p-4',
        !marked && 'border-slate-200',
        marked && earned && 'border-emerald-200 bg-emerald-50/40',
        marked && !earned && 'border-rose-200 bg-rose-50/40',
      )}
    >
      <div
        className={cn(
          'grid h-8 w-8 shrink-0 place-items-center rounded-full font-serif text-sm font-semibold',
          !marked && 'bg-ink text-white',
          marked && earned && 'bg-emerald-500 text-white',
          marked && !earned && 'bg-rose-500 text-white',
        )}
      >
        {index + 1}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[0.93rem] leading-relaxed text-slate-600">
          <RichText text={step.guide} />
        </p>
        {showHint && step.hint && !marked && (
          <div className="mt-1.5">
            {hintOpen ? (
              <p className="inline-flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm text-amber-900 animate-rise">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <RichText text={step.hint} />
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setHintOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
              >
                <Lightbulb className="h-3.5 w-3.5" /> Show hint
              </button>
            )}
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-3 text-[1.05rem]">
          {step.parts.map((p, i) =>
            typeof p === 'string' ? (
              <Tex key={i} tex={p} className="tex-scroll max-w-full" />
            ) : (
              <Fragment key={p.id}>{renderBlank(p)}</Fragment>
            ),
          )}
        </div>
      </div>

      {step.marks.length > 0 && (
        <div className="flex shrink-0 flex-col items-end gap-1.5 pl-1">
          {step.marks.map((m, j) => (
            <MarkBadge key={j} code={m.code} state={!marked ? 'neutral' : earned ? 'earned' : 'lost'} />
          ))}
          {!marked && (
            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
              {value} mark{value === 1 ? '' : 's'}
            </span>
          )}
        </div>
      )}
    </li>
  );
}
