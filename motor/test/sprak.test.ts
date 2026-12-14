/**
 * Språk: engelske forklaringer for alle id-er, anker utledet av delnummeret, og at analyser,
 * sammenlign, simulerFusjon, kalibrering og scenariofeil gir engelsk tekst med `sprak: 'en'`.
 * Navn og id-er fra dataene (f.eks. «Lerøy», «Råvare») fjernes før sjekken.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  FORKLARINGER,
  FORKLARINGER_EN,
  RISIKO_PER_BRUK,
  Scenariofeil,
  TERSKELSETT,
  alleTerskelsett,
  analyser,
  ankerForDel,
  eksklusivavtale,
  forklaring,
  forklaringer,
  horisontalFusjon,
  kalibrerLedd,
  kalibreringsforbehold,
  nyetablering,
  risikoPerBruk,
  sammenlign,
  simulerFusjon,
  terskelsett,
  vertikalIntegrasjon,
  vurderEndring,
  type ForklaringId,
  type Kjede,
} from '../src/index.js';
import { regneeksempel } from './hjelp.js';

const mappe = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'public', 'katalog');
const NORSK_BOKSTAV = /[æøåÆØÅ]/;
const NORSKE_ORD = /\b(og|ikke|er|på|med|leddet|lenker|lenken|aktører|aktøren|andelen|andelene|til|fra|mangler|gjelder)\b/i;

/** Alle strengverdier i et objekt (rekursivt). */
function strenger(x: unknown, ut: string[] = []): string[] {
  if (typeof x === 'string') ut.push(x);
  else if (Array.isArray(x)) for (const y of x) strenger(y, ut);
  else if (x && typeof x === 'object') for (const y of Object.values(x)) strenger(y, ut);
  return ut;
}

/** Fjerner navn og id-er fra dataene, så bare motorens egen tekst sjekkes. */
function utenData(tekst: string, kjeder: Kjede[]): string {
  const ord = [...new Set(kjeder.flatMap((k) => strenger(k)))].filter((s) => s.length > 0).sort((a, b) => b.length - a.length);
  let t = tekst;
  for (const o of ord) t = t.split(o).join(' ');
  return t;
}

function sjekkEngelsk(tekster: string[], kjeder: Kjede[]): void {
  for (const tekst of tekster) {
    const t = utenData(tekst, kjeder);
    expect(t, tekst).not.toMatch(NORSK_BOKSTAV);
    expect(t, tekst).not.toMatch(NORSKE_ORD);
  }
}

/** Tekstene en analyse lager (ikke data): varsler, feil, merknader, terskelvurderinger, kilder. */
function analysetekster(a: ReturnType<typeof analyser>): string[] {
  const ut: string[] = [];
  for (const m of [...a.varsler, ...a.feil]) ut.push(m.tekst);
  for (const l of a.ledd) {
    for (const m of l.markup) {
      if (m.standardKilde) ut.push(m.standardKilde);
      for (const t of [m.grenseHHI, m.grenseEntropi, m.grenseHHIKroner, m.grenseEntropiKroner]) if (t?.merknad) ut.push(t.merknad);
    }
    for (const v of l.terskler) ut.push(v.navn, v.bandLav, v.bandHoy, v.merknad ?? '');
  }
  for (const p of a.leddpar) {
    if (p.feil) ut.push(p.feil.tekst);
    if (p.friksjon) ut.push(p.friksjon.arsak ?? '', ...p.friksjon.varsler);
  }
  return ut.filter(Boolean);
}

function sammenligningstekster(s: ReturnType<typeof sammenlign>): string[] {
  const ut = [...s.oppsummering, ...s.feil.map((f) => f.tekst), ...analysetekster(s.for), ...analysetekster(s.etter)];
  for (const l of s.ledd) {
    for (const t of [l.deltaH, l.deltaHhiKunde]) if (t?.merknad) ut.push(t.merknad);
    for (const v of l.terskler) ut.push(v.tekst, v.navn, v.nivaEtter, v.merknad ?? '', ...v.regler.map((r) => r.regel.tekst));
  }
  for (const p of s.leddpar) for (const t of [p.deltaHhiKjoper, p.deltaInternvolum]) if (t?.merknad) ut.push(t.merknad);
  if (s.lukking) ut.push(s.lukking.merknad, s.lukking.alfaDeltaCS.merknad ?? '', s.lukking.deltaCS?.merknad ?? '');
  return ut.filter(Boolean);
}

