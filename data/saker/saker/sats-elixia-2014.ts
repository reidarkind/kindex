import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2014-2 Altor Fund III (via ELIXIA Holding IV AS) / TryghedsGruppen smba – ELIXIA Holding III AS / Health & Fitness Nordic AB, offentlig versjon, 12. februar 2014', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2014-2 Altor Fund III (via ELIXIA Holding IV AS) / TryghedsGruppen smba – ELIXIA Holding III AS / Health & Fitness Nordic AB, public version, 12 February 2014', url: 'https://konkurransetilsynet.no/wp-content/uploads/2019/07/offentlig-versjon-vedtak-v2014-2-altor-fund-iii-via-eli%2E%2E%2Epdf', dato: '2014-02-12' },
  K2: { tekst: 'Konkurransetilsynet, vedtak V2014-8 ELIXIA Holding III AS – Health & Fitness Nordic AB v/SATS Norge AS – FN7 årgang 2014 II AS – godkjennelse av kjøper, 28. mai 2014', tekstEn: 'Konkurransetilsynet, decision V2014-8 ELIXIA Holding III AS – Health & Fitness Nordic AB v/SATS Norge AS – FN7 årgang 2014 II AS – approval of buyer, 28 May 2014', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/vedtak-v2014-8-elixia-holding-iii-as-health-fitness-nordic-ab-v-sats-norge.pdf', dato: '2014-05-28' },
  K3: { tekst: 'Gabrielsen og Johansen (UiB), «Fusjonskontrollen og avhjelpende tiltak under nasjonal og lokal prising», rapport 2/2018 (prisreguleringsfondet), publisert av Konkurransetilsynet', tekstEn: 'Gabrielsen and Johansen (University of Bergen), “Fusjonskontrollen og avhjelpende tiltak under nasjonal og lokal prising”, report 2/2018 (prisreguleringsfondet), published by Konkurransetilsynet (Norwegian Competition Authority)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/2_2018_fusjonskontrollen-og-avhjelpende-tiltak-med-forsiden.pdf', dato: '2018' },
  K4: { tekst: 'Dagens Næringsliv, «Krevende å fusjonere Sats og Elixia», 26. juli 2015 (betalingsmur; ingress lest)', tekstEn: 'Dagens Næringsliv, “Krevende å fusjonere Sats og Elixia”, 26 July 2015 (paywall; standfirst read)', url: 'https://www.dn.no/resultater/trening/krevende-a-fusjonere-sats-og-elixia/1-1-5426878', dato: '2015-07-26' },
});

const a = (nb: string, en: string) =>
  ref(K.K1, to(`V2014-2 tabell 7 (avsn. 238–239), omsetning 2012 i Stavanger/Sandnes. Intervallmidtpunkt. ${nb}`, `V2014-2 table 7 (paras. 238–239), revenue 2012 in Stavanger/Sandnes. Midpoint of the range. ${en}`));

