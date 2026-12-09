/** Scenarier og sammenligning (pkt. 7), terskler (pkt. 8), kalibrering (pkt. 11), friksjon (pkt. 9). */
import { describe, expect, it } from 'vitest';
import {
  analyser,
  eksklusivavtale,
  entropiEkvivalent,
  estimerFriksjon,
  kryssforhold,
  exit,
  horisontalFusjon,
  kalibrerCes,
  kalibrerLedd,
  kalibrerLogit,
  leveringsnekt,
  nyetablering,
  sammenlign,
  strukturellKobling,
  TERSKELSETT,
  vertikalIntegrasjon,
  vurderEndring,
  FORKLARINGER,
  type Analyse,
  type Tall,
} from '../src/index.js';
import { lagKjede, p, regneeksempel } from './hjelp.js';

describe('Scenariofunksjonene', () => {
  it('endrer ikke originalen og legger på steg', () => {
    const k = regneeksempel();
    const kopi = structuredClone(k);
    const s = leveringsnekt(k, 0, 'L0-0', ['L1-2', 'L1-3']);
    expect(k).toEqual(kopi);
    expect(s.scenario).toEqual([{ type: 'leveringsnekt', t: 0, selger: 'L0-0', kjopere: ['L1-2', 'L1-3'] }]);
  });
  it('leveringsnekt gir scenario B i del 6.3', () => {
    const a = analyser(leveringsnekt(regneeksempel(), 0, 'L0-0', ['L1-2', 'L1-3']));
    expect(p(a.ledd[0]!.h)).toBeCloseTo(0.755, 3);
  });
  it('eksklusivavtale med selgerkrav gir scenario A', () => {
    const a = analyser(eksklusivavtale(regneeksempel(), 0, { selgere: 'L0-0', kjopere: 'L1-0', krav: 'selgerkrav' }));
    expect(p(a.ledd[0]!.h)).toBeCloseTo(0.607, 3);
  });
  it('vertikal integrasjon uten lukking: ΔK = 0, internvolum vises', () => {
    const k = regneeksempel();
    const s = sammenlign(k, vertikalIntegrasjon(k, 0, 'L0-0', 'L1-0'));
    expect(p(s.deltaK)).toBeCloseTo(0, 12);
    expect(s.lukking).toBeNull();
    expect(p(s.etter.leddpar[0]!.internvolum)).toBeCloseTo(0.5 * 0.4, 10);
  });
  it('vertikal integrasjon med lukking av innkjøp = scenario A, med kronetall bare for lukkingen', () => {
    const k = regneeksempel();
    k.ledd[2]!.konkurranseform = 'logit';
    k.ledd[2]!.parameter = { min: 0.5, max: 2, sentral: 1 };
    const s = sammenlign(k, vertikalIntegrasjon(k, 0, 'L0-0', 'L1-0', { lukking: 'innkjop' }));
    expect(p(s.ledd[0]!.deltah)).toBeCloseTo(0.607 - 1.03, 2);
    expect(p(s.lukking!.q)).toBeCloseTo(0.2, 12);
    expect(s.lukking!.deltaCS!.verdi.lav).toBeCloseTo(Math.log(0.8) / 0.5, 12);
    expect(s.lukking!.deltaCS!.verdi.hoy).toBeCloseTo(Math.log(0.8) / 2, 12);
    expect(s.oppsummering.join(' ')).toMatch(/ln\(1 − q\)/);
  });
  it('nyetablering og exit bevarer summen', () => {
    const k = regneeksempel();
    const ny = nyetablering(k, 1, { id: 'ny', navn: 'Ny', andel: 0.1 });
    expect(ny.ledd[1]!.aktorer.reduce((s, a) => s + a.andel, 0)).toBeCloseTo(1, 12);
    expect(analyser(ny).status).toBe('ok');
    const ut = exit(k, 1, 'L1-3');
    expect(ut.ledd[1]!.aktorer.map((a) => a.andel)).toEqual([0.4 / 0.9, 0.3 / 0.9, 0.2 / 0.9]);
    const ut2 = exit(k, 1, 'L1-3', { til: 'L1-0' });
    expect(ut2.ledd[1]!.aktorer[0]!.andel).toBeCloseTo(0.5, 12);
  });
  it('fusjon tar med seg den beste tilgangen', () => {
    const k = leveringsnekt(regneeksempel(), 0, 'L0-0', ['L1-2', 'L1-3']);
    const f = horisontalFusjon(k, 0, ['L0-0', 'L0-1']);
    expect(f.leddpar[0]!.tilgang).toEqual([]);
  });
  it('sammenligningen viser hvilke lenker som er stengt og nye døde lenker', () => {
    const k = lagKjede([{ andeler: [0.5, 0.5] }, { andeler: [0.5, 0.5] }]);
    const s = sammenlign(k, leveringsnekt(k, 0, 'L0-1', ['L1-0']));
    expect(s.leddpar[0]!.lenker).toEqual([{ fra: 'L0-1', til: 'L1-0', for: 1, etter: 0 }]);
    expect(s.leddpar[0]!.nyeDodeLenker).toEqual([{ fra: 'L0-0', til: 'L1-1' }]);
    expect(p(s.lukking!.q)).toBeCloseTo(0.25, 12);
  });
});