describe('Forklaringer på engelsk', () => {
  const ider = Object.keys(FORKLARINGER) as ForklaringId[];

  it('alle id-er har engelsk tekst', () => {
    expect(Object.keys(FORKLARINGER_EN).sort()).toEqual([...ider].sort());
    for (const id of ider) {
      const nb = forklaring(id);
      const en = forklaring(id, 'en');
      for (const felt of ['navn', 'beskrivelse', 'sats', 'forutsetning'] as const) {
        expect(en[felt], `${id}.${felt}`).toBeTruthy();
        expect(en[felt], `${id}.${felt}`).not.toMatch(NORSK_BOKSTAV);
      }
      for (const felt of ['formel', 'latex', 'enhet'] as const) expect(en[felt], `${id}.${felt}`).not.toMatch(NORSK_BOKSTAV);
      expect(en.formel, `${id}.formel`).not.toMatch(NORSKE_ORD);
      expect(en.beskrivelse).not.toBe(nb.beskrivelse);
      expect(en.forutsetning === 'None.' || en.forutsetning !== nb.forutsetning, id).toBe(true);
      expect(en.sats, id).toMatch(/^(Theorems?|Sections?|Appendix|Engine specification)\b/);
      // Felles på tvers av språk.
      expect(en.lean).toEqual(nb.lean);
      expect(en.status).toBe(nb.status);
      expect(en.klasse).toBe(nb.klasse);
      expect(en.anker).toBe(nb.anker);
    }
  });

  it('satsnummeret er det samme på begge språk', () => {
    const nummer = (s: string): string[] => s.match(/\b[AB]?\d+(\.\d+)?\b/g) ?? [];
    for (const id of ider) expect(nummer(forklaring(id, 'en').sats), id).toEqual(nummer(forklaring(id).sats));
  });

  it('standard er norsk, og FORKLARINGER er uendret', () => {
    expect(forklaring('K')).toBe(FORKLARINGER.K);
    expect(forklaring('K', 'nb')).toBe(FORKLARINGER.K);
    expect(forklaringer('en').K.navn).toBe('K-index');
    expect(FORKLARINGER.h.navn).toBe('Kundemøtt entropi h_t');
    expect(forklaring('h', 'en').navn).toBe('Customer-facing entropy h_t');
    expect(forklaring('lukkingstap', 'en').sats).toBe('Theorem 10 (and 17)');
    expect(() => forklaring('finnes_ikke')).toThrow();
  });

  it('anker utledes av delnummeret', () => {
    expect(ankerForDel('7.4')).toBe('del-7-4');
    expect(ankerForDel('7')).toBe('del-7');
    expect(ankerForDel('A.2')).toBe('tillegg-a-2');
    expect(ankerForDel('B')).toBe('tillegg-b');
    for (const id of Object.keys(FORKLARINGER) as ForklaringId[])
      expect(FORKLARINGER[id].anker, id).toMatch(/^(del-\d+(-\d+)?|tillegg-[a-z](-\d+)?)$/);
    expect(FORKLARINGER.K_friksjon.anker).toBe('del-7-4');
    expect(FORKLARINGER.dod_lenke.anker).toBe('tillegg-a-2');
    expect(FORKLARINGER.fusjon_cournot_pris.anker).toBe('tillegg-b-1');
    expect(FORKLARINGER.kobling.anker).toBe('tillegg-a');
  });

  it('risikotabell, terskelsett og forbehold finnes på engelsk', () => {
    const en = risikoPerBruk('en');
    expect(en).toHaveLength(RISIKO_PER_BRUK.length);
    expect(risikoPerBruk()).toBe(RISIKO_PER_BRUK);
    sjekkEngelsk(en.flatMap((r) => [r.bruk, r.typeI, r.typeII, r.betydning]), []);
    for (const id of Object.keys(TERSKELSETT) as (keyof typeof TERSKELSETT)[]) {
      const nb = TERSKELSETT[id];
      const s = alleTerskelsett('en')[id];
      expect(terskelsett(id, 'en')).toBe(s);
      expect(terskelsett(id)).toBe(nb);
      expect(s.regler.map(({ tekst: _t, ...r }) => r)).toEqual(nb.regler.map(({ tekst: _t, ...r }) => r));
      expect(s.nivaer.map((b) => [b.fra, b.til])).toEqual(nb.nivaer.map((b) => [b.fra, b.til]));
      sjekkEngelsk([s.navn, s.status, s.kilde, s.merknad ?? '', ...s.nivaer.map((b) => b.navn), ...s.regler.map((r) => r.tekst)].filter(Boolean), []);
    }
    const v = vurderEndring(terskelsett('eu2004', 'en'), { hhiEtter: 900, delta: 10, storstePartFor: 0.55 }, 'en');
    sjekkEngelsk([v.tekst, v.merknad ?? ''], []);
    expect(v.merknad).toMatch(/safe harbours do not apply/);
    sjekkEngelsk([...kalibreringsforbehold('en')], []);
  });
});

