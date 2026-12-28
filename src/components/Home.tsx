import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Grid3x3, History, PenLine, Puzzle, Sparkles, Target } from 'lucide-react';
import type { Mode, Question, QuestionDraft, Topic, TopicId } from '../lib/types';
import type { Settings } from '../lib/session';
import { MODE_META } from '../lib/modes';
import { cn } from '../utils/cn';
import { BankManager } from './BankManager';
import { MarkKey } from './MarkScheme';
import { Tex } from './Tex';

export interface HistoryItem {
  mode: Mode;
  pct: number;
  earned: number;
  total: number;
  at: number;
}

interface Props {
  initial: Settings;
  history: HistoryItem[];
  questions: Question[];
  topics: Topic[];
  customDrafts: QuestionDraft[];
  onCustomDraftsChange: (next: QuestionDraft[]) => void;
  onStart: (s: Settings) => void;
}

const MODE_ICONS: Record<Mode, typeof Puzzle> = { easy: Puzzle, medium: PenLine, hard: Target };

export function Home({ initial, history, questions, topics, customDrafts, onCustomDraftsChange, onStart }: Props) {
  const [mode, setMode] = useState<Mode>(initial.mode);
  const [selectedTopics, setSelectedTopics] = useState<TopicId[]>(() => {
    const valid = new Set(topics.map((t) => t.id));
    const seeded = initial.topics.filter((t) => valid.has(t));
    return seeded.length > 0 ? seeded : topics.map((t) => t.id);
  });
  const [count, setCount] = useState<number | 'all'>(initial.count);

  // When new topics appear (e.g. first custom question added), auto-select them.
  const topicIds = topics.map((t) => t.id).join(',');
  useEffect(() => {
    setSelectedTopics((prev) => {
      const valid = new Set(topics.map((t) => t.id));
      const kept = prev.filter((id) => valid.has(id));
      const added = topics.map((t) => t.id).filter((id) => !prev.includes(id));
      const next = [...kept, ...added];
      return next.length === prev.length && next.every((v, i) => v === prev[i]) ? prev : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicIds]);

  const pool = useMemo(() => questions.filter((q) => selectedTopics.includes(q.topic)), [questions, selectedTopics]);
  const n = count === 'all' ? pool.length : Math.min(count, pool.length);
  const allSelected = topics.length > 0 && selectedTopics.length === topics.length;

  const toggleTopic = (id: TopicId) =>
    setSelectedTopics((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="pb-24">
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-16">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Advanced Maths PASUM
          </span>
          <h1 className="mt-5 font-serif text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Show your <span className="pen-underline">working</span>.
            <br />
            <span className="text-slate-500">Earn every mark.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
            An Advanced Maths PASUM quiz marked like a real exam. Get something wrong and you'll see the full
            worked solution with every <span className="font-pen text-2xl font-bold text-pen">M1</span>,{' '}
            <span className="font-pen text-2xl font-bold text-pen">A1</span> and{' '}
            <span className="font-pen text-2xl font-bold text-pen">B1</span> placed exactly where an examiner
            would award it.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#setup"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              Choose a mode <ArrowRight className="h-4 w-4" />
            </a>
            <span className="text-sm text-slate-500">
              {questions.length} exam-style questions{customDrafts.length > 0 ? ` (${customDrafts.length} custom)` : ''} · {topics.length} topics ·{' '}
              {questions.reduce((a, q) => a + q.totalMarks, 0)} marks
            </span>
          </div>
          {history.length > 0 && (
            <div className="mt-7 max-w-md rounded-2xl border border-slate-200 bg-white/80 p-3.5 shadow-sm">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <History className="h-3.5 w-3.5" /> Recent sessions
              </p>
              <ul className="flex flex-wrap gap-2">
                {history.slice(0, 5).map((h) => (
                  <li
                    key={h.at}
                    className={cn('rounded-lg border px-2.5 py-1 text-xs font-medium', MODE_META[h.mode].badge)}
                    title={new Date(h.at).toLocaleString()}
                  >
                    {MODE_META[h.mode].label} · {h.earned}/{h.total} ({h.pct}%)
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <SampleScript />
      </section>

      {/* SETUP */}
      <section id="setup" className="mx-auto max-w-6xl scroll-mt-20 px-4 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur sm:p-8">
          <StepHeading n={1} title="Choose your difficulty" sub="Every mode shows the full mark scheme when you slip up." />
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {(Object.keys(MODE_META) as Mode[]).map((m) => {
              const meta = MODE_META[m];
              const Icon = MODE_ICONS[m];
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={active}
                  className={cn(
                    'group relative flex flex-col rounded-2xl border-2 bg-white p-5 text-left transition-all hover:-translate-y-0.5',
                    active ? meta.cardActive : cn('border-slate-200', meta.card),
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className={cn('grid h-11 w-11 place-items-center rounded-xl shadow-sm', meta.icon)}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={cn(
                        'grid h-6 w-6 place-items-center rounded-full border-2 transition',
                        active ? 'border-transparent bg-ink text-white' : 'border-slate-300',
                      )}
                    >
                      {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-serif text-2xl font-semibold text-ink">{meta.label}</span>
                    <span className="text-sm font-medium text-slate-500">{meta.tagline}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{meta.desc}</p>
                  <ul className="mt-4 space-y-1.5">
                    {meta.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-sm text-slate-600">
                        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} /> {b}
                      </li>
                    ))}
                  </ul>
                  <ModePreview mode={m} />
                </button>
              );
            })}
          </div>

          <div className="my-8 border-t border-dashed border-slate-200" />

          <div className="flex flex-col items-center gap-3">
            <StepHeading
              n={2}
              title="Pick your topics"
              sub={`${pool.length} questions available in your selection.`}
              align="center"
            />
            <button
              type="button"
              onClick={() => setSelectedTopics(allSelected ? [] : topics.map((tp) => tp.id))}
              className="text-sm font-semibold text-slate-600 underline-offset-4 hover:text-ink hover:underline"
            >
              {allSelected ? 'Clear all' : 'Select all'}
            </button>
          </div>
          <div className="mx-auto mt-6 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-2">
            {topics.map((tp) => {
              const active = selectedTopics.includes(tp.id);
              const qCount = questions.filter((q) => q.topic === tp.id).length;
              return (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() => toggleTopic(tp.id)}
                  aria-pressed={active}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition',
                    active ? 'border-ink bg-ink text-white shadow-md' : 'border-slate-200 bg-white text-ink hover:border-slate-300',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[0.95rem]',
                      active ? 'bg-white/10' : 'bg-slate-100',
                    )}
                  >
                    <Tex tex={tp.icon} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{tp.name}</span>
                    <span className={cn('block truncate text-xs', active ? 'text-slate-300' : 'text-slate-500')}>
                      {tp.blurb} · {qCount}Q
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="my-8 border-t border-dashed border-slate-200" />

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <StepHeading n={3} title="How many questions?" />
              <div className="mt-4 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                {([5, 10, 'all'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCount(c)}
                    className={cn(
                      'rounded-lg px-4 py-2 text-sm font-semibold transition',
                      count === c ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink',
                    )}
                  >
                    {c === 'all' ? `All (${pool.length})` : c}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <button
                type="button"
                disabled={n === 0}
                onClick={() => onStart({ mode, topics: selectedTopics, count })}
                className={cn(
                  'inline-flex items-center justify-center gap-2 rounded-xl px-7 py-4 text-lg font-semibold text-white shadow-xl shadow-slate-900/15 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:hover:translate-y-0',
                  MODE_META[mode].button,
                )}
              >
                Start {MODE_META[mode].label} quiz <ArrowRight className="h-5 w-5" />
              </button>
              <span className="text-center text-xs text-slate-500 sm:text-right">
                {n === 0 ? 'Select at least one topic' : `${n} question${n === 1 ? '' : 's'} · mixed topics`}
              </span>
            </div>
          </div>
        </div>
      </section>

      <BankManager customDrafts={customDrafts} onChange={onCustomDraftsChange} />

      {/* MARK KEY */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white/70 p-6 sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Grid3x3 className="h-4 w-4" /> Reading a mark scheme
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">How the marks work</h2>
            <p className="mt-3 text-slate-600">
              Real exams reward the method, not just the answer. Each line of working carries its own marks — so
              even a wrong final answer can pick up method marks. Our feedback shows you exactly where they sit.
            </p>
          </div>
          <MarkKey />
        </div>
      </section>
    </div>
  );
}

function StepHeading({
  n,
  title,
  sub,
  align = 'left',
}: {
  n: number;
  title: string;
  sub?: string;
  align?: 'left' | 'center';
}) {
  const centered = align === 'center';
  return (
    <div className={cn('flex gap-3', centered ? 'flex-col items-center text-center' : 'items-start')}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink font-serif text-sm font-semibold text-white">
        {n}
      </span>
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}

function ModePreview({ mode }: { mode: Mode }) {
  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-[0.9rem]">
      {mode === 'easy' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Tex tex="\dfrac{du}{dx} = " />
          <span className="rounded-md border-2 border-dashed border-emerald-400 bg-white px-2 py-0.5">
            <Tex tex="3x^2" />
          </span>
          <span className="ml-auto flex gap-1">
            <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs">
              <Tex tex="x^2" />
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs">
              <Tex tex="3x^3" />
            </span>
          </span>
        </div>
      )}
      {mode === 'medium' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Tex tex="\dfrac{dv}{dx} = " />
          <span className="rounded-md border-2 border-amber-400 bg-white px-2 py-0.5 font-mono text-xs text-slate-700">
            2e^(2x)<span className="animate-pulse">|</span>
          </span>
          <span className="ml-auto text-xs text-slate-400">→</span>
          <Tex tex="2e^{2x}" />
        </div>
      )}
      {mode === 'hard' && (
        <div className="flex items-center gap-2">
          <span className="flex-1 rounded-md border-2 border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-400">
            Final answer…
          </span>
          <span className="font-pen text-lg font-bold leading-none text-pen">/4</span>
        </div>
      )}
    </div>
  );
}

function SampleScript() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-rise lg:mx-0">
      <div className="absolute -inset-3 rotate-2 rounded-3xl bg-amber-100/70" aria-hidden />
      <div className="relative -rotate-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-2.5 text-xs text-slate-500">
          <span className="font-semibold uppercase tracking-wider">Candidate script</span>
          <span className="font-serif">Q3 · [4 marks]</span>
        </div>
        <div className="paper-lines relative space-y-3 px-5 py-4 pr-24">
          <div className="text-sm text-slate-600">
            <Tex tex="y = x^3e^{2x}" />, find <Tex tex="\frac{dy}{dx}" />
          </div>
          <div className="relative">
            <Tex tex="u' = 3x^2,\; v' = 2e^{2x}" />
            <span className="absolute -right-20 top-0 flex items-center gap-1 font-pen text-2xl font-bold leading-none text-emerald-600">
              B1 B1 ✓
            </span>
          </div>
          <div className="relative">
            <Tex tex="\dfrac{dy}{dx} = 2x^3e^{2x} + 3x^2e^{2x}" />
            <span className="absolute -right-20 top-1 font-pen text-2xl font-bold leading-none text-emerald-600">M1 ✓</span>
          </div>
          <div className="relative">
            <span className="decoration-pen decoration-2 [text-decoration-line:line-through]">
              <Tex tex="= x^2e^{2x}(3x + 2)" />
            </span>
            <span className="absolute -right-20 top-0 font-pen text-2xl font-bold leading-none text-pen">A0 ✗</span>
          </div>
          <p className="font-pen text-xl leading-tight text-pen">factorised wrongly — should be (2x + 3)</p>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
          <span className="text-xs text-slate-500">Examiner total</span>
          <span className="grid h-14 w-14 -rotate-6 place-items-center rounded-full border-[3px] border-pen font-pen text-2xl font-bold text-pen">
            3/4
          </span>
        </div>
      </div>
    </div>
  );
}
