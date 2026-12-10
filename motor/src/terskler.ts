/**
 * Grenseverdier (regnemotoren pkt. 8 i appspesifikasjonen; docs/04_terskler.md;
 * grunnlagsartikkelen del 8). HHI oppgis her i punkter, 0–10 000.
 */
import { tx, type Sprak } from './sprak.js';

export type Utfall = 'presumpsjon' | 'trygg_havn' | 'granskning';

/** Én regel. Regelen slår til når alle oppgitte betingelser holder. */
export interface Terskelregel {
  utfall: Utfall;
  /** HHI etter, punkter: strengt over. */
  hhiOver?: number;
  /** HHI etter, punkter: strengt under. */
  hhiUnder?: number;
  /** ΔHHI, punkter: strengt over. */
  deltaOver?: number;
  /** ΔHHI, punkter: strengt under. */
  deltaUnder?: number;
  /** Partenes samlede andel etter (0–1): strengt under. */
  samletAndelUnder?: number;
  /** Største andel etter (0–1): strengt over. */
  storsteAndelOver?: number;
  tekst: string;
}

export interface Nivaband {
  /** Nedre grense i punkter (inklusiv). */
  fra: number;
  /** Øvre grense i punkter (eksklusiv); null = ingen. */
  til: number | null;
  navn: string;
}

export interface Terskelsett {
  id: string;
  navn: string;
  /** Presumpsjoner (USA) eller trygge havner (EU). */
  type: 'presumpsjon' | 'trygg_havn';
  status: string;
  kilde: string;
  /** Merknad som skal vises sammen med vurderingen. */
  merknad?: string;
  nivaer: Nivaband[];
  regler: Terskelregel[];
  /** Trygge havner gjelder ikke når en part har minst denne andelen før (0–1). */
  unntakPartMinst?: number;
}

export const TERSKELSETT: Record<'eu2004' | 'eu2026' | 'usa2010' | 'usa2023', Terskelsett> = {
  eu2004: {
    id: 'eu2004',
    navn: 'EU 2004',
    type: 'trygg_havn',
    status: 'Gjeldende til nye retningslinjer vedtas.',
    kilde: 'Retningslinjer for horisontale fusjoner 2004/C 31/03; docs/04_terskler.md',
    merknad:
      'EU-praksis som Konkurransetilsynet viser til. Norge har ingen egne tallfestede HHI-terskler. Trygge havner er ikke presumpsjoner: over grensen følger ingen presumpsjon for skade.',
    nivaer: [
      { fra: 0, til: 1000, navn: 'under 1 000' },
      { fra: 1000, til: 2000, navn: '1 000–2 000' },
      { fra: 2000, til: null, navn: 'over 2 000' },
    ],
    regler: [
      { utfall: 'trygg_havn', hhiUnder: 1000, tekst: 'HHI etter under 1 000.' },
      { utfall: 'trygg_havn', hhiOver: 1000, hhiUnder: 2000, deltaUnder: 250, tekst: 'HHI etter 1 000–2 000 og økning under 250.' },
      { utfall: 'trygg_havn', hhiOver: 2000, deltaUnder: 150, tekst: 'HHI etter over 2 000 og økning under 150.' },
      { utfall: 'trygg_havn', samletAndelUnder: 0.25, tekst: 'Samlet andel under 25 %.' },
    ],
    unntakPartMinst: 0.5,
  },
  eu2026: {
    id: 'eu2026',
    navn: 'EU 2026',
    type: 'trygg_havn',
    status: 'Vedtatt 7. desember 2026 (C(2026) 8802 final), gjelder saker meldt fra 1. januar 2027. Erstatter retningslinjene fra 2004 og 2008.',
    kilde: 'Europakommisjonen, retningslinjer for fusjoner, C(2026) 8802 final, pkt. 133; docs/04_terskler.md',
    merknad: 'EU-praksis som Konkurransetilsynet viser til. Kategorien «over 2 000 med økning under 150» er fjernet sammenlignet med 2004.',
    nivaer: [
      { fra: 0, til: 1000, navn: 'under 1 000' },
      { fra: 1000, til: 2000, navn: '1 000–2 000' },
      { fra: 2000, til: null, navn: 'over 2 000' },
    ],
    regler: [
      { utfall: 'trygg_havn', samletAndelUnder: 0.25, tekst: 'Samlet andel under 25 %.' },
      { utfall: 'trygg_havn', samletAndelUnder: 0.5, deltaUnder: 150, tekst: 'Samlet andel under 50 % og økning under 150.' },
      { utfall: 'trygg_havn', hhiUnder: 1000, tekst: 'HHI etter under 1 000.' },
      { utfall: 'trygg_havn', hhiOver: 1000, hhiUnder: 2000, deltaUnder: 250, tekst: 'HHI etter 1 000–2 000 og økning under 250.' },
    ],
  },
  usa2010: {
    id: 'usa2010',
    navn: 'USA 2010',
    type: 'presumpsjon',
    status: 'Erstattet 2023.',
    kilde: 'Horizontal Merger Guidelines 2010; docs/04_terskler.md',
    nivaer: [
      { fra: 0, til: 1500, navn: 'ukonsentrert' },
      { fra: 1500, til: 2500, navn: 'moderat konsentrert' },
      { fra: 2500, til: null, navn: 'høyt konsentrert' },
    ],
    regler: [
      { utfall: 'granskning', hhiOver: 1500, deltaOver: 100, tekst: 'Moderat eller høyt konsentrert og økning over 100: «warrant scrutiny».' },
      { utfall: 'presumpsjon', hhiOver: 2500, deltaOver: 200, tekst: 'Høyt konsentrert og økning over 200: presumpsjon for økt markedsmakt.' },
    ],
  },
  usa2023: {
    id: 'usa2023',
    navn: 'USA 2023',
    type: 'presumpsjon',
    status: 'Gjeldende; bekreftet av FTC 18. februar 2025.',
    kilde: 'Merger Guidelines 2023; docs/04_terskler.md',
    nivaer: [
      { fra: 0, til: 1800, navn: 'under 1 800' },
      { fra: 1800, til: null, navn: 'høyt konsentrert (over 1 800)' },
    ],
    regler: [
      { utfall: 'presumpsjon', hhiOver: 1800, deltaOver: 100, tekst: 'HHI etter over 1 800 og økning over 100.' },
      { utfall: 'presumpsjon', storsteAndelOver: 0.3, deltaOver: 100, tekst: 'Økning over 100 og en aktør over 30 %.' },
    ],
  },
};

