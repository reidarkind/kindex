import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { hentKjedefil } from '../lib/katalog';
import { useLast } from '../lib/bruk';
import { lagre, nyId } from '../lib/lagring';
import { kjedePaSprak, kjedeTilKopi } from '../lib/sprakdata';
import { prosent, visIntervall } from '../lib/format';
import { useTittel } from '../lib/tittel';
import { beregn, lagretMarked, type Grossistberegning, spenn, STANDARDVALG, SCENARIER, tabellrader, tekstdeler } from '../lib/grossisttilgang';
import { useSprak, useT } from '../i18n';

const STI = '/grossisttilgang';
const FIL = 'dagligvare/2025.json';

/** Tekst med kildehenvisninger og lenker til metoden. */
function Tekst({ s }: { s: string }) {
  return (
    <>
      {tekstdeler(s).map((d, i) =>
        d.type === 'tekst' ? (
          <span key={i}>{d.tekst}</span>
        ) : d.type === 'kilde' ? (
          <Link key={i} to={{ pathname: STI, hash: `kilde-${d.nr}` }} replace className="kildehenvisning">
            [{d.nr}
            {d.side ? `, ${d.side}` : ''}]
          </Link>
        ) : (
          <Link key={i} to={{ pathname: '/metode', hash: d.anker }}>
            {d.tekst}
          </Link>
        ),
      )}
    </>
  );
}

export function Grossisttilgang() {
  const o = useT();
  const { sprak } = useSprak();
  const g = o.grossist;
  useTittel(g.kort);
  const nav = useNavigate();
  const { hash } = useLocation();
  const fil = useLast(() => hentKjedefil(FIL), []);
  const rå = fil.status === 'ok' ? fil.data : null;
  const valg = STANDARDVALG;
  const beregning = useMemo((): { ok: Grossistberegning } | { feil: string } | null => {
    if (!rå) return null;
    try {
      return { ok: beregn(kjedePaSprak(rå, sprak), valg, sprak) };
    } catch (e) {
      return { feil: e instanceof Error ? e.message : String(e) };
    }
  }, [rå, sprak, valg]);
  const [lagrer, settLagrer] = useState(false);

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    el?.scrollIntoView?.({ block: 'start' });
  }, [hash, beregning]);

  async function apne() {
    if (!rå) return;
    settLagrer(true);
    const m = lagretMarked(kjedeTilKopi(rå, sprak), valg, sprak, o, nyId);
    await lagre(m);
    nav(`/mine/${m.id}`);
  }

  const b = beregning && 'ok' in beregning ? beregning.ok : null;
  const rader = b ? tabellrader(b, o) : [];

  return (
    <article className="grossisttilgang">
      <h1>{g.tittel}</h1>
      <p className="ingress">{g.ingress}</p>
      {g.seksjoner.map((s) => (
        <section key={s.id} aria-labelledby={`gt-${s.id}`}>
          <h2 id={`gt-${s.id}`}>{s.tittel}</h2>
          {s.avsnitt.map((a, i) => (
            <p key={i}>
              <Tekst s={a} />
            </p>
          ))}
        </section>
      ))}

      <section aria-labelledby="gt-tabell" id="tabell">
        <h2 id="gt-tabell">{g.tabelltittel}</h2>
        <p>{g.tabellIngress(prosent(valg.andel, 1))}</p>
        <ul>
          <li>{g.scenarioTekst.A}</li>
          <li>{g.scenarioTekst.B}</li>
          <li>{g.scenarioTekst.C(prosent(valg.importandel, 0))}</li>
        </ul>
        {fil.status === 'feil' && (
          <p className="feil" role="alert">
            {g.feil(fil.feil)}
          </p>
        )}
        {beregning && 'feil' in beregning && (
          <p className="feil" role="alert">
            {g.feil(beregning.feil)}
          </p>
        )}
        {!beregning && fil.status !== 'feil' && (
          <p className="laster" role="status">
            {g.regner}
          </p>
        )}
        {b && (
          <>
            <div className="rull">
              <table className="tabell grossisttabell">
                <thead>
                  <tr>
                    <th scope="col">{g.kolonne.maal}</th>
                    {SCENARIER.map((id) => (
                      <th key={id} scope="col" className="tall">
                        {g.kolonne[id]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rader.map((r) =>
                    r.gruppe ? (
                      <tr key={r.id} className="gruppe">
                        <th scope="colgroup" colSpan={SCENARIER.length + 1}>
                          {r.etikett}
                        </th>
                      </tr>
                    ) : (
                      <tr key={r.id}>
                        <th scope="row">{r.etikett}</th>
                        {r.celler.map((c, i) => (
                          <td key={i} className="tall">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
            <ul className="dempet liten">
              <li>{g.katalogK(visIntervall(b.katalogK, { desimaler: 3 }))}</li>
              {g.merknader(spenn(b.epsilon), spenn(b.utenforandel, true)).map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </>
        )}
        <div className="knapperad">
          <button type="button" onClick={apne} disabled={!rå || lagrer}>
            {lagrer ? g.lagrer : g.apne}
          </button>
          <span className="dempet">{g.apneTekst}</span>
        </div>
      </section>

      <section aria-labelledby="gt-lenker">
        <h2 id="gt-lenker">{g.lenkerTittel}</h2>
        <ul>
          {g.lenker.map((l) => (
            <li key={l.anker}>
              <Link to={{ pathname: '/metode', hash: l.anker }}>{l.tekst}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gt-kilder">
        <h2 id="gt-kilder">{g.kilderTittel}</h2>
        <ol className="kildeliste">
          {g.kilder.map((k, i) => (
            <li key={k.url} id={`kilde-${i + 1}`} tabIndex={-1}>
              {k.tekst}{' '}
              <a href={k.url} target="_blank" rel="noreferrer">
                {k.url}
              </a>
            </li>
          ))}
        </ol>
        <p className="dempet liten">{g.notat}</p>
      </section>
    </article>
  );
}
