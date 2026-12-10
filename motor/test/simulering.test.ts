/**
 * Fusjonssimulering (grunnlagsartikkelen tillegg B; issue #19).
 * - B.4-tabellen til tre desimaler for Cournot, logit og CES.
 * - Coop/ICA, docs/caser/Coop-ICA_K-analyse.md kap. 9 (α·ΔCS, velferdstap, kompenserende reduksjon).
 * - Egenskaper: ingen fusjon gir ingen endring; større fusjonerte andeler gir større tap.
 * Referansen er skript/fusjonssimulering.py.
 */
import { describe, expect, it } from 'vitest';
import {
  logitKompenserende,
  logitLikevekt,
  logitTyper,
  sbarAv,
  simulerCes,
  simulerCournot,
  simulerFusjon,
  simulerTiltak,
  simulerLogit,
  FORKLARINGER,
  type Ledd,
  type Parameterspenn,
} from '../src/index.js';
import { prng } from './hjelp.js';

const tre = (x: number | null | undefined, fasit: number): void => {
  expect(x).toBeDefined();
  expect(x).not.toBeNull();
  expect(Math.abs(x! - fasit)).toBeLessThan(5e-4 + 1e-12);
};

const lagLedd = (andeler: number[], ekstra: Partial<Ledd> = {}): Ledd => ({
  id: 'd',
  navn: 'Distribusjon',
  malegrunnlag: 'volum',
  konkurranseform: 'logit',
  aktorer: andeler.map((s, i) => ({ id: `a${i + 1}`, navn: `Aktør ${i + 1}`, andel: s })),
  ...ekstra,
});

const s4 = [0.4, 0.3, 0.2, 0.1];
const B4 = lagLedd(s4);

