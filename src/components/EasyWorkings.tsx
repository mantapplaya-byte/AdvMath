import { useMemo, useState, type DragEvent } from 'react';
import { Check, Eye, Hand, RotateCcw, X } from 'lucide-react';
import type { Blank, Question, QuestionResult, StudentEntry } from '../lib/types';
import { allBlanks, buildTiles, guidedResult } from '../lib/scoring';
import { cn } from '../utils/cn';
import { StepRow } from './StepRow';
import { Tex } from './Tex';

interface Props {
  question: Question;
  result?: QuestionResult;
  onSubmit: (r: QuestionResult) => void;
}

export function EasyWorkings({ question, result, onSubmit }: Props) {
  const locked = !!result;
  const blanks = useMemo(() => allBlanks(question), [question]);
  const [tiles] = useState(() => buildTiles(question));
  const tileById = useMemo(() => new Map(tiles.map((t) => [t.id, t])), [tiles]);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [activeBlank, setActiveBlank] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const used = new Set(Object.values(placed));
  const bank = tiles.filter((t) => !used.has(t.id));
  const filled = blanks.filter((b) => placed[b.id]).length;
  const allFilled = filled === blanks.length;

  const place = (blankId: string, tileId: string) => {
    setPlaced((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) if (v !== tileId) next[k] = v;
      next[blankId] = tileId;
      return next;
    });
    setSelected(null);
    setActiveBlank(null);
  };

  const unplaceTile = (tileId: string) =>
    setPlaced((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) if (v !== tileId) next[k] = v;
      return next;
    });

  const onBlankClick = (blankId: string) => {
    if (locked) return;
    if (selected) return place(blankId, selected);
    const current = placed[blankId];
    if (current) {
      unplaceTile(current);
      setActiveBlank(blankId);
      return;
    }
    setActiveBlank((a) => (a === blankId ? null : blankId));
  };

  const onTileClick = (tileId: string) => {
    if (locked) return;
    if (activeBlank) return place(activeBlank, tileId);
    // No gap chosen yet: select the tile (or fill the first empty gap on double-tap)
    if (selected === tileId) {
      const firstEmpty = blanks.find((b) => !placed[b.id]);
      if (firstEmpty) place(firstEmpty.id, tileId);
      else setSelected(null);
      return;
    }
    setSelected(tileId);
  };

  const startDrag = (e: DragEvent, tileId: string) => {
    e.dataTransfer.setData('text/plain', tileId);
    e.dataTransfer.effectAllowed = 'move';
    setSelected(null);
    setActiveBlank(null);
  };

  const submit = (gaveUp = false) => {
    const blankCorrect: Record<string, boolean> = {};
    const entries: Record<string, StudentEntry> = {};
    for (const b of blanks) {
      const tile = placed[b.id] ? tileById.get(placed[b.id]) : undefined;
      blankCorrect[b.id] = !!tile && tile.tex === b.tile;
      entries[b.id] = { tex: tile?.tex ?? null };
    }
    onSubmit(guidedResult(question, 'easy', blankCorrect, entries, gaveUp));
  };

  const reset = () => {
    setPlaced({});
    setSelected(null);
    setActiveBlank(null);
  };

  const renderBlank = (b: Blank) => {
    const tile = placed[b.id] ? tileById.get(placed[b.id]) : undefined;
    const state = result ? (result.blankCorrect[b.id] ? 'correct' : 'wrong') : undefined;
    const isActive = activeBlank === b.id;
    const waiting = !!selected && !tile && !locked;
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={locked}
          onClick={() => onBlankClick(b.id)}
          draggable={!!tile && !locked}
          onDragStart={(e) => tile && startDrag(e, tile.id)}
          onDragOver={(e) => {
            if (locked) return;
            e.preventDefault();
            setDragOver(b.id);
          }}
          onDragLeave={() => setDragOver((d) => (d === b.id ? null : d))}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(null);
            const id = e.dataTransfer.getData('text/plain');
            if (tileById.has(id) && !locked) place(b.id, id);
          }}
          aria-label={tile ? 'Filled gap — tap to remove' : 'Empty gap — tap to choose'}
          className={cn(
            'tex-tile relative inline-flex min-h-[2.9rem] min-w-[4.75rem] items-center justify-center rounded-xl border-2 px-3 py-1.5 transition-all',
            !state && tile && 'border-slate-400 bg-white shadow-sm hover:border-slate-500',
            !state && !tile && 'border-dashed border-slate-300 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/50',
            waiting && 'border-emerald-400 bg-emerald-50/70',
            isActive && 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-500/20',
            dragOver === b.id && 'scale-105 border-emerald-500 bg-emerald-100',
            state === 'correct' && 'border-emerald-500 bg-emerald-50',
            state === 'wrong' && 'border-rose-500 bg-rose-50',
          )}
        >
          {tile ? <Tex tex={tile.tex} /> : <span className="font-serif text-lg text-slate-300">?</span>}
          {state && (
            <span
              className={cn(
                'absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full text-white animate-pop',
                state === 'correct' ? 'bg-emerald-500' : 'bg-rose-500',
              )}
            >
              {state === 'correct' ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
          )}
        </button>
        {state === 'wrong' && (
          <span className="tex-tile inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-800 animate-rise">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            <Tex tex={b.tile} />
          </span>
        )}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <ol className="space-y-3">
        {question.steps.map((s, i) => (
          <StepRow key={i} index={i} step={s} renderBlank={renderBlank} earned={result?.stepEarned[i]} />
        ))}
      </ol>

      {!locked && (
        <div
          className="sticky bottom-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:p-4"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            if (tileById.has(id)) unplaceTile(id);
          }}
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Hand className="h-3.5 w-3.5" />
              {activeBlank
                ? 'Now tap the tile that belongs in the highlighted gap'
                : selected
                  ? 'Now tap a gap to place the tile (tap the tile again to fill the next gap)'
                  : 'Tap a tile, then a gap — or drag and drop'}
            </p>
            <span className="text-xs font-medium text-slate-500">
              {filled}/{blanks.length} gaps filled
            </span>
          </div>
          <div className="flex max-h-[34vh] flex-wrap gap-2 overflow-y-auto pb-1">
            {bank.length === 0 && <p className="py-2 text-sm text-slate-400">All tiles placed — check your answer!</p>}
            {bank.map((t) => (
              <button
                key={t.id}
                type="button"
                draggable
                onDragStart={(e) => startDrag(e, t.id)}
                onClick={() => onTileClick(t.id)}
                className={cn(
                  'tex-tile cursor-grab rounded-xl border-2 bg-white px-3 py-2 shadow-sm transition-all active:cursor-grabbing',
                  'hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md',
                  selected === t.id ? '-translate-y-0.5 border-emerald-500 ring-4 ring-emerald-500/20' : 'border-slate-200',
                )}
              >
                <Tex tex={t.tex} />
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={reset}
              className="mr-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Check className="h-4 w-4" strokeWidth={3} /> Check answer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
