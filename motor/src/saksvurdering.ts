/**
 * Kindex-beslutningen for en konkurransesak (saksbiblioteket, data/saker/README.md).
 *
 * `vurderSak` legger scenariene i saken på kjeden, måler hvert fusjonssteg mot terskelsettet som
 * gjaldt da vedtaket ble fattet (ΔHHI, HHI etter, trygg havn eller presumpsjon), simulerer
 * fusjonen og måler de vertikale virkningene (døde lenker, rivalenes kundemøtte HHI). Beslutningen
 * regnes for den meldte transaksjonen (det første scenariet), eller for status quo når saken
 * gjelder en eksisterende struktur (sakstype 'oppsplitting' eller 'atferd').
 *
 * Regelen, i rekkefølge:
 *
 * GRUNNLAG FOR INNGREP når minst én holder:
 *   1. Horisontalt: et fusjonssteg er utenfor terskelsettets trygge havn (USA: presumpsjon eller
 *      «warrant scrutiny») OG simulert andelsvektet snittprisendring ved sentrale parametre > 5 %.
 *   2. Vertikalt: scenariet gir nye døde lenker, eller rivalenes kundemøtte HHI etter er over 2 500
 *      og høyere enn før.
 *   3. Umulig lukking: lukkingen kan ikke oppfylles med andelene (motoren: ingen_tillatt_kobling).
 * INGEN GRUNN TIL INNGREP når alle holder:
 *   - alle fusjonsstegene er innenfor en trygg havn;
 *   - scenariet stenger ingen lenker;
 *   - hver vertikal integrasjon er innenfor den ikke-horisontale trygge havnen (hver part under 30 %
 *     og HHI under 2 000 på begge ledd).
 * BØR UNDERSØKES ellers.
 *
 * Alt er modellanslag: simuleringen holder kostnadene faste, og regelen ser bare på tallene.
 *
 * I ETTERTID (myndighetenIEttertid og kindexIEttertid) dømmes myndighetens vedtak og
 * Kindex-beslutningen mot det som faktisk skjedde (sak.etterpa.utvikling og sak.etterpa.omgjort).
 * Se `ettertidsregel` og kommentarene ved funksjonene.
 */
import type { Ettertidsdom, Kjede, Ledd, Parameterspenn, Sak, Scenariosteg, Utfall, Utvikling } from './modell.js';
import { analyser } from './analyser.js';
import { sammenlign } from './sammenlign.js';
import { simulerFusjon, simulerTiltak, type Simuleringsresultat, type Tiltakssteg } from './simulering.js';
import { utforSteg } from './scenarier.js';
import { eksakt, intervall, tall, type Tall } from './tall.js';
import { sone, soneNavn, terskelsett as slaOppSett, unntakTekst, type Endringsvurdering, type Sone, type Terskelsett, type TerskelsettId } from './terskler.js';
import type { Analyse } from './typer.js';
import { desimal, heltall, tx, type Sprak } from './sprak.js';

export type Beslutning = 'ingen_grunn_til_inngrep' | 'bor_undersokes' | 'grunnlag_for_inngrep';

export type Terskelsettvalg = TerskelsettId | Terskelsett;

/** Grensene i regelen. Endres de, endres beslutningene i saksbiblioteket. */
export const SAKSREGEL = {
  /** Simulert snittprisendring (prosent) over denne gir grunnlag for inngrep utenfor trygg havn. */
  prisgrense: 5,
  /** Rivalenes kundemøtte HHI (0–1) over denne gir grunnlag for inngrep ved lukking. */
  rivalHhi: 0.25,
  /** Den ikke-horisontale trygge havnen: hver part under 30 % … */
  vertikalAndel: 0.3,
  /** … og HHI (0–1) under 0,2 på begge ledd. */
  vertikalHhi: 0.2,
} as const;

export interface Saksvalg {
  sprak?: Sprak;
  /** Overstyrer terskelsettet. Standard: settet som gjaldt da vedtaket ble fattet (`sakensTerskelsett`). */
  terskelsett?: Terskelsettvalg;
}

export interface Fusjonsnokkeltall {
  ledd: string;
  leddNavn: string;
  parter: string[];
  /** HHI på leddet rett før steget. */
  hhiFor: Tall;
  deltaHHI: Tall;
  hhiEtter: Tall;
  /** Innenfor trygg havn (EU) eller under presumpsjon og granskning (USA). Samme som sone === 'trygg_havn'. */
  tryggHavn: boolean;
  /** Sonen under terskelsettet (null når andelene på leddet ikke endret seg). */
  sone: Sone | null;
  /** Sonen med settets egne ord, på valgt språk. */
  soneTekst: string;
  /** Nivåbåndet HHI etter havner i. */
  nivaEtter: string;
  /** Tekstene til reglene i settet som slår til (trygge havner i EU, presumpsjoner og granskning i USA). */
  regler: string[];
  /** Sonen er den samme i begge ender av HHI-intervallet (ufullstendige data). */
  sikker: boolean;
  /** Terskelsettets tekst om endringen. */
  terskeltekst: string;
  /** Simulert andelsvektet snittprisendring (prosent), med spenn over parameterrutenettet. */
  snittprisendring: Tall | null;
  /** Partenes egen prisendring (prosent, andelsvektet). */
  parterPrisendring: Tall | null;
  /** Tap i konsumentoverskudd, prosent av omsetningen i markedet. */
  tapProsent: Tall | null;
  /** Tap i mill. kr per år, når leddet har markedsstørrelse. */
  tapMnok: Tall | null;
  kompenserende: Tall | null;
  /** Hvorfor det ikke er simulert (f.eks. ukjent konkurranseform). */
  ingenSimulering?: string;
}

/**
 * Fusjon og salg (tiltak) på samme ledd i ett scenario, simulert samlet (simulerTiltak). Til
 * sammenligning med fusjonen alene (Fusjonsnokkeltall). Alle tallene er modellanslag.
 */
export interface Tiltaksnokkeltall {
  ledd: string;
  leddNavn: string;
  /** Salgene på leddet, med andel av leddet (0–1). */
  salg: { selger: string; kjoper: string; andel: number }[];
  /** Den fusjonerte aktøren etter salgene (den siste fusjonen på leddet). */
  fusjonert: string;
  /** ΔHHI fra før det første steget til etter alle stegene på leddet. */
  deltaHHI: Tall;
  /** Simulert andelsvektet snittprisendring med salgene (prosent). */
  snittprisendring: Tall | null;
  /** Snittprisendringen for fusjonen alene, som i Fusjonsnokkeltall (prosent). */
  utenTiltak: Tall | null;
  /** Den fusjonerte aktørens egen prisendring med salgene (prosent, andelsvektet over delene den eier). */
  parterPrisendring: Tall | null;
  tapProsent: Tall | null;
  tapMnok: Tall | null;
  kompenserende: Tall | null;
  ingenSimulering?: string;
}

export interface Vertikalnokkeltall {
  /** Leddparet (ledd t → t + 1). */
  t: number;
  nyeDodeLenker: number;
  dodeLenkerEtter: number;
  /** Høyeste kundemøtte HHI (0–1) blant kunder utenfor integrerte konsern, før og etter. */
  rivalHhiFor: number;
  rivalHhiEtter: Tall | null;
  /** Kunden med høyest rival-HHI etter. */
  rivalMaks: string;
}

export interface Scenarionokkeltall {
  id: string;
  /** 'umulig_lukking': lukkingen kan ikke oppfylles med andelene. */
  status: 'ok' | 'umulig_lukking' | 'feil';
  feil?: string;
  fusjoner: Fusjonsnokkeltall[];
  /** Fusjon med salg (tiltak) på samme ledd, simulert samlet. Tom uten salg på et ledd med fusjon. */
  tiltak: Tiltaksnokkeltall[];
  vertikale: Vertikalnokkeltall[];
  /** Døde lenker i alt etter scenariet. */
  dodeLenker: number;
  /** Scenariet stenger lenker (eksklusivitet, leveringsnekt, lukking, senket tilgang). */
  lukker: boolean;
  /** Alle vertikale integrasjonssteg er innenfor den ikke-horisontale trygge havnen. */
  vertikalTryggHavn: boolean;
  /** HHI per ledd før og etter, fra sammenligningen med kjeden før. */
  ledd: { id: string; navn: string; hhiFor: Tall; hhiEtter: Tall; deltaHHI: Tall; deltah: Tall | null }[];
  deltaK: Tall | null;
  /** Internvolumet (volum innen samme konsern) per leddpar før og etter. */
  internvolum: { t: number; for: Tall | null; etter: Tall | null }[];
  /** Oppsummeringen fra sammenlign(), på valgt språk. */
  oppsummering: string[];
}

