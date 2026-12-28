/*
 * Content validation: renders every LaTeX string with strict KaTeX and checks every answer spec.
 * Run:  npx esbuild scripts/validate.ts --bundle --platform=node --format=esm --outfile=/tmp/v.mjs && node /tmp/v.mjs
 */
import katex from 'katex';
import { QUESTIONS } from '../src/data/index';
import { checkAnswer, toMathString } from '../src/lib/mathCheck';
import { allBlanks, stepLatex } from '../src/lib/scoring';
import type { AnswerSpec } from '../src/lib/types';

let failures = 0;
const fail = (msg: string) => {
  failures++;
  console.log('FAIL:', msg);
};

function renderStrict(tex: string, where: string) {
  try {
    katex.renderToString(tex, { throwOnError: true, strict: 'error' });
  } catch (e) {
    fail(`${where}: ${(e as Error).message}\n      tex: ${tex}`);
  }
}
function renderRich(text: string, where: string) {
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) renderStrict(m[1] ?? m[2], where);
}
const specInput = (s: AnswerSpec) =>
  s.type === 'set' || s.type === 'tuple' ? s.value.join(', ') : s.type === 'matrix' ? JSON.stringify(s.value) : s.value;

// 1. LaTeX + self-consistency
for (const q of QUESTIONS) {
  renderRich(q.prompt, `${q.id} prompt`);
  renderStrict(q.finalLatex, `${q.id} finalLatex`);
  if (q.tip) renderRich(q.tip, `${q.id} tip`);
  q.steps.forEach((s, i) => {
    renderRich(s.guide, `${q.id} step${i} guide`);
    if (s.hint) renderRich(s.hint, `${q.id} step${i} hint`);
    renderStrict(stepLatex(s), `${q.id} step${i} latex`);
    s.parts.forEach((p, j) => {
      if (typeof p === 'string') renderStrict(p, `${q.id} step${i} part${j}`);
      else {
        renderStrict(p.tile, `${q.id} step${i} tile`);
        p.distractors.forEach((d) => renderStrict(d, `${q.id} step${i} distractor`));
      }
    });
    s.marks.forEach((mk) => renderRich(mk.note, `${q.id} step${i} mark ${mk.code}`));
  });
  for (const b of allBlanks(q)) {
    const r = checkAnswer(specInput(b.answer), b.answer);
    if (r.status !== 'correct') fail(`${b.id} self-check -> ${r.status} ${r.message ?? ''}`);
    else if (r.tex) renderStrict(r.tex, `${b.id} preview tex`);
  }
  const r = checkAnswer(specInput(q.final), q.final);
  if (r.status !== 'correct') fail(`${q.id} final self-check -> ${r.status} ${r.message ?? ''}`);
  else if (r.tex) renderStrict(r.tex, `${q.id} final preview tex`);
}

