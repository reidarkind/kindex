import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Federal Trade Commission, «Statement of Federal Trade Commission Concerning Google/DoubleClick», FTC File No. 071-0170', url: 'https://www.ftc.gov/system/files/documents/public_statements/418081/071220googledc-commstmt.pdf', dato: '2007-12-20', tekstEn: 'Federal Trade Commission, “Statement of Federal Trade Commission Concerning Google/DoubleClick”, FTC File No. 071-0170' },
  K2: { tekst: 'Europakommisjonen, sak COMP/M.4731 Google/DoubleClick, vedtak etter artikkel 8(1)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4731_20080311_20682_en.pdf', dato: '2008-03-11', tekstEn: 'European Commission, case COMP/M.4731 Google/DoubleClick, decision under Article 8(1)' },
  K3: { tekst: 'United States District Court for the Eastern District of Virginia, United States et al. v. Google LLC, No. 1:23-cv-108, Memorandum Opinion (ECF 1410)', url: 'https://www.justice.gov/atr/media/1412561/dl', dato: '2025-04-17', tekstEn: 'United States District Court for the Eastern District of Virginia, United States et al. v. Google LLC, No. 1:23-cv-108, Memorandum Opinion (ECF 1410)' },
  K4: { tekst: 'United States District Court for the Eastern District of Virginia, United States et al. v. Google LLC, No. 1:23-cv-108, Memorandum Opinion om tiltak (ECF 1858)', url: 'https://storage.courtlistener.com/recap/gov.uscourts.vaed.533508/gov.uscourts.vaed.533508.1858.0_1.pdf', dato: '2026-09-02', tekstEn: 'United States District Court for the Eastern District of Virginia, United States et al. v. Google LLC, No. 1:23-cv-108, Memorandum Opinion on remedies (ECF 1858)' },
  K5: { tekst: 'Tech Policy Law, «Judge Unseals Full Google Ad Tech Remedies, Orders Worldwide Rival Access to AdX and DFP»', url: 'https://www.techpolicylaw.org/updates/judge-unseals-full-google-ad-tech-remedies-orders-worldwide-rival-access-to-adx-', dato: '2026-09-17', tekstEn: 'Tech Policy Law, “Judge Unseals Full Google Ad Tech Remedies, Orders Worldwide Rival Access to AdX and DFP”' },
});

const s = () =>
  ref(K.K2, to('Tabell 6 (markedsundersøkelsen), annonseserver for utgivere, EØS 2006. Intervallmidtpunkt. ', 'Table 6 (the market investigation), publisher ad servers, EEA 2006. Midpoint of the range. '));
const g = ref(
  K.K2,
  to(
    'Avsn. 104–105 og tabell 4: partens anslag for Googles andel av formidling, EØS 2006, [40–50] %. Intervallmidtpunkt; de andre formidlerne er ikke oppgitt.',
    'Paras. 104–105 and table 4: the party’s estimate of Google’s share of intermediation, EEA 2006, [40–50]%. Midpoint of the range; the other intermediaries are not given.',
  ),
);