export interface Saksbegrunnelse {
  kode:
    | 'horisontal_pris'
    | 'horisontal_under_prisgrense'
    | 'horisontal_tiltak_pris'
    | 'horisontal_tiltak_under_prisgrense'
    | 'horisontal_ukjent_form'
    | 'horisontal_trygg'
    | 'dode_lenker'
    | 'rival_hhi'
    | 'umulig_lukking'
    | 'lukking_uten_skade'
    | 'ingen_stengning'
    | 'vertikal_utenfor'
    | 'vertikal_trygg';
  /** Beslutningen kriteriet peker mot. */
  utslag: Beslutning;
  tekst: string;
  scenario?: string;
  ledd?: string;
  leddpar?: number;
}

export interface Saksvurdering {
  sak: string;
  beslutning: Beslutning;
  /** 'meldt': det første scenariet; 'status_quo': kjeden før (oppsplitting og atferd). */
  grunnlag: 'meldt' | 'status_quo';
  /** Scenariet beslutningen gjelder (tom ved status quo). */
  scenario: string;
  terskelsett: { id: string; navn: string; overstyrt: boolean };
  /** Kriteriene som slo til i retning av beslutningen, med tallene. */
  begrunnelser: Saksbegrunnelse[];
  /** Alle kriteriene som ble vurdert. */
  kriterier: Saksbegrunnelse[];
  scenarier: Scenarionokkeltall[];
  /** Status quo (oppsplitting og atferd): de vertikale tallene i kjeden før. */
  statusQuo?: { vertikale: Vertikalnokkeltall[]; dodeLenker: number; vertikalTryggHavn: boolean };
  klasse: 'modellanslag';
  forklaring: 'saksvurdering';
  /** Kort beskrivelse av regelen på valgt språk. */
  regel: string;
  /** Myndighetens vedtak i ettertid (mangler når saken ikke har etterpa). */
  myndighetenIEttertid?: Ettertidsvurdering;
  /** Kindex-beslutningen (den regnede) i ettertid (mangler når saken ikke har etterpa). */
  kindexIEttertid?: Ettertidsvurdering;
  /**
   * Dommene i ettertid hvis utviklingen hadde vært svekket eller holdt, med samme regel
   * (ettertidHvis). Til «Hva ville avgjort saken?» (etterpa.avgjorende). Mangler uten etterpa.
   */
  hvis?: Record<'svekket' | 'holdt', EttertidHvis>;
}

/** Myndigheten og Kindex i ettertid for én tenkt utvikling. */
export interface EttertidHvis {
  utvikling: Exclude<Utvikling, 'uavklart'>;
  myndigheten: Ettertidsvurdering;
  kindex: Ettertidsvurdering;
}

/** Dommen i ettertid over myndigheten eller Kindex, med regelgrenen som slo til. */
export interface Ettertidsvurdering {
  dom: Ettertidsdom;
  /** Regelgrenen, f.eks. 'omgjort', 'godkjent_svekket', 'grunnlag_holdt_observert'. */
  kode: string;
  /** Begrunnelse generert fra regelen, på valgt språk. */
  begrunnelse: string;
}

/**
 * Terskelsettet som gjaldt da vedtaket ble fattet, etter vedtaksåret. USA (land 'US', FTC eller
 * DOJ): 1982–1991 → usa1982 (også før 1982), 1992–2009 → usa1992, 2010–2022 → usa2010, fra 2023 →
 * usa2023. Ellers (EU, EØS, Norge, Sverige) → eu2004 før 2027 og eu2026 fra 2027. EUs første
 * retningslinjer for horisontale fusjoner kom i 2004 og hadde ingen tallfestede forgjengere, så
 * eu2004 brukes også for saker før 2004.
 */
export function sakensTerskelsett(sak: Pick<Sak, 'aar' | 'land' | 'myndighet'>): TerskelsettId {
  if (erUsa(sak)) return sak.aar < 1992 ? 'usa1982' : sak.aar < 2010 ? 'usa1992' : sak.aar < 2023 ? 'usa2010' : 'usa2023';
  return sak.aar < 2027 ? 'eu2004' : 'eu2026';
}

const erUsa = (sak: Pick<Sak, 'land' | 'myndighet'>): boolean => sak.land === 'US' || sak.myndighet === 'ftc' || sak.myndighet === 'doj';

/** Settene som alltid er med i vurderEtterTerskelsett: de to siste i EU og i USA. */
export const NYERE_TERSKELSETT: TerskelsettId[] = ['eu2004', 'eu2026', 'usa2010', 'usa2023'];

/** De eldre settene per jurisdiksjon, i tidsrekkefølge. */
const ELDRE_USA: TerskelsettId[] = ['usa1982', 'usa1992'];

/**
 * Settene vurderEtterTerskelsett viser for en sak når ingen er valgt: de fire nyere settene, og for
 * en sak med et eldre sett (USA før 2010) også de eldre settene i sakens jurisdiksjon fra og med
 * settet som gjaldt. Tabellen blir da ikke bredere enn nødvendig: en EU-sak og en USA-sak fra 2010
 * eller senere får fire rader, AT&T (1982) seks og Microsoft (2001) fem.
 */
export function terskelsettForSak(sak: Pick<Sak, 'aar' | 'land' | 'myndighet'> | null): TerskelsettId[] {
  if (!sak) return [...NYERE_TERSKELSETT];
  const gjaldt = sakensTerskelsett(sak);
  const i = ELDRE_USA.indexOf(gjaldt);
  const eldre = i >= 0 ? ELDRE_USA.slice(i) : [];
  const usa = NYERE_TERSKELSETT.filter((x) => x.startsWith('usa'));
  const eu = NYERE_TERSKELSETT.filter((x) => x.startsWith('eu'));
  return [...eu, ...eldre, ...usa];
}

const STANDARD_EPS: Parameterspenn = { min: 2, max: 4, sentral: 2.5, type: 'epsilon' };
const STANDARD_S0: Parameterspenn = { min: 0.02, max: 0.3, sentral: 0.1 };

/** Uobservert rest som mange små aktører (høyst 1 % hver), så simuleringen ikke skalerer partene opp. */
function medAtomistiskRest(l: Ledd): Ledd {
  const sum = l.aktorer.reduce((a, x) => a + x.andel, 0);
  const rest = Math.max(0, 1 - sum);
  if (rest < 1e-6) return l;
  const n = Math.ceil(rest / 0.01);
  const ekstra = Array.from({ length: n }, (_, i) => ({ id: `__rest${i}`, navn: 'rest', andel: rest / n }));
  return { ...l, aktorer: [...l.aktorer, ...ekstra], dekningsgrad: 1 };
}

const sentralAv = (p: Parameterspenn): number => p.sentral ?? Math.sqrt(p.min * p.max);

type Simtall = Pick<Fusjonsnokkeltall, 'snittprisendring' | 'parterPrisendring' | 'tapProsent' | 'tapMnok' | 'kompenserende' | 'ingenSimulering'>;

/**
 * Simuleringen på leddet med leddets konkurranseform og parameterspenn (README: «Simuleringen bak
 * regelen»). `kjor` gir resultatet for et parametervalg; `part` er id-en til den fusjonerte. Felles
 * for fusjonen alene (simulerFusjon) og fusjon med salg (simulerTiltak).
 */
