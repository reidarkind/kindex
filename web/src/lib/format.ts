import type { Intervall, Tall } from '@kindex/motor';

let locale = 'nb-NO';
/** Settes av språkvalget: nb-NO gir 0,273, en-GB gir 0.273. */
export function settTallsprak(l: string): void {
  locale = l;
}
export const tallsprak = () => locale;

/** Heltall med tusenskille etter språket. */
export function heltall(x: number): string {
  return x.toLocaleString(locale, { maximumFractionDigits: 0 });
}

/** Tall med desimaler etter språket (norsk desimalkomma som standard). */
export function fmt(x: number | null | undefined, desimaler = 3): string {
  if (x === null || x === undefined || Number.isNaN(x)) return '–';
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '−∞';
  return x.toLocaleString(locale, { minimumFractionDigits: desimaler, maximumFractionDigits: desimaler });
}

/** Andel 0–1 som prosent. */
export function prosent(x: number | null | undefined, desimaler = 1): string {
  if (x === null || x === undefined || Number.isNaN(x)) return '–';
  return locale.startsWith('en') ? `${fmt(x * 100, desimaler)}%` : `${fmt(x * 100, desimaler)} %`;
}

/** HHI 0–1 som punkter 0–10 000. */
export function hhiPunkter(x: number | null | undefined): string {
  return x === null || x === undefined ? '–' : fmt(x * 10000, 0);
}

export interface Visningsvalg {
  /** Multipliser verdien, f.eks. 10 000 for HHI-punkter eller 100 for prosent. */
  skala?: number;
  desimaler?: number;
  /** Tekst etter tallet, f.eks. ' %'. */
  suffiks?: string;
}

/** Om intervallet er ett tall (lav = høy). */
export function erPunkt(iv: Intervall): boolean {
  return iv.lav !== null && iv.hoy !== null && Math.abs(iv.lav - iv.hoy) <= 1e-12 * Math.max(1, Math.abs(iv.lav));
}

/** Verdien som tekst: «punkt» når lav = høy, ellers «punkt (lav–høy)» eller «lav–høy». */
export function visIntervall(iv: Intervall, v: Visningsvalg = {}): string {
  const s = v.skala ?? 1;
  const d = v.desimaler ?? 3;
  const suf = v.suffiks ?? '';
  const f = (x: number | null | undefined, side: 'lav' | 'hoy' | 'punkt'): string => {
    if (x === null) return side === 'lav' ? '−∞' : '∞';
    if (x === undefined) return '–';
    return fmt(x * s, d);
  };
  if (iv.lav === null && iv.hoy === null && iv.punkt === undefined) return '–';
  if (erPunkt(iv)) return `${f(iv.punkt ?? iv.lav, 'punkt')}${suf}`;
  const spenn = iv.hoy === null ? `≥ ${f(iv.lav, 'lav')}` : iv.lav === null ? `≤ ${f(iv.hoy, 'hoy')}` : `${f(iv.lav, 'lav')}–${f(iv.hoy, 'hoy')}`;
  if (iv.punkt !== undefined) return `${f(iv.punkt, 'punkt')}${suf} (${spenn})`;
  return `${spenn}${suf}`;
}

/** Midtverdien til et tall: punkt, ellers lav, ellers høy. */
export function midt(t: Tall | null | undefined): number | null {
  if (!t) return null;
  const iv = t.verdi;
  return iv.punkt ?? iv.lav ?? iv.hoy ?? null;
}

/** Kort FNV-1a-hash av en streng, til cachenøkler. */
export function hash(tekst: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < tekst.length; i++) {
    h ^= tekst.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36) + tekst.length.toString(36);
}
