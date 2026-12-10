/**
 * Hjelpere for saksfilene i data/saker/saker/. Hver sak er en `Sak` i TypeScript, slik at
 * `tsc` kontrollerer formatet; bygg.ts skriver dem som JSON til web/public/saker/.
 */
import type { Aktor, Kilde, Kjedekort, Parameterspenn, Sak, Tospraklig } from '../../motor/src/modell.js';

/** Kildeliste med id-ene K1, K2, … i rekkefølge. */
export function kilder<T extends Record<string, Omit<Kilde, 'id'>>>(k: T): { [P in keyof T]: Kilde } & { alle: Kilde[] } {
  const ut: Record<string, Kilde> = {};
  for (const [id, v] of Object.entries(k)) ut[id] = { id, ...v };
  return Object.assign(ut, { alle: Object.values(ut) }) as { [P in keyof T]: Kilde } & { alle: Kilde[] };
}

/** Henvisning til en kilde i sak.kilder, eventuelt med merknad om hvor tallet står. */
export function ref(k: Kilde, merknad?: string): Kilde {
  return { id: k.id, tekst: k.tekst, ...(k.url ? { url: k.url } : {}), ...(k.dato ? { dato: k.dato } : {}), ...(merknad ? { merknad } : {}) };
}

export function to(nb: string, en: string): Tospraklig {
  return { nb, en };
}

export function aktor(id: string, navn: string, andel: number, kilde: Kilde, ekstra: Partial<Aktor> = {}): Aktor {
  return { id, navn, andel, kilde, ...ekstra };
}

/** Standard parameterspenn i katalogen: logit med ε 2–4 (sentralt 2,5) og S₀ 2–30 % (sentralt 10 %). */
export const LOGIT_EPS: Parameterspenn = { min: 2, max: 4, sentral: 2.5, type: 'epsilon' };
export const S0_STANDARD: Parameterspenn = { min: 0.02, max: 0.3, sentral: 0.1 };

/** Det katalogkortet viser om sakens kjede: navn, ledd, aktører, største andel og om noe er anslått. */
export function kjedekort(s: Sak): Kjedekort {
  const aktorer = s.kjede.ledd.flatMap((l) => l.aktorer);
  return {
    navn: s.kjede.navn,
    ledd: s.kjede.ledd.length,
    aktorer: aktorer.length,
    storsteAndel: Math.max(0, ...aktorer.map((a) => a.andel)),
    ...(aktorer.some((a) => a.anslatt) ? { anslatt: true } : {}),
  };
}
