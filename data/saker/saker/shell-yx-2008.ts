import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2008-3 AS Norske Shell – spesifiserte eiendeler fra YX Energi Norge AS, 1. februar 2008', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2008-3 AS Norske Shell – spesifiserte eiendeler fra YX Energi Norge AS, 1 February 2008', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/vedtak-v2008-3.pdf', dato: '2008-02-01' },
  K2: { tekst: 'Konkurransetilsynet, vedtak V2015-29 St1 Nordic / Smart Fuel (Shells norske drivstoffvirksomhet), offentlig versjon', tekstEn: 'Konkurransetilsynet, decision V2015-29 St1 Nordic / Smart Fuel (Shell’s Norwegian fuel business), public version', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/vedtak-v2015-29-offentlig-versjon-st1-nordic-smart-fuel.pdf', dato: '2015-07-30' },
  K3: { tekst: 'St1 Norge, pressemelding «Nå kommer St1-stasjonene til Norge» (NTB Kommunikasjon)', tekstEn: 'St1 Norge, press release “Nå kommer St1-stasjonene til Norge” (NTB Kommunikasjon)', url: 'https://kommunikasjon.ntb.no/pressemelding/18469074/na-kommer-st1-stasjonene-til-norge', dato: '2025-03-26' },
  K4: { tekst: 'Konkurransetilsynet, «The Norwegian Competition Authority extends commitments against Circle K, YX, and Uno-X» (fornyelse i V2025-14)', tekstEn: 'Konkurransetilsynet, “The Norwegian Competition Authority extends commitments against Circle K, YX, and Uno-X” (renewal in V2025-14)', url: 'https://konkurransetilsynet.no/extends-commitments-against-circle-k-yx-and-uno-x/?lang=en', dato: '2025-10-14' },
});
const m = to('V2008-3 § 5.3: Fåvang, volumandeler før. Intervallmidtpunkt.', 'V2008-3 § 5.3: Fåvang, volume shares before. Midpoint of the range.');

