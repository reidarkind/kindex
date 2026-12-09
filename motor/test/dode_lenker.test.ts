/**
 * Døde lenker (regnemotoren pkt. 2; sats A8). Maks-flyt-kriteriet sammenlignes med et
 * uttømmende søk etter mettede delmengder, som i skript/dode_lenker_test.py.
 */
import { describe, expect, it } from 'vitest';
import { analyser, finnDodeLenker, kontrollerA8, maksFlyt, strukturellKobling } from '../src/index.js';
import { lagKjede, prng } from './hjelp.js';

/** Finnes en mettet delmengde (R, C) med i ∉ R, j ∈ C, R bare til C og like summer? */
function snittFinnes(A: number[][], r: number[], c: number[], i: number, j: number): boolean {
  const n = r.length;
  const m = c.length;
  for (let R = 0; R < 1 << n; R++) {
    if (R & (1 << i)) continue;
    for (let C = 1; C < 1 << m; C++) {
      if (!(C & (1 << j))) continue;
      let ok = true;
      for (let k = 0; k < n && ok; k++) if (R & (1 << k)) for (let l = 0; l < m; l++) if (A[k]![l] && !(C & (1 << l))) ok = false;
      if (!ok) continue;
      let sR = 0;
      let sC = 0;
      for (let k = 0; k < n; k++) if (R & (1 << k)) sR += r[k]!;
      for (let l = 0; l < m; l++) if (C & (1 << l)) sC += c[l]!;
      if (Math.abs(sR - sC) < 1e-9) return true;
    }
  }
  return false;
}

describe('Døde lenker', () => {
  it('eksempelet i tillegg A.2: to à 50 %, aktør 2 kan bare levere til kunde 2', () => {
    const a = analyser(lagKjede([{ andeler: [0.5, 0.5] }, { andeler: [0.5, 0.5] }], [[[1, 0, 0]]]));
    expect(a.status).toBe('ok');
    const d = a.leddpar[0]!.dodeLenker;
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ fra: 'L0-0', til: 'L1-1', R: ['L0-1'], C: ['L1-1'], kontrollert: true });
    expect(a.leddpar[0]!.kobling!.P).toEqual([
      [0.5, 0],
      [0, 0.5],
    ]);
  });

  it('maks-flyt-kriteriet finner nøyaktig de lenkene som har en mettet delmengde (som dode_lenker_test.py)', () => {
    const rnd = prng(7);
    let testet = 0;
    let dode = 0;
    for (let k = 0; k < 3000; k++) {
      const n = 2 + Math.floor(rnd() * 3);
      const m = 2 + Math.floor(rnd() * 3);
      const A = Array.from({ length: n }, () => Array.from({ length: m }, () => (rnd() < 0.6 ? 1 : 0)));
      const Q = A.map((rad) => rad.map((x) => (x && rnd() < 0.7 ? 1 + Math.floor(rnd() * 3) : 0)));
      const tot = Q.flat().reduce((a, b) => a + b, 0);
      if (tot === 0) continue;
      const r = Q.map((rad) => rad.reduce((a, b) => a + b, 0) / tot);
      const c = Array.from({ length: m }, (_, j) => Q.reduce((s, rad) => s + rad[j]!, 0) / tot);
      const apen = Uint8Array.from(A.flat());
      const fl = maksFlyt(r, c, apen);
      expect(fl.tillatt).toBe(true);
      const funnet = finnDodeLenker(r, c, apen, fl.flyt);
      const sett = new Set(funnet.map((d) => d.i * m + d.j));
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          if (!A[i]![j] || r[i] === 0 || c[j] === 0) continue;
          testet++;
          const erDod = sett.has(i * m + j);
          dode += erDod ? 1 : 0;
          expect(erDod).toBe(snittFinnes(A, r, c, i, j));
        }
      for (const d of funnet) expect(kontrollerA8(r, c, apen, d.i, d.j, d.begrunnelse)).toBe(true);
    }
    expect(testet).toBeGreaterThan(10000);
    expect(dode).toBeGreaterThan(300);
  });

  it('ingen tillatt kobling: feil med Hall-begrunnelse, aldri tall', () => {
    // Aktør 1 (60 %) kan bare levere til kunde 1 (50 %).
    const a = analyser(lagKjede([{ andeler: [0.6, 0.4] }, { andeler: [0.5, 0.5] }], [[[0, 1, 0]]]));
    expect(a.status).toBe('feil');
    expect(a.feil[0]!.kode).toBe('ingen_tillatt_kobling');
    expect(a.kjedemal.K).toBeNull();
    expect(a.ledd[0]!.h).toBeNull();
    const res = strukturellKobling([0.6, 0.4], [0.5, 0.5], [1, 0, 1, 1]);
    expect(res.status).toBe('feil');
    if (res.status === 'feil') expect(res.mangel).toMatchObject({ selgere: [0], kjopere: [0] });
  });

  it('A9-kontrollen avviser et ukonvergert svar', () => {
    // For få iterasjoner med en sterkt hemmet matrise: feil-status, ikke tall.
    const res = strukturellKobling([0.7, 0.3], [0.3, 0.7], [1, 1e-6, 1e-6, 1], { maksIterasjoner: 2 });
    expect(res.status).toBe('feil');
    if (res.status === 'feil') expect(res.kode).toBe('ikke_konvergert');
  });
});