// 2. Student-style inputs
const byId = (id: string) => QUESTIONS.find((q) => q.id === id)!;
const cases: [string, string, 'correct' | 'incorrect' | 'invalid'][] = [
  // Complex numbers
  ['cx-division', '1 + 3i', 'correct'],
  ['cx-division', '3i + 1', 'correct'],
  ['cx-division', '1 - 3i', 'incorrect'],
  ['cx-mod-arg', '2, 2pi/3', 'correct'],
  ['cx-mod-arg', 'r = 2, arg = 2π/3', 'correct'],
  ['cx-mod-arg', '2, 120', 'incorrect'],
  ['cx-demoivre', '16 - 16*sqrt(3)*i', 'correct'],
  ['cx-demoivre', '16-16sqrt(3)i', 'correct'],
  ['cx-demoivre', '-16sqrt(3)i + 16', 'correct'],
  ['cx-demoivre', '16 + 16sqrt(3)i', 'incorrect'],
  ['cx-locus', 'x - 3y + 4 = 0', 'correct'],
  ['cx-locus', 'y = (x+4)/3', 'correct'],
  ['cx-locus', '3y = x + 4', 'correct'],
  ['cx-locus', 'x + 3y + 4 = 0', 'incorrect'],
  ['cx-cubic-roots', '2 - i, 1', 'correct'],
  ['cx-cubic-roots', 'z = 1, z = 2-i', 'correct'],
  ['cx-cubic-roots', '2 + i, 1', 'incorrect'],

  // Inverse trig
  ['invtrig-exact', '(4*sqrt(3)-3)/10', 'correct'],
  ['invtrig-exact', '(4sqrt(3) - 3)/10', 'correct'],
  ['invtrig-exact', '0.3928', 'correct'],
  ['invtrig-exact', '(4sqrt(3)+3)/10', 'incorrect'],
  ['invtrig-tan-sum', '2', 'correct'],
  ['invtrig-tan-sum', '2.0', 'correct'],
  ['invtrig-tan-sum', '1/2', 'incorrect'],
  ['invtrig-solve', '1/sqrt(5)', 'correct'],
  ['invtrig-solve', 'sqrt(5)/5', 'correct'],
  ['invtrig-solve', '0.447', 'correct'],
  ['invtrig-solve', '-1/sqrt(5)', 'incorrect'],
  ['invtrig-equation', '(-3+sqrt(17))/4', 'correct'],
  ['invtrig-equation', '0.2808', 'correct'],
  ['invtrig-equation', '(-3-sqrt(17))/4', 'incorrect'],

  // Hyperbolic
  ['hyp-identity-solve', 'ln(3+sqrt(10)), ln((sqrt(5)-1)/2)', 'correct'],
  ['hyp-identity-solve', 'ln(3+sqrt(10)), ln((-1+sqrt(5))/2)', 'correct'],
  ['hyp-identity-solve', '2.312, -0.481', 'correct'],
  ['hyp-identity-solve', 'ln(3+sqrt(10))', 'incorrect'],
  ['hyp-diff', '2x^2*sinh(2x) + 2x*cosh(2x)', 'correct'],
  ['hyp-diff', '2x*sinh(2x)*x + 2x*cosh(2x)', 'correct'],
  ['hyp-diff', '2x(x*sinh(2x) + cosh(2x))', 'correct'],
  ['hyp-diff', '2x^2*cosh(2x) + 2x*sinh(2x)', 'incorrect'],
  ['hyp-cosh2x', '0, ln((3+sqrt(5))/2), -ln((3+sqrt(5))/2)', 'correct'],
  ['hyp-cosh2x', 'x=0, x=0.9624, x=-0.9624', 'correct'],
  ['hyp-cosh2x', 'ln((3+sqrt(5))/2), -ln((3+sqrt(5))/2)', 'incorrect'],
  ['hyp-tanh-exact', '3/4, 5/4', 'correct'],
  ['hyp-tanh-exact', 'sinh x = 3/4, cosh x = 5/4', 'correct'],
  ['hyp-tanh-exact', '5/4, 3/4', 'incorrect'],

  // ODE
  ['ode-linear-first', 'y = e^(3x) + e^(2x)', 'correct'],
  ['ode-linear-first', 'e^(3x) + e^(2x)', 'correct'],
  ['ode-linear-first', 'y = e^(3x) + 2e^(2x)', 'incorrect'],
  ['ode-second-order', 'y = 2e^x + 2x + 3', 'correct'],
  ['ode-second-order', '2e^x + 2x + 3', 'correct'],
  ['ode-second-order', 'y = e^x + e^(2x) + 2x + 3', 'incorrect'],
  ['ode-exact', 'x^2*y + 3x + 2y^2 = 2', 'correct'],
  ['ode-exact', '2y^2 + x^2*y + 3x = 2', 'correct'],
  ['ode-exact', 'x^2*y + 3x + 2y^2 = 1', 'incorrect'],
  ['ode-bernoulli', 'y^(-2) = x + 1/2 + (1/2)*e^(2x)', 'correct'],
  ['ode-bernoulli', 'y^-2 = x + 0.5 + 0.5e^(2x)', 'correct'],
  ['ode-bernoulli', 'y^(-2) = x + 1/2 + e^(2x)', 'incorrect'],

  // syntax / invalid
  ['invtrig-exact', 'sqrt(3', 'invalid'],
];
// 3. Blank-level inputs (medium mode)
const blankCases: [string, string, 'correct' | 'incorrect'][] = [
  ['cx-demoivre-s0-b0', '2', 'correct'],
  ['cx-demoivre-s1-b0', 'pi/3', 'correct'],
  ['cx-demoivre-s3-b0', '16-16sqrt(3)i', 'correct'],
  ['cx-locus-s0-b0', '(x-1)^2 + y^2', 'correct'],
  ['cx-locus-s1-b0', 'x^2 + (y-3)^2', 'correct'],
  ['cx-locus-s3-b0', 'x - 3y + 4 = 0', 'correct'],
  ['cx-locus-s3-b0', 'y = (x+4)/3', 'correct'],
  ['invtrig-exact-s0-b0', '4/5', 'correct'],
  ['invtrig-exact-s3-b0', '(4sqrt(3)-3)/10', 'correct'],
  ['invtrig-equation-s0-b0', '3x/(1-2x^2)', 'correct'],
  ['invtrig-equation-s1-b0', '2x^2 + 3x - 1 = 0', 'correct'],
  ['invtrig-solve-s0-b0', 'sqrt(1-4x^2)', 'correct'],
  ['hyp-identity-solve-s0-b0', '2sinh^2(x) - 5sinh(x) - 3 = 0', 'correct'],
  ['hyp-identity-solve-s1-b0', '3, -1/2', 'correct'],
  ['hyp-diff-s1-b0', '2sinh(2x)', 'correct'],
  ['hyp-diff-s2-b0', '2x^2*sinh(2x) + 2x*cosh(2x)', 'correct'],
  ['hyp-cosh2x-s0-b0', '2cosh(x)^2 - 5cosh(x) + 3 = 0', 'correct'],
  ['hyp-tanh-exact-s0-b0', '16/25', 'correct'],
  ['hyp-tanh-exact-s1-b0', '5/4', 'correct'],
  ['ode-linear-first-s0-b0', 'e^(-2x)', 'correct'],
  ['ode-linear-first-s1-b0', 'e^x', 'correct'],
  ['ode-second-order-s0-b0', '1, 2', 'correct'],
  ['ode-second-order-s2-b0', '2x+3', 'correct'],
  ['ode-exact-s0-b0', '2x', 'correct'],
  ['ode-bernoulli-s1-b0', '-2x', 'correct'],
  ['ode-bernoulli-s3-b0', 'x + 1/2 + e^(2x)/2', 'correct'],
  ['cx-demoivre-s3-b0', '16+16sqrt(3)i', 'incorrect'],
  ['ode-exact-s0-b0', '2y', 'incorrect'],
];
function safe(s: string) {
  try {
    return toMathString(s);
  } catch (e) {
    return 'ERR ' + (e as Error).message;
  }
}

console.log(`\n${QUESTIONS.length} questions, ${QUESTIONS.reduce((a, q) => a + q.totalMarks, 0)} marks total`);
console.log(QUESTIONS.map((q) => `${q.id}:${q.totalMarks}`).join('  '));
console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
