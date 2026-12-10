import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Kjede, Sak } from '../../../motor/src/modell.js';
import { kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Melding om foretakssammenslutning Lerøy Seafood Group ASA – Havfisk ASA – Norway Seafoods Group AS (offentlig versjon), Konkurransetilsynet sak 2016/0292', url: 'https://konkurransetilsynet.no/wp-content/uploads/2016/06/2016_0292-1-OFF-Leroy-Leroy-Seafood-Group-ASA-Havfisk-ASA-Norway-Seafoods-Group-AS.pdf', dato: '2016-06-30', tekstEn: 'Melding om foretakssammenslutning Lerøy Seafood Group ASA – Havfisk ASA – Norway Seafoods Group AS (public version), Konkurransetilsynet (Norwegian Competition Authority) case 2016/0292' },
  K2: { tekst: 'Aker ASA, børsmelding «Lerøy Acquisition of Havfisk and Norway Seafoods approved by competition authorities» (Cision)', url: 'https://news.cision.com/aker-asa/r/aker-asa--leroy-acquisition-of-havfisk-and-norway-seafoods-approved-by-competition-authorities,c3012345', dato: '2016-08-26', tekstEn: 'Aker ASA, stock exchange announcement “Lerøy Acquisition of Havfisk and Norway Seafoods approved by competition authorities” (Cision)' },
  K3: { tekst: 'Fiskeridirektoratet, åpne data: fangstdata (seddel) koblet med fartøydata, bearbeidet i Kindex-katalogen «torsk»', url: 'https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/apne-data-fangstdata-seddel-koblet-med-fartoydata', dato: '2015', tekstEn: 'Fiskeridirektoratet (Directorate of Fisheries), open data: catch data (landing notes) linked with vessel data, processed in the Kindex catalogue chain “torsk” (cod)' },
  K4: { tekst: 'Nærings- og fiskeridepartementet, «Nytt utvalg skal vurdere leveringspliktene for torsketrålere»', url: 'https://www.regjeringen.no/no/aktuelt/nytt-utvalg-skal-vurdere-leveringspliktene-for-torsketralere/id3116822/', dato: '2025-08-25', tekstEn: 'Nærings- og fiskeridepartementet (Ministry of Trade, Industry and Fisheries), “Nytt utvalg skal vurdere leveringspliktene for torsketrålere”' },
});

// Markedet før: katalogkjeden for torsk 2015 (web/public/katalog/torsk/2015.json).
const rot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const kat = JSON.parse(readFileSync(join(rot, 'web', 'public', 'katalog', 'torsk', '2015.json'), 'utf8')) as Kjede;
const kjede: Kjede = {
  id: 'torsk-2015',
  navn: 'Torsk 2015: fartøy → kjøper (katalogkjeden)',
  navnEn: 'Cod 2015: vessel → buyer (the catalogue chain)',
  beskrivelse: kat.beskrivelse ?? 'Førstehåndsomsetning av torsk 2015.',
  beskrivelseEn: kat.beskrivelseEn ?? 'First-hand sales of cod 2015.',
  aar: 2015,
  // Saken gjelder fartøy → kjøper; katalogens anslåtte eksportledd (fra #7) er ikke med.
  ledd: kat.ledd.slice(0, 2).map((l) => {
    const { parameter: _p, utenforandel: _u, ...resten } = l;
    void _p;
    void _u;
    return {
      ...resten,
      // Kjøperleddet er et innkjøpsmarked; Kindex simulerer ikke kjøpermakt.
      konkurranseform: 'ukjent' as const,
      kilde: ref(K.K3),
      // Kilden står på leddet (rundvekt torsk 2015, andel av samlet landet volum), ikke på hver av de om lag 320 aktørene.
      aktorer: l.aktorer.map(({ kilde: _k, ...a }) => (void _k, a)),
    };
  }),
  leddpar: kat.leddpar.filter((p) => p.t === 0).map((p) => ({ ...p, tilgang: p.tilgang.map((t) => ({ ...t, kilde: ref(K.K1, to('Eierbinding uten lukking: fartøyene leverer også til andre kjøpere (se strømmene).', 'Ownership tie without closure: the vessels also deliver to other buyers (see the flows).')) })) })),
  antakelser: kat.antakelser ?? [],
  antakelserEn: kat.antakelserEn ?? [],
};

const gadus = ['fartoy-2013063493', 'fartoy-2013062152', 'fartoy-2014064512'];

