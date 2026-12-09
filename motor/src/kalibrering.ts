/**
 * Kalibrering baklengs fra observerte marginer (regnemotoren pkt. 11). Resultatene er
 * modellanslag: de avhenger av valgt konkurranseform.
 */
import type { Ledd, Parameterspenn } from './modell.js';
import type { Form } from './markup.js';
import { tx, type Sprak } from './sprak.js';

/** Forbeholdene appen alltid skal vise sammen med en kalibrering. */
export const KALIBRERINGSFORBEHOLD: readonly string[] = [
  'Atferd og elastisitet kan ikke skilles fra marginen alene: samme margin passer med ulik konkurranseform og ulik parameter.',
  'Regnskapsmargin er ikke markup: faste kostnader, kapitalkostnad og flere produkter gjør at regnskapstall avviker fra p − c.',
  'Med flere bedrifter er modellen overbestemt og kan testes: spriker de bedriftsvise verdiene, passer ikke modellen.',
];

/** Forbeholdene på engelsk. */
export const KALIBRERINGSFORBEHOLD_EN: readonly string[] = [
  'Conduct and elasticity cannot be separated from the margin alone: the same margin fits different modes of competition and different parameters.',
  'An accounting margin is not a markup: fixed costs, the cost of capital and multiple products make accounting figures differ from p − c.',
  'With several firms the model is overidentified and can be tested: if the firm-level values diverge, the model does not fit.',
];

/** Forbeholdene på valgt språk. */
export function kalibreringsforbehold(sprak?: Sprak): readonly string[] {
  return sprak === 'en' ? KALIBRERINGSFORBEHOLD_EN : KALIBRERINGSFORBEHOLD;
}

/** Cournot: ε = HHI / L̄ (andelsvektet Lerner). */
export function kalibrerCournot(hhi: number, lernerSnitt: number): number {
  return hhi / lernerSnitt;
}

/** Cournot per bedrift: L_i = s_i/ε ⇒ ε = s_i / L_i. */
export function kalibrerCournotBedrift(andel: number, lerner: number): number {
  return andel / lerner;
}

/** Logit: α = 1 / ((p − c)(1 − s̃)), der s̃ = s·(1 − S₀) er andelen av total etterspørsel. */
export function kalibrerLogit(margin: number, andel: number, utenforandel = 0): number {
  return 1 / (margin * (1 - andel * (1 - utenforandel)));
}

/** CES: σ = (1/L − s) / (1 − s). */
export function kalibrerCes(lerner: number, andel: number): number {
  return (1 / lerner - andel) / (1 - andel);
}

/** Observert margin for én aktør. Oppgi enten `lerner`, `margin` (p − c), eller `pris` og `kostnad`. */
export interface Marginobservasjon {
  aktor: string;
  lerner?: number;
  margin?: number;
  pris?: number;
  kostnad?: number;
}

export interface Kalibreringsvarsel {
  kode: 'ugyldig' | 'motstridende' | 'urimelig' | 'mangler';
  tekst: string;
  aktor?: string;
}

export interface Kalibrering {
  form: Form;
  /** Parameterverdien per aktør. */
  perAktor: { aktor: string; andel: number; verdi: number }[];
  /** Forslag til parameterspenn: min, max og median over aktørene. */
  spenn: Parameterspenn | null;
  /** For Cournot: ε fra snittet, ε = HHI / L̄, når alle aktører på leddet har margin. */
  fraSnitt?: number;
  varsler: Kalibreringsvarsel[];
  forbehold: readonly string[];
}

/** Rimelige verdier; utenfor gir varsel. */
const RIMELIG: Record<Form, { min: number; max: number }> = {
  cournot: { min: 0.5, max: 20 },
  logit: { min: 0, max: Infinity },
  ces: { min: 1.2, max: 20 },
};
/** Største forhold max/min før verdiene regnes som motstridende. */
const SPRIK = 2;

/**
 * Kalibrerer én parameter for leddet fra observerte marginer per aktør. Logit trenger p − c i
 * kroner; Cournot og CES trenger Lerner-indeksen (p − c)/p.
 */
