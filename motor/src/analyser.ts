/**
 * Hovedinngangen: `analyser(kjede, valg?)` gir en serialiserbar Analyse med alt per ledd og
 * leddpar. Rekkefølgen følger docs/02_regnemotor.md: ufullstendige data (pkt. 10), døde lenker
 * (pkt. 2), strukturell kobling med kontroll (pkt. 3), mål (pkt. 4–5), markup (pkt. 6),
 * lukkingspotensial (pkt. 8), friksjon og realisert nivå (pkt. 9) og terskler.
 */
import type { Kjede, Leddpar, Parameterspenn, Restantakelse, Tallklasse } from './modell.js';
import { binaerEntropi, entropi, hhi } from './entropi.js';
import { strukturellKobling, type Koblingsvalg } from './kobling.js';
import { FORMER, STANDARDSPENN, STANDARD_UTENFORANDEL, logitIKroner, markupGrense, parametertype, sentral, sjekkParameter, type Form } from './markup.js';
import {
  anvend,
  eksakt,
  hoyAv,
  intervall,
  lavAv,
  lin,
  linIntervall,
  linSum,
  tall,
  type Intervall,
  type Lin,
  type Restparametre,
  type Tall,
} from './tall.js';
import { restoppsett } from './ufullstendig.js';
import { estimerFriksjon, realisertPar } from './friksjon.js';
import { terskelsett, vurderNiva, type TERSKELSETT, type Terskelsett } from './terskler.js';
import {
  REST_ID,
  type AktorAnalyse,
  type Analyse,
  type DodLenkeUt,
  type KjedeCournot,
  type LastLenke,
  type LeddAnalyse,
  type LeddparAnalyse,
  type MarkupResultat,
  type Melding,
  type PortefoljeHHI,
} from './typer.js';
import { valider } from './valider.js';
import { tx, type Sprak } from './sprak.js';

export interface Analysevalg extends Koblingsvalg {
  /** Overstyrer restantakelsen på alle ledd. */
  restantakelse?: Restantakelse;
  /** Terskelsett for nivåvurderingen. Standard: ['eu2026']. */
  terskelsett?: (keyof typeof TERSKELSETT | Terskelsett)[];
  /** Ta med hele koblingsmatrisen i resultatet. Standard: sann. */
  medKobling?: boolean;
  /** Overstyrer standardspennene for konkurranseformene. */
  standardspenn?: Partial<Record<Form, Parameterspenn>>;
  /** Språk for varsler, feil, merknader og terskelsettenes tekster. Standard 'nb'. */
  sprak?: Sprak;
}

/** Mellomresultater som sammenligningen trenger, men som ikke er en del av den serialiserbare Analysen. */
export interface Internt {
  rest: Restparametre[];
  noder: string[][];
  andeler: number[][];
  konsern: (string | undefined)[][];
  P: (Float64Array | null)[];
  B: (Float64Array | null)[];
  A: Float64Array[];
  H: Lin[];
  HHI: Lin[];
  h: (Lin | null)[];
  I: (number | null)[];
  hhiKunde: (Lin | null)[];
  K: Lin | null;
}

const T_NULL = 1e-14;
const rundNull = (x: number): number => (Math.abs(x) < T_NULL ? 0 : x);

/** Bygger tilgangsmatrisen for et leddpar. Lenker som ikke er nevnt, er åpne. Resten er åpen mot alle. */
export function tilgangsmatrise(
  par: Leddpar,
  selgere: string[],
  kjopere: string[],
  sprak?: Sprak,
): { A: Float64Array; hemmet: boolean; varsler: string[] } {
  const n = selgere.length;
  const m = kjopere.length;
  const A = new Float64Array(n * m).fill(1);
  const ri = new Map(selgere.map((id, i) => [id, i]));
  const cj = new Map(kjopere.map((id, j) => [id, j]));
  const varsler: string[] = [];
  let hemmet = false;
  for (const l of par.tilgang) {
    const i = ri.get(l.fra);
    const j = cj.get(l.til);
    if (i === undefined || j === undefined || l.fra === REST_ID || l.til === REST_ID) {
      varsler.push(
        tx(sprak)(`Tilgangen ${l.fra} → ${l.til} viser til en ukjent aktør og er ignorert.`, `Access ${l.fra} → ${l.til} refers to an unknown actor and is ignored.`),
      );
      continue;
    }
    const v = Math.min(1, Math.max(0, l.verdi));
    A[i * m + j] = v;
    if (v > 0 && v < 1) hemmet = true;
  }
  return { A, hemmet, varsler };
}

