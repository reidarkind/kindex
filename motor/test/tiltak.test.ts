/**
 * Fusjonssimulering med tiltak (issue #3): salg av en del av virksomheten på samme ledd som en
 * fusjon. Logit og CES flytter typen forholdsmessig til kjøperen; Cournot flytter kostnaden.
 * - Med bare én fusjon er simulerTiltak lik simulerFusjon (alle tre formene).
 * - Salg til en ny aktør demper prisøkningen, mer jo større salget er, og går mot fusjonen alene når salget går mot null.
 * - Salg til markedslederen kan gi høyere snittpris enn fusjonen alene.
 * - Cournot: salg til en billigere eksisterende aktør endrer ingenting; salg til en ny aktør gir lavere pris.
 */
import { describe, expect, it } from 'vitest';
import {
  eierskapEtter,
  FORKLARINGER,
  FORKLARINGER_EN,
  simulerFusjon,
  simulerLogit,
  simulerLogitTiltak,
  simulerTiltak,
  type Fusjonsvalg,
  type Ledd,
  type Tiltakssteg,
} from '../src/index.js';

const lagLedd = (andeler: number[], ekstra: Partial<Ledd> = {}): Ledd => ({
  id: 'd',
  navn: 'Detalj',
  malegrunnlag: 'volum',
  konkurranseform: 'logit',
  aktorer: andeler.map((s, i) => ({ id: `a${i + 1}`, navn: `Aktør ${i + 1}`, andel: s })),
  ...ekstra,
});

const L = lagLedd([0.4, 0.3, 0.2, 0.1]);
const S0 = { min: 0.05, max: 0.2, sentral: 0.1 };
const valg: Record<'logit' | 'ces' | 'cournot', Fusjonsvalg> = {
  logit: { form: 'logit', parameter: { min: 2, max: 4, sentral: 2.5, type: 'epsilon' }, utenforandel: S0, markedsstorrelseMnok: 1000 },
  ces: { form: 'ces', parameter: { min: 2, max: 4, sentral: 2.5, type: 'sigma' }, utenforandel: S0, markedsstorrelseMnok: 1000 },
  cournot: { form: 'cournot', parameter: { min: 1.5, max: 3, sentral: 2, type: 'epsilon' }, markedsstorrelseMnok: 1000 },
};
const fusjon: Tiltakssteg = { type: 'fusjon', aktorer: ['a3', 'a4'], ny: 'm' };

