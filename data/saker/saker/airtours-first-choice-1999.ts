import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Europakommisjonen, sak IV/M.1524 Airtours/First Choice, vedtak etter artikkel 8(3)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m1524_en.pdf', dato: '1999-09-22', tekstEn: 'European Commission, case IV/M.1524 Airtours/First Choice, decision under Article 8(3)' },
  K2: { tekst: 'EF-domstolen, pressemelding 50/02: Rettens dom i sak T-342/99 Airtours mot Kommisjonen', url: 'https://curia.europa.eu/en/actu/communiques/cp02/aff/cp0250en.htm', dato: '2002-06-06', tekstEn: 'Court of Justice of the European Communities, press release 50/02: judgment of the Court of First Instance in case T-342/99 Airtours v Commission' },
  K3: { tekst: 'Europakommisjonen, sak COMP/M.4600 TUI/First Choice, vedtak etter artikkel 6(1)(b) med tilsagn etter artikkel 6(2)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4600_20070604_20212_en.pdf', dato: '2007-06-04', tekstEn: 'European Commission, case COMP/M.4600 TUI/First Choice, decision under Article 6(1)(b) with commitments under Article 6(2)' },
  K4: { tekst: 'Europakommisjonen, sak COMP/M.4601 KarstadtQuelle/MyTravel, vedtak etter artikkel 6(1)(b)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4601_20070504_20310_en.pdf', dato: '2007-05-04', tekstEn: 'European Commission, case COMP/M.4601 KarstadtQuelle/MyTravel, decision under Article 6(1)(b)' },
  K5: { tekst: 'Financial Services Authority, Final Notice til MyTravel Group plc', url: 'https://www.fca.org.uk/publication/final-notices/mytravel_14jul05.pdf', dato: '2005-07-14', tekstEn: 'Financial Services Authority, Final Notice to MyTravel Group plc' },
});

const a = ref(K.K1, to('Tabell 1 (avsn. 72): AC Nielsen, «short haul beach», volum, sommeren 1998.', 'Table 1 (para. 72): AC Nielsen, “short haul beach”, volume, summer 1998.'));

