import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Federal Trade Commission, Opinion of the Commission, In the Matter of Evanston Northwestern Healthcare Corporation, Docket No. 9315', url: 'https://www.ftc.gov/sites/default/files/documents/cases/2007/08/070806opinion.pdf', dato: '2007-08-06', tekstEn: 'Federal Trade Commission, Opinion of the Commission, In the Matter of Evanston Northwestern Healthcare Corporation, Docket No. 9315' },
  K2: { tekst: 'Federal Trade Commission, Initial Decision (Administrative Law Judge Stephen J. McGuire), Docket No. 9315, avsagt 17. oktober 2005, offentlig versjon datert 20. oktober 2005', url: 'https://www.ftc.gov/sites/default/files/documents/cases/2005/10/051021idtextversion.pdf', dato: '2005-10-17', tekstEn: 'Federal Trade Commission, Initial Decision (Administrative Law Judge Stephen J. McGuire), Docket No. 9315, issued 17 October 2005, public version dated 20 October 2005' },
  K3: { tekst: 'Federal Trade Commission, Final Order, Docket No. 9315', url: 'https://www.ftc.gov/sites/default/files/documents/cases/2008/04/080424finalorder.pdf', dato: '2008-04-24', tekstEn: 'Federal Trade Commission, Final Order, Docket No. 9315' },
  K4: { tekst: 'Haas-Wilson, D. og Garmon, C., «Hospital Mergers and Competitive Effects: Two Retrospective Analyses», International Journal of the Economics of Business 18(1), 17–32 (fagfellevurdert)', url: 'https://doi.org/10.1080/13571516.2011.542952', dato: '2011', tekstEn: 'Haas-Wilson, D. and Garmon, C., “Hospital Mergers and Competitive Effects: Two Retrospective Analyses”, International Journal of the Economics of Business 18(1), 17–32 (peer-reviewed)' },
  K5: { tekst: 'Haas-Wilson, D. og Garmon, C., «Two Hospital Mergers on Chicago’s North Shore: A Retrospective Study», FTC Bureau of Economics Working Paper 294', url: 'https://www.ftc.gov/sites/default/files/documents/reports/two-hospital-mergers-chicago%E2%80%99s-north-shore-retrospective-study/wp294_0.pdf', dato: '2009-01', tekstEn: 'Haas-Wilson, D. and Garmon, C., “Two Hospital Mergers on Chicago’s North Shore: A Retrospective Study”, FTC Bureau of Economics Working Paper 294' },
});

const a = ref(
  K.K2,
  to(
    'Initial Decision, funn 322 (s. 43): andel av netto inntekt fra innleggelser 1999 (Medicare Cost Reports) i dommerens marked med sju sykehus.',
    'Initial Decision, finding 322 (p. 43): share of net inpatient revenue 1999 (Medicare Cost Reports) in the judge’s market with seven hospitals.',
  ),
);