describe('simulerTiltak', () => {
  for (const form of ['logit', 'ces', 'cournot'] as const)
    it(`med bare én fusjon er den lik simulerFusjon (${form})`, () => {
      const a = simulerFusjon(L, ['a3', 'a4'], valg[form], { id: 'm', navn: 'm' });
      const b = simulerTiltak(L, [fusjon], valg[form]);
      expect(b.status).toBe('ok');
      for (const k of ['lav', 'hoy', 'punkt'] as const) {
        expect(b.snittprisendring.verdi[k]).toBeCloseTo(a.snittprisendring.verdi[k]!, 9);
        expect(b.tap!.verdi[k]).toBeCloseTo(a.tap!.verdi[k]!, 9);
        expect(b.kompenserendeKostnadsreduksjon.verdi[k]).toBeCloseTo(a.kompenserendeKostnadsreduksjon.verdi[k]!, 9);
      }
      expect(b.deltaHHI.verdi.punkt).toBeCloseTo(a.deltaHHI.verdi.punkt!, 12);
      expect(b.punkter.length).toBe(a.punkter.length);
      // Prisendringen til den fusjonerte og andelene etter er de samme.
      const pa = a.punkter[3]!;
      const pb = b.punkter[3]!;
      expect(pb.prisendring.find((x) => x.aktor === 'm')!.prosent).toBeCloseTo(pa.prisendring.find((x) => x.aktor === 'm')!.prosent, 9);
      expect(pb.andelerEtter.find((x) => x.aktor === 'm')!.andel).toBeCloseTo(pa.andelerEtter.find((x) => x.aktor === 'm')!.andel, 9);
      expect(b.fokus).toBe('m');
    });

  it('logit: salg til en ny aktør demper prisøkningen, mer jo større salget er, og går mot fusjonen alene', () => {
    const alene = simulerTiltak(L, [fusjon], valg.logit).snittprisendring.verdi.punkt!;
    const salg = (kjoper: string, andel: number) =>
      simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper, andel }], valg.logit).snittprisendring.verdi.punkt!;
    expect(salg('ny', 0.05)).toBeLessThan(alene);
    expect(salg('ny', 0.1)).toBeLessThan(salg('ny', 0.05));
    expect(salg('ny', 1e-7)).toBeCloseTo(alene, 4);
    // Salg til en liten rival (5 %) demper også, men mindre enn til en ny aktør.
    const L5 = lagLedd([0.4, 0.3, 0.15, 0.1, 0.05]);
    const f5 = (steg: Tiltakssteg[]) => simulerTiltak(L5, steg, valg.logit).snittprisendring.verdi.punkt!;
    const alene5 = f5([fusjon]);
    expect(f5([fusjon, { type: 'salg', selger: 'm', kjoper: 'a5', andel: 0.05 }])).toBeLessThan(alene5);
    expect(f5([fusjon, { type: 'salg', selger: 'm', kjoper: 'ny', andel: 0.05 }])).toBeLessThan(f5([fusjon, { type: 'salg', selger: 'm', kjoper: 'a5', andel: 0.05 }]));
  });

  it('logit: salg til markedslederen kan gi høyere snittpris enn fusjonen alene', () => {
    // a1 har 40 %; 5 poeng til a1 øker markupen på a1s store volum mer enn salget demper den fusjonerte.
    const alene = simulerTiltak(L, [fusjon], valg.logit).snittprisendring.verdi.punkt!;
    const tilLeder = simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper: 'a1', andel: 0.05 }], valg.logit);
    expect(tilLeder.snittprisendring.verdi.punkt!).toBeGreaterThan(alene);
    const a1 = tilLeder.punkter[0]!.prisendring.find((x) => x.aktor === 'a1')!.prosent;
    expect(a1).toBeGreaterThan(0);
  });

  it('CES: salg til en ny aktør demper prisøkningen', () => {
    const alene = simulerTiltak(L, [fusjon], valg.ces).snittprisendring.verdi.punkt!;
    const r = simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper: 'ny', andel: 0.05 }], valg.ces);
    expect(r.status).toBe('ok');
    expect(r.snittprisendring.verdi.punkt!).toBeLessThan(alene);
    expect(r.snittprisendring.verdi.punkt!).toBeGreaterThan(0);
  });

  it('Cournot: salg til en billigere aktør endrer ingenting; salg til en ny aktør senker prisen', () => {
    const alene = simulerTiltak(L, [fusjon], valg.cournot).snittprisendring.verdi.punkt!;
    const tilA1 = simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper: 'a1', andel: 0.05 }], valg.cournot);
    expect(tilA1.snittprisendring.verdi.punkt!).toBeCloseTo(alene, 12);
    const tilNy = simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper: 'ny', andel: 0.05 }], valg.cournot);
    expect(tilNy.snittprisendring.verdi.punkt!).toBeLessThan(alene);
  });

  it('eierskapet: radene summerer til 1, og salget tas forholdsmessig fra partene', () => {
    const { eiere, w } = eierskapEtter(['a1', 'a2', 'a3', 'a4'], [0.4, 0.3, 0.2, 0.1], [fusjon, { type: 'salg', selger: 'm', kjoper: 'x', andel: 0.06 }]);
    expect(eiere).toEqual(['a1', 'a2', 'm', 'x']);
    w.forEach((r) => expect(r.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12));
    expect(w[2]![3]).toBeCloseTo(0.2, 12);
    expect(w[3]![3]).toBeCloseTo(0.2, 12);
  });

  it('logit-kjernen: typene adderes, så salg av hele den fusjonerte til en ny eier er bare fusjonen', () => {
    const s = [0.4, 0.3, 0.2, 0.1];
    const a = simulerLogit(s, 0.1, 2, [2, 3]);
    // Eierne etter: a1, a2, m (alle delene av a3 og a4).
    const w = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [0, 0, 1],
    ];
    const b = simulerLogitTiltak(s, 0.1, 2, w, 2);
    expect(b.snittprisendring).toBeCloseTo(a.snittprisendring, 12);
    expect(b.kompenserende!).toBeCloseTo(a.kompenserende!, 12);
  });

  it('feil gir status feil uten tall', () => {
    expect(simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper: 'a1', andel: 0.5 }], valg.logit).status).toBe('feil');
    expect(simulerTiltak(L, [{ type: 'salg', selger: 'zz', kjoper: 'a1', andel: 0.01 }], valg.logit).status).toBe('feil');
    expect(simulerTiltak(L, [], valg.logit).status).toBe('feil');
  });

  it('er et modellanslag med parametrene i merknaden og en egen forklaring', () => {
    const r = simulerTiltak(L, [fusjon, { type: 'salg', selger: 'm', kjoper: 'ny', andel: 0.05 }], valg.logit);
    expect(r.snittprisendring.klasse).toBe('modellanslag');
    expect(r.snittprisendring.forklaring).toBe('tiltak_pris');
    expect(r.snittprisendring.merknad).toMatch(/Logit, ε 2–4, S₀ 0,05–0,2/);
    expect(r.snittprisendring.merknad).toMatch(/Med 1 salg/);
    expect(FORKLARINGER.tiltak_pris.klasse).toBe('modellanslag');
    expect(FORKLARINGER_EN.tiltak_pris.navn).toMatch(/divestiture/);
  });
});
