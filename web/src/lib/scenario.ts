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
  | { type: 'exit'; ledd: string; aktor: string; til?: string };

export const OPERASJONER: Operasjon['type'][] = ['horisontal_fusjon', 'vertikal_integrasjon', 'eksklusivavtale', 'leveringsnekt', 'nyetablering', 'exit'];
export const LUKKINGER: Lukkingsvalg[] = ['ingen', 'innkjop', 'salg', 'begge'];

function unikId(kjede: Kjede, ledd: string, grunn: string): string {
  const L = kjede.ledd.find((l) => l.id === ledd);
  const brukt = new Set(L?.aktorer.map((a) => a.id));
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
  }
}
