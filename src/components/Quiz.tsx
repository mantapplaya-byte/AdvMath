import { useEffect, useState } from 'react';
import { Clock, LogOut } from 'lucide-react';
import type { QuestionResult } from '../lib/types';
import type { Session } from '../lib/session';
import { MODE_META } from '../lib/modes';
import { formatTime } from '../lib/scoring';
import { cn } from '../utils/cn';
import { QuestionCard } from './QuestionCard';

interface Props {
  session: Session;
  onFinish: (results: QuestionResult[], elapsed: number) => void;
  onQuit: () => void;
}

export function Quiz({ session, onFinish, onQuit }: Props) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, QuestionResult>>({});
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const { questions, mode } = session;
  const meta = MODE_META[mode];
  const q = questions[index];
  const answered = Object.values(results);
  const earned = answered.reduce((a, r) => a + r.earned, 0);
  const possible = questions.reduce((a, x) => a + x.totalMarks, 0);
  const isLast = index === questions.length - 1;

  const submit = (r: QuestionResult) => setResults((prev) => ({ ...prev, [r.questionId]: r }));

  const next = () => {
    if (isLast) {
      onFinish(
        questions.map((x) => results[x.id]).filter((r): r is QuestionResult => !!r),
        Date.now() - session.startedAt,
      );
      return;
    }
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quit = () => {
    if (answered.length === 0 || window.confirm('Leave this quiz? Your progress will be lost.')) onQuit();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
      {/* Progress header */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 border-b border-slate-200/80 bg-paper/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold', meta.badge)}>
            <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
            {meta.label} · {meta.tagline}
          </span>
          <span className="text-sm text-slate-600">
            Score{' '}
            <strong className="font-pen text-2xl leading-none text-pen">
              {earned}
            </strong>
            <span className="text-slate-400"> / {possible} marks</span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm tabular-nums text-slate-500">
            <Clock className="h-4 w-4" /> {formatTime(now - session.startedAt)}
          </span>
          <button
            type="button"
            onClick={quit}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-200/60 hover:text-slate-700"
          >
            <LogOut className="h-4 w-4" /> Quit
          </button>
        </div>
        <div className="mt-3 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answered.length}>
          {questions.map((x, i) => {
            const r = results[x.id];
            return (
              <div
                key={x.id}
                title={`Question ${i + 1}${r ? ` — ${r.earned}/${r.total}` : ''}`}
                className={cn(
                  'h-2 flex-1 rounded-full transition-colors',
                  r?.status === 'correct' && 'bg-emerald-500',
                  r?.status === 'partial' && 'bg-amber-400',
                  r?.status === 'incorrect' && 'bg-rose-500',
                  !r && i === index && 'bg-slate-800',
                  !r && i !== index && 'bg-slate-200',
                )}
              />
            );
          })}
        </div>
      </div>

      <QuestionCard
        key={`${session.id}-${q.id}`}
        question={q}
        mode={mode}
        index={index}
        count={questions.length}
        result={results[q.id]}
        onSubmit={submit}
        onNext={next}
        isLast={isLast}
      />
    </div>
  );
}
