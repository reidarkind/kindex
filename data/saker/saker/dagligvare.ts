/**
 * Felles kjede for de to dagligvaresakene: grossist → kjedegruppe med siloer, som i katalogen
 * (web/public/katalog/dagligvare). Grossistandelene er avledet: egen kjedes andel, og Bunnpris
 * kjøper gjennom grossisten den har innkjøpssamarbeid med (Rema 1000 fra januar 2012 til og med 2016,
 * NorgesGruppen/ASKO før og etter), oppgitt med `bunnprisGrossist`.
 */
import type { Aktor, Kilde, Kjede, Tilgang } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, ref } from '../hjelp.js';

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
  andelsmerknad: string,
  silokilde: Kilde,
  bunnprisGrossist: BunnprisGrossist,
  bunnpriskilde: Kilde,
  markedsstorrelseMnok?: number,
): Kjede {
  const sum = s.ng + s.coop + s.rema + s.ica + s.bunnpris;
  const avledet = (merknad: string, kilde: Kilde = silokilde): Kilde => ref(kilde, `Anslag: ${merknad} Ingen kilde oppgir grossistandeler i dagligvare.`);
  const bpAsko = bunnprisGrossist === 'asko';
  const grossister: Aktor[] = [
    { id: 'asko', navn: 'ASKO', andel: s.ng + (bpAsko ? s.bunnpris : 0), konsern: 'NorgesGruppen', anslatt: true, kilde: bpAsko ? avledet('ASKOs andel = NorgesGruppens kjedeandel + Bunnpris, som kjøper gjennom ASKO.', bunnpriskilde) : avledet('grossistens andel = egen kjedes andel.') },
    { id: 'coop-grossist', navn: 'Coop Norge Handel', andel: s.coop, konsern: 'Coop', anslatt: true, kilde: avledet('grossistens andel = egen kjedes andel.') },
    { id: 'rema-distribusjon', navn: 'Rema Distribusjon', andel: s.rema + (bpAsko ? 0 : s.bunnpris), konsern: 'Reitan', anslatt: true, kilde: bpAsko ? avledet('grossistens andel = egen kjedes andel.') : avledet('Rema Distribusjons andel = Remas kjedeandel + Bunnpris, som kjøper gjennom Rema 1000.', bunnpriskilde) },
    { id: 'ica-grossist', navn: 'ICA Norge (grossist)', andel: s.ica, konsern: 'ICA', anslatt: true, kilde: avledet('grossistens andel = egen kjedes andel.') },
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
    beskrivelse: 'Norsk dagligvarehandel på kjedegruppenivå med grossistleddet bundet i siloer, som i katalogkjeden «dagligvare».',
    aar,
    ledd: [
      {
        id: 'grossist',
        navn: 'Grossist (innkjøp og distribusjon)',
        marked: 'Grossistleddet for dagligvarer til butikk, Norge',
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
        marked: 'Dagligvarehandel i butikk, Norge, kjedegruppenivå',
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
  };
}
