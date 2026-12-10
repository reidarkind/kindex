import { useId, useMemo, useState } from 'react';
import type { Analysevalg, Kjede, Sammenligning, Scenariosteg, Tall as TallT, Terskelsett } from '@kindex/motor';
import { REST_ID } from '@kindex/motor/typer';
import type { LagretMarked, LagretScenario } from '../lib/lagring';
import { nyId } from '../lib/lagring';
import { ANDELSTOLERANSE, LUKKINGER, OPERASJONER, PER_LEDD, beskriv, byggScenario, oppsplittingsfeil, salgsfeil, type Lukkingsvalg, type Operasjon } from '../lib/scenario';
import { useSprak, useT, type Ordbok } from '../i18n';
import { BegrepTekst } from './Begrep';
import { medSprak } from '../lib/sprakMotor';
import { sammenlign, useMotor, vurderScenarioEtterTerskelsett } from '../lib/motorKlient';
import { Terskelsetttabell } from './Terskelsetttabell';
import { fmt, hash, prosent, tallsprak } from '../lib/format';
import { Tall } from './Tall';
import { TallFelt } from './TallFelt';
import { Fusjonssimulering } from './Fusjonssimulering';
import { NedreGrense } from './Merkelapp';
import { notasjon } from './Notasjon';

const HHI = { skala: 10000, desimaler: 0 } as const;
/** Andel (0–1) som prosent med inntil to desimaler, på valgt språk. */
const pst = (x: number) => {
  const t = (x * 100).toLocaleString(tallsprak(), { maximumFractionDigits: 2 });
  return tallsprak().startsWith('en') ? `${t}%` : `${t} %`;
};

function Flervalg({ legend, valg, verdi, onEndre }: { legend: string; valg: { id: string; navn: string }[]; verdi: string[]; onEndre: (v: string[]) => void }) {
  return (
    <fieldset className="flervalg">
      <legend>{legend}</legend>
      {valg.map((a) => (
        <label key={a.id} className="avkryssing">
          <input type="checkbox" checked={verdi.includes(a.id)} onChange={(e) => onEndre(e.target.checked ? [...verdi, a.id] : verdi.filter((x) => x !== a.id))} /> {a.navn}
        </label>
      ))}
    </fieldset>
  );
}