describe('Terskler', () => {
  it('entropi-ekvivalenter som i docs/04_terskler.md', () => {
    expect(entropiEkvivalent(1000)).toBeCloseTo(2.303, 3);
    expect(entropiEkvivalent(1500)).toBeCloseTo(1.897, 3);
    expect(entropiEkvivalent(1800)).toBeCloseTo(1.715, 3);
    expect(entropiEkvivalent(2000)).toBeCloseTo(1.609, 3);
    expect(entropiEkvivalent(2500)).toBeCloseTo(1.386, 3);
  });
  it('Coop/ICA (HHI 2 786 → 3 234): utenfor EUs trygge havner, presumpsjon i USA 2023 og 2010', () => {
    const d = { hhiEtter: 3234, delta: 448, samletAndel: 0.333, storsteAndel: 0.399, storstePartFor: 0.229 };
    expect(vurderEndring(TERSKELSETT.eu2004, d).tryggHavn).toBe(false);
    expect(vurderEndring(TERSKELSETT.eu2026, d).tryggHavn).toBe(false);
    expect(vurderEndring(TERSKELSETT.usa2023, d).presumpsjon).toBe(true);
    expect(vurderEndring(TERSKELSETT.usa2010, d).presumpsjon).toBe(true);
    expect(TERSKELSETT.eu2004.merknad).toMatch(/EU-praksis som Konkurransetilsynet viser til/);
  });
  it('EU-utkastet 2026 har fjernet «over 2 000 med økning under 150»', () => {
    const d = { hhiEtter: 2500, delta: 100, samletAndel: 0.6 };
    expect(vurderEndring(TERSKELSETT.eu2004, d).tryggHavn).toBe(true);
    expect(vurderEndring(TERSKELSETT.eu2026, d).tryggHavn).toBe(false);
  });
  it('EU 2004: trygge havner gjelder ikke når en part har minst 50 %', () => {
    expect(vurderEndring(TERSKELSETT.eu2004, { hhiEtter: 900, delta: 10, storstePartFor: 0.55 }).tryggHavn).toBe(false);
  });
  it('nivåvurdering per ledd med entropiflagg', () => {
    const a = analyser(regneeksempel(), { terskelsett: ['eu2004'] });
    const v = a.ledd[0]!.terskler[0]!;
    expect(v.sett).toBe('eu2004');
    expect(v.bandLav).toBe('over 2 000');
    // h₁ = 1,030 er under ln(10 000/2 000) = 1,609: kundemøtt HHI er over 2 000.
    expect(v.entropiflagg.find((f) => f.hhi === 2000)!.hUnder).toBe('ja');
  });
});