function simulerPaLedd(
  L: Ledd,
  part: string,
  sprak: Sprak | undefined,
  kjor: (ledd: Ledd, valg: Parameters<typeof simulerFusjon>[2]) => Simuleringsresultat,
): Simtall {
  const v = tx(sprak);
  const tom = { snittprisendring: null, parterPrisendring: null, tapProsent: null, tapMnok: null, kompenserende: null };
  if (L.konkurranseform === 'ukjent')
    return {
      ...tom,
      ingenSimulering: v(
        `Ingen simulering på ${L.navn}: konkurranseformen er ukjent (f.eks. et innkjøpsledd).`,
        `No simulation at ${L.navn}: the form of competition is unknown (e.g. a purchasing stage).`,
      ),
    };
  const form = L.konkurranseform;
  const parameter = L.parameter ?? STANDARD_EPS;
  const utenforandel = L.utenforandel ?? STANDARD_S0;
  const ledd = medAtomistiskRest(L);
  const basis = { form, ...(form === 'cournot' ? {} : { utenforandel }), markedsstorrelseMnok: 100, ...(sprak ? { sprak } : {}) };
  const r = kjor(ledd, { ...basis, parameter });
  if (r.status === 'feil') return { ...tom, ingenSimulering: v(`Simuleringen feilet på ${L.navn}: ${r.feil}`, `The simulation failed at ${L.navn}: ${r.feil}`) };
  // Partenes egen prisendring: spennet fra rutenettet, punktet ved de sentrale verdiene.
  const parter = r.punkter.map((p) => p.prisendring.find((x) => x.aktor === part)?.prosent).filter((x): x is number => x !== undefined);
  const pe = sentralAv(parameter);
  const ps = sentralAv(utenforandel);
  const midt = kjor(ledd, {
    ...basis,
    parameter: { ...parameter, min: pe, max: pe, sentral: pe },
    ...(form === 'cournot' ? {} : { utenforandel: { min: ps, max: ps, sentral: ps } }),
    rutenett: 1,
  });
  const parterPunkt = midt.status === 'ok' ? midt.punkter[0]?.prisendring.find((x) => x.aktor === part)?.prosent : undefined;
  const merknad = r.snittprisendring.merknad;
  const parterPrisendring = parter.length
    ? tall(intervall(Math.min(...parter), Math.max(...parter), parterPunkt), 'modellanslag', r.snittprisendring.forklaring, v(`Partenes egen prisendring. ${merknad ?? ''}`, `The parties’ own price change. ${merknad ?? ''}`).trim())
    : null;
  const tapProsent = r.tap ? { ...r.tap, merknad: v(`Prosent av omsetningen i markedet. ${merknad ?? ''}`, `Percent of market revenue. ${merknad ?? ''}`).trim() } : null;
  let tapMnok: Tall | null = null;
  if (r.tap && L.markedsstorrelseMnok) {
    const m = L.markedsstorrelseMnok / 100;
    const iv = r.tap.verdi;
    tapMnok = tall(
      intervall((iv.lav ?? NaN) * m, (iv.hoy ?? NaN) * m, iv.punkt === undefined ? undefined : iv.punkt * m),
      'modellanslag',
      r.tap.forklaring,
      v(`Mill. kr per år, markedsstørrelse ${heltall(L.markedsstorrelseMnok, sprak)} mill. kr.`, `NOK million per year, market size NOK ${heltall(L.markedsstorrelseMnok, sprak)} million.`),
    );
  }
  return { snittprisendring: r.snittprisendring, parterPrisendring, tapProsent, tapMnok, kompenserende: r.kompenserendeKostnadsreduksjon };
}

function simuler(k: Kjede, s: Extract<Scenariosteg, { type: 'horisontal_fusjon' }>, sprak: Sprak | undefined): Simtall {
  const L = k.ledd.find((l) => l.id === s.ledd)!;
  return simulerPaLedd(L, s.ny, sprak, (ledd, valg) => simulerFusjon(ledd, s.aktorer, valg, { id: s.ny, navn: s.ny }));
}

/**
 * Fusjonen og salgene på leddet simulert samlet (simulerTiltak), med samme form, parametre og
 * uobserverte rest som fusjonen alene. `L` er leddet før det første av stegene; `utenTiltak` er
 * snittprisen for fusjonen alene, til sammenligning.
 */
function simulerMedTiltak(L: Ledd, steg: Tiltakssteg[], utenTiltak: Tall | null, sprak: Sprak | undefined): Tiltaksnokkeltall {
  const fusjoner = steg.filter((x): x is Extract<Tiltakssteg, { type: 'fusjon' }> => x.type === 'fusjon');
  const fusjonert = fusjoner.at(-1)?.ny ?? '';
  const salg = steg.flatMap((x) => (x.type === 'salg' ? [{ selger: x.selger, kjoper: x.kjoper, andel: x.andel }] : []));
  // ΔHHI på de observerte andelene (identitet), uavhengig av konkurranseformen.
  const r0 = simulerTiltak(L, steg, { form: 'cournot', parameter: { min: 10, max: 10, type: 'epsilon' }, rutenett: 1, ...(sprak ? { sprak } : {}) });
  const sim = simulerPaLedd(L, fusjonert, sprak, (ledd, valg) => simulerTiltak(ledd, steg, valg));
  return { ledd: L.id, leddNavn: L.navn, salg, fusjonert, deltaHHI: r0.deltaHHI, utenTiltak, ...sim };
}

/** Stegtypene som endrer andelene på et ledd uten å være fusjon eller salg. */
const ANDRE_ANDELSSTEG = new Set<Scenariosteg['type']>(['nyetablering', 'exit', 'oppsplitting']);

/**
 * Leddene i scenariet der en fusjon og minst ett salg kan simuleres samlet (tiltak), med stegene i
 * rekkefølge. Et ledd der andre steg også endrer andelene (nyetablering, exit, oppsplitting), havner
 * i `hindret` i stedet.
 */
function tiltaksledd(steg: Scenariosteg[]): { ledd: Map<string, Tiltakssteg[]>; hindret: Set<string> } {
  const ledd = new Map<string, Tiltakssteg[]>();
  const hindret = new Set<string>();
  const fusjonLedd = new Set(steg.flatMap((x) => (x.type === 'horisontal_fusjon' ? [x.ledd] : [])));
  for (const st of steg) if (st.type === 'salg' && fusjonLedd.has(st.ledd)) ledd.set(st.ledd, []);
  for (const st of steg) {
    if (st.type === 'horisontal_fusjon' && ledd.has(st.ledd)) ledd.get(st.ledd)!.push({ type: 'fusjon', aktorer: [...st.aktorer], ny: st.ny });
    else if (st.type === 'salg' && ledd.has(st.ledd)) ledd.get(st.ledd)!.push({ type: 'salg', selger: st.selger, kjoper: st.kjoper, andel: st.andel });
    else if (ANDRE_ANDELSSTEG.has(st.type) && 'ledd' in st && typeof st.ledd === 'string' && ledd.has(st.ledd)) hindret.add(st.ledd);
  }
  for (const id of hindret) ledd.delete(id);
  return { ledd, hindret };
}

/** Høyeste kundemøtte HHI blant kundene på ledd t + 1 utenfor konsernene i `unntak`. */
function rivalHhi(a: Analyse, k: Kjede, t: number, unntak: Set<string>): { maks: number; tall: Tall | null; id: string } {
  const p = a.leddpar[t];
  let maks = 0;
  let id = '';
  let beste: Tall | null = null;
  if (!p) return { maks, tall: null, id };
  const kunder = new Map(k.ledd[t + 1]!.aktorer.map((x) => [x.id, x]));
  for (const pk of p.perKunde) {
    const x = kunder.get(pk.id);
    if (!x || (x.konsern && unntak.has(x.konsern))) continue;
    const verdi = pk.hhi.verdi.punkt ?? pk.hhi.verdi.hoy ?? 0;
    if (verdi > maks) {
      maks = verdi;
      id = pk.id;
      beste = pk.hhi;
    }
  }
  return { maks, tall: beste, id };
}

/** Konsern som har aktører på begge sider av leddpar t. */
function integrerte(k: Kjede, t: number): Set<string> {
  const opp = new Set(k.ledd[t]!.aktorer.map((x) => x.konsern).filter((x): x is string => !!x));
  return new Set(k.ledd[t + 1]!.aktorer.map((x) => x.konsern).filter((x): x is string => !!x && opp.has(x)));
}

const hhiObs = (l: Ledd): number => l.aktorer.reduce((a, x) => a + x.andel * x.andel, 0);

/** Den ikke-horisontale trygge havnen: hver part under 30 % og HHI under 2 000 på begge ledd. */
function vertikalTrygg(k: Kjede, t: number, oppstrom: string, nedstrom: string): boolean {
  const L0 = k.ledd[t]!;
  const L1 = k.ledd[t + 1]!;
  const a = L0.aktorer.find((x) => x.id === oppstrom)?.andel ?? 0;
  const b = L1.aktorer.find((x) => x.id === nedstrom)?.andel ?? 0;
  return a < SAKSREGEL.vertikalAndel && b < SAKSREGEL.vertikalAndel && hhiObs(L0) < SAKSREGEL.vertikalHhi && hhiObs(L1) < SAKSREGEL.vertikalHhi;
}

/** Regelen i ord, på valgt språk. */
export function saksregel(sprak?: Sprak): string {
  return tx(sprak)(
    'Grunnlag for inngrep: et fusjonssteg utenfor trygg havn med simulert snittpris over 5 %, nye døde lenker, rivalenes kundemøtte HHI over 2 500 og høyere enn før, eller lukking som ikke kan oppfylles. Ingen grunn til inngrep: alle fusjonssteg innenfor trygg havn, ingen stengte lenker og vertikal integrasjon innenfor den ikke-horisontale trygge havnen (hver part under 30 %, HHI under 2 000). Ellers: bør undersøkes.',
    'Grounds for intervention: a merger step outside the safe harbour with a simulated average price increase above 5%, new dead links, rivals’ customer-facing HHI above 2,500 and higher than before, or foreclosure that cannot be met. No grounds for intervention: every merger step within a safe harbour, no closed links and vertical integration within the non-horizontal safe harbour (each party below 30%, HHI below 2,000). Otherwise: should be investigated.',
  );
}

/**
 * Vurderer en sak med Kindex-regelen. Kaster ikke: feil i et scenario gir `status: 'feil'` på
 * scenariet. Feiler den meldte transaksjonen, blir beslutningen «bør undersøkes» med feilen som
 * begrunnelse.
 */
