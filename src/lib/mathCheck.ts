import { create, all } from 'mathjs';
import type { EvalFunction, MathNode } from 'mathjs';
import type { AnswerSpec } from './types';

const math = create(all, {});

export class InputError extends Error {}

/* ------------------------------------------------------------------ */
/*  1. Friendly syntax  ->  strict mathjs syntax                       */
/* ------------------------------------------------------------------ */

const FUNC_NAMES: Record<string, string> = {
  arcsin: 'asin',
  arccos: 'acos',
  arctan: 'atan',
  cosec: 'csc',
  sinh: 'sinh',
  cosh: 'cosh',
  tanh: 'tanh',
  sqrt: 'sqrt',
  cbrt: 'cbrt',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  sec: 'sec',
  csc: 'csc',
  cot: 'cot',
  exp: 'exp',
  abs: 'abs',
  ln: 'log',
  log: 'log10',
};
const WORDS = ['theta', 'alpha', 'pi'];
const NAMES = [...Object.keys(FUNC_NAMES), ...WORDS].sort((a, b) => b.length - a.length);
const INVERSE: Record<string, string> = { sin: 'asin', cos: 'acos', tan: 'atan' };
const DISPLAY_FN: Record<string, string> = {
  log: 'ln',
  log10: 'log',
  csc: 'cosec',
  asin: 'arcsin',
  acos: 'arccos',
  atan: 'arctan',
};
const CONSTANT_SYMBOLS = ['c', 'C', 'k', 'K', 'A', 'B', 'D'];

type Tok =
  | { k: 'num'; v: string }
  | { k: 'id'; v: string }
  | { k: 'fn'; v: string }
  | { k: 'op'; v: string }
  | { k: 'lp' }
  | { k: 'rp' }
  | { k: 'comma' };

const isOp = (t: Tok | undefined, v: string) => !!t && t.k === 'op' && t.v === v;
const fnLabel = (name: string) => DISPLAY_FN[name] ?? name;

function prenormalise(raw: string): string {
  let s = raw
    .replace(/\*\*/g, '^')
    .replace(/[×·⋅∙]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/[θϑ]/g, 'theta')
    .replace(/√/g, 'sqrt')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/°/g, '')
    .replace(/\bdegrees?\b/gi, '');
  if (s.includes('|')) {
    let open = true;
    s = s.replace(/\|/g, () => {
      const r = open ? 'abs(' : ')';
      open = !open;
      return r;
    });
  }
  return s.trim();
}

function tokenize(s: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const v = s.slice(i, j);
      if (v === '.' || (v.match(/\./g) || []).length > 1) {
        throw new InputError(`"${v}" isn't a valid number`);
      }
      toks.push({ k: 'num', v });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      const word = s.slice(i, j);
      const lower = word.toLowerCase();
      let p = 0;
      while (p < word.length) {
        const name = NAMES.find((n) => lower.startsWith(n, p));
        if (name) {
          if (FUNC_NAMES[name]) toks.push({ k: 'fn', v: FUNC_NAMES[name] });
          else toks.push({ k: 'id', v: name });
          p += name.length;
        } else {
          toks.push({ k: 'id', v: word[p] });
          p++;
        }
      }
      i = j;
      continue;
    }
    if (c === '(' || c === '[' || c === '{') {
      toks.push({ k: 'lp' });
      i++;
      continue;
    }
    if (c === ')' || c === ']' || c === '}') {
      toks.push({ k: 'rp' });
      i++;
      continue;
    }
    if (c === ',') {
      toks.push({ k: 'comma' });
      i++;
      continue;
    }
    if ('+-*/^!'.includes(c)) {
      toks.push({ k: 'op', v: c });
      i++;
      continue;
    }
    if (c === '=') throw new InputError('Only one "=" is allowed here');
    throw new InputError(`Unexpected character "${c}"`);
  }
  return toks;
}

function matchParen(toks: Tok[], start: number): number {
  let depth = 0;
  for (let j = start; j < toks.length; j++) {
    const t = toks[j];
    if (t.k === 'lp') depth++;
    else if (t.k === 'rp') {
      depth--;
      if (depth === 0) return j;
    }
  }
  throw new InputError('A bracket is missing — check every ( has a matching )');
}

