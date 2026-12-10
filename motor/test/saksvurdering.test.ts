/** Scenariostegene salg og oppsplitting, og Kindex-regelen for saker (vurderSak). */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  analyser,
  FORKLARINGER,
  FORKLARINGER_EN,
  forklaring,
  ettertidHvis,
  kindexIEttertid,
  myndighetenIEttertid,
  oppsplitting,
  sakensTerskelsett,
  salg,
  sammenlign,
  Scenariofeil,
  utforScenario,
  utforSteg,
  vertikalIntegrasjon,
  vurderSak,
  vurderEtterTerskelsett,
  vurderScenarioEtterTerskelsett,
  sone,
  soneNavn,
  TERSKELSETT,
  type Kjede,
  type Terskelsett,
  type Sak,
  type Utfall,
  type Utvikling,
} from '../src/index.js';
import { lagKjede, p, regneeksempel } from './hjelp.js';

const LOGIT = { min: 2, max: 4, sentral: 2.5, type: 'epsilon' as const };
const S0 = { min: 0.02, max: 0.3, sentral: 0.1 };

/** En sak med ett logit-ledd og en fusjon av a og b. */
function fusjonssak(andeler: number[], ekstra: Partial<Sak> = {}): Sak {
  const kjede = lagKjede([{ andeler, form: 'logit', parameter: LOGIT, ekstra: { utenforandel: S0 } }]);
  return {
    id: 'test',
    tittel: { nb: 'Test', en: 'Test' },
    myndighet: 'konkurransetilsynet',
    aar: 2015,
    land: 'NO',
    sakstype: 'horisontal_fusjon',
    utfall: 'godkjent',
    marked: { nb: 'm' },
    sammendrag: { nb: 's' },
    vurdering: { nb: 'v' },
    kjede,
    scenarier: [{ id: 'meldt', navn: { nb: 'Meldt' }, steg: [{ type: 'horisontal_fusjon', ledd: 'ledd0', aktorer: ['L0-0', 'L0-1'], ny: 'L0-0' }] }],
    kilder: [],
    ...ekstra,
  };
}

describe('salg', () => {
  it('flytter en del av andelen til en eksisterende aktør; resten er uendret', () => {
    const k = regneeksempel();
    const s = salg(k, 'ledd1', 'L1-0', 'L1-3', 0.1);
    expect(s.ledd[1]!.aktorer.map((a) => a.andel)).toEqual([0.30000000000000004, 0.3, 0.2, 0.2]);
    expect(k.ledd[1]!.aktorer[0]!.andel).toBe(0.4);
    expect(s.scenario).toEqual([{ type: 'salg', ledd: 'ledd1', selger: 'L1-0', kjoper: 'L1-3', andel: 0.1 }]);
    const c = sammenlign(k, s);
    // ΔHHI = (0,3² + 0,2²) − (0,4² + 0,1²) = −0,04
    expect(p(c.ledd[1]!.deltaHHI)).toBeCloseTo(-0.04, 12);
  });
  it('oppretter en ny kjøper med åpne lenker og navn', () => {
    const k = regneeksempel([[0, 0, 0]]);
    const s = salg(k, 1, 'L1-0', { id: 'ny', navn: 'Ny aktør' }, 0.05);
    const ny = s.ledd[1]!.aktorer.find((a) => a.id === 'ny')!;
    expect(ny).toMatchObject({ navn: 'Ny aktør', andel: 0.05 });
    expect(s.leddpar[0]!.tilgang.some((l) => l.til === 'ny')).toBe(false);
    expect(s.scenario![0]).toMatchObject({ type: 'salg', kjoper: 'ny', navn: 'Ny aktør' });
    expect(analyser(s).status).toBe('ok');
  });
  it('hele andelen: selgeren går ut', () => {
    const s = salg(regneeksempel(), 'ledd1', 'L1-3', 'L1-2', 0.1);
    expect(s.ledd[1]!.aktorer.map((a) => a.id)).toEqual(['L1-0', 'L1-1', 'L1-2']);
    expect(s.ledd[1]!.aktorer[2]!.andel).toBeCloseTo(0.3, 12);
  });
  it('avviser ugyldig andel og lik selger og kjøper', () => {
    expect(() => salg(regneeksempel(), 'ledd1', 'L1-3', 'L1-2', 0.2)).toThrow(Scenariofeil);
    expect(() => salg(regneeksempel(), 'ledd1', 'L1-3', 'L1-2', 0)).toThrow(Scenariofeil);
    expect(() => salg(regneeksempel(), 'ledd1', 'L1-3', 'L1-3', 0.05)).toThrow(Scenariofeil);
    expect(() => salg(regneeksempel(), 'ledd1', 'L1-3', 'L1-2', 0.2, 'en')).toThrow(/share sold/);
  });
});

