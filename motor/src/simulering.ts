/**
 * Fusjonssimulering på ett ledd (grunnlagsartikkelen tillegg B; issue #19): ny likevekt etter en
 * horisontal fusjon under Cournot med konstant elastisitet (B.1), multiprodukt-logit-Bertrand
 * med utenforalternativ (B.2) eller CES-Bertrand med utenforalternativ (B.3).
 *
 * Alle tallene er MODELLANSLAG, ikke grenser (B.5). Kostnadene holdes faste; nyetablering og
 * samordnet atferd er utenfor. Fusjoner måles aldri med ΔK/α.
 *
 * Rotsøkene er bisection på strengt monotone funksjoner, som i tillegg B og
 * skript/fusjonssimulering.py (referanseimplementasjonen testene er laget fra).
 */
import type { Ledd, Parameterspenn } from './modell.js';
import type { ForklaringId } from './forklaringer.js';
import { eksakt, intervall, tall, type Tall } from './tall.js';
import { sentral } from './markup.js';
import { desimal, tx, type Sprak } from './sprak.js';

export type Simuleringsform = 'cournot' | 'logit' | 'ces';

export interface Fusjonsvalg {
  form: Simuleringsform;
  /** ε (cournot, logit) eller σ (ces); spenn. */
  parameter: Parameterspenn;
  /** S₀ for logit og ces; spenn. */
  utenforandel?: Parameterspenn;
  /** Mill. kr per år; uten den gis bare relative tall. */
  markedsstorrelseMnok?: number;
  /** Antall punkter per akse i rutenettet over spennene (standard 5). */
  rutenett?: number;
  /** Språk for feil, varsler og merknader. Standard 'nb'. */
  sprak?: Sprak;
}

export interface Simuleringspunkt {
  parameter: number;
  utenforandel?: number;
  /** Per aktør etter fusjonen (fusjonert aktør med ny id), prosent. */
  prisendring: { aktor: string; prosent: number }[];
  /** Andelsvektet (andelene før), prosent. */
  snittprisendring: number;
  /** α·ΔCS (logit) eller (σ−1)·Δln V (ces). */
  velferdPerKjop?: number;
  /** Kr-tap per år (mill. kr), når markedsstørrelse er gitt. */
  tapMnok?: number;
  /**
   * Prosent, med grunnlag i `grunnlag`. `null` når ingen positiv kostnad holder prisen uendret:
   * i Cournot når partenes samlede andel er minst ε, fordi c_m = 1 − Σ s_parter/ε da er ≤ 0
   * (sats B1, `b1_compensating` krever c_m > 0). I simulerTiltak er den NaN uten fusjon.
   */
  kompenserendeKostnadsreduksjon: number | null;
  grunnlag: 'pris' | 'snittpris' | 'marginalkostnad';
  /** Andeler av leddet etter fusjonen (uten utenforalternativet; summerer til 1). */
  andelerEtter: { aktor: string; andel: number }[];
}

export interface Simuleringsresultat {
  status: 'ok' | 'feil';
  feil?: string;
  varsler: string[];
  form: Simuleringsform;
  punkter: Simuleringspunkt[];
  /** Spenn over rutenettet, som Tall med klasse 'modellanslag' og forklaring. */
  tap?: Tall;
  snittprisendring: Tall;
  kompenserendeKostnadsreduksjon: Tall;
  /**
   * Antall punkter i rutenettet der kompenserende kostnadsreduksjon ikke finnes (se
   * `Simuleringspunkt.kompenserendeKostnadsreduksjon`). Mangler når den finnes i alle punktene.
   */
  kompenserendeFinnesIkke?: number;
  /** Til sammenligning: ΔHHI på leddet (identitet). */
  deltaHHI: Tall;
}

// ---------------------------------------------------------------------------------------------
// Rotsøk
// ---------------------------------------------------------------------------------------------

/** Rot for en strengt avtakende f med f(lo) > 0 > f(hi), som `bisect` i fusjonssimulering.py. */
export function halver(f: (x: number) => number, lo: number, hi: number, tol = 1e-14, maks = 300): number {
  for (let i = 0; i < maks; i++) {
    const mid = 0.5 * (lo + hi);
    if (f(mid) > 0) lo = mid;
    else hi = mid;
    if (hi - lo <= tol * Math.max(1, Math.abs(mid))) break;
  }
  return 0.5 * (lo + hi);
}

// ---------------------------------------------------------------------------------------------
// Multiprodukt-logit (α = 1), tillegg B.2
// ---------------------------------------------------------------------------------------------

/** Normalisert markup m = α·(p − c) for type T ved aggregat 𝒜: T·e^(−m) = 𝒜·(1 − 1/m), m > 1. */
export function logitMarkup(T: number, A: number): number {
  const lT = Math.log(T);
  const lA = Math.log(A);
  const hi = Math.max(2, lT - lA + Math.log(2) + 1);
  return halver((m) => lT - m - lA - Math.log(1 - 1 / m), 1, hi);
}

/** x = T·e^(−m): aktørens bidrag til 𝒜. */
export function logitX(T: number, A: number): number {
  return T * Math.exp(-logitMarkup(T, A));
}

/** Likevektsaggregatet 𝒜: Σ s_f(𝒜) + 1/𝒜 = 1, s_f = 1 − 1/m_f. */
export function logitLikevekt(T: readonly number[]): number {
  const sum = T.reduce((a, b) => a + b, 0);
  return halver((A) => T.reduce((s, t) => s + 1 - 1 / logitMarkup(t, A), 0) + 1 / A - 1, 1, 1 + sum / Math.E);
}

/** Typene fra andelene av total etterspørsel S (sats B2): 𝒜₀ = 1/S₀, T_f = S_f·𝒜₀·e^(1/(1−S_f)). */
export function logitTyper(S: readonly number[], S0: number): { T: number[]; A0: number } {
  const A0 = 1 / S0;
  return { T: S.map((s) => s * A0 * Math.exp(1 / (1 - s))), A0 };
}

/** φ i sats B3: faktoren på type m som holder 𝒜 = 𝒜₀ (lukket form). Infinity når umulig. */
export function logitKompenserende(Tetter: readonly number[], m: number, A0: number): number {
  let xm = A0 - 1;
  Tetter.forEach((t, i) => {
    if (i !== m) xm -= logitX(t, A0);
  });
  if (xm <= 0) return Infinity;
  const Sm = xm / A0;
  return (xm * Math.exp(1 / (1 - Sm))) / Tetter[m]!;
}

// ---------------------------------------------------------------------------------------------
// CES-Bertrand (H₀ = 1/S₀), tillegg B.3
// ---------------------------------------------------------------------------------------------

export function cesLerner(S: number, sigma: number): number {
  return 1 / (sigma - (sigma - 1) * S);
}

/** Andelen S ∈ (0, 1) for type T ved aggregat H. */
export function cesAndel(T: number, H: number, sigma: number): number {
  const lT = Math.log(T);
  const lH = Math.log(H);
  const ls = Math.log(sigma - 1);
  return halver(
    (S) => lT + (sigma - 1) * (ls + Math.log(1 - S) - Math.log(sigma - (sigma - 1) * S)) - lH - Math.log(S),
    0,
    1,
    1e-15,
  );
}

