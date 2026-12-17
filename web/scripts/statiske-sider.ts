/**
 * Statiske sider for søkemotorer. Appen er en SPA med HashRouter, så alt etter # er én URL for en
 * søkemotor. Dette skriptet lager ekte HTML-sider i dist/ etter `vite build`, med de samme dataene
 * appen viser og de samme motorfunksjonene (vurderSak, analyser):
 *
 *   sak/<id>/, katalog/<id>/, metode/, begreper/, grenseverdier/, oversikt/   (norsk)
 *   en/, en/case/<id>/, en/catalogue/<id>/, en/method/, en/glossary/, en/thresholds/, en/overview/
 *
 * pluss sitemap.xml, robots.txt og statisk/stil.css. Lenkene i dist/index.html (forsiden) fylles inn
 * der kommentaren <!--statiske-lenker--> står, og verifiseringskoder for Google Search Console og
 * Bing Webmaster Tools settes inn fra miljøvariablene KINDEX_GOOGLE_VERIFICATION og
 * KINDEX_BING_VERIFICATION (se README). Kjøres av scripts/kjor-statiske.mjs i `npm run build`.
 *
 * Alt her er rene funksjoner av dataene (lagSider), så testen i src/test/statiske.test.ts kan sjekke
 * sidene uten å bygge.
 */
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { alleTerskelsett, analyser, forklaring, vurderSak, type Analyse, type Katalog, type Kjede, type Sak, type Sakskatalog, type Tall, type Tospraklig } from '@kindex/motor';
import { nb } from '../src/i18n/nb';
import { en } from '../src/i18n/en';
import { prosent, settTallsprak, visIntervall } from '../src/lib/format';
import { BEGREPSGRUPPER, ORDLISTE } from '../src/lib/ordliste';
import { bareNorsk, katalogkjedePaSprak, kjedePaSprak, sakPaSprak } from '../src/lib/sprakdata';
import { overskriftAnker, satsAnker, ankerForSats } from '../src/lib/metodeAnker';
import { beregn, spenn, STANDARDVALG, SCENARIER, tabellrader, tekstdeler } from '../src/lib/grossisttilgang';

export type Sprak = 'nb' | 'en';

/** Det skriptet trenger fra omverdenen. Testen gir sine egne verdier. */
export interface Grunnlag {
  /** Basestien appen bygges med, f.eks. «/kindex/». */
  base: string;
  /** Opphavet, f.eks. «https://reidarkind.github.io». */
  opphav: string;
  saksindeks: Sakskatalog;
  saker: Sak[];
  katalog: Katalog;
  /** Kjedefilene i katalogen, etter filnavn (f.eks. «torsk/2025.json»). */
  kjedefiler: Record<string, Kjede>;
  artikkel: { nb: string; en: string | null };
  /** Arbeidsnotatet (docs/teori/working-paper.en.md), bare på engelsk. */
  arbeidsnotat: string;
  /** Siste endringsdato (YYYY-MM-DD) for kildefilene bak en side. */
  sistEndret: (kilder: string[]) => string;
}

export interface Side {
  /** Sti under basen, med skråstrek til slutt (tom for forsiden). */
  sti: string;
  sprak: Sprak;
  /** Stien til samme side på det andre språket. */
  alternativ: string;
  html: string;
  tittel: string;
  beskrivelse: string;
  lastmod: string;
}

export interface Resultat {
  sider: Side[];
  /** Forsiden (index.html, appen) og den engelske forsiden er med her for sitemap og hreflang. */
  sitemap: string;
  robots: string;
  css: string;
  /** HTML som settes inn i dist/index.html der <!--statiske-lenker--> står. */
  forsidelenker: string;
}

const REPO = 'https://github.com/reidarkind/kindex';
const FORFATTER = { '@type': 'Person', name: 'Reidar Kind' };
const LISENS_TEKST = 'https://creativecommons.org/licenses/by/4.0/';

/* ------------------------------------------------------------------ tekst ---- */

export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Samme mønster som komponenter/Notasjon.tsx: «h_t» med senket t, «e^K» og «e^(−h_t)» med hevet eksponent. */
const NOTASJON = /(?<![a-z0-9_])([A-Za-zΛ])_([a-z0-9])(?![A-Za-z0-9_])|(?<![A-Za-z0-9])e\^\(([^)]+)\)|(?<![A-Za-z0-9])e\^([A-Za-z])(?![A-Za-z0-9])/g;
export function notasjon(escaped: string): string {
  return escaped.replace(NOTASJON, (_, a?: string, b?: string, c?: string, d?: string) => (a !== undefined ? `${a}<sub>${b}</sub>` : `e<sup>${notasjon(c ?? d!)}</sup>`));
}

/** Teksten på valgt språk, eller den norske med lang="nb" når den engelske mangler. */
function velg(t: Tospraklig | undefined, sprak: Sprak): { tekst: string; lang: Sprak } | null {
  if (!t) return null;
  if (sprak === 'en' && t.en) return { tekst: t.en, lang: 'en' };
  return { tekst: t.nb, lang: 'nb' };
}
const ren = (t: Tospraklig | undefined, sprak: Sprak): string => velg(t, sprak)?.tekst ?? '';
/** ` lang="nb"` når en datatekst (norsk med valgfri engelsk i et «En»-felt) vises på norsk på en engelsk side. */
const norskAttr = (nb: string | undefined, en: string | undefined, sprak: Sprak): string => (bareNorsk(nb, en, sprak) ? ' lang="nb"' : '');
/** Uten kildehenvisninger, til titler og beskrivelser. */
const utenHenvisning = (s: string): string => s.replace(/\s*\[K\d+(?:\s*,\s*K\d+)*\]/g, '').replace(/\s+/g, ' ').trim();

const kildeAnker = (id: string) => `kilde-${id}`;

/** Tekst med [K1, K4] som lenker til kildelisten, og notasjon. */
function medKilder(s: string, kilder: ReadonlySet<string>): string {
  return notasjon(esc(s)).replace(/\[(K\d+(?:\s*,\s*K\d+)*)\]/g, (hel, ider: string) => {
    const deler = ider.split(/\s*,\s*/);
    if (!deler.every((k) => kilder.has(k))) return hel;
    return `[${deler.map((k) => `<a href="#${kildeAnker(k)}">${k}</a>`).join(', ')}]`;
  });
}

function avsnitt(t: Tospraklig | undefined, sprak: Sprak, kilder: ReadonlySet<string> = new Set()): string {
  const v = velg(t, sprak);
  if (!v) return '';
  const lang = v.lang !== sprak ? ` lang="${v.lang}"` : '';
  return v.tekst
    .split(/\n\s*\n/)
    .map((p) => `<p${lang}>${medKilder(p.trim(), kilder)}</p>`)
    .join('\n');
}

/** Kort beskrivelse: hele setninger opp til `maks` tegn, ellers kuttet ved et ord. */
export function kort(s: string, maks = 158): string {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= maks) return t;
  let ut = '';
  for (const x of t.split(/(?<=[.!?])\s+/)) {
    if ((ut ? `${ut} ${x}` : x).length > maks) break;
    ut = ut ? `${ut} ${x}` : x;
  }
  if (ut.trim().length >= 70) return ut.trim();
  const kutt = t.slice(0, maks - 1);
  return `${kutt.slice(0, kutt.lastIndexOf(' '))} …`;
}

const forste = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/* ------------------------------------------------------------------ tall ---- */