export const sak: Sak = {
  id: 'google-doubleclick-2007',
  tittel: to('Google / DoubleClick', 'Google / DoubleClick'),
  myndighet: 'ftc',
  saksnummer: 'FTC File No. 071-0170',
  aar: 2007,
  dato: '2007-12-20',
  land: 'US',
  sakstype: 'vertikal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Annonseservere for annonsører og utgivere (tredjepart) og formidling av nettannonser; FTC publiserte ingen andeler [K1, K2].',
    'Third-party ad serving for advertisers and publishers, and intermediation of online advertising; the FTC published no shares [K1, K2].',
  ),
  sammendrag: to(
    'Google kjøpte DoubleClick, den ledende leverandøren av annonseservere. FTC avsluttet saken 20. desember 2007 med fire mot én stemme, og Europakommisjonen godkjente uten vilkår 11. mars 2008 [K1, K2].',
    'Google acquired DoubleClick, the leading provider of ad servers. The FTC closed the case on 20 December 2007 by four votes to one, and the European Commission cleared it unconditionally on 11 March 2008 [K1, K2].',
  ),
  vurdering: to(
    'FTC fant at DoubleClick var ledende i markedene for tredjeparts annonseservere, men uten markedsmakt til tross for høy andel, fordi prisene og marginene falt; Google var ledende, men ikke dominerende, i formidling, som FTC kalte svært fragmentert [K1]. FTC avviste både horisontale teorier og at Google kunne utnytte DoubleClick til å stenge ute konkurrerende formidlere [K1]. Kommisjonen anslo DoubleClick til [40–50] % av annonseserverne for utgivere i EØS i 2006, foran 24/7 Real Media med [15–25] % og ADTECH med [10–20] %, og Google til [40–50] % av formidlingen [K2]. Ifølge partene hadde DoubleClicks andel på utgiversiden falt fra [80–90] % i 2004, og Kommisjonen mente andelene måtte tolkes varsomt fordi de svinger fra år til år i et marked med anbudskonkurranse og nyetableringer [K2].',
    'The FTC found that DoubleClick was the leading firm in third-party ad serving, but without market power despite its high share, because prices and margins were falling; Google was leading but not dominant in intermediation, which the FTC called highly fragmented [K1]. The FTC rejected both horizontal theories and the claim that Google could use DoubleClick to foreclose rival intermediaries [K1]. The Commission put DoubleClick at [40–50]% of publisher ad serving in the EEA in 2006, ahead of 24/7 Real Media with [15–25]% and ADTECH with [10–20]%, and Google at [40–50]% of intermediation [K2]. According to the parties, DoubleClick’s publisher-side share had fallen from [80–90]% in 2004, and the Commission considered that the shares should be read with caution because they fluctuate from year to year in a market with competitive bidding and new entry [K2].',
  ),
  myndighetensTall: [
    { navn: to('Annonseserver for utgivere 2006: DoubleClick / 24/7 Real Media / ADTECH / aQuantive', 'Publisher ad serving 2006: DoubleClick / 24/7 Real Media / ADTECH / aQuantive'), verdi: '[40–50] / [15–25] / [10–20] / [0–10] %', verdiEn: '[40–50] / [15–25] / [10–20] / [0–10]%', kilde: ref(K.K2, to('tabell 6', 'table 6')) },
    { navn: to('Googles andel av formidling 2006 (partens anslag)', 'Google’s share of intermediation 2006 (party estimate)'), verdi: '[40–50] %', verdiEn: '[40–50]%', kilde: ref(K.K2, to('avsn. 104–105', 'paras. 104–105')) },
    { navn: to('FTCs konklusjon', 'FTC conclusion'), verdi: 'avsluttet 4–1; ingen tall publisert', verdiEn: 'closed 4–1; no figures published', kilde: ref(K.K1) },
  ],
  kjede: {
    id: 'annonseteknologi-2006',
    navn: 'Annonseteknologi 2006',
    navnEn: 'Ad technology 2006',
    aar: 2006,
    ledd: [
      {
        id: 'annonseserver',
        navn: 'Annonseserver for utgivere',
        navnEn: 'Publisher ad servers',
        marked: 'Tredjeparts annonseserver for utgivere, EØS 2006',
        markedEn: 'Third-party publisher ad servers, EEA 2006',
        aktorer: [
          { id: 'doubleclick', navn: 'DoubleClick (DFP)', andel: 0.45, anslatt: true, kilde: s() },
          { id: 'realmedia', navn: '24/7 Real Media (WPP)', andel: 0.2, anslatt: true, kilde: s() },
          { id: 'adtech', navn: 'ADTECH (AOL)', andel: 0.15, anslatt: true, kilde: s() },
          { id: 'aquantive', navn: 'aQuantive/Atlas (Microsoft)', andel: 0.05, anslatt: true, kilde: s() },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.85,
        restantakelse: 'atomistisk',
        antallTak: 20,
        konkurranseform: 'ukjent',
        kilde: s(),
      },
      {
        id: 'formidling',
        navn: 'Formidling (annonsenettverk og børser)',
        navnEn: 'Intermediation (ad networks and exchanges)',
        marked: 'Formidling av nettannonser, EØS 2006',
        markedEn: 'Intermediation of online ads, EEA 2006',
        aktorer: [{ id: 'google', navn: 'Google (AdSense)', andel: 0.45, anslatt: true, kilde: g }],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.45,
        restantakelse: 'atomistisk',
        antallTak: 50,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: g,
      },
    ],
    leddpar: [{ t: 0, tilgang: [], tilgangUkjent: false }],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Oppkjøp med lukking', 'Acquisition with foreclosure'),
      steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'doubleclick', nedstrom: 'google', konsern: 'google', lukking: 'salg' }],
      beskrivelse: to(
        'Google kjøper DoubleClick, og annonseserveren sender utgivernes annonseplass bare til Googles formidling: skadeteorien FTC avviste [K1].',
        'Google buys DoubleClick, and the ad server sends publishers’ inventory only to Google’s intermediation: the theory of harm the FTC rejected [K1].',
      ),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: godkjent', 'The decision: cleared'),
      steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'doubleclick', nedstrom: 'google', konsern: 'google', lukking: 'ingen' }],
      beskrivelse: to('Integrasjon uten vilkår [K1, K2].', 'Integration without conditions [K1, K2].'),
    },
  ],
  etterpa: {
    tekst: to(
      'I april 2025 fant en føderal domstol at Google hadde monopolisert markedene for annonseservere for utgivere og for annonsebørser på det åpne nettet, og ulovlig koblet DFP og AdX [K3]. DFP hadde 91 % av utgivernes annonseservere i verden i 2022, og AdX tok en stabil provisjon på 20 % i over ti år [K3]. Domstolen fant samtidig at saksøkerne ikke hadde vist at oppkjøpet av DoubleClick var konkurransebegrensende: oppkjøpet hjalp Google å få monopolmakt, men var alene ikke nok til å vise ekskluderende atferd, saksøkerne hevdet ikke at Google hadde monopolmakt da, og FTC hadde godkjent oppkjøpet med fire mot én stemme [K3]. I september 2026 avviste domstolen salg av AdX og påla i stedet atferdstiltak med en varighet på seks år [K4]. Google har sagt at selskapet vil anke monopolavgjørelsen [K5].',
      'In April 2025 a federal court found that Google had monopolised the markets for publisher ad servers and for open-web ad exchanges, and unlawfully tied DFP and AdX [K3]. DFP had 91% of publisher ad serving worldwide in 2022, and AdX charged a stable 20% fee for more than a decade [K3]. The court also found that the plaintiffs had not shown that the DoubleClick acquisition was anticompetitive: the acquisition helped Google gain monopoly power, but was not enough on its own to show exclusionary conduct, the plaintiffs did not claim that Google had monopoly power at the time, and the FTC had cleared the deal by four votes to one [K3]. In September 2026 the court rejected a divestiture of AdX and imposed behavioural remedies with a six-year term instead [K4]. Google has said it will appeal the monopolisation ruling [K5].',
    ),
    kilder: [ref(K.K3), ref(K.K4), ref(K.K5)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'DoubleClicks annonseserver gikk fra [40–50] % av utgiversiden i EØS i 2006 til 91 % i verden i 2022, og en domstol fant monopolisering og ulovlig kobling [K2, K3]. Forbehold: domstolen fant ikke at oppkjøpet var konkurransebegrensende, bare at det hjalp Google å få monopolmakt, og dommen er ikke endelig: salg av AdX ble avvist 2. september 2026, og Google har varslet anke [K4, K5].',
      'DoubleClick’s ad server went from [40–50]% of the publisher side in the EEA in 2006 to 91% worldwide in 2022, and a court found monopolisation and unlawful tying [K2, K3]. Caveats: the court did not find the acquisition anticompetitive, only that it helped Google gain monopoly power, and the judgment is not final: a divestiture of AdX was rejected on 2 September 2026, and Google has announced an appeal [K4, K5].',
    ),
    avgjorende: {
      svekket: to(
        'ankedomstolen stadfestet monopoliseringen, og det ble vist at kjøpet av DoubleClick, ikke senere atferd, ga Google kontrollen over utgivernes annonseservere (91 % i 2022) [K3, K5]',
        'the appeals court upheld the monopolisation ruling, and it was shown that the DoubleClick acquisition, not later conduct, gave Google control of publisher ad serving (91% in 2022) [K3, K5]',
      ),
      holdt: to(
        'ankedomstolen opphevet dommen om monopolisering og kobling, eller det ble vist at DFPs vekst fra [40–50] % i EØS i 2006 til 91 % i 2022 kom av et bedre produkt, ikke av koblingen til AdX [K2, K3, K5]',
        'the appeals court overturned the monopolisation and tying ruling, or it was shown that DFP’s growth from [40–50]% in the EEA in 2006 to 91% in 2022 came from a better product, not from the tie to AdX [K2, K3, K5]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'Vertikal integrasjon utenfor den ikke-horisontale trygge havnen: DoubleClick og Google har om lag 45 % hver, og HHI er 2 675 blant annonseserverne og 2 025 i formidling (anslåtte andeler [K2]). Lukkingen gir ingen døde lenker, fordi konkurrerende formidlere fortsatt har andre annonseservere å kjøpe fra. Bør undersøkes.',
      'Vertical integration outside the non-horizontal safe harbour: DoubleClick and Google have about 45% each, and the HHI is 2,675 among ad servers and 2,025 in intermediation (estimated shares [K2]). The foreclosure creates no dead links, because rival intermediaries still have other ad servers to buy from. Should be investigated.',
    ),
    motMyndigheten: to(
      'Strengere enn myndigheten: FTC og Kommisjonen godkjente uten vilkår [K1, K2], mens Kindex ville bedt om undersøkelse. Kindex fanger ikke det som skjedde senere: at DFPs andel steg og at Google koblet DFP og AdX [K3].',
      'Stricter than the authority: the FTC and the Commission cleared without conditions [K1, K2], whereas Kindex would have asked for an investigation. Kindex does not capture what happened later: DFP’s share rising and Google tying DFP and AdX [K3].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'To ledd: annonseserver for utgivere (oppstrøms, sender annonseplass videre) og formidling (nedstrøms).',
      'Two stages: publisher ad servers (upstream, passing ad space on) and intermediation (downstream).',
    ),
    to(
      'Andelene er midtpunktene i Kommisjonens intervaller for EØS i 2006; amerikanske andeler er ikke publisert.',
      'The shares are the midpoints of the Commission’s ranges for the EEA in 2006; US shares have not been published.',
    ),
    to(
      'Formidling har bare Googles andel; resten (55 %) er uobservert, høyst 50 aktører.',
      'Intermediation has only Google’s share; the rest (55%) is unobserved, at most 50 firms.',
    ),
    to(
      'Det meldte scenariet legger inn lukkingen FTC vurderte (annonseserveren leverer bare til Google); vedtaksscenariet er integrasjon uten lukking.',
      'The notified scenario includes the closure the FTC considered (the ad server supplies only Google); the decision scenario is integration without closure.',
    ),
  ]),
  datakvalitet: to(
    'FTC publiserte ingen andeler [K1]. Kommisjonens andeler er intervaller, og Googles andel av formidling er partens eget anslag [K2]. Kindex bruker midtpunktene og merker dem som anslått.',
    'The FTC published no shares [K1]. The Commission’s shares are ranges, and Google’s intermediation share is the party’s own estimate [K2]. Kindex uses the midpoints and marks them as estimates.',
  ),
};
