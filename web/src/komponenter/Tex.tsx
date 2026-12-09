import { useEffect, useState } from 'react';

type Katex = typeof import('katex');
let katexLøfte: Promise<Katex> | null = null;

function lastKatex(): Promise<Katex> {
  katexLøfte ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => (m as unknown as { default: Katex }).default ?? m);
  return katexLøfte;
}

/** Formel i LaTeX, rendret med KaTeX (lastes først når en formel vises). Viser teksten til KaTeX er klar. */
export function Tex({ latex, tekst, blokk = false }: { latex: string; tekst?: string; blokk?: boolean }) {
  const [html, settHtml] = useState<string | null>(null);
  useEffect(() => {
    let aktiv = true;
    lastKatex()
      .then((k) => {
        if (aktiv) settHtml(k.renderToString(latex, { displayMode: blokk, throwOnError: false, output: 'htmlAndMathml' }));
      })
      .catch(() => {
        /* teksten står */
      });
    return () => {
      aktiv = false;
    };
  }, [latex, blokk]);
  const El = blokk ? 'div' : 'span';
  if (html === null) return <El className="formel-tekst">{tekst ?? latex}</El>;
  return <El className={blokk ? 'formel' : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