export function cesLikevekt(T: readonly number[], sigma: number): number {
  const sum = T.reduce((a, b) => a + b, 0);
  return halver(
    (H) => T.reduce((s, t) => s + cesAndel(t, H, sigma), 0) + 1 / H - 1,
    1,
    1 + sum * ((sigma - 1) / sigma) ** (sigma - 1),
  );
}

export function cesTyper(S: readonly number[], S0: number, sigma: number): { T: number[]; H0: number } {
  const H0 = 1 / S0;
  return { T: S.map((s) => (s * H0) / (1 - cesLerner(s, sigma)) ** (sigma - 1)), H0 };
}

// ---------------------------------------------------------------------------------------------
// Én fusjon for én parameterverdi. Andelene s summerer til 1; parter er indekser i s.
// Aktørene etter fusjonen er rivalene i opprinnelig rekkefølge og den fusjonerte sist.
// ---------------------------------------------------------------------------------------------

export interface Formresultat {
  /** Relativ prisendring per aktør før fusjonen (brøk, ikke prosent). */
  prisendring: number[];
  /** Andelsvektet prisendring for de fusjonerte produktene. */
  prisendringFusjonert: number;
  /** Andelsvektet over alle aktørene før, brøk. */
  snittprisendring: number;
  /** Andeler av leddet etter (summerer til 1): rivalene, så den fusjonerte. */
  andelerEtter: number[];
  /** Andeler av total etterspørsel etter (logit, ces), samme rekkefølge. */
  andelerEtterTotal?: number[];
  velferdPerKjop?: number;
  /** Tap i konsumentoverskudd, i enheten til M (positivt = tap). */
  tap?: number;
  /**
   * Brøk av grunnlaget. `null` når ingen positiv kostnad holder prisen uendret (Cournot med
   * Σ s_parter ≥ ε; se `Simuleringspunkt.kompenserendeKostnadsreduksjon`).
   */
  kompenserende: number | null;
  grunnlag: 'pris' | 'snittpris' | 'marginalkostnad';
  /** Hjelpestørrelser: c, P1 (cournot); sbar, A0, A1, phi (logit); H0, H1, phi, sigma (ces). */
  hjelp: Record<string, number | number[]>;
}

export class Simuleringsfeil extends Error {}

function rivaler(n: number, parter: readonly number[]): number[] {
  const p = new Set(parter);
  return Array.from({ length: n }, (_, i) => i).filter((i) => !p.has(i));
}

function vektetFusjonert(s: readonly number[], parter: readonly number[], dp: readonly number[]): number {
  const sum = parter.reduce((a, i) => a + s[i]!, 0);
  return sum > 0 ? parter.reduce((a, i) => a + s[i]! * dp[i]!, 0) / sum : 0;
}

const snitt = (s: readonly number[], dp: readonly number[]): number => s.reduce((a, si, i) => a + si * dp[i]!, 0);

/** Cournot med konstant elastisitet (B.1, sats B1). P₀ = Q₀ = 1, c_i = 1 − s_i/ε. */
export function simulerCournot(s: readonly number[], eps: number, parter: readonly number[], M?: number, sprak?: Sprak): Formresultat {
  const v = tx(sprak);
  if (s.some((si) => si >= eps))
    throw new Simuleringsfeil(v(`Cournot krever s_i < ε for alle aktører (ε = ${eps}).`, `Cournot requires s_i < ε for all actors (ε = ${eps}).`));
  const c = s.map((si) => 1 - si / eps);
  const riv = rivaler(s.length, parter);
  const cm = Math.min(...parter.map((i) => c[i]!));
  const etter = [...riv.map((i) => c[i]!), cm];
  // Aktiv mengde: P = Σ c / (k − 1/ε); fjern den dyreste så lenge c ≥ P.
  const sortert = [...etter].sort((a, b) => a - b);
  let P1 = NaN;
  for (;;) {
    const k = sortert.length;
    if (k - 1 / eps <= 0)
      throw new Simuleringsfeil(v(`Ingen Cournot-likevekt: k ≤ 1/ε (k = ${k}, ε = ${eps}).`, `No Cournot equilibrium: k ≤ 1/ε (k = ${k}, ε = ${eps}).`));
    P1 = sortert.reduce((a, b) => a + b, 0) / (k - 1 / eps);
    if (sortert[k - 1]! < P1) break;
    sortert.pop();
  }
  const dP = P1 - 1;
  const andelerEtter = etter.map((ci) => (ci < P1 ? eps * (1 - ci / P1) : 0));
  const sumParter = parter.reduce((a, i) => a + s[i]!, 0);
  const storstePart = Math.max(...parter.map((i) => s[i]!));
  const res: Formresultat = {
    prisendring: s.map(() => dP),
    prisendringFusjonert: dP,
    snittprisendring: dP,
    andelerEtter,
    // Sats B1, generalisert: c_m = Σ c_j − (k − 1)·P₀ = 1 − Σ s_parter/ε, og Δc* er reduksjonen fra
    // det billigste anlegget. Er Σ s_parter ≥ ε, er c_m ≤ 0: ingen positiv kostnad holder prisen.
    kompenserende: sumParter < eps ? (sumParter - storstePart) / eps : null,
    grunnlag: 'pris',
    hjelp: { c, P1 },
  };
  if (M !== undefined) res.tap = Math.abs(eps - 1) < 1e-12 ? M * Math.log(P1) : (M * (P1 ** (1 - eps) - 1)) / (1 - eps);
  return res;
}

/** s̄ = Σ S_f² / Σ S_f over andelene av total etterspørsel (tillegg B.2). */
export function sbarAv(s: readonly number[], S0: number): number {
  const S = s.map((x) => x * (1 - S0));
  return S.reduce((a, x) => a + x * x, 0) / S.reduce((a, x) => a + x, 0);
}

/**
 * Multiprodukt-logit med utenforalternativ (B.2, sats B2 og B3), kalibrert med gjennomsnittlig
 * egenpriselastisitet ε: 1/α = p̄·(1 − s̄)/ε. Prisendringer og kostnadsreduksjon som andel av p̄.
 */