describe('Resultater på engelsk', () => {
  it('regneeksemplet: analyse og sammenligning', () => {
    const k = regneeksempel();
    const a = analyser(k, { sprak: 'en', terskelsett: ['eu2004', 'eu2026', 'usa2010', 'usa2023'] });
    expect(a.status).toBe('ok');
    sjekkEngelsk(analysetekster(a), [k]);
    // Standard er norsk og lik eksplisitt 'nb'.
    expect(analyser(k)).toEqual(analyser(k, { sprak: 'nb' }));

    const sett = ['eu2004', 'usa2023'] as const;
    const scenarier = [
      horisontalFusjon(k, 'ledd1', ['L1-2', 'L1-3'], {}, 'en'),
      vertikalIntegrasjon(k, 0, 'L0-0', 'L1-0', { lukking: 'begge' }, 'en'),
      eksklusivavtale(k, 0, { selgere: 'L0-0', kjopere: ['L1-0', 'L1-1'], krav: 'selgerkrav' }, 'en'),
      nyetablering(k, 'ledd2', { id: 'ny', navn: 'ny', andel: 0.1 }, 'en'),
    ];
    for (const e of scenarier) {
      const s = sammenlign(k, e, { sprak: 'en', terskelsett: [...sett], alfa: { min: 0.1, max: 0.2 } });
      expect(s.oppsummering.length).toBeGreaterThan(0);
      sjekkEngelsk(sammenligningstekster(s), [k, e]);
    }
    const fusjon = sammenlign(k, scenarier[0]!, { sprak: 'en', terskelsett: ['eu2004'] });
    expect(fusjon.oppsummering.join(' ')).toMatch(/Horizontal merger/);
    expect(fusjon.ledd[1]!.terskler[0]!.navn).toBe('EU 2004');
  });

  it('feil og varsler på engelsk', () => {
    const k = regneeksempel([
      [0, 0, 0],
      [0, 1, 0],
      [0, 2, 0],
      [0, 3, 0],
    ]);
    k.ledd[0]!.aktorer[0]!.andel = 0.5;
    const a = analyser(k, { sprak: 'en' });
    expect(a.status).toBe('feil');
    expect(a.feil[0]!.kode).toBe('ingen_tillatt_kobling');
    sjekkEngelsk(analysetekster(a), [k]);
    expect(analyser(k).feil[0]!.tekst).toMatch(/tillater ingen kobling/);

    const ugyldig = structuredClone(regneeksempel());
    ugyldig.leddpar = [];
    sjekkEngelsk(analyser(ugyldig, { sprak: 'en' }).feil.map((f) => f.tekst), [ugyldig]);

    expect(() => horisontalFusjon(k, 'ledd1', ['L1-0', 'finnes-ikke'], {}, 'en')).toThrow(Scenariofeil);
    try {
      horisontalFusjon(k, 'ledd1', ['L1-0', 'finnes-ikke'], {}, 'en');
    } catch (e) {
      expect((e as Error).message).toMatch(/^Actor finnes-ikke not found/);
    }
    expect(() => horisontalFusjon(k, 'ledd1', ['L1-0', 'finnes-ikke'])).toThrow(/Fant ikke aktøren/);
  });

  it('simulerFusjon og kalibrering på engelsk', () => {
    const k = regneeksempel();
    const ledd = { ...k.ledd[1]!, dekningsgrad: 0.9, aktorer: k.ledd[1]!.aktorer.map((a) => ({ ...a, andel: a.andel * 0.9 })) };
    const r = simulerFusjon(ledd, ['L1-0', 'L1-1'], { form: 'cournot', parameter: { min: 0.3, max: 3, type: 'epsilon' }, sprak: 'en' });
    expect(r.status).toBe('ok');
    expect(r.varsler.length).toBeGreaterThan(1);
    sjekkEngelsk([...r.varsler, r.snittprisendring.merknad!, r.deltaHHI.merknad!], [k]);
    const f = simulerFusjon(ledd, ['L1-0', 'L1-1'], { form: 'logit', parameter: { min: 1, max: 2 }, sprak: 'en' });
    expect(f.status).toBe('feil');
    sjekkEngelsk([f.feil!], [k]);

    const kal = kalibrerLedd(k.ledd[0]!, 'ces', [{ aktor: 'L0-0', lerner: 0.9 }, { aktor: 'L0-1', lerner: 0.2 }, { aktor: 'x', lerner: 0.2 }], 0, 'en');
    expect(kal.varsler.length).toBeGreaterThan(1);
    sjekkEngelsk([...kal.varsler.map((v) => v.tekst), ...kal.forbehold], [k]);
  });
});