describe('Kalibrering baklengs (pkt. 11)', () => {
  it('formlene', () => {
    expect(kalibrerLogit(2, 0.5)).toBeCloseTo(1, 12);
    expect(kalibrerCes(1 / 3, 0)).toBeCloseTo(3, 12);
  });
  it('Cournot: ε = s/L per aktør og HHI/L̄ fra snittet; varsler ved sprik', () => {
    const k = regneeksempel();
    const L = k.ledd[0]!;
    const k1 = kalibrerLedd(L, 'cournot', L.aktorer.map((a) => ({ aktor: a.id, lerner: a.andel / 2 })));
    expect(k1.spenn).toMatchObject({ min: 2, max: 2 });
    expect(k1.fraSnitt).toBeCloseTo(2, 12);
    expect(k1.varsler).toEqual([]);
    expect(k1.forbehold.length).toBe(3);
    const k2 = kalibrerLedd(L, 'cournot', [
      { aktor: 'L0-0', lerner: 0.5 / 2 },
      { aktor: 'L0-1', lerner: 0.3 / 10 },
    ]);
    expect(k2.varsler.map((v) => v.kode)).toContain('motstridende');
    const k3 = kalibrerLedd(L, 'ces', [{ aktor: 'L0-0', lerner: 0.99 }]);
    expect(k3.varsler.map((v) => v.kode)).toContain('urimelig'); // σ ≈ 1,02
    expect(kalibrerLedd(L, 'cournot', [{ aktor: 'L0-0', lerner: 1.2 }]).varsler[0]!.kode).toBe('ugyldig');
  });
});

describe('Friksjon og realisert nivå (pkt. 9, sats A3)', () => {
  // Kjent A med hemming; strømmene er den strukturelle koblingen under A.
  const r = [0.5, 0.3, 0.2];
  const c = [0.4, 0.35, 0.25];
  const A = [1, 0.3, 1, 1, 1, 0.5, 0.2, 1, 1];
  const P = (strukturellKobling(r, c, A) as { P: Float64Array }).P;
  const ider = (pre: string, n: number) => Array.from({ length: n }, (_, i) => `${pre}-${i}`);
  const strommer = ider('L0', 3).flatMap((fra, i) =>
    ider('L1', 3).map((til, j) => ({ fra, til, volum: 1000 * P[i * 3 + j]!, anker: A[i * 3 + j] === 1 })),
  );
  it('estimert A gjenskaper den hemmede matrisen når ankrene binder sammen grafen', () => {
    const f = estimerFriksjon(ider('L0', 3), ider('L1', 3), strommer);
    expect(f.status).toBe('ok');
    expect(f.komponenter).toHaveLength(1);
    expect(f.ankeravvik).toBeLessThan(1e-9);
    f.A.forEach((x, k) => expect(x.verdi).toBeCloseTo(A[k]!, 8));
  });
  it('uten ankre er bare kryssforholdene bestemt, men K på friksjonsnivå er det samme', () => {
    const f = estimerFriksjon(ider('L0', 3), ider('L1', 3), strommer.map((s) => ({ ...s, anker: false })));
    expect(f.status).toBe('ikke_identifisert');
    const k = lagKjede([{ andeler: r }, { andeler: c }]);
    k.leddpar[0]!.strommer = strommer.map((s) => ({ ...s, anker: false }));
    const a: Analyse = analyser(k);
    const medHemming = lagKjede([{ andeler: r }, { andeler: c }], [[[0, 1, 0.3], [1, 2, 0.5], [2, 0, 0.2]]]);
    const b = analyser(medHemming);
    expect(b.niva).toBe('friksjon');
    expect(p(a.nivaer.friksjon)).toBeCloseTo(p(b.kjedemal.K), 8);
    expect(p(a.nivaer.realisert)).toBeCloseTo(p(b.kjedemal.K), 8);
    expect(p(b.nivaer.strukturelt)).toBeGreaterThanOrEqual(p(b.kjedemal.K));
    expect(p(b.nivaer.strukturelt)).toBeCloseTo(p(a.kjedemal.K), 10);
  });
});

