import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { utforScenario, type Analyse, type Katalogkjede, type Kjede, type Sak, type Scenariosteg, type Saksvurdering, type Scenarionokkeltall } from '@kindex/motor';
import type { Lasting } from '../lib/bruk';
import { hentSak, hentSakskatalog } from '../lib/saker';
import { saktittel, synligeSaker, type Oppforing } from '../lib/sakliste';
import { hentKatalog, hentKjedefil } from '../lib/katalog';
import { useLast } from '../lib/bruk';
import { analyser, useMotor, vurderEtterTerskelsett, vurderSak } from '../lib/motorKlient';
import { egneSomSett, useInnstillinger } from '../lib/innstillinger';
import { hash as hashTekst } from '../lib/format';
import { lagre, nyId } from '../lib/lagring';
import { prosent } from '../lib/format';
import { useTittel } from '../lib/tittel';
import { engelsk, medSprak } from '../lib/sprakMotor';
import { kjedePaSprak, kjedeTilKopi, liste, sakPaSprak } from '../lib/sprakdata';
import { useSprak, useT, type Ordbok } from '../i18n';
import { Tall } from '../komponenter/Tall';
import { notasjon } from '../komponenter/Notasjon';
import { Merkelapp } from '../komponenter/Merkelapp';
import { Kjedediagram } from '../komponenter/Kjedediagram';
import { Linjegraf, type Serie } from '../komponenter/Linjegraf';
import { useForklar } from '../komponenter/Forklaring';
import { KildeLenke, SakTekst, useTospraklig, useKildeTilbake, kildeAnker, KILDE_PARAM } from '../komponenter/Kildetekst';
import { BeslutningMerke, EttertidMerke, UtfallMerke, UtviklingMerke } from '../komponenter/Saksmerker';
import { Terskelsetttabell } from '../komponenter/Terskelsetttabell';

const HHI = { skala: 10000, desimaler: 0 } as const;
const PST1 = { desimaler: 1, suffiks: ' %' } as const;
const PST2 = { desimaler: 2, suffiks: ' %' } as const;
const MNOK = { desimaler: 0 } as const;

/** Kort beskrivelse av et lagret scenariosteg, med navn fra kjeden. */
function beskrivSteg(k: Kjede, s: Scenariosteg, o: Ordbok): string {
  const b = o.saker.stegtekst;
  const ledd = (id: string | number) => (typeof id === 'number' ? k.ledd[id] : k.ledd.find((l) => l.id === id));
  const leddNavn = (id: string) => ledd(id)?.navn ?? id;
  const navn = (t: string | number, id: string) => ledd(t)?.aktorer.find((a) => a.id === id)?.navn ?? id;
  const liste = (t: string | number, ider: string[]) => ider.map((id) => navn(t, id)).join(', ');
  switch (s.type) {
    case 'horisontal_fusjon':
      return b.horisontal_fusjon(leddNavn(s.ledd), liste(s.ledd, s.aktorer));
    case 'vertikal_integrasjon':
      return b.vertikal_integrasjon(navn(s.t, s.oppstrom), navn(s.t + 1, s.nedstrom), o.saker.lukking[s.lukking] ?? s.lukking);
    case 'eksklusivavtale':
      return b.eksklusivavtale(liste(s.t, s.selgere), liste(s.t + 1, s.kjopere));
    case 'leveringsnekt':
      return b.leveringsnekt(navn(s.t, s.selger), liste(s.t + 1, s.kjopere));
    case 'nyetablering':
      return b.nyetablering(leddNavn(s.ledd), s.aktor, prosent(s.andel));
    case 'exit':
      return b.exit(leddNavn(s.ledd), navn(s.ledd, s.aktor));
    case 'tilgang':
      return b.tilgang(navn(s.t, s.fra), navn(s.t + 1, s.til), String(s.verdi));
    case 'salg':
      return b.salg(leddNavn(s.ledd), navn(s.ledd, s.selger), s.navn ?? navn(s.ledd, s.kjoper), prosent(s.andel));
    case 'oppsplitting':
      return b.oppsplitting(leddNavn(s.ledd), navn(s.ledd, s.aktor), s.nye.map((x) => x.navn).join(', '), s.t !== undefined);
  }
}

/** Én rad i en nøkkeltalliste. `merknad` er en synlig forklaring under raden (ikke bare ved hover). */
function Rad({ navn, children, merknad }: { navn: ReactNode; children: ReactNode; merknad?: ReactNode }) {
  return (
    <div className="sakrad">
      <dt>{navn}</dt>
      <dd>{children}</dd>
      {merknad && <dd className="sakrad-merknad dempet liten">{merknad}</dd>}
    </div>
  );
}

/**
 * Forrige og neste sak i den rekkefølgen leseren så i sakslisten. Filteret, søket og sorteringen
 * følger med videre, så leseren kan bla gjennom utvalget sitt og komme tilbake til det.
 */
