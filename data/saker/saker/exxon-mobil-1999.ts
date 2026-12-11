import type { Aktor, Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: {
    tekst: 'Federal Trade Commission, «Exxon/Mobil Agree to Largest FTC Divestiture Ever in Order to Settle FTC Antitrust Charges; Settlement Requires Extensive Restructuring and Prevents Merger of Significant Competing U.S. Assets», pressemelding',
    tekstEn: 'Federal Trade Commission, “Exxon/Mobil Agree to Largest FTC Divestiture Ever in Order to Settle FTC Antitrust Charges; Settlement Requires Extensive Restructuring and Prevents Merger of Significant Competing U.S. Assets”, press release',
    url: 'https://www.ftc.gov/opa/1999/11/exxonmobil.htm',
    dato: '1999-11-30',
  },
  K2: {
    tekst: 'Federal Trade Commission, «Analysis of Proposed Consent Order to Aid Public Comment», Exxon Corp. og Mobil Corp., File No. 991-0077',
    tekstEn: 'Federal Trade Commission, “Analysis of Proposed Consent Order to Aid Public Comment”, Exxon Corp. and Mobil Corp., File No. 991-0077',
    url: 'https://www.ftc.gov/sites/default/files/documents/cases/1999/11/exxonmobilana.pdf',
    dato: '1999-11-30',
  },
  K3: {
    tekst: 'Federal Trade Commission, saksside «Exxon Corporation and Mobil Corporation», Docket No. C-3907 (endelig Decision and Order 30. januar 2001)',
    tekstEn: 'Federal Trade Commission, case page “Exxon Corporation and Mobil Corporation”, Docket No. C-3907 (final Decision and Order 30 January 2001)',
    url: 'https://www.ftc.gov/legal-library/browse/cases-proceedings/9910077-exxon-corporation-mobil-corporation',
    dato: '2002-02-01',
  },
  K4: {
    tekst: 'Federal Trade Commission, Office of the Secretary, brev til Charles F. Rule om godkjenning av salget av raffinering og markedsføring i California til Valero Refining Company-California, File No. 991-0077, Docket No. C-3907',
    tekstEn: 'Federal Trade Commission, Office of the Secretary, letter to Charles F. Rule approving the divestiture of California refining and marketing assets to Valero Refining Company-California, File No. 991-0077, Docket No. C-3907',
    url: 'https://www.ftc.gov/system/files/documents/cases/exxon-valero_letter.pdf',
    dato: '2000-05-12',
  },
  K5: {
    tekst: 'Gans, J. S., «Concentration-Based Merger Tests and Vertical Market Structure», Journal of Law and Economics 50(4), 661–681 (fagfellevurdert)',
    tekstEn: 'Gans, J. S., “Concentration-Based Merger Tests and Vertical Market Structure”, Journal of Law and Economics 50(4), 661–681 (peer-reviewed)',
    url: 'https://doi.org/10.1086/519819',
    dato: '2007-11',
  },
  K6: {
    tekst: 'Hendricks, K. og McAfee, R. P., «A Theory of Bilateral Oligopoly», Economic Inquiry 48(2), 391–414 (fagfellevurdert)',
    tekstEn: 'Hendricks, K. and McAfee, R. P., “A Theory of Bilateral Oligopoly”, Economic Inquiry 48(2), 391–414 (peer-reviewed)',
    url: 'https://doi.org/10.1111/j.1465-7295.2009.00241.x',
    dato: '2010-04',
  },
  K7: {
    tekst: 'U.S. General Accounting Office, «Energy Markets: Effects of Mergers and Market Concentration in the U.S. Petroleum Industry», GAO-04-96',
    tekstEn: 'U.S. General Accounting Office, “Energy Markets: Effects of Mergers and Market Concentration in the U.S. Petroleum Industry”, GAO-04-96',
    url: 'https://www.gao.gov/products/gao-04-96',
    dato: '2004-05-17',
  },
  K8: {
    tekst: 'Federal Trade Commission, «Resolving Anticompetitive Concerns, FTC Consent Order Would Allow Merger of Valero Energy and Ultramar», pressemelding',
    tekstEn: 'Federal Trade Commission, “Resolving Anticompetitive Concerns, FTC Consent Order Would Allow Merger of Valero Energy and Ultramar”, press release',
    url: 'https://www.ftc.gov/opa/2001/12/valero.htm',
    dato: '2001-12-18',
  },
  K9: {
    tekst: 'CBS News San Francisco, «Valero will import fuel into the Bay Area after it idles Benicia refinery in April»',
    tekstEn: 'CBS News San Francisco, “Valero will import fuel into the Bay Area after it idles Benicia refinery in April”',
    url: 'https://www.cbsnews.com/sacramento/news/valero-import-fuel-bay-area-after-idling-benicia-refinery-in-april/',
    dato: '2026-01-07',
  },
  K10: {
    tekst: 'Bloomberg Law, «Valero California Refinery Idles All Units Ahead of Closure»',
    tekstEn: 'Bloomberg Law, “Valero California Refinery Idles All Units Ahead of Closure”',
    url: 'https://news.bloomberglaw.com/environment-and-energy/valero-california-refinery-idles-all-units-ahead-of-closure',
    dato: '2026-02-25',
  },
});

