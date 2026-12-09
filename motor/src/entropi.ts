/**
 * Grunnleggende mål på en fordeling: Shannon-entropi og HHI. Alle entropier er i nats.
 */

/** x·ln x med 0·ln 0 = 0. */
export function xlnx(x: number): number {
  return x > 0 ? x * Math.log(x) : 0;
}

/** Shannon-entropi −Σ p ln p. Normaliserer ikke; nuller og negative verdier ignoreres. */
export function entropi(p: ArrayLike<number>): number {
  let h = 0;
  for (let i = 0; i < p.length; i++) h -= xlnx(p[i]!);
  return h === 0 ? 0 : h; // unngå −0
}

/** HHI på skalaen 0–1: Σ p². */
export function hhi(p: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) s += p[i]! * p[i]!;
  return s;
}

/** Binær entropi Λ(s) = −s ln s − (1 − s) ln(1 − s) (sats 16). */
export function binaerEntropi(s: number): number {
  if (s <= 0 || s >= 1) return 0;
  return -xlnx(s) - xlnx(1 - s);
}

/** Summen av elementene. */
export function sum(p: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) s += p[i]!;
  return s;
}

/** Normaliserer til sum 1. Returnerer en kopi. */
export function normaliser(p: ArrayLike<number>): number[] {
  const s = sum(p);
  return Array.from(p, (x) => (s > 0 ? x / s : 0));
}
