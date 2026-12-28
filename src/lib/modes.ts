import type { Mode } from './types';

export interface ModeMeta {
  label: string;
  tagline: string;
  desc: string;
  bullets: string[];
  badge: string;
  dot: string;
  card: string;
  cardActive: string;
  icon: string;
  button: string;
  bar: string;
}

export const MODE_META: Record<Mode, ModeMeta> = {
  easy: {
    label: 'Easy',
    tagline: 'Match the working',
    desc: 'The full worked solution is laid out with gaps. Drag or tap the right expression into each box.',
    bullets: ['Step-by-step guidance', 'Tile bank with distractors', 'Marks shown on every line'],
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
    card: 'hover:border-emerald-300',
    cardActive: 'border-emerald-500 ring-4 ring-emerald-500/15 bg-emerald-50/60',
    icon: 'bg-emerald-500 text-white',
    button: 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500/40',
    bar: 'bg-emerald-500',
  },
  medium: {
    label: 'Medium',
    tagline: 'Guided working',
    desc: 'Each step is described for you — type the missing expressions yourself, with a live preview of your maths.',
    bullets: ['Guided steps & hints', 'Type key expressions', 'Partial credit per step'],
    badge: 'bg-amber-100 text-amber-900 border-amber-200',
    dot: 'bg-amber-500',
    card: 'hover:border-amber-300',
    cardActive: 'border-amber-500 ring-4 ring-amber-500/15 bg-amber-50/60',
    icon: 'bg-amber-500 text-white',
    button: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500/40',
    bar: 'bg-amber-500',
  },
  hard: {
    label: 'Hard',
    tagline: 'Exam conditions',
    desc: 'Just the question. Type your final answer — no steps, no hints, no guide. All or nothing.',
    bullets: ['No guidance at all', 'Final answer only', 'Full mark scheme if wrong'],
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    dot: 'bg-rose-500',
    card: 'hover:border-rose-300',
    cardActive: 'border-rose-500 ring-4 ring-rose-500/15 bg-rose-50/60',
    icon: 'bg-rose-600 text-white',
    button: 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500/40',
    bar: 'bg-rose-500',
  },
};
