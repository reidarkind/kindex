import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, A2001-21 SAS’ erverv av 68,8 prosent av aksjene i Braathens ASA – konkurranseloven § 3-11 – avgjørelse om ikke å gripe inn', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), A2001-21 SAS’ erverv av 68,8 prosent av aksjene i Braathens ASA – konkurranseloven § 3-11 – decision not to intervene', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/a2001-21.pdf', dato: '2001-10-23' },
  K2: { tekst: 'Steen, F. og Sørgard, L., «From a regulated duopoly to a private monopoly; The deregulation of the Norwegian airline industry», SNF Working Paper 40/02', tekstEn: 'Steen, F. and Sørgard, L., “From a regulated duopoly to a private monopoly; The deregulation of the Norwegian airline industry”, SNF Working Paper 40/02', url: 'https://snf.no/media/e4te15ur/a40_02.pdf', dato: '2002-07' },
  K3: { tekst: 'Lian, J. I., Eriksen, K. S., Lauridsen, H. og Rideng, A., «Norsk innenlandsk luftfart – konkurranse og monopol», TØI rapport 586/2002', tekstEn: 'Lian, J. I., Eriksen, K. S., Lauridsen, H. and Rideng, A., “Norsk innenlandsk luftfart – konkurranse og monopol”, TØI (Institute of Transport Economics) report 586/2002', url: 'https://toi.no/getfile.php/Publikasjoner/T%C3%98I%20rapporter/2002/586-2002/Rapport%20586-2008-el.pdf', dato: '2002-08' },
  K4: { tekst: 'Steen, F. og Sørgard, L., «From a regulated duopoly to a private monopoly: The deregulation of the Norwegian airline industry», Swedish Economic Policy Review 9(2), 2002, s. 191–222 (forfatternes manus; sidetall i manuset)', tekstEn: 'Steen, F. and Sørgard, L., “From a regulated duopoly to a private monopoly: The deregulation of the Norwegian airline industry”, Swedish Economic Policy Review 9(2), 2002, pp. 191–222 (the authors’ manuscript; page numbers in the manuscript)', url: 'https://akkonkstrat.portfolio.no/data/980db3e8-9cfe-4d2d-9fa7-49d5bc26fe4d', dato: '2002' },
  K5: { tekst: 'Larsen, T., «SAS kutter prisene», Dagens Næringsliv 11. september 2003, s. 8', tekstEn: 'Larsen, T., “SAS kutter prisene”, Dagens Næringsliv 11 September 2003, p. 8', url: 'https://akkonkstrat.portfolio.no/data/15370dd0-bdc5-4575-9319-4c4817723209', dato: '2003-09-11' },
});

const a = (nb: string, en: string) => ref(K.K2, to(`S. 3: «almost equal market shares in the domestic market». ${nb}`, `P. 3: “almost equal market shares in the domestic market”. ${en}`));

