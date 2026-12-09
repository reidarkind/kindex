/**
 * Språket inn i motoren: valgene får `sprak`, og forklaringer, terskelsett og risikotabellen
 * hentes på valgt språk.
 */
import type { Sprak } from '@kindex/motor';
import { forklaring, type Forklaring, type ForklaringId } from '@kindex/motor/forklaringer';
import { alleTerskelsett, type Terskelsett } from '@kindex/motor/terskler';

/** Legger språket på et valgobjekt til motoren. */
export function medSprak<T extends object>(valg: T, sprak: Sprak): T & { sprak: Sprak } {
  return { ...valg, sprak };
}

/** Forklaringen på valgt språk. */
export function forklaringPa(id: ForklaringId, sprak: Sprak): Forklaring {
  return forklaring(id, sprak);
}

/** Terskelsettet med tekster på valgt språk. */
export function settPa(id: keyof ReturnType<typeof alleTerskelsett>, sprak: Sprak): Terskelsett {
  return alleTerskelsett(sprak)[id];
}

/** Et tekstfelt på valgt språk: `felt` + «En» når det finnes (katalogen). */
export function engelsk<T extends object>(x: T, felt: string, sprak: Sprak): string | undefined {
  const r = x as Record<string, unknown>;
  const v = sprak === 'en' ? (r[`${felt}En`] ?? r[felt]) : r[felt];
  return typeof v === 'string' ? v : undefined;
}
