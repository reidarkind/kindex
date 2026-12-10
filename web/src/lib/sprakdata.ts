/**
 * Datatekstene i katalogen og sakene på valgt språk. Hvert tekstfelt er norsk og kan ha en engelsk
 * utgave i et parallelt felt med endelsen «En» (motor/src/modell.ts). `tekst` velger engelsk når den
 * finnes og faller ellers tilbake på norsk, så egne markeder med bare ett språk virker som før.
 *
 * Funksjonene `...PaSprak` gir en kopi der de norske feltene er byttet ut med teksten på valgt språk.
 * Sidene bruker kopien til visning og analyse (motoren leser aldri tekstene, den sender dem bare
 * videre som navn); det som lagres eller lastes ned, er originalen.
 */
import type { Aktor, Katalogkjede, Kilde, Kjede, Ledd, Sak, Scenariosteg } from '@kindex/motor/modell';

export type Datasprak = 'nb' | 'en';

/** Teksten på valgt språk: engelsk når den finnes, ellers norsk. */
export function tekst(nb: string, en: string | undefined, sprak: Datasprak): string;
export function tekst(nb: string | undefined, en: string | undefined, sprak: Datasprak): string | undefined;
export function tekst(nb: string | undefined, en: string | undefined, sprak: Datasprak): string | undefined {
  return sprak === 'en' && en ? en : nb;
}

/** Sann når teksten vises på norsk i engelsk visning (den engelske mangler). */
export const bareNorsk = (nb: string | undefined, en: string | undefined, sprak: Datasprak): boolean => sprak === 'en' && !!nb && !en;

/** Listen på valgt språk; den engelske brukes bare når den er like lang som den norske. */
export function liste(nb: string[] | undefined, en: string[] | undefined, sprak: Datasprak): string[] | undefined {
  return sprak === 'en' && nb && en && en.length === nb.length ? en.map((x, i) => x || nb[i]!) : nb;
}

export function kildePaSprak(k: Kilde, sprak: Datasprak): Kilde;
export function kildePaSprak(k: Kilde | undefined, sprak: Datasprak): Kilde | undefined;
export function kildePaSprak(k: Kilde | undefined, sprak: Datasprak): Kilde | undefined {
  if (!k || sprak !== 'en') return k;
  return { ...k, tekst: tekst(k.tekst, k.tekstEn, sprak), ...(k.merknad ? { merknad: tekst(k.merknad, k.merknadEn, sprak) } : {}) };
}

const aktorPaSprak = (a: Aktor, sprak: Datasprak): Aktor => ({ ...a, navn: tekst(a.navn, a.navnEn, sprak), ...(a.kilde ? { kilde: kildePaSprak(a.kilde, sprak) } : {}) });

function leddPaSprak(l: Ledd, sprak: Datasprak): Ledd {
  return {
    ...l,
    navn: tekst(l.navn, l.navnEn, sprak),
    ...(l.marked ? { marked: tekst(l.marked, l.markedEn, sprak) } : {}),
    aktorer: l.aktorer.map((a) => aktorPaSprak(a, sprak)),
    ...(l.kilde ? { kilde: kildePaSprak(l.kilde, sprak) } : {}),
  };
}

/** Kjeden med tekstene på valgt språk. På norsk returneres samme objekt. */
export function kjedePaSprak(k: Kjede, sprak: Datasprak): Kjede {
  if (sprak !== 'en') return k;
  const antakelser = liste(k.antakelser, k.antakelserEn, sprak);
  return {
    ...k,
    navn: tekst(k.navn, k.navnEn, sprak),
    ...(k.beskrivelse ? { beskrivelse: tekst(k.beskrivelse, k.beskrivelseEn, sprak) } : {}),
    ...(antakelser ? { antakelser } : {}),
    ledd: k.ledd.map((l) => leddPaSprak(l, sprak)),
    leddpar: k.leddpar.map((p) => ({ ...p, tilgang: p.tilgang.map((t) => (t.kilde ? { ...t, kilde: kildePaSprak(t.kilde, sprak) } : t)) })),
    ...(k.kilder ? { kilder: k.kilder.map((x) => kildePaSprak(x, sprak)) } : {}),
  };
}

function stegPaSprak(s: Scenariosteg, sprak: Datasprak): Scenariosteg {
  return s.type === 'oppsplitting' ? { ...s, nye: s.nye.map((n) => ({ ...n, navn: tekst(n.navn, n.navnEn, sprak) })) } : s;
}

/**
 * Saken med datatekstene på valgt språk: kjeden, kildene, antakelsene, myndighetens tall og navnene på
 * nye enheter i scenariene. De tospråklige feltene (Tospraklig) beholdes; de velges ved visning.
 */
export function sakPaSprak(s: Sak, sprak: Datasprak): Sak {
  if (sprak !== 'en') return s;
  const antakelser = liste(s.antakelser, s.antakelserEn, sprak);
  return {
    ...s,
    kjede: kjedePaSprak(s.kjede, sprak),
    kilder: s.kilder.map((k) => kildePaSprak(k, sprak)),
    ...(antakelser ? { antakelser } : {}),
    ...(s.myndighetensTall
      ? { myndighetensTall: s.myndighetensTall.map((m) => ({ ...m, verdi: tekst(m.verdi, m.verdiEn, sprak), ...(m.kilde ? { kilde: kildePaSprak(m.kilde, sprak) } : {}) })) }
      : {}),
    scenarier: s.scenarier.map((sc) => ({ ...sc, steg: sc.steg.map((st) => stegPaSprak(st, sprak)) })),
    ...(s.etterpa ? { etterpa: { ...s.etterpa, ...(s.etterpa.kilder ? { kilder: s.etterpa.kilder.map((k) => kildePaSprak(k, sprak)) } : {}) } } : {}),
  };
}

