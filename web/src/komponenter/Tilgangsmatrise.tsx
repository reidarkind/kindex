import { useState } from 'react';
import type { Kjede, Leddpar, Tilgang, Tilgangstype } from '@kindex/motor';
import { fmt } from '../lib/format';
import { useT } from '../i18n';

const MAKS_RUTENETT = 30;

const TYPER: Tilgangstype[] = ['eksklusiv_selgerkrav', 'eksklusiv_kjoperkrav', 'leveringsnekt', 'eierbinding', 'friksjon', 'annet'];

function tilstand(l: Tilgang | undefined): 'apen' | 'stengt' | 'hemmet' {
  if (!l || l.verdi >= 1) return 'apen';
  return l.verdi === 0 ? 'stengt' : 'hemmet';
}

/** Setter en lenke i leddparet. Åpne lenker uten type fjernes (åpen er standard). */
export function settLenke(p: Leddpar, fra: string, til: string, endring: Partial<Tilgang> | null): Leddpar {
  const rest = p.tilgang.filter((l) => !(l.fra === fra && l.til === til));
  if (endring === null) return { ...p, tilgang: rest };
  const fins = p.tilgang.find((l) => l.fra === fra && l.til === til);
  const ny: Tilgang = { fra, til, verdi: 1, ...fins, ...endring };
  if (ny.verdi >= 1 && !ny.type) return { ...p, tilgang: rest };
  return { ...p, tilgang: [...rest, ny] };
}

