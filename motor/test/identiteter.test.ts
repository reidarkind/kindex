/**
 * De maskinbeviste identitetene i regnemotoren pkt. 12, som enhetstester og som egenskapstester
 * på tilfeldige kjeder (seedet, så de er reproduserbare).
 */
import { describe, expect, it } from 'vitest';
import {
  analyser,
  binaerEntropi,
  entropi,
  eksklusivavtale,
  hhi,
  kryssforhold,
  logsumDekomponering,
  markupFunksjon,
  sammenlign,
  snittMarkup,
  strukturellKobling,
  type Form,
} from '../src/index.js';
import { lagKjede, p, prng, tilfeldigeAndeler, tilfeldigKjede } from './hjelp.js';

const N = 300;

describe('Åpen tilgang: K = Σ H_t og sti-HHI = Π HHI_t (entropy_prod, path_hhi_mul)', () => {
  it('på tilfeldige kjeder', () => {
    const rnd = prng(1);
    for (let k = 0; k < N; k++) {
      const T = 2 + Math.floor(rnd() * 3);
      const andeler = Array.from({ length: T }, () => tilfeldigeAndeler(rnd, 1 + Math.floor(rnd() * 6)));
      const a = analyser(lagKjede(andeler.map((s) => ({ andeler: s }))));
      expect(a.status).toBe('ok');
      expect(p(a.kjedemal.K)).toBeCloseTo(andeler.reduce((s, x) => s + entropi(x), 0), 10);
      expect(p(a.kjedemal.stiHHI)).toBeCloseTo(andeler.reduce((s, x) => s * hhi(x), 1), 12);
      for (const l of a.ledd.slice(0, -1)) expect(p(l.I)).toBeCloseTo(0, 10);
    }
  });
});

describe('Kjederegelen og bindingen (chain_rule, mutual_info_nonneg, hhi_ge_exp_neg_entropy)', () => {
  it('K = Σ h_t, h_t = H_t − I_t, I_t ≥ 0, HHI ≥ e^(−H), kundemøtt HHI ≥ e^(−h_t), sti-HHI ≤ HHI_t', () => {
    const rnd = prng(2);
    let testet = 0;
    for (let k = 0; k < N; k++) {
      const kjede = tilfeldigKjede(rnd, { hemmet: k % 3 === 0, heltall: k % 2 === 0 });
      const a = analyser(kjede, { medKobling: true });
      expect(a.status, JSON.stringify(a.feil)).toBe('ok');
      testet++;
      const T = a.ledd.length;
      const sumh = a.ledd.reduce((s, l) => s + p(l.h), 0);
      expect(p(a.kjedemal.K)).toBeCloseTo(sumh, 12);
      // K også direkte som entropi over veiene (Markov-kjeden).
      let veier: [number, number][] = kjede.ledd[0]!.aktorer.map((x, i) => [x.andel, i]);
      for (let t = 0; t < T - 1; t++) {
        const P = a.leddpar[t]!.kobling!.P;
        const r = kjede.ledd[t]!.aktorer.map((x) => x.andel);
        const ny: [number, number][] = [];
        for (const [pw, i] of veier) P[i]!.forEach((x, j) => x > 0 && ny.push([(pw * x) / r[i]!, j]));
        veier = ny;
      }
      expect(p(a.kjedemal.K)).toBeCloseTo(entropi(veier.map((v) => v[0])), 9);
      for (let t = 0; t < T; t++) {
        const l = a.ledd[t]!;
        expect(p(l.HHI)).toBeGreaterThanOrEqual(Math.exp(-p(l.H)) - 1e-12);
        expect(p(l.hhiKunde)).toBeGreaterThanOrEqual(p(l.eMinusH) - 1e-12);
        expect(p(a.kjedemal.stiHHI)).toBeLessThanOrEqual(p(l.HHI) + 1e-12);
        if (t < T - 1) {
          expect(p(l.I)).toBeGreaterThanOrEqual(0);
          expect(p(l.h)).toBeCloseTo(p(l.H) - p(l.I), 12);
          // g_t = H_{t+1} − I_t
          expect(p(a.leddpar[t]!.g)).toBeCloseTo(p(a.ledd[t + 1]!.H) - p(l.I), 12);
        }
      }
      // Kjedegrensene i rekkefølge (sats 7 og 8).
      const c = a.kjedemal.cournot!;
      expect(p(c.sumLerner)).toBeGreaterThanOrEqual(p(c.entropigrense) - 1e-12);
      expect(p(c.entropigrense)).toBeGreaterThanOrEqual(p(c.kGrense) - 1e-12);
      // Strukturelt K er størst (del 7.4).
      expect(p(a.nivaer.strukturelt)).toBeGreaterThanOrEqual(p(a.kjedemal.K) - 1e-10);
      expect(p(a.kjedemal.K)).toBeLessThanOrEqual(p(a.kjedemal.sumH) + 1e-12);
    }
    expect(testet).toBe(N);
  });
});

