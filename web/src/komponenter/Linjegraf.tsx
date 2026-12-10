import { useId, useMemo, useState } from 'react';
import { fmt } from '../lib/format';
import { useT } from '../i18n';
import { notasjon } from './Notasjon';

/** Kategoriske farger i fast rekkefølge (validert palett, dataviz-referansen). */
export const SERIEFARGER = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];

export interface Punkt {
  x: number;
  y: number | null;
  /** Intervall rundt punktet (tegnes som bånd). */
  lav?: number | null;
  hoy?: number | null;
}

export interface Serie {
  navn: string;
  punkter: Punkt[];
  /** Stiplet linje, f.eks. for summen. */
  stiplet?: boolean;
  farge?: string;
}

export interface Markering {
  x: number;
  tekst: string;
}

interface Props {
  tittel: string;
  serier: Serie[];
  markeringer?: Markering[];
  xNavn: string;
  yNavn: string;
  /** Format for x-verdier (standard: heltall uten tusenskille, for år). */
  xFormat?: (x: number) => string;
  yDesimaler?: number;
  /** Fast x-markør, f.eks. valgt år eller dagens dekningsgrad. */
  merketX?: number;
  hoyde?: number;
  /** Kalles når brukeren klikker et x-punkt. */
  onVelgX?: (x: number) => void;
}

const B = 640;
const M = { v: 48, h: 120, o: 24, u: 38 };

function pene(min: number, max: number, n = 5): number[] {
  if (!(max > min)) return [min];
  const steg0 = (max - min) / n;
  const mag = 10 ** Math.floor(Math.log10(steg0));
  const steg = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => s >= steg0) ?? steg0;
  const ut: number[] = [];
  for (let v = Math.ceil(min / steg) * steg; v <= max + 1e-9; v += steg) ut.push(Math.round(v / steg) * steg);
  return ut;
}

/**
 * Enkel linjegraf i SVG med én y-akse, bånd for intervaller, markeringer (hendelser), direkte
 * etiketter ved linjeslutt, tegnforklaring, sikte med verktøytips og tabellvisning.
 */
