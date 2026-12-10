import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'U.S. Department of Justice, «Department of Justice Antitrust Division Statement on the Closing of Its Investigation of Whirlpool’s Acquisition of Maytag», pressemelding 06-187', url: 'https://www.justice.gov/archive/atr/public/press_releases/2006/215326.htm', dato: '2006-03-29' },
  K2: { tekst: 'Ashenfelter, O., Hosken, D. og Weinberg, M., «The Price Effects of a Large Merger of Manufacturers: A Case Study of Maytag-Whirlpool», NBER Working Paper 17476 (tabell 1 og avsnitt 5–6)', url: 'https://www.nber.org/papers/w17476', dato: '2011-10' },
  K3: { tekst: 'Ashenfelter, O., Hosken, D. og Weinberg, M., «The Price Effects of a Large Merger of Manufacturers: A Case Study of Maytag-Whirlpool», American Economic Journal: Economic Policy 5(1), 239–261 (fagfellevurdert)', url: 'https://doi.org/10.1257/pol.5.1.239', dato: '2013' },
});

const a = ref(K.K2, 'Tabell 1: nasjonale omsetningsandeler for tørketromler før fusjonen, anslått av forfatterne fra NPDs butikkdata. Kenmore (Sears) er ikke med i dataene.');

export const sak: Sak = {
  id: 'whirlpool-maytag-2006',
  tittel: to('Whirlpool / Maytag', 'Whirlpool / Maytag'),
  myndighet: 'doj',
  aar: 2006,
  dato: '2006-03-29',
  land: 'US',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Vaskemaskiner og tørketromler for husholdninger solgt i USA; DOJ vurderte også de andre hvitevarene [K1]. Kindex modellerer tørketromler, der prisvirkningen i ettertid var størst [K2].',
    'Household washers and dryers sold in the United States; the DOJ also considered the other appliances [K1]. Kindex models dryers, where the price effect in hindsight was largest [K2].',
  ),
  sammendrag: to(
    'Whirlpool, den største hvitevareprodusenten i USA, kjøpte Maytag, den tredje største. DOJ avsluttet etterforskningen 29. mars 2006 uten tiltak [K1].',
    'Whirlpool, the largest appliance maker in the United States, acquired Maytag, the third largest. The DOJ closed its investigation on 29 March 2006 without remedies [K1].',
  ),
  vurdering: to(
    'DOJ erkjente at partene hadde en relativt høy andel av salget av vaskeriprodukter, men fant at en prisøkning neppe ville lykkes: Kenmore, GE og Frigidaire var etablerte merker, LG og Samsung hadde raskt vokst fram og kunne importere mer, amerikanske produsenter hadde ledig kapasitet, og de store kjedene hadde alternativer [K1]. Partene dokumenterte også store kostnadsbesparelser [K1]. DOJ oppga ingen andeler [K1]. Ifølge forskernes anslag hadde Whirlpool 48,8 % og Maytag 16,6 % av tørketromlene, og 44,0 % og 16,8 % av vaskemaskinene [K2].',
    'The DOJ acknowledged that the parties had a relatively high share of laundry sales, but found that a price increase would likely fail: Kenmore, GE and Frigidaire were established brands, LG and Samsung had grown quickly and could import more, US manufacturers had spare capacity, and the large retailers had alternatives [K1]. The parties also substantiated large cost savings [K1]. The DOJ gave no shares [K1]. According to the researchers’ estimates Whirlpool had 48.8% and Maytag 16.6% of dryers, and 44.0% and 16.8% of washers [K2].',
  ),
  myndighetensTall: [
    { navn: to('DOJs konklusjon', 'DOJ conclusion'), verdi: 'neppe vesentlig konkurransebegrensning; ingen tall publisert', kilde: ref(K.K1) },
    { navn: to('Tørketromler før (forskning): Whirlpool / Maytag / GE / LG / Electrolux', 'Dryers before (research): Whirlpool / Maytag / GE / LG / Electrolux'), verdi: '48,8 / 16,6 / 12,2 / 9,6 / 8,9 %', kilde: ref(K.K2, 'tabell 1') },
    { navn: to('Vaskemaskiner før (forskning): Whirlpool / Maytag / Electrolux / GE / LG', 'Washers before (research): Whirlpool / Maytag / Electrolux / GE / LG'), verdi: '44,0 / 16,8 / 13,8 / 10,5 / 10,2 %', kilde: ref(K.K2, 'tabell 1') },
  ],
  kjede: {
    id: 'torketromler-usa-2006',
    navn: 'Tørketromler USA 2006',
    aar: 2006,
    ledd: [
      {
        id: 'torketromler',
        navn: 'Produsenter av tørketromler',
        marked: 'Tørketromler for husholdninger i USA, nasjonalt',
        aktorer: [
          { id: 'whirlpool', navn: 'Whirlpool', andel: 0.488, kilde: a },
          { id: 'maytag', navn: 'Maytag', andel: 0.166, kilde: a },
          { id: 'ge', navn: 'GE', andel: 0.122, kilde: a },
          { id: 'lg', navn: 'LG', andel: 0.096, kilde: a },
          { id: 'electrolux', navn: 'Electrolux (Frigidaire)', andel: 0.089, kilde: a },
          { id: 'bosch', navn: 'Bosch', andel: 0.019, kilde: a },
          { id: 'fp', navn: 'Fisher & Paykel', andel: 0.018, kilde: a },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.998,
        restantakelse: 'atomistisk',
        antallTak: 10,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: a,
      },
    ],
    leddpar: [],
  },
  scenarier: [
    { id: 'meldt', navn: to('Meldt transaksjon', 'Notified transaction'), steg: [{ type: 'horisontal_fusjon', ledd: 'torketromler', aktorer: ['whirlpool', 'maytag'], ny: 'whirlpool' }], beskrivelse: to('Whirlpool kjøper Maytag [K1].', 'Whirlpool buys Maytag [K1].') },
    { id: 'vedtaket', navn: to('Vedtaket: ingen tiltak', 'The decision: no remedies'), steg: [{ type: 'horisontal_fusjon', ledd: 'torketromler', aktorer: ['whirlpool', 'maytag'], ny: 'whirlpool' }], beskrivelse: to('Som meldt [K1].', 'As notified [K1].') },
  ],
  etterpa: {
    tekst: to(
      'Den fagfellevurderte ex post-studien fant prisøkning for oppvaskmaskiner og relativt store prisøkninger for tørketromler, men ingen prisvirkning for kjøleskap og vaskemaskiner; partenes samlede andel falt i alle fire produktgruppene, og antallet ulike produkter falt [K3]. Whirlpools nye tørketromler etter fusjonen var om lag 14 % dyrere, og om lag 7 % mot konkurrentenes; nye Maytag-oppvaskmaskiner steg 5–7 % [K2]. For vaskemaskiner, som DOJ konsentrerte seg om, holdt prisene, trolig fordi LG og Samsung vokste og frontmatede maskiner tok over [K2]. Forfatterne konkluderer med at faktorene DOJ pekte på, ikke var nok til å holde prisene på tørketromler og oppvaskmaskiner nede [K2].',
      'The peer-reviewed ex post study found price increases for dishwashers and relatively large price increases for dryers, but no price effect for refrigerators and washers; the parties’ combined share fell in all four categories, and the number of distinct products fell [K3]. Whirlpool’s new dryers after the merger were about 14% more expensive, and about 7% relative to rivals; new Maytag dishwashers rose 5–7% [K2]. For washers, the DOJ’s focus, prices held, probably because LG and Samsung grew and front-loaders took over [K2]. The authors conclude that the factors the DOJ cited were not enough to keep dryer and dishwasher prices down [K2].',
    ),
    kilder: [ref(K.K2), ref(K.K3)],
    utvikling: 'konkurransen_svekket',
    begrunnelse: to(
      'I markedet Kindex modellerer, tørketromler, steg prisene etter fusjonen [K2, K3]. Bildet er blandet: for vaskemaskiner og kjøleskap holdt konkurransen, partenes andeler falt, og prisvirkningen gjelder nye modeller, ikke eksisterende [K2, K3]. Kenmore er ikke med i dataene [K2].',
      'In the market Kindex models, dryers, prices rose after the merger [K2, K3]. The picture is mixed: for washers and refrigerators competition held, the parties’ shares fell, and the price effect concerns new models, not existing ones [K2, K3]. Kenmore is not in the data [K2].',
    ),
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Tørketromler: ΔHHI 1 620 til 4 604 med forskernes andeler [K2], utenfor de trygge havnene i USAs retningslinjer fra 2010. Simulering: snittpris +7,6 % (3,3–11,2), partene +11,4 % (4,9–16,6), tap 6,6 % av omsetningen (2,9–9,5); kompenserende kostnadsreduksjon 22,5 %. Grunnlag for inngrep.',
      'Dryers: ΔHHI 1,620 to 4,604 with the researchers’ shares [K2], outside the safe harbours of the 2010 US guidelines. Simulation: average price +7.6% (3.3–11.2), parties +11.4% (4.9–16.6), loss 6.6% of revenue (2.9–9.5); compensating cost reduction 22.5%. Grounds for intervention.',
    ),
    motMyndigheten: to(
      'Uenig: DOJ godkjente uten tiltak [K1]. Kindex ser ikke import, ledig kapasitet eller kjedenes kjøpermakt, som DOJ la vekt på, og som ser ut til å ha holdt prisene på vaskemaskiner [K1, K2].',
      'Disagrees: the DOJ cleared without remedies [K1]. Kindex does not see imports, spare capacity or the retailers’ buyer power, which the DOJ relied on, and which appear to have held washer prices [K1, K2].',
    ),
  },
  kilder: K.alle,
  antakelser: [
    'Ett marked: tørketromler i USA. Vaskemaskiner har nesten samme struktur (Whirlpool 44,0 %, Maytag 16,8 %).',
    'Andelene er omsetning i butikkdata uten Kenmore, som i stor grad ble produsert av Whirlpool; den reelle konsentrasjonen er derfor høyere.',
    'Logit med ε 2–4 og utenforandel 2–30 %.',
  ],
  datakvalitet: to(
    'DOJ publiserte ingen tall [K1]. Andelene er forskernes anslag fra butikkdata uten Kenmore [K2].',
    'The DOJ published no figures [K1]. The shares are the researchers’ estimates from retail data without Kenmore [K2].',
  ),
};
