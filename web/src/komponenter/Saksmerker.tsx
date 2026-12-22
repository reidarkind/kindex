import type { Ettertidsdom, Utfall, Utvikling } from '@kindex/motor/modell';
import { useT } from '../i18n';

export type Beslutning = 'ingen_grunn_til_inngrep' | 'bor_undersokes' | 'grunnlag_for_inngrep';
export type { Ettertidsdom, Utvikling };
export type Myndighetsvalg = 'ingen_inngrep' | 'tiltak' | 'stoppet' | 'under_behandling';

export const BESLUTNINGER: Beslutning[] = ['ingen_grunn_til_inngrep', 'bor_undersokes', 'grunnlag_for_inngrep'];
export const UTVIKLINGER: Utvikling[] = ['konkurransen_svekket', 'konkurransen_holdt', 'uavklart'];
export const ETTERTIDSDOMMER: Ettertidsdom[] = ['traff', 'delvis', 'bommet', 'uavklart'];
export const MYNDIGHETSVALG: Myndighetsvalg[] = ['ingen_inngrep', 'tiltak', 'stoppet'];

/** Myndighetens valg i tre trinn, i samme rekkefølge som Kindex-beslutningene (svakest først). */
export function myndighetsvalg(u: Utfall): Myndighetsvalg {
  if (u === 'under_behandling') return 'under_behandling';
  if (u === 'godkjent') return 'ingen_inngrep';
  if (u === 'godkjent_med_vilkar' || u === 'oppsplitting_vurdert_ikke_palagt') return 'tiltak';
  return 'stoppet';
}

/** Symbol for hva som skjedde, så merket kan leses uten farge. */
export const UTVIKLINGSSYMBOL: Record<Utvikling, string> = {
  konkurransen_svekket: '▼',
  konkurransen_holdt: '■',
  uavklart: '?',
};

/** Symbol for dommen i ettertid. */
export const DOMSYMBOL: Record<Ettertidsdom, string> = {
  traff: '✓',
  delvis: '◐',
  bommet: '✗',
  uavklart: '?',
};

export function BeslutningMerke({ b }: { b: Beslutning }) {
  const o = useT();
  return <span className={`saksmerke beslutning-${b}`}>{o.saker.beslutning[b]}</span>;
}

/** Hva som skjedde med konkurransen etterpå (sak.etterpa.utvikling). */
export function UtviklingMerke({ u, kort = false }: { u: Utvikling | undefined; kort?: boolean }) {
  const o = useT();
  if (!u) return <span className="dempet">–</span>;
  const navn = o.saker.hvaSkjedde[u];
  return (
    <span className={`saksmerke utvikling-${u}`} title={navn}>
      <span aria-hidden="true">{UTVIKLINGSSYMBOL[u]}</span>
      {kort ? <span className="skjult">{navn}</span> : <> {navn}</>}
    </span>
  );
}

/** Dommen i ettertid over myndigheten eller Kindex (motoren: myndighetenIEttertid, kindexIEttertid). */
export function EttertidMerke({ d, hvem, kort = false }: { d: Ettertidsdom | undefined; hvem?: 'myndigheten' | 'kindex'; kort?: boolean }) {
  const o = useT();
  if (!d) return <span className="dempet">–</span>;
  const navn = o.saker.ettertid[d];
  const tittel = hvem ? `${hvem === 'myndigheten' ? o.saker.felt.myndighetenIEttertid : o.saker.felt.kindexIEttertid}: ${navn}` : navn;
  return (
    <span className={`saksmerke ettertid-${d}`} title={tittel}>
      <span aria-hidden="true">{DOMSYMBOL[d]}</span>
      {kort ? <span className="skjult">{tittel}</span> : <> {navn}</>}
    </span>
  );
}

export function UtfallMerke({ u }: { u: Utfall }) {
  const o = useT();
  return <span className={`saksmerke valg-${myndighetsvalg(u)}`}>{o.saker.utfall[u] ?? u}</span>;
}
