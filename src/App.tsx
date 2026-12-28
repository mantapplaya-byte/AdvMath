import { useCallback, useMemo, useState } from 'react';
import type { Mode, QuestionDraft, QuestionResult } from './lib/types';
import { createSession, type Session, type Settings } from './lib/session';
import { ALL_TOPICS, BUILTIN_QUESTIONS, TOPICS } from './data';
import { loadCustomDrafts, mergeQuestions, saveCustomDrafts } from './lib/questionBank';
import { MODE_META } from './lib/modes';
import { Header } from './components/Header';
import { Home, type HistoryItem } from './components/Home';
import { Quiz } from './components/Quiz';
import { Results } from './components/Results';

type Screen =
  | { name: 'home' }
  | { name: 'quiz'; session: Session }
  | { name: 'results'; session: Session; results: QuestionResult[]; elapsed: number };

const HISTORY_KEY = 'syw-history-v1';

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'auto' });

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [customDrafts, setCustomDrafts] = useState<QuestionDraft[]>(loadCustomDrafts);
  const [settings, setSettings] = useState<Settings>({
    mode: 'easy',
    topics: TOPICS.map((t) => t.id),
    count: 5,
  });
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);

  const questions = useMemo(() => mergeQuestions(BUILTIN_QUESTIONS, customDrafts), [customDrafts]);
  const topics = useMemo(() => {
    const hasCustom = questions.some((q) => q.topic === 'custom');
    return hasCustom ? ALL_TOPICS : TOPICS;
  }, [questions]);

  const updateCustomDrafts = useCallback((next: QuestionDraft[]) => {
    setCustomDrafts(next);
    try {
      saveCustomDrafts(next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const start = useCallback((s: Settings) => {
    setSettings(s);
    setScreen({ name: 'quiz', session: createSession(s, undefined, questions) });
    scrollTop();
  }, [questions]);

  const finish = (session: Session, results: QuestionResult[], elapsed: number) => {
    const total = session.questions.reduce((a, q) => a + q.totalMarks, 0);
    const earned = results.reduce((a, r) => a + r.earned, 0);
    const item: HistoryItem = {
      mode: session.mode,
      earned,
      total,
      pct: total ? Math.round((earned / total) * 100) : 0,
      at: Date.now(),
    };
    const next = [item, ...history].slice(0, 10);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
    setScreen({ name: 'results', session, results, elapsed });
    scrollTop();
  };

  const goHome = () => {
    if (screen.name === 'quiz' && !window.confirm('Leave this quiz? Your progress will be lost.')) return;
    setScreen({ name: 'home' });
    scrollTop();
  };

  const retry = (session: Session, mode: Mode) => {
    const s = { ...session.settings, mode };
    setSettings(s);
    setScreen({ name: 'quiz', session: createSession(s, session.questions) });
    scrollTop();
  };

  const subtitle =
    screen.name === 'quiz'
      ? `${MODE_META[screen.session.mode].label} mode · ${MODE_META[screen.session.mode].tagline}`
      : screen.name === 'results'
        ? 'Your results'
        : undefined;

  return (
    <div className="min-h-screen">
      <Header onHome={goHome} subtitle={subtitle} />
      <main>
        {screen.name === 'home' && (
          <Home
            initial={settings}
            history={history}
            questions={questions}
            topics={topics}
            customDrafts={customDrafts}
            onCustomDraftsChange={updateCustomDrafts}
            onStart={start}
          />
        )}
        {screen.name === 'quiz' && (
          <Quiz
            key={screen.session.id}
            session={screen.session}
            onFinish={(results, elapsed) => finish(screen.session, results, elapsed)}
            onQuit={() => {
              setScreen({ name: 'home' });
              scrollTop();
            }}
          />
        )}
        {screen.name === 'results' && (
          <Results
            session={screen.session}
            results={screen.results}
            elapsed={screen.elapsed}
            onRetry={(m) => retry(screen.session, m)}
            onNew={() => start(screen.session.settings)}
            onHome={goHome}
          />
        )}
      </main>
      <footer className="border-t border-slate-200/80 py-8 text-center text-xs text-slate-500">
        Show Your Working · Advanced Maths PASUM · exam-style mark schemes (M = method, A = accuracy, B = independent)
      </footer>
    </div>
  );
}
