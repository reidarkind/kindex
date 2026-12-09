/**
 * Scenarier (regnemotoren pkt. 7; appspesifikasjonen funksjon 4). Hver funksjon tar en Kjede og
 * returnerer en NY Kjede; originalen endres ikke. Stegene legges på `kjede.scenario`, slik at
 * sammenligningen vet hva som er gjort.
 *
 * Alle funksjonene tar `sprak` som siste, valgfrie argument. Det styrer bare språket i
 * `Scenariofeil`-meldingene; kjeden som lages, er den samme.
 */
import type { Aktor, Kjede, Leddpar, Scenariosteg, Tilgangstype } from './modell.js';
import { tx, type Sprak } from './sprak.js';

export class Scenariofeil extends Error {
  constructor(melding: string) {
    super(melding);
    this.name = 'Scenariofeil';
  }
}

function klon(k: Kjede): Kjede {
  return structuredClone(k);
}

function leddIndeks(kjede: Kjede, ledd: string | number, sprak?: Sprak): number {
  const t = typeof ledd === 'number' ? ledd : kjede.ledd.findIndex((l) => l.id === ledd);
  if (t < 0 || t >= kjede.ledd.length) throw new Scenariofeil(tx(sprak)(`Fant ikke leddet ${ledd}.`, `Stage ${ledd} not found.`));
  return t;
}

function aktor(kjede: Kjede, t: number, id: string, sprak?: Sprak): Aktor {
  const L = kjede.ledd[t];
  if (!L) throw new Scenariofeil(tx(sprak)(`Fant ikke ledd ${t}.`, `Stage ${t} not found.`));
  const a = L.aktorer.find((x) => x.id === id);
  if (!a) throw new Scenariofeil(tx(sprak)(`Fant ikke aktøren ${id} på ${L.navn}.`, `Actor ${id} not found at ${L.navn}.`));
  return a;
}

function par(kjede: Kjede, t: number, sprak?: Sprak): Leddpar {
  const p = kjede.leddpar[t];
  if (!p) throw new Scenariofeil(tx(sprak)(`Fant ikke leddpar ${t}.`, `Stage pair ${t} not found.`));
  return p;
}

function leggSteg(kjede: Kjede, steg: Scenariosteg): Kjede {
  kjede.scenario = [...(kjede.scenario ?? []), steg];
  return kjede;
}

function settVerdi(p: Leddpar, fra: string, til: string, verdi: number, type?: Tilgangstype): void {
  const i = p.tilgang.findIndex((l) => l.fra === fra && l.til === til);
  const ny = { fra, til, verdi, ...(type ? { type } : {}) };
  if (i >= 0) p.tilgang[i] = { ...p.tilgang[i]!, ...ny };
  else p.tilgang.push(ny);
}

const verdiAv = (p: Leddpar, fra: string, til: string): number =>
  p.tilgang.find((l) => l.fra === fra && l.til === til)?.verdi ?? 1;

/** Endrer én lenke i tilgangsmatrisen mellom ledd t og t+1. */
export function settTilgang(kjede: Kjede, t: number, fra: string, til: string, verdi: number, type?: Tilgangstype, sprak?: Sprak): Kjede {
  const k = klon(kjede);
  aktor(k, t, fra, sprak);
  aktor(k, t + 1, til, sprak);
  settVerdi(par(k, t, sprak), fra, til, verdi, type);
  return leggSteg(k, { type: 'tilgang', t, fra, til, verdi });
}

/**
 * Horisontal fusjon: slår sammen aktørene på ett ledd. Andelene legges sammen. Den nye aktøren
 * kan levere til (og kjøpe fra) alle partene kunne, med den beste tilgangsverdien. Strømmer
 * slås sammen. Mål fusjonen med ΔHHI = 2·s_a·s_b, aldri med ΔK/α.
 */
