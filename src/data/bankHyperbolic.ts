import type { QuestionDraft } from '../lib/types';
import { B, eqn, expr, mk, num, set, step, t, tuple } from './helpers';

export const hyperbolicQuestions: QuestionDraft[] = [
  {
    id: 'hyp-identity-solve',
    topic: 'hyperbolic',
    title: 'Identiti hiperbolik & persamaan',
    prompt: t`Selesaikan persamaan $2\cosh^2 x - 5\sinh x = 5$, beri jawapan dalam bentuk logaritma tepat.`,
    steps: [
      step(
        t`Guna identiti $\cosh^2 x = 1 + \sinh^2 x$ untuk menulis persamaan dalam sebutan $\sinh x$ sahaja.`,
        [B(t`2\sinh^2 x - 5\sinh x - 3 = 0`, eqn('2*sinh(x)^2 - 5*sinh(x) - 3 = 0', ['x']), [t`2\sinh^2 x - 5\sinh x + 3 = 0`, t`2\sinh^2 x + 5\sinh x - 3 = 0`]), t``],
        [mk('M1', t`Guna $\cosh^2 x = 1 + \sinh^2 x$`), mk('A1', t`$2\sinh^2 x - 5\sinh x - 3 = 0$`)],
        { latex: t`2(1+\sinh^2 x) - 5\sinh x = 5 \;\Rightarrow\; 2\sinh^2 x - 5\sinh x - 3 = 0` },
      ),
      step(
        t`Faktorkan kuadratik dalam $\sinh x$.`,
        [
          t`(2\sinh x + 1)(\sinh x - 3) = 0 \;\Rightarrow\; \sinh x = `,
          B(t`3 \;\text{ atau }\; -\tfrac{1}{2}`, set(['3', '-1/2']), [t`-3 \;\text{ atau }\; \tfrac{1}{2}`, t`3 \;\text{ sahaja}`]),
        ],
        [mk('A1', t`$\sinh x = 3$ dan $\sinh x = -\frac{1}{2}$`)],
      ),
      step(
        t`Guna $\operatorname{arsinh} x = \ln(x + \sqrt{x^2+1})$ untuk $\sinh x = 3$.`,
        [t`x = `, B(t`\ln(3+\sqrt{10})`, num('ln(3+sqrt(10))'), [t`\ln(3+\sqrt{8})`, t`\ln(3-\sqrt{10})`])],
        [mk('M1', t`Guna bentuk logaritma $\operatorname{arsinh}$`), mk('A1', t`$x = \ln(3+\sqrt{10})$`)],
      ),
      step(
        t`Cari nilai logaritma tepat bagi $\sinh x = -\frac{1}{2}$.`,
        [
          t`x = `,
          B(
            t`\ln\!\left(\dfrac{\sqrt{5}-1}{2}\right)`,
            num('ln((sqrt(5)-1)/2)'),
            [t`\ln\!\left(\dfrac{1-\sqrt{5}}{2}\right)`, t`-\ln(2+\sqrt{5})`],
          ),
        ],
        [mk('A1', t`$x = \ln\!\left(\frac{\sqrt{5}-1}{2}\right)$ o.e.`)],
        { latex: t`x = \ln\!\left(-\tfrac{1}{2} + \sqrt{\tfrac{1}{4}+1}\right) = \ln\!\left(\dfrac{\sqrt{5}-1}{2}\right)` },
      ),
    ],
    final: set(['ln(3+sqrt(10))', 'ln((sqrt(5)-1)/2)']),
    finalLatex: t`x = \ln(3+\sqrt{10}),\qquad x = \ln\!\left(\dfrac{\sqrt{5}-1}{2}\right)`,
    tip: t`Identiti asas hiperbolik: $\cosh^2 x - \sinh^2 x = 1$ (bandingkan dengan $\cos^2 x + \sin^2 x = 1$ — tanda berbeza!).`,
  },
  {
    id: 'hyp-diff',
    topic: 'hyperbolic',
    title: 'Pembezaan fungsi hiperbolik',
    prompt: t`Diberi $y = x^2\cosh(2x)$, cari $\dfrac{dy}{dx}$.`,
    steps: [
      step(
        t`Kenal pasti $u = x^2$ dan $v = \cosh(2x)$. Bezakan $u$.`,
        [t`\dfrac{du}{dx} = `, B(t`2x`, expr('2x'), [t`x^2`, t`2`])],
        [mk('B1', t`$\frac{du}{dx} = 2x$`)],
      ),
      step(
        t`Bezakan $v = \cosh(2x)$ (guna petua rantai).`,
        [t`\dfrac{dv}{dx} = `, B(t`2\sinh(2x)`, expr('2*sinh(2*x)'), [t`\sinh(2x)`, t`2\cosh(2x)`])],
        [mk('B1', t`$\frac{dv}{dx} = 2\sinh(2x)$`)],
        { hint: t`$\frac{d}{dx}[\cosh(ax)] = a\sinh(ax)$.` },
      ),
      step(
        t`Gunakan petua hasil darab $\dfrac{dy}{dx} = u\dfrac{dv}{dx} + v\dfrac{du}{dx}$.`,
        [
          t`\dfrac{dy}{dx} = `,
          B(
            t`2x^2\sinh(2x) + 2x\cosh(2x)`,
            expr('2*x^2*sinh(2*x) + 2*x*cosh(2*x)'),
            [t`2x^2\cosh(2x) + 2x\sinh(2x)`, t`4x\sinh(2x)`],
          ),
        ],
        [mk('M1', t`Guna petua hasil darab`), mk('A1', t`$2x^2\sinh(2x) + 2x\cosh(2x)$ o.e.`)],
      ),
    ],
    final: expr('2*x^2*sinh(2*x) + 2*x*cosh(2*x)'),
    finalLatex: t`\dfrac{dy}{dx} = 2x^2\sinh(2x) + 2x\cosh(2x)`,
    tip: t`Pembezaan hiperbolik hampir sama dengan trig: $\frac{d}{dx}\sinh x = \cosh x$, $\frac{d}{dx}\cosh x = \sinh x$ (tiada tanda negatif!).`,
  },
  {
    id: 'hyp-cosh2x',
    topic: 'hyperbolic',
    title: 'Persamaan dengan identiti kembar',
    prompt: t`Selesaikan persamaan $\cosh 2x - 5\cosh x + 4 = 0$, beri jawapan dalam bentuk logaritma tepat.`,
    steps: [
      step(
        t`Guna identiti $\cosh 2x = 2\cosh^2 x - 1$ untuk membentuk persamaan dalam sebutan $\cosh x$.`,
        [B(t`2\cosh^2 x - 5\cosh x + 3 = 0`, eqn('2*cosh(x)^2 - 5*cosh(x) + 3 = 0', ['x']), [t`2\cosh^2 x - 5\cosh x + 5 = 0`, t`2\cosh^2 x + 5\cosh x + 3 = 0`]), t``],
        [mk('M1', t`Guna $\cosh 2x = 2\cosh^2 x - 1$`), mk('A1', t`$2\cosh^2 x - 5\cosh x + 3 = 0$`)],
        { latex: t`2\cosh^2 x - 1 - 5\cosh x + 4 = 0 \;\Rightarrow\; 2\cosh^2 x - 5\cosh x + 3 = 0` },
      ),
      step(
        t`Faktorkan dan selesaikan untuk $\cosh x$.`,
        [
          t`\cosh x = `,
          B(t`\tfrac{3}{2} \;\text{ atau }\; 1`, set(['3/2', '1']), [t`-\tfrac{3}{2} \;\text{ atau }\; 1`, t`\tfrac{2}{3} \;\text{ atau }\; 1`]),
        ],
        [mk('A1', t`$\cosh x = \frac{3}{2}$ dan $\cosh x = 1$`)],
      ),
      step(
        t`Selesaikan $\cosh x = 1$.`,
        [t`x = `, B(t`0`, num('0'), [t`1`, t`\ln 1`])],
        [mk('B1', t`$x = 0$`)],
      ),
      step(
        t`Selesaikan $\cosh x = \frac{3}{2}$ menggunakan $\operatorname{arcosh} x = \ln(x + \sqrt{x^2-1})$. Ingat $\cosh$ ialah fungsi genap.`,
        [
          t`x = `,
          B(
            t`\pm\ln\!\left(\dfrac{3+\sqrt{5}}{2}\right)`,
            set(['ln((3+sqrt(5))/2)', '-ln((3+sqrt(5))/2)']),
            [t`\ln\!\left(\dfrac{3+\sqrt{5}}{2}\right)`, t`\pm\ln\!\left(\dfrac{3+\sqrt{13}}{2}\right)`],
          ),
        ],
        [mk('M1', t`Guna bentuk logaritma $\operatorname{arcosh}$ dan mengambil $\pm$`), mk('A1', t`$x = \pm\ln\!\left(\frac{3+\sqrt{5}}{2}\right)$`)],
        { latex: t`x = \pm\ln\!\left(\tfrac{3}{2} + \sqrt{\tfrac{9}{4}-1}\right) = \pm\ln\!\left(\dfrac{3+\sqrt{5}}{2}\right)` },
      ),
    ],
    final: set(['0', 'ln((3+sqrt(5))/2)', '-ln((3+sqrt(5))/2)']),
    finalLatex: t`x = 0,\qquad x = \pm\ln\!\left(\dfrac{3+\sqrt{5}}{2}\right)`,
    tip: t`$\cosh x = k$ (dengan $k>1$) sentiasa memberi dua jawapan $\pm\operatorname{arcosh} k$ kerana graf $\cosh$ adalah simetri.`,
  },
  {
    id: 'hyp-tanh-exact',
    topic: 'hyperbolic',
    title: 'Nilai tepat daripada tanh',
    prompt: t`Diberi $\tanh x = \dfrac{3}{5}$, cari nilai tepat bagi $\sinh x$ dan $\cosh x$.`,
    steps: [
      step(
        t`Guna identiti $\operatorname{sech}^2 x = 1 - \tanh^2 x$.`,
        [t`\operatorname{sech}^2 x = `, B(t`\tfrac{16}{25}`, num('16/25'), [t`\tfrac{9}{25}`, t`\tfrac{34}{25}`])],
        [mk('M1', t`Guna $1-\tanh^2 x = \operatorname{sech}^2 x$`)],
        { latex: t`\operatorname{sech}^2 x = 1 - \left(\tfrac{3}{5}\right)^2 = \tfrac{16}{25}` },
      ),
      step(
        t`Cari $\cosh x$ (ingat $\cosh x > 0$ untuk semua $x$ nyata).`,
        [t`\cosh x = `, B(t`\tfrac{5}{4}`, num('5/4'), [t`\tfrac{4}{5}`, t`\pm\tfrac{5}{4}`])],
        [mk('A1', t`$\cosh x = \frac{5}{4}$ (positif sahaja)`)],
      ),
      step(
        t`Guna $\sinh x = \tanh x \cdot \cosh x$.`,
        [t`\sinh x = `, B(t`\tfrac{3}{4}`, num('3/4'), [t`\tfrac{4}{3}`, t`\tfrac{5}{3}`])],
        [mk('M1', t`Guna $\sinh x = \tanh x \cosh x$ atau $\cosh^2 x - \sinh^2 x = 1$`), mk('A1', t`$\sinh x = \frac{3}{4}$`)],
        { latex: t`\sinh x = \tfrac{3}{5} \times \tfrac{5}{4} = \tfrac{3}{4}` },
      ),
    ],
    final: tuple(['3/4', '5/4'], ['sinh x', 'cosh x']),
    finalLatex: t`\sinh x = \dfrac{3}{4}, \qquad \cosh x = \dfrac{5}{4}`,
    tip: t`$\cosh x$ sentiasa $\ge 1$ (tidak pernah negatif). Jangan tulis $\pm$ untuk $\cosh x$.`,
  },
];
