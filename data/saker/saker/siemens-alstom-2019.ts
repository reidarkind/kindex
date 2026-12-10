import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Europakommisjonen, vedtak i sak M.8677 Siemens / Alstom (forbud), 6. februar 2019', tekstEn: 'European Commission, decision in case M.8677 Siemens / Alstom (prohibition), 6 February 2019', url: 'https://ec.europa.eu/competition/mergers/cases1/20219/m8677_9376_7.pdf', dato: '2019-02-06' },
  K2: { tekst: 'Europakommisjonen, pressemelding IP/19/881 «Mergers: Commission prohibits Siemens’ proposed acquisition of Alstom»', tekstEn: 'European Commission, press release IP/19/881 “Mergers: Commission prohibits Siemens’ proposed acquisition of Alstom”', url: 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_19_881/IP_19_881_EN.pdf', dato: '2019-02-06' },
  K3: { tekst: 'Europakommisjonen, pressemelding IP/20/1437 «Mergers: Commission clears acquisition of Bombardier by Alstom, subject to conditions» (M.9779)', tekstEn: 'European Commission, press release IP/20/1437 “Mergers: Commission clears acquisition of Bombardier by Alstom, subject to conditions” (M.9779)', url: 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_20_1437/IP_20_1437_EN.pdf', dato: '2020-07-31' },
  K4: { tekst: 'Railway Gazette, «Hitachi Rail’s acquisition of Thales GTS approved» (M.10507)', tekstEn: 'Railway Gazette, “Hitachi Rail’s acquisition of Thales GTS approved” (M.10507)', url: 'https://railwaygazette.com/business/hitachi-rails-acquisition-of-thales-gts-approved/65230.article', dato: '2023-10-30' },
  K5: { tekst: 'Europakommisjonen, STATEMENT/24/1729 «Statement by Commissioner Breton on withdrawal by CRRC Qingdao Sifang Locomotive Co., Ltd. from public procurement following the Commission\'s opening of an investigation under the Foreign Subsidies Regulation»', tekstEn: 'European Commission, STATEMENT/24/1729 “Statement by Commissioner Breton on withdrawal by CRRC Qingdao Sifang Locomotive Co., Ltd. from public procurement following the Commission\'s opening of an investigation under the Foreign Subsidies Regulation”', url: 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/statement_24_1729/STATEMENT_24_1729_EN.pdf', dato: '2024-03-26' },
});
const m = (nb: string, en: string) =>
  ref(K.K1, to(`Tabell 3, betr. (165): ordreinngang 2008–2018 i verdi, EØS og Sveits, svært høyhastighetstog (≥ 300 km/t). ${nb}`, `Table 3, recital (165): order intake 2008–2018 by value, EEA and Switzerland, very high-speed trains (≥ 300 km/h). ${en}`));
const riv = to(
  'Anslag: intervallmidtpunkt skalert med 0,8 slik at summen blir 100 % når partene holdes på midtpunktene (55 + 15 = 70 %, nedre ende av det samlede intervallet [70–80] %).',
  'Estimate: midpoint of the range scaled by 0.8 so that the total is 100% when the parties are kept at the midpoints (55 + 15 = 70%, the lower end of the combined range [70–80]%).',
) as { nb: string; en: string };

export const sak: Sak = {
  id: 'siemens-alstom-2019',
  tittel: to('Siemens / Alstom', 'Siemens / Alstom'),
  myndighet: 'europakommisjonen',
  saksnummer: 'M.8677',
  aar: 2019,
  dato: '2019-02-06',
  land: 'EU',
  sakstype: 'horisontal_fusjon',
  utfall: 'forbudt',
  marked: to(
    'Høyhastighets- og svært høyhastighetstog (EØS og Sveits), signalsystemer for hovedbaner (ETCS ombord og langs sporet, frittstående sikringsanlegg) og signalsystemer for metro [K1].',
    'High-speed and very high-speed rolling stock (EEA and Switzerland), mainline signalling (ETCS on-board and trackside, standalone interlockings) and metro signalling [K1].',
  ),
  sammendrag: to(
    'Siemens ville kjøpe Alstom og slå sammen de to største leverandørene av signalsystemer og rullende materiell i Europa [K2]. Kommisjonen forbød fusjonen 6. februar 2019 fordi den ville skadet konkurransen i svært høyhastighetstog og signalsystemer, og tiltakene partene tilbød ikke løste problemene [K1, K2].',
    'Siemens planned to acquire Alstom, combining the two largest suppliers of signalling systems and rolling stock in Europe [K2]. The Commission prohibited the merger on 6 February 2019 because it would have harmed competition in very high-speed trains and signalling systems, and the remedies offered did not solve the problems [K1, K2].',
  ),
  vurdering: to(
    'I svært høyhastighetstog hadde Alstom [50–60] % og Siemens [10–20] % av ordreinngangen 2008–2018, samlet [70–80] % [K1]. HHI etter var «betydelig høyere enn 2 000» og økningen «langt over 250» i alle avgrensninger; tallene er sladdet [K1]. Kommisjonen anså inntreden fra kinesiske CRRC som svært lite sannsynlig i overskuelig fremtid [K1, K2]. Lisensen til Velaro-plattformen hadde for mange begrensninger, og salg av Pendolino løste ikke problemet fordi toget ikke er et svært høyhastighetstog [K1, K2].',
    'In very high-speed trains Alstom had [50–60]% and Siemens [10–20]% of order intake 2008–2018, combined [70–80]% [K1]. Post-merger HHI was “considerably higher than 2,000” and the increase “greatly above 250” in every segmentation; the figures are redacted [K1]. The Commission considered entry by China’s CRRC highly unlikely in the foreseeable future [K1, K2]. The Velaro licence carried too many restrictions, and selling the Pendolino did not solve the problem because it is not a very high-speed train [K1, K2].',
  ),
  myndighetensTall: [
    { navn: to('Svært høyhastighetstog EØS+CH 2008–2018: Alstom / Siemens / samlet', 'Very high-speed EEA+CH 2008–2018: Alstom / Siemens / combined'), verdi: '[50–60] / [10–20] / [70–80] %', verdiEn: '[50–60] / [10–20] / [70–80]%', kilde: ref(K.K1, to('tabell 3, betr. (165)', 'table 3, recital (165)')) },
    { navn: to('Svært høyhastighetstog 2013–2018: Alstom / Siemens / samlet', 'Very high-speed 2013–2018: Alstom / Siemens / combined'), verdi: '[70–80] / [5–10] / [80–90] %', verdiEn: '[70–80] / [5–10] / [80–90]%', kilde: ref(K.K1, to('tabell 4, betr. (187)', 'table 4, recital (187)')) },
    { navn: to('HHI etter og ΔHHI', 'Post-merger HHI and ΔHHI'), verdi: '«betydelig høyere enn 2 000»; Δ «langt over 250» (tall sladdet)', verdiEn: '“significantly higher than 2,000”; Δ “well above 250” (figures redacted)', kilde: ref(K.K1, to('betr. (166)', 'recital (166)')) },
    { navn: to('ETCS ombordutstyr EØS 2008–2018: Alstom / Siemens', 'ETCS on-board units EEA 2008–2018: Alstom / Siemens'), verdi: '[50–60] / [10–20] %', verdiEn: '[50–60] / [10–20]%', kilde: ref(K.K1, to('tabell 28, betr. (847)', 'table 28, recital (847)')) },
  ],
  kjede: {
    id: 'hoyhastighetstog-2018',
    navn: 'Svært høyhastighetstog, EØS og Sveits, 2008–2018',
    navnEn: 'Very high-speed trains, EEA and Switzerland, 2008–2018',
    aar: 2018,
    ledd: [
      {
        id: 'tog',
        navn: 'Svært høyhastighetstog',
        navnEn: 'Very high-speed trains',
        marked: 'Svært høyhastighetstog (≥ 300 km/t), EØS og Sveits',
        markedEn: 'Very high-speed trains (≥ 300 km/h), EEA and Switzerland',
        aktorer: [
          { id: 'alstom', navn: 'Alstom', andel: 0.55, anslatt: true, kilde: m('Midtpunkt av [50–60] %.', 'Midpoint of [50–60]%.') },
          { id: 'siemens', navn: 'Siemens', andel: 0.15, anslatt: true, kilde: m('Midtpunkt av [10–20] %.', 'Midpoint of [10–20]%.') },
          { id: 'hitachi', navn: 'Hitachi-Ansaldo', andel: 0.12, anslatt: true, kilde: m(`[10–20] %. ${riv.nb}`, `[10–20]%. ${riv.en}`) },
          { id: 'bombardier', navn: 'Bombardier', andel: 0.06, anslatt: true, kilde: m(`[5–10] %. ${riv.nb}`, `[5–10]%. ${riv.en}`) },
          { id: 'talgo', navn: 'Talgo', andel: 0.06, anslatt: true, kilde: m(`[5–10] %. ${riv.nb}`, `[5–10]%. ${riv.en}`) },
          { id: 'stadler', navn: 'Stadler', andel: 0.02, anslatt: true, kilde: m(`[0–5] %. ${riv.nb}`, `[0–5]%. ${riv.en}`) },
          { id: 'caf', navn: 'CAF', andel: 0.02, anslatt: true, kilde: m(`[0–5] %. ${riv.nb}`, `[0–5]%. ${riv.en}`) },
          { id: 'crrc', navn: 'CRRC', andel: 0.02, anslatt: true, kilde: m(`[0–5] %. ${riv.nb}`, `[0–5]%. ${riv.en}`) },
        ],
        malegrunnlag: 'omsetning',
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('tabell 3', 'table 3')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'tog', aktorer: ['alstom', 'siemens'], ny: 'alstom' }], beskrivelse: to('Siemens og Alstom slås sammen [K1].', 'Siemens and Alstom merge [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket: forbud', 'The decision: prohibition'), steg: [], beskrivelse: to('Fusjonen forbys; markedet er som før [K1].', 'The merger is prohibited; the market is as before [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Alstom gikk i stedet for Bombardier Transportation; Kommisjonen godkjente oppkjøpet med vilkår i juli 2020, blant annet salg av Bombardiers bidrag til Zefiro V300-plattformen [K3]. Hitachi Rails kjøp av Thales’ Ground Transportation Systems ble godkjent med vilkår om salg av signalvirksomhet i Frankrike og Tyskland i oktober 2023 [K4]. CRRC Qingdao Sifang la inn bud i en bulgarsk anbudskonkurranse om 20 elektriske push-pull-tog, men trakk seg 26. mars 2024 etter at Kommisjonen åpnet en grundig granskning etter forordningen om utenlandske subsidier [K5]. Ingen ex post-studie av priser eller anbud er funnet; Kindex’ prisprediksjon kan ikke prøves fordi fusjonen ble stanset.',
      'Alstom instead went for Bombardier Transportation; the Commission cleared the acquisition with conditions in July 2020, including the sale of Bombardier’s assets in the Zefiro V300 platform [K3]. Hitachi Rail’s acquisition of Thales’s Ground Transportation Systems was cleared in October 2023, subject to the sale of signalling activities in France and Germany [K4]. CRRC Qingdao Sifang bid in a Bulgarian tender for 20 electric push-pull trains but withdrew on 26 March 2024 after the Commission opened an in-depth investigation under the Foreign Subsidies Regulation [K5]. No ex post study of prices or tenders has been found; Kindex’s price prediction cannot be tested because the merger was stopped.',
    ),
    kilder: [ref(K.K3), ref(K.K4), ref(K.K5)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Fusjonen ble ikke gjennomført; Alstom og Hitachi valgte andre oppkjøp [K3, K4], og ingen ex post-studie er funnet. CRRC-saken viser at kinesisk inntreden ble forsøkt, men i et annet segment og uten å lykkes [K5].',
      'The merger did not happen; Alstom and Hitachi made other acquisitions [K3, K4], and no ex post study has been found. The CRRC case shows that Chinese entry was attempted, but in another segment and without success [K5].',
    ),
    hvorforUavklart: to(
      'Fusjonen ble forbudt, og Alstom og Hitachi gjorde andre oppkjøp [K3, K4], så virkningen av fusjonen kan ikke observeres. Ingen ex post-studie av priser eller anbud i svært høyhastighetstog eller signalsystemer er funnet [K1].',
      'The merger was prohibited, and Alstom and Hitachi made other acquisitions [K3, K4], so the merger’s effect cannot be observed. No ex post study of prices or tenders in very high-speed trains or signalling has been found [K1].',
    ),
    avgjorende: {
      svekket: to(
        'anbud på svært høyhastighetstog og signalsystemer i Europa etter 2019 der både Alstom og Siemens bød, ga klart lavere priser enn anbud med bare én av dem, og CRRC fortsatt ikke vant slike anbud [K1, K5]',
        'tenders for very high-speed trains and signalling in Europe after 2019 in which both Alstom and Siemens bid produced clearly lower prices than tenders with only one of them, and CRRC still did not win such tenders [K1, K5]',
      ),
      holdt: to(
        'CRRC eller andre nye leverandører vant anbud på svært høyhastighetstog eller signalsystemer i Europa etter 2019, eller Alstom og Siemens sjelden bød mot hverandre, slik at fusjonen ikke ville fjernet en viktig konkurrent [K1, K5]',
        'CRRC or other new suppliers won tenders for very high-speed trains or signalling in Europe after 2019, or Alstom and Siemens rarely bid against each other, so the merger would not have removed an important rival [K1, K5]',
      ),
    },
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'ΔHHI 1 650 til 5 128 (anslåtte andeler; Kommisjonen: HHI over 2 000 og økning langt over 250 [K1]). Simulering: snittpris +7,9 % (3,3–11,8), partene +11,1 % (4,7–16,5), tap 6,6 % av omsetningen; kompenserende kostnadsreduksjon 23 %. Grunnlag for inngrep.',
      'ΔHHI 1,650 to 5,128 (estimated shares; the Commission: HHI above 2,000 and an increase greatly above 250 [K1]). Simulation: average price +7.9% (3.3–11.8), parties +11.1% (4.7–16.5), loss 6.6% of revenue; compensating cost reduction 23%. Grounds for intervention.',
    ),
    motMyndigheten: to(
      'Enig i forbudet [K1]. Logit-simuleringen er grov i et anbudsmarked med få store kontrakter.',
      'Agrees with the prohibition [K1]. The logit simulation is rough in a tender market with few large contracts.',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett marked: svært høyhastighetstog. Signalsystemene er ikke modellert.',
      'One market: very high-speed trains. Signalling systems are not modelled.',
    ),
    to(
      'Andelene er ordreinngang over ti år, ikke salg i ett år; markedet er et anbudsmarked med få, store kontrakter.',
      'The shares are order intake over ten years, not sales in one year; the market is a tender market with few, large contracts.',
    ),
    to(
      'Partene står på midtpunktene; rivalene er skalert ned slik at summen blir 100 %.',
      'The parties are at the midpoints; the rivals are scaled down so that the total is 100%.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %; i et anbudsmarked er dette en grov tilnærming.',
      'Logit with ε 2–4 and outside share 2–30%; in a tender market this is a rough approximation.',
    ),
  ]),
  datakvalitet: to(
    'Alle andeler er intervaller i den offentlige versjonen [K1]. Midtpunktene summerer til 107,5 %, så rivalene er skalert ned; partenes samlede andel (70 %) ligger i nedre ende av Kommisjonens intervall [K1].',
    'All shares are ranges in the public version [K1]. The midpoints sum to 107.5%, so the rivals are scaled down; the parties’ combined share (70%) lies at the low end of the Commission’s range [K1].',
  ),
};
