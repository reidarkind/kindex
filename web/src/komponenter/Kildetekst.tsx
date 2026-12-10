import { Fragment, useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import type { Tospraklig } from '@kindex/motor/modell';
import { useSprak, useT } from '../i18n';

const HENVISNING = /\[(K\d+(?:\s*,\s*K\d+)*)\]/g;

/** Id-en til kilden i kildelisten nederst på siden. */
export const kildeAnker = (id: string): string => `kilde-${id}`;

/** Hopper til kilden i kildelisten og flytter fokus dit. HashRouter eier URL-ens #, så vi navigerer ikke. */
function hopp(e: MouseEvent<HTMLAnchorElement>, id: string): void {
  const mål = document.getElementById(kildeAnker(id));
  if (!mål) return;
  e.preventDefault();
  sistFra = e.currentTarget;
  mål.scrollIntoView?.({ block: 'center' });
  mål.focus();
  window.dispatchEvent(new CustomEvent(HOPPET, { detail: id }));
}

const HOPPET = 'kindex:kildehopp';
/** Fotnotelenken leseren sist hoppet fra, så kildelisten kan tilby veien tilbake. */
let sistFra: HTMLElement | null = null;

/**
 * Veien tilbake fra kildelisten: id-en til kilden leseren sist hoppet til, og en funksjon som
 * flytter fokus og visning tilbake til fotnoten i teksten.
 */
export function useKildeTilbake(): { id: string | null; tilbake: () => void } {
  const [id, settId] = useState<string | null>(null);
  useEffect(() => {
    const lytt = (e: Event) => settId((e as CustomEvent<string>).detail);
    window.addEventListener(HOPPET, lytt);
    return () => window.removeEventListener(HOPPET, lytt);
  }, []);
  const tilbake = useCallback(() => {
    settId(null);
    if (!sistFra?.isConnected) return;
    sistFra.scrollIntoView?.({ block: 'center' });
    sistFra.focus();
  }, []);
  return { id, tilbake };
}

/** Lenke til én kilde i kildelisten, f.eks. «K3». */
export function KildeLenke({ id }: { id: string }) {
  const o = useT();
  return (
    <a href={`#${kildeAnker(id)}`} onClick={(e) => hopp(e, id)} aria-label={o.saker.kildeNr(id)}>
      {id}
    </a>
  );
}

/**
 * Tekst med kildehenvisninger på formen [K1] eller [K1, K4]. Hver henvisning blir en fotnotelenke
 * som hopper til kilden i kildelisten. Ukjente id-er vises som tekst.
 */
export function Kildetekst({ tekst, kilder }: { tekst: string; kilder: ReadonlySet<string> }) {
  const deler: ReactNode[] = [];
  let forrige = 0;
  for (const m of tekst.matchAll(HENVISNING)) {
    const start = m.index ?? 0;
    // Mellomrommet foran henvisningen tas bort; fotnoten står inntil ordet.
    deler.push(tekst.slice(forrige, start).replace(/\s+$/, ''));
    const ider = m[1]!.split(',').map((x) => x.trim());
    deler.push(
      <sup key={start} className="fotnote">
        [
        {ider.map((id, i) => (
          <Fragment key={id}>
            {i > 0 && ', '}
            {kilder.has(id) ? <KildeLenke id={id} /> : id}
          </Fragment>
        ))}
        ]
      </sup>,
    );
    forrige = start + m[0].length;
  }
  deler.push(tekst.slice(forrige));
  return <>{deler}</>;
}

/** Velger teksten på valgt språk; mangler den engelske, brukes den norske med merknad. */
export function useTospraklig(): (t: Tospraklig | undefined) => { tekst: string; bareNorsk: boolean } | null {
  const { sprak } = useSprak();
  return (t) => {
    if (!t) return null;
    if (sprak === 'en' && t.en) return { tekst: t.en, bareNorsk: false };
    return { tekst: t.nb, bareNorsk: sprak === 'en' };
  };
}

/** En tospråklig tekst med fotnotelenker, som avsnitt (standard) eller innebygd. */
export function SakTekst({ t, kilder, innebygd = false, className }: { t: Tospraklig | undefined; kilder: ReadonlySet<string>; innebygd?: boolean; className?: string }) {
  const o = useT();
  const velg = useTospraklig();
  const v = velg(t);
  if (!v) return null;
  const innhold = (
    <>
      <span lang={v.bareNorsk ? 'nb' : undefined}>
        <Kildetekst tekst={v.tekst} kilder={kilder} />
      </span>
      {v.bareNorsk && <span className="dempet liten"> ({o.saker.bareNorsk})</span>}
    </>
  );
  return innebygd ? <span className={className}>{innhold}</span> : <p className={className}>{innhold}</p>;
}
