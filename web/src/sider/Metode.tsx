import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import artikkel from '../../../docs/teori/grunnlagsartikkel.md?raw';
import { overskriftAnker, satsAnker } from '../lib/metodeAnker';
import { useTittel } from '../lib/tittel';
import { useSprak, useT } from '../i18n';

/** Den engelske utgaven lastes bare når den finnes og trengs. */
const engelsk = import.meta.glob<string>('../../../docs/teori/foundation-paper.en.md', { query: '?raw', import: 'default' });

function useArtikkel(sprak: 'nb' | 'en'): { md: string | null; oversatt: boolean } {
  const [en, settEn] = useState<string | null | undefined>(undefined);
  const last = Object.values(engelsk)[0];
  useEffect(() => {
    if (sprak !== 'en' || en !== undefined) return;
    if (!last) return settEn(null);
    last().then(settEn, () => settEn(null));
  }, [sprak, en, last]);
  if (sprak === 'nb') return { md: artikkel, oversatt: true };
  if (en === undefined) return { md: null, oversatt: true };
  return en === null ? { md: artikkel, oversatt: false } : { md: en, oversatt: true };
}

/** Gjør ```latex-blokkene om til display-matematikk og \( … \) om til inline-matematikk. */
export function forbered(md: string): string {
  return md
    .replace(/```latex\n([\s\S]*?)```/g, (_, tex: string) => `$$\n${tex.trim()}\n$$`)
    .replace(/\\\((.+?)\\\)/g, (_, tex: string) => `$${tex.trim()}$`);
}

function tekstAv(barn: ReactNode): string {
  if (typeof barn === 'string' || typeof barn === 'number') return String(barn);
  if (Array.isArray(barn)) return barn.map(tekstAv).join('');
  if (barn && typeof barn === 'object' && 'props' in barn) return tekstAv((barn as { props: { children?: ReactNode } }).props.children);
  return '';
}

/** Overskriftene (nivå 2 og 3) med ankrene. */
export function innholdsliste(md: string): { nivå: number; tekst: string; id: string }[] {
  return [...md.matchAll(/^(##|###) (.+)$/gm)].map((m) => {
    const tekst = m[2]!.replace(/\\_/g, '_').replace(/\\\[/g, '[').replace(/\\\]/g, ']');
    return { nivå: m[1]!.length, tekst, id: overskriftAnker(tekst) };
  });
}

/** Alle ankrene artikkelen får: overskrifter og satser. */
export function alleAnkre(md: string): Set<string> {
  const a = new Set(innholdsliste(md).map((h) => h.id));
  for (const m of md.matchAll(/^\*\*((?:Sats|Proposition|Theorem|Lemma) [A-Z]?\d+)\b/gm)) {
    const id = satsAnker(m[1]!);
    if (id) a.add(id);
  }
  return a;
}

/** Viser en artikkel i markdown med innholdsliste, ankre og matematikk. Brukes av metoden og arbeidsnotatet. */
export function ArtikkelVisning({
  kilde,
  sti,
  lang,
  innholdEtikett,
  topp,
}: {
  kilde: string;
  sti: string;
  lang: string;
  innholdEtikett: string;
  topp?: ReactNode;
}) {
  const o = useT();
  const md = useMemo(() => forbered(kilde), [kilde]);
  const innhold = useMemo(() => innholdsliste(kilde), [kilde]);
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) {
      el.scrollIntoView?.({ block: 'start' });
      el.classList.add('framhevet');
      const t = setTimeout(() => el.classList.remove('framhevet'), 2500);
      return () => clearTimeout(t);
    }
  }, [hash, md]);
  return (
    <div className="metode">
      <nav className="innhold" aria-label={innholdEtikett}>
        <strong>{o.metode.innhold}</strong>
        <ul>
          {innhold.map((h) => (
            <li key={h.id + h.tekst} className={h.nivå === 3 ? 'under' : ''}>
              <Link to={{ pathname: sti, hash: h.id }} replace>
                {h.tekst}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article className="artikkel" lang={lang}>
        {topp}
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            h2: ({ children }) => (
              <h2 id={overskriftAnker(tekstAv(children))} tabIndex={-1}>
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 id={overskriftAnker(tekstAv(children))} tabIndex={-1}>
                {children}
              </h3>
            ),
            p: ({ children }) => {
              const id = satsAnker(tekstAv(children));
              return id ? (
                <p id={id} className="sats" tabIndex={-1}>
                  {children}
                </p>
              ) : (
                <p>{children}</p>
              );
            },
            table: ({ children }) => (
              <div className="rull">
                <table>{children}</table>
              </div>
            ),
            a: ({ href, children }) =>
              href?.startsWith('#') ? (
                <Link to={{ pathname: sti, hash: href.slice(1) }}>{children}</Link>
              ) : !href || !/^(https?:|mailto:)/.test(href) ? (
                <span title={href ? o.metode.kildekode(href) : undefined}>{children}</span>
              ) : (
                <a href={href} target="_blank" rel="noreferrer">
                  {children}
                </a>
              ),
          }}
        >
          {md}
        </ReactMarkdown>
      </article>
    </div>
  );
}

export function Metode() {
  const o = useT();
  const { sprak } = useSprak();
  useTittel(o.metode.tittel);
  const { md: kilde, oversatt } = useArtikkel(sprak);
  if (!kilde)
    return (
      <p className="laster" role="status">
        {o.metode.laster}
      </p>
    );
  return (
    <ArtikkelVisning
      kilde={kilde}
      sti="/metode"
      lang={oversatt ? sprak : 'nb'}
      innholdEtikett={o.metode.innholdEtikett}
      topp={
        <>
          {!oversatt && <p className="advarsel">{o.metode.ikkeOversatt}</p>}
          <p className="arbeidsnotat-lenke">
            <Link to="/arbeidsnotat">{o.metode.arbeidsnotat}</Link>
            <br />
            <span className="dempet">{o.metode.arbeidsnotatTekst}</span>
          </p>
          <p className="arbeidsnotat-lenke">
            <Link to="/grossisttilgang">{o.metode.grossist}</Link>
            <br />
            <span className="dempet">{o.metode.grossistTekst}</span>
          </p>
        </>
      }
    />
  );
}
