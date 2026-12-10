/**
 * Friksjon og realisert nivå (regnemotoren pkt. 9; grunnlagsartikkelen del 7.4 og sats A3).
 *
 * Fra observerte strømmer F er A bestemt opp til rad- og kolonneskalering: F_ij = u_i·A_ij·v_j.
 * Kryssforholdene A_ij·A_kl/(A_il·A_kj) er skaleringsfrie. Ankerlenker som antas friksjonsfrie
 * (A = 1) fastlegger skaleringen innenfor hver komponent de binder sammen (sats 20 c). K på friksjonsnivå avhenger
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
 * Estimerer A fra strømmene, normert med ankerlenkene (sats 20 c). Status er
 * - 'ok' når ankergrafen er sammenhengende og når alle aktive aktører: A er identifisert på alle lenker med strøm;
 * - 'delvis_identifisert' når ankrene deler aktørene i flere komponenter: A er identifisert på lenker
 *   innenfor en komponent, mens lenker mellom komponenter har `identifisert: false`;
 * - 'ikke_identifisert' uten ankre: A normeres med løftet F_ij·ΣF/(R_i·C_j) delt på største løft, og
 *   bare kryssforholdene og K på friksjonsnivå er meningsfulle.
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
  const status: Friksjonsresultat['status'] = ankre === 0 ? 'ikke_identifisert' : komponenter.length === 1 ? 'ok' : 'delvis_identifisert';

  // Sats 20 (c): A_ij = F_ij·e^(−a_i − b_j), der a_i + b_j = ln F_ij på ankrene. I hver komponent av
  // ankergrafen bestemmer én verdi resten langs et utspennende tre, opp til (a + k, b − k), og k faller
  // bort i A på lenker innenfor komponenten. Har grafen c komponenter, kan k velges for seg i hver: A er
  // da identifisert innenfor hver komponent, mens A på lenker mellom to komponenter bare er bestemt opp
  // til c − 1 frie faktorer (én felles faktor faller bort). Vi normerer hver ankerkomponent for seg og
  // merker lenkene mellom komponentene som ikke identifisert. Aktører uten ankre (egne komponenter) får
  // skaleringen fra løftet F_ij·ΣF/(R_i·C_j), delt på største løft; uten ankre i det hele tatt er det
  // hele normeringen, som før. Alle verdier er på formen F/(u·v), så kryssforholdene og kontrollen i
  // sats 19 a gjelder uansett.
  let maksLoft = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const f = F[i * m + j]!;
      if (f > 0) maksLoft = Math.max(maksLoft, (f * total) / (R[i]! * C[j]!));
    }
  const lu = new Float64Array(n).fill(NaN);
  const lv = new Float64Array(m).fill(NaN);
  const erAnker = (i: number, j: number): boolean => anker[i * m + j] === 1 && F[i * m + j]! > 0;
  const harAnker = new Uint8Array(n + m);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      if (erAnker(i, j)) {
        harAnker[i] = 1;
        harAnker[n + j] = 1;
      }
  for (let s = 0; s < n + m; s++) {
    if (!aktiv(s) || !harAnker[s] || !Number.isNaN(s < n ? lu[s]! : lv[s - n]!)) continue;
    // log u_i + log v_j = log F_ij langs et utspennende tre av ankrene i komponenten til s.
    if (s < n) lu[s] = 0;
    else lv[s - n] = 0;
    const ko: number[] = [s];
    while (ko.length) {
      const a = ko.pop()!;
      if (a < n) {
        for (let j = 0; j < m; j++)
          if (erAnker(a, j) && Number.isNaN(lv[j]!)) {
            lv[j] = Math.log(F[a * m + j]!) - lu[a]!;
            ko.push(n + j);
          }
      } else {
        const j = a - n;
        for (let i = 0; i < n; i++)
          if (erAnker(i, j) && Number.isNaN(lu[i]!)) {
            lu[i] = Math.log(F[i * m + j]!) - lv[j]!;
            ko.push(i);
          }
      }
    }
  }
  for (let i = 0; i < n; i++) if (R[i]! > 0 && Number.isNaN(lu[i]!)) lu[i] = Math.log(R[i]!);
  for (let j = 0; j < m; j++) if (C[j]! > 0 && Number.isNaN(lv[j]!)) lv[j] = Math.log((C[j]! * maksLoft) / total);

  const A = new Float64Array(n * m);
  /** A er identifisert på lenken: selger og kjøper i samme ankerkomponent. */
  const ident = new Uint8Array(n * m);
  const komponentAv = new Map<number, number>();
  for (let a = 0; a < n + m; a++) if (aktiv(a) && !komponentAv.has(rot(a))) komponentAv.set(rot(a), komponentAv.size);
  const avvikPer = new Float64Array(komponenter.length);
  const maksPer = new Float64Array(komponenter.length);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const f = F[i * m + j]!;
      if (!(f > 0)) continue;
      // Mellom to aktører uten ankre regnes løftet direkte (samme tall som før, uten avrunding via log).
      A[i * m + j] = harAnker[i] || harAnker[n + j] ? Math.exp(Math.log(f) - lu[i]! - lv[j]!) : (f * total) / (R[i]! * C[j]!) / maksLoft;
      if (ankre > 0 && rot(i) === rot(n + j)) {
        ident[i * m + j] = 1;
        const c = komponentAv.get(rot(i))!;
        maksPer[c] = Math.max(maksPer[c]!, A[i * m + j]!);
        if (anker[i * m + j]) avvikPer[c] = Math.max(avvikPer[c]!, Math.abs(Math.log(A[i * m + j]!)));
      }
    }
  const ankeravvik = avvikPer.reduce((a, b) => Math.max(a, b), 0);
  const flere = komponenter.length > 1;
  const iKomp = (c: number) => (flere ? v(` i ankerkomponent ${c + 1} (${komponenter[c]!.slice(0, 3).join(', ')}${komponenter[c]!.length > 3 ? ', …' : ''})`, ` in anchor component ${c + 1} (${komponenter[c]!.slice(0, 3).join(', ')}${komponenter[c]!.length > 3 ? ', …' : ''})`) : '');
  for (let c = 0; c < komponenter.length; c++) {
    if (avvikPer[c]! > 1e-6)
      varsler.push(
        v(
          `Ankerlenkene${iKomp(c)} er ikke innbyrdes konsistente (største avvik ${avvikPer[c]!.toFixed(3)} i log-skala): kryssforholdene langs ankrene er ikke 1. A er normert langs et utspennende tre av ankrene.`,
          `The anchor links${iKomp(c)} are not mutually consistent (largest deviation ${avvikPer[c]!.toFixed(3)} on log scale): the cross-ratios along the anchors are not 1. A is normalised along a spanning tree of the anchors.`,
        ),
      );
    if (maksPer[c]! > 1 + 1e-9)
      varsler.push(
        v(
          `Noen lenker${iKomp(c)} får A over 1 (største ${maksPer[c]!.toFixed(3)}): de er mer brukt enn ankrene tilsier, så ankrene er kanskje ikke de minst hemmede lenkene. Verdien er ikke klippet.`,
          `Some links${iKomp(c)} get A above 1 (largest ${maksPer[c]!.toFixed(3)}): they are used more than the anchors imply, so the anchors may not be the least impeded links. The value is not clipped.`,
        ),
      );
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
    for (let j = 0; j < m; j++)
      if (F[i * m + j]! > 0) Aut.push({ fra: selgere[i]!, til: kjopere[j]!, verdi: A[i * m + j]!, identifisert: ident[i * m + j] === 1 });
  const res: Friksjonsresultat & { matrise: Float64Array } = {
    status,
    A: Aut,
    ankre,
    komponenter,
    ankeravvik,
    ubrukteLenker: ubrukte,
    kontrollavvik: Number.isFinite(kontrollavvik) ? kontrollavvik : null,
    varsler,
    matrise: A,
  };
  if (status === 'ikke_identifisert')
    res.arsak = v(
      'Ingen ankerlenker: A er bare bestemt opp til rad- og kolonneskalering. Verdiene er normert med største løft og kan bare sammenlignes gjennom kryssforhold. K på friksjonsnivå er likevel bestemt.',
      'No anchor links: A is only determined up to row and column scaling. The values are normalised by the largest lift and can only be compared through cross-ratios. K at the friction level is still determined.',
    );
  else if (status === 'delvis_identifisert') {
    const c = komponenter.length;
    const nIdent = Aut.filter((x) => x.identifisert).length;
    res.arsak = v(
      `Ankerlenkene deler aktørene i ${c} komponenter. A er bestemt innenfor hver komponent (${nIdent} av ${Aut.length} lenker med strøm), men ${c - 1} ${c - 1 === 1 ? 'faktor' : 'faktorer'} mellom komponentene er ukjent, så A er ikke identifisert på lenkene mellom dem (sats 20 c). K på friksjonsnivå er likevel bestemt.`,
      `The anchor links split the actors into ${c} components. A is determined within each component (${nIdent} of ${Aut.length} links with flow), but ${c - 1} ${c - 1 === 1 ? 'factor' : 'factors'} between the components ${c - 1 === 1 ? 'is' : 'are'} unknown, so A is not identified on the links between them (Theorem 20(c)). K at the friction level is still determined.`,
    );
  }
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
