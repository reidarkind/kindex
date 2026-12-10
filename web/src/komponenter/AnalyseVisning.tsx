import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { REST_ID } from '@kindex/motor/typer';
import type { Analyse, Kjede, LeddAnalyse, LeddparAnalyse, MarkupResultat, Tall as TallT } from '@kindex/motor';
import { Tall } from './Tall';
import { Merkelapp, NedreGrense } from './Merkelapp';
import { fmt, heltall, midt, prosent } from '../lib/format';
import { useT, type Ordbok } from '../i18n';
import { BegrepKnapp, BegrepTekst } from './Begrep';
import { notasjon } from './Notasjon';

const HHI = { skala: 10000, desimaler: 0 } as const;
const NATS = { desimaler: 3 } as const;
const PROSENT = { skala: 100, desimaler: 0, suffiks: ' %' } as const;

function navnSlag(kjede: Kjede, t: number, rest: string): (id: string) => string {
  const m = new Map(kjede.ledd[t]?.aktorer.map((a) => [a.id, a.navn]));
  return (id) => (id === REST_ID ? rest : (m.get(id) ?? id));
}

function Seksjon({ tittel, id, children, åpen = true }: { tittel: ReactNode; id?: string; children: ReactNode; åpen?: boolean }) {
  return (
    <details className="seksjon" open={åpen} id={id}>
      <summary>
        <h2>{tittel}</h2>
      </summary>
      {children}
    </details>
  );
}

function Nokkeltall({ navn, tall, visning, under, kontekst }: { navn: ReactNode; tall: TallT | null; visning?: object; under?: ReactNode; kontekst?: string }) {
  return (
    <div>
      <div className="navn">{navn}</div>
      <div className="verdi">
        <Tall tall={tall} kontekst={kontekst} {...visning} />
      </div>
      {under && <div className="nokkel-under">{under}</div>}
    </div>
  );
}