export function simulerLogit(s: readonly number[], S0: number, eps: number, parter: readonly number[], M?: number): Formresultat {
  const S = s.map((x) => x * (1 - S0));
  const sbar = sbarAv(s, S0);
  const k = (1 - sbar) / eps; // (1/α)/p̄
  const { T, A0 } = logitTyper(S, S0);
  const mu0 = S.map((x) => 1 / (1 - x));
  const riv = rivaler(s.length, parter);
  const Tp = [...riv.map((i) => T[i]!), parter.reduce((a, i) => a + T[i]!, 0)];
  const A1 = logitLikevekt(Tp);
  const mu1 = Tp.map((t) => logitMarkup(t, A1));
  const S1 = mu1.map((m) => 1 - 1 / m);
  const dp = new Array<number>(s.length).fill(0);
  riv.forEach((i, j) => (dp[i] = (mu1[j]! - mu0[i]!) * k));
  for (const i of parter) dp[i] = (mu1[mu1.length - 1]! - mu0[i]!) * k;
  const aCS = Math.log(A1 / A0);
  const phi = logitKompenserende(Tp, Tp.length - 1, A0);
  const inne = 1 - 1 / A1;
  const res: Formresultat = {
    prisendring: dp,
    prisendringFusjonert: vektetFusjonert(s, parter, dp),
    snittprisendring: snitt(s, dp),
    andelerEtter: S1.map((x) => x / inne),
    andelerEtterTotal: S1,
    velferdPerKjop: aCS,
    kompenserende: Math.log(phi) * k,
    grunnlag: 'snittpris',
    hjelp: { sbar, A0, A1, phi },
  };
  if (M !== undefined) res.tap = (M / (1 - S0)) * k * Math.abs(aCS);
  return res;
}

/** CES-Bertrand med utenforalternativ (B.3). Kostnadsreduksjonen er andel av marginalkostnaden. */
export function simulerCes(s: readonly number[], S0: number, sigma: number, parter: readonly number[], M?: number): Formresultat {
  const S = s.map((x) => x * (1 - S0));
  const { T, H0 } = cesTyper(S, S0, sigma);
  const L0 = S.map((x) => cesLerner(x, sigma));
  const riv = rivaler(s.length, parter);
  const Tm = parter.reduce((a, i) => a + T[i]!, 0);
  const Tp = [...riv.map((i) => T[i]!), Tm];
  const H1 = cesLikevekt(Tp, sigma);
  const S1 = Tp.map((t) => cesAndel(t, H1, sigma));
  const L1 = S1.map((x) => cesLerner(x, sigma));
  const dp = new Array<number>(s.length).fill(0);
  riv.forEach((i, j) => (dp[i] = (1 - L0[i]!) / (1 - L1[j]!) - 1));
  for (const i of parter) dp[i] = (1 - L0[i]!) / (1 - L1[L1.length - 1]!) - 1;
  const Sm = parter.reduce((a, i) => a + S[i]!, 0);
  const Tstjerne = (H0 * Sm) / (1 - cesLerner(Sm, sigma)) ** (sigma - 1);
  const phi = Tstjerne / Tm;
  const inne = 1 - 1 / H1;
  const res: Formresultat = {
    prisendring: dp,
    prisendringFusjonert: vektetFusjonert(s, parter, dp),
    snittprisendring: snitt(s, dp),
    andelerEtter: S1.map((x) => x / inne),
    andelerEtterTotal: S1,
    velferdPerKjop: Math.log(H1 / H0),
    kompenserende: 1 - phi ** (-1 / (sigma - 1)),
    grunnlag: 'marginalkostnad',
    hjelp: { H0, H1, phi, sigma },
  };
  if (M !== undefined) res.tap = (M / (1 - S0)) * ((H0 / H1) ** (1 / (sigma - 1)) - 1);
  return res;
}

// ---------------------------------------------------------------------------------------------
// simulerFusjon: rutenett over parameterspennene, Tall med spenn
// ---------------------------------------------------------------------------------------------

const FORKLARING: Record<Simuleringsform, { pris: ForklaringId; tap: ForklaringId; komp: ForklaringId }> = {
  cournot: { pris: 'fusjon_cournot_pris', tap: 'fusjon_cournot_tap', komp: 'fusjon_cournot_kompenserende' },
  logit: { pris: 'fusjon_logit_pris', tap: 'fusjon_logit_tap', komp: 'fusjon_logit_kompenserende' },
  ces: { pris: 'fusjon_ces_pris', tap: 'fusjon_ces_tap', komp: 'fusjon_ces_kompenserende' },
};

function rutenett(p: Parameterspenn, n: number): number[] {
  if (p.max <= p.min || n <= 1) return [p.min];
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? p.max : p.min + ((p.max - p.min) * i) / (n - 1)));
}

const tom = (): Tall['verdi'] => ({ lav: null, hoy: null });

/**
 * Simulerer en horisontal fusjon av `aktorer` på leddet under valgt form, over rutenettet av
 * parameterverdier (og utenforandeler for logit og CES). Feil gir `status: 'feil'` og ingen tall.
 *
 * Dekningsgrad under 1: simuleringen trenger alle aktører. Motoren gir varsel og simulerer på de
 * observerte andelene skalert opp til summen 1 (s_i / dekningsgrad), altså som om resten fordeler
 * seg som de observerte. Tillegg B anbefaler i stedet to ytterpunkter for resten; det er ikke gjort
 * her, så tallene undervurderer usikkerheten når dekningsgraden er lav.
 */
