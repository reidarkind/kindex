import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'U.S. Department of Justice, «Department of Justice Antitrust Division Statement on the Closing of Its Investigation of Whirlpool’s Acquisition of Maytag», pressemelding 06-187', tekstEn: 'U.S. Department of Justice, “Department of Justice Antitrust Division Statement on the Closing of Its Investigation of Whirlpool’s Acquisition of Maytag”, press release 06-187', url: 'https://www.justice.gov/archive/atr/public/press_releases/2006/215326.htm', dato: '2006-03-29' },
  K2: { tekst: 'Ashenfelter, O., Hosken, D. og Weinberg, M., «The Price Effects of a Large Merger of Manufacturers: A Case Study of Maytag-Whirlpool», NBER Working Paper 17476 (tabell 1)', tekstEn: 'Ashenfelter, O., Hosken, D. and Weinberg, M., “The Price Effects of a Large Merger of Manufacturers: A Case Study of Maytag-Whirlpool”, NBER Working Paper 17476 (table 1)', url: 'https://www.nber.org/papers/w17476', dato: '2011-10' },
  K4: { tekst: 'Montag, F., «Mergers, Foreign Competition, and Jobs: Evidence from the U.S. Appliance Industry», Discussion Paper 413, CRC TRR 190 (LMU München og HU Berlin), arbeidspapir (avsnitt 2–3, tabell 1–2 og note 22)', tekstEn: 'Montag, F., “Mergers, Foreign Competition, and Jobs: Evidence from the U.S. Appliance Industry”, Discussion Paper 413, CRC TRR 190 (LMU Munich and HU Berlin), working paper (sections 2–3, tables 1–2 and note 22)', url: 'https://www.econstor.eu/bitstream/10419/282105/1/413.pdf', dato: '2023' },
  K3: { tekst: 'Ashenfelter, O., Hosken, D. og Weinberg, M., «The Price Effects of a Large Merger of Manufacturers: A Case Study of Maytag-Whirlpool», American Economic Journal: Economic Policy 5(1), 239–261 (fagfellevurdert)', tekstEn: 'Ashenfelter, O., Hosken, D. and Weinberg, M., “The Price Effects of a Large Merger of Manufacturers: A Case Study of Maytag-Whirlpool”, American Economic Journal: Economic Policy 5(1), 239–261 (peer-reviewed)', url: 'https://doi.org/10.1257/pol.5.1.239', dato: '2013' },
});

