import { describe, expect, it } from 'vitest';
import type { Kjede } from '@kindex/motor';
import { beskriv, byggScenario } from '../lib/scenario';
import { nb } from '../i18n/nb';
import { en } from '../i18n/en';

const kjede: Kjede = {
  id: 'k',
  navn: 'Test',
  ledd: [
    { id: 'p', navn: 'Produsent', konkurranseform: 'ukjent', malegrunnlag: 'volum', dekningsgrad: 1, aktorer: [
      { id: 'a', navn: 'A', andel: 0.5 },
      { id: 'b', navn: 'B', andel: 0.3 },
      { id: 'c', navn: 'C', andel: 0.2 },
    ] },
    { id: 'd', navn: 'Detaljist', konkurranseform: 'ukjent', malegrunnlag: 'volum', dekningsgrad: 1, aktorer: [
      { id: 'x', navn: 'X', andel: 0.6 },
      { id: 'y', navn: 'Y', andel: 0.4 },
    ] },
  ],
  leddpar: [{ tilgang: [] }],
} as unknown as Kjede;

describe('scenariooppskrifter', () => {
  it('legger en fusjon på kjeden', () => {
    const r = byggScenario(kjede, [{ type: 'horisontal_fusjon', ledd: 'p', aktorer: ['a', 'b'], navn: 'AB' }]);
    expect('kjede' in r).toBe(true);
    if ('kjede' in r) {
      const p = r.kjede.ledd[0]!;
      expect(p.aktorer).toHaveLength(2);
      expect(p.aktorer.find((a) => a.navn === 'AB')?.andel).toBeCloseTo(0.8);
    }
  });

  it('gir feilen og steget i stedet for å kaste', () => {
    const r = byggScenario(kjede, [{ type: 'exit', ledd: 'p', aktor: 'finnes-ikke' }], 'en');
    expect(r).toMatchObject({ steg: 0 });
    if ('feil' in r) expect(r.feil).toMatch(/not found/i);
  });

  it('beskriver stegene med navn på valgt språk', () => {
    const op = { type: 'horisontal_fusjon', ledd: 'p', aktorer: ['a', 'b'] } as const;
    expect(beskriv(kjede, { ...op, aktorer: [...op.aktorer] }, nb)).toContain('A, B');
    expect(beskriv(kjede, { ...op, aktorer: [...op.aktorer] }, en)).not.toBe(beskriv(kjede, { ...op, aktorer: [...op.aktorer] }, nb));
  });
});
