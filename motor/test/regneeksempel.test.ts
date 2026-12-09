/**
 * Regneeksemplet i grunnlagsartikkelen del 10 og eksemplene i del 6.1–6.4, til tre desimaler.
 * Fasit er tabellene i artikkelen og utskriften fra skript/grunnlagsartikkel_eksempler.py.
 */
import { describe, expect, it } from 'vitest';
import { analyser, horisontalFusjon, sammenlign } from '../src/index.js';
import { lagKjede, p, regneeksempel } from './hjelp.js';

const tre = (x: number, fasit: number): void => expect(Math.abs(x - fasit)).toBeLessThanOrEqual(0.0005 + 1e-9);

// Scenario A: distributør 1 kjøper bare fra råvareaktør 1. Scenario B: råvareaktør 1 nekter å
// levere til distributør 3 og 4.
const A: [number, number, number][] = [
  [1, 0, 0],
  [2, 0, 0],
];
const B: [number, number, number][] = [
  [0, 2, 0],
  [0, 3, 0],
];

function rad(k: ReturnType<typeof analyser>) {
  const h = k.ledd.map((l) => p(l.h));
  const c = k.kjedemal.cournot!;
  return { h, K: p(k.kjedemal.K), eK: p(k.kjedemal.eK), sum: p(c.sumLerner), ent: p(c.entropigrense), kg: p(c.kGrense) };
}

describe('Grunnlagsartikkelen del 10: regneeksempel', () => {
  const tabell: [string, ReturnType<typeof analyser>, number[], number, number, number, number, number][] = [
    ['Åpen tilgang', analyser(regneeksempel()), [1.03, 1.28, 1.081], 3.39, 29.7, 0.512, 0.487, 0.485],
    ['A: eksklusivt innkjøp', analyser(regneeksempel(A)), [0.607, 1.28, 1.081], 2.967, 19.4, 0.639, 0.581, 0.558],
    ['B: leveringsnekt', analyser(regneeksempel(B)), [0.755, 1.28, 1.081], 3.116, 22.5, 0.594, 0.544, 0.531],
    [
      'D: fusjon, distributør 3 og 4',
      analyser(horisontalFusjon(regneeksempel(), 'ledd1', ['L1-2', 'L1-3'])),
      [1.03, 1.089, 1.081],
      3.199,
      24.5,
      0.533,
      0.517,
      0.516,
    ],
  ];
  for (const [navn, a, h, K, eK, sum, ent, kg] of tabell)
    it(navn, () => {
      expect(a.status).toBe('ok');
      const r = rad(a);
      r.h.forEach((x, t) => tre(x, h[t]!));
      tre(r.K, K);
      expect(Math.abs(r.eK - eK)).toBeLessThan(0.05);
      tre(r.sum, sum);
      tre(r.ent, ent);
      tre(r.kg, kg);
      // Rekkefølgen holder: eksakt ≥ entropigrense ≥ K-grense.
      expect(r.sum).toBeGreaterThanOrEqual(r.ent - 1e-12);
      expect(r.ent).toBeGreaterThanOrEqual(r.kg - 1e-12);
    });

  it('bindingene i A og B endrer ingen andel: leddvis HHI 0,380, 0,300, 0,345', () => {
    for (const a of [tabell[0]![1], tabell[1]![1], tabell[2]![1]]) {
      tre(p(a.ledd[0]!.HHI), 0.38);
      tre(p(a.ledd[1]!.HHI), 0.3);
      tre(p(a.ledd[2]!.HHI), 0.345);
    }
  });
});