const HHI = { skala: 10000, desimaler: 0 } as const;
const midt = (t: Tall | null | undefined): number | null => (t ? (t.verdi.punkt ?? t.verdi.lav ?? t.verdi.hoy ?? null) : null);
function tall(t: Tall | null | undefined, v: { skala?: number; desimaler?: number; suffiks?: string }): string {
  if (!t) return '–';
  // Et intervall som blir ett tall ved visningspresisjonen, vises som ett tall.
  const { lav, hoy, punkt } = t.verdi;
  const f = (x: number) => visIntervall({ lav: x, hoy: x }, v);
  if (lav !== null && hoy !== null && f(lav) === f(hoy)) return esc(f(punkt ?? lav));
  return esc(visIntervall(t.verdi, v));
}
function heltall(x: number, sprak: Sprak): string {
  return x.toLocaleString(sprak === 'en' ? 'en-GB' : 'nb-NO', { maximumFractionDigits: 0 });
}
function desimal(x: number, d: number, sprak: Sprak): string {
  return x.toLocaleString(sprak === 'en' ? 'en-GB' : 'nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d });
}

/* ------------------------------------------------------------------ ord ---- */

const ORD = { nb, en } as const;

const S = {
  nb: {
    locale: 'nb_NO',
    oversikt: 'Oversikt',
    metode: 'Metode',
    begreper: 'Begreper',
    grenseverdier: 'Grenseverdier',
    apneApp: 'Åpne Kindex',
    annetSprak: 'English',
    annetSprakLang: 'en',
    hovedmeny: 'Hovedmeny',
    brodsmuler: 'Brødsmuler',
    forside: 'Kindex',
    saker: 'Saker',
    katalog: 'Katalog',
    apneSak: 'Åpne saken interaktivt i Kindex',
    apneKjede: 'Åpne kjeden interaktivt i Kindex',
    apneMetode: 'Les artikkelen i Kindex',
    arbeidsnotat: 'Arbeidsnotat',
    arbeidsnotatLenke: 'Arbeidsnotat (engelsk): Path entropy and market power in vertical chains',
    arbeidsnotatIngress: 'Arbeidsnotatet er en kortere, akademisk utgave av teorien bak K-index, på engelsk. Fullstendige bevis, regneeksempler og koblingen til appen står i grunnlagsartikkelen.',
    siter: 'Anbefalt sitering',
    apneBegreper: 'Åpne begrepene i Kindex',
    apneGrenser: 'Prøv grenseverdiene i Kindex',
    bunn: 'Kindex er et åpent screeningverktøy for konsentrasjon og markedsmakt i verdikjeder, et privat initiativ av Reidar Kind, utviklet med hjelp av kunstig intelligens. Tekst og data: CC BY 4.0. Kode: MIT.',
    kildekode: 'Kildekode på GitHub',
    kortFortalt: 'Saken kort fortalt',
    myndighetGjorde: 'Hva myndigheten gjorde',
    kindexSa: 'Hva Kindex ville konkludert',
    etterpa: 'Hva som skjedde etterpå',
    nokkeltall: 'Nøkkeltall',
    markedetFor: 'Markedet før saken',
    meldt: (n: string) => `Den meldte transaksjonen: ${n}`,
    ledd: 'Ledd',
    kIndex: 'K-index',
    effektive: 'effektive veier',
    kForklaring: 'K-index er entropien over veiene fra første til siste ledd, i nats; e^K er det effektive antallet uavhengige veier. Høyere K betyr flere reelle veier og lavere konsentrasjon.',
    terskelsett: 'Terskelsett',
    sone: 'Sone',
    kjeden: 'Kjeden saken er modellert med',
    relaterte: 'Mer i Kindex',
    tilKatalogkjeden: (n: string) => `Verdikjeden «${n}» år for år`,
    alleSaker: 'Alle sakene og verdikjedene',
    forrige: 'Forrige sak',
    neste: 'Neste sak',
    dommerTittel: 'Dommene i ettertid',
    kjedeIngress: 'Verdikjede i katalogen',
    sisteAar: (a: number) => `Siste år: ${a}`,
    aarForAar: 'K-index og HHI år for år',
    aar: 'År',
    aktorer: 'Aktører',
    storst: 'Største aktør',
    marked: 'Marked',
    hendelser: 'Hendelser å teste mot',
    sakerOmKjeden: 'Saker om denne kjeden',
    data: 'Data',
    dataTekst: (n: number) => `Kjeden finnes som JSON for ${n} år. Siste år:`,
    kilderSisteAar: 'Kilder (siste år)',
    antakelser: 'Antakelser',
    anslatt: 'anslått',
    innhold: 'Innhold',
  },
  en: {
    locale: 'en_GB',
    oversikt: 'Overview',
    metode: 'Method',
    begreper: 'Glossary',
    grenseverdier: 'Thresholds',
    apneApp: 'Open Kindex',
    annetSprak: 'Norsk',
    annetSprakLang: 'nb',
    hovedmeny: 'Main menu',
    brodsmuler: 'Breadcrumbs',
    forside: 'Kindex',
    saker: 'Cases',
    katalog: 'Catalogue',
    apneSak: 'Open the case interactively in Kindex',
    apneKjede: 'Open the chain interactively in Kindex',
    apneMetode: 'Read the paper in Kindex',
    arbeidsnotat: 'Working paper',
    arbeidsnotatLenke: 'Working paper: Path entropy and market power in vertical chains',
    arbeidsnotatIngress: 'The working paper is a shorter, academic version of the theory behind the K-index. Complete proofs, worked examples and the link to the app are in the foundation paper.',
    siter: 'Suggested citation',
    apneBegreper: 'Open the glossary in Kindex',
    apneGrenser: 'Try the thresholds in Kindex',
    bunn: 'Kindex is an open screening tool for concentration and market power in value chains, a private initiative by Reidar Kind, developed with the help of artificial intelligence. Text and data: CC BY 4.0. Code: MIT.',
    kildekode: 'Source code on GitHub',
    kortFortalt: 'The case in brief',
    myndighetGjorde: 'What the authority did',
    kindexSa: 'What Kindex would have concluded',
    etterpa: 'What happened afterwards',
    nokkeltall: 'Key figures',
    markedetFor: 'The market before the case',
    meldt: (n: string) => `The notified transaction: ${n}`,
    ledd: 'Stage',
    kIndex: 'K-index',
    effektive: 'effective paths',
    kForklaring: 'The K-index is the entropy over the paths from the first to the last stage, in nats; e^K is the effective number of independent paths. A higher K means more real paths and lower concentration.',
    terskelsett: 'Threshold set',
    sone: 'Zone',
    kjeden: 'The chain the case is modelled with',
    relaterte: 'More in Kindex',
    tilKatalogkjeden: (n: string) => `The value chain «${n}» year by year`,
    alleSaker: 'All cases and value chains',
    forrige: 'Previous case',
    neste: 'Next case',
    dommerTittel: 'The verdicts in hindsight',
    kjedeIngress: 'Value chain in the catalogue',
    sisteAar: (a: number) => `Latest year: ${a}`,
    aarForAar: 'K-index and HHI year by year',
    aar: 'Year',
    aktorer: 'Firms',
    storst: 'Largest firm',
    marked: 'Market',
    hendelser: 'Events to test against',
    sakerOmKjeden: 'Cases about this chain',
    data: 'Data',
    dataTekst: (n: number) => `The chain is available as JSON for ${n} years. Latest year:`,
    kilderSisteAar: 'Sources (latest year)',
    antakelser: 'Assumptions',
    anslatt: 'estimated',
    innhold: 'Contents',
  },
} as const;

/* ------------------------------------------------------------------ stier ---- */

const STI = {
  forside: { nb: '', en: 'en/' },
  oversikt: { nb: 'oversikt/', en: 'en/overview/' },
  metode: { nb: 'metode/', en: 'en/method/' },
  arbeidsnotat: { nb: 'arbeidsnotat/', en: 'en/working-paper/' },
  grossisttilgang: { nb: 'grossisttilgang/', en: 'en/wholesale-access/' },
  begreper: { nb: 'begreper/', en: 'en/glossary/' },
  grenser: { nb: 'grenseverdier/', en: 'en/thresholds/' },
  sak: (id: string) => ({ nb: `sak/${id}/`, en: `en/case/${id}/` }),
  kjede: (id: string) => ({ nb: `katalog/${id}/`, en: `en/catalogue/${id}/` }),
};

/** Lenke inn i appen. Engelsk får ?lang=en, som appen leser ved oppstart. */
const appLenke = (base: string, sprak: Sprak, rute: string) => `${base}${sprak === 'en' ? '?lang=en' : ''}#${rute}`;

/* ------------------------------------------------------------------ ramme ---- */

interface Ramme {
  g: Grunnlag;
  sprak: Sprak;
  sti: { nb: string; en: string };
  tittel: string;
  beskrivelse: string;
  type: 'website' | 'article';
  jsonld: object;
  brodsmuler: { navn: string; sti?: string }[];
  innhold: string;
  lastmod: string;
}

function side(r: Ramme): Side {
  const { g, sprak } = r;
  const s = S[sprak];
  const abs = (sti: string) => g.opphav + g.base + sti;
  const url = abs(r.sti[sprak]);
  const annet: Sprak = sprak === 'nb' ? 'en' : 'nb';
  const b = g.base;
  const ld = JSON.stringify({ '@context': 'https://schema.org', ...r.jsonld }).replace(/</g, '\\u003c');
  const smuler = r.brodsmuler.length
    ? `<nav class="brodsmuler" aria-label="${s.brodsmuler}">${r.brodsmuler
        .map((x) => (x.sti !== undefined ? `<a href="${b}${x.sti}">${esc(x.navn)}</a>` : `<span aria-current="page">${esc(x.navn)}</span>`))
        .join(' › ')}</nav>`
    : '';
  const html = `<!doctype html>
<html lang="${sprak}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(r.tittel)}</title>
<meta name="description" content="${esc(r.beskrivelse)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="nb" href="${abs(r.sti.nb)}">
<link rel="alternate" hreflang="en" href="${abs(r.sti.en)}">
<link rel="alternate" hreflang="x-default" href="${abs(r.sti.nb)}">
<meta property="og:type" content="${r.type}">
<meta property="og:site_name" content="Kindex">
<meta property="og:title" content="${esc(r.tittel)}">
<meta property="og:description" content="${esc(r.beskrivelse)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${s.locale}">
<meta property="og:locale:alternate" content="${S[annet].locale}">
<meta property="og:image" content="${abs('og-kindex.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kindex – K-index">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(r.tittel)}">
<meta name="twitter:description" content="${esc(r.beskrivelse)}">
<meta name="twitter:image" content="${abs('og-kindex.png')}">
<meta name="theme-color" content="#1f4e5f">
<link rel="icon" type="image/svg+xml" href="${b}favicon.svg">
<link rel="stylesheet" href="${b}statisk/stil.css">
<script type="application/ld+json">${ld}</script>
</head>
<body>
<header class="topp">
<a class="merke" href="${b}${STI.forside[sprak]}"><img src="${b}kindex-symbol.svg" alt="" width="28" height="28"><span class="ordmerke"><span class="om-k">K</span><span class="om-ind">ind</span><span class="om-ex">ex</span></span></a>
<nav aria-label="${s.hovedmeny}">
<a href="${b}${STI.oversikt[sprak]}">${s.oversikt}</a>
<a href="${b}${STI.metode[sprak]}">${s.metode}</a>
<a href="${b}${STI.begreper[sprak]}">${s.begreper}</a>
<a href="${b}${STI.grenser[sprak]}">${s.grenseverdier}</a>
</nav>
<a class="sprak" href="${b}${r.sti[annet]}" hreflang="${annet}" lang="${annet}">${s.annetSprak}</a>
<a class="knapp liten-knapp" href="${appLenke(b, sprak, '/')}">${s.apneApp}</a>
</header>
<main>
${smuler}
${r.innhold}
</main>
<footer class="bunn">
<p>${esc(s.bunn)} <a href="${REPO}">${s.kildekode}</a></p>
</footer>
</body>
</html>
`;
  return { sti: r.sti[sprak], sprak, alternativ: r.sti[annet], html, tittel: r.tittel, beskrivelse: r.beskrivelse, lastmod: r.lastmod };
}

const knapp = (href: string, tekst: string, sekundær = false) => `<a class="knapp${sekundær ? ' sekundær' : ''}" href="${href}">${esc(tekst)}</a>`;

/* ------------------------------------------------------------------ saker ---- */

type Oppforing = Sakskatalog['saker'][number];

/** Har saken en oppsplitting (fisjon) eller et salg av virksomhet (frasalg) i noe scenario? */
function strukturtiltak(sak: Sak): { oppsplitting: boolean; salg: boolean } {
  const steg = sak.scenarier.flatMap((s) => s.steg);
  return {
    oppsplitting: sak.sakstype === 'oppsplitting' || steg.some((x) => x.type === 'oppsplitting'),
    salg: steg.some((x) => x.type === 'salg'),
  };
}

function sakSide(g: Grunnlag, sprak: Sprak, rå: Sak, nabo: { forrige?: Oppforing; neste?: Oppforing }): Side {
  settTallsprak(sprak === 'en' ? 'en-GB' : 'nb-NO');
  // Datatekstene (kjeden, kildene, myndighetens tall) på sidens språk; `rå` viser hva som mangler engelsk.
  const sak = sakPaSprak(rå, sprak);
  const o = ORD[sprak].saker;
  const s = S[sprak];
  const b = g.base;
  const v = vurderSak(sak, { sprak });
  const analyse = analyser(sak.kjede, { sprak });
  const kilder = new Set(sak.kilder.map((k) => k.id).filter((x): x is string => !!x));
  const tittel = ren(sak.tittel, sprak);
  const myndighet = o.myndighet[sak.myndighet] ?? sak.myndighet;
  const land = o.land[sak.land] ?? sak.land;
  const sakstype = o.sakstype[sak.sakstype] ?? sak.sakstype;
  const utfall = o.utfall[sak.utfall] ?? sak.utfall;
  const beslutning = o.beslutning[v.beslutning]!;
  const utvikling = sak.etterpa ? o.hvaSkjedde[sak.etterpa.utvikling] : undefined;
  const meldt = v.grunnlag === 'meldt' ? v.scenarier.find((x) => x.id === v.scenario) : undefined;
  const forsteFusjon = meldt?.fusjoner[0];
  const tiltak = strukturtiltak(sak);

  // Tittel og beskrivelse: ordene folk søker på, skrevet som en setning.
  const nevnt = /oppsplitting|breakup/i.test(tittel);
  const typeOrd =
    sak.sakstype !== 'oppsplitting'
      ? forste(sakstype)
      : sprak === 'nb'
        ? nevnt
          ? 'fisjon'
          : 'oppsplitting (fisjon)'
        : nevnt
          ? 'demerger'
          : 'breakup (demerger)';
  const sideTittel = `${tittel} (${sak.aar}) – ${typeOrd} | Kindex`;
  const delta =
    forsteFusjon && midt(forsteFusjon.deltaHHI) !== null && midt(forsteFusjon.hhiEtter) !== null
      ? sprak === 'nb'
        ? `ΔHHI ${heltall(midt(forsteFusjon.deltaHHI)! * 10000, sprak)} til ${heltall(midt(forsteFusjon.hhiEtter)! * 10000, sprak)} på ${forste(forsteFusjon.leddNavn)}. `
        : `ΔHHI ${heltall(midt(forsteFusjon.deltaHHI)! * 10000, sprak)} to ${heltall(midt(forsteFusjon.hhiEtter)! * 10000, sprak)}. `
      : '';
  const tiltakOrd =
    sak.sakstype === 'oppsplitting'
      ? ''
      : tiltak.salg
        ? ''
        : tiltak.oppsplitting
          ? sprak === 'nb'
            ? 'Med oppsplitting (fisjon) som scenario. '
            : 'With a breakup scenario. '
          : '';
  const beskrivelse = kort(
    sprak === 'nb'
      ? `${myndighet}, ${sak.aar}: ${tiltak.salg ? 'godkjent med vilkår om frasalg' : forste(utfall)}. ${tiltakOrd}${delta}Kindex: ${forste(beslutning)}.${utvikling ? ` Etterpå: ${forste(utvikling)}.` : ''} Markedskonsentrasjon, HHI og K-index, med kilder.`
      : `${myndighet}, ${sak.aar}: ${tiltak.salg ? 'cleared on condition of a divestiture' : forste(utfall)}. ${tiltakOrd}${delta}Kindex: ${forste(beslutning)}.${utvikling ? ` Afterwards: ${forste(utvikling)}.` : ''} Market concentration, HHI and the K-index, with sources.`,
    165,
  );

  const strukturRad =
    sak.sakstype === 'oppsplitting'
      ? sprak === 'nb'
        ? 'Oppsplitting (fisjon) av en eksisterende struktur'
        : 'Breakup (demerger) of an existing structure'
      : tiltak.salg
        ? sprak === 'nb'
          ? 'Frasalg av virksomhet som vilkår for godkjenning. Kindex regner fusjonen med og uten salget.'
          : 'Divestiture as a condition for clearance. Kindex computes the merger with and without the sale.'
        : tiltak.oppsplitting
          ? sprak === 'nb'
            ? 'Oppsplitting (fisjon) vurdert, med eget scenario i Kindex'
            : 'Breakup (demerger) considered, with its own scenario in Kindex'
          : '';
  const rad = (navn: string, verdi: string) => `<tr><th scope="row">${navn}</th><td>${verdi}</td></tr>`;
  const kortFortalt = `<table class="tabell kort-fortalt"><caption>${s.kortFortalt}</caption><tbody>
${rad(o.felt.myndighet, esc(myndighet))}
${rad(o.felt.land, esc(land))}
${rad(o.felt.sakstype, esc(sakstype))}
${rad(o.vedtak, esc(sak.dato ?? String(sak.aar)) + (sak.saksnummer ? ` · ${esc(o.saksnummer)} ${esc(sak.saksnummer)}` : ''))}
${rad(o.felt.utfall, `<span class="merke-tekst">${esc(utfall)}</span>`)}
${rad(o.beslutningTittel, `<span class="merke-tekst beslutning-${v.beslutning}">${esc(beslutning)}</span>`)}
${strukturRad ? rad(sprak === 'nb' ? 'Strukturelle tiltak' : 'Structural remedies', esc(strukturRad)) : ''}
${utvikling ? rad(o.felt.utvikling, esc(utvikling)) : ''}
${v.myndighetenIEttertid ? rad(o.felt.myndighetenIEttertid, esc(o.ettertid[v.myndighetenIEttertid.dom]!)) : ''}
${v.kindexIEttertid ? rad(o.felt.kindexIEttertid, esc(o.ettertid[v.kindexIEttertid.dom]!)) : ''}
</tbody></table>`;

  const myndighetensTall = sak.myndighetensTall?.length
    ? `<table class="tabell"><caption>${o.myndighetensTall}</caption><thead><tr><th scope="col">${o.storrelse}</th><th scope="col">${o.verdi}</th><th scope="col">${ORD[sprak].felles.kilde}</th></tr></thead><tbody>
${sak.myndighetensTall
  .map(
    (m, i) =>
      `<tr><th scope="row">${medKilder(ren(m.navn, sprak), kilder)}</th><td${norskAttr(m.verdi, rå.myndighetensTall?.[i]?.verdiEn, sprak)}>${esc(m.verdi)}</td><td>${m.kilde?.id && kilder.has(m.kilde.id) ? `<a href="#${kildeAnker(m.kilde.id)}">${m.kilde.id}</a>` : ''}${m.kilde?.merknad ? ` <span${norskAttr(m.kilde.merknad, rå.myndighetensTall?.[i]?.kilde?.merknadEn, sprak)}>${esc(m.kilde.merknad)}</span>` : ''}</td></tr>`,
  )
  .join('\n')}
</tbody></table>`
    : '';

  // Nøkkeltall: markedet før (HHI per ledd og K-index) og den meldte transaksjonen.
  const K = analyse.status === 'ok' ? analyse.kjedemal.K : null;
  const kTekst = K ? `${tall(K, { desimaler: 2, suffiks: ' nats' })}` : '–';
  const eK = midt(K);
  const forTabell = `<table class="tabell"><caption>${s.markedetFor}</caption><thead><tr><th scope="col">${s.ledd}</th><th scope="col">HHI</th></tr></thead><tbody>
${analyse.ledd.map((l) => `<tr><th scope="row">${esc(l.navn)}</th><td>${tall(l.HHI, HHI)}</td></tr>`).join('\n')}
<tr><th scope="row">${s.kIndex}</th><td>${kTekst}${eK !== null ? ` · e<sup>K</sup> ≈ ${desimal(Math.exp(eK), 1, sprak)} ${s.effektive}` : ''}</td></tr>
</tbody></table>`;
  const meldtNavn = meldt ? ren(sak.scenarier.find((x) => x.id === meldt.id)?.navn, sprak) : '';
  const fusjonTabell =
    meldt && meldt.fusjoner.length
      ? `<table class="tabell"><caption>${esc(s.meldt(meldtNavn))}</caption><thead><tr><th scope="col">${s.ledd}</th><th scope="col">HHI før</th><th scope="col">ΔHHI</th><th scope="col">${o.hhiEtter}</th><th scope="col">${s.sone}</th><th scope="col">${o.snittpris}</th></tr></thead><tbody>
${meldt.fusjoner
  .map(
    (f) =>
      `<tr><th scope="row">${esc(f.leddNavn)}</th><td>${tall(f.hhiFor, HHI)}</td><td>${tall(f.deltaHHI, HHI)}</td><td>${tall(f.hhiEtter, HHI)}</td><td>${esc(f.soneTekst)}</td><td>${f.snittprisendring ? tall(f.snittprisendring, { desimaler: 1, suffiks: ' %' }) : '–'}</td></tr>`,
  )
  .join('\n')}
</tbody></table>`
      : '';
  const begrunnelser = v.begrunnelser.length ? `<h3>${o.begrunnelser}</h3><ul>${v.begrunnelser.map((x) => `<li>${notasjon(esc(x.tekst))}</li>`).join('')}</ul>` : '';

  const dommer = [
    { navn: o.felt.myndighetenIEttertid, d: v.myndighetenIEttertid },
    { navn: o.felt.kindexIEttertid, d: v.kindexIEttertid },
  ]
    .filter((x) => x.d)
    .map((x) => `<div class="panel"><h4>${esc(x.navn)}: ${esc(o.ettertid[x.d!.dom]!)}</h4><p>${notasjon(esc(x.d!.begrunnelse))}</p></div>`)
    .join('\n');

  const katalogkjede = sak.etterpa?.katalogkjede ? g.katalog.kjeder.find((k) => k.id === sak.etterpa!.katalogkjede) : undefined;
  const relaterte = [
    katalogkjede ? `<li><a href="${b}${STI.kjede(katalogkjede.id)[sprak]}">${esc(s.tilKatalogkjeden(kjedenavn(katalogkjede, sprak)))}</a></li>` : '',
    `<li><a href="${b}${STI.oversikt[sprak]}">${s.alleSaker}</a></li>`,
    `<li><a href="${b}${STI.metode[sprak]}">${s.metode}: ${sprak === 'nb' ? 'grunnlagsartikkelen om K-index' : 'the K-index foundation paper'}</a></li>`,
    `<li><a href="${b}${STI.grenser[sprak]}">${s.grenseverdier}: ${sprak === 'nb' ? 'HHI-tersklene i EU og USA' : 'the HHI thresholds in the EU and the US'}</a></li>`,
  ].join('');
  const naboLenke = (x: Oppforing | undefined, hvilken: 'forrige' | 'neste') =>
    x ? `<a rel="${hvilken === 'forrige' ? 'prev' : 'next'}" href="${b}${STI.sak(x.id)[sprak]}">${hvilken === 'forrige' ? '← ' : ''}${s[hvilken]}: ${esc(ren(x.tittel, sprak))} (${x.aar})${hvilken === 'neste' ? ' →' : ''}</a>` : '<span></span>';

  const innhold = `<article class="sak">
<h1>${esc(tittel)}</h1>
<p class="ingress">${notasjon(esc(utenHenvisning(ren(sak.sammendrag, sprak))))}</p>
<p class="knapper">${knapp(appLenke(b, sprak, `/saker/${sak.id}`), s.apneSak)}</p>
${kortFortalt}

<section aria-labelledby="lag1">
<h2 id="lag1">${s.myndighetGjorde}</h2>
<h3>${o.sammendrag}</h3>
${avsnitt(sak.sammendrag, sprak, kilder)}
<h3>${o.marked}</h3>
${avsnitt(sak.marked, sprak, kilder)}
<h3>${o.vurdering}</h3>
${avsnitt(sak.vurdering, sprak, kilder)}
${myndighetensTall}
</section>

<section aria-labelledby="lag2">
<h2 id="lag2">${s.kindexSa}</h2>
<p><strong>${o.beslutningTittel}:</strong> <span class="merke-tekst beslutning-${v.beslutning}">${esc(beslutning)}</span>. ${esc(v.grunnlag === 'status_quo' ? o.grunnlagStatusQuo : o.grunnlagMeldt(meldtNavn || v.scenario))} ${esc(o.terskelsett(v.terskelsett.navn))}</p>
${begrunnelser}
<h3>${s.nokkeltall}</h3>
<div class="rull">${forTabell}</div>
${fusjonTabell ? `<div class="rull">${fusjonTabell}</div>` : ''}
<p class="dempet liten">${notasjon(esc(s.kForklaring))}</p>
${sak.kindex ? `<h3>${o.prediksjon}</h3>\n${avsnitt(sak.kindex.prediksjon, sprak, kilder)}\n<h3>${o.motMyndigheten}</h3>\n${avsnitt(sak.kindex.motMyndigheten, sprak, kilder)}` : ''}
${sak.datakvalitet ? `<h3>${o.datakvalitet}</h3>\n${avsnitt(sak.datakvalitet, sprak, kilder)}` : ''}
<h3>${s.kjeden}</h3>
<p><span${norskAttr(rå.kjede.navn, rå.kjede.navnEn, sprak)}>${esc(sak.kjede.navn)}</span>${sak.kjede.beskrivelse ? `. <span${norskAttr(rå.kjede.beskrivelse, rå.kjede.beskrivelseEn, sprak)}>${esc(sak.kjede.beskrivelse)}</span>` : ''}</p>
<p class="dempet liten">${esc(o.screening)}</p>
</section>

<section aria-labelledby="lag3">
<h2 id="lag3">${s.etterpa}</h2>
${sak.etterpa ? avsnitt(sak.etterpa.tekst, sprak, kilder) : `<p class="dempet">${o.ingenDom}</p>`}
${sak.etterpa ? `<h3>${o.hvaSkjeddeTittel}: ${esc(utvikling!)}</h3>\n${avsnitt(sak.etterpa.begrunnelse, sprak, kilder)}` : ''}
${sak.etterpa?.hvorforUavklart ? `<h3>${o.hvorforUavklartTittel}</h3>\n${avsnitt(sak.etterpa.hvorforUavklart, sprak, kilder)}` : ''}
${sak.etterpa?.omgjort ? `<h3>${o.omgjortTittel}</h3>\n<p>${esc(o.omgjort(ren(sak.etterpa.omgjort.av, sprak), sak.etterpa.omgjort.aar))}</p>\n${avsnitt(sak.etterpa.omgjort.grunn, sprak, kilder)}` : ''}
${dommer ? `<h3>${s.dommerTittel}</h3>\n<div class="dommer">${dommer}</div>\n<p class="dempet liten">${esc(o.domForbehold)}</p>` : ''}
</section>

<section aria-labelledby="kilder">
<h2 id="kilder">${o.kilder}</h2>
<ol class="kildeliste">
${sak.kilder
  .map(
    (k, i) =>
      `<li${k.id ? ` id="${kildeAnker(k.id)}"` : ''}>${k.id ? `<span class="kilde-id">[${esc(k.id)}]</span> ` : ''}<span${norskAttr(rå.kilder[i]?.tekst, rå.kilder[i]?.tekstEn, sprak)}>${k.url ? `<a href="${esc(k.url)}" rel="noopener">${esc(k.tekst)}</a>` : esc(k.tekst)}</span>${k.dato ? ` <span class="dempet">(${esc(k.dato)})</span>` : ''}${k.merknad ? ` <span class="dempet"${norskAttr(rå.kilder[i]?.merknad, rå.kilder[i]?.merknadEn, sprak)}>${esc(k.merknad)}</span>` : ''}</li>`,
  )
  .join('\n')}
</ol>
</section>

<section aria-labelledby="mer">
<h2 id="mer">${s.relaterte}</h2>
<ul>${relaterte}</ul>
<nav class="saknav" aria-label="${esc(ORD[sprak].saker.forrigeNeste)}">${naboLenke(nabo.forrige, 'forrige')}${naboLenke(nabo.neste, 'neste')}</nav>
</section>
</article>`;

  const sti = STI.sak(sak.id);
  return side({
    g,
    sprak,
    sti,
    tittel: sideTittel,
    beskrivelse,
    type: 'article',
    lastmod: g.sistEndret([`data/saker/saker/${sak.id}.ts`, `web/public/saker/${sak.id}.json`, 'motor/src/saksvurdering.ts']),
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.saker, sti: STI.oversikt[sprak] }, { navn: tittel }],
    jsonld: {
      '@type': 'Article',
      headline: `${tittel} (${sak.aar})`,
      name: tittel,
      description: beskrivelse,
      inLanguage: sprak,
      url: g.opphav + b + sti[sprak],
      author: FORFATTER,
      publisher: FORFATTER,
      license: LISENS_TEKST,
      dateModified: g.sistEndret([`data/saker/saker/${sak.id}.ts`, `web/public/saker/${sak.id}.json`]),
      about: [
        { '@type': 'Thing', name: sprak === 'nb' ? 'Konkurransepolitikk' : 'Competition policy' },
        { '@type': 'Thing', name: sakstype },
        { '@type': 'GovernmentOrganization', name: myndighet },
      ],
      isPartOf: { '@type': 'WebSite', name: 'Kindex', url: g.opphav + b },
      citation: sak.kilder.filter((k) => k.url).map((k) => ({ '@type': 'CreativeWork', name: k.tekst, url: k.url })),
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ katalog ---- */

const kjedenavn = (k: Katalog['kjeder'][number], sprak: Sprak) => (sprak === 'en' ? (k.navnEn ?? k.navn) : k.navn);
const kjedebeskrivelse = (k: Katalog['kjeder'][number], sprak: Sprak) => (sprak === 'en' ? (k.beskrivelseEn ?? k.beskrivelse) : k.beskrivelse);

interface KjedeAar {
  aar: number;
  fil: string;
  /** Kjeden med tekstene på sidens språk, og slik den står i fila. */
  kjede: Kjede;
  rå: Kjede;
  analyse: Analyse;
}

function kjedeAar(g: Grunnlag, k: Katalog['kjeder'][number], sprak: Sprak): KjedeAar[] {
  return [...k.aar]
    .sort((a, c) => a.aar - c.aar)
    .map((a) => {
      const kjede = g.kjedefiler[a.fil];
      if (!kjede) throw new Error(`Mangler kjedefilen ${a.fil}`);
      const vist = kjedePaSprak(kjede, sprak);
      return { aar: a.aar, fil: a.fil, kjede: vist, rå: kjede, analyse: analyser(vist, { sprak }) };
    });
}

function kjedeSide(g: Grunnlag, sprak: Sprak, råK: Katalog['kjeder'][number], aar: KjedeAar[]): Side {
  settTallsprak(sprak === 'en' ? 'en-GB' : 'nb-NO');
  const k = katalogkjedePaSprak(råK, sprak);
  const s = S[sprak];
  const b = g.base;
  const navn = kjedenavn(k, sprak);
  const siste = aar[aar.length - 1]!;
  const fra = aar[0]!.aar;
  const til = siste.aar;
  const K = siste.analyse.kjedemal.K;
  const eK = midt(K);
  const kTekst = K ? tall(K, { desimaler: 2, suffiks: ' nats' }) : '–';
  const kKort = eK !== null ? desimal(eK, 2, sprak) : '–';
  const tittel = `${navn} – HHI og K-index ${fra}–${til} | Kindex`.replace('HHI og', sprak === 'en' ? 'HHI and' : 'HHI og');
  const beskrivelse = kort(
    sprak === 'nb'
      ? `Markedskonsentrasjon i verdikjeden ${navn.split(':')[0]!.toLowerCase()} ${fra}–${til}: HHI per ledd og K-index år for år. K-index ${til}: ${kKort}. ${kjedebeskrivelse(k, sprak)}`
      : `Market concentration in the ${navn.split(':')[0]!.toLowerCase()} value chain ${fra}–${til}: HHI per stage and the K-index year by year. K-index ${til}: ${kKort}. ${kjedebeskrivelse(k, sprak)}`,
    165,
  );
  const leddNavn = siste.kjede.ledd.map((l) => l.navn);
  const leddTabell = `<table class="tabell"><caption>${esc(s.sisteAar(til))}</caption><thead><tr><th scope="col">${s.ledd}</th><th scope="col">${s.marked}</th><th scope="col">${s.aktorer}</th><th scope="col">${s.storst}</th><th scope="col">HHI</th></tr></thead><tbody>
${siste.kjede.ledd
  .map((l, i) => {
    const storst = [...l.aktorer].sort((a, c) => c.andel - a.andel)[0];
    const r = siste.rå.ledd[i];
    return `<tr><th scope="row"${norskAttr(r?.navn, r?.navnEn, sprak)}>${esc(l.navn)}</th><td${norskAttr(r?.marked, r?.markedEn, sprak)}>${esc(l.marked ?? '')}</td><td>${l.aktorer.length}</td><td>${storst ? `${esc(storst.navn)} (${desimal(storst.andel * 100, 1, sprak)} %${storst.anslatt ? `, ${s.anslatt}` : ''})` : '–'}</td><td>${tall(siste.analyse.ledd[i]?.HHI, HHI)}</td></tr>`;
  })
  .join('\n')}
<tr><th scope="row">${s.kIndex}</th><td colspan="4">${kTekst}${eK !== null ? ` · e<sup>K</sup> ≈ ${desimal(Math.exp(eK), 1, sprak)} ${s.effektive}` : ''}</td></tr>
</tbody></table>`;
  const serie = `<table class="tabell"><caption>${s.aarForAar}</caption><thead><tr><th scope="col">${s.aar}</th><th scope="col">${s.kIndex}</th>${leddNavn.map((n, i) => `<th scope="col"${norskAttr(siste.rå.ledd[i]?.navn, siste.rå.ledd[i]?.navnEn, sprak)}>HHI ${esc(n.toLowerCase())}</th>`).join('')}</tr></thead><tbody>
${aar
  .map(
    (a) =>
      `<tr><th scope="row">${a.aar}</th><td>${a.analyse.kjedemal.K ? tall(a.analyse.kjedemal.K, { desimaler: 2 }) : '–'}</td>${leddNavn.map((_, i) => `<td>${tall(a.analyse.ledd[i]?.HHI, HHI)}</td>`).join('')}</tr>`,
  )
  .join('\n')}
</tbody></table>`;
  const saker = g.saksindeks.saker.filter((x) => x.katalogkjede === k.id);
  const hendelser = k.hendelser?.length
    ? `<h2>${s.hendelser}</h2><ul>${k.hendelser.map((h, i) => `<li><strong>${h.aar}</strong>: <span${norskAttr(råK.hendelser?.[i]?.tekst, råK.hendelser?.[i]?.tekstEn, sprak)}>${esc(h.tekst)}</span>${h.kilde?.url ? ` (<a href="${esc(h.kilde.url)}" rel="noopener"${norskAttr(råK.hendelser?.[i]?.kilde?.tekst, råK.hendelser?.[i]?.kilde?.tekstEn, sprak)}>${esc(h.kilde.tekst)}</a>)` : ''}</li>`).join('')}</ul>`
    : '';
  const kilder = siste.kjede.kilder?.length
    ? `<h2>${s.kilderSisteAar}</h2><ol class="kildeliste">${siste.kjede.kilder.map((x, i) => `<li${norskAttr(siste.rå.kilder?.[i]?.tekst, siste.rå.kilder?.[i]?.tekstEn, sprak)}>${x.url ? `<a href="${esc(x.url)}" rel="noopener">${esc(x.tekst)}</a>` : esc(x.tekst)}${x.dato ? ` <span class="dempet">(${esc(x.dato)})</span>` : ''}</li>`).join('')}</ol>`
    : '';
  const antakelser = siste.kjede.antakelser?.length ? `<h2>${s.antakelser}</h2><ul${sprak === 'en' && siste.rå.antakelserEn?.length !== siste.rå.antakelser?.length ? ' lang="nb"' : ''}>${siste.kjede.antakelser.map((x) => `<li>${notasjon(esc(x))}</li>`).join('')}</ul>` : '';
  const innhold = `<article>
<p class="dempet">${s.kjedeIngress}</p>
<h1>${esc(navn)}</h1>
<p class="ingress">${esc(kjedebeskrivelse(k, sprak))}</p>
<p class="knapper">${knapp(appLenke(b, sprak, `/katalog/${k.id}`), s.apneKjede)}</p>
<div class="rull">${leddTabell}</div>
<p class="dempet liten">${notasjon(esc(s.kForklaring))}</p>
<h2>${s.aarForAar}</h2>
<div class="rull">${serie}</div>
${hendelser}
${saker.length ? `<h2>${s.sakerOmKjeden}</h2><ul>${saker.map((x) => `<li><a href="${b}${STI.sak(x.id)[sprak]}">${esc(ren(x.tittel, sprak))} (${x.aar})</a></li>`).join('')}</ul>` : ''}
${kilder}
${antakelser}
<h2>${s.data}</h2>
<p>${esc(s.dataTekst(aar.length))} <a href="${b}katalog/${siste.fil}">${esc(siste.fil)}</a>. ${sprak === 'nb' ? 'Lisens' : 'Licence'}: <a href="${LISENS_TEKST}">CC BY 4.0</a>.</p>
<p><a href="${b}${STI.oversikt[sprak]}">${s.alleSaker}</a></p>
</article>`;
  const sti = STI.kjede(k.id);
  const lastmod = g.sistEndret([`web/public/katalog/${k.id}/`, 'web/public/katalog/index.json']);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'article',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.katalog, sti: STI.oversikt[sprak] }, { navn: navn }],
    jsonld: {
      '@type': 'Dataset',
      name: navn,
      description: kjedebeskrivelse(k, sprak),
      url: g.opphav + b + sti[sprak],
      inLanguage: sprak,
      creator: FORFATTER,
      license: LISENS_TEKST,
      isAccessibleForFree: true,
      temporalCoverage: `${fra}/${til}`,
      spatialCoverage: { '@type': 'Place', name: sprak === 'nb' ? 'Norge' : 'Norway' },
      dateModified: lastmod,
      variableMeasured: ['K-index', 'HHI', sprak === 'nb' ? 'markedsandeler' : 'market shares'],
      keywords: sprak === 'nb' ? ['markedskonsentrasjon', 'verdikjede', 'HHI', 'K-index', 'markedsmakt'] : ['market concentration', 'value chain', 'HHI', 'K-index', 'market power'],
      distribution: aar.map((a) => ({ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: g.opphav + b + 'katalog/' + a.fil, name: `${k.id} ${a.aar}` })),
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ metode ---- */

/** Gjør ```latex-blokkene i artikkelen om til display-matematikk (som sider/Metode.tsx). */
const forbered = (md: string) =>
  md
    .replace(/```latex\n([\s\S]*?)```/g, (_, tex: string) => `$$\n${tex.trim()}\n$$`)
    .replace(/\\\((.+?)\\\)/g, (_, tex: string) => `$${tex.trim()}$`);

function tekstAv(barn: ReactNode): string {
  if (typeof barn === 'string' || typeof barn === 'number') return String(barn);
  if (Array.isArray(barn)) return barn.map(tekstAv).join('');
  if (barn && typeof barn === 'object' && 'props' in barn) return tekstAv((barn as { props: { children?: ReactNode } }).props.children);
  return '';
}

/** Artikkelen som HTML. Matematikken blir MathML (KaTeX), som nettlesere viser uten CSS og fonter. */
export function artikkelHtml(md: string): string {
  const h = createElement;
  const brukt = new Set<string>();
  /** Ankeret bare første gang (artikkelen kan gjenta en satsoverskrift). */
  const unik = (id: string | null) => (id && !brukt.has(id) ? (brukt.add(id), id) : undefined);
  const repoLenke = (href: string) => `${REPO}/blob/main/${new URL(href, 'https://x/docs/teori/').pathname.slice(1)}`;
  return renderToStaticMarkup(
    h(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [[rehypeKatex, { output: 'mathml', throwOnError: false }]],
        components: {
          h2: ({ children }) => h('h2', { id: unik(overskriftAnker(tekstAv(children))) }, children),
          h3: ({ children }) => h('h3', { id: unik(overskriftAnker(tekstAv(children))) }, children),
          p: ({ children }) => {
            const sats = satsAnker(tekstAv(children));
            return sats ? h('p', { id: unik(sats), className: 'sats' }, children) : h('p', null, children);
          },
          table: ({ children }) => h('div', { className: 'rull' }, h('table', { className: 'tabell' }, children)),
          a: ({ href, children }) =>
            !href || href.startsWith('#') || /^(https?:|mailto:)/.test(href) ? h('a', { href }, children) : h('a', { href: repoLenke(href) }, children),
        },
      },
      forbered(md),
    ),
  );
}

/** Overskriftene (nivå 2) med ankrene, til innholdslisten. */
function innholdsliste(md: string): { tekst: string; id: string }[] {
  return [...md.matchAll(/^## (.+)$/gm)].map((m) => {
    const tekst = m[1]!.replace(/\\_/g, '_').replace(/\\\[/g, '[').replace(/\\\]/g, ']');
    return { tekst, id: overskriftAnker(tekst) };
  });
}

/** Første avsnitt under «Sammendrag»/«Summary», uten markdown. */
function sammendrag(md: string): string {
  const m = /^## (?:Sammendrag|Summary|Abstract)\s*\n+([^\n]+)/m.exec(md);
  return (m?.[1] ?? '').replace(/[*_`]/g, '').replace(/\\/g, '').replace(/\s+/g, ' ').trim();
}

function metodeSide(g: Grunnlag, sprak: Sprak): Side {
  const s = S[sprak];
  const b = g.base;
  const md = sprak === 'en' && g.artikkel.en ? g.artikkel.en : g.artikkel.nb;
  const lang: Sprak = sprak === 'en' && g.artikkel.en ? 'en' : 'nb';
  const tittel =
    sprak === 'nb'
      ? 'K-index: grunnlagsartikkel om konsentrasjon og markedsmakt i verdikjeder | Kindex'
      : 'The K-index: foundation paper on concentration and market power in value chains | Kindex';
  const beskrivelse = kort(
    `${kort(sammendrag(md), 90)} ${
      sprak === 'nb'
        ? 'Grunnlagsartikkelen om entropi, HHI, markedsmakt, fusjoner med frasalg og vertikal integrasjon, med bevis i Lean 4.'
        : 'Foundation paper on entropy, HHI, market power, mergers with divestitures and vertical integration, proved in Lean 4.'
    }`,
    200,
  );
  const innhold = `<div class="metode">
<nav class="innhold" aria-label="${s.innhold}"><strong>${s.innhold}</strong><ul>${innholdsliste(md)
    .map((h) => `<li><a href="#${h.id}">${esc(h.tekst)}</a></li>`)
    .join('')}</ul></nav>
<article class="artikkel"${lang !== sprak ? ` lang="${lang}"` : ''}>
<p class="knapper">${knapp(appLenke(b, sprak, '/metode'), s.apneMetode)} ${knapp(`${b}${STI.arbeidsnotat[sprak]}`, s.arbeidsnotat, true)} ${knapp(`${b}${STI.grossisttilgang[sprak]}`, ORD[sprak].grossist.kort, true)}</p>
${artikkelHtml(md)}
</article>
</div>`;
  const sti = STI.metode;
  const lastmod = g.sistEndret([sprak === 'en' ? 'docs/teori/foundation-paper.en.md' : 'docs/teori/grunnlagsartikkel.md']);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'article',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.metode }],
    jsonld: {
      '@type': 'ScholarlyArticle',
      headline: sprak === 'nb' ? 'K-index: grunnlagsartikkel' : 'The K-index: foundation paper',
      name: tittel.replace(/ \| Kindex$/, ''),
      description: beskrivelse,
      abstract: sammendrag(md),
      inLanguage: lang,
      url: g.opphav + b + sti[sprak],
      author: FORFATTER,
      license: LISENS_TEKST,
      dateModified: lastmod,
      keywords:
        sprak === 'nb'
          ? ['K-index', 'entropi', 'HHI', 'markedskonsentrasjon', 'markedsmakt', 'verdikjede', 'vertikal integrasjon', 'fusjonskontroll', 'fusjonssimulering']
          : ['K-index', 'entropy', 'HHI', 'market concentration', 'market power', 'value chain', 'vertical integration', 'merger control', 'merger simulation'],
      isPartOf: { '@type': 'WebSite', name: 'Kindex', url: g.opphav + b },
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ arbeidsnotat ---- */

const ARBEIDSNOTAT_TITTEL = 'Path entropy and market power in vertical chains';

function arbeidsnotatSide(g: Grunnlag, sprak: Sprak): Side {
  const s = S[sprak];
  const b = g.base;
  const md = g.arbeidsnotat;
  const sti = STI.arbeidsnotat;
  const url = g.opphav + b + sti.en;
  const tittel = `${ARBEIDSNOTAT_TITTEL}${sprak === 'nb' ? ' (arbeidsnotat)' : ' (working paper)'} | Kindex`;
  const beskrivelse = kort(sammendrag(md), 200);
  const sitering = `Kind, R. (2026): ${sprak === 'nb' ? '«' : '“'}${ARBEIDSNOTAT_TITTEL}${sprak === 'nb' ? '»' : '”'}. ${sprak === 'nb' ? 'Arbeidsnotat' : 'Working paper'}, Kindex. <a href="${url}">${url}</a>`;
  const innhold = `<div class="metode">
<nav class="innhold" aria-label="${s.innhold}"><strong>${s.innhold}</strong><ul>${innholdsliste(md)
    .map((h) => `<li><a href="#${h.id}">${esc(h.tekst)}</a></li>`)
    .join('')}</ul></nav>
<article class="artikkel" lang="en">
<div class="panel"${sprak === 'nb' ? ' lang="nb"' : ''}>
<p>${esc(s.arbeidsnotatIngress)}</p>
<p class="liten"><strong>${s.siter}:</strong> ${sitering}</p>
<p class="knapper">${knapp(`${b}${STI.metode[sprak]}`, s.metode, true)}</p>
</div>
${artikkelHtml(md)}
</article>
</div>`;
  const lastmod = g.sistEndret(['docs/teori/working-paper.en.md']);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'article',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.metode, sti: STI.metode[sprak] }, { navn: s.arbeidsnotat }],
    jsonld: {
      '@type': 'ScholarlyArticle',
      headline: ARBEIDSNOTAT_TITTEL,
      name: ARBEIDSNOTAT_TITTEL,
      genre: 'Working paper',
      description: beskrivelse,
      abstract: sammendrag(md),
      inLanguage: 'en',
      url,
      author: FORFATTER,
      license: LISENS_TEKST,
      datePublished: '2026-12',
      dateModified: lastmod,
      keywords: ['K-index', 'path entropy', 'vertical concentration', 'mutual information', 'foreclosure', 'exclusive dealing', 'markup bounds', 'merger screening', 'formal verification'],
      isPartOf: { '@type': 'WebSite', name: 'Kindex', url: g.opphav + b },
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ grossisttilgang ---- */

/** Forklaringssiden om grossisttilgang for uavhengige butikker. Tallene regnes med motoren ved bygging. */
function grossistSide(g: Grunnlag, sprak: Sprak): Side {
  settTallsprak(sprak === 'en' ? 'en-GB' : 'nb-NO');
  const s = S[sprak];
  const o = ORD[sprak];
  const t = o.grossist;
  const b = g.base;
  const sti = STI.grossisttilgang;
  const fil = 'dagligvare/2025.json';
  const katalog = g.kjedefiler[fil];
  if (!katalog) throw new Error(`Mangler kjedefilen ${fil}`);
  const valg = STANDARDVALG;
  const res = beregn(kjedePaSprak(katalog, sprak), valg, sprak);
  const rader = tabellrader(res, o);
  const tekst = (x: string) =>
    tekstdeler(x)
      .map((d) =>
        d.type === 'tekst'
          ? esc(d.tekst)
          : d.type === 'kilde'
            ? `<a href="#kilde-${d.nr}">[${d.nr}${d.side ? `, ${esc(d.side)}` : ''}]</a>`
            : `<a href="${b}${STI.metode[sprak]}#${d.anker}">${esc(d.tekst)}</a>`,
      )
      .join('');
  const tabell = `<div class="rull"><table class="tabell grossisttabell">
<thead><tr><th scope="col">${esc(t.kolonne.maal)}</th>${SCENARIER.map((id) => `<th scope="col" class="tall">${esc(t.kolonne[id])}</th>`).join('')}</tr></thead>
<tbody>${rader
    .map((r) =>
      r.gruppe
        ? `<tr><th scope="colgroup" colspan="${SCENARIER.length + 1}">${esc(r.etikett)}</th></tr>`
        : `<tr><th scope="row">${esc(r.etikett)}</th>${r.celler.map((c) => `<td class="tall">${esc(c)}</td>`).join('')}</tr>`,
    )
    .join('\n')}</tbody>
</table></div>`;
  const innhold = `<article class="artikkel">
<h1>${esc(t.tittel)}</h1>
<p class="ingress">${esc(t.ingress)}</p>
${t.seksjoner.map((x) => `<section aria-labelledby="gt-${x.id}"><h2 id="gt-${x.id}">${esc(x.tittel)}</h2>\n${x.avsnitt.map((a) => `<p>${tekst(a)}</p>`).join('\n')}</section>`).join('\n')}
<section aria-labelledby="gt-tabell"><h2 id="gt-tabell">${esc(t.tabelltittel)}</h2>
<p>${esc(t.tabellIngress(prosent(valg.andel, 1)))}</p>
<ul><li>${esc(t.scenarioTekst.A)}</li><li>${esc(t.scenarioTekst.B)}</li><li>${esc(t.scenarioTekst.C(prosent(valg.importandel, 0)))}</li></ul>
${tabell}
<ul class="dempet liten"><li>${esc(t.katalogK(visIntervall(res.katalogK, { desimaler: 3 })))}</li>${t
    .merknader(spenn(res.epsilon), spenn(res.utenforandel, true))
    .map((m) => `<li>${esc(m)}</li>`)
    .join('')}</ul>
<p class="knapper">${knapp(appLenke(b, sprak, '/grossisttilgang'), t.apne)}</p>
<p class="dempet liten">${esc(t.apneTekst)}</p>
</section>
<section aria-labelledby="gt-lenker"><h2 id="gt-lenker">${esc(t.lenkerTittel)}</h2>
<ul>${t.lenker.map((l) => `<li><a href="${b}${STI.metode[sprak]}#${l.anker}">${esc(l.tekst)}</a></li>`).join('')}</ul></section>
<section aria-labelledby="gt-kilder"><h2 id="gt-kilder">${esc(t.kilderTittel)}</h2>
<ol>${t.kilder.map((k, i) => `<li id="kilde-${i + 1}">${esc(k.tekst)} <a href="${esc(k.url)}">${esc(k.url)}</a></li>`).join('\n')}</ol>
<p class="dempet liten">${esc(t.notat)}</p></section>
</article>`;
  settTallsprak('nb-NO');
  const tittel = `${t.tittel} | Kindex`;
  const beskrivelse = kort(t.ingress, 200);
  const lastmod = g.sistEndret(['web/src/lib/grossisttilgang.ts', `web/src/i18n/${sprak}.ts`, `web/public/katalog/${fil}`]);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'article',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.metode, sti: STI.metode[sprak] }, { navn: t.kort }],
    jsonld: {
      '@type': 'Article',
      headline: t.tittel,
      description: beskrivelse,
      inLanguage: sprak,
      url: g.opphav + b + sti[sprak],
      author: FORFATTER,
      license: LISENS_TEKST,
      dateModified: lastmod,
      about: [
        { '@type': 'Thing', name: sprak === 'nb' ? 'Grossisttilgang' : 'Wholesale access' },
        { '@type': 'Thing', name: 'K-index' },
        { '@type': 'Thing', name: sprak === 'nb' ? 'Dagligvarehandel i Norge' : 'Grocery retail in Norway' },
      ],
      citation: t.kilder.map((k) => ({ '@type': 'CreativeWork', name: k.tekst, url: k.url })),
      isPartOf: { '@type': 'WebSite', name: 'Kindex', url: g.opphav + b },
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ begreper ---- */

function begrepSide(g: Grunnlag, sprak: Sprak): Side {
  const s = S[sprak];
  const o = ORD[sprak].begreper;
  const b = g.base;
  const tittel = sprak === 'nb' ? 'Begreper: verdikjede, HHI, K-index og markedsmakt forklart | Kindex' : 'Glossary: value chain, HHI, K-index and market power explained | Kindex';
  const beskrivelse =
    sprak === 'nb'
      ? `${ORDLISTE.length} begreper fra Kindex i vanlige ord: verdikjede, ledd, vertikal integrasjon, lukking, oppsplitting (fisjon), HHI, K-index og fusjonssimulering.`
      : `${ORDLISTE.length} terms from Kindex in plain words: value chain, stage, vertical integration, foreclosure, breakup (demerger), HHI, the K-index and merger simulation.`;
  const grupper = BEGREPSGRUPPER.map((gr) => {
    const begreper = ORDLISTE.filter((x) => x.gruppe === gr);
    return `<section aria-labelledby="gruppe-${gr}"><h2 id="gruppe-${gr}">${esc(o.gruppe[gr] ?? gr)}</h2><dl class="ordliste">${begreper
      .map((x) => {
        const f = x.forklaring ? forklaring(x.forklaring, sprak) : null;
        const anker = f ? ankerForSats(f.sats) : null;
        const formel = f?.formel ? `<dd class="formel">${notasjon(esc(f.formel))}${f.sats ? ` · ${anker ? `<a href="${b}${STI.metode[sprak]}#${anker}">${esc(f.sats)}</a>` : esc(f.sats)}` : ''}</dd>` : '';
        return `<div id="${x.id}"><dt>${esc(x[sprak].ord)}</dt><dd>${notasjon(esc(x[sprak].tekst))}</dd>${formel}</div>`;
      })
      .join('')}</dl></section>`;
  }).join('\n');
  const innhold = `<h1>${esc(o.tittel)}</h1>
<p class="ingress">${esc(o.ingress)}</p>
<p class="knapper">${knapp(appLenke(b, sprak, '/begreper'), s.apneBegreper)} ${knapp(`${b}${STI.metode[sprak]}`, s.metode, true)}</p>
${grupper}`;
  const sti = STI.begreper;
  const lastmod = g.sistEndret(['web/src/lib/ordliste.ts']);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'website',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.begreper }],
    jsonld: {
      '@type': 'DefinedTermSet',
      name: tittel.replace(/ \| Kindex$/, ''),
      description: beskrivelse,
      inLanguage: sprak,
      url: g.opphav + b + sti[sprak],
      hasDefinedTerm: ORDLISTE.map((x) => ({ '@type': 'DefinedTerm', name: x[sprak].ord, description: x[sprak].tekst, url: `${g.opphav}${b}${sti[sprak]}#${x.id}` })),
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ grenseverdier ---- */

function grenseSide(g: Grunnlag, sprak: Sprak): Side {
  const s = S[sprak];
  const b = g.base;
  const sett = Object.values(alleTerskelsett(sprak));
  const tittel = sprak === 'nb' ? 'Grenseverdier for fusjonskontroll: HHI-terskler i EU og USA | Kindex' : 'Merger control thresholds: HHI safe harbours in the EU and the US | Kindex';
  const beskrivelse =
    sprak === 'nb'
      ? `HHI- og ΔHHI-tersklene Kindex vurderer fusjoner etter: ${sett.map((x) => x.navn).join(', ')}. Trygge havner, presumpsjoner og nivåbånd, med kilder.`
      : `The HHI and ΔHHI thresholds Kindex assesses mergers against: ${sett.map((x) => x.navn).join(', ')}. Safe harbours, presumptions and level bands, with sources.`;
  const innhold = `<h1>${sprak === 'nb' ? 'Grenseverdier for fusjonskontroll' : 'Merger control thresholds'}</h1>
<p class="ingress">${
    sprak === 'nb'
      ? 'Konkurransemyndighetene bruker Herfindahl-Hirschman-indeksen (HHI) og endringen ΔHHI til å sortere horisontale fusjoner: under tersklene er en fusjon normalt uproblematisk (trygg havn), over dem kan den være presumptivt skadelig. Kindex vurderer hver sak etter settet som gjaldt da vedtaket ble fattet, og viser de andre ved siden av.'
      : 'Competition authorities use the Herfindahl-Hirschman Index (HHI) and its change ΔHHI to sort horizontal mergers: below the thresholds a merger is normally unproblematic (safe harbour), above them it may be presumed harmful. Kindex assesses each case under the set that applied when the decision was taken, and shows the others alongside.'
  }</p>
<p class="knapper">${knapp(appLenke(b, sprak, '/grenseverdier'), s.apneGrenser)}</p>
${sett
  .map(
    (x) => `<section aria-labelledby="sett-${x.id}"><h2 id="sett-${x.id}">${esc(x.navn)}</h2>
<p>${esc(x.status)}</p>
${x.merknad ? `<p class="dempet">${esc(x.merknad)}</p>` : ''}
<h3>${x.type === 'trygg_havn' ? (sprak === 'nb' ? 'Trygge havner' : 'Safe harbours') : sprak === 'nb' ? 'Regler' : 'Rules'}</h3>
<ul>${x.regler.map((r) => `<li>${esc(r.tekst)}</li>`).join('')}</ul>
<p class="liten">${sprak === 'nb' ? 'Nivåbånd for HHI' : 'HHI level bands'}: ${x.nivaer.map((n) => esc(n.navn)).join(' · ')}</p>
<p class="dempet liten">${sprak === 'nb' ? 'Kilde' : 'Source'}: ${esc(x.kilde)}</p></section>`,
  )
  .join('\n')}`;
  const sti = STI.grenser;
  const lastmod = g.sistEndret(['motor/src/terskler.ts']);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'article',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.grenseverdier }],
    jsonld: {
      '@type': 'Article',
      headline: tittel.replace(/ \| Kindex$/, ''),
      description: beskrivelse,
      inLanguage: sprak,
      url: g.opphav + b + sti[sprak],
      author: FORFATTER,
      dateModified: lastmod,
      about: [{ '@type': 'Thing', name: sprak === 'nb' ? 'Fusjonskontroll' : 'Merger control' }, { '@type': 'Thing', name: 'Herfindahl-Hirschman Index' }],
    },
    innhold,
  });
}

/* ------------------------------------------------------------------ oversikt og forside ---- */

function sakRader(g: Grunnlag, sprak: Sprak): string {
  const o = ORD[sprak].saker;
  return g.saksindeks.saker
    .map(
      (x) =>
        `<tr><th scope="row"><a href="${g.base}${STI.sak(x.id)[sprak]}">${esc(ren(x.tittel, sprak))}</a></th><td>${x.aar}</td><td>${esc(o.myndighet[x.myndighet] ?? x.myndighet)}</td><td>${esc(o.sakstype[x.sakstype] ?? x.sakstype)}</td><td>${esc(o.utfall[x.utfall] ?? x.utfall)}</td><td>${x.beslutning ? esc(o.beslutning[x.beslutning]!) : '–'}</td><td>${x.utvikling ? esc(o.hvaSkjedde[x.utvikling]!) : '–'}</td></tr>`,
    )
    .join('\n');
}

function oversiktSide(g: Grunnlag, sprak: Sprak, kjedeK: Record<string, { fra: number; til: number; K: string }>): Side {
  const s = S[sprak];
  const o = ORD[sprak].saker;
  const b = g.base;
  const n = g.saksindeks.saker.length;
  const m = g.katalog.kjeder.length;
  const finnes = new Set(g.saksindeks.saker.map((x) => x.myndighet));
  const myndigheter = (['konkurransetilsynet', 'europakommisjonen', 'ftc', 'doj', 'konkurrensverket'] as const).filter((x) => finnes.has(x)).map((x) => o.myndighet[x]!);
  const tittel = sprak === 'nb' ? 'Konkurransesaker og verdikjeder: fusjoner, oppkjøp og fisjoner | Kindex' : 'Competition cases and value chains: mergers, acquisitions and breakups | Kindex';
  const beskrivelse =
    sprak === 'nb'
      ? kort(`${n} saker om fusjoner, oppkjøp og oppsplitting fra ${myndigheter.slice(0, 4).join(', ')} og flere, og ${m} norske verdikjeder med HHI og K-index år for år.`, 165)
      : kort(`${n} cases on mergers, acquisitions and breakups from the ${myndigheter.slice(0, 4).join(', ')} and others, and ${m} Norwegian value chains with HHI and the K-index year by year.`, 165);
  const innhold = `<h1>${sprak === 'nb' ? 'Saker og verdikjeder' : 'Cases and value chains'}</h1>
<p class="ingress">${
    sprak === 'nb'
      ? 'Saksbiblioteket stiller tre spørsmål til hver konkurransesak: hva myndigheten gjorde, hva Kindex ville konkludert ut fra tallene, og hva som faktisk skjedde med konkurransen etterpå. Katalogen viser markedskonsentrasjonen i norske verdikjeder år for år.'
      : 'The case library asks three questions of every competition case: what the authority did, what Kindex would have concluded from the numbers, and what actually happened to competition afterwards. The catalogue shows market concentration in Norwegian value chains year by year.'
  }</p>
<p class="knapper">${knapp(appLenke(b, sprak, '/saker'), sprak === 'nb' ? 'Sakene i Kindex' : 'The cases in Kindex')} ${knapp(appLenke(b, sprak, '/katalog'), sprak === 'nb' ? 'Katalogen i Kindex' : 'The catalogue in Kindex', true)}</p>
<h2 id="saker">${s.saker} (${n})</h2>
<div class="rull"><table class="tabell"><thead><tr><th scope="col">${o.felt.sak}</th><th scope="col">${o.felt.aar}</th><th scope="col">${o.felt.myndighet}</th><th scope="col">${o.felt.sakstype}</th><th scope="col">${o.felt.utfall}</th><th scope="col">Kindex</th><th scope="col">${o.felt.utvikling}</th></tr></thead><tbody>
${sakRader(g, sprak)}
</tbody></table></div>
<h2 id="katalog">${s.katalog} (${m})</h2>
<ul class="kjeder">${g.katalog.kjeder
    .map((k) => `<li><a href="${b}${STI.kjede(k.id)[sprak]}">${esc(kjedenavn(k, sprak))}</a> <span class="dempet">${kjedeK[k.id]!.fra}–${kjedeK[k.id]!.til} · K-index ${kjedeK[k.id]!.til}: ${kjedeK[k.id]!.K}</span></li>`)
    .join('')}</ul>
<h2>${sprak === 'nb' ? 'Metode og begreper' : 'Method and glossary'}</h2>
<ul>
<li><a href="${b}${STI.metode[sprak]}">${sprak === 'nb' ? 'Grunnlagsartikkelen om K-index' : 'The K-index foundation paper'}</a></li>
<li><a href="${b}${STI.begreper[sprak]}">${s.begreper}</a></li>
<li><a href="${b}${STI.grenser[sprak]}">${sprak === 'nb' ? 'Grenseverdier for fusjonskontroll (HHI)' : 'Merger control thresholds (HHI)'}</a></li>
</ul>`;
  const sti = STI.oversikt;
  const lastmod = g.sistEndret(['web/public/saker/index.json', 'web/public/katalog/index.json']);
  return side({
    g,
    sprak,
    sti,
    tittel,
    beskrivelse,
    type: 'website',
    lastmod,
    brodsmuler: [{ navn: s.forside, sti: STI.forside[sprak] }, { navn: s.oversikt }],
    jsonld: {
      '@type': 'CollectionPage',
      name: tittel.replace(/ \| Kindex$/, ''),
      description: beskrivelse,
      inLanguage: sprak,
      url: g.opphav + b + sti[sprak],
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: [
          ...g.saksindeks.saker.map((x) => ({ url: g.opphav + b + STI.sak(x.id)[sprak], name: ren(x.tittel, sprak) })),
          ...g.katalog.kjeder.map((k) => ({ url: g.opphav + b + STI.kjede(k.id)[sprak], name: kjedenavn(k, sprak) })),
        ].map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
      },
    },
    innhold,
  });
}

