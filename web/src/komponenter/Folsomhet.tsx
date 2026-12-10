import { useMemo, useState } from 'react';
import type { Kjede } from '@kindex/motor';
import { entropiIntervall, hhiIntervall } from '@kindex/motor/ufullstendig';
import { Linjegraf, SERIEFARGER, type Serie } from './Linjegraf';
import { fmt, prosent } from '../lib/format';
import { useT } from '../i18n';
import { BegrepTekst } from './Begrep';

const STEG = Array.from({ length: 20 }, (_, i) => (i + 1) / 20);

/**
 * Følsomhet: hvor bredt HHI- og entropi-intervallet på et ledd er som funksjon av dekningsgraden.
 * De observerte andelene skaleres så de summerer til dekningsgraden c; forholdet mellom dem holdes fast.
 */
export function Folsomhet({ kjede }: { kjede: Kjede }) {
  const o = useT();
  const f = o.folsomhet;
  const kandidater = kjede.ledd.map((l, t) => ({ l, t })).filter(({ l }) => l.aktorer.some((a) => a.andel > 0));
  const start = kandidater.find(({ l }) => (l.dekningsgrad ?? l.aktorer.reduce((s, a) => s + a.andel, 0)) < 1 - 1e-9) ?? kandidater[0];
  const [valgt, settValgt] = useState<number>(start?.t ?? 0);
  const ledd = kjede.ledd[valgt];

  const data = useMemo(() => {
    if (!ledd) return null;
    const andeler = ledd.aktorer.map((a) => a.andel).filter((s) => s > 0);
    const c0 = andeler.reduce((a, b) => a + b, 0);
    if (!(c0 > 0)) return null;
    const tak = ledd.antallTak !== undefined ? Math.max(1, ledd.antallTak - andeler.length) : undefined;
    const storste = Boolean(ledd.storsteObservert);
    const punkter = [...new Set([...STEG, Math.min(1, c0)])].sort((a, b) => a - b);
    return {
      c0,
      tak,
      rader: punkter.map((c) => {
        const obs = andeler.map((s) => (s * c) / c0);
        const hhi = hhiIntervall(obs, storste);
        const H = entropiIntervall(obs, storste, tak);
        return { c, hhiLav: hhi.lav * 10000, hhiHoy: hhi.hoy * 10000, hLav: H.lav, hHoy: Number.isFinite(H.hoy) ? H.hoy : null };
      }),
    };
  }, [ledd]);

  if (!kandidater.length) return <p className="dempet">{f.ingen}</p>;

  const hhiSerier: Serie[] = data
    ? [
        { navn: f.ovre, farge: SERIEFARGER[1], punkter: data.rader.map((r) => ({ x: r.c * 100, y: r.hhiHoy, lav: r.hhiLav, hoy: r.hhiHoy })) },
        { navn: f.nedre, farge: SERIEFARGER[0], punkter: data.rader.map((r) => ({ x: r.c * 100, y: r.hhiLav })) },
      ]
    : [];
  const hSerier: Serie[] = data
    ? [
        { navn: f.ovre, farge: SERIEFARGER[1], punkter: data.rader.map((r) => ({ x: r.c * 100, y: r.hHoy, lav: r.hLav, hoy: r.hHoy })) },
        { navn: f.nedre, farge: SERIEFARGER[0], punkter: data.rader.map((r) => ({ x: r.c * 100, y: r.hLav })) },
      ]
    : [];

  return (
    <div>
      <p>
        <BegrepTekst>{f.intro}</BegrepTekst>
      </p>
      <label>
        {o.felles.ledd}{' '}
        <select value={valgt} onChange={(e) => settValgt(Number(e.target.value))}>
          {kandidater.map(({ l, t }) => (
            <option key={l.id} value={t}>
              {l.navn}
            </option>
          ))}
        </select>
      </label>
      {data && (
        <>
          <p className="dempet">
            {f.dagens(prosent(data.c0))} {ledd?.storsteObservert ? f.storste : f.ikkeStorste} {data.tak !== undefined ? f.tak(data.tak) : f.utenTak}
          </p>
          <div className="to-kolonner">
            <Linjegraf tittel={f.hhiTittel} serier={hhiSerier} xNavn={f.x} yNavn="HHI" xFormat={(x) => fmt(x, 0)} yDesimaler={0} merketX={data.c0 * 100} hoyde={240} />
            <Linjegraf tittel={f.hTittel} serier={hSerier} xNavn={f.x} yNavn="H" xFormat={(x) => fmt(x, 0)} merketX={data.c0 * 100} hoyde={240} />
          </div>
        </>
      )}
    </div>
  );
}
