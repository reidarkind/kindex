import { useEffect, useState } from 'react';
import type { Analyse, Katalogkjede } from '@kindex/motor';
import { hentKjedefil } from '../lib/katalog';
import { analyser } from '../lib/motorKlient';
import { Linjegraf, type Serie } from './Linjegraf';
import { useSprak, useT } from '../i18n';
import { medSprak, engelsk } from '../lib/sprakMotor';
import { kjedePaSprak } from '../lib/sprakdata';

interface Aarsdata {
  aar: number;
  analyse: Analyse | null;
  feil?: string;
}

const VALG = { medKobling: false, terskelsett: [] } as const;

/** Historikk over år: h_t per ledd og K, med hendelser fra katalogen markert. Regnes i bakgrunnen. */
export function Historikk({ oppforing, valgtAar, onVelgAar }: { oppforing: Katalogkjede; valgtAar: number; onVelgAar: (aar: number) => void }) {
  const o = useT();
  const { sprak } = useSprak();
  const [data, settData] = useState<Aarsdata[]>([]);
  const år = [...oppforing.aar].sort((a, b) => a.aar - b.aar);
  useEffect(() => {
    let aktiv = true;
    settData([]);
    (async () => {
      for (const { aar, fil } of [...oppforing.aar].sort((a, b) => a.aar - b.aar)) {
        if (!aktiv) return;
        let rad: Aarsdata;
        try {
          const kjede = await hentKjedefil(fil);
          const analyse = await analyser(kjedePaSprak(kjede, sprak), medSprak({ ...VALG, terskelsett: [] }, sprak), { kø: 'bakgrunn', nokkel: `historikk:${oppforing.id}:${aar}:${sprak}` });
          rad = { aar, analyse };
        } catch (e) {
          rad = { aar, analyse: null, feil: e instanceof Error ? e.message : String(e) };
        }
        if (aktiv) settData((d) => [...d, rad]);
      }
    })();
    return () => {
      aktiv = false;
    };
  }, [oppforing, sprak]);

  if (år.length < 2) return <p className="dempet">{o.historikk.ettAar}</p>;

  // Seriene følger ledd-id; navnet tas fra siste år der leddet finnes.
  const leddNavn = new Map<string, string>();
  for (const d of data) d.analyse?.ledd.forEach((l) => leddNavn.set(l.id, l.navn));
  const serier: Serie[] = [...leddNavn].map(([id, navn]) => ({
    navn: `h_t ${navn}`,
    punkter: data.map((d) => {
      const l = d.analyse?.status === 'ok' ? d.analyse.ledd.find((x) => x.id === id) : undefined;
      const iv = l?.h?.verdi;
      return { x: d.aar, y: iv ? (iv.punkt ?? iv.lav) : null, lav: iv?.lav, hoy: iv?.hoy };
    }),
  }));
  serier.push({
    navn: 'K',
    stiplet: true,
    punkter: data.map((d) => {
      const iv = d.analyse?.status === 'ok' ? d.analyse.kjedemal.K?.verdi : undefined;
      return { x: d.aar, y: iv ? (iv.punkt ?? iv.lav) : null, lav: iv?.lav, hoy: iv?.hoy };
    }),
  });
  const feilår = data.filter((d) => d.feil || d.analyse?.status === 'feil');
  const ferdig = data.length >= år.length;

  return (
    <div>
      {!ferdig && (
        <p className="laster" role="status">
          {o.historikk.regner(Math.min(data.length + 1, år.length), år.length)}
        </p>
      )}
      {data.length > 0 && (
        <Linjegraf
          tittel={o.historikk.grafTittel(engelsk(oppforing, 'navn', sprak) ?? oppforing.navn)}
          serier={serier}
          markeringer={(oppforing.hendelser ?? []).map((h) => ({ x: h.aar, tekst: h.tekst }))}
          xNavn={o.felles.aar}
          yNavn="nats"
          merketX={valgtAar}
          onVelgX={onVelgAar}
        />
      )}
      {feilår.length > 0 && (
        <p className="dempet">
          {o.historikk.ingenTall(feilår.map((d) => d.aar).join(', '), feilår[0]!.feil ?? feilår[0]!.analyse?.feil[0]?.tekst ?? '')}
        </p>
      )}
      {(oppforing.hendelser ?? []).length > 0 && (
        <>
          <h3>{o.historikk.hendelser}</h3>
          <ul className="hendelser">
            {oppforing.hendelser!.map((h) => (
              <li key={`${h.aar}-${h.tekst}`}>
                <button type="button" className="lenkeknapp" onClick={() => onVelgAar(h.aar)} disabled={!år.some((a) => a.aar === h.aar)}>
                  {h.aar}
                </button>
                : {h.tekst}
                {h.kilde && (
                  <span className="dempet">
                    {' '}
                    (
                    {h.kilde.url ? (
                      <a href={h.kilde.url} target="_blank" rel="noreferrer">
                        {h.kilde.tekst}
                      </a>
                    ) : (
                      h.kilde.tekst
                    )}
                    )
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