const a = ref(
  K.K5,
  to(
    'Tabell 1 (s. 673): andeler av salget av CARB-bensin i California, raffinering og detaljhandel, fra Hendricks og McAfee, som bygger på Leffler og Pulliam (1999). Samme tall står i Hendricks og McAfee (2010), tabell 1.',
    'Table 1 (p. 673): shares of sales of CARB gasoline in California, refining and retailing, from Hendricks and McAfee, based on Leffler and Pulliam (1999). The same figures are in Hendricks and McAfee (2010), table 1.',
  ),
);

/** De sju integrerte raffinør-markedsførerne: aktør på begge ledd i samme konsern [K2]. */
const INTEGRERT: [id: string, navn: string, raffinering: number, detalj: number, konsern: string][] = [
  ['chevron', 'Chevron', 0.264, 0.192, 'Chevron'],
  ['tosco', 'Tosco', 0.215, 0.178, 'Tosco'],
  ['equilon', 'Equilon', 0.166, 0.16, 'Equilon'],
  ['arco', 'ARCO', 0.138, 0.204, 'ARCO'],
  ['mobil', 'Mobil', 0.07, 0.097, 'Mobil'],
  ['exxon', 'Exxon', 0.07, 0.089, 'Exxon'],
  ['ultramar', 'Ultramar Diamond Shamrock', 0.054, 0.068, 'Ultramar Diamond Shamrock'],
];
const integrert = (stadium: 2 | 3): Aktor[] => INTEGRERT.map((r) => ({ id: r[0], navn: r[1], andel: r[stadium], konsern: r[4], kilde: a }));

/** Detaljister uten raffineri i tabellen. Gans skriver «Tasoro»; Hendricks og McAfee skriver «Tesoro». */
const RENE_DETALJISTER: [id: string, navn: string, andel: number][] = [
  ['kern', 'Kern', 0.003],
  ['koch', 'Koch', 0.002],
  ['vitol', 'Vitol', 0.002],
  ['tesoro', 'Tesoro', 0.002],
  ['petrodiamond', 'PetroDiamond', 0.001],
  ['time', 'Time', 0.001],
  ['glencoe', 'Glencoe', 0.001],
];

const eierbinding = ref(
  K.K2,
  to(
    'Eierbinding uten lukking: de integrerte leverer til egne stasjoner, men handler også bensin med hverandre og med uavhengige.',
    'Ownership tie without foreclosure: the integrated firms supply their own stations, but also trade gasoline with each other and with independents.',
  ),
);