/** Meldinger fra motoren. Feil stopper tall. */
export function Meldinger({ analyse }: { analyse: Analyse }) {
  const o = useT();
  return (
    <>
      {analyse.feil.length > 0 && (
        <div className="feil" role="alert">
          <strong>{o.analyse.stoppet}</strong>
          <ul>
            {analyse.feil.map((f, i) => (
              <li key={i}>
                {notasjon(f.tekst)} <span className="dempet">({f.kode})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {analyse.varsler.length > 0 && (
        <details className="advarsel">
          <summary>
            {o.analyse.varsler(analyse.varsler.length)}
          </summary>
          <ul>
            {analyse.varsler.map((v, i) => (
              <li key={i}>{notasjon(v.tekst)}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

/** Nøkkeltallene: K, e^K og h_t per ledd. h_t vises alltid, fordi K alene kan skjule en flaskehals. */
export function Nokkeltallrad({ analyse }: { analyse: Analyse }) {
  const o = useT();
  const ht = analyse.ledd.map((l) => midt(l.h));
  const gyldige = ht.filter((x): x is number => x !== null);
  const minst = gyldige.length > 1 ? Math.min(...gyldige) : null;
  return (
    <>
      <div className="nokkeltall">
        <Nokkeltall navn={o.analyse.K} tall={analyse.kjedemal.K} visning={NATS} under={analyse.niva === 'friksjon' ? <BegrepKnapp id="friksjonsniva">{o.analyse.friksjonsniva}</BegrepKnapp> : <BegrepKnapp id="strukturelt-niva">{o.analyse.strukturelt}</BegrepKnapp>} />
        <Nokkeltall navn={notasjon(o.analyse.eK)} tall={analyse.kjedemal.eK} visning={{ desimaler: 2 }} />
        {analyse.ledd.map((l, t) => (
          <Nokkeltall
            key={l.id}
            navn={
              <>
                h<sub>{t + 1}</sub> · {l.navn}
              </>
            }
            tall={l.h}
            visning={NATS}
            kontekst={l.navn}
            under={
              <>
                {notasjon(o.analyse.effektiveLeverandorer(fmt(ht[t] === null ? null : Math.exp(ht[t]!), 2)))}
                {minst !== null && ht[t] === minst && (
                  <>
                    {' '}
                    <span className="flaskehals">{notasjon(o.analyse.flaskehals.replace(/^[\s·]+/, ''))}</span>
                  </>
                )}
              </>
            }
          />
        ))}
      </div>
      <p className="dempet">{notasjon(o.analyse.ht)}</p>
    </>
  );
}

/**
 * Nøkkeltallene i vanlige ord: antall effektive veier (e^K) og det trangeste leddet (laveste h_t).
 * Bare en omskriving av tallene under; ingen nye størrelser.
 */
export function KortFortalt({ analyse }: { analyse: Analyse }) {
  const o = useT();
  const eK = analyse.kjedemal.eK;
  const veier = midt(eK);
  if (veier === null) return null;
  const ht = analyse.ledd.map((l) => midt(l.h));
  const gyldige = ht.filter((x): x is number => x !== null);
  const minst = gyldige.length > 1 ? Math.min(...gyldige) : null;
  const trangest = minst === null ? -1 : ht.indexOf(minst);
  const omLag = (t: TallT | null | undefined) => !!t && t.verdi.lav !== t.verdi.hoy;
  return (
    <section className="panel kort-fortalt" aria-labelledby="kort-fortalt-t">
      <h2 id="kort-fortalt-t">{o.analyse.kortFortalt}</h2>
      <p>
        <BegrepTekst>{o.analyse.kortVeier(fmt(veier, 1), omLag(eK))}</BegrepTekst>
      </p>
      {trangest >= 0 && <p>{o.analyse.kortFlaskehals(analyse.ledd[trangest]!.navn, fmt(Math.exp(minst!), 1), omLag(analyse.ledd[trangest]!.h))}</p>}
      <p className="dempet liten">{o.analyse.kortKlikk}</p>
    </section>
  );
}

export function TreNivaer({ analyse }: { analyse: Analyse }) {
  const o = useT();
  const n = analyse.nivaer;
  if (!n.friksjon && !n.realisert) return null;
  return (
    <section aria-labelledby="nivaer-t">
      <h2 id="nivaer-t">{o.analyse.treNivaer}</h2>
      <div className="nokkeltall tre">
        <Nokkeltall navn={o.analyse.nivStruk} tall={n.strukturelt} visning={NATS} />
        <Nokkeltall navn={o.analyse.nivFrik} tall={n.friksjon} visning={NATS} under={n.friksjon ? undefined : o.analyse.kunneIkke} />
        <Nokkeltall navn={o.analyse.nivReal} tall={n.realisert} visning={NATS} />
      </div>
      <p className="dempet">{o.analyse.nivaerMerknad}</p>
    </section>
  );
}

function Maltabell({ l, siste }: { l: LeddAnalyse; siste: boolean }) {
  const o = useT();
  const m = o.analyse.mal;
  const rader: [ReactNode, TallT | null, object][] = [
    [m.H, l.H, NATS],
    [m.eH, l.effektiveAktorer, { desimaler: 2 }],
    [m.HHI, l.HHI, HHI],
    [m.eHHI, l.effektiveAktorerHHI, { desimaler: 2 }],
    [m.h, l.h, NATS],
    [m.eMinusH, l.eMinusH, { desimaler: 3 }],
    ...(siste ? [] : [[m.I, l.I, NATS] as [ReactNode, TallT | null, object]]),
    [siste ? m.hhiKundeSiste : m.hhiKunde, l.hhiKunde, HHI],
  ];
  return (
    <table className="tabell smal">
      <caption className="skjult">{o.analyse.malFor(l.navn)}</caption>
      <thead>
        <tr>
          <th scope="col">{o.analyse.malKol}</th>
          <th scope="col" className="tall">
            {o.analyse.verdi}
          </th>
          <th scope="col">{o.analyse.tallklasse}</th>
        </tr>
      </thead>
      <tbody>
        {rader
          .map(([n, t, v], i) => (
            <tr key={i}>
              <th scope="row">{typeof n === 'string' ? <BegrepTekst>{n}</BegrepTekst> : n}</th>
              <td className="tall">
                <Tall tall={t} kontekst={l.navn} {...v} />
              </td>
              <td>{t && <Merkelapp klasse={t.klasse} />}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

function parameterTekst(m: MarkupResultat, o: Ordbok): string {
  if (!m.parameter) return o.analyse.ingenAlfa;
  const type = m.parameter.type ?? (m.form === 'cournot' ? 'epsilon' : m.form === 'logit' ? 'alpha' : 'sigma');
  const sym = type === 'epsilon' ? 'ε' : type === 'alpha' ? 'α' : 'σ';
  const p = m.parameter;
  const s = p.min === p.max ? fmt(p.min, 3).replace(/,?0+$/, '') : `${fmt(p.min, 3).replace(/,?0+$/, '')}–${fmt(p.max, 3).replace(/,?0+$/, '')}`;
  return `${sym} ${s}${p.sentral !== undefined ? ` (${o.analyse.sentralt} ${fmt(p.sentral, 3).replace(/,?0+$/, '')})` : ''}`;
}

export function Markuptabell({ l }: { l: LeddAnalyse }) {
  const o = useT();
  if (!l.markup.length) return null;
  return (
    <>
      <h4>
        {o.analyse.markupTittel} <NedreGrense />
      </h4>
      <div className="rull">
        <table className="tabell">
          <caption className="skjult">{o.analyse.markupFor(l.navn)}</caption>
          <thead>
            <tr>
              <th scope="col">{o.analyse.form}</th>
              <th scope="col">{o.analyse.parameter}</th>
              <th scope="col">{o.analyse.enhet}</th>
              <th scope="col" className="tall">
                {o.analyse.fraHHI}
              </th>
              <th scope="col" className="tall">
                {notasjon(o.analyse.fraEntropi)}
              </th>
            </tr>
          </thead>
          <tbody>
            {l.markup.map((m) => (
              <tr key={m.form}>
                <th scope="row">{o.form[m.form]}</th>
                <td>
                  {parameterTekst(m, o)}
                  <div className="dempet liten">{m.parameterKilde === 'standard' ? `${o.analyse.standardspenn} ${m.standardKilde ?? ''}` : o.analyse.fraLeddet}</div>
                  {m.utenforandel && (m.utenforandel.max > 0 || m.utenforandel.min > 0) && (
                    <div className="dempet liten">
                      S₀ {prosent(m.utenforandel.min, 0)}–{prosent(m.utenforandel.max, 0)}
                    </div>
                  )}
                </td>
                <td>{m.enhet === 'lerner' ? o.analyse.lerner : 'α·(p − c)'}</td>
                <td className="tall">
                  <Tall tall={m.grenseHHI} kontekst={`${l.navn}, ${o.form[m.form]}`} desimaler={3} />
                  {m.grenseHHIKroner && (
                    <div className="liten">
                      <Tall tall={m.grenseHHIKroner} kontekst={`${l.navn}, ${o.analyse.kronerPerEnhet}`} desimaler={2} suffiks={o.analyse.kr} />
                    </div>
                  )}
                </td>
                <td className="tall">
                  <Tall tall={m.grenseEntropi} kontekst={`${l.navn}, ${o.form[m.form]}`} desimaler={3} />
                  {m.grenseEntropiKroner && (
                    <div className="liten">
                      <Tall tall={m.grenseEntropiKroner} kontekst={`${l.navn}, ${o.analyse.kronerPerEnhet}`} desimaler={2} suffiks={o.analyse.kr} />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="dempet liten">
        <BegrepTekst>{o.analyse.markupMerknad}</BegrepTekst>
      </p>
    </>
  );
}

function Terskeltabell({ l }: { l: LeddAnalyse }) {
  const o = useT();
  if (!l.terskler.length) return null;
  return (
    <>
      <h4>{notasjon(o.analyse.terskelTittel)}</h4>
      <div className="rull">
        <table className="tabell">
          <caption className="skjult">{o.analyse.terskelFor(l.navn)}</caption>
          <thead>
            <tr>
              <th scope="col">{o.analyse.terskelsett}</th>
              <th scope="col">{o.analyse.niva}</th>
              <th scope="col">{notasjon(o.analyse.hMot)}</th>
            </tr>
          </thead>
          <tbody>
            {l.terskler.map((v) => (
              <tr key={v.sett}>
                <th scope="row">
                  {v.navn}
                  {v.merknad && <div className="dempet liten">{notasjon(v.merknad)}</div>}
                </th>
                <td>
                  {v.sikker ? v.bandLav : `${v.bandLav} ${o.felles.til} ${v.bandHoy}`}
                  {!v.sikker && <div className="dempet liten">{o.analyse.usikkert}</div>}
                </td>
                <td>
                  <ul className="flaggliste">
                    {v.entropiflagg.map((f) => (
                      <li key={f.hhi}>
                        HHI {heltall(f.hhi)} (h* = {fmt(f.hStjerne, 3)}):{' '}
                        {f.hUnder === 'ja' ? <strong>{notasjon(o.analyse.hUnder)}</strong> : f.hUnder === 'nei' ? notasjon(o.analyse.hOver) : o.analyse.usikker}
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="dempet liten">
        <BegrepTekst>{o.analyse.terskelMerknad}</BegrepTekst> <Link to="/grenseverdier">{o.analyse.velgTerskelsett}</Link>
      </p>
    </>
  );
}

function Aktortabell({ l, siste, forste }: { l: LeddAnalyse; siste: boolean; forste: boolean }) {
  const o = useT();
  const [alle, settAlle] = useState(false);
  const sortert = [...l.aktorer].sort((a, b) => b.andel - a.andel);
  const vis = alle ? sortert : sortert.slice(0, 12);
  return (
    <>
      <h4>{o.analyse.aktorTittel}</h4>
      <div className="rull">
        <table className="tabell">
          <caption className="skjult">{o.analyse.aktorerPa(l.navn)}</caption>
          <thead>
            <tr>
              <th scope="col">{o.felles.aktor}</th>
              <th scope="col" className="tall">
                {o.felles.andel}
              </th>
              <th scope="col" className="tall">
                {o.analyse.lambda}
              </th>
              <th scope="col" className="tall">
                {o.analyse.tilgangstap}
              </th>
              {!siste && (
                <th scope="col" className="tall">
                  {o.analyse.utnNed}
                </th>
              )}
              {!forste && (
                <th scope="col" className="tall">
                  {o.analyse.utnOpp}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {vis.map((a) => (
              <tr key={a.id}>
                <th scope="row">{a.navn}</th>
                <td className="tall">{prosent(a.andel)}</td>
                <td className="tall">
                  <Tall tall={a.lukkingspotensial} kontekst={a.navn} desimaler={3} />
                </td>
                <td className="tall">
                  <Tall tall={a.maksTilgangstap} kontekst={a.navn} desimaler={3} />
                </td>
                {!siste && (
                  <td className="tall">
                    <Tall tall={a.utnyttelseNed} kontekst={a.navn} {...PROSENT} />
                  </td>
                )}
                {!forste && (
                  <td className="tall">
                    <Tall tall={a.utnyttelseOpp} kontekst={a.navn} {...PROSENT} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sortert.length > 12 && (
        <button type="button" className="lenkeknapp" onClick={() => settAlle((x) => !x)}>
          {alle ? o.analyse.vis12 : o.analyse.visAlleAktorer(sortert.length)}
        </button>
      )}
    </>
  );
}

export function LeddDetaljer({ kjede, analyse }: { kjede: Kjede; analyse: Analyse }) {
  const o = useT();
  return (
    <>
      {analyse.ledd.map((l, t) => {
        const ledd = kjede.ledd[t];
        const siste = t === analyse.ledd.length - 1;
        return (
          <section key={l.id} className="panel" aria-labelledby={`ledd-${t}`}>
            <h3 id={`ledd-${t}`}>{o.felles.leddNr(t + 1, l.navn)}</h3>
            <p className="dempet">
              {ledd?.marked && <>{ledd.marked}. </>}
              {o.analyse.leddInfo.form}: {o.form[l.konkurranseform]}. {o.analyse.leddInfo.dekning} {prosent(l.dekningsgrad)}
              {l.dekningsgrad < 1 - 1e-9 && (
                <>
                  {' '}
                  ({o.analyse.leddInfo.rest}: {o.restantakelse[l.restantakelse]?.toLowerCase()})
                </>
              )}
              . {o.analyse.leddInfo.malegrunnlag}: {ledd ? (o.malegrunnlag[ledd.malegrunnlag] ?? ledd.malegrunnlag).toLowerCase() : '–'}
              {ledd && ledd.malegrunnlag !== 'volum' && o.analyse.leddInfo.volumForutsetning}.
            </p>
            <div className="to-kolonner to-like">
              <Maltabell l={l} siste={siste} />
              <div>
                <Terskeltabell l={l} />
              </div>
            </div>
            <Markuptabell l={l} />
            <Aktortabell l={l} siste={siste} forste={t === 0} />
            {ledd?.kilde && <Kildelinje kilde={ledd.kilde} />}
          </section>
        );
      })}
    </>
  );
}

function Kildelinje({ kilde }: { kilde: NonNullable<Kjede['kilder']>[number] }) {
  const o = useT();
  return (
    <p className="dempet liten">
      {o.felles.kilde}:{' '}
      {kilde.url ? (
        <a href={kilde.url} target="_blank" rel="noreferrer">
          {kilde.tekst}
        </a>
      ) : (
        kilde.tekst
      )}
      {kilde.dato && <> ({kilde.dato})</>}
      {kilde.merknad && <>. {kilde.merknad}</>}
    </p>
  );
}

function Portefolje({ tittel, liste, navn }: { tittel: string; liste: LeddparAnalyse['perKunde']; navn: (id: string) => string }) {
  const o = useT();
  const [alle, settAlle] = useState(false);
  if (!liste.length) return null;
  const sortert = [...liste].sort((a, b) => (midt(b.hhi) ?? 0) - (midt(a.hhi) ?? 0));
  const vis = alle ? sortert : sortert.slice(0, 8);
  return (
    <div>
      <h5>{tittel}</h5>
      <table className="tabell smal">
        <thead>
          <tr>
            <th scope="col">{o.felles.aktor}</th>
            <th scope="col" className="tall">
              {o.felles.andel}
            </th>
            <th scope="col" className="tall">
              {o.analyse.hhiPkt}
            </th>
          </tr>
        </thead>
        <tbody>
          {vis.map((p) => (
            <tr key={p.id}>
              <th scope="row">{navn(p.id)}</th>
              <td className="tall">{prosent(p.andel)}</td>
              <td className="tall">
                <Tall tall={p.hhi} kontekst={navn(p.id)} {...HHI} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {sortert.length > 8 && (
        <button type="button" className="lenkeknapp" onClick={() => settAlle((x) => !x)}>
          {alle ? o.felles.visFaerre : o.felles.visAlle(sortert.length)}
        </button>
      )}
    </div>
  );
}

export function LeddparDetaljer({ kjede, analyse }: { kjede: Kjede; analyse: Analyse }) {
  const o = useT();
  if (!analyse.leddpar.length) return null;
  return (
    <>
      {analyse.leddpar.map((p) => {
        const t = p.t;
        const selger = navnSlag(kjede, t, o.felles.uobservertRest);
        const kjoper = navnSlag(kjede, t + 1, o.felles.uobservertRest);
        const tittel = `${kjede.ledd[t]?.navn ?? p.fra} → ${kjede.ledd[t + 1]?.navn ?? p.til}`;
        const ikkeÅpne = kjede.leddpar[t]?.tilgang.filter((x) => x.verdi < 1 || x.type) ?? [];
        return (
          <section key={t} className="panel" aria-labelledby={`par-${t}`}>
            <h3 id={`par-${t}`}>{tittel}</h3>
            {p.status === 'feil' ? (
              <div className="feil" role="alert">
                {o.analyse.leddparFeil(p.feil?.tekst ?? o.analyse.ukjentFeil)}
              </div>
            ) : (
              <>
                {p.hemmet && (
                  <p className="advarsel">
                    <BegrepTekst>{o.analyse.hemmet}</BegrepTekst>
                  </p>
                )}
                <table className="tabell smal">
                  <caption className="skjult">{o.analyse.malFor(tittel)}</caption>
                  <tbody>
                    <tr>
                      <th scope="row">{notasjon(o.analyse.par.I)}</th>
                      <td className="tall">
                        <Tall tall={p.I} kontekst={tittel} {...NATS} />
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">{notasjon(o.analyse.par.g)}</th>
                      <td className="tall">
                        <Tall tall={p.g} kontekst={tittel} {...NATS} />
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">
                        <BegrepTekst>{o.analyse.par.hhiKunde}</BegrepTekst>
                      </th>
                      <td className="tall">
                        <Tall tall={p.hhiKunde} kontekst={tittel} {...HHI} />
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">{o.analyse.par.hhiKjoper}</th>
                      <td className="tall">
                        <Tall tall={p.hhiKjoper} kontekst={tittel} {...HHI} />
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">{o.analyse.par.intern}</th>
                      <td className="tall">
                        <Tall tall={p.internvolum} kontekst={tittel} {...PROSENT} desimaler={1} />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
            <h4>{o.analyse.tilgang}</h4>
            {kjede.leddpar[t]?.tilgangUkjent && <p className="dempet">{notasjon(o.analyse.tilgangUkjent)}</p>}
            {ikkeÅpne.length === 0 ? (
              <p className="dempet">{o.analyse.alleApne}</p>
            ) : (
              <LenkeListe lenker={ikkeÅpne} selger={selger} kjoper={kjoper} />
            )}
            {p.status === 'ok' && (
              <>
                <h4>
                  <BegrepKnapp id="dod-lenke">{o.analyse.dodeTittel}</BegrepKnapp>
                </h4>
                {p.dodeLenker.length === 0 ? (
                  <p className="dempet">{o.analyse.ingenDode}</p>
                ) : (
                  <div className="rull">
                    <table className="tabell">
                      <thead>
                        <tr>
                          <th scope="col">{o.analyse.lenke}</th>
                          <th scope="col">{o.analyse.begrunnelse}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.dodeLenker.map((d) => (
                          <tr key={`${d.fra}-${d.til}`}>
                            <th scope="row">
                              {selger(d.fra)} → {kjoper(d.til)}
                            </th>
                            <td>
                              {o.analyse.dodBegrunnelse(d.R.map(selger).join(', '), d.C.map(kjoper).join(', '), prosent(d.sumR), prosent(d.sumC))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <h4>{o.analyse.avhengighet}</h4>
                {p.gjensidigLast.length > 0 ? (
                  <div className="rull">
                    <table className="tabell">
                      <thead>
                        <tr>
                          <th scope="col">{notasjon(o.analyse.lasKol)}</th>
                          <th scope="col" className="tall">
                            {notasjon('s_i')}
                          </th>
                          <th scope="col" className="tall">
                            {notasjon('c_j')}
                          </th>
                          <th scope="col" className="tall">
                            {o.analyse.sum}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.gjensidigLast.map((g) => (
                          <tr key={`${g.fra}-${g.til}`}>
                            <th scope="row">
                              {selger(g.fra)} → {kjoper(g.til)}
                            </th>
                            <td className="tall">{prosent(g.andelFra)}</td>
                            <td className="tall">{prosent(g.andelTil)}</td>
                            <td className="tall">{prosent(g.sum)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="dempet">{notasjon(o.analyse.ingenLas)}</p>
                )}
                <div className="to-kolonner">
                  <Portefolje tittel={o.analyse.perKunde} liste={p.perKunde} navn={kjoper} />
                  <Portefolje tittel={o.analyse.perLeverandor} liste={p.perLeverandor} navn={selger} />
                </div>
                {p.friksjon && (
                  <>
                    <h4>{o.analyse.friksjonTittel}</h4>
                    <p>
                      Status: {o.analyse.friksjonStatus[p.friksjon.status]}
                      {p.friksjon.arsak && <> ({p.friksjon.arsak})</>}. {o.analyse.friksjonTekst(p.friksjon.ankre, p.friksjon.ubrukteLenker)}
                    </p>
                    {p.friksjon.status === 'delvis_identifisert' && <p>{o.analyse.friksjonKomponenter(p.friksjon.komponenter.length)}</p>}
                    {p.friksjon.A.length > 0 && <FriksjonListe friksjon={p.friksjon} selger={selger} kjoper={kjoper} />}
                    {p.friksjon.varsler.length > 0 && (
                      <ul className="dempet">
                        {p.friksjon.varsler.map((v, i) => (
                          <li key={i}>{v}</li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
                {p.realisert && (
                  <p>
                    {o.analyse.realisert}: h = <Tall tall={p.realisert.h} kontekst={tittel} {...NATS} />, I = <Tall tall={p.realisert.I} kontekst={tittel} {...NATS} />, g ={' '}
                    <Tall tall={p.realisert.g} kontekst={tittel} {...NATS} />.
                  </p>
                )}
              </>
            )}
          </section>
        );
      })}
    </>
  );
}

function FriksjonListe({ friksjon, selger, kjoper }: { friksjon: NonNullable<LeddparAnalyse['friksjon']>; selger: (id: string) => string; kjoper: (id: string) => string }) {
  const o = useT();
  const [alle, settAlle] = useState(false);
  const lenker = friksjon.A;
  const vis = alle ? lenker : lenker.slice(0, 15);
  // Uten ankre er ingen lenke identifisert, og verdiene er bare løftet normert med største løft.
  const uskalert = friksjon.status === 'ikke_identifisert';
  return (
    <>
      <div className="rull">
        <table className="tabell">
          <thead>
            <tr>
              <th scope="col">{o.analyse.fra}</th>
              <th scope="col">{o.analyse.tilKol}</th>
              <th scope="col" className="tall">
                {uskalert ? o.analyse.friksjonAUskalert : o.analyse.friksjonA}
              </th>
            </tr>
          </thead>
          <tbody>
            {vis.map((l) => (
              <tr key={`${l.fra}-${l.til}`}>
                <td>{selger(l.fra)}</td>
                <td>{kjoper(l.til)}</td>
                <td className="tall">{l.identifisert || uskalert ? fmt(l.verdi, 3) : <span className="dempet">{o.analyse.ikkeIdentifisert}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lenker.length > 15 && (
        <button type="button" className="lenkeknapp" onClick={() => settAlle((x) => !x)}>
          {alle ? o.felles.visFaerre : o.analyse.visAlleLenker(lenker.length)}
        </button>
      )}
    </>
  );
}

function LenkeListe({ lenker, selger, kjoper }: { lenker: NonNullable<Kjede['leddpar'][number]['tilgang']>; selger: (id: string) => string; kjoper: (id: string) => string }) {
  const o = useT();
  const [alle, settAlle] = useState(false);
  const vis = alle ? lenker : lenker.slice(0, 15);
  return (
    <>
      <div className="rull">
        <table className="tabell">
          <thead>
            <tr>
              <th scope="col">{o.analyse.fra}</th>
              <th scope="col">{o.analyse.tilKol}</th>
              <th scope="col">{o.analyse.tilgang}</th>
              <th scope="col">{o.analyse.grunn}</th>
            </tr>
          </thead>
          <tbody>
            {vis.map((l) => (
              <tr key={`${l.fra}-${l.til}`}>
                <td>{selger(l.fra)}</td>
                <td>{kjoper(l.til)}</td>
                <td>
                  <span className={`tilgang-merke ${l.verdi === 0 ? 'stengt' : l.verdi < 1 ? 'hemmet' : 'apen'}`}>
                    {l.verdi === 0 ? o.analyse.stengt : l.verdi < 1 ? o.analyse.hemmetVerdi(fmt(l.verdi, 2)) : o.analyse.apen}
                  </span>
                </td>
                <td>
                  {l.type ? o.tilgangstype[l.type] : '–'}
                  {l.kilde && <div className="dempet liten">{l.kilde.tekst}</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {lenker.length > 15 && (
        <button type="button" className="lenkeknapp" onClick={() => settAlle((x) => !x)}>
          {alle ? o.felles.visFaerre : o.analyse.visAlleLenker(lenker.length)}
        </button>
      )}
    </>
  );
}

export function Kjedemarkup({ analyse }: { analyse: Analyse }) {
  const o = useT();
  const c = analyse.kjedemal.cournot;
  if (!c) return null;
  return (
    <section aria-labelledby="kjedemarkup-t">
      <h2 id="kjedemarkup-t">
        {o.analyse.kjedemarkup} <NedreGrense />
      </h2>
      <div className="nokkeltall">
        <Nokkeltall navn={o.analyse.sumLerner} tall={c.sumLerner} visning={{ desimaler: 3 }} />
        <Nokkeltall navn={o.analyse.entropigrense} tall={c.entropigrense} visning={{ desimaler: 3 }} />
        <Nokkeltall navn={o.analyse.kGrense} tall={c.kGrense} visning={{ desimaler: 3 }} />
      </div>
    </section>
  );
}

export function Kilder({ kjede }: { kjede: Kjede }) {
  const o = useT();
  return (
    <>
      {o.analyse.kildenotat && <p className="advarsel liten">{o.analyse.kildenotat}</p>}
      <h3>{o.analyse.dekningTittel}</h3>
      <div className="rull">
        <table className="tabell">
          <thead>
            <tr>
              <th scope="col">{o.felles.ledd}</th>
              <th scope="col" className="tall">
                {o.analyse.leddInfo.dekning}
              </th>
              <th scope="col">{o.analyse.rest}</th>
              <th scope="col">{o.analyse.leddInfo.malegrunnlag}</th>
              <th scope="col">{o.felles.kilde}</th>
            </tr>
          </thead>
          <tbody>
            {kjede.ledd.map((l) => {
              const d = l.dekningsgrad ?? l.aktorer.reduce((s, a) => s + a.andel, 0);
              return (
                <tr key={l.id}>
                  <th scope="row">{l.navn}</th>
                  <td className="tall">{prosent(d)}</td>
                  <td>{d < 1 - 1e-9 ? (o.restantakelse[l.restantakelse ?? 'som_observert'] ?? '') : '–'}</td>
                  <td>{o.malegrunnlag[l.malegrunnlag] ?? l.malegrunnlag}</td>
                  <td>
                    {l.kilde ? (
                      <>
                        {l.kilde.url ? (
                          <a href={l.kilde.url} target="_blank" rel="noreferrer">
                            {l.kilde.tekst}
                          </a>
                        ) : (
                          l.kilde.tekst
                        )}
                        {l.kilde.dato && <> ({l.kilde.dato})</>}
                      </>
                    ) : (
                      <span className="dempet">{o.felles.ikkeOppgitt}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {kjede.kilder && kjede.kilder.length > 0 && (
        <>
          <h3>{o.felles.kilder}</h3>
          <ul>
            {kjede.kilder.map((k, i) => (
              <li key={i}>
                {k.url ? (
                  <a href={k.url} target="_blank" rel="noreferrer">
                    {k.tekst}
                  </a>
                ) : (
                  k.tekst
                )}
                {k.dato && <> ({k.dato})</>}
                {k.merknad && <span className="dempet"> – {k.merknad}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      {kjede.antakelser && kjede.antakelser.length > 0 && (
        <>
          <h3>{o.analyse.antakelser}</h3>
          <ul className="antakelser">
            {kjede.antakelser.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** Hele analysen av en kjede: brukes av både katalogsiden og Mine markeder. */
export function AnalyseVisning({ kjede, analyse }: { kjede: Kjede; analyse: Analyse }) {
  const o = useT();
  return (
    <div className="analyse">
      <Meldinger analyse={analyse} />
      {analyse.status === 'ok' && (
        <>
          <KortFortalt analyse={analyse} />
          <section aria-labelledby="nokkel-t">
            <h2 id="nokkel-t">{o.analyse.nokkeltall}</h2>
            <Nokkeltallrad analyse={analyse} />
          </section>
          <TreNivaer analyse={analyse} />
          <Kjedemarkup analyse={analyse} />
          <Seksjon tittel={o.analyse.perLedd} id="per-ledd">
            <LeddDetaljer kjede={kjede} analyse={analyse} />
          </Seksjon>
          {analyse.leddpar.length > 0 && (
            <Seksjon tittel={o.analyse.perLeddpar} id="per-leddpar">
              <LeddparDetaljer kjede={kjede} analyse={analyse} />
            </Seksjon>
          )}
        </>
      )}
      <Seksjon tittel={o.analyse.kilderTittel} åpen={false} id="kilder-og-dekning">
        <Kilder kjede={kjede} />
      </Seksjon>
    </div>
  );
}
