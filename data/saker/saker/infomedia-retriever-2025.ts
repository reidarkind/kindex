import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2025-11 Infomedia Retriever Holding AB – Retriever Aktiebolag og Infomedia A/S (offentlig versjon), 16. juli 2025', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/07/V2025-11-Offentlig-versjon-Retriever-Aktiebolag-og-Infomedia-AS.pdf', dato: '2025-07-16', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2025-11 Infomedia Retriever Holding AB – Retriever Aktiebolag og Infomedia A/S (public version), 16 July 2025' },
  K2: { tekst: 'Konkurransetilsynet, «Retriever and Infomedia merger approved subject to divestment of Infomedia Norway», pressemelding', url: 'https://konkurransetilsynet.no/retriever-and-infomedia-merger-approved-subject-to-divestment-of-infomedia-norway/?lang=en', dato: '2025-07-16', tekstEn: 'Konkurransetilsynet, “Retriever and Infomedia merger approved subject to divestment of Infomedia Norway”, press release' },
  K3: { tekst: 'Kom24, «Hypefactors kjøper konkursrammede Infomedia Norge»', url: 'https://www.kom24.no/hypefactors-infomedia-infomedia-norge/hypefactors-kjoper-infomedia-norge/896260', dato: '2026-02-24', tekstEn: 'Kom24, “Hypefactors kjøper konkursrammede Infomedia Norge” (Hypefactors buys bankrupt Infomedia Norge)' },
  K4: { tekst: 'Kom24, «Konkurransetilsynet på banen igjen: – Markedet er sterkt konsentrert»', url: 'https://www.kom24.no/infomedia-infomedia-norge-infomedia-konkursen/konkurransetilsynet-pa-banen-igjen-markedet-er-sterkt-konsentrert/909261', dato: '2026-04-17', tekstEn: 'Kom24, “Konkurransetilsynet på banen igjen: – Markedet er sterkt konsentrert” (the Competition Authority back in play: the market is highly concentrated)' },
});
const m = (avsn: string, mnok: number) =>
  ref(
    K.K1,
    to(
      `Anslag: norsk omsetning 2023 for hele selskapet, ${mnok} mill. kr (${avsn}), delt på summen for Retriever, Infomedia og Meltwater (246,4 mill. kr) og skalert til 90 %, fordi de tre andre tilbyderne i tilsynets tabell 2 (Mynewsdesk, Notified, Cision) antas å ha om lag 10 %. Tilsynets egne andeler er sladdet.`,
      `Estimate: Norwegian revenue 2023 for the whole company, NOK ${mnok}m (${avsn.replace('avsn.', 'para.')}), divided by the total for Retriever, Infomedia and Meltwater (NOK 246.4m) and scaled to 90%, because the three other providers in the authority’s table 2 (Mynewsdesk, Notified, Cision) are assumed to have about 10%. The authority’s own shares are redacted.`,
    ),
  );

