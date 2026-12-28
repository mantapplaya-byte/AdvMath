import { useMemo, useState } from 'react';
import { Check, Eye, Info } from 'lucide-react';
import type { Blank, Question, QuestionResult, StudentEntry } from '../lib/types';
import { allBlanks, guidedResult } from '../lib/scoring';
import { checkAnswer, emptyMatrixValue, isEmptyInput } from '../lib/mathCheck';
import { MathInput } from './MathInput';
import { StepRow } from './StepRow';
import { SyntaxHelp } from './SyntaxHelp';

interface Props {
  question: Question;
  result?: QuestionResult;
  onSubmit: (r: QuestionResult) => void;
}

export function MediumWorkings({ question, result, onSubmit }: Props) {
  const locked = !!result;
  const blanks = useMemo(() => allBlanks(question), [question]);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(blanks.map((b) => [b.id, b.answer.type === 'matrix' ? emptyMatrixValue(b.answer) : ''])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const filled = blanks.filter((b) => !isEmptyInput(values[b.id] ?? '', b.answer)).length;
  const allFilled = filled === blanks.length;

  const setValue = (id: string, v: string) => {
    setValues((prev) => ({ ...prev, [id]: v }));
    if (errors[id])
      setErrors((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
  };

  const submit = (gaveUp = false) => {
    const checks = blanks.map((b) => [b, checkAnswer(values[b.id] ?? '', b.answer)] as const);
    if (!gaveUp) {
      const errs: Record<string, string> = {};
      for (const [b, c] of checks) if (c.status === 'invalid') errs[b.id] = c.message ?? "Couldn't read that";
      if (Object.keys(errs).length) {
        setErrors(errs);
        return;
      }
      if (!allFilled) return;
    }
    const blankCorrect: Record<string, boolean> = {};
    const entries: Record<string, StudentEntry> = {};
    for (const [b, c] of checks) {
      blankCorrect[b.id] = c.status === 'correct';
      entries[b.id] = { raw: values[b.id], tex: c.tex ?? null };
    }
    onSubmit(guidedResult(question, 'medium', blankCorrect, entries, gaveUp));
  };

  const focusNext = (b: Blank) => {
    const idx = blanks.findIndex((x) => x.id === b.id);
    const next = blanks.slice(idx + 1).find((x) => x.answer.type !== 'matrix');
    if (next) document.getElementById(`inp-${next.id}`)?.focus();
    else if (allFilled) submit(false);
  };

  const renderBlank = (b: Blank) => {
    const status = result ? (result.blankCorrect[b.id] ? 'correct' : 'incorrect') : null;
    return (
      <MathInput
        inputId={`inp-${b.id}`}
        value={values[b.id] ?? ''}
        onChange={(v) => setValue(b.id, v)}
        spec={b.answer}
        status={status}
        error={errors[b.id]}
        disabled={locked}
        onEnter={() => focusNext(b)}
      />
    );
  };

  return (
    <div className="space-y-4">
      {!locked && (
        <div className="flex flex-wrap items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-sm text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="flex-1">
            Type the missing expression in each box. A preview shows how your maths is read — e.g. type{' '}
            <code className="rounded bg-white/80 px-1 font-mono text-[0.85em]">3x^2e^(2x)</code> for{' '}
            <span className="font-serif italic">3x²e²ˣ</span>.
          </p>
          <SyntaxHelp />
        </div>
      )}

      <ol className="space-y-3">
        {question.steps.map((s, i) => (
          <StepRow key={i} index={i} step={s} renderBlank={renderBlank} earned={result?.stepEarned[i]} showHint />
        ))}
      </ol>

      {!locked && (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur">
          <span className="mr-auto pl-1 text-xs font-medium text-slate-500">
            {filled}/{blanks.length} boxes answered
          </span>
          <button
            type="button"
            onClick={() => submit(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" /> I'm stuck — show working
          </button>
          <button
            type="button"
            disabled={!allFilled}
            onClick={() => submit(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Check className="h-4 w-4" strokeWidth={3} /> Check working
          </button>
        </div>
      )}
    </div>
  );
}