export function simulerFusjon(
  ledd: Ledd,
  aktorer: string[],
  valg: Fusjonsvalg,
  ny?: { id: string; navn: string },
): Simuleringsresultat {
  const form = valg.form;
  const fk = FORKLARING[form];
  const varsler: string[] = [];
  const sprak = valg.sprak;
  const v = tx(sprak);
  const fmt = (x: number): string => desimal(Math.round(x * 1e4) / 1e4, sprak);
  const spennTekst = (p: Parameterspenn): string => (p.min === p.max ? fmt(p.min) : `${fmt(p.min)}–${fmt(p.max)}`);

  // ΔHHI på de observerte andelene (identitet; eksakt også ved ufullstendige data).
  const andelAv = new Map(ledd.aktorer.map((a) => [a.id, a.andel]));
  const partAndeler = aktorer.map((id) => andelAv.get(id) ?? 0);
  const sumP = partAndeler.reduce((a, b) => a + b, 0);
  const dHHI = sumP * sumP - partAndeler.reduce((a, b) => a + b * b, 0);
  const deltaHHI = tall(
    eksakt(dHHI),
    'identitet',
    'delta_hhi',
    v('Endringen i HHI på leddet med gitte andeler, til sammenligning.', 'The change in HHI at the stage with given shares, for comparison.'),
  );

  const feil = (tekst: string): Simuleringsresultat => ({
    status: 'feil',
    feil: tekst,
    varsler,
    form,
    punkter: [],
    snittprisendring: tall(tom(), 'modellanslag', fk.pris),
    kompenserendeKostnadsreduksjon: tall(tom(), 'modellanslag', fk.komp),
    deltaHHI,
  });

  // --- inndata
  if (aktorer.length === 0) return feil(v('Fusjonen må ha minst én aktør.', 'The merger must have at least one actor.'));
  if (new Set(aktorer).size !== aktorer.length) return feil(v('Samme aktør er oppgitt flere ganger.', 'The same actor is given more than once.'));
  for (const id of aktorer) if (!andelAv.has(id)) return feil(v(`Ukjent aktør på ${ledd.navn}: ${id}.`, `Unknown actor at ${ledd.navn}: ${id}.`));
  // Navnet (ny.navn) er bare til visning i webflaten; resultatet bruker id-en.
  const nyId = ny?.id ?? aktorer[0]!;
  if (!aktorer.includes(nyId) && andelAv.has(nyId)) return feil(v(`Id-en ${nyId} er allerede i bruk på ${ledd.navn}.`, `The id ${nyId} is already in use at ${ledd.navn}.`));

  const p = valg.parameter;
  const type = p.type ?? (form === 'cournot' ? 'epsilon' : form === 'logit' ? 'alpha' : 'sigma');
  if (!(Number.isFinite(p.min) && Number.isFinite(p.max)) || p.min > p.max) return feil(v('Parameterspennet må ha endelige grenser med min ≤ max.', 'The parameter range must have finite bounds with min ≤ max.'));
  if (form === 'cournot' && type !== 'epsilon') return feil(v('Cournot krever ε (type epsilon).', 'Cournot requires ε (type epsilon).'));
  if (form === 'logit' && type !== 'epsilon')
    return feil(
      v(
        "Logit-simuleringen krever ε (type 'epsilon'). Med α alene er prisnivået ukjent, så prisendringer i prosent og tap i kroner kan ikke regnes (tillegg B.2: 1/α = p̄·(1 − s̄)/ε).",
        "The logit simulation requires ε (type 'epsilon'). With α alone the price level is unknown, so percentage price changes and losses in NOK cannot be computed (Appendix B.2: 1/α = p̄·(1 − s̄)/ε).",
      ),
    );
  if (form === 'ces' && type === 'alpha')
    return feil(v('CES krever σ (eller ε, som regnes om etter tillegg B.3).', 'CES requires σ (or ε, which is converted as in Appendix B.3).'));
  if (p.min <= 0) return feil(v('Parameteren må være positiv.', 'The parameter must be positive.'));

  let S0spenn: Parameterspenn | undefined;
  if (form !== 'cournot') {
    S0spenn = valg.utenforandel ?? ledd.utenforandel;
    if (!S0spenn) return feil(v('Logit og CES krever utenforandelen S₀ (spenn).', 'Logit and CES require the outside-option share S₀ (range).'));
    if (!(S0spenn.min > 0 && S0spenn.max < 1 && S0spenn.min <= S0spenn.max))
      return feil(
        v(
          'Utenforandelen S₀ må ligge strengt mellom 0 og 1 (algoritmen i tillegg B krever S₀ > 0).',
          'The outside-option share S₀ must lie strictly between 0 and 1 (the algorithm in Appendix B requires S₀ > 0).',
        ),
      );
  } else if (valg.utenforandel)
    varsler.push(v('Utenforandelen brukes ikke i Cournot-simuleringen.', 'The outside-option share is not used in the Cournot simulation.'));

  const M = valg.markedsstorrelseMnok ?? ledd.markedsstorrelseMnok;
  if (M !== undefined && !(M >= 0 && Number.isFinite(M))) return feil(v('Markedsstørrelsen må være et ikke-negativt tall.', 'The market size must be a non-negative number.'));
  if (M === undefined)
    varsler.push(v('Markedsstørrelse mangler: bare relative tall, ingen kronetall.', 'Market size is missing: relative figures only, no NOK figures.'));

  // --- andeler: aktører med positiv andel, skalert til summen 1
  const med = ledd.aktorer.filter((a) => a.andel > 0);
  const sum = med.reduce((a, x) => a + x.andel, 0);
  if (sum <= 0) return feil(v('Leddet har ingen aktører med positiv andel.', 'The stage has no actors with a positive share.'));
  const dekning = ledd.dekningsgrad ?? sum;
  if (dekning < 1 - 1e-6)
    varsler.push(
      v(
        `Dekningsgraden er ${fmt(dekning)}. Simuleringen trenger alle aktører, så de observerte andelene er skalert opp til summen 1 (resten antas fordelt som de observerte). Antall aktører påvirker resultatet direkte (sats B1), så tallene er usikrere enn spennet viser.`,
        `Coverage is ${fmt(dekning)}. The simulation needs all actors, so the observed shares are scaled up to sum 1 (the unobserved remainder is assumed distributed like the observed ones). The number of actors affects the result directly (Theorem B1), so the figures are more uncertain than the range shows.`,
      ),
    );
  else if (sum > 1 + 1e-6)
    varsler.push(v(`Andelene summerer til ${fmt(sum)}; de er skalert ned til 1.`, `The shares sum to ${fmt(sum)}; they have been scaled down to 1.`));
  const s = med.map((a) => a.andel / sum);
  const ids = med.map((a) => a.id);
  const parter = aktorer.map((id) => ids.indexOf(id)).filter((i) => i >= 0);
  if (parter.length === 0) return feil(v('Ingen av partene har positiv andel.', 'None of the parties has a positive share.'));
  if (parter.length < aktorer.length)
    varsler.push(v('Parter uten andel er holdt utenfor (de endrer ikke likevekten).', 'Parties without a share are left out (they do not change the equilibrium).'));
  if (aktorer.length === 1) varsler.push(v('Bare én aktør er valgt: ingen fusjon, ingen endring.', 'Only one actor is selected: no merger, no change.'));
  const riv = rivaler(s.length, parter);
  const etterIds = [...riv.map((i) => ids[i]!), nyId];

  // --- én simulering
  const kjor = (param: number, S0: number | undefined): Formresultat => {
    switch (form) {
      case 'cournot':
        return simulerCournot(s, param, parter, M, sprak);
      case 'logit':
        return simulerLogit(s, S0!, param, parter, M);
      case 'ces': {
        let sigma = param;
        if (type === 'epsilon') {
          const sb = sbarAv(s, S0!);
          sigma = (param - sb) / (1 - sb); // B.3
        }
        if (!(sigma > 1)) throw new Simuleringsfeil(v(`CES krever σ > 1 (σ = ${fmt(sigma)}).`, `CES requires σ > 1 (σ = ${fmt(sigma)}).`));
        return simulerCes(s, S0!, sigma, parter, M);
      }
    }
  };
  const tilPunkt = (param: number, S0: number | undefined, r: Formresultat): Simuleringspunkt => {
    const pkt: Simuleringspunkt = {
      parameter: param,
      prisendring: [
        ...riv.map((i) => ({ aktor: ids[i]!, prosent: 100 * r.prisendring[i]! })),
        { aktor: nyId, prosent: 100 * r.prisendringFusjonert },
      ],
      snittprisendring: 100 * r.snittprisendring,
      kompenserendeKostnadsreduksjon: r.kompenserende === null ? null : 100 * r.kompenserende,
      grunnlag: r.grunnlag,
      andelerEtter: etterIds.map((id, j) => ({ aktor: id, andel: r.andelerEtter[j]! })),
    };
    if (S0 !== undefined) pkt.utenforandel = S0;
    if (r.velferdPerKjop !== undefined) pkt.velferdPerKjop = r.velferdPerKjop;
    if (r.tap !== undefined) pkt.tapMnok = r.tap;
    return pkt;
  };

  const n = Math.max(1, Math.floor(valg.rutenett ?? 5));
  const params = rutenett(p, n);
  const S0er: (number | undefined)[] = S0spenn ? rutenett(S0spenn, n) : [undefined];
  const punkter: Simuleringspunkt[] = [];
  const hoppet: string[] = [];
  for (const param of params)
    for (const S0 of S0er) {
      try {
        punkter.push(tilPunkt(param, S0, kjor(param, S0)));
      } catch (e) {
        if (!(e instanceof Simuleringsfeil)) throw e;
        hoppet.push(e.message);
      }
    }
  if (punkter.length === 0) return feil(hoppet[0] ?? v('Ingen gyldige punkter i rutenettet.', 'No valid points in the grid.'));
  if (hoppet.length > 0) {
    const n0 = params.length * S0er.length;
    const grunner = [...new Set(hoppet)].join(' ');
    varsler.push(
      v(`${hoppet.length} av ${n0} punkter i rutenettet er hoppet over: ${grunner}`, `${hoppet.length} of ${n0} grid points were skipped: ${grunner}`),
    );
  }

  // Punktanslag ved de sentrale verdiene.
  let midt: Simuleringspunkt | undefined;
  try {
    const pm = sentral(p);
    const sm = S0spenn ? sentral(S0spenn) : undefined;
    midt = tilPunkt(pm, sm, kjor(pm, sm));
  } catch (e) {
    if (!(e instanceof Simuleringsfeil)) throw e;
  }

  const spenn = (f: (q: Simuleringspunkt) => number | null | undefined): Tall['verdi'] => {
    const v = punkter.map(f).filter((x): x is number => x !== undefined && x !== null);
    if (!v.length) return tom();
    const m = midt ? f(midt) : undefined;
    return intervall(Math.min(...v), Math.max(...v), m ?? undefined);
  };
  const utenKomp = punkter.filter((q) => q.kompenserendeKostnadsreduksjon === null).length;
  const kompMerknad = utenKomp > 0 ? finnesIkkeTekst(utenKomp, punkter.length, sprak) : '';
  if (kompMerknad) varsler.push(kompMerknad);
  const pnavn = type === 'sigma' ? 'σ' : 'ε';
  const merknad =
    `${form === 'cournot' ? 'Cournot' : form === 'logit' ? 'Logit' : 'CES'}, ${pnavn} ${spennTekst(p)}` +
    (S0spenn ? `, S₀ ${spennTekst(S0spenn)}` : '') +
    v(
      `; ${punkter.length} punkter i rutenettet, punktanslag ved de sentrale verdiene.`,
      `; ${punkter.length} grid points, point estimate at the central values.`,
    );

  const res: Simuleringsresultat = {
    status: 'ok',
    varsler,
    form,
    punkter,
    snittprisendring: tall(spenn((q) => q.snittprisendring), 'modellanslag', fk.pris, merknad),
    kompenserendeKostnadsreduksjon: tall(spenn((q) => q.kompenserendeKostnadsreduksjon), 'modellanslag', fk.komp, kompMerknad ? `${merknad} ${kompMerknad}` : merknad),
    deltaHHI,
  };
  if (utenKomp > 0) res.kompenserendeFinnesIkke = utenKomp;
  if (M !== undefined) res.tap = tall(spenn((q) => q.tapMnok), 'modellanslag', fk.tap, merknad);
  return res;
}

