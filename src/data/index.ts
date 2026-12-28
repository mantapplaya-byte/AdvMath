import type { Question, QuestionDraft, Topic, TopicId } from '../lib/types';
import { stepValue } from '../lib/scoring';
import { complexQuestions } from './bankComplex';
import { invTrigQuestions } from './bankInvTrig';
import { hyperbolicQuestions } from './bankHyperbolic';
import { odeQuestions } from './bankODE';
import { t } from './helpers';

export const TOPICS: Topic[] = [
  {
    id: 'complex',
    name: 'Nombor Kompleks',
    icon: t`z = re^{i\theta}`,
    blurb: 'Euler, De Moivre, lokus & konjugat',
  },
  {
    id: 'invtrig',
    name: 'Fungsi Trigonometri Songsang',
    icon: t`\sin^{-1}x`,
    blurb: 'Identiti & persamaan songsang',
  },
  {
    id: 'hyperbolic',
    name: 'Fungsi Hiperbolik',
    icon: t`\sinh x`,
    blurb: 'Identiti, pembezaan & songsang',
  },
  {
    id: 'ode',
    name: 'Persamaan Pembezaan',
    icon: t`\dfrac{dy}{dx}`,
    blurb: 'Linear, tepat & Bernoulli',
  },
  {
    id:'imran',
    name: 'Imran testing',
    icon: t`\dfrac{dy}{dx}`,
    blurb: 'bayangkan kau ada mak',
  },
];

export const CUSTOM_TOPIC: Topic = {
  id: 'custom',
  name: 'Soalan Custom',
  icon: t`\star`,
  blurb: 'Soalan yang anda tambah sendiri',
};

export const ALL_TOPICS: Topic[] = [...TOPICS, CUSTOM_TOPIC];

export const topicById = (id: TopicId): Topic => ALL_TOPICS.find((tp) => tp.id === id) ?? CUSTOM_TOPIC;

export function finalizeDrafts(drafts: QuestionDraft[]): Question[] {
  return drafts.map((d) => {
    const steps = d.steps.map((s, si) => {
      let bi = 0;
      return {
        ...s,
        parts: s.parts.map((p) => (typeof p === 'string' ? p : { ...p, id: `${d.id}-s${si}-b${bi++}` })),
      };
    });
    return { ...d, steps, totalMarks: steps.reduce((a, s) => a + stepValue(s), 0) };
  });
}

export const BUILTIN_QUESTIONS: Question[] = finalizeDrafts([
  ...complexQuestions,
  ...invTrigQuestions,
  ...hyperbolicQuestions,
  ...odeQuestions,
]);

/** Backward-compatible default list (built-ins only). */
export const QUESTIONS: Question[] = BUILTIN_QUESTIONS;

export const questionById = (id: string, all: Question[] = QUESTIONS): Question | undefined =>
  all.find((q) => q.id === id);
