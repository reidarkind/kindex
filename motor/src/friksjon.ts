/**
 * Friksjon og realisert nivå (regnemotoren pkt. 9; grunnlagsartikkelen del 7.4 og sats A3).
 *
 * Fra observerte strømmer F er A bestemt opp til rad- og kolonneskalering: F_ij = u_i·A_ij·v_j.
 * Kryssforholdene A_ij·A_kl/(A_il·A_kj) er skaleringsfrie. Ankerlenker som antas friksjonsfrie
 * (A = 1) fastlegger skaleringen når de binder sammen hele grafen. K på friksjonsnivå avhenger
 * ikke av skaleringen, fordi Sinkhorn absorberer den; ankrene trengs bare for å lese nivået på A.
 *
 * Modellen er mettet: A fanger alt parspesifikt, også geografi og vane. Implementasjonen er
 * bevisst enkel: A_ij = F_ij/(u_i·v_j) på lenker med strøm, 0 på lenker uten.
 */
import type { Strom } from './modell.js';
import { entropi } from './entropi.js';
import { sinkhorn } from './sinkhorn.js';
import type { Friksjonsresultat } from './typer.js';
import { tx, type Sprak } from './sprak.js';

/** Kryssforholdet A_ij·A_kl / (A_il·A_kj) i en radvis n × m-matrise (sats A3). */
export function kryssforhold(A: ArrayLike<number>, m: number, i: number, j: number, k: number, l: number): number {
  return (A[i * m + j]! * A[k * m + l]!) / (A[i * m + l]! * A[k * m + j]!);
}

/** Strømmene som radvis matrise over gitte selgere og kjøpere. Ukjente id-er gir varsel. */
export function strommatrise(
  selgere: string[],
  kjopere: string[],
  strommer: Strom[],
  sprak?: Sprak,
): { F: Float64Array; anker: Uint8Array; varsler: string[] } {
  const v = tx(sprak);
  const n = selgere.length;
  const m = kjopere.length;
  const ri = new Map(selgere.map((id, i) => [id, i]));
  const cj = new Map(kjopere.map((id, j) => [id, j]));
  const F = new Float64Array(n * m);
  const anker = new Uint8Array(n * m);
  const varsler: string[] = [];
  for (const s of strommer) {
    const i = ri.get(s.fra);
    const j = cj.get(s.til);
    if (i === undefined || j === undefined) {
      varsler.push(v(`Strømmen ${s.fra} → ${s.til} viser til en ukjent aktør og er utelatt.`, `The flow ${s.fra} → ${s.til} refers to an unknown actor and is left out.`));
      continue;
    }
    if (!(s.volum >= 0)) {
      varsler.push(v(`Strømmen ${s.fra} → ${s.til} har negativt eller ugyldig volum og er utelatt.`, `The flow ${s.fra} → ${s.til} has a negative or invalid volume and is left out.`));
      continue;
    }
    F[i * m + j] = F[i * m + j]! + s.volum;
    if (s.anker) anker[i * m + j] = 1;
  }
  return { F, anker, varsler };
}

/**
 * Estimerer A fra strømmene, normert med ankerlenkene. Uten ankre, eller når ankrene ikke binder
 * sammen grafen, normeres A med løftet F_ij/(R_i·C_j) delt på største løft, og status er
 * 'ikke_identifisert': da er bare kryssforholdene og K på friksjonsnivå meningsfulle.
 */
