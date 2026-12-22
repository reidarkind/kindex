/**
 * Datamodellen for K-index. Delt kontrakt mellom regnemotoren, katalogbyggingen
 * (som skriver kjedefiler i dette formatet som JSON) og webflaten.
 * Begrepene følger GLOSSARY.md.
 */

export type Konkurranseform = 'cournot' | 'logit' | 'ces' | 'ukjent';

/** Det en andel er målt i. Teorien forutsetter 'volum'. */
export type Malegrunnlag = 'volum' | 'omsetning' | 'abonnement' | 'trafikk' | 'annet';

/** Antakelse om den uobserverte resten når dekningsgraden er under 1. */
export type Restantakelse = 'atomistisk' | 'en_aktor' | 'som_observert';

/*
 * Språk i datatekstene: hvert tekstfelt er norsk, og kan ha en engelsk utgave i et parallelt felt
 * med endelsen «En» (tekstEn, merknadEn, navnEn, markedEn, beskrivelseEn, antakelserEn). Feltene er
 * valgfrie, så data med bare norsk (eller bare ett språk) er gyldige. Motoren leser dem aldri;
 * webflaten velger engelsk når den finnes og faller ellers tilbake på norsk (web/src/lib/sprakdata.ts).
 * Egennavn (selskaper, dokumenttitler, institusjoner) står uoversatt også i de engelske feltene.
 */

/** Hvor et tall kommer fra. Alle inndatatall skal kunne spores. */
export interface Kilde {
  /** Kort id for henvisning i tekst, f.eks. «K3». Tekster viser til kilden med [K3]. */
  id?: string;
  tekst: string;
  /** Engelsk utgave av `tekst` (dokumenttitler står uoversatt). */
  tekstEn?: string;
  url?: string;
  /** ISO-dato (YYYY-MM-DD) eller år. */
  dato?: string;
  merknad?: string;
  merknadEn?: string;
}

/** En enhet med felles kontroll (konsern) på ett ledd. */
export interface Aktor {
  /** Unik innenfor leddet. */
  id: string;
  navn: string;
  /** Engelsk navn, bare for beskrivende navn (f.eks. «Øvrige kjøpere»); egennavn står uoversatt. */
  navnEn?: string;
  /** Andel av leddet, 0–1. Alle aktører i et ledd har oppgitt andel; uobservert rest uttrykkes med dekningsgrad < 1. */
  andel: number;
  /** Sann for importaktøren (én per ledd). */
  import?: boolean;
  /** Organisasjonsnummer for konsernspissen, hvis kjent. */
  orgnr?: string;
  /** Konsernet aktøren tilhører, når samme konsern er aktør på flere ledd. */
  konsern?: string;
  /** Sann når andelen er anslått, ikke observert direkte. */
  anslatt?: boolean;
  kilde?: Kilde;
}

export interface Parameterspenn {
  min: number;
  max: number;
  /** Valgfritt midtpunkt for visning. */
  sentral?: number;
  /**
   * Hvilken parameter spennet gjelder. Mangler den: cournot → 'epsilon', logit → 'alpha',
   * ces → 'sigma'. For logit kan ε oppgis i stedet for α; da er α·p = ε/(1 − s̄) med s̄ lik
   * andelsvektet andel (konvensjonen i Coop/ICA-casen og skript/coopica_sim.py), og
   * markup-grensene gis som Lerner-indeks.
   */
  type?: 'epsilon' | 'alpha' | 'sigma';
}

/** Ett trinn i kjeden; ett relevant marked (produkt × geografi). */
export interface Ledd {
  id: string;
  navn: string;
  navnEn?: string;
  /** Avgrensning av det relevante markedet, i fritekst. */
  marked?: string;
  markedEn?: string;
  aktorer: Aktor[];
  malegrunnlag: Malegrunnlag;
  /** Summen av andelene til aktørene; utledes hvis den mangler. */
  dekningsgrad?: number;
  restantakelse?: Restantakelse;
  /** Tak på antall aktører totalt, brukes i øvre entropigrense ved ufullstendige data. */
  antallTak?: number;
  /**
   * Sann når de største aktørene på leddet er observert, slik at ingen uobservert aktør
   * er større enn den minste observerte. Gir smalere intervaller (sats 14). Standard: usann.
   */
  storsteObservert?: boolean;
  konkurranseform: Konkurranseform;
  /** ε (Cournot), α (logit) eller σ (CES). Standard er et spenn fra litteraturen. */
  parameter?: Parameterspenn;
  /** Andel utenforalternativ S₀ (logit), som spenn. */
  utenforandel?: Parameterspenn;
  /** Markedsstørrelse i mill. kr per år, for kronetall. */
  markedsstorrelseMnok?: number;
  kilde?: Kilde;
}

