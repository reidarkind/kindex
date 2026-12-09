/** Ytelse: 5 ledd med 200 aktører hver, med bindinger og døde lenker. */
import { describe, expect, it } from 'vitest';
import { analyser, eksklusivavtale, sammenlign } from '../src/index.js';
import { lagKjede, prng, tilfeldigeAndeler } from './hjelp.js';

describe('Ytelse', () => {
  it('5 ledd × 200 aktører med lukkinger analyseres raskt', () => {
    const rnd = prng(99);
    const ledd = Array.from({ length: 5 }, () => ({ andeler: tilfeldigeAndeler(rnd, 200) }));
    // Hemmede lenker og spredte stengte lenker.
    const tilgang = Array.from({ length: 4 }, () =>
      Array.from({ length: 600 }, (): [number, number, number] => [Math.floor(rnd() * 200), Math.floor(rnd() * 200), rnd() < 0.5 ? 0 : 0.5]),
    );
    const k = lagKjede(ledd, tilgang);
    const t0 = performance.now();
    const a = analyser(k);
    const ms = performance.now() - t0;
    expect(a.status, JSON.stringify(a.feil)).toBe('ok');
    expect(ms).toBeLessThan(3000);
    const t1 = performance.now();
    const s = sammenlign(k, eksklusivavtale(k, 1, { selgere: 'L1-0', kjopere: ['L2-0', 'L2-1'], krav: 'kjoperkrav' }), { medKobling: false });
    expect(s.feil).toEqual([]);
    expect(s.status).toBe('ok');
    expect(performance.now() - t1).toBeLessThan(6000);
    console.log(`analyse ${ms.toFixed(0)} ms, sammenligning ${(performance.now() - t1).toFixed(0)} ms`);
  });
});
