/**
 * Maks-flyt for transportproblemet mellom to naboledd, og døde lenker (regnemotoren pkt. 2,
 * grunnlagsartikkelen tillegg A.2, sats A8).
 *
 * Nettet er kilde → selger i (kapasitet r_i) → kjøper j (ubegrenset, når lenken er åpen)
 * → sluk (kapasitet c_j). En tillatt kobling er en flyt som metter alle kilde- og slukkanter.
 *
 * I stedet for én flytberegning per lenke brukes standardresultatet for maks-flyt: en lenke
 * (i, j) med null flyt i én maksimal flyt kan bære positiv flyt i en annen maksimal flyt
 * hvis og bare hvis det går en vei fra j tilbake til i i restnettet. Det gir alle døde lenker
 * fra én flytberegning og én komponentberegning. Begrunnelsen (R, C) er mengden noder som kan
 * nås fra j i restnettet, og den kontrolleres mot sats A8 hver for seg.
 */

export interface Flytresultat {
  /** Sann når flyten metter alle andeler, altså når en tillatt kobling finnes (sats A1). */
  tillatt: boolean;
  /** Flyt per lenke, radvis n × m. */
  flyt: Float64Array;
  total: number;
  /**
   * Når ingen tillatt kobling finnes: selgere som bare kan levere til `kjopere`, men som har
   * større samlet andel (Halls betingelse brytes).
   */
  mangel?: { selgere: number[]; kjopere: number[]; sumSelgere: number; sumKjopere: number };
}

/** Grunnen til at en lenke er død: aktørene i R kan bare levere til C, og andelene er like (sats A8). */
export interface Begrunnelse {
  R: number[];
  C: number[];
  sumR: number;
  sumC: number;
}

export interface DodLenke {
  i: number;
  j: number;
  begrunnelse: Begrunnelse;
  /** Resultatet av kontrollen mot sats A8. */
  kontrollert: boolean;
}

const KAP_NULL = 1e-13;

/** Dinic maks-flyt på det bipartitte nettet. `apen[i*m + j]` er sann når lenken er åpen. */
export function maksFlyt(
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  apen: ArrayLike<boolean | number>,
  tol = 1e-9,
): Flytresultat {
  const n = r.length;
  const m = c.length;
  const S = 0;
  const T = n + m + 1;
  const N = n + m + 2;
  const til: number[] = [];
  const kap: number[] = [];
  const naboer: number[][] = Array.from({ length: N }, () => []);
  const lenkeKant = new Int32Array(n * m).fill(-1);
  const leggTil = (a: number, b: number, k: number): number => {
    const e = til.length;
    til.push(b, a);
    kap.push(k, 0);
    naboer[a]!.push(e);
    naboer[b]!.push(e + 1);
    return e;
  };
  for (let i = 0; i < n; i++) leggTil(S, 1 + i, r[i]!);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) if (apen[i * m + j]) lenkeKant[i * m + j] = leggTil(1 + i, 1 + n + j, Infinity);
  for (let j = 0; j < m; j++) leggTil(1 + n + j, T, c[j]!);

  const niva = new Int32Array(N);
  const iter = new Int32Array(N);
  const ko = new Int32Array(N);
  const bfs = (): boolean => {
    niva.fill(-1);
    niva[S] = 0;
    let h = 0;
    let t = 0;
    ko[t++] = S;
    while (h < t) {
      const a = ko[h++]!;
      for (const e of naboer[a]!) {
        const b = til[e]!;
        if (niva[b]! < 0 && kap[e]! > KAP_NULL) {
          niva[b] = niva[a]! + 1;
          ko[t++] = b;
        }
      }
    }
    return niva[T]! >= 0;
  };
  const dfs = (a: number, f: number): number => {
    if (a === T) return f;
    const kanter = naboer[a]!;
    for (; iter[a]! < kanter.length; iter[a]!++) {
      const e = kanter[iter[a]!]!;
      const b = til[e]!;
      if (kap[e]! > KAP_NULL && niva[b] === niva[a]! + 1) {
        const d = dfs(b, Math.min(f, kap[e]!));
        if (d > KAP_NULL) {
          kap[e] = kap[e]! - d;
          kap[e ^ 1] = kap[e ^ 1]! + d;
          return d;
        }
      }
    }
    return 0;
  };
  let total = 0;
  while (bfs()) {
    iter.fill(0);
    for (;;) {
      const f = dfs(S, Infinity);
      if (f <= KAP_NULL) break;
      total += f;
    }
  }

  const flyt = new Float64Array(n * m);
  for (let k = 0; k < n * m; k++) {
    const e = lenkeKant[k]!;
    if (e >= 0) flyt[k] = kap[e ^ 1]!;
  }
  let sumR = 0;
  for (let i = 0; i < n; i++) sumR += r[i]!;
  const tillatt = Math.abs(total - sumR) <= tol;
  const res: Flytresultat = { tillatt, flyt, total };
  if (!tillatt) {
    // Selgerne som kan nås fra kilden i restnettet, bryter Halls betingelse.
    const selgere: number[] = [];
    const kjopere: number[] = [];
    for (let i = 0; i < n; i++) if (niva[1 + i]! >= 0) selgere.push(i);
    for (let j = 0; j < m; j++) if (niva[1 + n + j]! >= 0) kjopere.push(j);
    res.mangel = {
      selgere,
      kjopere,
      sumSelgere: selgere.reduce((s, i) => s + r[i]!, 0),
      sumKjopere: kjopere.reduce((s, j) => s + c[j]!, 0),
    };
  }
  return res;
}

