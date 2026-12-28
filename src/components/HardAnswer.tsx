import { useState } from 'react';
import { Check, Eye, Lock } from 'lucide-react';
import type { Question, QuestionResult } from '../lib/types';
import { hardResult } from '../lib/scoring';
import { checkAnswer, emptyMatrixValue, isEmptyInput } from '../lib/mathCheck';
import { MathInput } from './MathInput';
import { SyntaxHelp } from './SyntaxHelp';

interface Props {
  question: Question;
  result?: QuestionResult;
  onSubmit: (r: QuestionResult) => void;
}

export function HardAnswer({ question, result, onSubmit }: Props) {
  const spec = question.final;
  const locked = !!result;
  const [value, setValue] = useState(() => (spec.type === 'matrix' ? emptyMatrixValue(spec) : ''));
  const [error, setError] = useState<string | null>(null);
  const empty = isEmptyInput(value, spec);

  const extraKeys = [
    ...(question.topic === 'complex' ? ['i'] : []),
    ...('vars' in spec && spec.vars.includes('theta') ? ['theta'] : []),
  ];

  const submit = (gaveUp = false) => {
    const c = checkAnswer(value, spec);
    if (gaveUp) {
      onSubmit(hardResult(question, false, { raw: value, tex: c.tex ?? null }, undefined, true));
      return;
    }
    if (c.status === 'empty') return;
    if (c.status === 'invalid') {
      setError(c.message ?? "Couldn't read that answer");
      return;
    }
    onSubmit(hardResult(question, c.status === 'correct', { raw: value, tex: c.tex ?? null }, c.note));
  };

  const status = result ? (result.status === 'correct' ? 'correct' : 'incorrect') : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="final-answer" className="flex items-center gap-2 font-serif text-lg text-ink">
          <Lock className="h-4 w-4 text-rose-500" /> Final answer
        </label>
        {!locked && <SyntaxHelp />}
      </div>

      {spec.type === 'matrix' ? (
        <div className="flex justify-center py-2">
          <MathInput value={value} onChange={setValue} spec={spec} size="lg" status={status} disabled={locked} error={error} />
        </div>
      ) : (
        <MathInput
          inputId="final-answer"
          value={value}
          onChange={(v) => {
            setValue(v);
            setError(null);
          }}
          spec={spec}
          size="lg"
          status={status}
          error={error}
          disabled={locked}
          keypad={!locked}
          extraKeys={extraKeys}
          onEnter={() => submit(false)}
          autoFocus
        />
      )}

      {!locked && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <p className="mr-auto text-xs text-slate-500">Exam conditions: no steps, no hints. Full marks or nothing.</p>
          <button
            type="button"
            onClick={() => submit(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" /> Give up — show working
          </button>
          <button
            type="button"
            disabled={empty}
            onClick={() => submit(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Check className="h-4 w-4" strokeWidth={3} /> Submit answer
          </button>
        </div>
      )}
    </div>
  );
}
