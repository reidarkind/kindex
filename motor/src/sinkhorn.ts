/**
 * Sinkhorn-iterasjon og kontrollen mot sats A9 (regnemotoren pkt. 3).
 *
 * Konvergens er ikke bevist og trengs ikke: resultatet godtas bare når kontrollen består.
 */
import { tx, type Sprak } from './sprak.js';

export interface Sinkhornresultat {
  u: Float64Array;
  v: Float64Array;
  /** Koblingen P_ij = u_i · B_ij · v_j, radvis n × m. */
  P: Float64Array;
  iterasjoner: number;
  /** Største avvik i rad- eller kolonnesum etter siste iterasjon. */
  maksAvvik: number;
}

export interface A9Kontroll {
  ok: boolean;
  arsak?: string;
  maksAvvik: number;
}

/** Kjører Sinkhorn til rad- og kolonnesummene stemmer innenfor `tol`, eller til `maksIterasjoner`. */
export function sinkhorn(
  B: ArrayLike<number>,
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  tol = 1e-12,
  maksIterasjoner = 10000,
): Sinkhornresultat {
  const n = r.length;
  const m = c.length;
  const u = new Float64Array(n).fill(1);
  const v = new Float64Array(m).fill(1);
  const Bv = new Float64Array(n);
  const Btu = new Float64Array(m);
  let it = 0;
  let avvik = Infinity;
  for (; it < maksIterasjoner; it++) {
    Bv.fill(0);
    for (let i = 0; i < n; i++) {
      let s = 0;
      const o = i * m;
      for (let j = 0; j < m; j++) s += B[o + j]! * v[j]!;
      Bv[i] = s;
    }
    if (it > 0) {
      // Kolonnesummene er eksakte etter v-steget; mål radavviket.
      avvik = 0;
      for (let i = 0; i < n; i++) avvik = Math.max(avvik, Math.abs(u[i]! * Bv[i]! - r[i]!));
      if (!(avvik > tol)) break;
    }
    for (let i = 0; i < n; i++) u[i] = r[i]! / Bv[i]!;
    Btu.fill(0);
    for (let i = 0; i < n; i++) {
      const ui = u[i]!;
      const o = i * m;
      for (let j = 0; j < m; j++) Btu[j] = Btu[j]! + B[o + j]! * ui;
    }
    for (let j = 0; j < m; j++) v[j] = c[j]! / Btu[j]!;
    // Hold skaleringene balansert, så de ikke flyter over eller under.
    if (it % 64 === 63) {
      let mu = 0;
      let mv = 0;
      for (let i = 0; i < n; i++) mu = Math.max(mu, u[i]!);
      for (let j = 0; j < m; j++) mv = Math.max(mv, v[j]!);
      const k = Math.sqrt(mv / mu);
      if (Number.isFinite(k) && k > 0) {
        for (let i = 0; i < n; i++) u[i] = u[i]! * k;
        for (let j = 0; j < m; j++) v[j] = v[j]! / k;
      }
    }
  }
  const P = new Float64Array(n * m);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) P[i * m + j] = u[i]! * B[i * m + j]! * v[j]!;
  return { u, v, P, iterasjoner: it, maksAvvik: marginalAvvik(P, r, c) };
}

/** Største avvik mellom radsummer/kolonnesummer i P og r/c. */
export function marginalAvvik(P: ArrayLike<number>, r: ArrayLike<number>, c: ArrayLike<number>): number {
  const n = r.length;
  const m = c.length;
  let avvik = 0;
  const kol = new Float64Array(m);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < m; j++) {
      s += P[i * m + j]!;
      kol[j] = kol[j]! + P[i * m + j]!;
    }
    avvik = Math.max(avvik, Math.abs(s - r[i]!));
  }
  for (let j = 0; j < m; j++) avvik = Math.max(avvik, Math.abs(kol[j]! - c[j]!));
  return avvik;
}

/**
 * Kontroll mot sats A9 (`product_form_max_entropy_dead`): P = u_i · B_ij · v_j med u, v > 0
 * og endelige, null der B er null, ikke-negativ, og rad- og kolonnesummer innenfor `tol`.
 * Består P, er den per A9 og A5 den entydige strukturelle koblingen.
 */
export function kontrollerA9(
  B: ArrayLike<number>,
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  u: ArrayLike<number>,
  v: ArrayLike<number>,
  P: ArrayLike<number>,
  tol = 1e-9,
  sprak?: Sprak,
): A9Kontroll {
  const tt = tx(sprak);
  const n = r.length;
  const m = c.length;
  for (let i = 0; i < n; i++)
    if (!(u[i]! > 0) || !Number.isFinite(u[i]!))
      return { ok: false, arsak: tt(`Skaleringen u er ikke positiv og endelig for rad ${i}.`, `The scaling u is not positive and finite for row ${i}.`), maksAvvik: NaN };
  for (let j = 0; j < m; j++)
    if (!(v[j]! > 0) || !Number.isFinite(v[j]!))
      return { ok: false, arsak: tt(`Skaleringen v er ikke positiv og endelig for kolonne ${j}.`, `The scaling v is not positive and finite for column ${j}.`), maksAvvik: NaN };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const k = i * m + j;
      const forventet = u[i]! * B[k]! * v[j]!;
      if (!Number.isFinite(P[k]!) || P[k]! < 0)
        return { ok: false, arsak: tt(`Koblingen har en ugyldig verdi i (${i}, ${j}).`, `The coupling has an invalid value at (${i}, ${j}).`), maksAvvik: NaN };
      if (Math.abs(P[k]! - forventet) > 1e-12 * Math.max(1, forventet))
        return { ok: false, arsak: tt(`Koblingen er ikke på produktform i (${i}, ${j}).`, `The coupling is not in product form at (${i}, ${j}).`), maksAvvik: NaN };
      if (B[k] === 0 && P[k] !== 0)
        return { ok: false, arsak: tt(`Koblingen bærer volum på en stengt eller død lenke (${i}, ${j}).`, `The coupling carries volume on a closed or dead link (${i}, ${j}).`), maksAvvik: NaN };
    }
  const avvik = marginalAvvik(P, r, c);
  if (!(avvik <= tol))
    return {
      ok: false,
      arsak: tt(
        `Rad- og kolonnesummene stemmer ikke: største avvik ${avvik.toExponential(2)} er over toleransen ${tol.toExponential(0)}.`,
        `Row and column sums do not match: largest deviation ${avvik.toExponential(2)} exceeds the tolerance ${tol.toExponential(0)}.`,
      ),
      maksAvvik: avvik,
    };
  return { ok: true, maksAvvik: avvik };
}