/** Rutenett over lenkene mellom to naboledd. Klikk veksler åpen → stengt → hemmet → åpen. */
export function Tilgangsmatrise({ kjede, t, onEndre }: { kjede: Kjede; t: number; onEndre: (p: Leddpar) => void }) {
  const o = useT();
  const g = o.tilgang;
  const p = kjede.leddpar[t]!;
  const selgere = kjede.ledd[t]!.aktorer;
  const kjopere = kjede.ledd[t + 1]!.aktorer;
  const [valgt, settValgt] = useState<{ fra: string; til: string } | null>(null);
  const finn = (fra: string, til: string) => p.tilgang.find((l) => l.fra === fra && l.til === til);
  const stor = selgere.length > MAKS_RUTENETT || kjopere.length > MAKS_RUTENETT;
  const vl = valgt ? finn(valgt.fra, valgt.til) : undefined;
  const navnFra = (id: string) => selgere.find((a) => a.id === id)?.navn ?? id;
  const navnTil = (id: string) => kjopere.find((a) => a.id === id)?.navn ?? id;

  const veksle = (fra: string, til: string) => {
    const l = finn(fra, til);
    const s = tilstand(l);
    const type = l?.type;
    if (s === 'apen') onEndre(settLenke(p, fra, til, { verdi: 0, type: type ?? 'eksklusiv_selgerkrav' }));
    else if (s === 'stengt') onEndre(settLenke(p, fra, til, { verdi: 0.5, type: type === 'eierbinding' ? type : 'friksjon' }));
    else onEndre(settLenke(p, fra, til, { verdi: 1, type: type === 'eierbinding' ? 'eierbinding' : undefined }));
    settValgt({ fra, til });
  };

  return (
    <div className="tilgang">
      <label className="avkryssing">
        <input type="checkbox" checked={Boolean(p.tilgangUkjent)} onChange={(e) => onEndre({ ...p, tilgangUkjent: e.target.checked || undefined })} /> {g.ukjent}
      </label>
      {selgere.length === 0 || kjopere.length === 0 ? (
        <p className="dempet">{g.leggInn}</p>
      ) : stor ? (
        <StorListe kjede={kjede} t={t} onEndre={onEndre} />
      ) : (
        <div className="rull">
          <table className="matrise">
            <caption className="skjult">{g.caption(kjede.ledd[t]!.navn, kjede.ledd[t + 1]!.navn)}</caption>
            <thead>
              <tr>
                <th scope="col" className="hjørne">
                  <span className="dempet liten">{g.hjorne}</span>
                </th>
                {kjopere.map((k) => (
                  <th key={k.id} scope="col" title={k.navn}>
                    <span className="kolonnenavn">{k.navn}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selgere.map((s) => (
                <tr key={s.id}>
                  <th scope="row" title={s.navn}>
                    {s.navn}
                  </th>
                  {kjopere.map((k) => {
                    const l = finn(s.id, k.id);
                    const st = tilstand(l);
                    const er = valgt?.fra === s.id && valgt.til === k.id;
                    return (
                      <td key={k.id}>
                        <button
                          type="button"
                          className={`celle ${st}${er ? ' valgt' : ''}`}
                          onClick={() => veksle(s.id, k.id)}
                          onFocus={() => settValgt({ fra: s.id, til: k.id })}
                          aria-label={`${s.navn} → ${k.navn}: ${st === 'apen' ? g.apen : st === 'stengt' ? g.stengt : g.hemmet(fmt(l!.verdi, 2))}${l?.type ? `, ${o.tilgangstype[l.type]}` : ''}. ${g.klikk}`}
                        >
                          {st === 'apen' ? (l?.type === 'eierbinding' ? '⌂' : '') : st === 'stengt' ? '✕' : '◐'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!stor && (
        <p className="dempet liten">
          {g.tegnforklaring}
        </p>
      )}
      {valgt && !stor && (
        <LenkeEditor
          tittel={`${navnFra(valgt.fra)} → ${navnTil(valgt.til)}`}
          lenke={vl}
          onEndre={(e) => onEndre(settLenke(p, valgt.fra, valgt.til, e))}
        />
      )}
    </div>
  );
}

function LenkeEditor({ tittel, lenke, onEndre }: { tittel: string; lenke: Tilgang | undefined; onEndre: (e: Partial<Tilgang> | null) => void }) {
  const o = useT();
  const g = o.tilgang;
  const st = tilstand(lenke);
  return (
    <fieldset className="lenke-editor">
      <legend>{tittel}</legend>
      <label>
        {g.tilgang}{' '}
        <select
          value={st}
          onChange={(e) => {
            const v = e.target.value;
            onEndre(v === 'apen' ? { verdi: 1, type: lenke?.type === 'eierbinding' ? 'eierbinding' : undefined } : v === 'stengt' ? { verdi: 0, type: lenke?.type ?? 'annet' } : { verdi: 0.5, type: lenke?.type ?? 'friksjon' });
          }}
        >
          <option value="apen">{g.apenValg}</option>
          <option value="stengt">{g.stengtValg}</option>
          <option value="hemmet">{g.hemmetValg}</option>
        </select>
      </label>
      {st === 'hemmet' && (
        <label>
          {g.verdi}{' '}
          <input type="number" min={0.01} max={0.99} step={0.05} value={lenke?.verdi ?? 0.5} onChange={(e) => onEndre({ verdi: Math.min(0.99, Math.max(0.01, Number(e.target.value))) })} />
        </label>
      )}
      <label>
        {g.grunn}{' '}
        <select value={lenke?.type ?? ''} onChange={(e) => onEndre({ type: (e.target.value || undefined) as Tilgangstype | undefined })}>
          <option value="">{g.ikkeOppgitt}</option>
          {TYPER.map((t) => (
            <option key={t} value={t}>
              {o.tilgangstype[t]} – {o.tilgangstypeHjelp[t]}
            </option>
          ))}
        </select>
      </label>
    </fieldset>
  );
}

/** For store ledd: liste over lenker som ikke er åpne, og et skjema for å legge til. */
function StorListe({ kjede, t, onEndre }: { kjede: Kjede; t: number; onEndre: (p: Leddpar) => void }) {
  const o = useT();
  const g = o.tilgang;
  const p = kjede.leddpar[t]!;
  const selgere = kjede.ledd[t]!.aktorer;
  const kjopere = kjede.ledd[t + 1]!.aktorer;
  const [fra, settFra] = useState(selgere[0]?.id ?? '');
  const [til, settTil] = useState(kjopere[0]?.id ?? '');
  const navnFra = (id: string) => selgere.find((a) => a.id === id)?.navn ?? id;
  const navnTil = (id: string) => kjopere.find((a) => a.id === id)?.navn ?? id;
  return (
    <>
      <p className="dempet">{g.stor}</p>
      <ul className="lenkeliste">
        {p.tilgang.map((l) => (
          <li key={`${l.fra}-${l.til}`}>
            <LenkeEditor tittel={`${navnFra(l.fra)} → ${navnTil(l.til)}`} lenke={l} onEndre={(e) => onEndre(settLenke(p, l.fra, l.til, e))} />
            <button type="button" className="lenkeknapp fare" onClick={() => onEndre(settLenke(p, l.fra, l.til, null))}>
              {g.fjern}
            </button>
          </li>
        ))}
      </ul>
      <div className="knapperad">
        <label>
          {g.fra}{' '}
          <select value={fra} onChange={(e) => settFra(e.target.value)}>
            {selgere.map((a) => (
              <option key={a.id} value={a.id}>
                {a.navn}
              </option>
            ))}
          </select>
        </label>
        <label>
          {g.til}{' '}
          <select value={til} onChange={(e) => settTil(e.target.value)}>
            {kjopere.map((a) => (
              <option key={a.id} value={a.id}>
                {a.navn}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => onEndre(settLenke(p, fra, til, { verdi: 0, type: 'annet' }))}>
          {g.steng}
        </button>
      </div>
    </>
  );
}