/** Reads the thing after a ^ (or a power on a function name). */
function readAtom(toks: Tok[], i: number, groupNumId: boolean): [string, number] {
  let sign = '';
  if (isOp(toks[i], '-')) {
    sign = '-';
    i++;
  } else if (isOp(toks[i], '+')) {
    i++;
  }
  const t = toks[i];
  if (!t) throw new InputError('Something is missing after ^');
  if (t.k === 'lp') {
    const j = matchParen(toks, i);
    if (j === i + 1) throw new InputError('Empty brackets after ^');
    return [`${sign}(${emit(toks.slice(i + 1, j))})`, j + 1];
  }
  if (t.k === 'num') {
    // e^2x is read as e^(2x)
    if (groupNumId) {
      const ids: string[] = [];
      let j = i + 1;
      while (j < toks.length) {
        const n = toks[j];
        if (n.k !== 'id') break;
        ids.push(n.v);
        j++;
      }
      if (ids.length) return [`${sign}(${t.v}*${ids.join('*')})`, j];
    }
    return [`${sign}${t.v}`, i + 1];
  }
  if (t.k === 'id') return [`${sign}${t.v}`, i + 1];
  if (t.k === 'fn') {
    const [s, j] = readFn(toks, i);
    return [`${sign}${s}`, j];
  }
  throw new InputError('Something is missing after ^');
}

/** Reads a function application, with or without brackets: sin x, sin2x, sin^2 x, ln(x+1) */
function readFn(toks: Tok[], i: number): [string, number] {
  const t = toks[i];
  let name = t.k === 'fn' ? t.v : '';
  let j = i + 1;
  let power: string | null = null;
  if (isOp(toks[j], '^')) {
    const [pw, nj] = readAtom(toks, j + 1, false);
    j = nj;
    if (pw === '-1' && INVERSE[name]) name = INVERSE[name];
    else power = pw;
  }
  let arg: string;
  const next = toks[j];
  if (next && next.k === 'lp') {
    const close = matchParen(toks, j);
    if (close === j + 1) throw new InputError(`${fnLabel(name)}( ) is empty`);
    arg = emit(toks.slice(j + 1, close));
    j = close + 1;
  } else if (next && next.k === 'fn') {
    // nested function without brackets, e.g. ln|x| -> ln(abs(x)), ln sqrt x
    const [inner, nj] = readFn(toks, j);
    arg = inner;
    j = nj;
  } else {
    const factors: string[] = [];
    let sign = '';
    if (isOp(toks[j], '-')) {
      sign = '-';
      j++;
    }
    const a = toks[j];
    if (a && a.k === 'num') {
      factors.push(a.v);
      j++;
    }
    while (j < toks.length) {
      const n = toks[j];
      if (n.k !== 'id') break;
      factors.push(n.v);
      j++;
    }
    if (!factors.length) {
      throw new InputError(`${fnLabel(name)} needs an input, e.g. ${fnLabel(name)}(x)`);
    }
    if (isOp(toks[j], '^')) {
      const last = factors[factors.length - 1];
      const [pw, nj] = readAtom(toks, j + 1, last === 'e');
      factors[factors.length - 1] = `${last}^(${pw})`;
      j = nj;
    }
    arg = sign + factors.join('*');
  }
  const call = `${name}(${arg})`;
  return [power ? `${call}^(${power})` : call, j];
}

function emit(toks: Tok[]): string {
  const out: string[] = [];
  const st = { prevVal: false, lastId: null as string | null };
  const pushVal = (s: string, id: string | null = null) => {
    if (st.prevVal) out.push('*');
    out.push(s);
    st.prevVal = true;
    st.lastId = id;
  };
  let i = 0;
  while (i < toks.length) {
    const t = toks[i];
    if (t.k === 'num') {
      pushVal(t.v);
      i++;
    } else if (t.k === 'id') {
      pushVal(t.v, t.v);
      i++;
    } else if (t.k === 'lp') {
      const j = matchParen(toks, i);
      if (j === i + 1) throw new InputError('Empty brackets ( )');
      pushVal(`(${emit(toks.slice(i + 1, j))})`);
      i = j + 1;
    } else if (t.k === 'rp') {
      throw new InputError('There is a ) without a matching (');
    } else if (t.k === 'fn') {
      const [s, j] = readFn(toks, i);
      pushVal(s);
      i = j;
    } else if (t.k === 'comma') {
      throw new InputError('Unexpected comma — only one value is expected here');
    } else if (t.v === '^') {
      if (!st.prevVal) throw new InputError('^ needs something before it');
      const [pw, j] = readAtom(toks, i + 1, st.lastId === 'e');
      out.push(`^(${pw})`);
      st.lastId = null;
      i = j;
    } else if (t.v === '!') {
      if (!st.prevVal) throw new InputError('! needs something before it');
      out.push('!');
      st.lastId = null;
      i++;
    } else {
      out.push(t.v);
      st.prevVal = false;
      st.lastId = null;
      i++;
    }
  }
  return out.join(' ');
}

