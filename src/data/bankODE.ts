import type { QuestionDraft } from '../lib/types';
import { B, eqn, expr, exprC, mk, set, step, t } from './helpers';

export const odeQuestions: QuestionDraft[] = [
  {
    id: 'ode-linear-first',
    topic: 'ode',
    title: 'Persamaan pembezaan linear peringkat pertama',
    prompt: t`Selesaikan persamaan pembezaan $\dfrac{dy}{dx} - 2y = e^{3x}$, dengan syarat $y = 2$ apabila $x = 0$.`,
    steps: [
      step(
        t`Kenal pasti faktor pengamir (integrating factor) $I = e^{\int -2\,dx}$.`,
        [t`I = `, B(t`e^{-2x}`, expr('e^(-2*x)'), [t`e^{2x}`, t`-2e^x`])],
        [mk('B1', t`Faktor pengamir $e^{-2x}$`)],
      ),
      step(
        t`Darabkan seluruh persamaan dengan $I$ dan kenal pasti ruas kiri sebagai $\frac{d}{dx}(yI)$.`,
        [t`\dfrac{d}{dx}\!\left(y\,e^{-2x}\right) = `, B(t`e^{x}`, expr('e^x'), [t`e^{5x}`, t`e^{3x}`])],
        [mk('M1', t`Mendarab dengan faktor pengamir dan menulis sebagai terbitan hasil darab`), mk('A1', t`$\frac{d}{dx}(ye^{-2x}) = e^x$`)],
      ),
      step(
        t`Kamirkan kedua-dua belah.`,
        [t`y\,e^{-2x} = `, B(t`e^x + C`, exprC('e^x + C', ['x']), [t`e^x`, t`3e^{3x} + C`])],
        [mk('M1', t`Kamirkan`), mk('A1ft', t`$ye^{-2x} = e^x + C$ (termasuk pemalar)`)],
      ),
      step(
        t`Guna syarat $y=2, x=0$ untuk mencari $C$, kemudian tulis penyelesaian khusus.`,
        [t`C = 1,\quad y = `, B(t`e^{3x} + e^{2x}`, expr('e^(3*x) + e^(2*x)'), [t`e^{3x} - e^{2x}`, t`e^{3x} + 2e^{2x}`])],
        [mk('M1', t`Guna syarat awal`), mk('A1', t`$y = e^{3x} + e^{2x}$`)],
        { latex: t`2 = 1 + C \Rightarrow C = 1 \;\Rightarrow\; y = e^{3x} + e^{2x}` },
      ),
    ],
    final: eqn('y = e^(3*x) + e^(2*x)', ['x', 'y']),
    finalLatex: t`y = e^{3x} + e^{2x}`,
    tip: t`Untuk $\frac{dy}{dx} + P(x)y = Q(x)$, faktor pengamir ialah $e^{\int P(x)dx}$. Jangan lupa pemalar $C$ sebelum guna syarat awal.`,
  },
  {
    id: 'ode-second-order',
    topic: 'ode',
    title: 'Persamaan pembezaan peringkat kedua (tak homogen)',
    prompt: t`Cari penyelesaian khusus bagi $\dfrac{d^2y}{dx^2} - 3\dfrac{dy}{dx} + 2y = 4x$ dengan syarat $y=5$ dan $\dfrac{dy}{dx}=4$ apabila $x=0$.`,
    steps: [
      step(
        t`Tulis persamaan ciri (auxiliary equation) dan selesaikan.`,
        [t`m^2 - 3m + 2 = 0 \;\Rightarrow\; m = `, B(t`1,\; 2`, set(['1', '2']), [t`-1,\; -2`, t`1,\; 3`])],
        [mk('M1', t`Persamaan ciri $m^2 - 3m + 2 = 0$`), mk('A1', t`$m = 1, 2$`)],
      ),
      step(
        t`Tulis fungsi pelengkap (complementary function).`,
        [t`y_c = `, B(t`Ae^x + Be^{2x}`, expr('A*e^x + B*e^(2*x)', ['x','A','B']), [t`Ae^{-x} + Be^{-2x}`, t`Ae^x + Be^{2x} + C`])],
        [mk('A1ft', t`$y_c = Ae^x + Be^{2x}$`)],
      ),
      step(
        t`Cuba kamiran khusus (particular integral) $y_p = px + q$. Gantikan ke dalam persamaan pembezaan.`,
        [t`-3p + 2(px + q) = 4x \;\Rightarrow\; y_p = `, B(t`2x + 3`, expr('2*x + 3', ['x']), [t`2x - 3`, t`4x + 3`])],
        [mk('M1', t`Cuba $y_p = px+q$ dan gantikan`), mk('A1', t`$y_p = 2x + 3$`)],
        { latex: t`2p=4 \Rightarrow p=2,\quad -3p+2q=0 \Rightarrow q=3` },
      ),
      step(
        t`Guna syarat awal pada $y = Ae^x + Be^{2x} + 2x + 3$ untuk cari $A$ dan $B$.`,
        [
          t`A = 2,\; B = 0 \;\Rightarrow\; y = `,
          B(t`2e^x + 2x + 3`, expr('2*e^x + 2*x + 3', ['x']), [t`e^x + e^{2x} + 2x + 3`, t`2e^{2x} + 2x + 3`]),
        ],
        [mk('M1', t`Guna $y(0)=5$ dan $y'(0)=4$`), mk('A1', t`$y = 2e^x + 2x + 3$`)],
        { latex: t`A+B+3=5,\; A+2B+2=4 \;\Rightarrow\; A=2,\; B=0` },
      ),
    ],
    final: eqn('y = 2*e^x + 2*x + 3', ['x', 'y']),
    finalLatex: t`y = 2e^x + 2x + 3`,
    tip: t`Penyelesaian am = fungsi pelengkap (CF) + kamiran khusus (PI). Jangan lupa guna syarat awal untuk cari pemalar.`,
  },
  {
    id: 'ode-exact',
    topic: 'ode',
    title: 'Persamaan pembezaan tepat',
    prompt: t`Tunjukkan bahawa $(2xy + 3)\,dx + (x^2 + 4y)\,dy = 0$ ialah persamaan tepat, dan cari penyelesaian khusus dengan $y=1$ apabila $x=0$.`,
    steps: [
      step(
        t`Semak ketepatan: bandingkan $\dfrac{\partial M}{\partial y}$ dan $\dfrac{\partial N}{\partial x}$, dengan $M = 2xy+3$, $N = x^2+4y$.`,
        [t`\dfrac{\partial M}{\partial y} = \dfrac{\partial N}{\partial x} = `, B(t`2x`, expr('2x', ['x']), [t`2y`, t`x^2`])],
        [mk('M1', t`Menyemak $\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}$`), mk('A1', t`Kedua-duanya $= 2x$, jadi tepat`)],
      ),
      step(
        t`Kamirkan $M$ terhadap $x$ untuk mendapat $F(x,y)$, dengan $g(y)$ sebagai fungsi sebarangan bagi $y$.`,
        [t`F(x,y) = `, B(t`x^2y + 3x`, expr('x^2*y + 3*x', ['x', 'y']), [t`xy^2 + 3x`, t`x^2 + 3xy`]), t` + g(y)`],
        [mk('M1', t`Kamirkan $M$ terhadap $x$`)],
      ),
      step(
        t`Bezakan terhadap $y$ dan bandingkan dengan $N$ untuk mencari $g(y)$.`,
        [t`\dfrac{\partial F}{\partial y} = x^2 + g'(y) = x^2 + 4y \;\Rightarrow\; g(y) = `, B(t`2y^2`, expr('2*y^2', ['y']), [t`4y^2`, t`4y`])],
        [mk('M1', t`Bandingkan dengan $N$`), mk('A1', t`$g(y) = 2y^2$`)],
      ),
      step(
        t`Tulis penyelesaian am $F(x,y)=C$, kemudian guna $y(0)=1$.`,
        [B(t`x^2y + 3x + 2y^2 = 2`, eqn('x^2*y + 3*x + 2*y^2 = 2', ['x','y']), [t`x^2y + 3x + 2y^2 = 1`, t`x^2y + 3x + 2y^2 = 0`]), t``],
        [mk('M1', t`Guna syarat awal`), mk('A1', t`$x^2y + 3x + 2y^2 = 2$`)],
        { latex: t`C = 0 + 0 + 2 = 2 \;\Rightarrow\; x^2y + 3x + 2y^2 = 2` },
      ),
    ],
    final: eqn('x^2*y + 3*x + 2*y^2 = 2', ['x', 'y']),
    finalLatex: t`x^2y + 3x + 2y^2 = 2`,
    tip: t`Persamaan $M\,dx + N\,dy = 0$ adalah tepat jika $\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}$.`,
  },
  {
    id: 'ode-bernoulli',
    topic: 'ode',
    title: 'Persamaan Bernoulli',
    prompt: t`Selesaikan persamaan Bernoulli $\dfrac{dy}{dx} + y = xy^3$, dengan syarat $y = 1$ apabila $x = 0$. Beri jawapan dalam bentuk $y^{-2} = f(x)$.`,
    steps: [
      step(
        t`Bahagikan dengan $y^3$ untuk menulis dalam bentuk Bernoulli piawai.`,
        [t`y^{-3}\dfrac{dy}{dx} + y^{-2} = `, B(t`x`, expr('x'), [t`xy`, t`1`])],
        [mk('M1', t`Bahagi dengan $y^3$`)],
      ),
      step(
        t`Guna gantian $v = y^{-2}$, maka $\dfrac{dv}{dx} = -2y^{-3}\dfrac{dy}{dx}$. Tulis persamaan linear dalam $v$.`,
        [t`\dfrac{dv}{dx} - 2v = `, B(t`-2x`, expr('-2*x'), [t`2x`, t`x`])],
        [mk('M1', t`Gantian $v=y^{-2}$ dan menukar kepada persamaan linear`), mk('A1', t`$\frac{dv}{dx} - 2v = -2x$`)],
      ),
      step(
        t`Faktor pengamir ialah $e^{-2x}$. Kamirkan untuk mendapat $v e^{-2x}$.`,
        [t`v e^{-2x} = `, B(t`xe^{-2x} + \tfrac{1}{2}e^{-2x} + C`, exprC('x*e^(-2*x) + (1/2)*e^(-2*x) + C', ['x']), [t`-xe^{-2x} + C`, t`xe^{-2x} + C`])],
        [mk('M1', t`Faktor pengamir dan kamirkan bahagian kanan`), mk('A1', t`$ve^{-2x} = xe^{-2x} + \frac{1}{2}e^{-2x} + C$`)],
        { latex: t`v e^{-2x} = \int -2x e^{-2x}\,dx = x e^{-2x} + \tfrac{1}{2}e^{-2x} + C` },
      ),
      step(
        t`Dapatkan $v$, guna syarat awal $y(0)=1$ ($v(0)=1$), dan tulis jawapan.`,
        [t`y^{-2} = `, B(t`x + \tfrac{1}{2} + \tfrac{1}{2}e^{2x}`, expr('x + 1/2 + (1/2)*e^(2*x)', ['x']), [t`x + \tfrac{1}{2} + e^{2x}`, t`x + 1 + \tfrac{1}{2}e^{2x}`])],
        [mk('M1', t`Guna syarat awal untuk mencari $C$`), mk('A1', t`$y^{-2} = x + \frac{1}{2} + \frac{1}{2}e^{2x}$`)],
        { latex: t`v = x + \tfrac{1}{2} + Ce^{2x},\; 1 = \tfrac{1}{2} + C \Rightarrow C=\tfrac{1}{2}` },
      ),
    ],
    final: eqn('y^(-2) = x + 1/2 + (1/2)*e^(2*x)', ['x', 'y']),
    finalLatex: t`y^{-2} = x + \dfrac{1}{2} + \dfrac{1}{2}e^{2x}`,
    tip: t`Persamaan Bernoulli $y' + P(x)y = Q(x)y^n$ diselesaikan dengan gantian $v = y^{1-n}$.`,
  },
];