export function horisontalFusjon(
  kjede: Kjede,
  ledd: string | number,
  aktorer: string[],
  ny: { id?: string; navn?: string; konsern?: string } = {},
  sprak?: Sprak,
): Kjede {
  const v = tx(sprak);
  if (aktorer.length < 2) throw new Scenariofeil(v('En fusjon krever minst to aktører.', 'A merger requires at least two actors.'));
  const k = klon(kjede);
  const t = leddIndeks(k, ledd, sprak);
  const L = k.ledd[t]!;
  const parter = aktorer.map((id) => aktor(k, t, id, sprak));
  const nyId = ny.id ?? aktorer[0]!;
  if (!aktorer.includes(nyId) && L.aktorer.some((a) => a.id === nyId))
    throw new Scenariofeil(v(`Id-en ${nyId} er allerede i bruk på ${L.navn}.`, `The id ${nyId} is already in use at ${L.navn}.`));
  const sammen: Aktor = {
    ...parter[0]!,
    id: nyId,
    navn: ny.navn ?? parter.map((a) => a.navn).join(' + '),
    andel: parter.reduce((s, a) => s + a.andel, 0),
  };
  const konsern = ny.konsern ?? parter[0]!.konsern;
  if (konsern !== undefined) sammen.konsern = konsern;
  if (parter.some((a) => a.anslatt)) sammen.anslatt = true;
  delete sammen.import;
  if (parter.every((a) => a.import)) sammen.import = true;
  const forste = L.aktorer.findIndex((a) => aktorer.includes(a.id));
  L.aktorer = L.aktorer.filter((a) => !aktorer.includes(a.id));
  L.aktorer.splice(forste, 0, sammen);

  const parterSett = new Set(aktorer);
  // Som selger (leddpar t) og som kjøper (leddpar t−1).
  const slaSammen = (p: Leddpar, side: 'fra' | 'til'): void => {
    const motside = side === 'fra' ? 'til' : 'fra';
    const motparter = new Set(p.tilgang.filter((l) => parterSett.has(l[side])).map((l) => l[motside]));
    const nye: Leddpar['tilgang'] = [];
    for (const mp of motparter) {
      const verdier = aktorer.map((id) => (side === 'fra' ? verdiAv(p, id, mp) : verdiAv(p, mp, id)));
      const beste = Math.max(...verdier);
      const type = p.tilgang.find((l) => parterSett.has(l[side]) && l[motside] === mp)?.type;
      if (beste < 1 || type === 'eierbinding')
        nye.push({ fra: side === 'fra' ? nyId : mp, til: side === 'fra' ? mp : nyId, verdi: beste, ...(type ? { type } : {}) });
    }
    p.tilgang = [...p.tilgang.filter((l) => !parterSett.has(l[side])), ...nye];
    if (p.strommer) {
      const samlet = new Map<string, NonNullable<Leddpar['strommer']>[number]>();
      for (const s of p.strommer) {
        const x = { ...s, [side]: parterSett.has(s[side]) ? nyId : s[side] };
        const nokkel = `${x.fra}\u0000${x.til}`;
        const fins = samlet.get(nokkel);
        if (fins) fins.volum += x.volum;
        else samlet.set(nokkel, x);
      }
      p.strommer = [...samlet.values()];
    }
  };
  if (t < k.ledd.length - 1) slaSammen(par(k, t, sprak), 'fra');
  if (t > 0) slaSammen(par(k, t - 1, sprak), 'til');
  return leggSteg(k, { type: 'horisontal_fusjon', ledd: L.id, aktorer: [...aktorer], ny: nyId });
}

/**
 * Vertikal integrasjon: aktøren `oppstrom` på ledd t og `nedstrom` på ledd t+1 får felles konsern.
 * - 'ingen': ingen lukking. Tilgangsmatrisen er uendret, så K og alle h_t er uendret (del 6.2);
 *   internvolumet vises separat.
 * - 'innkjop': nedstrømsaktøren kjøper bare fra oppstrømsaktøren.
 * - 'salg': oppstrømsaktøren leverer bare til nedstrømsaktøren.
 * - 'begge': begge deler.
 */
export function vertikalIntegrasjon(
  kjede: Kjede,
  t: number,
  oppstrom: string,
  nedstrom: string,
  valg: { lukking?: 'ingen' | 'innkjop' | 'salg' | 'begge'; konsern?: string } = {},
  sprak?: Sprak,
): Kjede {
  const k = klon(kjede);
  const a = aktor(k, t, oppstrom, sprak);
  const b = aktor(k, t + 1, nedstrom, sprak);
  const p = par(k, t, sprak);
  const lukking = valg.lukking ?? 'ingen';
  const konsern = valg.konsern ?? a.konsern ?? `${a.navn} + ${b.navn}`;
  a.konsern = konsern;
  b.konsern = konsern;
  if (lukking === 'innkjop' || lukking === 'begge')
    for (const s of k.ledd[t]!.aktorer) if (s.id !== oppstrom) settVerdi(p, s.id, nedstrom, 0, 'eierbinding');
  if (lukking === 'salg' || lukking === 'begge')
    for (const c of k.ledd[t + 1]!.aktorer) if (c.id !== nedstrom) settVerdi(p, oppstrom, c.id, 0, 'eierbinding');
  return leggSteg(k, { type: 'vertikal_integrasjon', t, oppstrom, nedstrom, konsern, lukking });
}