/** Converts friendly student syntax into a strict mathjs expression string. */
export function toMathString(raw: string): string {
  return emit(tokenize(prenormalise(raw)));
}

/* ------------------------------------------------------------------ */
/*  2. Parsing, LaTeX and evaluation                                   */
/* ------------------------------------------------------------------ */

interface ParsedExpr {
  node: MathNode;
  code: EvalFunction;
  tex: string;
  symbols: string[];
}

export const prettyVar = (v: string) => (v === 'theta' ? 'θ' : v === 'alpha' ? 'α' : v);

function prettyTex(node: MathNode): string {
  let tex = node.toTex({ parenthesis: 'auto', implicit: 'hide' });
  tex = tex.replace(/\\cdot\s*(?=\d)/g, '\\times ');
  tex = tex.replace(/(\d)\s*\\cdot\s*/g, '$1');
  tex = tex.replace(/\\cdot/g, '\\,');
  return tex;
}

function parseExpr(raw: string, allowed: string[]): ParsedExpr {
  const s = prenormalise(raw);
  if (!s) throw new InputError('Something is missing');
  const str = emit(tokenize(s));
  let node: MathNode;
  try {
    node = math.parse(str);
  } catch {
    throw new InputError("Couldn't read that — check your brackets and operators");
  }
  const allowedSet = new Set([...allowed, 'e', 'pi', 'i']);
  const symbols: string[] = [];
  const unknown: string[] = [];
  node.traverse((n, path, parent) => {
    if (n.type !== 'SymbolNode') return;
    if (parent && parent.type === 'FunctionNode' && path === 'fn') return;
    const name = (n as unknown as { name: string }).name;
    if (!symbols.includes(name)) symbols.push(name);
    if (!allowedSet.has(name) && !unknown.includes(name)) unknown.push(name);
  });
  if (unknown.length) {
    const vars = allowed.filter((v) => !CONSTANT_SYMBOLS.includes(v) || allowed.length < 3);
    const shown = unknown.map((u) => `"${prettyVar(u)}"`).join(', ');
    throw new InputError(
      vars.length
        ? `Unknown symbol ${shown} — your answer should only use ${vars.map(prettyVar).join(', ')}`
        : `Unknown symbol ${shown} — a numerical value is expected`,
    );
  }
  return { node, code: node.compile(), tex: prettyTex(node), symbols };
}

interface Val {
  re: number;
  im: number;
}

function toVal(v: unknown): Val {
  if (typeof v === 'number') return { re: v, im: 0 };
  if (v && typeof v === 'object' && 're' in v && 'im' in v) {
    const c = v as { re: number; im: number };
    return { re: Number(c.re), im: Number(c.im) };
  }
  throw new InputError("That doesn't work out to a number");
}

function evalAt(p: ParsedExpr, scope: Record<string, number>): Val {
  try {
    return toVal(p.code.evaluate({ ...scope }));
  } catch (e) {
    if (e instanceof InputError) throw e;
    return { re: NaN, im: NaN };
  }
}

const absV = (v: Val) => Math.hypot(v.re, v.im);
const finite = (v: Val) => Number.isFinite(v.re) && Number.isFinite(v.im);
const sub = (a: Val, b: Val): Val => ({ re: a.re - b.re, im: a.im - b.im });
const mul = (a: Val, b: Val): Val => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const div = (a: Val, b: Val): Val => {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
};

const BASE_POINTS = [0.37, 0.61, 0.83, 1.27, 1.59, 1.91, 2.23, 2.41];

function testScopes(vars: string[], extra: Record<string, number> = {}): Record<string, number>[] {
  return BASE_POINTS.map((_, i) => {
    const sc: Record<string, number> = { ...extra };
    vars.forEach((v, j) => {
      sc[v] = BASE_POINTS[(i + 3 * j) % BASE_POINTS.length] + 0.071 * j;
    });
    return sc;
  });
}

type SeriesMode = 'equal' | 'constant' | 'scalar';