/** Mål regnet fra en kobling P mellom ledd t og t+1, som affine former i restparametrene. */
interface Parmal {
  HP: number;
  Hr: number;
  Hc: number;
  I: number;
  h: Lin;
  g: Lin;
  hhiKunde: Lin;
  hhiKjoper: Lin;
  perKunde: Lin[];
  perLeverandor: Lin[];
}

function parmal(P: Float64Array, r: number[], c: number[], restR: boolean, restC: boolean, t: number, T: number, rest: Restparametre[]): Parmal {
  const n = r.length;
  const m = c.length;
  const HP = entropi(P);
  const Hr = entropi(r);
  const Hc = entropi(c);
  const I = rundNull(Math.max(0, Hr + Hc - HP));
  const h = lin(T, rundNull(HP - Hc));
  h.x[t] = rest[t]!.r;
  const g = lin(T, rundNull(HP - Hr));
  g.x[t + 1] = rest[t + 1]!.r;
  const iRest = restR ? n - 1 : -1;
  const jRest = restC ? m - 1 : -1;
  const hhiKunde = lin(T);
  const hhiKjoper = lin(T);
  const perKunde: Lin[] = [];
  const perLeverandor: Lin[] = [];
  for (let j = 0; j < m; j++) {
    const pk = lin(T);
    if (c[j]! > 0)
      for (let i = 0; i < n; i++) {
        const x = P[i * m + j]! / c[j]!;
        if (i === iRest) pk.y[t] = pk.y[t]! + x * x;
        else pk.k += x * x;
      }
    perKunde.push(pk);
    hhiKunde.k += c[j]! * pk.k;
    hhiKunde.y[t] = hhiKunde.y[t]! + c[j]! * pk.y[t]!;
  }
  for (let i = 0; i < n; i++) {
    const pl = lin(T);
    if (r[i]! > 0)
      for (let j = 0; j < m; j++) {
        const x = P[i * m + j]! / r[i]!;
        if (j === jRest) pl.y[t + 1] = pl.y[t + 1]! + x * x;
        else pl.k += x * x;
      }
    perLeverandor.push(pl);
    hhiKjoper.k += r[i]! * pl.k;
    hhiKjoper.y[t + 1] = hhiKjoper.y[t + 1]! + r[i]! * pl.y[t + 1]!;
  }
  return { HP, Hr, Hc, I, h, g, hhiKunde, hhiKjoper, perKunde, perLeverandor };
}

/** I(1{rad = a}; kolonne): informasjonen i «er det denne aktøren eller ikke» (del 6.6). */
function indikatorInfoRad(P: Float64Array, r: number[], c: number[], a: number): number {
  const m = c.length;
  const s = r[a]!;
  if (!(s > 0 && s < 1)) return 0;
  let I = 0;
  for (let j = 0; j < m; j++) {
    const p = P[a * m + j]!;
    const q = c[j]! - p;
    if (p > 0) I += p * Math.log(p / (s * c[j]!));
    if (q > 1e-300) I += q * Math.log(q / ((1 - s) * c[j]!));
  }
  return Math.max(0, I);
}

function indikatorInfoKolonne(P: Float64Array, r: number[], c: number[], b: number): number {
  const m = c.length;
  const s = c[b]!;
  if (!(s > 0 && s < 1)) return 0;
  let I = 0;
  for (let i = 0; i < r.length; i++) {
    const p = P[i * m + b]!;
    const q = r[i]! - p;
    if (p > 0) I += p * Math.log(p / (s * r[i]!));
    if (q > 1e-300) I += q * Math.log(q / ((1 - s) * r[i]!));
  }
  return Math.max(0, I);
}

function melding(kode: string, tekst: string, sted: { ledd?: number; leddpar?: number } = {}): Melding {
  return { kode, tekst, ...sted };
}

/** Analyserer en kjede. Se motor/README.md for resultatformatet. */
export function analyser(kjede: Kjede, valg: Analysevalg = {}): Analyse {
  return analyserIntern(kjede, valg).analyse;
}