/**
 * Eksklusivavtale mellom selgere på ledd t og kjøpere på ledd t+1.
 * - 'selgerkrav': selgeren krever at kjøperne bare kjøper fra selgerne i avtalen
 *   (lenker fra andre selgere til kjøperne stenges).
 * - 'kjoperkrav': kjøperen krever at selgerne bare leverer til kjøperne i avtalen
 *   (lenker fra selgerne til andre kjøpere stenges). Eksempel: en kjede binder leverandører (del 6.5).
 */
export function eksklusivavtale(
  kjede: Kjede,
  t: number,
  avtale: { selgere: string | string[]; kjopere: string | string[]; krav: 'selgerkrav' | 'kjoperkrav' },
  sprak?: Sprak,
): Kjede {
  const k = klon(kjede);
  const selgere = ([] as string[]).concat(avtale.selgere);
  const kjopere = ([] as string[]).concat(avtale.kjopere);
  selgere.forEach((id) => aktor(k, t, id, sprak));
  kjopere.forEach((id) => aktor(k, t + 1, id, sprak));
  const p = par(k, t, sprak);
  if (avtale.krav === 'selgerkrav') {
    for (const s of k.ledd[t]!.aktorer)
      if (!selgere.includes(s.id)) for (const c of kjopere) settVerdi(p, s.id, c, 0, 'eksklusiv_selgerkrav');
  } else {
    for (const c of k.ledd[t + 1]!.aktorer)
      if (!kjopere.includes(c.id)) for (const s of selgere) settVerdi(p, s, c.id, 0, 'eksklusiv_kjoperkrav');
  }
  return leggSteg(k, { type: 'eksklusivavtale', t, krav: avtale.krav, selgere, kjopere });
}

/** Leveringsnekt: selgeren på ledd t nekter å levere til kjøperne på ledd t+1. */
export function leveringsnekt(kjede: Kjede, t: number, selger: string, kjopere: string[], sprak?: Sprak): Kjede {
  const k = klon(kjede);
  aktor(k, t, selger, sprak);
  const p = par(k, t, sprak);
  for (const c of kjopere) {
    aktor(k, t + 1, c, sprak);
    settVerdi(p, selger, c, 0, 'leveringsnekt');
  }
  return leggSteg(k, { type: 'leveringsnekt', t, selger, kjopere: [...kjopere] });
}

/**
 * Nyetablering: en ny aktør med andel s på leddet. De andre (også den uobserverte resten)
 * skaleres med (1 − s). Lenkene til den nye er åpne.
 */
export function nyetablering(
  kjede: Kjede,
  ledd: string | number,
  ny: { id: string; navn: string; andel: number; konsern?: string },
  sprak?: Sprak,
): Kjede {
  const v = tx(sprak);
  if (!(ny.andel > 0 && ny.andel < 1))
    throw new Scenariofeil(v('Andelen til den nye aktøren må ligge mellom 0 og 1.', 'The share of the new actor must lie between 0 and 1.'));
  const k = klon(kjede);
  const t = leddIndeks(k, ledd, sprak);
  const L = k.ledd[t]!;
  if (L.aktorer.some((a) => a.id === ny.id))
    throw new Scenariofeil(v(`Id-en ${ny.id} er allerede i bruk på ${L.navn}.`, `The id ${ny.id} is already in use at ${L.navn}.`));
  for (const a of L.aktorer) a.andel *= 1 - ny.andel;
  if (L.dekningsgrad !== undefined) L.dekningsgrad = L.dekningsgrad * (1 - ny.andel) + ny.andel;
  if (L.antallTak !== undefined) L.antallTak += 1;
  L.aktorer.push({ id: ny.id, navn: ny.navn, andel: ny.andel, ...(ny.konsern ? { konsern: ny.konsern } : {}) });
  return leggSteg(k, { type: 'nyetablering', ledd: L.id, aktor: ny.id, andel: ny.andel });
}

