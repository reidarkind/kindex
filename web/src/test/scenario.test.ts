import { describe, expect, it } from 'vitest';
import type { Kjede } from '@kindex/motor';
import { beskriv, byggScenario, oppsplittingsfeil, salgsfeil, type Operasjon } from '../lib/scenario';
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

  it('salg flytter andelen fra selger til kjøper på samme ledd', () => {
    const r = byggScenario(kjede, [{ type: 'salg', ledd: 'p', selger: 'a', kjoper: 'c', andel: 0.2 }]);
    expect('kjede' in r).toBe(true);
    if ('kjede' in r) {
      const p = r.kjede.ledd[0]!;
      expect(p.aktorer.find((a) => a.id === 'a')?.andel).toBeCloseTo(0.3);
      expect(p.aktorer.find((a) => a.id === 'c')?.andel).toBeCloseTo(0.4);
      expect(p.aktorer.reduce((s, a) => s + a.andel, 0)).toBeCloseTo(1);
      expect(r.kjede.scenario?.[0]).toMatchObject({ type: 'salg', selger: 'a', kjoper: 'c' });
    }
  });

  it('salg av hele andelen tar selgeren ut av leddet', () => {
    const r = byggScenario(kjede, [{ type: 'salg', ledd: 'p', selger: 'c', kjoper: 'b', andel: 0.2 }]);
    if (!('kjede' in r)) throw new Error(r.feil);
    expect(r.kjede.ledd[0]!.aktorer.map((a) => a.id)).toEqual(['a', 'b']);
  });

  it('salg krever en annen kjøper på samme ledd og en andel selgeren har', () => {
    const op = { type: 'salg', ledd: 'p', selger: 'a', kjoper: 'b', andel: 0.2 } as const;
    expect(salgsfeil(kjede, op)).toBeNull();
    expect(salgsfeil(kjede, { ...op, kjoper: 'a' })).toBe('kjoper');
    expect(salgsfeil(kjede, { ...op, kjoper: 'x' })).toBe('kjoper'); // x står på et annet ledd
    expect(salgsfeil(kjede, { ...op, andel: 0.6 })).toBe('andel');
    expect(salgsfeil(kjede, { ...op, andel: 0 })).toBe('andel');
    expect(salgsfeil(kjede, { ...op, selger: 'finnes-ikke' })).toBe('selger');
  });

  it('oppsplitting deler aktøren i uavhengige enheter med samme samlede andel', () => {
    const r = byggScenario(kjede, [{ type: 'oppsplitting', ledd: 'p', aktor: 'a', nye: [{ navn: 'A Nord', andel: 0.3 }, { navn: 'A Sør', andel: 0.2 }] }]);
    if (!('kjede' in r)) throw new Error(r.feil);
    const p = r.kjede.ledd[0]!;
    expect(p.aktorer.map((a) => a.navn)).toEqual(['A Nord', 'A Sør', 'B', 'C']);
    expect(new Set(p.aktorer.map((a) => a.id)).size).toBe(4);
    expect(p.aktorer.reduce((s, a) => s + a.andel, 0)).toBeCloseTo(1);
  });

  it('oppsplitting krever at andelene summerer til aktørens andel', () => {
    const op: Extract<Operasjon, { type: 'oppsplitting' }> = { type: 'oppsplitting', ledd: 'p', aktor: 'a', nye: [{ navn: 'A1', andel: 0.3 }, { navn: 'A2', andel: 0.2 }] };
    expect(oppsplittingsfeil(kjede, op)).toBeNull();
    expect(oppsplittingsfeil(kjede, { ...op, nye: [{ navn: 'A1', andel: 0.3 }, { navn: 'A2', andel: 0.1 }] })).toBe('sum');
    expect(oppsplittingsfeil(kjede, { ...op, nye: [{ navn: 'A1', andel: 0.5 }, { navn: 'A2', andel: 0 }] })).toBe('positiv');
    expect(oppsplittingsfeil(kjede, { ...op, nye: [{ navn: 'A1', andel: 0.5 }] })).toBe('antall');
    expect(oppsplittingsfeil(kjede, { ...op, nye: [{ navn: 'A1', andel: 0.3 }, { navn: ' ', andel: 0.2 }] })).toBe('navn');
    expect(oppsplittingsfeil(kjede, { ...op, nye: [{ navn: 'A1', andel: 0.3 }, { navn: 'a1', andel: 0.2 }] })).toBe('navn');
    // Avrunding av prosenter i skjemaet godtas, og andelene skaleres så motoren får eksakt sum.
    const avrundet = { ...op, nye: [{ navn: 'A1', andel: 0.3333 }, { navn: 'A2', andel: 0.1666 }] };
    expect(oppsplittingsfeil(kjede, avrundet)).toBeNull();
    const r = byggScenario(kjede, [avrundet]);
    expect('kjede' in r).toBe(true);
    // Uten gyldig sum stopper motoren, med feilen på valgt språk.
    const galt = byggScenario(kjede, [{ ...op, nye: [{ navn: 'A1', andel: 0.3 }, { navn: 'A2', andel: 0.1 }] }], 'en');
    expect(galt).toMatchObject({ steg: 0 });
  });

  it('beskriver salg og oppsplitting på begge språk', () => {
    const salg = { type: 'salg', ledd: 'p', selger: 'a', kjoper: 'b', andel: 0.2 } as const;
    expect(beskriv(kjede, salg, nb)).toBe('Salg på Produsent: A overfører 20 % til B');
    expect(beskriv(kjede, salg, en)).toBe('Sale at Produsent: A transfers 20% to B');
    const splitt: Operasjon = { type: 'oppsplitting', ledd: 'p', aktor: 'a', nye: [{ navn: 'A1', andel: 0.3 }, { navn: 'A2', andel: 0.2 }], t: 0 };
    expect(beskriv(kjede, splitt, nb)).toBe('Oppsplitting på Produsent: A deles i A1, A2, og eierbindingen oppheves');
    expect(beskriv(kjede, splitt, en)).toMatch(/^Break-up at Produsent: A is divided into A1, A2/);
  });
});
