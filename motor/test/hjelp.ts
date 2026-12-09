import type { Kjede, Konkurranseform, Ledd, Parameterspenn, Tilgang } from '../src/modell.js';

/** Seedet PRNG (mulberry32), så egenskapstestene er reproduserbare. */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface LeddSpek {
  andeler: number[];
  form?: Konkurranseform;
  parameter?: Parameterspenn;
  prefiks?: string;
  ekstra?: Partial<Ledd>;
}

/** Bygger en kjede fra andeler per ledd og stengte/hemmede lenker per leddpar (indekser). */
export function lagKjede(ledd: LeddSpek[], tilgang: [number, number, number][][] = []): Kjede {
  const id = (t: number, i: number): string => `${ledd[t]!.prefiks ?? `L${t}`}-${i}`;
  return {
    id: 'test',
    navn: 'Testkjede',
    aar: 2026,
    ledd: ledd.map((l, t) => ({
      id: `ledd${t}`,
      navn: `Ledd ${t}`,
      malegrunnlag: 'volum',
      konkurranseform: l.form ?? 'cournot',
      ...(l.parameter ? { parameter: l.parameter } : {}),
      aktorer: l.andeler.map((s, i) => ({ id: id(t, i), navn: id(t, i), andel: s })),
      ...(l.ekstra ?? {}),
    })),
    leddpar: ledd.slice(0, -1).map((_, t) => ({
      t,
      tilgang: (tilgang[t] ?? []).map(([i, j, v]): Tilgang => ({ fra: id(t, i), til: id(t + 1, j), verdi: v })),
    })),
  };
}

export const EPS2: Parameterspenn = { min: 2, max: 2, sentral: 2 };

/** Treleddskjeden i grunnlagsartikkelen del 10. */
export function regneeksempel(tilgang12: [number, number, number][] = []): Kjede {
  return lagKjede(
    [
      { andeler: [0.5, 0.3, 0.2], parameter: EPS2 },
      { andeler: [0.4, 0.3, 0.2, 0.1], parameter: EPS2 },
      { andeler: [0.4, 0.35, 0.25], parameter: EPS2 },
    ],
    [tilgang12],
  );
}

/** Punktverdien i et intervall (feiler hvis den mangler). */
export function p(x: { verdi: { punkt?: number } } | null | undefined): number {
  if (!x || x.verdi.punkt === undefined) throw new Error('mangler punkt');
  return x.verdi.punkt;
}

/** Tilfeldige andeler med n aktører. */
export function tilfeldigeAndeler(rnd: () => number, n: number): number[] {
  const x = Array.from({ length: n }, () => -Math.log(rnd() + 1e-12));
  const s = x.reduce((a, b) => a + b, 0);
  return x.map((v) => v / s);
}

/**
 * Tilfeldig kjede som alltid er gjennomførbar: andelene utledes fra en tilfeldig kobling på
 * et tilfeldig mønster av åpne lenker, så mange mettede delmengder og døde lenker oppstår.
 */
export function tilfeldigKjede(rnd: () => number, opts: { T?: number; nMaks?: number; hemmet?: boolean; heltall?: boolean } = {}): Kjede {
  const T = opts.T ?? 2 + Math.floor(rnd() * 3);
  const nMaks = opts.nMaks ?? 5;
  const n = Array.from({ length: T }, () => 2 + Math.floor(rnd() * (nMaks - 1)));
  // Bygg andeler ledd for ledd: start med andeler på ledd 0, så for hvert par en kobling på et mønster.
  const andeler: number[][] = [];
  const tilgang: [number, number, number][][] = [];
  let r = opts.heltall ? Array.from({ length: n[0]! }, () => 1 + Math.floor(rnd() * 3)) : tilfeldigeAndeler(rnd, n[0]!);
  andeler.push(r);
  for (let t = 0; t < T - 1; t++) {
    const m = n[t + 1]!;
    const apen: boolean[][] = Array.from({ length: r.length }, () => Array.from({ length: m }, () => rnd() < 0.65));
    // Sørg for at hver rad og kolonne har minst én åpen lenke.
    for (let i = 0; i < r.length; i++) if (!apen[i]!.some(Boolean)) apen[i]![Math.floor(rnd() * m)] = true;
    for (let j = 0; j < m; j++) if (!apen.some((rad) => rad[j])) apen[Math.floor(rnd() * r.length)]![j] = true;
    // Kobling Q: fordel hver rad på et tilfeldig utvalg av sine åpne lenker.
    const Q: number[][] = r.map(() => new Array<number>(m).fill(0));
    for (let i = 0; i < r.length; i++) {
      const lenker = apen[i]!.map((x, j) => (x ? j : -1)).filter((j) => j >= 0);
      const brukt = lenker.filter(() => rnd() < 0.7);
      const valgt = brukt.length ? brukt : [lenker[0]!];
      const vekter = valgt.map(() => (opts.heltall ? 1 + Math.floor(rnd() * 3) : rnd() + 0.05));
      const sv = vekter.reduce((a, b) => a + b, 0);
      valgt.forEach((j, k) => (Q[i]![j] = (r[i]! * vekter[k]!) / sv));
    }
    // Kolonner uten volum: flytt en del av radens største post dit (radsummen bevares).
    for (let j = 0; j < m; j++)
      if (Q.every((rad) => rad[j] === 0)) {
        const i = apen.findIndex((rad) => rad[j]);
        const jm = Q[i]!.indexOf(Math.max(...Q[i]!));
        const d = Q[i]![jm]! / 2;
        Q[i]![jm] = Q[i]![jm]! - d;
        Q[i]![j] = d;
      }
    const c = Array.from({ length: m }, (_, j) => Q.reduce((s, rad) => s + rad[j]!, 0));
    tilgang.push(
      apen.flatMap((rad, i) =>
        rad.map((x, j): [number, number, number] | null => (x ? (opts.hemmet && rnd() < 0.3 ? [i, j, 0.1 + 0.8 * rnd()] : null) : [i, j, 0])),
      ).filter((x): x is [number, number, number] => x !== null),
    );
    andeler.push(c);
    r = c;
  }
  const tot = andeler[0]!.reduce((a, b) => a + b, 0);
  const norm = andeler.map((s) => s.map((x) => x / tot));
  return lagKjede(
    norm.map((a) => ({ andeler: a })),
    tilgang,
  );
}
