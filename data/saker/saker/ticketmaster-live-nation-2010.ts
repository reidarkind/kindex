import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'U.S. Department of Justice, United States et al. v. Ticketmaster Entertainment, Inc. and Live Nation, Inc., No. 1:10-cv-00139 (D.D.C.): Complaint, Proposed Final Judgment og Competitive Impact Statement, 75 FR 6709–6728', tekstEn: 'U.S. Department of Justice, United States et al. v. Ticketmaster Entertainment, Inc. and Live Nation, Inc., No. 1:10-cv-00139 (D.D.C.): Complaint, Proposed Final Judgment and Competitive Impact Statement, 75 FR 6709–6728', url: 'https://www.govinfo.gov/content/pkg/FR-2010-02-10/html/2010-2754.htm', dato: '2010-02-10' },
  K2: { tekst: 'U.S. Department of Justice, Motion to Modify Final Judgment (ECF 22), United States et al. v. Ticketmaster Entertainment, Inc. et al.', tekstEn: 'U.S. Department of Justice, Motion to Modify Final Judgment (ECF 22), United States et al. v. Ticketmaster Entertainment, Inc. et al.', url: 'https://www.justice.gov/atr/case-document/file/1233396/dl', dato: '2020-01-08' },
  K3: { tekst: 'U.S. Department of Justice m.fl., Complaint, United States et al. v. Live Nation Entertainment, Inc. and Ticketmaster L.L.C., No. 1:24-cv-03973 (S.D.N.Y.)', tekstEn: 'U.S. Department of Justice et al., Complaint, United States et al. v. Live Nation Entertainment, Inc. and Ticketmaster L.L.C., No. 1:24-cv-03973 (S.D.N.Y.)', url: 'https://www.justice.gov/usdoj-media/atr/media/1353101/dl?inline=', dato: '2024-05-23' },
  K4: { tekst: 'U.S. Department of Justice, Proposed Final Judgment and Competitive Impact Statement, United States et al. v. Live Nation Entertainment, Inc. et al., 91 FR 41330', tekstEn: 'U.S. Department of Justice, Proposed Final Judgment and Competitive Impact Statement, United States et al. v. Live Nation Entertainment, Inc. et al., 91 FR 41330', url: 'https://www.govinfo.gov/content/pkg/FR-2026-07-06/html/2026-13623.htm', dato: '2026-07-06' },
  K5: { tekst: 'Associated Press (Larry Neumeister) via WHYY, «Jury finds that Ticketmaster and Live Nation had an anticompetitive monopoly over big concert venues»', tekstEn: 'Associated Press (Larry Neumeister) via WHYY, “Jury finds that Ticketmaster and Live Nation had an anticompetitive monopoly over big concert venues”', url: 'https://whyy.org/articles/ticketmaster-live-nation-anticompetitive-monopoly-jury-verdict/', dato: '2026-04-15' },
  K6: { tekst: 'TicketNews (Alton Beall), «Judge Probes Evidence Behind Live Nation Monopoly Verdict, Leaves Ruling Pending»', tekstEn: 'TicketNews (Alton Beall), “Judge Probes Evidence Behind Live Nation Monopoly Verdict, Leaves Ruling Pending”', url: 'https://www.ticketnews.com/2026/08/judge-probes-evidence-behind-live-nation-monopoly-verdict-leaves-ruling-pending/', dato: '2026-08-03' },
});

