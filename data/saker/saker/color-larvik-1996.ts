import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Steen, F. og Sørgard, L., «An Acquisition in the Nordic Ferry Market: Rivalry or Coordination on Capacity?», SNF Working Paper 72/00 (skannet)', url: 'https://snf.no/media/dn2h3ek5/a72_00.pdf', dato: '2000-12', tekstEn: 'Steen, F. and Sørgard, L., “An Acquisition in the Nordic Ferry Market: Rivalry or Coordination on Capacity?”, SNF Working Paper 72/00 (scanned)' },
  K2: { tekst: 'Mathiesen, L. og Sørgard, L., «Simulating the Effects of an Acquisition in the Ferry Market», SNF-rapport 36/00 (skannet)', url: 'https://snf.no/media/ycel02cz/r36_00.pdf', dato: '2000-09', tekstEn: 'Mathiesen, L. and Sørgard, L., “Simulating the Effects of an Acquisition in the Ferry Market”, SNF report 36/00 (scanned)' },
});

const t1 = (nb: string, en: string) =>
  ref(
    K.K2,
    to(
      `Tabell 1 s. 5 (også K1 tabell 1 s. 3): andel av passasjerene sommeren 1996.${nb ? ` ${nb}` : ''}`,
      `Table 1 p. 5 (also K1 table 1 p. 3): share of passengers summer 1996.${en ? ` ${en}` : ''}`,
    ),
  );

