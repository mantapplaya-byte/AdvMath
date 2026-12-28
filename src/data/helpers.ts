import type { AnswerSpec, Blank, Mark, Part, Step } from '../lib/types';

/** String.raw so LaTeX can be written without double-escaping */
export const t = String.raw;

export const num = (value: string): AnswerSpec => ({ type: 'number', value });
export const expr = (value: string, vars: string[] = ['x']): AnswerSpec => ({ type: 'expr', value, vars });
export const exprC = (value: string, vars: string[] = ['x']): AnswerSpec => ({ type: 'exprC', value, vars });
export const eqn = (value: string, vars: string[] = ['x']): AnswerSpec => ({ type: 'equation', value, vars });
export const set = (value: string[]): AnswerSpec => ({ type: 'set', value });
export const tuple = (value: string[], labels?: string[]): AnswerSpec => ({ type: 'tuple', value, labels });
export const mat = (value: string[][]): AnswerSpec => ({ type: 'matrix', value });

/** A gap in the working: correct tile (LaTeX), how typed answers are checked, distractor tiles */
export const B = (tile: string, answer: AnswerSpec, distractors: string[]): Blank => ({
  kind: 'blank',
  id: '',
  tile,
  answer,
  distractors,
});

export const mk = (code: string, note: string): Mark => ({ code, note });

export const step = (
  guide: string,
  parts: Part[],
  marks: Mark[] = [],
  extra: { latex?: string; hint?: string } = {},
): Step => ({ guide, parts, marks, ...extra });
