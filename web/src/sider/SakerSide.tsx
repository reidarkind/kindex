import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { hentSakskatalog } from '../lib/saker';
import { FILTRE, SORTERINGER, saktittel, sortering, synligeSaker, type Filter, type Oppforing } from '../lib/sakliste';
import { useLast } from '../lib/bruk';
import { useTittel } from '../lib/tittel';
import { useSprak, useT } from '../i18n';
import {
  BESLUTNINGER,
  BeslutningMerke,
  DOMSYMBOL,
  ETTERTIDSDOMMER,
  EttertidMerke,
  MYNDIGHETSVALG,
  UTVIKLINGER,
  UTVIKLINGSSYMBOL,
  UtfallMerke,
  UtviklingMerke,
  myndighetsvalg,
  type Beslutning,
} from '../komponenter/Saksmerker';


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
  const tittel = (s: Oppforing) => saktittel(s, sprak);
  const navn: Record<Filter, (v: string) => string> = {
    myndighet: (v) => o.saker.myndighet[v] ?? v,
    land: (v) => o.saker.land[v] ?? v,
    utfall: (v) => o.saker.utfall[v] ?? v,
    sakstype: (v) => o.saker.sakstype[v] ?? v,
    utvikling: (v) => o.saker.hvaSkjedde[v] ?? v,
    myndighetenIEttertid: (v) => o.saker.ettertid[v] ?? v,
    kindexIEttertid: (v) => o.saker.ettertid[v] ?? v,
  };
  const snarvei = (k: Filter, v: string, tekst: string) => {
    const aktiv = sp.get(k) === v && FILTRE.every((f) => f === k || !sp.get(f));
    return (
      <Link to={`/saker?${k}=${v}`} aria-current={aktiv ? 'page' : undefined} className={aktiv ? 'aktiv' : undefined}>
        {tekst} ({katalog.status === 'ok' ? katalog.data.saker.filter((s) => s[k] === v).length : 0})
      </Link>
    );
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
  // Søket leses fra feltet (ikke adressen), så listen følger det som skrives uten forsinkelse.
  const medSok = new URLSearchParams(sp);
  if (sok.trim()) medSok.set('sok', sok);
  else medSok.delete('sok');
  const synlige = synligeSaker(alle, medSok, o);
  const aktivtFilter = FILTRE.some((f) => sp.get(f)) || !!sok;
  const filter = medSok.toString();

  return (
    <section className="sakerside">
      <h1>{o.saker.tittel}</h1>
      <p className="ingress">{o.saker.ingress}</p>
      <nav className="snarveier" aria-label={o.saker.snarveier}>
        {snarvei('myndighetenIEttertid', 'bommet', o.saker.snarvei.myndighetBommet)}
        {snarvei('kindexIEttertid', 'bommet', o.saker.snarvei.kindexBommet)}
        <button
          type="button"
          className="lenkeknapp"
          onClick={() => {
            const mål = document.getElementById('matrise-t');
            mål?.scrollIntoView?.({ block: 'start' });
            mål?.focus({ preventScroll: true });
          }}
        >
          {o.saker.tilMatrisen} <span aria-hidden="true">↓</span>
        </button>
      </nav>

      <fieldset className="filter">
        <legend>{o.saker.filter}</legend>
        <label>
          <span>
            {o.saker.sok}{' '}
            <span className="dempet liten">({o.saker.sokHjelp})</span>
          </span>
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
        <label>
          {o.saker.sorter}{' '}
          <select value={sortering(sp)} onChange={(e) => sett('sorter', e.target.value === 'nyest' ? '' : e.target.value)}>
            {SORTERINGER.map((s) => (
              <option key={s} value={s}>
                {o.saker.sortering[s]}
              </option>
            ))}
          </select>
        </label>
        {aktivtFilter && (
          <button type="button" className="sekundær" onClick={() => (settSok(''), settSp(new URLSearchParams(), { replace: true }))}>
            {o.saker.nullstill}
          </button>
        )}
      </fieldset>
      <p className="dempet" role="status">
        {o.saker.antall(synlige.length, alle.length)}
      </p>

      {synlige.length === 0 ? (
        <p className="dempet">
          {o.saker.ingenTreff}{' '}
          <button type="button" className="lenkeknapp" onClick={() => (settSok(''), settSp(new URLSearchParams(), { replace: true }))}>
            {o.saker.nullstill}
          </button>
        </p>
      ) : (
        <div className="rull">
          <table className="tabell saksliste">
            <caption className="skjult">{o.saker.listeTittel}</caption>
            <thead>
              <tr>
                <th scope="col">{o.saker.felt.sak}</th>
                <th scope="col" className="tall">
                  {o.saker.felt.aar}
                </th>
                <th scope="col">{o.saker.felt.utfall}</th>
                <th scope="col">{o.saker.felt.kindex}</th>
                <th scope="col">{o.saker.felt.utvikling}</th>
                <th scope="col">{o.saker.felt.myndighetenIEttertid}</th>
                <th scope="col">{o.saker.felt.kindexIEttertid}</th>
              </tr>
            </thead>
            <tbody>
              {synlige.map((s) => (
                <tr key={s.id}>
                  <th scope="row">
                    <Link to={`/saker/${s.id}`} state={{ filter }}>
                      {tittel(s)}
                    </Link>
                    <div className="dempet liten">
                      {o.saker.myndighet[s.myndighet] ?? s.myndighet} · {o.saker.land[s.land] ?? s.land} · {o.saker.sakstype[s.sakstype]}
                    </div>
                  </th>
                  <td className="tall" data-etikett={o.saker.felt.aar}>
                    {s.aar}
                  </td>
                  <td data-etikett={o.saker.felt.utfall}>
                    <UtfallMerke u={s.utfall} />
                  </td>
                  <td data-etikett={o.saker.felt.kindex}>{s.beslutning ? <BeslutningMerke b={s.beslutning} /> : '–'}</td>
                  <td data-etikett={o.saker.felt.utvikling}>
                    <UtviklingMerke u={s.utvikling} />
                  </td>
                  <td data-etikett={o.saker.felt.myndighetenIEttertid}>
                    <EttertidMerke d={s.myndighetenIEttertid} />
                  </td>
                  <td data-etikett={o.saker.felt.kindexIEttertid}>
                    <EttertidMerke d={s.kindexIEttertid} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Matrise saker={synlige} tittel={tittel} filter={filter} />
    </section>
  );
}

/** Myndighetens valg × Kindex-beslutningen, med hva som skjedde og myndigheten i ettertid som merker på hver sak. */
function Matrise({ saker, tittel, filter }: { saker: Oppforing[]; tittel: (s: Oppforing) => string; filter: string }) {
  const o = useT();
  const m = o.saker.matrise;
  const i = (b: Beslutning) => BESLUTNINGER.indexOf(b);
  return (
    <section className="panel matrise" aria-labelledby="matrise-t">
      <h2 id="matrise-t" tabIndex={-1}>
        {m.tittel}
      </h2>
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
                            <UtviklingMerke u={s.utvikling} kort /> <EttertidMerke d={s.myndighetenIEttertid} hvem="myndigheten" kort />{' '}
                            <Link to={`/saker/${s.id}`} state={{ filter }}>
                              {tittel(s)}
                            </Link>{' '}
                            <span className="dempet liten">{s.aar}</span>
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
        {UTVIKLINGER.map((u) => (
          <span key={u} className={`saksmerke utvikling-${u}`}>
            <span aria-hidden="true">{UTVIKLINGSSYMBOL[u]}</span> {o.saker.hvaSkjedde[u]}
          </span>
        ))}
      </p>
      <p className="tegnforklaring-dom liten">
        <strong>{m.tegnforklaringMyndighet}:</strong>{' '}
        {ETTERTIDSDOMMER.map((d) => (
          <span key={d} className={`saksmerke ettertid-${d}`}>
            <span aria-hidden="true">{DOMSYMBOL[d]}</span> {o.saker.ettertid[d]}
          </span>
        ))}
      </p>
    </section>
  );
}
