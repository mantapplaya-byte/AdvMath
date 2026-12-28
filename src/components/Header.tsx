import { BookOpenCheck } from 'lucide-react';

export function Header({ onHome, subtitle }: { onHome: () => void; subtitle?: string }) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <button type="button" onClick={onHome} className="group flex items-center gap-2.5" aria-label="Show Your Working — home">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-ink shadow-md transition group-hover:-rotate-3">
            <span className="font-pen text-xl font-bold leading-none text-white">M1</span>
            <span className="absolute -bottom-1 -right-1 grid h-4.5 w-4.5 place-items-center rounded-full bg-pen text-[10px] font-bold text-white ring-2 ring-paper">
              ✓
            </span>
          </span>
          <span className="text-left leading-tight">
            <span className="block font-serif text-lg font-semibold text-ink">Show Your Working</span>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {subtitle ?? 'Advanced Maths PASUM'}
            </span>
          </span>
        </button>
        <div className="ml-auto hidden items-center gap-2 text-sm text-slate-500 sm:flex">
          <BookOpenCheck className="h-4 w-4" />
          Exam-style mark schemes
        </div>
      </div>
    </header>
  );
}
