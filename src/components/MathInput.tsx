import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import type { AnswerSpec } from '../lib/types';
import { defaultPlaceholder, previewAnswer } from '../lib/mathCheck';
import { cn } from '../utils/cn';
import { Tex } from './Tex';

type Status = 'correct' | 'incorrect' | null | undefined;

interface KeyDef {
  label: string;
  insert: string;
  close?: string;
  title: string;
}

const BASE_KEYS: KeyDef[] = [
  { label: 'x²', insert: '^2', title: 'Square' },
  { label: 'xⁿ', insert: '^(', close: ')', title: 'Power' },
  { label: '√', insert: 'sqrt(', close: ')', title: 'Square root' },
  { label: 'a⁄b', insert: '/', title: 'Divide / fraction' },
  { label: '( )', insert: '(', close: ')', title: 'Brackets' },
  { label: 'π', insert: 'pi', title: 'Pi' },
  { label: 'eˣ', insert: 'e^(', close: ')', title: 'Exponential' },
  { label: 'ln', insert: 'ln(', close: ')', title: 'Natural log' },
  { label: 'sin', insert: 'sin(', close: ')', title: 'Sine' },
  { label: 'cos', insert: 'cos(', close: ')', title: 'Cosine' },
  { label: 'tan', insert: 'tan(', close: ')', title: 'Tangent' },
  { label: ',', insert: ', ', title: 'Separate answers' },
];

interface MathInputProps {
  value: string;
  onChange: (v: string) => void;
  spec: AnswerSpec;
  size?: 'sm' | 'lg';
  status?: Status;
  error?: string | null;
  disabled?: boolean;
  onEnter?: () => void;
  keypad?: boolean;
  extraKeys?: string[];
  autoFocus?: boolean;
  inputId?: string;
}

export function MathInput(props: MathInputProps) {
  if (props.spec.type === 'matrix') return <MatrixInput {...props} />;
  return <TextMathInput {...props} />;
}