function compareSeries(F: Val[], G: Val[], mode: SeriesMode): boolean {
  const TOL = 1e-7;
  const pts: number[] = [];
  for (let i = 0; i < F.length; i++) {
    const a = finite(F[i]);
    const b = finite(G[i]);
    if (a !== b) return false;
    if (a && b) pts.push(i);
  }
  if (pts.length < 4) return false;
  if (mode === 'equal') {
    return pts.every((i) => absV(sub(F[i], G[i])) <= TOL * Math.max(1, absV(F[i]), absV(G[i])));
  }
  if (mode === 'constant') {
    const d0 = sub(F[pts[0]], G[pts[0]]);
    return pts.every(
      (i) => absV(sub(sub(F[i], G[i]), d0)) <= TOL * Math.max(1, absV(F[i]), absV(G[i])),
    );
  }
  // scalar multiple (for equations / factors)
  let best = pts[0];
  for (const i of pts) if (absV(G[i]) > absV(G[best])) best = i;
  if (absV(G[best]) < 1e-12) return false;
  const k = div(F[best], G[best]);
  if (absV(k) < 1e-9) return false;
  return pts.every((i) => {
    const kg = mul(k, G[i]);
    return absV(sub(F[i], kg)) <= TOL * Math.max(1, absV(F[i]), absV(kg));
  });
}

/** Exact for integers; otherwise accepts anything which rounds correctly to 3 s.f. */
function numbersMatch(s: Val, e: Val): boolean {
  if (!finite(s) || !finite(e)) return false;
  const diff = absV(sub(s, e));
  const mag = absV(e);
  if (diff <= 1e-9 * Math.max(1, mag)) return true;
  const isInt = (v: number) => Math.abs(v - Math.round(v)) < 1e-9;
  if (isInt(e.re) && isInt(e.im)) return false;
  if (mag === 0) return false;
  const halfUnit = 0.5 * Math.pow(10, Math.floor(Math.log10(mag)) - 2);
  return diff <= halfUnit + 1e-12;
}

/* ------------------------------------------------------------------ */
/*  3. Interpreting a whole answer                                     */
/* ------------------------------------------------------------------ */

type Interp =
  | { kind: 'expr'; parsed: ParsedExpr; tex: string; hasConst: boolean }
  | { kind: 'equation'; lhs: ParsedExpr; rhs: ParsedExpr | null; tex: string }
  | { kind: 'values'; vals: Val[]; labels: (string | null)[]; tex: string }
  | { kind: 'matrix'; cells: Val[][]; tex: string };

const UNIT_RE =
  /([\d)])\s*(cm\^?2|cm|mm|km|m\^?2|m|days?|hours?|hrs?|seconds?|secs?|s|grams?|g|kg|units?|radians?|rad)\s*$/i;

function stripLhs(s: string): string {
  const idx = s.lastIndexOf('=');
  return idx >= 0 ? s.slice(idx + 1) : s;
}

function splitItems(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if ((ch === ',' || ch === ';') && depth === 0) {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  parts.push(cur);
  return parts
    .flatMap((p) => p.split(/\bor\b|\band\b|&/i))
    .map((p) => p.trim())
    .filter(Boolean);
}

function stripOuterParens(s: string): string {
  const t = s.trim();
  if (!t.startsWith('(') || !t.endsWith(')')) return t;
  let depth = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '(') depth++;
    if (t[i] === ')') depth--;
    if (depth === 0 && i < t.length - 1) return t; // first bracket closes early
  }
  return t.slice(1, -1);
}

function normLabel(l: string): string {
  return l
    .replace(/α/g, 'alpha')
    .replace(/[θϑ]/g, 'theta')
    .replace(/[\s|]/g, '')
    .toLowerCase();
}

function parseMatrixInput(input: string): string[][] {
  try {
    const v = JSON.parse(input);
    if (Array.isArray(v) && v.every((r) => Array.isArray(r))) return v.map((r) => r.map(String));
  } catch {
    /* fall through */
  }
  throw new InputError('Fill in every entry of the matrix');
}