const a = ref(
  K.K1,
  to(
    'Complaint avsn. 37: DOJs beregning av andelene etter at Live Nation begynte å selge billetter til egne og noen andre arenaer; store konsertarenaer i USA (de 500 største etter Pollstar).',
    'Complaint para. 37: the DOJ’s calculation of the shares after Live Nation began selling tickets for its own and some other venues; major concert venues in the USA (the 500 largest according to Pollstar).',
  ),
);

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
    'Ifølge DOJ hadde Ticketmaster 82 % av primærbillettsalget til store konsertarenaer før Live Nation gikk inn, og den nest største, Tickets.com, under 4 % [K1]. Med Live Nation som billettselger falt Ticketmasters andel til 66 %, og Live Nation ble nest størst med 16 % [K1]. Fusjonen ville fjerne Live Nation som konkurrent og øke HHI med over 2 190 til over 6 900 [K1]. DOJ mente at lisensen til AEG og salget av Paciolan ville skape to nye konkurrenter, og at atferdsvilkårene ville hindre represalier mot arenaer som valgte andre billettselskaper og kobling av billettsalg til konserter [K1].',
    'According to the DOJ, Ticketmaster had 82% of primary ticketing for major concert venues before Live Nation entered, and the next largest, Tickets.com, under 4% [K1]. With Live Nation ticketing, Ticketmaster’s share fell to 66%, and Live Nation became second with 16% [K1]. The merger would eliminate Live Nation as a competitor and raise the HHI by over 2,190 to over 6,900 [K1]. The DOJ considered that the AEG licence and the Paciolan sale would create two new competitors, and that the behavioural conditions would prevent retaliation against venues that chose other ticketing companies and tying of ticketing to concerts [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler: Ticketmaster / Live Nation (etter Live Nations inntreden)', 'Shares: Ticketmaster / Live Nation (after Live Nation’s entry)'), verdi: '66 / 16 %', verdiEn: '66 / 16%', kilde: ref(K.K1, to('Complaint avsn. 37', 'Complaint para. 37')) },
    { navn: to('HHI etter / endring', 'HHI after / change'), verdi: 'over 6 900 / over 2 190', verdiEn: 'over 6,900 / over 2,190', kilde: ref(K.K1, to('Complaint avsn. 39', 'Complaint para. 39')) },
    { navn: to('Ticketmasters andel før Live Nation gikk inn', 'Ticketmaster’s share before Live Nation entered'), verdi: '82 %', verdiEn: '82%', kilde: ref(K.K1, to('Complaint avsn. 37', 'Complaint para. 37')) },
  ],
  kjede: {
    id: 'billetter-usa-2009',
    navn: 'Primærbillettsalg store konsertarenaer USA 2009',
    navnEn: 'Primary ticketing, major concert venues USA 2009',
    aar: 2009,
    ledd: [
      {
        id: 'billett',
        navn: 'Billettselskaper',
        navnEn: 'Ticketing companies',
        marked: 'Primær billettsalgstjeneste til store konsertarenaer i USA',
        markedEn: 'Primary ticketing services to major concert venues in the USA',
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
      'I 2020 ba DOJ retten om å forlenge vilkårene med fem og et halvt år, til utgangen av 2025, og skjerpe dem med blant annet en uavhengig monitor, etter at DOJ hadde funnet gjentatte brudd på forbudet mot represalier og kobling fra 2012 til 2019; selskapene sa seg enige i endringene, men bestred bruddene [K2]. I 2024 saksøkte DOJ og en rekke delstater Live Nation og Ticketmaster for ulovlig monopolisering; søksmålet hevder at Ticketmaster har om lag 80 % eller mer av primærbillettsalget til store konsertarenaer [K3]. DOJ og seks delstater forlikte under rettssaken i 2026 med nye vilkår, blant annet at selskapene gir fra seg kontrollen over 13 store amfier, gebyrtak ved egne amfier og løsere eksklusivitet i billettkontrakter, men uten å skille Ticketmaster fra Live Nation [K4, K5]. Forliket ble lagt fram for retten i juni 2026 og skal prøves etter Tunney Act; det var fortsatt til prøving i august 2026 [K4, K6]. De over 30 delstatene som fortsatte, vant fram: en jury fant 15. april 2026 at selskapene hadde et skadelig monopol over store konsertarenaer, med et overprisingsbeløp på 1,72 dollar per billett i 22 delstater [K5]. Selskapene har krevd dommen opphevet eller ny rettssak; dommeren hadde ikke avgjort kravet etter høringen 31. juli 2026, og spørsmålet om oppsplitting venter på den avgjørelsen [K6].',
      'In 2020 the DOJ asked the court to extend the conditions by five and a half years, to the end of 2025, and tighten them with, among other things, an independent monitor, after the DOJ had found repeated breaches of the ban on retaliation and tying from 2012 to 2019; the companies agreed to the changes but denied the breaches [K2]. In 2024 the DOJ and a number of states sued Live Nation and Ticketmaster for unlawful monopolisation; the complaint alleges that Ticketmaster has roughly 80% or more of primary ticketing for major concert venues [K3]. The DOJ and six states settled mid-trial in 2026 with new conditions, including giving up control of 13 large amphitheatres, fee caps at their own amphitheatres and looser exclusivity in ticketing contracts, but without separating Ticketmaster from Live Nation [K4, K5]. The settlement was filed with the court in June 2026 and is subject to Tunney Act review; it was still under review in August 2026 [K4, K6]. The more than 30 states that continued won: on 15 April 2026 a jury found that the companies had a harmful monopoly over major concert venues, with an overcharge of $1.72 per ticket in 22 states [K5]. The companies have moved to set aside the verdict or for a new trial; the judge had not ruled after the hearing on 31 July 2026, and the question of a break-up awaits that ruling [K6].',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4), ref(K.K5), ref(K.K6)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'DOJ fant selv at vilkårene ble brutt i årevis [K2], Ticketmasters andel var fortsatt om lag 80 % i 2024 ifølge søksmålet [K3], og en jury har funnet monopolisering og overpris [K5]. Forbehold: bruddene er DOJs påstander, som selskapene bestred [K2], andelene i 2024 er påstander fra saksøkerne [K3], juryavgjørelsen er ikke rettskraftig og kan endres [K6], og det finnes ingen fagfellevurdert ex post-studie av prisene.',
      'The DOJ itself found that the conditions were breached for years [K2], Ticketmaster’s share was still about 80% in 2024 according to the complaint [K3], and a jury has found monopolisation and overcharging [K5]. Caveats: the breaches are DOJ allegations, which the companies denied [K2], the 2024 shares are the plaintiffs’ allegations [K3], the jury verdict is not final and may change [K6], and there is no peer-reviewed ex post price study.',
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
  ...antakelser([
    to(
      'Horisontal fusjon på billettleddet; den vertikale siden (Live Nation som arrangør og arenaeier) er ikke modellert.',
      'Horizontal merger at the ticketing stage; the vertical side (Live Nation as promoter and venue owner) is not modelled.',
    ),
    to(
      'Andelene er DOJs beregning etter Live Nations inntreden; resten (18 %) er mindre billettselskaper, høyst 30 i alt.',
      'The shares are the DOJ’s calculation after Live Nation’s entry; the rest (18%) is smaller ticketing companies, at most 30 in total.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %.',
      'Logit with ε 2–4 and outside share 2–30%.',
    ),
  ]),
  datakvalitet: to(
    'Andelene er DOJs egne tall i søksmålet fra 2010 [K1]. Andelene etter 2010 er saksøkernes påstander [K3].',
    'The shares are the DOJ’s own figures in the 2010 complaint [K1]. The shares after 2010 are the plaintiffs’ allegations [K3].',
  ),
};