function SakNav({ saker, id, filter }: { saker: Oppforing[]; id: string; filter: string | undefined }) {
  const o = useT();
  const { sprak } = useSprak();
  const iUtvalget = synligeSaker(saker, new URLSearchParams(filter ?? ''), o);
  // En sak utenfor utvalget (åpnet direkte) blar i hele listen.
  const filtrert = !!filter && iUtvalget.some((s) => s.id === id);
  const liste = filtrert ? iUtvalget : synligeSaker(saker, new URLSearchParams(), o);
  const i = liste.findIndex((s) => s.id === id);
  if (i < 0 || liste.length < 2) return null;
  const lenke = (s: Oppforing | undefined, retning: 'forrige' | 'neste') =>
    s ? (
      <Link to={`/saker/${s.id}`} state={filtrert ? { filter } : undefined} className={`saknav-${retning}`} rel={retning === 'forrige' ? 'prev' : 'next'}>
        <span className="saknav-retning">
          {retning === 'forrige' && <span aria-hidden="true">← </span>}
          {o.saker[retning]}
          {retning === 'neste' && <span aria-hidden="true"> →</span>}
        </span>
        <span className="saknav-tittel">
          {saktittel(s, sprak)} ({s.aar})
        </span>
      </Link>
    ) : (
      <span className={`saknav-${retning}`} />
    );
  return (
    <nav className="saknav" aria-label={o.saker.forrigeNeste}>
      {lenke(liste[i - 1], 'forrige')}
      <span className="saknav-plass dempet liten">{o.saker.plass(i + 1, liste.length, filtrert)}</span>
      {lenke(liste[i + 1], 'neste')}
    </nav>
  );
}

