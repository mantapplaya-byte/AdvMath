import type { Mode, Question, TopicId } from './types';
import { QUESTIONS } from '../data';
import { shuffle } from './scoring';

export interface Settings {
  mode: Mode;
  topics: TopicId[];
  count: number | 'all';
}

export interface Session {
  id: number;
  mode: Mode;
  questions: Question[];
  startedAt: number;
  settings: Settings;
}

let sessionCounter = 0;

/** Picks questions round-robin across the chosen topics so a quiz mixes topics. */
export function pickQuestions(settings: Settings, pool: Question[] = QUESTIONS): Question[] {
  const filtered = pool.filter((q) => settings.topics.includes(q.topic));
  const n = settings.count === 'all' ? filtered.length : Math.min(settings.count, filtered.length);
  const byTopic = shuffle(settings.topics)
    .map((tp) => shuffle(filtered.filter((q) => q.topic === tp)))
    .filter((g) => g.length);
  const out: Question[] = [];
  while (out.length < n && byTopic.some((g) => g.length)) {
    for (const g of byTopic) {
      const q = g.shift();
      if (q && out.length < n) out.push(q);
    }
  }
  return out;
}

export function createSession(settings: Settings, questions?: Question[], pool?: Question[]): Session {
  return {
    id: ++sessionCounter,
    mode: settings.mode,
    questions: questions ? shuffle(questions) : pickQuestions(settings, pool),
    startedAt: Date.now(),
    settings,
  };
}
