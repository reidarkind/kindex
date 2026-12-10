import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'U.S. Department of Justice, United States et al. v. Ticketmaster Entertainment, Inc. and Live Nation, Inc., No. 1:10-cv-00139 (D.D.C.): Complaint, Proposed Final Judgment og Competitive Impact Statement, 75 FR 6709–6728', url: 'https://www.govinfo.gov/content/pkg/FR-2010-02-10/html/2010-2754.htm', dato: '2010-02-10' },
  K2: { tekst: 'U.S. Department of Justice, Motion to Modify Final Judgment (ECF 22), United States et al. v. Ticketmaster Entertainment, Inc. et al.', url: 'https://www.justice.gov/atr/case-document/file/1233396/dl', dato: '2020-01-08' },
  K3: { tekst: 'U.S. Department of Justice m.fl., Complaint, United States et al. v. Live Nation Entertainment, Inc. and Ticketmaster L.L.C., No. 1:24-cv-03973 (S.D.N.Y.)', url: 'https://www.justice.gov/usdoj-media/atr/media/1353101/dl?inline=', dato: '2024-05-23' },
  K4: { tekst: 'U.S. Department of Justice, Proposed Final Judgment and Competitive Impact Statement, United States et al. v. Live Nation Entertainment, Inc. et al., 91 FR 41330', url: 'https://www.govinfo.gov/content/pkg/FR-2026-07-06/html/2026-13623.htm', dato: '2026-07-06' },
  K5: { tekst: 'WHYY, «Jury finds Ticketmaster and Live Nation operated an anticompetitive monopoly»', url: 'https://whyy.org/articles/ticketmaster-live-nation-anticompetitive-monopoly-jury-verdict/', dato: '2026-04-15' },
});

const a = ref(K.K1, 'Complaint avsn. 37: DOJs beregning av andelene etter at Live Nation begynte å selge billetter til egne og noen andre arenaer; store konsertarenaer i USA (de 500 største etter Pollstar).');