function webApplication(g: Grunnlag, sprak: Sprak, beskrivelse: string) {
  return {
    '@type': 'WebApplication',
    name: 'Kindex',
    url: g.opphav + g.base + STI.forside[sprak],
    description: beskrivelse,
    applicationCategory: 'BusinessApplication',
    operatingSystem: sprak === 'nb' ? 'Alle (nettleser)' : 'Any (web browser)',
    browserRequirements: 'JavaScript',
    inLanguage: ['nb', 'en'],
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'NOK' },
    author: FORFATTER,
    license: 'https://opensource.org/licenses/MIT',
    codeRepository: REPO,
    image: g.opphav + g.base + 'og-kindex.png',
  };
}

/** Den engelske forsiden (en/). Den norske er index.html, som appen erstatter ved oppstart. */
function engelskForside(g: Grunnlag): Side {
  const f = en.forside;
  const s = S.en;
  const b = g.base;
  const tittel = 'Kindex – market concentration and market power in value chains, measured with the K-index';
  const beskrivelse =
    'Open competition policy tool: market concentration with HHI and the K-index along the value chain, mergers, vertical integration and breakups, and cases from AT&T to Coop/ICA.';
  const innhold = `<section class="helt">
<h1>${esc(f.tittel)}</h1>
<p class="ingress">${esc(f.hvaEr)}</p>
<p class="knapper">${knapp(appLenke(b, 'en', '/katalog/dagligvare'), f.startEksempel)} ${knapp(appLenke(b, 'en', '/mine'), f.startBygg, true)}</p>
<p>${esc(f.ingress)}</p>
${f.problem.map(([t, x]) => `<p><strong>${esc(t)}</strong> ${esc(x)}</p>`).join('\n')}
</section>
<h2>${esc(f.hvaTittel)}</h2>
<ul>${f.hva.map(([t, x]) => `<li><strong>${esc(t)}</strong> ${notasjon(esc(x))}</li>`).join('')}</ul>
<h2>${s.oversikt}</h2>
<ul>
<li><a href="${b}${STI.oversikt.en}">${s.alleSaker}</a></li>
<li><a href="${b}${STI.metode.en}">The K-index foundation paper</a></li>
<li><a href="${b}${STI.begreper.en}">${s.begreper}</a></li>
<li><a href="${b}${STI.grenser.en}">Merger control thresholds (HHI)</a></li>
</ul>
<h2>${s.saker}</h2>
<ul class="kolonner">${g.saksindeks.saker.map((x) => `<li><a href="${b}${STI.sak(x.id).en}">${esc(ren(x.tittel, 'en'))} (${x.aar})</a></li>`).join('')}</ul>
<h2>${s.katalog}</h2>
<ul>${g.katalog.kjeder.map((k) => `<li><a href="${b}${STI.kjede(k.id).en}">${esc(kjedenavn(k, 'en'))}</a></li>`).join('')}</ul>`;
  return side({
    g,
    sprak: 'en',
    sti: STI.forside,
    tittel,
    beskrivelse,
    type: 'website',
    lastmod: g.sistEndret(['web/src/i18n/en.ts', 'web/index.html']),
    brodsmuler: [],
    jsonld: webApplication(g, 'en', beskrivelse),
    innhold,
  });
}