/** Terskelsettene på engelsk. Samme id-er, grenser og regler som TERSKELSETT; bare tekstene er oversatt. */
export const TERSKELSETT_EN: Record<keyof typeof TERSKELSETT, Terskelsett> = {
  eu2004: {
    ...TERSKELSETT.eu2004,
    navn: 'EU 2004',
    status: 'In force until new guidelines are adopted.',
    kilde: 'Guidelines on horizontal mergers 2004/C 31/03; docs/04_terskler.md',
    merknad:
      'EU practice referred to by the Norwegian Competition Authority. Norway has no quantified HHI thresholds of its own. Safe harbours are not presumptions: above the threshold no presumption of harm follows.',
    nivaer: [
      { fra: 0, til: 1000, navn: 'below 1,000' },
      { fra: 1000, til: 2000, navn: '1,000–2,000' },
      { fra: 2000, til: null, navn: 'above 2,000' },
    ],
    regler: [
      { utfall: 'trygg_havn', hhiUnder: 1000, tekst: 'Post-merger HHI below 1,000.' },
      { utfall: 'trygg_havn', hhiOver: 1000, hhiUnder: 2000, deltaUnder: 250, tekst: 'Post-merger HHI 1,000–2,000 and increase below 250.' },
      { utfall: 'trygg_havn', hhiOver: 2000, deltaUnder: 150, tekst: 'Post-merger HHI above 2,000 and increase below 150.' },
      { utfall: 'trygg_havn', samletAndelUnder: 0.25, tekst: 'Combined share below 25%.' },
    ],
  },
  eu2026: {
    ...TERSKELSETT.eu2026,
    navn: 'EU 2026',
    status: 'Adopted 7 December 2026 (C(2026) 8802 final), applies to cases notified from 1 January 2027. Replaces the 2004 and 2008 guidelines.',
    kilde: 'European Commission, merger guidelines, C(2026) 8802 final, para. 133; docs/04_terskler.md',
    merknad:
      'EU practice referred to by the Norwegian Competition Authority. The category “above 2,000 with increase below 150” is removed compared with 2004.',
    nivaer: [
      { fra: 0, til: 1000, navn: 'below 1,000' },
      { fra: 1000, til: 2000, navn: '1,000–2,000' },
      { fra: 2000, til: null, navn: 'above 2,000' },
    ],
    regler: [
      { utfall: 'trygg_havn', samletAndelUnder: 0.25, tekst: 'Combined share below 25%.' },
      { utfall: 'trygg_havn', samletAndelUnder: 0.5, deltaUnder: 150, tekst: 'Combined share below 50% and increase below 150.' },
      { utfall: 'trygg_havn', hhiUnder: 1000, tekst: 'Post-merger HHI below 1,000.' },
      { utfall: 'trygg_havn', hhiOver: 1000, hhiUnder: 2000, deltaUnder: 250, tekst: 'Post-merger HHI 1,000–2,000 and increase below 250.' },
    ],
  },
  usa2010: {
    ...TERSKELSETT.usa2010,
    navn: 'USA 2010',
    status: 'Superseded in 2023.',
    kilde: 'Horizontal Merger Guidelines 2010; docs/04_terskler.md',
    nivaer: [
      { fra: 0, til: 1500, navn: 'unconcentrated' },
      { fra: 1500, til: 2500, navn: 'moderately concentrated' },
      { fra: 2500, til: null, navn: 'highly concentrated' },
    ],
    regler: [
      { utfall: 'granskning', hhiOver: 1500, deltaOver: 100, tekst: 'Moderately or highly concentrated and increase above 100: “warrant scrutiny”.' },
      { utfall: 'presumpsjon', hhiOver: 2500, deltaOver: 200, tekst: 'Highly concentrated and increase above 200: presumed likely to enhance market power.' },
    ],
  },
  usa2023: {
    ...TERSKELSETT.usa2023,
    navn: 'USA 2023',
    status: 'In force; reaffirmed by the FTC on 18 February 2025.',
    kilde: 'Merger Guidelines 2023; docs/04_terskler.md',
    nivaer: [
      { fra: 0, til: 1800, navn: 'below 1,800' },
      { fra: 1800, til: null, navn: 'highly concentrated (above 1,800)' },
    ],
    regler: [
      { utfall: 'presumpsjon', hhiOver: 1800, deltaOver: 100, tekst: 'Post-merger HHI above 1,800 and increase above 100.' },
      { utfall: 'presumpsjon', storsteAndelOver: 0.3, deltaOver: 100, tekst: 'Increase above 100 and one firm above 30%.' },
    ],
  },
};

