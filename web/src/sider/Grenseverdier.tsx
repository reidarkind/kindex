import { useState } from 'react';
import { Link } from 'react-router-dom';
import { entropiEkvivalent, entropiTabell, type Terskelsett } from '@kindex/motor/terskler';
import { RISIKO_ANKER, risikoPerBruk } from '@kindex/motor/forklaringer';
import { SETT_IDER, egneSomSett, settInnstillinger, useInnstillinger, type SettId } from '../lib/innstillinger';
import { fmt, heltall } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { settPa } from '../lib/sprakMotor';
import { useTittel } from '../lib/tittel';
import { Tall } from '../komponenter/Tall';

function Settkort({ sett }: { sett: Terskelsett }) {
  const o = useT();
  const tabell = entropiTabell(sett);
  return (
    <article className="panel" aria-labelledby={`sett-${sett.id}`}>
      <h3 id={`sett-${sett.id}`}>{sett.navn}</h3>
      {sett.merknad && <p className="merknad-eu">{sett.merknad}</p>}
      <p className="dempet">
        {sett.status} {o.grense.kilde}: {sett.kilde}.
      </p>
      <div className="to-kolonner">
        <div>
          <h4>{o.grense.sideOmSide}</h4>
          <table className="tabell smal">
            <thead>
              <tr>
                <th scope="col" className="tall">
                  HHI*
                </th>
                <th scope="col" className="tall">
                  {o.grense.effektive}
                </th>
                <th scope="col" className="tall">
                  h* = ln(10 000/HHI*)
                </th>
              </tr>
            </thead>
            <tbody>
              {tabell.map((r) => (
                <tr key={r.hhi}>
                  <td className="tall">{heltall(r.hhi)}</td>
                  <td className="tall">{fmt(r.effektiveAktorer, 1)}</td>
                  <td className="tall">
                    <Tall
                      tall={{ verdi: { lav: r.hStjerne, hoy: r.hStjerne, punkt: r.hStjerne }, klasse: 'grense', forklaring: 'terskel_entropi' }}
                      kontekst={`HHI ${heltall(r.hhi)}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="dempet liten">
            {o.grense.nivaer}: {sett.nivaer.map((n) => n.navn).join(' · ')}
          </p>
        </div>
        <div>
          <h4>{o.grense.regler}</h4>
          <ul>
            {sett.regler.map((r, i) => (
              <li key={i}>
                <strong>{o.grense.utfall[r.utfall]}:</strong> {r.tekst}
              </li>
            ))}
          </ul>
          {sett.unntakPartMinst !== undefined && (
            <p className="dempet liten">{o.grense.unntak(Math.round(sett.unntakPartMinst * 100))}</p>
          )}
        </div>
      </div>
    </article>
  );
}

function Omregner() {
  const o = useT();
  const [hhi, settHhi] = useState(2000);
  const h = hhi > 0 && hhi <= 10000 ? entropiEkvivalent(hhi) : null;
  return (
    <div className="panel">
      <h3>{o.grense.omregner}</h3>
      <label>
        {o.grense.hhiTerskel} <input type="number" min={1} max={10000} step={50} value={hhi} onChange={(e) => settHhi(Number(e.target.value))} />
      </label>
      <p aria-live="polite">{h === null ? o.grense.oppgi : o.grense.omregnet(heltall(hhi), fmt(h, 3), fmt(10000 / hhi, 1))}</p>
    </div>
  );
}

export function Grenseverdier() {
  const o = useT();
  const g = o.grense;
  const { sprak } = useSprak();
  useTittel(g.tittel);
  const inn = useInnstillinger();
  const valgte: Terskelsett[] = [...inn.terskelsett.map((id) => settPa(id, sprak)), ...(inn.brukEgne ? [egneSomSett(inn.egne, o)] : [])];
  const veksle = (id: SettId) => {
    const ny = inn.terskelsett.includes(id) ? inn.terskelsett.filter((x) => x !== id) : SETT_IDER.filter((x) => x === id || inn.terskelsett.includes(x));
    settInnstillinger({ ...inn, terskelsett: ny.length || inn.brukEgne ? ny : ['eu2004'] });
  };
  return (
    <section>
      <h1>{g.tittel}</h1>
      <p className="ingress">{g.ingress}</p>
      <p>
        {g.alleSett} <Link to="/saker/gilde-prior-2006#terskelsett-t">{g.eksempelSak}</Link>
      </p>
      <fieldset className="panel">
        <legend>{g.iAnalysene}</legend>
        {SETT_IDER.map((id) => (
          <label key={id} className="avkryssing">
            <input type="checkbox" checked={inn.terskelsett.includes(id)} onChange={() => veksle(id)} /> {settPa(id, sprak).navn}
            <span className="dempet liten"> – {settPa(id, sprak).status}</span>
          </label>
        ))}
        <label className="avkryssing">
          <input
            type="checkbox"
            checked={inn.brukEgne}
            onChange={(e) => settInnstillinger({ ...inn, brukEgne: e.target.checked, terskelsett: inn.terskelsett.length || e.target.checked ? inn.terskelsett : ['eu2004'] })}
          />{' '}
          {g.egne}
        </label>
        {inn.brukEgne && (
          <div className="egne-terskler">
            <label>
              {g.navn} <input type="text" value={inn.egne.navn} placeholder={g.egne} onChange={(e) => settInnstillinger({ ...inn, egne: { ...inn.egne, navn: e.target.value } })} />
            </label>
            <label>
              {g.grenser}{' '}
              <input
                type="text"
                defaultValue={inn.egne.grenser.join(', ')}
                onBlur={(e) =>
                  settInnstillinger({
                    ...inn,
                    egne: {
                      ...inn.egne,
                      grenser: e.target.value
                        .split(/[,;]+/)
                        .map((x) => Number(x.replace(/[\s.]/g, '')))
                        .filter((x) => x > 0 && x < 10000),
                    },
                  })
                }
              />
            </label>
            <label>
              {g.presumpsjonOver}{' '}
              <input type="number" min={0} max={10000} value={inn.egne.hhiOver} onChange={(e) => settInnstillinger({ ...inn, egne: { ...inn.egne, hhiOver: Number(e.target.value) } })} />
            </label>
            <label>
              {g.okningOver}{' '}
              <input type="number" min={0} max={10000} value={inn.egne.deltaOver} onChange={(e) => settInnstillinger({ ...inn, egne: { ...inn.egne, deltaOver: Number(e.target.value) } })} />
            </label>
          </div>
        )}
      </fieldset>

      <div className="advarsel">
        <strong>{g.nyeEuTittel}</strong> {g.nyeEu}
        <ul>
          {g.nyeEuForbehold.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>

      <h2>{g.valgte}</h2>
      {valgte.map((s) => (
        <Settkort key={s.id} sett={s} />
      ))}
      <Omregner />

      <h2>{g.risiko}</h2>
      <p className="dempet">
        {g.risikoIntro} <Link to={`/metode#${RISIKO_ANKER}`}>{g.risikoLenke}</Link>
      </p>
      <div className="rull">
        <table className="tabell">
          <thead>
            <tr>
              <th scope="col">{g.bruk}</th>
              <th scope="col">{g.typeI}</th>
              <th scope="col">{g.typeII}</th>
              <th scope="col">{g.betydning}</th>
            </tr>
          </thead>
          <tbody>
            {risikoPerBruk(sprak).map((r) => (
              <tr key={r.bruk}>
                <th scope="row">{r.bruk}</th>
                <td>{r.typeI}</td>
                <td>{r.typeII}</td>
                <td>{r.betydning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
