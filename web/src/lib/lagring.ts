import { del, entries, get, set } from 'idb-keyval';
import type { Kjede, Konkurranseform, Parameterspenn } from '@kindex/motor/modell';
import type { Operasjon } from './scenario';

/** Et marked brukeren har bygget eller kopiert, med eventuelle scenarier. Lagres bare i nettleseren. */
export interface LagretMarked {
  id: string;
  navn: string;
  endret: string;
  /** Utgangspunktet. */
  kjede: Kjede;
  scenarier: LagretScenario[];
  /** Observerte marginer per ledd (id), til kalibrering. Blir i nettleseren. */
  kalibrering?: Record<string, LagretKalibrering>;
}

export interface LagretKalibrering {
  form: 'cournot' | 'logit' | 'ces';
  /** Per aktør-id: Lerner-indeks (0–1), eller pris og kostnad. */
  obs: Record<string, { lerner?: number; pris?: number; kostnad?: number }>;
}

export interface Simuleringsoppsett {
  form: Exclude<Konkurranseform, 'ukjent'>;
  parameter: Parameterspenn;
  utenforandel: Parameterspenn;
  markedsstorrelseMnok?: number;
}

export interface LagretScenario {
  id: string;
  navn: string;
  /** Kjeden etter stegene, sist den ble regnet. Stegene er fasit; kjeden bygges på nytt fra markedet. */
  kjede: Kjede;
  /** Kort beskrivelse av endringene, for visning. */
  endringer: string[];
  /** Stegene, i rekkefølge. Mangler i filer fra før stegene ble lagret. */
  steg?: Operasjon[];
  /** Med i sammenligningen side ved side. */
  vis?: boolean;
  /** Valg for fusjonssimuleringen, når scenariet har en horisontal fusjon. */
  simulering?: Simuleringsoppsett;
}

const PREFIKS = 'marked:';

export async function hentAlle(): Promise<LagretMarked[]> {
  const alle = await entries<string, LagretMarked>();
  return alle
    .filter(([k]) => String(k).startsWith(PREFIKS))
    .map(([, v]) => v)
    .sort((a, b) => b.endret.localeCompare(a.endret));
}

export const hent = (id: string) => get<LagretMarked>(PREFIKS + id);

export async function lagre(m: LagretMarked): Promise<void> {
  await set(PREFIKS + m.id, { ...m, endret: new Date().toISOString() });
}

export const slett = (id: string) => del(PREFIKS + id);

export function nyId(): string {
  return crypto.randomUUID();
}

/** Filformat for eksport. Versjonert så gamle filer kan leses. */
interface Eksportfil {
  format: 'kindex-marked';
  versjon: 1;
  eksportert: string;
  marked: LagretMarked;
}

export function eksporter(m: LagretMarked): void {
  const fil: Eksportfil = { format: 'kindex-marked', versjon: 1, eksportert: new Date().toISOString(), marked: m };
  const blob = new Blob([JSON.stringify(fil, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${m.navn.replace(/[^\p{L}\p{N}_-]+/gu, '_')}.kindex.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function importer(fil: File, feiltekst = 'Filen er ikke et K-indeks-marked eller en kjedefil.'): Promise<LagretMarked> {
  const data = JSON.parse(await fil.text()) as Partial<Eksportfil> & { ledd?: unknown };
  let marked: LagretMarked;
  if (data.format === 'kindex-marked' && data.marked) {
    marked = { ...data.marked, id: nyId() };
  } else if (Array.isArray(data.ledd)) {
    // En ren kjedefil, f.eks. lastet ned fra katalogen.
    const kjede = data as unknown as Kjede;
    marked = { id: nyId(), navn: kjede.navn, endret: '', kjede, scenarier: [] };
  } else {
    throw new Error(feiltekst);
  }
  await lagre(marked);
  return marked;
}