/** Grunnen til at en lenke er stengt eller hemmet. */
export type Tilgangstype =
  | 'eksklusiv_selgerkrav'
  | 'eksklusiv_kjoperkrav'
  | 'leveringsnekt'
  | 'eierbinding'
  | 'friksjon'
  | 'annet';

/**
 * Avvik fra åpen tilgang mellom aktør `fra` på ledd t og aktør `til` på ledd t+1.
 * Lenker som ikke er nevnt, er åpne (verdi 1).
 */
export interface Tilgang {
  fra: string;
  til: string;
  /** 0 = stengt, 1 = åpen, mellom = hemmet. */
  verdi: number;
  type?: Tilgangstype;
  kilde?: Kilde;
}

/** Observert volum på en lenke i en periode. */
export interface Strom {
  fra: string;
  til: string;
  volum: number;
  /** Enhet for volumet, f.eks. 'tonn'. Bare til visning; motoren normerer strømmene. */
  enhet?: string;
  /**
   * Sann når lenken antas friksjonsfri (A = 1). Ankerlenkene fastlegger rad- og
   * kolonneskaleringen innenfor hver komponent de binder sammen; lenker mellom komponenter
   * er ikke identifisert (grunnlagsartikkelen del 7.4, sats 20 c).
   */
  anker?: boolean;
}

export interface Leddpar {
  /** Indeks til ledd t (selgerne); kjøperne er ledd t + 1. */
  t: number;
  tilgang: Tilgang[];
  strommer?: Strom[];
  /** Andelen av volumet mellom leddene som strømmene dekker (0–1). */
  strommerDekning?: number;
  /**
   * Sann når det ikke er kjent hvem som handler med hvem utover lenkene i `tilgang`.
   * Da vises h_t som intervallet i grunnlagsartikkelen del 9.2. Standard: usann
   * (lenker som ikke er nevnt, regnes som åpne).
   */
  tilgangUkjent?: boolean;
}

/** Ett steg i et scenario, lagt på kjeden av scenariofunksjonene i motoren. */
export type Scenariosteg =
  | { type: 'horisontal_fusjon'; ledd: string; aktorer: string[]; ny: string }
  | {
      type: 'vertikal_integrasjon';
      t: number;
      oppstrom: string;
      nedstrom: string;
      konsern: string;
      lukking: 'ingen' | 'innkjop' | 'salg' | 'begge';
    }
  | {
      type: 'eksklusivavtale';
      t: number;
      krav: 'selgerkrav' | 'kjoperkrav';
      selgere: string[];
      kjopere: string[];
    }
  | { type: 'leveringsnekt'; t: number; selger: string; kjopere: string[] }
  | { type: 'nyetablering'; ledd: string; aktor: string; andel: number }
  | { type: 'exit'; ledd: string; aktor: string; til?: string }
  | { type: 'tilgang'; t: number; fra: string; til: string; verdi: number }
  /**
   * Selgeren overfører `andel` (andel av leddet, 0–1) til kjøperen, f.eks. salg av butikker som
   * tiltak. Finnes ikke kjøperen på leddet, opprettes den med åpne lenker (navn fra `navn`).
   */
  | { type: 'salg'; ledd: string; selger: string; kjoper: string; andel: number; navn?: string }
  /**
   * Aktøren deles i flere uavhengige enheter med andelene i `nye` (summen lik aktørens andel).
   * Med `t` er oppsplittingen vertikal over leddpar t: de nye enhetene står utenfor konsernet,
   * og eierbindinger og lenker stengt av eierbinding mellom dem og det tidligere konsernet fjernes.
   * `tilgang`: 'arv' (standard) gir hver ny enhet aktørens lenker; 'apen' gir åpne lenker.
   */
  | {
      type: 'oppsplitting';
      ledd: string;
      aktor: string;
      /** `navnEn`: engelsk navn til visning; motoren bruker `navn`. */
      nye: { id: string; navn: string; navnEn?: string; andel: number }[];
      t?: number;
      tilgang?: 'arv' | 'apen';
    };

/** En verdikjede i ett år, med ledd fra råvare til detaljist. */
export interface Kjede {
  id: string;
  navn: string;
  navnEn?: string;
  beskrivelse?: string;
  beskrivelseEn?: string;
  /** Året tallene gjelder. */
  aar: number;
  ledd: Ledd[];
  /** Ett element per par av naboledd (lengde = ledd.length − 1). */
  leddpar: Leddpar[];
  kilder?: Kilde[];
  /** Antakelser gjort ved modelleringen, i fritekst. */
  antakelser?: string[];
  /** Engelsk utgave av `antakelser`, element for element. */
  antakelserEn?: string[];
  /** Stegene som er lagt på av scenariofunksjonene, i rekkefølge. Mangler for observerte kjeder. */
  scenario?: Scenariosteg[];
}

