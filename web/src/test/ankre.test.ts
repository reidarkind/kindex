import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FORKLARINGER, FORKLARINGER_EN, RISIKO_ANKER } from '@kindex/motor/forklaringer';
import { alleAnkre } from '../sider/Metode';
import { overskriftAnker, satsAnker } from '../lib/metodeAnker';

const les = (f: string) => readFileSync(resolve(process.cwd(), '../docs/teori', f), 'utf-8');

describe('ankre på metodesiden', () => {
  it('følger det språkuavhengige skjemaet', () => {
    expect(overskriftAnker('7. Tilgangskanalen')).toBe('del-7');
    expect(overskriftAnker('7.4 Noe')).toBe('del-7-4');
    expect(overskriftAnker('Tillegg A: Bevis')).toBe('tillegg-a');
    expect(overskriftAnker('Appendix A: Proofs')).toBe('tillegg-a');
    expect(overskriftAnker('A.2 Lemma')).toBe('tillegg-a-2');
    expect(satsAnker('Sats 12 (x)')).toBe('sats-12');
    expect(satsAnker('Proposition A8')).toBe('sats-a8');
  });

  for (const [fil, tabell] of [
    ['grunnlagsartikkel.md', FORKLARINGER],
    ['foundation-paper.en.md', FORKLARINGER_EN],
  ] as const) {
    it(`hver forklaring peker på et anker som finnes i ${fil}`, () => {
      const ankre = alleAnkre(les(fil));
      const mangler = Object.entries(tabell)
        .filter(([, f]) => !ankre.has(f.anker))
        .map(([id, f]) => `${id} → ${f.anker}`);
      expect(mangler).toEqual([]);
      expect(ankre.has(RISIKO_ANKER)).toBe(true);
    });
  }
});
