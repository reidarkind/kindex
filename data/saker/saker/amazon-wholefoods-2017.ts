import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Federal Trade Commission, «Statement of Federal Trade Commission’s Acting Director of the Bureau of Competition on the Agency’s Review of Amazon.com, Inc.’s Acquisition of Whole Foods Market Inc.»', url: 'https://www.ftc.gov/news-events/news/press-releases/2017/08/statement-federal-trade-commissions-acting-director-bureau-competition-agencys-review-amazoncom-incs', dato: '2017-08-23', tekstEn: 'Federal Trade Commission, “Statement of Federal Trade Commission’s Acting Director of the Bureau of Competition on the Agency’s Review of Amazon.com, Inc.’s Acquisition of Whole Foods Market Inc.”' },
  K2: { tekst: 'CNBC, «Amazon and Whole Foods control only a sliver of the grocery market — for now» (GlobalData-tall)', url: 'https://www.cnbc.com/2017/06/16/amazon-whole-foods-control-only-sliver-of-the-grocery-market-for-now.html', dato: '2017-06-16', tekstEn: 'CNBC, “Amazon and Whole Foods control only a sliver of the grocery market — for now” (GlobalData figures)' },
  K3: { tekst: 'The Motley Fool, «Are Whole Foods’ Prices Really Lower Under Amazon?» (Gordon Haskett-kurven)', url: 'https://www.fool.com/investing/2018/09/14/are-whole-foods-prices-really-lower-under-amazon.aspx', dato: '2018-09-14', tekstEn: 'The Motley Fool, “Are Whole Foods’ Prices Really Lower Under Amazon?” (the Gordon Haskett curve)' },
  K4: { tekst: 'Transport Topics / Bloomberg, «Two Years After Amazon Deal, Whole Foods Is Just $10 Cheaper»', url: 'https://ttnews.com/articles/two-years-after-amazon-deal-whole-foods-just-10-cheaper', dato: '2019-07-10', tekstEn: 'Transport Topics / Bloomberg, “Two Years After Amazon Deal, Whole Foods Is Just $10 Cheaper”' },
});
const m = ref(
  K.K2,
  to(
    'GlobalData Retail, anslått andel av mat- og dagligvaresalget i USA, gjengitt av CNBC i juni 2017 (året tallene gjelder, er ikke oppgitt). Ikke tall fra FTC.',
    'GlobalData Retail, estimated share of food and grocery sales in the US, reported by CNBC in June 2017 (the year the figures refer to is not stated). Not FTC figures.',
  ),
);

