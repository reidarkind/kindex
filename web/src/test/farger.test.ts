import { describe, expect, it } from 'vitest';
import { SERIEFARGER, SERIESTREK, fargeavstand, kontrast } from '../lib/farger';

/** Flatene grafene står på: paneler (--flate) og sidebakgrunnen (--bakgrunn). */
const FLATER = ['#ffffff', '#f7f6f2'];

describe('seriefargene i grafene', () => {
  it('regner kontrast som WCAG', () => {
    expect(kontrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(kontrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
    // De gamle fargene som utløste endringen, lå under 3:1.
    for (const gammel of ['#f2a600', '#00b894', '#ee7fac']) expect(kontrast(gammel, '#ffffff')).toBeLessThan(3);
  });

  it('har minst 3:1 mot flatene de står på (WCAG 1.4.11)', () => {
    for (const farge of SERIEFARGER) for (const flate of FLATER) expect(kontrast(farge, flate), `${farge} mot ${flate}`).toBeGreaterThanOrEqual(3);
  });

  it('kan skilles fra naboen i rekkefølgen, også ved fargeblindhet', () => {
    SERIEFARGER.forEach((a, i) => {
      const b = SERIEFARGER[(i + 1) % SERIEFARGER.length]!;
      expect(fargeavstand(a, b), `${a} og ${b}`).toBeGreaterThanOrEqual(15);
      for (const syn of ['protan', 'deutan', 'tritan'] as const) expect(fargeavstand(a, b, syn), `${a} og ${b} (${syn})`).toBeGreaterThanOrEqual(8);
    });
  });

  it('to serier som ligner ved fargeblindhet, har ulik strek', () => {
    for (let i = 0; i < SERIEFARGER.length; i++)
      for (let j = i + 1; j < SERIEFARGER.length; j++) {
        const minst = Math.min(...(['protan', 'deutan', 'tritan'] as const).map((syn) => fargeavstand(SERIEFARGER[i]!, SERIEFARGER[j]!, syn)));
        if (minst < 8) expect(SERIESTREK[i], `${SERIEFARGER[i]} og ${SERIEFARGER[j]}`).not.toBe(SERIESTREK[j]);
      }
  });
});