const a = ref(
  K.K2,
  to(
    'Tabell 1: nasjonale omsetningsandeler for tørketromler før fusjonen, anslått av forfatterne fra NPDs butikkdata. Kenmore (Sears) er ikke med i dataene.',
    'Table 1: national revenue shares for dryers before the merger, estimated by the authors from NPD retail data. Kenmore (Sears) is not in the data.',
  ),
);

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
    'Vaskemaskiner og tørketromler for husholdninger solgt i USA; DOJ vurderte også de andre hvitevarene [K1]. Kindex modellerer tørketromler, der den fagfellevurderte ex post-studien fant de største prisøkningene [K3].',
    'Household washers and dryers sold in the United States; the DOJ also considered the other appliances [K1]. Kindex models dryers, where the peer-reviewed ex post study found the largest price increases [K3].',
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
    { navn: to('DOJs konklusjon', 'DOJ conclusion'), verdi: 'neppe vesentlig konkurransebegrensning; ingen tall publisert', verdiEn: 'unlikely to substantially lessen competition; no figures published', kilde: ref(K.K1) },
    { navn: to('Tørketromler før (forskning): Whirlpool / Maytag / GE / LG / Electrolux', 'Dryers before (research): Whirlpool / Maytag / GE / LG / Electrolux'), verdi: '48,8 / 16,6 / 12,2 / 9,6 / 8,9 %', verdiEn: '48.8 / 16.6 / 12.2 / 9.6 / 8.9%', kilde: ref(K.K2, to('tabell 1', 'table 1')) },
    { navn: to('Vaskemaskiner før (forskning): Whirlpool / Maytag / Electrolux / GE / LG', 'Washers before (research): Whirlpool / Maytag / Electrolux / GE / LG'), verdi: '44,0 / 16,8 / 13,8 / 10,5 / 10,2 %', verdiEn: '44.0 / 16.8 / 13.8 / 10.5 / 10.2%', kilde: ref(K.K2, to('tabell 1', 'table 1')) },
  ],
  kjede: {
    id: 'torketromler-usa-2006',
    navn: 'Tørketromler USA 2006',
    navnEn: 'Dryers USA 2006',
    aar: 2006,
    ledd: [
      {
        id: 'torketromler',
        navn: 'Produsenter av tørketromler',
        navnEn: 'Dryer manufacturers',
        marked: 'Tørketromler for husholdninger i USA, nasjonalt',
        markedEn: 'Household dryers in the USA, national',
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
      'Den fagfellevurderte ex post-studien fant prisøkning for oppvaskmaskiner og relativt store prisøkninger for tørketromler, men ingen prisvirkning for kjøleskap og vaskemaskiner; partenes samlede andel falt i alle fire produktgruppene, og antallet ulike produkter falt [K3]. Ifølge Montags gjengivelse var Whirlpool-tørketromler lansert etter fusjonen om lag 14 % og nye Maytag-tørketromler om lag 3 % dyrere enn sammenligningsgruppen, mens eldre Whirlpool-tørketromler ble om lag 6 % billigere; dataene (NPD) dekket ikke salg hos Sears [K4]. Montag finner med andre data, som dekker Sears, ingen tydelig prisøkning for vaskemaskiner eller tørketromler: han forkaster økninger over 1,6 % for vaskemaskiner og 4,6 % for tørketromler, og innen 2008 førte alle de store kjedene LG og Samsung [K4].',
      'The peer-reviewed ex post study found price increases for dishwashers and relatively large price increases for dryers, but no price effect for refrigerators and washers; the parties’ combined share fell in all four categories, and the number of distinct products fell [K3]. As summarised by Montag, Whirlpool dryers introduced after the merger were about 14% and new Maytag dryers about 3% more expensive than the comparison group, while older Whirlpool dryers became about 6% cheaper; the data (NPD) did not cover sales at Sears [K4]. Using other data that include Sears, Montag finds no clear price increase for washers or dryers: he rejects increases above 1.6% for washers and 4.6% for dryers, and by 2008 all major retailers carried LG and Samsung [K4].',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Funnene er blandede. Den fagfellevurderte studien fant prisøkning for tørketromler og oppvaskmaskiner, men ikke for vaskemaskiner og kjøleskap, og partenes andeler falt i alle fire gruppene [K3]. Økningen for tørketromler gjaldt nye modeller, mens eldre Whirlpool-modeller ble billigere, og en senere studie med data som dekker Sears finner ingen tydelig prisøkning for tørketromler [K4]. Det er dermed ikke godt dokumentert at konkurransen ble svekket i markedet Kindex modellerer.',
      'The findings are mixed. The peer-reviewed study found price increases for dryers and dishwashers, but not for washers and refrigerators, and the parties’ shares fell in all four categories [K3]. The dryer increase concerned new models, while older Whirlpool models became cheaper, and a later study with data covering Sears finds no clear price increase for dryers [K4]. It is therefore not well documented that competition weakened in the market Kindex models.',
    ),
    hvorforUavklart: to(
      'Studiene spriker. Den fagfellevurderte studien fant prisøkning for tørketromler og oppvaskmaskiner, men dataene dekket ikke salg hos Sears [K3, K4]. Montags data, som dekker Sears, viser ingen tydelig prisøkning for vaskemaskiner og tørketromler [K4].',
      'The studies diverge. The peer-reviewed study found price increases for dryers and dishwashers, but its data did not cover sales at Sears [K3, K4]. Montag’s data, which cover Sears, show no clear price increase for washers and dryers [K4].',
    ),
    avgjorende: {
      svekket: to(
        'prisene på tørketromler i USA, også medregnet salget hos Sears, steg tydelig mer etter 2006 enn i sammenligningsgruppen, ikke bare for nye modeller [K3, K4]',
        'dryer prices in the United States, including sales at Sears, rose clearly more after 2006 than in the comparison group, not just for new models [K3, K4]',
      ),
      holdt: to(
        'prisøkningen for tørketromler forsvant når salget hos Sears ble regnet med, og LG og Samsung vant andeler fra Whirlpool og Maytag, slik Montag finner tegn til [K4]',
        'the dryer price increase disappeared once sales at Sears were included, and LG and Samsung won share from Whirlpool and Maytag, as Montag finds signs of [K4]',
      ),
    },
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Tørketromler: ΔHHI 1 620 til 4 604 med forskernes andeler [K2], over presumpsjonsgrensen i USAs retningslinjer fra 1992 (HHI over 1 800 og økning over 100). Simulering: snittpris +7,6 % (3,3–11,2), partene +11,4 % (4,9–16,6), tap 6,6 % av omsetningen (2,9–9,5); kompenserende kostnadsreduksjon 22,5 %. Grunnlag for inngrep.',
      'Dryers: ΔHHI 1,620 to 4,604 with the researchers’ shares [K2], above the presumption threshold of the 1992 US guidelines (HHI above 1,800 and increase above 100). Simulation: average price +7.6% (3.3–11.2), parties +11.4% (4.9–16.6), loss 6.6% of revenue (2.9–9.5); compensating cost reduction 22.5%. Grounds for intervention.',
    ),
    motMyndigheten: to(
      'Uenig: DOJ godkjente uten tiltak [K1]. Kindex ser ikke import, ledig kapasitet eller kjedenes kjøpermakt, som DOJ la vekt på [K1]. Prisene på vaskemaskiner holdt seg [K3], og LG og Samsung kom inn hos alle de store kjedene [K4].',
      'Disagrees: the DOJ cleared without remedies [K1]. Kindex does not see imports, spare capacity or the retailers’ buyer power, which the DOJ relied on [K1]. Washer prices held [K3], and LG and Samsung entered all the major retailers [K4].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Ett marked: tørketromler i USA. Vaskemaskiner har nesten samme struktur (Whirlpool 44,0 %, Maytag 16,8 %).',
      'One market: dryers in the USA. Washers have almost the same structure (Whirlpool 44.0%, Maytag 16.8%).',
    ),
    to(
      'Andelene er omsetning i butikkdata uten Sears og merket Kenmore. Sears produserte ikke selv, men kjøpte fra produsenter (OEM-er); regnet som eget merke ville Kenmore senket partenes andel, regnet på produsentnivå kan konsentrasjonen være høyere.',
      'The shares are revenue in retail data without Sears and the Kenmore brand. Sears did not manufacture itself, but bought from manufacturers (OEMs); counted as a separate brand, Kenmore would have lowered the parties’ share, counted at manufacturer level the concentration may be higher.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %.',
      'Logit with ε 2–4 and outside share 2–30%.',
    ),
  ]),
  datakvalitet: to(
    'DOJ publiserte ingen tall [K1]. Andelene er forskernes anslag fra butikkdata uten Sears og Kenmore [K2, K4]. Med Sears som eget merke (volum, 2005) hadde Whirlpool 27 %, Maytag 21 % og Sears 25 % av tørketromlene [K4].',
    'The DOJ published no figures [K1]. The shares are the researchers’ estimates from retail data without Sears and Kenmore [K2, K4]. With Sears as a separate brand (volume, 2005), Whirlpool had 27%, Maytag 21% and Sears 25% of dryers [K4].',
  ),
};