export const sak: Sak = {
  id: 'shell-yx-2008',
  tittel: to('Shell / 92 YX-stasjoner', 'Shell / 92 YX stations'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2008-3',
  aar: 2008,
  dato: '2008-02-01',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to('Lokale markeder for salg av drivstoff fra bensinstasjoner; vedtaket behandler Egersund/Helleland og Fåvang [K1].', 'Local markets for retail fuel sales at service stations; the decision covers Egersund/Helleland and Fåvang [K1].'),
  sammendrag: to(
    'AS Norske Shell overtok drivstoffsalget på 92 stasjoner fra YX Energi (Reitangruppen); YX beholdt 291 [K1]. Konkurransetilsynet godkjente 1. februar 2008 på vilkår om at Shell ikke overtok én av de to YX-stasjonene i Egersund/Helleland eller YX-stasjonen på Fåvang [K1].',
    'AS Norske Shell took over fuel sales at 92 stations from YX Energi (Reitan group); YX kept 291 [K1]. On 1 February 2008 the Norwegian Competition Authority cleared the deal on condition that Shell did not take over one of the two YX stations in Egersund/Helleland or the YX station at Fåvang [K1].',
  ),
  vurdering: to(
    'Nasjonalt ville Shell gå fra ca. [20–30] % til ca. [30–40] % av volumet [K1]. Lokalt fant tilsynet to problemmarkeder. På Fåvang hadde YX [50–60] % og Shell [40–50] %; kjøpet ville gitt Shell 100 % og HHI 10 000 [K1]. I Egersund/Helleland ville markedet gått fra tre til to kjeder, med fare for koordinering [K1]. Etter tilsynets varsel hadde partene selv inngått en tilleggsavtale som holdt YX-stasjonene i Egersund og på Fåvang utenfor [K1].',
    'Nationally Shell would go from about [20–30]% to about [30–40]% of volume [K1]. Locally the authority found two problem markets. At Fåvang YX had [50–60]% and Shell [40–50]%; the deal would have given Shell 100% and an HHI of 10,000 [K1]. In Egersund/Helleland the market would have gone from three chains to two, with a risk of coordination [K1]. After the authority’s notice the parties had already signed an addendum leaving the YX stations in Egersund and at Fåvang out [K1].',
  ),
  myndighetensTall: [
    { navn: to('Fåvang: YX / Shell før', 'Fåvang: YX / Shell before'), verdi: '[50–60] % / [40–50] %', verdiEn: '[50–60]% / [40–50]%', kilde: ref(K.K1, to('§ 5.3', '§ 5.3')) },
    { navn: to('Fåvang: HHI etter meldt transaksjon', 'Fåvang: HHI after notified deal'), verdi: '10 000 (100 %)', verdiEn: '10,000 (100%)', kilde: ref(K.K1, to('§ 5.3', '§ 5.3')) },
    { navn: to('Egersund: Shell / Statoil / YX før; Shell etter', 'Egersund: Shell / Statoil / YX before; Shell after'), verdi: '[20–30] / [20–30] / [50–60] %; [70–90] %', verdiEn: '[20–30] / [20–30] / [50–60]%; [70–90]%', kilde: ref(K.K1, to('§ 5.2', '§ 5.2')) },
    { navn: to('Shell nasjonalt før → etter', 'Shell nationally before → after'), verdi: 'ca. [20–30] % → ca. [30–40] %', verdiEn: 'about [20–30]% → about [30–40]%', kilde: ref(K.K1, to('§ 5.1', '§ 5.1')) },
  ],
  kjede: {
    id: 'drivstoff-favang-2007',
    navn: 'Drivstoff Fåvang 2007',
    navnEn: 'Fuel Fåvang 2007',
    aar: 2007,
    ledd: [
      {
        id: 'drivstoff',
        navn: 'Bensinstasjoner',
        navnEn: 'Service stations',
        marked: 'Salg av drivstoff fra bensinstasjoner på Fåvang',
        markedEn: 'Retail fuel sales at service stations in Fåvang',
        aktorer: [
          { id: 'yx', navn: 'YX', andel: 0.55, anslatt: true, kilde: ref(K.K1, m) },
          { id: 'shell', navn: 'Shell', andel: 0.45, anslatt: true, kilde: ref(K.K1, m) },
        ],
        malegrunnlag: 'volum',
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('§ 5.3', '§ 5.3')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'drivstoff', aktorer: ['shell', 'yx'], ny: 'shell' }], beskrivelse: to('Shell overtar YX-stasjonen på Fåvang [K1].', 'Shell takes over the YX station at Fåvang [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket', 'The decision'), steg: [], beskrivelse: to('YX-stasjonen på Fåvang holdes utenfor; markedet er som før [K1].', 'The YX station at Fåvang is left out; the market is as before [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Ingen ex post-studie av de to lokale markedene er funnet. Shell solgte senere sin norske drivstoffvirksomhet til St1, godkjent med vilkår i V2015-29 [K2], og omprofileringen av de nærmere 300 Shell-stasjonene til St1 startet i 2025 [K3]. I 2020 gjorde tilsynet tilsagn fra Circle K og YX om ikke å publisere veiledende listepriser bindende; i 2025 ble de forlenget til 2030 og gjort gjeldende også for Uno-X [K4]. Kindex’ prediksjon (monopol og kraftig prisøkning på Fåvang) ble ikke prøvd, fordi stasjonen ble holdt utenfor.',
      'No ex post study of the two local markets has been found. Shell later sold its Norwegian fuel business to St1, cleared with conditions in V2015-29 [K2], and the rebranding of the nearly 300 Shell stations to St1 began in 2025 [K3]. In 2020 the authority made commitments from Circle K and YX not to publish indicative list prices binding; in 2025 they were extended to 2030 and also applied to Uno-X [K4]. Kindex’s prediction (monopoly and a sharp price rise at Fåvang) was never tested, because the station was left out.',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Tiltaket hindret monopolet på Fåvang [K1], og ingen senere kilde sier hva som skjedde i de lokale markedene [K2, K3].',
      'The remedy prevented the monopoly at Fåvang [K1], and no later source says what happened in the local markets [K2, K3].',
    ),
    hvorforUavklart: to(
      'Ingen ex post-studie av de to lokale markedene, Egersund/Helleland og Fåvang, er funnet [K1]. Shell solgte senere hele den norske drivstoffvirksomheten til St1 [K2, K3], så strukturen fra 2008 varte ikke, og ingen kilde viser priser eller marginer lokalt.',
      'No ex post study of the two local markets, Egersund/Helleland and Fåvang, has been found [K1]. Shell later sold its whole Norwegian fuel business to St1 [K2, K3], so the 2008 structure did not last, and no source shows local prices or margins.',
    ),
    avgjorende: {
      svekket: to(
        'pumpeprisene eller marginene i Egersund/Helleland eller rundt Fåvang steg mer enn i sammenlignbare tettsteder etter 2008, selv om YX beholdt stasjonene tilsynet holdt utenfor [K1]',
        'pump prices or margins in Egersund/Helleland or around Fåvang rose more than in comparable towns after 2008, even though YX kept the stations the authority left out [K1]',
      ),
      holdt: to(
        'pumpeprisene og marginene i Egersund/Helleland og rundt Fåvang fulgte sammenlignbare tettsteder etter 2008, og YX-stasjonene som ble holdt utenfor, fortsatte å konkurrere med Shell [K1]',
        'pump prices and margins in Egersund/Helleland and around Fåvang tracked comparable towns after 2008, and the YX stations left out kept competing with Shell [K1]',
      ),
    },
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'Fåvang går fra to aktører til én: HHI 5 050 → 10 000 (ΔHHI 4 950). Simulering: snittpris +30,5 % (10,7–66,2), tap 27 % av omsetningen. Grunnlag for inngrep.',
      'Fåvang goes from two players to one: HHI 5,050 → 10,000 (ΔHHI 4,950). Simulation: average price +30.5% (10.7–66.2), loss 27% of revenue. Grounds for intervention.',
    ),
    motMyndigheten: to(
      'Enig: tilsynet holdt Fåvang-stasjonen og én stasjon i Egersund utenfor [K1].',
      'Agrees: the authority left the Fåvang station and one station in Egersund out of the deal [K1].',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett lokalt marked (Fåvang), der vedtaket oppgir intervaller som summerer til 100 % med midtpunktene.',
      'One local market (Fåvang), where the decision gives ranges whose midpoints sum to 100%.',
    ),
    to('Logit med ε 2–4 og utenforandel 2–30 %; utenforalternativet er å fylle et annet sted.', 'Logit with ε 2–4 and outside share 2–30%; the outside option is to fill up somewhere else.'),
  ]),
  datakvalitet: to(
    'Andelene er midtpunkter i tilsynets intervaller og merket som anslått [K1]. Vedtaket oppgir ingen volum, så markedet kan være svært lite [K1].',
    'The shares are midpoints of the authority’s ranges and marked as estimates [K1]. The decision gives no volumes, so the market may be very small [K1].',
  ),
};
