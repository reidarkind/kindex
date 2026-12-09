import type { Utfall } from '@kindex/motor/modell';
import { useT } from '../i18n';

export type Beslutning = 'ingen_grunn_til_inngrep' | 'bor_undersokes' | 'grunnlag_for_inngrep';
export type Dom = 'bekymring_bekreftet' | 'delvis_bekreftet' | 'bekymring_avkreftet' | 'uavklart';
export type Myndighetsvalg = 'ingen_inngrep' | 'tiltak' | 'stoppet';

export const BESLUTNINGER: Beslutning[] = ['ingen_grunn_til_inngrep', 'bor_undersokes', 'grunnlag_for_inngrep'];
export const DOMMER: Dom[] = ['bekymring_bekreftet', 'delvis_bekreftet', 'bekymring_avkreftet', 'uavklart'];
export const MYNDIGHETSVALG: Myndighetsvalg[] = ['ingen_inngrep', 'tiltak', 'stoppet'];

/** Myndighetens valg i tre trinn, i samme rekkefølge som Kindex-beslutningene (svakest først). */
export function myndighetsvalg(u: Utfall): Myndighetsvalg {
  if (u === 'godkjent') return 'ingen_inngrep';
  if (u === 'godkjent_med_vilkar' || u === 'oppsplitting_vurdert_ikke_palagt') return 'tiltak';
  return 'stoppet';
}

/** Symbol for ettertidens dom, så merket kan leses uten farge. */
export const DOMSYMBOL: Record<Dom, string> = {
  bekymring_bekreftet: '●',
  delvis_bekreftet: '◐',
  bekymring_avkreftet: '○',
  uavklart: '?',
};

export function BeslutningMerke({ b }: { b: Beslutning }) {
  const o = useT();
  return <span className={`saksmerke beslutning-${b}`}>{o.saker.beslutning[b]}</span>;
}

export function DomMerke({ d, kort = false }: { d: Dom | undefined; kort?: boolean }) {
  const o = useT();
  if (!d) return <span className="dempet">–</span>;
  return (
    <span className={`saksmerke dom-${d}`} title={o.saker.dom[d]}>
      <span aria-hidden="true">{DOMSYMBOL[d]}</span>
      {kort ? <span className="skjult">{o.saker.dom[d]}</span> : <> {o.saker.dom[d]}</>}
    </span>
  );
}

export function UtfallMerke({ u }: { u: Utfall }) {
  const o = useT();
  return <span className={`saksmerke valg-${myndighetsvalg(u)}`}>{o.saker.utfall[u] ?? u}</span>;
}
