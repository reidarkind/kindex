import type { Sak } from '../../../motor/src/modell.js';
import { antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Federal Judicial Center, «The Breakup of “Ma Bell”: United States v. AT&T»', url: 'https://www.fjc.gov/history/spotlight-judicial-history/breakup-ma-bell', dato: '2026', tekstEn: 'Federal Judicial Center, “The Breakup of ‘Ma Bell’: United States v. AT&T”' },
  K2: { tekst: 'FCC, Industry Analysis Division, «Long Distance Market Shares, Fourth Quarter 1998», mars 1999, tabell 3.2 (kopi i Missouri PSC EFIS)', url: 'https://efis.psc.mo.gov/Document/Display/96845', dato: '1999-03', tekstEn: 'FCC, Industry Analysis Division, “Long Distance Market Shares, Fourth Quarter 1998”, March 1999, table 3.2 (copy in Missouri PSC EFIS)' },
  K3: { tekst: 'Watzinger og Schnitzer, «The Breakup of the Bell System and its Impact on US Innovation», arbeidsnotat', url: 'https://www.monika-schnitzer.com/uploads/4/9/4/1/49415675/watzinger_schnitzer_breakup_of_bell.pdf', dato: '2022', tekstEn: 'Watzinger and Schnitzer, “The Breakup of the Bell System and its Impact on US Innovation”, working paper' },
  K4: {
    tekst: 'Gilroy, «The American Telephone and Telegraph Company Divestiture: Background, Provisions, and Restructuring», Congressional Research Service, rapport 84-58 E, vedlegg G (etter AT&Ts prospekt 8. november 1983)',
    url: 'https://www.everycrsreport.com/files/19840411_84-58E_38bc8504bffcea7c355ba91dc2211e7d398c8aaf.pdf',
    dato: '1984-04-11',
    tekstEn: 'Gilroy, “The American Telephone and Telegraph Company Divestiture: Background, Provisions, and Restructuring”, Congressional Research Service, report 84-58 E, appendix G (based on AT&T’s prospectus of 8 November 1983)',
  },
});
const ld = ref(K.K2, to('Tabell 3.2: inntektsandeler blant fjernsambandsoperatører 1984, året etter at avtalen ble godkjent.', 'Table 3.2: revenue shares among long-distance carriers 1984, the year after the settlement was approved.'));

/**
 * Aksesslinjer (millioner, anslått for utgangen av 1984) for de sju regionale holdingselskapene,
 * CRS 84-58 E vedlegg G [K4]. Andelen av lokalleddet er Bell-andelen (85 %) fordelt etter linjene.
 */
const LINJER = { ameritech: 14.2, bellatlantic: 14.6, bellsouth: 14.1, nynex: 13.1, pactel: 11.3, swb: 10.5, uswest: 10.9 } as const;
const SUM_LINJER = Object.values(LINJER).reduce((a, b) => a + b, 0);
const BELL = 0.85;
const rboc = (id: keyof typeof LINJER, navn: string) => ({ id, navn, navnEn: navn, andel: (BELL * LINJER[id]) / SUM_LINJER });
const RBOC = [
  rboc('ameritech', 'Ameritech'),
  rboc('bellatlantic', 'Bell Atlantic'),
  rboc('bellsouth', 'BellSouth'),
  rboc('nynex', 'NYNEX'),
  rboc('pactel', 'Pacific Telesis'),
  rboc('swb', 'Southwestern Bell'),
  rboc('uswest', 'U S West'),
];