/** Alle forhåndsvalgte terskelsett på valgt språk. */
export function alleTerskelsett(sprak?: Sprak): Record<keyof typeof TERSKELSETT, Terskelsett> {
  return sprak === 'en' ? TERSKELSETT_EN : TERSKELSETT;
}

/** Standard terskelsett: EU 2004, merket «EU-praksis som Konkurransetilsynet viser til». */
export const STANDARD_TERSKELSETT = TERSKELSETT.eu2026;

/** Entropi-ekvivalenten til en HHI-grense i punkter: h* = ln(10 000/HHI) (sats 12). */
export function entropiEkvivalent(hhiPunkter: number): number {
  return Math.log(10000 / hhiPunkter);
}

/** Alle nivågrensene i settet med entropi-ekvivalenter. */
export function entropiTabell(sett: Terskelsett): { hhi: number; effektiveAktorer: number; hStjerne: number }[] {
  const grenser = new Set<number>();
  for (const b of sett.nivaer) if (b.fra > 0) grenser.add(b.fra);
  for (const r of sett.regler) {
    if (r.hhiOver !== undefined) grenser.add(r.hhiOver);
    if (r.hhiUnder !== undefined) grenser.add(r.hhiUnder);
  }
  return [...grenser]
    .sort((a, b) => a - b)
    .map((h) => ({ hhi: h, effektiveAktorer: 10000 / h, hStjerne: entropiEkvivalent(h) }));
}

/** Hvilket nivåbånd en HHI i punkter ligger i. */
export function nivaband(sett: Terskelsett, hhiPunkter: number): Nivaband {
  return sett.nivaer.find((b) => hhiPunkter >= b.fra && (b.til === null || hhiPunkter < b.til)) ?? sett.nivaer[sett.nivaer.length - 1]!;
}

