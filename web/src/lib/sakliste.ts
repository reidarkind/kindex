/**
 * Sakslisten slik leseren ser den: filter, søk og sortering leses fra adressen (?myndighet=…&sok=…
 * &sorter=…). Sakslisten og forrige/neste-lenkene på sakssiden bruker samme funksjon, så
 * rekkefølgen er den samme begge steder.
 */
import type { Sakskatalog } from '@kindex/motor/modell';
import type { Ordbok } from '../i18n/nb';

export type Oppforing = Sakskatalog['saker'][number];
export const FILTRE = ['myndighet', 'land', 'utfall', 'sakstype', 'utvikling', 'myndighetenIEttertid', 'kindexIEttertid'] as const;
export type Filter = (typeof FILTRE)[number];
export const SORTERINGER = ['nyest', 'eldst', 'myndighet', 'land'] as const;
export type Sortering = (typeof SORTERINGER)[number];

export const sortering = (sp: URLSearchParams): Sortering => SORTERINGER.find((s) => s === sp.get('sorter')) ?? 'nyest';

export const saktittel = (s: Oppforing, sprak: string): string => (sprak === 'en' ? (s.tittel.en ?? s.tittel.nb) : s.tittel.nb);

/** Teksten søket leter i: tittel (begge språk), myndighet, land, sakstype, marked og år. */
export function soketekst(s: Oppforing, o: Ordbok): string {
  return [s.tittel.nb, s.tittel.en, o.saker.myndighet[s.myndighet] ?? s.myndighet, o.saker.land[s.land] ?? s.land, s.land, o.saker.sakstype[s.sakstype], s.kjede?.navn, s.kjede?.navnEn, s.katalogkjede, String(s.aar)]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/** Sakene som passer filteret og søket i `sp`, sortert etter `sp`. Alle søkeordene må finnes. */
export function synligeSaker(alle: Oppforing[], sp: URLSearchParams, o: Ordbok): Oppforing[] {
  const ord = (sp.get('sok') ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const synlige = alle.filter((s) => FILTRE.every((f) => !sp.get(f) || s[f] === sp.get(f)) && (!ord.length || ord.every((q) => soketekst(s, o).includes(q))));
  const tittel = (s: Oppforing) => saktittel(s, o.sprak);
  const nyest = (a: Oppforing, b: Oppforing) => b.aar - a.aar || tittel(a).localeCompare(tittel(b), o.locale);
  const navn = (felt: 'myndighet' | 'land') => (s: Oppforing) => o.saker[felt][s[felt]] ?? s[felt];
  const etterNavn = (felt: 'myndighet' | 'land') => (a: Oppforing, b: Oppforing) => navn(felt)(a).localeCompare(navn(felt)(b), o.locale) || nyest(a, b);
  const valgt = sortering(sp);
  return [...synlige].sort(valgt === 'eldst' ? (a, b) => -nyest(a, b) : valgt === 'myndighet' || valgt === 'land' ? etterNavn(valgt) : nyest);
}