export function analyserIntern(kjede: Kjede, valg: Analysevalg = {}): { analyse: Analyse; intern: Internt | null } {
  const sprak = valg.sprak;
  const v = tx(sprak);
  const feil: Melding[] = valider(kjede, sprak);
  const varsler: Melding[] = [];
  const tomAnalyse = (): Analyse => ({
    versjon: 1,
    status: 'feil',
    kjede: { id: kjede.id, navn: kjede.navn, aar: kjede.aar },
    niva: 'strukturelt',
    ledd: [],
    leddpar: [],
    kjedemal: { K: null, eK: null, sumH: tall(eksakt(NaN), 'identitet', 'sum_H'), sumI: null, stiHHI: null, cournot: null },
    nivaer: { strukturelt: null, friksjon: null, realisert: null },
    feil,
    varsler,
    tallklasser: [],
  });
  if (feil.length) return { analyse: tomAnalyse(), intern: null };

  const T = kjede.ledd.length;
  const sett = (valg.terskelsett ?? ['eu2026']).map((s) => terskelsett(s, sprak));
  if (!sett.length) sett.push(terskelsett('eu2026', sprak));
  const medKobling = valg.medKobling ?? true;

  // ---- Pkt. 10: ufullstendige data ------------------------------------------------------
  const oppsett = kjede.ledd.map((l, t) => {
    const o = restoppsett(l, valg.restantakelse, sprak);
    for (const x of o.varsler) varsler.push(melding('ufullstendig', x, { ledd: t }));
    return o;
  });
  const rest = oppsett.map((o) => o.params);
  const noder = kjede.ledd.map((l, t) => [...l.aktorer.map((a) => a.id), ...(rest[t]!.r > 0 ? [REST_ID] : [])]);
  const andeler = oppsett.map((o, t) => [...o.andeler, ...(rest[t]!.r > 0 ? [rest[t]!.r] : [])]);
  const konsern = kjede.ledd.map((l, t) => [...l.aktorer.map((a) => a.konsern), ...(rest[t]!.r > 0 ? [undefined] : [])]);

  const H: Lin[] = andeler.map((s, t) => {
    const L = lin(T, entropi(s));
    L.x[t] = rest[t]!.r;
    return L;
  });
  const HHI: Lin[] = oppsett.map((o, t) => {
    const L = lin(T, hhi(o.andeler));
    L.y[t] = rest[t]!.r * rest[t]!.r;
    return L;
  });

  // ---- Pkt. 2–3: koblinger --------------------------------------------------------------
  const P: (Float64Array | null)[] = [];
  const Bs: (Float64Array | null)[] = [];
  const As: Float64Array[] = [];
  const mal: (Parmal | null)[] = [];
  const leddpar: LeddparAnalyse[] = [];
  let hemmetNoe = false;
  for (let t = 0; t < T - 1; t++) {
    const par = kjede.leddpar[t]!;
    const { A, hemmet, varsler: tv } = tilgangsmatrise(par, noder[t]!, noder[t + 1]!, sprak);
    As.push(A);
    hemmetNoe ||= hemmet;
    for (const x of tv) varsler.push(melding('tilgang', x, { leddpar: t }));
    const res = strukturellKobling(andeler[t]!, andeler[t + 1]!, A, valg);
    const lp: LeddparAnalyse = {
      t,
      fra: kjede.ledd[t]!.id,
      til: kjede.ledd[t + 1]!.id,
      status: res.status,
      hemmet,
      dodeLenker: res.dode.map(
        (d): DodLenkeUt => ({
          fra: noder[t]![d.i]!,
          til: noder[t + 1]![d.j]!,
          R: d.begrunnelse.R.map((i) => noder[t]![i]!),
          C: d.begrunnelse.C.map((j) => noder[t + 1]![j]!),
          sumR: d.begrunnelse.sumR,
          sumC: d.begrunnelse.sumC,
          kontrollert: true,
          forklaring: 'dod_lenke',
        }),
      ),
      I: null,
      g: null,
      hhiKunde: null,
      hhiKjoper: null,
      perKunde: [],
      perLeverandor: [],
      gjensidigLast: [],
      internvolum: null,
    };
    if (res.status === 'feil') {
      const f = melding(res.kode, res.arsak, { leddpar: t });
      lp.feil = f;
      feil.push(f);
      P.push(null);
      Bs.push(null);
      mal.push(null);
      leddpar.push(lp);
      continue;
    }
    P.push(res.P);
    Bs.push(res.B);
    const pm = parmal(res.P, andeler[t]!, andeler[t + 1]!, rest[t]!.r > 0, rest[t + 1]!.r > 0, t, T, rest);
    mal.push(pm);
    lp.sinkhorn = { iterasjoner: res.iterasjoner, maksAvvik: res.maksAvvik };
    lp.I = tall(eksakt(pm.I), 'identitet', 'I');
    lp.g = tall(linIntervall(pm.g, rest), 'identitet', 'g');
    lp.hhiKunde = tall(linIntervall(pm.hhiKunde, rest), 'identitet', 'hhi_kunde');
    lp.hhiKjoper = tall(linIntervall(pm.hhiKjoper, rest), 'identitet', 'hhi_kjoper');
    lp.perKunde = noder[t + 1]!.map((id, j): PortefoljeHHI => ({
      id,
      andel: andeler[t + 1]![j]!,
      hhi: tall(linIntervall(pm.perKunde[j]!, rest), 'identitet', 'hhi_per_kunde'),
    }));
    lp.perLeverandor = noder[t]!.map((id, i): PortefoljeHHI => ({
      id,
      andel: andeler[t]![i]!,
      hhi: tall(linIntervall(pm.perLeverandor[i]!, rest), 'identitet', 'hhi_per_leverandor'),
    }));
    const m = noder[t + 1]!.length;
    const last: LastLenke[] = [];
    let intern = 0;
    let harKonsern = false;
    noder[t]!.forEach((fra, i) => {
      if (fra === REST_ID) return;
      noder[t + 1]!.forEach((til, j) => {
        if (til === REST_ID) return;
        const si = andeler[t]![i]!;
        const cj = andeler[t + 1]![j]!;
        if (A[i * m + j]! > 0 && si + cj > 1) last.push({ fra, til, andelFra: si, andelTil: cj, sum: si + cj });
        const ki = konsern[t]![i];
        if (ki !== undefined && ki === konsern[t + 1]![j]) {
          harKonsern = true;
          intern += res.P[i * m + j]!;
        }
      });
    });
    lp.gjensidigLast = last;
    lp.internvolum = tall(eksakt(harKonsern ? intern : 0), 'identitet', 'internvolum');
    if (medKobling)
      lp.kobling = {
        rader: noder[t]!,
        kolonner: noder[t + 1]!,
        P: noder[t]!.map((_, i) => Array.from(res.P.subarray(i * m, (i + 1) * m))),
        forklaring: 'kobling',
      };
    leddpar.push(lp);
  }

  // ---- Pkt. 4–5: mål per ledd ------------------------------------------------------------
  const hLin: (Lin | null)[] = [];
  const hhiKundeLin: (Lin | null)[] = [];
  const Ival: (number | null)[] = [];
  const hIv: (Intervall | null)[] = [];
  for (let t = 0; t < T; t++) {
    if (t === T - 1) {
      hLin.push(H[t]!);
      hhiKundeLin.push(HHI[t]!);
      Ival.push(null);
      hIv.push(linIntervall(H[t]!, rest));
      continue;
    }
    const pm = mal[t];
    hLin.push(pm ? pm.h : null);
    hhiKundeLin.push(pm ? pm.hhiKunde : null);
    Ival.push(pm ? pm.I : null);
    if (!pm) {
      hIv.push(null);
      continue;
    }
    let iv = linIntervall(pm.h, rest);
    if (kjede.leddpar[t]!.tilgangUkjent) {
      const lav = Math.max(0, lavAv(linIntervall(H[t]!, rest)) - hoyAv(linIntervall(H[t + 1]!, rest)));
      iv = intervall(Math.min(lav, lavAv(iv)), hoyAv(iv), iv.punkt);
    }
    hIv.push(iv);
  }

  const ledd: LeddAnalyse[] = kjede.ledd.map((l, t): LeddAnalyse => {
    const Hiv = linIntervall(H[t]!, rest);
    const HHIiv = linIntervall(HHI[t]!, rest);
    const ufullstendig = rest[t]!.r > 0;
    const ukjentKobling = t < T - 1 && !!kjede.leddpar[t]!.tilgangUkjent;
    const hv = hIv[t];
    const hT: Tall | null = hv
      ? tall(hv, ukjentKobling ? 'grense' : 'identitet', ukjentKobling ? 'h_ukjent_kobling' : t === T - 1 ? 'h_siste' : 'h')
      : null;
    let Itall: Tall | null = null;
    if (t < T - 1 && Ival[t] !== null) {
      Itall = ukjentKobling
        ? tall(intervall(Ival[t]!, Math.max(Ival[t]!, hoyAv(Hiv) - lavAv(hv!)), Ival[t]!), 'grense', 'h_ukjent_kobling')
        : tall(eksakt(Ival[t]!), 'identitet', 'I');
    }
    const hk = hhiKundeLin[t];
    const hkIv = hk ? linIntervall(hk, rest) : null;
    const eMinusH = hv ? anvend(hv, (x) => Math.exp(-x)) : null;

    // ---- Pkt. 6: markup ----
    const markup: MarkupResultat[] = [];
    if (hkIv && eMinusH) {
      const former: Form[] = l.konkurranseform === 'ukjent' ? [...FORMER] : [l.konkurranseform];
      for (const form of former) {
        let parameter: Parameterspenn | null = valg.standardspenn?.[form] ?? STANDARDSPENN[form].parameter;
        let kilde: 'ledd' | 'standard' = 'standard';
        if (l.konkurranseform === form && l.parameter) {
          const f = sjekkParameter(form, l.parameter, sprak);
          if (f)
            varsler.push(
              melding('parameter', v(`Ugyldig parameter på ${l.navn}: ${f} Standardspennet brukes.`, `Invalid parameter at ${l.navn}: ${f} The default range is used.`), {
                ledd: t,
              }),
            );
          else {
            parameter = l.parameter;
            kilde = 'ledd';
          }
        }
        const utenfor = form === 'logit' ? (l.utenforandel ?? STANDARD_UTENFORANDEL) : undefined;
        if (utenfor && (utenfor.min < 0 || utenfor.max >= 1 || utenfor.min > utenfor.max)) {
          varsler.push(
            melding('parameter', v(`Ugyldig utenforandel på ${l.navn}; må ligge i [0, 1).`, `Invalid outside-option share at ${l.navn}; it must lie in [0, 1).`), {
              ledd: t,
            }),
          );
        }
        // Logit med ε: Lerner via α·p = ε/(1 − s̄), s̄ = andelsvektet andel = HHI_t.
        const logitEps = form === 'logit' && kilde === 'ledd' && parameter !== null && parametertype('logit', parameter) === 'epsilon';
        const sbar = logitEps ? HHIiv : undefined;
        const pBruk = form === 'logit' && !logitEps ? null : parameter;
        const gH = markupGrense(form, hkIv, pBruk, utenfor, sbar);
        const gE = markupGrense(form, eMinusH, pBruk, utenfor, sbar);
        const s0 = utenfor ? `; S₀ ${utenfor.min}–${utenfor.max}` : '';
        const fraLeddet = v('fra leddet', 'from the stage');
        const merk =
          form === 'logit'
            ? logitEps
              ? `Lerner ${v('med', 'with')} ε ${parameter!.min}–${parameter!.max} (${fraLeddet}), α·p = ε/(1 − s̄), s̄ = HHI_t${s0}`
              : `α·(p − c)${s0}`
            : `${form === 'cournot' ? 'ε' : 'σ'} ${parameter!.min}–${parameter!.max} (${kilde === 'ledd' ? fraLeddet : v('standardspenn', 'default range')})`;
        const id = logitEps ? 'logit_eps' : form;
        const mr: MarkupResultat = {
          form,
          parameter: form === 'logit' ? (kilde === 'ledd' ? parameter : null) : parameter,
          parameterKilde: kilde,
          enhet: form === 'logit' && !logitEps ? 'alfa_markup' : 'lerner',
          grenseHHI: tall(gH, 'grense', `markup_${id}_hhi`, merk),
          grenseEntropi: tall(gE, 'grense', `markup_${id}_entropi`, merk),
        };
        if (kilde === 'standard') mr.standardKilde = sprak === 'en' ? STANDARDSPENN[form].kildeEn : STANDARDSPENN[form].kilde;
        if (utenfor) mr.utenforandel = utenfor;
        if (form === 'logit' && kilde === 'ledd' && parameter && !logitEps) {
          const kr = `${v('p − c i kroner', 'p − c in NOK')}, α ${parameter.min}–${parameter.max}`;
          mr.grenseHHIKroner = tall(logitIKroner(gH, parameter), 'grense', 'markup_logit_hhi', kr);
          mr.grenseEntropiKroner = tall(logitIKroner(gE, parameter), 'grense', 'markup_logit_entropi', kr);
        }
        markup.push(mr);
      }
    }

    // ---- Pkt. 8: lukkingspotensial ----
    const aktorer: AktorAnalyse[] = l.aktorer.map((a, i): AktorAnalyse => {
      const andel = oppsett[t]!.andeler[i]!;
      const lam = binaerEntropi(andel);
      const ut = (Ia: number | null): Tall | null =>
        Ia === null ? null : tall(lam > 0 ? eksakt(Math.min(1, Ia / lam)) : { lav: null, hoy: null }, 'identitet', 'utnyttelse');
      const ned = t < T - 1 && P[t] ? indikatorInfoRad(P[t]!, andeler[t]!, andeler[t + 1]!, i) : null;
      const opp = t > 0 && P[t - 1] ? indikatorInfoKolonne(P[t - 1]!, andeler[t - 1]!, andeler[t]!, i) : null;
      return {
        id: a.id,
        navn: a.navn,
        andel,
        lukkingspotensial: tall(eksakt(lam), 'grense', 'lambda'),
        maksTilgangstap: tall(eksakt(andel < 1 ? -Math.log(1 - andel) : Infinity), 'grense', 'maks_tilgangstap'),
        utnyttelseNed: ut(ned),
        utnyttelseOpp: ut(opp),
      };
    });

    // ---- Terskler: nivå ----
    const terskler = hkIv
      ? sett.map((s) =>
          vurderNiva(s, { lav: lavAv(hkIv) * 10000, hoy: hoyAv(hkIv) * 10000 }, hv ? { lav: lavAv(hv), hoy: hoyAv(hv) } : null),
        )
      : [];

    return {
      indeks: t,
      id: l.id,
      navn: l.navn,
      konkurranseform: l.konkurranseform,
      antallAktorer: l.aktorer.length,
      dekningsgrad: oppsett[t]!.dekning,
      restantakelse: oppsett[t]!.restantakelse,
      H: tall(Hiv, ufullstendig ? 'grense' : 'identitet', ufullstendig ? 'H_intervall' : 'H'),
      effektiveAktorer: tall(anvend(Hiv, Math.exp), ufullstendig ? 'grense' : 'identitet', 'e_H'),
      HHI: tall(HHIiv, ufullstendig ? 'grense' : 'identitet', ufullstendig ? 'hhi_intervall' : 'HHI'),
      effektiveAktorerHHI: tall(anvend(HHIiv, (x) => 1 / x), ufullstendig ? 'grense' : 'identitet', 'e_HHI'),
      h: hT,
      eMinusH: eMinusH ? tall(eMinusH, hT!.klasse, 'e_minus_h') : null,
      I: Itall,
      hhiKunde: hkIv ? tall(hkIv, 'identitet', t === T - 1 ? 'hhi_kunde_siste' : 'hhi_kunde') : null,
      markup,
      aktorer,
      terskler,
    };
  });

  // ---- Kjeden ------------------------------------------------------------------------------
  const alleOk = hLin.every((x) => x !== null);
  const sumHLin = H.reduce((a, b) => linSum(a, b), lin(T));
  const sumH = tall(linIntervall(sumHLin, rest), rest.some((r) => r.r > 0) ? 'grense' : 'identitet', 'sum_H');
  let K: Tall | null = null;
  let eK: Tall | null = null;
  let sumI: Tall | null = null;
  let KLin: Lin | null = null;
  let Kiv: Intervall | null = null;
  const ukjent = kjede.leddpar.some((p) => p.tilgangUkjent);
  if (alleOk) {
    KLin = hLin.reduce((a, b) => linSum(a!, b!), lin(T))!;
    Kiv = linIntervall(KLin, rest);
    if (ukjent) {
      const maksH = Math.max(...H.map((L) => lavAv(linIntervall(L, rest))));
      const sumLav = hIv.reduce((s, iv) => s + lavAv(iv!), 0);
      Kiv = intervall(Math.max(maksH, sumLav), hoyAv(Kiv), Kiv.punkt);
    }
    const klasse: Tallklasse = ukjent ? 'grense' : 'identitet';
    K = tall(Kiv, klasse, ukjent ? 'K_ukjent_kobling' : 'K');
    eK = tall(anvend(Kiv, Math.exp), klasse, 'e_K');
    const sI = Ival.reduce<number>((s, x) => s + (x ?? 0), 0);
    sumI = ukjent ? tall(intervall(sI, hoyAv(sumH.verdi) - lavAv(Kiv), sI), 'grense', 'sum_I') : tall(eksakt(sI), 'identitet', 'sum_I');
  }

  // Sti-HHI: Σ_ω p(ω)², bare når alle ledd er fullstendige.
  let stiHHI: Tall | null = null;
  if (alleOk && rest.every((r) => r.r === 0) && !ukjent) {
    let w = andeler[0]!.map((s) => s * s);
    for (let t = 0; t < T - 1; t++) {
      const r = andeler[t]!;
      const m = andeler[t + 1]!.length;
      const nw = new Array<number>(m).fill(0);
      for (let i = 0; i < r.length; i++) {
        if (!(r[i]! > 0)) continue;
        for (let j = 0; j < m; j++) {
          const q = P[t]![i * m + j]! / r[i]!;
          nw[j] = nw[j]! + w[i]! * q * q;
        }
      }
      w = nw;
    }
    stiHHI = tall(eksakt(w.reduce((a, b) => a + b, 0)), 'identitet', 'sti_hhi');
  }

  // Kjedegrensen under Cournot (sats 7 og 8).
  let cournot: KjedeCournot | null = null;
  if (alleOk && Kiv && kjede.ledd.every((l) => l.konkurranseform === 'cournot' || l.konkurranseform === 'ukjent')) {
    const eps = kjede.ledd.map((l) =>
      l.konkurranseform === 'cournot' && l.parameter && !sjekkParameter('cournot', l.parameter)
        ? l.parameter
        : (valg.standardspenn?.cournot ?? STANDARDSPENN.cournot.parameter!),
    );
    let sL = 0;
    let sH = 0;
    let sP: number | undefined = 0;
    let eL = 0;
    let eH = 0;
    let eP: number | undefined = 0;
    kjede.ledd.forEach((_, t) => {
      const hk = linIntervall(hhiKundeLin[t]!, rest);
      const e = eps[t]!;
      sL += lavAv(hk) / e.max;
      sH += hoyAv(hk) / e.min;
      sP = sP === undefined || hk.punkt === undefined ? undefined : sP + hk.punkt / sentral(e);
      const hv = hIv[t]!;
      eL += Math.exp(-hoyAv(hv)) / e.max;
      eH += Math.exp(-lavAv(hv)) / e.min;
      eP = eP === undefined || hv.punkt === undefined ? undefined : eP + Math.exp(-hv.punkt) / sentral(e);
    });
    const maksMax = Math.max(...eps.map((e) => e.max));
    const maksMin = Math.max(...eps.map((e) => e.min));
    const maksSentral = Math.max(...eps.map((e) => sentral(e)));
    const kg = (Kx: number, e: number): number => (T / e) * Math.exp(-Kx / T);
    cournot = {
      sumLerner: tall(intervall(sL, sH, sP), 'grense', 'kjede_cournot_sum'),
      entropigrense: tall(intervall(eL, eH, eP), 'grense', 'kjede_cournot_entropi'),
      kGrense: tall(
        intervall(kg(hoyAv(Kiv), maksMax), kg(lavAv(Kiv), maksMin), Kiv.punkt === undefined ? undefined : kg(Kiv.punkt, maksSentral)),
        'grense',
        'kjede_cournot_K',
      ),
      parametre: eps,
    };
  }

  // ---- Pkt. 9: nivåer ---------------------------------------------------------------------
  let strukturelt: Tall | null = K ? { ...K, forklaring: 'K_strukturelt' } : null;
  if (hemmetNoe && alleOk) {
    // Strukturelt nivå: A gjort binær (hemmet → åpen).
    let Ks: Lin | null = lin(T);
    for (let t = 0; t < T - 1 && Ks; t++) {
      if (!leddpar[t]!.hemmet) {
        Ks = linSum(Ks, hLin[t]!);
        continue;
      }
      const Abin = As[t]!.map((x) => (x > 0 ? 1 : 0));
      const res = strukturellKobling(andeler[t]!, andeler[t + 1]!, Abin, valg);
      if (res.status === 'feil') {
        varsler.push(melding(res.kode, `${v('Strukturelt nivå', 'Structural level')}: ${res.arsak}`, { leddpar: t }));
        Ks = null;
        break;
      }
      const pm = parmal(res.P, andeler[t]!, andeler[t + 1]!, rest[t]!.r > 0, rest[t + 1]!.r > 0, t, T, rest);
      Ks = linSum(Ks, pm.h);
    }
    if (Ks) Ks = linSum(Ks, H[T - 1]!);
    strukturelt = Ks ? tall(linIntervall(Ks, rest), 'identitet', 'K_strukturelt') : null;
  }
  let friksjon: Tall | null = hemmetNoe && K ? { ...K, forklaring: 'K_friksjon', klasse: 'modellanslag' } : null;
  let realisert: Tall | null = null;
  const alleStrommer = T > 1 && kjede.leddpar.every((p) => p.strommer && p.strommer.length > 0);
  let Kfr: Lin | null = alleStrommer ? lin(T) : null;
  let Kreal: number | null = alleStrommer ? 0 : null;
  for (let t = 0; t < T - 1; t++) {
    const par = kjede.leddpar[t]!;
    if (!par.strommer || !par.strommer.length) continue;
    const obsS = kjede.ledd[t]!.aktorer.map((a) => a.id);
    const obsK = kjede.ledd[t + 1]!.aktorer.map((a) => a.id);
    const nO0 = obsS.length;
    const mO0 = obsK.length;
    const mAlle = noder[t + 1]!.length;
    const Bobs = new Float64Array(nO0 * mO0);
    for (let i = 0; i < nO0; i++) for (let j = 0; j < mO0; j++) Bobs[i * mO0 + j] = As[t]![i * mAlle + j]!;
    const fr = estimerFriksjon(obsS, obsK, par.strommer, Bobs, sprak);
    const { matrise, ...frUt } = fr;
    leddpar[t]!.friksjon = frUt;
    for (const x of fr.varsler) varsler.push(melding('friksjon', x, { leddpar: t }));
    const re = realisertPar(obsS, obsK, par.strommer);
    if (re) {
      let avvik = 0;
      obsS.forEach((_, i) => (avvik = Math.max(avvik, Math.abs(re.rad[i]! - andeler[t]![i]!))));
      obsK.forEach((_, j) => (avvik = Math.max(avvik, Math.abs(re.kol[j]! - andeler[t + 1]![j]!))));
      leddpar[t]!.realisert = {
        h: tall(eksakt(re.h), 'identitet', 'K_realisert'),
        I: tall(eksakt(re.I), 'identitet', 'K_realisert'),
        g: tall(eksakt(re.g), 'identitet', 'K_realisert'),
        marginalavvik: avvik,
      };
      if (avvik > 0.01)
        varsler.push(
          melding(
            'strommer',
            v(`Strømmenes marginaler avviker fra andelene med opptil ${avvik.toFixed(3)}.`, `The marginals of the flows differ from the shares by up to ${avvik.toFixed(3)}.`),
            { leddpar: t },
          ),
        );
      if (Kreal !== null) Kreal += re.h;
      if (Kreal !== null && t === T - 2) Kreal += re.Hkol;
    } else Kreal = null;
    if (Kfr && fr.status !== 'feil') {
      // Friksjonskoblingen: estimert A (resten åpen) med andelene fra kjeden.
      const n = noder[t]!.length;
      const m = noder[t + 1]!.length;
      const nO = obsS.length;
      const mO = obsK.length;
      // Aktører uten strøm har ukjent friksjon og regnes som åpne (som resten), innenfor tilgangsmatrisen.
      const Afr = new Float64Array(n * m).fill(1);
      const harStromRad = new Uint8Array(nO);
      const harStromKol = new Uint8Array(mO);
      for (let i = 0; i < nO; i++)
        for (let j = 0; j < mO; j++)
          if (matrise[i * mO + j]! > 0) {
            harStromRad[i] = 1;
            harStromKol[j] = 1;
          }
      let utenStrom = 0;
      for (let i = 0; i < nO; i++) if (!harStromRad[i] && andeler[t]![i]! > 0) utenStrom++;
      for (let j = 0; j < mO; j++) if (!harStromKol[j] && andeler[t + 1]![j]! > 0) utenStrom++;
      for (let i = 0; i < nO; i++)
        for (let j = 0; j < mO; j++)
          Afr[i * m + j] = harStromRad[i] && harStromKol[j] ? matrise[i * mO + j]! : As[t]![i * m + j]!;
      if (utenStrom)
        varsler.push(
          melding(
            'friksjon',
            v(
              `${utenStrom} aktører med andel har ingen strøm; lenkene deres regnes som åpne på friksjonsnivå.`,
              `${utenStrom} actors with a share have no flow; their links are treated as open at the friction level.`,
            ),
            { leddpar: t },
          ),
        );
      // Færre iterasjoner her: strømmenes nullmønster rommer ofte ikke andelene helt, og da
      // skal svaret bare avvises raskt.
      const res = strukturellKobling(andeler[t]!, andeler[t + 1]!, Afr, { ...valg, maksIterasjoner: Math.min(valg.maksIterasjoner ?? 5000, 5000) });
      if (res.status === 'feil') {
        varsler.push(melding(res.kode, `${v('Friksjonsnivå', 'Friction level')}: ${res.arsak}`, { leddpar: t }));
        Kfr = null;
      } else {
        const pm = parmal(res.P, andeler[t]!, andeler[t + 1]!, rest[t]!.r > 0, rest[t + 1]!.r > 0, t, T, rest);
        Kfr = linSum(Kfr, pm.h);
      }
    } else Kfr = null;
  }
  if (Kfr) {
    Kfr = linSum(Kfr, H[T - 1]!);
    friksjon = tall(linIntervall(Kfr, rest), 'modellanslag', 'K_friksjon');
  }
  if (Kreal !== null) realisert = tall(eksakt(Kreal), 'identitet', 'K_realisert');

  const analyse: Analyse = {
    versjon: 1,
    status: feil.length ? 'feil' : 'ok',
    kjede: { id: kjede.id, navn: kjede.navn, aar: kjede.aar },
    niva: hemmetNoe ? 'friksjon' : 'strukturelt',
    ledd,
    leddpar,
    kjedemal: { K, eK, sumH, sumI, stiHHI, cournot },
    nivaer: { strukturelt, friksjon, realisert },
    feil,
    varsler,
    tallklasser: ['identitet', 'grense', 'modellanslag'],
  };
  return {
    analyse,
    intern: { rest, noder, andeler, konsern, P, B: Bs, A: As, H, HHI, h: hLin, I: Ival, hhiKunde: hhiKundeLin, K: KLin },
  };
}
