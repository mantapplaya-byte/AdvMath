import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Clock, Home, Minus, RefreshCw, Shuffle, Trophy, X } from 'lucide-react';
import type { Mode, QuestionResult } from '../lib/types';
import type { Session } from '../lib/session';
import { topicById } from '../data';
import { MODE_META } from '../lib/modes';
import { formatTime, gradeFor, markValue } from '../lib/scoring';
import { cn } from '../utils/cn';
import { MarkScheme } from './MarkScheme';
import { Tex } from './Tex';

interface Props {
  session: Session;
  results: QuestionResult[];
  elapsed: number;
  onRetry: (mode: Mode) => void;
  onNew: () => void;
  onHome: () => void;
}

export function Results({ session, results, elapsed, onRetry, onNew, onHome }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const byId = useMemo(() => new Map(results.map((r) => [r.questionId, r])), [results]);
  const total = session.questions.reduce((a, q) => a + q.totalMarks, 0);
  const earned = results.reduce((a, r) => a + r.earned, 0);
  const pct = total ? Math.round((earned / total) * 100) : 0;
  const { grade, message } = gradeFor(pct);
  const fullMarks = results.filter((r) => r.status === 'correct').length;
  const meta = MODE_META[session.mode];

  // Method / Accuracy / Independent breakdown
  const byType = useMemo(() => {
    const acc: Record<'M' | 'A' | 'B', { earned: number; total: number }> = {
      M: { earned: 0, total: 0 },
      A: { earned: 0, total: 0 },
      B: { earned: 0, total: 0 },
    };
    for (const q of session.questions) {
      const r = byId.get(q.id);
      q.steps.forEach((s, i) =>
        s.marks.forEach((m) => {
          const type = m.code.replace(/^d/, '')[0] as 'M' | 'A' | 'B';
          if (!acc[type]) return;
          const v = markValue(m.code);
          acc[type].total += v;
          if (r?.stepEarned[i]) acc[type].earned += v;
        }),
      );
    }
    return acc;
  }, [session.questions, byId]);

  const byTopic = useMemo(() => {
    const map = new Map<string, { earned: number; total: number }>();
    for (const q of session.questions) {
      const r = byId.get(q.id);
      const cur = map.get(q.topic) ?? { earned: 0, total: 0 };
      cur.total += q.totalMarks;
      cur.earned += r?.earned ?? 0;
      map.set(q.topic, cur);
    }
    return [...map.entries()].map(([id, v]) => ({ topic: topicById(id as never), ...v }));
  }, [session.questions, byId]);

  const R = 54;
  const C = 2 * Math.PI * R;
  const ringColor = pct >= 70 ? 'text-emerald-500' : pct >= 50 ? 'text-amber-500' : 'text-rose-500';

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        {/* Score card */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 animate-rise">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-100/60 blur-2xl" aria-hidden />
          <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div className="relative h-40 w-40 shrink-0">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle cx="64" cy="64" r={R} fill="none" stroke="#e2e8f0" strokeWidth="11" />
                <circle
                  cx="64"
                  cy="64"
                  r={R}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={animate ? C * (1 - pct / 100) : C}
                  className={cn('transition-[stroke-dashoffset] duration-[1200ms] ease-out', ringColor)}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="font-serif text-4xl font-semibold text-ink">{pct}%</div>
                  <div className="text-xs text-slate-500">
                    {earned}/{total} marks
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span className="text-sm font-semibold uppercase tracking-wider text-slate-500">Quiz complete</span>
              </div>
              <div className="mt-2 flex items-baseline justify-center gap-3 sm:justify-start">
                <span className="font-pen text-7xl font-bold leading-none text-pen">{grade}</span>
                <span className="text-sm text-slate-500">grade estimate</span>
              </div>
              <p className="mt-2 font-serif text-lg text-ink">{message}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs sm:justify-start">
                <span className={cn('rounded-full border px-2.5 py-1 font-semibold', meta.badge)}>
                  {meta.label} mode
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-600">
                  <Check className="h-3.5 w-3.5" /> {fullMarks}/{session.questions.length} full marks
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-600">
                  <Clock className="h-3.5 w-3.5" /> {formatTime(elapsed)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Breakdown */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm animate-rise">
          <h2 className="font-serif text-lg font-semibold text-ink">Where your marks came from</h2>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {(
              [
                ['M', 'Method'],
                ['A', 'Accuracy'],
                ['B', 'Independent'],
              ] as const
            ).map(([k, label]) => {
              const v = byType[k];
              return (
                <div key={k} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center">
                  <div className="font-pen text-3xl font-bold leading-none text-pen">
                    {v.earned}
                    <span className="text-xl text-slate-400">/{v.total}</span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-500">
                    <span className="font-mono font-semibold text-ink">{k}</span> · {label}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 space-y-3">
            {byTopic.map(({ topic, earned: e, total: t }) => {
              const p = t ? (e / t) * 100 : 0;
              return (
                <div key={topic.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-700">
                      <Tex tex={topic.icon} className="w-6 text-center text-[0.85rem]" /> {topic.name}
                    </span>
                    <span className="tabular-nums text-slate-500">
                      {e}/{t}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cn(
                        'h-full rounded-full transition-[width] duration-1000 ease-out',
                        p >= 70 ? 'bg-emerald-500' : p >= 50 ? 'bg-amber-400' : 'bg-rose-500',
                      )}
                      style={{ width: animate ? `${p}%` : '0%' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Actions */}
      <section className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
        <span className="mr-1 text-sm font-medium text-slate-600">Retry these questions in:</span>
        {(['easy', 'medium', 'hard'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onRetry(m)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition hover:-translate-y-px',
              MODE_META[m].badge,
            )}
          >
            <RefreshCw className="h-3.5 w-3.5" /> {MODE_META[m].label}
          </button>
        ))}
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Shuffle className="h-4 w-4" /> New questions
          </button>
          <button
            type="button"
            onClick={onHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Home className="h-4 w-4" /> Home
          </button>
        </div>
      </section>

      {/* Review */}
      <section className="mt-8">
        <h2 className="font-serif text-2xl font-semibold text-ink">Review your answers</h2>
        <p className="mt-1 text-sm text-slate-500">Open any question to see the full working and where each mark was awarded.</p>
        <ul className="mt-4 space-y-2.5">
          {session.questions.map((q, i) => {
            const r = byId.get(q.id);
            const isOpen = open === q.id;
            const topic = topicById(q.topic);
            return (
              <li key={q.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : q.id)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 sm:px-5"
                  aria-expanded={isOpen}
                >
                  <span
                    className={cn(
                      'grid h-8 w-8 shrink-0 place-items-center rounded-full text-white',
                      r?.status === 'correct' && 'bg-emerald-500',
                      r?.status === 'partial' && 'bg-amber-500',
                      (r?.status === 'incorrect' || !r) && 'bg-rose-500',
                    )}
                  >
                    {r?.status === 'correct' ? (
                      <Check className="h-4 w-4" strokeWidth={3} />
                    ) : r?.status === 'partial' ? (
                      <Minus className="h-4 w-4" strokeWidth={3} />
                    ) : (
                      <X className="h-4 w-4" strokeWidth={3} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink">
                      Q{i + 1}. {q.title}
                    </span>
                    <span className="text-xs text-slate-500">{topic.name}</span>
                  </span>
                  <span className="font-pen text-2xl font-bold leading-none text-pen">
                    {r?.earned ?? 0}/{q.totalMarks}
                  </span>
                  <ChevronDown className={cn('h-5 w-5 shrink-0 text-slate-400 transition-transform', isOpen && 'rotate-180')} />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/60 p-3 sm:p-4 animate-rise">
                    <MarkScheme question={q} result={r} compact />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