/** En katalogoppføring: én kjede over flere år. */
export interface Katalogkjede {
  id: string;
  navn: string;
  beskrivelse: string;
  /** Engelsk navn og beskrivelse, for engelsk brukerflate. */
  navnEn?: string;
  beskrivelseEn?: string;
  /** Hendelser å teste mot, f.eks. fusjoner. */
  hendelser?: { aar: number; tekst: string; tekstEn?: string; kilde?: Kilde }[];
  /** År → filnavn relativt til katalogmappen. */
  aar: { aar: number; fil: string }[];
}

export interface Katalog {
  versjon: 1;
  generert: string;
  kjeder: Katalogkjede[];
}

/** Hva slags tall et resultat er. Se GLOSSARY.md. */
export type Tallklasse = 'identitet' | 'grense' | 'modellanslag';

/** Tekst på norsk med valgfri engelsk utgave. */
export interface Tospraklig {
  nb: string;
  en?: string;
}

export type Myndighet =
  | 'konkurransetilsynet'
  | 'konkurrensverket'
  | 'europakommisjonen'
  | 'ftc'
  | 'doj'
  | 'cma'
  | 'domstol'
  | 'annen';

export type Sakstype =
  | 'horisontal_fusjon'
  | 'vertikal_fusjon'
  | 'samarbeid'
  | 'oppsplitting'
  | 'atferd';

export type Utfall =
  | 'godkjent'
  | 'godkjent_med_vilkar'
  | 'forbudt'
  | 'trukket'
  | 'stanset'
  | 'oppsplitting_palagt'
  | 'oppsplitting_vurdert_ikke_palagt'
  /**
   * Saken er ikke avgjort ennå. Kindex-beslutningen låses før vedtaket (dato og commit), og
   * dommene i ettertid er uavklart til vedtaket og utviklingen etterpå er kjent.
   */
  | 'under_behandling';

/**
 * Hva som skjedde med konkurransen etter saken: svekket (eller, der transaksjonen ble stanset,
 * faren bekreftet), holdt, eller uavklart.
 */
export type Utvikling = 'konkurransen_svekket' | 'konkurransen_holdt' | 'uavklart';

/** Dommen i ettertid over myndighetens vedtak eller Kindex-beslutningen (motoren, saksvurdering.ts). */
export type Ettertidsdom = 'traff' | 'bommet' | 'delvis' | 'uavklart';

/** En klagenemnd, et departement eller en domstol omgjorde eller annullerte vedtaket. */
export interface Omgjoring {
  /** Hvem som omgjorde, f.eks. «Retten i første instans (T-342/99)». */
  av: Tospraklig;
  aar: number;
  /** Hvorfor, med kildehenvisninger [Kn]. */
  grunn: Tospraklig;
  /**
   * Sann (standard) når vedtaket ble omgjort fordi grunnlaget ikke holdt (bevis, analyse,
   * markedsavgrensning). Usann ved formelle feil eller en ren politisk avveining.
   */
  feilGrunnlag?: boolean;
}

/**
 * En konkurransesak modellert med Kindex: markedet før, den meldte transaksjonen og
 * vedtaket som scenarier, og hva som skjedde etterpå.
 */