export const sak: Sak = {
  id: 'infomedia-retriever-2025',
  tittel: to('Retriever / Infomedia', 'Retriever / Infomedia'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2025-11',
  aar: 2025,
  dato: '2025-07-16',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to('Medieovervåkingstjenester (bred overvåking, arkiv og analyse) i Norge; offentlige kunder som eget segment [K1].', 'Media-monitoring services (broad monitoring, archive and analysis) in Norway; public customers as a separate segment [K1].'),
  sammendrag: to(
    'Retriever og Infomedia, de to største tilbyderne av medieovervåking i Norge, slo seg sammen. Konkurransetilsynet godkjente fusjonen 16. juli 2025 på vilkår om at Infomedia Norge ble solgt som en fullt operativ enhet til en uavhengig og egnet kjøper godkjent av tilsynet [K1, K2].',
    'Retriever and Infomedia, the two largest media-monitoring providers in Norway, merged. The Norwegian Competition Authority cleared the merger on 16 July 2025 on condition that Infomedia Norway was sold as a fully operational unit to an independent and suitable buyer approved by the authority [K1, K2].',
  ),
  vurdering: to(
    'Tilsynet beskrev markedet som sterkt konsentrert, med høy samlet andel og stor økning; tallene er sladdet [K1]. Offentlige kunder var et eget segment, som kunne gi et selvstendig inngrepsgrunnlag, og tilsynet fant at fusjonen også der ville hindre effektiv konkurranse i betydelig grad [K1]. Kjøperen skulle på markedsmessige vilkår få bruksrett til Opoints tekniske plattform, lisens til varemerket Infomedia og støttetjenester, slik at Infomedia kunne drives videre som en effektiv konkurrent i fem år [K1].',
    'The authority described the market as highly concentrated, with a high combined share and a large increment; the figures are redacted [K1]. Public customers were a separate segment that could form an independent ground for intervention, and the authority found that the merger would significantly impede effective competition there too [K1]. The buyer was to get, on market terms, a right to use Opoint’s technical platform, a licence to the Infomedia trademark and support services, so that Infomedia could continue as an effective competitor for five years [K1].',
  ),
  myndighetensTall: [
    { navn: to('HHI før og etter, ΔHHI (2023)', 'HHI before and after, ΔHHI (2023)'), verdi: 'sladdet; «sterkt konsentrert»', verdiEn: 'redacted; “highly concentrated”', kilde: ref(K.K1, to('avsn. 389', 'para. 389')) },
    { navn: to('Norsk omsetning 2023: Retriever / Infomedia / Meltwater', 'Norwegian revenue 2023: Retriever / Infomedia / Meltwater'), verdi: '158 / 51 / 37,4 mill. kr', verdiEn: 'NOK 158m / 51m / 37.4m', kilde: ref(K.K1, to('avsn. 127, 122, 137', 'paras. 127, 122, 137')) },
  ],
  kjede: {
    id: 'medieovervaking-2023',
    navn: 'Medieovervåking Norge 2023',
    navnEn: 'Media monitoring Norway 2023',
    aar: 2023,
    ledd: [
      {
        id: 'overvaking',
        navn: 'Medieovervåking',
        navnEn: 'Media monitoring',
        marked: 'Medieovervåkingstjenester i Norge',
        markedEn: 'Media monitoring services in Norway',
        aktorer: [
          { id: 'retriever', navn: 'Retriever', andel: 0.577, anslatt: true, kilde: m('avsn. 127', 158) },
          { id: 'infomedia', navn: 'Infomedia', andel: 0.186, anslatt: true, kilde: m('avsn. 122', 51) },
          { id: 'meltwater', navn: 'Meltwater', andel: 0.137, anslatt: true, kilde: m('avsn. 137', 37.4) },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.9,
        restantakelse: 'atomistisk',
        antallTak: 6,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('tabell 2 (sladdet) og avsn. 122–137', 'table 2 (redacted) and paras. 122–137')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'overvaking', aktorer: ['retriever', 'infomedia'], ny: 'retriever' }], beskrivelse: to('Retriever og Infomedia slås sammen også i Norge [K1].', 'Retriever and Infomedia merge in Norway too [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket', 'The decision'), steg: [], beskrivelse: to('Infomedia Norge selges til en uavhengig kjøper; strukturen i Norge er som før [K1].', 'Infomedia Norway is sold to an independent buyer; the structure in Norway is as before [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Infomedia Norge gikk konkurs i februar 2026, og danske Hypefactors kjøpte virksomheten ut av boet [K3]. I april 2026 opplyste tilsynet at det var oppnevnt en forvalter som skulle følge opp at vedtaket ble etterlevd, og kalte markedet sterkt konsentrert; Retriever var eneste tilbyder i flere offentlige anbud, og Innlandet fylkeskommune avlyste en konkurranse fordi prisen var betydelig høyere enn ventet [K4]. Kindex’ prediksjon om prisøkning (5–21 % for partene) gjaldt den meldte fusjonen; utfallet ligner den: konkurransen fra Infomedia Norge svekket seg, og flere offentlige kunder fikk bare ett tilbud.',
      'Infomedia Norway went bankrupt in February 2026, and Denmark’s Hypefactors bought the business out of the estate [K3]. In April 2026 the authority said a trustee had been appointed to monitor compliance with the decision, and called the market highly concentrated; Retriever was the only bidder in several public tenders, and Innlandet county cancelled a tender because the price was considerably higher than expected [K4]. Kindex’s price prediction (5–21% for the parties) was for the notified merger; the outcome resembles it: competition from Infomedia Norway weakened, and several public customers received only one bid.',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'Tiltaket skulle bevare Infomedia Norge som konkurrent [K1], men selskapet gikk konkurs [K3], og Retriever ble eneste tilbyder i flere offentlige anbud; ett ble avlyst fordi prisen var betydelig høyere enn ventet [K4]. Kildene er pressen, ikke en ex post-studie.',
      'The remedy was meant to keep Infomedia Norway as a competitor [K1], but the company went bankrupt [K3], and Retriever became the only bidder in several public tenders; one was cancelled because the price was considerably higher than expected [K4]. The sources are press reports, not an ex post study.',
    ),
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'ΔHHI om lag 2 150 til om lag 6 000 (anslåtte andeler [K1]), langt utenfor EUs trygge havner. Simulering: snittpris +10,7 % (4,4–16,4), partene +13,8 % (5,7–21,0), tap 8,9 % av omsetningen (3,8–13,3); kompenserende kostnadsreduksjon 33 %. Grunnlag for inngrep. Vedtaket bevarer strukturen bare hvis kjøperen blir en reell konkurrent.',
      'ΔHHI about 2,150 to about 6,000 (estimated shares [K1]), far outside the EU safe harbours. Simulation: average price +10.7% (4.4–16.4), parties +13.8% (5.7–21.0), loss 8.9% of revenue (3.8–13.3); compensating cost reduction 33%. Grounds for intervention. The decision preserves the structure only if the buyer becomes a real competitor.',
    ),
    motMyndigheten: to(
      'Enig i inngrep [K1]. Kindex kan ikke vurdere om et salg av en virksomhet som er avhengig av selgerens plattform, gir en levedyktig konkurrent [K1].',
      'Agrees with intervening [K1]. Kindex cannot assess whether selling a business that depends on the seller’s platform creates a viable competitor [K1].',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'Andelene er anslått fra selskapenes norske omsetning 2023, ikke fra tilsynets sladdede tabell.',
      'The shares are estimated from the companies’ Norwegian revenue in 2023, not from the authority’s redacted table.',
    ),
    to(
      'De tre øvrige tilbyderne i tilsynets tabell er antatt å ha om lag 10 % til sammen (uobservert rest, tak på 6 aktører).',
      'The three other providers in the authority’s table are assumed to have about 10% together (unobserved residual, capped at 6 firms).',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %.',
      'Logit with ε 2–4 and outside share 2–30%.',
    ),
  ]),
  datakvalitet: to(
    'Svak. Tilsynets andeler og HHI er sladdet [K1]. Kindex bruker selskapenes norske omsetning, som kan omfatte mer enn medieovervåking, og en antatt rest på 10 % [K1]. Tallene er derfor anslag; retningen (sterkt konsentrert, stor økning) stemmer med tilsynets beskrivelse [K1].',
    'Weak. The authority’s shares and HHI are redacted [K1]. Kindex uses the companies’ Norwegian revenue, which may include more than media monitoring, and an assumed remainder of 10% [K1]. The figures are therefore estimates; the direction (highly concentrated, large increment) matches the authority’s description [K1].',
  ),
};
