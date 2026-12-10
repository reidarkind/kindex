/**
 * Sinkhorn-iterasjon og kontrollen mot sats A9 (regnemotoren pkt. 3).
 *
 * Konvergens er bevist i Lean når alle andeler er positive og døde lenker er fjernet først
 * (`sinkhorn_tendsto_after_dead_links`). Resultatet godtas likevel bare når kontrollen består.
 */
import { tx, type Sprak } from './sprak.js';

export interface Sinkhornresultat {
  u: Float64Array;
  v: Float64Array;
  /** Koblingen P_ij = u_i · B_ij · v_j, radvis n × m. */
  P: Float64Array;
  iterasjoner: number;
  /** Antall godtatte Newton-steg (0 når den vanlige iterasjonen var nok). */
  newtonSteg: number;
  /** Største avvik i rad- eller kolonnesum etter siste iterasjon. */
  maksAvvik: number;
}

export interface A9Kontroll {
  ok: boolean;
  arsak?: string;
  maksAvvik: number;
}

/** Valg for {@link sinkhorn}. */
export interface Sinkhornvalg {
  /**
   * Prøv Newton-steg på den duale likningen når den vanlige iterasjonen går sakte. Standard true.
   * Slås av bare for å måle eller teste den rene Sinkhorn-iterasjonen.
   */
  newton?: boolean;
}

/** Antall vanlige Sinkhorn-iterasjoner før Newton-fasen prøves. */
const NEWTON_ETTER = 200;
/** Største antall Newton-steg. */
const NEWTON_MAKS_STEG = 30;
/**
 * Newton-svaret godtas bare når ett steg til ville endret hver P_ij med under denne andelen
 * (i ln P). Da har iterasjonen funnet et endelig u og v, ikke bare små restledd.
 */
const NEWTON_SISTE_STEG = 1e-3;
/**
 * Newton-fasen løser et tett likningssystem med størrelse lik den minste siden (kubisk arbeid).
 * Over denne størrelsen brukes bare den vanlige iterasjonen.
 */
const NEWTON_MAKS_DIM = 800;

/**
 * Kjører Sinkhorn til rad- og kolonnesummene stemmer innenfor `tol`, eller til `maksIterasjoner`.
 *
 * Bare de åpne lenkene (B_ij > 0) lagres og regnes med, radvis og kolonnevis. Summene blir de
 * samme som med hele matrisen, fordi en lukket lenke bare legger til null.
 *
 * Er den vanlige iterasjonen ikke ferdig etter {@link NEWTON_ETTER} iterasjoner, prøves
 * Newton-steg på den duale likningen én gang (se {@link newtonFase}). Sinkhorn konvergerer
 * lineært, og raten er gitt av den andre singulærverdien til den skalerte koblingen. Er det en
 * nesten mettet delmengde av aktører (sats A8 med et lite overskudd), ligger den nær 1, og
 * Sinkhorn trenger hundretusener av iterasjoner. Newton konvergerer kvadratisk uansett.
 *
 * Newton-fasen er alt eller ingenting: den godtas bare når den når `tol` og et steg til ville
 * endret koblingen ubetydelig. Ellers settes u og v tilbake, og den vanlige iterasjonen fortsetter
 * nøyaktig som uten Newton. Det gjelder også når det ikke finnes noen kobling på produktform
 * (en død lenke som ikke er fjernet): Newton driver da skaleringene mot null og uendelig i like
 * store steg hele veien, og avvises. Slike tilfeller feiler derfor kontrollen som før.
 * Resultatet har produktform u_i · B_ij · v_j uansett vei, og kontrollen mot A9 avgjør.
 */