export const sak: Sak = {
  id: 'exxon-mobil-1999',
  tittel: to('Exxon / Mobil: CARB-bensin i California', 'Exxon / Mobil: CARB gasoline in California'),
  myndighet: 'ftc',
  saksnummer: 'C-3907',
  aar: 1999,
  dato: '1999-11-30',
  land: 'US',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to(
    'Raffinering og markedsføring av CARB-bensin i California, ett marked etter FTCs avgrensning [K2]. CARB-bensin er bensin laget etter de strenge miljøkravene til California Air Resources Board [K2].',
    'Refining and marketing of CARB gasoline in California, one market as the FTC defined it [K2]. CARB gasoline is gasoline made to the strict pollution specifications of the California Air Resources Board [K2].',
  ),
  sammendrag: to(
    'Exxon og Mobil, to av verdens største integrerte oljeselskaper, fusjonerte i 1999 [K2]. FTC godtok 30. november 1999 et forlik med det største salget av eiendeler i FTCs historie, blant annet om lag 2 431 bensinstasjoner i hele USA [K1]. I California måtte Exxon selge raffineriet i Benicia og hele sin bensinmarkedsføring i staten [K1, K2]. Det endelige vedtaket kom 30. januar 2001 [K3]. FTC godkjente 12. mai 2000 salget av raffineriet og markedsføringen i California til Valero [K4].',
    'Exxon and Mobil, two of the world’s largest integrated oil companies, merged in 1999 [K2]. On 30 November 1999 the FTC accepted a settlement with the largest divestiture in FTC history, including about 2,431 gasoline stations across the US [K1]. In California, Exxon had to sell its Benicia refinery and all of its gasoline marketing in the state [K1, K2]. The final order followed on 30 January 2001 [K3]. On 12 May 2000 the FTC approved the sale of the California refining and marketing assets to Valero [K4].',
  ),
  vurdering: to(
    'Over 95 % av CARB-bensinen i California ble raffinert av sju selskaper: Chevron, Tosco, Equilon, ARCO, Exxon, Mobil og Ultramar Diamond Shamrock [K2]. De sju kontrollerte også over 90 % av detaljsalget gjennom stasjoner under egne merker [K2]. FTC fant at raffinering og markedsføring var tett integrert, og at det var den vertikale integrasjonen og mangelen på uavhengige kjøpere av import, ikke kostnaden ved import, som holdt raffinerier utenfor vestkysten ute [K2]. Målt i raffineringskapasitet ville HHI for CARB-bensin på vestkysten øke med 171 til 1 699, øverst i det moderat konsentrerte området [K2]. Skadeteorien var samordning: varen er ensartet, prisene er offentlige, og de integrerte følger med på hverandres stasjonspriser [K2]. En prisøkning på 1 % ville koste forbrukerne i California over 100 millioner dollar i året [K1, K2].',
    'More than 95% of the CARB gasoline in California was refined by seven firms: Chevron, Tosco, Equilon, ARCO, Exxon, Mobil and Ultramar Diamond Shamrock [K2]. The seven also controlled more than 90% of retail sales through stations under their own brands [K2]. The FTC found that refining and marketing were tightly integrated, and that vertical integration and the lack of independent import customers, not the cost of imports, kept refineries outside the West Coast out [K2]. Measured by refining capacity, the HHI for CARB gasoline on the West Coast would rise by 171 to 1,699, at the high end of the moderately concentrated range [K2]. The theory of harm was coordination: the product is homogeneous, prices are public, and the integrated firms monitor each other’s station prices [K2]. A 1% price increase would cost California consumers more than $100 million a year [K1, K2].',
  ),
  myndighetensTall: [
    { navn: to('HHI, raffineringskapasitet for CARB-bensin på vestkysten', 'HHI, CARB gasoline refining capacity on the West Coast'), verdi: '+171 til 1 699', verdiEn: '+171 to 1,699', kilde: ref(K.K2, to('s. 10', 'p. 10')) },
    { navn: to('De sju raffinør-markedsførerne', 'The seven refiner-marketers'), verdi: 'over 95 % av raffineringen, over 90 % av detaljsalget', verdiEn: 'over 95% of refining, over 90% of retail sales', kilde: ref(K.K2, to('s. 8–9', 'pp. 8–9')) },
    { navn: to('Kostnad ved 1 % prisøkning', 'Cost of a 1% price increase'), verdi: 'over 100 mill. dollar i året', verdiEn: 'over $100 million a year', kilde: ref(K.K2, to('s. 10', 'p. 10')) },
    { navn: to('Salg i California', 'Divestiture in California'), verdi: 'Benicia-raffineriet; om lag 85 egne eller leide stasjoner og leveringsavtaler for om lag 275 til', verdiEn: 'the Benicia refinery; about 85 owned or leased stations and supply agreements for about 275 more', kilde: ref(K.K2, to('s. 18', 'p. 18')) },
  ],
  kjede: {
    id: 'carb-bensin-california-1999',
    navn: 'CARB-bensin California 1999',
    navnEn: 'CARB gasoline California 1999',
    aar: 1999,
    ledd: [
      {
        id: 'raffinering',
        navn: 'Raffinering',
        navnEn: 'Refining',
        marked: 'Raffinering av CARB-bensin, California',
        markedEn: 'Refining of CARB gasoline, California',
        aktorer: [...integrert(2), { id: 'paramount', navn: 'Paramount', andel: 0.023, kilde: a }],
        malegrunnlag: 'volum',
        dekningsgrad: 1,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
      {
        id: 'detalj',
        navn: 'Detaljhandel',
        navnEn: 'Retail',
        marked: 'Detaljsalg av CARB-bensin, California',
        markedEn: 'Retail sales of CARB gasoline, California',
        aktorer: [...integrert(3), ...RENE_DETALJISTER.map(([id, navn, andel]) => ({ id, navn, andel, kilde: a }))],
        malegrunnlag: 'volum',
        dekningsgrad: 1,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
    ],
    leddpar: [{ t: 0, tilgang: INTEGRERT.map(([id]) => ({ fra: id, til: id, verdi: 1, type: 'eierbinding' as const, kilde: eierbinding })) }],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt fusjon', 'Notified merger'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'raffinering', aktorer: ['exxon', 'mobil'], ny: 'exxonmobil' },
        { type: 'horisontal_fusjon', ledd: 'detalj', aktorer: ['exxon', 'mobil'], ny: 'exxonmobil' },
      ],
      beskrivelse: to(
        'Exxon og Mobil slås sammen på begge ledd [K2]. Det sammenslåtte selskapet er integrert som før, uten lukking: FTC undersøkte samordning, ikke at rivaler ble stengt ute [K2].',
        'Exxon and Mobil merge at both stages [K2]. The merged firm stays integrated as before, without foreclosure: the FTC examined coordination, not rivals being shut out [K2].',
      ),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: Exxons virksomhet i California selges til Valero', 'The decision: Exxon’s California business sold to Valero'),
      steg: [
        { type: 'salg', ledd: 'raffinering', selger: 'exxon', kjoper: 'valero', andel: 0.07, navn: 'Valero' },
        { type: 'salg', ledd: 'detalj', selger: 'exxon', kjoper: 'valero', andel: 0.089, navn: 'Valero' },
        { type: 'vertikal_integrasjon', t: 0, oppstrom: 'valero', nedstrom: 'valero', konsern: 'Valero', lukking: 'ingen' },
      ],
      beskrivelse: to(
        'Exxon selger Benicia-raffineriet og hele markedsføringen i California [K2], og Valero overtar begge [K4]. Mobil blir værende alene i staten, så fusjonen endrer ikke andelene i California. Hele Exxon-andelen flyttes på begge ledd; tabellen skiller ikke Benicia fra resten av Exxons raffinering i California, og FTC sa at salget fjernet overlappet i raffinering [K2, K5].',
        'Exxon sells the Benicia refinery and all of its California marketing [K2], and Valero takes over both [K4]. Mobil stays on its own in the state, so the merger leaves the California shares unchanged. The whole Exxon share moves at both stages; the table does not separate Benicia from the rest of Exxon’s California refining, and the FTC said the sale removed the refining overlap [K2, K5].',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'GAO anslo i 2004 hvordan åtte oljefusjoner påvirket engrosprisene på bensin [K7]. For Exxon/Mobil fant GAO om lag 4–5 cent per gallon høyere pris på vanlig bensin og 1–2 cent på reformulert bensin, men bare i byer på øst- og golfkysten [K7]. GAO hadde ingen data for Exxon/Mobil i California, og målte Exxon/Mobil med salgene FTC krevde [K7]. FTC kritiserte modellene i GAO-rapporten [K7]. Exxons virksomhet i California havnet hos Valero [K4]. I 2001 kjøpte Valero Ultramar Diamond Shamrock, en annen av de sju, og FTC krevde at Valero solgte Ultramars Golden Eagle-raffineri og 70 stasjoner i Nord-California [K8]. Valero stengte prosessanleggene i Benicia i februar 2026, ifølge Wood Mackenzie-data, og ventet å importere mer bensin til Bay Area [K9, K10].',
      'In 2004 the GAO estimated how eight oil mergers affected wholesale gasoline prices [K7]. For Exxon/Mobil it found prices about 4–5 cents per gallon higher for conventional gasoline and 1–2 cents for reformulated gasoline, but only in cities on the East and Gulf Coasts [K7]. The GAO had no data for Exxon/Mobil in California, and measured Exxon/Mobil with the divestitures the FTC required [K7]. The FTC criticised the models in the GAO report [K7]. Exxon’s California business went to Valero [K4]. In 2001 Valero bought Ultramar Diamond Shamrock, another of the seven, and the FTC required Valero to sell Ultramar’s Golden Eagle refinery and 70 stations in Northern California [K8]. Valero idled the processing units at Benicia in February 2026, according to Wood Mackenzie data, and expected to import more gasoline into the Bay Area [K9, K10].',
    ),
    kilder: [ref(K.K7, to('s. 10, 87–88, 221', 'pp. 10, 87–88, 221')), ref(K.K8), ref(K.K9), ref(K.K10)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Det finnes ingen ex post-studie av Exxon/Mobil i California. GAOs anslag for Exxon/Mobil gjelder østkysten og golfkysten, ikke CARB-bensin, og FTC bestred metoden [K7]. Raffineriet Exxon solgte, var i drift hos Valero til 2026 [K4, K9, K10].',
      'There is no ex post study of Exxon/Mobil in California. The GAO’s estimates for Exxon/Mobil concern the East and Gulf Coasts, not CARB gasoline, and the FTC disputed the method [K7]. The refinery Exxon sold was run by Valero until 2026 [K4, K9, K10].',
    ),
    hvorforUavklart: to(
      'Manglende data: GAO hadde ingen rack-data for Exxon/Mobil i California, så ingen studie har målt prisvirkningen der [K7]. Prisene på CARB-bensin ble også drevet av driftsstans ved raffineriene og av andre fusjoner i samme periode [K7, K8].',
      'Missing data: the GAO had no rack data for Exxon/Mobil in California, so no study has measured the price effect there [K7]. CARB gasoline prices were also driven by refinery outages and by other mergers in the same period [K7, K8].',
    ),
    avgjorende: {
      svekket: to(
        'en studie av engrosprisene på CARB-bensin fant at marginene i California steg etter fusjonen i 2000, mer enn i sammenlignbare markeder og mer enn driftsstans forklarer, slik GAO fant for Exxon/Mobil på øst- og golfkysten [K7]',
        'a study of CARB wholesale prices found that California margins rose after the merger in 2000, more than in comparable markets and more than outages explain, as the GAO found for Exxon/Mobil on the East and Gulf Coasts [K7]',
      ),
      holdt: to(
        'en studie av engrosprisene på CARB-bensin fant ingen endring i marginene i California etter at Valero overtok Benicia og Exxons stasjoner i 2000, slik Hendricks og McAfee spådde for et salg av raffineriet [K4, K6]',
        'a study of CARB wholesale prices found no change in California margins after Valero took over Benicia and Exxon’s stations in 2000, as Hendricks and McAfee predicted for a refinery sale [K4, K6]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'Med andelene i Gans’ tabell [K5]: raffinering ΔHHI 98 til 1 856 og detaljhandel ΔHHI 173 til 1 750. Begge er utenfor den trygge havnen i USAs retningslinjer fra 1992 og bør granskes, men under presumpsjonsgrensen. Simulering: snittpris +0,4 % (0,2–0,5) i raffinering og +0,7 % (0,3–0,9) i detaljhandel; partene +2,3 % og +3,2 %. Fusjonen stenger ingen lenker, og de uavhengige detaljistene møter HHI 1 758 før og 1 856 etter blant raffinørene, under 2 500. Under grensen på 5 % for snittprisen: bør undersøkes.',
      'With the shares in Gans’ table [K5]: refining ΔHHI 98 to 1,856 and retail ΔHHI 173 to 1,750. Both are outside the safe harbour of the 1992 US guidelines and warrant scrutiny, but below the presumption threshold. Simulation: average price +0.4% (0.2–0.5) in refining and +0.7% (0.3–0.9) in retail; parties +2.3% and +3.2%. The merger closes no links, and the independent retailers face an HHI of 1,758 before and 1,856 after among the refiners, below 2,500. Below the 5% threshold for the average price: should be investigated.',
    ),
    motMyndigheten: to(
      'Enig om retningen: FTC gransket saken og krevde salg [K1, K2], og Kindex ville bedt om undersøkelse. FTC regnet HHI på raffineringskapasitet på vestkysten og kom til +171 til 1 699 [K2]; Kindex bruker salgsandeler i California og får +98 i raffinering, men +173 i detaljhandel. FTCs skadeteori var samordning og integrasjon som stenger import ute [K2]; det fanger verken simuleringen eller rival-HHI. Vedtaket fjerner overlappet i California helt [K2]; Hendricks og McAfee fant at salg av raffineriet alene ville fjerne nesten hele prisøkningen [K6].',
      'Agrees on the direction: the FTC investigated and required divestitures [K1, K2], and Kindex would have asked for an investigation. The FTC computed the HHI on West Coast refining capacity and got +171 to 1,699 [K2]; Kindex uses California sales shares and gets +98 in refining, but +173 in retail. The FTC’s theory of harm was coordination and integration that keeps imports out [K2]; neither the simulation nor the rival HHI captures that. The decision removes the California overlap entirely [K2]; Hendricks and McAfee found that selling the refinery alone would remove nearly all of the price increase [K6].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'To ledd: raffinering og detaljhandel av CARB-bensin i California, med andelene av salget i Gans’ tabell 1 [K5]. Tabellen summerer til 100 % på begge ledd, så det er ingen uobservert rest.',
      'Two stages: refining and retailing of CARB gasoline in California, with the sales shares in Gans’ table 1 [K5]. The table sums to 100% at both stages, so there is no unobserved rest.',
    ),
    to(
      'De sju store raffinørene eier også stasjoner og er satt som konsern på begge ledd. De leverer til egne stasjoner, men lenkene til andre er åpne: det finnes et engrosmarked for umerket bensin og bytteavtaler mellom raffinørene, og Exxon solgte mye av raffineriproduksjonen til uavhengige [K2, K6].',
      'The seven large refiners also own stations and are set as groups at both stages. They supply their own stations, but the links to others are open: there is a wholesale market for unbranded gasoline and swaps between refiners, and Exxon sold much of its refinery output to independents [K2, K6].',
    ),
    to(
      'Andelene er salg fra Leffler og Pulliam (1999), ikke FTCs tall. FTC målte raffinering med kapasitet på vestkysten og publiserte ingen andeler per selskap.',
      'The shares are sales from Leffler and Pulliam (1999), not FTC figures. The FTC measured refining by West Coast capacity and published no shares per firm.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 % på begge ledd. Bensin fra raffineriene er en ensartet vare, så logit er en grov tilnærming på raffineringsleddet. Simuleringen er ensidig og fanger ikke samordning, som var FTCs skadeteori.',
      'Logit with ε 2–4 and outside share 2–30% at both stages. Refinery gasoline is a homogeneous product, so logit is a rough approximation at the refining stage. The simulation is unilateral and does not capture coordination, which was the FTC’s theory of harm.',
    ),
    to(
      'Vedtaksscenariet flytter hele Exxons andel på begge ledd til Valero. Stasjonene Exxon bare hadde leveringsavtaler med, regnes som Exxons detaljsalg.',
      'The decision scenario moves Exxon’s whole share at both stages to Valero. Stations Exxon only had supply agreements with are counted as Exxon’s retail sales.',
    ),
  ]),
  datakvalitet: to(
    'FTC publiserte bare HHI for raffineringskapasitet på vestkysten, ikke andeler [K2]. Andelene er forskernes salgstall for California [K5, K6], som de selv kaller omtrentlige [K6].',
    'The FTC published only the HHI for West Coast refining capacity, not shares [K2]. The shares are the researchers’ sales figures for California [K5, K6], which they themselves call approximate [K6].',
  ),
};