export const sak: Sak = {
  id: 'amazon-wholefoods-2017',
  tittel: to('Amazon / Whole Foods', 'Amazon / Whole Foods'),
  myndighet: 'ftc',
  aar: 2017,
  dato: '2017-08-23',
  land: 'US',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to('Dagligvarehandel i USA; FTC publiserte ingen markedsavgrensning [K1].', 'Grocery retail in the US; the FTC published no market definition [K1].'),
  sammendrag: to(
    'Amazon kjøpte Whole Foods Market for om lag 13,7 mrd. dollar [K2]. FTC kunngjorde 23. august 2017 at den etter sin undersøkelse ikke ville forfølge saken videre [K1].',
    'Amazon acquired Whole Foods Market for about $13.7bn [K2]. On 23 August 2017 the FTC announced that, after its investigation, it would not pursue the matter further [K1].',
  ),
  vurdering: to(
    'FTC uttalte at den etter undersøkelsen ikke ville forfølge saken videre etter Clayton Act § 7 eller FTC Act § 5, og publiserte ingen andeler eller HHI [K1]. GlobalData Retail anslo i juni 2017 Whole Foods til 1,2 % og Amazon til 0,2 % av mat- og dagligvaresalget i USA, mot 14,5 % for Walmart og 7,2 % for Kroger [K2].',
    'The FTC stated that after its investigation it would not pursue the matter further under Clayton Act section 7 or FTC Act section 5, and published no shares or HHI [K1]. In June 2017 GlobalData Retail put Whole Foods at 1.2% and Amazon at 0.2% of US food and grocery sales, against 14.5% for Walmart and 7.2% for Kroger [K2].',
  ),
  myndighetensTall: [
    { navn: to('FTCs konklusjon', 'FTC conclusion'), verdi: 'ingen videre undersøkelse; ingen tall publisert', verdiEn: 'no further investigation; no figures published', kilde: ref(K.K1) },
    { navn: to('Andeler (GlobalData, juni 2017): Walmart / Kroger / Whole Foods / Amazon', 'Shares (GlobalData, June 2017): Walmart / Kroger / Whole Foods / Amazon'), verdi: '14,5 / 7,2 / 1,2 / 0,2 %', verdiEn: '14.5 / 7.2 / 1.2 / 0.2%', kilde: ref(K.K2) },
  ],
  kjede: {
    id: 'dagligvare-usa-2017',
    navn: 'Dagligvare USA 2017',
    navnEn: 'Groceries US 2017',
    aar: 2017,
    ledd: [
      {
        id: 'dagligvare',
        navn: 'Dagligvarehandel',
        navnEn: 'Grocery retail',
        marked: 'Dagligvarehandel i USA, nasjonalt',
        markedEn: 'Grocery retail in the US, national',
        aktorer: [
          { id: 'walmart', navn: 'Walmart', andel: 0.145, kilde: m },
          { id: 'kroger', navn: 'Kroger', andel: 0.072, kilde: m },
          { id: 'whole-foods', navn: 'Whole Foods Market', andel: 0.012, kilde: m },
          { id: 'amazon', navn: 'Amazon', andel: 0.002, kilde: m },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.231,
        restantakelse: 'atomistisk',
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: m,
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'dagligvare', aktorer: ['amazon', 'whole-foods'], ny: 'amazon' }], beskrivelse: to('Amazon kjøper Whole Foods [K1].', 'Amazon buys Whole Foods [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket: godkjent', 'The decision: cleared'), steg: [{ type: 'horisontal_fusjon', ledd: 'dagligvare', aktorer: ['amazon', 'whole-foods'], ny: 'amazon' }], beskrivelse: to('Som meldt [K1].', 'As notified [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Gordon Haskett fulgte en kurv på om lag 108 varer: i september 2018 var den 0,8 % billigere enn ved kunngjøringen i juni 2017, men 1,3 % dyrere enn da Amazon overtok kjeden [K3]. To år etter oppkjøpet var en kurv på 106 varer i én Whole Foods-butikk i Princeton om lag 10 dollar billigere for Prime-medlemmer og om lag 8 dollar billigere for andre [K4]. Prediksjonen (ingen prisøkning) traff.',
      'Gordon Haskett tracked a basket of about 108 items: in September 2018 it was 0.8% cheaper than at the announcement in June 2017, but 1.3% more expensive than when Amazon took over the chain [K3]. Two years after the deal a 106-item basket in one Whole Foods store in Princeton was about $10 cheaper for Prime members and about $8 cheaper for others [K4]. The prediction (no price increase) was borne out.',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'konkurransen_holdt',
    begrunnelse: to(
      'Prisene i Whole Foods falt litt, ikke opp [K3, K4]. Målingene er en analytikers kurv i én butikk [K4], ikke en ex post-studie.',
      'Whole Foods prices fell slightly rather than rising [K3, K4]. The measurements are an analyst’s basket in one store [K4], not an ex post study.',
    ),
  },
  kindex: { beslutning: 'ingen_grunn_til_inngrep', 
    prediksjon: to(
      'ΔHHI under ett punkt (andeler 1,2 % og 0,2 % [K2]), innenfor EUs trygge havner og under terskelen for granskning i USAs retningslinjer fra 2010. Simulering: snittpris 0,0 %, partene +0,1 % (0,1–0,2). Ingen grunn til inngrep; ingen målbar prisvirkning.',
      'ΔHHI below one point (shares 1.2% and 0.2% [K2]), within the EU safe harbours and below the scrutiny threshold of the 2010 US guidelines. Simulation: average price 0.0%, parties +0.1% (0.1–0.2). No grounds for intervention; no measurable price effect.',
    ),
    motMyndigheten: to(
      'Enig: FTC godkjente uten videre undersøkelse [K1].',
      'Agrees: the FTC cleared without further investigation [K1].',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to('Nasjonalt marked; lokale markeder for økologisk dagligvare er ikke modellert.', 'National market; local markets for organic groceries are not modelled.'),
    to('Resten av markedet (76,9 %) er mange små aktører.', 'The rest of the market (76.9%) is many small firms.'),
    to('Logit med ε 2–4 og utenforandel 2–30 %.', 'Logit with ε 2–4 and outside share 2–30%.'),
  ]),
  datakvalitet: to(
    'FTC publiserte ingen tall [K1]. Andelene er et analysehus’ anslag gjengitt i pressen [K2].',
    'The FTC published no figures [K1]. The shares are an analyst firm’s estimates reported in the press [K2].',
  ),
};