export const sak: Sak = {
  id: 'color-larvik-1996',
  tittel: to('Color Line / Larvik Line', 'Color Line / Larvik Line'),
  myndighet: 'konkurransetilsynet',
  aar: 1996,
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Ferjetransport av passasjerer og biler mellom Sør- og Østlandet og utlandet, i hovedsak Nord-Jylland; rutene fra Vestlandet er et eget segment [K1, K2].',
    'Ferry transport of passengers and cars between Southern and Eastern Norway and abroad, mainly Northern Jutland; the routes from Western Norway form a separate segment [K1, K2].',
  ),
  sammendrag: to(
    'Høsten 1996 kjøpte Color Line Larvik Line fra Larvik Scandi Line. Olav Nils Sunde, som eide 90 % av Larvik Scandi Line, fikk gjennom selskapet 44,5 % av Color Line [K2]. Konkurransetilsynet undersøkte oppkjøpet, men tillot det [K2]. Oppkjøpet gjorde i praksis et duopol til monopol på overfarten mellom Kristiansand–Larvik-regionen og Nord-Jylland [K2].',
    'In autumn 1996 Color Line bought Larvik Line from Larvik Scandi Line. Olav Nils Sunde, who owned 90% of Larvik Scandi Line, obtained 44.5% of Color Line through the company [K2]. The Norwegian Competition Authority investigated the acquisition but permitted it [K2]. In practice the acquisition turned a duopoly into a monopoly on the crossing between the Kristiansand–Larvik region and Northern Jutland [K2].',
  ),
  vurdering: to(
    'Tilsynets begrunnelse er ikke funnet; kildene sier bare at tilsynet undersøkte oppkjøpet og valgte å tillate det [K2]. Før oppkjøpet hadde både Color Line og Larvik Scandi Line varslet nye ruter og mer kapasitet rett inn i hverandres markeder: Color Line skulle åpne Langesund–Hirtshals 21. oktober 1996, og Larvik Scandi Line truet med hurtigferje fra Kristiansand [K1, K2]. Etter oppkjøpet ble Langesund–Hirtshals avlyst, en uke før åpningen [K2]. Ingen av rutene gikk mellom de samme havnene, så linjene var differensierte [K2].',
    'The authority’s reasoning has not been found; the sources say only that it investigated the acquisition and chose to permit it [K2]. Before the acquisition both Color Line and Larvik Scandi Line had announced new routes and more capacity straight into each other’s markets: Color Line was to open Langesund–Hirtshals on 21 October 1996, and Larvik Scandi Line threatened a fast ferry from Kristiansand [K1, K2]. After the acquisition Langesund–Hirtshals was cancelled, one week before opening [K2]. No two lines sailed between the same ports, so the lines were differentiated [K2].',
  ),
  myndighetensTall: [
    { navn: to('Color Lines andel før og etter (Mathiesen og Sørgard)', 'Color Line’s share before and after (Mathiesen and Sørgard)'), verdi: '0,40 → 0,64', verdiEn: '0.40 → 0.64', kilde: ref(K.K2, to('s. 7', 'p. 7')) },
    { navn: to('Color Lines andel før og etter (Steen og Sørgard)', 'Color Line’s share before and after (Steen and Sørgard)'), verdi: '40 % → 76 %', verdiEn: '40% → 76%', kilde: ref(K.K1, to('s. 4', 'p. 4')) },
  ],
  kjede: {
    id: 'ferje-sor-ost-1996',
    navn: 'Ferjer fra Sør- og Østlandet 1996',
    navnEn: 'Ferries from Southern and Eastern Norway 1996',
    aar: 1996,
    ledd: [
      {
        id: 'ferje',
        navn: 'Ferjeselskaper',
        navnEn: 'Ferry companies',
        marked: 'Ferjeruter fra Sør- og Østlandet til Danmark, Tyskland og Sverige, sommeren 1996',
        markedEn: 'Ferry routes from Southern and Eastern Norway to Denmark, Germany and Sweden, summer 1996',
        aktorer: [
          { id: 'color', navn: 'Color Line (Oslo–Kiel, Oslo–Hirtshals, Kristiansand–Hirtshals)', andel: 0.4, kilde: t1('0,09 + 0,09 + 0,22.', '0.09 + 0.09 + 0.22.') },
          { id: 'larvik', navn: 'Larvik Line (Larvik–Frederikshavn–Moss)', andel: 0.24, kilde: t1('', '') },
          { id: 'scandi', navn: 'Scandi Line (Sandefjord–Strømstad)', andel: 0.12, kilde: t1('', '') },
          { id: 'dfds', navn: 'DFDS (Oslo–København)', andel: 0.13, kilde: t1('', '') },
          { id: 'stena', navn: 'Stena Line (Oslo–Frederikshavn)', andel: 0.11, kilde: t1('', '') },
        ],
        malegrunnlag: 'trafikk',
        dekningsgrad: 1,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K2, to('s. 4–5: linjene fra Sørøst-Norge; svenske linjer til Danmark holdes utenfor.', 'pp. 4–5: the lines from south-eastern Norway; Swedish lines to Denmark are left out.')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Oppkjøpet: Larvik Line til Color Line', 'The acquisition: Larvik Line to Color Line'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'ferje', aktorer: ['color', 'larvik'], ny: 'color' }],
      beskrivelse: to(
        'Color Line overtar Larvik Line; Scandi Line blir værende i Larvik Scandi Line, som eier 44,5 % av Color Line [K2]. Color Line går fra 0,40 til 0,64 [K2].',
        'Color Line takes over Larvik Line; Scandi Line stays with Larvik Scandi Line, which owns 44.5% of Color Line [K2]. Color Line goes from 0.40 to 0.64 [K2].',
      ),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: tillatt', 'The decision: permitted'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'ferje', aktorer: ['color', 'larvik'], ny: 'color' }],
      beskrivelse: to('Som meldt [K2].', 'As notified [K2].'),
    },
    {
      id: 'felles-styring',
      navn: to('Felles styring med Scandi Line (Color Group 1998)', 'Joint control with Scandi Line (Color Group 1998)'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'ferje', aktorer: ['color', 'larvik', 'scandi'], ny: 'color' }],
      beskrivelse: to(
        'Steen og Sørgard regner Scandi Line med fordi Sunde ble største eier i begge selskapene, som dermed «de facto» drev som ett: 40 % → 76 % [K1]. Fra september 1998 eide Color Group alle linjene [K2].',
        'Steen and Sørgard include Scandi Line because Sunde became the largest owner of both companies, which thus operated “de facto” as one: 40% → 76% [K1]. From September 1998 Color Group owned all the lines [K2].',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Steen og Sørgard testet med data for kapasitet og passasjerer om oppkjøpet endret markedet [K1]. De fant noe økonometrisk støtte for at partene solgte mindre etter oppkjøpet, mens beskrivende tall tydet på at de andre selskapene solgte mer, men uten sterk økonometrisk støtte; konklusjonen var at oppkjøpet ikke hadde signifikant effekt på salg eller kapasitetsutnytting, og at resultatene var for svake til å si noe om konkurranseformen [K1]. Rutestrukturen fra høsten 1996 var uendret sommeren 2000 [K1]. Mathiesen og Sørgard simulerte prisvirkningen: mot status quo ga oppkjøpet 3–5 % høyere snittpris i hele markedet og 5–7 % på Nord-Jylland; mot en kapasitetskrig, som begge selskapene hadde varslet, ble prisen om lag 20 % høyere [K2]. Color Line forklarte selv den høye kjøpesummen med frykt for hard rivalisering på Kristiansand–Hirtshals [K1, K2].',
      'Steen and Sørgard used capacity and passenger data to test whether the acquisition changed the market [K1]. They found some econometric support that the parties sold less after the acquisition, while descriptive figures suggested the other firms sold more, but without strong econometric support; their conclusion was that the acquisition had no significant effect on sales or capacity utilisation, and that the results were too weak to say anything about the nature of competition [K1]. The sailing structure from autumn 1996 was unchanged in summer 2000 [K1]. Mathiesen and Sørgard simulated the price effect: against the status quo the acquisition gave a 3–5% higher average price in the whole market and 5–7% on Northern Jutland; against a capacity war, which both firms had announced, the price was about 20% higher [K2]. Color Line itself explained the high purchase price by fear of fierce rivalry on Kristiansand–Hirtshals [K1, K2].',
    ),
    kilder: [ref(K.K1, to('s. 4, 13–14', 'pp. 4, 13–14')), ref(K.K2, to('s. 24, 27–28', 'pp. 24, 27–28'))],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Den eneste ex post-studien finner bare svake tegn på at partene reduserte salget og sier selv at den ikke kan konkludere [K1]. Prisvirkningen er simulert, ikke observert [K2]. Forbehold: simuleringen mot en kapasitetskrig (om lag 20 %) avhenger av at truslene om nye ruter var troverdige [K2].',
      'The only ex post study finds only weak signs that the parties reduced sales and says itself that it cannot conclude [K1]. The price effect is simulated, not observed [K2]. Caveat: the simulation against a capacity war (about 20%) depends on the threats of new routes being credible [K2].',
    ),
    hvorforUavklart: to(
      'Den eneste ex post-studien bruker kapasitet og passasjertall, ikke priser, og sier selv at resultatene er for svake til å konkludere [K1]. Prisvirkningen finnes bare som simulering, og den avhenger av hva man antar ville skjedd uten oppkjøpet [K2].',
      'The only ex post study uses capacity and passenger figures, not prices, and says itself that the results are too weak to conclude [K1]. The price effect exists only as a simulation, and it depends on what one assumes would have happened without the acquisition [K2].',
    ),
    avgjorende: {
      svekket: to(
        'prisene på overfarten Kristiansand/Larvik–Nord-Jylland steg mer etter 1996 enn på andre utenlandsruter, eller kapasiteten der ble redusert, slik studien fant svake tegn til for partenes salg [K1]',
        'prices on the Kristiansand/Larvik–Northern Jutland crossing rose more after 1996 than on other international routes, or capacity there was cut, as the study found weak signs of for the parties’ sales [K1]',
      ),
      holdt: to(
        'prisene og kapasiteten på Kristiansand/Larvik–Nord-Jylland utviklet seg som på andre utenlandsruter etter 1996, og de andre selskapene vant passasjerer fra Color Line [K1]',
        'prices and capacity on Kristiansand/Larvik–Northern Jutland developed as on other international routes after 1996, and the other companies won passengers from Color Line [K1]',
      ),
    },
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Fra 0,40 til 0,64 [K2]: ΔHHI 1 920 til 4 530, langt utenfor EUs trygge havner. Simulering (logit, ε 2–4, S₀ 2–30 %): snittpris +9,1 % (3,9–13,3), Color Line og Larvik Line +13,6 % (6,0–19,8), tap 8,2 % av omsetningen (3,6–12,0); kompenserende kostnadsreduksjon 27 %. K faller 0,42 nats. Grunnlag for inngrep. Regnes Scandi Line med (76 % [K1]), blir snittprisen +17,2 % (7,1–26,2).',
      'From 0.40 to 0.64 [K2]: ΔHHI 1,920 to 4,530, far outside the EU safe harbours. Simulation (logit, ε 2–4, S₀ 2–30%): average price +9.1% (3.9–13.3), Color Line and Larvik Line +13.6% (6.0–19.8), loss 8.2% of revenue (3.6–12.0); compensating cost reduction 27%. K falls by 0.42 nats. Grounds for intervention. Counting Scandi Line too (76% [K1]), the average price is +17.2% (7.1–26.2).',
    ),
    motMyndigheten: to(
      'Uenig: tilsynet tillot oppkjøpet [K2]. Kindex’ snittpris (+9,1 %) ligger over Mathiesen og Sørgards 3–5 % mot status quo, men under deres om lag 20 % mot en kapasitetskrig [K2]. Logit med samme ε for alle linjer tar ikke hensyn til at linjene var dårlige substitutter, noe som trekker simuleringen opp.',
      'Disagrees: the authority permitted the acquisition [K2]. Kindex’s average price (+9.1%) is above Mathiesen and Sørgard’s 3–5% against the status quo, but below their roughly 20% against a capacity war [K2]. Logit with the same ε for all lines ignores that the lines were poor substitutes, which pushes the simulation up.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett marked for linjene fra Sør- og Østlandet, som i begge studiene; rutene fra Vestlandet og de svenske linjene til Danmark er holdt utenfor.',
      'One market for the lines from Southern and Eastern Norway, as in both studies; the routes from Western Norway and the Swedish lines to Denmark are left out.',
    ),
    to(
      'Hovedscenariet følger Mathiesen og Sørgard (0,40 → 0,64): bare Larvik Line skiftet eier, og Scandi Line forble formelt uavhengig til 1998. Steen og Sørgards 76 % regner Scandi Line med og vises som eget scenario.',
      'The main scenario follows Mathiesen and Sørgard (0.40 → 0.64): only Larvik Line changed owner, and Scandi Line remained formally independent until 1998. Steen and Sørgard’s 76% includes Scandi Line and is shown as a separate scenario.',
    ),
    to(
      'Andelene er andel av passasjerene; linjene er differensierte (ingen går mellom samme havner), og logit fanger det bare grovt.',
      'The shares are shares of passengers; the lines are differentiated (none runs between the same ports), and logit captures that only roughly.',
    ),
    to('Logit med ε 2–4 og utenforandel 2–30 %.', 'Logit with ε 2–4 and outside share 2–30%.'),
  ]),
  datakvalitet: to(
    'Andelene er forskernes tall for sommeren 1996, målt i passasjerer [K1, K2]. Tilsynets vedtak er ikke funnet, så myndighetens egne tall og begrunnelse mangler. Begge kildene er skannet og lest som bilder.',
    'The shares are the researchers’ figures for summer 1996, measured in passengers [K1, K2]. The authority’s decision has not been found, so its own figures and reasoning are missing. Both sources are scanned and were read as images.',
  ),
};