export function kalibrerLedd(
  ledd: Ledd,
  form: Form,
  observasjoner: Marginobservasjon[],
  utenforandel = 0,
  sprak?: Sprak,
): Kalibrering {
  const v = tx(sprak);
  const varsler: Kalibreringsvarsel[] = [];
  const perAktor: Kalibrering['perAktor'] = [];
  const andelAv = new Map(ledd.aktorer.map((a) => [a.id, a.andel]));
  for (const o of observasjoner) {
    const s = andelAv.get(o.aktor);
    if (s === undefined) {
      varsler.push({ kode: 'mangler', aktor: o.aktor, tekst: v(`Aktøren ${o.aktor} finnes ikke på leddet.`, `Actor ${o.aktor} is not present at the stage.`) });
      continue;
    }
    const margin = o.margin ?? (o.pris !== undefined && o.kostnad !== undefined ? o.pris - o.kostnad : undefined);
    const lerner = o.lerner ?? (margin !== undefined && o.pris !== undefined && o.pris > 0 ? margin / o.pris : undefined);
    let verdi: number | undefined;
    if (form === 'logit') {
      if (margin === undefined || !(margin > 0)) {
        varsler.push({ kode: margin === undefined ? 'mangler' : 'ugyldig', aktor: o.aktor, tekst: v(`Logit krever positiv margin p − c for ${o.aktor}.`, `Logit requires a positive margin p − c for ${o.aktor}.`) });
        continue;
      }
      verdi = kalibrerLogit(margin, s, utenforandel);
    } else {
      if (lerner === undefined || !(lerner > 0 && lerner < 1)) {
        varsler.push({
          kode: lerner === undefined ? 'mangler' : 'ugyldig',
          aktor: o.aktor,
          tekst: v(
            `Lerner-indeksen for ${o.aktor} må ligge mellom 0 og 1${lerner === undefined ? ' og mangler' : ` (er ${lerner.toFixed(3)})`}.`,
            `The Lerner index for ${o.aktor} must lie between 0 and 1${lerner === undefined ? ' and is missing' : ` (it is ${lerner.toFixed(3)})`}.`,
          ),
        });
        continue;
      }
      verdi = form === 'cournot' ? kalibrerCournotBedrift(s, lerner) : kalibrerCes(lerner, s);
      if (form === 'ces' && verdi <= 1) {
        varsler.push({
          kode: 'ugyldig',
          aktor: o.aktor,
          tekst: v(
            `Marginen til ${o.aktor} er for høy for CES-Bertrand med andelen ${s.toFixed(3)}: σ blir ${verdi.toFixed(2)} ≤ 1.`,
            `The margin of ${o.aktor} is too high for CES-Bertrand with share ${s.toFixed(3)}: σ becomes ${verdi.toFixed(2)} ≤ 1.`,
          ),
        });
        continue;
      }
    }
    const r = RIMELIG[form];
    if (verdi < r.min || verdi > r.max)
      varsler.push({
        kode: 'urimelig',
        aktor: o.aktor,
        tekst: v(
          `Kalibrert verdi ${verdi.toFixed(3)} for ${o.aktor} er utenfor det rimelige området ${r.min}–${r.max}.`,
          `Calibrated value ${verdi.toFixed(3)} for ${o.aktor} is outside the plausible range ${r.min}–${r.max}.`,
        ),
      });
    perAktor.push({ aktor: o.aktor, andel: s, verdi });
  }
  const verdier = perAktor.map((p) => p.verdi).sort((a, b) => a - b);
  let spenn: Parameterspenn | null = null;
  if (verdier.length) {
    const mid = verdier.length >> 1;
    const median = verdier.length % 2 ? verdier[mid]! : (verdier[mid - 1]! + verdier[mid]!) / 2;
    spenn = { min: verdier[0]!, max: verdier[verdier.length - 1]!, sentral: median };
    if (verdier[0]! > 0 && verdier[verdier.length - 1]! / verdier[0]! > SPRIK)
      varsler.push({
        kode: 'motstridende',
        tekst: v(
          `De bedriftsvise verdiene spriker (fra ${verdier[0]!.toFixed(3)} til ${verdier[verdier.length - 1]!.toFixed(3)}). Modellen passer dårlig, eller marginene er ikke sammenlignbare.`,
          `The firm-level values diverge (from ${verdier[0]!.toFixed(3)} to ${verdier[verdier.length - 1]!.toFixed(3)}). The model fits poorly, or the margins are not comparable.`,
        ),
      });
  }
  const res: Kalibrering = { form, perAktor, spenn, varsler, forbehold: kalibreringsforbehold(sprak) };
  if (form === 'cournot') {
    const obs = new Map(observasjoner.map((o) => [o.aktor, o]));
    const alle = ledd.aktorer.every((a) => perAktor.some((p) => p.aktor === a.id));
    const c = ledd.aktorer.reduce((s, a) => s + a.andel, 0);
    if (alle && obs.size && Math.abs(c - 1) < 1e-6) {
      let hhi = 0;
      let L = 0;
      for (const a of ledd.aktorer) {
        const o = obs.get(a.id)!;
        const margin = o.margin ?? (o.pris !== undefined && o.kostnad !== undefined ? o.pris - o.kostnad : undefined);
        const lerner = o.lerner ?? (margin !== undefined && o.pris ? margin / o.pris : 0);
        hhi += a.andel * a.andel;
        L += a.andel * lerner;
      }
      res.fraSnitt = kalibrerCournot(hhi, L);
    }
  }
  return res;
}
