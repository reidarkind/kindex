import type { Sak } from '../../../motor/src/modell.js';
import { kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Europakommisjonen, vedtak i sak COMP/M.4854 TomTom / Tele Atlas, 14. mai 2008', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4854_20080514_20682_en.pdf', dato: '2008-05-14' },
  K2: { tekst: 'Europakommisjonen, vedtak i sak COMP/M.4942 Nokia / NAVTEQ, 2. juli 2008', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4942_20080702_20682_en.pdf', dato: '2008-07-02' },
  K3: { tekst: 'TomTom, «TomTom reports fourth quarter and full year 2008 results» (nedskrivning av Tele Atlas)', url: 'https://corporate.tomtom.com/news-releases/news-release-details/tomtom-reports-fourth-quarter-and-full-year-2008-results', dato: '2009-02' },
  K4: { tekst: 'Google Mobile Blog, «Announcing Google Maps Navigation for Android 2.0»', url: 'https://googlemobile.blogspot.com/2009/10/announcing-google-maps-navigation-for.html', dato: '2009-10-28' },
});
const kart = ref(K.K1, 'Betr. (77): kart med EØS-dekning 2006, Tele Atlas [50–70] %, NAVTEQ [30–50] %. Intervallmidtpunkt.');
const pnd = ref(K.K1, 'Tabell 6, betr. (177): PND-er i EØS 2006, volum. Intervallmidtpunkt.');