function TextMathInput({
  value,
  onChange,
  spec,
  size = 'sm',
  status,
  error,
  disabled,
  onEnter,
  keypad,
  extraKeys = [],
  autoFocus,
  inputId,
}: MathInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const preview = useMemo(() => previewAnswer(value, spec), [value, spec]);
  const lg = size === 'lg';

  const keys = useMemo(() => {
    const k = [...BASE_KEYS];
    if (extraKeys.includes('i')) k.push({ label: 'i', insert: 'i', title: 'Imaginary unit' });
    if (extraKeys.includes('theta')) k.push({ label: 'θ', insert: 'θ', title: 'Theta' });
    return k;
  }, [extraKeys]);

  const insert = (k: KeyDef) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const sel = value.slice(start, end);
    const next = value.slice(0, start) + k.insert + sel + (k.close ?? '') + value.slice(end);
    onChange(next);
    const caret = start + k.insert.length + sel.length + (sel && k.close ? k.close.length : 0);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  const showError = error || (preview.error && !focused && value.trim() ? preview.error : null);
  const width = lg ? undefined : `${Math.min(Math.max(value.length + 2, 7), 26)}ch`;

  const field = (
    <div className={cn('relative', lg ? 'w-full' : 'inline-block align-middle')}>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          disabled={disabled}
          value={value}
          placeholder={lg ? defaultPlaceholder(spec) : '…'}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onEnter?.();
            }
          }}
          style={width ? { width } : undefined}
          aria-label={defaultPlaceholder(spec)}
          className={cn(
            'font-mono rounded-lg border-2 bg-white text-ink outline-none transition-[border-color,box-shadow]',
            'placeholder:text-slate-400 disabled:cursor-not-allowed',
            lg ? 'w-full px-4 py-3.5 pr-11 text-lg rounded-xl' : 'px-2.5 py-1.5 text-[0.95rem]',
            !status && 'border-slate-300 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15',
            !status && lg && 'focus:border-rose-500 focus:ring-rose-500/15',
            !status && showError && 'border-amber-400',
            status === 'correct' && 'border-emerald-500 bg-emerald-50 text-emerald-900',
            status === 'incorrect' && 'border-rose-500 bg-rose-50 text-rose-900',
          )}
        />
        {status && (
          <span
            className={cn(
              'pointer-events-none absolute top-1/2 -translate-y-1/2 grid place-items-center rounded-full text-white animate-pop',
              lg ? 'right-3 h-6 w-6' : '-right-2 -top-2 translate-y-0 h-5 w-5',
              status === 'correct' ? 'bg-emerald-500' : 'bg-rose-500',
            )}
          >
            {status === 'correct' ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
        )}
      </div>

      {/* Live preview */}
      {lg ? (
        <div className="mt-3 min-h-[3.25rem] rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 py-2.5 flex items-center gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">Reads as</span>
          <div className="tex-scroll min-w-0 flex-1 text-lg">
            {preview.tex ? (
              <Tex tex={preview.tex} />
            ) : value.trim() && preview.error ? (
              <span className="text-sm text-amber-700">{preview.error}</span>
            ) : (
              <span className="text-sm text-slate-400">Your answer will appear here as maths</span>
            )}
          </div>
        </div>
      ) : (
        focused &&
        value.trim() && (
          <div className="absolute left-0 top-full z-30 mt-1.5 min-w-full whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-lg animate-rise">
            {preview.tex ? (
              <Tex tex={preview.tex} />
            ) : (
              <span className="text-xs text-amber-700">{preview.error}</span>
            )}
          </div>
        )
      )}
      {showError && !lg && (
        <div className="mt-1 flex max-w-[16rem] items-start gap-1 text-xs text-amber-700">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
          <span>{showError}</span>
        </div>
      )}
      {error && lg && (
        <div className="mt-2 flex items-start gap-1.5 text-sm text-amber-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );

  if (!keypad || disabled) return field;
  return (
    <div className="w-full">
      {field}
      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Maths keypad">
        {keys.map((k) => (
          <button
            key={k.label}
            type="button"
            title={k.title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(k)}
            className="min-w-[2.75rem] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-serif text-[0.95rem] text-slate-700 shadow-sm transition hover:-translate-y-px hover:border-slate-300 hover:bg-slate-50 active:translate-y-0"
          >
            {k.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MatrixInput({ value, onChange, spec, status, disabled, size = 'sm', error }: MathInputProps) {
  const rows = spec.type === 'matrix' ? spec.value.length : 0;
  const cols = spec.type === 'matrix' ? spec.value[0].length : 0;
  let cells: string[][];
  try {
    cells = JSON.parse(value);
    if (!Array.isArray(cells) || cells.length !== rows) throw new Error();
  } catch {
    cells = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''));
  }
  const update = (r: number, c: number, v: string) => {
    const next = cells.map((row) => [...row]);
    next[r][c] = v;
    onChange(JSON.stringify(next));
  };
  const lg = size === 'lg';
  const bracket = cn(
    'w-2.5 border-y-2 border-slate-700',
    status === 'correct' && 'border-emerald-600',
    status === 'incorrect' && 'border-rose-600',
  );
  return (
    <div className="inline-flex flex-col align-middle">
      <div className="relative inline-flex items-stretch">
        <div className={cn(bracket, 'rounded-l-xl border-l-2')} />
        <div className="grid gap-1.5 px-1.5 py-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {cells.map((row, r) =>
            row.map((c, ci) => (
              <input
                key={`${r}-${ci}`}
                type="text"
                value={c}
                disabled={disabled}
                autoComplete="off"
                spellCheck={false}
                aria-label={`Row ${r + 1}, column ${ci + 1}`}
                onChange={(e) => update(r, ci, e.target.value)}
                className={cn(
                  'rounded-md border-2 bg-white text-center font-mono outline-none transition',
                  lg ? 'h-12 w-20 text-lg' : 'h-10 w-16 text-sm',
                  !status && 'border-slate-300 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15',
                  status === 'correct' && 'border-emerald-400 bg-emerald-50',
                  status === 'incorrect' && 'border-rose-400 bg-rose-50',
                )}
              />
            )),
          )}
        </div>
        <div className={cn(bracket, 'rounded-r-xl border-r-2')} />
        {status && (
          <span
            className={cn(
              'absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full text-white animate-pop',
              status === 'correct' ? 'bg-emerald-500' : 'bg-rose-500',
            )}
          >
            {status === 'correct' ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
        )}
      </div>
      {error && (
        <div className="mt-1 flex items-start gap-1 text-xs text-amber-700">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