export const sak: Sak = {
  id: 'leroy-havfisk-2016',
  tittel: to('Lerøy Seafood / Havfisk og Norway Seafoods', 'Lerøy Seafood / Havfisk and Norway Seafoods'),
  myndighet: 'konkurransetilsynet',
  saksnummer: '2016/0292',
  aar: 2016,
  land: 'NO',
  sakstype: 'vertikal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Fangst av hvitfisk (oppstrøms) og kjøp og primærforedling av hvitfisk (nedstrøms); partene mente markedet for primærforedling er minst EØS-vidt [K1].',
    'Whitefish catch (upstream) and purchasing and primary processing of whitefish (downstream); the parties argued primary processing is at least EEA-wide [K1].',
  ),
  sammendrag: to(
    'Lerøy Seafood Group kjøpte trålrederiet Havfisk og foredlingsselskapet Norway Seafoods i 2016. Havfisk hadde om lag 11 % av kvotefaktorene for hvitfisk, og Norway Seafoods kjøpte over 70 000 tonn råstoff fra over 600 fartøy [K1]. Kjøpet ble meldt til Konkurransetilsynet [K1], og konkurransemyndighetene godkjente det 26. august 2016 uten at det ble meldt om vilkår [K2].',
    'Lerøy Seafood Group acquired the trawler company Havfisk and the processor Norway Seafoods in 2016. Havfisk held about 11% of whitefish quota factors, and Norway Seafoods bought more than 70,000 tonnes of raw material from more than 600 vessels [K1]. The deal was notified to the Norwegian Competition Authority [K1], and the competition authorities cleared it on 26 August 2016 with no conditions reported [K2].',
  ),
  vurdering: to(
    'Partene oppga at kvoteandelen på om lag 11 % indikerte en tilsvarende markedsandel oppstrøms hvis markedet avgrenses nasjonalt, og betydelig lavere i et EØS-marked, slik at fangst av hvitfisk ikke var et vertikalt berørt marked [K1]. Havfisk leverte allerede fersk fisk til Norway Seafoods i tråd med kvotenes forpliktelser: 7 540 tonn fersk og 2 152 tonn fryst torsk i 2015 [K1]. Andelstabellene i meldingen er sladdet, og ingen HHI er oppgitt [K1].',
    'The parties stated that the quota share of about 11% indicated a similar upstream market share if the market is national, and a considerably lower one in an EEA market, so that whitefish catch was not a vertically affected market [K1]. Havfisk already supplied fresh fish to Norway Seafoods in line with the quota obligations: 7,540 tonnes fresh and 2,152 tonnes frozen cod in 2015 [K1]. The share tables in the notification are redacted, and no HHI is given [K1].',
  ),
  myndighetensTall: [
    { navn: to('Havfisk, andel av kvotefaktorer hvitfisk', 'Havfisk, share of whitefish quota factors'), verdi: 'ca. 11 %', verdiEn: 'about 11%', kilde: ref(K.K1, to('avsn. 4, 42, 67', 'paras. 4, 42, 67')) },
    { navn: to('Havfisk fangst 2015 (torsk)', 'Havfisk catch 2015 (cod)'), verdi: '58 200 t sløyd vekt (28 900 t torsk)', verdiEn: '58,200 t gutted weight (28,900 t cod)', kilde: ref(K.K1, to('avsn. 43', 'para. 43')) },
    { navn: to('Norway Seafoods, innkjøp', 'Norway Seafoods, purchases'), verdi: 'over 70 000 t rundvekt fra over 600 fartøy', verdiEn: 'over 70,000 t round weight from over 600 vessels', kilde: ref(K.K1, to('avsn. 4, 31', 'paras. 4, 31')) },
  ],
  kjede,
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt transaksjon', 'Notified transaction'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'kjoper', aktorer: ['norway-seafoods', 'leroy'], ny: 'leroy' },
        ...gadus.map((f) => ({ type: 'vertikal_integrasjon' as const, t: 0, oppstrom: f, nedstrom: 'leroy', konsern: 'Lerøy Seafood Group', lukking: 'ingen' as const })),
      ],
      beskrivelse: to(
        'Lerøy og Norway Seafoods slås sammen på kjøperleddet, og Havfisk-trålerne blir del av Lerøy uten lukking: de leverte også til andre kjøpere [K1, K3]. Bare de tre GADUS-trålerne er identifisert i katalogdataene [K3].',
        'Lerøy and Norway Seafoods merge at the buyer stage, and the Havfisk trawlers become part of Lerøy without foreclosure: they also delivered to other buyers [K1, K3]. Only the three GADUS trawlers are identified in the catalogue data [K3].',
      ),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: godkjent uten inngrep', 'The decision: cleared without intervention'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'kjoper', aktorer: ['norway-seafoods', 'leroy'], ny: 'leroy' },
        ...gadus.map((f) => ({ type: 'vertikal_integrasjon' as const, t: 0, oppstrom: f, nedstrom: 'leroy', konsern: 'Lerøy Seafood Group', lukking: 'ingen' as const })),
      ],
      beskrivelse: to('Som meldt [K2].', 'As notified [K2].'),
    },
  ],
  etterpa: {
    tekst: to(
      'Katalogkjeden for torsk viser Lerøys andel av kjøpene: 8,5 % i 2016, 10,2 % i 2017 og 9,3 % i 2021 [K3]; kjøperleddet er fortsatt lite konsentrert. Leveringspliktene for torsketrålere er en egen regulering: departementet satte i 2025 ned et utvalg fordi ordningen bidrar for lite til leveranser til kystsamfunnene [K4]. Prediksjonen om en kjøperandel rundt 9 % traff.',
      'The cod catalogue chain shows Lerøy’s share of purchases: 8.5% in 2016, 10.2% in 2017 and 9.3% in 2021 [K3]; the buyer stage remains unconcentrated. The delivery obligations for cod trawlers are a separate regulation: in 2025 the ministry appointed a committee because the scheme contributes too little to deliveries to coastal communities [K4]. The prediction of a buyer share around 9% was borne out.',
    ),
    katalogkjede: 'torsk',
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'konkurransen_holdt',
    begrunnelse: to(
      'Lerøys andel av kjøpene holdt seg rundt 9–10 % [K3], og ingen kilde peker på konkurranseproblemer. Diskusjonen om leveringsplikt [K4] gjelder fiskeripolitikk, ikke konkurranse. Ingen ex post-studie finnes.',
      'Lerøy’s share of purchases stayed around 9–10% [K3], and no source points to competition problems. The debate on delivery obligations [K4] concerns fisheries policy, not competition. There is no ex post study.',
    ),
  },
  kindex: { beslutning: 'ingen_grunn_til_inngrep', 
    prediksjon: to(
      'Kjøperleddet: ΔHHI 12 til 367, innenfor EUs trygge havner. Havfisk-trålerne (bare GADUS identifisert, 2,3 % av fartøyleddet [K3]) integreres uten lukking og er innenfor den ikke-horisontale trygge havnen. K faller 0,025 nats. Ingen grunn til inngrep; Lerøy får om lag 9 % av kjøpene.',
      'Buyer stage: ΔHHI 12 to 367, within the EU safe harbours. The Havfisk trawlers (only GADUS identified, 2.3% of the vessel stage [K3]) are integrated without foreclosure and are within the non-horizontal safe harbour. K falls by 0.025 nats. No grounds for intervention; Lerøy gets about 9% of purchases.',
    ),
    motMyndigheten: to(
      'Enig: kjøpet ble godkjent, og ingen vilkår ble meldt [K2].',
      'Agrees: the deal was cleared, and no conditions were reported [K2].',
    ),
   },
  kilder: K.alle,
  antakelser: [
    'Kjeden er katalogkjeden for torsk 2015, med kjøperleddets konkurranseform satt til ukjent (et innkjøpsmarked; Kindex simulerer ikke kjøpermakt).',
    ...kjede.antakelser!,
  ],
  antakelserEn: [
    'The chain is the catalogue chain for cod 2015, with the form of competition at the buyer stage set to unknown (a purchasing market; Kindex does not simulate buyer power).',
    ...kjede.antakelserEn!,
  ],
  datakvalitet: to(
    'Andelene er observerte volumer fra sluttsedlene [K3], ikke tall fra saken; meldingens andeler er sladdet [K1]. Bare tre av Havfisks tråler er identifisert, så Havfisks andel på fartøyleddet er undervurdert [K3].',
    'The shares are observed volumes from the landing notes [K3], not figures from the case; the notification’s shares are redacted [K1]. Only three of Havfisk’s trawlers are identified, so Havfisk’s share at the vessel stage is understated [K3].',
  ),
};