/** Lenkene som settes inn i den statiske teksten i index.html (norsk forside). */
function forsidelenker(g: Grunnlag): string {
  const b = g.base;
  return `<h2>Saker</h2>
<ul class="statisk-kolonner">${g.saksindeks.saker.map((x) => `<li><a href="${b}${STI.sak(x.id).nb}">${esc(x.tittel.nb)} (${x.aar})</a></li>`).join('')}</ul>
<h2>Verdikjeder</h2>
<ul>${g.katalog.kjeder.map((k) => `<li><a href="${b}${STI.kjede(k.id).nb}">${esc(k.navn)}</a></li>`).join('')}</ul>`;
}

/* ------------------------------------------------------------------ sitemap ---- */

function sitemap(g: Grunnlag, sider: { sti: string; alternativ: string; sprak: Sprak; lastmod: string }[]): string {
  const abs = (sti: string) => esc(g.opphav + g.base + sti);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sider
  .map((x) => {
    const nbSti = x.sprak === 'nb' ? x.sti : x.alternativ;
    const enSti = x.sprak === 'en' ? x.sti : x.alternativ;
    return `<url><loc>${abs(x.sti)}</loc><lastmod>${x.lastmod}</lastmod><xhtml:link rel="alternate" hreflang="nb" href="${abs(nbSti)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs(enSti)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${abs(nbSti)}"/></url>`;
  })
  .join('\n')}