export function estimerFriksjon(
  selgere: string[],
  kjopere: string[],
  strommer: Strom[],
  /** Tilgangsmatrisen fra kjeden (radvis n × m), for kontrollen mot strøm på stengte lenker. */
  B?: ArrayLike<number>,
  sprak?: Sprak,
): Friksjonsresultat & { matrise: Float64Array } {
  const v = tx(sprak);
  const n = selgere.length;
  const m = kjopere.length;
  const { F, anker, varsler } = strommatrise(selgere, kjopere, strommer, sprak);
  const tom = (arsak: string): Friksjonsresultat & { matrise: Float64Array } => ({
    status: 'feil',
    arsak,
    A: [],
    ankre: 0,
    komponenter: [],
    ankeravvik: 0,
    ubrukteLenker: 0,
    kontrollavvik: null,
    varsler,
    matrise: new Float64Array(n * m),
  });
  // Steg 1: ingen strøm på stengte lenker.
  if (B) {
    const brudd: string[] = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) if (F[i * m + j]! > 0 && !(B[i * m + j]! > 0)) brudd.push(`${selgere[i]} → ${kjopere[j]}`);
    if (brudd.length)
      return tom(
        v(
          `Strøm på ${brudd.length} lenker som er stengt i tilgangsmatrisen (${brudd.slice(0, 5).join(', ')}${brudd.length > 5 ? ', …' : ''}). Dataene eller tilgangsmatrisen er feil.`,
          `Flow on ${brudd.length} links that are closed in the access matrix (${brudd.slice(0, 5).join(', ')}${brudd.length > 5 ? ', …' : ''}). The data or the access matrix is wrong.`,
        ),
      );
  }
  for (let k = 0; k < n * m; k++)
    if (anker[k] && !(F[k]! > 0))
      varsler.push(
        v(
          `Ankeret ${selgere[Math.floor(k / m)]} → ${kjopere[k % m]} har null strøm, i strid med modellen; det er ikke brukt.`,
          `The anchor ${selgere[Math.floor(k / m)]} → ${kjopere[k % m]} has zero flow, contrary to the model; it is not used.`,
        ),
      );
  const R = new Float64Array(n);
  const C = new Float64Array(m);
  let total = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      R[i] = R[i]! + F[i * m + j]!;
      C[j] = C[j]! + F[i * m + j]!;
      total += F[i * m + j]!;
    }
  if (!(total > 0)) return tom(v('Ingen positive strømmer.', 'No positive flows.'));

  // Komponenter i ankergrafen over aktører med strøm (union–find).
  const forelder = Array.from({ length: n + m }, (_, k) => k);
  const rot = (a: number): number => {
    while (forelder[a] !== a) a = forelder[a] = forelder[forelder[a]!]!;
    return a;
  };
  let ankre = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      if (anker[i * m + j] && F[i * m + j]! > 0) {
        ankre++;
        forelder[rot(i)] = rot(n + j);
      }
  const aktiv = (a: number): boolean => (a < n ? R[a]! > 0 : C[a - n]! > 0);
  const grupper = new Map<number, string[]>();
  for (let a = 0; a < n + m; a++) {
    if (!aktiv(a)) continue;
    const g = rot(a);
    if (!grupper.has(g)) grupper.set(g, []);
    grupper.get(g)!.push(a < n ? selgere[a]! : kjopere[a - n]!);
  }
  const komponenter = [...grupper.values()];
  const identifisert = ankre > 0 && komponenter.length === 1;

  const A = new Float64Array(n * m);
  let ankeravvik = 0;
  if (identifisert) {
    // log u_i + log v_j = log F_ij langs et utspennende tre av ankrene.
    const lu = new Float64Array(n).fill(NaN);
    const lv = new Float64Array(m).fill(NaN);
    const start = R.findIndex((x) => x > 0);
    lu[start] = 0;
    const ko: number[] = [start];
    while (ko.length) {
      const a = ko.pop()!;
      if (a < n) {
        for (let j = 0; j < m; j++)
          if (anker[a * m + j] && F[a * m + j]! > 0 && Number.isNaN(lv[j]!)) {
            lv[j] = Math.log(F[a * m + j]!) - lu[a]!;
            ko.push(n + j);
          }
      } else {
        const j = a - n;
        for (let i = 0; i < n; i++)
          if (anker[i * m + j] && F[i * m + j]! > 0 && Number.isNaN(lu[i]!)) {
            lu[i] = Math.log(F[i * m + j]!) - lv[j]!;
            ko.push(i);
          }
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const f = F[i * m + j]!;
        if (!(f > 0)) continue;
        A[i * m + j] = Math.exp(Math.log(f) - lu[i]! - lv[j]!);
        if (anker[i * m + j]) ankeravvik = Math.max(ankeravvik, Math.abs(Math.log(A[i * m + j]!)));
      }
    if (ankeravvik > 1e-6)
      varsler.push(
        v(
          `Ankerlenkene er ikke innbyrdes konsistente (største avvik ${ankeravvik.toFixed(3)} i log-skala): kryssforholdene langs ankrene er ikke 1. A er normert langs et utspennende tre av ankrene.`,
          `The anchor links are not mutually consistent (largest deviation ${ankeravvik.toFixed(3)} on log scale): the cross-ratios along the anchors are not 1. A is normalised along a spanning tree of the anchors.`,
        ),
      );
    let maks = 0;
    for (let k = 0; k < n * m; k++) maks = Math.max(maks, A[k]!);
    if (maks > 1 + 1e-9)
      varsler.push(
        v(
          `Noen lenker får A over 1 (største ${maks.toFixed(3)}): de er mer brukt enn ankrene tilsier, så ankrene er kanskje ikke de minst hemmede lenkene. Verdien er ikke klippet.`,
          `Some links get A above 1 (largest ${maks.toFixed(3)}): they are used more than the anchors imply, so the anchors may not be the least impeded links. The value is not clipped.`,
        ),
      );
  } else {
    let maks = 0;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const f = F[i * m + j]!;
        if (f > 0) {
          A[i * m + j] = (f * total) / (R[i]! * C[j]!);
          maks = Math.max(maks, A[i * m + j]!);
        }
      }
    for (let k = 0; k < n * m; k++) A[k] = A[k]! / maks;
  }
  // Ubrukte åpne lenker mellom aktive aktører, og kontrollen i sats 19 a.
  let ubrukte = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) if (R[i]! > 0 && C[j]! > 0 && !(F[i * m + j]! > 0) && (!B || B[i * m + j]! > 0)) ubrukte++;
  const ri: number[] = [];
  const cj: number[] = [];
  for (let i = 0; i < n; i++) if (R[i]! > 0) ri.push(i);
  for (let j = 0; j < m; j++) if (C[j]! > 0) cj.push(j);
  const Ared = new Float64Array(ri.length * cj.length);
  ri.forEach((i, a) => cj.forEach((j, b) => (Ared[a * cj.length + b] = A[i * m + j]!)));
  const sk = sinkhorn(
    Ared,
    ri.map((i) => R[i]! / total),
    cj.map((j) => C[j]! / total),
    1e-13,
    20000,
  );
  let kontrollavvik = 0;
  ri.forEach((i, a) => cj.forEach((j, b) => (kontrollavvik = Math.max(kontrollavvik, Math.abs(sk.P[a * cj.length + b]! - F[i * m + j]! / total)))));
  if (!(kontrollavvik <= 1e-8))
    varsler.push(
      v(
        `Kontrollen i sats 19 a feilet: Sinkhorn med Â gjenskaper ikke strømmene (største avvik ${kontrollavvik.toExponential(2)}).`,
        `The check in Theorem 19(a) failed: Sinkhorn with Â does not reproduce the flows (largest deviation ${kontrollavvik.toExponential(2)}).`,
      ),
    );
  const Aut: Friksjonsresultat['A'] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) if (F[i * m + j]! > 0) Aut.push({ fra: selgere[i]!, til: kjopere[j]!, verdi: A[i * m + j]! });
  const res: Friksjonsresultat & { matrise: Float64Array } = {
    status: identifisert ? 'ok' : 'ikke_identifisert',
    A: Aut,
    ankre,
    komponenter,
    ankeravvik,
    ubrukteLenker: ubrukte,
    kontrollavvik: Number.isFinite(kontrollavvik) ? kontrollavvik : null,
    varsler,
    matrise: A,
  };
  if (!identifisert)
    res.arsak =
      ankre === 0
        ? v(
            'Ingen ankerlenker: A er bare bestemt opp til rad- og kolonneskalering. Verdiene er normert med største løft og kan bare sammenlignes gjennom kryssforhold. K på friksjonsnivå er likevel bestemt.',
            'No anchor links: A is only determined up to row and column scaling. The values are normalised by the largest lift and can only be compared through cross-ratios. K at the friction level is still determined.',
          )
        : v(
            `Ankerlenkene binder ikke sammen hele grafen (${komponenter.length} komponenter): A er ikke fastlagt mellom komponentene. K på friksjonsnivå er likevel bestemt.`,
            `The anchor links do not connect the whole graph (${komponenter.length} components): A is not pinned down between the components. K at the friction level is still determined.`,
          );
  return res;
}

/** Realiserte mål for ett leddpar fra strømmene alene. */
export function realisertPar(
  selgere: string[],
  kjopere: string[],
  strommer: Strom[],
): { h: number; I: number; g: number; Hrad: number; Hkol: number; rad: Float64Array; kol: Float64Array } | null {
  const n = selgere.length;
  const m = kjopere.length;
  const { F } = strommatrise(selgere, kjopere, strommer);
  let total = 0;
  for (let k = 0; k < n * m; k++) total += F[k]!;
  if (!(total > 0)) return null;
  const P = F.map((x) => x / total);
  const rad = new Float64Array(n);
  const kol = new Float64Array(m);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      rad[i] = rad[i]! + P[i * m + j]!;
      kol[j] = kol[j]! + P[i * m + j]!;
    }
  const HP = entropi(P);
  const Hrad = entropi(rad);
  const Hkol = entropi(kol);
  return { h: HP - Hkol, I: Math.max(0, Hrad + Hkol - HP), g: HP - Hrad, Hrad, Hkol, rad, kol };
}