export interface Endringsdata {
  /** HHI etter, punkter. */
  hhiEtter: number;
  /** ΔHHI, punkter. */
  delta: number;
  /** Partenes samlede andel etter (0–1), ved fusjon. */
  samletAndel?: number;
  /** Største andel etter (0–1). */
  storsteAndel?: number;
  /** Største andel før blant partene (0–1), for EU-unntaket. */
  storstePartFor?: number;
}

export interface Regelutslag {
  regel: Terskelregel;
  slarTil: boolean;
}

export interface Endringsvurdering {
  sett: string;
  navn: string;
  type: Terskelsett['type'];
  nivaEtter: string;
  tryggHavn: boolean | null;
  presumpsjon: boolean | null;
  granskning: boolean | null;
  regler: Regelutslag[];
  /** Forklaring på valgt språk. */
  tekst: string;
  merknad?: string;
}

function slarTil(r: Terskelregel, d: Endringsdata): boolean {
  if (r.hhiOver !== undefined && !(d.hhiEtter > r.hhiOver)) return false;
  if (r.hhiUnder !== undefined && !(d.hhiEtter < r.hhiUnder)) return false;
  if (r.deltaOver !== undefined && !(d.delta > r.deltaOver)) return false;
  if (r.deltaUnder !== undefined && !(d.delta < r.deltaUnder)) return false;
  if (r.samletAndelUnder !== undefined && !(d.samletAndel !== undefined && d.samletAndel < r.samletAndelUnder)) return false;
  if (r.storsteAndelOver !== undefined && !(d.storsteAndel !== undefined && d.storsteAndel > r.storsteAndelOver)) return false;
  return true;
}

/** Teksten når de trygge havnene ikke gjelder fordi en part er for stor før (EU 2004). */
export function unntakTekst(partMinst: number, sprak?: Sprak): string {
  const p = Math.round(partMinst * 100);
  return tx(sprak)(`En part har minst ${p} % før; de trygge havnene gjelder ikke.`, `One party has at least ${p}% before the merger; the safe harbours do not apply.`);
}

/** Vurderer en endring (typisk en horisontal fusjon) mot et terskelsett. */
export function vurderEndring(sett: Terskelsett, d: Endringsdata, sprak?: Sprak): Endringsvurdering {
  const v_ = tx(sprak);
  const regler = sett.regler.map((regel) => ({ regel, slarTil: slarTil(regel, d) }));
  const har = (u: Utfall): boolean | null =>
    sett.regler.some((r) => r.utfall === u) ? regler.some((x) => x.regel.utfall === u && x.slarTil) : null;
  let tryggHavn = har('trygg_havn');
  let merknad = sett.merknad;
  if (tryggHavn && sett.unntakPartMinst !== undefined && (d.storstePartFor ?? 0) >= sett.unntakPartMinst) {
    tryggHavn = false;
    merknad = `${merknad ?? ''} ${unntakTekst(sett.unntakPartMinst, sprak)}`.trim();
  }
  const presumpsjon = har('presumpsjon');
  const granskning = har('granskning');
  const nivaEtter = nivaband(sett, d.hhiEtter).navn;
  let tekst: string;
  if (sett.type === 'trygg_havn')
    tekst = tryggHavn
      ? `${v_('Innenfor en trygg havn', 'Within a safe harbour')} (${regler.filter((x) => x.slarTil).map((x) => x.regel.tekst).join(' ')})`
      : v_(
          'Utenfor de trygge havnene. Det er ingen presumpsjon for skade, men saken kan kreve nærmere vurdering.',
          'Outside the safe harbours. There is no presumption of harm, but the case may call for closer assessment.',
        );
  else
    tekst = presumpsjon
      ? `${v_('Presumpsjon for økt markedsmakt', 'Presumption of enhanced market power')} (${regler
          .filter((x) => x.slarTil && x.regel.utfall === 'presumpsjon')
          .map((x) => x.regel.tekst)
          .join(' ')})`
      : granskning
        ? v_('Ingen presumpsjon, men endringen bør granskes.', 'No presumption, but the change warrants scrutiny.')
        : v_('Ingen presumpsjon.', 'No presumption.');
  const v: Endringsvurdering = { sett: sett.id, navn: sett.navn, type: sett.type, nivaEtter, tryggHavn, presumpsjon, granskning, regler, tekst };
  if (merknad) v.merknad = merknad;
  return v;
}