</urlset>
`;
}

/* ------------------------------------------------------------------ alt ---- */

export function lagSider(g: Grunnlag): Resultat {
  const sider: Side[] = [];
  const saker = new Map(g.saker.map((x) => [x.id, x]));
  const liste = g.saksindeks.saker;
  for (const sprak of ['nb', 'en'] as const) {
    liste.forEach((oppf, i) => {
      const sak = saker.get(oppf.id);
      if (!sak) throw new Error(`Mangler saksfilen for ${oppf.id}`);
      sider.push(sakSide(g, sprak, sak, { forrige: liste[i - 1], neste: liste[i + 1] }));
    });
  }
  const kjedeK: Record<Sprak, Record<string, { fra: number; til: number; K: string }>> = { nb: {}, en: {} };
  for (const sprak of ['nb', 'en'] as const) {
    for (const k of g.katalog.kjeder) {
      const aar = kjedeAar(g, k, sprak);
      const siste = aar[aar.length - 1]!;
      const K = midt(siste.analyse.kjedemal.K);
      kjedeK[sprak][k.id] = { fra: aar[0]!.aar, til: siste.aar, K: K === null ? '–' : desimal(K, 2, sprak) };
      sider.push(kjedeSide(g, sprak, k, aar));
    }
  }
  for (const sprak of ['nb', 'en'] as const) {
    sider.push(oversiktSide(g, sprak, kjedeK[sprak]), metodeSide(g, sprak), arbeidsnotatSide(g, sprak), grossistSide(g, sprak), begrepSide(g, sprak), grenseSide(g, sprak));
  }
  sider.push(engelskForside(g));
  settTallsprak('nb-NO');

  // Forsiden (index.html) er ikke en generert side, men står i sitemap med den engelske som alternativ.
  const forside = { sti: '', alternativ: STI.forside.en, sprak: 'nb' as const, lastmod: g.sistEndret(['web/index.html', 'web/src/i18n/nb.ts']) };
  const sortert = [forside, ...sider].sort((a, c) => a.sti.localeCompare(c.sti));
  return {
    sider,
    sitemap: sitemap(g, sortert),
    robots: `# Kindex er et prosjektnettsted under ${g.opphav}${g.base}. Søkemotorer leser bare robots.txt i roten av\n# domenet, så sitemap-en må også meldes inn i Google Search Console og Bing Webmaster Tools.\nUser-agent: *\nAllow: /\n\nSitemap: ${g.opphav}${g.base}sitemap.xml\n`,
    css: CSS,
    forsidelenker: forsidelenker(g),
  };
}