describe('Tillegg B.4: andeler 40/30/20/10 %, aktør 3 og 4 fusjonerer, M = 1000', () => {
  it('Cournot, ε = 2', () => {
    const r = simulerCournot(s4, 2, [2, 3], 1000);
    (r.hjelp.c as number[]).forEach((c, i) => tre(c, [0.8, 0.85, 0.9, 0.95][i]!));
    r.prisendring.forEach((dp) => tre(100 * dp, 2.0));
    tre(100 * r.snittprisendring, 2.0);
    tre(r.tap, 19.608);
    tre(100 * r.kompenserende!, 5.0);
    expect(r.grunnlag).toBe('pris');
    // Kontroll: med kostnadsreduksjonen er prisen uendret (B.1).
    expect(r.andelerEtter.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });

  it('Logit, S₀ = 0,10, ε = 2', () => {
    const r = simulerLogit(s4, 0.1, 2, [2, 3], 1000);
    tre(r.hjelp.sbar as number, 0.27);
    tre(r.hjelp.A0 as number, 10.0);
    tre(r.hjelp.A1 as number, 9.503);
    tre(r.velferdPerKjop, -0.051);
    [0.884, 0.639, 3.883, 8.285].forEach((f, i) => tre(100 * r.prisendring[i]!, f));
    tre(100 * r.snittprisendring, 2.15);
    [0.37, 0.279, 0.246].forEach((f, i) => tre(r.andelerEtterTotal![i]!, f));
    tre(r.tap, 20.692);
    tre(r.hjelp.phi as number, 1.208);
    tre(100 * r.kompenserende!, 6.897);
    expect(r.grunnlag).toBe('snittpris');
    // Kontroll før visning (B.2): andelene etter summerer til 1 − 1/𝒜.
    expect(r.andelerEtterTotal!.reduce((a, b) => a + b, 0)).toBeCloseTo(1 - 1 / (r.hjelp.A1 as number), 10);
  });

  it('CES, S₀ = 0,10, σ = 3', () => {
    const r = simulerCes(s4, 0.1, 3, [2, 3], 1000);
    tre(r.hjelp.H0 as number, 10.0);
    tre(r.hjelp.H1 as number, 9.693);
    tre(r.velferdPerKjop, -0.031);
    [0.524, 0.367, 3.688, 7.723].forEach((f, i) => tre(100 * r.prisendring[i]!, f));
    tre(100 * r.snittprisendring, 1.829);
    [0.368, 0.277, 0.253].forEach((f, i) => tre(r.andelerEtterTotal![i]!, f));
    tre(r.tap, 17.476);
    tre(r.hjelp.phi as number, 1.123);
    tre(100 * r.kompenserende!, 5.64);
    expect(r.grunnlag).toBe('marginalkostnad');
  });

  it('simulerFusjon gir de samme tallene gjennom API-et', () => {
    const ny = { id: 'a34', navn: 'Aktør 3 + 4' };
    const c = simulerFusjon(B4, ['a3', 'a4'], { form: 'cournot', parameter: { min: 2, max: 2 }, markedsstorrelseMnok: 1000 }, ny);
    expect(c.status).toBe('ok');
    expect(c.punkter).toHaveLength(1);
    tre(c.tap?.verdi.punkt, 19.608);
    tre(c.snittprisendring.verdi.punkt, 2.0);
    tre(c.kompenserendeKostnadsreduksjon.verdi.punkt, 5.0);
    expect(c.punkter[0]!.velferdPerKjop).toBeUndefined();
    expect(c.punkter[0]!.prisendring.map((p) => p.aktor)).toEqual(['a1', 'a2', 'a34']);

    const l = simulerFusjon(
      B4,
      ['a3', 'a4'],
      { form: 'logit', parameter: { min: 2, max: 2, type: 'epsilon' }, utenforandel: { min: 0.1, max: 0.1 }, markedsstorrelseMnok: 1000 },
      ny,
    );
    expect(l.status).toBe('ok');
    const p = l.punkter[0]!;
    tre(p.velferdPerKjop, -0.051);
    tre(p.tapMnok, 20.692);
    tre(p.snittprisendring, 2.15);
    tre(p.kompenserendeKostnadsreduksjon, 6.897);
    expect(p.grunnlag).toBe('snittpris');
    tre(p.prisendring[0]!.prosent, 0.884);
    tre(p.prisendring[1]!.prosent, 0.639);
    // Den fusjonerte: andelsvektet over produktene, (0,2·3,883 + 0,1·8,285)/0,3.
    tre(p.prisendring[2]!.prosent, (0.2 * 3.8826 + 0.1 * 8.2852) / 0.3);
    // Andeler av leddet etter (uten utenforalternativet).
    expect(p.andelerEtter.reduce((a, b) => a + b.andel, 0)).toBeCloseTo(1, 12);
    tre(p.andelerEtter[0]!.andel, 0.36977 / (0.36977 + 0.27921 + 0.24579));
    expect(l.snittprisendring.klasse).toBe('modellanslag');
    expect(FORKLARINGER[l.snittprisendring.forklaring].sats).toContain('B2');

    const k = simulerFusjon(
      B4,
      ['a3', 'a4'],
      { form: 'ces', parameter: { min: 3, max: 3 }, utenforandel: { min: 0.1, max: 0.1 }, markedsstorrelseMnok: 1000 },
      ny,
    );
    tre(k.punkter[0]!.velferdPerKjop, -0.031);
    tre(k.tap?.verdi.punkt, 17.476);
    tre(k.kompenserendeKostnadsreduksjon.verdi.punkt, 5.64);
    expect(k.punkter[0]!.grunnlag).toBe('marginalkostnad');

    // ΔHHI er identiteten 2·s_a·s_b.
    for (const r of [c, l, k]) {
      expect(r.deltaHHI.klasse).toBe('identitet');
      expect(r.deltaHHI.verdi.punkt).toBeCloseTo(2 * 0.2 * 0.1, 12);
    }
  });

  it('Cournot: kompenserende kostnadsreduksjon finnes ikke når s_a + s_b ≥ ε (sats B1, c_m ≤ 0)', () => {
    // ε = 0,8 og partene 0,4 + 0,4: c_m = 1 − 0,8/0,8 = 0, så ingen positiv kostnad holder prisen.
    const s = [0.4, 0.4, 0.1, 0.1];
    const r = simulerCournot(s, 0.8, [0, 1]);
    expect(r.kompenserende).toBeNull();
    // Like under grensen finnes den og er s_min/ε.
    expect(simulerCournot(s, 0.81, [0, 1]).kompenserende!).toBeCloseTo(0.4 / 0.81, 12);
    const L = lagLedd(s, { konkurranseform: 'cournot' });
    const f = simulerFusjon(L, ['a1', 'a2'], { form: 'cournot', parameter: { min: 0.8, max: 0.8 } });
    expect(f.status).toBe('ok');
    expect(f.punkter[0]!.kompenserendeKostnadsreduksjon).toBeNull();
    expect(f.kompenserendeFinnesIkke).toBe(1);
    expect(f.kompenserendeKostnadsreduksjon.verdi).toEqual({ lav: null, hoy: null });
    expect(f.varsler.some((t) => t.includes('finnes ikke'))).toBe(true);
    // Over et spenn der grensen krysses: spennet gjelder bare punktene der den finnes.
    const g = simulerFusjon(L, ['a1', 'a2'], { form: 'cournot', parameter: { min: 0.7, max: 1.1 }, rutenett: 5 });
    expect(g.status).toBe('ok');
    expect(g.kompenserendeFinnesIkke).toBe(2);
    expect(g.kompenserendeKostnadsreduksjon.verdi.lav).toBeCloseTo(100 * 0.4 / 1.1, 9);
    // Samme merking med simulerTiltak (bare fusjonen).
    const t = simulerTiltak(L, [{ type: 'fusjon', aktorer: ['a1', 'a2'], ny: 'm' }], { form: 'cournot', parameter: { min: 0.8, max: 0.8 } });
    expect(t.status).toBe('ok');
    expect(t.punkter[0]!.kompenserendeKostnadsreduksjon).toBeNull();
    expect(t.kompenserendeFinnesIkke).toBe(1);
  });

  it('spenn over rutenettet, punktanslag ved sentral verdi', () => {
    const r = simulerFusjon(B4, ['a3', 'a4'], {
      form: 'logit',
      parameter: { min: 2, max: 4, sentral: 2.5, type: 'epsilon' },
      utenforandel: { min: 0.02, max: 0.3, sentral: 0.1 },
      markedsstorrelseMnok: 1000,
      rutenett: 3,
    });
    expect(r.status).toBe('ok');
    expect(r.punkter).toHaveLength(9);
    const tap = r.tap!.verdi;
    expect(tap.lav!).toBeLessThan(tap.punkt!);
    expect(tap.punkt!).toBeLessThan(tap.hoy!);
    expect(r.tap!.merknad).toContain('ε 2–4');
    // Tapet faller i ε (1/α = p̄(1 − s̄)/ε).
    const ved = (eps: number, S0: number) => r.punkter.find((q) => q.parameter === eps && q.utenforandel === S0)!.tapMnok!;
    expect(ved(2, 0.02)).toBeCloseTo(2 * ved(4, 0.02), 9);
    expect(r.varsler).toEqual([]);
  });
});

describe('Coop/ICA, casenotatet kap. 9', () => {
  const inn0 = [39.9, 22.9, 23.1, 10.4, 3.4];
  const tot = inn0.reduce((a, b) => a + b, 0);
  const inn = inn0.map((x) => x / tot); // NG, Coop, Rema, ICA, Bunnpris
  const fNg = 50 / 553;
  const fBp = 43 / 553;
  const M = 160; // mrd. kr
  const scen = (T: number[], navn: string): number[] => {
    const [NG, CO, RE, IC, BP] = T as [number, number, number, number, number];
    switch (navn) {
      case 'uten tiltak':
        return [NG, CO + IC, RE, BP];
      case 'vedtaket':
        return [NG + fNg * IC, CO + (1 - fNg - fBp) * IC, RE, BP + fBp * IC];
      case 'Alt-A':
        return [NG, CO + (1 - fNg - fBp) * IC, RE, BP + (fNg + fBp) * IC];
      case 'Alt-B':
        return [NG, CO + (1 - fNg - fBp) * IC, RE, BP, (fNg + fBp) * IC];
      case 'konkurs': {
        const w = [inn[0]!, inn[1]!, inn[2]!, inn[4]!];
        const sw = w.reduce((a, b) => a + b, 0);
        return [NG + (w[0]! / sw) * IC, CO + (w[1]! / sw) * IC, RE + (w[2]! / sw) * IC, BP + (w[3]! / sw) * IC];
      }
      default:
        return [NG, CO, RE, BP];
    }
  };
  const S0er = [0.02, 0.1, 0.3];
  const aCS: Record<string, number[]> = {
    'uten tiltak': [-0.078, -0.059, -0.03],
    vedtaket: [-0.073, -0.056, -0.028],
    'Alt-A': [-0.061, -0.047, -0.024],
    'Alt-B': [-0.059, -0.045, -0.023],
    konkurs: [-0.092, -0.07, -0.036],
    exit: [-0.175, -0.144, -0.092],
  };
  const epser = [2, 2.5, 3, 4];
  const tap = [
    [4.4, 3.5, 2.9, 2.2],
    [3.7, 3.0, 2.5, 1.9],
    [2.6, 2.1, 1.7, 1.3],
  ];
  const komp = [
    [8.7, 6.9, 5.8, 4.3],
    [7.8, 6.2, 5.2, 3.9],
    [5.8, 4.6, 3.8, 2.9],
  ];

  S0er.forEach((S0, k) => {
    it(`S₀ = ${S0}`, () => {
      const { T, A0 } = logitTyper(
        inn.map((x) => x * (1 - S0)),
        S0,
      );
      for (const [navn, rad] of Object.entries(aCS)) tre(Math.log(logitLikevekt(scen(T, navn)) / A0), rad[k]!);
      // s̄ etter B.2, per S₀.
      tre(sbarAv(inn, S0), [0.273, 0.251, 0.195][k]!);
      const sb = sbarAv(inn, S0);
      const vedtak = Math.log(logitLikevekt(scen(T, 'vedtaket')) / A0);
      const lnphi = Math.log(logitKompenserende(scen(T, 'vedtaket'), 1, A0));
      epser.forEach((eps, j) => {
        expect(Math.abs((M / (1 - S0)) * ((1 - sb) / eps) * -vedtak - tap[k]![j]!)).toBeLessThan(0.05 + 1e-9);
        expect(Math.abs(100 * lnphi * ((1 - sb) / eps) - komp[k]![j]!)).toBeLessThan(0.05 + 1e-9);
      });
    });
  });

  it('simulerFusjon: Coop + ICA uten tiltak', () => {
    const ledd: Ledd = {
      id: 'kjede',
      navn: 'Dagligvarekjeder',
      malegrunnlag: 'omsetning',
      konkurranseform: 'logit',
      aktorer: ['ng', 'coop', 'rema', 'ica', 'bunnpris'].map((id, i) => ({ id, navn: id, andel: inn[i]! })),
    };
    const valg = (S0: Parameterspenn) => ({
      form: 'logit' as const,
      parameter: { min: 2.5, max: 2.5, type: 'epsilon' as const },
      utenforandel: S0,
      markedsstorrelseMnok: 160_000,
    });
    S0er.forEach((S0, k) => {
      const p = simulerFusjon(ledd, ['coop', 'ica'], valg({ min: S0, max: S0 }), { id: 'coop', navn: 'Coop' }).punkter[0]!;
      tre(p.velferdPerKjop, aCS['uten tiltak']![k]!);
    });
    const r = simulerFusjon(ledd, ['coop', 'ica'], valg({ min: 0.02, max: 0.3, sentral: 0.1 }), { id: 'coop', navn: 'Coop' });
    expect(r.status).toBe('ok');
    // Referanse: logit_merger i skript/fusjonssimulering.py, ε = 2,5, S₀ = 0,10.
    expect(r.tap!.verdi.punkt! / 1000).toBeCloseTo(3.15548413, 5);
    expect(r.kompenserendeKostnadsreduksjon.verdi.punkt!).toBeCloseTo(6.462639, 4);
    expect(r.snittprisendring.verdi.punkt!).toBeCloseTo(2.067034, 4);
  });
});

describe('Egenskaper', () => {
  const rng = prng(19);
  const tilfeldig = (n: number): number[] => {
    const x = Array.from({ length: n }, () => rng() + 0.05);
    const s = x.reduce((a, b) => a + b, 0);
    return x.map((v) => v / s);
  };
  const former = [
    { form: 'cournot' as const, parameter: { min: 2, max: 4 } },
    { form: 'logit' as const, parameter: { min: 2, max: 4, type: 'epsilon' as const }, utenforandel: { min: 0.05, max: 0.3 } },
    { form: 'ces' as const, parameter: { min: 2, max: 6 }, utenforandel: { min: 0.05, max: 0.3 } },
  ];

  it('ingen fusjon (én aktør) gir null endring', () => {
    for (let k = 0; k < 20; k++) {
      const ledd = lagLedd(tilfeldig(2 + Math.floor(rng() * 6)));
      for (const v of former) {
        const r = simulerFusjon(ledd, ['a1'], { ...v, markedsstorrelseMnok: 1000, rutenett: 2 });
        expect(r.status).toBe('ok');
        expect(r.varsler.some((t) => t.includes('ingen fusjon'))).toBe(true);
        for (const p of r.punkter) {
          for (const q of p.prisendring) expect(Math.abs(q.prosent)).toBeLessThan(1e-8);
          expect(Math.abs(p.tapMnok!)).toBeLessThan(1e-7);
          expect(Math.abs(p.kompenserendeKostnadsreduksjon!)).toBeLessThan(1e-8);
          if (p.velferdPerKjop !== undefined) expect(Math.abs(p.velferdPerKjop)).toBeLessThan(1e-10);
          for (const a of p.andelerEtter) expect(a.andel).toBeCloseTo(ledd.aktorer.find((x) => x.id === a.aktor)!.andel, 9);
        }
        expect(r.deltaHHI.verdi.punkt).toBe(0);
      }
    }
  });

  it('større fusjonerte andeler gir større tap', () => {
    for (let k = 0; k < 30; k++) {
      const s = tilfeldig(3 + Math.floor(rng() * 5)).sort((a, b) => b - a);
      const ledd = lagLedd(s);
      const n = s.length;
      // a1 fusjonerer med en mindre (siste) eller større (nest største) partner.
      for (const v of former) {
        const valg = { ...v, markedsstorrelseMnok: 1000, rutenett: 3 };
        const liten = simulerFusjon(ledd, ['a1', `a${n}`], valg);
        const stor = simulerFusjon(ledd, ['a1', 'a2'], valg);
        expect(liten.status).toBe('ok');
        expect(stor.status).toBe('ok');
        liten.punkter.forEach((p, i) => {
          expect(stor.punkter[i]!.tapMnok!).toBeGreaterThanOrEqual(p.tapMnok! - 1e-9);
          expect(p.tapMnok!).toBeGreaterThan(0);
        });
        expect(stor.deltaHHI.verdi.punkt!).toBeGreaterThan(liten.deltaHHI.verdi.punkt!);
      }
    }
  });

  it('andelene etter summerer til 1, og rivalene taper ikke på prisen', () => {
    for (let k = 0; k < 20; k++) {
      const ledd = lagLedd(tilfeldig(3 + Math.floor(rng() * 4)));
      for (const v of former) {
        const r = simulerFusjon(ledd, ['a1', 'a2'], { ...v, rutenett: 2 });
        for (const p of r.punkter) {
          expect(p.andelerEtter.reduce((a, b) => a + b.andel, 0)).toBeCloseTo(1, 9);
          for (const q of p.prisendring) expect(q.prosent).toBeGreaterThanOrEqual(-1e-9);
        }
      }
    }
  });
});

describe('Inndata og varsler', () => {
  it('logit med α gir feil (prisnivået mangler)', () => {
    const r = simulerFusjon(B4, ['a3', 'a4'], { form: 'logit', parameter: { min: 0.1, max: 0.2 }, utenforandel: { min: 0.1, max: 0.1 } });
    expect(r.status).toBe('feil');
    expect(r.feil).toContain('epsilon');
    expect(r.punkter).toEqual([]);
    expect(r.deltaHHI.verdi.punkt).toBeCloseTo(0.04, 12);
  });

  it('logit og CES uten S₀ gir feil; ukjent aktør gir feil', () => {
    expect(simulerFusjon(B4, ['a3', 'a4'], { form: 'ces', parameter: { min: 3, max: 3 } }).status).toBe('feil');
    expect(simulerFusjon(B4, ['a3', 'x'], { form: 'cournot', parameter: { min: 2, max: 2 } }).feil).toContain('Ukjent aktør');
  });

  it('uten markedsstørrelse: ingen kronetall', () => {
    const r = simulerFusjon(B4, ['a3', 'a4'], { form: 'cournot', parameter: { min: 2, max: 3 } });
    expect(r.tap).toBeUndefined();
    expect(r.punkter.every((p) => p.tapMnok === undefined)).toBe(true);
    expect(r.varsler.some((v) => v.includes('Markedsstørrelse'))).toBe(true);
  });

  it('dekningsgrad under 1: varsel og observerte andeler skalert til summen 1', () => {
    const ufull = lagLedd([0.32, 0.24, 0.16, 0.08], { dekningsgrad: 0.8 });
    const r = simulerFusjon(ufull, ['a3', 'a4'], { form: 'cournot', parameter: { min: 2, max: 2 }, markedsstorrelseMnok: 1000 });
    expect(r.status).toBe('ok');
    expect(r.varsler.some((v) => v.includes('Dekningsgraden'))).toBe(true);
    tre(r.tap?.verdi.punkt, 19.608);
    // ΔHHI er på de observerte andelene.
    expect(r.deltaHHI.verdi.punkt).toBeCloseTo(2 * 0.16 * 0.08, 12);
  });

  it('CES med ε regnes om til σ = (ε − s̄)/(1 − s̄)', () => {
    const sb = sbarAv(s4, 0.1);
    const eps = 3 * (1 - sb) + sb; // gir σ = 3
    const r = simulerFusjon(B4, ['a3', 'a4'], {
      form: 'ces',
      parameter: { min: eps, max: eps, type: 'epsilon' },
      utenforandel: { min: 0.1, max: 0.1 },
      markedsstorrelseMnok: 1000,
    });
    tre(r.tap?.verdi.punkt, 17.476);
  });

  it('resultatet er rene data', () => {
    const r = simulerFusjon(B4, ['a3', 'a4'], { form: 'ces', parameter: { min: 2, max: 6 }, utenforandel: { min: 0.05, max: 0.2 } });
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  });
});
