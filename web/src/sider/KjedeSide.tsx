import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Analysevalg, Kjede, Restantakelse } from '@kindex/motor';
import { hentKatalog, hentKjedefil } from '../lib/katalog';
import { hentSakskatalog } from '../lib/saker';
import { useLast } from '../lib/bruk';
import { analyser, useMotor } from '../lib/motorKlient';
import { terskelvalg, useInnstillinger } from '../lib/innstillinger';
import { lagre, nyId } from '../lib/lagring';
import { hash } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { medSprak } from '../lib/sprakMotor';
import { katalogkjedePaSprak, kjedePaSprak, kjedeTilKopi } from '../lib/sprakdata';
import { useTittel } from '../lib/tittel';
import { Kjedediagram } from '../komponenter/Kjedediagram';
import { AnalyseVisning } from '../komponenter/AnalyseVisning';
import { Historikk } from '../komponenter/Historikk';
import { Folsomhet } from '../komponenter/Folsomhet';
import { Analyseinnstillinger, Analysestatus } from '../komponenter/Analyseinnstillinger';
import { Sideinnhold } from '../komponenter/Sideinnhold';

function lastNed(kjede: Kjede) {
  const blob = new Blob([JSON.stringify(kjede, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${kjede.id}-${kjede.aar}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function KjedeSide() {
  const { kjedeId = '', aar } = useParams();
  const nav = useNavigate();
  const o = useT();
  const { sprak } = useSprak();
  const katalog = useLast(hentKatalog, []);
  const råOppforing = katalog.status === 'ok' ? katalog.data.kjeder.find((k) => k.id === kjedeId) : undefined;
  const oppforing = useMemo(() => råOppforing && katalogkjedePaSprak(råOppforing, sprak), [råOppforing, sprak]);
  const år = oppforing ? [...oppforing.aar].sort((a, b) => a.aar - b.aar) : [];
  const valgtAar = aar ? Number(aar) : år[år.length - 1]?.aar;
  const fil = år.find((a) => a.aar === valgtAar)?.fil;
  const kjede = useLast(() => (fil ? hentKjedefil(fil) : Promise.reject(new Error(o.kjede.aaretFinnesIkke))), [fil]);
  const [rest, settRest] = useState<Restantakelse | ''>('');
  const inn = useInnstillinger();
  const valg: Analysevalg = medSprak({ ...terskelvalg(inn, o), ...(rest ? { restantakelse: rest } : {}) }, sprak);
  // Kjeden som lastet (lagres og lastes ned) og kjeden med tekstene på valgt språk (vises og analyseres).
  const rå = kjede.status === 'ok' ? kjede.data : null;
  const k = useMemo(() => rå && kjedePaSprak(rå, sprak), [rå, sprak]);
  const nokkel = k ? `katalog:${kjedeId}:${valgtAar}:${hash(JSON.stringify(valg))}` : null;
  // Analysen følger kjeden den ble regnet for, så forrige år kan stå igjen (dempet) mens neste lastes.
  const analyse = useMotor(nokkel, () => analyser(k!, valg, { nokkel: `katalog:${kjedeId}:${valgtAar}` }).then((a) => ({ kjedeId, kjede: k!, analyse: a })));
  const par = analyse.status === 'ok' ? analyse.data : analyse.status === 'laster' ? analyse.forrige : undefined;
  const vist = par?.kjedeId === kjedeId ? par : undefined;
  const utdatert = !!vist && (analyse.status !== 'ok' || vist.kjede !== k);
  const [kopierer, settKopierer] = useState(false);
  const sakskatalog = useLast(hentSakskatalog, []);
  const saker = sakskatalog.status === 'ok' ? sakskatalog.data.saker.filter((s) => s.katalogkjede === kjedeId) : [];

  const navn = oppforing ? oppforing.navn : '';
  useTittel(oppforing ? `${navn}${valgtAar ? ` ${valgtAar}` : ''}` : o.katalog.tittel);

  if (katalog.status === 'laster')
    return (
      <p className="laster" role="status">
        {o.katalog.laster}
      </p>
    );
  if (katalog.status === 'feil')
    return (
      <p className="feil" role="alert">
        {o.katalog.feil(katalog.feil)}
      </p>
    );
  if (!oppforing)
    return (
      <section>
        <h1>{o.kjede.fantIkke}</h1>
        <p>
          {o.kjede.fantIkkeTekst(kjedeId)} <Link to="/katalog">{o.ikkeFunnet.tilKatalogen}</Link>
        </p>
      </section>
    );
  if (aar && !fil)
    return (
      <section>
        <h1>{navn}</h1>
        <p className="feil" role="alert">
          {o.kjede.ingenTallFor(aar)} {år.map((a, i) => (
            <span key={a.aar}>
              {i > 0 && ', '}
              <Link to={`/katalog/${kjedeId}/${a.aar}`}>{a.aar}</Link>
            </span>
          ))}
          .
        </p>
      </section>
    );

  const velgAar = (a: number) => nav(`/katalog/${kjedeId}/${a}`);
  // Kjeden som vises: den valgte, eller forrige år mens den valgte lastes.
  const d = k ?? vist?.kjede ?? null;
  const i = år.findIndex((a) => a.aar === valgtAar);

  async function kopier() {
    if (!k || !rå) return;
    settKopierer(true);
    const id = nyId();
    await lagre({ id, navn: `${k.navn} ${k.aar}`, endret: '', kjede: kjedeTilKopi(rå, sprak), scenarier: [] });
    nav(`/mine/${id}`);
  }

  return (
    <article className="kjedeside">
      <nav className="brødsmuler" aria-label={o.kjede.brodsmuler}>
        <Link to="/katalog">{o.katalog.tittel}</Link> › {navn}
      </nav>
      <h1>
        {navn} <span className="aar">{valgtAar}</span>
      </h1>
      <p className="ingress">{sprak === 'en' ? oppforing.beskrivelse : (k?.beskrivelse ?? oppforing.beskrivelse)}</p>
      {saker.length > 0 && (
        <p className="kjedesaker">
          {o.saker.kjedeSaker}:{' '}
          {saker.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ', '}
              <Link to={`/saker/${s.id}`}>{sprak === 'en' ? (s.tittel.en ?? s.tittel.nb) : s.tittel.nb}</Link> ({s.aar})
            </span>
          ))}
        </p>
      )}
      {kjedeId === 'dagligvare' && (
        <p className="kjedesaker">
          {o.kjede.grossistLenke} <Link to="/grossisttilgang">{o.kjede.grossistLenkeTekst}</Link>.
        </p>
      )}
      <div className="knapperad">
        <label>
          {o.felles.aar}{' '}
          <select value={valgtAar} onChange={(e) => velgAar(Number(e.target.value))}>
            {år.map((a) => (
              <option key={a.aar} value={a.aar}>
                {a.aar}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="sekundær" disabled={i <= 0} onClick={() => velgAar(år[i - 1]!.aar)} aria-label={o.kjede.forrigeAar}>
          ‹
        </button>
        <button type="button" className="sekundær" disabled={i >= år.length - 1} onClick={() => velgAar(år[i + 1]!.aar)} aria-label={o.kjede.nesteAar}>
          ›
        </button>
        <span className="mellomrom" />
        <button type="button" onClick={kopier} disabled={!k || kopierer}>
          {o.kjede.kopier}
        </button>
        <button type="button" className="sekundær" onClick={() => rå && lastNed(rå)} disabled={!rå}>
          {o.kjede.lastNed}
        </button>
      </div>
      {kjede.status === 'feil' && (
        <p className="feil" role="alert">
          {o.kjede.filFeil(kjede.feil)}
        </p>
      )}
      {kjede.status === 'laster' && !vist && (
        <p className="laster" role="status">
          {o.katalog.laster}
        </p>
      )}
      {d && (
        <div className="side-med-innhold">
          <Sideinnhold
            punkter={[
              { id: 'kjeden', navn: o.kjede.innhold.kjeden },
              { id: 'kort-fortalt-t', navn: o.analyse.kortFortalt },
              { id: 'nokkel-t', navn: o.analyse.nokkeltall },
              { id: 'nivaer-t', navn: o.analyse.treNivaer },
              { id: 'kjedemarkup-t', navn: o.analyse.kjedemarkup },
              { id: 'per-ledd', navn: o.analyse.perLedd },
              { id: 'per-leddpar', navn: o.kjede.innhold.leddpar },
              { id: 'kilder-og-dekning', navn: o.kjede.innhold.kilder },
              { id: 'historikk-t', navn: o.kjede.historikk },
              { id: 'folsomhet', navn: o.kjede.folsomhet },
            ]}
          />
          <div className="side-hoveddel">
          <div id="kjeden" tabIndex={-1} role="group" aria-label={o.kjede.innhold.kjeden} className={utdatert ? 'utdatert' : undefined} aria-busy={utdatert}>
            <Kjedediagram kjede={d} analyse={vist?.analyse} />
          </div>
          <Analyseinnstillinger
            restantakelse={rest}
            onRestantakelse={settRest}
            harRest={d.ledd.some((l) => (l.dekningsgrad ?? l.aktorer.reduce((s, a) => s + a.andel, 0)) < 1 - 1e-9)}
          />
          <Analysestatus tilstand={analyse} />
          {vist && (
            <div className={utdatert ? 'utdatert' : undefined} aria-busy={utdatert}>
              <AnalyseVisning kjede={vist.kjede} analyse={vist.analyse} />
            </div>
          )}
          <section aria-labelledby="historikk-t">
            <h2 id="historikk-t" tabIndex={-1}>
              {o.kjede.historikk}
            </h2>
            <Historikk oppforing={oppforing} valgtAar={valgtAar ?? 0} onVelgAar={velgAar} />
          </section>
          <details className="seksjon" id="folsomhet">
            <summary>
              <h2>
                {o.kjede.folsomhet} <span className="faguttrykk">{o.kjede.folsomhetFag}</span>
              </h2>
            </summary>
            <Folsomhet kjede={d} />
          </details>
          <p className="dempet liten">
            {o.kjede.restIKatalogen}: {d.ledd.map((l) => `${l.navn}: ${o.restantakelse[l.restantakelse ?? 'som_observert']?.toLowerCase()}`).join(' · ')}
          </p>
          </div>
        </div>
      )}
    </article>
  );
}
