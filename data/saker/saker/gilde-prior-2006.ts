import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2006-223 Gilde Norsk Kjøtt BA – Prior Norge BA – konkurranseloven § 16 – inngrep mot foretakssammenslutning (offentlig versjon, skannet), 9. juni 2006', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2006-223_gilde_prior.pdf', dato: '2006-06-09', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2006-223 Gilde Norsk Kjøtt BA – Prior Norge BA – konkurranseloven § 16 – inngrep mot foretakssammenslutning (public version, scanned), 9 June 2006' },
  K2: { tekst: 'Fornyings- og administrasjonsdepartementet, «Klage på Konkurransetilsynets vedtak V2006-223 – Forbud mot fusjonen mellom Gilde Norsk Kjøtt BA og Prior Norge BA – Konkurranseloven § 16», vår ref. 200602223 (skannet), 5. oktober 2006', url: 'https://www.regjeringen.no/globalassets/upload/kilde/fad/red/2003/0001/ddd/pdfv/292488-klagevedtak_gildeprior.pdf', dato: '2006-10-05', tekstEn: 'Fornyings- og administrasjonsdepartementet (Ministry of Government Administration and Reform), «Klage på Konkurransetilsynets vedtak V2006-223 – Forbud mot fusjonen mellom Gilde Norsk Kjøtt BA og Prior Norge BA – Konkurranseloven § 16», our ref. 200602223 (scanned), 5 October 2006' },
  K3: { tekst: 'Hjelmeng, E. og Sørgard, L., Konkurransepolitikk: rettslig og økonomisk analyse, Fagbokforlaget 2014, ISBN 978-82-450-1582-9, s. 176, 612 og 676–677 (Nasjonalbiblioteket)', url: 'https://urn.nb.no/URN:NBN:no-nb_digibok_2018042348510', dato: '2014', tekstEn: 'Hjelmeng, E. and Sørgard, L., Konkurransepolitikk: rettslig og økonomisk analyse, Fagbokforlaget 2014, ISBN 978-82-450-1582-9, pp. 176, 612 and 676–677 (National Library of Norway)' },
});

const tab = (nb: string, en: string) =>
  ref(
    K.K1,
    to(
      `S. 11–12: tabellen over markedsandeler (verdi, 2005) er sladdet; bare Prior, Cardinal Foods/Den Stolte Hane og Vestfold Fugl har over 2 %, og HHI er om lag 4 400. ${nb}`,
      `Pp. 11–12: the table of market shares (value, 2005) is redacted; only Prior, Cardinal Foods/Den Stolte Hane and Vestfold Fugl have more than 2%, and the HHI is about 4,400. ${en}`,
    ),
  );

