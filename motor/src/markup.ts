/**
 * Markup-funksjoner og nedre markup-grenser (regnemotoren pkt. 6; grunnlagsartikkelen
 * sats 5, 7 og 8). Parametrene er spenn, så grensene er intervaller over spennet.
 *
 * Alle tallene her er NEDRE GRENSER, ikke anslag.
 */
import type { Konkurranseform, Parameterspenn } from './modell.js';
import { intervall, lavAv, hoyAv, type Intervall } from './tall.js';
import { tx, type Sprak } from './sprak.js';

export type Form = Exclude<Konkurranseform, 'ukjent'>;
export const FORMER: readonly Form[] = ['cournot', 'logit', 'ces'];

export interface Standardspenn {
  parameter: Parameterspenn | null;
  /** Navn på parameteren. */
  navn: string;
  /** Kilde for standardspennet. */
  kilde: string;
  /** Navnet på engelsk. */
  navnEn: string;
  /** Kilden på engelsk. */
  kildeEn: string;
}

/**
 * Standardspenn per konkurranseform.
 *
 * - Cournot ε 2–4 (sentralt 2,5): Coop/ICA-casenotatet (docs/caser/Coop-ICA_K-analyse.md, kap. 4).
 *   Nedre ende er forankret i norske varegruppe-elastisiteter på om lag 1,0–2,3
 *   (Gustavsen og Rickertsen 2018, gjengitt der); markedselastisiteten for et ledd er normalt
 *   høyere enn for en varegruppe. ε = 2 er også eksempelverdien i grunnlagsartikkelen del 5 og 10.
 * - Logit α: ingen standard. α har enhet 1/kr og avhenger av prisnivået. Grensene gis derfor i
 *   enheten α·(p − c), som ikke avhenger av α (grunnlagsartikkelen del 4.1). Gi α på leddet for
 *   å få grensen i kroner.
 * - CES σ 2–6 (sentralt 4): Broda og Weinstein (2006, «Globalization and the Gains from Variety»,
 *   QJE) finner median substitusjonselastisitet rundt 3 for fint inndelte varegrupper og
 *   lavere for grove; σ = 4 er eksempelverdien i skript/grunnlagsartikkel_eksempler.py.
 *   Referansen er satt opp etter hukommelsen og bør kontrolleres, som litteraturlisten i
 *   grunnlagsartikkelen.
 * - Utenforandel S₀ (logit): standard 0, som i grunnlagsartikkelen del 4.1. Med S₀ > 0 er
 *   grensen lavere; Coop/ICA-casenotatet bruker 2–30 % for dagligvare.
 */
export const STANDARDSPENN: Record<Form, Standardspenn> = {
  cournot: {
    parameter: { min: 2, max: 4, sentral: 2.5 },
    navn: 'ε (etterspørselselastisitet)',
    kilde:
      'Coop/ICA-casenotatet kap. 4: ε 2–4, sentralt 2,5, med nedre ende forankret i norske varegruppe-elastisiteter (Gustavsen og Rickertsen 2018).',
    navnEn: 'ε (price elasticity of demand)',
    kildeEn:
      'Coop/ICA case note ch. 4: ε 2–4, central 2.5, with the lower end anchored in Norwegian product-group elasticities (Gustavsen and Rickertsen 2018).',
  },
  logit: {
    parameter: null,
    navn: 'α (prisfølsomhet, 1/kr)',
    kilde: 'Ingen standard: grensen gis i enheten α·(p − c), som ikke avhenger av α (grunnlagsartikkelen del 4.1).',
    navnEn: 'α (price sensitivity, 1/NOK)',
    kildeEn: 'No default: the bound is given in the unit α·(p − c), which does not depend on α (foundation paper section 4.1).',
  },
  ces: {
    parameter: { min: 2, max: 6, sentral: 4 },
    navn: 'σ (substitusjonselastisitet)',
    kilde:
      'Broda og Weinstein (2006): median rundt 3 for fint inndelte varegrupper; σ = 4 i grunnlagsartikkelens eksempler. Satt opp etter hukommelsen; bør kontrolleres.',
    navnEn: 'σ (elasticity of substitution)',
    kildeEn:
      'Broda and Weinstein (2006): median around 3 for finely defined product groups; σ = 4 in the foundation paper’s examples. Cited from memory; should be checked.',
  },
};

export const STANDARD_UTENFORANDEL: Parameterspenn = { min: 0, max: 0, sentral: 0 };

/** Midtpunktet som brukes for punktverdien når `sentral` mangler: geometrisk snitt. */
export function sentral(p: Parameterspenn): number {
  return p.sentral ?? (p.min > 0 ? Math.sqrt(p.min * p.max) : (p.min + p.max) / 2);
}

/** Standardtypen for parameteren til en form. */
export const STANDARDTYPE: Record<Form, 'epsilon' | 'alpha' | 'sigma'> = { cournot: 'epsilon', logit: 'alpha', ces: 'sigma' };