export const sak: Sak = {
  id: 'sas-braathens-2001',
  tittel: to('SAS / Braathens', 'SAS / Braathens'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'A2001-21',
  aar: 2001,
  dato: '2001-10-23',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Lufttransport av passasjerer på norske innenlandsruter [K1].',
    'Air passenger transport on Norwegian domestic routes [K1].',
  ),
  sammendrag: to(
    'SAS kjøpte 68,8 % av aksjene i Braathens. Konkurransetilsynet varslet inngrep i august 2001, men besluttet 23. oktober 2001 ikke å gripe inn, fordi tilsynet etter 11. september anså Braathens som en fallittbedrift [K1].',
    'SAS bought 68.8% of the shares in Braathens. The Norwegian Competition Authority gave notice of intervention in August 2001, but decided on 23 October 2001 not to intervene, because after 11 September it regarded Braathens as a failing firm [K1].',
  ),
  vurdering: to(
    'I varselet i august mente tilsynet at konkurransen allerede var vesentlig begrenset og at ervervet forsterket begrensningen [K1]. Det fantes ingen andre aktører av konkurransemessig betydning enn SAS og Braathens på innenlandsrutene [K1]. Tilsynet godtok likevel fallittbedriftsforsvaret: Braathens var nær konkurs, det fantes ingen alternative kjøpere, og ved en konkurs ville SAS ta Braathens’ etterspørsel, så en konkurs ville ikke gjøre det lettere for nye aktører å etablere seg [K1]. Konkurransesituasjonen ville dermed bli den samme med og uten ervervet [K1]. Vedtaket oppgir ingen andeler; de to selskapene hadde om lag like store andeler innenlands [K1, K2].',
    'In its August notice the authority considered that competition was already significantly restricted and that the acquisition reinforced the restriction [K1]. There were no other actors of competitive significance than SAS and Braathens on domestic routes [K1]. Even so, it accepted the failing-firm defence: Braathens was close to bankruptcy, there were no alternative buyers, and in a bankruptcy SAS would take Braathens’ demand, so a bankruptcy would not make entry easier [K1]. The competitive situation would therefore be the same with and without the acquisition [K1]. The decision gives no shares; the two airlines had roughly equal domestic shares [K1, K2].',
  ),
  myndighetensTall: [
    { navn: to('Aktører av konkurransemessig betydning innenlands', 'Actors of competitive significance on domestic routes'), verdi: 'SAS (med Widerøe) og Braathens', verdiEn: 'SAS (with Widerøe) and Braathens', kilde: ref(K.K1, to('pkt. 3.3', 'section 3.3')) },
    { navn: to('Andel av aksjene SAS kjøpte', 'Share of the stock SAS bought'), verdi: '68,8 %', verdiEn: '68.8%', kilde: ref(K.K1) },
  ],
  kjede: {
    id: 'innenriksfly-2001',
    navn: 'Norsk innenriksluftfart 2001',
    navnEn: 'Norwegian domestic aviation 2001',
    aar: 2001,
    ledd: [
      {
        id: 'fly',
        navn: 'Flyselskaper',
        navnEn: 'Airlines',
        marked: 'Passasjertransport på norske innenlandsruter, nasjonalt',
        markedEn: 'Passenger transport on Norwegian domestic routes, national',
        aktorer: [
          { id: 'sas', navn: 'SAS (med Widerøe)', navnEn: 'SAS (with Widerøe)', andel: 0.5, anslatt: true, kilde: a('Lik deling anslått; nøyaktige andeler er ikke publisert.', 'Equal split estimated; exact shares are not published.') },
          { id: 'braathens', navn: 'Braathens', andel: 0.5, anslatt: true, kilde: a('Lik deling anslått; nøyaktige andeler er ikke publisert.', 'Equal split estimated; exact shares are not published.') },
        ],
        malegrunnlag: 'annet',
        dekningsgrad: 1,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('pkt. 3.3: ingen andre aktører av konkurransemessig betydning', 'section 3.3: no other firms of competitive significance')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Ervervet', 'The acquisition'), steg: [{ type: 'horisontal_fusjon', ledd: 'fly', aktorer: ['sas', 'braathens'], ny: 'sas' }], beskrivelse: to('SAS overtar Braathens [K1].', 'SAS takes over Braathens [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket: ingen inngrep', 'The decision: no intervention'), steg: [{ type: 'horisontal_fusjon', ledd: 'fly', aktorer: ['sas', 'braathens'], ny: 'sas' }], beskrivelse: to('Som meldt [K1].', 'As notified [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Det første året etter overtakelsen kuttet SAS kapasiteten med 15 % i setekilometer og nær 20 % i avganger, og inntekten per passasjerkilometer økte sterkt [K3]. SAS’ yield innenlands steg 12,2 % i 2001 og 17,3 % i første kvartal 2002, mens Norge var det eneste markedet i SAS-systemet med yield-forbedring i 2001 [K3]. Flyprisene i konsumprisindeksen steg 39 % fra 1998 til 2002 utenom passasjeravgiften, en realprisøkning på 26 %; økningen startet før oppkjøpet [K3]. TØI kalte det «klassisk monopoladferd», men pekte også på 11. september og svake økonomiske utsikter [K3]. I 2002 varslet Norwegian Air Shuttle ruter fra Oslo til Stavanger, Bergen, Trondheim og Tromsø, og SAS satte ned prisene noe [K3]. Steen og Sørgard viser at fullprisen (C-prisen) alt hadde steget med i snitt over 27 % fra 1998 til mai 2001, mot 10–20 % for KPI og andre transportformer, delvis på grunn av storkunderabattene; SAS’ ansvarlige for storkundeavtaler sa at en fusjon ville gjøre det mulig å «redusere rabattnivået» [K4]. Norwegian startet på de fire største innenlandsrutene 1. september 2002 [K4]. Et år senere varslet SAS at prisene på enkeltstrekninger innenlands skulle ned med i snitt om lag 20 %, som del av en ny lavprisstrategi med mindre servering [K5].',
      'In the first year after the takeover SAS cut capacity by 15% in seat-kilometres and nearly 20% in departures, and revenue per passenger-kilometre rose sharply [K3]. SAS’s domestic yield rose 12.2% in 2001 and 17.3% in the first quarter of 2002, while Norway was the only market in the SAS system with a yield improvement in 2001 [K3]. Air fares in the consumer price index rose 39% from 1998 to 2002 excluding the passenger tax, a real increase of 26%; the rise began before the acquisition [K3]. TØI called it “classic monopoly behaviour”, but also pointed to 11 September and weak economic prospects [K3]. In 2002 Norwegian Air Shuttle announced routes from Oslo to Stavanger, Bergen, Trondheim and Tromsø, and SAS cut its prices somewhat [K3]. Steen and Sørgard show that the full-fare C-price had already risen by more than 27% on average from 1998 to May 2001, against 10–20% for the CPI and other modes of transport, partly because of the large-customer discounts; SAS’s head of large-customer contracts said that a merger would make it possible to “reduce the discount level” [K4]. Norwegian entered the four largest domestic routes on 1 September 2002 [K4]. A year later SAS announced an average cut of about 20% in fares on single domestic routes in Norway, as part of a new low-price strategy with less on-board service [K5].',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4, to('manus s. 23, 26 og 40', 'manuscript pp. 23, 26 and 40')), ref(K.K5)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'Kapasiteten falt og prisene og yielden steg markert det første året med monopol [K3]. Norwegians inntreden i september 2002 svekker også tilsynets antakelse om at en konkurs ikke ville gjøre det lettere for nye aktører [K1, K3, K4]. Monopolperioden var kort: Norwegian kom inn i 2002, og året etter kuttet SAS prisene med om lag 20 % (DN oppgir ikke Norwegian som grunn) [K4, K5]. Forbehold: studien er beskrivende, prisene steg alt før oppkjøpet, og 11. september påvirket markedet; hva en Braathens-konkurs ville gitt, kan ikke observeres [K3].',
      'Capacity fell and prices and yield rose markedly in the first year of monopoly [K3]. Norwegian’s entry in September 2002 also weakens the authority’s assumption that a bankruptcy would not make entry easier [K1, K3, K4]. The monopoly period was short: Norwegian entered in 2002, and the year after SAS cut fares by about 20% (DN does not give Norwegian as the reason) [K4, K5]. Caveats: the study is descriptive, prices were already rising before the acquisition, and 11 September affected the market; what a Braathens bankruptcy would have produced cannot be observed [K3].',
    ),
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Fra to like store aktører til monopol (anslåtte andeler [K2]): ΔHHI 5 000 til 10 000, langt utenfor EUs trygge havner. Simulering: snittpris +30,8 % (10,8–66,7), tap 27,7 % av omsetningen (9,6–62,2); kompenserende kostnadsreduksjon 180 %. Grunnlag for inngrep. Spennet er bredt fordi utenforalternativet (tog, bil, buss) avgjør prisen til en monopolist.',
      'From two equal actors to monopoly (estimated shares [K2]): ΔHHI 5,000 to 10,000, far outside the EU safe harbours. Simulation: average price +30.8% (10.8–66.7), loss 27.7% of revenue (9.6–62.2); compensating cost reduction 180%. Grounds for intervention. The range is wide because the outside option (train, car, bus) sets a monopolist’s price.',
    ),
    motMyndigheten: to(
      'Uenig i utfallet, men ikke i analysen av markedet: tilsynet så også en vesentlig konkurransebegrensning, og godkjente fordi det mente en Braathens-konkurs ville gitt samme resultat [K1]. Kindex vurderer ikke fallittbedriftsforsvaret; regelen sammenligner med markedet før.',
      'Disagrees on the outcome, but not on the market analysis: the authority also saw a significant restriction of competition, and cleared because it believed a Braathens bankruptcy would have produced the same result [K1]. Kindex does not assess the failing-firm defence; the rule compares with the market before.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett nasjonalt marked; tilsynet og forskningen ser på ruter, der hvert selskap var alene på mange av dem.',
      'One national market; the authority and the research look at routes, where each airline was alone on many of them.',
    ),
    to(
      'Andelene er anslått til 50/50 ut fra at selskapene hadde om lag like store andeler innenlands.',
      'The shares are estimated at 50/50 because the airlines had roughly equal shares on domestic routes.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 % (tog, bil og buss som utenforalternativ).',
      'Logit with ε 2–4 and outside share 2–30% (train, car and bus as the outside option).',
    ),
    to(
      'Fallittbedriftsforsvaret er ikke modellert: regelen sammenligner med markedet før, ikke med en konkurs.',
      'The failing firm defence is not modelled: the rule compares with the market before, not with a bankruptcy.',
    ),
  ]),
  datakvalitet: to(
    'Vedtaket oppgir ingen andeler [K1]. Kindex bruker en lik deling, anslått fra forskningen [K2], og merker andelene som anslått.',
    'The decision gives no shares [K1]. Kindex uses an equal split, estimated from the research [K2], and marks the shares as estimates.',
  ),
};
