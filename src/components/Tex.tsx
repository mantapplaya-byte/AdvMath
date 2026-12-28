import katex from 'katex';
import { memo, useMemo } from 'react';

interface TexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

/** Renders a LaTeX string with KaTeX. */
export const Tex = memo(function Tex({ tex, display = false, className }: TexProps) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: display, strict: 'ignore' }),
    [tex, display],
  );
  if (display) return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});

interface Segment {
  math: boolean;
  display: boolean;
  value: string;
}

function splitMath(text: string): Segment[] {
  const out: Segment[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ math: false, display: false, value: text.slice(last, m.index) });
    out.push({ math: true, display: m[1] !== undefined, value: m[1] ?? m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ math: false, display: false, value: text.slice(last) });
  return out;
}

/** Text with inline $...$ and display $$...$$ maths. */
export const RichText = memo(function RichText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => splitMath(text), [text]);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.math ? <Tex key={i} tex={p.value} display={p.display} /> : <span key={i}>{p.value}</span>,
      )}
    </span>
  );
});
