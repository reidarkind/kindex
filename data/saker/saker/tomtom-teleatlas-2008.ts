import type { Sak } from '../../../motor/src/modell.js';
import { antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Europakommisjonen, vedtak i sak COMP/M.4854 TomTom / Tele Atlas, 14. mai 2008', tekstEn: 'European Commission, decision in case COMP/M.4854 TomTom / Tele Atlas, 14 May 2008', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4854_20080514_20682_en.pdf', dato: '2008-05-14' },
  K2: { tekst: 'Europakommisjonen, vedtak i sak COMP/M.4942 Nokia / NAVTEQ, 2. juli 2008', tekstEn: 'European Commission, decision in case COMP/M.4942 Nokia / NAVTEQ, 2 July 2008', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4942_20080702_20682_en.pdf', dato: '2008-07-02' },
  K3: { tekst: 'TomTom NV, Annual Report and Accounts 2008 (nedskrivning av goodwill fra Tele Atlas-kjøpet)', tekstEn: 'TomTom NV, Annual Report and Accounts 2008 (goodwill impairment from the Tele Atlas acquisition)', url: 'https://cdn.financialreports.eu/financialreports/media/filings/3890/2009/10-K/3890_10-k_2009-04-09-000000_1225e8b1-4104-46cb-861e-feaf78c7e15f.pdf', dato: '2009-03' },
  K4: { tekst: 'Google Mobile Blog, «Announcing Google Maps Navigation for Android 2.0»', tekstEn: 'Google Mobile Blog, “Announcing Google Maps Navigation for Android 2.0”', url: 'https://googlemobile.blogspot.com/2009/10/announcing-google-maps-navigation-for.html', dato: '2009-10-28' },
});
const kart = ref(K.K1, to('Betr. (77): kart med EØS-dekning 2006, Tele Atlas [50–70] %, NAVTEQ [30–50] %. Intervallmidtpunkt.', 'Recital (77): maps with EEA coverage 2006, Tele Atlas [50–70]%, NAVTEQ [30–50]%. Midpoint of the range.'));
const pnd = ref(K.K1, to('Tabell 6, betr. (177): PND-er i EØS 2006, volum. Intervallmidtpunkt.', 'Table 6, recital (177): PNDs in the EEA 2006, volume. Midpoint of the range.'));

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
    'Kartmarkedet var et duopol: Tele Atlas [50–70] % og NAVTEQ [30–50] % [K1]. Kommisjonen fant at TomTom kunne ha evne til å lukke rivalenes tilgang til kart, men ikke insentiv: kart var under 10 % av engrosprisen på en PND, og NAVTEQ måtte ha økt prisen med [400–500] % før full lukking lønte seg [K1]. Garmin var beskyttet av en langsiktig NAVTEQ-kontrakt [K1]. Kommisjonen anså inntreden fra kartdatabaser fra Google eller Microsoft som lite sannsynlig, og vedtaket gjengir at mobiltelefoner med navigasjon og PND-er trolig ville være komplementer i overskuelig fremtid [K1].',
    'The map market was a duopoly: Tele Atlas [50–70]% and NAVTEQ [30–50]% [K1]. The Commission found that TomTom might have the ability to foreclose rivals’ access to maps, but not the incentive: maps were under 10% of a PND’s wholesale price, and NAVTEQ would have had to raise its price by [400–500]% before total foreclosure paid [K1]. Garmin was protected by a long-term NAVTEQ contract [K1]. The Commission saw entry with map databases by Google or Microsoft as unlikely, and the decision reports that navigation-enabled mobile phones and PNDs were likely to be complements in the foreseeable future [K1].',
  ),
  myndighetensTall: [
    { navn: to('Kart med EØS-dekning 2006: Tele Atlas / NAVTEQ', 'Maps with EEA coverage 2006: Tele Atlas / NAVTEQ'), verdi: '[50–70] % / [30–50] %', verdiEn: '[50–70]% / [30–50]%', kilde: ref(K.K1, to('betr. (77)', 'recital (77)')) },
    { navn: to('PND i EØS 2006: TomTom / Mio-Navman / Garmin / Medion / MyGuide', 'PNDs in the EEA 2006: TomTom / Mio-Navman / Garmin / Medion / MyGuide'), verdi: '[30–50] / [10–20] / [10–20] / [0–10] / [0–5] %', verdiEn: '[30–50] / [10–20] / [10–20] / [0–10] / [0–5]%', kilde: ref(K.K1, to('tabell 6, betr. (177)', 'table 6, recital (177)')) },
    { navn: to('Kritisk prisøkning for full lukking', 'Critical price increase for total foreclosure'), verdi: '[400–500] %', verdiEn: '[400–500]%', kilde: ref(K.K1, to('betr. (216)–(230)', 'recitals (216)–(230)')) },
    { navn: to('Tele Atlas’ snittpris per kart', 'Tele Atlas average map price'), verdi: '18,70 € (1. kv. 2006) → 14,60 € (1. kv. 2007)', verdiEn: '€18.70 (Q1 2006) → €14.60 (Q1 2007)', kilde: ref(K.K1, to('tabell 2, betr. (83)–(84)', 'table 2, recitals (83)–(84)')) },
  ],
  kjede: {
    id: 'navigasjon-2006',
    navn: 'Digitale kart → bærbare navigasjonsenheter, EØS 2006',
    navnEn: 'Digital maps → portable navigation devices, EEA 2006',
    aar: 2006,
    ledd: [
      {
        id: 'kart',
        navn: 'Kartdatabaser',
        navnEn: 'Map databases',
        marked: 'Navigerbare digitale kartdatabaser med EØS-dekning',
        markedEn: 'Navigable digital map databases with EEA coverage',
        aktorer: [
          { id: 'tele-atlas', navn: 'Tele Atlas', andel: 0.6, anslatt: true, kilde: kart },
          { id: 'navteq', navn: 'NAVTEQ', andel: 0.4, anslatt: true, kilde: kart },
        ],
        malegrunnlag: 'omsetning',
        konkurranseform: 'ukjent',
        kilde: ref(K.K1, to('betr. (73)–(79)', 'recitals (73)–(79)')),
      },
      {
        id: 'pnd',
        navn: 'Bærbare navigasjonsenheter',
        navnEn: 'Portable navigation devices',
        marked: 'PND-er i EØS',
        markedEn: 'PNDs in the EEA',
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
      'TomTom tok en nedskrivning av goodwill fra Tele Atlas-kjøpet på 1 048 mill. euro i regnskapet for 2008 [K3]. Kommisjonen anså det som lite sannsynlig at Google eller Microsoft ville gå inn med egne kart, og vedtaket gjengir at telefoner trolig ville være komplementer til PND-er [K1]; Google lanserte gratis sving-for-sving-navigasjon på Android, først i USA, i oktober 2009 [K4]. Ingen ex post-studie av lukking er funnet. Kindex’ prediksjon (evne til lukking) ble aldri prøvd; markedet ble endret av inntreden fra Google, som vedtaket anså som lite sannsynlig.',
      'TomTom took a goodwill impairment of €1,048 million on the Tele Atlas acquisition in its 2008 accounts [K3]. The Commission considered entry with own maps by Google or Microsoft unlikely, and the decision reports that phones were likely to be complements to PNDs [K1]; Google launched free turn-by-turn navigation on Android, initially in the United States, in October 2009 [K4]. No ex post study of foreclosure has been found. Kindex’s prediction (ability to foreclose) was never tested; the market was changed by entry from Google, which the decision had considered unlikely.',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Ingen kilde som er funnet, dokumenterer lukking eller fravær av lukking; nedskrivningen av Tele Atlas [K3] sier ingenting om lukking. Ettertiden viser at Google gikk inn i navigasjon på telefon langt raskere enn vedtakets antakelser om inntreden tilsa [K1, K4], men det sier lite om lukkingsbekymringen.',
      'No source found documents foreclosure or its absence; the Tele Atlas impairment [K3] says nothing about foreclosure. Hindsight shows that Google entered phone navigation much sooner than the decision’s assumptions about entry suggested [K1, K4], but that says little about the foreclosure concern.',
    ),
    hvorforUavklart: to(
      'Ingen studie har undersøkt om Tele Atlas endret vilkårene for PND-produsenter som konkurrerte med TomTom, og nedskrivningen av kjøpet sier ingenting om lukking [K3]. Googles gratis navigasjon på telefon endret markedet kort tid etter [K4], så det er vanskelig å skille en eventuell lukking fra virkningen av inntreden.',
      'No study has examined whether Tele Atlas changed its terms to PND makers competing with TomTom, and the impairment of the acquisition says nothing about foreclosure [K3]. Google’s free phone navigation changed the market soon after [K4], so any foreclosure is hard to separate from the effect of entry.',
    ),
    avgjorende: {
      svekket: to(
        'Tele Atlas hevet kartprisene eller forverret kartleveransene til PND-produsenter som konkurrerte med TomTom etter 2008, slik at de bare hadde NAVTEQ å gå til [K1]',
        'Tele Atlas raised map prices or degraded map supply to PND makers competing with TomTom after 2008, leaving them only NAVTEQ to turn to [K1]',
      ),
      holdt: to(
        'Tele Atlas fortsatte å levere kart på uendrede vilkår til PND-produsenter som konkurrerte med TomTom, og NAVTEQ forble et reelt alternativ for dem [K1]',
        'Tele Atlas kept supplying maps on unchanged terms to PND makers competing with TomTom, and NAVTEQ remained a real alternative for them [K1]',
      ),
    },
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
  ...antakelser([
    to(
      'Andelene er midtpunktene i Kommisjonens intervaller; kartandelene summerer til 100 %, PND-andelene til 77,5 % med resten som uobservert (tak på 20 aktører).',
      'The shares are the midpoints of the Commission’s ranges; the map shares sum to 100%, the PND shares to 77.5% with the rest unobserved (cap of 20 firms).',
    ),
    to(
      'Konkurranseformen er ukjent på begge ledd; det simuleres ingen priser.',
      'The form of competition is unknown at both stages; no prices are simulated.',
    ),
    to(
      'Garmins langsiktige NAVTEQ-kontrakt er ikke lagt inn som binding.',
      'Garmin’s long-term NAVTEQ contract is not entered as a tie.',
    ),
  ]),
  datakvalitet: to(
    'Alle andeler er intervaller i den offentlige versjonen; Kindex bruker midtpunktene og merker dem som anslått [K1].',
    'All shares are ranges in the public version; Kindex uses the midpoints and marks them as estimates [K1].',
  ),
};