export function sinkhorn(
  B: ArrayLike<number>,
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  tol = 1e-12,
  maksIterasjoner = 10000,
  valg: Sinkhornvalg = {},
): Sinkhornresultat {
  const n = r.length;
  const m = c.length;
  const S = glissen(B, n, m);
  const { rp, ci, bv } = S;
  const u = new Float64Array(n).fill(1);
  const v = new Float64Array(m).fill(1);
  const Bv = new Float64Array(n);
  const Btu = new Float64Array(m);
  const newton = valg.newton ?? true;
  let newtonSteg = 0;
  let it = 0;
  let avvik = Infinity;
  for (; it < maksIterasjoner; it++) {
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let k = rp[i]!; k < rp[i + 1]!; k++) s += bv[k]! * v[ci[k]!]!;
      Bv[i] = s;
    }
    if (it > 0) {
      // Kolonnesummene er eksakte etter v-steget; mål radavviket.
      avvik = 0;
      for (let i = 0; i < n; i++) avvik = Math.max(avvik, Math.abs(u[i]! * Bv[i]! - r[i]!));
      if (!(avvik > tol)) break;
    }
    for (let i = 0; i < n; i++) u[i] = r[i]! / Bv[i]!;
    vSteg(S, u, c, v, Btu);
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
    if (newton && it === NEWTON_ETTER - 1 && Math.min(n, m) <= NEWTON_MAKS_DIM) {
      const u0 = u.slice();
      const v0 = v.slice();
      const nf = newtonFase(S, r, c, u, v, tol);
      if (nf.godtatt) newtonSteg = nf.steg;
      else {
        u.set(u0);
        v.set(v0);
      }
      // Gjør kolonnesummene eksakte, som etter et vanlig v-steg (uendret v når Newton ble avvist).
      vSteg(S, u, c, v, Btu);
    }
  }
  const P = new Float64Array(n * m);
  for (let i = 0; i < n; i++)
    for (let k = rp[i]!; k < rp[i + 1]!; k++) {
      const j = ci[k]!;
      P[i * m + j] = u[i]! * B[i * m + j]! * v[j]!;
    }
  return { u, v, P, iterasjoner: it, newtonSteg, maksAvvik: marginalAvvik(P, r, c) };
}

/** B lagret glissent: åpne lenker radvis (rp, ci, bv) og kolonnevis (kp, ri, kr: indeks i radlagringen). */
interface Glissen {
  n: number;
  m: number;
  rp: Int32Array;
  ci: Int32Array;
  bv: Float64Array;
  kp: Int32Array;
  ri: Int32Array;
  kr: Int32Array;
}

function glissen(B: ArrayLike<number>, n: number, m: number): Glissen {
  let nnz = 0;
  for (let k = 0; k < n * m; k++) if (B[k] !== 0) nnz++;
  const rp = new Int32Array(n + 1);
  const ci = new Int32Array(nnz);
  const bv = new Float64Array(nnz);
  const kp = new Int32Array(m + 1);
  let k = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const b = B[i * m + j]!;
      if (b !== 0) {
        ci[k] = j;
        bv[k] = b;
        kp[j + 1]++;
        k++;
      }
    }
    rp[i + 1] = k;
  }
  for (let j = 0; j < m; j++) kp[j + 1] += kp[j]!;
  const ri = new Int32Array(nnz);
  const kr = new Int32Array(nnz);
  const fyll = kp.slice(0, m);
  for (let i = 0; i < n; i++)
    for (let k2 = rp[i]!; k2 < rp[i + 1]!; k2++) {
      const p = fyll[ci[k2]!]++;
      ri[p] = i;
      kr[p] = k2;
    }
  return { n, m, rp, ci, bv, kp, ri, kr };
}

/** v ← c / (Bᵀ u). Summerer i samme rekkefølge (rad for rad) som en tett gjennomgang. */
function vSteg(S: Glissen, u: Float64Array, c: ArrayLike<number>, v: Float64Array, Btu: Float64Array): void {
  const { n, m, rp, ci, bv } = S;
  Btu.fill(0);
  for (let i = 0; i < n; i++) {
    const ui = u[i]!;
    for (let k = rp[i]!; k < rp[i + 1]!; k++) Btu[ci[k]!] += bv[k]! * ui;
  }
  for (let j = 0; j < m; j++) v[j] = c[j]! / Btu[j]!;
}

/**
 * Newton-steg på den duale likningen: finn x = ln u og y = ln v slik at P_ij = e^(x_i) B_ij e^(y_j)
 * har radsummer r og kolonnesummer c. Jacobimatrisen er [[diag a, P], [Pᵀ, diag b]] med a og b
 * radsummene og kolonnesummene til P. Den løses med Schur-komplementet på den minste siden og en
 * Cholesky-faktorisering der pivoter som er null (retningen x + t, y − t, én per komponent)
 * hoppes over.
 *
 * Sikring: et steg tas bare når summen av kvadrerte restledd minker (Armijo, med halvering av
 * steglengden), og når alle skaleringer er positive og endelige. Newton-retningen er alltid en
 * nedstigningsretning for denne summen. Fasen godtas (`godtatt`) bare når restleddene er innenfor
 * `tol` og neste Newton-steg ville endret ln P_ij med under {@link NEWTON_SISTE_STEG}; ellers
 * skal kalleren sette u og v tilbake.
 */