describe('oppsplitting', () => {
  it('horisontal: aktøren deles, lenkene arves, HHI faller', () => {
    const k = regneeksempel([[0, 1, 0]]);
    const s = oppsplitting(k, 'ledd0', 'L0-0', [
      { id: 'a', navn: 'A', andel: 0.3 },
      { id: 'b', navn: 'B', andel: 0.2 },
    ]);
    expect(s.ledd[0]!.aktorer.map((x) => [x.id, x.andel])).toEqual([
      ['a', 0.3],
      ['b', 0.2],
      ['L0-1', 0.3],
      ['L0-2', 0.2],
    ]);
    expect(s.leddpar[0]!.tilgang.filter((l) => l.til === 'L1-1').map((l) => l.fra).sort()).toEqual(['a', 'b']);
    const c = sammenlign(k, s);
    expect(p(c.ledd[0]!.deltaHHI)).toBeCloseTo(0.3 * 0.3 + 0.2 * 0.2 - 0.25, 12);
    expect(analyser(s).status).toBe('ok');
  });
  it("tilgang 'apen' gir de nye åpne lenker", () => {
    const s = oppsplitting(regneeksempel([[0, 1, 0]]), 'ledd0', 'L0-0', [
      { id: 'a', navn: 'A', andel: 0.25 },
      { id: 'b', navn: 'B', andel: 0.25 },
    ], { tilgang: 'apen' });
    expect(s.leddpar[0]!.tilgang).toEqual([]);
  });
  it('vertikal: konsernet og eierbindingene (også lukkingen mot rivalene) fjernes, internvolumet forsvinner', () => {
    const k = vertikalIntegrasjon(regneeksempel(), 0, 'L0-0', 'L1-0', { lukking: 'innkjop', konsern: 'K' });
    expect(k.leddpar[0]!.tilgang.filter((l) => l.verdi === 0)).toHaveLength(2);
    const s = oppsplitting(k, 'ledd1', 'L1-0', [{ id: 'L1-0', navn: 'Uavhengig', andel: 0.4 }], { t: 0 });
    expect(s.ledd[1]!.aktorer[0]!.konsern).toBeUndefined();
    expect(s.leddpar[0]!.tilgang).toEqual([]);
    expect(p(analyser(k).leddpar[0]!.internvolum)).toBeGreaterThan(0);
    expect(analyser(s).leddpar[0]!.internvolum?.verdi.punkt ?? 0).toBe(0);
    expect(s.scenario!.at(-1)).toEqual({ type: 'oppsplitting', ledd: 'ledd1', aktor: 'L1-0', nye: [{ id: 'L1-0', navn: 'Uavhengig', andel: 0.4 }], t: 0 });
  });
  it('avviser feil sum, én enhet uten t og et leddpar som ikke grenser til leddet', () => {
    const k = regneeksempel();
    expect(() => oppsplitting(k, 'ledd0', 'L0-0', [{ id: 'a', navn: 'A', andel: 0.2 }, { id: 'b', navn: 'B', andel: 0.2 }])).toThrow(Scenariofeil);
    expect(() => oppsplitting(k, 'ledd0', 'L0-0', [{ id: 'a', navn: 'A', andel: 0.5 }])).toThrow(Scenariofeil);
    expect(() => oppsplitting(k, 'ledd0', 'L0-0', [{ id: 'a', navn: 'A', andel: 0.5 }], { t: 1 })).toThrow(Scenariofeil);
    expect(() => oppsplitting(k, 'ledd0', 'L0-0', [{ id: 'L0-1', navn: 'A', andel: 0.5 }], { t: 0 })).toThrow(Scenariofeil);
  });
  it('utforSteg gjenskaper kjeden fra de lagrede stegene', () => {
    const k = regneeksempel();
    const s = oppsplitting(salg(k, 'ledd2', 'L2-0', 'L2-2', 0.05), 'ledd0', 'L0-0', [
      { id: 'a', navn: 'A', andel: 0.3 },
      { id: 'b', navn: 'B', andel: 0.2 },
    ]);
    expect(utforScenario(k, s.scenario!)).toEqual(s);
    expect(utforSteg(k, s.scenario![0]!)).toEqual(salg(k, 'ledd2', 'L2-0', 'L2-2', 0.05));
  });
});

