import type { QuestionDraft } from '../lib/types';
import { B, eqn, expr, mk, num, set, step, t, tuple } from './helpers';

export const complexQuestions: QuestionDraft[] = [
  {
    id: 'cx-division',
    topic: 'complex',
    title: 'Membahagi nombor kompleks',
    prompt: t`Ungkapkan $\dfrac{5 + 5i}{2 - i}$ dalam bentuk $a + bi$, dengan $a, b \in \mathbb{R}$.`,
    steps: [
      step(
        t`Darabkan pengangka dan penyebut dengan konjugat penyebut. Tulis konjugat bagi $2 - i$.`,
        [t`(2 - i)^* = `, B(t`2 + i`, num('2 + i'), [t`-2 + i`, t`2 - i`])],
        [mk('M1', t`Mendarab pengangka dan penyebut dengan $2 + i$`)],
      ),
      step(
        t`Kembangkan pengangka, guna $i^2 = -1$.`,
        [t`\text{Pengangka: } `, B(t`5 + 15i`, num('5 + 15i'), [t`15 + 15i`, t`10 + 5i`])],
        [mk('A1', t`Pengangka $= 5 + 15i$`)],
        { latex: t`(5 + 5i)(2 + i) = 10 + 5i + 10i + 5i^2 = 5 + 15i` },
      ),
      step(
        t`Kembangkan penyebut.`,
        [t`\text{Penyebut: } `, B(t`5`, num('5'), [t`3`, t`4`])],
        [mk('B1', t`Penyebut $= 5$`)],
        { latex: t`(2 - i)(2 + i) = 4 - i^2 = 5` },
      ),
      step(
        t`Bahagikan setiap bahagian dengan penyebut.`,
        [t`= `, B(t`1 + 3i`, num('1 + 3i'), [t`3 + 3i`, t`1 + 15i`])],
        [mk('A1', t`$1 + 3i$ cao`)],
        { latex: t`\dfrac{5 + 15i}{5} = 1 + 3i` },
      ),
    ],
    final: num('1 + 3i'),
    finalLatex: t`1 + 3i`,
    tip: t`$(a + bi)(a - bi) = a^2 + b^2$ — sentiasa nyata. Itulah sebabnya konjugat menghapuskan $i$ pada penyebut.`,
  },
  {
    id: 'cx-mod-arg',
    topic: 'complex',
    title: 'Modulus dan hujah (Argumen)',
    prompt: t`Diberi $z = -1 + \sqrt{3}\,i$, cari $|z|$ dan $\arg z$, dengan memberi hujah dalam sebutan $\pi$ yang tepat dalam julat $-\pi < \arg z \le \pi$.`,
    steps: [
      step(
        t`Guna $|z| = \sqrt{a^2 + b^2}$.`,
        [t`|z| = `, B(t`2`, num('2'), [t`4`, t`\sqrt{2}`])],
        [mk('B1', t`$|z| = 2$`)],
        { latex: t`|z| = \sqrt{(-1)^2 + \left(\sqrt{3}\right)^2} = \sqrt{4} = 2` },
      ),
      step(
        t`Cari sudut rujukan $\alpha = \tan^{-1}\left|\dfrac{b}{a}\right|$.`,
        [t`\alpha = \tan^{-1}\sqrt{3} = `, B(t`\tfrac{\pi}{3}`, num('pi/3'), [t`\tfrac{\pi}{6}`, t`\tfrac{\pi}{4}`])],
        [mk('M1', t`Guna $\tan^{-1}\left(\frac{\sqrt{3}}{1}\right)$ atau setara`)],
      ),
      step(
        t`$z$ berada di sukuan kedua (bahagian nyata negatif, khayalan positif), jadi $\arg z = \pi - \alpha$.`,
        [t`\arg z = `, B(t`\tfrac{2\pi}{3}`, num('2pi/3'), [t`-\tfrac{\pi}{3}`, t`\tfrac{4\pi}{3}`])],
        [mk('A1', t`$\arg z = \frac{2\pi}{3}$`)],
      ),
      step(
        t`Tulis $z$ dalam bentuk modulus–hujah $r(\cos\theta + i\sin\theta)$.`,
        [
          t`z = `,
          B(t`2\left(\cos\tfrac{2\pi}{3} + i\sin\tfrac{2\pi}{3}\right)`, num('2(cos(2pi/3) + i*sin(2pi/3))'), [
            t`2\left(\cos\tfrac{\pi}{3} + i\sin\tfrac{\pi}{3}\right)`,
            t`4\left(\cos\tfrac{2\pi}{3} + i\sin\tfrac{2\pi}{3}\right)`,
          ]),
        ],
        [mk('B1ft', t`Bentuk modulus–hujah betul, ikut nilai $r$ dan $\theta$ sendiri`)],
      ),
    ],
    final: tuple(['2', '2pi/3'], ['r', 'theta']),
    finalLatex: t`|z| = 2, \quad \arg z = \dfrac{2\pi}{3}`,
    tip: t`Lakar gambar rajah Argand dahulu! Kalkulator hanya bagi sudut sukuan 1 dan 4 — semak sukuan sebenar $z$.`,
  },
  {
    id: 'cx-demoivre',
    topic: 'complex',
    title: 'Teorem De Moivre & Hukum Euler',
    prompt: t`Gunakan teorem De Moivre untuk mencari $(1 + \sqrt{3}\,i)^5$, beri jawapan dalam bentuk $a + bi$.`,
    steps: [
      step(
        t`Cari modulus $r = |1 + \sqrt{3}i|$.`,
        [t`r = `, B(t`2`, num('2'), [t`4`, t`\sqrt{2}`])],
        [mk('B1', t`$r = 2$`)],
        { latex: t`r = \sqrt{1^2 + (\sqrt{3})^2} = \sqrt{4} = 2` },
      ),
      step(
        t`Cari hujah $\theta$ (sukuan pertama).`,
        [t`\theta = `, B(t`\tfrac{\pi}{3}`, num('pi/3'), [t`\tfrac{\pi}{6}`, t`\tfrac{2\pi}{3}`])],
        [mk('B1', t`$\theta = \frac{\pi}{3}$`)],
        { latex: t`\theta = \arctan\!\left(\frac{\sqrt{3}}{1}\right) = \frac{\pi}{3}` },
      ),
      step(
        t`Gunakan teorem De Moivre: $(r(\cos\theta + i\sin\theta))^n = r^n(\cos n\theta + i\sin n\theta)$.`,
        [
          t`(1+\sqrt{3}i)^5 = `,
          B(
            t`2^5\!\left(\cos\tfrac{5\pi}{3} + i\sin\tfrac{5\pi}{3}\right)`,
            num('32(cos(5pi/3) + i*sin(5pi/3))'),
            [
              t`2^5\!\left(\cos\tfrac{5\pi}{15} + i\sin\tfrac{5\pi}{15}\right)`,
              t`5\cdot 2\!\left(\cos\tfrac{5\pi}{3} + i\sin\tfrac{5\pi}{3}\right)`,
            ],
          ),
        ],
        [
          mk('M1', t`Menggunakan teorem De Moivre dengan $n=5$ (modulus dipangkatkan, hujah didarab)`),
          mk('A1', t`$32(\cos\frac{5\pi}{3} + i\sin\frac{5\pi}{3})$ o.e.`),
        ],
      ),
      step(
        t`Nilai $\cos\frac{5\pi}{3}$ dan $\sin\frac{5\pi}{3}$, kemudian ringkaskan.`,
        [t`= `, B(t`16 - 16\sqrt{3}\,i`, num('16 - 16*sqrt(3)*i'), [t`16 + 16\sqrt{3}\,i`, t`-16 + 16\sqrt{3}\,i`])],
        [mk('A1', t`$16 - 16\sqrt{3}i$ cao`)],
        { latex: t`= 32\!\left(\tfrac{1}{2} - \tfrac{\sqrt{3}}{2}i\right) = 16 - 16\sqrt{3}\,i` },
      ),
    ],
    final: num('16 - 16*sqrt(3)*i'),
    finalLatex: t`16 - 16\sqrt{3}\,i`,
    tip: t`Dengan De Moivre: kuasa pada modulus, darab pada hujah. Jangan darab kedua-duanya!`,
  },
  {
    id: 'cx-locus',
    topic: 'complex',
    title: 'Lokus nombor kompleks',
    prompt: t`Nombor kompleks $z = x + iy$ memenuhi $|z - 1| = |z - 3i|$. Cari persamaan Cartes bagi lokus $z$.`,
    steps: [
      step(
        t`Gantikan $z = x + iy$ ke dalam $|z - 1|$.`,
        [t`|z - 1|^2 = `, B(t`(x-1)^2 + y^2`, expr('(x-1)^2 + y^2', ['x', 'y']), [t`(x+1)^2 + y^2`, t`x^2 + (y-1)^2`])],
        [mk('M1', t`Guna $|x+iy - (a+bi)|^2 = (x-a)^2 + (y-b)^2$`)],
      ),
      step(
        t`Gantikan $z = x + iy$ ke dalam $|z - 3i|$.`,
        [t`|z - 3i|^2 = `, B(t`x^2 + (y-3)^2`, expr('x^2 + (y-3)^2', ['x', 'y']), [t`x^2 + (y+3)^2`, t`(x-3)^2 + y^2`])],
        [mk('A1', t`Kedua-dua ungkapan modulus betul`)],
      ),
      step(
        t`Samakan dan kembangkan kedua-dua belah.`,
        [
          t`x^2 - 2x + 1 + y^2 = `,
          B(
            t`x^2 + y^2 - 6y + 9`,
            expr('x^2 + y^2 - 6y + 9', ['x', 'y']),
            [t`x^2 + y^2 + 6y + 9`, t`x^2 - 6x + 9 + y^2`],
          ),
        ],
        [mk('M1', t`Mengembangkan dan menyamakan`)],
        { latex: t`(x-1)^2 + y^2 = x^2 + (y-3)^2` },
      ),
      step(
        t`Ringkaskan kepada persamaan garis lurus.`,
        [B(t`x - 3y + 4 = 0`, eqn('x - 3y + 4 = 0', ['x', 'y']), [t`x + 3y - 4 = 0`, t`3x - y + 4 = 0`]), t``],
        [mk('A1', t`$x - 3y + 4 = 0$ o.e. (contoh $y=\frac{x+4}{3}$)`)],
        { latex: t`-2x + 1 = -6y + 9 \;\Rightarrow\; x - 3y + 4 = 0` },
      ),
    ],
    final: eqn('x - 3y + 4 = 0', ['x', 'y']),
    finalLatex: t`x - 3y + 4 = 0 \qquad \left(y = \dfrac{x+4}{3}\right)`,
    tip: t`Lokus $|z-z_1| = |z-z_2|$ ialah pembahagi dua sama serenjang bagi garis yang menyambungkan $z_1$ dan $z_2$.`,
  },
  {
    id: 'cx-cubic-roots',
    topic: 'complex',
    title: 'Punca persamaan polinomial (konjugat)',
    prompt: t`Diberi $z = 2 + i$ ialah satu punca bagi persamaan $z^3 - 5z^2 + 9z - 5 = 0$. Cari dua punca yang lain.`,
    steps: [
      step(
        t`Punca bukan nyata bagi polinomial berpekali nyata wujud sebagai pasangan konjugat.`,
        [t`\text{Punca kedua: } z = `, B(t`2 - i`, num('2 - i'), [t`-2 + i`, t`-2 - i`])],
        [mk('B1', t`$2 - i$`)],
      ),
      step(
        t`Darabkan $\big(z - (2 + i)\big)\big(z - (2 - i)\big)$ untuk mendapat faktor kuadratik.`,
        [t`\text{Faktor kuadratik: } `, B(t`z^2 - 4z + 5`, expr('z^2 - 4z + 5', ['z']), [t`z^2 + 4z + 5`, t`z^2 - 4z + 3`])],
        [
          mk('M1', t`Guna hasil tambah dan hasil darab punca (atau kembangkan) untuk membentuk faktor kuadratik`),
          mk('A1', t`$z^2 - 4z + 5$`),
        ],
      ),
      step(
        t`Bahagikan kubik dengan faktor kuadratik (atau banding pekali) untuk mendapat faktor linear.`,
        [t`\text{Faktor linear: } `, B(t`z - 1`, eqn('z - 1', ['z']), [t`z + 1`, t`z - 5`])],
        [mk('M1', t`Membahagi atau membanding pekali untuk mencari faktor linear`)],
        { latex: t`z^3 - 5z^2 + 9z - 5 = (z^2 - 4z + 5)(z - 1)` },
      ),
      step(
        t`Nyatakan punca ketiga.`,
        [t`z = `, B(t`1`, num('1'), [t`-1`, t`5`])],
        [mk('A1', t`$z = 1$`)],
      ),
    ],
    final: set(['2 - i', '1']),
    finalLatex: t`z = 2 - i \text{ dan } z = 1`,
    tip: t`Untuk faktor kuadratik dengan punca $\alpha, \beta$: $z^2 - (\alpha+\beta)z + \alpha\beta$. Bagi konjugat, hasil tambah dan hasil darab sentiasa nyata.`,
  },
];
