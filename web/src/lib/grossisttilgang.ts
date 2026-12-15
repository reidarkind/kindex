/**
 * Grossisttilgang for uavhengige butikker: dagligvarekjeden 2025 med de uavhengige lagt inn, og
 * scenariene A (i dag), B (åpen tilgang etter forskriftsforslaget) og C (B pluss import).
 * Forskningsnotat: docs/forskning/grossisttilgang_uavhengige.md. Skript: skript/forskning/grossisttilgang.ts.
 *
 * Scenariene er steg (Operasjon), så de samme stegene regnes på siden, i den statiske siden og i
 * «Mine markeder». Alle tall kommer fra motoren (analyser, markupGrense); her regnes ingenting selv.
 */
import { analyser, markupGrense, type Analyse, type Intervall, type Kjede, type Parameterspenn, type Sprak } from '@kindex/motor';
import { beskriv, bruk, byggScenario, unikId, type Operasjon } from './scenario';
import { fmt, prosent, visIntervall } from './format';
import type { LagretMarked, LagretScenario } from './lagring';
import type { Ordbok } from '../i18n/nb';

export const UAVHENGIGE = 'uavhengige';
export const GROSSISTLEDD = 'grossist';
export const KJEDER = ['ng', 'coop', 'rema', 'bunnpris'] as const;

export interface Grossistvalg {
  /** De uavhengiges andel av kjedeleddet (0–1). */
  andel: number;
  /** Andelen av de uavhengiges innkjøp som går via svensk grossist i C (0–1). ANTAKELSE. */
  importandel: number;
}

/** Standard: 0,2 % (NIQs «øvrige»), og 20 % import (ren antakelse). */
export const STANDARDVALG: Grossistvalg = { andel: 0.002, importandel: 0.2 };

export type ScenarioId = 'A' | 'B' | 'C';
export const SCENARIER: ScenarioId[] = ['A', 'B', 'C'];

const navn = (sprak: Sprak | undefined) =>
  sprak === 'en'
    ? { uavh: 'Independent stores', imp: 'Import (Swedish wholesaler)' }
    : { uavh: 'Uavhengige butikker', imp: 'Import (svensk grossist)' };

const klon = (k: Kjede): Kjede => JSON.parse(JSON.stringify(k)) as Kjede;

/**
 * Utgangspunktet: katalogkjeden med «Uavhengige butikker» på kjedeleddet med andel s. De andre
 * kjedene og grossistene skaleres med (1 − s), og Asko får hele de uavhengiges innkjøp. Lenkene fra
 * grossistene til de uavhengige er åpne (lukkingen ligger i scenario A). Grossistleddet får
 * konkurranseformen og ε fra kjedeleddet (2–4, sentralt 2,5) når det er «ukjent»; bare i kopien.
 */
export function medUavhengige(katalog: Kjede, andel: number, sprak?: Sprak, form: 'cournot' | 'logit' = 'cournot'): Kjede {
  const k = klon(katalog);
  const [, gross, kjede] = k.ledd;
  if (!gross || !kjede || gross.id !== GROSSISTLEDD) throw new Error('Forventet dagligvarekjeden leverandør → grossist → kjede.');
  for (const a of kjede.aktorer) a.andel *= 1 - andel;
  kjede.aktorer.push({ id: UAVHENGIGE, navn: navn(sprak).uavh, andel });
  for (const a of gross.aktorer) a.andel *= 1 - andel;
  gross.aktorer.find((a) => a.id === 'asko')!.andel += andel;
  return medForm(k, form);
}

/** Setter konkurranseformen på grossistleddet, med ε (og S₀ for logit) fra kjedeleddet. */
export function medForm(kjede: Kjede, form: 'cournot' | 'logit'): Kjede {
  const k = klon(kjede);
  const gross = k.ledd[1]!;
  gross.konkurranseform = form;
  gross.parameter = { ...epsilon(k), type: 'epsilon' };
  if (form === 'logit') gross.utenforandel = { ...utenforandel(k) };
  else delete gross.utenforandel;
  return k;
}

/** ε-spennet kjedeleddet bruker (2–4, sentralt 2,5 i katalogen). */
export function epsilon(k: Kjede): Parameterspenn {
  const p = k.ledd[2]!.parameter;
  return p ? { min: p.min, max: p.max, ...(p.sentral !== undefined ? { sentral: p.sentral } : {}) } : { min: 2, max: 4, sentral: 2.5 };
}