export interface Sak {
  id: string;
  tittel: Tospraklig;
  myndighet: Myndighet;
  /** Saksnummer, f.eks. «V2015-24» eller «M.7408». */
  saksnummer?: string;
  /** Vedtaksår. */
  aar: number;
  dato?: string;
  land: string;
  sakstype: Sakstype;
  utfall: Utfall;
  /** Relevant(e) marked slik myndigheten avgrenset dem. */
  marked: Tospraklig;
  /** Kort om saken. */
  sammendrag: Tospraklig;
  /** Myndighetens vurdering og begrunnelse, med egne tall der de finnes (HHI, andeler). */
  vurdering: Tospraklig;
  /** Tallene myndigheten selv oppga, for sammenligning med Kindex. */
  myndighetensTall?: { navn: Tospraklig; verdi: string; verdiEn?: string; kilde?: Kilde }[];
  /** Markedet før saken. */
  kjede: Kjede;
  /** Scenarier lagt på kjeden, typisk «meldt transaksjon» og «vedtaket med tiltak». */
  scenarier: { id: string; navn: Tospraklig; steg: Scenariosteg[]; beskrivelse?: Tospraklig }[];
  /** I etterpåklokskapens lys: hva som skjedde senere. */
  etterpa?: {
    tekst: Tospraklig;
    /** Kobling til en katalogkjede med senere år, hvis den finnes. */
    katalogkjede?: string;
    /** Ex post-studier og senere hendelser. */
    kilder?: Kilde[];
    /**
     * Hva som faktisk skjedde med konkurransen etterpå (priser, andeler, exit, senere
     * monopolsaker, rettsavgjørelser). Bygger bare på dokumenterte senere utviklinger, aldri på
     * Kindex alene. Der transaksjonen ble stanset, gjelder det som faktisk ble observert (markedet
     * etter forbudet, at strukturen åpnet seg etter oppsplitting); 'konkurransen_svekket' betyr da
     * at faren ble bekreftet. Ellers 'uavklart'.
     */
    utvikling: Utvikling;
    /** Begrunnelse for utviklingen, med kildehenvisninger [Kn]. */
    begrunnelse: Tospraklig;
    /** Når en klagenemnd, et departement eller en domstol omgjorde eller annullerte vedtaket. */
    omgjort?: Omgjoring;
    /**
     * Hvorfor utviklingen er uavklart (manglende data, sprikende funn, virkning umulig å
     * observere), med kildehenvisninger [Kn]. Påkrevd når utvikling er 'uavklart'.
     */
    hvorforUavklart?: Tospraklig;
    /**
     * Hva som ville avgjort saken (ved 'uavklart') eller kunne snudd dommen (ellers): én konkret
     * observasjon som ville telt som svekket konkurranse, og én som ville telt som at den holdt,
     * med [Kn] der de bygger på kilder. Motoren regner dommene for hver (ettertidHvis).
     * Påkrevd når utvikling er 'uavklart'.
     */
    avgjorende?: { svekket: Tospraklig; holdt: Tospraklig };
  };
  /**
   * Lag 2: hva Kindex ville konkludert ut fra tallene før vedtaket. Beslutningen regnes av
   * motoren (vurderSak) med en åpen regel; feltene her er en redaksjonell oppsummering.
   */
  kindex?: {
    /** Beslutningen Kindex' regel gir for den meldte transaksjonen. */
    beslutning: 'ingen_grunn_til_inngrep' | 'bor_undersokes' | 'grunnlag_for_inngrep';
    /** Hva Kindex predikerte ville skje (simulert prisøkning og tap som spenn, markup-gulv, lukking). */
    prediksjon: Tospraklig;
    /** Hvordan konklusjonen forholder seg til myndighetens valg. */
    motMyndigheten: Tospraklig;
  };
  /**
   * Alle kilder i saken, hver med id. Hver faktapåstand i sammendrag, vurdering, kindex og
   * etterpa skal ha en henvisning i teksten på formen [K1] eller [K1, K4] til en kilde her.
   */
  kilder: Kilde[];
  antakelser?: string[];
  /** Engelsk utgave av `antakelser`, element for element. */
  antakelserEn?: string[];
  /** Merknad om hvor sikre tallene er (f.eks. sladdede andeler som er anslått). */
  datakvalitet?: Tospraklig;
}

/** Kort oppsummering av en kjede, uten analyse: det katalogkortet trenger. */
export interface Kjedekort {
  navn: string;
  navnEn?: string;
  /** Antall ledd. */
  ledd: number;
  /** Antall navngitte aktører over alle ledd. */
  aktorer: number;
  /** Største observerte andel på noe ledd. */
  storsteAndel: number;
  /** Sann når minst én andel er anslått (aktor.anslatt). */
  anslatt?: boolean;
}

export interface Sakskatalog {
  versjon: 1;
  generert: string;
  saker: {
    id: string;
    fil: string;
    tittel: Tospraklig;
    myndighet: Myndighet;
    aar: number;
    land: string;
    sakstype: Sakstype;
    utfall: Utfall;
    /** Kindex-beslutningen (sak.kindex.beslutning), til filtre og oversikter. */
    beslutning?: NonNullable<Sak['kindex']>['beslutning'];
    /** Hva som skjedde (sak.etterpa.utvikling). */
    utvikling?: Utvikling;
    /** Sann når vedtaket ble omgjort (sak.etterpa.omgjort). */
    omgjort?: boolean;
    /** Myndighetens vedtak i ettertid, regnet av motoren (myndighetenIEttertid). */
    myndighetenIEttertid?: Ettertidsdom;
    /** Kindex-beslutningen i ettertid, regnet av motoren (kindexIEttertid). */
    kindexIEttertid?: Ettertidsdom;
    /** Katalogkjeden saken er koblet til (sak.etterpa.katalogkjede). */
    katalogkjede?: string;
    /** Nøkkeltall om sakens kjede (sak.kjede), til kortene i katalogen. */
    kjede?: Kjedekort;
  }[];
}
