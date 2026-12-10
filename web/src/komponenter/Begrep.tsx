import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ORDLISTE, begrep, former, type Begrep } from '../lib/ordliste';
import { useSprak, useT, type Sprak } from '../i18n';
import { Dialog } from './Dialog';
import { useForklar } from './Forklaring';
import { notasjon } from './Notasjon';

/**
 * Begrepene som lenkes automatisk i løpende tekst. Hverdagsord som «andel», «ledd» og «lenke» er
 * ikke med; de ville gjort teksten full av lenker.
 */
const LENKES = new Set([
  'kundemott-hhi',
  'kundemott-entropi',
  'dod-lenke',
  'lukking',
  'delvis-lukking',
  'friksjonsniva',
  'strukturelt-niva',
  'realisert-niva',
  'dekningsgrad',
  'uobservert-rest',
  'tilgangsmatrise',
  'markup-grense',
  'konkurranseform',
  'utenforalternativ',
  'vertikal-binding',
  'lukkingspotensial',
  'utnyttelsesgrad',
  'modellanslag',
  'effektive-veier',
  'ankerlenke',
  'kryssforhold',
  'mettet-delmengde',
  'strukturell-kobling',
  'fusjonssimulering',
  'kompenserende-kostnadsreduksjon',
  'malegrunnlag',
]);

const rx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function monster(sprak: Sprak): { re: RegExp; id: Map<string, string> } {
  const id = new Map<string, string>();
  for (const b of ORDLISTE) if (LENKES.has(b.id)) for (const f of former(b, sprak)) if (!id.has(f.toLowerCase())) id.set(f.toLowerCase(), b.id);
  const alle = [...id.keys()].sort((a, b) => b.length - a.length).map(rx);
  return { re: new RegExp(`(?<![\\p{L}\\p{N}-])(${alle.join('|')})(?![\\p{L}\\p{N}-])`, 'giu'), id };
}
const MONSTRE: Partial<Record<Sprak, ReturnType<typeof monster>>> = {};

/** Et begrep fra ordlisten som knapp: åpner forklaringen i vanlige ord, med vei videre til formelen. */
export function BegrepKnapp({ id, children }: { id: string; children?: ReactNode }) {
  const o = useT();
  const { sprak } = useSprak();
  const forklar = useForklar();
  const [åpen, settÅpen] = useState(false);
  const b: Begrep | undefined = begrep(id);
  if (!b) return <>{children}</>;
  const t = b[sprak];
  return (
    <>
      <button type="button" className="begrep" aria-haspopup="dialog" aria-label={o.begreper.forklar(typeof children === 'string' ? children : t.ord)} onClick={() => settÅpen(true)}>
        {children ?? t.ord}
      </button>
      {åpen && (
        <Dialog tittel={notasjon(t.ord)} onLukk={() => settÅpen(false)}>
          <p>{notasjon(t.tekst)}</p>
          <p className="knapperad">
            {b.forklaring && (
              <button
                type="button"
                className="sekundær"
                onClick={() => {
                  settÅpen(false);
                  // Vent til denne dialogen er borte, så fokus går riktig tilbake når den neste lukkes.
                  setTimeout(() => forklar({ forklaring: b.forklaring! }), 0);
                }}
              >
                {o.begreper.visFormel}
              </button>
            )}
            <Link to={`/begreper?ord=${b.id}`} onClick={() => settÅpen(false)}>
              {o.begreper.tilOrdlisten}
            </Link>
          </p>
        </Dialog>
      )}
    </>
  );
}

/**
 * Løpende tekst der begreper fra ordlisten blir knapper som forklarer dem. Hvert begrep lenkes
 * første gang det står. Matematisk notasjon settes som i notasjon().
 */
export function BegrepTekst({ children }: { children: string }) {
  const { sprak } = useSprak();
  const deler = useMemo(() => {
    const m = (MONSTRE[sprak] ??= monster(sprak));
    const ut: ReactNode[] = [];
    const brukt = new Set<string>();
    let forrige = 0;
    for (const treff of children.matchAll(m.re)) {
      const id = m.id.get(treff[0].toLowerCase());
      const start = treff.index ?? 0;
      if (!id || brukt.has(id)) continue;
      brukt.add(id);
      if (start > forrige) ut.push(<span key={`t${start}`}>{notasjon(children.slice(forrige, start))}</span>);
      ut.push(
        <BegrepKnapp key={start} id={id}>
          {treff[0]}
        </BegrepKnapp>,
      );
      forrige = start + treff[0].length;
    }
    if (forrige === 0) return null;
    if (forrige < children.length) ut.push(<span key="slutt">{notasjon(children.slice(forrige))}</span>);
    return ut;
  }, [children, sprak]);
  return <>{deler ?? notasjon(children)}</>;
}