function newtonFase(
  S: Glissen,
  r: ArrayLike<number>,
  c: ArrayLike<number>,
  u: Float64Array,
  v: Float64Array,
  tol: number,
  maksSteg = NEWTON_MAKS_STEG,
): { godtatt: boolean; steg: number } {
  const { n, m, rp, ci, bv, kp, ri, kr } = S;
  const nnz = bv.length;
  const P = new Float64Array(nnz);
  const a = new Float64Array(n);
  const b = new Float64Array(m);
  const gr = new Float64Array(n);
  const gc = new Float64Array(m);
  const un = new Float64Array(n);
  const vn = new Float64Array(m);
  // Behold siden med færrest aktører; den andre elimineres.
  const holdKol = m <= n;
  const nK = holdKol ? m : n;
  const nE = holdKol ? n : m;
  const H = new Float64Array(nK * nK);
  const dK = new Float64Array(nK);
  const dE = new Float64Array(nE);
  const hoppet = new Uint8Array(nK);

  /** Regner P, a, b og restleddene for (uu, vv); returnerer summen av kvadrerte restledd. */
  const evaluer = (uu: Float64Array, vv: Float64Array): number => {
    a.fill(0);
    b.fill(0);
    for (let i = 0; i < n; i++)
      for (let k = rp[i]!; k < rp[i + 1]!; k++) {
        const p = uu[i]! * bv[k]! * vv[ci[k]!]!;
        P[k] = p;
        a[i] += p;
        b[ci[k]!] += p;
      }
    let phi = 0;
    for (let i = 0; i < n; i++) {
      gr[i] = a[i]! - r[i]!;
      phi += gr[i]! * gr[i]!;
    }
    for (let j = 0; j < m; j++) {
      gc[j] = b[j]! - c[j]!;
      phi += gc[j]! * gc[j]!;
    }
    return phi;
  };
  const maksRest = (): number => {
    let x = 0;
    for (let i = 0; i < n; i++) x = Math.max(x, Math.abs(gr[i]!));
    for (let j = 0; j < m; j++) x = Math.max(x, Math.abs(gc[j]!));
    return x;
  };

  let phi = evaluer(u, v);
  let steg = 0;
  for (; ; steg++) {
    if (!(phi < Infinity)) return { godtatt: false, steg };
    const ferdig = !(maksRest() > tol);
    if (!ferdig && steg === maksSteg) return { godtatt: false, steg };
    const aE = holdKol ? a : b;
    const aK = holdKol ? b : a;
    const gE = holdKol ? gr : gc;
    const gK = holdKol ? gc : gr;
    let gyldig = true;
    for (let e = 0; e < nE; e++) if (!(aE[e]! > 0)) gyldig = false;
    for (let q = 0; q < nK; q++) if (!(aK[q]! > 0)) gyldig = false;
    if (!gyldig) return { godtatt: false, steg };
    // Schur-komplementet H = diag(aK) − Σ_e p_e p_eᵀ / aE_e og høyresiden −gK + Σ_e p_e gE_e / aE_e.
    H.fill(0);
    for (let q = 0; q < nK; q++) {
      H[q * nK + q] = aK[q]!;
      dK[q] = -gK[q]!;
    }
    for (let e = 0; e < nE; e++) {
      const fra = holdKol ? rp[e]! : kp[e]!;
      const til = holdKol ? rp[e + 1]! : kp[e + 1]!;
      const ae = aE[e]!;
      const ge = gE[e]! / ae;
      for (let k1 = fra; k1 < til; k1++) {
        const q1 = holdKol ? ci[k1]! : ri[k1]!;
        const p1 = P[holdKol ? k1 : kr[k1]!]!;
        dK[q1] += p1 * ge;
        const p1a = p1 / ae;
        for (let k2 = fra; k2 <= k1; k2++) {
          const q2 = holdKol ? ci[k2]! : ri[k2]!;
          const p2 = P[holdKol ? k2 : kr[k2]!]!;
          // Fyll nedre trekant (q1 ≥ q2, siden indeksene er stigende innen raden/kolonnen).
          H[q1 * nK + q2] -= p1a * p2;
        }
      }
    }
    cholesky(H, nK, hoppet);
    loseCholesky(H, nK, hoppet, dK);
    // dE = −(gE + P dK) / aE.
    for (let e = 0; e < nE; e++) {
      const fra = holdKol ? rp[e]! : kp[e]!;
      const til = holdKol ? rp[e + 1]! : kp[e + 1]!;
      let s = gE[e]!;
      for (let k = fra; k < til; k++) s += P[holdKol ? k : kr[k]!]! * dK[holdKol ? ci[k]! : ri[k]!]!;
      dE[e] = -s / aE[e]!;
    }
    const dx = holdKol ? dE : dK;
    const dy = holdKol ? dK : dE;
    if (ferdig) {
      // Hvor mye ett steg til ville endret ln P_ij (uavhengig av retningen x + t, y − t).
      let neste = 0;
      for (let i = 0; i < n; i++)
        for (let k = rp[i]!; k < rp[i + 1]!; k++) neste = Math.max(neste, Math.abs(dx[i]! + dy[ci[k]!]!));
      return { godtatt: neste <= NEWTON_SISTE_STEG, steg };
    }
    // Linjesøk med Armijo-betingelse på summen av kvadrerte restledd.
    let t = 1;
    let ny = Infinity;
    for (let forsok = 0; forsok < 40; forsok++, t /= 2) {
      let endelig = true;
      for (let i = 0; i < n; i++) {
        un[i] = u[i]! * Math.exp(t * dx[i]!);
        if (!(un[i]! > 0 && un[i]! < Infinity)) endelig = false;
      }
      for (let j = 0; j < m; j++) {
        vn[j] = v[j]! * Math.exp(t * dy[j]!);
        if (!(vn[j]! > 0 && vn[j]! < Infinity)) endelig = false;
      }
      if (!endelig) continue;
      ny = evaluer(un, vn);
      if (ny <= (1 - 1e-4 * t) * phi) break;
      ny = Infinity;
    }
    // Linjesøket fant ingen bedring: gi opp.
    if (!(ny < Infinity)) return { godtatt: false, steg };
    u.set(un);
    v.set(vn);
    phi = ny;
  }
}

