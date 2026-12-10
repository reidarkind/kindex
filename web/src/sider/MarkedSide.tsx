import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { Analysevalg, Kjede, Restantakelse } from '@kindex/motor';
import { eksporter, hent, lagre, type LagretMarked } from '../lib/lagring';
import { analyser, useMotor } from '../lib/motorKlient';
import { terskelvalg, useInnstillinger } from '../lib/innstillinger';
import { fmt, hash } from '../lib/format';
import { useTittel } from '../lib/tittel';
import { Faner, Fanepanel } from '../komponenter/Faner';
import { notasjon } from '../komponenter/Notasjon';
import { MarkedRedigering } from '../komponenter/MarkedRedigering';
import { Kjedediagram } from '../komponenter/Kjedediagram';
import { AnalyseVisning } from '../komponenter/AnalyseVisning';
import { Analyseinnstillinger, Analysestatus } from '../komponenter/Analyseinnstillinger';
import { Scenarier, oppdaterScenarier } from '../komponenter/Scenarier';
import { Kalibrering } from '../komponenter/Kalibrering';
import { Folsomhet } from '../komponenter/Folsomhet';
import { useSprak, useT } from '../i18n';
import { Veiviser, VisVeiviser } from '../komponenter/Veiviser';
import { gaaTil } from '../komponenter/Sideinnhold';
import type { Veivisersteg } from '../lib/veiviser';
import { medSprak } from '../lib/sprakMotor';

const FANER = ['rediger', 'analyse', 'scenarier', 'kalibrering', 'folsomhet'];

function useForsinket<T>(verdi: T, ms: number): T {
  const [v, settV] = useState(verdi);
  useEffect(() => {
    const t = setTimeout(() => settV(verdi), ms);
    return () => clearTimeout(t);
  }, [verdi, ms]);
  return v;
}

type Lagring = 'lagret' | 'endret' | 'lagrer' | 'feil';

/** Endringer som kommer tettere enn dette, slås sammen til ett angresteg. */
export const ANGRE_PAUSE_MS = 1000;