describe('Strukturell kobling: produktform, marginaler, kryssforhold (A2, A3, A9)', () => {
  it('P = u·B·v med riktige summer, og kryssforholdene i P er de i B', () => {
    const rnd = prng(3);
    for (let k = 0; k < N; k++) {
      const n = 2 + Math.floor(rnd() * 4);
      const m = 2 + Math.floor(rnd() * 4);
      const r = tilfeldigeAndeler(rnd, n);
      const c = tilfeldigeAndeler(rnd, m);
      const A = Float64Array.from({ length: n * m }, () => 0.05 + rnd());
      const res = strukturellKobling(r, c, A);
      expect(res.status).toBe('ok');
      if (res.status !== 'ok') continue;
      for (let i = 0; i < n; i++) expect(res.P.slice(i * m, (i + 1) * m).reduce((s, x) => s + x, 0)).toBeCloseTo(r[i]!, 9);
      expect(kryssforhold(res.P, m, 0, 0, 1, 1)).toBeCloseTo(kryssforhold(A, m, 0, 0, 1, 1), 8);
    }
  });

  it('maks-entropi: ingen tillatt perturbasjon øker entropien (A2)', () => {
    const rnd = prng(4);
    for (let k = 0; k < 100; k++) {
      const kjede = tilfeldigKjede(rnd, { T: 2, nMaks: 4 });
      const a = analyser(kjede);
      const P = a.leddpar[0]!.kobling!.P;
      const H0 = entropi(P.flat());
      // Perturber langs en 2×2-syklus på lenker med positiv masse.
      const n = P.length;
      const m = P[0]!.length;
      for (let f = 0; f < 20; f++) {
        const i = Math.floor(rnd() * n), l = Math.floor(rnd() * n), j = Math.floor(rnd() * m), q = Math.floor(rnd() * m);
        if (i === l || j === q) continue;
        if (!(P[i]![j]! > 0 && P[l]![q]! > 0 && P[i]![q]! > 0 && P[l]![j]! > 0)) continue;
        const d = 1e-4 * Math.min(P[i]![j]!, P[l]![q]!, P[i]![q]!, P[l]![j]!) * (rnd() < 0.5 ? -1 : 1);
        const Q = P.map((rad) => rad.slice());
        Q[i]![j]! += d;
        Q[l]![q]! += d;
        Q[i]![q]! -= d;
        Q[l]![j]! -= d;
        expect(entropi(Q.flat())).toBeLessThanOrEqual(H0 + 1e-15);
      }
    }
  });
});

describe('Markup (sats 5): M ≥ m(HHI) ≥ m(e^(−H)) for alle tre former', () => {
  it('på tilfeldige andeler og parametre', () => {
    const rnd = prng(5);
    for (let k = 0; k < 2000; k++) {
      const s = tilfeldigeAndeler(rnd, 1 + Math.floor(rnd() * 8));
      const H = entropi(s);
      const HHI = hhi(s);
      for (const form of ['cournot', 'logit', 'ces'] as Form[]) {
        const par = form === 'ces' ? 1.1 + 10 * rnd() : 0.5 + 5 * rnd();
        const m = markupFunksjon(form, par, form === 'logit' ? 0.5 * rnd() : 0);
        expect(snittMarkup(s, m)).toBeGreaterThanOrEqual(m(HHI) - 1e-12);
        expect(m(HHI)).toBeGreaterThanOrEqual(m(Math.exp(-H)) - 1e-12);
      }
    }
  });
  it('tallene i skriptet: (0,5; 0,3; 0,2) og 72 % + ti à 2,8 %', () => {
    const s1 = [0.5, 0.3, 0.2];
    const logit = markupFunksjon('logit', 1);
    expect(snittMarkup(s1, logit)).toBeCloseTo(1.679, 3);
    expect(logit(hhi(s1))).toBeCloseTo(1.613, 3);
    expect(logit(Math.exp(-entropi(s1)))).toBeCloseTo(1.556, 3);
    const ces = markupFunksjon('ces', 4);
    expect(snittMarkup(s1, ces)).toBeCloseTo(0.356, 3);
    const s2 = [0.72, ...new Array<number>(10).fill(0.028)];
    expect(snittMarkup(s2, logit)).toBeCloseTo(2.859, 3);
    expect(logit(hhi(s2))).toBeCloseTo(2.111, 3);
    expect(logit(Math.exp(-entropi(s2)))).toBeCloseTo(1.409, 3);
    expect(snittMarkup(s2, ces)).toBeCloseTo(0.463, 3);
    expect(ces(hhi(s2))).toBeCloseTo(0.413, 3);
    expect(ces(Math.exp(-entropi(s2)))).toBeCloseTo(0.32, 3);
  });
});

