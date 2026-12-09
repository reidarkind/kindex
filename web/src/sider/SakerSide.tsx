import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Sakskatalog } from '@kindex/motor/modell';
import { hentSakskatalog } from '../lib/saker';
import { useLast } from '../lib/bruk';
import { useTittel } from '../lib/tittel';
import { useSprak, useT } from '../i18n';
import {
  BESLUTNINGER,
  BeslutningMerke,
  DOMMER,
  DOMSYMBOL,
  DomMerke,
  MYNDIGHETSVALG,
  UtfallMerke,
  myndighetsvalg,
  type Beslutning,
} from '../komponenter/Saksmerker';

type Oppforing = Sakskatalog['saker'][number];
const FILTRE = ['myndighet', 'land', 'utfall', 'sakstype', 'dom'] as const;
type Filter = (typeof FILTRE)[number];

export function SakerSide() {
  const o = useT();
  const { sprak } = useSprak();
  useTittel(o.saker.tittel);
  const katalog = useLast(hentSakskatalog, []);
  const [sp, settSp] = useSearchParams();
  // Søket holdes lokalt (kontrollert felt) og speiles i adressen.
  const [sok, settSok] = useState(() => sp.get('sok') ?? '');
  const sett = (k: string, v: string) => {
    const ny = new URLSearchParams(sp);
    if (v) ny.set(k, v);
    else ny.delete(k);
    settSp(ny, { replace: true });
  };
  const tittel = (s: Oppforing) => (sprak === 'en' ? (s.tittel.en ?? s.tittel.nb) : s.tittel.nb);
  const navn: Record<Filter, (v: string) => string> = {
    myndighet: (v) => o.saker.myndighet[v] ?? v,
    land: (v) => o.saker.land[v] ?? v,
    utfall: (v) => o.saker.utfall[v] ?? v,
    sakstype: (v) => o.saker.sakstype[v] ?? v,
    dom: (v) => o.saker.dom[v] ?? v,
  };

  if (katalog.status === 'laster')
    return (
      <p className="laster" role="status">
        {o.saker.laster}
      </p>
    );
  if (katalog.status === 'feil')
    return (
      <p className="feil" role="alert">
        {o.saker.feil(katalog.feil)}
      </p>
    );

  const alle = katalog.data.saker;
  const verdier = (f: Filter) => [...new Set(alle.map((s) => s[f]).filter((x): x is NonNullable<typeof x> => !!x))].sort((a, b) => navn[f](a).localeCompare(navn[f](b)));
  const q = sok.trim().toLowerCase();
  const synlige = alle.filter(
    (s) =>
      FILTRE.every((f) => !sp.get(f) || s[f] === sp.get(f)) &&
      (!q || tittel(s).toLowerCase().includes(q)),
  );
  const aktivtFilter = FILTRE.some((f) => sp.get(f)) || !!sok;

  return (
    <section className="sakerside">
      <h1>{o.saker.tittel}</h1>
      <p className="ingress">{o.saker.ingress}</p>

      <fieldset className="filter">
        <legend>{o.saker.filter}</legend>
        <label>
          {o.saker.sok}{' '}
          <input type="search" value={sok} onChange={(e) => (settSok(e.target.value), sett('sok', e.target.value))} />
        </label>
        {FILTRE.map((f) => (
          <label key={f}>
            {o.saker.felt[f]}{' '}
            <select value={sp.get(f) ?? ''} onChange={(e) => sett(f, e.target.value)}>
              <option value="">{o.saker.alle}</option>
              {verdier(f).map((v) => (
                <option key={v} value={v}>
                  {navn[f](v)}
                </option>
              ))}
            </select>
          </label>
        ))}
        {aktivtFilter && (
          <button type="button" className="sekundær" onClick={() => (settSok(''), settSp(new URLSearchParams(), { replace: true }))}>
            {o.saker.nullstill}
          </button>
        )}
      </fieldset>
      <p className="dempet" role="status">
        {o.saker.antall(synlige.length, alle.length)}
      </p>

      <Matrise saker={synlige} tittel={tittel} />

      {synlige.length === 0 ? (
        <p className="dempet">{o.saker.ingenTreff}</p>
      ) : (
        <div className="rull">
          <table className="tabell saksliste">
            <caption className="skjult">{o.saker.tittel}</caption>
            <thead>
              <tr>
                <th scope="col">{o.saker.felt.sak}</th>
                <th scope="col">{o.saker.felt.myndighet}</th>
                <th scope="col" className="tall">
                  {o.saker.felt.aar}
                </th>
                <th scope="col">{o.saker.felt.utfall}</th>
                <th scope="col">{o.saker.felt.kindex}</th>
                <th scope="col">{o.saker.felt.dom}</th>
              </tr>
            </thead>
            <tbody>
              {synlige.map((s) => (
                <tr key={s.id}>
                  <th scope="row">
                    <Link to={`/saker/${s.id}`}>{tittel(s)}</Link>
                    <div className="dempet liten">
                      {o.saker.sakstype[s.sakstype]} · {o.saker.land[s.land] ?? s.land}
                    </div>
                  </th>
                  <td>{o.saker.myndighet[s.myndighet]}</td>
                  <td className="tall">{s.aar}</td>
                  <td>
                    <UtfallMerke u={s.utfall} />
                  </td>
                  <td>{s.beslutning ? <BeslutningMerke b={s.beslutning} /> : '–'}</td>
                  <td>
                    <DomMerke d={s.dom} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Myndighetens valg × Kindex-beslutningen, med ettertidens dom som merke på hver sak. */
function Matrise({ saker, tittel }: { saker: Oppforing[]; tittel: (s: Oppforing) => string }) {
  const o = useT();
  const m = o.saker.matrise;
  const i = (b: Beslutning) => BESLUTNINGER.indexOf(b);
  return (
    <section className="panel matrise" aria-labelledby="matrise-t">
      <h2 id="matrise-t">{m.tittel}</h2>
      <p className="dempet liten">{m.forklaring}</p>
      <div className="rull">
        <table className="tabell matrisetabell">
          <caption className="skjult">{m.tittel}</caption>
          <thead>
            <tr>
              <th scope="col">
                {m.rad} \ {m.kolonne}
              </th>
              {BESLUTNINGER.map((b) => (
                <th key={b} scope="col">
                  {o.saker.beslutning[b]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MYNDIGHETSVALG.map((v, r) => (
              <tr key={v}>
                <th scope="row">{o.saker.valg[v]}</th>
                {BESLUTNINGER.map((b) => {
                  const her = saker.filter((s) => myndighetsvalg(s.utfall) === v && s.beslutning === b);
                  const plass = i(b) === r ? 'diagonal' : i(b) > r ? 'over' : 'under';
                  return (
                    <td key={b} className={`matrisecelle ${plass}`}>
                      <ul>
                        {her.map((s) => (
                          <li key={s.id}>
                            <DomMerke d={s.dom} kort /> <Link to={`/saker/${s.id}`}>{tittel(s)}</Link> <span className="dempet liten">{s.aar}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tegnforklaring-dom liten">
        <strong>{m.tegnforklaring}:</strong>{' '}
        {DOMMER.map((d) => (
          <span key={d} className={`saksmerke dom-${d}`}>
            <span aria-hidden="true">{DOMSYMBOL[d]}</span> {o.saker.dom[d]}
          </span>
        ))}
      </p>
    </section>
  );
}