export function Linjegraf({ tittel, serier, markeringer = [], xNavn, yNavn, xFormat = (x) => String(x), yDesimaler = 2, merketX, hoyde = 280, onVelgX }: Props) {
  const o = useT();
  const id = useId();
  const [hover, settHover] = useState<number | null>(null);
  const [tabell, settTabell] = useState(false);
  const farget = serier.map((s, i) => ({ ...s, farge: s.farge ?? SERIEFARGER[i % SERIEFARGER.length]! }));

  const { xs, xMin, xMax, yMin, yMax } = useMemo(() => {
    const xs = [...new Set(serier.flatMap((s) => s.punkter.map((p) => p.x)))].sort((a, b) => a - b);
    const ys = serier.flatMap((s) => s.punkter.flatMap((p) => [p.y, p.lav, p.hoy])).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const lo = Math.min(0, ...ys);
    const hi = ys.length ? Math.max(...ys) : 1;
    return { xs, xMin: xs[0] ?? 0, xMax: xs[xs.length - 1] ?? 1, yMin: lo, yMax: hi === lo ? lo + 1 : hi * 1.05 };
  }, [serier]);

  const H = hoyde;
  const px = (x: number) => M.v + (xMax === xMin ? (B - M.v - M.h) / 2 : ((x - xMin) / (xMax - xMin)) * (B - M.v - M.h));
  const py = (y: number) => H - M.u - ((y - yMin) / (yMax - yMin)) * (H - M.o - M.u);
  const yTikk = pene(yMin, yMax);
  // Når alle x-verdier er heltall (typisk årstall), skal aksen bare ha heltall.
  const xHeltall = xs.every((x) => Number.isInteger(x));
  const xTikk = xs.length <= 12 ? xs : xHeltall ? [...new Set(pene(xMin, xMax, 8).map((t) => Math.round(t)))] : pene(xMin, xMax, 8);

  const sti = (pts: Punkt[]) => {
    let d = '';
    let ny = true;
    for (const p of pts) {
      if (p.y === null || !Number.isFinite(p.y)) {
        ny = true;
        continue;
      }
      d += `${ny ? 'M' : 'L'}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`;
      ny = false;
    }
    return d;
  };
  const bånd = (pts: Punkt[]) => {
    const ok = pts.filter((p) => typeof p.lav === 'number' && typeof p.hoy === 'number' && p.lav !== p.hoy);
    if (ok.length < 2) return null;
    const opp = ok.map((p) => `${px(p.x).toFixed(1)},${py(p.hoy!).toFixed(1)}`);
    const ned = [...ok].reverse().map((p) => `${px(p.x).toFixed(1)},${py(p.lav!).toFixed(1)}`);
    return `M${opp.join('L')}L${ned.join('L')}Z`;
  };

  // Direkte etiketter ved linjeslutt, skjøvet fra hverandre.
  const etiketter = farget
    .map((s) => {
      const siste = [...s.punkter].reverse().find((p) => p.y !== null && Number.isFinite(p.y));
      return siste ? { navn: s.navn, farge: s.farge, y: py(siste.y!) } : null;
    })
    .filter((e): e is { navn: string; farge: string; y: number } => e !== null)
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < etiketter.length; i++) if (etiketter[i]!.y - etiketter[i - 1]!.y < 13) etiketter[i]!.y = etiketter[i - 1]!.y + 13;

  const nærmesteX = (clientX: number, svg: SVGSVGElement) => {
    const r = svg.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * B;
    let best: number | null = null;
    for (const v of xs) if (best === null || Math.abs(px(v) - x) < Math.abs(px(best) - x)) best = v;
    return best;
  };

  const hoverVerdier = hover === null ? [] : farget.map((s) => ({ s, p: s.punkter.find((p) => p.x === hover) }));
  const hoverMark = hover === null ? [] : markeringer.filter((m) => m.x === hover);

  return (
    <figure className="graf">
      <figcaption id={`${id}-t`}>{notasjon(tittel)}</figcaption>
      {farget.length > 1 && (
        <ul className="tegnforklaring" aria-hidden="true">
          {farget.map((s) => (
            <li key={s.navn}>
              <svg width="18" height="8">
                <line x1="0" y1="4" x2="18" y2="4" stroke={s.farge} strokeWidth="2" strokeDasharray={s.stiplet ? '4 3' : undefined} />
              </svg>
              {notasjon(s.navn)}
            </li>
          ))}
          {markeringer.length > 0 && (
            <li>
              <svg width="12" height="10">
                <path d="M6 1 L11 9 L1 9 Z" fill="var(--modell)" />
              </svg>
              {o.graf.hendelse}
            </li>
          )}
        </ul>
      )}
      <div className="graf-flate">
        <svg
          viewBox={`0 0 ${B} ${H}`}
          role="img"
          aria-labelledby={`${id}-t`}
          aria-describedby={`${id}-d`}
          onMouseMove={(e) => settHover(nærmesteX(e.clientX, e.currentTarget))}
          onMouseLeave={() => settHover(null)}
          onClick={(e) => {
            const x = nærmesteX(e.clientX, e.currentTarget);
            if (x !== null) onVelgX?.(x);
          }}
          style={{ cursor: onVelgX ? 'pointer' : undefined }}
        >
          <desc id={`${id}-d`}>
            {o.graf.beskrivelse(yNavn, xNavn, farget.map((s) => s.navn).join(', '))}
          </desc>
          {yTikk.map((t) => (
            <g key={t}>
              <line x1={M.v} x2={B - M.h} y1={py(t)} y2={py(t)} className="rutenett" />
              <text x={M.v - 6} y={py(t) + 4} textAnchor="end" className="akse">
                {fmt(t, yTikk.some((v) => !Number.isInteger(v)) ? (Math.abs(yTikk[1]! - yTikk[0]!) < 0.1 ? 2 : 1) : 0)}
              </text>
            </g>
          ))}
          {xTikk.map((t) => (
            <text key={t} x={px(t)} y={H - M.u + 16} textAnchor="middle" className="akse">
              {xFormat(t)}
            </text>
          ))}
          <text x={M.v} y={H - 4} className="akse">
            {xNavn}
          </text>
          <text x={6} y={M.o - 10} className="akse">
            {yNavn}
          </text>
          {merketX !== undefined && <line x1={px(merketX)} x2={px(merketX)} y1={M.o} y2={H - M.u} className="merkelinje" />}
          {markeringer.map((m) => (
            <g key={`${m.x}-${m.tekst}`}>
              <line x1={px(m.x)} x2={px(m.x)} y1={M.o} y2={H - M.u} className="hendelseslinje" />
              <path d={`M${px(m.x)} ${H - M.u - 1} l5 -8 l-10 0 Z`} fill="var(--modell)">
                <title>{`${xFormat(m.x)}: ${m.tekst}`}</title>
              </path>
            </g>
          ))}
          {farget.map((s) => {
            const b = bånd(s.punkter);
            return b ? <path key={`b-${s.navn}`} d={b} fill={s.farge} opacity={0.15} /> : null;
          })}
          {farget.map((s) => (
            <path key={s.navn} d={sti(s.punkter)} fill="none" stroke={s.farge} strokeWidth={2} strokeDasharray={s.stiplet ? '6 4' : undefined} strokeLinejoin="round" />
          ))}
          {farget.map((s) =>
            s.punkter.length <= 30
              ? s.punkter
                  .filter((p) => p.y !== null && Number.isFinite(p.y))
                  .map((p) => <circle key={`${s.navn}-${p.x}`} cx={px(p.x)} cy={py(p.y!)} r={2.5} fill={s.farge} stroke="var(--flate)" strokeWidth={1} />)
              : null,
          )}
          {etiketter.map((e) => (
            <text key={e.navn} x={B - M.h + 6} y={e.y + 4} className="etikett">
              {e.navn.length > 18 ? `${e.navn.slice(0, 17)}…` : e.navn}
            </text>
          ))}
          {hover !== null && <line x1={px(hover)} x2={px(hover)} y1={M.o} y2={H - M.u} className="sikte" />}
          {hover !== null &&
            hoverVerdier.map(({ s, p }) =>
              p && p.y !== null ? <circle key={`h-${s.navn}`} cx={px(p.x)} cy={py(p.y)} r={4.5} fill={s.farge} stroke="var(--flate)" strokeWidth={2} /> : null,
            )}
        </svg>
        {hover !== null && (
          <div className="verktoytips" style={{ left: `${(px(hover) / B) * 100}%` }} role="status">
            <strong>
              {xNavn} {xFormat(hover)}
            </strong>
            {hoverVerdier.map(({ s, p }) => (
              <div key={s.navn}>
                <span className="prikk" style={{ background: s.farge }} /> {s.navn}: {p?.y == null ? '–' : fmt(p.y, yDesimaler)}
                {p && typeof p.lav === 'number' && typeof p.hoy === 'number' && p.lav !== p.hoy && (
                  <span className="dempet">
                    {' '}
                    ({fmt(p.lav, yDesimaler)}–{fmt(p.hoy, yDesimaler)})
                  </span>
                )}
                {p && p.hoy === null && p.lav != null && <span className="dempet"> (≥ {fmt(p.lav, yDesimaler)})</span>}
              </div>
            ))}
            {hoverMark.map((m) => (
              <div key={m.tekst} className="hendelse-tekst">
                {m.tekst}
              </div>
            ))}
          </div>
        )}
      </div>
      <button type="button" className="lenkeknapp" onClick={() => settTabell((t) => !t)} aria-expanded={tabell}>
        {tabell ? o.graf.skjulTabell : o.graf.visTabell}
      </button>
      {tabell && (
        <div className="rull">
          <table className="tabell">
            <caption className="skjult">{tittel}</caption>
            <thead>
              <tr>
                <th scope="col">{xNavn}</th>
                {farget.map((s) => (
                  <th key={s.navn} scope="col" className="tall">
                    {s.navn}
                  </th>
                ))}
                {markeringer.length > 0 && <th scope="col">{o.graf.hendelse}</th>}
              </tr>
            </thead>
            <tbody>
              {xs.map((x) => (
                <tr key={x}>
                  <th scope="row">{xFormat(x)}</th>
                  {farget.map((s) => {
                    const p = s.punkter.find((q) => q.x === x);
                    const iv = p && typeof p.lav === 'number' && p.lav !== p.hoy ? ` (${fmt(p.lav, yDesimaler)}–${p.hoy == null ? '∞' : fmt(p.hoy, yDesimaler)})` : '';
                    return (
                      <td key={s.navn} className="tall">
                        {p?.y == null ? '–' : fmt(p.y, yDesimaler)}
                        {iv}
                      </td>
                    );
                  })}
                  {markeringer.length > 0 && <td>{markeringer.filter((m) => m.x === x).map((m) => m.tekst).join(' ')}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}