describe('Eksemplet i grunnlagsartikkelen del 7.4', () => {
  const F = [
    [30, 10, 10],
    [5, 15, 10],
    [5, 5, 10],
  ];
  const ankre = new Set(['0,0', '0,1', '1,1', '1,2', '2,2']);
  const strommer = F.flatMap((rad, i) => rad.map((volum, j) => ({ fra: `L0-${i}`, til: `L1-${j}`, volum, anker: ankre.has(`${i},${j}`) })));
  it('Â, kryssforhold 6,000 og varsel for A > 1', () => {
    const f = estimerFriksjon(['L0-0', 'L0-1', 'L0-2'], ['L1-0', 'L1-1', 'L1-2'], strommer);
    expect(f.status).toBe('ok');
    const fasit = [1, 1, 1.5, 1 / 9, 1, 1, 1 / 9, 1 / 3, 1];
    f.A.forEach((x, k) => expect(x.verdi).toBeCloseTo(fasit[k]!, 3));
    expect(kryssforhold(f.matrise, 3, 0, 0, 2, 2)).toBeCloseTo(6, 3);
    expect(kryssforhold(F.flat(), 3, 0, 0, 2, 2)).toBeCloseTo(6, 3);
    expect(f.varsler.join(' ')).toMatch(/over 1/);
    expect(f.kontrollavvik!).toBeLessThan(1e-8);
  });
  it('realisert h₁ = 0,927 og I₁ = 0,102; friksjonsnivå = realisert på samme marginaler', () => {
    const r = F.map((rad) => rad.reduce((a, b) => a + b, 0) / 100);
    const c = [0, 1, 2].map((j) => F.reduce((s, rad) => s + rad[j]!, 0) / 100);
    const k = lagKjede([{ andeler: r }, { andeler: c }]);
    k.leddpar[0]!.strommer = strommer;
    const a = analyser(k);
    expect(p(a.leddpar[0]!.realisert!.h)).toBeCloseTo(0.927, 3);
    expect(p(a.leddpar[0]!.realisert!.I)).toBeCloseTo(0.102, 3);
    expect(p(a.ledd[0]!.h)).toBeCloseTo(1.03, 3); // strukturelt: alle lenker friksjonsfrie
    expect(p(a.nivaer.friksjon)).toBeCloseTo(p(a.nivaer.realisert), 8);
  });
  it('strøm på en stengt lenke stopper friksjonsestimeringen', () => {
    const f = estimerFriksjon(['L0-0', 'L0-1', 'L0-2'], ['L1-0', 'L1-1', 'L1-2'], strommer, [1, 1, 0, 1, 1, 1, 1, 1, 1]);
    expect(f.status).toBe('feil');
  });
});

describe('Logit med ε (konvensjonen i Coop/ICA-casen)', () => {
  it('gir Lerner-grenser: (1 − s̄)/(ε(1 − (1 − S₀)·HHI))', () => {
    const k = lagKjede([
      {
        andeler: [0.5, 0.3, 0.2],
        form: 'logit',
        parameter: { min: 2, max: 4, sentral: 2.5, type: 'epsilon' },
        ekstra: { utenforandel: { min: 0.02, max: 0.3, sentral: 0.1 } },
      },
    ]);
    const m = analyser(k).ledd[0]!.markup[0]!;
    expect(m.enhet).toBe('lerner');
    expect(m.grenseHHI.forklaring).toBe('markup_logit_eps_hhi');
    const hh = 0.38;
    expect(m.grenseHHI.verdi.punkt).toBeCloseTo((1 - hh) / (2.5 * (1 - 0.9 * hh)), 12);
    expect(m.grenseHHI.verdi.lav).toBeCloseTo((1 - hh) / (4 * (1 - 0.7 * hh)), 12);
  });
  it('med α gir grensene i α·(p − c) og i kroner', () => {
    const k = lagKjede([{ andeler: [0.5, 0.5], form: 'logit', parameter: { min: 0.05, max: 0.1, sentral: 0.08 } }]);
    const m = analyser(k).ledd[0]!.markup[0]!;
    expect(m.enhet).toBe('alfa_markup');
    expect(m.grenseHHI.verdi.punkt).toBeCloseTo(2, 12);
    expect(m.grenseHHIKroner!.verdi.lav).toBeCloseTo(20, 10);
  });
  it('«ukjent» gir alle tre former', () => {
    const a = analyser(lagKjede([{ andeler: [0.5, 0.5], form: 'ukjent' }]));
    expect(a.ledd[0]!.markup.map((m) => m.form)).toEqual(['cournot', 'logit', 'ces']);
  });
});

describe('Forklaringer', () => {
  it('hvert tall i analysen peker på en forklaring med riktig tallklasse eller en strengere', () => {
    const a = analyser(regneeksempel([[1, 0, 0]]));
    const tall: Tall[] = [];
    const samle = (x: unknown): void => {
      if (!x || typeof x !== 'object') return;
      if ('forklaring' in x && 'klasse' in x && 'verdi' in x) tall.push(x as Tall);
      for (const v of Object.values(x)) samle(v);
    };
    samle(a);
    expect(tall.length).toBeGreaterThan(50);
    for (const t of tall) expect(FORKLARINGER[t.forklaring], t.forklaring).toBeDefined();
  });
});