/** Utenforandelen S₀ kjedeleddet bruker (2–30 %, sentralt 10 % i katalogen). */
export function utenforandel(k: Kjede): Parameterspenn {
  return k.ledd[2]!.utenforandel ?? { min: 0.02, max: 0.3, sentral: 0.1 };
}

/** Stegene for hvert scenario, lagt på utgangspunktet fra medUavhengige. */
export function scenarioSteg(base: Kjede, valg: Grossistvalg, sprak?: Sprak): Record<ScenarioId, Operasjon[]> {
  const s = valg.andel;
  const A: Operasjon[] = [{ type: 'leveringsnekt', t: 1, selger: 'coop-grossist', kjopere: [UAVHENGIGE] }];
  const B: Operasjon[] = [
    { type: 'salg', ledd: GROSSISTLEDD, selger: 'asko', kjoper: 'coop-grossist', andel: s / 3 },
    { type: 'salg', ledd: GROSSISTLEDD, selger: 'asko', kjoper: 'rema-distribusjon', andel: s / 3 },
  ];
  const impNavn = navn(sprak).imp;
  const impId = unikId(base, GROSSISTLEDD, impNavn);
  const C: Operasjon[] =
    valg.importandel > 0
      ? [
          ...B,
          { type: 'nyetablering', ledd: GROSSISTLEDD, navn: impNavn, andel: s * valg.importandel },
          { type: 'leveringsnekt', t: 1, selger: impId, kjopere: [...KJEDER] },
        ]
      : [...B];
  return { A, B, C };
}

export interface Kunderad {
  id: string;
  navn: string;
  /** HHI i kundens leverandørportefølje (0–1). */
  hhi: Intervall;
  /** Nedre markup-grense på salg til kunden: Cournot (Lerner) og logit-Bertrand med ε ((p − c)/p̄). */
  cournot: Intervall;
  logit: Intervall;
}

export interface Scenarioresultat {
  id: ScenarioId;
  kjede: Kjede;
  analyse: Analyse;
  K: Intervall;
  h: Intervall;
  I: Intervall;
  /** Grossistleddets HHI. */
  hhiLedd: Intervall;
  kunder: Kunderad[];
}

export interface Grossistberegning {
  valg: Grossistvalg;
  epsilon: Parameterspenn;
  utenforandel: Parameterspenn;
  /** Katalogkjeden uten de uavhengige. */
  katalogK: Intervall;
  scenarier: Scenarioresultat[];
  /** Monopolgulvet (HHI_j = 1) for hver form: 1/ε for begge. */
  monopol: { cournot: Intervall; logit: Intervall };
}

/**
 * Markup-grensen på salg til én kunde j: m(HHI_j) med motorens markupGrense, med hver kunde som
 * sitt eget marked med samme etterspørselselastisitet ε.
 *
 * Cournot: med kundevis konkurranse er andelsvektet Lerner på salg til j eksakt HHI_j/ε
 * (grunnlagsartikkelen sats 7, brukt per kunde). Ved HHI_j = 1 er gulvet 1/ε.
 *
 * Logit-Bertrand, kalibrert per kunde. Motoren har ingen kalibrering per kunde (analyser kalibrerer
 * α·p̄ = ε/(1 − s̄) én gang for leddet, tillegg B.2), så den utledes her fra logit-formlene i del 4.1
 * og tillegg B.2:
 *  - I kunde j sitt marked har selger i andelen s_i av de innvendige kjøpene og S_i = (1 − S₀)s_i av
 *    total etterspørsel, der S₀ er utenforandelen. Innvendig etterspørsel er (1 − S₀) = Σe^(δ−αp)/(1 + Σe^(δ−αp)),
 *    så elastisiteten til kundens samlede kjøp når alle prisene stiger likt, er α·p̄·S₀.
 *  - Setter vi denne lik ε, samme etterspørselselastisitet som i Cournot, blir α·p̄ = ε/S₀.
 *  - Markupen til selger i er α(p − c) = 1/(1 − S_i) (del 4.1), altså (p − c)/p̄ = S₀/(ε(1 − (1 − S₀)s_i)).
 *    Funksjonen er stigende og konveks i s_i, så sats 5 gir gulvet m(HHI_j) = S₀/(ε(1 − (1 − S₀)HHI_j)).
 *  - Ved HHI_j = 1 er gulvet S₀/(ε·S₀) = 1/ε, som under Cournot. Med flere leverandører er det lavere
 *    enn HHI_j/ε og avhenger av S₀.
 * Dette er motorens markupFunksjon for logit med ε når s̄ settes lik 1 − S₀, så grensen regnes med
 * markupGrense for fast S₀. Gulvet stiger i S₀ (for HHI_j < 1) og faller i ε, så det nedre tallet
 * tar S₀-min og ε-maks, det øvre S₀-maks og ε-min, og punktet de sentrale verdiene.
 * (B.2-kalibreringen per kunde, med ε som snittets egenpriselastisitet, gir i stedet 1/ε for alle HHI_j
 * og skiller ikke monopol fra flere leverandører; den er derfor ikke brukt.)
 */