/** Merknad når kompenserende kostnadsreduksjon ikke finnes i `n` av `av` punkter (sats B1). */
function finnesIkkeTekst(n: number, av: number, sprak?: Sprak): string {
  const v = tx(sprak);
  return n === av
    ? v(
        'Kompenserende kostnadsreduksjon finnes ikke: partenes samlede andel er minst ε, så ingen positiv marginalkostnad holder prisen uendret (sats B1).',
        'The compensating cost reduction does not exist: the parties’ combined share is at least ε, so no positive marginal cost keeps the price unchanged (Theorem B1).',
      )
    : v(
        `Kompenserende kostnadsreduksjon finnes ikke i ${n} av ${av} punkter i rutenettet: der er partenes samlede andel minst ε, så ingen positiv marginalkostnad holder prisen uendret (sats B1). Spennet gjelder de andre punktene.`,
        `The compensating cost reduction does not exist at ${n} of ${av} grid points: there the parties’ combined share is at least ε, so no positive marginal cost keeps the price unchanged (Theorem B1). The range covers the other points.`,
      );
}

// ---------------------------------------------------------------------------------------------
// simulerTiltak: fusjon kombinert med salg (tiltak) på samme ledd
// ---------------------------------------------------------------------------------------------

/** Ett steg på leddet i simulerTiltak: en fusjon eller et salg av en del av virksomheten. */
export type Tiltakssteg =
  | { type: 'fusjon'; aktorer: string[]; ny: string }
  /** `andel` er andel av leddet (0–1), målt som andelene på leddet (før skalering), som scenariosteget `salg`. */
  | { type: 'salg'; selger: string; kjoper: string; andel: number };

/**
 * Eierskapet etter stegene: for hver aktør før (indeks i) hvor stor del av den som eies av hver
 * eier etter (w[i][g], radene summerer til 1). Salg tas forholdsmessig fra alle delene selgeren
 * eier (for en fusjonert aktør: fra partene i forhold til andelene). Kaster Simuleringsfeil.
 */
export function eierskapEtter(
  ids: readonly string[],
  s: readonly number[],
  steg: readonly Tiltakssteg[],
  sprak?: Sprak,
): { eiere: string[]; w: number[][] } {
  const v = tx(sprak);
  const n = ids.length;
  // Eier → (andel av leddet, del av hver aktør før).
  const eiere = new Map<string, { andel: number; del: number[] }>();
  ids.forEach((id, i) => eiere.set(id, { andel: s[i]!, del: Array.from({ length: n }, (_, j) => (j === i ? 1 : 0)) }));
  for (const st of steg) {
    if (st.type === 'fusjon') {
      const deler = st.aktorer.filter((id) => eiere.has(id));
      if (deler.length === 0) throw new Simuleringsfeil(v(`Ingen av partene i fusjonen finnes på leddet: ${st.aktorer.join(', ')}.`, `None of the merging parties is at the stage: ${st.aktorer.join(', ')}.`));
      if (!deler.includes(st.ny) && eiere.has(st.ny)) throw new Simuleringsfeil(v(`Id-en ${st.ny} er allerede i bruk.`, `The id ${st.ny} is already in use.`));
      const ny = { andel: 0, del: new Array<number>(n).fill(0) };
      for (const id of deler) {
        const e = eiere.get(id)!;
        ny.andel += e.andel;
        e.del.forEach((x, i) => (ny.del[i]! += x));
        eiere.delete(id);
      }
      eiere.set(st.ny, ny);
    } else {
      const sel = eiere.get(st.selger);
      if (!sel) throw new Simuleringsfeil(v(`Fant ikke selgeren ${st.selger} på leddet.`, `Seller ${st.selger} not found at the stage.`));
      if (st.kjoper === st.selger) throw new Simuleringsfeil(v('Selger og kjøper må være ulike aktører.', 'Seller and buyer must be different actors.'));
      if (!(st.andel > 0) || st.andel > sel.andel + 1e-12)
        throw new Simuleringsfeil(v(`Andelen som selges, må være over 0 og høyst selgerens andel (${sel.andel}).`, `The share sold must be above 0 and at most the seller’s share (${sel.andel}).`));
      const f = Math.min(1, st.andel / sel.andel);
      const kj = eiere.get(st.kjoper) ?? { andel: 0, del: new Array<number>(n).fill(0) };
      kj.andel += st.andel;
      sel.del.forEach((x, i) => (kj.del[i]! += f * x));
      eiere.set(st.kjoper, kj);
      sel.andel = Math.max(0, sel.andel - st.andel);
      sel.del = sel.del.map((x) => x * (1 - f));
      if (sel.andel <= 1e-12) eiere.delete(st.selger);
    }
  }
  const navn = [...eiere.keys()];
  const w = ids.map((_, i) => navn.map((g) => eiere.get(g)!.del[i]!));
  return { eiere: navn, w };
}