function Velg({ etikett, verdi, valg, onEndre }: { etikett: string; verdi: string; valg: { id: string; navn: string }[]; onEndre: (v: string) => void }) {
  return (
    <label>
      {etikett}{' '}
      <select value={verdi} onChange={(e) => onEndre(e.target.value)}>
        {valg.map((v) => (
          <option key={v.id} value={v.id}>
            {v.navn}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Skjema for ett scenariosteg. */
function StegSkjema({ kjede, onLegg, knapp }: { kjede: Kjede; onLegg: (op: Operasjon) => void; knapp: string }) {
  const o = useT();
  const sc = o.scenario;
  const [type, settType] = useState<Operasjon['type']>('horisontal_fusjon');
  const [ledd, settLedd] = useState(kjede.ledd[0]?.id ?? '');
  const [t, settT] = useState(0);
  const [aktorer, settAktorer] = useState<string[]>([]);
  const [kjopere, settKjopere] = useState<string[]>([]);
  const [en, settEn] = useState('');
  const [to, settTo] = useState('');
  const [navn, settNavn] = useState('');
  const [andel, settAndel] = useState<number | null>(0.1);
  const [lukking, settLukking] = useState<Lukkingsvalg>('ingen');
  const [krav, settKrav] = useState<'selgerkrav' | 'kjoperkrav'>('selgerkrav');
  const [feil, settFeil] = useState<string | null>(null);
  // Oppsplitting: enhetene (null = forslaget for valgt aktør), leddparet der eierbindingen oppheves, og lenkene.
  const [enheter, settEnheter] = useState<{ navn: string; andel: number | null }[] | null>(null);
  const [vertikalT, settVertikalT] = useState('');
  const [tilgang, settTilgang] = useState<'arv' | 'apen'>('arv');
  const hjelpId = useId();
  const feilId = useId();

  const L = kjede.ledd.find((l) => l.id === ledd);
  const ti = kjede.ledd.findIndex((l) => l.id === ledd);
  const valgt = L?.aktorer.find((a) => a.id === en) ?? L?.aktorer[0];
  const rader = enheter ?? (valgt ? [1, 2].map((i) => ({ navn: `${valgt.navn} ${i}`, andel: valgt.andel / 2 })) : []);
  const sumEnheter = rader.reduce((x, e) => x + (e.andel ?? 0), 0);
  const settRad = (i: number, e: Partial<{ navn: string; andel: number | null }>) => settEnheter(rader.map((x, j) => (j === i ? { ...x, ...e } : x)));
  const naboer = ti < 0 ? [] : [ti - 1, ti].filter((p) => p >= 0 && p < kjede.leddpar.length).map((p) => ({ id: String(p), navn: sc.splitt.mot(kjede.ledd[p === ti ? ti + 1 : ti - 1]!.navn) }));
  const akt = (i: number) => kjede.ledd[i]?.aktorer.map((a) => ({ id: a.id, navn: a.navn })) ?? [];
  const leddpar = kjede.leddpar.map((p) => ({ id: String(p.t), navn: `${kjede.ledd[p.t]!.navn} → ${kjede.ledd[p.t + 1]!.navn}` }));
  const perLedd = PER_LEDD.includes(type);
  const harPar = kjede.leddpar.length > 0;
  const nullstill = () => {
    settAktorer([]);
    settKjopere([]);
    settEn('');
    settTo('');
    settFeil(null);
    settEnheter(null);
    settVertikalT('');
  };

  function lag(): Operasjon | string {
    const selgere = akt(t);
    const kj = akt(t + 1);
    switch (type) {
      case 'horisontal_fusjon':
        return aktorer.length < 2 ? sc.feil.toAktorer : { type, ledd, aktorer, ...(navn.trim() ? { navn: navn.trim() } : {}) };
      case 'vertikal_integrasjon':
        return { type, t, oppstrom: en || selgere[0]?.id || '', nedstrom: to || kj[0]?.id || '', lukking };
      case 'eksklusivavtale':
        return !aktorer.length || !kjopere.length ? sc.feil.selgerKjoper : { type, t, selgere: aktorer, kjopere, krav };
      case 'leveringsnekt':
        return !kjopere.length ? sc.feil.kjoper : { type, t, selger: en || selgere[0]?.id || '', kjopere };
      case 'nyetablering':
        return !navn.trim() ? sc.feil.navn : !(andel !== null && andel > 0 && andel < 1) ? sc.feil.andel : { type, ledd, navn: navn.trim(), andel };
      case 'exit':
        return !(en || L?.aktorer[0]) ? sc.feil.aktor : { type, ledd, aktor: en || L!.aktorer[0]!.id, ...(to ? { til: to } : {}) };
      case 'salg': {
        if (!valgt || !L || L.aktorer.length < 2) return sc.feil.toPaLeddet;
        const op = { type, ledd, selger: valgt.id, kjoper: to || L.aktorer.find((a) => a.id !== valgt.id)!.id, andel: andel ?? 0 };
        const f = salgsfeil(kjede, op);
        return f === 'andel' ? sc.feil.salgAndel(valgt.navn, pst(valgt.andel)) : f ? sc.feil.salgKjoper : op;
      }
      case 'oppsplitting': {
        if (!valgt) return sc.feil.aktor;
        const op = {
          type,
          ledd,
          aktor: valgt.id,
          nye: rader.map((e) => ({ navn: e.navn.trim(), andel: e.andel ?? 0 })),
          ...(vertikalT !== '' ? { t: Number(vertikalT) } : {}),
          ...(tilgang === 'apen' ? { tilgang } : {}),
        };
        const f = oppsplittingsfeil(kjede, op);
        if (f === 'sum') return sc.feil.splittSum(pst(sumEnheter), valgt.navn, pst(valgt.andel));
        return f === 'navn' ? sc.feil.splittNavn : f === 'positiv' ? sc.feil.splittPositiv : f === 'antall' ? sc.feil.splittAntall : f ? sc.feil.aktor : op;
      }
    }
  }

  return (
    <form
      className="steg-skjema"
      onSubmit={(e) => {
        e.preventDefault();
        const op = lag();
        if (typeof op === 'string') return settFeil(op);
        const prøve = byggScenario(kjede, [op], o.sprak);
        if ('feil' in prøve) return settFeil(prøve.feil);
        nullstill();
        settNavn('');
        onLegg(op);
      }}
    >
      <div className="skjema-rutenett">
        <label>
          {sc.type}{' '}
          <select
            value={type}
            aria-describedby={hjelpId}
            onChange={(e) => {
              settType(e.target.value as Operasjon['type']);
              nullstill();
            }}
          >
            {OPERASJONER.filter((k) => harPar || PER_LEDD.includes(k)).map((k) => (
                <option key={k} value={k}>
                  {sc.operasjon[k]}
                </option>
              ))}
          </select>
        </label>
        {perLedd ? (
          <Velg
            etikett={o.felles.ledd}
            verdi={ledd}
            valg={kjede.ledd.map((l) => ({ id: l.id, navn: l.navn }))}
            onEndre={(v) => {
              settLedd(v);
              nullstill();
            }}
          />
        ) : (
          <Velg
            etikett={sc.leddpar}
            verdi={String(t)}
            valg={leddpar}
            onEndre={(v) => {
              settT(Number(v));
              nullstill();
            }}
          />
        )}
      </div>
      <p id={hjelpId} className="steg-hjelp liten">
        {sc.hjelp[type]}
      </p>
      {type === 'horisontal_fusjon' && L && (
        <>
          <Flervalg legend={sc.fusjonerer} valg={L.aktorer} verdi={aktorer} onEndre={settAktorer} />
          <label>
            {sc.navnEtter} <input type="text" value={navn} placeholder="A + B" onChange={(e) => settNavn(e.target.value)} />
          </label>
        </>
      )}
      {type === 'vertikal_integrasjon' && (
        <div className="skjema-rutenett">
          <Velg etikett={sc.oppstroms} verdi={en || akt(t)[0]?.id || ''} valg={akt(t)} onEndre={settEn} />
          <Velg etikett={sc.nedstroms} verdi={to || akt(t + 1)[0]?.id || ''} valg={akt(t + 1)} onEndre={settTo} />
          <Velg
            etikett={sc.lukkingEtikett}
            verdi={lukking}
            valg={LUKKINGER.map((k) => ({ id: k, navn: sc.lukking[k]! }))}
            onEndre={(v) => settLukking(v as Lukkingsvalg)}
          />
        </div>
      )}
      {type === 'eksklusivavtale' && (
        <>
          <Velg
            etikett={sc.krav}
            verdi={krav}
            valg={[
              { id: 'selgerkrav', navn: sc.selgerkrav },
              { id: 'kjoperkrav', navn: sc.kjoperkrav },
            ]}
            onEndre={(v) => settKrav(v as 'selgerkrav' | 'kjoperkrav')}
          />
          <div className="to-kolonner">
            <Flervalg legend={sc.selgere} valg={akt(t)} verdi={aktorer} onEndre={settAktorer} />
            <Flervalg legend={sc.kjopere} valg={akt(t + 1)} verdi={kjopere} onEndre={settKjopere} />
          </div>
        </>
      )}
      {type === 'leveringsnekt' && (
        <>
          <Velg etikett={sc.nekter} verdi={en || akt(t)[0]?.id || ''} valg={akt(t)} onEndre={settEn} />
          <Flervalg legend={sc.nektes} valg={akt(t + 1)} verdi={kjopere} onEndre={settKjopere} />
        </>
      )}
      {type === 'nyetablering' && (
        <div className="skjema-rutenett">
          <label>
            {o.felles.navn} <input type="text" value={navn} onChange={(e) => settNavn(e.target.value)} />
          </label>
          <label>
            {sc.andelPst} <TallFelt verdi={andel} skala={100} min={0} max={100} onEndre={settAndel} />
          </label>
          <p className="dempet liten">{sc.nyHjelp}</p>
        </div>
      )}
      {type === 'exit' && L && (
        <div className="skjema-rutenett">
          <Velg etikett={sc.gaarUt} verdi={en || L.aktorer[0]?.id || ''} valg={L.aktorer} onEndre={settEn} />
          <Velg etikett={sc.gaarTil} verdi={to} valg={[{ id: '', navn: sc.proporsjonalt }, ...L.aktorer.filter((a) => a.id !== (en || L.aktorer[0]?.id))]} onEndre={settTo} />
        </div>
      )}
      {type === 'salg' && L && valgt && (
        <>
          <div className="skjema-rutenett">
            <Velg
              etikett={sc.salg.selger}
              verdi={valgt.id}
              valg={L.aktorer}
              onEndre={(v) => {
                settEn(v);
                if (v === to) settTo('');
                settFeil(null);
              }}
            />
            <Velg etikett={sc.salg.kjoper} verdi={to || L.aktorer.find((a) => a.id !== valgt.id)?.id || ''} valg={L.aktorer.filter((a) => a.id !== valgt.id)} onEndre={settTo} />
            <label>
              {sc.salg.andel} <TallFelt verdi={andel} skala={100} min={0} max={100} onEndre={settAndel} />
            </label>
          </div>
          <p className="dempet liten">
            {sc.salg.hjelp(valgt.navn, pst(valgt.andel))}
          </p>
        </>
      )}
      {type === 'oppsplitting' && L && valgt && (
        <>
          <Velg
            etikett={sc.splitt.aktor}
            verdi={valgt.id}
            valg={L.aktorer}
            onEndre={(v) => {
              settEn(v);
              settEnheter(null);
              settFeil(null);
            }}
          />
          <fieldset className="enheter">
            <legend>{sc.splitt.enheter}</legend>
            <p className="dempet liten">{sc.splitt.enheterHjelp(valgt.navn, pst(valgt.andel))}</p>
            <ol>
              {rader.map((e, i) => (
                <li key={`${valgt.id}-${i}-${rader.length}`}>
                  <label>
                    {sc.splitt.navn(i + 1)} <input type="text" value={e.navn} onChange={(x) => settRad(i, { navn: x.target.value })} />
                  </label>
                  <label>
                    {sc.splitt.andel(i + 1)} <TallFelt verdi={e.andel} skala={100} min={0} max={100} onEndre={(x) => settRad(i, { andel: x })} />
                  </label>
                  {rader.length > 2 && (
                    <button type="button" className="lenkeknapp fare" aria-label={sc.splitt.fjernNr(i + 1)} onClick={() => settEnheter(rader.filter((_, j) => j !== i))}>
                      {o.felles.fjern}
                    </button>
                  )}
                </li>
              ))}
            </ol>
            <p className={Math.abs(sumEnheter - valgt.andel) > ANDELSTOLERANSE ? 'enhetssum avvik' : 'enhetssum'} role="status">
              {sc.splitt.sum(pst(sumEnheter), pst(valgt.andel))}
            </p>
            <div className="knapperad">
              <button type="button" className="sekundær" onClick={() => settEnheter([...rader, { navn: `${valgt.navn} ${rader.length + 1}`, andel: null }])}>
                {sc.splitt.leggTil}
              </button>
              {rader.length > 0 && Math.abs(sumEnheter - valgt.andel) > ANDELSTOLERANSE && (
                <button
                  type="button"
                  className="lenkeknapp"
                  onClick={() => {
                    const andre = rader.slice(0, -1).reduce((x, e) => x + (e.andel ?? 0), 0);
                    settEnheter(rader.map((e, j) => (j === rader.length - 1 ? { ...e, andel: Math.max(0, valgt.andel - andre) } : e)));
                  }}
                >
                  {sc.splitt.resten}
                </button>
              )}
            </div>
          </fieldset>
          <div className="skjema-rutenett">
            {naboer.length > 0 && <Velg etikett={sc.splitt.eierbinding} verdi={vertikalT} valg={[{ id: '', navn: sc.splitt.ingenEierbinding }, ...naboer]} onEndre={settVertikalT} />}
            {kjede.leddpar.length > 0 && (
              <Velg
                etikett={sc.splitt.lenker}
                verdi={tilgang}
                valg={[
                  { id: 'arv', navn: sc.splitt.arv },
                  { id: 'apen', navn: sc.splitt.apen },
                ]}
                onEndre={(v) => settTilgang(v as 'arv' | 'apen')}
              />
            )}
          </div>
          {naboer.length > 0 && <p className="dempet liten">{sc.splitt.eierbindingHjelp}</p>}
        </>
      )}
      {feil && (
        <p className="feil" role="alert" id={feilId}>
          {feil}
        </p>
      )}
      <button type="submit" aria-describedby={feil ? feilId : undefined}>
        {knapp}
      </button>
    </form>
  );
}

type Bygget = { s: LagretScenario; kjede: Kjede | null; feil?: string };

export function byggAlle(m: LagretMarked, o?: Ordbok): Bygget[] {
  return m.scenarier.map((s) => {
    if (!s.steg) return { s, kjede: s.kjede };
    const r = byggScenario(m.kjede, s.steg, o?.sprak);
    return 'feil' in r ? { s, kjede: null, feil: o ? o.scenario.stegFeil(r.steg + 1, r.feil) : r.feil } : { s, kjede: r.kjede };
  });
}

/** Holder lagrede scenariokjeder i takt med markedet. */
export function oppdaterScenarier(m: LagretMarked, o: Ordbok): LagretMarked {
  return {
    ...m,
    scenarier: byggAlle(m).map(({ s, kjede }) => (kjede && s.steg ? { ...s, kjede, endringer: s.steg.map((op) => beskriv(m.kjede, op, o)) } : s)),
  };
}

function Delta({ t, v = HHI }: { t: TallT | null | undefined; v?: object }) {
  return <Tall tall={t} {...v} />;
}

function Sammenligningstabell({ kjede, rader }: { kjede: Kjede; rader: { s: LagretScenario; r: Sammenligning }[] }) {
  const o = useT();
  const sc = o.scenario;
  const for_ = rader[0]!.r.for;
  return (
    <div className="rull">
      <table className="tabell sammenligningstabell">
        <caption>{sc.sideVedSide}</caption>
        <thead>
          <tr>
            <th scope="col">{sc.mal}</th>
            <th scope="col" className="tall">
              {sc.for}
            </th>
            {rader.map(({ s }) => (
              <th key={s.id} scope="col" className="tall">
                {s.navn}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">K (nats)</th>
            <td className="tall">
              <Tall tall={for_.kjedemal.K} desimaler={3} />
            </td>
            {rader.map(({ s, r }) => (
              <td key={s.id} className="tall">
                <Tall tall={r.etter.kjedemal.K} desimaler={3} />
                <div className="liten">
                  Δ <Delta t={r.deltaK} v={{ desimaler: 3 }} />
                </div>
              </td>
            ))}
          </tr>
          {kjede.ledd.map((l, t) => (
            <tr key={`hhi-${l.id}`}>
              <th scope="row">{sc.hhiRad(l.navn)}</th>
              <td className="tall">
                <Tall tall={for_.ledd[t]?.HHI} {...HHI} kontekst={l.navn} />
              </td>
              {rader.map(({ s, r }) => (
                <td key={s.id} className="tall">
                  <Tall tall={r.etter.ledd[t]?.HHI} {...HHI} kontekst={l.navn} />
                  <div className="liten">
                    Δ <Delta t={r.ledd[t]?.deltaHHI} />
                  </div>
                </td>
              ))}
            </tr>
          ))}
          {kjede.ledd.map((l, t) => (
            <tr key={`h-${l.id}`}>
              <th scope="row">{notasjon(sc.hRad(l.navn))}</th>
              <td className="tall">
                <Tall tall={for_.ledd[t]?.h} desimaler={3} kontekst={l.navn} />
              </td>
              {rader.map(({ s, r }) => (
                <td key={s.id} className="tall">
                  <Tall tall={r.etter.ledd[t]?.h} desimaler={3} kontekst={l.navn} />
                  <div className="liten">
                    Δ <Delta t={r.ledd[t]?.deltah} v={{ desimaler: 3 }} />
                  </div>
                </td>
              ))}
            </tr>
          ))}
          {kjede.ledd.slice(0, -1).map((l, t) => (
            <tr key={`i-${l.id}`}>
              <th scope="row">{notasjon(sc.iRad(l.navn, kjede.ledd[t + 1]!.navn))}</th>
              <td className="tall">
                <Tall tall={for_.ledd[t]?.I} desimaler={3} />
              </td>
              {rader.map(({ s, r }) => (
                <td key={s.id} className="tall">
                  <Tall tall={r.etter.ledd[t]?.I} desimaler={3} />
                  <div className="liten">
                    Δ <Delta t={r.ledd[t]?.deltaI} v={{ desimaler: 3 }} />
                  </div>
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">{sc.tilgangstap}</th>
            <td className="tall">–</td>
            {rader.map(({ s, r }) => (
              <td key={s.id} className="tall">
                {r.lukking ? (
                  r.lukking.deltaCS ? (
                    <Tall tall={r.lukking.deltaCS} desimaler={2} suffiks={sc.krPerEnhet} />
                  ) : (
                    <Tall tall={r.lukking.alfaDeltaCS} desimaler={3} suffiks=" nats" />
                  )
                ) : (
                  <span className="dempet">{sc.ingenLukking}</span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/**
 * Scenariet under alle terskelsettene (motoren: vurderScenarioEtterTerskelsett), uansett hvilke som
 * er valgt i analysene. De valgte utheves; egne terskler får en egen rad når de er slått på.
 */
function EtterTerskelsett({ kjede, steg, valg }: { kjede: Kjede; steg: Scenariosteg[]; valg: Analysevalg }) {
  const o = useT();
  const t = o.terskelrad;
  const { sprak } = useSprak();
  const valgteSett = valg.terskelsett ?? ['eu2026'];
  const egne = valgteSett.filter((x): x is Terskelsett => typeof x !== 'string');
  const valgte = new Set(valgteSett.map((x) => (typeof x === 'string' ? x : x.id)));
  const motorvalg = { sprak, ...(egne.length ? { egne } : {}) };
  const res = useMotor(steg.length ? hash(JSON.stringify([kjede, steg, motorvalg])) : null, () => vurderScenarioEtterTerskelsett(kjede, steg, motorvalg));
  const id = `terskelsett-${hash(JSON.stringify(steg))}`;
  return (
    <section aria-labelledby={id}>
      <h4 id={id}>{t.tittel}</h4>
      <p className="dempet liten">{t.ingressScenario}</p>
      {!steg.length ? (
        <p className="dempet">{t.ikkeSteg}</p>
      ) : res.status === 'laster' ? (
        <p className="laster" role="status">
          {t.regner}
        </p>
      ) : res.status === 'feil' ? (
        <p className="feil" role="alert">
          {t.feil(res.feil)}
        </p>
      ) : (
        <Terskelsetttabell v={res.data} valgte={valgte} tittelId={id} />
      )}
    </section>
  );
}

function Detaljer({
  kjede,
  s,
  r,
  valg,
  onSimulering,
}: {
  kjede: Kjede;
  s: LagretScenario;
  r: Sammenligning;
  valg: Analysevalg;
  onSimulering: (o: NonNullable<LagretScenario['simulering']>) => void;
}) {
  const o = useT();
  const sc = o.scenario;
  const navn = (t: number) => {
    const m = new Map(kjede.ledd[t]?.aktorer.map((a) => [a.id, a.navn]));
    for (const a of r.etter.ledd[t]?.aktorer ?? []) if (!m.has(a.id)) m.set(a.id, a.navn);
    return (id: string) => (id === REST_ID ? o.felles.uobservertRest : (m.get(id) ?? id));
  };
  const fusjoner = (s.steg ?? []).map((op, i) => ({ op, i })).filter((x): x is { op: Extract<Operasjon, { type: 'horisontal_fusjon' }>; i: number } => x.op.type === 'horisontal_fusjon');
  return (
    <div>
      {r.status === 'feil' && (
        <div className="feil" role="alert">
          {sc.stoppet}
          <ul>
            {r.feil.map((f, i) => (
              <li key={i}>{notasjon(f.tekst)}</li>
            ))}
          </ul>
        </div>
      )}
      <h4>{sc.hva}</h4>
      <ul>
        {r.oppsummering.map((o, i) => (
          <li key={i}>{notasjon(o)}</li>
        ))}
      </ul>
      {r.ledd.some((l) => l.andeler.length > 0) && (
        <>
          <h5>{sc.endredeAndeler}</h5>
          <div className="rull">
            <table className="tabell smal">
              <thead>
                <tr>
                  <th scope="col">{o.felles.ledd}</th>
                  <th scope="col">{o.felles.aktor}</th>
                  <th scope="col" className="tall">
                    {sc.for}
                  </th>
                  <th scope="col" className="tall">
                    {sc.etter}
                  </th>
                </tr>
              </thead>
              <tbody>
                {r.ledd.flatMap((l) =>
                  l.andeler.map((a) => (
                    <tr key={`${l.id}-${a.id}`}>
                      <td>{l.navn}</td>
                      <td>{a.navn}</td>
                      <td className="tall">{a.for === null ? '–' : prosent(a.for)}</td>
                      <td className="tall">{a.etter === null ? '–' : prosent(a.etter)}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
      {r.leddpar.some((p) => p.lenker.length || p.nyeDodeLenker.length || p.borteDodeLenker.length) && (
        <>
          <h5>{sc.endredeLenker}</h5>
          <ul>
            {r.leddpar.flatMap((p) => [
              ...p.lenker.map((l) => (
                <li key={`l-${p.t}-${l.fra}-${l.til}`}>
                  {navn(p.t)(l.fra)} → {navn(p.t + 1)(l.til)}: {fmt(l.for, 2)} → {fmt(l.etter, 2)} {l.etter === 0 ? sc.stengt : l.etter === 1 ? sc.apen : sc.hemmet}
                </li>
              )),
              ...p.nyeDodeLenker.map((l) => (
                <li key={`d-${p.t}-${l.fra}-${l.til}`}>
                  {sc.nyDod}: {navn(p.t)(l.fra)} → {navn(p.t + 1)(l.til)}
                </li>
              )),
              ...p.borteDodeLenker.map((l) => (
                <li key={`b-${p.t}-${l.fra}-${l.til}`}>
                  {sc.ikkeDod}: {navn(p.t)(l.fra)} → {navn(p.t + 1)(l.til)}
                </li>
              )),
            ])}
          </ul>
        </>
      )}
      {r.ledd.some((l) => l.terskler.length) && (
        <>
          <h5>{sc.terskel}</h5>
          <ul>
            {r.ledd.flatMap((l) =>
              l.terskler.map((v) => (
                <li key={`${l.id}-${v.sett}`}>
                  <strong>
                    {l.navn}, {v.navn}:
                  </strong>{' '}
                  {notasjon(v.tekst)} {sc.nivaEtter(v.nivaEtter)}
                  {!v.sikker && sc.usikkert}
                  {v.merknad && <div className="dempet liten">{notasjon(v.merknad)}</div>}
                </li>
              )),
            )}
          </ul>
        </>
      )}
      <EtterTerskelsett kjede={kjede} steg={r.steg} valg={valg} />
      {r.ledd.some((l) => l.markup.length) && (
        <details>
          <summary>
            {sc.markup} <NedreGrense />
          </summary>
          <table className="tabell smal">
            <thead>
              <tr>
                <th scope="col">{o.felles.ledd}</th>
                <th scope="col">{sc.form}</th>
                <th scope="col" className="tall">
                  {sc.dHHI}
                </th>
                <th scope="col" className="tall">
                  {sc.dEntropi}
                </th>
              </tr>
            </thead>
            <tbody>
              {r.ledd.flatMap((l) =>
                l.markup.map((m) => (
                  <tr key={`${l.id}-${m.form}`}>
                    <td>{l.navn}</td>
                    <td>{o.form[m.form]}</td>
                    <td className="tall">
                      <Tall tall={m.deltaGrenseHHI} desimaler={3} />
                    </td>
                    <td className="tall">
                      <Tall tall={m.deltaGrenseEntropi} desimaler={3} />
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </details>
      )}
      {r.lukking && (
        <section className="panel lukking">
          <h5>
            <BegrepTekst>{sc.lukkingTittel}</BegrepTekst>
          </h5>
          <p>
            {sc.lukketMasse} <Tall tall={r.lukking.q} {...{ skala: 100, desimaler: 2, suffiks: ' %' }} />. α·ΔCS = <Tall tall={r.lukking.alfaDeltaCS} desimaler={4} /> nats
            {r.lukking.deltaCS && (
              <>
                , ΔCS = <Tall tall={r.lukking.deltaCS} desimaler={2} suffiks={sc.krPerEnhetLang} />
              </>
            )}
            {r.lukking.kGulv && (
              <>
                . {sc.gulv} <Tall tall={r.lukking.kGulv} desimaler={4} />
              </>
            )}
            .
          </p>
          <p className="dempet liten">{notasjon(r.lukking.merknad)}</p>
        </section>
      )}
      {fusjoner.map(({ op, i }) => {
        const for_ = byggScenario(kjede, (s.steg ?? []).slice(0, i));
        const ledd = 'kjede' in for_ ? for_.kjede.ledd.find((l) => l.id === op.ledd) : undefined;
        return ledd ? <Fusjonssimulering key={i} ledd={ledd} aktorer={op.aktorer} navn={op.navn} oppsett={s.simulering} onOppsett={onSimulering} /> : null;
      })}
    </div>
  );
}

function Sammenligninger({ marked, bygget, valg: valg0, onEndre }: { marked: LagretMarked; bygget: Bygget[]; valg: Analysevalg; onEndre: (m: LagretMarked) => void }) {
  const o = useT();
  const sc = o.scenario;
  const { sprak } = useSprak();
  const valg = medSprak(valg0, sprak);
  const synlige = bygget.filter((b) => b.kjede && b.s.vis !== false);
  const nokkel = synlige.length ? hash(JSON.stringify([marked.kjede, synlige.map((b) => b.kjede), valg])) : null;
  const res = useMotor(nokkel, () => Promise.all(synlige.map((b) => sammenlign(marked.kjede, b.kjede!, valg))));
  if (!synlige.length) return <p className="dempet">{sc.ingenValgt}</p>;
  if (res.status === 'laster')
    return (
      <p className="laster" role="status">
        {sc.sammenligner(synlige.length)}
      </p>
    );
  if (res.status === 'feil')
    return (
      <p className="feil" role="alert">
        {sc.feilet(res.feil)}
      </p>
    );
  if (res.data.length !== synlige.length) return null;
  const rader = synlige.map((b, i) => ({ s: b.s, r: res.data[i]! }));
  const settSim = (id: string, o: NonNullable<LagretScenario['simulering']>) => onEndre({ ...marked, scenarier: marked.scenarier.map((x) => (x.id === id ? { ...x, simulering: o } : x)) });
  return (
    <>
      <Sammenligningstabell kjede={marked.kjede} rader={rader.filter((x) => x.r.status === 'ok')} />
      <p className="dempet liten">
        <BegrepTekst>{sc.ikkeKronetall}</BegrepTekst>
      </p>
      <div className="scenario-detaljer">
        {rader.map(({ s, r }) => (
          <article key={s.id} className="panel">
            <h3>{s.navn}</h3>
            <Detaljer kjede={marked.kjede} s={s} r={r} valg={valg} onSimulering={(o) => settSim(s.id, o)} />
          </article>
        ))}
      </div>
    </>
  );
}

/** Scenarier fra et marked (funksjon 4 og 5): lag, endre og sammenlign side ved side. */
export function Scenarier({ marked, valg, onEndre }: { marked: LagretMarked; valg: Analysevalg; onEndre: (m: LagretMarked) => void }) {
  const o = useT();
  const sc = o.scenario;
  const bygget = useMemo(() => byggAlle(marked, o), [marked, o]);
  const [leggTil, settLeggTil] = useState<string | null>(null);
  const endre = (id: string, f: (s: LagretScenario) => LagretScenario) => onEndre(oppdaterScenarier({ ...marked, scenarier: marked.scenarier.map((s) => (s.id === id ? f(s) : s)) }, o));

  const nytt = (op: Operasjon) => {
    const s: LagretScenario = { id: nyId(), navn: beskriv(marked.kjede, op, o), kjede: marked.kjede, endringer: [], steg: [op], vis: true };
    onEndre(oppdaterScenarier({ ...marked, scenarier: [...marked.scenarier, s] }, o));
  };

  return (
    <div className="scenarier">
      <section className="panel" aria-labelledby="nytt-t">
        <h2 id="nytt-t">{sc.nytt}</h2>
        {marked.kjede.ledd.length === 0 ? <p className="dempet">{sc.leggInnForst}</p> : <StegSkjema kjede={marked.kjede} onLegg={nytt} knapp={sc.lag} />}
      </section>
      {bygget.length > 0 && (
        <section aria-labelledby="liste-t">
          <h2 id="liste-t">{sc.scenarier}</h2>
          <ul className="scenarioliste">
            {bygget.map(({ s, kjede, feil }) => (
              <li key={s.id} className="panel">
                <div className="scenario-topp">
                  <label className="avkryssing">
                    <input type="checkbox" checked={s.vis !== false} onChange={(e) => endre(s.id, (x) => ({ ...x, vis: e.target.checked }))} disabled={!kjede} /> {sc.sammenlign}
                  </label>
                  <input type="text" className="scenario-navn" aria-label={sc.navn} value={s.navn} onChange={(e) => endre(s.id, (x) => ({ ...x, navn: e.target.value }))} />
                  <button
                    type="button"
                    className="lenkeknapp fare"
                    aria-label={sc.slettNavn(s.navn)}
                    // Ingen bekreftelse: Angre på markedssiden henter scenariet tilbake.
                    onClick={() => onEndre({ ...marked, scenarier: marked.scenarier.filter((x) => x.id !== s.id) })}
                  >
                    {o.felles.slett}
                  </button>
                </div>
                <ol className="stegliste">
                  {(s.steg ?? []).map((op, i) => (
                    <li key={i}>{beskriv(marked.kjede, op, o)}</li>
                  ))}
                  {!s.steg && s.endringer.map((e, i) => <li key={i}>{e}</li>)}
                </ol>
                {feil && (
                  <p className="feil" role="alert">
                    {feil}
                  </p>
                )}
                {s.steg && (
                  <div className="knapperad">
                    <button type="button" className="sekundær" onClick={() => settLeggTil(leggTil === s.id ? null : s.id)} aria-expanded={leggTil === s.id}>
                      {sc.leggTilSteg}
                    </button>
                    {s.steg.length > 1 && (
                      <button type="button" className="lenkeknapp" onClick={() => endre(s.id, (x) => ({ ...x, steg: x.steg!.slice(0, -1) }))}>
                        {sc.fjernSiste}
                      </button>
                    )}
                  </div>
                )}
                {leggTil === s.id && kjede && (
                  <StegSkjema
                    kjede={kjede}
                    knapp={sc.leggTilSteget}
                    onLegg={(op) => {
                      endre(s.id, (x) => ({ ...x, steg: [...(x.steg ?? []), op] }));
                      settLeggTil(null);
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {bygget.length > 0 && (
        <section aria-labelledby="samm-t">
          <h2 id="samm-t">{sc.sammenligning}</h2>
          <Sammenligninger marked={marked} bygget={bygget} valg={valg} onEndre={onEndre} />
        </section>
      )}
    </div>
  );
}
