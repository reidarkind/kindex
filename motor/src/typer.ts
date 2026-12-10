/**
 * Resultattypene fra `analyser`. Alt er rene data (ingen funksjoner, ingen typed arrays), så en
 * Analyse kan sendes mellom tråder med postMessage og lagres som JSON. Merk at JSON gjør
 * ubegrensede intervallender om til null; det er derfor de er typet som `number | null`.
 */
import type { Konkurranseform, Parameterspenn, Restantakelse, Tallklasse } from './modell.js';
import type { Tall } from './tall.js';
import type { Form } from './markup.js';
import type { Nivavurdering } from './terskler.js';

/** Id-en motoren gir den uobserverte resten på et ledd i koblinger og lister. */
export const REST_ID = '__rest__';

export interface Melding {
  kode: string;
  tekst: string;
  /** Ledd-indeks (0-basert) eller leddpar-indeks meldingen gjelder. */
  ledd?: number;
  leddpar?: number;
}

export interface MarkupResultat {
  form: Form;
  /** Parameterspennet som er brukt (ε, α eller σ). Null for logit uten α. */
  parameter: Parameterspenn | null;
  parameterKilde: 'ledd' | 'standard';
  /** Kilde for standardspennet, når det er brukt. */
  standardKilde?: string;
  utenforandel?: Parameterspenn;
  /** Enhet for grensene: 'lerner' for Cournot og CES, 'alfa_markup' (α·(p − c)) for logit. */
  enhet: 'lerner' | 'alfa_markup';
  /** m(HHI^kunde_t): den skarpeste grensen. */
  grenseHHI: Tall;
  /** m(e^(−h_t)): grensen fra entropien. */
  grenseEntropi: Tall;
  /** Bare logit med α oppgitt: grensene i kroner per enhet, (p − c) ≥ …. */
  grenseHHIKroner?: Tall;
  grenseEntropiKroner?: Tall;
}

export interface AktorAnalyse {
  id: string;
  navn: string;
  andel: number;
  /** Lukkingspotensial Λ(s), gjelder mot hvert naboledd for seg. */
  lukkingspotensial: Tall;
  /** Største mulige tilgangstap −ln(1 − s), i nats (del på α for kroner). */
  maksTilgangstap: Tall;
  /** Utnyttelsesgrad mot leddet under (som selger). Null på siste ledd. */
  utnyttelseNed: Tall | null;
  /** Utnyttelsesgrad mot leddet over (som kjøper). Null på første ledd. */
  utnyttelseOpp: Tall | null;
}

export interface LeddAnalyse {
  indeks: number;
  id: string;
  navn: string;
  konkurranseform: Konkurranseform;
  antallAktorer: number;
  dekningsgrad: number;
  restantakelse: Restantakelse;
  H: Tall;
  /** e^H. */
  effektiveAktorer: Tall;
  HHI: Tall;
  /** 1/HHI. */
  effektiveAktorerHHI: Tall;
  /** Kundemøtt entropi. Null når koblingen mot neste ledd feilet. */
  h: Tall | null;
  eMinusH: Tall | null;
  /** Vertikal binding mot neste ledd. Null på siste ledd eller når koblingen feilet. */
  I: Tall | null;
  /** Selger-HHI kunden møter. På siste ledd: leddets HHI. */
  hhiKunde: Tall | null;
  markup: MarkupResultat[];
  aktorer: AktorAnalyse[];
  /** Nivåvurdering mot hvert valgt terskelsett, på kundemøtt HHI og h_t. */
  terskler: Nivavurdering[];
}

export interface DodLenkeUt {
  fra: string;
  til: string;
  /** Mettet delmengde: aktørene i R kan bare levere til C, og andelene summerer likt (A8). */
  R: string[];
  C: string[];
  sumR: number;
  sumC: number;
  /** Kontrollert mot sats A8. */
  kontrollert: true;
  forklaring: 'dod_lenke';
}

export interface LastLenke {
  fra: string;
  til: string;
  andelFra: number;
  andelTil: number;
  sum: number;
}

export interface PortefoljeHHI {
  id: string;
  andel: number;
  hhi: Tall;
}