export function vurderSak(sak: Sak, valg: Saksvalg = {}): Saksvurdering {
  const sprak = valg.sprak;
  const r = regnBeslutning(sak, valg.terskelsett ?? sakensTerskelsett(sak), sprak);
  const beslutning = r.beslutning;
  const ut: Saksvurdering = {
    sak: sak.id,
    beslutning,
    grunnlag: r.grunnlag,
    scenario: r.scenario,
    terskelsett: { id: r.sett.id, navn: r.sett.navn, overstyrt: valg.terskelsett !== undefined },
    begrunnelser: r.kriterier.filter((x) => x.utslag === beslutning),
    kriterier: r.kriterier,
    scenarier: r.scenarier,
    klasse: 'modellanslag',
    forklaring: 'saksvurdering',
    regel: saksregel(sprak),
  };
  if (r.statusQuo) ut.statusQuo = r.statusQuo;
  if (sak.etterpa) {
    ut.myndighetenIEttertid = myndighetenIEttertid(sak, sprak);
    ut.kindexIEttertid = kindexIEttertid(sak, beslutning, sprak);
    ut.hvis = {
      svekket: ettertidHvis(sak, 'konkurransen_svekket', beslutning, sprak),
      holdt: ettertidHvis(sak, 'konkurransen_holdt', beslutning, sprak),
    };
  }
  return ut;
}

/**
 * Reglene som slår til i retning av sonen: de trygge havnene innenfor, presumpsjoner og granskning
 * utenfor. Er en trygg havn opphevet av unntaket for en stor part (EU 2004), står unntaket i stedet.
 */
function reglerSomSlarTil(sett: Terskelsett, vurd: Endringsvurdering, s: Sone | null, sprak: Sprak | undefined): string[] {
  const slar = vurd.regler.filter((x) => x.slarTil);
  const iRetning = slar.filter((x) => (s === 'trygg_havn' ? x.regel.utfall === 'trygg_havn' : x.regel.utfall !== 'trygg_havn')).map((x) => x.regel.tekst);
  if (s !== 'trygg_havn' && sett.unntakPartMinst !== undefined && slar.some((x) => x.regel.utfall === 'trygg_havn')) iRetning.push(unntakTekst(sett.unntakPartMinst, sprak));
  return iRetning;
}

/** Det regelen trenger av en sak: kjeden, scenariene og sakstypen (status quo eller meldt). */
export type Sakskjerne = Pick<Sak, 'id' | 'kjede' | 'scenarier' | 'sakstype'>;

type Simulert = Simtall | Tiltaksnokkeltall;

interface Regnet {
  sett: Terskelsett;
  beslutning: Beslutning;
  grunnlag: Saksvurdering['grunnlag'];
  scenario: string;
  kriterier: Saksbegrunnelse[];
  scenarier: Scenarionokkeltall[];
  statusQuo?: Saksvurdering['statusQuo'];
}

/**
 * Kindex-regelen med terskelsettet som parameter. Eneste sted regelen står; vurderSak og
 * vurderEtterTerskelsett kaller begge denne. `simCache` deler simuleringene mellom kall med ulike
 * terskelsett (simuleringen avhenger ikke av settet), nøkkel «scenarioindeks:stegindeks».
 */