/**
 * Sonen en endring havner i under et terskelsett, felles for EU og USA:
 * 'trygg_havn': innenfor en trygg havn (EU), eller verken presumpsjon eller «warrant scrutiny» (USA);
 * 'granskning': utenfor de trygge havnene (EU), eller «warrant scrutiny» uten presumpsjon (USA 2010);
 * 'presumpsjon': presumpsjon for skade (bare USA og egne terskler).
 * Kindex-regelen (vurderSak) regner bare 'trygg_havn' som innenfor.
 */
export type Sone = 'trygg_havn' | 'granskning' | 'presumpsjon';

/** Sonen for en endringsvurdering. */
export function sone(v: Pick<Endringsvurdering, 'type' | 'tryggHavn' | 'presumpsjon' | 'granskning'>): Sone {
  if (v.type === 'trygg_havn') return v.tryggHavn ? 'trygg_havn' : 'granskning';
  return v.presumpsjon ? 'presumpsjon' : v.granskning ? 'granskning' : 'trygg_havn';
}

/** Sonen med settets egne ord: trygg havn (EU) eller presumpsjon og «warrant scrutiny» (USA). */
export function soneNavn(type: Terskelsett['type'], s: Sone, sprak?: Sprak): string {
  const v = tx(sprak);
  if (type === 'trygg_havn')
    return s === 'trygg_havn' ? v('Innenfor trygg havn', 'Within a safe harbour') : v('Utenfor de trygge havnene', 'Outside the safe harbours');
  if (s === 'presumpsjon') return v('Presumpsjon for skade', 'Presumption of harm');
  if (s === 'granskning') return v('Bør granskes («warrant scrutiny»)', 'Warrants scrutiny');
  return v('Under tersklene, ingen presumpsjon', 'Below the thresholds, no presumption');
}

export interface Nivavurdering {
  sett: string;
  navn: string;
  /** Nivåbåndet for lav og høy ende av HHI-intervallet (punkter). */
  bandLav: string;
  bandHoy: string;
  /** Sikkert når begge ender gir samme bånd. */
  sikker: boolean;
  /**
   * For hver nivågrense: om h_t er under h* (da er kundemøtt HHI over grensen, sats 12).
   * 'ja' når hele h-intervallet er under, 'nei' når hele er over, 'usikker' ellers.
   */
  entropiflagg: { hhi: number; hStjerne: number; hUnder: 'ja' | 'nei' | 'usikker' }[];
  merknad?: string;
}

/**
 * Vurderer nivået på ett ledd: HHI-intervallet (punkter) mot nivåbåndene, og h_t-intervallet
 * mot entropi-ekvivalentene.
 */
export function vurderNiva(
  sett: Terskelsett,
  hhiPunkter: { lav: number; hoy: number },
  h: { lav: number; hoy: number } | null,
): Nivavurdering {
  const bandLav = nivaband(sett, hhiPunkter.lav).navn;
  const bandHoy = nivaband(sett, hhiPunkter.hoy).navn;
  const entropiflagg = h
    ? entropiTabell(sett).map(({ hhi, hStjerne }) => ({
        hhi,
        hStjerne,
        hUnder: (h.hoy < hStjerne ? 'ja' : h.lav >= hStjerne ? 'nei' : 'usikker') as 'ja' | 'nei' | 'usikker',
      }))
    : [];
  const v: Nivavurdering = { sett: sett.id, navn: sett.navn, bandLav, bandHoy, sikker: bandLav === bandHoy, entropiflagg };
  if (sett.merknad) v.merknad = sett.merknad;
  return v;
}

/**
 * Slår opp et forhåndsvalgt sett på valgt språk, eller returnerer et eget sett uendret (egne
 * sett har teksten brukeren ga dem).
 */
export function terskelsett(valg: keyof typeof TERSKELSETT | Terskelsett, sprak?: Sprak): Terskelsett {
  return typeof valg === 'string' ? alleTerskelsett(sprak)[valg] : valg;
}