export function kundegrense(form: 'cournot' | 'logit', hhi: Intervall, eps: Parameterspenn, S0: Parameterspenn): Intervall {
  if (form === 'cournot') return markupGrense('cournot', hhi, eps);
  const ved = (s0: number) => markupGrense('logit', hhi, { ...eps, type: 'epsilon' }, { min: s0, max: s0, sentral: s0 }, { lav: 1 - s0, hoy: 1 - s0, punkt: 1 - s0 });
  const lav = ved(S0.min).lav;
  const hoy = ved(S0.max).hoy;
  const punkt = ved(S0.sentral ?? S0.min).punkt;
  return { lav, hoy, ...(punkt !== undefined ? { punkt } : {}) };
}

const iv = (t: { verdi: Intervall } | null | undefined): Intervall => {
  if (!t) throw new Error('Motoren ga ikke tallet.');
  return t.verdi;
};

/** Regner tabellen: K, h₁, I₁, kundemøtt HHI og markup-grensene per kunde, for A, B og C. */
export function beregn(katalog: Kjede, valg: Grossistvalg = STANDARDVALG, sprak?: Sprak): Grossistberegning {
  const base = medUavhengige(katalog, valg.andel, sprak);
  const steg = scenarioSteg(base, valg, sprak);
  const eps = epsilon(katalog);
  const S0 = utenforandel(katalog);
  const ka = analyser(katalog, { sprak: sprak ?? 'nb', medKobling: false });
  if (ka.status !== 'ok') throw new Error(ka.feil.map((f) => f.tekst).join('; '));
  const scenarier = SCENARIER.map((id): Scenarioresultat => {
    const r = byggScenario(base, steg[id], sprak);
    if ('feil' in r) throw new Error(`Scenario ${id}: ${r.feil}`);
    const a = analyser(r.kjede, { sprak: sprak ?? 'nb', medKobling: false });
    if (a.status !== 'ok') throw new Error(`Scenario ${id}: ${a.feil.map((f) => f.tekst).join('; ')}`);
    const L = a.ledd[1]!;
    const hhiLedd = iv(L.HHI);
    const kunder = [...KJEDER, UAVHENGIGE].map((kid): Kunderad => {
      const p = a.leddpar[1]!.perKunde.find((x) => x.id === kid)!;
      const hhi = iv(p.hhi);
      return {
        id: kid,
        navn: r.kjede.ledd[2]!.aktorer.find((x) => x.id === kid)!.navn,
        hhi,
        cournot: kundegrense('cournot', hhi, eps, S0),
        logit: kundegrense('logit', hhi, eps, S0),
      };
    });
    return { id, kjede: r.kjede, analyse: a, K: iv(a.kjedemal.K), h: iv(L.h), I: iv(L.I), hhiLedd, kunder };
  });
  const en = { lav: 1, hoy: 1, punkt: 1 };
  return {
    valg,
    epsilon: eps,
    utenforandel: S0,
    katalogK: iv(ka.kjedemal.K),
    scenarier,
    monopol: { cournot: kundegrense('cournot', en, eps, S0), logit: kundegrense('logit', en, eps, S0) },
  };
}

/* ------------------------------------------------------------------ visning ---- */

export type Tekstdel =
  | { type: 'tekst'; tekst: string }
  | { type: 'kilde'; nr: number; side?: string }
  | { type: 'metode'; anker: string; tekst: string };