function regnBeslutning(sak: Sakskjerne, settValg: Terskelsettvalg, sprak: Sprak | undefined, simCache?: Map<string, Simulert>): Regnet {
  const v = tx(sprak);
  const pkt = (x: number | null | undefined): string => (x === null || x === undefined || Number.isNaN(x) ? '–' : heltall(Math.round(x * 1e4), sprak));
  const pst = (x: number | null | undefined): string => (x === null || x === undefined || Number.isNaN(x) ? '–' : desimal(x, sprak, 1));
  const sett = slaOppSett(settValg, sprak);
  const terskelvalg = { terskelsett: [typeof settValg === 'string' ? settValg : sett], ...(sprak ? { sprak } : {}) };
  const a0 = analyser(sak.kjede, terskelvalg);
  const kriterier: Saksbegrunnelse[] = [];
  const scenarier: Scenarionokkeltall[] = [];
  const forste = sak.scenarier[0];
  const statusQuoSak = sak.sakstype === 'oppsplitting' || sak.sakstype === 'atferd';

  for (const [si, sc] of sak.scenarier.entries()) {
    const ut: Scenarionokkeltall = {
      id: sc.id,
      status: 'ok',
      fusjoner: [],
      tiltak: [],
      vertikale: [],
      dodeLenker: 0,
      lukker: false,
      vertikalTryggHavn: true,
      ledd: [],
      deltaK: null,
      internvolum: [],
      oppsummering: [],
    };
    scenarier.push(ut);
    const teller = sc === forste && !statusQuoSak;
    const legg = (b: Omit<Saksbegrunnelse, 'scenario'>): void => {
      if (teller) kriterier.push({ ...b, scenario: sc.id });
    };
    let k = sak.kjede;
    const konserner = new Set<string>();
    // Fusjon og salg på samme ledd simuleres også samlet (tiltak). Leddet slik det var før det første
    // av stegene, og kriteriene for fusjonene der, som venter på simuleringen med tiltak.
    const tiltakSteg = tiltaksledd(sc.steg);
    const tiltakFor = new Map<string, Ledd>();
    const utsatt: (() => void)[] = [];
    try {
      for (const [ji, st] of sc.steg.entries()) {
        if ((st.type === 'horisontal_fusjon' || st.type === 'salg') && tiltakSteg.ledd.has(st.ledd) && !tiltakFor.has(st.ledd))
          tiltakFor.set(st.ledd, k.ledd.find((l) => l.id === st.ledd)!);
        if (st.type === 'horisontal_fusjon') {
          const etter = utforSteg(k, st, sprak);
          const s1 = sammenlign(k, etter, terskelvalg);
          const t = k.ledd.findIndex((l) => l.id === st.ledd);
          const le = s1.ledd[t];
          const vurd = le?.terskler[0];
          const soneNa = vurd ? sone(vurd) : null;
          const tryggHavn = soneNa === 'trygg_havn';
          const simNokkel = `${si}:${ji}`;
          const sim = (simCache?.get(simNokkel) as Simtall | undefined) ?? simuler(k, st, sprak);
          simCache?.set(simNokkel, sim);
          const leddNavn = k.ledd[t]!.navn;
          const f: Fusjonsnokkeltall = {
            ledd: st.ledd,
            leddNavn,
            parter: [...st.aktorer],
            hhiFor: s1.for.ledd[t]?.HHI ?? tall(eksakt(NaN), 'identitet', 'HHI'),
            deltaHHI: le?.deltaHHI ?? tall(eksakt(NaN), 'identitet', 'delta_hhi'),
            hhiEtter: s1.etter.ledd[t]?.HHI ?? tall(eksakt(NaN), 'identitet', 'HHI'),
            tryggHavn,
            sone: soneNa,
            soneTekst: soneNa ? soneNavn(sett.type, soneNa, sprak) : '',
            nivaEtter: vurd?.nivaEtter ?? '',
            regler: vurd ? reglerSomSlarTil(sett, vurd, soneNa, sprak) : [],
            sikker: vurd?.sikker ?? true,
            terskeltekst: vurd?.tekst ?? '',
            ...sim,
          };
          ut.fusjoner.push(f);
          const dPkt = pkt(f.deltaHHI.verdi.punkt ?? f.deltaHHI.verdi.lav);
          const hPkt = pkt(f.hhiEtter.verdi.punkt ?? f.hhiEtter.verdi.lav);
          const tall_ = v(`ΔHHI ${dPkt} til ${hPkt}`, `ΔHHI ${dPkt} to ${hPkt}`);
          const kriterium = (tiltak: Tiltaksnokkeltall | undefined): void => {
            if (tryggHavn)
              legg({
                kode: 'horisontal_trygg',
                utslag: 'ingen_grunn_til_inngrep',
                ledd: st.ledd,
                tekst: v(`${leddNavn}: ${tall_}, innenfor ${sett.navn}.`, `${leddNavn}: ${tall_}, within ${sett.navn}.`),
              });
            else if (!f.snittprisendring)
              legg({
                kode: 'horisontal_ukjent_form',
                utslag: 'bor_undersokes',
                ledd: st.ledd,
                tekst: v(
                  `${leddNavn}: ${tall_}, utenfor ${sett.navn}. ${f.ingenSimulering ?? ''}`,
                  `${leddNavn}: ${tall_}, outside ${sett.navn}. ${f.ingenSimulering ?? ''}`,
                ).trim(),
              });
            else {
              // Er salg meldt sammen med fusjonen på leddet, er det prisen med salgene som teller.
              const medTiltak = tiltak?.snittprisendring ?? null;
              const sp = (medTiltak ?? f.snittprisendring).verdi;
              const spenn = `${pst(sp.punkt)} % (${pst(sp.lav)}–${pst(sp.hoy)})`;
              const over = (sp.punkt ?? -Infinity) > SAKSREGEL.prisgrense;
              const salg = medTiltak ? v(` med ${tiltak!.salg.length} salg som tiltak`, ` with ${tiltak!.salg.length} divestiture${tiltak!.salg.length === 1 ? '' : 's'} as remedy`) : '';
              legg({
                kode: medTiltak ? (over ? 'horisontal_tiltak_pris' : 'horisontal_tiltak_under_prisgrense') : over ? 'horisontal_pris' : 'horisontal_under_prisgrense',
                utslag: over ? 'grunnlag_for_inngrep' : 'bor_undersokes',
                ledd: st.ledd,
                tekst: over
                  ? v(
                      `${leddNavn}: ${tall_}, utenfor ${sett.navn}, og simulert snittpris${salg} +${spenn}, over grensen på 5 %.`,
                      `${leddNavn}: ${tall_}, outside ${sett.navn}, and simulated average price${salg} +${spenn.replace(' %', '%')}, above the 5% threshold.`,
                    )
                  : v(
                      `${leddNavn}: ${tall_}, utenfor ${sett.navn}, men simulert snittpris${salg} +${spenn}, høyst 5 %.`,
                      `${leddNavn}: ${tall_}, outside ${sett.navn}, but simulated average price${salg} +${spenn.replace(' %', '%')}, at most 5%.`,
                    ),
              });
            }
          };
          if (tiltakSteg.ledd.has(st.ledd)) utsatt.push(() => kriterium(ut.tiltak.find((x) => x.ledd === st.ledd)));
          else kriterium(undefined);
          k = etter;
        } else {
          if (st.type === 'vertikal_integrasjon') {
            konserner.add(st.konsern);
            const trygg = vertikalTrygg(k, st.t, st.oppstrom, st.nedstrom);
            if (!trygg) ut.vertikalTryggHavn = false;
            const a = k.ledd[st.t]!.aktorer.find((x) => x.id === st.oppstrom);
            const b = k.ledd[st.t + 1]!.aktorer.find((x) => x.id === st.nedstrom);
            const tekstTall = v(
              `${a?.navn ?? st.oppstrom} ${pst((a?.andel ?? 0) * 100)} % og ${b?.navn ?? st.nedstrom} ${pst((b?.andel ?? 0) * 100)} %, HHI ${pkt(hhiObs(k.ledd[st.t]!))} og ${pkt(hhiObs(k.ledd[st.t + 1]!))}`,
              `${a?.navn ?? st.oppstrom} ${pst((a?.andel ?? 0) * 100)}% and ${b?.navn ?? st.nedstrom} ${pst((b?.andel ?? 0) * 100)}%, HHI ${pkt(hhiObs(k.ledd[st.t]!))} and ${pkt(hhiObs(k.ledd[st.t + 1]!))}`,
            );
            legg({
              kode: trygg ? 'vertikal_trygg' : 'vertikal_utenfor',
              utslag: trygg ? 'ingen_grunn_til_inngrep' : 'bor_undersokes',
              leddpar: st.t,
              tekst: trygg
                ? v(`Vertikal integrasjon innenfor den ikke-horisontale trygge havnen: ${tekstTall}.`, `Vertical integration within the non-horizontal safe harbour: ${tekstTall}.`)
                : v(
                    `Vertikal integrasjon utenfor den ikke-horisontale trygge havnen (hver part under 30 %, HHI under 2 000): ${tekstTall}.`,
                    `Vertical integration outside the non-horizontal safe harbour (each party below 30%, HHI below 2,000): ${tekstTall}.`,
                  ),
            });
          }
          if (st.type === 'eksklusivavtale' || st.type === 'leveringsnekt' || (st.type === 'vertikal_integrasjon' && st.lukking !== 'ingen')) ut.lukker = true;
          if (st.type === 'tilgang') {
            const gml = k.leddpar[st.t]?.tilgang.find((l) => l.fra === st.fra && l.til === st.til)?.verdi ?? 1;
            if (st.verdi < gml) ut.lukker = true;
          }
          k = utforSteg(k, st, sprak);
        }
      }
      for (const [id, steg] of tiltakSteg.ledd) {
        const L = tiltakFor.get(id);
        if (!L) continue;
        const nokkel = `${si}:tiltak:${id}`;
        const t = (simCache?.get(nokkel) as Tiltaksnokkeltall | undefined) ?? simulerMedTiltak(L, steg, ut.fusjoner.filter((f) => f.ledd === id).at(-1)?.snittprisendring ?? null, sprak);
        simCache?.set(nokkel, t);
        ut.tiltak.push(t);
      }
      for (const id of tiltakSteg.hindret) {
        const L = sak.kjede.ledd.find((l) => l.id === id);
        ut.tiltak.push({
          ledd: id,
          leddNavn: L?.navn ?? id,
          salg: sc.steg.flatMap((x) => (x.type === 'salg' && x.ledd === id ? [{ selger: x.selger, kjoper: x.kjoper, andel: x.andel }] : [])),
          fusjonert: '',
          deltaHHI: tall(eksakt(NaN), 'identitet', 'delta_hhi'),
          snittprisendring: null,
          utenTiltak: null,
          parterPrisendring: null,
          tapProsent: null,
          tapMnok: null,
          kompenserende: null,
          ingenSimulering: v(
            `Fusjon og salg på ${L?.navn ?? id} simuleres ikke samlet: andre steg (nyetablering, exit eller oppsplitting) endrer også andelene på leddet.`,
            `The merger and divestitures at ${L?.navn ?? id} are not simulated together: other steps (entry, exit or breakup) also change the shares at the stage.`,
          ),
        });
      }
      utsatt.forEach((f) => f());
    } catch (e) {
      ut.status = 'feil';
      ut.feil = e instanceof Error ? e.message : String(e);
      continue;
    }

    const s = sammenlign(sak.kjede, k, terskelvalg);
    const a1 = s.etter;
    if (a1.status === 'feil') {
      const umulig = ut.lukker && a1.feil.every((x) => x.kode === 'ingen_tillatt_kobling');
      ut.status = umulig ? 'umulig_lukking' : 'feil';
      ut.feil = a1.feil.map((x) => x.tekst).join(' ');
      if (umulig)
        legg({
          kode: 'umulig_lukking',
          utslag: 'grunnlag_for_inngrep',
          tekst: v(
            `Lukkingen kan ikke oppfylles med andelene: rivalene mangler leverandører med nok volum. ${ut.feil}`,
            `The foreclosure cannot be met with the shares: the rivals lack suppliers with enough volume. ${ut.feil}`,
          ),
        });
      continue;
    }
    ut.oppsummering = s.oppsummering;
    ut.deltaK = s.deltaK;
    ut.internvolum = a1.leddpar.map((p, t) => ({ t, for: a0.leddpar[t]?.internvolum ?? null, etter: p.internvolum }));
    ut.dodeLenker = a1.leddpar.reduce((n, p) => n + p.dodeLenker.length, 0);
    ut.ledd = s.ledd.map((le, t) => ({
      id: le.id,
      navn: le.navn,
      hhiFor: a0.ledd[t]!.HHI,
      hhiEtter: a1.ledd[t]!.HHI,
      deltaHHI: le.deltaHHI,
      deltah: le.deltah,
    }));
    s.leddpar.forEach((p, t) => {
      if (!p.lenker.length && !p.nyeDodeLenker.length && !p.borteDodeLenker.length) return;
      const unntak = new Set([...konserner, ...integrerte(k, t)]);
      const rf = rivalHhi(a0, sak.kjede, t, unntak);
      const re = rivalHhi(a1, k, t, unntak);
      const vt: Vertikalnokkeltall = {
        t,
        nyeDodeLenker: p.nyeDodeLenker.length,
        dodeLenkerEtter: a1.leddpar[t]!.dodeLenker.length,
        rivalHhiFor: rf.maks,
        rivalHhiEtter: re.tall,
        rivalMaks: re.id,
      };
      ut.vertikale.push(vt);
      const navn = `${k.ledd[t]!.navn} → ${k.ledd[t + 1]!.navn}`;
      const kunde = k.ledd[t + 1]!.aktorer.find((x) => x.id === re.id)?.navn ?? re.id;
      if (vt.nyeDodeLenker > 0)
        legg({
          kode: 'dode_lenker',
          utslag: 'grunnlag_for_inngrep',
          leddpar: t,
          tekst: v(`${navn}: ${vt.nyeDodeLenker} nye døde lenker.`, `${navn}: ${vt.nyeDodeLenker} new dead links.`),
        });
      else if (re.maks > SAKSREGEL.rivalHhi && re.maks > rf.maks + 1e-6)
        legg({
          kode: 'rival_hhi',
          utslag: 'grunnlag_for_inngrep',
          leddpar: t,
          tekst: v(
            `${navn}: rivalenes kundemøtte HHI stiger fra ${pkt(rf.maks)} til ${pkt(re.maks)} (${kunde}), over 2 500.`,
            `${navn}: rivals’ customer-facing HHI rises from ${pkt(rf.maks)} to ${pkt(re.maks)} (${kunde}), above 2,500.`,
          ),
        });
      else if (ut.lukker)
        legg({
          kode: 'lukking_uten_skade',
          utslag: 'bor_undersokes',
          leddpar: t,
          tekst: v(
            `${navn}: lenker stenges, men ingen nye døde lenker, og rivalenes kundemøtte HHI er ${pkt(re.maks)} (før ${pkt(rf.maks)}).`,
            `${navn}: links are closed, but there are no new dead links, and rivals’ customer-facing HHI is ${pkt(re.maks)} (before ${pkt(rf.maks)}).`,
          ),
        });
    });
    if (ut.lukker && !ut.vertikale.length)
      legg({
        kode: 'lukking_uten_skade',
        utslag: 'bor_undersokes',
        tekst: v('Scenariet stenger lenker, men uten målbar virkning på tilgangen.', 'The scenario closes links, but with no measurable effect on access.'),
      });
    if (!ut.lukker)
      legg({ kode: 'ingen_stengning', utslag: 'ingen_grunn_til_inngrep', tekst: v('Scenariet stenger ingen lenker.', 'The scenario closes no links.') });
  }

  let statusQuo: Saksvurdering['statusQuo'];
  if (statusQuoSak) {
    const vertikale: Vertikalnokkeltall[] = [];
    let trygg = true;
    sak.kjede.leddpar.forEach((p, t) => {
      for (const a of sak.kjede.ledd[t]!.aktorer)
        for (const b of sak.kjede.ledd[t + 1]!.aktorer)
          if (a.konsern && a.konsern === b.konsern) {
            const ok = vertikalTrygg(sak.kjede, t, a.id, b.id);
            if (!ok) trygg = false;
            const tekstTall = v(
              `${a.navn} ${pst(a.andel * 100)} % og ${b.navn} ${pst(b.andel * 100)} %, HHI ${pkt(hhiObs(sak.kjede.ledd[t]!))} og ${pkt(hhiObs(sak.kjede.ledd[t + 1]!))}`,
              `${a.navn} ${pst(a.andel * 100)}% and ${b.navn} ${pst(b.andel * 100)}%, HHI ${pkt(hhiObs(sak.kjede.ledd[t]!))} and ${pkt(hhiObs(sak.kjede.ledd[t + 1]!))}`,
            );
            kriterier.push({
              kode: ok ? 'vertikal_trygg' : 'vertikal_utenfor',
              utslag: ok ? 'ingen_grunn_til_inngrep' : 'bor_undersokes',
              leddpar: t,
              tekst: ok
                ? v(`${a.konsern} er integrert innenfor den ikke-horisontale trygge havnen: ${tekstTall}.`, `${a.konsern} is integrated within the non-horizontal safe harbour: ${tekstTall}.`)
                : v(
                    `${a.konsern} er integrert utenfor den ikke-horisontale trygge havnen (hver part under 30 %, HHI under 2 000): ${tekstTall}.`,
                    `${a.konsern} is integrated outside the non-horizontal safe harbour (each party below 30%, HHI below 2,000): ${tekstTall}.`,
                  ),
            });
          }
      if (!p.tilgang.some((l) => l.verdi < 1)) return;
      const r = rivalHhi(a0, sak.kjede, t, integrerte(sak.kjede, t));
      const dode = a0.leddpar[t]?.dodeLenker.length ?? 0;
      vertikale.push({ t, nyeDodeLenker: dode, dodeLenkerEtter: dode, rivalHhiFor: 0, rivalHhiEtter: r.tall, rivalMaks: r.id });
      const navn = `${sak.kjede.ledd[t]!.navn} → ${sak.kjede.ledd[t + 1]!.navn}`;
      const kunde = sak.kjede.ledd[t + 1]!.aktorer.find((x) => x.id === r.id)?.navn ?? r.id;
      if (dode > 0)
        kriterier.push({ kode: 'dode_lenker', utslag: 'grunnlag_for_inngrep', leddpar: t, tekst: v(`${navn}: ${dode} døde lenker i dagens struktur.`, `${navn}: ${dode} dead links in the current structure.`) });
      else if (r.maks > SAKSREGEL.rivalHhi)
        kriterier.push({
          kode: 'rival_hhi',
          utslag: 'grunnlag_for_inngrep',
          leddpar: t,
          tekst: v(
            `${navn}: stengte lenker gir rivalenes kundemøtte HHI ${pkt(r.maks)} (${kunde}), over 2 500.`,
            `${navn}: closed links give rivals’ customer-facing HHI ${pkt(r.maks)} (${kunde}), above 2,500.`,
          ),
        });
      else
        kriterier.push({
          kode: 'lukking_uten_skade',
          utslag: 'bor_undersokes',
          leddpar: t,
          tekst: v(
            `${navn}: lenker er stengt, men uten døde lenker, og rivalenes kundemøtte HHI er ${pkt(r.maks)}.`,
            `${navn}: links are closed, but without dead links, and rivals’ customer-facing HHI is ${pkt(r.maks)}.`,
          ),
        });
    });
    if (!vertikale.length)
      kriterier.push({ kode: 'ingen_stengning', utslag: 'ingen_grunn_til_inngrep', tekst: v('Ingen lenker er stengt i dagens struktur.', 'No links are closed in the current structure.') });
    statusQuo = { vertikale, dodeLenker: a0.leddpar.reduce((n, p) => n + p.dodeLenker.length, 0), vertikalTryggHavn: trygg };
  } else if (forste) {
    const sc = scenarier[0]!;
    if (sc.status === 'feil')
      kriterier.push({
        kode: 'lukking_uten_skade',
        utslag: 'bor_undersokes',
        scenario: sc.id,
        tekst: v(`Scenariet kunne ikke regnes: ${sc.feil ?? ''}`, `The scenario could not be computed: ${sc.feil ?? ''}`),
      });
  }

  const beslutning: Beslutning = kriterier.some((x) => x.utslag === 'grunnlag_for_inngrep')
    ? 'grunnlag_for_inngrep'
    : kriterier.some((x) => x.utslag === 'bor_undersokes')
      ? 'bor_undersokes'
      : 'ingen_grunn_til_inngrep';

  const ut: Regnet = {
    sett,
    beslutning,
    grunnlag: statusQuoSak ? 'status_quo' : 'meldt',
    scenario: statusQuoSak ? '' : (forste?.id ?? ''),
    kriterier,
    scenarier,
  };
  if (statusQuo) ut.statusQuo = statusQuo;
  return ut;
}