describe('vurderSak', () => {
  it('velger terskelsettet som gjaldt da vedtaket ble fattet', () => {
    expect(sakensTerskelsett({ aar: 2015, land: 'NO', myndighet: 'konkurransetilsynet' })).toBe('eu2004');
    expect(sakensTerskelsett({ aar: 2027, land: 'EU', myndighet: 'europakommisjonen' })).toBe('eu2026');
    expect(sakensTerskelsett({ aar: 2017, land: 'US', myndighet: 'ftc' })).toBe('usa2010');
    expect(sakensTerskelsett({ aar: 2025, land: 'US', myndighet: 'domstol' })).toBe('usa2023');
    expect(sakensTerskelsett({ aar: 1982, land: 'US', myndighet: 'doj' })).toBe('usa2010');
  });

  it('stor fusjon: utenfor trygg havn og snittpris over 5 % gir grunnlag for inngrep', () => {
    const v = vurderSak(fusjonssak([0.4, 0.35, 0.25]));
    expect(v.beslutning).toBe('grunnlag_for_inngrep');
    expect(v.terskelsett.id).toBe('eu2004');
    expect(v.begrunnelser.map((b) => b.kode)).toEqual(['horisontal_pris']);
    expect(v.begrunnelser[0]!.tekst).toMatch(/ΔHHI 2\s800 til 6\s250, utenfor EU 2004/);
    const f = v.scenarier[0]!.fusjoner[0]!;
    expect(p(f.deltaHHI)).toBeCloseTo(2 * 0.4 * 0.35, 12);
    expect(f.snittprisendring!.klasse).toBe('modellanslag');
    expect(p(f.snittprisendring)).toBeGreaterThan(5);
    expect(f.snittprisendring!.verdi.lav!).toBeLessThan(p(f.snittprisendring));
    expect(p(f.parterPrisendring)).toBeGreaterThan(p(f.snittprisendring));
    expect(v.klasse).toBe('modellanslag');
    expect(v.forklaring).toBe('saksvurdering');
  });

  it('liten fusjon i et spredt marked er innenfor trygg havn: ingen grunn til inngrep', () => {
    const v = vurderSak(fusjonssak([0.05, 0.04, ...Array(13).fill(0.07)]));
    expect(v.beslutning).toBe('ingen_grunn_til_inngrep');
    expect(v.begrunnelser.map((b) => b.kode).sort()).toEqual(['horisontal_trygg', 'ingen_stengning']);
  });

  it('utenfor trygg havn med liten prisvirkning: bør undersøkes', () => {
    const v = vurderSak(fusjonssak([0.15, 0.12, 0.25, 0.25, 0.23]));
    expect(v.beslutning).toBe('bor_undersokes');
    expect(v.begrunnelser[0]!.kode).toBe('horisontal_under_prisgrense');
  });

  it('terskelsettet kan overstyres, og tekstene følger språket', () => {
    // ΔHHI 147, HHI over 2 000, samlet andel 50,5 %: innenfor eu2004 (over 2 000 og økning under 150),
    // utenfor eu2026 (der krever økning under 150 samlet andel under 50 %).
    const sak = fusjonssak([0.49, 0.015, ...Array(15).fill(0.033)]);
    expect(vurderSak(sak).scenarier[0]!.fusjoner[0]!.tryggHavn).toBe(true);
    const v = vurderSak(sak, { terskelsett: 'eu2026', sprak: 'en' });
    expect(v.terskelsett).toMatchObject({ id: 'eu2026', overstyrt: true });
    expect(v.scenarier[0]!.fusjoner[0]!.tryggHavn).toBe(false);
    expect(v.begrunnelser[0]!.tekst).toMatch(/outside EU 2026/);
    expect(v.regel).toMatch(/^Grounds for intervention/);
  });

  it('leveringsnekt mot de største kundene gir grunnlag for inngrep', () => {
    const kjede: Kjede = regneeksempel();
    const sak: Sak = {
      ...fusjonssak([0.5, 0.5]),
      sakstype: 'vertikal_fusjon',
      kjede,
      scenarier: [{ id: 'meldt', navn: { nb: 'Meldt' }, steg: [{ type: 'leveringsnekt', t: 1, selger: 'L1-0', kjopere: ['L2-0'] }] }],
    };
    const v = vurderSak(sak);
    const sc = v.scenarier[0]!;
    expect(sc.lukker).toBe(true);
    expect(v.beslutning).toBe('grunnlag_for_inngrep');
    expect(['dode_lenker', 'rival_hhi']).toContain(v.begrunnelser[0]!.kode);
    expect(v.begrunnelser[0]!.leddpar).toBe(1);
  });

  it('oppsplitting vurderes på status quo', () => {
    const kjede = vertikalIntegrasjon(regneeksempel(), 0, 'L0-0', 'L1-0', { konsern: 'K' });
    delete kjede.scenario;
    const sak: Sak = {
      ...fusjonssak([0.5, 0.5]),
      sakstype: 'oppsplitting',
      kjede,
      scenarier: [{ id: 'etter', navn: { nb: 'Etter' }, steg: [{ type: 'oppsplitting', ledd: 'ledd1', aktor: 'L1-0', nye: [{ id: 'L1-0', navn: 'L1-0', andel: 0.4 }], t: 0 }] }],
    };
    const v = vurderSak(sak);
    expect(v.grunnlag).toBe('status_quo');
    // Partene har 50 % og 40 %: utenfor den ikke-horisontale trygge havnen.
    expect(v.beslutning).toBe('bor_undersokes');
    expect(v.begrunnelser[0]!.kode).toBe('vertikal_utenfor');
    expect(v.scenarier[0]!.internvolum[0]!.etter?.verdi.punkt ?? 0).toBe(0);
    expect(v.scenarier[0]!.internvolum[0]!.for?.verdi.punkt).toBeGreaterThan(0);
  });

  it('gir samme beslutning som saksfilene i saksbiblioteket', () => {
    const mappe = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'public', 'saker');
    const katalog = JSON.parse(readFileSync(join(mappe, 'index.json'), 'utf8')) as { saker: { fil: string }[] };
    for (const id of ['coop-ica-2015', 'telia-tele2-2015', 'att-1982']) {
      const sak = JSON.parse(readFileSync(join(mappe, katalog.saker.find((s) => s.fil === `${id}.json`)!.fil), 'utf8')) as Sak;
      const v = vurderSak(sak);
      expect(v.beslutning, id).toBe(sak.kindex!.beslutning);
      expect(v.scenarier.every((s) => s.status !== 'feil'), id).toBe(true);
    }
  });

  it('forklaringen finnes på begge språk', () => {
    expect(FORKLARINGER.saksvurdering.klasse).toBe('modellanslag');
    expect(FORKLARINGER_EN.saksvurdering.navn).toBe('Kindex decision in a case');
    expect(forklaring('saksvurdering', 'en').anker).toBe('del-8-3');
  });
});

