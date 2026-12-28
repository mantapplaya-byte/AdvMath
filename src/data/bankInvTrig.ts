import type { QuestionDraft } from '../lib/types';
import { B, eqn, expr, mk, num, step, t } from './helpers';

export const invTrigQuestions: QuestionDraft[] = [
  {
    id: 'invtrig-exact',
    topic: 'invtrig',
    title: 'Nilai tepat fungsi trigonometri songsang',
    prompt: t`Diberi $\sin^{-1}\!\left(\dfrac{3}{5}\right) = \alpha$, cari nilai tepat bagi $\cos\!\left(\alpha + \dfrac{\pi}{6}\right)$.`,
    steps: [
      step(
        t`Daripada $\sin\alpha = \frac{3}{5}$ (sudut tirus), cari $\cos\alpha$.`,
        [t`\cos\alpha = `, B(t`\tfrac{4}{5}`, num('4/5'), [t`\tfrac{3}{5}`, t`\tfrac{5}{4}`])],
        [mk('B1', t`$\cos\alpha = \frac{4}{5}$`)],
        { hint: t`Guna segi tiga 3-4-5 atau $\cos^2\alpha = 1 - \sin^2\alpha$.` },
      ),
      step(
        t`Kembangkan $\cos(\alpha + \frac{\pi}{6})$ menggunakan identiti penambahan.`,
        [
          t`\cos\!\left(\alpha+\tfrac{\pi}{6}\right) = `,
          B(
            t`\cos\alpha\cos\tfrac{\pi}{6} - \sin\alpha\sin\tfrac{\pi}{6}`,
            expr('cos(alpha)*cos(pi/6) - sin(alpha)*sin(pi/6)', ['alpha']),
            [
              t`\cos\alpha\cos\tfrac{\pi}{6} + \sin\alpha\sin\tfrac{\pi}{6}`,
              t`\sin\alpha\cos\tfrac{\pi}{6} - \cos\alpha\sin\tfrac{\pi}{6}`,
            ],
          ),
        ],
        [mk('M1', t`Guna $\cos(A+B)=\cos A\cos B - \sin A\sin B$`)],
      ),
      step(
        t`Gantikan nilai $\cos\alpha$, $\sin\alpha$, $\cos\frac{\pi}{6}$, $\sin\frac{\pi}{6}$.`,
        [
          t`= `,
          B(
            t`\tfrac{4}{5}\cdot\tfrac{\sqrt{3}}{2} - \tfrac{3}{5}\cdot\tfrac{1}{2}`,
            num('4/5*sqrt(3)/2 - 3/5*1/2'),
            [
              t`\tfrac{4}{5}\cdot\tfrac{1}{2} - \tfrac{3}{5}\cdot\tfrac{\sqrt{3}}{2}`,
              t`\tfrac{4}{5}\cdot\tfrac{\sqrt{3}}{2} + \tfrac{3}{5}\cdot\tfrac{1}{2}`,
            ],
          ),
        ],
        [mk('A1', t`Gantian betul`)],
      ),
      step(
        t`Ringkaskan kepada nilai tepat.`,
        [t`= `, B(t`\dfrac{4\sqrt{3}-3}{10}`, num('(4*sqrt(3)-3)/10'), [t`\dfrac{4\sqrt{3}+3}{10}`, t`\dfrac{3\sqrt{3}-4}{10}`])],
        [mk('A1', t`$\frac{4\sqrt{3}-3}{10}$ cao`)],
      ),
    ],
    final: num('(4*sqrt(3)-3)/10'),
    finalLatex: t`\dfrac{4\sqrt{3}-3}{10}`,
    tip: t`Lukis segi tiga bersudut tegak untuk menukar antara $\sin^{-1}$, $\cos^{-1}$ dan $\tan^{-1}$ dengan cepat.`,
  },
  {
    id: 'invtrig-tan-sum',
    topic: 'invtrig',
    title: 'Identiti hasil tambah arctan',
    prompt: t`Cari nilai tepat bagi $\tan\!\left(\arcsin\dfrac{3}{5} + \arctan\dfrac{1}{2}\right)$.`,
    steps: [
      step(
        t`Biarkan $\alpha = \arcsin\frac{3}{5}$. Cari $\tan\alpha$.`,
        [t`\tan\alpha = `, B(t`\tfrac{3}{4}`, num('3/4'), [t`\tfrac{4}{3}`, t`\tfrac{3}{5}`])],
        [mk('B1', t`$\tan\alpha = \frac{3}{4}$`)],
      ),
      step(
        t`Gunakan identiti $\tan(\alpha+\beta)=\dfrac{\tan\alpha+\tan\beta}{1-\tan\alpha\tan\beta}$ dengan $\tan\beta=\frac{1}{2}$.`,
        [
          t`\tan(\alpha+\beta) = `,
          B(
            t`\dfrac{\tfrac{3}{4} + \tfrac{1}{2}}{1 - \tfrac{3}{4}\cdot\tfrac{1}{2}}`,
            num('(3/4 + 1/2)/(1 - 3/4*1/2)'),
            [
              t`\dfrac{\tfrac{3}{4} + \tfrac{1}{2}}{1 + \tfrac{3}{4}\cdot\tfrac{1}{2}}`,
              t`\dfrac{\tfrac{3}{4} - \tfrac{1}{2}}{1 + \tfrac{3}{4}\cdot\tfrac{1}{2}}`,
            ],
          ),
        ],
        [mk('M1', t`Guna identiti $\tan(\alpha+\beta)$ dengan nilai yang betul`), mk('A1', t`Gantian betul`)],
      ),
      step(
        t`Permudahkan pecahan.`,
        [t`= `, B(t`2`, num('2'), [t`\tfrac{1}{2}`, t`\tfrac{11}{5}`])],
        [mk('A1', t`$2$ cao`)],
        { latex: t`= \dfrac{\tfrac{5}{4}}{\tfrac{5}{8}} = 2` },
      ),
    ],
    final: num('2'),
    finalLatex: t`2`,
    tip: t`$\tan(\arcsin\frac{3}{5})$ boleh dibaca terus dari segi tiga 3-4-5: nisbah bertentangan/bersebelahan = $3/4$.`,
  },
  {
    id: 'invtrig-solve',
    topic: 'invtrig',
    title: 'Persamaan trigonometri songsang',
    prompt: t`Selesaikan persamaan $\arcsin x = \arccos(2x)$.`,
    steps: [
      step(
        t`Ambil $\sin$ pada kedua-dua belah. Ingat $\sin(\arccos(2x)) = \sqrt{1-(2x)^2}$.`,
        [t`x = `, B(t`\sqrt{1-4x^2}`, expr('sqrt(1-4x^2)', ['x']), [t`\sqrt{1-2x^2}`, t`1-4x^2`])],
        [mk('M1', t`Ambil sinus/kosinus kedua-dua belah dan guna identiti Pythagoras`), mk('A1', t`$x = \sqrt{1-4x^2}$`)],
      ),
      step(
        t`Kuasa duakan kedua-dua belah (dengan syarat $x \ge 0$) dan selesaikan.`,
        [t`x^2 = 1 - 4x^2 \;\Rightarrow\; 5x^2 = `, B(t`1`, num('1'), [t`4`, t`-1`])],
        [mk('M1', t`Kuasa dua dan bentuk persamaan linear dalam $x^2$`)],
      ),
      step(
        t`Ambil punca positif sahaja (kerana $\arcsin x = \arccos(2x) \ge 0$).`,
        [t`x = `, B(t`\dfrac{1}{\sqrt{5}}`, num('1/sqrt(5)'), [t`-\dfrac{1}{\sqrt{5}}`, t`\dfrac{1}{5}`])],
        [mk('A1', t`$x = \frac{1}{\sqrt{5}}$ (tolak punca negatif)`)],
        { hint: t`Anda boleh juga menulis jawapan sebagai $\frac{\sqrt{5}}{5}$.` },
      ),
    ],
    final: num('1/sqrt(5)'),
    finalLatex: t`x = \dfrac{1}{\sqrt{5}} = \dfrac{\sqrt{5}}{5}`,
    tip: t`Apabila kuasa duakan persamaan, sentiasa semak semula punca — kuasa dua boleh memperkenalkan penyelesaian palsu.`,
  },
  {
    id: 'invtrig-equation',
    topic: 'invtrig',
    title: 'Persamaan arctan',
    prompt: t`Selesaikan persamaan $\arctan x + \arctan(2x) = \dfrac{\pi}{4}$.`,
    steps: [
      step(
        t`Gunakan identiti $\tan(A+B)=\dfrac{\tan A+\tan B}{1-\tan A\tan B}$.`,
        [
          t`\tan\!\left(\arctan x + \arctan(2x)\right) = `,
          B(t`\dfrac{3x}{1-2x^2}`, expr('3x/(1-2x^2)', ['x']), [t`\dfrac{3x}{1+2x^2}`, t`\dfrac{2x^2}{1-3x}`]),
        ],
        [mk('M1', t`Guna identiti $\tan(A+B)$ dengan $\tan A=x$, $\tan B=2x$`), mk('A1', t`$\frac{3x}{1-2x^2}$`)],
      ),
      step(
        t`Oleh sebab $\tan\frac{\pi}{4}=1$, samakan dengan 1 dan bentukkan persamaan kuadratik.`,
        [B(t`2x^2 + 3x - 1 = 0`, eqn('2x^2 + 3x - 1 = 0', ['x']), [t`2x^2 - 3x - 1 = 0`, t`2x^2 + 3x + 1 = 0`]), t``],
        [mk('M1', t`Membentuk persamaan kuadratik`), mk('A1', t`$2x^2 + 3x - 1 = 0$`)],
        { latex: t`\dfrac{3x}{1-2x^2} = 1 \;\Rightarrow\; 2x^2 + 3x - 1 = 0` },
      ),
      step(
        t`Selesaikan kuadratik dan tolak punca yang tidak sah.`,
        [t`x = `, B(t`\dfrac{-3+\sqrt{17}}{4}`, num('(-3+sqrt(17))/4'), [t`\dfrac{-3-\sqrt{17}}{4}`, t`\dfrac{-3+\sqrt{17}}{2}`])],
        [
          mk('M1', t`Selesaikan kuadratik dan semak punca dalam persamaan asal`),
          mk('A1', t`$x=\frac{-3+\sqrt{17}}{4}$ sahaja (tolak punca negatif)`),
        ],
        { latex: t`x = \dfrac{-3 \pm \sqrt{17}}{4};\quad x=\dfrac{-3-\sqrt{17}}{4}\text{ ditolak}` },
      ),
    ],
    final: num('(-3+sqrt(17))/4'),
    finalLatex: t`x = \dfrac{-3+\sqrt{17}}{4}`,
    tip: t`Kedua-dua punca kuadratik mesti disemak dalam persamaan asal — $\arctan$ boleh memberi nilai negatif.`,
  },
];