export function SakSide() {
  const { id = '' } = useParams();
  const o = useT();
  const { sprak } = useSprak();
  const nav = useNavigate();
  const katalog = useLast(hentSakskatalog, []);
  const oppf = katalog.status === 'ok' ? katalog.data.saker.find((s) => s.id === id) : undefined;
  const sakL = useLast(() => (oppf ? hentSak(oppf.fil) : new Promise<Sak>(() => {})), [oppf?.fil]);
  // Saken som lastet (kopieres) og saken med datatekstene på valgt språk (vises og vurderes).
  const råSak = sakL.status === 'ok' ? sakL.data : null;
  const sak = useMemo(() => råSak && sakPaSprak(råSak, sprak), [råSak, sprak]);
  const vurdering = useMotor(sak ? `sak:${sak.id}:${sprak}` : null, () => vurderSak(sak!, { sprak }));
  const [kopierer, settKopierer] = useState(false);
  const velg = useTospraklig();
  const tittel = oppf ? (sprak === 'en' ? (oppf.tittel.en ?? oppf.tittel.nb) : oppf.tittel.nb) : '';
  useTittel(oppf ? tittel : katalog.status === 'ok' ? o.saker.fantIkke : o.saker.tittel);
  const kilder = useMemo(() => new Set((sak?.kilder ?? []).map((k) => k.id).filter((x): x is string => !!x)), [sak]);
  const kildeTilbake = useKildeTilbake();
  // Filteret leseren kom fra i sakslisten, så veien tilbake ikke nullstiller det.
  const filter = (useLocation().state as { filter?: string } | null)?.filter;
  const tilSaker = filter ? `/saker?${filter}` : '/saker';
  // Lenker som /saker/<id>#kjeden (fra katalogen) hopper til ankeret når saken er lastet.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash || !sak) return;
    const mål = document.getElementById(decodeURIComponent(hash.slice(1)));
    mål?.scrollIntoView?.({ block: 'start' });
    mål?.focus({ preventScroll: true });
  }, [hash, sak]);
  // Lenker som /saker/<id>?kilde=K3 (fotnote åpnet i ny fane eller kopiert) hopper til kilden.
  const kildeParam = useSearchParams()[0].get(KILDE_PARAM);
  useEffect(() => {
    if (!kildeParam || !sak) return;
    const mål = document.getElementById(kildeAnker(kildeParam));
    mål?.scrollIntoView?.({ block: 'center' });
    mål?.focus({ preventScroll: true });
  }, [kildeParam, sak]);

  if (katalog.status === 'laster' || (oppf && sakL.status === 'laster'))
    return (
      <p className="laster" role="status">
        {o.saker.laster}
      </p>
    );
  if (katalog.status === 'feil' || sakL.status === 'feil')
    return (
      <p className="feil" role="alert">
        {o.saker.feil(katalog.status === 'feil' ? katalog.feil : sakL.status === 'feil' ? sakL.feil : '')}
      </p>
    );
  if (!oppf || !sak)
    return (
      <section>
        <h1>{o.saker.fantIkke}</h1>
        <p>
          {o.saker.fantIkkeTekst(id)} <Link to={tilSaker}>{o.saker.tilSaker}</Link>
        </p>
      </section>
    );

  async function kopier() {
    if (!råSak) return;
    settKopierer(true);
    const nyid = nyId();
    const kjede = kjedeTilKopi(råSak.kjede, sprak);
    delete kjede.scenario;
    await lagre({ id: nyid, navn: o.saker.kopiNavn(tittel), endret: '', kjede: { ...kjede, navn: o.saker.kopiNavn(tittel) }, scenarier: [] });
    nav(`/mine/${nyid}`);
  }

  // Antakelsene står på norsk i engelsk visning bare når den engelske utgaven mangler.
  const antakelserNorsk = sprak === 'en' && liste(råSak?.antakelser, råSak?.antakelserEn, 'en') === råSak?.antakelser;
  const anslatte = sak.kjede.ledd.flatMap((l) => l.aktorer.filter((a) => a.anslatt).map((a) => `${a.navn} (${l.navn})`));
  const v = vurdering.status === 'ok' ? vurdering.data : undefined;
  const lag = o.saker.lag;

  return (
    <article className="sakside">
      <nav className="brødsmuler" aria-label={o.kjede.brodsmuler}>
        <Link to={tilSaker}>{o.saker.tittel}</Link> › {tittel}
      </nav>
      <h1>{tittel}</h1>
      <p className="sakmeta">
        <UtfallMerke u={sak.utfall} /> {o.saker.myndighet[sak.myndighet]} · {o.saker.land[sak.land] ?? sak.land} · {o.saker.sakstype[sak.sakstype]} ·{' '}
        {o.saker.vedtak} {sak.dato ?? sak.aar}
        {sak.saksnummer && (
          <>
            {' '}
            · {o.saker.saksnummer} {sak.saksnummer}
          </>
        )}
      </p>
      <div className="knapperad">
        <button type="button" onClick={kopier} disabled={kopierer}>
          {o.saker.kopier}
        </button>
        {sak.etterpa?.katalogkjede && <Link to={`/katalog/${sak.etterpa.katalogkjede}`}>{o.saker.tilKjeden}</Link>}
      </div>

      <ul className="saksammendrag" aria-label={o.saker.kortFortalt}>
        <li>
          <span className="lagnr">{o.saker.lagNr(1)}</span>
          <p className="sporsmal">{o.saker.sporsmal[0]}</p>
          <p>
            <UtfallMerke u={sak.utfall} />
          </p>
          <HoppLenke til="lag1-t" navn={lag[0]!} />
        </li>
        <li>
          <span className="lagnr">{o.saker.lagNr(2)}</span>
          <p className="sporsmal">{o.saker.sporsmal[1]}</p>
          <p>{(v?.beslutning ?? oppf.beslutning) ? <BeslutningMerke b={(v?.beslutning ?? oppf.beslutning)!} /> : <span className="dempet">–</span>}</p>
          <HoppLenke til="lag2-t" navn={lag[1]!} />
        </li>
        <li>
          <span className="lagnr">{o.saker.lagNr(3)}</span>
          <p className="sporsmal">{o.saker.sporsmal[2]}</p>
          <p>
            <UtviklingMerke u={sak.etterpa?.utvikling} />
          </p>
          <p className="liten">
            {o.saker.felt.myndighetenIEttertid}: <EttertidMerke d={v?.myndighetenIEttertid?.dom ?? oppf.myndighetenIEttertid} /> · {o.saker.felt.kindexIEttertid}:{' '}
            <EttertidMerke d={v?.kindexIEttertid?.dom ?? oppf.kindexIEttertid} />
          </p>
          <HoppLenke til="lag3-t" navn={lag[2]!} />
        </li>
      </ul>

      {/* ---- Lag 1 ---- */}
      <section className="saklag" aria-labelledby="lag1-t">
        <h2 id="lag1-t" tabIndex={-1}>
          <span className="lagnr">{o.saker.lagNr(1)}</span> {lag[0]}
        </h2>
        <h3>{o.saker.sammendrag}</h3>
        <SakTekst t={sak.sammendrag} kilder={kilder} />
        <h3>{o.saker.marked}</h3>
        <SakTekst t={sak.marked} kilder={kilder} />
        <h3>{o.saker.vurdering}</h3>
        <SakTekst t={sak.vurdering} kilder={kilder} />
        <p>
          {o.saker.felt.utfall}: <UtfallMerke u={sak.utfall} />
        </p>
        {sak.myndighetensTall && sak.myndighetensTall.length > 0 && (
          <div className="rull">
            <table className="tabell">
              <caption>{o.saker.myndighetensTall}</caption>
              <thead>
                <tr>
                  <th scope="col">{o.saker.storrelse}</th>
                  <th scope="col">{o.saker.verdi}</th>
                  <th scope="col">{o.felles.kilde}</th>
                </tr>
              </thead>
              <tbody>
                {sak.myndighetensTall.map((m, i) => (
                  <tr key={i}>
                    <th scope="row">
                      <SakTekst t={m.navn} kilder={kilder} innebygd />
                    </th>
                    <td>{m.verdi}</td>
                    <td className="liten">
                      {m.kilde?.id && kilder.has(m.kilde.id) ? <KildeLenke id={m.kilde.id} /> : null}
                      {m.kilde?.merknad && <span className="dempet"> {m.kilde.merknad}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---- Lag 2 ---- */}
      <section className="saklag" aria-labelledby="lag2-t">
        <h2 id="lag2-t" tabIndex={-1}>
          <span className="lagnr">{o.saker.lagNr(2)}</span> {lag[1]}
        </h2>
        <Beslutningsboks sak={sak} tilstand={vurdering} />
        <EtterTerskelsett sak={sak} />
        {sak.kindex && (
          <>
            <h3>{o.saker.prediksjon}</h3>
            <SakTekst t={sak.kindex.prediksjon} kilder={kilder} />
            <h3>{o.saker.motMyndigheten}</h3>
            <SakTekst t={sak.kindex.motMyndigheten} kilder={kilder} />
          </>
        )}
        {(sak.datakvalitet || anslatte.length > 0) && (
          <div className="advarsel datakvalitet">
            <strong>{o.saker.datakvalitet}.</strong> <SakTekst t={sak.datakvalitet} kilder={kilder} innebygd />
            {anslatte.length > 0 && <p className="liten">{o.saker.anslatt(anslatte.join(', '))}</p>}
          </div>
        )}
        {sak.antakelser && sak.antakelser.length > 0 && (
          <details className="liten">
            <summary>{o.saker.antakelser}</summary>
            <ul lang={antakelserNorsk ? 'nb' : undefined}>
              {sak.antakelser.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            {antakelserNorsk && <p className="dempet">{o.saker.bareNorsk}</p>}
          </details>
        )}
        <h3 id="kjeden" tabIndex={-1}>
          {o.saker.markedFor}
        </h3>
        <Kjedediagram kjede={sak.kjede} />
        <h3>{o.saker.scenarier}</h3>
        <p className="dempet liten">{o.saker.scenarierForklaring}</p>
        <div className="scenario-rad">
          {sak.scenarier.map((sc) => (
            <Scenariokort key={sc.id} sak={sak} id={sc.id} nokkeltall={v?.scenarier.find((x) => x.id === sc.id)} kilder={kilder} />
          ))}
        </div>
      </section>

      {/* ---- Lag 3 ---- */}
      <section className="saklag" aria-labelledby="lag3-t">
        <h2 id="lag3-t" tabIndex={-1}>
          <span className="lagnr">{o.saker.lagNr(3)}</span> {lag[2]}
        </h2>
        <h3>{o.saker.etterpa}</h3>
        <SakTekst t={sak.etterpa?.tekst} kilder={kilder} />
        <h3>{o.saker.hvaSkjeddeTittel}</h3>
        {sak.etterpa ? (
          <>
            <p>
              <UtviklingMerke u={sak.etterpa.utvikling} />
            </p>
            <SakTekst t={sak.etterpa.begrunnelse} kilder={kilder} />
            {sak.etterpa.hvorforUavklart && (
              <>
                <h3>{o.saker.hvorforUavklartTittel}</h3>
                <SakTekst t={sak.etterpa.hvorforUavklart} kilder={kilder} />
              </>
            )}
            {sak.etterpa.avgjorende && <Avgjorende sak={sak} tilstand={vurdering} kilder={kilder} />}
          </>
        ) : (
          <p className="dempet">{o.saker.ingenDom}</p>
        )}
        {sak.etterpa?.omgjort && (
          <>
            <h3>{o.saker.omgjortTittel}</h3>
            <p>{o.saker.omgjort(velg(sak.etterpa.omgjort.av)?.tekst ?? '', sak.etterpa.omgjort.aar)}</p>
            <SakTekst t={sak.etterpa.omgjort.grunn} kilder={kilder} />
            {sak.etterpa.omgjort.feilGrunnlag === false && <p className="dempet liten">{o.saker.omgjortFormelt}</p>}
          </>
        )}
        <h3>{o.saker.domTittel}</h3>
        {sak.etterpa ? <Ettertidsdommer tilstand={vurdering} /> : <p className="dempet">{o.saker.ingenDom}</p>}
        <p className="dempet liten">{o.saker.domForbehold}</p>
        {sak.etterpa?.katalogkjede && <Utvikling kjedeId={sak.etterpa.katalogkjede} aar={sak.aar} />}
      </section>

      <section className="kildeliste-seksjon" aria-labelledby="kilder-t">
        <h2 id="kilder-t">{o.saker.kilder}</h2>
        <ol className="kildeliste">
          {sak.kilder.map((k) => (
            <li key={k.id} id={k.id ? kildeAnker(k.id) : undefined} tabIndex={-1}>
              <span className="kilde-id">[{k.id}]</span>{' '}
              {k.url ? (
                <a href={k.url} target="_blank" rel="noreferrer">
                  {k.tekst}
                </a>
              ) : (
                k.tekst
              )}
              {k.dato && <span className="dempet"> ({k.dato})</span>}
              {k.merknad && <span className="dempet"> {k.merknad}</span>}
              {k.id && kildeTilbake.id === k.id && (
                <button type="button" className="lenkeknapp kilde-tilbake" onClick={kildeTilbake.tilbake}>
                  <span aria-hidden="true">↩ </span>
                  {o.saker.tilbakeTilTeksten}
                </button>
              )}
            </li>
          ))}
        </ol>
      </section>
      {velg(sak.tittel)?.bareNorsk && <p className="dempet liten">{o.saker.bareNorsk}</p>}
      <SakNav saker={katalog.data.saker} id={id} filter={filter} />
      <p className="til-toppen-lenke">
        <Link to={tilSaker}>
          <span aria-hidden="true">← </span>
          {o.saker.tilSaker}
        </Link>
      </p>
      <p className="dempet liten">
        <a href={`${import.meta.env.BASE_URL}${sprak === 'en' ? `en/case/${sak.id}/` : `sak/${sak.id}/`}`}>{o.saker.statiskLenke}</a>
      </p>
    </article>
  );
}

/** Lenke som hopper til et lag på siden og flytter fokus dit. HashRouter eier URL-ens #, så vi navigerer ikke. */
function HoppLenke({ til, navn }: { til: string; navn: string }) {
  const o = useT();
  return (
    <button
      type="button"
      className="lenkeknapp liten"
      aria-label={o.saker.gaaTil(navn)}
      onClick={() => {
        const mål = document.getElementById(til);
        mål?.scrollIntoView?.({ block: 'start' });
        mål?.focus({ preventScroll: true });
      }}
    >
      {o.saker.lesMer} <span aria-hidden="true">↓</span>
    </button>
  );
}

/** Myndigheten og Kindex i ettertid, regnet av motoren (myndighetenIEttertid, kindexIEttertid). */
function Ettertidsdommer({ tilstand }: { tilstand: Lasting<Saksvurdering> }) {
  const o = useT();
  const forklar = useForklar();
  if (tilstand.status === 'laster')
    return (
      <p className="laster" role="status">
        {o.saker.regnerDom}
      </p>
    );
  if (tilstand.status === 'feil')
    return (
      <p className="feil" role="alert">
        {o.saker.motorFeil(tilstand.feil)}
      </p>
    );
  const v = tilstand.data;
  const dommer = [
    { hvem: 'myndigheten' as const, navn: o.saker.felt.myndighetenIEttertid, d: v.myndighetenIEttertid },
    { hvem: 'kindex' as const, navn: o.saker.felt.kindexIEttertid, d: v.kindexIEttertid },
  ];
  return (
    <>
      <div className="ettertidsdommer">
        {dommer.map((x) => (
          <div key={x.hvem} className="panel ettertidsdom">
            <h4>{x.navn}</h4>
            <p>
              <EttertidMerke d={x.d?.dom} />
            </p>
            {x.d && <p className="liten">{x.d.begrunnelse}</p>}
          </div>
        ))}
      </div>
      <p className="liten">
        <button type="button" className="lenkeknapp" onClick={() => forklar({ forklaring: 'ettertid' })}>
          {o.saker.visEttertidsregel}
        </button>
      </p>
    </>
  );
}

/**
 * Hva ville avgjort saken (uavklart) eller snudd dommen (ellers): én rad for svekket og én for
 * holdt, med dommene motoren regner for hver (Saksvurdering.hvis, ettertidHvis).
 */
function Avgjorende({ sak, tilstand, kilder }: { sak: Sak; tilstand: Lasting<Saksvurdering>; kilder: ReadonlySet<string> }) {
  const o = useT();
  const a = sak.etterpa?.avgjorende;
  if (!a) return null;
  const uavklart = sak.etterpa!.utvikling === 'uavklart';
  const hvis = tilstand.status === 'ok' ? tilstand.data.hvis : undefined;
  const rader = [
    { u: 'konkurransen_svekket' as const, t: a.svekket, d: hvis?.svekket },
    { u: 'konkurransen_holdt' as const, t: a.holdt, d: hvis?.holdt },
  ];
  return (
    <section className="avgjorende" aria-labelledby="avgjorende-t">
      <h3 id="avgjorende-t">{uavklart ? o.saker.avgjorendeTittel : o.saker.snuddTittel}</h3>
      <p className="dempet liten">{uavklart ? o.saker.avgjorendeForklaring : o.saker.snuddForklaring}</p>
      <ul className="avgjorende-rader">
        {rader.map((r) => (
          <li key={r.u} className="panel avgjorende-rad">
            <p>
              <UtviklingMerke u={r.u} />
            </p>
            <p>
              <strong>{o.saker.hvis}</strong> <SakTekst t={r.t} kilder={kilder} innebygd />
            </p>
            <p className="liten">
              <span aria-hidden="true">→ </span>
              {tilstand.status === 'laster' ? (
                <span className="laster" role="status">
                  {o.saker.regnerDom}
                </span>
              ) : tilstand.status === 'feil' ? (
                <span className="feil">{o.saker.motorFeil(tilstand.feil)}</span>
              ) : (
                <>
                  {o.saker.felt.myndighetenIEttertid}: <EttertidMerke d={r.d?.myndigheten.dom} hvem="myndigheten" /> · {o.saker.felt.kindexIEttertid}:{' '}
                  <EttertidMerke d={r.d?.kindex.dom} hvem="kindex" />
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Beslutningsboks({ sak, tilstand }: { sak: Sak; tilstand: Lasting<Saksvurdering> }) {
  const o = useT();
  const forklar = useForklar();
  const velg = useTospraklig();
  if (tilstand.status === 'laster')
    return (
      <p className="laster" role="status">
        {o.saker.regner}
      </p>
    );
  if (tilstand.status === 'feil')
    return (
      <p className="feil" role="alert">
        {o.saker.motorFeil(tilstand.feil)}
      </p>
    );
  const v = tilstand.data;
  const meldt = sak.scenarier.find((s) => s.id === v.scenario);
  return (
    <div className="panel beslutningsboks">
      <h3>{o.saker.beslutningTittel}</h3>
      <p className="beslutningslinje">
        <BeslutningMerke b={v.beslutning} /> <Merkelapp klasse={v.klasse} />{' '}
        <button type="button" className="lenkeknapp" onClick={() => forklar({ forklaring: v.forklaring })}>
          {o.saker.visRegel}
        </button>
      </p>
      <p className="liten">
        {v.grunnlag === 'status_quo' ? o.saker.grunnlagStatusQuo : o.saker.grunnlagMeldt(velg(meldt?.navn)?.tekst ?? v.scenario)} {o.saker.terskelsett(v.terskelsett.navn)}
      </p>
      {sak.kindex && sak.kindex.beslutning !== v.beslutning && (
        <p className="feil" role="alert">
          {o.saker.avvik(o.saker.beslutning[sak.kindex.beslutning]!, o.saker.beslutning[v.beslutning]!)}
        </p>
      )}
      <h4>{o.saker.begrunnelser}</h4>
      <ul className="begrunnelser">
        {v.begrunnelser.map((b, i) => (
          <li key={i}>{notasjon(b.tekst)}</li>
        ))}
      </ul>
      <details className="liten">
        <summary>{o.saker.regel}</summary>
        <p>{notasjon(v.regel)}</p>
      </details>
      <p className="dempet liten">{o.saker.screening}</p>
    </div>
  );
}

/** Saken under hvert terskelsett (motoren: vurderEtterTerskelsett), med egne terskler når de er slått på. */
function EtterTerskelsett({ sak }: { sak: Sak }) {
  const o = useT();
  const t = o.terskelrad;
  const { sprak } = useSprak();
  const inn = useInnstillinger();
  const egne = inn.brukEgne ? [egneSomSett(inn.egne, o)] : [];
  const valg = { sprak, ...(egne.length ? { egne } : {}) };
  const res = useMotor(`terskelrad:${sak.id}:${hashTekst(JSON.stringify(valg))}`, () => vurderEtterTerskelsett(sak, valg));
  return (
    <section className="etter-terskelsett" aria-labelledby="terskelsett-t">
      <h3 id="terskelsett-t" tabIndex={-1}>
        {t.tittel}
      </h3>
      <p className="dempet liten">
        {t.ingress} <Link to="/grenseverdier">{t.tilGrenseverdier}</Link>
      </p>
      {res.status === 'laster' ? (
        <p className="laster" role="status">
          {t.regner}
        </p>
      ) : res.status === 'feil' ? (
        <p className="feil" role="alert">
          {t.feil(res.feil)}
        </p>
      ) : (
        <Terskelsetttabell v={res.data} tittelId="terskelsett-t" />
      )}
    </section>
  );
}

function Scenariokort({ sak, id, nokkeltall: n, kilder }: { sak: Sak; id: string; nokkeltall: Scenarionokkeltall | undefined; kilder: ReadonlySet<string> }) {
  const o = useT();
  const { sprak } = useSprak();
  const velg = useTospraklig();
  const sc = sak.scenarier.find((s) => s.id === id)!;
  const etter = useMemo(() => {
    try {
      return utforScenario(sak.kjede, sc.steg, sprak);
    } catch {
      return null;
    }
  }, [sak, sc, sprak]);
  const leddNavn = (t: number) => sak.kjede.ledd[t]?.navn ?? String(t);
  const harInternvolum = n?.internvolum.some((x) => (x.for?.verdi.punkt ?? 0) > 1e-9 || (x.etter?.verdi.punkt ?? 0) > 1e-9);
  return (
    <section className="scenariokort panel" aria-label={velg(sc.navn)?.tekst}>
      <h4>{velg(sc.navn)?.tekst}</h4>
      <SakTekst t={sc.beskrivelse} kilder={kilder} className="liten" />
      {sc.steg.length === 0 ? (
        <p className="dempet liten">{o.saker.ingenSteg}</p>
      ) : (
        <ol className="stegliste liten">
          {sc.steg.map((s, i) => (
            <li key={i}>{beskrivSteg(sak.kjede, s, o)}</li>
          ))}
        </ol>
      )}
      {!n && <p className="laster liten">{o.saker.regner}</p>}
      {n?.status === 'feil' && <p className="feil liten">{o.saker.scenarioFeil(n.feil ?? '')}</p>}
      {n?.status === 'umulig_lukking' && <p className="advarsel liten">{o.saker.umulig}</p>}
      {n && (
        <div className="saktall">
          {n.fusjoner.map((f, i) => (
            <div key={i} className="fusjonsblokk">
              <p className="undertittel">{o.saker.fusjonPa(f.leddNavn)}</p>
              <dl>
              <Rad navn={o.saker.deltaHHI}>
                <Tall tall={f.deltaHHI} kontekst={f.leddNavn} {...HHI} />
              </Rad>
              <Rad navn={o.saker.hhiEtter}>
                <Tall tall={f.hhiEtter} kontekst={f.leddNavn} {...HHI} />
              </Rad>
              <Rad navn={o.saker.tryggHavn} merknad={f.terskeltekst ? notasjon(f.terskeltekst) : undefined}>
                {f.tryggHavn ? o.saker.ja : o.saker.nei}
              </Rad>
              {f.snittprisendring ? (
                <>
                  <Rad navn={o.saker.snittpris}>
                    <Tall tall={f.snittprisendring} kontekst={f.leddNavn} {...PST1} />
                  </Rad>
                  <Rad navn={o.saker.parter}>
                    <Tall tall={f.parterPrisendring} kontekst={f.leddNavn} {...PST1} />
                  </Rad>
                  <Rad navn={o.saker.tap}>
                    <Tall tall={f.tapProsent} kontekst={f.leddNavn} {...PST2} />
                  </Rad>
                  {f.tapMnok && (
                    <Rad navn={o.saker.tapMnok}>
                      <Tall tall={f.tapMnok} kontekst={f.leddNavn} {...MNOK} />
                    </Rad>
                  )}
                  <Rad navn={o.saker.kompenserende}>
                    <Tall tall={f.kompenserende} kontekst={f.leddNavn} {...PST1} />
                  </Rad>
                </>
              ) : (
                <Rad navn={o.saker.snittpris}>
                  <span className="dempet liten">{f.ingenSimulering}</span>
                </Rad>
              )}
              </dl>
            </div>
          ))}
          {n.tiltak?.map((t) => (
            <div key={`tiltak-${t.ledd}`} className="fusjonsblokk">
              <p className="undertittel">{o.saker.tiltakPa(t.leddNavn)}</p>
              <dl>
                <Rad navn={o.saker.deltaHHI}>
                  <Tall tall={t.deltaHHI} kontekst={t.leddNavn} {...HHI} />
                </Rad>
                {t.snittprisendring ? (
                  <>
                    <Rad navn={o.saker.snittpris}>
                      <Tall tall={t.snittprisendring} kontekst={t.leddNavn} {...PST1} />
                    </Rad>
                    <Rad navn={o.saker.utenTiltak}>
                      <Tall tall={t.utenTiltak} kontekst={t.leddNavn} {...PST1} />
                    </Rad>
                    <Rad navn={o.saker.fusjonertPris}>
                      <Tall tall={t.parterPrisendring} kontekst={t.leddNavn} {...PST1} />
                    </Rad>
                    <Rad navn={o.saker.tap}>
                      <Tall tall={t.tapProsent} kontekst={t.leddNavn} {...PST2} />
                    </Rad>
                    {t.tapMnok && (
                      <Rad navn={o.saker.tapMnok}>
                        <Tall tall={t.tapMnok} kontekst={t.leddNavn} {...MNOK} />
                      </Rad>
                    )}
                  </>
                ) : (
                  <Rad navn={o.saker.snittpris}>
                    <span className="dempet liten">{t.ingenSimulering}</span>
                  </Rad>
                )}
              </dl>
            </div>
          ))}
          {n.ledd.length > 0 && (
            <div className="fusjonsblokk">
              <p className="undertittel">{o.saker.hhiPerLedd}</p>
              <dl>
                {n.ledd.map((l) => (
                  <Rad key={l.id} navn={l.navn}>
                    <Tall tall={l.hhiFor} kontekst={l.navn} {...HHI} /> → <Tall tall={l.hhiEtter} kontekst={l.navn} {...HHI} />
                  </Rad>
                ))}
              </dl>
            </div>
          )}
          {n.vertikale.map((x) => (
            <div key={x.t} className="fusjonsblokk">
              <p className="undertittel">{o.saker.leddpar(leddNavn(x.t), leddNavn(x.t + 1))}</p>
              <dl>
                <Rad navn={o.saker.nyeDode}>{x.nyeDodeLenker}</Rad>
                <Rad navn={o.saker.rivalHhi}>
                  <Tall tall={x.rivalHhiEtter} {...HHI} />
                </Rad>
              </dl>
            </div>
          ))}
          {n.status === 'ok' && (
            <dl className="fusjonsblokk">
              <Rad navn={o.saker.dodeLenker}>{n.dodeLenker}</Rad>
              <Rad navn={o.saker.deltaK}>
                <Tall tall={n.deltaK} desimaler={3} />
              </Rad>
              {harInternvolum &&
                n.internvolum.map((x) => (
                  <Rad key={x.t} navn={`${o.saker.internvolum} (${o.saker.leddpar(leddNavn(x.t), leddNavn(x.t + 1))})`}>
                    <Tall tall={x.for} skala={100} desimaler={0} suffiks=" %" /> → <Tall tall={x.etter} skala={100} desimaler={0} suffiks=" %" />
                  </Rad>
                ))}
            </dl>
          )}
        </div>
      )}
      {n && n.oppsummering.length > 0 && (
        <details className="liten">
          <summary>{o.saker.endringer}</summary>
          <ul>
            {n.oppsummering.map((x, i) => (
              <li key={i}>{notasjon(x)}</li>
            ))}
          </ul>
        </details>
      )}
      {etter && sc.steg.length > 0 && (
        <details className="liten">
          <summary>{o.saker.visMarkedEtter}</summary>
          <Kjedediagram kjede={etter} />
        </details>
      )}
    </section>
  );
}

const UTVIKLINGSVALG = { medKobling: false, terskelsett: [] } as const;

/** Utviklingen i katalogkjeden saken er koblet til: HHI per ledd over år, med saksåret markert. */
function Utvikling({ kjedeId, aar }: { kjedeId: string; aar: number }) {
  const o = useT();
  const { sprak } = useSprak();
  const katalog = useLast(hentKatalog, []);
  const oppf: Katalogkjede | undefined = katalog.status === 'ok' ? katalog.data.kjeder.find((k) => k.id === kjedeId) : undefined;
  const [data, settData] = useState<{ aar: number; analyse: Analyse | null }[]>([]);
  useEffect(() => {
    if (!oppf) return;
    let aktiv = true;
    settData([]);
    (async () => {
      for (const { aar: a, fil } of [...oppf.aar].sort((x, y) => x.aar - y.aar)) {
        if (!aktiv) return;
        let analyse: Analyse | null = null;
        try {
          const kjede = await hentKjedefil(fil);
          analyse = await analyser(kjedePaSprak(kjede, sprak), medSprak({ ...UTVIKLINGSVALG, terskelsett: [] }, sprak), { kø: 'bakgrunn', nokkel: `historikk:${oppf.id}:${a}:${sprak}` });
        } catch {
          analyse = null;
        }
        if (aktiv) settData((d) => [...d, { aar: a, analyse }]);
      }
    })();
    return () => {
      aktiv = false;
    };
  }, [oppf, sprak]);
  if (!oppf) return null;
  const navn = engelsk(oppf, 'navn', sprak) ?? oppf.navn;
  const leddNavn = new Map<string, string>();
  for (const d of data) d.analyse?.ledd.forEach((l) => leddNavn.set(l.id, l.navn));
  const serier: Serie[] = [...leddNavn].map(([id, n]) => ({
    navn: n,
    punkter: data.map((d) => {
      const l = d.analyse?.status === 'ok' ? d.analyse.ledd.find((x) => x.id === id) : undefined;
      const iv = l?.HHI.verdi;
      const s = (x: number | null | undefined) => (x === null || x === undefined ? x : x * 10000);
      return { x: d.aar, y: iv ? (s(iv.punkt ?? iv.lav) ?? null) : null, lav: s(iv?.lav), hoy: s(iv?.hoy) };
    }),
  }));
  const år = oppf.aar.map((a) => a.aar);
  const innenfor = aar >= Math.min(...år) && aar <= Math.max(...år);
  const ferdig = data.length >= oppf.aar.length;
  return (
    <div className="utvikling">
      <p className="dempet liten">
        {o.saker.utviklingTekst(aar)} <Link to={`/katalog/${kjedeId}`}>{o.saker.tilKjeden}</Link>
      </p>
      {!ferdig && (
        <p className="laster liten" role="status">
          {o.saker.regnerUtvikling}
        </p>
      )}
      {data.length > 0 && (
        <Linjegraf
          tittel={o.saker.utvikling(navn)}
          serier={serier}
          markeringer={innenfor ? [{ x: aar, tekst: o.saker.saksaar }] : []}
          merketX={innenfor ? aar : undefined}
          xNavn={o.felles.aar}
          yNavn="HHI"
          yDesimaler={0}
        />
      )}
    </div>
  );
}