export const sak: Sak = {
  id: 'sats-elixia-2014',
  tittel: to('Elixia / SATS', 'Elixia / SATS'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2014-2',
  aar: 2014,
  dato: '2014-02-12',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to('Treningssentertjenester, lokale markeder: Oslo, Bærum, Stor-Oslo Nord, Bergensområdet og Stavanger/Sandnes [K1].', 'Gym services, local markets: Oslo, Bærum, Greater Oslo North, the Bergen area and Stavanger/Sandnes [K1].'),
  sammendrag: to(
    'Altor Fund III og TryghedsGruppen fikk felles kontroll over ELIXIA og Health & Fitness Nordic (SATS og Fresh Fitness). Konkurransetilsynet godkjente fusjonen 12. februar 2014 på vilkår om salg av 11 sentre i fem lokale markeder [K1]. I mai 2014 godkjente tilsynet FN7 Årgang 2014 II AS, som ville bygge en ny kjede, som kjøper av ni av sentrene [K2].',
    'Altor Fund III and TryghedsGruppen acquired joint control of ELIXIA and Health & Fitness Nordic (SATS and Fresh Fitness). The Norwegian Competition Authority cleared the merger on 12 February 2014 on condition that 11 centres in five local markets were sold [K1]. In May 2014 the authority approved FN7 Årgang 2014 II AS, which planned a new chain, as buyer of nine of the centres [K2].',
  ),
  vurdering: to(
    'Tilsynet fant at fusjonen ville begrense konkurransen vesentlig i Oslo, Bærum, Stor-Oslo Nord, Bergensområdet og Stavanger/Sandnes [K1]. I Stavanger/Sandnes var ELIXIA klart størst med [40–50] % og SATS hadde [10–20] % av omsetningen i 2012; HHI og samlet andel er sladdet [K1]. Tiltaket var salg av 11 navngitte sentre, blant dem SATS Stavanger og SATS Sandnes, før gjennomføring i hvert område, og forbud mot tilbakevinningskampanjer i seks måneder [K1].',
    'The authority found that the merger would significantly restrict competition in Oslo, Bærum, Greater Oslo North, the Bergen area and Stavanger/Sandnes [K1]. In Stavanger/Sandnes ELIXIA was clearly the largest with [40–50]% and SATS had [10–20]% of revenue in 2012; the HHI and combined share are redacted [K1]. The remedy was the sale of 11 named centres, among them SATS Stavanger and SATS Sandnes, before completion in each area, and a six-month ban on win-back campaigns [K1].',
  ),
  myndighetensTall: [
    { navn: to('Stavanger/Sandnes: ELIXIA / SATS (omsetning 2012)', 'Stavanger/Sandnes: ELIXIA / SATS (revenue 2012)'), verdi: '[40–50] % / [10–20] %', verdiEn: '[40–50]% / [10–20]%', kilde: ref(K.K1, to('tabell 7, avsn. 238–239', 'table 7, paras. 238–239')) },
    { navn: to('Stavanger/Sandnes: Arena, Toppform, SiS / Aktiv, Pulz', 'Stavanger/Sandnes: Arena, Toppform, SiS / Aktiv, Pulz'), verdi: '[5–10] % hver / [0–5] % hver', verdiEn: '[5–10]% each / [0–5]% each', kilde: ref(K.K1, to('tabell 7', 'table 7')) },
    { navn: to('Sentre som skulle selges', 'Centres to be sold'), verdi: '11', verdiEn: '11', kilde: ref(K.K1, to('avsn. 318', 'para. 318')) },
  ],
  kjede: {
    id: 'trening-stavanger-2012',
    navn: 'Treningssentre Stavanger/Sandnes 2012',
    navnEn: 'Gyms Stavanger/Sandnes 2012',
    aar: 2012,
    ledd: [
      {
        id: 'trening',
        navn: 'Treningssentre',
        navnEn: 'Gyms',
        marked: 'Treningssentertjenester i Stavanger/Sandnes',
        markedEn: 'Gym services in Stavanger/Sandnes',
        aktorer: [
          { id: 'elixia', navn: 'ELIXIA (Altor)', andel: 0.45, anslatt: true, kilde: a('ELIXIA [40–50] %, «den klart største aktøren» (avsn. 239).', 'ELIXIA [40–50]%, “by far the largest firm” (para. 239).') },
          { id: 'sats', navn: 'SATS (HFN Group)', andel: 0.15, anslatt: true, kilde: a('', '') },
          { id: 'arena', navn: 'Arena', andel: 0.075, anslatt: true, kilde: a('', '') },
          { id: 'toppform', navn: 'Toppform', andel: 0.075, anslatt: true, kilde: a('', '') },
          { id: 'sis', navn: 'SiS', andel: 0.075, anslatt: true, kilde: a('', '') },
          { id: 'aktiv', navn: 'Aktiv', andel: 0.025, anslatt: true, kilde: a('', '') },
          { id: 'pulz', navn: 'Pulz', andel: 0.025, anslatt: true, kilde: a('', '') },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.875,
        restantakelse: 'atomistisk',
        antallTak: 20,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('tabell 7', 'table 7')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'trening', aktorer: ['elixia', 'sats'], ny: 'elixia' }], beskrivelse: to('ELIXIA og SATS slås sammen [K1].', 'ELIXIA and SATS merge [K1].') },
    {
      id: 'vedtaket',
      navn: to('Vedtaket', 'The decision'),
      steg: [],
      beskrivelse: to(
        'SATS Stavanger og SATS Sandnes selges til en uavhengig kjøper [K1, K2]. Scenariet har ingen steg: strukturen blir som før, med en ny eier i SATS’ sted. Det er en øvre grense for tiltaket, for SATS hadde fire sentre i området i 2012, og vedtaket sier ikke hvor stor del av SATS’ omsetning der de to solgte sentrene sto for [K1].',
        'SATS Stavanger and SATS Sandnes are sold to an independent buyer [K1, K2]. The scenario has no steps: the structure stays as before, with a new owner in SATS’s place. That is an upper bound for the remedy, since SATS had four centres in the area in 2012, and the decision does not say how much of SATS’s revenue there the two divested centres accounted for [K1].',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Rapporten fra 2018 gjengir VG (29.9.2014) om at Sats Elixia økte prisen med 77 %, og fant samme standard månedspris i alle regioner unntatt Grenland [K3]. Forfatterne ser det som en indikasjon på nasjonal prising, og skriver at de lokale salgene i så fall neppe var effektive, men advarer mot å trekke for sterke konklusjoner [K3]. Konkurrenter mente de solgte sentrene ikke var «verdt noe særlig» (Aftenposten 6.11.2015, gjengitt i rapporten) [K3]. I juli 2015 sa Bjørn Maaseide til DN at resultatet i SatsElixia var vesentlig svakere enn ventet, og at fusjonen hadde vært mer krevende enn forutsett [K4]. Kindex’ prediksjon om prisøkning (6–10 %) traff i retning; 77 % er en avisoverskrift gjengitt i rapporten, ikke en målt gjennomsnittlig prisøkning [K3].',
      'The 2018 report cites VG (29.9.2014) saying that Sats Elixia raised prices by 77%, and found the same standard monthly price in all regions except Grenland [K3]. The authors see this as an indication of national pricing, and write that the local divestitures were then unlikely to be effective, but warn against drawing too strong conclusions [K3]. Competitors said the divested centres were “not worth much” (Aftenposten 6.11.2015, cited in the report) [K3]. In July 2015 Bjørn Maaseide told DN that results at SatsElixia were substantially weaker than expected and that the merger had been more demanding than foreseen [K4]. Kindex’s price prediction (6–10%) was right in direction; 77% is a newspaper headline cited in the report, not a measured average price increase [K3].',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'Prisene økte ifølge VG, og standardprisen var lik i nesten alle regioner etter fusjonen [K3], som tyder på at de lokale tiltakene ikke holdt prisene nede. Det finnes ingen økonometrisk ex post-studie, og tallet på 77 % er en avisoverskrift [K3], så grunnlaget er svakt.',
      'Prices rose according to VG, and the standard price was the same in almost all regions after the merger [K3], suggesting that the local remedies did not hold prices down. There is no econometric ex post study, and the 77% figure is a newspaper headline [K3], so the evidence is weak.',
    ),
    avgjorende: {
      svekket: to(
        'målte medlemspriser etter 2014, ikke bare VG-overskriften om 77 % som rapporten gjengir, viste at prisene steg i de lokale markedene der Sats og Elixia overlappet [K3]',
        'measured membership prices after 2014, not just the VG headline of 77% cited in the report, showed that prices rose in the local markets where Sats and Elixia overlapped [K3]',
      ),
      holdt: to(
        'målte medlemspriser viste at den felles standardprisen etter fusjonen [K3] ikke lå over prisene før, justert for kostnader, eller sentrene som ble solgt til kjøperen tilsynet godkjente, vokste som reelle konkurrenter [K2]',
        'measured membership prices showed that the common standard price after the merger [K3] was not above prices before, adjusted for costs, or the centres sold to the buyer the authority approved grew into real competitors [K2]',
      ),
    },
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'I Stavanger/Sandnes: ΔHHI 1 350 til 3 781 (anslåtte andeler), utenfor EUs trygge havner. Simulering: snittpris +6,2 % (2,7–8,9), partene +10,1 % (4,5–14,5), tap 5,4 % av omsetningen (2,4–7,6); kompenserende kostnadsreduksjon 18,8 %. Grunnlag for inngrep.',
      'In Stavanger/Sandnes: ΔHHI 1,350 to 3,781 (estimated shares), outside the EU safe harbours. Simulation: average price +6.2% (2.7–8.9), parties +10.1% (4.5–14.5), loss 5.4% of revenue (2.4–7.6); compensating cost reduction 18.8%. Grounds for intervention.',
    ),
    motMyndigheten: to(
      'Enig: Kindex og tilsynet ser begge skade lokalt [K1]. Kindex sier ingenting om hvorvidt salg av enkeltsentre virker når kjeden setter nasjonale priser.',
      'Agrees: Kindex and the authority both see local harm [K1]. Kindex says nothing about whether selling single centres works when the chain sets national prices.',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett lokalt marked (Stavanger/Sandnes), der tilsynet oppga intervaller for begge partene og ELIXIA var klart størst.',
      'One local market (Stavanger/Sandnes), where the authority gave ranges for both parties and ELIXIA was clearly the largest.',
    ),
    to(
      'Andelene er midtpunktene i tilsynets intervaller (ELIXIA [40–50] %, SATS [10–20] %).',
      'The shares are the midpoints of the authority’s ranges (ELIXIA [40–50]%, SATS [10–20]%).',
    ),
    to(
      'Fresh Fitness (HFN) åpnet i området i november 2013 og har ingen omsetning i 2012-tallene.',
      'Fresh Fitness (HFN) opened in the area in November 2013 and has no revenue in the 2012 figures.',
    ),
    to(
      'Resten (12,5 %) er uobservert med tak på 20 aktører.',
      'The rest (12.5%) is unobserved, with a cap of 20 firms.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %.',
      'Logit with ε 2–4 and outside share 2–30%.',
    ),
  ]),
  datakvalitet: to(
    'Alle andeler er intervaller i den offentlige versjonen; Kindex bruker midtpunktene og merker dem som anslått [K1]. ELIXIA har [40–50] % og SATS [10–20] %, og omsetningstallene deres er sladdet [K1]. Samlet andel og HHI er sladdet [K1].',
    'All shares are ranges in the public version; Kindex uses the midpoints and marks them as estimates [K1]. ELIXIA has [40–50]% and SATS [10–20]%, and their revenue figures are redacted [K1]. Combined share and HHI are redacted [K1].',
  ),
};
