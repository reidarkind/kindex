/**
 * Felles kjede for de to dagligvaresakene: grossist → kjedegruppe med siloer, som i katalogen
 * (web/public/katalog/dagligvare). Grossistandelene er avledet: egen kjedes andel, og Bunnpris
 * kjøper gjennom grossisten den har innkjøpssamarbeid med (Rema 1000 fra januar 2012 til og med 2016,
 * NorgesGruppen/ASKO før og etter), oppgitt med `bunnprisGrossist`.
 */
import type { Aktor, Kilde, Kjede, Tilgang, Tospraklig } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, ref, to } from '../hjelp.js';

export interface Kjedeandeler {
  ng: number;
  coop: number;
  rema: number;
  ica: number;
  bunnpris: number;
}

export type BunnprisGrossist = 'asko' | 'rema-distribusjon';

export function dagligvarekjede(
  id: string,
  aar: number,
  s: Kjedeandeler,
  andelskilde: Kilde,
  andelsmerknad: Tospraklig,
  silokilde: Kilde,
  bunnprisGrossist: BunnprisGrossist,
  bunnpriskilde: Kilde,
  markedsstorrelseMnok?: number,
): Kjede {
  const sum = s.ng + s.coop + s.rema + s.ica + s.bunnpris;
  const avledet = (m: Tospraklig, kilde: Kilde = silokilde): Kilde =>
    ref(kilde, to(`Anslag: ${m.nb} Ingen kilde oppgir grossistandeler i dagligvare.`, `Estimate: ${m.en} No source gives wholesaler shares in groceries.`));
  const egenAndel = to('grossistens andel = egen kjedes andel.', 'the wholesaler’s share = its own chain’s share.');
  const bpAsko = bunnprisGrossist === 'asko';
  const grossister: Aktor[] = [
    { id: 'asko', navn: 'ASKO', andel: s.ng + (bpAsko ? s.bunnpris : 0), konsern: 'NorgesGruppen', anslatt: true, kilde: bpAsko ? avledet(to('ASKOs andel = NorgesGruppens kjedeandel + Bunnpris, som kjøper gjennom ASKO.', 'ASKO’s share = NorgesGruppen’s chain share + Bunnpris, which buys through ASKO.'), bunnpriskilde) : avledet(egenAndel) },
    { id: 'coop-grossist', navn: 'Coop Norge Handel', andel: s.coop, konsern: 'Coop', anslatt: true, kilde: avledet(egenAndel) },
    { id: 'rema-distribusjon', navn: 'Rema Distribusjon', andel: s.rema + (bpAsko ? 0 : s.bunnpris), konsern: 'Reitan', anslatt: true, kilde: bpAsko ? avledet(egenAndel) : avledet(to('Rema Distribusjons andel = Remas kjedeandel + Bunnpris, som kjøper gjennom Rema 1000.', 'Rema Distribusjon’s share = Rema’s chain share + Bunnpris, which buys through Rema 1000.'), bunnpriskilde) },
    { id: 'ica-grossist', navn: 'ICA Norge (grossist)', navnEn: 'ICA Norge (wholesaler)', andel: s.ica, konsern: 'ICA', anslatt: true, kilde: avledet(egenAndel) },
  ];
  const kjeder: Aktor[] = [
    { id: 'ng', navn: 'NorgesGruppen', andel: s.ng, konsern: 'NorgesGruppen', kilde: ref(andelskilde, andelsmerknad) },
    { id: 'coop', navn: 'Coop', andel: s.coop, konsern: 'Coop', kilde: ref(andelskilde, andelsmerknad) },
    { id: 'rema', navn: 'Rema 1000 (Reitan)', andel: s.rema, konsern: 'Reitan', kilde: ref(andelskilde, andelsmerknad) },
    { id: 'ica', navn: 'ICA Norge', andel: s.ica, konsern: 'ICA', kilde: ref(andelskilde, andelsmerknad) },
    { id: 'bunnpris', navn: 'Bunnpris', andel: s.bunnpris, kilde: ref(andelskilde, andelsmerknad) },
  ];
  // Siloer: hver grossist leverer bare til egen kjede, og Bunnpris får varene fra grossisten den har innkjøpssamarbeid med.
  const egen: Record<string, string[]> = {
    asko: bpAsko ? ['ng', 'bunnpris'] : ['ng'],
    'coop-grossist': ['coop'],
    'rema-distribusjon': bpAsko ? ['rema'] : ['rema', 'bunnpris'],
    'ica-grossist': ['ica'],
  };
  const tilgang: Tilgang[] = [];
  for (const g of grossister)
    for (const k of kjeder) {
      const apen = egen[g.id]!.includes(k.id);
      if (!apen || k.konsern === g.konsern) tilgang.push({ fra: g.id, til: k.id, verdi: apen ? 1 : 0, type: 'eierbinding', kilde: ref(k.id === 'bunnpris' ? bunnpriskilde : silokilde) });
    }
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return {
    id,
    navn: `Dagligvare ${aar}: grossist → kjedegruppe`,
    navnEn: `Groceries ${aar}: wholesaler → chain group`,
    beskrivelse: 'Norsk dagligvarehandel på kjedegruppenivå med grossistleddet bundet i siloer, som i katalogkjeden «dagligvare».',
    beskrivelseEn: 'Norwegian grocery retail at chain-group level with the wholesale stage tied in silos, as in the catalogue chain “dagligvare” (groceries).',
    aar,
    ledd: [
      {
        id: 'grossist',
        navn: 'Grossist (innkjøp og distribusjon)',
        navnEn: 'Wholesaler (purchasing and distribution)',
        marked: 'Grossistleddet for dagligvarer til butikk, Norge',
        markedEn: 'The wholesale stage for groceries to shops, Norway',
        aktorer: grossister,
        malegrunnlag: 'omsetning',
        dekningsgrad: r(sum),
        restantakelse: 'atomistisk',
        antallTak: 10,
        konkurranseform: 'ukjent',
        kilde: ref(silokilde),
      },
      {
        id: 'kjede',
        navn: 'Kjedegruppe (detalj)',
        navnEn: 'Chain group (retail)',
        marked: 'Dagligvarehandel i butikk, Norge, kjedegruppenivå',
        markedEn: 'Grocery retail in shops, Norway, chain-group level',
        aktorer: kjeder,
        malegrunnlag: 'omsetning',
        dekningsgrad: r(sum),
        restantakelse: 'atomistisk',
        antallTak: 10,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        ...(markedsstorrelseMnok ? { markedsstorrelseMnok } : {}),
        kilde: ref(andelskilde),
      },
    ],
    leddpar: [{ t: 0, tilgang }],
    antakelser: [
      'Andelene er omsetningsandeler på kjedegruppenivå, ikke volum.',
      `Grossistleddet er avledet, ikke målt: hver kjedegruppe eier sin grossist, og grossistens andel settes lik egen kjedes andel. Bunnpris har ingen egen grossist og kjøper gjennom ${bpAsko ? 'ASKO (NorgesGruppen)' : 'Rema 1000'}.`,
      'Den uobserverte resten (under 0,5 %) har tak på 10 aktører totalt, slik at entropimålene får et punktanslag.',
      'Konkurranseformen på grossistleddet er ukjent (et innkjøpsledd); der simuleres ingenting.',
      'Logit med ε 2–4 (sentralt 2,5) og utenforandel 2–30 % (sentralt 10 %) på kjedeleddet, som i katalogen og Coop/ICA-casen.',
    ],
    antakelserEn: [
      'The shares are revenue shares at chain-group level, not volume.',
      `The wholesale stage is derived, not measured: each chain group owns its wholesaler, and the wholesaler’s share is set equal to its own chain’s share. Bunnpris has no wholesaler of its own and buys through ${bpAsko ? 'ASKO (NorgesGruppen)' : 'Rema 1000'}.`,
      'The unobserved residual (under 0.5%) is capped at 10 firms in total, so that the entropy measures get a point estimate.',
      'The form of competition at the wholesale stage is unknown (a purchasing stage); nothing is simulated there.',
      'Logit with ε 2–4 (central 2.5) and outside share 2–30% (central 10%) at the chain stage, as in the catalogue and the Coop/ICA case.',
    ],
  };
}