const KATALOGFILER = ['dagligvare/2025.json', 'mobil/2015.json', 'torsk/2015.json', 'kjott/2025.json', 'makrell/2024.json', 'hyse/2019.json'];

describe.skipIf(!existsSync(join(mappe, 'index.json')))('Katalogfiler på engelsk', () => {
  for (const fil of KATALOGFILER)
    it(fil, () => {
      const sti = join(mappe, fil);
      if (!existsSync(sti)) return;
      const k: Kjede = JSON.parse(readFileSync(sti, 'utf8'));
      const a = analyser(k, { sprak: 'en', terskelsett: ['eu2004', 'usa2010'] });
      sjekkEngelsk(analysetekster(a), [k]);

      // Fusjon av de to største på siste ledd, og stenging av en lenke.
      const T = k.ledd.length;
      const siste = k.ledd[T - 1]!;
      const store = [...siste.aktorer].sort((x, y) => y.andel - x.andel).slice(0, 2).map((x) => x.id);
      const etter = horisontalFusjon(k, siste.id, store, {}, 'en');
      const s = sammenlign(k, etter, { sprak: 'en', terskelsett: ['eu2004', 'usa2023'] });
      sjekkEngelsk(sammenligningstekster(s), [k, etter]);
      expect(s.oppsummering.join(' ')).toMatch(/ΔHHI = [\d,]+ points/);

      const sel = k.ledd[T - 2]!.aktorer.find((x) => x.andel > 0);
      const kjo = siste.aktorer.find((x) => x.andel > 0);
      if (sel && kjo) {
        const lukket = eksklusivavtale(k, T - 2, { selgere: sel.id, kjopere: kjo.id, krav: 'selgerkrav' }, 'en');
        sjekkEngelsk(sammenligningstekster(sammenlign(k, lukket, { sprak: 'en' })), [k, lukket]);
      }
    });
});