export const sak: Sak = {
  id: 'airtours-first-choice-1999',
  tittel: to('Airtours / First Choice', 'Airtours / First Choice'),
  myndighet: 'europakommisjonen',
  saksnummer: 'IV/M.1524',
  aar: 1999,
  dato: '1999-09-22',
  land: 'EU',
  sakstype: 'horisontal_fusjon',
  utfall: 'forbudt',
  marked: to(
    'Pakkereiser til kortreisemål i utlandet solgt i Storbritannia; langreiser er et eget marked [K1].',
    'Short-haul foreign package holidays sold in the United Kingdom; long-haul is a separate market [K1].',
  ),
  sammendrag: to(
    'Airtours la inn et overtakelsesbud på First Choice 29. april 1999 [K2]. Kommisjonen forbød fusjonen 22. september 1999 fordi den ville gi Airtours/First Choice, Thomson og Thomas Cook en kollektiv dominerende stilling [K1, K2]. Retten i første instans annullerte forbudet 6. juni 2002 [K2].',
    'Airtours launched a takeover bid for First Choice on 29 April 1999 [K2]. The Commission prohibited the merger on 22 September 1999 because it would give Airtours/First Choice, Thomson and Thomas Cook a collective dominant position [K1, K2]. The Court of First Instance annulled the prohibition on 6 June 2002 [K2].',
  ),
  vurdering: to(
    'Kommisjonen mente at de tre store etter fusjonen ville få insentiv til å begrense kapasiteten og dermed heve prisene, uten avtale, og at små turoperatører ville bli ytterligere marginalisert [K1, K2]. Med Nielsens tall hadde Airtours 19,4 %, First Choice 15,0 %, Thomson 30,7 % og Thomas Cook 20,4 % sommeren 1998 [K1]. Kommisjonen regnet at de tre største ville gå fra om lag 70 % til 83 %, og at HHI ville stige fra om lag 1 700 til over 2 150 [K1]. Saken gjaldt samordnede virkninger, ikke en ensidig prisøkning hos partene [K1].',
    'The Commission considered that after the merger the big three would have an incentive to restrict capacity and so raise prices, without any agreement, and that small tour operators would be further marginalised [K1, K2]. On Nielsen figures Airtours had 19.4%, First Choice 15.0%, Thomson 30.7% and Thomas Cook 20.4% in summer 1998 [K1]. The Commission calculated that the three largest would go from about 70% to 83%, and that the HHI would rise from about 1,700 to over 2,150 [K1]. The case concerned coordinated effects, not a unilateral price rise by the parties [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler sommeren 1998 (Nielsen): Thomson / Thomas Cook / Airtours / First Choice', 'Shares summer 1998 (Nielsen): Thomson / Thomas Cook / Airtours / First Choice'), verdi: '30,7 / 20,4 / 19,4 / 15,0 %', verdiEn: '30.7 / 20.4 / 19.4 / 15.0%', kilde: ref(K.K1, to('tabell 1, avsn. 72', 'table 1, para. 72')) },
    { navn: to('De tre største før / etter; HHI før / etter', 'Top three before / after; HHI before / after'), verdi: 'ca. 70 / 83 %; ca. 1 700 / over 2 150', verdiEn: 'about 70 / 83%; about 1,700 / over 2,150', kilde: ref(K.K1, to('avsn. 139', 'para. 139')) },
  ],
  kjede: {
    id: 'pakkereiser-uk-1998',
    navn: 'Pakkereiser Storbritannia 1998',
    navnEn: 'Package holidays United Kingdom 1998',
    aar: 1998,
    ledd: [
      {
        id: 'turoperatorer',
        navn: 'Turoperatører',
        navnEn: 'Tour operators',
        marked: 'Pakkereiser til kortreisemål i utlandet, Storbritannia',
        markedEn: 'Package holidays to short-haul destinations abroad, United Kingdom',
        aktorer: [
          { id: 'thomson', navn: 'Thomson', andel: 0.307, kilde: a },
          { id: 'thomascook', navn: 'Thomas Cook', andel: 0.204, kilde: a },
          { id: 'airtours', navn: 'Airtours', andel: 0.194, kilde: a },
          { id: 'firstchoice', navn: 'First Choice', andel: 0.15, kilde: a },
          { id: 'cosmos', navn: 'Cosmos/Avro', andel: 0.029, kilde: a },
          { id: 'manos', navn: 'Manos', andel: 0.017, kilde: a },
          { id: 'kosmar', navn: 'Kosmar', andel: 0.017, kilde: a },
        ],
        malegrunnlag: 'volum',
        dekningsgrad: 0.918,
        restantakelse: 'atomistisk',
        antallTak: 200,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt fusjon', 'Notified merger'), steg: [{ type: 'horisontal_fusjon', ledd: 'turoperatorer', aktorer: ['airtours', 'firstchoice'], ny: 'airtours' }], beskrivelse: to('Airtours kjøper First Choice [K1].', 'Airtours buys First Choice [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket: forbudt', 'The decision: prohibited'), steg: [], beskrivelse: to('Fusjonen gjennomføres ikke; markedet er som før [K1].', 'The merger does not go ahead; the market is as before [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Retten i første instans fant at Kommisjonen ikke hadde bevist at fusjonen ville skape en kollektiv dominerende stilling: Kommisjonen tok feil i at fusjonen ville gjøre det lettere for de store å forstå og følge hverandres strategier, den hadde ikke vist hvordan avvik kunne straffes, og den undervurderte små turoperatører, nye aktører og forbrukerne [K2]. I 2007 godkjente Kommisjonen uten fase 2 både Thomas Cooks fusjon med MyTravel, som het Airtours fram til 2002 [K4, K5], og TUIs kjøp av First Choice, det siste med vilkår om salg av TUIs virksomhet i Irland [K3]. TUI hadde kjøpt Thomson i 1999 [K3]. Etter dem hadde de to gruppene 70–80 % av kortreisene [K3]. Kommisjonen avviste samordnede virkninger etter kriteriene Retten satte opp i Airtours-dommen, blant annet fordi mangfoldet av produkter og fremveksten av uavhengige reiser og dynamiske pakker gjorde markedet mindre gjennomsiktig [K3, K4]. Ingen ex post-studie av priser er funnet.',
      'The Court of First Instance found that the Commission had not proved that the merger would create a collective dominant position: the Commission was wrong that the merger would make it easier for the large operators to read and follow each other’s strategies, it had not shown how deviation could be punished, and it underestimated small tour operators, new entrants and consumers [K2]. In 2007 the Commission cleared, without a phase 2 investigation, both Thomas Cook’s merger with MyTravel, which was called Airtours until 2002 [K4, K5], and TUI’s acquisition of First Choice, the latter subject to the sale of TUI’s business in Ireland [K3]. TUI had bought Thomson in 1999 [K3]. Afterwards the two groups held 70–80% of short-haul [K3]. The Commission rejected coordinated effects under the criteria the court set out in the Airtours judgment, partly because the variety of products and the rise of independent travel and dynamic packaging made the market less transparent [K3, K4]. No ex post price study has been found.',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4), ref(K.K5)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Fusjonen ble ikke gjennomført; First Choice var fortsatt selvstendig da TUI kjøpte selskapet i 2007 [K3], og ingen ex post-studie av markedet etter forbudet er funnet. Markedet ble senere enda mer konsentrert gjennom to fusjoner Kommisjonen godkjente [K3, K4], men det sier ikke om samordningen i 1999 ville skjedd.',
      'The merger did not go ahead; First Choice was still independent when TUI bought it in 2007 [K3], and no ex post study of the market after the prohibition has been found. The market later became even more concentrated through two mergers the Commission cleared [K3, K4], but that does not show whether the 1999 coordination would have happened.',
    ),
    omgjort: {
      av: to('Retten i første instans (T-342/99)', 'the Court of First Instance (T-342/99)'),
      aar: 2002,
      grunn: to(
        'Retten annullerte forbudet fordi Kommisjonen ikke hadde bevist at vilkårene for kollektiv dominans var oppfylt: gjennomsiktighet, en mekanisme for å straffe avvik og manglende motmakt fra små aktører, nye aktører og forbrukere [K2].',
        'The court annulled the prohibition because the Commission had not proved that the conditions for collective dominance were met: transparency, a mechanism to punish deviation and the absence of countervailing pressure from small operators, entrants and consumers [K2].',
      ),
      feilGrunnlag: true,
    },
    hvorforUavklart: to(
      'Fusjonen ble forbudt og aldri gjennomført, så samordningen Kommisjonen fryktet kunne ikke observeres [K2]. Ingen ex post-studie av priser eller kapasitet etter 1999 er funnet, og de senere fusjonene i 2007 ble vurdert i et marked som hadde endret seg [K3, K4]. Myndighetens dom er bommet uansett, fordi Retten annullerte forbudet [K2].',
      'The merger was prohibited and never went ahead, so the coordination the Commission feared could not be observed [K2]. No ex post study of prices or capacity after 1999 has been found, and the later mergers in 2007 were assessed in a market that had changed [K3, K4]. The authority’s verdict is missed regardless, because the court annulled the prohibition [K2].',
    ),
    avgjorende: {
      svekket: to(
        'de tre store turoperatørene i Storbritannia samordnet kapasiteten på kortreiser etter 1999, for eksempel ved å kutte kapasitet i takt og holde prisene oppe, slik Kommisjonen fryktet [K1]',
        'the three large UK tour operators coordinated short-haul capacity after 1999, for example by cutting capacity in step and keeping prices up, as the Commission feared [K1]',
      ),
      holdt: to(
        'små turoperatører, nye aktører og uavhengige reiser vant andeler og holdt prisene på kortreiser nede etter 1999, slik Retten la vekt på og Kommisjonen selv fant i 2007 [K2, K3, K4]',
        'small tour operators, new entrants and independent travel won share and kept short-haul prices down after 1999, as the court stressed and the Commission itself found in 2007 [K2, K3, K4]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'ΔHHI 582 til 2 556 med Nielsens andeler [K1], utenfor EUs trygge havner. Simulering: snittpris +2,5 % (1,1–3,5), partene +6,2 % (3,0–8,6), tap 2,3 % av omsetningen (1,1–3,3); kompenserende kostnadsreduksjon 8,6 %. Under grensen på 5 % for snittprisen: bør undersøkes. Simuleringen er ensidig og sier ingenting om samordning.',
      'ΔHHI 582 to 2,556 with Nielsen’s shares [K1], outside the EU safe harbours. Simulation: average price +2.5% (1.1–3.5), parties +6.2% (3.0–8.6), loss 2.3% of revenue (1.1–3.3); compensating cost reduction 8.6%. Below the 5% threshold for the average price: should be investigated. The simulation is unilateral and says nothing about coordination.',
    ),
    motMyndigheten: to(
      'Mildere enn myndigheten: Kommisjonen forbød fusjonen på grunn av samordnede virkninger [K1], mens Kindex bare ville bedt om undersøkelse. Kindex kan ikke vurdere samordning, som var det saken og dommen dreide seg om [K2].',
      'Milder than the authority: the Commission prohibited the merger because of coordinated effects [K1], whereas Kindex would only have asked for an investigation. Kindex cannot assess coordination, which is what the case and the judgment were about [K2].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Kortreiser fra Storbritannia, Nielsens tall for sommeren 1998; Kommisjonens egne anslag i avsn. 72 er litt annerledes (Airtours 21 %, First Choice 11 %).',
      'Short-haul holidays from the United Kingdom, Nielsen’s figures for summer 1998; the Commission’s own estimates in para. 72 are slightly different (Airtours 21%, First Choice 11%).',
    ),
    to('Resten (8,2 %) er små turoperatører, høyst 200 i alt.', 'The rest (8.2%) is small tour operators, at most 200 in all.'),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %. Simuleringen er ensidig; samordnede virkninger, som saken gjaldt, er ikke modellert.',
      'Logit with ε 2–4 and outside share 2–30%. The simulation is unilateral; coordinated effects, which the case was about, are not modelled.',
    ),
  ]),
  datakvalitet: to(
    'Andelene er Nielsens volumtall for sommeren 1998, gjengitt i vedtaket [K1]. Pressemeldingen om dommen gir litt andre tall for de tre største (68 % til 79 %) [K2].',
    'The shares are Nielsen volume figures for summer 1998, reproduced in the decision [K1]. The press release on the judgment gives slightly different figures for the top three (68% to 79%) [K2].',
  ),
};