export const sak: Sak = {
  id: 'ticketmaster-live-nation-2010',
  tittel: to('Ticketmaster / Live Nation', 'Ticketmaster / Live Nation'),
  myndighet: 'doj',
  saksnummer: '1:10-cv-00139 (D.D.C.)',
  aar: 2010,
  dato: '2010-01-25',
  land: 'US',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to(
    'Primær billettsalgstjeneste til store konsertarenaer i USA (de 500 arenaene med høyest inntekt ifølge Pollstar) [K1].',
    'Primary ticketing services to major concert venues in the United States (the 500 highest-grossing venues according to Pollstar) [K1].',
  ),
  sammendrag: to(
    'Ticketmaster, det største billettselskapet, slo seg sammen med Live Nation, den største konsertarrangøren, som nettopp hadde begynt å selge billetter selv. DOJ og flere delstater gikk til søksmål og forlikte samtidig med vilkår: lisens av Ticketmasters billettplattform til AEG, salg av Paciolan til Comcast-Spectacor og forbud mot represalier og kobling i ti år [K1].',
    'Ticketmaster, the largest ticketing company, merged with Live Nation, the largest concert promoter, which had just begun selling tickets itself. The DOJ and several states sued and settled at the same time with conditions: a licence of Ticketmaster’s ticketing platform to AEG, the sale of Paciolan to Comcast-Spectacor and a ten-year ban on retaliation and tying [K1].',
  ),
  vurdering: to(
    'Ifølge DOJ hadde Ticketmaster 82 % av primærbillettsalget til store konsertarenaer før Live Nation gikk inn, og den nest største, Tickets.com, under 4 % [K1]. Med Live Nation som billettselger falt Ticketmasters andel til 66 %, og Live Nation ble nest størst med 16 % [K1]. Fusjonen ville fjerne Live Nation som konkurrent og øke HHI med over 2 190 til over 6 900 [K1]. DOJ mente at lisensen til AEG og salget av Paciolan ville skape to nye konkurrenter, og at atferdsvilkårene ville hindre at den vertikale integrasjonen ble brukt mot arenaer som valgte andre [K1].',
    'According to the DOJ, Ticketmaster had 82% of primary ticketing for major concert venues before Live Nation entered, and the next largest, Tickets.com, under 4% [K1]. With Live Nation ticketing, Ticketmaster’s share fell to 66%, and Live Nation became second with 16% [K1]. The merger would eliminate Live Nation as a competitor and raise the HHI by over 2,190 to over 6,900 [K1]. The DOJ considered that the AEG licence and the Paciolan sale would create two new competitors, and that the behavioural conditions would stop the vertical integration being used against venues that chose others [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler: Ticketmaster / Live Nation (etter Live Nations inntreden)', 'Shares: Ticketmaster / Live Nation (after Live Nation’s entry)'), verdi: '66 / 16 %', kilde: ref(K.K1, 'Complaint avsn. 37') },
    { navn: to('HHI etter / endring', 'HHI after / change'), verdi: 'over 6 900 / over 2 190', kilde: ref(K.K1, 'Complaint avsn. 39') },
    { navn: to('Ticketmasters andel før Live Nation gikk inn', 'Ticketmaster’s share before Live Nation entered'), verdi: '82 %', kilde: ref(K.K1, 'Complaint avsn. 37') },
  ],
  kjede: {
    id: 'billetter-usa-2009',
    navn: 'Primærbillettsalg store konsertarenaer USA 2009',
    aar: 2009,
    ledd: [
      {
        id: 'billett',
        navn: 'Billettselskaper',
        marked: 'Primær billettsalgstjeneste til store konsertarenaer i USA',
        aktorer: [
          { id: 'ticketmaster', navn: 'Ticketmaster', andel: 0.66, kilde: a },
          { id: 'livenation', navn: 'Live Nation', andel: 0.16, kilde: a },
        ],
        malegrunnlag: 'annet',
        dekningsgrad: 0.82,
        restantakelse: 'atomistisk',
        antallTak: 30,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt fusjon', 'Notified merger'), steg: [{ type: 'horisontal_fusjon', ledd: 'billett', aktorer: ['ticketmaster', 'livenation'], ny: 'ticketmaster' }], beskrivelse: to('Ticketmaster og Live Nation slås sammen [K1].', 'Ticketmaster and Live Nation merge [K1].') },
    {
      id: 'vedtaket',
      navn: to('Vedtaket med vilkår', 'The decision with conditions'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'billett', aktorer: ['ticketmaster', 'livenation'], ny: 'ticketmaster' }],
      beskrivelse: to(
        'Fusjonen gjennomføres. Lisensen til AEG og salget av Paciolan skulle gi nye konkurrenter, men flytter ingen kjent andel, og atferdsvilkårene endrer ikke andelene; de er derfor ikke modellert [K1].',
        'The merger goes ahead. The AEG licence and the Paciolan sale were meant to create new competitors, but move no known share, and the behavioural conditions do not change the shares; they are therefore not modelled [K1].',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'I 2020 fikk DOJ retten til å forlenge og skjerpe vilkårene etter gjentatte brudd på forbudet mot represalier og kobling fra 2012 til 2019 [K2]. I 2024 saksøkte DOJ og en rekke delstater Live Nation og Ticketmaster for ulovlig monopolisering; søksmålet hevder at Ticketmaster har om lag 80 % eller mer av primærbillettsalget til store konsertarenaer [K3]. DOJ forlikte i 2026 med nye vilkår, blant annet salg av kontrollen over 13 amfier, men uten å splitte opp selskapet; retten hadde ennå ikke godkjent forliket [K4]. En jury fant i april 2026, i delstatenes sak, at selskapene hadde drevet et konkurransebegrensende monopol; dommen er ikke rettskraftig [K5].',
      'In 2020 the DOJ obtained a court order extending and tightening the conditions after repeated breaches of the ban on retaliation and tying from 2012 to 2019 [K2]. In 2024 the DOJ and a number of states sued Live Nation and Ticketmaster for unlawful monopolisation; the complaint alleges that Ticketmaster has roughly 80% or more of primary ticketing for major concert venues [K3]. The DOJ settled in 2026 with new conditions, including giving up control of 13 amphitheatres, but without breaking up the company; the court had not yet approved the settlement [K4]. In April 2026 a jury in the states’ case found that the companies had operated an anticompetitive monopoly; the verdict is not final [K5].',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4), ref(K.K5)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'DOJ dokumenterte selv at vilkårene ble brutt i årevis [K2], Ticketmasters andel var fortsatt om lag 80 % i 2024 ifølge søksmålet [K3], og en jury har funnet monopolisering [K5]. Forbehold: andelene i 2024 er påstander fra saksøkerne, juryavgjørelsen kan endres, og det finnes ingen ex post-studie av prisene [K3, K5].',
      'The DOJ itself documented that the conditions were breached for years [K2], Ticketmaster’s share was still about 80% in 2024 according to the complaint [K3], and a jury has found monopolisation [K5]. Caveats: the 2024 shares are the plaintiffs’ allegations, the jury verdict may change, and there is no ex post price study [K3, K5].',
    ),
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'ΔHHI 2 112 til 6 724 med DOJs andeler [K1], langt utenfor de trygge havnene i USAs retningslinjer fra 2010. Simulering: snittpris +10,8 % (4,3–16,8), partene +13,2 % (5,2–20,5), tap 8,3 % av omsetningen (3,6–12,6); kompenserende kostnadsreduksjon 35,1 %. Grunnlag for inngrep.',
      'ΔHHI 2,112 to 6,724 with the DOJ’s shares [K1], far outside the safe harbours of the 2010 US guidelines. Simulation: average price +10.8% (4.3–16.8), parties +13.2% (5.2–20.5), loss 8.3% of revenue (3.6–12.6); compensating cost reduction 35.1%. Grounds for intervention.',
    ),
    motMyndigheten: to(
      'Enig om skaden, uenig om svaret: DOJ så den samme konsentrasjonen og grep inn, men med lisens, salg av Paciolan og atferdsvilkår i stedet for å stanse fusjonen [K1]. Kindex kan ikke regne på om vilkår som ikke flytter andeler, virker.',
      'Agrees on the harm, not on the response: the DOJ saw the same concentration and intervened, but with a licence, the Paciolan sale and behavioural conditions rather than stopping the merger [K1]. Kindex cannot compute whether conditions that move no shares will work.',
    ),
  },
  kilder: K.alle,
  antakelser: [
    'Horisontal fusjon på billettleddet; den vertikale siden (Live Nation som arrangør og arenaeier) er ikke modellert.',
    'Andelene er DOJs beregning etter Live Nations inntreden; resten (18 %) er mindre billettselskaper, høyst 30 i alt.',
    'Logit med ε 2–4 og utenforandel 2–30 %.',
  ],
  datakvalitet: to(
    'Andelene er DOJs egne tall i søksmålet fra 2010 [K1]. Andelene etter 2010 er saksøkernes påstander [K3].',
    'The shares are the DOJ’s own figures in the 2010 complaint [K1]. The shares after 2010 are the plaintiffs’ allegations [K3].',
  ),
};