/** Resultatet av én simulering med tiltak for én parameterverdi. Rekkefølgen følger `eiere`. */
export interface Tiltaksresultat {
  /** Prisendring per eier etter (brøk), andelsvektet over delene eieren har. */
  prisendringEier: number[];
  /** Andelsvektet over aktørene før (andelene før), brøk. */
  snittprisendring: number;
  /** Andeler av leddet etter per eier (summerer til 1). */
  andelerEtter: number[];
  velferdPerKjop?: number;
  tap?: number;
  /** Kompenserende kostnadsreduksjon for fokuseieren (brøk av grunnlaget); null uten fokus. */
  kompenserende: number | null;
  /** Sann når fokuseieren ville trengt en marginalkostnad ≤ 0 for å holde prisen (Cournot, sats B1). */
  kompenserendeFinnesIkke?: boolean;
  grunnlag: 'pris' | 'snittpris' | 'marginalkostnad';
}

/** Prisendringene per del (i, g) til snitt og per eier. */
function samle(s: readonly number[], w: readonly number[][], dp: (i: number, g: number) => number, G: number): { eier: number[]; snitt: number } {
  const sum = new Array<number>(G).fill(0);
  const vekt = new Array<number>(G).fill(0);
  let snitt = 0;
  s.forEach((si, i) =>
    w[i]!.forEach((wig, g) => {
      if (wig <= 0) return;
      const d = dp(i, g);
      sum[g]! += si * wig * d;
      vekt[g]! += si * wig;
      snitt += si * wig * d;
    }),
  );
  return { eier: sum.map((x, g) => (vekt[g]! > 0 ? x / vekt[g]! : 0)), snitt };
}

const typerEtter = (T: readonly number[], w: readonly number[][], G: number): number[] =>
  Array.from({ length: G }, (_, g) => T.reduce((a, t, i) => a + t * w[i]![g]!, 0));

/** Logit med tiltak: typene etter er Σ_i w_ig·T_i. Med bare én fusjon er det simulerLogit. */
export function simulerLogitTiltak(s: readonly number[], S0: number, eps: number, w: readonly number[][], fokus: number | null, M?: number): Tiltaksresultat {
  const S = s.map((x) => x * (1 - S0));
  const k = (1 - sbarAv(s, S0)) / eps;
  const { T, A0 } = logitTyper(S, S0);
  const mu0 = S.map((x) => 1 / (1 - x));
  const G = w[0]?.length ?? 0;
  const Tg = typerEtter(T, w, G);
  const A1 = logitLikevekt(Tg);
  const mu1 = Tg.map((t) => logitMarkup(t, A1));
  const S1 = mu1.map((m) => 1 - 1 / m);
  const { eier, snitt } = samle(s, w, (i, g) => (mu1[g]! - mu0[i]!) * k, G);
  const aCS = Math.log(A1 / A0);
  const inne = 1 - 1 / A1;
  const res: Tiltaksresultat = {
    prisendringEier: eier,
    snittprisendring: snitt,
    andelerEtter: S1.map((x) => x / inne),
    velferdPerKjop: aCS,
    kompenserende: fokus === null ? null : Math.log(logitKompenserende(Tg, fokus, A0)) * k,
    grunnlag: 'snittpris',
  };
  if (M !== undefined) res.tap = (M / (1 - S0)) * k * Math.abs(aCS);
  return res;
}

/** CES med tiltak: typene etter er Σ_i w_ig·T_i. Med bare én fusjon er det simulerCes. */
export function simulerCesTiltak(s: readonly number[], S0: number, sigma: number, w: readonly number[][], fokus: number | null, M?: number): Tiltaksresultat {
  const S = s.map((x) => x * (1 - S0));
  const { T, H0 } = cesTyper(S, S0, sigma);
  const L0 = S.map((x) => cesLerner(x, sigma));
  const G = w[0]?.length ?? 0;
  const Tg = typerEtter(T, w, G);
  const H1 = cesLikevekt(Tg, sigma);
  const S1 = Tg.map((t) => cesAndel(t, H1, sigma));
  const L1 = S1.map((x) => cesLerner(x, sigma));
  const { eier, snitt } = samle(s, w, (i, g) => (1 - L0[i]!) / (1 - L1[g]!) - 1, G);
  let kompenserende: number | null = null;
  if (fokus !== null) {
    // Typen som gir fokuseieren andelen som holder H = H0 når de andre har sine typer etter.
    const Sm = 1 - 1 / H0 - Tg.reduce((a, t, g) => (g === fokus ? a : a + cesAndel(t, H0, sigma)), 0);
    kompenserende = Sm > 0 ? 1 - ((H0 * Sm) / (1 - cesLerner(Sm, sigma)) ** (sigma - 1) / Tg[fokus]!) ** (-1 / (sigma - 1)) : Infinity;
  }
  const inne = 1 - 1 / H1;
  const res: Tiltaksresultat = {
    prisendringEier: eier,
    snittprisendring: snitt,
    andelerEtter: S1.map((x) => x / inne),
    velferdPerKjop: Math.log(H1 / H0),
    kompenserende,
    grunnlag: 'marginalkostnad',
  };
  if (M !== undefined) res.tap = (M / (1 - S0)) * ((H0 / H1) ** (1 / (sigma - 1)) - 1);
  return res;
}

/**
 * Cournot med tiltak: hver eier produserer med den laveste kostnaden blant delene den eier
 * (c_i = 1 − s_i/ε). Et salg til en eksisterende aktør med lavere kostnad endrer da ingenting; et
 * salg til en ny aktør gir en konkurrent til. Med bare én fusjon er det simulerCournot.
 */