describe('Grunnlagsartikkelen del 6.3: eksklusivavtaler og leveringsnekt', () => {
  it('I₁, e^(−h₁) og kundemøtt HHI', () => {
    const fasit: [[number, number, number][], number, number, number][] = [
      [[], 0, 0.357, 0.38],
      [A, 0.423, 0.545, 0.633],
      [B, 0.274, 0.47, 0.543],
    ];
    for (const [tilgang, I, emh, hk] of fasit) {
      const a = analyser(regneeksempel(tilgang));
      tre(p(a.ledd[0]!.I), I);
      tre(p(a.ledd[0]!.eMinusH), emh);
      tre(p(a.ledd[0]!.hhiKunde), hk);
    }
  });

  it('koblingen i scenario B er som i skriptet', () => {
    const a = analyser(regneeksempel(B));
    const P = a.leddpar[0]!.kobling!.P;
    const fasit = [
      [0.2857, 0.2143, 0, 0],
      [0.0686, 0.0514, 0.12, 0.06],
      [0.0457, 0.0343, 0.08, 0.04],
    ];
    fasit.forEach((r, i) => r.forEach((x, j) => expect(Math.abs(P[i]![j]! - x)).toBeLessThan(5e-5)));
  });

  it('i B møter distributør 3 og 4 bare to leverandører (HHI 0,52)', () => {
    const a = analyser(regneeksempel(B));
    const pk = a.leddpar[0]!.perKunde;
    expect(Math.abs(p(pk[2]!.hhi) - 0.52)).toBeLessThan(0.005);
    expect(Math.abs(p(pk[3]!.hhi) - 0.52)).toBeLessThan(0.005);
  });
});

describe('Grunnlagsartikkelen del 6.1 og 6.4', () => {
  it('fusjon av distributør 3 og 4: ΔHHI = 0,040 (400 punkter) og h₂ faller 0,191', () => {
    const s = sammenlign(regneeksempel(), horisontalFusjon(regneeksempel(), 'ledd1', ['L1-2', 'L1-3']));
    expect(s.status).toBe('ok');
    tre(p(s.ledd[1]!.deltaHHI), 0.04);
    expect(p(s.ledd[1]!.deltaHHI)).toBeCloseTo(2 * 0.2 * 0.1, 12); // merger_hhi
    tre(-p(s.ledd[1]!.deltah), 0.191);
    expect(s.lukking).toBeNull(); // ingen kronetall for fusjoner
    // Terskler: HHI 3 400 og økning 400 er utenfor EUs trygge havner.
    expect(s.ledd[1]!.terskler[0]!.tryggHavn).toBe(false);
  });

  it('scenario A som oppkjøp: rivalenes kundemøtte HHI 0,389, masse på stengte lenker 0,20', () => {
    const s = sammenlign(regneeksempel(), regneeksempel(A));
    const pk = s.etter.leddpar[0]!.perKunde;
    for (const j of [1, 2, 3]) tre(p(pk[j]!.hhi), 0.389);
    tre(p(s.lukking!.q), 0.2);
    expect(p(s.lukking!.alfaDeltaCS)).toBeCloseTo(Math.log(0.8), 12);
    // Fra åpen tilgang: ΔK ≥ −ln(1 − q) (sats 11).
    expect(-p(s.deltaK)).toBeGreaterThanOrEqual(-Math.log(0.8) - 1e-12);
  });
});

describe('Grunnlagsartikkelen del 3.2: sti-HHI', () => {
  it('åpen tilgang: sti-HHI = Π HHI_t = 0,03933', () => {
    const a = analyser(regneeksempel());
    expect(p(a.kjedemal.stiHHI)).toBeCloseTo(0.38 * 0.3 * 0.345, 12);
  });
  it('lukking mellom to små aktører: sti-HHI faller fra 0,442 til 0,420, K fra 1,036 til 0,977', () => {
    const apen = analyser(lagKjede([{ andeler: [0.212, 0.788] }, { andeler: [0.214, 0.786] }]));
    const stengt = analyser(lagKjede([{ andeler: [0.212, 0.788] }, { andeler: [0.214, 0.786] }], [[[0, 0, 0]]]));
    tre(p(apen.kjedemal.stiHHI), 0.442);
    tre(p(stengt.kjedemal.stiHHI), 0.42);
    tre(p(apen.kjedemal.K), 1.036);
    tre(p(stengt.kjedemal.K), 0.977);
  });
});
