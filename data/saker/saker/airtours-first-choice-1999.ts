import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Europakommisjonen, sak IV/M.1524 Airtours/First Choice, vedtak etter artikkel 8(3)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m1524_en.pdf', dato: '1999-09-22' },
  K2: { tekst: 'EF-domstolen, pressemelding 50/02: Rettens dom i sak T-342/99 Airtours mot Kommisjonen', url: 'https://curia.europa.eu/en/actu/communiques/cp02/aff/cp0250en.htm', dato: '2002-06-06' },
  K3: { tekst: 'Europakommisjonen, sak COMP/M.4600 TUI/First Choice, vedtak etter artikkel 6(1)(b)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4600_20070604_20212_en.pdf', dato: '2007-06-04' },
  K4: { tekst: 'Europakommisjonen, sak COMP/M.4601 KarstadtQuelle/MyTravel, vedtak etter artikkel 6(1)(b)', url: 'https://ec.europa.eu/competition/mergers/cases/decisions/m4601_20070504_20310_en.pdf', dato: '2007-05-04' },
});

const a = ref(K.K1, 'Tabell 1 (avsn. 72): AC Nielsen, «short haul beach», volum, sommeren 1998.');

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
    'Airtours la inn bud på First Choice i april 1999. Kommisjonen forbød fusjonen 22. september 1999 fordi den ville gi Airtours/First Choice, Thomson og Thomas Cook en kollektiv dominerende stilling [K1, K2]. Retten i første instans annullerte forbudet 6. juni 2002 [K2].',
    'Airtours bid for First Choice in April 1999. The Commission prohibited the merger on 22 September 1999 because it would give Airtours/First Choice, Thomson and Thomas Cook a collective dominant position [K1, K2]. The Court of First Instance annulled the prohibition on 6 June 2002 [K2].',
  ),
  vurdering: to(
    'Kommisjonen mente at de tre store etter fusjonen ville få insentiv til å begrense kapasiteten og dermed heve prisene, uten avtale, og at små turoperatører ville bli ytterligere marginalisert [K1, K2]. Med Nielsens tall hadde Airtours 19,4 %, First Choice 15,0 %, Thomson 30,7 % og Thomas Cook 20,4 % sommeren 1998 [K1]. Kommisjonen regnet at de tre største ville gå fra om lag 70 % til 83 %, og at HHI ville stige fra om lag 1 700 til over 2 150 [K1]. Saken gjaldt samordnede virkninger, ikke en ensidig prisøkning hos partene [K1].',
    'The Commission considered that after the merger the big three would have an incentive to restrict capacity and so raise prices, without any agreement, and that small tour operators would be further marginalised [K1, K2]. On Nielsen figures Airtours had 19.4%, First Choice 15.0%, Thomson 30.7% and Thomas Cook 20.4% in summer 1998 [K1]. The Commission calculated that the three largest would go from about 70% to 83%, and that the HHI would rise from about 1,700 to over 2,150 [K1]. The case concerned coordinated effects, not a unilateral price rise by the parties [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler sommeren 1998 (Nielsen): Thomson / Thomas Cook / Airtours / First Choice', 'Shares summer 1998 (Nielsen): Thomson / Thomas Cook / Airtours / First Choice'), verdi: '30,7 / 20,4 / 19,4 / 15,0 %', kilde: ref(K.K1, 'tabell 1, avsn. 72') },
    { navn: to('De tre største før / etter; HHI før / etter', 'Top three before / after; HHI before / after'), verdi: 'ca. 70 / 83 %; ca. 1 700 / over 2 150', kilde: ref(K.K1, 'avsn. 139') },
  ],
  kjede: {
    id: 'pakkereiser-uk-1998',
    navn: 'Pakkereiser Storbritannia 1998',
    aar: 1998,
    ledd: [
      {
        id: 'turoperatorer',
        navn: 'Turoperatører',
        marked: 'Pakkereiser til kortreisemål i utlandet, Storbritannia',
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
      'Retten i første instans fant at Kommisjonen ikke hadde bevist at fusjonen ville skape en kollektiv dominerende stilling: markedet var ikke gjennomsiktig nok, Kommisjonen hadde ikke vist hvordan avvik kunne straffes, og den undervurderte små turoperatører, nye aktører og forbrukerne [K2]. I 2007 godkjente Kommisjonen uten fase 2 både Thomas Cooks fusjon med MyTravel (tidligere Airtours) og TUIs (Thomson) kjøp av First Choice [K3, K4]. Etter dem hadde de to gruppene 70–80 % av kortreisene; Kommisjonen avviste samordning med henvisning til kriteriene fra Airtours-dommen og fremveksten av uavhengige og dynamiske pakker [K3]. Ingen ex post-studie av priser er funnet.',
      'The Court of First Instance found that the Commission had not proved that the merger would create a collective dominant position: the market was not transparent enough, the Commission had not shown how deviation could be punished, and it underestimated small tour operators, new entrants and consumers [K2]. In 2007 the Commission cleared, without a phase 2 investigation, both Thomas Cook’s merger with MyTravel (formerly Airtours) and TUI’s (Thomson’s) acquisition of First Choice [K3, K4]. Afterwards the two groups held 70–80% of short-haul; the Commission rejected coordination with reference to the criteria from the Airtours judgment and the rise of independent and dynamic packaging [K3]. No ex post price study has been found.',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Fusjonen ble ikke gjennomført, og det finnes ingen ex post-studie av markedet etter forbudet [K2]. Markedet ble senere enda mer konsentrert gjennom to fusjoner Kommisjonen godkjente [K3, K4], men det sier ikke om samordningen i 1999 ville skjedd.',
      'The merger did not happen, and there is no ex post study of the market after the prohibition [K2]. The market later became even more concentrated through two mergers the Commission cleared [K3, K4], but that does not show whether the 1999 coordination would have happened.',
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
  antakelser: [
    'Kortreiser fra Storbritannia, Nielsens tall for sommeren 1998; Kommisjonens egne anslag i avsn. 72 er litt annerledes (Airtours 21 %, First Choice 11 %).',
    'Resten (8,2 %) er små turoperatører, høyst 200 i alt.',
    'Logit med ε 2–4 og utenforandel 2–30 %. Simuleringen er ensidig; samordnede virkninger, som saken gjaldt, er ikke modellert.',
  ],
  datakvalitet: to(
    'Andelene er Nielsens volumtall for sommeren 1998, gjengitt i vedtaket [K1]. Pressemeldingen om dommen gir litt andre tall for de tre største (68 % til 79 %) [K2].',
    'The shares are Nielsen volume figures for summer 1998, reproduced in the decision [K1]. The press release on the judgment gives slightly different figures for the top three (68% to 79%) [K2].',
  ),
};