/** Sterkt sammenhengende komponenter (Tarjan, iterativ). */
function komponenter(N: number, naboer: (a: number) => number[]): Int32Array {
  const indeks = new Int32Array(N).fill(-1);
  const lav = new Int32Array(N);
  const paStabel = new Uint8Array(N);
  const komp = new Int32Array(N).fill(-1);
  const stabel: number[] = [];
  let teller = 0;
  let antall = 0;
  const kall: { a: number; nb: number[]; k: number }[] = [];
  for (let start = 0; start < N; start++) {
    if (indeks[start]! >= 0) continue;
    kall.push({ a: start, nb: naboer(start), k: 0 });
    indeks[start] = lav[start] = teller++;
    stabel.push(start);
    paStabel[start] = 1;
    while (kall.length) {
      const ramme = kall[kall.length - 1]!;
      const a = ramme.a;
      if (ramme.k < ramme.nb.length) {
        const b = ramme.nb[ramme.k++]!;
        if (indeks[b]! < 0) {
          indeks[b] = lav[b] = teller++;
          stabel.push(b);
          paStabel[b] = 1;
          kall.push({ a: b, nb: naboer(b), k: 0 });
        } else if (paStabel[b]) {
          lav[a] = Math.min(lav[a]!, indeks[b]!);
        }
      } else {
        kall.pop();
        if (kall.length) {
          const p = kall[kall.length - 1]!.a;
          lav[p] = Math.min(lav[p]!, lav[a]!);
        }
        if (lav[a] === indeks[a]) {
          for (;;) {
            const b = stabel.pop()!;
            paStabel[b] = 0;
            komp[b] = antall;
            if (b === a) break;
          }
          antall++;
        }
      }
    }
  }
  return komp;
}

/** Kontrollerer en begrunnelse mot sats A8 (`dead_link_of_tight`). */
export function kontrollerA8(
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  apen: ArrayLike<boolean | number>,
  i: number,
  j: number,
  b: Begrunnelse,
  tol = 1e-9,
): boolean {
  const m = c.length;
  const iC = new Uint8Array(m);
  for (const l of b.C) iC[l] = 1;
  if (!iC[j]) return false;
  if (b.R.includes(i)) return false;
  for (const k of b.R) for (let l = 0; l < m; l++) if (apen[k * m + l] && !iC[l]) return false;
  const sR = b.R.reduce((s, k) => s + r[k]!, 0);
  const sC = b.C.reduce((s, l) => s + c[l]!, 0);
  return Math.abs(sR - sC) <= tol;
}

/**
 * Finner alle døde lenker gitt en tillatt maksimal flyt. Hver død lenke får en begrunnelse
 * (R, C) som er kontrollert mot sats A8.
 */
export function finnDodeLenker(
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  apen: ArrayLike<boolean | number>,
  flyt: ArrayLike<number>,
  tol = 1e-9,
): DodLenke[] {
  const n = r.length;
  const m = c.length;
  const positiv = tol * 1e-2;
  // Restnett: selger i → kjøper j når lenken er åpen; kjøper j → selger i når flyten er positiv.
  const ut: number[][] = Array.from({ length: n + m }, () => []);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if (!apen[i * m + j]) continue;
      ut[i]!.push(n + j);
      if (flyt[i * m + j]! > positiv) ut[n + j]!.push(i);
    }
  const komp = komponenter(n + m, (a) => ut[a]!);
  const begrunnelser = new Map<number, Begrunnelse>();
  const begrunnelseFor = (j: number): Begrunnelse => {
    let b = begrunnelser.get(j);
    if (b) return b;
    const sett = new Uint8Array(n + m);
    const ko = [n + j];
    sett[n + j] = 1;
    while (ko.length) {
      const a = ko.pop()!;
      for (const x of ut[a]!)
        if (!sett[x]) {
          sett[x] = 1;
          ko.push(x);
        }
    }
    const R: number[] = [];
    const C: number[] = [];
    for (let i = 0; i < n; i++) if (sett[i]) R.push(i);
    for (let l = 0; l < m; l++) if (sett[n + l]) C.push(l);
    b = {
      R,
      C,
      sumR: R.reduce((s, k) => s + r[k]!, 0),
      sumC: C.reduce((s, l) => s + c[l]!, 0),
    };
    begrunnelser.set(j, b);
    return b;
  };
  const dode: DodLenke[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if (!apen[i * m + j] || flyt[i * m + j]! > positiv) continue;
      if (komp[i] === komp[n + j]) continue;
      const b = begrunnelseFor(j);
      dode.push({ i, j, begrunnelse: b, kontrollert: kontrollerA8(r, c, apen, i, j, b, tol) });
    }
  return dode;
}
