/**
 * Sammenligning før/etter (regnemotoren pkt. 7): ΔHHI, Δh_t, ΔI_t, ΔK, endrede markup-grenser,
 * hvilke ledd og lenker som endret seg, terskelvurdering av endringen, og kronetall bare for
 * lukking: (1/α)·ln(1 − q). Fusjoner måles ALDRI med ΔK/α.
 */
import type { Kjede, Parameterspenn, Scenariosteg } from './modell.js';
import { analyserIntern, type Analysevalg, type Internt } from './analyser.js';
import { parametertype, sentral } from './markup.js';
import {
  hoyAv,
  intervall,
  lavAv,
  lin,
  linIntervall,
  tall,
  type Intervall,
  type Lin,
  type Restparametre,
  type Tall,
} from './tall.js';
import { terskelsett, vurderEndring, type Endringsvurdering } from './terskler.js';
import type { Analyse, Melding } from './typer.js';
import { lukketMasse } from './velferd.js';
import type { Form } from './markup.js';
import { heltall, tx } from './sprak.js';

export interface Sammenligningsvalg extends Analysevalg {
  /** α (1/kr) for kronetall ved lukking. Standard: α fra siste logit-ledd med α oppgitt. */
  alfa?: Parameterspenn;
  // `sprak` arves fra Analysevalg og gjelder også oppsummering, merknader og feil.
}

export interface Andelsendring {
  id: string;
  navn: string;
  for: number | null;
  etter: number | null;
}

export interface LeddEndring {
  indeks: number;
  id: string;
  navn: string;
  andeler: Andelsendring[];
  deltaHHI: Tall;
  deltaH: Tall;
  deltah: Tall | null;
  deltaI: Tall | null;
  deltaHhiKunde: Tall | null;
  markup: { form: Form; enhet: string; deltaGrenseHHI: Tall; deltaGrenseEntropi: Tall }[];
  /** Terskelvurdering av endringen, når andelene på leddet er endret. */
  terskler: (Endringsvurdering & { sikker: boolean })[];
}

export interface LenkeEndring {
  fra: string;
  til: string;
  for: number;
  etter: number;
}

export interface LeddparEndring {
  t: number;
  lenker: LenkeEndring[];
  nyeDodeLenker: { fra: string; til: string }[];
  borteDodeLenker: { fra: string; til: string }[];
  deltaHhiKjoper: Tall | null;
  deltaInternvolum: Tall | null;
}

export interface Lukking {
  /** Massen av veier som stenges, i veifordelingen før. */
  q: Tall;
  /** α·ΔCS = ln(1 − q), i nats. */
  alfaDeltaCS: Tall;
  /** ΔCS i kroner per enhet, når α er kjent. */
  deltaCS: Tall | null;
  /** Gulvet −ΔK ≥ −ln(1 − q), bare når utgangspunktet er åpen tilgang (sats 11). */
  kGulv: Tall | null;
  merknad: string;
}

export interface Sammenligning {
  status: 'ok' | 'feil';
  for: Analyse;
  etter: Analyse;
  /** Scenariostegene som skiller etter fra før. */
  steg: Scenariosteg[];
  ledd: LeddEndring[];
  leddpar: LeddparEndring[];
  deltaK: Tall | null;
  lukking: Lukking | null;
  /** Hva som endret seg og hvorfor, i klartekst på valgt språk. */
  oppsummering: string[];
  feil: Melding[];
}

/**
 * Δ = etter − før som affin form. Er restmassen på ledd t uendret, er resten de samme uobserverte
 * aktørene før og etter, og restens sammensetning regnes som én ukjent, avgrenset av begge
 * analysenes intervaller (snittet). Ellers regnes den som to ukjente.
 */
function delta(f: Lin | null, e: Lin | null, iF: Internt, iE: Internt): Intervall | null {
  if (!f || !e) return null;
  const T = f.x.length;
  const d = lin(2 * T, e.k - f.k);
  const felles: Restparametre[] = [];
  for (let t = 0; t < T; t++) {
    const a = iF.rest[t]!;
    const b = iE.rest[t]!;
    const lik = Math.abs(a.r - b.r) <= 1e-12;
    d.x[t] = -f.x[t]! + (lik ? e.x[t]! : 0);
    d.y[t] = -f.y[t]! + (lik ? e.y[t]! : 0);
    d.x[T + t] = lik ? 0 : e.x[t]!;
    d.y[T + t] = lik ? 0 : e.y[t]!;
    if (!lik) {
      felles.push(a);
      continue;
    }
    const snitt = (u: Restparametre['X'], v: Restparametre['X']): Restparametre['X'] => {
      const lav = Math.max(u.lav, v.lav);
      const hoy = Math.max(lav, Math.min(u.hoy, v.hoy));
      const pk = u.punkt === undefined ? undefined : Math.min(hoy, Math.max(lav, u.punkt));
      return pk === undefined ? { lav, hoy } : { lav, hoy, punkt: pk };
    };
    felles.push({ r: a.r, X: snitt(a.X, b.X), Y: snitt(a.Y, b.Y) });
  }
  return linIntervall(d, [...felles, ...iE.rest]);
}