export function simulerCournotTiltak(s: readonly number[], eps: number, w: readonly number[][], fokus: number | null, M?: number, sprak?: Sprak): Tiltaksresultat {
  const v = tx(sprak);
  if (s.some((si) => si >= eps))
    throw new Simuleringsfeil(v(`Cournot krever s_i < ε for alle aktører (ε = ${eps}).`, `Cournot requires s_i < ε for all actors (ε = ${eps}).`));
  const c = s.map((si) => 1 - si / eps);
  const G = w[0]?.length ?? 0;
  const cg = Array.from({ length: G }, (_, g) => Math.min(...c.filter((_, i) => w[i]![g]! > 1e-15)));
  const sortert = [...cg].sort((a, b) => a - b);
  let P1 = NaN;
  for (;;) {
    const k = sortert.length;
    if (k - 1 / eps <= 0)
      throw new Simuleringsfeil(v(`Ingen Cournot-likevekt: k ≤ 1/ε (k = ${k}, ε = ${eps}).`, `No Cournot equilibrium: k ≤ 1/ε (k = ${k}, ε = ${eps}).`));
    P1 = sortert.reduce((a, b) => a + b, 0) / (k - 1 / eps);
    if (sortert[k - 1]! < P1) break;
    sortert.pop();
  }
  const dP = P1 - 1;
  const aktive = cg.filter((x) => x < P1);
  // Kostnaden som holder P = 1 med samme aktive mengde: c_m* = (k − 1/ε) − Σ_{g≠m} c_g.
  // Er c_m* ≤ 0, finnes ingen positiv kostnad som holder prisen (sats B1: Σ s_parter ≥ ε).
  let kompenserende: number | null = null;
  let finnesIkke = false;
  if (fokus !== null) {
    const andre = aktive.reduce((a, x) => a + x, 0) - (cg[fokus]! < P1 ? cg[fokus]! : 0);
    const k = aktive.length + (cg[fokus]! < P1 ? 0 : 1);
    const cStjerne = k - 1 / eps - andre;
    if (cStjerne > 0) kompenserende = cg[fokus]! - cStjerne;
    else finnesIkke = true;
  }
  const res: Tiltaksresultat = {
    prisendringEier: cg.map(() => dP),
    snittprisendring: dP,
    andelerEtter: cg.map((ci) => (ci < P1 ? eps * (1 - ci / P1) : 0)),
    kompenserende,
    grunnlag: 'pris',
  };
  if (finnesIkke) res.kompenserendeFinnesIkke = true;
  if (M !== undefined) res.tap = Math.abs(eps - 1) < 1e-12 ? M * Math.log(P1) : (M * (P1 ** (1 - eps) - 1)) / (1 - eps);
  return res;
}

/** Resultatet av simulerTiltak: som simulerFusjon, med eierne etter i `eiere`. */
export interface Tiltakssimulering extends Simuleringsresultat {
  /** Eierne etter stegene, i rekkefølgen punktene bruker. */
  eiere: string[];
  /** Eieren kompenserende kostnadsreduksjon gjelder (den siste fusjonen), eller null. */
  fokus: string | null;
}

/**
 * Simulerer alle stegene på ett ledd samlet: fusjoner og salg av deler av virksomheten (typisk
 * tiltak som salg av butikker), under valgt form og over rutenettet av parameterverdier. Andelene
 * kalibreres på leddet før det første steget. Med bare én fusjon gir den de samme tallene som
 * simulerFusjon. Alle tallene er modellanslag (tillegg B, utvidet med salg; forklaring
 * 'tiltak_pris'). Prisendringen per aktør i punktene gjelder eierne etter.
 */
