import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Katalogkjede, Sakskatalog } from '@kindex/motor/modell';
import { hentKatalog } from '../lib/katalog';
import { hentSakskatalog } from '../lib/saker';
import { useLast } from '../lib/bruk';
import { useTittel } from '../lib/tittel';
import { prosent } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { engelsk } from '../lib/sprakMotor';

type Sakskort = Sakskatalog['saker'][number];

/** Katalogkjedene er norske; index.json har ikke eget landfelt. */
const KATALOGLAND = 'NO';

/** Antall ledd i en katalogkjede, lest av navnet («Kjøtt: bonde → slakteri → …»). index.json har ikke kjedefilene. */
export function leddFraNavn(navn: string): number {
  return navn.split('→').length;
}

/** Fritekst: alle ord i søket må finnes i en av tekstene (uten hensyn til store og små bokstaver). */
export function passerSok(sok: string, tekster: (string | undefined)[]): boolean {
  const ord = sok.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!ord.length) return true;
  const hele = tekster.filter(Boolean).join(' ').toLowerCase();
  return ord.every((o) => hele.includes(o));
}

export function KatalogSide() {
  const o = useT();
  const k = o.katalog;
  const { sprak } = useSprak();
  useTittel(k.tittel);
  const katalog = useLast(hentKatalog, []);
  // Sakene lastes for seg, så de fulle kjedene vises uten å vente på dem.
  const saker = useLast(hentSakskatalog, []);
  const [sp, settSp] = useSearchParams();
  const [sok, settSok] = useState(() => sp.get('sok') ?? '');
  const land = sp.get('land') ?? '';
  const sett = (n: string, v: string) => {
    const ny = new URLSearchParams(sp);
    if (v) ny.set(n, v);
    else ny.delete(n);
    settSp(ny, { replace: true });
  };
  const nullstill = () => (settSok(''), settSp(new URLSearchParams(), { replace: true }));
  const landNavn = (l: string) => o.saker.land[l] ?? l;

  const fulle: Katalogkjede[] = katalog.status === 'ok' ? katalog.data.kjeder : [];
  const sakene: Sakskort[] = saker.status === 'ok' ? saker.data.saker.filter((s) => s.kjede) : [];
  const fulleSynlige = fulle.filter(
    (kj) => (!land || land === KATALOGLAND) && passerSok(sok, [kj.navn, kj.navnEn, kj.beskrivelse, kj.beskrivelseEn, landNavn(KATALOGLAND)]),
  );
  const sakeneSynlige = sakene.filter(
    (s) =>
      (!land || s.land === land) &&
      passerSok(sok, [s.tittel.nb, s.tittel.en, s.kjede?.navn, s.kjede?.navnEn, o.saker.myndighet[s.myndighet], landNavn(s.land), String(s.aar)]),
  );
  const alleLand = [...new Set([...(fulle.length ? [KATALOGLAND] : []), ...sakene.map((s) => s.land)])].sort((a, b) => landNavn(a).localeCompare(landNavn(b)));
  const aktivtFilter = !!sok || !!land;

  return (
    <section className="katalogside">
      <h1>{k.tittel}</h1>
      <p className="ingress">{k.ingress}</p>

      <fieldset className="filter">
        <legend>{k.filter}</legend>
        <label>
          {k.sok}{' '}
          <input type="search" value={sok} onChange={(e) => (settSok(e.target.value), sett('sok', e.target.value))} />
        </label>
        <label>
          {k.land}{' '}
          <select value={land} onChange={(e) => sett('land', e.target.value)}>
            <option value="">{k.alleLand}</option>
            {alleLand.map((l) => (
              <option key={l} value={l}>
                {landNavn(l)}
              </option>
            ))}
          </select>
        </label>
        {aktivtFilter && (
          <button type="button" className="sekundær" onClick={nullstill}>
            {k.nullstill}
          </button>
        )}
      </fieldset>

      <section className="katalogdel" aria-labelledby="fulle-t">
        <h2 id="fulle-t">{k.fulleTittel(fulleSynlige.length, fulle.length)}</h2>
        <p className="dempet">{k.fulleForklaring}</p>
        {katalog.status === 'laster' && (
          <p className="laster" role="status">
            {k.laster}
          </p>
        )}
        {katalog.status === 'feil' && (
          <p className="feil" role="alert">
            {k.feil(katalog.feil)}
          </p>
        )}
        {katalog.status === 'ok' && fulle.length === 0 && <p className="dempet">{k.tom}</p>}
        {katalog.status === 'ok' && fulle.length > 0 && fulleSynlige.length === 0 && <IngenTreff tekst={k.ingenTreff} nullstill={nullstill} knapp={k.nullstill} />}
        {fulleSynlige.length > 0 && (
          <div className="kort-rad">
            {fulleSynlige.map((kj) => {
              const år = kj.aar.map((a) => a.aar).sort((a, b) => a - b);
              return (
                <Link key={kj.id} to={`/katalog/${kj.id}`} className="kort katalogkort">
                  <h3>{engelsk(kj, 'navn', sprak) ?? kj.navn}</h3>
                  <p>{engelsk(kj, 'beskrivelse', sprak) ?? kj.beskrivelse}</p>
                  <p className="dempet liten">
                    {landNavn(KATALOGLAND)} · {år.length === 1 ? år[0] : k.aarTekst(år[0]!, år[år.length - 1]!, år.length)} · {k.ledd(leddFraNavn(kj.navn))}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="katalogdel" aria-labelledby="sakkjeder-t">
        <h2 id="sakkjeder-t">{k.sakerTittel(sakeneSynlige.length, sakene.length)}</h2>
        <p className="dempet">{k.sakerForklaring}</p>
        {saker.status === 'laster' && (
          <p className="laster" role="status">
            {k.sakerLaster}
          </p>
        )}
        {saker.status === 'feil' && (
          <p className="feil" role="alert">
            {k.sakerFeil(saker.feil)}
          </p>
        )}
        {saker.status === 'ok' && sakene.length > 0 && sakeneSynlige.length === 0 && <IngenTreff tekst={k.ingenTreff} nullstill={nullstill} knapp={k.nullstill} />}
        {sakeneSynlige.length > 0 && (
          <div className="kort-rad">
            {sakeneSynlige.map((s) => {
              const kj = s.kjede!;
              const tittel = sprak === 'en' ? (s.tittel.en ?? s.tittel.nb) : s.tittel.nb;
              return (
                <Link key={s.id} to={{ pathname: `/saker/${s.id}`, hash: 'kjeden' }} className="kort katalogkort">
                  <h3 lang={sprak === 'en' ? 'nb' : undefined}>{kj.navn}</h3>
                  <p>{tittel}</p>
                  <p className="dempet liten">
                    {o.saker.myndighet[s.myndighet] ?? s.myndighet} · {s.aar} · {landNavn(s.land)}
                  </p>
                  <p className="liten">
                    {k.ledd(kj.ledd)} · {k.aktorer(kj.aktorer)} · {k.storsteAndel(prosent(kj.storsteAndel, 0))}
                  </p>
                  <p className="katalogmerker">
                    <span className="saksmerke fra-sak">{k.fraSak}</span>
                    {kj.anslatt && (
                      <span className="saksmerke anslatt" title={k.anslattForklaring}>
                        {k.anslatt}
                      </span>
                    )}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}

function IngenTreff({ tekst, knapp, nullstill }: { tekst: string; knapp: string; nullstill: () => void }) {
  return (
    <p className="dempet">
      {tekst}{' '}
      <button type="button" className="lenkeknapp" onClick={nullstill}>
        {knapp}
      </button>
    </p>
  );
}
