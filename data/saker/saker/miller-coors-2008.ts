import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'U.S. Department of Justice, «Statement of the Department of Justice’s Antitrust Division on Its Decision to Close Its Investigation of the Joint Venture Between SABMiller plc and Molson Coors Brewing Company», pressemelding 08-503', tekstEn: 'U.S. Department of Justice, “Statement of the Department of Justice’s Antitrust Division on Its Decision to Close Its Investigation of the Joint Venture Between SABMiller plc and Molson Coors Brewing Company”, press release 08-503', url: 'https://www.justice.gov/archive/opa/pr/2008/June/08-ag-503.html', dato: '2008-06-05' },
  K2: { tekst: 'Ashenfelter, O., Hosken, D. og Weinberg, M., «Efficiencies Brewed: Pricing and Consolidation in the U.S. Beer Industry», arbeidspapir 14. august 2013, også utgitt som NBER Working Paper 19353 (tabell 1)', tekstEn: 'Ashenfelter, O., Hosken, D. and Weinberg, M., “Efficiencies Brewed: Pricing and Consolidation in the U.S. Beer Industry”, working paper 14 August 2013, also published as NBER Working Paper 19353 (table 1)', url: 'https://www.ftc.gov/sites/default/files/documents/public_events/Federal%20Trade%20Commission%20Microeconomics%20Conference/weinberg.pdf', dato: '2013-08-14' },
  K3: { tekst: 'Ashenfelter, O., Hosken, D. og Weinberg, M., «Efficiencies Brewed: Pricing and Consolidation in the US Beer Industry», RAND Journal of Economics 46(2), 328–361 (fagfellevurdert)', tekstEn: 'Ashenfelter, O., Hosken, D. and Weinberg, M., “Efficiencies Brewed: Pricing and Consolidation in the US Beer Industry”, RAND Journal of Economics 46(2), 328–361 (peer-reviewed)', url: 'https://doi.org/10.1111/1756-2171.12092', dato: '2015' },
  K4: { tekst: 'Miller, N. H. og Weinberg, M. C., «Understanding the Price Effects of the MillerCoors Joint Venture», Econometrica 85(6), 1763–1791 (fagfellevurdert)', tekstEn: 'Miller, N. H. and Weinberg, M. C., “Understanding the Price Effects of the MillerCoors Joint Venture”, Econometrica 85(6), 1763–1791 (peer-reviewed)', url: 'https://doi.org/10.3982/ECTA13333', dato: '2017-11' },
});

const a = ref(
  K.K2,
  to(
    'Tabell 1: nasjonale omsetningsandeler for øl i dagligvarekanalen (IRI-skannerdata, 48 regioner), januar–mai 2008. Anslag fra skannerdata, ikke leveranser.',
    'Table 1: national revenue shares for beer in the grocery channel (IRI scanner data, 48 regions), January–May 2008. Estimates from scanner data, not shipments.',
  ),
);

