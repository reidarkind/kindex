/**
 * Den strukturelle koblingen mellom to naboledd: døde lenker (pkt. 2), så Sinkhorn på B
 * med kontroll mot A9 (pkt. 3). Returnerer enten en kontrollert kobling eller en feil med
 * årsak, aldri ukontrollerte tall.
 */
import { finnDodeLenker, maksFlyt, type DodLenke } from './maksflyt.js';
import { kontrollerA9, sinkhorn } from './sinkhorn.js';
import { tx, type Sprak } from './sprak.js';

export interface Koblingsvalg {
  /** Toleranse for rad- og kolonnesummer i kontrollene (A8, A9). Standard 1e-9. */
  toleranse?: number;
  /** Største antall Sinkhorn-iterasjoner. Standard 20 000. */
  maksIterasjoner?: number;
  /** Språk for feiltekstene (`arsak`). Standard 'nb'. */
  sprak?: Sprak;
}

export type Koblingsresultat =
  | {
      status: 'ok';
      /** Koblingen, radvis n × m, med radsummer r og kolonnesummer c. */
      P: Float64Array;
      /** B: tilgangsmatrisen med døde lenker satt til null. */
      B: Float64Array;
      u: Float64Array;
      v: Float64Array;
      dode: DodLenke[];
      iterasjoner: number;
      maksAvvik: number;
    }
  | {
      status: 'feil';
      kode: 'ingen_tillatt_kobling' | 'ulike_summer' | 'ikke_konvergert' | 'kontroll_feilet' | 'a8_feilet';
      arsak: string;
      dode: DodLenke[];
      mangel?: { selgere: number[]; kjopere: number[]; sumSelgere: number; sumKjopere: number };
    };

/**
 * Regner den strukturelle koblingen for andeler r (selgere) og c (kjøpere) og tilgangsmatrise
 * A (radvis n × m, verdier i [0, 1]). Aktører med andel 0 holdes utenfor og får nullrader.
 */
