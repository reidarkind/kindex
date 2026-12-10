/**
 * Datatekstene på to språk (lib/sprakdata.ts): hvert tekstfelt i katalogen og sakene har engelsk
 * utgave, og engelsk visning viser ikke den norske teksten der den engelske finnes.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import type { Katalog, Kjede, Sak } from '@kindex/motor/modell';
import { App } from '../App';
import { vis } from './hjelp';
import { kjedePaSprak, kjedeTilKopi, manglerEngelsk, sakPaSprak, tekst } from '../lib/sprakdata';

const T = { timeout: 30000 };
const offentlig = resolve(process.cwd(), 'public');
const les = <X,>(sti: string): X => JSON.parse(readFileSync(join(offentlig, sti), 'utf-8')) as X;
const katalog = les<Katalog>('katalog/index.json');
const saker = readdirSync(join(offentlig, 'saker')).filter((f) => f.endsWith('.json') && f !== 'index.json');

/**
 * Parene (norsk, engelsk) i dataene: hvert felt x med en engelsk utgave xEn, og antakelsene element for
 * element. Norske tekster som er like den engelske, eller som står i en engelsk tekst (egennavn), er utelatt.
 */
function norskeMedEngelsk(data: unknown): string[] {
  const par: [string, string][] = [];
  const gå = (x: unknown) => {
    if (Array.isArray(x)) return x.forEach(gå);
    if (!x || typeof x !== 'object') return;
    const r = x as Record<string, unknown>;
    for (const [k, v] of Object.entries(r)) {
      const en = r[`${k}En`];
      if (typeof v === 'string' && typeof en === 'string') par.push([v, en]);
      if (Array.isArray(v) && Array.isArray(en)) v.forEach((a, i) => typeof a === 'string' && typeof en[i] === 'string' && par.push([a, en[i] as string]));
      gå(v);
    }
  };
  gå(data);
  const engelske = par.map(([, en]) => en);
  return [...new Set(par.filter(([nb, en]) => nb !== en && nb.length >= 4 && !engelske.some((e) => e.includes(nb))).map(([nb]) => nb))];
}

