/** Ufullstendige data (pkt. 10; sats 14 og 15; del 9). */
import { describe, expect, it } from 'vitest';
import { analyser, entropi, entropiIntervall, hhi, hhiIntervall, hhiPunktSomObservert, sammenlign, horisontalFusjon } from '../src/index.js';
import { lagKjede, prng, tilfeldigeAndeler } from './hjelp.js';

const dagligvare = [0.435, 0.292, 0.239, 0.033].map((x) => x / 0.999);

describe('Sats 14 og 15: dagligvare 2024', () => {
  it('de to største observert: HHI i [0,2750; 0,3492]', () => {
    const iv = hhiIntervall(dagligvare.slice(0, 2), true);
    expect(iv.lav).toBeCloseTo(0.275, 4);
    expect(iv.hoy).toBeCloseTo(0.3492, 4);
    expect(entropiIntervall(dagligvare.slice(0, 2), true).lav).toBeCloseTo(1.076, 3);
  });
  it('de tre største observert: HHI i [0,3323; 0,3334]', () => {
    const iv = hhiIntervall(dagligvare.slice(0, 3), true);
    expect(iv.lav).toBeCloseTo(0.3323, 4);
    expect(iv.hoy).toBeCloseTo(0.3334, 4);
  });
  it('analysen gir samme intervall, merket som grense', () => {
    const a = analyser(lagKjede([{ andeler: dagligvare.slice(0, 2), ekstra: { storsteObservert: true } }]));
    expect(a.ledd[0]!.HHI.verdi.lav).toBeCloseTo(0.275, 4);
    expect(a.ledd[0]!.HHI.verdi.hoy).toBeCloseTo(0.3492, 4);
    expect(a.ledd[0]!.HHI.klasse).toBe('grense');
    expect(a.ledd[0]!.HHI.forklaring).toBe('hhi_intervall');
    expect(a.ledd[0]!.H.verdi.hoy).toBeNull(); // uten tak er entropien ubegrenset
    expect(a.ledd[0]!.HHI.verdi.punkt).toBeCloseTo(hhiPunktSomObservert(dagligvare.slice(0, 2)), 12);
  });
});

describe('Intervallene inneholder den sanne verdien', () => {
  it('når en tilfeldig del av aktørene skjules, på tvers av ledd og koblinger', () => {
    const rnd = prng(11);
    for (let k = 0; k < 200; k++) {
      const s1 = tilfeldigeAndeler(rnd, 3 + Math.floor(rnd() * 5)).sort((a, b) => b - a);
      const s2 = tilfeldigeAndeler(rnd, 3 + Math.floor(rnd() * 5));
      const full = analyser(lagKjede([{ andeler: s1 }, { andeler: s2 }], [[[0, 0, 0]]]));
      if (full.status !== 'ok') continue;
      const nObs = 1 + Math.floor(rnd() * (s1.length - 1));
      // Skjul de minste; resten er åpen mot alle, så bare koblinger uten den stengte lenken kan sammenlignes.
      const delvis = analyser(
        lagKjede([{ andeler: s1.slice(0, nObs), ekstra: { storsteObservert: true, antallTak: s1.length } }, { andeler: s2 }], [[[0, 0, 0]]]),
      );
      if (delvis.status !== 'ok') continue;
      const inn = (iv: { lav: number | null; hoy: number | null }, x: number): void => {
        expect(x).toBeGreaterThanOrEqual((iv.lav ?? -Infinity) - 1e-9);
        expect(x).toBeLessThanOrEqual((iv.hoy ?? Infinity) + 1e-9);
      };
      inn(delvis.ledd[0]!.HHI.verdi, hhi(s1));
      inn(delvis.ledd[0]!.H.verdi, entropi(s1));
    }
  });

  it('åpen tilgang: K-intervallet inneholder sann K', () => {
    const rnd = prng(12);
    for (let k = 0; k < 200; k++) {
      const s1 = tilfeldigeAndeler(rnd, 3 + Math.floor(rnd() * 5)).sort((a, b) => b - a);
      const s2 = tilfeldigeAndeler(rnd, 2 + Math.floor(rnd() * 4));
      const sann = entropi(s1) + entropi(s2);
      const nObs = 1 + Math.floor(rnd() * (s1.length - 1));
      const a = analyser(lagKjede([{ andeler: s1.slice(0, nObs), ekstra: { storsteObservert: true, antallTak: s1.length } }, { andeler: s2 }]));
      const K = a.kjedemal.K!.verdi;
      expect(sann).toBeGreaterThanOrEqual(K.lav! - 1e-9);
      expect(sann).toBeLessThanOrEqual(K.hoy! + 1e-9);
      // Markup-grensene arver intervallet: nedre ende er den forsiktige.
      const m = a.ledd[0]!.markup[0]!.grenseHHI.verdi;
      expect(m.lav!).toBeLessThanOrEqual(m.hoy!);
    }
  });
});

