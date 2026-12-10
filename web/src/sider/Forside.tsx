import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTittel } from '../lib/tittel';
import { useT } from '../i18n';
import { notasjon } from '../komponenter/Notasjon';

export function Forside() {
  const o = useT();
  const f = o.forside;
  useTittel(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.();
  }, [hash]);
  return (
    <div className="forside">
      <section className="helt" aria-labelledby="forside-t">
        <img className="forside-ordmerke" src={`${import.meta.env.BASE_URL}${o.forside.ordmerkeFil}`} alt={f.ordmerkeAlt} width={520} height={120} />
        <h1 id="forside-t">{f.tittel}</h1>
        <p className="hva-er">{f.hvaEr}</p>
        <div className="start-rad">
          <Link to="/katalog/dagligvare" className="knapp">
            {f.startEksempel}
          </Link>
          <Link to="/mine" className="knapp sekundær">
            {f.startBygg}
          </Link>
        </div>
        <p className="ingress">{f.ingress}</p>
        <div className="problem">
          {f.problem.map(([tittel, tekst]) => (
            <p key={tittel}>
              <strong>{tittel}</strong> {tekst}
            </p>
          ))}
        </div>
      </section>

      <nav aria-labelledby="start-t" className="innganger">
        <h2 id="start-t">{f.startTittel}</h2>
        <div className="kort-rad">
          {f.kort.map((k) => (
            <Link key={k.til} to={k.til} className="kort">
              <h3>{k.tittel}</h3>
              <p>{k.tekst}</p>
            </Link>
          ))}
        </div>
      </nav>

      <section aria-labelledby="hva-t">
        <h2 id="hva-t">{f.hvaTittel}</h2>
        <ul className="punkter">
          {f.hva.map(([tittel, tekst]) => (
            <li key={tittel}>
              <strong>{tittel}</strong> {tekst}
            </li>
          ))}
        </ul>
        <h3>{f.treSlags}</h3>
        <dl className="tallklasser">
          {(['identitet', 'grense', 'modellanslag'] as const).map((k) => (
            <div key={k} className="tallklasse-rad">
              <dt>
                <span className={`merkelapp ${k}`}>{o.tallklasse[k]}</span>
              </dt>
              <dd>{notasjon(f.klasser[k])}</dd>
            </div>
          ))}
        </dl>
        <p className="dempet">{f.klikkbare}</p>
      </section>

      <section aria-labelledby="apent-t">
        <h2 id="apent-t">{f.apentTittel}</h2>
        <ul className="apent">
          {f.apent.map(([tittel, tekst]) => (
            <li key={tittel}>
              <strong>{tittel}</strong>
              <span>{tekst}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="om" className="panel om" aria-labelledby="om-t">
        <h2 id="om-t">{f.hvemTittel}</h2>
        <p>
          {f.hvem.split('{master}')[0]}
          <a href={f.masterUrl} target="_blank" rel="noreferrer">
            {f.masterTekst}
          </a>
          {f.hvem.split('{master}')[1]}
        </p>
        <h3>{f.omTittel}</h3>
        <p>{f.ikke}</p>
        <p className="dempet">{f.lokalt}</p>
      </section>
    </div>
  );
}