export const sak: Sak = {
  id: 'att-1982',
  tittel: to('United States v. AT&T: oppsplittingen av Bell-systemet', 'United States v. AT&T: the breakup of the Bell System'),
  myndighet: 'doj',
  aar: 1982,
  dato: '1982-08-24',
  land: 'US',
  sakstype: 'oppsplitting',
  utfall: 'oppsplitting_palagt',
  marked: to('Lokal telefoni, fjernsamband og telefonutstyr i USA [K1].', 'Local telephone service, long-distance service and telephone equipment in the US [K1].'),
  sammendrag: to(
    'Justisdepartementet saksøkte AT&T i 1974 for å ha brukt eierskapet til de lokale telefonselskapene til å hemme konkurranse i fjernsamband og utstyr. Partene ble enige i januar 1982 om at AT&T skulle skille ut de lokale selskapene; dommer Greene godkjente avtalen med endringer, og saken ble avsluttet 24. august 1982. Oppsplittingen trådte i kraft 1. januar 1984, med sju regionale «Baby Bells» [K1].',
    'The Justice Department sued AT&T in 1974 for using its ownership of the local telephone companies to restrain competition in long distance and equipment. In January 1982 the parties agreed that AT&T would divest the local companies; Judge Greene approved the agreement with modifications, and the case was dismissed on 24 August 1982. The breakup took effect on 1 January 1984, with seven regional “Baby Bells” [K1].',
  ),
  vurdering: to(
    'AT&T eide Western Electric, Bell Labs, Long Lines og 22 lokale selskaper [K1]. Konkurrenter som MCI måtte koble seg til AT&Ts lokale sentraler, men de lokale selskapene var ikke forpliktet til å behandle dem likt med Long Lines og kunne ta høyere priser for tilkobling [K1]. Rundt 1974 hadde de lokale Bell-selskapene over 85 % av lokal telefoni, Long Lines 85 % av fjernsambandet og Western Electric 82 % av utstyret [K3].',
    'AT&T owned Western Electric, Bell Labs, Long Lines and 22 local companies [K1]. Rivals such as MCI had to connect to AT&T’s local exchanges, but the local companies did not have to treat them on an equal basis with Long Lines and could charge them more for connection [K1]. Around 1974 the local Bell companies had over 85% of local service, Long Lines 85% of long distance and Western Electric 82% of equipment [K3].',
  ),
  myndighetensTall: [
    { navn: to('Fjernsamband 1984: AT&T / MCI / Sprint (inntekt)', 'Long distance 1984: AT&T / MCI / Sprint (revenue)'), verdi: '90,1 / 4,5 / 2,7 %; HHI 8 155', verdiEn: '90.1 / 4.5 / 2.7%; HHI 8,155', kilde: ref(K.K2, to('tabell 3.2', 'table 3.2')) },
    { navn: to('Lokale Bell-selskaper, andel av lokal telefoni (ca. 1974)', 'Local Bell companies, share of local service (c. 1974)'), verdi: 'over 85 %', verdiEn: 'over 85%', kilde: ref(K.K3, to('s. 1 og 6', 'pp. 1 and 6')) },
  ],
  kjede: {
    id: 'telefoni-usa-1984',
    navn: 'Fjernsamband → lokal aksess, USA 1984',
    navnEn: 'Long distance → local access, US 1984',
    aar: 1984,
    ledd: [
      {
        id: 'fjern',
        navn: 'Fjernsamband',
        navnEn: 'Long distance',
        marked: 'Fjernsamband i USA',
        markedEn: 'Long-distance telephony in the US',
        aktorer: [
          { id: 'att', navn: 'AT&T Long Lines', andel: 0.901, konsern: 'AT&T', kilde: ld },
          { id: 'mci', navn: 'MCI', andel: 0.045, kilde: ld },
          { id: 'sprint', navn: 'Sprint', andel: 0.027, kilde: ld },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.973,
        restantakelse: 'atomistisk',
        antallTak: 30,
        konkurranseform: 'ukjent',
        kilde: ld,
      },
      {
        id: 'lokal',
        navn: 'Lokal aksess',
        navnEn: 'Local access',
        marked: 'Lokale telefonnett i USA',
        markedEn: 'Local telephone networks in the US',
        aktorer: [{
            id: 'bell',
            navn: 'Lokale Bell-selskaper',
            navnEn: 'Local Bell companies',
            andel: 0.85,
            konsern: 'AT&T',
            anslatt: true,
            kilde: ref(K.K3, to('s. 6: «more than 85%» av lokal telefoni (1974-tall); satt til 85 %.', 'p. 6: “more than 85%” of local service (1974 figures); set to 85%.')),
          },
        ],
        malegrunnlag: 'annet',
        dekningsgrad: 0.85,
        restantakelse: 'atomistisk',
        antallTak: 1500,
        konkurranseform: 'ukjent',
        kilde: ref(K.K3),
      },
    ],
    leddpar: [{ t: 0, tilgang: [{ fra: 'att', til: 'bell', verdi: 1, type: 'eierbinding', kilde: ref(K.K1) }] }],
  },
  scenarier: [
    { id: 'for', navn: to('Før oppsplittingen', 'Before the breakup'), steg: [], beskrivelse: to('AT&T eier både fjernsambandet og de lokale Bell-selskapene; rivalene kan koble seg til, men på dårligere vilkår [K1].', 'AT&T owns both long distance and the local Bell companies; rivals can connect, but on worse terms [K1].') },
    {
      id: 'etter',
      navn: to('Etter oppsplittingen (1984)', 'After the breakup (1984)'),
      steg: [
        { type: 'oppsplitting', ledd: 'lokal', aktor: 'bell', t: 0, nye: RBOC },
      ],
      beskrivelse: to(
        'De lokale selskapene skilles fra AT&T og organiseres i sju regionale holdingselskaper [K1]: Ameritech, Bell Atlantic, BellSouth, NYNEX, Pacific Telesis, Southwestern Bell og U S West, med 10,5–14,6 millioner aksesslinjer hver ved utgangen av 1984 [K4]. Oppsplittingssteget deler Bell-andelen på 85 % mellom de sju etter aksesslinjene og fjerner konsernbindingen over leddparet, så internvolumet mellom AT&T og lokalnettene faller fra om lag 77 % av volumet til null. Hvert selskap ga lokal aksess i sitt eget tidligere område og var der den eneste Bell-leverandøren [K4]. Kindex har ett nasjonalt lokalledd, så de sju regionale markedene står side om side på samme ledd: HHI på lokalleddet faller fra 7 225 til om lag 1 050, og K øker med 1,6 nats. Det er summen av sju regionale monopoler, ikke mer konkurranse lokalt; i sitt område er hvert selskap fortsatt alene. Lenkene fra rivalene var formelt åpne fra før. Endringen i vilkårene for tilgang (friksjonsnivået) krever strømdata Kindex ikke har.',
        'The local companies are separated from AT&T and organised into seven regional holding companies [K1]: Ameritech, Bell Atlantic, BellSouth, NYNEX, Pacific Telesis, Southwestern Bell and U S West, with 10.5–14.6 million access lines each at the end of 1984 [K4]. The breakup step divides the 85% Bell share among the seven by access lines and removes the group binding across the stage pair, so the internal volume between AT&T and the local networks falls from about 77% of volume to zero. Each company provided local access in its own former service area and was the only Bell supplier there [K4]. Kindex has one national local stage, so the seven regional markets sit side by side on the same stage: the HHI at the local stage falls from 7,225 to about 1,050, and K rises by 1.6 nats. That is the sum of seven regional monopolies, not more local competition; within its own area each company is still alone. The rivals’ links were formally open already. The change in the terms of access (the friction level) needs flow data Kindex does not have.',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Etter at de lokale selskapene ble skilt ut og pålagt lik tilgang, falt AT&Ts andel av fjernsambandet fra 90,1 % i 1984 til 44,5 % i 1997, mens MCI vokste til 19,4 %; HHI falt fra 8 155 til 2 508 [K2]. Patenteringen i amerikansk telekom økte med 19 % etter oppsplittingen [K3]. Lokale priser steg, og de regionale selskapene ble etter hvert slått sammen igjen; SBC kjøpte AT&T i 2005 [K1].',
      'After the local companies were separated and required to give equal access, AT&T’s share of long distance fell from 90.1% in 1984 to 44.5% in 1997, while MCI grew to 19.4%; the HHI fell from 8,155 to 2,508 [K2]. Patenting in US telecom rose by 19% after the breakup [K3]. Local rates rose, and the regional companies were gradually merged again; SBC bought AT&T in 2005 [K1].',
    ),
    kilder: [ref(K.K2), ref(K.K3)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'Da tilgangen ble lik, tok rivalene over halvparten av fjernsambandet på 13 år [K2], som bekrefter at kontrollen over lokalnettet holdt dem tilbake. Fallet skyldes også teknologi og regulering, og ingen studie skiller virkningene.',
      'Once access was equal, rivals took more than half of long distance in 13 years [K2], confirming that control of the local network had held them back. The fall also reflects technology and regulation, and no study separates the effects.',
    ),
  },
  kindex: { beslutning: 'bor_undersokes', 
    prediksjon: to(
      'Fjernsambandet har HHI om lag 8 150 og lokalleddet minst 7 225 [K2, K3]. Rivalenes lenker til Bell-selskapene var formelt åpne, så Kindex finner ingen døde lenker. AT&T er integrert langt utenfor den ikke-horisontale trygge havnen: bør undersøkes. Oppsplittingen fjerner internvolumet (om lag 77 % av volumet gikk innen AT&T). Den deler også Bell-selskapene i sju regionale monopoler [K4]; at HHI på det nasjonale lokalleddet da faller til om lag 1 050, er en sammenstilling av sju regioner, ikke mer konkurranse lokalt. Fjernsambandet er uendret fordi rivalenes lenker var åpne. Den ulike tilgangsprisen er friksjon og krever strømdata.',
      'Long distance has an HHI of about 8,150 and the local stage at least 7,225 [K2, K3]. The rivals’ links to the Bell companies were formally open, so Kindex finds no dead links. AT&T is integrated far outside the non-horizontal safe harbour: should be investigated. The breakup removes the internal volume (about 77% of volume stayed within AT&T). It also splits the Bell companies into seven regional monopolies [K4]; that the HHI at the national local stage then falls to about 1,050 reflects seven regions put side by side, not more local competition. Long distance is unchanged because the rivals’ links were open. The unequal access price is friction and needs flow data.',
    ),
    motMyndigheten: to(
      'Delvis enig: Kindex flagger den integrerte monopolstrukturen, men gir ikke grunnlag for oppsplitting, fordi skadeteorien gjaldt ulike vilkår for tilgang [K1], som Kindex bare ser på friksjonsnivået.',
      'Partly agrees: Kindex flags the integrated monopoly structure but gives no grounds for a breakup, because the theory of harm concerned unequal terms of access [K1], which Kindex sees only at the friction level.',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'To ledd: fjernsamband (inntektsandeler 1984) og lokal aksess (Bell-selskapenes andel rundt 1974). Årene er ulike fordi tallene før 1984 ikke er funnet i primærkilder.',
      'Two stages: long distance (revenue shares 1984) and local access (the Bell companies’ share around 1974). The years differ because figures before 1984 have not been found in primary sources.',
    ),
    to(
      'Rivalenes lenker til Bell-selskapene er åpne (verdi 1): de kunne koble seg til, men til høyere pris. Den ulike prisingen er friksjon, ikke stengning.',
      'The rivals’ links to the Bell companies are open (value 1): they could connect, but at a higher price. The unequal pricing is friction, not closure.',
    ),
    to('Utstyrsleddet (Western Electric) er ikke modellert.', 'The equipment stage (Western Electric) is not modelled.'),
    to(
      'Etter oppsplittingen er de sju regionale holdingselskapene egne aktører på det nasjonale lokalleddet, med Bell-andelen på 85 % fordelt etter aksesslinjene ved utgangen av 1984 (anslag i AT&Ts prospekt). Hvert selskap har sin egen region; Kindex har ingen geografisk dimensjon innen et ledd, så lokalleddets HHI og K etter oppsplittingen er en sammenstilling av sju regionale monopoler.',
      'After the breakup the seven regional holding companies are separate firms at the national local stage, with the 85% Bell share divided by access lines at the end of 1984 (estimate in AT&T’s prospectus). Each company has its own region; Kindex has no geographic dimension within a stage, so the local stage’s HHI and K after the breakup are a combination of seven regional monopolies.',
    ),
  ]),
  datakvalitet: to(
    'Fjernsambandsandelene er FCCs egne [K2]. Andelen for de lokale Bell-selskapene er et avrundet tall fra et arbeidsnotat [K3]. Fordelingen på de sju regionale selskapene bygger på aksesslinjene AT&T anslo for utgangen av 1984 [K4]. Domstolens egne tall er ikke hentet.',
    'The long-distance shares are the FCC’s own [K2]. The share for the local Bell companies is a rounded figure from a working paper [K3]. The split among the seven regional companies rests on the access lines AT&T estimated for the end of 1984 [K4]. The court’s own figures have not been retrieved.',
  ),
};