describe('datatekster på to språk', () => {
  it('tekst() velger engelsk og faller tilbake på norsk', () => {
    expect(tekst('Fartøy', 'Vessel', 'en')).toBe('Vessel');
    expect(tekst('Fartøy', 'Vessel', 'nb')).toBe('Fartøy');
    expect(tekst('Fartøy', undefined, 'en')).toBe('Fartøy');
    expect(tekst('Fartøy', '', 'en')).toBe('Fartøy');
  });

  it('en kjede med bare norsk (eller bare ett språk) virker som før, og kopien er på ett språk', () => {
    const kjede: Kjede = {
      id: 'egen',
      navn: 'Mitt marked',
      aar: 2025,
      antakelser: ['En antakelse'],
      ledd: [{ id: 'a', navn: 'Ledd', aktorer: [{ id: 'x', navn: 'X', andel: 1, kilde: { tekst: 'Egen kilde' } }], malegrunnlag: 'volum', konkurranseform: 'ukjent' }],
      leddpar: [],
    };
    expect(kjedePaSprak(kjede, 'en')).toEqual(kjede);
    expect(kjedePaSprak(kjede, 'nb')).toBe(kjede);
    const tospraklig: Kjede = { ...kjede, navnEn: 'My market', antakelserEn: ['An assumption'], ledd: [{ ...kjede.ledd[0]!, navnEn: 'Stage' }] };
    const kopi = kjedeTilKopi(tospraklig, 'en');
    expect(kopi.navn).toBe('My market');
    expect(kopi.antakelser).toEqual(['An assumption']);
    expect(kopi.ledd[0]!.navn).toBe('Stage');
    expect(JSON.stringify(kopi)).not.toMatch(/En"/);
    expect(kjedeTilKopi(tospraklig, 'nb').navn).toBe('Mitt marked');
  });

  it('katalogindeksen har engelsk tekst på navn, beskrivelse og hendelser', () => {
    expect(manglerEngelsk(katalog)).toEqual([]);
  });

  for (const k of katalog.kjeder) {
    it(`katalogkjeden ${k.id} har engelsk tekst på alle tekstfelt, alle år`, () => {
      for (const a of k.aar) expect(manglerEngelsk(les<Kjede>(`katalog/${a.fil}`)), a.fil).toEqual([]);
    });
  }

  it('alle saker har engelsk tekst på alle datatekstfelt', () => {
    for (const f of saker) expect(manglerEngelsk(les<Sak>(`saker/${f}`)), f).toEqual([]);
  });

  it('sakPaSprak bytter kjeden, kildene, antakelsene og navnene på nye enheter', () => {
    const sak = les<Sak>('saker/att-1982.json');
    const en = sakPaSprak(sak, 'en');
    expect(en.kjede.ledd.map((l) => l.navn)).toEqual(sak.kjede.ledd.map((l) => l.navnEn));
    expect(en.antakelser).toEqual(sak.antakelserEn);
    expect(en.kilder.map((k) => k.tekst)).toEqual(sak.kilder.map((k) => k.tekstEn));
    const nye = (s: Sak) => s.scenarier.flatMap((sc) => sc.steg.flatMap((st) => (st.type === 'oppsplitting' ? st.nye.map((n) => n.navn) : [])));
    expect(nye(en)).toEqual(sak.scenarier.flatMap((sc) => sc.steg.flatMap((st) => (st.type === 'oppsplitting' ? st.nye.map((n) => n.navnEn) : []))));
    expect(sakPaSprak(sak, 'nb')).toBe(sak);
  });
});

/** Teksten på siden når overskriften har kommet og analysen er ferdig. */
async function sidetekst(sti: string, sprak: 'nb' | 'en', vent: string): Promise<string> {
  const r = vis(<App />, { sti, sprak });
  await screen.findAllByText(vent, { exact: false }, T);
  const t = document.body.textContent ?? '';
  r.unmount();
  return t;
}

describe('engelsk visning viser ikke norske datatekster som har engelsk utgave', () => {
  const kjeder = [
    { id: 'bok', aar: 2025 },
    { id: 'dagligvare', aar: 2025 },
    { id: 'torsk', aar: 2016 },
  ];
  for (const { id, aar } of kjeder) {
    it(`katalogkjeden ${id} ${aar}`, async () => {
      const kjede = les<Kjede>(`katalog/${id}/${aar}.json`);
      const norske = norskeMedEngelsk([kjede, katalog.kjeder.find((k) => k.id === id)]);
      // Antakelsene står sist i analysen, så siden er ferdig når den første vises.
      const nb = await sidetekst(`/katalog/${id}/${aar}`, 'nb', kjede.antakelser![0]!.slice(0, 40));
      const en = await sidetekst(`/katalog/${id}/${aar}`, 'en', kjede.antakelserEn![0]!.slice(0, 40));
      const vist = norske.filter((x) => nb.includes(x));
      expect(vist.length).toBeGreaterThan(5);
      expect(vist.filter((x) => en.includes(x))).toEqual([]);
    }, 120000);
  }

  for (const id of ['gilde-prior-2006', 'att-1982', 'leroy-havfisk-2016']) {
    it(`saken ${id}`, async () => {
      const sak = les<Sak>(`saker/${id}.json`);
      const norske = norskeMedEngelsk(sak);
      const nb = await sidetekst(`/saker/${id}`, 'nb', sak.kjede.ledd[0]!.navn);
      const en = await sidetekst(`/saker/${id}`, 'en', sak.kjede.ledd[0]!.navnEn!);
      const vist = norske.filter((x) => nb.includes(x));
      expect(vist.length).toBeGreaterThan(3);
      expect(vist.filter((x) => en.includes(x))).toEqual([]);
    }, 120000);
  }
});
