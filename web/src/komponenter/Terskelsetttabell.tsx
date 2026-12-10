import { Link } from 'react-router-dom';
import type { Terskelsettrad, Terskelsettvurdering } from '@kindex/motor';
import { useT } from '../i18n';
import { Tall } from './Tall';
import { BeslutningMerke } from './Saksmerker';

const HHI = { skala: 10000, desimaler: 0 } as const;

/**
 * Raden setningen om ulik beslutning måles mot: settet som gjaldt for saken, ellers det første
 * valgte settet, ellers den første raden.
 */
function referanse(v: Terskelsettvurdering, valgte?: ReadonlySet<string>): Terskelsettrad {
  return v.rader.find((r) => r.gjaldt) ?? v.rader.find((r) => valgte?.has(r.sett.id)) ?? v.rader[0]!;
}

/** Setningen når beslutningen skifter med settet, f.eks. «Etter USA 2010 ville Kindex sagt … mot … etter EU 2004.» */
export function ulikSetning(v: Terskelsettvurdering, beslutningsnavn: Record<string, string>, ulik: (a: string, ba: string, b: string, bb: string) => string, valgte?: ReadonlySet<string>): string | null {
  if (!v.ulikBeslutning || !v.rader.length) return null;
  const ref = referanse(v, valgte);
  const annen = v.rader.find((r) => r.beslutning !== ref.beslutning);
  if (!annen) return null;
  return ulik(annen.sett.navn, beslutningsnavn[annen.beslutning] ?? annen.beslutning, ref.sett.navn, beslutningsnavn[ref.beslutning] ?? ref.beslutning);
}

/**
 * Saken eller scenariet under hvert terskelsett (motoren: vurderEtterTerskelsett): HHI etter, ΔHHI,
 * sonen med settets egne ord og Kindex-beslutningen. `valgte` uthever settene brukeren har valgt.
 */
export function Terskelsetttabell({ v, valgte, tittelId }: { v: Terskelsettvurdering; valgte?: ReadonlySet<string>; tittelId?: string }) {
  const o = useT();
  const t = o.terskelrad;
  const flere = v.rader.some((r) => r.fusjoner.length > 1);
  const setning = ulikSetning(v, o.saker.beslutning, t.ulik, valgte);
  return (
    <div className="terskelsetttabell">
      {v.utenSoner && <p className="dempet liten">{t.utenSoner}</p>}
      <div className="rull">
        <table className="tabell smal" aria-labelledby={tittelId}>
          <thead>
            <tr>
              <th scope="col">{t.sett}</th>
              <th scope="col" className="tall">
                {t.hhiEtter}
              </th>
              <th scope="col" className="tall">
                {t.deltaHHI}
              </th>
              <th scope="col">{t.sone}</th>
              <th scope="col">{t.beslutning}</th>
            </tr>
          </thead>
          <tbody>
            {v.rader.map((r) => {
              const valgt = valgte?.has(r.sett.id) ?? false;
              return (
                <tr key={r.sett.id} className={[r.gjaldt ? 'gjaldt' : '', valgt ? 'valgt' : ''].filter(Boolean).join(' ') || undefined}>
                  <th scope="row">
                    <Link to="/grenseverdier">{r.sett.navn}</Link>
                    {r.sett.egne && <span className="dempet liten"> ({t.egne})</span>}
                    {r.gjaldt && (
                      <div>
                        <span className="settmerke">{t.gjaldt}</span>
                      </div>
                    )}
                    {valgt && (
                      <div>
                        <span className="settmerke">{t.valgt}</span>
                      </div>
                    )}
                  </th>
                  <td className="tall">
                    {r.fusjoner.length === 0 ? (
                      <span className="dempet">–</span>
                    ) : (
                      r.fusjoner.map((f, i) => (
                        <div key={i}>
                          {flere && <span className="dempet liten">{f.leddNavn}: </span>}
                          <Tall tall={f.hhiEtter} kontekst={f.leddNavn} {...HHI} />
                        </div>
                      ))
                    )}
                  </td>
                  <td className="tall">
                    {r.fusjoner.length === 0 ? (
                      <span className="dempet">–</span>
                    ) : (
                      r.fusjoner.map((f, i) => (
                        <div key={i}>
                          {flere && <span className="dempet liten">{f.leddNavn}: </span>}
                          <Tall tall={f.deltaHHI} kontekst={f.leddNavn} {...HHI} />
                        </div>
                      ))
                    )}
                  </td>
                  <td>
                    {r.fusjoner.length === 0 ? (
                      <span className="dempet">{t.utenSonerKort}</span>
                    ) : (
                      r.fusjoner.map((f, i) => (
                        <div key={i}>
                          {flere && <span className="dempet liten">{f.leddNavn}: </span>}
                          <span className={`sone sone-${f.sone ?? 'ingen'}`}>{f.soneTekst || '–'}</span>
                          {!f.sikker && (
                            <span className="dempet" title={t.usikker} aria-label={t.usikker}>
                              {' '}
                              ?
                            </span>
                          )}
                          <div className="dempet liten">{f.regler.length ? `${t.regler} ${f.regler.join(' ')}` : t.ingenRegler}</div>
                        </div>
                      ))
                    )}
                  </td>
                  <td>
                    <BeslutningMerke b={r.beslutning} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="liten">{setning ?? t.likBeslutning}</p>
    </div>
  );
}