// ---------------------------------------------------------------------------------------------
// Samme sak under alle terskelsettene
// ---------------------------------------------------------------------------------------------

/** Ett fusjonssteg under ett terskelsett. */
export type Fusjonssone = Pick<
  Fusjonsnokkeltall,
  'ledd' | 'leddNavn' | 'parter' | 'hhiFor' | 'hhiEtter' | 'deltaHHI' | 'sone' | 'soneTekst' | 'nivaEtter' | 'regler' | 'sikker' | 'terskeltekst'
>;

/** Saken eller scenariet under ett terskelsett. */
export interface Terskelsettrad {
  sett: { id: string; navn: string; type: Terskelsett['type']; egne: boolean };
  /** Settet som gjaldt da vedtaket ble fattet (sakensTerskelsett). Alltid false uten sak. */
  gjaldt: boolean;
  /** Fusjonsstegene i det vurderte scenariet, i rekkefølge. Tom ved status quo og uten fusjon. */
  fusjoner: Fusjonssone[];
  /** Den strengeste sonen blant fusjonsstegene (presumpsjon > granskning > trygg havn); null uten fusjon. */
  sone: Sone | null;
  soneTekst: string | null;
  /** Alle fusjonsstegene har samme sone i begge ender av HHI-intervallet. */
  sikker: boolean;
  /** Kindex-beslutningen med dette settet (samme regel som vurderSak). */
  beslutning: Beslutning;
  begrunnelser: Saksbegrunnelse[];
}

export interface Terskelsettvurdering {
  sak: string;
  grunnlag: Saksvurdering['grunnlag'];
  scenario: string;
  rader: Terskelsettrad[];
  /** Ingen fusjonssteg i det vurderte scenariet (status quo eller bare vertikale steg): HHI-sonene gjelder ikke. */
  utenSoner: boolean;
  /** Beslutningen er ikke den samme under alle settene. */
  ulikBeslutning: boolean;
  /** Sonen er ikke den samme under alle settene. */
  ulikSone: boolean;
}