/** Parametertypen et spenn har, med standard per form. */
export function parametertype(form: Form, p: Parameterspenn): 'epsilon' | 'alpha' | 'sigma' {
  return p.type ?? STANDARDTYPE[form];
}

/** Om et parameterspenn er gyldig for formen. Returnerer en feiltekst eller null. */
export function sjekkParameter(form: Form, p: Parameterspenn, sprak?: Sprak): string | null {
  const v = tx(sprak);
  const type = parametertype(form, p);
  if (form === 'cournot' && type !== 'epsilon') return v('Cournot krever ε (type epsilon).', 'Cournot requires ε (type epsilon).');
  if (form === 'ces' && type !== 'sigma') return v('CES krever σ (type sigma).', 'CES requires σ (type sigma).');
  if (form === 'logit' && type === 'sigma') return v('Logit krever α eller ε.', 'Logit requires α or ε.');
  if (!(Number.isFinite(p.min) && Number.isFinite(p.max)) || p.min > p.max)
    return v('Spennet må ha endelige grenser med min ≤ max.', 'The range must have finite bounds with min ≤ max.');
  if (p.sentral !== undefined && (p.sentral < p.min || p.sentral > p.max))
    return v('Sentral verdi må ligge i spennet.', 'The central value must lie within the range.');
  if (form === 'cournot' && p.min <= 0) return v('ε må være positiv.', 'ε must be positive.');
  if (form === 'logit' && p.min <= 0) {
    const navn = type === 'epsilon' ? 'ε' : 'α';
    return v(`${navn} må være positiv.`, `${navn} must be positive.`);
  }
  if (form === 'ces' && p.min <= 1) return v('σ må være større enn 1.', 'σ must be greater than 1.');
  return null;
}

/**
 * Markup-funksjonen m(s) for formen.
 * - Cournot: Lerner = s/ε
 * - Logit: α·(p − c) = 1/(1 − (1 − S₀)s)
 * - Logit med ε (når `sbar` er gitt): Lerner = (1 − s̄)/(ε·(1 − (1 − S₀)s)), fordi α·p = ε/(1 − s̄)
 *   (konvensjonen i Coop/ICA-casen og skript/coopica_sim.py)
 * - CES: Lerner = 1/(σ − (σ − 1)s)
 * Alle er stigende og konvekse i s.
 */
export function markupFunksjon(form: Form, parameter: number, utenforandel = 0, sbar?: number): (s: number) => number {
  switch (form) {
    case 'cournot':
      return (s) => s / parameter;
    case 'logit':
      if (sbar !== undefined) return (s) => (1 - sbar) / (parameter * (1 - (1 - utenforandel) * s));
      return (s) => 1 / (1 - (1 - utenforandel) * s);
    case 'ces':
      return (s) => 1 / (parameter - (parameter - 1) * s);
  }
}

/** Det andelsvektede snittet Σ s_i·m(s_i) (sats 5, venstresiden). */
export function snittMarkup(andeler: ArrayLike<number>, m: (s: number) => number): number {
  let M = 0;
  for (let i = 0; i < andeler.length; i++) M += andeler[i]! * m(andeler[i]!);
  return M;
}

/**
 * Nedre markup-grense m(x) som intervall over konsentrasjonsintervallet x og parameterspennet.
 * m stiger i x og faller i ε, σ og S₀; for logit i α-enheter inngår ikke α. For logit med ε
 * gis `sbar` (andelsvektet andel, som intervall); m faller i s̄.
 */
export function markupGrense(
  form: Form,
  x: Intervall,
  parameter: Parameterspenn | null,
  utenforandel: Parameterspenn = STANDARD_UTENFORANDEL,
  sbar?: Intervall,
): Intervall {
  const p = parameter ?? { min: 1, max: 1, sentral: 1 };
  const sb = (v: number | undefined): number | undefined => (sbar === undefined ? undefined : v);
  const lav = markupFunksjon(form, p.max, utenforandel.max, sb(sbar && Math.min(1, hoyAv(sbar))))(Math.max(0, lavAv(x)));
  const hoy = markupFunksjon(form, p.min, utenforandel.min, sb(sbar && Math.max(0, lavAv(sbar))))(Math.min(1, hoyAv(x)));
  const punkt =
    x.punkt === undefined || (sbar !== undefined && sbar.punkt === undefined)
      ? undefined
      : markupFunksjon(form, sentral(p), sentral(utenforandel), sbar?.punkt)(x.punkt);
  return intervall(lav, hoy, punkt);
}

/** Logit-grensen i kroner per enhet: α·(p − c) delt på α, over α-spennet. */
export function logitIKroner(alfaMarkup: Intervall, alfa: Parameterspenn): Intervall {
  return intervall(
    lavAv(alfaMarkup) / alfa.max,
    hoyAv(alfaMarkup) / alfa.min,
    alfaMarkup.punkt === undefined ? undefined : alfaMarkup.punkt / sentral(alfa),
  );
}