export interface Friksjonsresultat {
  /**
   * 'ok': ankergrafen er sammenhengende og A er identifisert på alle lenker med strøm.
   * 'delvis_identifisert': ankrene deler aktørene i flere komponenter; A er identifisert innenfor hver
   * komponent, men ikke mellom dem (sats 20 c). 'ikke_identifisert': ingen ankre.
   */
  status: 'ok' | 'delvis_identifisert' | 'ikke_identifisert' | 'feil';
  arsak?: string;
  /**
   * Estimert A per lenke med strøm, normert med ankerlenkene. `identifisert` er sann når selger og
   * kjøper ligger i samme ankerkomponent; ellers er `verdi` bare én representant opp til skalering
   * og kan bare brukes i kryssforhold.
   */
  A: { fra: string; til: string; verdi: number; identifisert: boolean }[];
  ankre: number;
  /** Komponentene ankerlenkene deler de aktive aktørene i. Én komponent betyr at A er identifisert. */
  komponenter: string[][];
  /** Største avvik i log-skala mellom ankrene (0 når ankrene er innbyrdes konsistente). */
  ankeravvik: number;
  /** Åpne lenker mellom aktive aktører uten strøm i perioden: A = 0, flagget «ikke brukt i perioden». */
  ubrukteLenker: number;
  /** Kontroll (sats 19 a): største avvik når Sinkhorn med Â og strømmenes marginaler gjenskaper P. */
  kontrollavvik: number | null;
  varsler: string[];
}

export interface Realisert {
  h: Tall;
  I: Tall;
  g: Tall;
  /** Største avvik mellom strømmenes marginaler og andelene. */
  marginalavvik: number;
}

export interface LeddparAnalyse {
  t: number;
  fra: string;
  til: string;
  status: 'ok' | 'feil';
  feil?: Melding;
  /** Hemmede lenker (0 < A < 1) finnes: hovedtallene er på friksjonsnivå. */
  hemmet: boolean;
  dodeLenker: DodLenkeUt[];
  /** Koblingen P (rader = selgere, kolonner = kjøpere), med REST_ID for resten. Utelatt med valg.medKobling = false. */
  kobling?: { rader: string[]; kolonner: string[]; P: number[][]; forklaring: 'kobling' };
  sinkhorn?: { iterasjoner: number; maksAvvik: number };
  I: Tall | null;
  g: Tall | null;
  hhiKunde: Tall | null;
  hhiKjoper: Tall | null;
  perKunde: PortefoljeHHI[];
  perLeverandor: PortefoljeHHI[];
  gjensidigLast: LastLenke[];
  internvolum: Tall | null;
  friksjon?: Friksjonsresultat;
  realisert?: Realisert;
}

export interface KjedeCournot {
  /** Σ HHI^kunde_t/ε_t: eksakt sum av Lerner-indekser under Cournot med kundevis konkurranse. */
  sumLerner: Tall;
  /** Σ e^(−h_t)/ε_t. */
  entropigrense: Tall;
  /** (T/ε)·e^(−K/T), med største ε. */
  kGrense: Tall;
  parametre: Parameterspenn[];
}

export interface Analyse {
  /** Versjon av resultatformatet. */
  versjon: 1;
  status: 'ok' | 'feil';
  kjede: { id: string; navn: string; aar: number };
  /** Nivået hovedtallene er regnet på. */
  niva: 'strukturelt' | 'friksjon';
  ledd: LeddAnalyse[];
  leddpar: LeddparAnalyse[];
  kjedemal: {
    K: Tall | null;
    eK: Tall | null;
    sumH: Tall;
    sumI: Tall | null;
    /** Bare når alle ledd er fullstendige. */
    stiHHI: Tall | null;
    /** Når alle ledd er Cournot eller ukjent. */
    cournot: KjedeCournot | null;
  };
  nivaer: {
    strukturelt: Tall | null;
    friksjon: Tall | null;
    realisert: Tall | null;
  };
  feil: Melding[];
  varsler: Melding[];
  /** Tallklasser som forekommer, til tegnforklaring. */
  tallklasser: Tallklasse[];
}
