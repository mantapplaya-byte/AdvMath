import { useEffect, useRef, useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { Tex } from './Tex';

const ROWS: [string, string][] = [
  ['3x^2', '3x^2'],
  ['x^(n+1)', 'x^{n+1}'],
  ['sqrt(x)  or  √x', '\\sqrt{x}'],
  ['(x+1)/(x-2)', '\\dfrac{x+1}{x-2}'],
  ['e^(2x)  or  e^2x', 'e^{2x}'],
  ['ln(x)  or  lnx', '\\ln x'],
  ['sin^2x', '\\sin^2 x'],
  ['pi  or  π', '\\pi'],
  ['theta  or  θ', '\\theta'],
  ['3 + 4i', '3 + 4i'],
  ['2, -1/2', '\\text{two answers}'],
];

export function SyntaxHelp({ label = 'Typing guide' }: { label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50"
        aria-expanded={open}
      >
        <Keyboard className="h-3.5 w-3.5" /> {label}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(21rem,calc(100vw-2.5rem))] rounded-xl border border-slate-200 bg-white p-3 text-slate-700 shadow-2xl animate-rise">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">How to type maths</p>
            <button type="button" onClick={() => setOpen(false)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {ROWS.map(([typed, tex]) => (
                <tr key={typed} className="border-t border-slate-100 first:border-0">
                  <td className="py-1.5 pr-2 font-mono text-[0.8rem] text-slate-800">{typed}</td>
                  <td className="py-1.5 text-right">
                    <Tex tex={tex} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-slate-500">
            Multiplication can be implied: <code className="font-mono">2xe^x</code> means 2·x·eˣ. Decimals are accepted
            to 3 significant figures.
          </p>
        </div>
      )}
    </div>
  );
}