/**
 * Exit: aktøren forsvinner fra leddet. Andelen går til `til` hvis oppgitt, ellers fordeles den
 * proporsjonalt på alle andre (også den uobserverte resten). Lenker og strømmer fjernes.
 */
export function exit(kjede: Kjede, ledd: string | number, aktorId: string, valg: { til?: string } = {}, sprak?: Sprak): Kjede {
  const k = klon(kjede);
  const t = leddIndeks(k, ledd, sprak);
  const L = k.ledd[t]!;
  const a = aktor(k, t, aktorId, sprak);
  const s = a.andel;
  L.aktorer = L.aktorer.filter((x) => x.id !== aktorId);
  if (valg.til) aktor(k, t, valg.til, sprak).andel += s;
  else {
    if (s >= 1)
      throw new Scenariofeil(tx(sprak)('Aktøren har hele leddet; ingen kan overta andelen.', 'The actor holds the whole stage; no one can take over its share.'));
    for (const x of L.aktorer) x.andel /= 1 - s;
    if (L.dekningsgrad !== undefined) L.dekningsgrad = (L.dekningsgrad - s) / (1 - s);
  }
  if (L.antallTak !== undefined) L.antallTak = Math.max(L.aktorer.length, L.antallTak - 1);
  const fjern = (p: Leddpar | undefined, side: 'fra' | 'til'): void => {
    if (!p) return;
    p.tilgang = p.tilgang.filter((l) => l[side] !== aktorId);
    if (p.strommer) p.strommer = p.strommer.filter((x) => x[side] !== aktorId);
  };
  fjern(k.leddpar[t], 'fra');
  fjern(k.leddpar[t - 1], 'til');
  return leggSteg(k, { type: 'exit', ledd: L.id, aktor: aktorId, ...(valg.til ? { til: valg.til } : {}) });
}

/**
 * Salg av en del av virksomheten: selgeren overfører `andel` (andel av leddet, 0–1) til kjøperen.
 * Finnes kjøperen på leddet, legges andelen til; ellers opprettes kjøperen som ny aktør med åpne
 * lenker. Andre aktører og resten er uendret. Selgerens strømmer skaleres ned i samme forhold.
 * Overføres hele andelen, går selgeren ut (som `exit` med `til`). Typisk tiltak: salg av butikker.
 */
export function salg(
  kjede: Kjede,
  ledd: string | number,
  selger: string,
  kjoper: string | { id: string; navn?: string; konsern?: string },
  andel: number,
  sprak?: Sprak,
): Kjede {
  const v = tx(sprak);
  const k = klon(kjede);
  const t = leddIndeks(k, ledd, sprak);
  const L = k.ledd[t]!;
  const s = aktor(k, t, selger, sprak);
  const kj = typeof kjoper === 'string' ? { id: kjoper } : kjoper;
  if (kj.id === selger) throw new Scenariofeil(v('Selger og kjøper må være ulike aktører.', 'Seller and buyer must be different actors.'));
  if (!(andel > 0) || andel > s.andel + 1e-12)
    throw new Scenariofeil(
      v(
        `Andelen som selges, må være over 0 og høyst selgerens andel (${s.andel}).`,
        `The share sold must be above 0 and at most the seller’s share (${s.andel}).`,
      ),
    );
  let b = L.aktorer.find((x) => x.id === kj.id);
  if (!b) {
    b = { id: kj.id, navn: (typeof kjoper === 'string' ? undefined : kjoper.navn) ?? kj.id, andel: 0, ...(kj.konsern ? { konsern: kj.konsern } : {}) };
    L.aktorer.push(b);
    if (L.antallTak !== undefined) L.antallTak += 1;
  }
  const igjen = s.andel - andel;
  const faktor = s.andel > 0 ? Math.max(0, igjen) / s.andel : 0;
  b.andel += andel;
  s.andel = Math.max(0, igjen);
  if (s.anslatt) b.anslatt = true;
  const skaler = (p: Leddpar | undefined, side: 'fra' | 'til'): void => {
    if (!p?.strommer) return;
    p.strommer = p.strommer.map((x) => (x[side] === selger ? { ...x, volum: x.volum * faktor } : x));
  };
  skaler(k.leddpar[t], 'fra');
  skaler(k.leddpar[t - 1], 'til');
  if (s.andel <= 1e-12) {
    L.aktorer = L.aktorer.filter((x) => x.id !== selger);
    if (L.antallTak !== undefined) L.antallTak = Math.max(L.aktorer.length, L.antallTak - 1);
    const fjern = (p: Leddpar | undefined, side: 'fra' | 'til'): void => {
      if (!p) return;
      p.tilgang = p.tilgang.filter((l) => l[side] !== selger);
      if (p.strommer) p.strommer = p.strommer.filter((x) => x[side] !== selger);
    };
    fjern(k.leddpar[t], 'fra');
    fjern(k.leddpar[t - 1], 'til');
  }
  const steg: Scenariosteg = { type: 'salg', ledd: L.id, selger, kjoper: kj.id, andel };
  if (typeof kjoper !== 'string' && kjoper.navn) steg.navn = kjoper.navn;
  return leggSteg(k, steg);
}

