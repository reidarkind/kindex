/**
 * Grossisttilgang for uavhengige butikker (lib/grossisttilgang.ts): scenariene A–C på
 * dagligvarekjeden 2025, regnet med motoren.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Kjede } from '@kindex/motor';
import { beregn, lagretMarked, medUavhengige, STANDARDVALG, UAVHENGIGE } from '../lib/grossisttilgang';
import { byggScenario } from '../lib/scenario';
import { nb } from '../i18n/nb';

const katalog = JSON.parse(readFileSync(resolve(process.cwd(), 'public/katalog/dagligvare/2025.json'), 'utf8')) as Kjede;
const b = beregn(katalog, STANDARDVALG, 'nb');
const sc = (id: 'A' | 'B' | 'C') => b.scenarier.find((s) => s.id === id)!;
const uavh = (id: 'A' | 'B' | 'C') => sc(id).kunder.find((k) => k.id === UAVHENGIGE)!;

describe('grossisttilgang', () => {
  it('endrer ikke katalogfilen, og grossistleddet er «ukjent» der', () => {
    expect(katalog.ledd[1]!.konkurranseform).toBe('ukjent');
    expect(katalog.ledd[2]!.aktorer.some((a) => a.id === UAVHENGIGE)).toBe(false);
  });

  it('A: K endrer seg nesten ikke mot katalogkjeden, og de uavhengige har HHI 1', () => {
    const dK = sc('A').K.punkt! - b.katalogK.punkt!;
    expect(Math.abs(dK)).toBeLessThan(0.02);
    expect(Math.abs(dK) / b.katalogK.punkt!).toBeLessThan(0.005);
    expect(uavh('A').hhi.punkt).toBeCloseTo(1, 9);
    // Remas lenke til de uavhengige er åpen, men død (mettet silo); Coops er stengt.
    const dode = sc('A').analyse.leddpar[1]!.dodeLenker.map((d) => `${d.fra}>${d.til}`);
    expect(dode).toContain('rema-distribusjon>uavhengige');
    expect(sc('A').kjede.leddpar[1]!.tilgang.some((t) => t.fra === 'coop-grossist' && t.til === UAVHENGIGE && t.verdi === 0)).toBe(true);
  });

  it('de uavhengiges kundemøtte HHI: C < B < A', () => {
    expect(uavh('C').hhi.punkt!).toBeLessThan(uavh('B').hhi.punkt!);
    expect(uavh('B').hhi.punkt!).toBeLessThan(uavh('A').hhi.punkt!);
  });

  it('i C går importandelen av de uavhengiges innkjøp via import, stengt mot kjedene', () => {
    const g = sc('C').kjede.ledd[1]!;
    const imp = g.aktorer.find((a) => a.id.startsWith('import'))!;
    expect(imp.andel).toBeCloseTo(STANDARDVALG.andel * STANDARDVALG.importandel, 12);
    for (const c of ['ng', 'coop', 'rema', 'bunnpris'])
      expect(sc('C').kjede.leddpar[1]!.tilgang.some((t) => t.fra === imp.id && t.til === c && t.verdi === 0)).toBe(true);
  });

  it('markup-gulvet for de uavhengige i A er monopolgulvet for gitt ε', () => {
    const eps = b.epsilon;
    expect(eps).toMatchObject({ min: 2, max: 4, sentral: 2.5 });
    // Cournot: Lerner = HHI_j/ε, og HHI_j = 1 gir 1/ε.
    expect(uavh('A').cournot.punkt).toBeCloseTo(1 / eps.sentral!, 9);
    expect(uavh('A').cournot.lav).toBeCloseTo(1 / eps.max, 9);
    expect(uavh('A').cournot.hoy).toBeCloseTo(1 / eps.min, 9);
    const lik = (x: { lav: number | null; hoy: number | null; punkt?: number }, y: typeof x) => {
      expect(x.lav!).toBeCloseTo(y.lav!, 9);
      expect(x.hoy!).toBeCloseTo(y.hoy!, 9);
      expect(x.punkt!).toBeCloseTo(y.punkt!, 9);
    };
    lik(uavh('A').cournot, b.monopol.cournot);
    // Logit, kalibrert per kunde med samme ε: monopolgulvet er også 1/ε.
    expect(uavh('A').logit.punkt).toBeCloseTo(1 / eps.sentral!, 9);
    expect(uavh('A').logit.lav).toBeCloseTo(1 / eps.max, 9);
    expect(uavh('A').logit.hoy).toBeCloseTo(1 / eps.min, 9);
    lik(uavh('A').logit, b.monopol.logit);
    // Åpen tilgang senker gulvet for de uavhengige under begge formene: C < B < A.
    for (const f of ['cournot', 'logit'] as const) {
      expect(uavh('C')[f].punkt!).toBeLessThan(uavh('B')[f].punkt!);
      expect(uavh('B')[f].punkt!).toBeLessThan(uavh('A')[f].punkt!);
    }
    // Med flere leverandører skiller formene seg.
    expect(Math.abs(uavh('B').logit.punkt! - uavh('B').cournot.punkt!)).toBeGreaterThan(0.01);
  });

  it('Cournot-gulvene per kunde veid med kjøpsvolum gir leddets gulv fra analysen', () => {
    for (const s of b.scenarier) {
      const L = s.analyse.ledd[1]!;
      const leddet = L.markup.find((m) => m.form === 'cournot')!.grenseHHI.verdi.punkt!;
      const kunder = s.analyse.leddpar[1]!.perKunde;
      const veid = kunder.reduce((sum, k) => sum + k.andel * s.kunder.find((x) => x.id === k.id)!.cournot.punkt!, 0);
      expect(veid).toBeCloseTo(leddet, 9);
    }
  });

  it('det lagrede markedet har scenariene A–C som steg som kan bygges på nytt', () => {
    let n = 0;
    const m = lagretMarked(katalog, STANDARDVALG, 'nb', nb, () => `id-${n++}`);
    expect(m.scenarier.map((s) => s.navn)).toEqual([nb.grossist.kolonne.A, nb.grossist.kolonne.B, nb.grossist.kolonne.C]);
    expect(m.kjede.ledd[1]!.konkurranseform).toBe('cournot');
    expect(m.kjede.ledd).toEqual(medUavhengige(katalog, STANDARDVALG.andel, 'nb').ledd);
    for (const s of m.scenarier) {
      const r = byggScenario(m.kjede, s.steg!, 'nb');
      expect('kjede' in r && r.kjede).toEqual(s.kjede);
      expect(s.endringer).toHaveLength(s.steg!.length);
    }
  });
});
