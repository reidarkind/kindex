import { useMemo, useState } from 'react';
import type { Fusjonsvalg, Ledd, Parameterspenn, Simuleringsresultat } from '@kindex/motor';
import { STANDARDSPENN } from '@kindex/motor/markup';
import { kall, useMotor } from '../lib/motorKlient';
import type { Simuleringsoppsett } from '../lib/lagring';
import { fmt, hash, prosent } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { BegrepTekst } from './Begrep';
import { medSprak } from '../lib/sprakMotor';
import { Tall } from './Tall';
import { Merkelapp } from './Merkelapp';
import { TallFelt } from './TallFelt';
import { notasjon } from './Notasjon';

type Mal = 'tap' | 'snittpris' | 'kompenserende' | 'velferd';
const MALER: Mal[] = ['tap', 'snittpris', 'kompenserende', 'velferd'];

/** Standardoppsett fra leddet: formen og spennene leddet har, ellers standardspennene. */
export function standardOppsett(ledd: Ledd): Simuleringsoppsett {
  const form = ledd.konkurranseform === 'ukjent' ? 'logit' : ledd.konkurranseform;
  const p = ledd.parameter;
  let parameter: Parameterspenn;
  if (form === 'logit') parameter = p && p.type === 'epsilon' ? p : { min: 2, max: 4, sentral: 2.5, type: 'epsilon' };
  else if (form === 'cournot') parameter = p ?? { ...STANDARDSPENN.cournot.parameter!, type: 'epsilon' };
  else parameter = p && p.type !== 'alpha' ? p : { ...STANDARDSPENN.ces.parameter!, type: 'sigma' };
  const u = ledd.utenforandel;
  return {
    form,
    parameter,
    utenforandel: u && u.min > 0 ? u : { min: 0.02, max: 0.3, sentral: 0.1 },
    ...(ledd.markedsstorrelseMnok !== undefined ? { markedsstorrelseMnok: ledd.markedsstorrelseMnok } : {}),
  };
}

function Spenn({ navn, verdi, onEndre, skala = 1 }: { navn: string; verdi: Parameterspenn; onEndre: (p: Parameterspenn) => void; skala?: number }) {
  const m = useT().simulering;
  return (
    <fieldset className="spenn-gruppe">
      <legend>{navn}</legend>
      <span className="spenn">
        <TallFelt verdi={verdi.min} skala={skala} aria-label={m.minste(navn)} onEndre={(x) => x !== null && onEndre({ ...verdi, min: x })} />
        <span aria-hidden="true">–</span>
        <TallFelt verdi={verdi.max} skala={skala} aria-label={m.storste(navn)} onEndre={(x) => x !== null && onEndre({ ...verdi, max: x })} />
        <span className="dempet">{m.sentralt.trim()}</span>
        <TallFelt verdi={verdi.sentral ?? null} skala={skala} aria-label={m.sentral(navn)} placeholder="–" onEndre={(x) => onEndre({ ...verdi, sentral: x ?? undefined })} />
      </span>
    </fieldset>
  );
}

/**
 * Fusjonssimulering for en horisontal fusjon (grunnlagsartikkelen tillegg B). Viser rutenettet
 * parameter × S₀ som i Coop/ICA-casen, og spennet som modellanslag. Fusjoner måles aldri med ΔK/α.
 */
