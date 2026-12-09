import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTittel } from '../lib/tittel';
import { useT } from '../i18n';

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
        <img className="forside-ordmerke" src={`${import.meta.env.BASE_URL}kindex-ordmerke.svg`} alt={f.ordmerkeAlt} width={312} height={72} />
        <h1 id="forside-t">{f.tittel}</h1>
        <p className="ingress">{f.ingress}</p>
        <div className="problem">
          {f.problem.map(([tittel, tekst]) => (
            <p key={tittel}>
              <strong>{tittel}</strong> {tekst}
            </p>
          ))}
        </div>
      </section>

      <nav className="kort-rad" aria-label={o.app.hovedmeny}>
        {f.kort.map((k) => (
          <Link key={k.til} to={k.til} className="kort">
            <h2>{k.tittel}</h2>
            <p>{k.tekst}</p>
          </Link>
        ))}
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
        <dl className="tallklasser">
          {(['identitet', 'grense', 'modellanslag'] as const).map((k) => (
            <div key={k} className="tallklasse-rad">
              <dt>
                <span className={`merkelapp ${k}`}>{o.tallklasse[k]}</span>
              </dt>
              <dd>{f.klasser[k]}</dd>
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
        <p>{f.hvem}</p>
        <h3>{f.omTittel}</h3>
        <p>{f.ikke}</p>
        <p className="dempet">{f.lokalt}</p>
      </section>
    </div>
  );
}
