import { useRef, useState } from 'react';
import { ChevronDown, Copy, Download, FileJson, Plus, Trash2, Upload, X } from 'lucide-react';
import type { AnswerSpec, QuestionDraft, TopicId } from '../lib/types';
import { TOPICS } from '../data';
import { downloadJson, exportDrafts, makeId, makeSimpleDraft, parseImportedDrafts } from '../lib/questionBank';
import { cn } from '../utils/cn';

interface Props {
  customDrafts: QuestionDraft[];
  onChange: (next: QuestionDraft[]) => void;
}

type AnswerType = 'number' | 'expr' | 'equation';

export function BankManager({ customDrafts, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [topic, setTopic] = useState<TopicId>('complex');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [answerType, setAnswerType] = useState<AnswerType>('number');
  const [answerValue, setAnswerValue] = useState('');
  const [answerLatex, setAnswerLatex] = useState('');
  const [vars, setVars] = useState('x');
  const [marks, setMarks] = useState(2);
  const [tip, setTip] = useState('');

  const canSave = title.trim() && prompt.trim() && answerValue.trim() && (answerLatex.trim() || answerValue.trim());

  const resetForm = () => {
    setTitle('');
    setPrompt('');
    setAnswerValue('');
    setAnswerLatex('');
    setVars('x');
    setMarks(2);
    setTip('');
  };

  const save = () => {
    if (!canSave) return;
    const variables = vars
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    let final: AnswerSpec;
    if (answerType === 'expr') final = { type: 'expr', value: answerValue.trim(), vars: variables.length ? variables : ['x'] };
    else if (answerType === 'equation')
      final = { type: 'equation', value: answerValue.trim(), vars: variables.length ? variables : ['x'] };
    else final = { type: 'number', value: answerValue.trim() };

    const draft = makeSimpleDraft({
      id: makeId(),
      topic,
      title,
      prompt,
      final,
      finalLatex: answerLatex.trim() || answerValue.trim(),
      tip,
      marks,
    });
    onChange([draft, ...customDrafts]);
    resetForm();
    setShowForm(false);
    setNotice('Question added. It will appear in the topic list.');
    window.setTimeout(() => setNotice(null), 3000);
  };

  const remove = (id: string) => {
    if (!window.confirm('Delete this custom question?')) return;
    onChange(customDrafts.filter((d) => d.id !== id));
  };

  const exportAll = () => {
    downloadJson('pasum-questions.json', exportDrafts(customDrafts));
  };

  const exportTemplate = () => {
    const template: QuestionDraft[] = [
      {
        id: 'contoh-1',
        topic: 'complex',
        title: 'Contoh: Modulus nombor kompleks',
        prompt: 'Diberi $z = 3 + 4i$, cari $|z|$.',
        steps: [
          {
            guide: 'Guna formula modulus $|z| = \\sqrt{a^2 + b^2}$.',
            parts: ['|z| = \\sqrt{3^2 + 4^2} = ', '5'],
            marks: [{ code: 'M1A1', note: 'Guna formula dan jawapan betul.' }],
            latex: '|z| = \\sqrt{3^2 + 4^2} = 5',
          },
        ],
        final: { type: 'number', value: '5' },
        finalLatex: '5',
        tip: 'Modulus ialah jarak dari asalan pada satah Argand.',
      },
    ];
    downloadJson('question-template.json', exportDrafts(template));
  };

  const importFile = async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      const { drafts, error } = parseImportedDrafts(text);
      if (error) {
        setImportError(error);
        return;
      }
      // merge by id (imported overwrite existing with same id, new ones prepended)
      const importedIds = new Set(drafts.map((d) => d.id));
      const kept = customDrafts.filter((d) => !importedIds.has(d.id));
      onChange([...drafts, ...kept]);
      setNotice(`Imported ${drafts.length} question(s).`);
      window.setTimeout(() => setNotice(null), 3000);
    } catch {
      setImportError('Could not read the file.');
    }
  };

  const topicName = (id: TopicId) => TOPICS.find((t) => t.id === id)?.name ?? (id === 'custom' ? 'Custom' : id);

  return (
    <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm sm:p-6">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-3 text-left"
          aria-expanded={open}
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-white">
            <FileJson className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <h2 className="font-serif text-2xl font-semibold text-ink">Question bank</h2>
            <p className="text-sm text-slate-500">
              Add your own questions. Saved in this browser (localStorage). You can also import/export JSON.
            </p>
          </div>
          <span className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <span className="rounded-full bg-slate-100 px-2.5 py-1">{customDrafts.length} custom</span>
            <ChevronDown className={cn('h-5 w-5 transition-transform', open && 'rotate-180')} />
          </span>
        </button>

        {open && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowForm((s) => !s)}
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" /> Add question
              </button>
              <button
                type="button"
                onClick={exportAll}
                disabled={customDrafts.length === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Download className="h-4 w-4" /> Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Upload className="h-4 w-4" /> Import JSON
              </button>
              <button
                type="button"
                onClick={exportTemplate}
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Copy className="h-4 w-4" /> Download template
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importFile(f);
                  e.target.value = '';
                }}
              />
            </div>

            {notice && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p>}
            {importError && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{importError}</p>}

            {showForm && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-serif text-lg font-semibold text-ink">New question</h3>
                  <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Simple mode: add a question with a final answer. (It works in all modes; guided step-by-step can be added via JSON import.)
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Topic</span>
                    <select value={topic} onChange={(e) => setTopic(e.target.value as TopicId)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-ink">
                      {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                      <option value="custom">Custom</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Title</span>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Modulus nombor kompleks" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-ink" />
                  </label>
                </div>

                <label className="mt-4 block">
                  <span className="mb-1 block text-sm font-medium text-slate-700">Prompt <span className="font-normal text-slate-400">(use $...$ for maths)</span></span>
                  <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} placeholder="e.g. Diberi $z = 3 + 4i$, cari $|z|$." className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-ink" />
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Answer type</span>
                    <select value={answerType} onChange={(e) => setAnswerType(e.target.value as AnswerType)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-ink">
                      <option value="number">Number / value</option>
                      <option value="expr">Expression</option>
                      <option value="equation">Equation</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Correct answer value</span>
                    <input value={answerValue} onChange={(e) => setAnswerValue(e.target.value)} placeholder={answerType === 'equation' ? 'e.g. y = 2x + 1' : answerType === 'expr' ? 'e.g. 2x^2 + 3x' : 'e.g. 5'} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono outline-none focus:border-ink" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Display LaTeX</span>
                    <input value={answerLatex} onChange={(e) => setAnswerLatex(e.target.value)} placeholder={answerType === 'equation' ? 'e.g. y = 2x + 1' : 'e.g. 2x^2 + 3x'} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono outline-none focus:border-ink" />
                  </label>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {(answerType === 'expr' || answerType === 'equation') && (
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-slate-700">Variables <span className="font-normal text-slate-400">(comma separated)</span></span>
                      <input value={vars} onChange={(e) => setVars(e.target.value)} placeholder="x, y" className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono outline-none focus:border-ink" />
                    </label>
                  )}
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Marks</span>
                    <input type="number" min={1} max={10} value={marks} onChange={(e) => setMarks(Number(e.target.value) || 1)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-ink" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Tip (optional)</span>
                    <input value={tip} onChange={(e) => setTip(e.target.value)} placeholder="A short examiner tip..." className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-ink" />
                  </label>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={save}
                    disabled={!canSave}
                    className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <Plus className="h-4 w-4" /> Save question
                  </button>
                  <span className="text-xs text-slate-500">Saved to your browser. Use Export JSON to back it up.</span>
                </div>
              </div>
            )}

            {/* List */}
            <div className="mt-5">
              {customDrafts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                  No custom questions yet. Add one with the form, or import a JSON file.
                </div>
              ) : (
                <ul className="space-y-2">
                  {customDrafts.map((d) => (
                    <li key={d.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-ink">{d.title}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {topicName(d.topic)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{d.prompt}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(d.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${d.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <details className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-slate-700">Advanced: JSON format (for full step-by-step questions)</summary>
              <div className="mt-3 text-xs text-slate-600">
                <p className="mb-2">You can import a JSON array of questions. This is the format (supports full mark schemes / steps):</p>
                <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-100">{`[
  {
    "id": "my-q1",
    "topic": "complex",
    "title": "My question",
    "prompt": "Cari $|z|$ jika $z=3+4i$.",
    "final": { "type": "number", "value": "5" },
    "finalLatex": "5",
    "tip": "Optional tip",
    "steps": [
      {
        "guide": "Guna formula modulus.",
        "parts": ["|z|=\\\\sqrt{3^2+4^2}=", "5"],
        "marks": [{ "code": "M1A1", "note": "Formula + jawapan." }],
        "latex": "|z|=\\\\sqrt{3^2+4^2}=5"
      }
    ]
  }
]`}</pre>
                <p className="mt-2">Topics: <code>complex</code>, <code>invtrig</code>, <code>hyperbolic</code>, <code>ode</code>, <code>custom</code>. Answer types: <code>number</code>, <code>expr</code> (needs <code>vars</code>), <code>equation</code> (needs <code>vars</code>).</p>
              </div>
            </details>
          </div>
        )}
      </div>
    </section>
  );
}