export const sak: Sak = {
  id: 'evanston-highland-park-2000',
  tittel: to('Evanston Northwestern / Highland Park Hospital', 'Evanston Northwestern / Highland Park Hospital'),
  myndighet: 'ftc',
  saksnummer: 'Docket No. 9315',
  aar: 2000,
  dato: '2000-01-01',
  land: 'US',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Akutte sykehustjenester med innleggelse, solgt til helseforsikrere (managed care), i nordlige forsteder til Chicago. Dommeren brukte et marked med sju sykehus; Kommisjonen fant at området rundt ENHs tre sykehus var et relevant marked [K1, K2].',
    'General acute-care inpatient hospital services sold to managed-care organisations in Chicago’s northern suburbs. The judge used a seven-hospital market; the Commission found that the area around ENH’s three hospitals was a relevant market [K1, K2].',
  ),
  sammendrag: to(
    'Evanston Northwestern Healthcare (ENH), som eide sykehusene i Evanston og Glenbrook, kjøpte Highland Park Hospital med virkning fra 1. januar 2000 [K2, K5]. FTC grep ikke inn før gjennomføringen [K1]. I 2002 tok FTC opp fusjonen i et program for etterprøving av gjennomførte sykehusfusjoner, og i 2004 kom klagen [K1, K5]. Kommisjonen fant i 2007 at fusjonen var ulovlig, men påla ikke salg av sykehuset [K1].',
    'Evanston Northwestern Healthcare (ENH), which owned the Evanston and Glenbrook hospitals, acquired Highland Park Hospital with effect from 1 January 2000 [K2, K5]. The FTC did not challenge the deal before it closed [K1]. In 2002 the FTC took up the merger in a programme to review consummated hospital mergers, and the complaint followed in 2004 [K1, K5]. In 2007 the Commission found the merger unlawful, but did not order the hospital sold [K1].',
  ),
  vurdering: to(
    'Fusjonen ble gjennomført uten inngrep; Kommisjonen tok ut klage først fire år etter gjennomføringen [K1]. I dommerens marked med sju sykehus hadde ENH 28,2 % og Highland Park 6,8 % i 1999; HHI var 2 355 før og 2 739 etter, en økning på 384 [K2]. Kommisjonen fant i 2007 at fusjonen hadde gitt ENH markedsmakt, og at prisene til forsikrerne steg med minst 9–10 % [K1]. Tiltaket ble atferdsbasert: separate forhandlingsteam for Highland Park og de andre sykehusene [K3].',
    'The merger closed without intervention; the Commission issued its complaint only four years after the transaction closed [K1]. In the judge’s seven-hospital market ENH had 28.2% and Highland Park 6.8% in 1999; the HHI was 2,355 before and 2,739 after, an increase of 384 [K2]. In 2007 the Commission found that the merger had given ENH market power and that prices to insurers rose by at least 9–10% [K1]. The remedy was behavioural: separate negotiating teams for Highland Park and the other hospitals [K3].',
  ),
  myndighetensTall: [
    { navn: to('Andeler 1999: ENH / Highland Park / Lutheran General / St. Francis / Rush North Shore / Lake Forest', 'Shares 1999: ENH / Highland Park / Lutheran General / St. Francis / Rush North Shore / Lake Forest'), verdi: '28,20 / 6,82 / 34,48 / 12,11 / 11,21 / 7,19 %', verdiEn: '28.20 / 6.82 / 34.48 / 12.11 / 11.21 / 7.19%', kilde: ref(K.K2, to('funn 322', 'finding 322')) },
    { navn: to('HHI før / etter / endring (dommerens marked)', 'HHI before / after / change (the judge’s market)'), verdi: '2 355 / 2 739 / +384', verdiEn: '2,355 / 2,739 / +384', kilde: ref(K.K2, to('funn 316–319', 'findings 316–319')) },
    { navn: to('Prisøkning til forsikrerne etter fusjonen (Kommisjonen)', 'Price increase to insurers after the merger (Commission)'), verdi: 'minst 9–10 %', verdiEn: 'at least 9–10%', kilde: ref(K.K1, to('s. 78', 'p. 78')) },
  ],
  kjede: {
    id: 'sykehus-north-shore-1999',
    navn: 'Sykehus, Chicago North Shore 1999',
    navnEn: 'Hospitals, Chicago North Shore 1999',
    aar: 1999,
    ledd: [
      {
        id: 'sykehus',
        navn: 'Sykehustjenester',
        navnEn: 'Hospital services',
        marked: 'Akutte sykehustjenester med innleggelse til forsikrere, dommerens marked med sju sykehus',
        markedEn: 'Acute inpatient hospital services sold to insurers, the judge’s market with seven hospitals',
        aktorer: [
          { id: 'enh', navn: 'ENH (Evanston og Glenbrook)', navnEn: 'ENH (Evanston and Glenbrook)', andel: 0.282, kilde: a },
          { id: 'hph', navn: 'Highland Park Hospital', andel: 0.0682, kilde: a },
          { id: 'alg', navn: 'Advocate Lutheran General', andel: 0.3448, kilde: a },
          { id: 'stf', navn: 'St. Francis', andel: 0.1211, kilde: a },
          { id: 'rnsmc', navn: 'Rush North Shore', andel: 0.1121, kilde: a },
          { id: 'lf', navn: 'Lake Forest', andel: 0.0719, kilde: a },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 1,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Fusjonen', 'The merger'), steg: [{ type: 'horisontal_fusjon', ledd: 'sykehus', aktorer: ['enh', 'hph'], ny: 'enh' }], beskrivelse: to('ENH kjøper Highland Park [K2].', 'ENH buys Highland Park [K2].') },
    {
      id: 'vedtaket',
      navn: to('Ingen inngrep i 2000', 'No intervention in 2000'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'sykehus', aktorer: ['enh', 'hph'], ny: 'enh' }],
      beskrivelse: to(
        'Som gjennomført. Atferdstiltaket fra 2008 (separate forhandlingsteam) endrer ikke andelene og er ikke modellert [K3].',
        'As consummated. The 2008 behavioural remedy (separate negotiating teams) does not change the shares and is not modelled [K3].',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Kommisjonen fant at ENH økte de gjennomsnittlige nettoprisene til forsikrerne med minst de 9–10 % som ENHs egen ekspert regnet seg fram til; FTCs ekspert fant 11–18 % mer enn ventet [K1]. ENHs andel i dommerens marked steg fra 35,0 % (med Highland Park) i 1999 til 40,1 % i 2002, mens alle de fire konkurrentene hadde lavere andeler i 2002 enn i 1999 [K2]. En fagfellevurdert etterprøving fant store og statistisk signifikante prisøkninger etter fusjonen [K4]; i arbeidspapirversjonen var økningen 10–17 prosentpoeng større enn ved kontrollsykehusene i offentlige data, og i forsikrernes data fikk fire av fem forsikrere minst om lag 10 prosentpoeng større økning enn ved andre sykehus i Chicago-området, én over 50 prosentpoeng; for den samtidige fusjonen St. Therese/Victory i Waukegan fant studien ingen tegn til prisøkning [K5]. Kommisjonen påla i 2008 separate forhandlingsteam i stedet for salg [K3].',
      'The Commission found that ENH raised average net prices to insurers by at least the 9–10% that ENH’s own expert calculated; the FTC’s expert found 11–18% more than predicted [K1]. ENH’s share of the judge’s market rose from 35.0% (with Highland Park) in 1999 to 40.1% in 2002, while all four rivals had lower shares in 2002 than in 1999 [K2]. A peer-reviewed retrospective found large and statistically significant post-merger price increases [K4]; in the working-paper version the increase was 10–17 percentage points above that at control hospitals in public data, and in the insurers’ data four of five insurers saw increases at least about 10 percentage points above those at other Chicago-area hospitals, one above 50 percentage points; for the contemporaneous St. Therese/Victory merger in Waukegan the study found no evidence of a price increase [K5]. In 2008 the Commission ordered separate negotiating teams rather than a divestiture [K3].',
    ),
    kilder: [ref(K.K1), ref(K.K3), ref(K.K4), ref(K.K5)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'Prisene steg markert etter fusjonen, ifølge både FTCs og ENHs eksperter og en fagfellevurdert studie [K1, K4]. Svakheter: en av forfatterne var FTCs ekspert i saken, og andelene er inntektsandeler i et marked Kommisjonen ikke brukte [K1, K2, K4].',
      'Prices rose markedly after the merger, according to both the FTC’s and ENH’s experts and a peer-reviewed study [K1, K4]. Caveats: one of the authors was the FTC’s expert in the case, and the shares are revenue shares in a market the Commission did not use [K1, K2, K4].',
    ),
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'ΔHHI 385 til 2 739 med dommerens andeler [K2], over presumpsjonsgrensen i USAs retningslinjer fra 1992 (HHI over 1 800 og økning over 100). Simulering: snittpris +1,6 % (0,7–2,3), partene +4,0 % (1,9–5,5), tap 1,5 % av omsetningen (0,7–2,2); kompenserende kostnadsreduksjon 5,3 %. Under grensen på 5 % for snittprisen: bør undersøkes.',
      'ΔHHI 385 to 2,739 with the judge’s shares [K2], above the presumption threshold of the 1992 US guidelines (HHI above 1,800 and increase above 100). Simulation: average price +1.6% (0.7–2.3), parties +4.0% (1.9–5.5), loss 1.5% of revenue (0.7–2.2); compensating cost reduction 5.3%. Below the 5% threshold for the average price: should be investigated.',
    ),
    motMyndigheten: to(
      'Strengere enn myndigheten: FTC grep ikke inn i 2000 [K1], mens Kindex ville bedt om undersøkelse. Simuleringen undervurderte skaden: partenes simulerte prisøkning (2–6 %) er lavere enn de minst 9–10 % Kommisjonen fant i ettertid [K1]. Forhandlinger mellom sykehus og forsikrere er ikke modellert.',
      'Stricter than the authority: the FTC did not intervene in 2000 [K1], whereas Kindex would have asked for an investigation. The simulation understated the harm: the parties’ simulated price rise (2–6%) is below the at least 9–10% the Commission found in hindsight [K1]. Bargaining between hospitals and insurers is not modelled.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Dommerens marked med sju sykehus; Kommisjonens mindre marked har ingen offentlige andeler.',
      'The judge’s market with seven hospitals; the Commission’s smaller market has no public shares.',
    ),
    to(
      'Andelene er netto inntekt fra innleggelser i 1999, ikke volum.',
      'The shares are net inpatient revenue in 1999, not volume.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %; forhandlinger mellom sykehus og forsikrere er ikke modellert.',
      'Logit with ε 2–4 and outside share 2–30%; negotiations between hospitals and insurers are not modelled.',
    ),
  ]),
  datakvalitet: to(
    'Andelene er inntektsandeler fra offentlige kostnadsrapporter, regnet av dommeren [K2]. Kommisjonen fant markedet ved hjelp av prisdataene og oppga ingen andeler [K1].',
    'The shares are revenue shares from public cost reports, computed by the judge [K2]. The Commission defined the market using the price data and gave no shares [K1].',
  ),
};
