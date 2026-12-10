import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Bengtsson, M., særskilt studie av de økonomiske virkningene av konkurranselovens regler om prøving av foretaksoppkjøp, bilag til SOU 1998:98 Konkurrenslagens regler om företagskoncentration (bilagsdelen s. 163–397; forfatteren er navngitt i hoveddelen s. 39)', url: 'https://data.riksdagen.se/fil/888DE2B0-4BAB-4B3E-AFC2-809A982E32A6', dato: '1998-07', merknad: 'Hoveddelen: https://regeringen.se/contentassets/52d82fcb68eb4717b097eff27bbd371b/del-1', tekstEn: 'Bengtsson, M., special study of the economic effects of the competition act’s rules on merger review, annex to SOU 1998:98 Konkurrenslagens regler om företagskoncentration (annex volume pp. 163–397; the author is named in the main volume p. 39)', merknadEn: 'Main volume: https://regeringen.se/contentassets/52d82fcb68eb4717b097eff27bbd371b/del-1' },
});

const smal = (nb: string, en: string) =>
  ref(K.K1, to(`Bilaga s. 337: med avgrensningen til slitefôringer i gummi har partene til sammen 80 %. ${nb}`, `Annex p. 337: with the market defined as rubber wear linings, the parties together have 80%. ${en}`));

