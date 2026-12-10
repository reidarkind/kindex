import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BEGREPSGRUPPER, ORDLISTE } from '../lib/ordliste';
import { useTittel } from '../lib/tittel';
import { useSprak, useT } from '../i18n';
import { useForklar } from '../komponenter/Forklaring';
import { notasjon } from '../komponenter/Notasjon';

/** Ordlisten: begrepene i Kindex i vanlige ord, gruppert, med søk og vei videre til formel og sats. */
export function Begreper() {
  const o = useT();
  const b = o.begreper;
  const { sprak } = useSprak();
  const forklar = useForklar();
  useTittel(b.tittel);
  const [sp] = useSearchParams();
  const ord = sp.get('ord');
  const [sok, settSok] = useState('');
  // Lenker som /begreper?ord=dod-lenke hopper til begrepet. HashRouter eier adressens #.
  useEffect(() => {
    if (!ord) return;
    const mål = document.getElementById(`ord-${ord}`);
    mål?.scrollIntoView?.({ block: 'center' });
    mål?.focus({ preventScroll: true });
  }, [ord]);
  const q = sok.trim().toLowerCase();
  const treff = ORDLISTE.filter((x) => !q || `${x[sprak].ord} ${x[sprak].tekst} ${(x[sprak].former ?? []).join(' ')}`.toLowerCase().includes(q));
  return (
    <article className="begreper">
      <h1>{b.tittel}</h1>
      <p className="ingress">
        {b.ingress} <Link to="/metode">{b.tilMetode}</Link>
      </p>
      <label className="begrepssok">
        {b.sok} <input type="search" value={sok} onChange={(e) => settSok(e.target.value)} />
      </label>
      <p className="dempet liten" role="status">
        {b.antall(treff.length, ORDLISTE.length)}
      </p>
      {BEGREPSGRUPPER.map((g) => {
        const her = treff.filter((x) => x.gruppe === g).sort((x, y) => x[sprak].ord.localeCompare(y[sprak].ord, o.locale));
        if (!her.length) return null;
        return (
          <section key={g} aria-labelledby={`gruppe-${g}`}>
            <h2 id={`gruppe-${g}`}>{b.gruppe[g]}</h2>
            <dl className="ordliste">
              {her.map((x) => (
                <div key={x.id} id={`ord-${x.id}`} tabIndex={-1} className={ord === x.id ? 'valgt' : undefined}>
                  <dt>{notasjon(x[sprak].ord)}</dt>
                  <dd>
                    {notasjon(x[sprak].tekst)}
                    {x.forklaring && (
                      <>
                        {' '}
                        <button type="button" className="lenkeknapp" aria-label={b.visFormelFor(x[sprak].ord)} onClick={() => forklar({ forklaring: x.forklaring! })}>
                          {b.visFormel}
                        </button>
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
    </article>
  );
}