describe('vurderEtterTerskelsett', () => {
  const mappe = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'public', 'saker');
  const lesSak = (id: string): Sak => JSON.parse(readFileSync(join(mappe, `${id}.json`), 'utf8')) as Sak;

  it('gir én rad per forhåndsvalgt sett, og raden som gjaldt er lik vurderSak', () => {
    const sak = fusjonssak([0.4, 0.3, 0.2, 0.1]);
    const v = vurderEtterTerskelsett(sak);
    expect(v.rader.map((r) => r.sett.id)).toEqual(['eu2004', 'eu2026', 'usa2010', 'usa2023']);
    expect(v.rader.filter((r) => r.gjaldt).map((r) => r.sett.id)).toEqual(['eu2004']);
    for (const r of v.rader) {
      const s = vurderSak(sak, { terskelsett: r.sett.id as keyof typeof TERSKELSETT });
      expect(r.beslutning, r.sett.id).toBe(s.beslutning);
      expect(r.fusjoner[0]!.deltaHHI.verdi.punkt).toBeCloseTo(0.24, 10);
      expect(r.fusjoner[0]!.hhiFor.verdi.punkt).toBeCloseTo(0.3, 10);
      expect(r.fusjoner[0]!.hhiEtter.verdi.punkt).toBeCloseTo(0.54, 10);
    }
    expect(v.rader.map((r) => r.sone)).toEqual(['granskning', 'granskning', 'presumpsjon', 'presumpsjon']);
    expect(v.utenSoner).toBe(false);
  });

  it('viser når beslutningen avhenger av settet (stor part, liten økning)', () => {
    // ΔHHI = 2 · 60 · 0,5 = 60 punkter: under USA-tersklene, men EU 2004s unntak for en part over 50 % slår inn.
    const v = vurderEtterTerskelsett(fusjonssak([0.6, 0.005, 0.2, 0.195]), { sprak: 'en' });
    const b = Object.fromEntries(v.rader.map((r) => [r.sett.id, r.beslutning]));
    expect(b.usa2010).toBe('ingen_grunn_til_inngrep');
    expect(b.usa2023).toBe('ingen_grunn_til_inngrep');
    expect(b.eu2004).not.toBe('ingen_grunn_til_inngrep');
    expect(v.ulikBeslutning).toBe(true);
    expect(v.rader[0]!.soneTekst).toBe('Outside the safe harbours');
    expect(v.rader[3]!.soneTekst).toBe('Below the thresholds, no presumption');
    // EU 2004: den trygge havnen (over 2 000, økning under 150) slår til, men unntaket for en part over 50 % opphever den.
    expect(v.rader[0]!.fusjoner[0]!.regler).toEqual(['One party has at least 50% before the merger; the safe harbours do not apply.']);
    expect(v.rader[3]!.fusjoner[0]!.regler).toEqual([]);
  });

  it('tar med egne terskler som en egen rad', () => {
    const egne: Terskelsett = {
      id: 'egne',
      navn: 'Mine',
      type: 'presumpsjon',
      status: '',
      kilde: '',
      nivaer: [{ fra: 0, til: null, navn: 'alle' }],
      regler: [{ utfall: 'presumpsjon', hhiOver: 1000, deltaOver: 50, tekst: 'Over 1 000 og 50.' }],
    };
    const v = vurderEtterTerskelsett(fusjonssak([0.6, 0.005, 0.2, 0.195]), { sett: ['usa2023'], egne: [egne] });
    expect(v.rader.map((r) => [r.sett.id, r.sett.egne, r.gjaldt])).toEqual([
      ['usa2023', false, false],
      ['egne', true, false],
    ]);
    expect(v.rader[1]!.sone).toBe('presumpsjon');
    expect(v.rader[1]!.fusjoner[0]!.regler).toEqual(['Over 1 000 og 50.']);
  });

  it('gir ingen soner for et rent vertikalt scenario', () => {
    const k = lagKjede([{ andeler: [0.5, 0.5] }, { andeler: [0.5, 0.5] }]);
    const v = vurderScenarioEtterTerskelsett(k, [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'L0-0', nedstrom: 'L1-0', konsern: 'X', lukking: 'ingen' }]);
    expect(v.utenSoner).toBe(true);
    expect(v.rader.every((r) => r.sone === null && r.fusjoner.length === 0)).toBe(true);
    expect(v.rader.every((r) => r.gjaldt === false)).toBe(true);
    expect(v.ulikBeslutning).toBe(false);
  });

  it('gir samme beslutning som vurderSak i saksbiblioteket for settet som gjaldt', () => {
    for (const id of ['coop-ica-2015', 'shell-yx-2008', 'miller-coors-2008', 'ng-mckesson-2025', 'gilde-prior-2006', 'att-1982']) {
      const sak = lesSak(id);
      const v = vurderEtterTerskelsett(sak);
      const g = v.rader.find((r) => r.gjaldt)!;
      expect(g.sett.id, id).toBe(sakensTerskelsett(sak));
      expect(g.beslutning, id).toBe(vurderSak(sak).beslutning);
    }
    // Gilde/Prior: EU-settene sier «bør undersøkes», USA-settene «ingen grunn til inngrep».
    const gilde = vurderEtterTerskelsett(lesSak('gilde-prior-2006'));
    expect(gilde.rader.map((r) => r.beslutning)).toEqual(['bor_undersokes', 'bor_undersokes', 'ingen_grunn_til_inngrep', 'ingen_grunn_til_inngrep']);
    // Miller/Coors: «warrant scrutiny» etter USA 2010, presumpsjon etter USA 2023.
    const mc = vurderEtterTerskelsett(lesSak('miller-coors-2008'));
    expect(mc.rader.map((r) => r.sone)).toEqual(['granskning', 'granskning', 'granskning', 'presumpsjon']);
  });

  it('sone og soneNavn bruker settets egne ord', () => {
    expect(sone({ type: 'trygg_havn', tryggHavn: false, presumpsjon: null, granskning: null })).toBe('granskning');
    expect(sone({ type: 'presumpsjon', tryggHavn: null, presumpsjon: false, granskning: true })).toBe('granskning');
    expect(soneNavn('trygg_havn', 'trygg_havn')).toBe('Innenfor trygg havn');
    expect(soneNavn('presumpsjon', 'presumpsjon', 'en')).toBe('Presumption of harm');
  });
});

