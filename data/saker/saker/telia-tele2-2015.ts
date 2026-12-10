import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2015-1 TeliaSonera AB – Tele2 Norge AS og Network Norway AS (offentlig versjon), 5. februar 2015', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2015-1 TeliaSonera AB – Tele2 Norge AS og Network Norway AS (public version), 5 February 2015', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/2014-0289-355-vedtak-v2015-1-offentlig-versjon.pdf', dato: '2015-02-05' },
  K2: { tekst: 'Andersen m.fl. (Universitetet i Bergen), «Ex-post evaluering av Telia sitt oppkjøp av Tele2», praksisrapport ECON381 initiert av Konkurransetilsynet, 26. november 2018', tekstEn: 'Andersen et al. (University of Bergen), “Ex-post evaluering av Telia sitt oppkjøp av Tele2”, practice report ECON381 commissioned by Konkurransetilsynet (Norwegian Competition Authority), 26 November 2018', url: 'https://konkurransetilsynet.no/wp-content/uploads/2024/12/2018_0231-2-Ex-post-evaluering-av-Telia-sitt-oppkjop-av-Tele2-940420_2_1.pdf', dato: '2018-11-26' },
  K3: { tekst: 'Nkom, Ekomstatistikken 2025 – halvår, figur 7 (mobilabonnement, privat og bedrift), 12. november 2025', tekstEn: 'Nkom (Norwegian Communications Authority), Ekomstatistikken 2025 – halvår, figure 7 (mobile subscriptions, private and business), 12 November 2025', url: 'https://nkom.no/statistikk/statiske-rapporter-og-analyser/_/attachment/inline/5fa4c8ff-8ad8-4e34-b60b-52e0f27a4a6e:bd9d0a83cdb9e57fdb24c4c4b396f06ed44c20d0/Ekomstatistikken_halv%C3%A5r_2025.pdf', dato: '2025-11-12' },
});

const m = to(
  'V2015-1 tabell 1 (avsn. 285–286): omsetningsandeler 2013 i sluttbrukermarkedet for mobil, inkl. tale, mobilt bredbånd og M2M (Nkom).',
  'V2015-1 table 1 (paras. 285–286): revenue shares 2013 in the retail mobile market, incl. voice, mobile broadband and M2M (Nkom).',
);