/** Katalogoppføringen med navn, beskrivelse og hendelser på valgt språk. */
export function katalogkjedePaSprak(k: Katalogkjede, sprak: Datasprak): Katalogkjede {
  if (sprak !== 'en') return k;
  return {
    ...k,
    navn: tekst(k.navn, k.navnEn, sprak),
    beskrivelse: tekst(k.beskrivelse, k.beskrivelseEn, sprak),
    ...(k.hendelser ? { hendelser: k.hendelser.map((h) => ({ ...h, tekst: tekst(h.tekst, h.tekstEn, sprak), ...(h.kilde ? { kilde: kildePaSprak(h.kilde, sprak) } : {}) })) } : {}),
  };
}

/**
 * Tekstfeltene som mangler engelsk utgave, som stier. Brukes av testene for katalogen og sakene.
 * Aktørnavn er ikke med: de er egennavn, og bare beskrivende navn har `navnEn`.
 */
export function manglerEngelsk(data: Kjede | Sak | { kjeder: Katalogkjede[] }): string[] {
  const ut: string[] = [];
  const kilde = (k: Kilde | undefined, sti: string) => {
    if (!k) return;
    if (k.tekst && !k.tekstEn) ut.push(`${sti}.tekstEn`);
    if (k.merknad && !k.merknadEn) ut.push(`${sti}.merknadEn`);
  };
  const kjede = (k: Kjede, sti: string) => {
    if (!k.navnEn) ut.push(`${sti}navnEn`);
    if (k.beskrivelse && !k.beskrivelseEn) ut.push(`${sti}beskrivelseEn`);
    if (k.antakelser?.length && k.antakelserEn?.length !== k.antakelser.length) ut.push(`${sti}antakelserEn`);
    k.kilder?.forEach((x, i) => kilde(x, `${sti}kilder[${i}]`));
    k.ledd.forEach((l, t) => {
      if (!l.navnEn) ut.push(`${sti}ledd[${t}].navnEn`);
      if (l.marked && !l.markedEn) ut.push(`${sti}ledd[${t}].markedEn`);
      kilde(l.kilde, `${sti}ledd[${t}].kilde`);
      l.aktorer.forEach((a) => kilde(a.kilde, `${sti}ledd[${t}].${a.id}.kilde`));
    });
    k.leddpar.forEach((p) => p.tilgang.forEach((g) => kilde(g.kilde, `${sti}leddpar[${p.t}].${g.fra}→${g.til}.kilde`)));
  };
  if ('kjeder' in data) {
    for (const k of data.kjeder) {
      if (!k.navnEn) ut.push(`${k.id}.navnEn`);
      if (!k.beskrivelseEn) ut.push(`${k.id}.beskrivelseEn`);
      k.hendelser?.forEach((h, i) => {
        if (!h.tekstEn) ut.push(`${k.id}.hendelser[${i}].tekstEn`);
        kilde(h.kilde, `${k.id}.hendelser[${i}].kilde`);
      });
    }
  } else if ('kjede' in data) {
    const s = data;
    kjede(s.kjede, 'kjede.');
    if (s.antakelser?.length && s.antakelserEn?.length !== s.antakelser.length) ut.push('antakelserEn');
    s.kilder.forEach((x, i) => kilde(x, `kilder[${i}]`));
    s.etterpa?.kilder?.forEach((x, i) => kilde(x, `etterpa.kilder[${i}]`));
    s.myndighetensTall?.forEach((m, i) => {
      if (!m.verdiEn) ut.push(`myndighetensTall[${i}].verdiEn`);
      kilde(m.kilde, `myndighetensTall[${i}].kilde`);
    });
    for (const sc of s.scenarier) for (const st of sc.steg) if (st.type === 'oppsplitting') st.nye.forEach((n) => !n.navnEn && ut.push(`scenarier.${sc.id}.nye.${n.id}.navnEn`));
  } else {
    kjede(data, '');
  }
  return ut;
}

/** Fjerner de engelske parallellfeltene (navnEn, tekstEn, …) fra en kopi av objektet. */
function utenEngelsk<T>(x: T): T {
  if (Array.isArray(x)) return x.map(utenEngelsk) as T;
  if (x && typeof x === 'object') {
    return Object.fromEntries(Object.entries(x).filter(([k]) => !/^[a-z]\w*En$/.test(k)).map(([k, v]) => [k, utenEngelsk(v)])) as T;
  }
  return x;
}

/**
 * Kjeden slik den kopieres til «Mine markeder»: tekstene på språket leseren så, uten de parallelle
 * engelske feltene. Kopien er på ett språk, så det som redigeres, er det som vises.
 */
export function kjedeTilKopi(k: Kjede, sprak: Datasprak): Kjede {
  return utenEngelsk(kjedePaSprak(structuredClone(k), sprak));
}
