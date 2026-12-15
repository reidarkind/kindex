/**
 * Scenariooppskrifter: stegene brukeren har valgt, lagret som data og lagt på markedet med
 * motorens scenariofunksjoner hver gang markedet endres. Da blir scenariet aldri utdatert.
 */
import {
  eksklusivavtale,
  exit,
  horisontalFusjon,
  leveringsnekt,
  nyetablering,
  oppsplitting,
  salg,
  vertikalIntegrasjon,
  type Kjede,
  type Sprak,
} from '@kindex/motor';
import type { Ordbok } from '../i18n/nb';

export type Lukkingsvalg = 'ingen' | 'innkjop' | 'salg' | 'begge';

export type Operasjon =
  | { type: 'horisontal_fusjon'; ledd: string; aktorer: string[]; navn?: string }
  | { type: 'vertikal_integrasjon'; t: number; oppstrom: string; nedstrom: string; lukking: Lukkingsvalg }
  | { type: 'eksklusivavtale'; t: number; selgere: string[]; kjopere: string[]; krav: 'selgerkrav' | 'kjoperkrav' }
  | { type: 'leveringsnekt'; t: number; selger: string; kjopere: string[] }
  | { type: 'nyetablering'; ledd: string; navn: string; andel: number }
  | { type: 'exit'; ledd: string; aktor: string; til?: string }
  /** Selgeren overfører `andel` (andel av leddet, 0–1) til en annen aktør på samme ledd. */
  | { type: 'salg'; ledd: string; selger: string; kjoper: string; andel: number }
  /**
   * Aktøren deles i uavhengige enheter. Andelene (andel av leddet) må summere til aktørens andel.
   * `t`: leddparet der eierbindingene oppheves (vertikal oppsplitting). `tilgang`: 'arv' (standard)
   * gir enhetene aktørens lenker, 'apen' gir åpne lenker.
   */
  | { type: 'oppsplitting'; ledd: string; aktor: string; nye: { navn: string; andel: number }[]; t?: number; tilgang?: 'arv' | 'apen' };

export const OPERASJONER: Operasjon['type'][] = ['horisontal_fusjon', 'vertikal_integrasjon', 'eksklusivavtale', 'leveringsnekt', 'nyetablering', 'exit', 'salg', 'oppsplitting'];
/** Operasjonene som gjelder ett ledd; de andre gjelder et leddpar. */
export const PER_LEDD: Operasjon['type'][] = ['horisontal_fusjon', 'nyetablering', 'exit', 'salg', 'oppsplitting'];
/** Så mye kan summen i et skjema avvike fra aktørens andel (avrunding av prosenter). */
export const ANDELSTOLERANSE = 0.0005;

/**
 * Feil i et salg, eller null. Kjøperen må være en annen aktør på samme ledd, og andelen må være
 * over 0 og høyst selgerens andel.
 */
export function salgsfeil(kjede: Kjede, op: Extract<Operasjon, { type: 'salg' }>): 'selger' | 'kjoper' | 'andel' | null {
  const L = kjede.ledd.find((l) => l.id === op.ledd);
  const s = L?.aktorer.find((a) => a.id === op.selger);
  if (!s) return 'selger';
  if (op.kjoper === op.selger || !L!.aktorer.some((a) => a.id === op.kjoper)) return 'kjoper';
  if (!(op.andel > 0) || op.andel > s.andel + ANDELSTOLERANSE) return 'andel';
  return null;
}

/**
 * Feil i en oppsplitting, eller null: minst to enheter (én holder når en eierbinding oppheves), alle
 * med navn og positiv andel, og andelene må summere til aktørens andel.
 */
export function oppsplittingsfeil(kjede: Kjede, op: Extract<Operasjon, { type: 'oppsplitting' }>): 'aktor' | 'antall' | 'navn' | 'positiv' | 'sum' | null {
  const a = kjede.ledd.find((l) => l.id === op.ledd)?.aktorer.find((x) => x.id === op.aktor);
  if (!a) return 'aktor';
  if (op.nye.length < (op.t === undefined ? 2 : 1)) return 'antall';
  if (op.nye.some((x) => !x.navn.trim())) return 'navn';
  if (new Set(op.nye.map((x) => x.navn.trim().toLowerCase())).size !== op.nye.length) return 'navn';
  if (op.nye.some((x) => !(x.andel > 0))) return 'positiv';
  if (Math.abs(op.nye.reduce((s, x) => s + x.andel, 0) - a.andel) > ANDELSTOLERANSE) return 'sum';
  return null;
}
export const LUKKINGER: Lukkingsvalg[] = ['ingen', 'innkjop', 'salg', 'begge'];

export function unikId(kjede: Kjede, ledd: string, grunn: string, opptatt: Iterable<string> = []): string {
  const L = kjede.ledd.find((l) => l.id === ledd);
  const brukt = new Set([...(L?.aktorer.map((a) => a.id) ?? []), ...opptatt]);
  const base =
    grunn
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'ny';
  let id = base;
  for (let i = 2; brukt.has(id); i++) id = `${base}-${i}`;
  return id;
}

