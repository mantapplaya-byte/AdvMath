export type Mode = 'easy' | 'medium' | 'hard';

export type TopicId = 'complex' | 'invtrig' | 'hyperbolic' | 'ode' | 'custom';

/**
 * Describes how a typed answer is checked. All `value` strings are written in the
 * same friendly syntax a student would type (e.g. "3x^2e^(2x)", "ln(81/8)").
 */
export type AnswerSpec =
  | { type: 'expr'; value: string; vars: string[]; placeholder?: string }
  | { type: 'exprC'; value: string; vars: string[]; placeholder?: string }
  | { type: 'equation'; value: string; vars: string[]; placeholder?: string }
  | { type: 'number'; value: string; placeholder?: string }
  | { type: 'set'; value: string[]; placeholder?: string }
  | { type: 'tuple'; value: string[]; labels?: string[]; placeholder?: string }
  | { type: 'matrix'; value: string[][]; placeholder?: string };

export interface Mark {
  /** Exam-style mark code, e.g. M1, A1, B1, dM1, A1ft */
  code: string;
  /** Guidance note explaining what earns the mark (may contain $...$ maths) */
  note: string;
}

export interface Blank {
  kind: 'blank';
  id: string;
  /** LaTeX of the correct tile (easy mode) — also used to build the full working line */
  tile: string;
  /** How the typed answer is checked (medium mode) */
  answer: AnswerSpec;
  /** LaTeX distractor tiles (easy mode) */
  distractors: string[];
}

export type Part = string | Blank;

export interface Step {
  /** Guidance shown in easy & medium modes (may contain $...$ maths) */
  guide: string;
  /** LaTeX fragments and blanks making up the guided line of working */
  parts: Part[];
  /** Marks awarded for this line of working */
  marks: Mark[];
  /** Optional full LaTeX line for the mark scheme (otherwise built from parts) */
  latex?: string;
  /** Optional extra hint for medium mode */
  hint?: string;
}

export interface QuestionDraft {
  id: string;
  topic: TopicId;
  title: string;
  prompt: string;
  steps: Step[];
  final: AnswerSpec;
  finalLatex: string;
  tip?: string;
}

export interface Question extends QuestionDraft {
  totalMarks: number;
}

export interface StudentEntry {
  raw?: string;
  tex?: string | null;
}

export interface QuestionResult {
  questionId: string;
  mode: Mode;
  earned: number;
  total: number;
  status: 'correct' | 'partial' | 'incorrect';
  /** Whether each step's marks were earned */
  stepEarned: boolean[];
  blankCorrect: Record<string, boolean>;
  entries: Record<string, StudentEntry>;
  finalEntry?: StudentEntry;
  gaveUp?: boolean;
  note?: string;
}

export interface Topic {
  id: TopicId;
  name: string;
  icon: string; // LaTeX
  blurb: string;
}
