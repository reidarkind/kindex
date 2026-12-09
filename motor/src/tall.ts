/**
 * Tall med intervall, tallklasse og forklaringsreferanse, og den lineære representasjonen
 * motoren bruker internt for å føre ufullstendige data gjennom alle utledede tall.
 */
import type { Tallklasse } from './modell.js';
import type { ForklaringId } from './forklaringer.js';

/**
 * Et intervall. `null` betyr ubegrenset i den retningen (for eksempel entropi uten tak på
 * antall aktører). Når dataene er fullstendige, er lav = hoy = punkt.
 */
export interface Intervall {
  lav: number | null;
  hoy: number | null;
  /** Punktanslag under valgt restantakelse, når det finnes. */
  punkt?: number;
}

/** Ett tall i analysen: verdi, tallklasse og nøkkel inn i forklaringstabellen. */
export interface Tall {
  verdi: Intervall;
  klasse: Tallklasse;
  forklaring: ForklaringId;
  /** Kort merknad om dette tallet spesielt, for eksempel hvilken parameter som er brukt. */
  merknad?: string;
}

const endelig = (x: number): number | null => (Number.isFinite(x) ? x : null);

/** Lager et intervall fra to grenser (sorteres) og et valgfritt punkt. ±∞ blir null. */
export function intervall(a: number, b: number, punkt?: number): Intervall {
  const lav = Math.min(a, b);
  const hoy = Math.max(a, b);
  const iv: Intervall = { lav: lav === -Infinity ? null : lav, hoy: hoy === Infinity ? null : hoy };
  if (Number.isNaN(lav) || Number.isNaN(hoy)) return { lav: null, hoy: null };
  if (punkt !== undefined && Number.isFinite(punkt)) iv.punkt = punkt;
  return iv;
}

/** Et eksakt tall. */
export function eksakt(x: number): Intervall {
  const e = endelig(x);
  return e === null ? { lav: null, hoy: null } : { lav: e, hoy: e, punkt: e };
}

export function tall(verdi: Intervall, klasse: Tallklasse, forklaring: ForklaringId, merknad?: string): Tall {
  const t: Tall = { verdi, klasse, forklaring };
  if (merknad) t.merknad = merknad;
  return t;
}

/** Lav ende som tall (−∞ for null). */
export const lavAv = (iv: Intervall): number => (iv.lav === null ? -Infinity : iv.lav);
/** Høy ende som tall (+∞ for null). */
export const hoyAv = (iv: Intervall): number => (iv.hoy === null ? Infinity : iv.hoy);

/** Anvender en monoton funksjon på et intervall. */
export function anvend(iv: Intervall, f: (x: number) => number): Intervall {
  const a = f(lavAv(iv));
  const b = f(hoyAv(iv));
  return intervall(a, b, iv.punkt === undefined ? undefined : f(iv.punkt));
}

// ---------------------------------------------------------------------------------------
// Ufullstendige data. Hvert ledd t med uobservert rest r_t har to ukjente: entropien X_t og
// HHI-en Y_t i restens egen sammensetning. Alle mål motoren regner er affine i disse
// (se ufullstendig.ts), så de føres som k + Σ x_t·X_t + Σ y_t·Y_t.
// ---------------------------------------------------------------------------------------

export interface Spenn {
  lav: number;
  /** Kan være Infinity. */
  hoy: number;
  punkt?: number;
}

/** Restens ukjente sammensetning på ett ledd. */
export interface Restparametre {
  /** Restens masse r = 1 − dekningsgrad. */
  r: number;
  /** Entropien i restens interne fordeling, H(q). */
  X: Spenn;
  /** HHI i restens interne fordeling, Σ q². */
  Y: Spenn;
}

export interface Lin {
  k: number;
  x: number[];
  y: number[];
}

export function lin(T: number, k = 0): Lin {
  return { k, x: new Array<number>(T).fill(0), y: new Array<number>(T).fill(0) };
}

export function linSum(a: Lin, b: Lin, fb = 1): Lin {
  return { k: a.k + fb * b.k, x: a.x.map((v, t) => v + fb * b.x[t]!), y: a.y.map((v, t) => v + fb * b.y[t]!) };
}

export function linSkaler(a: Lin, f: number): Lin {
  return { k: a.k * f, x: a.x.map((v) => v * f), y: a.y.map((v) => v * f) };
}

const ganger = (k: number, x: number): number => (k === 0 ? 0 : k * x);

/** Intervallet til en affin form over boksen av restparametre. Eksakt for affine former. */
export function linIntervall(a: Lin, rest: Restparametre[]): Intervall {
  let lav = a.k;
  let hoy = a.k;
  let punkt: number | undefined = a.k;
  const legg = (k: number, s: Spenn): void => {
    if (k === 0) return;
    const p = ganger(k, s.lav);
    const q = ganger(k, s.hoy);
    lav += Math.min(p, q);
    hoy += Math.max(p, q);
    if (punkt !== undefined) punkt = s.punkt === undefined ? undefined : punkt + k * s.punkt;
  };
  a.x.forEach((k, t) => legg(k, rest[t]!.X));
  a.y.forEach((k, t) => legg(k, rest[t]!.Y));
  return intervall(lav, hoy, punkt);
}

/** Om formen avhenger av noen restparameter. */
export function linErKonstant(a: Lin): boolean {
  return a.x.every((v) => v === 0) && a.y.every((v) => v === 0);
}
