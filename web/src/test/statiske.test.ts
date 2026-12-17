/**
 * De statiske sidene for søkemotorer (scripts/statiske-sider.ts): hver side har tittel, beskrivelse,
 * canonical, hreflang og JSON-LD, sitemap-en har nøyaktig sidene, og interne lenker finnes.
 * Byggekontrollen (scripts/bygg-statiske.ts, kontroller) sjekker det samme på dist etter bygget.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { lagSider, type Resultat } from '../../scripts/statiske-sider';
import { lesGrunnlag } from '../../scripts/bygg-statiske';
import { esc } from '../../scripts/statiske-sider';

const base = '/kindex/';
const opphav = 'https://reidarkind.github.io';
const nettsted = opphav + base;
const grunnlag = lesGrunnlag();
let r: Resultat;

beforeAll(() => {
  r = lagSider({ base, opphav, sistEndret: () => '2026-12-10', ...grunnlag });
}, 60000);

const finn = (sti: string) => r.sider.find((s) => s.sti === sti)!;

describe('statiske sider', () => {
  it('lager én side per sak og kjede på hvert språk, pluss oversikt, metode, arbeidsnotat, grossisttilgang, begreper, grenseverdier og engelsk forside', () => {
    const n = grunnlag.saksindeks.saker.length;
    const m = grunnlag.katalog.kjeder.length;
    expect(r.sider).toHaveLength(2 * (n + m) + 12 + 1);
    expect(new Set(r.sider.map((s) => s.sti)).size).toBe(r.sider.length);
  });

  it('hver side har egen tittel, en beskrivelse, canonical, hreflang og gyldig JSON-LD', () => {
    expect(new Set(r.sider.map((s) => s.tittel)).size).toBe(r.sider.length);
    for (const s of r.sider) {
      expect(s.html.match(/<title>/g), s.sti).toHaveLength(1);
      expect(s.beskrivelse.length, `${s.sti}: ${s.beskrivelse}`).toBeGreaterThanOrEqual(50);
      expect(s.beskrivelse.length, `${s.sti}: ${s.beskrivelse}`).toBeLessThanOrEqual(200);
      expect(s.html).toContain(`<link rel="canonical" href="${nettsted}${s.sti}">`);
      expect(s.html).toContain(`<html lang="${s.sprak}">`);
      expect(s.html).toContain(`hreflang="${s.sprak === 'nb' ? 'en' : 'nb'}" href="${nettsted}${s.alternativ}"`);
      expect(s.html).toContain('hreflang="x-default"');
      expect(s.html).toContain('property="og:image"');
      const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(s.html)?.[1];
      expect(() => JSON.parse(ld!), s.sti).not.toThrow();
    }
    expect(finn('sak/coop-ica-2015/').html).toContain('"@type":"Article"');
    expect(finn('metode/').html).toContain('"@type":"ScholarlyArticle"');
    expect(finn('en/working-paper/').html).toContain('"genre":"Working paper"');
    expect(finn('metode/').html).toContain('href="/kindex/arbeidsnotat/"');
    expect(finn('arbeidsnotat/').html).toContain('<article class="artikkel" lang="en">');
    expect(finn('katalog/dagligvare/').html).toContain('"@type":"Dataset"');
    expect(finn('en/').html).toContain('"@type":"WebApplication"');
  });

  it('grossisttilgang finnes på begge språk, er en Article, står i sitemap og har tabellen fra motoren', () => {
    for (const [sti, alt] of [
      ['grossisttilgang/', 'en/wholesale-access/'],
      ['en/wholesale-access/', 'grossisttilgang/'],
    ] as const) {
      const s = finn(sti);
      expect(s, sti).toBeDefined();
      expect(s.alternativ).toBe(alt);
      expect(s.html).toContain('"@type":"Article"');
      expect(s.html).toContain('<table class="tabell grossisttabell">');
      expect(r.sitemap).toContain(`<loc>${nettsted}${sti}</loc>`);
    }
    const nbHtml = finn('grossisttilgang/').html;
    expect(nbHtml).toContain('Uavhengige');
    expect(nbHtml).toContain('18. januar 2027');
    expect(nbHtml).toContain('href="/kindex/metode/#del-5-2"');
    // Monopolgulvet under Cournot med ε 2–4 (2,5): 1/ε = 0,400 (0,250–0,500).
    expect(nbHtml).toContain('0,400 (0,250–0,500)');
    expect(finn('en/wholesale-access/').html).toContain('Independents');
    expect(finn('metode/').html).toContain('href="/kindex/grossisttilgang/"');
  });

  it('hreflang går begge veier', () => {
    const stier = new Set(r.sider.map((s) => s.sti));
    for (const s of r.sider) {
      if (s.alternativ === '') continue; // den norske forsiden er index.html
      expect(stier.has(s.alternativ), s.sti).toBe(true);
      expect(finn(s.alternativ).alternativ).toBe(s.sti);
    }
  });

  it('sitemap-en har forsiden og nøyaktig de genererte sidene', () => {
    const loc = [...r.sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.slice(nettsted.length));
    expect(new Set(loc)).toEqual(new Set(['', ...r.sider.map((s) => s.sti)]));
    expect(r.sitemap.match(/<lastmod>2026-12-10<\/lastmod>/g)).toHaveLength(loc.length);
    expect(r.robots).toContain(`Sitemap: ${nettsted}sitemap.xml`);
  });

  it('interne lenker peker på sider eller filer i public', () => {
    const stier = new Set(['', ...r.sider.map((s) => s.sti)]);
    const ekstra = new Set(['statisk/stil.css', 'sitemap.xml']);
    for (const s of [...r.sider, { sti: 'index.html', html: r.forsidelenker }]) {
      for (const m of s.html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        let h = m[1]!.replace(/&amp;/g, '&');
        if (h.startsWith(nettsted)) h = base + h.slice(nettsted.length);
        if (!h.startsWith(base) || h.includes('#/')) continue;
        const sti = h.slice(base.length).split('#')[0]!;
        const ok = stier.has(sti) || ekstra.has(sti) || existsSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', sti));
        expect(ok, `${s.sti}: ${m[1]}`).toBe(true);
      }
    }
  });

  it('sakssiden viser de samme tallene og kildene som appen', () => {
    const coop = finn('sak/coop-ica-2015/');
    expect(coop.tittel).toBe('Coop / ICA Norge (2015) – horisontal fusjon | Kindex');
    expect(coop.html).toContain('Konkurransetilsynet');
    expect(coop.html).toMatch(/<td>476<\/td>/); // ΔHHI på kjedeleddet, regnet av motoren
    expect(coop.html).toContain('Bør undersøkes');
    expect(coop.html).toContain('href="https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2015-24-coop-norge-handel-as-ica-norge-as-offentlig-versjon-av-vedtak.pdf"');
    expect(coop.html).toContain('<a href="#kilde-K1">K1</a>');
    expect(coop.html).toContain('href="/kindex/#/saker/coop-ica-2015"');
    expect(finn('en/case/coop-ica-2015/').html).toContain('href="/kindex/?lang=en#/saker/coop-ica-2015"');
    expect(coop.beskrivelse).toContain('frasalg');
    expect(finn('sak/att-1982/').tittel).toContain('fisjon');
    expect(finn('en/case/att-1982/').tittel).toContain('demerger');
  });

  it('de engelske sakssidene og kjedesidene viser ikke norske datatekster som har engelsk utgave, og merker ikke datatekstene lang="nb"', () => {
    // Parene (norsk, engelsk) i dataene; norske tekster som står i en engelsk tekst (egennavn), er utelatt.
    const norske = (data: unknown): string[] => {
      const par: [string, string][] = [];
      const gå = (x: unknown): void => {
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
      const engelske = par.map(([, en]) => esc(en));
      return [...new Set(par.map(([nb, en]) => [esc(nb), esc(en)] as const).filter(([nb, en]) => nb !== en && nb.length >= 4 && !engelske.some((e) => e.includes(nb))).map(([nb]) => nb))];
    };
    for (const sak of grunnlag.saker) {
      const side = finn(`en/case/${sak.id}/`);
      expect(norske(sak).filter((x) => side.html.includes(x)), sak.id).toEqual([]);
      expect(side.html, sak.id).not.toMatch(/\slang="nb">(?!Norsk<)/); // språkvelgeren «Norsk» er norsk
    }
    for (const k of grunnlag.katalog.kjeder) {
      const side = r.sider.find((s) => s.sprak === 'en' && s.alternativ === `katalog/${k.id}/`)!;
      const siste = grunnlag.kjedefiler[[...k.aar].sort((a, b) => b.aar - a.aar)[0]!.fil]!;
      expect(norske([k, siste]).filter((x) => side.html.includes(x)), k.id).toEqual([]);
      expect(side.html, k.id).not.toMatch(/\slang="nb">(?!Norsk<)/); // språkvelgeren «Norsk» er norsk
    }
  });

  it('metodesiden har artikkelen med ankre og matematikk som MathML', () => {
    const m = finn('metode/');
    expect(m.html).toContain('id="sammendrag"');
    expect(m.html).toContain('<math');
    expect(m.html).not.toContain('```latex');
    expect(finn('en/method/').html).toContain('id="summary"');
  });

  it('arbeidsnotatet har inline-matematikk som MathML, ikke rå \\( … \\)', () => {
    const a = finn('en/working-paper/');
    expect(a.html).toContain('id="abstract"');
    expect(a.html).toContain('<math');
    expect(a.html).not.toContain('\\(');
  });
});
