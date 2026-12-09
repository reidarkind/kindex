/**
 * Språk for tekstene motoren lager (forklaringer, varsler, feil, oppsummeringer, terskelsett).
 * Standard er bokmål. Tall, koder (`Melding.kode`), id-er, formler, LaTeX og Lean-navn er
 * språkuavhengige.
 */
export type Sprak = 'nb' | 'en';

export const STANDARD_SPRAK: Sprak = 'nb';

/** Velger teksten for språket. Brukes der teksten lages: `tx(sprak)('norsk', 'English')`. */
export function tx(sprak: Sprak | undefined): (nb: string, en: string) => string {
  return sprak === 'en' ? (_nb, en) => en : (nb) => nb;
}

/** Desimaltall til visning i løpende tekst: komma på norsk, punktum på engelsk. */
export function desimal(x: number, sprak: Sprak | undefined, desimaler?: number): string {
  const s = desimaler === undefined ? String(x) : x.toFixed(desimaler);
  return sprak === 'en' ? s : s.replace('.', ',');
}

/** Heltall med tusenskille (mellomrom på norsk, komma på engelsk). */
export function heltall(x: number, sprak: Sprak | undefined): string {
  return Math.round(x).toLocaleString(sprak === 'en' ? 'en-GB' : 'nb-NO');
}