/** Legger én operasjon på kjeden. Kaster Scenariofeil ved ugyldige valg. */
export function bruk(kjede: Kjede, op: Operasjon, sprak?: Sprak): Kjede {
  switch (op.type) {
    case 'horisontal_fusjon':
      return horisontalFusjon(kjede, op.ledd, op.aktorer, op.navn ? { navn: op.navn } : {}, sprak);
    case 'vertikal_integrasjon':
      return vertikalIntegrasjon(kjede, op.t, op.oppstrom, op.nedstrom, { lukking: op.lukking }, sprak);
    case 'eksklusivavtale':
      return eksklusivavtale(kjede, op.t, { selgere: op.selgere, kjopere: op.kjopere, krav: op.krav }, sprak);
    case 'leveringsnekt':
      return leveringsnekt(kjede, op.t, op.selger, op.kjopere, sprak);
    case 'nyetablering':
      return nyetablering(kjede, op.ledd, { id: unikId(kjede, op.ledd, op.navn), navn: op.navn, andel: op.andel }, sprak);
    case 'exit':
      return exit(kjede, op.ledd, op.aktor, op.til ? { til: op.til } : {}, sprak);
    case 'salg': {
      // Avrundingen i skjemaet kan gi en andel litt over selgerens; da selges hele.
      const s = kjede.ledd.find((l) => l.id === op.ledd)?.aktorer.find((a) => a.id === op.selger);
      const andel = s && op.andel > s.andel && op.andel <= s.andel + ANDELSTOLERANSE ? s.andel : op.andel;
      return salg(kjede, op.ledd, op.selger, op.kjoper, andel, sprak);
    }
    case 'oppsplitting': {
      // Andelene skaleres til aktørens andel, så avrunding i skjemaet ikke stopper motoren.
      const a = kjede.ledd.find((l) => l.id === op.ledd)?.aktorer.find((x) => x.id === op.aktor);
      const sum = op.nye.reduce((x, e) => x + e.andel, 0);
      const f = a && sum > 0 && Math.abs(sum - a.andel) <= ANDELSTOLERANSE ? a.andel / sum : 1;
      const ider: string[] = [];
      const nye = op.nye.map((e) => {
        const id = unikId(kjede, op.ledd, e.navn, ider);
        ider.push(id);
        return { id, navn: e.navn, andel: e.andel * f };
      });
      return oppsplitting(kjede, op.ledd, op.aktor, nye, { ...(op.t !== undefined ? { t: op.t } : {}), ...(op.tilgang ? { tilgang: op.tilgang } : {}) }, sprak);
    }
  }
}

/** Legger alle stegene på kjeden. Gir feilen i stedet for å kaste. */
export function byggScenario(kjede: Kjede, steg: Operasjon[], sprak?: Sprak): { kjede: Kjede } | { feil: string; steg: number } {
  let k = kjede;
  for (let i = 0; i < steg.length; i++) {
    try {
      k = bruk(k, steg[i]!, sprak);
    } catch (e) {
      return { feil: e instanceof Error ? e.message : String(e), steg: i };
    }
  }
  return { kjede: k };
}

/** Kort beskrivelse av en operasjon, med navn i stedet for id-er. */
export function beskriv(kjede: Kjede, op: Operasjon, o: Ordbok): string {
  const b = o.scenario.beskriv;
  const leddNavn = (id: string) => kjede.ledd.find((l) => l.id === id)?.navn ?? id;
  const aktorNavn = (t: number | string, id: string) => {
    const L = typeof t === 'number' ? kjede.ledd[t] : kjede.ledd.find((l) => l.id === t);
    return L?.aktorer.find((a) => a.id === id)?.navn ?? id;
  };
  const liste = (t: number | string, ider: string[]) => ider.map((id) => aktorNavn(t, id)).join(', ');
  switch (op.type) {
    case 'horisontal_fusjon':
      return b.fusjon(leddNavn(op.ledd), liste(op.ledd, op.aktorer));
    case 'vertikal_integrasjon':
      return b.vertikal(aktorNavn(op.t, op.oppstrom), aktorNavn(op.t + 1, op.nedstrom), o.scenario.lukking[op.lukking]!);
    case 'eksklusivavtale':
      return b.eksklusiv(op.krav === 'selgerkrav', liste(op.t, op.selgere), liste(op.t + 1, op.kjopere));
    case 'leveringsnekt':
      return b.nekt(aktorNavn(op.t, op.selger), liste(op.t + 1, op.kjopere));
    case 'nyetablering':
      return b.ny(leddNavn(op.ledd), op.navn, op.andel);
    case 'exit':
      return b.exit(leddNavn(op.ledd), aktorNavn(op.ledd, op.aktor), op.til ? aktorNavn(op.ledd, op.til) : undefined);
    case 'salg':
      return b.salg(leddNavn(op.ledd), aktorNavn(op.ledd, op.selger), aktorNavn(op.ledd, op.kjoper), op.andel);
    case 'oppsplitting':
      return b.oppsplitting(leddNavn(op.ledd), aktorNavn(op.ledd, op.aktor), op.nye.map((x) => x.navn).join(', '), op.t !== undefined);
  }
}