/** Deler en tekst fra ordboken: «[3, s. 13]» er en kildehenvisning, «{del-5-2|tekst}» en lenke til metoden. */
export function tekstdeler(s: string): Tekstdel[] {
  const ut: Tekstdel[] = [];
  let i = 0;
  for (const m of s.matchAll(/\[(\d+)(?:, ([^\]]+))?\]|\{([a-z0-9-]+)\|([^}]+)\}/g)) {
    if (m.index! > i) ut.push({ type: 'tekst', tekst: s.slice(i, m.index) });
    if (m[1]) ut.push({ type: 'kilde', nr: Number(m[1]), ...(m[2] ? { side: m[2] } : {}) });
    else ut.push({ type: 'metode', anker: m[3]!, tekst: m[4]! });
    i = m.index! + m[0].length;
  }
  if (i < s.length) ut.push({ type: 'tekst', tekst: s.slice(i) });
  return ut;
}

export interface Tabellrad {
  id: string;
  etikett: string;
  /** Overskriftsrad for en gruppe (ingen celler). */
  gruppe?: boolean;
  celler: string[];
}

/** Spennet som tekst, f.eks. «2–4 (2,5)». */
export function spenn(p: Parameterspenn, prosentvis = false): string {
  const f = (x: number) => (prosentvis ? prosent(x, 0) : fmt(x, Number.isInteger(x) ? 0 : 1));
  return `${f(p.min)}–${f(p.max)} (${f(p.sentral ?? p.min)})`;
}

/** Radene i tabellen, med tallene formatert på gjeldende språk (settTallsprak). */
export function tabellrader(b: Grossistberegning, o: Ordbok): Tabellrad[] {
  const r = o.grossist.rad;
  const per = (f: (s: Scenarioresultat) => string) => b.scenarier.map(f);
  const kunde = (s: Scenarioresultat, id: string) => s.kunder.find((k) => k.id === id)!;
  const kunderad = (form: 'cournot' | 'logit') =>
    [UAVHENGIGE, ...KJEDER].map((id) => ({
      id: `${form}-${id}`,
      etikett: id === UAVHENGIGE ? r.uavh : kunde(b.scenarier[0]!, id).navn,
      celler: per((s) => visIntervall(kunde(s, id)[form], { desimaler: 3 })),
    }));
  return [
    { id: 'K', etikett: r.K, celler: per((s) => visIntervall(s.K, { desimaler: 3 })) },
    { id: 'h', etikett: r.h, celler: per((s) => visIntervall(s.h, { desimaler: 4 })) },
    { id: 'I', etikett: r.I, celler: per((s) => visIntervall(s.I, { desimaler: 4 })) },
    { id: 'hhi', etikett: r.hhi, celler: per((s) => visIntervall(kunde(s, UAVHENGIGE).hhi, { skala: 10000, desimaler: 0 })) },
    { id: 'cournot', etikett: r.cournot, gruppe: true, celler: [] },
    ...kunderad('cournot'),
    { id: 'logit', etikett: r.logit, gruppe: true, celler: [] },
    ...kunderad('logit'),
  ];
}

/**
 * Markedet som lagres i «Mine markeder»: utgangspunktet (med Cournot og ε på grossistleddet) og
 * scenariene A–C som steg, så brukeren kan endre andelen, importandelen og ε.
 */
export function lagretMarked(katalogKopi: Kjede, valg: Grossistvalg, sprak: Sprak, o: Ordbok, ny: () => string): LagretMarked {
  const base = medUavhengige(katalogKopi, valg.andel, sprak);
  base.navn = o.grossist.tittel;
  const steg = scenarioSteg(base, valg, sprak);
  const navn = { A: o.grossist.kolonne.A, B: o.grossist.kolonne.B, C: o.grossist.kolonne.C };
  return {
    id: ny(),
    navn: `${o.grossist.kort} ${katalogKopi.aar}`,
    endret: '',
    kjede: base,
    scenarier: SCENARIER.map((id): LagretScenario => {
      let k = base;
      const endringer = steg[id].map((op) => {
        const tekst = beskriv(k, op, o);
        k = bruk(k, op, sprak);
        return tekst;
      });
      return { id: ny(), navn: navn[id], kjede: k, endringer, steg: steg[id], vis: true };
    }),
  };
}