function diffIv(a: Intervall, b: Intervall): Intervall {
  return intervall(lavAv(b) - hoyAv(a), hoyAv(b) - lavAv(a), a.punkt !== undefined && b.punkt !== undefined ? b.punkt - a.punkt : undefined);
}

/** Endring i en grense regnet i samme hjørne av parameter- og restboksen før og etter. */
function hjorneDiff(a: Intervall, b: Intervall): Intervall {
  const x = lavAv(b) - lavAv(a);
  const y = hoyAv(b) - hoyAv(a);
  return intervall(Number.isNaN(x) ? -Infinity : x, Number.isNaN(y) ? Infinity : y, a.punkt !== undefined && b.punkt !== undefined ? b.punkt - a.punkt : undefined);
}

const fmt = (x: number | undefined | null, d = 3): string => (x === undefined || x === null ? '–' : x.toFixed(d));

/** Sammenligner to kjeder (typisk en kjede og et scenario laget fra den). */
export function sammenlign(kjedeFor: Kjede, kjedeEtter: Kjede, valg: Sammenligningsvalg = {}): Sammenligning {
  const sprak = valg.sprak;
  const v = tx(sprak);
  const pkt = (x: number): string => heltall(x * 10000, sprak);
  const F = analyserIntern(kjedeFor, valg);
  const E = analyserIntern(kjedeEtter, valg);
  const nForSteg = kjedeFor.scenario?.length ?? 0;
  const steg = (kjedeEtter.scenario ?? []).slice(nForSteg);
  const feil = [
    ...F.analyse.feil.map((f) => ({ ...f, tekst: `${v('Før', 'Before')}: ${f.tekst}` })),
    ...E.analyse.feil.map((f) => ({ ...f, tekst: `${v('Etter', 'After')}: ${f.tekst}` })),
  ];
  const tom: Sammenligning = {
    status: 'feil',
    for: F.analyse,
    etter: E.analyse,
    steg,
    ledd: [],
    leddpar: [],
    deltaK: null,
    lukking: null,
    oppsummering: [],
    feil,
  };
  if (!F.intern || !E.intern) return tom;
  if (kjedeFor.ledd.length !== kjedeEtter.ledd.length) {
    feil.push({
      kode: 'struktur',
      tekst: v('Kjedene har ulikt antall ledd og kan ikke sammenlignes ledd for ledd.', 'The chains have different numbers of stages and cannot be compared stage by stage.'),
    });
    return tom;
  }
  const iF = F.intern;
  const iE = E.intern;
  const aF = F.analyse;
  const aE = E.analyse;
  const T = kjedeFor.ledd.length;
  const sett = (valg.terskelsett ?? ['eu2026']).map((s) => terskelsett(s, sprak));
  const oppsummering: string[] = [];

  for (const s of steg) {
    switch (s.type) {
      case 'horisontal_fusjon':
        oppsummering.push(
          v(
            `Horisontal fusjon på ${s.ledd}: ${s.aktorer.join(', ')} slås sammen til ${s.ny}. Måles med ΔHHI, ikke ΔK/α.`,
            `Horizontal merger at ${s.ledd}: ${s.aktorer.join(', ')} combine into ${s.ny}. Measured by ΔHHI, not ΔK/α.`,
          ),
        );
        break;
      case 'vertikal_integrasjon': {
        const lukk = {
          ingen: 'none',
          innkjop: 'customer foreclosure: the downstream party buys only from the upstream party',
          salg: 'input foreclosure: the upstream party supplies only the downstream party',
          begge: 'input and customer foreclosure',
        }[s.lukking];
        oppsummering.push(
          v(
            `Vertikal integrasjon mellom ${s.oppstrom} og ${s.nedstrom} (leddpar ${s.t})` +
              (s.lukking === 'ingen' ? ' uten lukking: tilgangsmatrisen og K er uendret; internvolumet bærer ikke margin.' : ` med lukking (${s.lukking}).`),
            `Vertical integration between ${s.oppstrom} and ${s.nedstrom} (stage pair ${s.t})` +
              (s.lukking === 'ingen'
                ? ' without foreclosure: the access matrix and K are unchanged; the internal volume carries no margin.'
                : ` with closure (${lukk}).`),
          ),
        );
        break;
      }
      case 'eksklusivavtale':
        oppsummering.push(
          v(
            `Eksklusivavtale (${s.krav === 'selgerkrav' ? 'selgerkrav' : 'kjøperkrav'}) mellom ${s.selgere.join(', ')} og ${s.kjopere.join(', ')} (leddpar ${s.t}).`,
            `Exclusive dealing (${s.krav === 'selgerkrav' ? 'imposed by the seller' : 'imposed by the buyer'}) between ${s.selgere.join(', ')} and ${s.kjopere.join(', ')} (stage pair ${s.t}).`,
          ),
        );
        break;
      case 'leveringsnekt':
        oppsummering.push(
          v(
            `Leveringsnekt: ${s.selger} leverer ikke til ${s.kjopere.join(', ')} (leddpar ${s.t}).`,
            `Refusal to supply: ${s.selger} does not supply ${s.kjopere.join(', ')} (stage pair ${s.t}).`,
          ),
        );
        break;
      case 'nyetablering':
        oppsummering.push(v(`Nyetablering på ${s.ledd}: ${s.aktor} med andel ${fmt(s.andel)}.`, `Entry at ${s.ledd}: ${s.aktor} with share ${fmt(s.andel)}.`));
        break;
      case 'exit':
        oppsummering.push(
          v(
            `Exit på ${s.ledd}: ${s.aktor} går ut${s.til ? `, andelen går til ${s.til}` : ', andelen fordeles proporsjonalt'}.`,
            `Exit at ${s.ledd}: ${s.aktor} leaves${s.til ? `, its share goes to ${s.til}` : ', its share is distributed proportionally'}.`,
          ),
        );
        break;
      case 'salg':
        oppsummering.push(
          v(
            `Salg på ${s.ledd}: ${s.selger} overfører andel ${fmt(s.andel)} til ${s.navn ?? s.kjoper}.`,
            `Divestiture at ${s.ledd}: ${s.selger} transfers a share of ${fmt(s.andel)} to ${s.navn ?? s.kjoper}.`,
          ),
        );
        break;
      case 'oppsplitting':
        oppsummering.push(
          v(
            `Oppsplitting på ${s.ledd}: ${s.aktor} deles i ${s.nye.map((x) => x.navn).join(', ')}` +
              (s.t !== undefined ? `, og konsernbindingen over leddpar ${s.t} oppheves.` : '.'),
            `Breakup at ${s.ledd}: ${s.aktor} is split into ${s.nye.map((x) => x.navn).join(', ')}` +
              (s.t !== undefined ? `, and the group binding across stage pair ${s.t} is removed.` : '.'),
          ),
        );
        break;
      case 'tilgang':
        oppsummering.push(
          v(`Lenken ${s.fra} → ${s.til} (leddpar ${s.t}) settes til ${s.verdi}.`, `The link ${s.fra} → ${s.til} (stage pair ${s.t}) is set to ${s.verdi}.`),
        );
        break;
    }
  }

  // ---- Ledd ----
  const ledd: LeddEndring[] = kjedeFor.ledd.map((lf, t): LeddEndring => {
    const le = kjedeEtter.ledd[t]!;
    const fMap = new Map(lf.aktorer.map((a) => [a.id, a]));
    const eMap = new Map(le.aktorer.map((a) => [a.id, a]));
    const andeler: Andelsendring[] = [];
    for (const id of new Set([...fMap.keys(), ...eMap.keys()])) {
      const a = fMap.get(id);
      const b = eMap.get(id);
      if (a && b && Math.abs(a.andel - b.andel) < 1e-12) continue;
      andeler.push({ id, navn: (b ?? a)!.navn, for: a?.andel ?? null, etter: b?.andel ?? null });
    }
    const dHHI = delta(iF.HHI[t]!, iE.HHI[t]!, iF, iE)!;
    const dH = delta(iF.H[t]!, iE.H[t]!, iF, iE)!;
    const dh = delta(iF.h[t] ?? null, iE.h[t] ?? null, iF, iE);
    const dI = iF.I[t] !== null && iE.I[t] !== null && t < T - 1 ? intervall(iE.I[t]! - iF.I[t]!, iE.I[t]! - iF.I[t]!, iE.I[t]! - iF.I[t]!) : null;
    const dHk = delta(iF.hhiKunde[t] ?? null, iE.hhiKunde[t] ?? null, iF, iE);
    const markup: LeddEndring['markup'] = [];
    for (const mf of aF.ledd[t]!.markup) {
      const me = aE.ledd[t]!.markup.find((x) => x.form === mf.form && x.enhet === mf.enhet);
      if (!me) continue;
      markup.push({
        form: mf.form,
        enhet: mf.enhet,
        deltaGrenseHHI: tall(hjorneDiff(mf.grenseHHI.verdi, me.grenseHHI.verdi), 'grense', 'delta_markup'),
        deltaGrenseEntropi: tall(hjorneDiff(mf.grenseEntropi.verdi, me.grenseEntropi.verdi), 'grense', 'delta_markup'),
      });
    }
    // Terskler på endringen når andelene er endret.
    const terskler: LeddEndring['terskler'] = [];
    if (andeler.length) {
      const fusjon = steg.find((s): s is Extract<Scenariosteg, { type: 'horisontal_fusjon' }> => s.type === 'horisontal_fusjon' && s.ledd === le.id);
      const samletAndel = fusjon ? eMap.get(fusjon.ny)?.andel : undefined;
      const storstePartFor = fusjon ? Math.max(...fusjon.aktorer.map((id) => fMap.get(id)?.andel ?? 0)) : undefined;
      const storsteAndel = le.aktorer.length ? Math.max(...le.aktorer.map((a) => a.andel)) : undefined;
      // «Leading firm proviso» (USA 1982): en part er største aktør på leddet før.
      let ledende: { andel: number; nestStorste: number; minsteAndrePart: number } | undefined;
      if (fusjon && storstePartFor !== undefined) {
        const forAndeler = [...fMap.values()].map((a) => a.andel).sort((a, b) => b - a);
        if (forAndeler.length && storstePartFor >= forAndeler[0]! - 1e-12) {
          const andre = fusjon.aktorer.map((id) => fMap.get(id)?.andel ?? 0).sort((a, b) => b - a).slice(1);
          ledende = { andel: storstePartFor, nestStorste: forAndeler[1] ?? 0, minsteAndrePart: andre.length ? Math.min(...andre) : 0 };
        }
      }
      const hhiE = linIntervall(iE.HHI[t]!, iE.rest);
      const vurder = (hhiEtter: number, d: number) =>
        sett.map((s) =>
          vurderEndring(
            s,
            {
              hhiEtter: hhiEtter * 10000,
              delta: d * 10000,
              ...(samletAndel !== undefined ? { samletAndel } : {}),
              ...(storsteAndel !== undefined ? { storsteAndel } : {}),
              ...(storstePartFor !== undefined ? { storstePartFor } : {}),
              ...(ledende ? { ledende } : {}),
            },
            sprak,
          ),
        );
      const lav = vurder(lavAv(hhiE), lavAv(dHHI));
      const hoy = vurder(hoyAv(hhiE), hoyAv(dHHI));
      const midt = vurder(hhiE.punkt ?? lavAv(hhiE), dHHI.punkt ?? lavAv(dHHI));
      midt.forEach((v, k) =>
        terskler.push({
          ...v,
          sikker:
            lav[k]!.tryggHavn === hoy[k]!.tryggHavn && lav[k]!.presumpsjon === hoy[k]!.presumpsjon && lav[k]!.granskning === hoy[k]!.granskning,
        }),
      );
      const navn = andeler.map((a) => a.navn).join(', ');
      const dPkt = pkt(dHHI.punkt ?? lavAv(dHHI));
      const dhTekst = dh ? `, Δh = ${fmt(dh.punkt ?? dh.lav)} nats.` : '.';
      oppsummering.push(
        v(`${le.navn}: andelene endret for ${navn}. ΔHHI = ${dPkt} punkter`, `${le.navn}: shares changed for ${navn}. ΔHHI = ${dPkt} points`) + dhTekst,
      );
    } else if (dh && Math.abs(dh.punkt ?? lavAv(dh)) > 1e-9) {
      oppsummering.push(
        v(
          `${le.navn}: ingen andel endret, men h_t endres med ${fmt(dh.punkt ?? dh.lav)} nats gjennom bindingene (ΔI = ${fmt(dI?.punkt)}).`,
          `${le.navn}: no share changed, but h_t changes by ${fmt(dh.punkt ?? dh.lav)} nats through the vertical bindings (ΔI = ${fmt(dI?.punkt)}).`,
        ),
      );
    }
    return {
      indeks: t,
      id: le.id,
      navn: le.navn,
      andeler,
      deltaHHI: tall(dHHI, 'identitet', 'delta_hhi'),
      deltaH: tall(dH, 'identitet', 'delta_h', v('Endring i leddets entropi H_t', 'Change in the stage entropy H_t')),
      deltah: dh ? tall(dh, 'identitet', 'delta_h') : null,
      deltaI: dI ? tall(dI, 'identitet', 'delta_I') : null,
      deltaHhiKunde: dHk ? tall(dHk, 'identitet', 'delta_hhi', v('Endring i selger-HHI kunden møter', 'Change in the seller HHI faced by the customer')) : null,
      markup,
      terskler,
    };
  });

  // ---- Leddpar ----
  const stengt: Uint8Array[] = [];
  let noenLukket = false;
  let fraApen = true;
  const leddpar: LeddparEndring[] = [];
  for (let t = 0; t < T - 1; t++) {
    const nf = iF.noder[t]!;
    const mf = iF.noder[t + 1]!;
    const ne = iE.noder[t]!;
    const me = iE.noder[t + 1]!;
    const m1 = mf.length;
    const m2 = me.length;
    const ie = new Map(ne.map((id, i) => [id, i]));
    const je = new Map(me.map((id, j) => [id, j]));
    const lenker: LenkeEndring[] = [];
    const s = new Uint8Array(nf.length * m1);
    for (let i = 0; i < nf.length; i++)
      for (let j = 0; j < m1; j++) {
        const vf = iF.A[t]![i * m1 + j]!;
        if (vf < 1) fraApen = false;
        const i2 = ie.get(nf[i]!);
        const j2 = je.get(mf[j]!);
        if (i2 === undefined || j2 === undefined) continue;
        const ve = iE.A[t]![i2 * m2 + j2]!;
        if (vf !== ve) lenker.push({ fra: nf[i]!, til: mf[j]!, for: vf, etter: ve });
        if (vf > 0 && ve === 0) {
          s[i * m1 + j] = 1;
          noenLukket = true;
        }
      }
    stengt.push(s);
    const dodF = new Set(aF.leddpar[t]!.dodeLenker.map((d) => `${d.fra}\u0000${d.til}`));
    const dodE = new Set(aE.leddpar[t]!.dodeLenker.map((d) => `${d.fra}\u0000${d.til}`));
    const splitt = (x: string): { fra: string; til: string } => {
      const [fra, til] = x.split('\u0000');
      return { fra: fra!, til: til! };
    };
    const nyeDode = [...dodE].filter((x) => !dodF.has(x)).map(splitt);
    const borteDode = [...dodF].filter((x) => !dodE.has(x)).map(splitt);
    const hkF = aF.leddpar[t]!.hhiKjoper;
    const hkE = aE.leddpar[t]!.hhiKjoper;
    const ivF = aF.leddpar[t]!.internvolum;
    const ivE = aE.leddpar[t]!.internvolum;
    if (lenker.length) {
      const stengte = lenker.filter((l) => l.etter === 0 && l.for > 0);
      const liste = `${stengte.slice(0, 5).map((l) => `${l.fra} → ${l.til}`).join(', ')}${stengte.length > 5 ? ', …' : ''}`;
      oppsummering.push(
        v(
          `Leddpar ${kjedeFor.ledd[t]!.navn} → ${kjedeFor.ledd[t + 1]!.navn}: ${lenker.length} lenker endret` +
            (stengte.length ? `, ${stengte.length} stengt (${liste})` : '') +
            '.',
          `Stage pair ${kjedeFor.ledd[t]!.navn} → ${kjedeFor.ledd[t + 1]!.navn}: ${lenker.length} links changed` +
            (stengte.length ? `, ${stengte.length} closed (${liste})` : '') +
            '.',
        ),
      );
    }
    if (nyeDode.length)
    {
      const liste = `${nyeDode.slice(0, 5).map((d) => `${d.fra} → ${d.til}`).join(', ')}${nyeDode.length > 5 ? ', …' : ''}`;
      oppsummering.push(
        v(
          `Nye døde lenker mellom ${kjedeFor.ledd[t]!.navn} og ${kjedeFor.ledd[t + 1]!.navn}: ${liste}. En binding ett sted stenger en tilsynelatende åpen lenke et annet sted.`,
          `New dead links between ${kjedeFor.ledd[t]!.navn} and ${kjedeFor.ledd[t + 1]!.navn}: ${liste}. A binding in one place closes a seemingly open link elsewhere.`,
        ),
      );
    }
    leddpar.push({
      t,
      lenker,
      nyeDodeLenker: nyeDode,
      borteDodeLenker: borteDode,
      deltaHhiKjoper: hkF && hkE ? tall(diffIv(hkF.verdi, hkE.verdi), 'identitet', 'hhi_kjoper', v('Endring i kjøper-HHI leverandøren møter', 'Change in the buyer HHI faced by the supplier')) : null,
      deltaInternvolum: ivF && ivE ? tall(diffIv(ivF.verdi, ivE.verdi), 'identitet', 'internvolum', v('Endring i internvolum', 'Change in internal volume')) : null,
    });
  }

  // ---- Kjeden ----
  const dK = delta(iF.K, iE.K, iF, iE);
  const deltaK = dK ? tall(dK, 'identitet', 'delta_K') : null;
  if (dK)
    oppsummering.push(
      `ΔK = ${fmt(dK.punkt ?? dK.lav)} nats. ` + v('ΔK er et mål på omruting, ikke et velferdsanslag.', 'ΔK measures rerouting; it is not a welfare estimate.'),
    );

  // ---- Kronetall: bare lukking ----
  let lukking: Lukking | null = null;
  if (noenLukket && iF.P.every((p) => p !== null)) {
    const q = lukketMasse(iF.P as Float64Array[], iF.andeler, stengt);
    const ln = Math.log(1 - q);
    let alfa: Parameterspenn | undefined = valg.alfa;
    if (!alfa)
      for (let t = T - 1; t >= 0 && !alfa; t--) {
        const l = kjedeFor.ledd[t]!;
        if (l.konkurranseform === 'logit' && l.parameter && parametertype('logit', l.parameter) === 'alpha') alfa = l.parameter;
      }
    const deltaCS = alfa
      ? tall(intervall(ln / alfa.min, ln / alfa.max, ln / sentral(alfa)), 'grense', 'lukkingstap', `α ${alfa.min}–${alfa.max}; ${v('kroner per enhet, faste priser', 'NOK per unit, fixed prices')}`)
      : null;
    lukking = {
      q: tall(intervall(q, q, q), 'identitet', 'lukket_masse'),
      alfaDeltaCS: tall(intervall(ln, ln, ln), 'grense', 'lukkingstap', v('α·ΔCS i nats; del på α for kroner per enhet', 'α·ΔCS in nats; divide by α for NOK per unit')),
      deltaCS,
      kGulv: fraApen ? tall(intervall(-ln, -ln, -ln), 'grense', 'lukking_K_gulv') : null,
      merknad: v(
        'Tilgangstapet til faste priser. Med prisrespons er tapet minst så stort når hele aktører stenges ute. Gjelder bare lukking av lenker; fusjoner måles med ΔHHI, aldri med ΔK/α.',
        'The access loss at fixed prices. With price responses the loss is at least as large when whole actors are foreclosed. Applies only to closure of links; mergers are measured by ΔHHI, never by ΔK/α.',
      ),
    };
    oppsummering.push(
      v(
        `Lukking: veier med masse q = ${fmt(q)} stenges. Tilgangstapet er (1/α)·ln(1 − q) = ${fmt(ln)}/α` +
          (deltaCS ? ` (${fmt(deltaCS.verdi.lav)} til ${fmt(deltaCS.verdi.hoy)} kr per enhet).` : '.'),
        `Closure: paths with mass q = ${fmt(q)} are closed. The access loss is (1/α)·ln(1 − q) = ${fmt(ln)}/α` +
          (deltaCS ? ` (${fmt(deltaCS.verdi.lav)} to ${fmt(deltaCS.verdi.hoy)} NOK per unit).` : '.'),
      ),
    );
  }

  return {
    status: feil.length ? 'feil' : 'ok',
    for: aF,
    etter: aE,
    steg,
    ledd,
    leddpar,
    deltaK,
    lukking,
    oppsummering,
    feil,
  };
}
