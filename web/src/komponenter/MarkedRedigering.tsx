import { useState } from 'react';
import type { Kjede, Konkurranseform, Ledd, Malegrunnlag, Parameterspenn, Restantakelse } from '@kindex/motor';
import { STANDARDSPENN } from '@kindex/motor/markup';
import { prosent } from '../lib/format';
import { useT } from '../i18n';
import { BegrepTekst } from './Begrep';
import { endreAktor, endreLedd, fjernAktor, fjernLedd, leggTilAktor, leggTilLedd, sjekk } from '../lib/redigering';
import { TallFelt } from './TallFelt';
import { BrregOppslag } from './Brreg';
import { Tilgangsmatrise } from './Tilgangsmatrise';

type Form = Exclude<Konkurranseform, 'ukjent'>;
const PARAMSYMBOL = { epsilon: 'ε', alpha: 'α', sigma: 'σ' } as const;

function Spennfelt({ navn, spenn, onEndre, skala = 1, enhet }: { navn: string; spenn: Parameterspenn; onEndre: (p: Parameterspenn) => void; skala?: number; enhet?: string }) {
  const o = useT();
  const r = o.rediger;
  return (
    <span className="spenn">
      <span className="skjult">{navn}</span>
      <label>
        {r.min} <TallFelt verdi={spenn.min} skala={skala} onEndre={(x) => x !== null && onEndre({ ...spenn, min: x })} aria-label={r.minsteVerdi(navn)} />
      </label>
      <label>
        {r.sentralt}{' '}
        <TallFelt
          verdi={spenn.sentral ?? null}
          skala={skala}
          onEndre={(x) => onEndre(x === null ? (({ sentral: _, ...r }) => r)(spenn) : { ...spenn, sentral: x })}
          aria-label={r.sentralVerdi(navn)}
          placeholder="–"
        />
      </label>
      <label>
        {r.maks} <TallFelt verdi={spenn.max} skala={skala} onEndre={(x) => x !== null && onEndre({ ...spenn, max: x })} aria-label={r.storsteVerdi(navn)} />
      </label>
      {enhet && <span className="dempet"> {enhet}</span>}
      {spenn.min > spenn.max && <span className="feil-tekst">{r.minOverMaks}</span>}
    </span>
  );
}

