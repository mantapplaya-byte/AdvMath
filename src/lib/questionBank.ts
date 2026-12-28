import type { AnswerSpec, Question, QuestionDraft } from './types';
import { finalizeDrafts } from '../data';

export const CUSTOM_KEY = 'syw-custom-questions-v1';

export function loadCustomDrafts(): QuestionDraft[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isDraftLike);
  } catch {
    return [];
  }
}

export function saveCustomDrafts(drafts: QuestionDraft[]) {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(drafts));
  } catch {
    /* ignore */
  }
}

export function addCustomDraft(draft: QuestionDraft): QuestionDraft[] {
  const all = loadCustomDrafts();
  // replace if same id
  const idx = all.findIndex((d) => d.id === draft.id);
  if (idx >= 0) all[idx] = draft;
  else all.unshift(draft);
  saveCustomDrafts(all);
  return all;
}

export function removeCustomDraft(id: string): QuestionDraft[] {
  const all = loadCustomDrafts().filter((d) => d.id !== id);
  saveCustomDrafts(all);
  return all;
}

export function mergeQuestions(builtins: Question[], customDrafts: QuestionDraft[]): Question[] {
  const custom = finalizeDrafts(customDrafts);
  // custom questions override builtins with same id (shouldn't happen, but safe)
  const seen = new Set(custom.map((q) => q.id));
  return [...custom, ...builtins.filter((q) => !seen.has(q.id))];
}

export function exportDrafts(drafts: QuestionDraft[]): string {
  return JSON.stringify(drafts, null, 2);
}

export function parseImportedDrafts(text: string): { drafts: QuestionDraft[]; error?: string } {
  try {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const drafts = arr.filter(isDraftLike);
    if (drafts.length === 0) return { drafts: [], error: 'No valid questions found in the JSON.' };
    // ensure unique ids
    const used = new Set<string>();
    for (const d of drafts) {
      if (!d.id || used.has(d.id)) d.id = makeId();
      used.add(d.id);
      // basic normalization
      if (!d.steps) d.steps = [];
      if (!d.topic) d.topic = 'custom';
      if (!d.title) d.title = 'Untitled question';
      if (!d.finalLatex) d.finalLatex = String((d.final as any)?.value ?? '');
    }
    return { drafts };
  } catch (e) {
    return { drafts: [], error: 'Invalid JSON file.' };
  }
}

export function downloadJson(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function makeId(): string {
  return `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function isDraftLike(v: unknown): v is QuestionDraft {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return typeof o.title === 'string' && typeof o.prompt === 'string' && !!o.final && typeof o.final === 'object';
}

/** Build a simple answer-only question draft (works in all modes via fallback). */
export function makeSimpleDraft(opts: {
  id?: string;
  topic: QuestionDraft['topic'];
  title: string;
  prompt: string;
  final: AnswerSpec;
  finalLatex: string;
  tip?: string;
  marks?: number;
}): QuestionDraft {
  const marks = Math.max(1, Math.min(10, opts.marks ?? 2));
  return {
    id: opts.id ?? makeId(),
    topic: opts.topic,
    title: opts.title.trim(),
    prompt: opts.prompt.trim(),
    steps: [
      {
        guide: 'Tulis jawapan akhir dengan jelas.',
        parts: [opts.finalLatex],
        marks: [{ code: `A${marks}`, note: 'Jawapan akhir yang betul (correct final answer).' }],
        latex: opts.finalLatex,
      },
    ],
    final: opts.final,
    finalLatex: opts.finalLatex,
    tip: opts.tip?.trim() || undefined,
  };
}