/**
 * Cholesky-faktorisering på plass av en positiv semidefinitt matrise (nedre trekant brukes).
 * Pivoter som er null innenfor avrundingen markeres i `hoppet` og gir en null-kolonne i L.
 */
function cholesky(H: Float64Array, n: number, hoppet: Uint8Array): void {
  for (let j = 0; j < n; j++) {
    const o = j * n;
    let d = H[o + j]!;
    const diag = d;
    for (let k = 0; k < j; k++) d -= H[o + k]! * H[o + k]!;
    if (!(d > 1e-12 * Math.abs(diag))) {
      hoppet[j] = 1;
      for (let i = j; i < n; i++) H[i * n + j] = 0;
      continue;
    }
    hoppet[j] = 0;
    const l = Math.sqrt(d);
    H[o + j] = l;
    for (let i = j + 1; i < n; i++) {
      const oi = i * n;
      let s = H[oi + j]!;
      for (let k = 0; k < j; k++) s -= H[oi + k]! * H[o + k]!;
      H[oi + j] = s / l;
    }
  }
}

/** Løser L Lᵀ x = b på plass; komponenter med hoppet pivot settes til null. */
function loseCholesky(L: Float64Array, n: number, hoppet: Uint8Array, x: Float64Array): void {
  for (let i = 0; i < n; i++) {
    if (hoppet[i]) {
      x[i] = 0;
      continue;
    }
    let s = x[i]!;
    const o = i * n;
    for (let k = 0; k < i; k++) s -= L[o + k]! * x[k]!;
    x[i] = s / L[o + i]!;
  }
  for (let i = n - 1; i >= 0; i--) {
    if (hoppet[i]) {
      x[i] = 0;
      continue;
    }
    let s = x[i]!;
    for (let k = i + 1; k < n; k++) s -= L[k * n + i]! * x[k]!;
    x[i] = s / L[i * n + i]!;
  }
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