export interface Terskelsettvalg2 {
  sprak?: Sprak;
  /**
   * De forhåndsvalgte settene som skal med, i rekkefølge. Standard: terskelsettForSak (de fire
   * nyere settene, og for eldre USA-saker de eldre USA-settene fra settet som gjaldt).
   */
  sett?: TerskelsettId[];
  /** Brukerens egne terskler, som egne rader etter de forhåndsvalgte. */
  egne?: Terskelsett[];
}

const SONEORDEN: Record<Sone, number> = { trygg_havn: 0, granskning: 1, presumpsjon: 2 };

const harSaksdata = (sak: Sak | Sakskjerne): sak is Sak => 'aar' in sak && 'myndighet' in sak && 'land' in sak;

/**
 * Saken (eller et scenario, se vurderScenarioEtterTerskelsett) under hvert terskelsett: HHI før og
 * etter, ΔHHI, sonen med settets egne ord, reglene som slår til og Kindex-beslutningen med settet
 * byttet inn. Regelen er den samme som i vurderSak (regnBeslutning); simuleringene regnes én gang.
 * Raden for settet som gjaldt for saken, gir samme beslutning som vurderSak(sak).
 */
export function vurderEtterTerskelsett(sak: Sak | Sakskjerne, valg: Terskelsettvalg2 = {}): Terskelsettvurdering {
  const sprak = valg.sprak;
  const gjaldt = harSaksdata(sak) ? sakensTerskelsett(sak) : null;
  const simCache = new Map<string, Simulert>();
  const settene: Terskelsettvalg[] = [...(valg.sett ?? terskelsettForSak(harSaksdata(sak) ? sak : null)), ...(valg.egne ?? [])];
  let grunnlag: Saksvurdering['grunnlag'] = 'meldt';
  let scenario = '';
  const rader = settene.map((sv): Terskelsettrad => {
    const r = regnBeslutning(sak, sv, sprak, simCache);
    grunnlag = r.grunnlag;
    scenario = r.scenario;
    const sc = r.grunnlag === 'meldt' ? r.scenarier[0] : undefined;
    const fusjoner: Fusjonssone[] = (sc?.fusjoner ?? []).map((f) => ({
      ledd: f.ledd,
      leddNavn: f.leddNavn,
      parter: f.parter,
      hhiFor: f.hhiFor,
      hhiEtter: f.hhiEtter,
      deltaHHI: f.deltaHHI,
      sone: f.sone,
      soneTekst: f.soneTekst,
      nivaEtter: f.nivaEtter,
      regler: f.regler,
      sikker: f.sikker,
      terskeltekst: f.terskeltekst,
    }));
    const soner = fusjoner.map((f) => f.sone).filter((x): x is Sone => x !== null);
    const verst = soner.length ? soner.reduce((a, b) => (SONEORDEN[b] > SONEORDEN[a] ? b : a)) : null;
    return {
      sett: { id: r.sett.id, navn: r.sett.navn, type: r.sett.type, egne: typeof sv !== 'string' },
      gjaldt: typeof sv === 'string' && sv === gjaldt,
      fusjoner,
      sone: verst,
      soneTekst: verst ? soneNavn(r.sett.type, verst, sprak) : null,
      sikker: fusjoner.every((f) => f.sikker),
      beslutning: r.beslutning,
      begrunnelser: r.kriterier.filter((x) => x.utslag === r.beslutning),
    };
  });
  return {
    sak: sak.id,
    grunnlag,
    scenario,
    rader,
    utenSoner: rader.every((x) => x.fusjoner.length === 0),
    ulikBeslutning: new Set(rader.map((x) => x.beslutning)).size > 1,
    ulikSone: new Set(rader.map((x) => x.sone)).size > 1,
  };
}

/**
 * Ett scenario på et marked (Mine markeder) under hvert terskelsett, med samme regel som sakene.
 * Scenariet vurderes som en meldt transaksjon; ingen rad er merket som gjeldende.
 */
export function vurderScenarioEtterTerskelsett(kjede: Kjede, steg: Scenariosteg[], valg: Terskelsettvalg2 = {}): Terskelsettvurdering {
  return vurderEtterTerskelsett({ id: 'scenario', kjede, sakstype: 'horisontal_fusjon', scenarier: [{ id: 'scenario', navn: { nb: 'Scenario', en: 'Scenario' }, steg }] }, valg);
}

// ---------------------------------------------------------------------------------------------
// I ettertid: myndigheten og Kindex mot det som skjedde
// ---------------------------------------------------------------------------------------------

/** Myndighetens valg i fire grupper for ettertidsregelen. */
export type Valggruppe = 'godkjent' | 'vilkar' | 'stoppet' | 'ikke_oppsplitting' | 'under_behandling';

/** godkjent → godkjent; godkjent_med_vilkar → vilkar; forbudt, stanset, trukket, oppsplitting_palagt → stoppet; oppsplitting_vurdert_ikke_palagt → ikke_oppsplitting; under_behandling → under_behandling. */
export function valggruppe(u: Utfall): Valggruppe {
  if (u === 'under_behandling') return 'under_behandling';
  if (u === 'godkjent') return 'godkjent';
  if (u === 'godkjent_med_vilkar') return 'vilkar';
  if (u === 'oppsplitting_vurdert_ikke_palagt') return 'ikke_oppsplitting';
  return 'stoppet';
}

type Ettertidssak = Pick<Sak, 'utfall' | 'etterpa'>;

/** Ettertidsregelen i ord, på valgt språk. */
export function ettertidsregel(sprak?: Sprak): string {
  return tx(sprak)(
    'Hva som skjedde (svekket, holdt eller uavklart) bygger bare på dokumenterte senere utviklinger. Saker under behandling ⇒ uavklart for begge til vedtaket og utviklingen er kjent. Myndigheten: omgjort av klagenemnd, departement eller domstol fordi grunnlaget ikke holdt ⇒ bommet uansett. Ellers: uavklart utvikling ⇒ uavklart. Godkjent (med eller uten vilkår) og svekket ⇒ bommet; godkjent og holdt ⇒ traff. Stanset, forbudt eller oppsplitting pålagt og faren bekreftet ⇒ traff; og holdt ⇒ uavklart (bommet bare ved omgjøring). Oppsplitting vurdert, ikke pålagt, og svekket ⇒ bommet; og holdt ⇒ traff. Kindex: uavklart utvikling ⇒ uavklart. Grunnlag for inngrep eller bør undersøkes og svekket ⇒ traff; ingen grunn og svekket ⇒ bommet; ingen grunn og holdt ⇒ traff; bør undersøkes og holdt ⇒ delvis; grunnlag for inngrep og holdt ⇒ bommet (falsk alarm) bare når transaksjonen ble godkjent som meldt, ellers uavklart.',
    'What happened (weakened, held or unresolved) rests only on documented later developments. Cases under review ⇒ unresolved for both until the decision and the later development are known. The authority: overturned by an appeals board, ministry or court because the basis did not hold ⇒ missed, regardless. Otherwise: unresolved development ⇒ unresolved. Cleared (with or without conditions) and weakened ⇒ missed; cleared and held ⇒ hit. Stopped, prohibited or breakup ordered and the harm confirmed ⇒ hit; and held ⇒ unresolved (missed only if overturned). Breakup considered but not ordered and weakened ⇒ missed; and held ⇒ hit. Kindex: unresolved development ⇒ unresolved. Grounds for intervention or should be investigated and weakened ⇒ hit; no grounds and weakened ⇒ missed; no grounds and held ⇒ hit; should be investigated and held ⇒ partly; grounds for intervention and held ⇒ missed (false alarm) only when the transaction was cleared as notified, otherwise unresolved.',
  );
}

/** Saken er ikke avgjort: ingen av dommene i ettertid kan felles ennå. */
function venter(v: ReturnType<typeof tx>): Ettertidsvurdering {
  return {
    dom: 'uavklart',
    kode: 'under_behandling',
    begrunnelse: v(
      'Saken er ikke avgjort ennå. Kindex-beslutningen er låst før vedtaket, og dommene felles når vedtaket og utviklingen etterpå er kjent.',
      'The case has not been decided yet. The Kindex decision is locked before the decision, and the verdicts are given once the decision and the later development are known.',
    ),
  };
}

/**
 * Myndighetens vedtak i ettertid. Regelen, i rekkefølge:
 *   0. Saken er under behandling ⇒ uavklart (venter på vedtak).
 *   1. Omgjort av klagenemnd, departement eller domstol fordi grunnlaget ikke holdt
 *      (etterpa.omgjort, feilGrunnlag ikke usann) ⇒ bommet, uansett utviklingen.
 *   2. Utviklingen er uavklart ⇒ uavklart.
 *   3. Godkjent eller godkjent med vilkår: svekket ⇒ bommet (med vilkår: vilkårene strakk ikke til);
 *      holdt ⇒ traff.
 *   4. Forbudt, stanset, trukket eller oppsplitting pålagt: svekket (faren bekreftet i det som ble
 *      observert) ⇒ traff; holdt ⇒ uavklart (uten omgjøring kan ikke en stanset transaksjon prøves).
 *   5. Oppsplitting vurdert, ikke pålagt: svekket ⇒ bommet; holdt ⇒ traff.
 */
