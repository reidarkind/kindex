import { useMemo, useState } from 'react';
import type { Kjede, Marginobservasjon } from '@kindex/motor';
import { kalibreringsforbehold, kalibrerLedd } from '@kindex/motor/kalibrering';
import type { LagretKalibrering } from '../lib/lagring';
import { fmt, prosent } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { BegrepTekst } from './Begrep';
import { endreLedd } from '../lib/redigering';
import { TallFelt } from './TallFelt';
import { Tall } from './Tall';
import { Merkelapp } from './Merkelapp';
import { notasjon } from './Notasjon';

type Form = LagretKalibrering['form'];
const FORKLARING = { cournot: 'kalibrering_cournot', logit: 'kalibrering_logit', ces: 'kalibrering_ces' } as const;
const TYPE = { cournot: 'epsilon', logit: 'alpha', ces: 'sigma' } as const;
const SYMBOL = { cournot: 'ε', logit: 'α', ces: 'σ' } as const;

/**
 * Kalibrering fra observerte marginer (funksjon 7): ε, α eller σ fra Lerner-indekser eller priser og
 * kostnader per aktør. Tallene blir i nettleseren.
 */
export function Kalibrering({
  kjede,
  data,
  onData,
  onKjede,
}: {
  kjede: Kjede;
  data: Record<string, LagretKalibrering>;
  onData: (d: Record<string, LagretKalibrering>) => void;
  onKjede: (k: Kjede) => void;
}) {
  const o = useT();
  const kb = o.kalibrering;
  const { sprak } = useSprak();
  const [t, settT] = useState(0);
  const ledd = kjede.ledd[t];
  const k: LagretKalibrering = (ledd && data[ledd.id]) || { form: ledd?.konkurranseform !== 'ukjent' && ledd ? (ledd.konkurranseform as Form) : 'cournot', obs: {} };
  const [brukt, settBrukt] = useState(false);
  const sett = (ny: LagretKalibrering) => {
    if (!ledd) return;
    settBrukt(false);
    onData({ ...data, [ledd.id]: ny });
  };
  const s0 = ledd?.utenforandel?.sentral ?? ledd?.utenforandel?.min ?? 0;
  const resultat = useMemo(() => {
    if (!ledd) return null;
    const obs: Marginobservasjon[] = Object.entries(k.obs)
      .filter(([, o]) => o.lerner !== undefined || (o.pris !== undefined && o.kostnad !== undefined))
      .map(([aktor, o]) => ({ aktor, ...o }));
    if (!obs.length) return null;
    return kalibrerLedd(ledd, k.form, obs, k.form === 'logit' ? s0 : 0, sprak);
  }, [ledd, k, s0, sprak]);

  if (!ledd) return <p className="dempet">{kb.ingenLedd}</p>;
  const obs = (id: string) => k.obs[id] ?? {};
  const settObs = (id: string, e: Partial<{ lerner: number; pris: number; kostnad: number }>) => {
    const ny = { ...obs(id), ...e };
    for (const n of Object.keys(ny) as (keyof typeof ny)[]) if (ny[n] === undefined) delete ny[n];
    sett({ ...k, obs: { ...k.obs, [id]: ny } });
  };
  const navn = (id: string) => ledd.aktorer.find((a) => a.id === id)?.navn ?? id;

  return (
    <div className="kalibrering">
      <p>
        <BegrepTekst>{kb.intro}</BegrepTekst>
      </p>
      <div className="knapperad">
        <label>
          {o.felles.ledd}{' '}
          <select value={t} onChange={(e) => settT(Number(e.target.value))}>
            {kjede.ledd.map((l, i) => (
              <option key={l.id} value={i}>
                {l.navn}
              </option>
            ))}
          </select>
        </label>
        <label>
          {kb.form}{' '}
          <select value={k.form} onChange={(e) => sett({ ...k, form: e.target.value as Form })}>
            {(['cournot', 'logit', 'ces'] as const).map((f) => (
              <option key={f} value={f}>
                {o.form[f]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="dempet liten">
        {k.form === 'logit' ? kb.logitHjelp(prosent(s0, 0)) : kb.annenHjelp}
      </p>
      <div className="rull">
        <table className="tabell">
          <thead>
            <tr>
              <th scope="col">{o.felles.aktor}</th>
              <th scope="col" className="tall">
                {o.felles.andel}
              </th>
              {k.form !== 'logit' && <th scope="col">{kb.lerner}</th>}
              <th scope="col">{kb.pris}</th>
              <th scope="col">{kb.kostnad}</th>
            </tr>
          </thead>
          <tbody>
            {ledd.aktorer.map((a) => (
              <tr key={a.id}>
                <th scope="row">{a.navn}</th>
                <td className="tall">{prosent(a.andel)}</td>
                {k.form !== 'logit' && (
                  <td>
                    <TallFelt verdi={obs(a.id).lerner ?? null} skala={100} min={0} max={100} aria-label={kb.lernerFor(a.navn)} onEndre={(x) => settObs(a.id, { lerner: x ?? undefined })} />
                  </td>
                )}
                <td>
                  <TallFelt verdi={obs(a.id).pris ?? null} min={0} aria-label={kb.prisFor(a.navn)} onEndre={(x) => settObs(a.id, { pris: x ?? undefined })} />
                </td>
                <td>
                  <TallFelt verdi={obs(a.id).kostnad ?? null} min={0} aria-label={kb.kostnadFor(a.navn)} onEndre={(x) => settObs(a.id, { kostnad: x ?? undefined })} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!resultat && <p className="dempet">{kb.leggInn}</p>}
      {resultat && (
        <section className="panel" aria-labelledby="kal-t" aria-live="polite">
          <h3 id="kal-t">
            {kb.kalibrert(SYMBOL[k.form])} <Merkelapp klasse="modellanslag" />
          </h3>
          {resultat.perAktor.length > 0 && (
            <table className="tabell smal">
              <thead>
                <tr>
                  <th scope="col">{o.felles.aktor}</th>
                  <th scope="col" className="tall">
                    {o.felles.andel}
                  </th>
                  <th scope="col" className="tall">
                    {SYMBOL[k.form]}
                  </th>
                </tr>
              </thead>
              <tbody>
                {resultat.perAktor.map((p) => (
                  <tr key={p.aktor}>
                    <th scope="row">{navn(p.aktor)}</th>
                    <td className="tall">{prosent(p.andel)}</td>
                    <td className="tall">
                      <Tall tall={{ verdi: { lav: p.verdi, hoy: p.verdi, punkt: p.verdi }, klasse: 'modellanslag', forklaring: FORKLARING[k.form] }} kontekst={navn(p.aktor)} desimaler={3} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {resultat.fraSnitt !== undefined && (
            <p>
              {kb.fraSnitt}{' '}
              <Tall tall={{ verdi: { lav: resultat.fraSnitt, hoy: resultat.fraSnitt, punkt: resultat.fraSnitt }, klasse: 'modellanslag', forklaring: 'kalibrering_cournot' }} desimaler={3} />
            </p>
          )}
          {resultat.spenn && (
            <p>
              {kb.foreslatt} <strong>{fmt(resultat.spenn.min, 3)}–{fmt(resultat.spenn.max, 3)}</strong>, {kb.median(fmt(resultat.spenn.sentral, 3))}{' '}
              <button
                type="button"
                onClick={() => {
                  onKjede(endreLedd(kjede, t, (l) => ({ ...l, konkurranseform: k.form, parameter: { ...resultat.spenn!, type: TYPE[k.form] } })));
                  settBrukt(true);
                }}
              >
                {kb.bruk(ledd.navn)}
              </button>
              {brukt && <span role="status">{kb.brukt(o.form[k.form]!)}</span>}
            </p>
          )}
          {resultat.varsler.length > 0 && (
            <ul className="advarsel">
              {resultat.varsler.map((v, i) => (
                <li key={i}>
                  <strong>{kb.varsel[v.kode]}:</strong> {notasjon(v.tekst)}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <section className="forbehold" aria-labelledby="forbehold-t">
        <h3 id="forbehold-t">{kb.forbehold}</h3>
        <ul>
          {(resultat?.forbehold ?? kalibreringsforbehold(sprak)).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