export const sak: Sak = {
  id: 'tomtom-teleatlas-2008',
  tittel: to('TomTom / Tele Atlas', 'TomTom / Tele Atlas'),
  myndighet: 'europakommisjonen',
  saksnummer: 'M.4854',
  aar: 2008,
  dato: '2008-05-14',
  land: 'EU',
  sakstype: 'vertikal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Oppstrøms: navigerbare digitale kartdatabaser (EØS-dekning). Nedstrøms: navigasjonsprogramvare og bærbare navigasjonsenheter (PND) i EØS [K1].',
    'Upstream: navigable digital map databases (EEA coverage). Downstream: navigation software and portable navigation devices (PNDs) in the EEA [K1].',
  ),
  sammendrag: to(
    'TomTom, største produsent av bærbare navigasjonsenheter, kjøpte Tele Atlas, en av de to leverandørene av digitale kart med EØS-dekning. Kommisjonen godkjente kjøpet uten vilkår 14. mai 2008 etter fase II [K1]. Nokias kjøp av den andre kartleverandøren, NAVTEQ, ble godkjent 2. juli 2008 [K2].',
    'TomTom, the largest maker of portable navigation devices, acquired Tele Atlas, one of the two suppliers of digital maps with EEA coverage. The Commission cleared the deal unconditionally on 14 May 2008 after phase II [K1]. Nokia’s acquisition of the other map supplier, NAVTEQ, was cleared on 2 July 2008 [K2].',
  ),
  vurdering: to(
    'Kartmarkedet var et duopol: Tele Atlas [50–70] % og NAVTEQ [30–50] % [K1]. Kommisjonen fant at TomTom kunne ha evne til å lukke rivalenes tilgang til kart, men ikke insentiv: kart var under 10 % av engrosprisen på en PND, og NAVTEQ måtte ha økt prisen med [400–500] % før full lukking lønte seg [K1]. Garmin var beskyttet av en langsiktig NAVTEQ-kontrakt [K1]. Kommisjonen anså inntreden fra Google eller Microsoft som lite sannsynlig og mobiltelefoner som komplement til PND-er [K1].',
    'The map market was a duopoly: Tele Atlas [50–70]% and NAVTEQ [30–50]% [K1]. The Commission found that TomTom might have the ability to foreclose rivals’ access to maps, but not the incentive: maps were under 10% of a PND’s wholesale price, and NAVTEQ would have had to raise its price by [400–500]% before total foreclosure paid [K1]. Garmin was protected by a long-term NAVTEQ contract [K1]. The Commission saw entry by Google or Microsoft as unlikely and mobile phones as complements to PNDs [K1].',
  ),
  myndighetensTall: [
    { navn: to('Kart med EØS-dekning 2006: Tele Atlas / NAVTEQ', 'Maps with EEA coverage 2006: Tele Atlas / NAVTEQ'), verdi: '[50–70] % / [30–50] %', kilde: ref(K.K1, 'betr. (77)') },
    { navn: to('PND i EØS 2006: TomTom / Mio-Navman / Garmin / Medion / MyGuide', 'PNDs in the EEA 2006: TomTom / Mio-Navman / Garmin / Medion / MyGuide'), verdi: '[30–50] / [10–20] / [10–20] / [0–10] / [0–5] %', kilde: ref(K.K1, 'tabell 6, betr. (177)') },
    { navn: to('Kritisk prisøkning for full lukking', 'Critical price increase for total foreclosure'), verdi: '[400–500] %', kilde: ref(K.K1, 'betr. (216)–(230)') },
    { navn: to('Tele Atlas’ snittpris per kart', 'Tele Atlas average map price'), verdi: '18,70 € (1. kv. 2006) → 14,60 € (1. kv. 2007)', kilde: ref(K.K1, 'betr. (84)') },
  ],
  kjede: {
    id: 'navigasjon-2006',
    navn: 'Digitale kart → bærbare navigasjonsenheter, EØS 2006',
    aar: 2006,
    ledd: [
      {
        id: 'kart',
        navn: 'Kartdatabaser',
        marked: 'Navigerbare digitale kartdatabaser med EØS-dekning',
        aktorer: [
          { id: 'tele-atlas', navn: 'Tele Atlas', andel: 0.6, anslatt: true, kilde: kart },
          { id: 'navteq', navn: 'NAVTEQ', andel: 0.4, anslatt: true, kilde: kart },
        ],
        malegrunnlag: 'omsetning',
        konkurranseform: 'ukjent',
        kilde: ref(K.K1, 'betr. (73)–(79)'),
      },
      {
        id: 'pnd',
        navn: 'Bærbare navigasjonsenheter',
        marked: 'PND-er i EØS',
        aktorer: [
          { id: 'tomtom', navn: 'TomTom', andel: 0.4, anslatt: true, kilde: pnd },
          { id: 'mio', navn: 'Mio/Navman', andel: 0.15, anslatt: true, kilde: pnd },
          { id: 'garmin', navn: 'Garmin', andel: 0.15, anslatt: true, kilde: pnd },
          { id: 'medion', navn: 'MEDION', andel: 0.05, anslatt: true, kilde: pnd },
          { id: 'myguide', navn: 'MyGuide', andel: 0.025, anslatt: true, kilde: pnd },
        ],
        malegrunnlag: 'volum',
        dekningsgrad: 0.775,
        restantakelse: 'atomistisk',
        antallTak: 20,
        konkurranseform: 'ukjent',
        kilde: pnd,
      },
    ],
    leddpar: [{ t: 0, tilgang: [] }],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt transaksjon med lukking (skadeteorien)', 'Notified transaction with foreclosure (theory of harm)'),
      steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'tele-atlas', nedstrom: 'tomtom', konsern: 'TomTom', lukking: 'salg' }],
      beskrivelse: to('TomTom eier Tele Atlas og slutter å selge kart til andre PND-produsenter; dette er lukkingen Kommisjonen undersøkte [K1].', 'TomTom owns Tele Atlas and stops selling maps to other PND makers; this is the foreclosure the Commission examined [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: godkjent uten vilkår', 'The decision: cleared unconditionally'),
      steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'tele-atlas', nedstrom: 'tomtom', konsern: 'TomTom', lukking: 'ingen' }],
      beskrivelse: to('TomTom eier Tele Atlas og fortsetter å selge til alle, slik Kommisjonen la til grunn [K1].', 'TomTom owns Tele Atlas and keeps selling to everyone, as the Commission assumed [K1].'),
    },
  ],
  etterpa: {
    tekst: to(
      'TomTom skrev ned Tele Atlas med over 1 mrd. euro i regnskapet for 2008 [K3]. Kommisjonen antok at Google neppe ville bygge egne kart og at telefoner var komplementer til PND-er [K1]; Google lanserte gratis sving-for-sving-navigasjon på Android i oktober 2009 [K4]. Ingen ex post-studie av lukking er funnet. Kindex’ prediksjon (evne til lukking) ble aldri prøvd; markedet ble omskapt av inntreden Kommisjonen anså som lite sannsynlig.',
      'TomTom wrote down Tele Atlas by more than €1bn in its 2008 accounts [K3]. The Commission assumed that Google was unlikely to build its own maps and that phones were complements to PNDs [K1]; Google launched free turn-by-turn navigation on Android in October 2009 [K4]. No ex post study of foreclosure has been found. Kindex’s prediction (ability to foreclose) was never tested; the market was reshaped by entry the Commission had considered unlikely.',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4)],
    dom: { konklusjon: 'uavklart', begrunnelse: to(
        'Ingen kilde dokumenterer lukking eller fravær av lukking [K3]. Ettertiden viser at Kommisjonens antakelser om inntreden ikke holdt [K1, K4], men det sier lite om lukkingsbekymringen.',
        'No source documents foreclosure or its absence [K3]. Hindsight shows that the Commission’s assumptions about entry did not hold [K1, K4], but that says little about the foreclosure concern.',
      ) },
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'Kartleddet har HHI 5 200. Lukker Tele Atlas salget til andre PND-produsenter, får rivalene bare NAVTEQ: deres kundemøtte HHI går fra 5 200 til 10 000, og h på kartleddet faller fra 0,67 til 0,11 nats (K −0,57). Grunnlag for inngrep etter regelen, som ser på evnen til lukking, ikke insentivet.',
      'The map stage has an HHI of 5,200. If Tele Atlas stops selling to other PND makers, the rivals get only NAVTEQ: their customer-facing HHI goes from 5,200 to 10,000, and h at the map stage falls from 0.67 to 0.11 nats (K −0.57). Grounds for intervention under the rule, which looks at the ability to foreclose, not the incentive.',
    ),
    motMyndigheten: to(
      'Uenig: Kommisjonen fant mulig evne, men ikke insentiv, og godkjente uten vilkår [K1]. Uenigheten viser grensen for regelen: den ser bare evnen.',
      'Disagrees: the Commission found possible ability but no incentive, and cleared unconditionally [K1]. The disagreement shows the limit of the rule: it sees only the ability.',
    ),
   },
  kilder: K.alle,
  antakelser: [
    'Andelene er midtpunktene i Kommisjonens intervaller; kartandelene summerer til 100 %, PND-andelene til 77,5 % med resten som uobservert (tak på 20 aktører).',
    'Konkurranseformen er ukjent på begge ledd; det simuleres ingen priser.',
    'Garmins langsiktige NAVTEQ-kontrakt er ikke lagt inn som binding.',
  ],
  datakvalitet: to(
    'Alle andeler er intervaller i den offentlige versjonen; Kindex bruker midtpunktene og merker dem som anslått [K1].',
    'All shares are ranges in the public version; Kindex uses the midpoints and marks them as estimates [K1].',
  ),
};