export function myndighetenIEttertid(sak: Ettertidssak, sprak?: Sprak): Ettertidsvurdering {
  const v = tx(sprak);
  const e = sak.etterpa;
  const g = valggruppe(sak.utfall);
  if (g === 'under_behandling') return venter(v);
  const o = e?.omgjort;
  if (o && o.feilGrunnlag !== false) {
    const av = sprak === 'en' ? (o.av.en ?? o.av.nb) : o.av.nb;
    return {
      dom: 'bommet',
      kode: 'omgjort',
      begrunnelse: v(
        `Vedtaket ble omgjort av ${av} i ${o.aar} fordi grunnlaget ikke holdt. Etter regelen er det bommet, uansett hva som skjedde i markedet.`,
        `The decision was overturned by ${av} in ${o.aar} because its basis did not hold. Under the rule that is a miss, whatever happened in the market.`,
      ),
    };
  }
  const u = e?.utvikling ?? 'uavklart';
  if (u === 'uavklart')
    return {
      dom: 'uavklart',
      kode: 'utvikling_uavklart',
      begrunnelse: v(
        'Det er ikke dokumentert om konkurransen svekket seg eller holdt etter vedtaket, så vedtaket kan ikke dømmes.',
        'It is not documented whether competition weakened or held after the decision, so the decision cannot be judged.',
      ),
    };
  const svekket = u === 'konkurransen_svekket';
  switch (g) {
    case 'godkjent':
      return svekket
        ? { dom: 'bommet', kode: 'godkjent_svekket', begrunnelse: v('Myndigheten godkjente uten tiltak, og konkurransen svekket seg etterpå.', 'The authority cleared without remedies, and competition weakened afterwards.') }
        : { dom: 'traff', kode: 'godkjent_holdt', begrunnelse: v('Myndigheten godkjente uten tiltak, og konkurransen holdt.', 'The authority cleared without remedies, and competition held.') };
    case 'vilkar':
      return svekket
        ? {
            dom: 'bommet',
            kode: 'vilkar_svekket',
            begrunnelse: v('Myndigheten godkjente med vilkår, men konkurransen svekket seg likevel: vilkårene strakk ikke til.', 'The authority cleared with conditions, but competition weakened anyway: the conditions were not enough.'),
          }
        : { dom: 'traff', kode: 'vilkar_holdt', begrunnelse: v('Myndigheten godkjente med vilkår, og konkurransen holdt.', 'The authority cleared with conditions, and competition held.') };
    case 'stoppet':
      return svekket
        ? {
            dom: 'traff',
            kode: 'stoppet_bekreftet',
            begrunnelse: v('Myndigheten grep inn, og det som ble observert etterpå, bekrefter faren den så.', 'The authority intervened, and what was observed afterwards confirms the harm it saw.'),
          }
        : {
            dom: 'uavklart',
            kode: 'stoppet_holdt',
            begrunnelse: v(
              'Myndigheten grep inn, og konkurransen holdt, men det sier ikke hva transaksjonen ville gjort, og ingen klagenemnd eller domstol har omgjort vedtaket.',
              'The authority intervened, and competition held, but that does not show what the transaction would have done, and no appeals body or court has overturned the decision.',
            ),
          };
    case 'ikke_oppsplitting':
      return svekket
        ? {
            dom: 'bommet',
            kode: 'ikke_oppsplitting_svekket',
            begrunnelse: v('Oppsplitting ble vurdert, men ikke pålagt, og konkurransen svekket seg etterpå.', 'A breakup was considered but not ordered, and competition weakened afterwards.'),
          }
        : {
            dom: 'traff',
            kode: 'ikke_oppsplitting_holdt',
            begrunnelse: v('Oppsplitting ble vurdert, men ikke pålagt, og konkurransen holdt.', 'A breakup was considered but not ordered, and competition held.'),
          };
  }
}

/**
 * Kindex-beslutningen i ettertid. Regelen, i rekkefølge:
 *   1. Utviklingen er uavklart ⇒ uavklart.
 *   2. Svekket: grunnlag for inngrep eller bør undersøkes ⇒ traff; ingen grunn ⇒ bommet.
 *   3. Holdt: ingen grunn ⇒ traff; bør undersøkes ⇒ delvis; grunnlag for inngrep ⇒ bommet (falsk
 *      alarm) når transaksjonen ble godkjent som meldt (utfall 'godkjent'), ellers uavklart, fordi
 *      det Kindex vurderte (den meldte transaksjonen) da aldri ble observert.
 * Omgjøring påvirker ikke Kindex-dommen.
 */
export function kindexIEttertid(sak: Ettertidssak, beslutning: Beslutning, sprak?: Sprak): Ettertidsvurdering {
  const v = tx(sprak);
  if (sak.utfall === 'under_behandling') return venter(v);
  const u = sak.etterpa?.utvikling ?? 'uavklart';
  const navn = {
    ingen_grunn_til_inngrep: v('ingen grunn til inngrep', 'no grounds for intervention'),
    bor_undersokes: v('bør undersøkes', 'should be investigated'),
    grunnlag_for_inngrep: v('grunnlag for inngrep', 'grounds for intervention'),
  }[beslutning];
  if (u === 'uavklart')
    return {
      dom: 'uavklart',
      kode: 'utvikling_uavklart',
      begrunnelse: v(
        `Kindex ga «${navn}», men det er ikke dokumentert om konkurransen svekket seg eller holdt.`,
        `Kindex gave “${navn}”, but it is not documented whether competition weakened or held.`,
      ),
    };
  if (u === 'konkurransen_svekket')
    return beslutning === 'ingen_grunn_til_inngrep'
      ? {
          dom: 'bommet',
          kode: 'ingen_svekket',
          begrunnelse: v(`Kindex ga «${navn}», men konkurransen svekket seg.`, `Kindex gave “${navn}”, but competition weakened.`),
        }
      : {
          dom: 'traff',
          kode: 'varslet_svekket',
          begrunnelse: v(
            `Kindex ga «${navn}», og konkurransen svekket seg (eller faren ble bekreftet).`,
            `Kindex gave “${navn}”, and competition weakened (or the harm was confirmed).`,
          ),
        };
  if (beslutning === 'ingen_grunn_til_inngrep')
    return { dom: 'traff', kode: 'ingen_holdt', begrunnelse: v(`Kindex ga «${navn}», og konkurransen holdt.`, `Kindex gave “${navn}”, and competition held.`) };
  if (beslutning === 'bor_undersokes')
    return {
      dom: 'delvis',
      kode: 'undersok_holdt',
      begrunnelse: v(
        `Kindex ga «${navn}», og konkurransen holdt: å undersøke var rimelig, men det var ikke grunnlag for inngrep.`,
        `Kindex gave “${navn}”, and competition held: investigating was reasonable, but there were no grounds for intervention.`,
      ),
    };
  return sak.utfall === 'godkjent'
    ? {
        dom: 'bommet',
        kode: 'grunnlag_holdt_observert',
        begrunnelse: v(
          `Kindex ga «${navn}», men transaksjonen ble godkjent som meldt, og konkurransen holdt: falsk alarm.`,
          `Kindex gave “${navn}”, but the transaction was cleared as notified, and competition held: a false alarm.`,
        ),
      }
    : {
        dom: 'uavklart',
        kode: 'grunnlag_holdt_ikke_observert',
        begrunnelse: v(
          `Kindex ga «${navn}», og konkurransen holdt, men transaksjonen ble ikke gjennomført som meldt, så alarmen kan ikke prøves.`,
          `Kindex gave “${navn}”, and competition held, but the transaction did not go ahead as notified, so the alarm cannot be tested.`,
        ),
      };
}

/**
 * Myndigheten og Kindex i ettertid for en tenkt utvikling, med samme regel som
 * myndighetenIEttertid og kindexIEttertid. Alt annet i saken (utfall, omgjøring) er som før, så en
 * omgjøring gir fortsatt bommet for myndigheten. Brukes til etterpa.avgjorende: hva ville dommen
 * blitt hvis konkurransen svekket seg, og hvis den holdt.
 */
export function ettertidHvis(
  sak: Ettertidssak,
  utvikling: Exclude<Utvikling, 'uavklart'>,
  beslutning: Beslutning,
  sprak?: Sprak,
): EttertidHvis {
  const tenkt: Ettertidssak = {
    utfall: sak.utfall,
    etterpa: { ...(sak.etterpa ?? { tekst: { nb: '' }, begrunnelse: { nb: '' } }), utvikling },
  };
  return { utvikling, myndigheten: myndighetenIEttertid(tenkt, sprak), kindex: kindexIEttertid(tenkt, beslutning, sprak) };
}