describe('Logit over veier (sats 9 og 10)', () => {
  it('log-summen = E[δ] + H/α (logsum_decomposition)', () => {
    const rnd = prng(6);
    for (let k = 0; k < 500; k++) {
      const delta = Array.from({ length: 1 + Math.floor(rnd() * 20) }, () => 10 * rnd() - 5);
      const alfa = 0.1 + 3 * rnd();
      const d = logsumDekomponering(delta, alfa);
      expect(d.logsum).toBeCloseTo(d.forventning + d.entropiledd, 10);
    }
  });
  it('lukking: Z etter = (1 − q)·Z før (closure_formula)', () => {
    const rnd = prng(7);
    for (let k = 0; k < 500; k++) {
      const delta = Array.from({ length: 2 + Math.floor(rnd() * 20) }, () => 4 * rnd() - 2);
      const alfa = 0.1 + 3 * rnd();
      const Z = delta.reduce((s, d) => s + Math.exp(alfa * d), 0);
      const stengt = delta.map(() => rnd() < 0.3);
      const q = delta.reduce((s, d, i) => s + (stengt[i] ? Math.exp(alfa * d) / Z : 0), 0);
      const Z2 = delta.reduce((s, d, i) => s + (stengt[i] ? 0 : Math.exp(alfa * d)), 0);
      expect(Z2).toBeCloseTo((1 - q) * Z, 10);
    }
  });
});

describe('Lukking fra åpen tilgang (sats 11): ΔK ≥ −ln(1 − q) (kl_ge_neg_log_mass)', () => {
  it('på tilfeldige lukkinger', () => {
    const rnd = prng(8);
    let n = 0;
    for (let k = 0; k < N; k++) {
      const kjede = tilfeldigKjede(rnd);
      const apen = structuredClone(kjede);
      apen.leddpar.forEach((p) => (p.tilgang = []));
      const s = sammenlign(apen, kjede);
      if (s.status !== 'ok' || !s.lukking) continue;
      n++;
      expect(-p(s.deltaK)).toBeGreaterThanOrEqual(-Math.log(1 - p(s.lukking.q)) - 1e-9);
      expect(s.lukking.kGulv).not.toBeNull();
    }
    expect(n).toBeGreaterThan(N / 2);
  });
});

describe('Lukkingspotensial (sats 16): I_t ≤ Λ(s) når én aktør stenger (closure_potential_maxent)', () => {
  it('på tilfeldige lukkinger fra én aktør', () => {
    const rnd = prng(9);
    let n = 0;
    for (let k = 0; k < N; k++) {
      const r = tilfeldigeAndeler(rnd, 2 + Math.floor(rnd() * 4));
      const c = tilfeldigeAndeler(rnd, 2 + Math.floor(rnd() * 4));
      const i = Math.floor(rnd() * r.length);
      const tilgang = c.map((_, j): [number, number, number] | null => (rnd() < 0.6 ? [i, j, 0] : null)).filter((x): x is [number, number, number] => !!x);
      if (tilgang.length === c.length) tilgang.pop();
      const a = analyser(lagKjede([{ andeler: r }, { andeler: c }], [tilgang]));
      if (a.status !== 'ok') continue; // aktøren kan ikke få plass
      n++;
      const lam = binaerEntropi(r[i]!);
      expect(p(a.ledd[0]!.I)).toBeLessThanOrEqual(lam + 1e-10);
      // Når bare én aktør binder, er utnyttelsesgraden I_t/Λ(s).
      expect(p(a.ledd[0]!.aktorer[i]!.utnyttelseNed)).toBeCloseTo(p(a.ledd[0]!.I) / lam, 8);
    }
    expect(n).toBeGreaterThan(N / 2);
  });

  it('6.5: største kjede binder bakerier til eksklusiv leveranse, I ≤ Λ(0,435) = 0,685', () => {
    const bakerier = new Array<number>(100).fill(0.01);
    const kjeder = [0.435, 0.292, 0.239, 0.034];
    const base = lagKjede([{ andeler: bakerier }, { andeler: kjeder }]);
    const apen = analyser(base);
    expect(p(apen.kjedemal.K)).toBeCloseTo(Math.log(100) + entropi(kjeder), 10);
    expect(Math.abs(p(apen.kjedemal.K) - 5.78)).toBeLessThan(0.01);
    const bundne = Array.from({ length: 43 }, (_, i) => `L0-${i}`);
    const etter = eksklusivavtale(base, 0, { selgere: bundne, kjopere: 'L1-0', krav: 'kjoperkrav' });
    const a = analyser(etter);
    expect(a.status).toBe('ok');
    expect(p(a.ledd[0]!.I)).toBeLessThanOrEqual(binaerEntropi(0.435) + 1e-12);
    expect(p(a.ledd[0]!.I)).toBeGreaterThan(0.6);
    // De bundne bakeriene har én kunde: kjøper-HHI 1.
    expect(p(a.leddpar[0]!.perLeverandor[0]!.hhi)).toBeCloseTo(1, 8);
    expect(binaerEntropi(0.435)).toBeCloseTo(0.685, 3);
    expect(binaerEntropi(0.5)).toBeCloseTo(0.693, 3);
  });
});