export function strukturellKobling(
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  A: ArrayLike<number>,
  valg: Koblingsvalg = {},
): Koblingsresultat {
  const tol = valg.toleranse ?? 1e-9;
  const maksIt = valg.maksIterasjoner ?? 20000;
  const v_ = tx(valg.sprak);
  const n = r.length;
  const m = c.length;
  let sr = 0;
  let sc = 0;
  for (let i = 0; i < n; i++) sr += r[i]!;
  for (let j = 0; j < m; j++) sc += c[j]!;
  if (Math.abs(sr - sc) > tol)
    return {
      status: 'feil',
      kode: 'ulike_summer',
      arsak: v_(
        `Andelene på de to leddene summerer ulikt (${sr.toFixed(6)} mot ${sc.toFixed(6)}).`,
        `The shares at the two stages sum to different totals (${sr.toFixed(6)} vs ${sc.toFixed(6)}).`,
      ),
      dode: [],
    };

  // Hold aktører med andel 0 utenfor.
  const ri: number[] = [];
  const cj: number[] = [];
  for (let i = 0; i < n; i++) if (r[i]! > 0) ri.push(i);
  for (let j = 0; j < m; j++) if (c[j]! > 0) cj.push(j);
  const nn = ri.length;
  const mm = cj.length;
  const rr = Float64Array.from(ri, (i) => r[i]!);
  const cc = Float64Array.from(cj, (j) => (c[j]! * sr) / sc);
  const AA = new Float64Array(nn * mm);
  const apen = new Uint8Array(nn * mm);
  for (let a = 0; a < nn; a++)
    for (let b = 0; b < mm; b++) {
      const x = A[ri[a]! * m + cj[b]!]!;
      AA[a * mm + b] = x;
      apen[a * mm + b] = x > 0 ? 1 : 0;
    }

  const flyt = maksFlyt(rr, cc, apen, tol);
  if (!flyt.tillatt) {
    const g = flyt.mangel!;
    return {
      status: 'feil',
      kode: 'ingen_tillatt_kobling',
      arsak: v_(
        `Andelene og tilgangsmatrisen tillater ingen kobling (forutsetningen i sats A1 svikter): ` +
          `${g.selgere.length} selgere med samlet andel ${g.sumSelgere.toFixed(6)} kan bare levere til ` +
          `${g.kjopere.length} kjøpere med samlet andel ${g.sumKjopere.toFixed(6)} ` +
          `(underskudd ${(g.sumSelgere - g.sumKjopere).toExponential(2)}).`,
        `The shares and the access matrix admit no coupling (the premise of Theorem A1 fails): ` +
          `${g.selgere.length} sellers with combined share ${g.sumSelgere.toFixed(6)} can only supply ` +
          `${g.kjopere.length} buyers with combined share ${g.sumKjopere.toFixed(6)} ` +
          `(shortfall ${(g.sumSelgere - g.sumKjopere).toExponential(2)}).`,
      ),
      dode: [],
      mangel: {
        selgere: g.selgere.map((a) => ri[a]!),
        kjopere: g.kjopere.map((b) => cj[b]!),
        sumSelgere: g.sumSelgere,
        sumKjopere: g.sumKjopere,
      },
    };
  }
  const dodeRed = finnDodeLenker(rr, cc, apen, flyt.flyt, tol);
  const dode: DodLenke[] = dodeRed.map((d) => ({
    i: ri[d.i]!,
    j: cj[d.j]!,
    kontrollert: d.kontrollert,
    begrunnelse: {
      R: d.begrunnelse.R.map((a) => ri[a]!),
      C: d.begrunnelse.C.map((b) => cj[b]!),
      sumR: d.begrunnelse.sumR,
      sumC: d.begrunnelse.sumC,
    },
  }));
  const ikkeKontrollert = dode.filter((d) => !d.kontrollert);
  if (ikkeKontrollert.length)
    return {
      status: 'feil',
      kode: 'a8_feilet',
      arsak: v_(
        `${ikkeKontrollert.length} døde lenker har en begrunnelse som ikke består kontrollen mot sats A8.`,
        `${ikkeKontrollert.length} dead links have a justification that fails the check against Theorem A8.`,
      ),
      dode,
    };

  const BB = AA.slice();
  for (const d of dodeRed) BB[d.i * mm + d.j] = 0;
  const sk = sinkhorn(BB, rr, cc, tol * 1e-3, maksIt);
  const kontroll = kontrollerA9(BB, rr, cc, sk.u, sk.v, sk.P, tol, valg.sprak);
  if (!kontroll.ok) {
    const konvergert = sk.maksAvvik <= tol;
    return {
      status: 'feil',
      kode: konvergert ? 'kontroll_feilet' : 'ikke_konvergert',
      arsak: konvergert
        ? v_(`Sinkhorn-resultatet består ikke kontrollen mot sats A9: ${kontroll.arsak}`, `The Sinkhorn result fails the check against Theorem A9: ${kontroll.arsak}`)
        : v_(
            `Sinkhorn konvergerte ikke etter ${sk.iterasjoner} iterasjoner (største avvik ${sk.maksAvvik.toExponential(2)}). ${kontroll.arsak ?? ''}`,
            `Sinkhorn did not converge after ${sk.iterasjoner} iterations (largest deviation ${sk.maksAvvik.toExponential(2)}). ${kontroll.arsak ?? ''}`,
          ).trim(),
      dode,
    };
  }

  // Sett inn igjen aktører med andel 0.
  const P = new Float64Array(n * m);
  const B = new Float64Array(n * m);
  const u = new Float64Array(n);
  const v = new Float64Array(m);
  for (let a = 0; a < nn; a++) u[ri[a]!] = sk.u[a]!;
  for (let b = 0; b < mm; b++) v[cj[b]!] = sk.v[b]!;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) B[i * m + j] = A[i * m + j]!;
  for (const d of dode) B[d.i * m + d.j] = 0;
  for (let a = 0; a < nn; a++) for (let b = 0; b < mm; b++) P[ri[a]! * m + cj[b]!] = sk.P[a * mm + b]!;
  return { status: 'ok', P, B, u, v, dode, iterasjoner: sk.iterasjoner, maksAvvik: kontroll.maksAvvik };
}