export function Fusjonssimulering({
  ledd,
  aktorer,
  navn,
  oppsett,
  onOppsett,
}: {
  ledd: Ledd;
  aktorer: string[];
  navn?: string;
  oppsett: Simuleringsoppsett | undefined;
  onOppsett: (o: Simuleringsoppsett) => void;
}) {
  const t = useT();
  const sm = t.simulering;
  const { sprak } = useSprak();
  const o = oppsett ?? standardOppsett(ledd);
  const [mal, settMal] = useState<Mal>(o.markedsstorrelseMnok !== undefined ? 'tap' : 'snittpris');
  const valg: Fusjonsvalg = {
    form: o.form,
    parameter: o.parameter,
    ...(o.form !== 'cournot' ? { utenforandel: o.utenforandel } : {}),
    ...(o.markedsstorrelseMnok !== undefined ? { markedsstorrelseMnok: o.markedsstorrelseMnok } : {}),
    rutenett: 5,
  };
  const ny = { id: aktorer[0]!, navn: navn ?? aktorer.map((id) => ledd.aktorer.find((a) => a.id === id)?.navn ?? id).join(' + ') };
  const nokkel = hash(JSON.stringify([ledd, aktorer, valg]));
  const res = useMotor(`${nokkel}:${sprak}`, () => kall<Simuleringsresultat>('simulerFusjon', [ledd, aktorer, medSprak(valg, sprak), ny]));
  const navnAv = (id: string) => (id === ny.id ? ny.navn : (ledd.aktorer.find((a) => a.id === id)?.navn ?? id));
  const sym = o.form === 'ces' ? (o.parameter.type === 'epsilon' ? 'ε' : 'σ') : 'ε';

  const rutenett = useMemo(() => {
    if (res.status !== 'ok' || res.data.status !== 'ok') return null;
    const ps = [...new Set(res.data.punkter.map((p) => p.parameter))].sort((a, b) => a - b);
    const ss = [...new Set(res.data.punkter.map((p) => p.utenforandel ?? -1))].sort((a, b) => a - b);
    const verdi = (p: (typeof res.data.punkter)[number]): number | null | undefined =>
      mal === 'tap' ? p.tapMnok : mal === 'snittpris' ? p.snittprisendring : mal === 'kompenserende' ? p.kompenserendeKostnadsreduksjon : p.velferdPerKjop;
    return { ps, ss, celle: (pp: number, s0: number) => res.data.punkter.find((p) => p.parameter === pp && (p.utenforandel ?? -1) === s0), verdi };
  }, [res, mal]);

  const tilgjengelige: Mal[] =
    res.status === 'ok' && res.data.status === 'ok'
      ? MALER.filter(
          (m) => (m !== 'tap' || res.data.punkter.some((p) => p.tapMnok !== undefined)) && (m !== 'velferd' || res.data.punkter.some((p) => p.velferdPerKjop !== undefined)),
        )
      : [];
  if (tilgjengelige.length && !tilgjengelige.includes(mal)) settMal(tilgjengelige[0]!);
  const midtpunkt = res.status === 'ok' && res.data.status === 'ok' ? res.data.punkter[Math.floor(res.data.punkter.length / 2)] : undefined;

  return (
    <section className="panel simulering" aria-label={sm.tittel}>
      <h4>
        {sm.tittel} <Merkelapp klasse="modellanslag" />
      </h4>
      <p className="dempet liten">
        <BegrepTekst>{sm.intro(ledd.navn)}</BegrepTekst>
      </p>
      <div className="skjema-rutenett">
        <label>
          {sm.form}{' '}
          <select
            value={o.form}
            onChange={(e) => {
              const form = e.target.value as Simuleringsoppsett['form'];
              onOppsett(standardOppsett({ ...ledd, konkurranseform: form, parameter: form === ledd.konkurranseform ? ledd.parameter : undefined }));
            }}
          >
            {(['cournot', 'logit', 'ces'] as const).map((f) => (
              <option key={f} value={f}>
                {t.form[f]}
              </option>
            ))}
          </select>
        </label>
        <Spenn navn={o.form === 'ces' ? 'σ' : 'ε'} verdi={o.parameter} onEndre={(p) => onOppsett({ ...o, parameter: p })} />
        {o.form !== 'cournot' && <Spenn navn="S₀ (%)" skala={100} verdi={o.utenforandel} onEndre={(p) => onOppsett({ ...o, utenforandel: p })} />}
        <label>
          {sm.markedsstorrelse}{' '}
          <TallFelt
            verdi={o.markedsstorrelseMnok ?? null}
            min={0}
            onEndre={(x) => onOppsett(x === null ? (({ markedsstorrelseMnok: _, ...r }) => r)(o) : { ...o, markedsstorrelseMnok: x })}
            placeholder={sm.ukjent}
          />
        </label>
      </div>
      {res.status === 'laster' && (
        <p className="laster" role="status">
          {sm.simulerer}
        </p>
      )}
      {res.status === 'feil' && (
        <p className="feil" role="alert">
          {notasjon(res.feil)}
        </p>
      )}
      {res.status === 'ok' && res.data.status === 'feil' && (
        <p className="feil" role="alert">
          {sm.feil(res.data.feil ?? '')}
        </p>
      )}
      {res.status === 'ok' && res.data.status === 'ok' && rutenett && (
        <>
          <div className="nokkeltall">
            <div>
              <div className="navn">{sm.deltaHHI}</div>
              <div className="verdi">
                <Tall tall={res.data.deltaHHI} skala={10000} desimaler={0} kontekst={ledd.navn} />
              </div>
            </div>
            <div>
              <div className="navn">{sm.snittpris}</div>
              <div className="verdi">
                <Tall tall={res.data.snittprisendring} desimaler={1} kontekst={ledd.navn} />
              </div>
            </div>
            {res.data.tap && (
              <div>
                <div className="navn">{sm.tap}</div>
                <div className="verdi">
                  <Tall tall={res.data.tap} desimaler={0} kontekst={ledd.navn} />
                </div>
              </div>
            )}
            <div>
              <div className="navn">{sm.komp}</div>
              <div className="verdi">
                {res.data.kompenserendeFinnesIkke === res.data.punkter.length ? (
                  <span className="dempet" title={sm.kompFinnesIkkeHjelp}>
                    {sm.finnesIkke}
                  </span>
                ) : (
                  <Tall tall={res.data.kompenserendeKostnadsreduksjon} desimaler={1} kontekst={ledd.navn} />
                )}
              </div>
              {res.data.kompenserendeFinnesIkke !== undefined && (
                <div className="dempet liten">{sm.kompFinnesIkke(res.data.kompenserendeFinnesIkke, res.data.punkter.length)}</div>
              )}
            </div>
          </div>
          <label>
            {sm.visIRutenett}{' '}
            <select value={mal} onChange={(e) => settMal(e.target.value as Mal)}>
              {tilgjengelige
                .map((m) => (
                  <option key={m} value={m}>
                    {sm.mal[m]}
                  </option>
                ))}
            </select>
          </label>
          <div className="rull">
            <table className="tabell rutenett-tabell">
              <caption>
                {sm.over(sm.mal[mal]!, sym, rutenett.ss[0] !== -1)}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{rutenett.ss[0] !== -1 ? `S₀ \\ ${sym}` : sym}</th>
                  {rutenett.ps.map((p) => (
                    <th key={p} scope="col" className="tall">
                      {sym} = {fmt(p, 2)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rutenett.ss.map((s0) => (
                  <tr key={s0}>
                    <th scope="row">{s0 === -1 ? '–' : `S₀ = ${prosent(s0, 1)}`}</th>
                    {rutenett.ps.map((p) => {
                      const c = rutenett.celle(p, s0);
                      const v = c ? rutenett.verdi(c) : undefined;
                      return (
                        <td key={p} className="tall" title={v === null ? sm.kompFinnesIkkeHjelp : undefined}>
                          {v === undefined ? '–' : v === null ? sm.finnesIkke : fmt(v, mal === 'tap' ? 0 : mal === 'velferd' ? 3 : 1)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {midtpunkt && (
            <details>
              <summary>
                {sm.perAktor} ({sym} = {fmt(midtpunkt.parameter, 2)}
                {midtpunkt.utenforandel !== undefined && `, S₀ = ${prosent(midtpunkt.utenforandel, 1)}`})
              </summary>
              <table className="tabell smal">
                <thead>
                  <tr>
                    <th scope="col">{t.felles.aktor}</th>
                    <th scope="col" className="tall">
                      {sm.prisendring}
                    </th>
                    <th scope="col" className="tall">
                      {sm.andelEtter}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {midtpunkt.prisendring.map((p) => (
                    <tr key={p.aktor}>
                      <th scope="row">{navnAv(p.aktor)}</th>
                      <td className="tall">{prosent(p.prosent / 100, 2)}</td>
                      <td className="tall">{prosent(midtpunkt.andelerEtter.find((a) => a.aktor === p.aktor)?.andel)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="dempet liten">
                {sm.kompMerknad(sm.grunnlag[midtpunkt.grunnlag]!)}
              </p>
            </details>
          )}
          {res.data.varsler.length > 0 && (
            <ul className="advarsel">
              {res.data.varsler.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