export const sak: Sak = {
  id: 'telia-tele2-2015',
  tittel: to('TeliaSonera / Tele2 Norge', 'TeliaSonera / Tele2 Norway'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2015-1',
  aar: 2015,
  dato: '2015-02-05',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to(
    'Sluttbrukermarkedet for mobilkommunikasjon og grossistmarkedet for tilgang og samtaleoriginering i mobilnett, begge nasjonale [K1].',
    'The retail market for mobile communication and the wholesale market for access and call origination on mobile networks, both national [K1].',
  ),
  sammendrag: to(
    'TeliaSonera kjøpte Tele2 Norge og Network Norway, den tredje nettoperatøren. Konkurransetilsynet godkjente kjøpet 5. februar 2015 med tiltak som skulle gjøre ICE til ny tredje nettoperatør: salg av basestasjoner og Network Norways kundebase til ICE, nasjonal gjesting og tjenesteleverandøravtaler [K1].',
    'TeliaSonera acquired Tele2 Norway and Network Norway, the third network operator. The Norwegian Competition Authority cleared the deal on 5 February 2015 with remedies meant to make ICE the new third network operator: sale of base stations and of Network Norway’s customer base to ICE, national roaming and service-provider agreements [K1].',
  ),
  vurdering: to(
    'Tilsynet regnet HHI i sluttbrukermarkedet (omsetning) fra 3 460 til 4 060 med oppkjøpet, en økning på 600; i privatsegmentet fra 3 373 til 4 699 [K1]. Diversjonen var 34 % fra TeliaSonera til Tele2 og 30 % motsatt vei, og tilsynet anslo prisøkninger på [10–20] % for begge partene uten tiltak [K1]. Tiltakene ble innrettet mot å etablere ICE som tredje nettoperatør [K1].',
    'The authority computed the retail HHI (revenue) rising from 3,460 to 4,060 with the acquisition, an increase of 600; in the private segment from 3,373 to 4,699 [K1]. Diversion was 34% from TeliaSonera to Tele2 and 30% the other way, and the authority estimated price increases of [10–20]% for both parties without remedies [K1]. The remedies were designed to establish ICE as the third network operator [K1].',
  ),
  myndighetensTall: [
    { navn: to('HHI sluttbruker før → etter (omsetning)', 'Retail HHI before → after (revenue)'), verdi: '3 460 → 4 060 (Δ 600)', verdiEn: '3,460 → 4,060 (Δ 600)', kilde: ref(K.K1, to('avsn. 360', 'para. 360')) },
    { navn: to('HHI privatsegmentet før → etter', 'Private-segment HHI before → after'), verdi: '3 373 → 4 699 (Δ 1 326)', verdiEn: '3,373 → 4,699 (Δ 1,326)', kilde: ref(K.K1, to('avsn. 363', 'para. 363')) },
    { navn: to('Andeler 2013, omsetning (Telenor / TeliaSonera / Tele2 / andre)', 'Shares 2013, revenue (Telenor / TeliaSonera / Tele2 / others)'), verdi: '51,7 / 21,8 / 17,0 / 9,5 %', verdiEn: '51.7 / 21.8 / 17.0 / 9.5%', kilde: ref(K.K1, to('tabell 1, avsn. 285–286', 'table 1, paras. 285–286')) },
    { navn: to('Anslått prisøkning uten tiltak', 'Estimated price increase without remedies'), verdi: '[10–20] % for begge partene', verdiEn: '[10–20]% for both parties', kilde: ref(K.K1, to('tabell 10, avsn. 395', 'table 10, para. 395')) },
    { navn: to('Andeler med oppkjøpet (Telenor / Telia+Tele2 / ICE)', 'Shares with the acquisition (Telenor / Telia+Tele2 / ICE)'), verdi: '51,7 / 36,9 / 1,9 %', verdiEn: '51.7 / 36.9 / 1.9%', kilde: ref(K.K1, to('tabell 7, avsn. 359–360', 'table 7, paras. 359–360')) },
  ],
  kjede: {
    id: 'mobil-detalj-2013',
    navn: 'Mobil 2013: sluttbrukermarkedet',
    navnEn: 'Mobile 2013: the retail market',
    aar: 2013,
    ledd: [
      {
        id: 'detalj',
        navn: 'Mobiltjenester til sluttbruker',
        navnEn: 'Retail mobile services',
        marked: 'Sluttbrukermarkedet for mobilkommunikasjon, Norge',
        markedEn: 'The retail market for mobile communications, Norway',
        aktorer: [
          { id: 'telenor', navn: 'Telenor', andel: 0.517, kilde: ref(K.K1, m) },
          { id: 'telia', navn: 'TeliaSonera', andel: 0.218, kilde: ref(K.K1, m) },
          { id: 'tele2', navn: 'Tele2 / Network Norway', andel: 0.17, kilde: ref(K.K1, m) },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.905,
        restantakelse: 'atomistisk',
        antallTak: 30,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, m),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'detalj', aktorer: ['telia', 'tele2'], ny: 'telia' }], beskrivelse: to('TeliaSonera overtar Tele2 og Network Norway [K1].', 'TeliaSonera takes over Tele2 and Network Norway [K1].') },
    {
      id: 'vedtaket',
      navn: to('Vedtaket (tilsynets tabell 7, før tiltak)', 'The decision (the authority’s table 7, before remedies)'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'detalj', aktorer: ['telia', 'tele2'], ny: 'telia' },
        { type: 'salg', ledd: 'detalj', selger: 'telia', kjoper: 'ice', navn: 'ICE', andel: 0.019 },
      ],
      beskrivelse: to(
        'Fusjonen med tilsynets fordeling i tabell 7: ICE skilt ut med 1,9 % av omsetningen, Telia+Tele2 med 36,9 % og Telenor uendret på 51,7 % [K1]. Salgssteget flytter 1,9 % fra Telia til ICE og gjengir tabellen. Tabell 7 viser situasjonen med oppkjøpet, før tiltak [K1]. Tiltakene – ICE overtar Network Norways kundebase og distribusjonsnett, får kjøpe basestasjoner og får nasjonal gjesting og tjenesteleveranser [K1] – er ikke tallfestet i den offentlige versjonen, så scenariet viser ikke virkningen av dem. Simulert samlet med salgssteget (logit, ε 2–4, S₀ 2–30 %) øker snittprisen 2,7 % (1,1–4,1) mot 3,5 % (1,4–5,3) for fusjonen alene; tallene er modellanslag.',
        'The merger with the authority’s split in table 7: ICE shown separately with 1.9% of revenue, Telia+Tele2 with 36.9% and Telenor unchanged at 51.7% [K1]. The divestiture step moves 1.9% from Telia to ICE and reproduces the table. Table 7 shows the situation with the acquisition, before remedies [K1]. The remedies – ICE takes over Network Norway’s customer base and distribution network, may buy base stations, and gets national roaming and service-provider access [K1] – are not quantified in the public version, so the scenario does not show their effect. Simulated together with the divestiture step (logit, ε 2–4, S₀ 2–30%), the average price rises 2.7% (1.1–4.1) against 3.5% (1.4–5.3) for the merger alone; the figures are model estimates.',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Ex post-studien fra UiB, en studentrapport initiert av tilsynet, fant ingen signifikant effekt av fusjonen på inntekt per abonnent (ARPU), verken mot Norden (+10,37 kr) eller mot Sverige (−28,83 kr) [K2]. ICE vokste til om lag 7 % av abonnementene i 2017 [K2] og Lyse (ICE) hadde 16,6 % i første halvår 2025, mens Telenor falt til 40,7 % og Telia lå på 33,4 % [K3]. Rapporten beskrev konkurransen som «ikke optimal», med høye priser og høy konsentrasjon [K2]. Kindex’ prediksjon om prisøkning for partene (3–9 %) ble ikke bekreftet, men studien har svak statistisk styrke.',
      'The ex post study from the University of Bergen, a student report initiated by the authority, found no significant effect of the merger on revenue per user (ARPU), either against the Nordics (+NOK 10.37) or against Sweden (−NOK 28.83) [K2]. ICE grew to about 7% of subscriptions in 2017 [K2] and Lyse (ICE) had 16.6% in the first half of 2025, while Telenor fell to 40.7% and Telia stood at 33.4% [K3]. The report described competition as “not optimal”, with high prices and high concentration [K2]. Kindex’s prediction of price increases for the parties (3–9%) was not confirmed, but the study has weak statistical power.',
    ),
    katalogkjede: 'mobil',
    kilder: [ref(K.K2), ref(K.K3)],
    utvikling: 'konkurransen_holdt',
    begrunnelse: to(
      'Den eneste ex post-studien fant ingen signifikant prisøkning [K2], og ICE ble en reell tredje operatør [K3]. Studien er en studentrapport med få observasjoner, så konklusjonen er svak.',
      'The only ex post study found no significant price increase [K2], and ICE became a real third operator [K3]. The study is a student report with few observations, so the conclusion is weak.',
    ),
  },
  kindex: { beslutning: 'bor_undersokes', 
    prediksjon: to(
      'ΔHHI 741 til 4 178 (tilsynet: 600 til 4 060 [K1]), utenfor EUs trygge havner. Simulering: snittpris +3,5 % (1,4–5,3), partene +6,4 % (3,1–8,9), tap 3,3 % av omsetningen (1,4–5,1); kompenserende kostnadsreduksjon 8,8 %. Med tilsynets fordeling i tabell 7 (ICE skilt ut med 1,9 % [K1]) blir HHI 4 038 og økningen 601, nær tilsynets 600 [K1].',
      'ΔHHI 741 to 4,178 (the authority: 600 to 4,060 [K1]), outside the EU safe harbours. Simulation: average price +3.5% (1.4–5.3), parties +6.4% (3.1–8.9), loss 3.3% of revenue (1.4–5.1); compensating cost reduction 8.8%. With the authority’s split in table 7 (ICE shown separately with 1.9% [K1]) the HHI becomes 4,038 and the increase 601, close to the authority’s 600 [K1].',
    ),
    motMyndigheten: to(
      'Enig i retning: Kindex sier «bør undersøkes», tilsynet grep inn med tiltak. Kindex’ prisanslag for partene er lavere enn tilsynets [10–20] % [K1], fordi logit med ε 2–4 gir svakere substitusjon mellom partene enn tilsynets målte diversjon på 30–34 % [K1].',
      'Agrees in direction: Kindex says “should be investigated”, the authority intervened with remedies. Kindex’s price estimate for the parties is lower than the authority’s [10–20]% [K1], because logit with ε 2–4 implies weaker substitution between the parties than the authority’s measured diversion of 30–34% [K1].',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett ledd: sluttbrukermarkedet, der tilsynet oppga HHI. Grossistleddet er ikke tatt med.',
      'One stage: the retail market, where the authority gave the HHI. The wholesale stage is not included.',
    ),
    to(
      '«Andre» (9,5 %, tjenesteleverandører) er uobservert rest med tak på 30 aktører.',
      '“Others” (9.5%, service providers) is the unobserved residual, with a cap of 30 firms.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %, som katalogens mobilkjede.',
      'Logit with ε 2–4 and outside share 2–30%, as in the catalogue’s mobile chain.',
    ),
  ]),
  datakvalitet: to(
    'Andelene og HHI er tilsynets egne [K1]. Tilsynets HHI (3 460) er litt høyere enn Kindex’, som behandler resten (9,5 %) som mange små aktører; vedtaket viser ikke hvordan tilsynet fordelte resten [K1].',
    'Shares and HHI are the authority’s own [K1]. Its HHI (3,460) is slightly higher than Kindex’s, which treats the remainder (9.5%) as many small firms; the decision does not show how the authority split the remainder [K1].',
  ),
};