describe('Restantakelser', () => {
  const s = [0.4, 0.3];
  it('atomistisk, én aktør og som observert gir punkter i intervallet', () => {
    for (const r of ['atomistisk', 'en_aktor', 'som_observert'] as const) {
      const a = analyser(lagKjede([{ andeler: s, ekstra: { restantakelse: r, antallTak: 20 } }]));
      const h = a.ledd[0]!.HHI.verdi;
      expect(h.punkt!).toBeGreaterThanOrEqual(h.lav! - 1e-12);
      expect(h.punkt!).toBeLessThanOrEqual(h.hoy! + 1e-12);
    }
    expect(analyser(lagKjede([{ andeler: s, ekstra: { restantakelse: 'atomistisk' } }])).ledd[0]!.HHI.verdi.punkt).toBeCloseTo(0.25, 12);
    expect(analyser(lagKjede([{ andeler: s, ekstra: { restantakelse: 'en_aktor' } }])).ledd[0]!.HHI.verdi.punkt).toBeCloseTo(0.34, 12);
  });
  it('ledd uten observerte aktører (dekningsgrad 0) gir intervaller', () => {
    const k = lagKjede([
      { andeler: [], form: 'ukjent', ekstra: { restantakelse: 'atomistisk', antallTak: 26000, dekningsgrad: 0 } },
      { andeler: [0.6, 0.2] },
    ]);
    const a = analyser(k);
    expect(a.status, JSON.stringify(a.feil)).toBe('ok');
    expect(a.ledd[0]!.H.verdi.lav).toBe(0);
    expect(a.ledd[0]!.H.verdi.hoy).toBeCloseTo(Math.log(26000), 10);
    expect(a.ledd[0]!.HHI.verdi).toMatchObject({ lav: 0, hoy: 1 });
    expect(a.kjedemal.K!.verdi.lav).not.toBeNull();
  });
  it('ukjente koblinger gir intervallet i del 9.2', () => {
    const k = lagKjede([{ andeler: [0.5, 0.3, 0.2] }, { andeler: [0.6, 0.4] }]);
    k.leddpar[0]!.tilgangUkjent = true;
    const a = analyser(k);
    const H1 = entropi([0.5, 0.3, 0.2]);
    const H2 = entropi([0.6, 0.4]);
    expect(a.ledd[0]!.h!.verdi.lav).toBeCloseTo(H1 - H2, 12);
    expect(a.ledd[0]!.h!.verdi.hoy).toBeCloseTo(H1, 12);
    expect(a.ledd[0]!.h!.klasse).toBe('grense');
    expect(a.kjedemal.K!.verdi.lav).toBeCloseTo(Math.max(H1, H2), 12);
    expect(a.kjedemal.K!.verdi.hoy).toBeCloseTo(H1 + H2, 12);
  });
  it('ΔHHI for en fusjon er eksakt 2ab også med uobservert rest', () => {
    const k = lagKjede([{ andeler: [0.3, 0.2, 0.1], ekstra: { storsteObservert: true } }]);
    const s = sammenlign(k, horisontalFusjon(k, 0, ['L0-1', 'L0-2']));
    expect(s.ledd[0]!.deltaHHI.verdi.lav).toBeCloseTo(0.04, 12);
    expect(s.ledd[0]!.deltaHHI.verdi.hoy).toBeCloseTo(0.04, 12);
  });
});
