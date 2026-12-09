/**
 * Tilgangskanalen (grunnlagsartikkelen del 7): logit over veier, log-summen og lukking.
 *
 * Kronetall regnes BARE for lukking av lenker, med (1/α)·ln(1 − q). Fusjoner måles aldri med
 * ΔK/α (grunnlagsartikkelen del 6.1 og 7.1; README regel 1).
 */
import { entropi } from './entropi.js';

/** Log-summen (1/α)·ln Σ e^{α δ_ω}, regnet stabilt. */
export function logsum(delta: ArrayLike<number>, alfa: number): number {
  let maks = -Infinity;
  for (let i = 0; i < delta.length; i++) maks = Math.max(maks, alfa * delta[i]!);
  let s = 0;
  for (let i = 0; i < delta.length; i++) s += Math.exp(alfa * delta[i]! - maks);
  return (maks + Math.log(s)) / alfa;
}

/** Valgsannsynlighetene p_ω = e^{α δ_ω} / Z. */
export function logitAndeler(delta: ArrayLike<number>, alfa: number): number[] {
  const L = logsum(delta, alfa);
  return Array.from(delta, (d) => Math.exp(alfa * (d - L)));
}

/**
 * Dekomponeringen i sats 9: log-summen = E_p[δ] + H(p)/α (`logsum_decomposition`).
 * Returnerer begge sider.
 */
export function logsumDekomponering(delta: ArrayLike<number>, alfa: number): { logsum: number; forventning: number; entropiledd: number } {
  const p = logitAndeler(delta, alfa);
  let E = 0;
  for (let i = 0; i < p.length; i++) E += p[i]! * delta[i]!;
  return { logsum: logsum(delta, alfa), forventning: E, entropiledd: entropi(p) / alfa };
}

/** α·ΔCS ved lukking av veier med masse q, til faste priser: ln(1 − q) (sats 10, `closure_CS`). */
export function lukkingstapNats(q: number): number {
  return Math.log(1 - q);
}

/** ΔCS = (1/α)·ln(1 − q) (sats 10). Negativt tall er tap. */
export function lukkingstap(q: number, alfa: number): number {
  return Math.log(1 - q) / alfa;
}

/**
 * Massen q av veier som bruker minst én stengt lenke, i en Markov-kjede av koblinger.
 * `P[t]` er koblingen mellom ledd t og t+1 (radvis), `andeler[t]` andelene på ledd t, og
 * `stengt[t][i*m + j]` sann for lenker som stenges.
 */
export function lukketMasse(P: ArrayLike<number>[], andeler: number[][], stengt: ArrayLike<boolean | number>[]): number {
  let a = andeler[0]!.slice();
  for (let t = 0; t < P.length; t++) {
    const r = andeler[t]!;
    const m = andeler[t + 1]!.length;
    const na = new Array<number>(m).fill(0);
    for (let i = 0; i < r.length; i++) {
      if (!(r[i]! > 0) || !(a[i]! > 0)) continue;
      const f = a[i]! / r[i]!;
      for (let j = 0; j < m; j++) if (!stengt[t]![i * m + j]) na[j] = na[j]! + f * P[t]![i * m + j]!;
    }
    a = na;
  }
  const igjen = a.reduce((s, x) => s + x, 0);
  return Math.min(1, Math.max(0, 1 - igjen));
}