/**
 * Oppsplitting: aktøren på leddet deles i uavhengige enheter med andelene i `nye` (summen må være
 * aktørens andel). En ny enhet kan beholde aktørens id. Enhetene får ikke konsern med mindre det
 * oppgis, så de er uavhengige av hverandre.
 *
 * - `tilgang: 'arv'` (standard): hver ny enhet får aktørens lenker på begge naboleddpar.
 *   `'apen'`: de nye enhetene får bare åpne lenker.
 * - `t` (vertikal oppsplitting over leddpar t, som må grense til leddet): lenker med type
 *   'eierbinding' mellom de nye enhetene og motsiden fjernes (blir åpne). Har det tidligere
 *   konsernet etterpå ikke lenger aktører på begge sider av leddparet, fjernes også de andre
 *   eierbindingene konsernet hadde der (stengte lenker til rivaler som bare fulgte av eierskapet).
 *
 * Strømmene til aktøren fordeles på de nye etter andel.
 */
export function oppsplitting(
  kjede: Kjede,
  ledd: string | number,
  aktorId: string,
  nye: { id: string; navn: string; andel: number; konsern?: string }[],
  valg: { t?: number; tilgang?: 'arv' | 'apen' } = {},
  sprak?: Sprak,
): Kjede {
  const v = tx(sprak);
  const k = klon(kjede);
  const ti = leddIndeks(k, ledd, sprak);
  const L = k.ledd[ti]!;
  const a = aktor(k, ti, aktorId, sprak);
  if (nye.length === 0) throw new Scenariofeil(v('Oppsplittingen må ha minst én ny enhet.', 'The breakup must have at least one new unit.'));
  if (nye.length === 1 && valg.t === undefined)
    throw new Scenariofeil(v('Én ny enhet uten leddpar t endrer ingenting.', 'One new unit without a stage pair t changes nothing.'));
  if (valg.t !== undefined && valg.t !== ti && valg.t !== ti - 1)
    throw new Scenariofeil(v(`Leddpar ${valg.t} grenser ikke til ${L.navn}.`, `Stage pair ${valg.t} does not border ${L.navn}.`));
  const sum = nye.reduce((s, x) => s + x.andel, 0);
  if (nye.some((x) => !(x.andel > 0)) || Math.abs(sum - a.andel) > 1e-6)
    throw new Scenariofeil(
      v(
        `Andelene til de nye enhetene (${sum.toFixed(4)}) må være positive og summere til aktørens andel (${a.andel}).`,
        `The shares of the new units (${sum.toFixed(4)}) must be positive and sum to the actor’s share (${a.andel}).`,
      ),
    );
  const ider = new Set(nye.map((x) => x.id));
  if (ider.size !== nye.length) throw new Scenariofeil(v('De nye enhetene må ha ulike id-er.', 'The new units must have distinct ids.'));
  for (const x of nye)
    if (x.id !== aktorId && L.aktorer.some((b) => b.id === x.id))
      throw new Scenariofeil(v(`Id-en ${x.id} er allerede i bruk på ${L.navn}.`, `The id ${x.id} is already in use at ${L.navn}.`));

  const tidligere = a.konsern;
  const enheter: Aktor[] = nye.map((x) => {
    const e: Aktor = { ...a, id: x.id, navn: x.navn, andel: x.andel };
    delete e.konsern;
    delete e.orgnr;
    if (x.konsern) e.konsern = x.konsern;
    return e;
  });
  const plass = L.aktorer.findIndex((x) => x.id === aktorId);
  L.aktorer.splice(plass, 1, ...enheter);
  if (L.antallTak !== undefined) L.antallTak += nye.length - 1;

  const tilgang = valg.tilgang ?? 'arv';
  const fordel = (p: Leddpar | undefined, side: 'fra' | 'til'): void => {
    if (!p) return;
    const egne = p.tilgang.filter((l) => l[side] === aktorId);
    p.tilgang = p.tilgang.filter((l) => l[side] !== aktorId);
    if (tilgang === 'arv') for (const e of enheter) for (const l of egne) p.tilgang.push({ ...l, [side]: e.id });
    if (p.strommer) {
      const egneS = p.strommer.filter((x) => x[side] === aktorId);
      p.strommer = p.strommer.filter((x) => x[side] !== aktorId);
      for (const e of enheter) for (const x of egneS) p.strommer.push({ ...x, [side]: e.id, volum: (x.volum * e.andel) / a.andel });
    }
  };
  fordel(k.leddpar[ti], 'fra');
  fordel(k.leddpar[ti - 1], 'til');

  if (valg.t !== undefined) {
    const p = par(k, valg.t, sprak);
    const side: 'fra' | 'til' = valg.t === ti ? 'fra' : 'til';
    const nyeSett = new Set(enheter.map((e) => e.id));
    p.tilgang = p.tilgang.filter((l) => !(nyeSett.has(l[side]) && l.type === 'eierbinding'));
    if (tidligere) {
      const opp = k.ledd[valg.t]!.aktorer.filter((x) => x.konsern === tidligere).map((x) => x.id);
      const ned = k.ledd[valg.t + 1]!.aktorer.filter((x) => x.konsern === tidligere).map((x) => x.id);
      if (opp.length === 0 || ned.length === 0) {
        const medlem = new Set([...opp, ...ned]);
        p.tilgang = p.tilgang.filter((l) => !(l.type === 'eierbinding' && (medlem.has(l.fra) || medlem.has(l.til))));
      }
    }
  }
  const steg: Scenariosteg = {
    type: 'oppsplitting',
    ledd: L.id,
    aktor: aktorId,
    nye: nye.map((x) => ({ id: x.id, navn: x.navn, andel: x.andel })),
  };
  if (valg.t !== undefined) steg.t = valg.t;
  if (valg.tilgang) steg.tilgang = valg.tilgang;
  return leggSteg(k, steg);
}