/* ------------------------------------------------------------------ stil ---- */

/** Lett stil i appens farger og skrifter (web/src/stil.css). */
const CSS = `:root{--bakgrunn:#f7f6f2;--flate:#fff;--tekst:#1d2428;--dempet:#5d686e;--linje:#dcdcd5;--aksent:#1f4e5f;--aksent-lys:#e3edf0;--modell:#8a5a14;--modell-bg:#f6ecda;--fare:#a12a2a;--fare-bg:#f8e3e3;--identitet:#2f6b3a;--identitet-bg:#e5f1e6;--radius:6px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.55;color:var(--tekst);background:var(--bakgrunn)}
*{box-sizing:border-box}
body{margin:0}
h1,h2,h3,h4{font-family:Georgia,'Times New Roman',serif;font-weight:600;line-height:1.25}
h1{font-size:1.9rem;margin:.4em 0}
h2{font-size:1.35rem;margin:1.6em 0 .5em}
h3{font-size:1.1rem;margin:1.2em 0 .4em}
a{color:var(--aksent)}
.topp{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1.5rem;padding:.75rem 1.5rem;background:var(--flate);border-bottom:1px solid var(--linje)}
.topp nav{display:flex;flex-wrap:wrap;gap:1.1rem;flex:1}
.topp nav a,.topp .sprak{text-decoration:none;color:var(--dempet)}
.topp nav a:hover,.topp .sprak:hover{color:var(--tekst)}
.merke{display:inline-flex;align-items:center;gap:.5rem;text-decoration:none}
.ordmerke{font-family:Georgia,'Times New Roman',serif;font-size:1.35rem;white-space:nowrap}
.om-k{color:var(--aksent);font-weight:700}.om-ind{color:var(--tekst)}.om-ex{color:var(--dempet)}
main{max-width:980px;margin:0 auto;padding:1rem 1.5rem 3rem}
.metode{display:grid;grid-template-columns:minmax(0,1fr);gap:2rem}
@media (min-width:1100px){main:has(.metode){max-width:1200px}.metode{grid-template-columns:240px minmax(0,1fr)}.metode .innhold{position:sticky;top:1rem;align-self:start;max-height:95vh;overflow:auto}}
.innhold ul{list-style:none;padding:0;margin:.5rem 0;font-size:.9rem}.innhold li{margin:.25rem 0}
.brodsmuler{font-size:.9rem;color:var(--dempet);margin:.5rem 0 1rem}
.ingress{font-size:1.1rem}
.dempet{color:var(--dempet)}.liten{font-size:.88rem}
.knapper{display:flex;flex-wrap:wrap;gap:.6rem;margin:1rem 0 1.5rem}
a.knapp{display:inline-block;background:var(--aksent);color:#fff;border:1px solid var(--aksent);border-radius:var(--radius);padding:.5rem 1rem;text-decoration:none;font-weight:600}
a.knapp.sekundær{background:var(--flate);color:var(--aksent)}
a.knapp:hover{filter:brightness(1.1)}
a.liten-knapp{padding:.3rem .8rem;font-size:.9rem}
.rull{overflow-x:auto}
.tabell{border-collapse:collapse;margin:.75rem 0 1.25rem;background:var(--flate);font-size:.93rem;font-variant-numeric:tabular-nums}
.tabell caption{text-align:left;font-weight:600;padding:.25rem 0}
.tabell th,.tabell td{border:1px solid var(--linje);padding:.35rem .6rem;text-align:left;vertical-align:top}
.tabell thead th{background:var(--aksent-lys)}
.tabell tbody th{font-weight:500}
.kort-fortalt{min-width:min(100%,520px)}
.merke-tekst{font-weight:600}
.beslutning-grunnlag_for_inngrep{color:var(--fare)}.beslutning-bor_undersokes{color:var(--modell)}.beslutning-ingen_grunn_til_inngrep{color:var(--identitet)}
.panel{background:var(--flate);border:1px solid var(--linje);border-radius:var(--radius);padding:.75rem 1rem;margin:.5rem 0}
.panel h4{margin:.2rem 0 .4rem}
.dommer{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.kildeliste li{margin:.3rem 0;overflow-wrap:anywhere}
.kildeliste li:target{background:var(--modell-bg)}
.kilde-id{font-weight:600}
.saknav{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:1.5rem}
.ordliste div{margin:.8rem 0}.ordliste dt{font-weight:600}.ordliste dd{margin:.15rem 0 0 1rem}.ordliste .formel{color:var(--dempet);font-size:.9rem}
.ordliste div:target{background:var(--modell-bg)}
.kolonner{columns:2 18rem}
.artikkel{max-width:46rem;min-width:0}
.artikkel p.sats{background:var(--flate);border-left:3px solid var(--aksent);padding:.5rem .75rem}
.artikkel blockquote{margin:1rem 0;padding-left:1rem;border-left:3px solid var(--linje);color:var(--dempet)}
.artikkel math[display=block]{display:block;overflow-x:auto;margin:.8rem 0}
.artikkel pre,.artikkel code{font-size:.9em}
.artikkel :target{background:var(--modell-bg)}
.bunn{padding:1rem 1.5rem;font-size:.85rem;color:var(--dempet);border-top:1px solid var(--linje);text-align:center}
`;