function Konkurranseformfelt({ ledd, onEndre }: { ledd: Ledd; onEndre: (l: Ledd) => void }) {
  const o = useT();
  const r = o.rediger;
  const form = ledd.konkurranseform;
  const std = form === 'ukjent' ? null : STANDARDSPENN[form as Form];
  const type = ledd.parameter?.type ?? (form === 'cournot' ? 'epsilon' : form === 'logit' ? 'alpha' : 'sigma');
  return (
    <fieldset className="underfelt">
      <legend>{r.formTittel}</legend>
      <label>
        {r.form}{' '}
        <select
          value={form}
          onChange={(e) => {
            const f = e.target.value as Konkurranseform;
            const { parameter: _p, utenforandel: _u, ...rest } = ledd;
            onEndre({ ...rest, konkurranseform: f });
          }}
        >
          {Object.entries(o.form).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {form === 'ukjent' && <p className="dempet liten">
          <BegrepTekst>{r.ukjentForm}</BegrepTekst>
        </p>}
      {std && (
        <>
          <p className="dempet liten">
            {r.parameterInfo(std.navn, std.parameter ? r.stdTekst(std.parameter.min, std.parameter.max, std.parameter.sentral ?? std.parameter.min) : r.ingen, std.kilde)}
          </p>
          <label className="avkryssing">
            <input
              type="checkbox"
              checked={!ledd.parameter}
              onChange={(e) => {
                if (e.target.checked) {
                  const { parameter: _p, ...rest } = ledd;
                  onEndre(rest);
                } else onEndre({ ...ledd, parameter: std.parameter ? { ...std.parameter } : { min: 0.05, max: 0.15, sentral: 0.1, type: 'alpha' } });
              }}
            />{' '}
            {r.brukStandard}
          </label>
          {ledd.parameter && (
            <div>
              {form === 'logit' && (
                <label>
                  {r.parameter}{' '}
                  <select value={type} onChange={(e) => onEndre({ ...ledd, parameter: { ...ledd.parameter!, type: e.target.value as 'alpha' | 'epsilon' } })}>
                    <option value="alpha">{r.alfa}</option>
                    <option value="epsilon">{r.eps}</option>
                  </select>
                </label>
              )}{' '}
              <Spennfelt navn={PARAMSYMBOL[type]} spenn={ledd.parameter} onEndre={(p) => onEndre({ ...ledd, parameter: p })} />
            </div>
          )}
          {form === 'logit' && (
            <div>
              <span>{r.s0} </span>
              <Spennfelt
                navn="S₀"
                skala={100}
                spenn={ledd.utenforandel ?? { min: 0, max: 0, sentral: 0 }}
                onEndre={(p) => onEndre({ ...ledd, utenforandel: p })}
                enhet="%"
              />
              <p className="dempet liten">{r.s0Hjelp}</p>
            </div>
          )}
          <label>
            {r.markedsstorrelse}{' '}
            <TallFelt verdi={ledd.markedsstorrelseMnok ?? null} onEndre={(x) => onEndre({ ...ledd, markedsstorrelseMnok: x ?? undefined })} min={0} />
          </label>
        </>
      )}
    </fieldset>
  );
}

function LeddKort({ kjede, t, onEndre }: { kjede: Kjede; t: number; onEndre: (k: Kjede) => void }) {
  const o = useT();
  const r = o.rediger;
  const ledd = kjede.ledd[t]!;
  const sum = ledd.aktorer.reduce((s, a) => s + a.andel, 0);
  const sett = (f: (l: Ledd) => Ledd) => onEndre(endreLedd(kjede, t, f));
  const [visAlle, settVisAlle] = useState(ledd.aktorer.length <= 40);
  const aktorer = visAlle ? ledd.aktorer : ledd.aktorer.slice(0, 40);
  return (
    <section className="panel ledd-redigering" aria-labelledby={`r-ledd-${ledd.id}`}>
      <div className="ledd-topp">
        <h3 id={`r-ledd-${ledd.id}`}>
          {o.felles.leddNr(t + 1, ledd.navn || r.utenNavn)}
        </h3>
        <button
          type="button"
          className="lenkeknapp fare"
          aria-label={r.fjernLeddNavn(ledd.navn || r.utenNavn)}
          // Ingen bekreftelse: Angre på markedssiden henter leddet tilbake.
          onClick={() => onEndre(fjernLedd(kjede, t))}
        >
          {r.fjernLedd}
        </button>
      </div>
      <div className="skjema-rutenett">
        <label>
          {r.navn} <input type="text" value={ledd.navn} onChange={(e) => sett((l) => ({ ...l, navn: e.target.value }))} />
        </label>
        <label>
          {r.marked} <input type="text" value={ledd.marked ?? ''} placeholder={r.markedHint} onChange={(e) => sett((l) => ({ ...l, marked: e.target.value || undefined }))} />
        </label>
        <label>
          {r.malegrunnlag}{' '}
          <select value={ledd.malegrunnlag} onChange={(e) => sett((l) => ({ ...l, malegrunnlag: e.target.value as Malegrunnlag }))}>
            {Object.entries(o.malegrunnlag).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {r.rest}{' '}
          <select value={ledd.restantakelse ?? 'som_observert'} onChange={(e) => sett((l) => ({ ...l, restantakelse: e.target.value as Restantakelse }))}>
            {Object.entries(o.restantakelse).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {r.tak}{' '}
          <TallFelt verdi={ledd.antallTak ?? null} desimaler={0} min={1} onEndre={(x) => sett((l) => ({ ...l, antallTak: x === null ? undefined : Math.round(x) }))} placeholder={r.ukjent} />
        </label>
        <label className="avkryssing">
          <input type="checkbox" checked={Boolean(ledd.storsteObservert)} onChange={(e) => sett((l) => ({ ...l, storsteObservert: e.target.checked || undefined }))} /> {r.storste}
        </label>
      </div>
      {ledd.malegrunnlag !== 'volum' && <p className="dempet liten">{r.ikkeVolum}</p>}
      <p role="status">
        {sum > 1.01 ? r.sumAndeler : r.dekningsgrad}: <strong>{prosent(sum > 1.01 ? sum : Math.min(1, sum))}</strong>
        {sum < 1 - 1e-9 && <span className="dempet">{r.restGir(prosent(1 - sum))}</span>}
        {sum > 1.01 && (
          <>
            <span className="feil-tekst">{r.over100}</span>{' '}
            <button
              type="button"
              className="lenkeknapp"
              onClick={() => sett((l) => ({ ...l, aktorer: l.aktorer.map((a) => ({ ...a, andel: Math.round((a.andel / sum) * 1e6) / 1e6 })) }))}
            >
              {r.skaler}
            </button>
          </>
        )}
      </p>
      <div className="rull">
        <table className="tabell aktorer-redigering">
          <caption className="skjult">{o.analyse.aktorerPa(ledd.navn)}</caption>
          <thead>
            <tr>
              <th scope="col">{o.felles.aktor}</th>
              <th scope="col">{r.andelPst}</th>
              <th scope="col">{r.orgnr}</th>
              <th scope="col">{r.anslatt}</th>
              <th scope="col">{r.import}</th>
              <th scope="col">
                <span className="skjult">{o.felles.handlinger}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {aktorer.map((a) => (
              <tr key={a.id}>
                <td>
                  <input type="text" value={a.navn} aria-label={r.aktorNavn} onChange={(e) => onEndre(endreAktor(kjede, t, a.id, { navn: e.target.value }))} />
                </td>
                <td>
                  <TallFelt verdi={a.andel} skala={100} desimaler={3} min={0} max={100} aria-label={r.andelFor(a.navn)} onEndre={(x) => onEndre(endreAktor(kjede, t, a.id, { andel: x ?? 0 }))} />
                </td>
                <td>
                  <input
                    type="text"
                    className="orgnr"
                    value={a.orgnr ?? ''}
                    inputMode="numeric"
                    aria-label={r.orgnrFor(a.navn)}
                    onChange={(e) => onEndre(endreAktor(kjede, t, a.id, { orgnr: e.target.value.replace(/\D/g, '').slice(0, 9) || undefined }))}
                  />{' '}
                  <BrregOppslag navn={a.navn} onVelg={(e) => onEndre(endreAktor(kjede, t, a.id, { orgnr: e.orgnr }))} />
                </td>
                <td>
                  <input type="checkbox" checked={Boolean(a.anslatt)} aria-label={r.anslattFor(a.navn)} onChange={(e) => onEndre(endreAktor(kjede, t, a.id, { anslatt: e.target.checked || undefined }))} />
                </td>
                <td>
                  <input type="checkbox" checked={Boolean(a.import)} aria-label={r.importFor(a.navn)} onChange={(e) => onEndre(endreAktor(kjede, t, a.id, { import: e.target.checked || undefined }))} />
                </td>
                <td>
                  <button type="button" className="lenkeknapp fare" aria-label={r.fjernAktor(a.navn)} onClick={() => onEndre(fjernAktor(kjede, t, a.id))}>
                    {o.felles.fjern}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!visAlle && (
        <button type="button" className="lenkeknapp" onClick={() => settVisAlle(true)}>
          {r.visAlle(ledd.aktorer.length)}
        </button>
      )}
      <div className="knapperad">
        <button type="button" className="sekundær" onClick={() => onEndre(leggTilAktor(kjede, t, r.nyAktor(ledd.navn || o.felles.ledd, ledd.aktorer.length + 1), Math.max(0, Math.round((1 - sum) * 1000) / 1000)))}>
          {r.leggTilAktor}
        </button>
      </div>
      <Konkurranseformfelt ledd={ledd} onEndre={(l) => onEndre(endreLedd(kjede, t, () => l))} />
    </section>
  );
}

/** Redigering av et marked: ledd, aktører, andeler, konkurranseform og tilgang. */
export function MarkedRedigering({ kjede, onEndre }: { kjede: Kjede; onEndre: (k: Kjede) => void }) {
  const o = useT();
  const r = o.rediger;
  const problemer = sjekk(kjede, o);
  return (
    <div className="redigering">
      <div className="skjema-rutenett">
        <label>
          {r.aar} <TallFelt verdi={kjede.aar} desimaler={0} min={1900} max={2100} onEndre={(x) => x !== null && onEndre({ ...kjede, aar: Math.round(x) })} />
        </label>
        <label className="bred">
          {r.beskrivelse} <input type="text" value={kjede.beskrivelse ?? ''} onChange={(e) => onEndre({ ...kjede, beskrivelse: e.target.value || undefined })} />
        </label>
      </div>
      {problemer.length > 0 && (
        <ul className="advarsel">
          {problemer.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      <h2>{r.ledd}</h2>
      <p className="dempet">
        <BegrepTekst>{r.leddIntro}</BegrepTekst>
      </p>
      {kjede.ledd.map((l, t) => (
        <div key={l.id}>
          <LeddKort kjede={kjede} t={t} onEndre={onEndre} />
          {t < kjede.ledd.length - 1 && (
            <section className="panel" aria-labelledby={`r-par-${t}`}>
              <h3 id={`r-par-${t}`}>
                {r.tilgang(l.navn, kjede.ledd[t + 1]!.navn)}
              </h3>
              <Tilgangsmatrise kjede={kjede} t={t} onEndre={(p) => onEndre({ ...kjede, leddpar: kjede.leddpar.map((x, i) => (i === t ? p : x)) })} />
            </section>
          )}
        </div>
      ))}
      <div className="knapperad">
        <button type="button" onClick={() => onEndre(leggTilLedd(kjede, r.nyttLedd))}>
          {r.leggTilLedd}
        </button>
      </div>
    </div>
  );
}