/**
 * Legger ett lagret scenariosteg (`Kjede.scenario`, `Sak.scenarier[].steg`) på kjeden med
 * scenariofunksjonen for steget. Kaster Scenariofeil ved ugyldige steg.
 */
export function utforSteg(kjede: Kjede, s: Scenariosteg, sprak?: Sprak): Kjede {
  switch (s.type) {
    case 'horisontal_fusjon':
      return horisontalFusjon(kjede, s.ledd, s.aktorer, { id: s.ny }, sprak);
    case 'vertikal_integrasjon':
      return vertikalIntegrasjon(kjede, s.t, s.oppstrom, s.nedstrom, { lukking: s.lukking, konsern: s.konsern }, sprak);
    case 'eksklusivavtale':
      return eksklusivavtale(kjede, s.t, { selgere: s.selgere, kjopere: s.kjopere, krav: s.krav }, sprak);
    case 'leveringsnekt':
      return leveringsnekt(kjede, s.t, s.selger, s.kjopere, sprak);
    case 'nyetablering':
      return nyetablering(kjede, s.ledd, { id: s.aktor, navn: s.aktor, andel: s.andel }, sprak);
    case 'exit':
      return exit(kjede, s.ledd, s.aktor, s.til ? { til: s.til } : {}, sprak);
    case 'tilgang':
      return settTilgang(kjede, s.t, s.fra, s.til, s.verdi, undefined, sprak);
    case 'salg':
      return salg(kjede, s.ledd, s.selger, s.navn ? { id: s.kjoper, navn: s.navn } : s.kjoper, s.andel, sprak);
    case 'oppsplitting':
      return oppsplitting(kjede, s.ledd, s.aktor, s.nye, { ...(s.t !== undefined ? { t: s.t } : {}), ...(s.tilgang ? { tilgang: s.tilgang } : {}) }, sprak);
  }
}

/** Legger alle stegene på kjeden i rekkefølge. */
export function utforScenario(kjede: Kjede, steg: Scenariosteg[], sprak?: Sprak): Kjede {
  return steg.reduce((k, s) => utforSteg(k, s, sprak), kjede);
}