describe('vurderSak ved umulig lukking', () => {
  it('lukking som ikke kan oppfylles gir grunnlag for inngrep', () => {
    const sak: Sak = {
      ...fusjonssak([0.5, 0.5]),
      sakstype: 'vertikal_fusjon',
      kjede: regneeksempel(),
      scenarier: [{ id: 'meldt', navn: { nb: 'Meldt' }, steg: [{ type: 'leveringsnekt', t: 1, selger: 'L1-0', kjopere: ['L2-0', 'L2-1'] }] }],
    };
    const v = vurderSak(sak);
    expect(v.scenarier[0]!.status).toBe('umulig_lukking');
    expect(v.beslutning).toBe('grunnlag_for_inngrep');
    expect(v.begrunnelser.map((b) => b.kode)).toEqual(['umulig_lukking']);
  });
});

describe('ettertid: myndigheten og Kindex mot det som skjedde', () => {
  const sak = (utfall: Utfall, utvikling: Utvikling, omgjort?: NonNullable<Sak['etterpa']>['omgjort']): Pick<Sak, 'utfall' | 'etterpa'> => ({
    utfall,
    etterpa: { tekst: { nb: 't' }, utvikling, begrunnelse: { nb: 'b' }, ...(omgjort ? { omgjort } : {}) },
  });
  const m = (u: Utfall, x: Utvikling) => myndighetenIEttertid(sak(u, x)).dom;
  const k = (u: Utfall, b: Parameters<typeof kindexIEttertid>[1], x: Utvikling) => kindexIEttertid(sak(u, x), b).dom;

  it('myndigheten: tabellen i regelen', () => {
    expect(m('godkjent', 'konkurransen_svekket')).toBe('bommet');
    expect(m('godkjent', 'konkurransen_holdt')).toBe('traff');
    expect(m('godkjent_med_vilkar', 'konkurransen_svekket')).toBe('bommet');
    expect(m('godkjent_med_vilkar', 'konkurransen_holdt')).toBe('traff');
    for (const u of ['forbudt', 'stanset', 'trukket', 'oppsplitting_palagt'] as const) {
      expect(m(u, 'konkurransen_svekket'), u).toBe('traff');
      expect(m(u, 'konkurransen_holdt'), u).toBe('uavklart');
    }
    expect(m('oppsplitting_vurdert_ikke_palagt', 'konkurransen_svekket')).toBe('bommet');
    expect(m('oppsplitting_vurdert_ikke_palagt', 'konkurransen_holdt')).toBe('traff');
    for (const u of ['godkjent', 'forbudt', 'godkjent_med_vilkar'] as const) expect(m(u, 'uavklart'), u).toBe('uavklart');
  });

  it('myndigheten: omgjort fordi grunnlaget ikke holdt er bommet uansett, men ikke ved formelle feil', () => {
    const o = { av: { nb: 'Retten i første instans', en: 'the Court of First Instance' }, aar: 2002, grunn: { nb: 'g' } };
    for (const x of ['konkurransen_svekket', 'konkurransen_holdt', 'uavklart'] as const) {
      const r = myndighetenIEttertid(sak('forbudt', x, o), 'en');
      expect(r.dom, x).toBe('bommet');
      expect(r.kode).toBe('omgjort');
      expect(r.begrunnelse).toMatch(/overturned by the Court of First Instance in 2002/);
    }
    expect(myndighetenIEttertid(sak('forbudt', 'konkurransen_svekket', { ...o, feilGrunnlag: false })).dom).toBe('traff');
  });

  it('Kindex: tabellen i regelen', () => {
    expect(k('godkjent', 'grunnlag_for_inngrep', 'konkurransen_svekket')).toBe('traff');
    expect(k('godkjent', 'bor_undersokes', 'konkurransen_svekket')).toBe('traff');
    expect(k('godkjent', 'ingen_grunn_til_inngrep', 'konkurransen_svekket')).toBe('bommet');
    expect(k('godkjent', 'ingen_grunn_til_inngrep', 'konkurransen_holdt')).toBe('traff');
    expect(k('godkjent', 'bor_undersokes', 'konkurransen_holdt')).toBe('delvis');
    // Falsk alarm bare når transaksjonen ble godkjent som meldt.
    expect(k('godkjent', 'grunnlag_for_inngrep', 'konkurransen_holdt')).toBe('bommet');
    expect(k('godkjent_med_vilkar', 'grunnlag_for_inngrep', 'konkurransen_holdt')).toBe('uavklart');
    expect(k('forbudt', 'grunnlag_for_inngrep', 'konkurransen_holdt')).toBe('uavklart');
    for (const b of ['ingen_grunn_til_inngrep', 'bor_undersokes', 'grunnlag_for_inngrep'] as const) expect(k('godkjent', b, 'uavklart'), b).toBe('uavklart');
  });

  it('Kindex-dommen påvirkes ikke av omgjøring', () => {
    const o = { av: { nb: 'domstol' }, aar: 2002, grunn: { nb: 'g' } };
    expect(kindexIEttertid(sak('forbudt', 'uavklart', o), 'grunnlag_for_inngrep').dom).toBe('uavklart');
  });

  it('vurderSak gir begge dommene, med begrunnelse på valgt språk', () => {
    const v = vurderSak({ ...fusjonssak([0.4, 0.35, 0.25]), ...sak('godkjent', 'konkurransen_svekket') }, { sprak: 'en' });
    expect(v.beslutning).toBe('grunnlag_for_inngrep');
    expect(v.myndighetenIEttertid).toMatchObject({ dom: 'bommet', kode: 'godkjent_svekket' });
    expect(v.kindexIEttertid).toMatchObject({ dom: 'traff', kode: 'varslet_svekket' });
    expect(v.kindexIEttertid!.begrunnelse).toMatch(/^Kindex gave “grounds for intervention”/);
    expect(vurderSak(fusjonssak([0.4, 0.35, 0.25])).myndighetenIEttertid).toBeUndefined();
  });

  it('ettertidHvis: samme regel for en tenkt utvikling', () => {
    const s = sak('godkjent', 'uavklart');
    const sv = ettertidHvis(s, 'konkurransen_svekket', 'grunnlag_for_inngrep');
    expect(sv.utvikling).toBe('konkurransen_svekket');
    expect([sv.myndigheten.dom, sv.kindex.dom]).toEqual(['bommet', 'traff']);
    const ho = ettertidHvis(s, 'konkurransen_holdt', 'grunnlag_for_inngrep');
    expect([ho.myndigheten.kode, ho.kindex.kode]).toEqual(['godkjent_holdt', 'grunnlag_holdt_observert']);
    // Lik den faktiske dommen når utviklingen er den samme.
    for (const u of ['godkjent', 'godkjent_med_vilkar', 'forbudt', 'oppsplitting_vurdert_ikke_palagt'] as const)
      for (const x of ['konkurransen_svekket', 'konkurransen_holdt'] as const)
        for (const b of ['ingen_grunn_til_inngrep', 'bor_undersokes', 'grunnlag_for_inngrep'] as const) {
          const h = ettertidHvis(sak(u, 'uavklart'), x, b);
          expect(h.myndigheten.dom, `${u} ${x}`).toBe(m(u, x));
          expect(h.kindex.dom, `${u} ${b} ${x}`).toBe(k(u, b, x));
        }
    // Omgjøringen gjelder fortsatt, og saken endres ikke.
    const o = { av: { nb: 'domstol' }, aar: 2002, grunn: { nb: 'g' } };
    const so = sak('forbudt', 'uavklart', o);
    expect(ettertidHvis(so, 'konkurransen_svekket', 'grunnlag_for_inngrep').myndigheten.dom).toBe('bommet');
    expect(so.etterpa!.utvikling).toBe('uavklart');
  });

  it('vurderSak gir dommene for svekket og holdt', () => {
    const v = vurderSak({ ...fusjonssak([0.4, 0.35, 0.25]), ...sak('godkjent', 'uavklart') });
    expect(v.myndighetenIEttertid!.dom).toBe('uavklart');
    expect(v.hvis!.svekket).toMatchObject({ myndigheten: { dom: 'bommet' }, kindex: { dom: 'traff' } });
    expect(v.hvis!.holdt).toMatchObject({ myndigheten: { dom: 'traff' }, kindex: { dom: 'bommet' } });
    expect(vurderSak(fusjonssak([0.4, 0.35, 0.25])).hvis).toBeUndefined();
  });

  it('forklaringen finnes på begge språk', () => {
    expect(forklaring('ettertid').navn).toBe('Myndigheten og Kindex i ettertid');
    expect(forklaring('ettertid', 'en').navn).toBe('The authority and Kindex in hindsight');
  });
});
