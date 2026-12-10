import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Kjede } from '@kindex/motor/modell';
import { hentAlle, importer, lagre, nyId, slett, eksporter, type LagretMarked } from '../lib/lagring';
import { useLast } from '../lib/bruk';
import { useTittel } from '../lib/tittel';
import { useT, type Ordbok } from '../i18n';

function tomKjede(navn: string, o: Ordbok): Kjede {
  const ledd = (id: string, n: string): Kjede['ledd'][number] => ({
    id,
    navn: n,
    aktorer: [
      { id: `${id}-a`, navn: o.mine.standardAktor(n, 'A'), andel: 0.5 },
      { id: `${id}-b`, navn: o.mine.standardAktor(n, 'B'), andel: 0.5 },
    ],
    malegrunnlag: 'volum',
    konkurranseform: 'ukjent',
  });
  return {
    id: nyId(),
    navn,
    aar: new Date().getFullYear(),
    ledd: [ledd('l1', o.mine.standardLedd[0]!), ledd('l2', o.mine.standardLedd[1]!)],
    leddpar: [{ t: 0, tilgang: [] }],
  };
}

export function MineMarkeder() {
  const o = useT();
  useTittel(o.mine.tittel);
  const [teller, settTeller] = useState(0);
  const markeder = useLast(hentAlle, [teller]);
  const filRef = useRef<HTMLInputElement>(null);
  const [feil, settFeil] = useState<string | null>(null);
  const nav = useNavigate();
  // Sletting uten bekreftelse: det slettede markedet kan hentes tilbake til neste sletting eller til siden forlates.
  const [slettet, settSlettet] = useState<LagretMarked | null>(null);
  const angreRef = useRef<HTMLButtonElement>(null);
  // Knappen som ble trykket, forsvinner med raden; flytt fokus til Angre.
  useEffect(() => {
    if (slettet) angreRef.current?.focus();
  }, [slettet]);

  async function nytt() {
    const m: LagretMarked = { id: nyId(), navn: o.mine.nyttNavn, endret: '', kjede: tomKjede(o.mine.nyttNavn, o), scenarier: [] };
    await lagre(m);
    nav(`/mine/${m.id}`);
  }

  async function lesFil(fil: File | undefined) {
    if (!fil) return;
    try {
      const m = await importer(fil, o.mine.importFeil);
      settFeil(null);
      nav(`/mine/${m.id}`);
    } catch (e) {
      settFeil(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <section>
      <h1>{o.mine.tittel}</h1>
      <p className="ingress">
        {o.mine.ingress}
      </p>
      <div className="knapperad">
        <button onClick={nytt}>{o.mine.nytt}</button>
        <button className="sekundær" onClick={() => filRef.current?.click()}>
          {o.mine.importer}
        </button>
        <input ref={filRef} type="file" aria-label={o.mine.velgFil} accept=".json,application/json" hidden onChange={(e) => lesFil(e.target.files?.[0])} />
      </div>
      {feil && (
        <p className="feil" role="alert">
          {feil}
        </p>
      )}
      <div role="status" aria-live="polite">
        {slettet && (
          <p className="angremelding">
            {o.mine.slettet(slettet.navn)}{' '}
            <button
              type="button"
              className="sekundær"
              ref={angreRef}
              onClick={async () => {
                await lagre(slettet);
                settSlettet(null);
                settTeller((t) => t + 1);
              }}
            >
              <span aria-hidden="true">↶ </span>
              {o.mine.angreSlett}
            </button>{' '}
            <button type="button" className="lenkeknapp" onClick={() => settSlettet(null)}>
              {o.felles.lukk}
            </button>
          </p>
        )}
      </div>
      {markeder.status === 'laster' && (
        <p className="laster" role="status">
          {o.mine.henter}
        </p>
      )}
      {markeder.status === 'feil' && (
        <p className="feil" role="alert">
          {o.mine.lagringFeil(markeder.feil)}
        </p>
      )}
      {markeder.status === 'ok' && markeder.data.length === 0 && (
        <p className="dempet">
          {o.mine.tom} <Link to="/katalog">{o.mine.tilKatalogen}</Link>
        </p>
      )}
      {markeder.status === 'ok' && markeder.data.length > 0 && (
        <div className="rull">
        <table className="tabell">
          <thead>
            <tr>
              <th>{o.mine.kol.navn}</th>
              <th>{o.mine.kol.ledd}</th>
              <th>{o.mine.kol.scenarier}</th>
              <th>{o.mine.kol.endret}</th>
              <th>
                <span className="skjult">{o.felles.handlinger}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {markeder.data.map((m) => (
              <tr key={m.id}>
                <td>
                  <Link to={`/mine/${m.id}`}>{m.navn}</Link>
                </td>
                <td>{m.kjede.ledd.map((l) => l.navn).join(' → ')}</td>
                <td>{m.scenarier.length}</td>
                <td>{new Date(m.endret).toLocaleString(o.locale)}</td>
                <td className="høyre">
                  <button className="lenkeknapp" onClick={() => eksporter(m)} aria-label={o.mine.eksporterNavn(m.navn)}>
                    {o.mine.eksporter}
                  </button>{' '}
                  <button
                    className="lenkeknapp fare"
                    aria-label={o.mine.slettNavn(m.navn)}
                    onClick={async () => {
                      await slett(m.id);
                      settSlettet(m);
                      settTeller((t) => t + 1);
                    }}
                  >
                    {o.felles.slett}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </section>
  );
}
