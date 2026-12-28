import { ArrowRight, Flag, Info } from 'lucide-react';
import type { Mode, Question, QuestionResult } from '../lib/types';
import { topicById } from '../data';
import { MODE_META } from '../lib/modes';
import { allBlanks } from '../lib/scoring';
import { cn } from '../utils/cn';
import { EasyWorkings } from './EasyWorkings';
import { Feedback } from './Feedback';
import { HardAnswer } from './HardAnswer';
import { MediumWorkings } from './MediumWorkings';
import { RichText, Tex } from './Tex';

interface Props {
  question: Question;
  mode: Mode;
  index: number;
  count: number;
  result?: QuestionResult;
  onSubmit: (r: QuestionResult) => void;
  onNext: () => void;
  isLast: boolean;
}

export function QuestionCard({ question, mode, index, count, result, onSubmit, onNext, isLast }: Props) {
  const topic = topicById(question.topic);
  const meta = MODE_META[mode];
  const hasBlanks = allBlanks(question).length > 0;
  const effectiveMode: Mode = hasBlanks ? mode : 'hard';

  return (
    <article className="space-y-5 animate-rise">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="absolute inset-y-0 left-0 w-1.5 bg-pen/80" aria-hidden />
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3 pl-7">
          <span className="font-serif text-sm font-semibold text-ink">
            Question {index + 1}
            <span className="font-sans font-normal text-slate-400"> of {count}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            <Tex tex={topic.icon} className="text-[0.8rem]" /> {topic.name}
          </span>
          <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-semibold', meta.badge)}>{meta.label}</span>
          <span className="ml-auto font-serif text-sm font-semibold text-ink">
            [{question.totalMarks} mark{question.totalMarks === 1 ? '' : 's'}]
          </span>
        </div>
        <div className="paper-lines px-5 py-5 pl-7 sm:py-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{question.title}</h2>
          <div className="text-[1.08rem] leading-[2rem] text-ink sm:text-lg sm:leading-[2rem]">
            <RichText text={question.prompt} />
          </div>
        </div>
      </div>

      {!hasBlanks && mode !== 'hard' && (
        <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          This question is answer-only, so it uses final-answer marking in this mode.
        </div>
      )}

      {effectiveMode === 'easy' && <EasyWorkings question={question} result={result} onSubmit={onSubmit} />}
      {effectiveMode === 'medium' && <MediumWorkings question={question} result={result} onSubmit={onSubmit} />}
      {effectiveMode === 'hard' && <HardAnswer question={question} result={result} onSubmit={onSubmit} />}

      {result && <Feedback question={question} result={result} />}

      {result && (
        <div className="sticky bottom-3 z-20 flex justify-end">
          <button
            type="button"
            onClick={onNext}
            autoFocus
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-white shadow-xl shadow-slate-900/20 transition focus-visible:outline-none focus-visible:ring-4',
              meta.button,
            )}
          >
            {isLast ? (
              <>
                <Flag className="h-4 w-4" /> See my results
              </>
            ) : (
              <>
                Next question <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}