export const sak: Sak = {
  id: 'svedala-skega-1995',
  tittel: to('Svedala / Skega', 'Svedala / Skega'),
  myndighet: 'konkurrensverket',
  saksnummer: 'Dnr 769/95',
  aar: 1995,
  dato: '1995-08-31',
  land: 'SE',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Slitefôringer (lining) til gruve-, stein- og sementindustrien i Sverige; Konkurrensverket mente det også var grunn til å avgrense markedet til fôringer i gummi [K1].',
    'Wear linings to the mining, stone and cement industries in Sweden; Konkurrensverket also saw grounds to delimit the market to rubber linings [K1].',
  ),
  sammendrag: to(
    'Svedala Industri, som eide Trellex, kjøpte Skega i 1995 [K1]. Trellex og Skega var de to svenske produsentene av gummifôringer til kverner og sikter i gruver [K1]. Konkurrensverket lot oppkjøpet passere uten tiltak 31. august 1995, fordi det mente at ingen av selskapene dominerte markedet og at det fantes nok alternative leverandører [K1].',
    'Svedala Industri, which owned Trellex, bought Skega in 1995 [K1]. Trellex and Skega were the two Swedish makers of rubber linings for mills and screens in mines [K1]. Konkurrensverket cleared the acquisition without action on 31 August 1995, because it found that neither firm dominated the market and that there were enough alternative suppliers [K1].',
  ),
  vurdering: to(
    'Partene oppga et marked for slitefôringer i stål, gummi og polyuretan på minst 500 mill. kr i året, der Skega hadde om lag 8 % og Trellex om lag 11 %, og ingen andre unntatt muligens SSAB over 10 % [K1]. Konkurrensverket mente det var grunn både til den brede avgrensningen og til å avgrense markedet til fôringer i gummi; med den første hadde partene 20 %, med den andre 80 % [K1]. Verket la likevel vekt på at fôringer i gummi ofte kan byttes med andre materialer, at partene møtte svensk og utenlandsk konkurranse, og at flere kjøpere hadde teknisk kompetanse og finansiell styrke [K1]. Bengtsson påpeker at alle de tre gruvene som ble spurt, kjøpte 90 % eller mer av gummifôringene fra Skega og Trellex, og at gruvefôringer var det største markedet for begge [K1].',
    'The parties described a market for wear linings in steel, rubber and polyurethane of at least SEK 500m a year, in which Skega had about 8% and Trellex about 11%, and no one else except possibly SSAB more than 10% [K1]. Konkurrensverket saw grounds both for the broad definition and for a market limited to rubber linings; with the first the parties had 20%, with the second 80% [K1]. It nevertheless stressed that rubber linings can often be replaced by other materials, that the parties faced Swedish and foreign competition, and that several buyers had technical competence and financial strength [K1]. Bengtsson points out that all three mines asked bought 90% or more of their rubber linings from Skega and Trellex, and that mining linings were the largest market for both [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler, bred avgrensning (Trellex / Skega)', 'Shares, broad definition (Trellex / Skega)'), verdi: 'om lag 11 / 8 %', verdiEn: 'about 11 / 8%', kilde: ref(K.K1, to('bilaga s. 336–337, fra meldingen', 'annex pp. 336–337, from the notification')) },
    { navn: to('Partenes samlede andel, bred / smal avgrensning', 'Parties’ combined share, broad / narrow definition'), verdi: '20 / 80 %', verdiEn: '20 / 80%', kilde: ref(K.K1, to('bilaga s. 337', 'annex p. 337')) },
    { navn: to('Gruvenes kjøp av gummifôringer fra Skega og Trellex', 'Mines’ purchases of rubber linings from Skega and Trellex'), verdi: '90 % eller mer (alle tre spurte gruver)', verdiEn: '90% or more (all three mines asked)', kilde: ref(K.K1, to('bilaga s. 337', 'annex p. 337')) },
  ],
  kjede: {
    id: 'gummiforinger-1995',
    navn: 'Gummifôringer i Sverige 1995',
    navnEn: 'Rubber linings in Sweden 1995',
    aar: 1995,
    ledd: [
      {
        id: 'lining',
        navn: 'Produsenter av gummifôringer',
        navnEn: 'Rubber lining producers',
        marked: 'Slitefôringer i gummi, Sverige, 1995 (Konkurrensverkets smale avgrensning)',
        markedEn: 'Rubber wear linings, Sweden, 1995 (the narrow market definition of Konkurrensverket, the Swedish Competition Authority)',
        aktorer: [
          { id: 'trellex', navn: 'Trellex (Svedala)', andel: 0.463, anslatt: true, kilde: smal('Fordelingen er anslått etter forholdet i den brede avgrensningen (11 mot 8).', 'The split is estimated from the ratio in the broad definition (11 to 8).') },
          { id: 'skega', navn: 'Skega', andel: 0.337, anslatt: true, kilde: smal('Fordelingen er anslått etter forholdet i den brede avgrensningen (11 mot 8).', 'The split is estimated from the ratio in the broad definition (11 to 8).') },
        ],
        malegrunnlag: 'annet',
        dekningsgrad: 0.8,
        restantakelse: 'atomistisk',
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('bilaga s. 337: Konkurrensverket fant grunn til å avgrense produktmarkedet til slitefôringer i gummi, geografisk Sverige.', 'annex p. 337: Konkurrensverket (Swedish Competition Authority) found reason to define the product market as rubber wear linings, geographically Sweden.')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Oppkjøpet', 'The acquisition'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'lining', aktorer: ['trellex', 'skega'], ny: 'trellex' }],
      beskrivelse: to('Svedala (Trellex) kjøper Skega; partene får 80 % av gummifôringene [K1].', 'Svedala (Trellex) buys Skega; the parties get 80% of rubber linings [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: ingen tiltak', 'The decision: no action'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'lining', aktorer: ['trellex', 'skega'], ny: 'trellex' }],
      beskrivelse: to('Som meldt [K1].', 'As notified [K1].'),
    },
  ],
  etterpa: {
    tekst: to(
      'Bengtsson intervjuet Skega og de to største kundene, Boliden og LKAB, i 1997, to år etter oppkjøpet [K1]. Begge kundene sa at det i praksis ikke fantes alternativer til Svedala for gummi- og ståltoppfôringer i Sverige [K1]. LKAB fikk nå ett anbud der de før fikk to, hadde ikke sett rasjonaliseringsgevinster komme kundene til gode, og forsøkte å bygge opp finske Teknikum som ny konkurrent [K1]. LKAB så tegn til at Svedala kunne forsøke å heve prisene, men ingen prisøkning er dokumentert; Svedala sa at det ikke ville heve prisene i Sverige [K1]. I Skega var produktutviklingen redusert til tre personer sentralt, mot 10–12 i 1994, men kundene sa det var vanskelig å avgjøre om utviklingen hadde stoppet opp [K1].',
      'Bengtsson interviewed Skega and the two largest customers, Boliden and LKAB, in 1997, two years after the acquisition [K1]. Both customers said there were in practice no alternatives to Svedala for rubber and steel-capped linings in Sweden [K1]. LKAB now received one bid where it used to get two, saw no rationalisation gains passed on to customers, and tried to build up Finnish Teknikum as a new competitor [K1]. LKAB saw signs that Svedala might try to raise prices, but no price increase is documented; Svedala said it would not raise prices in Sweden [K1]. At Skega product development was cut to three people centrally, against 10–12 in 1994, but the customers said it was hard to tell whether development had stalled [K1].',
    ),
    kilder: [ref(K.K1, to('bilaga s. 343, 346–348', 'annex pp. 343, 346–348'))],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Kundene bekrefter at konkurrenten forsvant og at det ikke fantes alternativer i Sverige, noe som strider mot Konkurrensverkets premiss [K1]. Men det finnes ingen data om priser eller kvalitet etter oppkjøpet, bare intervjuer to år etter, og Boliden ville ikke uttale seg om prisene [K1]. Det er for tynt til å si at konkurransen svekket seg i markedet, utover at strukturen ble slik regelen forutsa.',
      'The customers confirm that the competitor disappeared and that there were no alternatives in Sweden, which contradicts Konkurrensverket’s premise [K1]. But there are no data on prices or quality after the acquisition, only interviews two years later, and Boliden would not comment on prices [K1]. That is too thin to say that competition weakened in the market, beyond the structure turning out as the rule predicted.',
    ),
    hvorforUavklart: to(
      'Det eneste som finnes etter oppkjøpet, er intervjuer med Skega og to kunder i 1997, og ingen priser eller anbudsresultater [K1]. Kundene sa at det ikke fantes alternativer, men ingen prisøkning er dokumentert, og Boliden ville ikke uttale seg om prisene [K1].',
      'All there is after the acquisition is interviews with Skega and two customers in 1997, and no prices or tender results [K1]. The customers said there were no alternatives, but no price increase is documented, and Boliden would not comment on prices [K1].',
    ),
    avgjorende: {
      svekket: to(
        'prisene på gummifôringer til LKAB og Boliden steg mer etter 1995 enn prisene på fôringer i stål og polyuretan, eller LKAB fortsatt bare fikk ett anbud der de før fikk to [K1]',
        'rubber-lining prices to LKAB and Boliden rose more after 1995 than prices of steel and polyurethane linings, or LKAB still received only one bid where it used to get two [K1]',
      ),
      holdt: to(
        'nye leverandører, for eksempel finske Teknikum som LKAB forsøkte å bygge opp [K1], vant anbud hos LKAB eller Boliden, og prisene på gummifôringer ikke steg mer enn for andre fôringer',
        'new suppliers, such as Finnish Teknikum, which LKAB tried to build up [K1], won tenders at LKAB or Boliden, and rubber-lining prices did not rise more than those of other linings',
      ),
    },
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Med den smale avgrensningen (gummifôringer, 80 % samlet [K1], fordelingen anslått): ΔHHI 3 121 til 6 400. Simulering (logit, ε 2–4, S₀ 2–30 %): snittpris +15,7 % (6,6–23,5), partene +19,6 % (8,2–29,4), tap 13,9 % av omsetningen (5,9–20,8). Grunnlag for inngrep. Med den brede avgrensningen (11 % og 8 % [K1]) blir ΔHHI om lag 176 og samlet andel 19 %, innenfor trygg havn.',
      'With the narrow definition (rubber linings, 80% combined [K1], split estimated): ΔHHI 3,121 to 6,400. Simulation (logit, ε 2–4, S₀ 2–30%): average price +15.7% (6.6–23.5), the parties +19.6% (8.2–29.4), loss 13.9% of revenue (5.9–20.8). Grounds for intervention. With the broad definition (11% and 8% [K1]) ΔHHI is about 176 and the combined share 19%, inside the safe harbour.',
    ),
    motMyndigheten: to(
      'Uenig, men avhengig av markedsavgrensningen, som Konkurrensverket selv lot stå åpen [K1]. Konkurrensverket la vekt på at materialene kunne byttes og på utenlandske konkurrenter; kundene sa senere at det ikke fantes alternativer [K1]. Regelen avgjør ikke hvilken avgrensning som er riktig.',
      'Disagrees, but depends on market definition, which Konkurrensverket itself left open [K1]. Konkurrensverket stressed that materials could be substituted and foreign competitors; the customers later said there were no alternatives [K1]. The rule does not settle which definition is right.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Kjeden er Konkurrensverkets smale avgrensning: slitefôringer i gummi i Sverige, der partene hadde 80 %. Med den brede avgrensningen (11 % og 8 %) blir ΔHHI om lag 176, innenfor EUs trygge havner, og regelen ville gitt «ingen grunn til inngrep».',
      'The chain is Konkurrensverket’s (Swedish Competition Authority) narrow definition: rubber wear linings in Sweden, where the parties had 80%. With the broad definition (11% and 8%) ΔHHI is about 176, within the EU safe harbours, and the rule would have given “no grounds for intervention”.',
    ),
    to(
      'Fordelingen av de 80 % mellom Trellex og Skega er anslått etter forholdet i den brede avgrensningen (11 mot 8). Kilden oppgir ikke andelene hver for seg i det smale markedet.',
      'The split of the 80% between Trellex and Skega is estimated from the ratio in the broad definition (11 to 8). The source does not give the shares separately in the narrow market.',
    ),
    to(
      'Resten (20 %) er lagt inn som mange små aktører på høyst 1 % hver, selv om kundene sier at det ikke fantes alternativer i Sverige.',
      'The rest (20%) is entered as many small firms of at most 1% each, even though the customers say there were no alternatives in Sweden.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %.',
      'Logit with ε 2–4 and outside share 2–30%.',
    ),
  ]),
  datakvalitet: to(
    'Lav. Andelene i den brede avgrensningen er partenes egne anslag gjengitt i evalueringen; den samlede andelen på 80 % er Konkurrensverkets, men fordelingen mellom partene er anslått [K1]. Konkurrensverkets beslutning er ikke lest direkte. Etterpå-vurderingen er kvalitativ og bygger på intervjuer med to kunder og ansatte i Skega [K1].',
    'Low. The shares in the broad definition are the parties’ own estimates as cited in the evaluation; the combined 80% is Konkurrensverket’s, but the split between the parties is estimated [K1]. Konkurrensverket’s decision has not been read directly. The hindsight is qualitative and rests on interviews with two customers and Skega staff [K1].',
  ),
};