export function simulerTiltak(ledd: Ledd, steg: Tiltakssteg[], valg: Fusjonsvalg): Tiltakssimulering {
  const form = valg.form;
  const fk = FORKLARING[form];
  const sprak = valg.sprak;
  const v = tx(sprak);
  const varsler: string[] = [];
  const fmt = (x: number): string => desimal(Math.round(x * 1e4) / 1e4, sprak);
  const spennTekst = (p: Parameterspenn): string => (p.min === p.max ? fmt(p.min) : `${fmt(p.min)}–${fmt(p.max)}`);
  const sisteFusjon = [...steg].reverse().find((x): x is Extract<Tiltakssteg, { type: 'fusjon' }> => x.type === 'fusjon');
  const fokusId = sisteFusjon?.ny ?? null;

  // ΔHHI på de observerte andelene fra før til etter alle stegene (identitet).
  const obs = new Map(ledd.aktorer.map((a) => [a.id, a.andel]));
  const hhi = (m: Map<string, number>): number => [...m.values()].reduce((a, x) => a + x * x, 0);
  const hhiFor = hhi(obs);
  let deltaFeil: string | undefined;
  let dHHI = NaN;
  try {
    const ids0 = [...obs.keys()];
    const e = eierskapEtter(ids0, ids0.map((id) => obs.get(id)!), steg, sprak);
    const etter = new Map(e.eiere.map((g, j) => [g, ids0.reduce((a, id, i) => a + obs.get(id)! * e.w[i]![j]!, 0)]));
    dHHI = hhi(etter) - hhiFor;
  } catch (e) {
    deltaFeil = e instanceof Error ? e.message : String(e);
  }
  const deltaHHI = tall(eksakt(dHHI), 'identitet', 'delta_hhi', v('Endringen i HHI på leddet med alle stegene, til sammenligning.', 'The change in HHI at the stage with all the steps, for comparison.'));
  const feil = (tekst: string): Tiltakssimulering => ({
    status: 'feil',
    feil: tekst,
    varsler,
    form,
    punkter: [],
    snittprisendring: tall(tom(), 'modellanslag', 'tiltak_pris'),
    kompenserendeKostnadsreduksjon: tall(tom(), 'modellanslag', fk.komp),
    deltaHHI,
    eiere: [],
    fokus: fokusId,
  });
  if (steg.length === 0) return feil(v('Ingen steg å simulere.', 'No steps to simulate.'));
  if (deltaFeil) return feil(deltaFeil);

  const p = valg.parameter;
  const type = p.type ?? (form === 'cournot' ? 'epsilon' : form === 'logit' ? 'alpha' : 'sigma');
  if (!(Number.isFinite(p.min) && Number.isFinite(p.max)) || p.min > p.max || p.min <= 0)
    return feil(v('Parameterspennet må ha endelige, positive grenser med min ≤ max.', 'The parameter range must have finite, positive bounds with min ≤ max.'));
  if ((form === 'cournot' || form === 'logit') && type !== 'epsilon')
    return feil(v(`${form === 'cournot' ? 'Cournot' : 'Logit-simuleringen'} krever ε (type 'epsilon').`, `${form === 'cournot' ? 'Cournot' : 'The logit simulation'} requires ε (type 'epsilon').`));
  if (form === 'ces' && type === 'alpha') return feil(v('CES krever σ (eller ε).', 'CES requires σ (or ε).'));
  let S0spenn: Parameterspenn | undefined;
  if (form !== 'cournot') {
    S0spenn = valg.utenforandel ?? ledd.utenforandel;
    if (!S0spenn || !(S0spenn.min > 0 && S0spenn.max < 1 && S0spenn.min <= S0spenn.max))
      return feil(v('Logit og CES krever utenforandelen S₀ strengt mellom 0 og 1.', 'Logit and CES require the outside-option share S₀ strictly between 0 and 1.'));
  }
  const M = valg.markedsstorrelseMnok ?? ledd.markedsstorrelseMnok;
  if (M === undefined) varsler.push(v('Markedsstørrelse mangler: bare relative tall, ingen kronetall.', 'Market size is missing: relative figures only, no NOK figures.'));

  const med = ledd.aktorer.filter((a) => a.andel > 0);
  const sum = med.reduce((a, x) => a + x.andel, 0);
  if (sum <= 0) return feil(v('Leddet har ingen aktører med positiv andel.', 'The stage has no actors with a positive share.'));
  const dekning = ledd.dekningsgrad ?? sum;
  if (dekning < 1 - 1e-6)
    varsler.push(
      v(
        `Dekningsgraden er ${fmt(dekning)}; de observerte andelene er skalert opp til summen 1, og salgene i samme forhold.`,
        `Coverage is ${fmt(dekning)}; the observed shares are scaled up to sum 1, and the divestitures in the same proportion.`,
      ),
    );
  const s = med.map((a) => a.andel / sum);
  const ids = med.map((a) => a.id);
  const skalert = steg.map((x): Tiltakssteg => (x.type === 'salg' ? { ...x, andel: x.andel / sum } : x));
  let eiere: string[];
  let w: number[][];
  try {
    ({ eiere, w } = eierskapEtter(ids, s, skalert, sprak));
  } catch (e) {
    return feil(e instanceof Error ? e.message : String(e));
  }
  const fokus = fokusId === null ? null : eiere.indexOf(fokusId) >= 0 ? eiere.indexOf(fokusId) : null;

  const kjor = (param: number, S0: number | undefined): Tiltaksresultat => {
    switch (form) {
      case 'cournot':
        return simulerCournotTiltak(s, param, w, fokus, M, sprak);
      case 'logit':
        return simulerLogitTiltak(s, S0!, param, w, fokus, M);
      case 'ces': {
        let sigma = param;
        if (type === 'epsilon') {
          const sb = sbarAv(s, S0!);
          sigma = (param - sb) / (1 - sb);
        }
        if (!(sigma > 1)) throw new Simuleringsfeil(v(`CES krever σ > 1 (σ = ${fmt(sigma)}).`, `CES requires σ > 1 (σ = ${fmt(sigma)}).`));
        return simulerCesTiltak(s, S0!, sigma, w, fokus, M);
      }
    }
  };
  const tilPunkt = (param: number, S0: number | undefined, r: Tiltaksresultat): Simuleringspunkt => {
    const pkt: Simuleringspunkt = {
      parameter: param,
      prisendring: eiere.map((g, j) => ({ aktor: g, prosent: 100 * r.prisendringEier[j]! })),
      snittprisendring: 100 * r.snittprisendring,
      kompenserendeKostnadsreduksjon: r.kompenserendeFinnesIkke ? null : r.kompenserende === null ? NaN : 100 * r.kompenserende,
      grunnlag: r.grunnlag,
      andelerEtter: eiere.map((g, j) => ({ aktor: g, andel: r.andelerEtter[j]! })),
    };
    if (S0 !== undefined) pkt.utenforandel = S0;
    if (r.velferdPerKjop !== undefined) pkt.velferdPerKjop = r.velferdPerKjop;
    if (r.tap !== undefined) pkt.tapMnok = r.tap;
    return pkt;
  };

  const n = Math.max(1, Math.floor(valg.rutenett ?? 5));
  const params = rutenett(p, n);
  const S0er: (number | undefined)[] = S0spenn ? rutenett(S0spenn, n) : [undefined];
  const punkter: Simuleringspunkt[] = [];
  const hoppet: string[] = [];
  for (const param of params)
    for (const S0 of S0er) {
      try {
        punkter.push(tilPunkt(param, S0, kjor(param, S0)));
      } catch (e) {
        if (!(e instanceof Simuleringsfeil)) throw e;
        hoppet.push(e.message);
      }
    }
  if (punkter.length === 0) return feil(hoppet[0] ?? v('Ingen gyldige punkter i rutenettet.', 'No valid points in the grid.'));
  if (hoppet.length > 0)
    varsler.push(
      v(
        `${hoppet.length} av ${params.length * S0er.length} punkter i rutenettet er hoppet over: ${[...new Set(hoppet)].join(' ')}`,
        `${hoppet.length} of ${params.length * S0er.length} grid points were skipped: ${[...new Set(hoppet)].join(' ')}`,
      ),
    );
  let midt: Simuleringspunkt | undefined;
  try {
    const pm = sentral(p);
    const sm = S0spenn ? sentral(S0spenn) : undefined;
    midt = tilPunkt(pm, sm, kjor(pm, sm));
  } catch (e) {
    if (!(e instanceof Simuleringsfeil)) throw e;
  }
  const spenn = (f: (q: Simuleringspunkt) => number | null | undefined): Tall['verdi'] => {
    const x = punkter.map(f).filter((y): y is number => y !== undefined && y !== null && Number.isFinite(y));
    if (!x.length) return tom();
    const m = midt ? f(midt) : undefined;
    return intervall(Math.min(...x), Math.max(...x), m !== undefined && m !== null && Number.isFinite(m) ? m : undefined);
  };
  const utenKomp = punkter.filter((q) => q.kompenserendeKostnadsreduksjon === null).length;
  const kompMerknad = utenKomp > 0 ? finnesIkkeTekst(utenKomp, punkter.length, sprak) : '';
  if (kompMerknad) varsler.push(kompMerknad);
  const pnavn = type === 'sigma' ? 'σ' : 'ε';
  const antallSalg = steg.filter((x) => x.type === 'salg').length;
  const merknad =
    `${form === 'cournot' ? 'Cournot' : form === 'logit' ? 'Logit' : 'CES'}, ${pnavn} ${spennTekst(p)}` +
    (S0spenn ? `, S₀ ${spennTekst(S0spenn)}` : '') +
    v(
      `; ${punkter.length} punkter i rutenettet, punktanslag ved de sentrale verdiene. Med ${antallSalg} salg; den solgte delen tas forholdsmessig fra partene.`,
      `; ${punkter.length} grid points, point estimate at the central values. With ${antallSalg} divestiture${antallSalg === 1 ? '' : 's'}; the divested part is taken proportionally from the parties.`,
    );
  const res: Tiltakssimulering = {
    status: 'ok',
    varsler,
    form,
    punkter,
    snittprisendring: tall(spenn((q) => q.snittprisendring), 'modellanslag', 'tiltak_pris', merknad),
    kompenserendeKostnadsreduksjon: tall(spenn((q) => q.kompenserendeKostnadsreduksjon), 'modellanslag', fk.komp, kompMerknad ? `${merknad} ${kompMerknad}` : merknad),
    deltaHHI,
    eiere,
    fokus: fokus === null ? null : fokusId,
  };
  if (utenKomp > 0) res.kompenserendeFinnesIkke = utenKomp;
  if (M !== undefined) res.tap = tall(spenn((q) => q.tapMnok), 'modellanslag', fk.tap, merknad);
  return res;
}
