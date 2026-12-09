import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2014-2 Altor Fund III via ELIXIA Holding III – HFN Group (SATS), offentlig versjon, 12. februar 2014', url: 'https://konkurransetilsynet.no/wp-content/uploads/2019/07/offentlig-versjon-vedtak-v2014-2-altor-fund-iii-via-eli%2E%2E%2Epdf', dato: '2014-02-12' },
  K2: { tekst: 'Konkurransetilsynet, vedtak V2014-8 (godkjenning av FN7 Årgang 2014 II AS som kjøper av ni sentre)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/vedtak-v2014-8-elixia-holding-iii-as-health-fitness-nordic-ab-v-sats-norge.pdf', dato: '2014-05-28' },
  K3: { tekst: 'Gabrielsen og Johansen (UiB), «Fusjonskontrollen og avhjelpende tiltak», Konkurransetilsynets rapport 2/2018', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/2_2018_fusjonskontrollen-og-avhjelpende-tiltak-med-forsiden.pdf', dato: '2018' },
  K4: { tekst: 'Dagens Næringsliv, «Krevende å fusjonere Sats og Elixia»', url: 'https://www.dn.no/resultater/trening/krevende-a-fusjonere-sats-og-elixia/1-1-5426878', dato: '2015' },
});

const a = (merknad: string) => ref(K.K1, `V2014-2 tabell 7 (avsn. 239–240), omsetning 2012 i Stavanger/Sandnes. Intervallmidtpunkt. ${merknad}`);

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
    'Altor (ELIXIA) slo seg sammen med HFN Group (SATS og Fresh Fitness), de to største treningssenterkjedene i Norge. Konkurransetilsynet godkjente fusjonen 12. februar 2014 på vilkår om salg av 11 sentre i fem lokale markeder [K1]. Ni av sentrene gikk til en ny kjede eid av FN7 Årgang 2014 II AS [K2].',
    'Altor (ELIXIA) merged with HFN Group (SATS and Fresh Fitness), the two largest gym chains in Norway. The Norwegian Competition Authority cleared the merger on 12 February 2014 on condition that 11 centres in five local markets were sold [K1]. Nine of the centres went to a new chain owned by FN7 Årgang 2014 II AS [K2].',
  ),
  vurdering: to(
    'Tilsynet fant at fusjonen ville begrense konkurransen vesentlig i Oslo, Bærum, Stor-Oslo Nord, Bergensområdet og Stavanger/Sandnes [K1]. I Stavanger/Sandnes var ELIXIA klart størst med [40–50] % og SATS hadde [10–20] % av omsetningen i 2012; HHI og samlet andel er sladdet [K1]. Tiltaket var salg av 11 navngitte sentre, blant dem SATS Stavanger og SATS Sandnes, før gjennomføring i hvert område, og forbud mot tilbakevinningskampanjer i seks måneder [K1].',
    'The authority found that the merger would significantly restrict competition in Oslo, Bærum, Greater Oslo North, the Bergen area and Stavanger/Sandnes [K1]. In Stavanger/Sandnes ELIXIA was clearly the largest with [40–50]% and SATS had [10–20]% of revenue in 2012; the HHI and combined share are redacted [K1]. The remedy was the sale of 11 named centres, among them SATS Stavanger and SATS Sandnes, before completion in each area, and a six-month ban on win-back campaigns [K1].',
  ),
  myndighetensTall: [
    { navn: to('Stavanger/Sandnes: ELIXIA / SATS (omsetning 2012)', 'Stavanger/Sandnes: ELIXIA / SATS (revenue 2012)'), verdi: '[40–50] % / [10–20] %', kilde: ref(K.K1, 'tabell 7, avsn. 239–240') },
    { navn: to('Stavanger/Sandnes: Arena, Toppform, SiS / Aktiv, Pulz', 'Stavanger/Sandnes: Arena, Toppform, SiS / Aktiv, Pulz'), verdi: '[5–10] % hver / [0–5] % hver', kilde: ref(K.K1, 'tabell 7') },
    { navn: to('Sentre som skulle selges', 'Centres to be sold'), verdi: '11', kilde: ref(K.K1, 'avsn. 318') },
  ],
  kjede: {
    id: 'trening-stavanger-2012',
    navn: 'Treningssentre Stavanger/Sandnes 2012',
    aar: 2012,
    ledd: [
      {
        id: 'trening',
        navn: 'Treningssentre',
        marked: 'Treningssentertjenester i Stavanger/Sandnes',
        aktorer: [
          { id: 'elixia', navn: 'ELIXIA (Altor)', andel: 0.45, anslatt: true, kilde: a('Radens navn er sladdet; ELIXIA er «klart største» (avsn. 239).') },
          { id: 'sats', navn: 'SATS (HFN Group)', andel: 0.15, anslatt: true, kilde: a('') },
          { id: 'arena', navn: 'Arena', andel: 0.075, anslatt: true, kilde: a('') },
          { id: 'toppform', navn: 'Toppform', andel: 0.075, anslatt: true, kilde: a('') },
          { id: 'sis', navn: 'SiS', andel: 0.075, anslatt: true, kilde: a('') },
          { id: 'aktiv', navn: 'Aktiv', andel: 0.025, anslatt: true, kilde: a('') },
          { id: 'pulz', navn: 'Pulz', andel: 0.025, anslatt: true, kilde: a('') },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.875,
        restantakelse: 'atomistisk',
        antallTak: 20,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, 'tabell 7'),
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
        'SATS Stavanger og SATS Sandnes selges til en uavhengig kjøper [K1, K2]. Modellen antar at de to sentrene var hele SATS’ virksomhet i området, slik at strukturen blir som før med en ny eier i SATS’ sted. Vedtaket sier ikke hvor stor del av SATS’ omsetning der sentrene sto for [K1].',
        'SATS Stavanger and SATS Sandnes are sold to an independent buyer [K1, K2]. The model assumes the two centres were all of SATS’s business in the area, so the structure stays as before with a new owner in SATS’s place. The decision does not say how much of SATS’s revenue there the centres accounted for [K1].',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Rapporten fra 2018 gjengir VG (29.9.2014) om at Sats Elixia økte prisen med 77 %, og fant samme standard månedspris i alle regioner unntatt Grenland [K3]. Forfatterne tolker det som nasjonal prising som gjorde de lokale salgene lite virksomme, men understreker at det ikke er bevist [K3]. Konkurrenter beskrev de solgte sentrene som «ikke verdt noe særlig» (Aftenposten 6.11.2015, gjengitt i rapporten) [K3]. DN omtalte sammenslåingen som krevende [K4]. Kindex’ prediksjon om prisøkning (6–10 %) traff i retning; tallet på 77 % gjelder bestemte medlemskap og er ikke et snitt.',
      'The 2018 report cites VG (29.9.2014) saying that Sats Elixia raised prices by 77%, and found the same standard monthly price in all regions except Grenland [K3]. The authors read this as national pricing that made the local divestitures ineffective, but stress that it is not proven [K3]. Competitors described the divested centres as “not worth much” (Aftenposten 6.11.2015, cited in the report) [K3]. DN described the merger as demanding [K4]. Kindex’s price prediction (6–10%) was right in direction; the 77% figure applies to particular memberships and is not an average.',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    dom: { konklusjon: 'delvis_bekreftet', begrunnelse: to(
        'Prisene økte og ble ensartet nasjonalt etter fusjonen [K3], som tyder på at de lokale tiltakene ikke holdt prisene nede. Det finnes ingen økonometrisk ex post-studie, og tallet på 77 % er en avisoppgave [K3].',
        'Prices rose and became uniform nationally after the merger [K3], suggesting that the local remedies did not hold prices down. There is no econometric ex post study, and the 77% figure is a newspaper report [K3].',
      ) },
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
  antakelser: [
    'Ett lokalt marked (Stavanger/Sandnes), det mest konsentrerte der tilsynet oppga intervaller for begge partene.',
    'Andelene er midtpunktene i tilsynets intervaller; ELIXIA er satt til [40–50] % fordi tilsynet kaller ELIXIA «klart største».',
    'Resten (12,5 %) er uobservert med tak på 20 aktører.',
    'Logit med ε 2–4 og utenforandel 2–30 %.',
  ],
  datakvalitet: to(
    'Alle andeler er intervaller i den offentlige versjonen; Kindex bruker midtpunktene og merker dem som anslått [K1]. Navnet på raden med [40–50] % er sladdet, men teksten sier at ELIXIA er klart størst [K1]. Samlet andel og HHI er sladdet [K1].',
    'All shares are ranges in the public version; Kindex uses the midpoints and marks them as estimates [K1]. The name on the [40–50]% row is redacted, but the text says ELIXIA is clearly the largest [K1]. Combined share and HHI are redacted [K1].',
  ),
};
