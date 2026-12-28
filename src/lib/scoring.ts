import type { Blank, Mode, Question, QuestionResult, Step, StudentEntry } from './types';

export function markValue(code: string): number {
  const m = code.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 1;
}

/** The code an examiner writes when the mark is lost, e.g. M1 -> M0, A1ft -> A0ft */
export function lostCode(code: string): string {
  return code.replace(/\d+/, '0');
}

export function stepValue(step: Step): number {
  return step.marks.reduce((a, m) => a + markValue(m.code), 0);
}

export function stepBlanks(step: Step): Blank[] {
  return step.parts.filter((p): p is Blank => typeof p !== 'string');
}

export function allBlanks(q: { steps: Step[] }): Blank[] {
  return q.steps.flatMap(stepBlanks);
}

export function stepLatex(step: Step): string {
  return step.latex ?? step.parts.map((p) => (typeof p === 'string' ? p : p.tile)).join(' ');
}

function statusFor(earned: number, total: number): QuestionResult['status'] {
  if (earned >= total) return 'correct';
  return earned > 0 ? 'partial' : 'incorrect';
}

export function guidedResult(
  q: Question,
  mode: Mode,
  blankCorrect: Record<string, boolean>,
  entries: Record<string, StudentEntry>,
  gaveUp = false,
): QuestionResult {
  const stepEarned = q.steps.map((s) => {
    const bs = stepBlanks(s);
    return bs.length === 0 ? !gaveUp : bs.every((b) => blankCorrect[b.id]);
  });
  const earned = q.steps.reduce((a, s, i) => a + (stepEarned[i] ? stepValue(s) : 0), 0);
  return {
    questionId: q.id,
    mode,
    earned,
    total: q.totalMarks,
    status: statusFor(earned, q.totalMarks),
    stepEarned,
    blankCorrect,
    entries,
    gaveUp,
  };
}

export function hardResult(
  q: Question,
  correct: boolean,
  finalEntry: StudentEntry,
  note?: string,
  gaveUp = false,
): QuestionResult {
  return {
    questionId: q.id,
    mode: 'hard',
    earned: correct ? q.totalMarks : 0,
    total: q.totalMarks,
    status: correct ? 'correct' : 'incorrect',
    stepEarned: q.steps.map(() => correct),
    blankCorrect: {},
    entries: {},
    finalEntry,
    gaveUp,
    note,
  };
}

export interface Tile {
  id: string;
  tex: string;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** One tile per blank plus de-duplicated distractors, shuffled. */
export function buildTiles(q: Question): Tile[] {
  const blanks = allBlanks(q);
  const tiles: Tile[] = [];
  const seen = new Set<string>();
  blanks.forEach((b) => {
    tiles.push({ id: `${b.id}-t`, tex: b.tile });
    seen.add(b.tile);
  });
  blanks.forEach((b) =>
    b.distractors.forEach((d, j) => {
      if (seen.has(d)) return;
      seen.add(d);
      tiles.push({ id: `${b.id}-d${j}`, tex: d });
    }),
  );
  return shuffle(tiles);
}

export function gradeFor(pct: number): { grade: string; message: string } {
  if (pct >= 90) return { grade: 'A*', message: 'Outstanding — exam-ready working.' };
  if (pct >= 80) return { grade: 'A', message: 'Excellent work. Just a few marks dropped.' };
  if (pct >= 70) return { grade: 'B', message: 'Strong performance — review the marks you lost.' };
  if (pct >= 60) return { grade: 'C', message: 'Solid foundations. Study the mark schemes below.' };
  if (pct >= 50) return { grade: 'D', message: 'Getting there — focus on the method marks.' };
  if (pct >= 40) return { grade: 'E', message: 'Keep practising — try an easier mode first.' };
  return { grade: 'U', message: 'Tough set! Work through the mark schemes and try again.' };
}

export function formatTime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