export const sak: Sak = {
  id: 'miller-coors-2008',
  tittel: to('Miller / Coors (MillerCoors)', 'Miller / Coors (MillerCoors)'),
  myndighet: 'doj',
  aar: 2008,
  dato: '2008-06-05',
  land: 'US',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Øl i USA. DOJ publiserte ingen markedsavgrensning; studiene bruker nasjonale og regionale omsetningsandeler [K1, K2].',
    'Beer in the United States. The DOJ published no market definition; the studies use national and regional revenue shares [K1, K2].',
  ),
  sammendrag: to(
    'SABMiller og Molson Coors slo sammen ølvirksomheten i USA og Puerto Rico i fellesforetaket MillerCoors. DOJ avsluttet etterforskningen 5. juni 2008 uten tiltak [K1].',
    'SABMiller and Molson Coors combined their beer operations in the United States and Puerto Rico in the MillerCoors joint venture. The DOJ closed its investigation on 5 June 2008 without remedies [K1].',
  ),
  vurdering: to(
    'Etter åtte måneders etterforskning fant DOJ at fellesforetaket neppe ville begrense konkurransen vesentlig [K1]. Hovedgrunnen var store, etterprøvde kostnadsbesparelser i produksjon og distribusjon, også i variable kostnader, som skulle gjøre MillerCoors til en mer effektiv konkurrent [K1]. DOJ publiserte ingen andeler [K1]. Ifølge senere forskning hadde Anheuser-Busch 36,5 %, Miller 17,5 % og Coors 11,0 % av omsetningen i dagligvare før fusjonen; HHI var 1 953 (om lag 2 000), og den beregnede økningen 382 [K2].',
    'After an eight-month investigation the DOJ found that the joint venture was not likely to lessen competition substantially [K1]. The main reason was large, verified cost savings in production and distribution, including variable costs, that would make MillerCoors a more effective competitor [K1]. The DOJ published no shares [K1]. According to later research, Anheuser-Busch had 36.5%, Miller 17.5% and Coors 11.0% of grocery revenue before the merger; the HHI was 1,953 (about 2,000), and the predicted increase 382 [K2].',
  ),
  myndighetensTall: [
    { navn: to('DOJs konklusjon', 'DOJ conclusion'), verdi: 'neppe vesentlig konkurransebegrensning; store besparelser; ingen tall publisert', verdiEn: 'unlikely to substantially lessen competition; large savings; no figures published', kilde: ref(K.K1) },
    { navn: to('Andeler før (forskning): ABI / Miller / Coors / Modelo / Heineken', 'Shares before (research): ABI / Miller / Coors / Modelo / Heineken'), verdi: '36,52 / 17,45 / 10,95 / 9,94 / 8,68 %', verdiEn: '36.52 / 17.45 / 10.95 / 9.94 / 8.68%', kilde: ref(K.K2, to('tabell 1', 'table 1')) },
  ],
  kjede: {
    id: 'ol-usa-2008',
    navn: 'Øl USA 2008',
    navnEn: 'Beer USA 2008',
    aar: 2008,
    ledd: [
      {
        id: 'ol',
        navn: 'Bryggerier',
        navnEn: 'Brewers',
        marked: 'Øl i USA, nasjonalt, omsetning i dagligvare',
        markedEn: 'Beer in the USA, national, grocery sales',
        aktorer: [
          { id: 'abi', navn: 'Anheuser-Busch', andel: 0.3652, kilde: a },
          { id: 'miller', navn: 'Miller (SABMiller)', andel: 0.1745, kilde: a },
          { id: 'coors', navn: 'Molson Coors', andel: 0.1095, kilde: a },
          { id: 'modelo', navn: 'Grupo Modelo', andel: 0.0994, kilde: a },
          { id: 'heineken', navn: 'Heineken', andel: 0.0868, kilde: a },
          { id: 'inbev', navn: 'InBev', andel: 0.0299, kilde: a },
          { id: 'boston', navn: 'Boston Beer', andel: 0.0188, kilde: a },
          { id: 'diageo', navn: 'Diageo-Guinness', andel: 0.0175, kilde: a },
          { id: 'pabst', navn: 'Pabst', andel: 0.016, kilde: a },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.9176,
        restantakelse: 'atomistisk',
        antallTak: 500,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt fellesforetak', 'Notified joint venture'), steg: [{ type: 'horisontal_fusjon', ledd: 'ol', aktorer: ['miller', 'coors'], ny: 'millercoors' }], beskrivelse: to('Miller og Coors slår sammen virksomheten i USA [K1].', 'Miller and Coors combine their US operations [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket: ingen tiltak', 'The decision: no remedies'), steg: [{ type: 'horisontal_fusjon', ledd: 'ol', aktorer: ['miller', 'coors'], ny: 'millercoors' }], beskrivelse: to('Som meldt [K1].', 'As notified [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Miller og Weinberg (Econometrica 2017) fant en brå økning i butikkprisene rett etter fusjonen, både for MillerCoors og for den nærmeste konkurrenten Anheuser-Busch, absolutt og mot importøl [K4]. Økningen kan ikke forklares med ensidige virkninger alene; den passer med at fusjonen la til rette for samordning mellom MillerCoors og Anheuser-Busch, med priser 6–8 % og påslag 17–18 % over nivået ved ensidig prissetting (Nash–Bertrand) [K4]. Studien finner også store kostnadsbesparelser, slik DOJ ventet, og at samlet overskudd økte mens forbrukerne tapte [K4]. Ashenfelter, Hosken og Weinberg (RAND 2015) fant at økt konsentrasjon i snitt løftet prisene om lag 2 %, motvirket av en nesten like stor effektivitetsgevinst [K3].',
      'Miller and Weinberg (Econometrica 2017) found an abrupt rise in retail prices just after the merger, both for MillerCoors and for its closest rival Anheuser-Busch, in absolute terms and against imported beer [K4]. The rise cannot be explained by unilateral effects alone; it fits the merger facilitating coordination between MillerCoors and Anheuser-Busch, with prices 6–8% and markups 17–18% above the level under unilateral (Nash–Bertrand) pricing [K4]. The study also finds large cost savings, as the DOJ expected, and that total surplus rose while consumers lost [K4]. Ashenfelter, Hosken and Weinberg (RAND 2015) found that higher concentration raised prices by about 2% on average, offset by an almost equal efficiency gain [K3].',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'Den fagfellevurderte strukturstudien finner prisøkning og samordning mellom de to største etter fusjonen [K4]. Funnene er ikke entydige: studien av regionale forskjeller finner at besparelsene i snitt veide opp for konsentrasjonen, men Miller og Weinberg finner i tillegg en felles prisøkning på om lag 4 % i alle regioner som regionale forskjeller i konsentrasjon og besparelser ikke forklarer [K3, K4]. DOJ fikk rett i at besparelsene var reelle [K1, K4].',
      'The peer-reviewed structural study finds price increases and coordination between the two largest firms after the merger [K4]. The findings are not unanimous: the study of regional variation finds that the savings on average offset the concentration, but Miller and Weinberg also find a common price rise of about 4% across all regions that regional differences in concentration and savings do not explain [K3, K4]. The DOJ was right that the savings were real [K1, K4].',
    ),
    avgjorende: {
      svekket: to(
        'studier med data for årene etter fusjonen viste at prisene til MillerCoors og Anheuser-Busch ble liggende over nivået ved ensidig prissetting, slik Miller og Weinberg fant rett etter fusjonen [K4]',
        'studies with data for the years after the merger showed that MillerCoors and Anheuser-Busch prices stayed above the level under unilateral pricing, as Miller and Weinberg found just after the merger [K4]',
      ),
      holdt: to(
        'den felles prisøkningen på om lag 4 % i alle regioner viste seg å skyldes kostnader eller etterspørsel som traff all øl, slik at besparelsene veide opp for konsentrasjonen, som Ashenfelter, Hosken og Weinberg fant i snitt [K3, K4]',
        'the common price rise of about 4% across all regions turned out to stem from costs or demand affecting all beer, so that the savings offset the concentration, as Ashenfelter, Hosken and Weinberg found on average [K3, K4]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'ΔHHI 382 til 2 333 med forskernes andeler [K2], over presumpsjonsgrensen i USAs retningslinjer fra 1992 (HHI over 1 800 og økning over 100). Simulering: snittpris +1,6 % (0,7–2,2), partene +4,7 % (2,3–6,5), tap 1,5 % av omsetningen (0,7–2,2); kompenserende kostnadsreduksjon 6,1 %. Under grensen på 5 % for snittprisen: bør undersøkes.',
      'ΔHHI 382 to 2,333 with the researchers’ shares [K2], above the presumption threshold of the 1992 US guidelines (HHI above 1,800 and increase above 100). Simulation: average price +1.6% (0.7–2.2), parties +4.7% (2.3–6.5), loss 1.5% of revenue (0.7–2.2); compensating cost reduction 6.1%. Below the 5% threshold for the average price: should be investigated.',
    ),
    motMyndigheten: to(
      'Strengere enn myndigheten: DOJ avsluttet uten tiltak [K1], mens Kindex ville bedt om undersøkelse. Kindex sier ingenting om besparelsene, som DOJ la vekt på [K1], og simuleringen fanger ikke samordning, som var det ettertiden fant [K4].',
      'Stricter than the authority: the DOJ closed without remedies [K1], whereas Kindex would have asked for an investigation. Kindex says nothing about the savings the DOJ relied on [K1], and the simulation does not capture coordination, which is what hindsight found [K4].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Nasjonalt marked; regionale markeder (48 og 39 regioner i studiene) er ikke modellert.',
      'National market; regional markets (48 and 39 regions in the studies) are not modelled.',
    ),
    to(
      'Andelene er omsetning i dagligvare fra skannerdata, ikke alle salgskanaler.',
      'The shares are grocery sales from scanner data, not all sales channels.',
    ),
    to(
      'Resten (8,2 %) er mange små bryggerier, høyst 500 aktører i alt.',
      'The rest (8.2%) is many small brewers, at most 500 firms in total.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %. Simuleringen er ensidig og fanger ikke samordning, som var funnet i ettertid.',
      'Logit with ε 2–4 and outside share 2–30%. The simulation is unilateral and does not capture coordination, which was found afterwards.',
    ),
  ]),
  datakvalitet: to(
    'DOJ publiserte ingen tall [K1]. Andelene er forskernes anslag fra skannerdata i dagligvare [K2].',
    'The DOJ published no figures [K1]. The shares are the researchers’ estimates from grocery scanner data [K2].',
  ),
};