export const sak: Sak = {
  id: 'gilde-prior-2006',
  tittel: to('Gilde / Prior', 'Gilde / Prior'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2006-223',
  aar: 2006,
  dato: '2006-06-09',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'forbudt',
  marked: to(
    'Foredlede fjørfeprodukter til dagligvare, storhusholdning og servicehandel, nasjonalt; tilsynet fant ikke et felles marked for rødt og hvitt kjøtt [K1, K2].',
    'Processed poultry products for grocery retail, catering and the convenience trade, national; the authority did not find a common market for red and white meat [K1, K2].',
  ),
  sammendrag: to(
    'Gilde, den store samvirkeprodusenten av rødt kjøtt, og Prior, som produserte kylling, kalkun og egg, avtalte å fusjonere 11. januar 2006 [K1]. Konkurransetilsynet forbød fusjonen 9. juni 2006 fordi Gilde var den eneste reelle potensielle konkurrenten til Prior i markedet for foredlet fjørfe [K1]. Fornyings- og administrasjonsdepartementet opphevet forbudet 5. oktober 2006 [K2].',
    'Gilde, the large cooperative producer of red meat, and Prior, which produced chicken, turkey and eggs, agreed to merge on 11 January 2006 [K1]. The Norwegian Competition Authority prohibited the merger on 9 June 2006 because Gilde was the only real potential competitor to Prior in the market for processed poultry [K1]. The Ministry of Government Administration and Reform lifted the prohibition on 5 October 2006 [K2].',
  ),
  vurdering: to(
    'Markedet for foredlede fjørfeprodukter, om lag 2,26 mrd. kr i 2005, var svært konsentrert med HHI om lag 4 400; andelene er sladdet [K1]. Saken gjaldt potensiell konkurranse: Gilde hadde råvaretilgang gjennom 28 000 bønder, distribusjon til alle de fire store dagligvaregrupperingene, produksjonsanlegg og allerede innslag av fjørfe i enkelte produkter under Terina [K1]. Tilsynet mente Gilde ville etablere seg i fjørfe uten fusjonen, og at fusjonen fjernet den eneste aktøren som kunne disiplinere Prior [K1]. Departementet var enig i markedsavgrensningen, i at markedet var vesentlig begrenset, og i at Gilde trolig ville etablert seg i et begrenset omfang [K2]. Men en slik etablering ville gjort Gilde avhengig av å kjøpe råvare fra Prior eller Cardinal Foods/Den Stolte Hane, og den ville ikke disiplinert Prior; vilkåret for inngrep var derfor ikke oppfylt [K2].',
    'The market for processed poultry products, about NOK 2.26bn in 2005, was highly concentrated with an HHI of about 4,400; the shares are redacted [K1]. The case concerned potential competition: Gilde had access to raw material through 28,000 farmers, distribution to all four large grocery groups, production plants and already some poultry in certain products under the Terina brand [K1]. The authority believed Gilde would enter poultry without the merger, and that the merger removed the only firm that could discipline Prior [K1]. The ministry agreed on market definition, that the market was significantly restricted, and that Gilde would probably have entered on a limited scale [K2]. But such entry would have made Gilde dependent on buying raw material from Prior or Cardinal Foods/Den Stolte Hane, and it would not have disciplined Prior; the condition for intervention was therefore not met [K2].',
  ),
  myndighetensTall: [
    { navn: to('HHI, foredlede fjørfeprodukter', 'HHI, processed poultry products'), verdi: 'om lag 4 400', verdiEn: 'about 4,400', kilde: ref(K.K1, to('s. 11–12', 'pp. 11–12')) },
    { navn: to('Markedsstørrelse 2005', 'Market size 2005'), verdi: 'om lag 2,26 mrd. kr', verdiEn: 'about NOK 2.26bn', kilde: ref(K.K1, to('s. 11', 'p. 11')) },
    { navn: to('Omsetning 2004 (Gilde / Prior)', 'Revenue 2004 (Gilde / Prior)'), verdi: '11 912 / 2 493 mill. kr', verdiEn: 'NOK 11,912m / 2,493m', kilde: ref(K.K1, to('s. 2', 'p. 2')) },
  ],
  kjede: {
    id: 'fjorfe-2005',
    navn: 'Foredlede fjørfeprodukter 2005',
    navnEn: 'Processed poultry products 2005',
    aar: 2005,
    ledd: [
      {
        id: 'fjorfe',
        navn: 'Produsenter av foredlet fjørfe',
        navnEn: 'Processed poultry producers',
        marked: 'Foredlede fjørfeprodukter til dagligvare, storhusholdning og servicehandel, Norge, 2005 (verdi)',
        markedEn: 'Processed poultry products for grocery retail, catering and the convenience trade, Norway, 2005 (value)',
        aktorer: [
          { id: 'prior', navn: 'Prior', andel: 0.58, anslatt: true, kilde: tab('Anslått slik at HHI blir om lag 4 400 sammen med Cardinal Foods/Den Stolte Hane.', 'Estimated so that the HHI is about 4,400 together with Cardinal Foods/Den Stolte Hane.') },
          { id: 'cardinal', navn: 'Cardinal Foods / Den Stolte Hane', andel: 0.32, anslatt: true, kilde: tab('Anslått; nest største aktør.', 'Estimated; second largest firm.') },
          { id: 'vestfold', navn: 'Vestfold Fugl', andel: 0.03, anslatt: true, kilde: tab('Anslått; over 2 %, kjøper råvare fra Prior.', 'Estimated; over 2%, buys raw material from Prior.') },
          { id: 'gilde', navn: 'Gilde (Terina)', andel: 0.005, anslatt: true, kilde: ref(K.K1, to('S. 18: Gilde har «allerede i dag innslag av fjørfe i enkelte produkter under varemerket Terina». Andelen er anslått.', 'P. 18: Gilde «already has some poultry in certain products under the Terina brand». The share is estimated.')) },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.935,
        restantakelse: 'atomistisk',
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        markedsstorrelseMnok: 2260,
        kilde: ref(K.K1, to('s. 11: totalmarkedet er anslått til om lag 2,26 mrd. kr (2005).', 'p. 11: the total market is estimated at about NOK 2.26bn (2005).')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt fusjon', 'Notified merger'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'fjorfe', aktorer: ['prior', 'gilde'], ny: 'prior' }],
      beskrivelse: to('Gilde og Prior fusjonerer; Gildes lille fjørfesalg legges til Prior [K1].', 'Gilde and Prior merge; Gilde’s small poultry sales are added to Prior [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: forbud', 'The decision: prohibition'),
      steg: [],
      beskrivelse: to('Fusjonen forbys; markedet er som før [K1].', 'The merger is prohibited; the market is as before [K1].'),
    },
  ],
  etterpa: {
    tekst: to(
      'Fusjonen ble gjennomført etter at departementet opphevet forbudet [K2]. Godeseth (2013) har analysert prisene Prior og Gilde fikk for kjøttprodukter før og etter fusjonen, og fant «ingen indikasjoner på at fusjonen hadde noen effekt på priser verken på rødt eller hvitt kjøtt» [K3]. Hjelmeng og Sørgard bruker funnet som støtte for at rødt og hvitt kjøtt ikke var i samme marked [K3]. De peker også på at departementets omgjøring var en faglig overprøving av tilsynets vurdering av potensiell konkurranse, ikke landbrukspolitikk [K3].',
      'The merger went ahead after the ministry lifted the prohibition [K2]. Godeseth (2013) analysed the prices Prior and Gilde obtained for meat products before and after the merger, and found “no indications that the merger had any effect on prices on either red or white meat” [K3]. Hjelmeng and Sørgard use the finding as support that red and white meat were not in the same market [K3]. They also point out that the ministry’s reversal was a professional review of the authority’s assessment of potential competition, not agricultural policy [K3].',
    ),
    kilder: [ref(K.K3, to('s. 176 og 612 fotnote 49', 'pp. 176 and 612, footnote 49'))],
    utvikling: 'konkurransen_holdt',
    begrunnelse: to(
      'Den eneste ex post-studien som er funnet, finner ingen priseffekt av fusjonen verken på rødt eller hvitt kjøtt [K3]. Forbehold: studien er en masteroppgave som her er gjengitt gjennom Hjelmeng og Sørgard, ikke lest direkte, og den ser på partenes egne priser, ikke på om Gilde ville ha disiplinert Prior som ny aktør [K3].',
      'The only ex post study found shows no price effect of the merger on either red or white meat [K3]. Caveats: the study is a master’s thesis cited here through Hjelmeng and Sørgard, not read directly, and it looks at the parties’ own prices, not at whether Gilde would have disciplined Prior as an entrant [K3].',
    ),
    omgjort: {
      av: to('Fornyings- og administrasjonsdepartementet', 'the Ministry of Government Administration and Reform'),
      aar: 2006,
      grunn: to(
        'Departementet fant at en begrenset etablering fra Gilde ikke ville disiplinert Prior, fordi Gilde ville vært avhengig av råvare fra sine viktigste konkurrenter, og at vilkåret for inngrep i § 16 derfor ikke var oppfylt [K2]. Omgjøringen var faglig, ikke politisk [K3].',
        'The ministry found that limited entry by Gilde would not have disciplined Prior, because Gilde would have depended on raw material from its main competitors, and that the condition for intervention in section 16 was therefore not met [K2]. The reversal was on the merits, not political [K3].',
      ),
      feilGrunnlag: true,
    },
    avgjorende: {
      svekket: to(
        'partenes priser på hvitt kjøtt steg etter fusjonen mer enn prisene til andre leverandører, slik at tapet av Gilde som mulig ny konkurrent til Prior, som tilsynet la vekt på, ble synlig i markedet [K1, K2]',
        'the parties’ prices for white meat rose after the merger more than other suppliers’ prices, so that the loss of Gilde as a possible new rival to Prior, which the authority stressed, became visible in the market [K1, K2]',
      ),
      holdt: to(
        'en studie som leses direkte og ser på priser i dagligvarehandelen, ikke bare partenes egne priser, også fant ingen priseffekt på rødt eller hvitt kjøtt etter 2006 [K3]',
        'a study read directly and looking at grocery retail prices, not just the parties’ own prices, also found no price effect on red or white meat after 2006 [K3]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'Prior anslått til 58 % og Gilde til 0,5 % [K1]: ΔHHI 58 til 4 455. Det er utenfor EUs trygge havn fordi Prior har over 50 % før fusjonen. Simulering (logit, ε 2–4, S₀ 2–30 %): snittpris +0,3 % (0,1–0,4), tap om lag 5 mill. kr per år (2–7) i et marked på 2,26 mrd. kr [K1]. Snittprisen under 5 % gir «bør undersøkes».',
      'Prior estimated at 58% and Gilde at 0.5% [K1]: ΔHHI 58 to 4,455. That is outside the EU safe harbour because Prior has more than 50% before the merger. Simulation (logit, ε 2–4, S₀ 2–30%): average price +0.3% (0.1–0.4), loss about NOK 5m a year (2–7) in a NOK 2.26bn market [K1]. An average price below 5% gives “should be investigated”.',
    ),
    motMyndigheten: to(
      'Mildere enn tilsynet, nærmere departementet. Regelen ser bare på andelene i dag og fanger ikke tapet av en potensiell konkurrent, som var hele tilsynets begrunnelse [K1]. Den flagger saken fordi markedet allerede var svært konsentrert, men tallene gir ikke grunnlag for inngrep. Departementet fant at Gilde som ny aktør uansett ville vært avhengig av råvare fra Prior eller Cardinal Foods [K2].',
      'Milder than the authority, closer to the ministry. The rule looks only at today’s shares and does not capture the loss of a potential competitor, which was the authority’s whole case [K1]. It flags the case because the market was already highly concentrated, but the numbers give no grounds for intervention. The ministry found that Gilde as an entrant would in any case have depended on raw material from Prior or Cardinal Foods [K2].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Kjeden er markedet for foredlede fjørfeprodukter, der tilsynet så skaden. Rødt kjøtt er ikke med, fordi både tilsynet og departementet fant at det ikke var i samme marked.',
      'The chain is the market for processed poultry products, where the authority saw the harm. Red meat is not included, because both the authority and the ministry found that it was not in the same market.',
    ),
    to(
      'Andelene er sladdet i begge vedtakene. De er anslått slik at HHI blir om lag 4 400, som tilsynet oppgir, og slik at bare Prior, Cardinal Foods/Den Stolte Hane og Vestfold Fugl har over 2 %.',
      'The shares are redacted in both decisions. They are estimated so that the HHI is about 4,400, as the authority states, and so that only Prior, Cardinal Foods/Den Stolte Hane and Vestfold Fugl have more than 2%.',
    ),
    to(
      'Gildes fjørfesalg under Terina er anslått til 0,5 %. Regelen ser bare på andelene i dag og fanger ikke potensiell konkurranse.',
      'Gilde’s poultry sales under Terina are estimated at 0.5%. The rule looks only at today’s shares and does not capture potential competition.',
    ),
    to('Logit med ε 2–4 og utenforandel 2–30 %; markedsstørrelse 2,26 mrd. kr.', 'Logit with ε 2–4 and outside share 2–30%; market size NOK 2.26bn.'),
  ]),
  datakvalitet: to(
    'Alle andelene er anslått, fordi tabellen i vedtaket er sladdet [K1]. HHI og markedsstørrelse er tilsynets [K1]. Ex post-funnet er gjengitt fra en lærebok; masteroppgaven er ikke funnet [K3]. Vedtakene er skannet og lest som bilder.',
    'All shares are estimates, because the table in the decision is redacted [K1]. The HHI and market size are the authority’s [K1]. The ex post finding is cited from a textbook; the master’s thesis has not been found [K3]. The decisions are scanned and were read as images.',
  ),
};