export function MarkedSide() {
  const { id = '' } = useParams();
  const o = useT();
  const { sprak } = useSprak();
  const [sp, settSp] = useSearchParams();
  const [marked, settMarked] = useState<LagretMarked | null | undefined>(undefined);
  const [lastefeil, settLastefeil] = useState<string | null>(null);
  const [lagring, settLagring] = useState<Lagring>('lagret');
  const sistLagret = useRef<LagretMarked | null>(null);

  useEffect(() => {
    let aktiv = true;
    settMarked(undefined);
    hent(id).then(
      (m) => {
        if (!aktiv) return;
        sistLagret.current = m ?? null;
        settMarked(m ?? null);
      },
      (e: unknown) => aktiv && settLastefeil(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      aktiv = false;
    };
  }, [id]);

  // Automatisk lagring, litt forsinket.
  useEffect(() => {
    if (!marked || marked === sistLagret.current) return;
    settLagring('endret');
    const t = setTimeout(() => {
      settLagring('lagrer');
      lagre(marked).then(
        () => {
          sistLagret.current = marked;
          settLagring('lagret');
        },
        () => settLagring('feil'),
      );
    }, 500);
    return () => clearTimeout(t);
  }, [marked]);

  // Angre: tidligere utgaver av markedet. Endringer tett i tid (skriving i et felt) regnes som én.
  const gjeldende = useRef<LagretMarked | null>(null);
  gjeldende.current = marked ?? null;
  const historie = useRef<LagretMarked[]>([]);
  const sistEndret = useRef(0);
  const [kanAngre, settKanAngre] = useState(false);
  useEffect(() => {
    historie.current = [];
    settKanAngre(false);
  }, [id]);
  const husk = useCallback(() => {
    const nå = Date.now();
    if (gjeldende.current && nå - sistEndret.current > ANGRE_PAUSE_MS) {
      historie.current.push(gjeldende.current);
      if (historie.current.length > 50) historie.current.shift();
      settKanAngre(true);
    }
    sistEndret.current = nå;
  }, []);
  const angre = useCallback(() => {
    const forrige = historie.current.pop();
    if (!forrige) return;
    sistEndret.current = 0;
    settKanAngre(historie.current.length > 0);
    settSlettet(null);
    settMarked(forrige);
  }, []);

  // Sletting skjer uten bekreftelse; i stedet sier siden hva som ble slettet, med Angre ved siden av.
  const [slettet, settSlettet] = useState<string | null>(null);
  const endre = useCallback(
    (m: LagretMarked) => {
      const før = gjeldende.current;
      const borte = før?.scenarier.find((s) => !m.scenarier.some((x) => x.id === s.id));
      // En sletting er alltid et eget angresteg, også rett etter en annen endring.
      if (borte) sistEndret.current = 0;
      husk();
      if (borte) sistEndret.current = 0;
      settSlettet(borte ? o.marked.slettetScenario(borte.navn) : null);
      settMarked(m);
    },
    [husk, o],
  );
  const endreKjede = useCallback(
    (k: Kjede) => {
      const før = gjeldende.current;
      const borte = før?.kjede.ledd.find((l) => !k.ledd.some((x) => x.id === l.id));
      if (borte) sistEndret.current = 0;
      husk();
      if (borte) sistEndret.current = 0;
      settSlettet(borte ? o.marked.slettetLedd(borte.navn) : null);
      settMarked((m) => (m ? oppdaterScenarier({ ...m, kjede: k }, o) : m));
    },
    [o, husk],
  );

  const [rest, settRest] = useState<Restantakelse | ''>('');
  const inn = useInnstillinger();
  const valg: Analysevalg = { ...terskelvalg(inn, o), ...(rest ? { restantakelse: rest } : {}) };
  const kjede = useForsinket(marked?.kjede ?? null, 400);
  const fane = FANER.includes(sp.get('fane') ?? '') ? sp.get('fane')! : marked && marked.kjede.ledd.every((l) => l.aktorer.length <= 2) && marked.scenarier.length === 0 ? 'rediger' : 'analyse';
  const trengerAnalyse = fane === 'analyse' || fane === 'rediger';
  const nokkel = kjede && trengerAnalyse ? hash(JSON.stringify([kjede, valg, sprak])) : null;
  const analyse = useMotor(nokkel, () => analyser(kjede!, medSprak(valg, sprak)));

  // Mens en ny analyse regnes, står den forrige igjen (dempet), så siden ikke hopper.
  const vist = analyse.status === 'ok' ? analyse.data : analyse.status === 'laster' ? analyse.forrige : undefined;

  useTittel(marked ? marked.navn : marked === null ? o.marked.fantIkke : o.mine.tittel);

  if (lastefeil)
    return (
      <p className="feil" role="alert">
        {o.marked.hentFeil(lastefeil)}
      </p>
    );
  if (marked === undefined)
    return (
      <p className="laster" role="status">
        {o.marked.henter}
      </p>
    );
  if (marked === null)
    return (
      <section>
        <h1>{o.marked.fantIkke}</h1>
        <p>
          {o.marked.fantIkkeTekst} <Link to="/mine">{o.marked.tilMine}</Link>
        </p>
      </section>
    );

  // Veiviseren tar brukeren til fanen og stedet der steget gjøres.
  const visSteg = (s: Veivisersteg) => {
    const fane = s === 'analyse' ? 'analyse' : s === 'fusjon' ? 'scenarier' : 'rediger';
    const mål = s === 'tilgang' ? 'r-par-0' : s === 'fusjon' ? 'nytt-t' : s === 'analyse' ? 'panel-analyse' : `r-ledd-${marked.kjede.ledd[0]?.id}`;
    settSp({ fane }, { replace: true });
    setTimeout(() => gaaTil(document.getElementById(mål) ? mål : `panel-${fane}`), 60);
  };

  const harRest = marked.kjede.ledd.some((l) => l.aktorer.reduce((s, a) => s + a.andel, 0) < 1 - 1e-9);

  return (
    <article className="markedside">
      <nav className="brødsmuler" aria-label={o.kjede.brodsmuler}>
        <Link to="/mine">{o.mine.tittel}</Link> › {marked.navn}
      </nav>
      <div className="tittelrad">
        <h1 className="skjult">{marked.navn}</h1>
        <input
          type="text"
          className="tittelfelt"
          aria-label={o.marked.navn}
          value={marked.navn}
          onChange={(e) => endre({ ...marked, navn: e.target.value, kjede: { ...marked.kjede, navn: e.target.value } })}
        />
        <span className={`lagrestatus ${lagring}`} role="status" aria-live="polite">
          {o.marked.lagring[lagring]}
        </span>
        <button type="button" className="sekundær" onClick={angre} disabled={!kanAngre} title={o.marked.angreHjelp}>
          <span aria-hidden="true">↶ </span>
          {o.marked.angre}
        </button>
        <button type="button" className="sekundær" onClick={() => eksporter(marked)} title={o.marked.eksporterHjelp}>
          {o.marked.eksporter}
        </button>
        <VisVeiviser />
      </div>
      <div role="status" aria-live="polite">
        {slettet && (
          <p className="angremelding">
            {slettet}{' '}
            <button type="button" className="sekundær" onClick={angre}>
              <span aria-hidden="true">↶ </span>
              {o.marked.angre}
            </button>
          </p>
        )}
      </div>
      <Veiviser onVis={visSteg} />
      <Faner
        faner={FANER.map((f) => ({
          id: f,
          navn:
            f === 'scenarier' && marked.scenarier.length ? (
              o.marked.scenarierN(marked.scenarier.length)
            ) : o.marked.faguttrykk[f] ? (
              // Enkelt navn først; fagordet står under, så de som kjenner det, finner fram.
              <>
                {o.marked.faner[f]} <span className="faguttrykk">{o.marked.faguttrykk[f]}</span>
              </>
            ) : (
              o.marked.faner[f]
            ),
        }))}
        aktiv={fane}
        onVelg={(f) => settSp({ fane: f }, { replace: true })}
        etikett={o.marked.visninger}
      />
      <Fanepanel id={fane}>
        {fane === 'rediger' && (
          <div className="rediger-oppsett">
            <MarkedRedigering kjede={marked.kjede} onEndre={endreKjede} />
            <aside className="forhåndsvisning" aria-label={o.marked.forhandsvisning}>
              <h2>{o.marked.forhandsvisning}</h2>
              <Analysestatus tilstand={analyse} />
              {analyse.status === 'ok' && analyse.data.status === 'ok' && (
                <p>
                  K = {fmt(analyse.data.kjedemal.K?.verdi.punkt, 3)} nats.{' '}
                  <button type="button" className="lenkeknapp" onClick={() => settSp({ fane: 'analyse' }, { replace: true })}>
                    {o.marked.seHele}
                  </button>
                </p>
              )}
              {analyse.status === 'ok' && analyse.data.status === 'feil' && (
                <ul className="feil">
                  {analyse.data.feil.map((f, i) => (
                    <li key={i}>{notasjon(f.tekst)}</li>
                  ))}
                </ul>
              )}
            </aside>
          </div>
        )}
        {fane === 'analyse' && kjede && (
          <>
            <Kjedediagram kjede={kjede} analyse={analyse.status === 'ok' ? analyse.data : analyse.forrige} />
            <Analyseinnstillinger restantakelse={rest} onRestantakelse={settRest} harRest={harRest} />
            <Analysestatus tilstand={analyse} />
            {vist && (
              <div className={analyse.status === 'laster' ? 'utdatert' : undefined} aria-busy={analyse.status === 'laster'}>
                <AnalyseVisning kjede={kjede} analyse={vist} />
              </div>
            )}
          </>
        )}
        {fane === 'scenarier' && <Scenarier marked={marked} valg={valg} onEndre={endre} />}
        {fane === 'kalibrering' && (
          <h2 className="fanetittel">
            {o.marked.faner.kalibrering} <span className="faguttrykk">{o.marked.faguttrykk.kalibrering}</span>
          </h2>
        )}
        {fane === 'folsomhet' && (
          <h2 className="fanetittel">
            {o.marked.faner.folsomhet} <span className="faguttrykk">{o.marked.faguttrykk.folsomhet}</span>
          </h2>
        )}
        {fane === 'kalibrering' && (
          <Kalibrering kjede={marked.kjede} data={marked.kalibrering ?? {}} onData={(d) => endre({ ...marked, kalibrering: d })} onKjede={endreKjede} />
        )}
        {fane === 'folsomhet' && <Folsomhet kjede={marked.kjede} />}
      </Fanepanel>
    </article>
  );
}
