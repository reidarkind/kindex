/**
 * Sammenligning med Python-referansen: test/fasit/fasit.json er laget av test/fasit/lag_fasit.py
 * med numpy og scipy (døde lenker med lineær optimering, Sinkhorn på B). Lag den på nytt med
 *   uv run --with numpy --with scipy python motor/test/fasit/lag_fasit.py
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { analyser } from '../src/index.js';
import { lagKjede, p } from './hjelp.js';

interface Tilfelle {
  r: number[];
  c: number[];
  A: number[][];
  dode: [number, number][];
  P: number[][];
  h: number;
  I: number;
  g: number;
  hhiKunde: number;
  hhiKjoper: number;
}
const fasit: { tilfeller: Tilfelle[] } = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fasit', 'fasit.json'), 'utf8'),
);

describe('Mot Python-referansen (numpy/scipy)', () => {
  fasit.tilfeller.forEach((f, k) =>
    it(`tilfelle ${k} (${f.r.length}×${f.c.length}${f.A.flat().some((x) => x > 0 && x < 1) ? ', hemmet' : ''})`, () => {
      const tilgang = f.A.flatMap((rad, i) => rad.map((v, j): [number, number, number] | null => (v < 1 ? [i, j, v] : null))).filter(
        (x): x is [number, number, number] => x !== null,
      );
      const a = analyser(lagKjede([{ andeler: f.r }, { andeler: f.c }], [tilgang]));
      expect(a.status, JSON.stringify(a.feil)).toBe('ok');
      const lp = a.leddpar[0]!;
      const dode = lp.dodeLenker.map((d) => [Number(d.fra.split('-')[1]), Number(d.til.split('-')[1])]).sort();
      expect(dode).toEqual([...f.dode].sort());
      f.P.forEach((rad, i) => rad.forEach((x, j) => expect(Math.abs(lp.kobling!.P[i]![j]! - x)).toBeLessThan(1e-8)));
      expect(p(a.ledd[0]!.h)).toBeCloseTo(f.h, 8);
      expect(p(a.ledd[0]!.I)).toBeCloseTo(f.I, 8);
      expect(p(lp.g)).toBeCloseTo(f.g, 8);
      expect(p(lp.hhiKunde)).toBeCloseTo(f.hhiKunde, 8);
      expect(p(lp.hhiKjoper)).toBeCloseTo(f.hhiKjoper, 8);
    }),
  );
});