function matrixTex(cells: string[][]): string {
  return `\\begin{pmatrix} ${cells.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
}

function interpret(input: string, spec: AnswerSpec): Interp {
  switch (spec.type) {
    case 'expr':
    case 'exprC': {
      const allowed = spec.type === 'exprC' ? [...spec.vars, ...CONSTANT_SYMBOLS] : spec.vars;
      const parsed = parseExpr(stripLhs(input), allowed);
      const hasConst = parsed.symbols.some((s) => CONSTANT_SYMBOLS.includes(s));
      return { kind: 'expr', parsed, tex: parsed.tex, hasConst };
    }
    case 'equation': {
      const pieces = input.split('=');
      if (pieces.length > 2) throw new InputError('Use just one "=" sign');
      const lhs = parseExpr(pieces[0], spec.vars);
      const rhs = pieces.length === 2 ? parseExpr(pieces[1], spec.vars) : null;
      return { kind: 'equation', lhs, rhs, tex: rhs ? `${lhs.tex} = ${rhs.tex}` : lhs.tex };
    }
    case 'number':
    case 'set':
    case 'tuple': {
      const body = spec.type === 'tuple' ? stripOuterParens(input) : input;
      const raw = splitItems(body);
      if (!raw.length) throw new InputError('Something is missing');
      const items: { label: string | null; body: string }[] = [];
      for (const r of raw) {
        const eq = r.lastIndexOf('=');
        const label = eq >= 0 ? r.slice(0, r.indexOf('=')).trim() : null;
        const b = (eq >= 0 ? r.slice(eq + 1) : r).trim();
        const pm = b.match(/±|\+\/-|\+-/);
        if (pm) {
          items.push({ label, body: b.replace(pm[0], '+') });
          items.push({ label, body: b.replace(pm[0], '-') });
        } else items.push({ label, body: b });
      }
      const vals: Val[] = [];
      const texs: string[] = [];
      for (const it of items) {
        const p = parseExpr(it.body.replace(UNIT_RE, '$1'), []);
        vals.push(evalAt(p, {}));
        texs.push(p.tex);
      }
      return {
        kind: 'values',
        vals,
        labels: items.map((i) => i.label),
        tex: spec.type === 'tuple' && texs.length > 1 ? `\\left(${texs.join(',\\ ')}\\right)` : texs.join(',\\ '),
      };
    }
    case 'matrix': {
      const cellsRaw = parseMatrixInput(input);
      const rows = spec.value.length;
      const cols = spec.value[0].length;
      if (cellsRaw.length !== rows || cellsRaw.some((r) => r.length !== cols)) {
        throw new InputError('The matrix has the wrong size');
      }
      if (cellsRaw.some((r) => r.some((c) => !c.trim()))) {
        throw new InputError('Fill in every entry of the matrix');
      }
      const texCells: string[][] = [];
      const cells = cellsRaw.map((r) => {
        const texRow: string[] = [];
        const vr = r.map((c) => {
          const p = parseExpr(c, []);
          texRow.push(p.tex);
          return evalAt(p, {});
        });
        texCells.push(texRow);
        return vr;
      });
      return { kind: 'matrix', cells, tex: matrixTex(texCells) };
    }
  }
}

function specInput(spec: AnswerSpec): string {
  switch (spec.type) {
    case 'set':
    case 'tuple':
      return spec.value.join(', ');
    case 'matrix':
      return JSON.stringify(spec.value);
    default:
      return spec.value;
  }
}

const expectedCache = new WeakMap<AnswerSpec, Interp>();
function expectedInterp(spec: AnswerSpec): Interp {
  let e = expectedCache.get(spec);
  if (!e) {
    e = interpret(specInput(spec), spec);
    expectedCache.set(spec, e);
  }
  return e;
}

function compare(s: Interp, e: Interp, spec: AnswerSpec): boolean {
  switch (spec.type) {
    case 'expr':
    case 'exprC': {
      if (s.kind !== 'expr' || e.kind !== 'expr') return false;
      const extra: Record<string, number> =
        spec.type === 'exprC' ? { c: 0, C: 0, k: 0, K: 0, A: 0, B: 0, D: 0 } : {};
      const scopes = testScopes(spec.vars, extra);
      const F = scopes.map((sc) => evalAt(s.parsed, sc));
      const G = scopes.map((sc) => evalAt(e.parsed, sc));
      return compareSeries(F, G, spec.type === 'exprC' ? 'constant' : 'equal');
    }
    case 'equation': {
      if (s.kind !== 'equation' || e.kind !== 'equation') return false;
      const scopes = testScopes(spec.vars);
      const side = (x: { lhs: ParsedExpr; rhs: ParsedExpr | null }, sc: Record<string, number>) =>
        x.rhs ? sub(evalAt(x.lhs, sc), evalAt(x.rhs, sc)) : evalAt(x.lhs, sc);
      const F = scopes.map((sc) => side(s, sc));
      const G = scopes.map((sc) => side(e, sc));
      return compareSeries(F, G, 'scalar');
    }
    case 'number': {
      if (s.kind !== 'values' || e.kind !== 'values') return false;
      return s.vals.length === 1 && numbersMatch(s.vals[0], e.vals[0]);
    }
    case 'set': {
      if (s.kind !== 'values' || e.kind !== 'values') return false;
      if (s.vals.length !== e.vals.length) return false;
      const used = new Set<number>();
      return e.vals.every((ev) => {
        const idx = s.vals.findIndex((sv, i) => !used.has(i) && numbersMatch(sv, ev));
        if (idx < 0) return false;
        used.add(idx);
        return true;
      });
    }
    case 'tuple': {
      if (s.kind !== 'values' || e.kind !== 'values') return false;
      if (s.vals.length !== e.vals.length) return false;
      let vals = s.vals;
      if (spec.labels && s.labels.every((l) => l !== null)) {
        const want = spec.labels.map(normLabel);
        const got = s.labels.map((l) => normLabel(l ?? ''));
        if (want.every((w) => got.includes(w)) && new Set(got).size === got.length) {
          vals = want.map((w) => s.vals[got.indexOf(w)]);
        }
      }
      return e.vals.every((ev, i) => numbersMatch(vals[i], ev));
    }
    case 'matrix': {
      if (s.kind !== 'matrix' || e.kind !== 'matrix') return false;
      return e.cells.every((row, r) => row.every((ev, c) => numbersMatch(s.cells[r][c], ev)));
    }
  }
}

/* ------------------------------------------------------------------ */
/*  4. Public API                                                      */
/* ------------------------------------------------------------------ */

export interface CheckResult {
  status: 'correct' | 'incorrect' | 'invalid' | 'empty';
  tex?: string;
  message?: string;
  note?: string;
}

export function isEmptyInput(input: string, spec: AnswerSpec): boolean {
  if (spec.type === 'matrix') {
    try {
      return parseMatrixInput(input).every((r) => r.every((c) => !c.trim()));
    } catch {
      return true;
    }
  }
  return !input.trim();
}

export function previewAnswer(input: string, spec: AnswerSpec): { tex?: string; error?: string } {
  if (isEmptyInput(input, spec)) return {};
  try {
    return { tex: interpret(input, spec).tex };
  } catch (e) {
    return { error: e instanceof InputError ? e.message : "Couldn't read that" };
  }
}

export function checkAnswer(input: string, spec: AnswerSpec): CheckResult {
  if (isEmptyInput(input, spec)) return { status: 'empty' };
  let student: Interp;
  try {
    student = interpret(input, spec);
  } catch (e) {
    return { status: 'invalid', message: e instanceof InputError ? e.message : "Couldn't read that" };
  }
  let ok = false;
  try {
    ok = compare(student, expectedInterp(spec), spec);
  } catch {
    ok = false;
  }
  const note =
    ok && spec.type === 'exprC' && student.kind === 'expr' && !student.hasConst
      ? "Correct — but don't forget the arbitrary constant (+ C). In an exam, leaving it off costs the final A1."
      : undefined;
  return { status: ok ? 'correct' : 'incorrect', tex: student.tex, note };
}

export function defaultPlaceholder(spec: AnswerSpec): string {
  if (spec.placeholder) return spec.placeholder;
  switch (spec.type) {
    case 'expr':
      return `Expression in ${spec.vars.map(prettyVar).join(', ')}`;
    case 'exprC':
      return `Expression in ${spec.vars.map(prettyVar).join(', ')} (+ c)`;
    case 'equation':
      return spec.vars.length > 1 ? 'Type an equation, e.g. y = 2x + 1' : `Expression in ${spec.vars.map(prettyVar).join(', ')}`;
    case 'number':
      return 'Number or exact value';
    case 'set':
      return 'Separate answers with commas';
    case 'tuple':
      return spec.labels
        ? `${spec.labels.map(prettyVar).join(', ')}  (in that order, separated by commas)`
        : 'Separate values with commas';
    case 'matrix':
      return '';
  }
}

export function emptyMatrixValue(spec: AnswerSpec): string {
  if (spec.type !== 'matrix') return '';
  return JSON.stringify(spec.value.map((r) => r.map(() => '')));
}
