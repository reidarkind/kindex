import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Bengtsson, M., særskilt studie av de økonomiske virkningene av konkurranselovens regler om prøving av foretaksoppkjøp, bilag til SOU 1998:98 Konkurrenslagens regler om företagskoncentration (bilagsdelen s. 163–397; forfatteren er navngitt i hoveddelen s. 39)', url: 'https://data.riksdagen.se/fil/888DE2B0-4BAB-4B3E-AFC2-809A982E32A6', dato: '1998-07', merknad: 'Hoveddelen: https://regeringen.se/contentassets/52d82fcb68eb4717b097eff27bbd371b/del-1', tekstEn: 'Bengtsson, M., special study of the economic effects of the Competition Act’s rules on merger review, annex to SOU 1998:98 Konkurrenslagens regler om företagskoncentration (annex volume pp. 163–397; the author is named in the main volume p. 39)', merknadEn: 'Main volume: https://regeringen.se/contentassets/52d82fcb68eb4717b097eff27bbd371b/del-1' },
});

export const sak: Sak = {
  id: 'arla-gefleorten-1991',
  tittel: to('Arla / Gefleortens Mejeriförening', 'Arla / Gefleortens Mejeriförening'),
  myndighet: 'domstol',
  saksnummer: 'MD 1991:21',
  aar: 1991,
  land: 'SE',
  sakstype: 'horisontal_fusjon',
  utfall: 'stanset',
  marked: to(
    'Konsummelk i Gävle–Stockholm-regionen [K1].',
    'Consumer milk in the Gävle–Stockholm region [K1].',
  ),
  sammendrag: to(
    'Arla, Sveriges største meieri med drøyt 58 % av innveid melk, avtalte i juli 1990 å fusjonere med Gefleortens Mejeriförening [K1]. Næringsfrihetsombudsmannen (NO) brakte saken inn for Marknadsdomstolen, som ikke var villig til å godta ervervet; partene opphevet avtalen etter forhandlinger, og Marknadsdomstolen avskrev saken [K1]. En ny søknad om fusjon med Arla ble avslått av Konkurrensverket i 1995 [K1].',
    'Arla, Sweden’s largest dairy with just over 58% of milk intake, agreed in July 1990 to merge with Gefleortens Mejeriförening [K1]. The Freedom of Commerce Ombudsman (NO) took the case to the Market Court, which was not prepared to accept the acquisition; the parties cancelled the agreement after negotiations, and the Market Court struck the case off [K1]. A new application to merge with Arla was refused by Konkurrensverket in 1995 [K1].',
  ),
  vurdering: to(
    'I det relevante markedet, konsummelk i Gävle–Stockholm, hadde Arla 90 % og Gefleorten 10 %; etter fusjonen ville Arla hatt 100 % [K1]. NO og Marknadsdomstolen la vekt på at Arla allerede var dominerende, at det ikke fantes substitutter eller import av betydning for konsummelk, at nyetablering var usannsynlig, og at Gefleorten hadde en strategisk mulighet til å konkurrere i Stockholm med råvare og meieri nær byen [K1]. Ervervet ville også hindret Milko i å kjøpe Gefleorten [K1]. Partenes argument om rasjonalisering og internasjonal konkurransekraft veide ikke tyngre [K1].',
    'In the relevant market, consumer milk in Gävle–Stockholm, Arla had 90% and Gefleorten 10%; after the merger Arla would have had 100% [K1]. NO and the Market Court stressed that Arla was already dominant, that there were no substitutes or imports of significance for consumer milk, that entry was unlikely, and that Gefleorten had a strategic opportunity to compete in Stockholm with raw milk and a dairy close to the city [K1]. The acquisition would also have prevented Milko from buying Gefleorten [K1]. The parties’ arguments about rationalisation and international competitiveness did not weigh more [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler, konsummelk Gävle–Stockholm (Arla / Gefleorten)', 'Shares, consumer milk Gävle–Stockholm (Arla / Gefleorten)'), verdi: '90 / 10 %', verdiEn: '90 / 10%', kilde: ref(K.K1, to('bilaga s. 208–209', 'annex pp. 208–209')) },
    { navn: to('Arlas andel av innveid melk i Sverige', 'Arla’s share of milk intake in Sweden'), verdi: 'drøyt 58 % (58,4 % i 1989)', verdiEn: 'just over 58% (58.4% in 1989)', kilde: ref(K.K1, to('bilaga s. 203, tabell 2.1', 'annex p. 203, table 2.1')) },
  ],
  kjede: {
    id: 'konsummelk-gavle-stockholm-1990',
    navn: 'Konsummelk Gävle–Stockholm 1990',
    navnEn: 'Consumer milk Gävle–Stockholm 1990',
    aar: 1990,
    ledd: [
      {
        id: 'meieri',
        navn: 'Meierier',
        navnEn: 'Dairies',
        marked: 'Konsummelk i Gävle–Stockholm-regionen',
        markedEn: 'Consumer milk in the Gävle–Stockholm region',
        aktorer: [
          { id: 'arla', navn: 'Arla', andel: 0.9, kilde: ref(K.K1, to('Bilaga s. 209: «Innan fusionen hade Gefle 10 procent och Arla 90 procent.»', 'Annex p. 209: “Innan fusionen hade Gefle 10 procent och Arla 90 procent.” (Before the merger Gefle had 10 per cent and Arla 90 per cent.)')) },
          { id: 'gefle', navn: 'Gefleortens Mejeriförening', andel: 0.1, kilde: ref(K.K1, to('Bilaga s. 209.', 'Annex p. 209.')) },
        ],
        malegrunnlag: 'annet',
        dekningsgrad: 1,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K1, to('bilaga s. 208–209: den relevante markedet var Gävle–Stockholm-regionen.', 'annex pp. 208–209: the relevant market was the Gävle–Stockholm region.')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt fusjon', 'Notified merger'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'meieri', aktorer: ['arla', 'gefle'], ny: 'arla' }],
      beskrivelse: to('Arla overtar Gefleorten og får hele markedet [K1].', 'Arla takes over Gefleorten and gets the whole market [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Utfallet: fusjonen oppheves', 'The outcome: the merger is unwound'),
      steg: [],
      beskrivelse: to('Avtalen oppheves; markedet er som før [K1].', 'The agreement is cancelled; the market is as before [K1].'),
    },
  ],
  etterpa: {
    tekst: to(
      'Bengtsson evaluerte saken i 1997 med intervjuer og offentlig statistikk [K1]. Gefleorten fortsatte som lokalt meieri, la ned ostemeieriet og konsentrerte seg om ferske produkter; andelen av innveid melk falt fra 1,6 % til 1,4 % i 1995 [K1]. Konkurransen mellom Arla og Gefleorten om butikkene i Uppland førte til at prisene ble utjevnet, og Gefleorten lot være å følge Arlas prisøkning i 1996 [K1]. Fra 1990 til 1996 steg prisen på melk med 3 % fett med 8,7 %, og de tre største melkekategoriene med mellom 5 og knapt 9 %, mens KPI for matvarer falt 4,1 %; fra 1992 til 1996 steg melkeprisen bare 1,5 %, og ifølge Bengtsson er utviklingen i 1991 hovedforklaringen [K1]. Bengtsson fant at det forekom en viss priskonkurranse også på melk, og at det er nærmest umulig å lese virkningen av ett vedtak ut av prisindekser [K1].',
      'Bengtsson evaluated the case in 1997 with interviews and official statistics [K1]. Gefleorten continued as a local dairy, closed its cheese dairy and concentrated on fresh products; its share of milk intake fell from 1.6% to 1.4% in 1995 [K1]. Competition between Arla and Gefleorten for the shops in Uppland evened out prices, and Gefleorten chose not to follow Arla’s price increase in 1996 [K1]. From 1990 to 1996 the price of 3% fat milk rose 8.7%, and the three largest milk categories by between 5 and almost 9%, while the food CPI fell 4.1%; from 1992 to 1996 the milk price rose only 1.5%, and according to Bengtsson the development in 1991 is the main explanation [K1]. Bengtsson found that there was some price competition also on milk, and that it is almost impossible to read the effect of a single decision out of price indices [K1].',
    ),
    kilder: [ref(K.K1, to('bilaga s. 218–219, 223, 233–235, 238 og 373', 'annex pp. 218–219, 223, 233–235, 238 and 373'))],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Funnene er blandede og kvalitative [K1]. Gefleorten overlevde som uavhengig konkurrent og presset prisene lokalt, men melk, det minst konkurranseutsatte produktet, steg mest i pris; forfatteren peker på utviklingen i 1991 som hovedforklaringen og sier at virkningen av vedtaket ikke kan isoleres [K1]. Etterpå-vurderingen bygger på intervjuer, ikke en ex post-analyse av priser.',
      'The findings are mixed and qualitative [K1]. Gefleorten survived as an independent competitor and pressed prices locally, but milk, the least exposed product, rose most in price; the author points to the development in 1991 as the main explanation and says the effect of the decision cannot be isolated [K1]. The hindsight rests on interviews, not an ex post price analysis.',
    ),
    hvorforUavklart: to(
      'Fusjonen ble stanset, så det som kan observeres er markedet med Gefleorten som selvstendig konkurrent [K1]. Bengtssons funn spriker: Gefleorten presset prisene lokalt, men melkeprisen steg likevel mer enn matvareprisene, og han sier selv at virkningen av ett vedtak nesten ikke kan leses ut av prisindekser [K1]. Det finnes ingen sammenligning av priser der Gefleorten var til stede og der Arla var alene.',
      'The merger was stopped, so what can be observed is the market with Gefleorten as an independent competitor [K1]. Bengtsson’s findings diverge: Gefleorten pressed prices locally, but the milk price still rose more than food prices, and he says himself that the effect of a single decision can hardly be read out of price indices [K1]. There is no comparison of prices where Gefleorten was present and where Arla was alone.',
    ),
    avgjorende: {
      svekket: to(
        'konsummelk i butikkene i Gävle og Uppland, der Gefleorten konkurrerte, var tydelig billigere etter 1991 enn i områder der Arla var alene, eller Arla fikk gjennom prisøkninger der som Gefleorten ikke fulgte, slik i 1996 [K1]',
        'consumer milk in the shops in Gävle and Uppland, where Gefleorten competed, was clearly cheaper after 1991 than in areas where Arla was alone, or Arla made price increases stick there that Gefleorten did not follow, as in 1996 [K1]',
      ),
      holdt: to(
        'melkeprisene i Gävle og Uppland ikke var lavere enn i områder der Arla var alene, slik at Gefleortens nei til å følge Arlas prisøkning i 1996 [K1] ikke ga varig lavere priser',
        'milk prices in Gävle and Uppland were no lower than in areas where Arla was alone, so that Gefleorten’s refusal to follow Arla’s price increase in 1996 [K1] did not lead to lastingly lower prices',
      ),
    },
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Fra 90/10 til monopol [K1]: ΔHHI 1 800 til 10 000. Simulering (logit, ε 2–4, S₀ 2–30 %): snittpris +9,9 % (3,3–22,8), tap 6,4 % av omsetningen (2,4–16,1); kompenserende kostnadsreduksjon 51 %. Grunnlag for inngrep. Spennet er bredt fordi utenforalternativet avgjør prisen til en monopolist.',
      'From 90/10 to monopoly [K1]: ΔHHI 1,800 to 10,000. Simulation (logit, ε 2–4, S₀ 2–30%): average price +9.9% (3.3–22.8), loss 6.4% of revenue (2.4–16.1); compensating cost reduction 51%. Grounds for intervention. The range is wide because the outside option sets a monopolist’s price.',
    ),
    motMyndigheten: to(
      'Enig: Marknadsdomstolen ville ikke godta ervervet, og fusjonen ble opphevet [K1]. Simuleringen antar fri prissetting, mens melkeprisene var regulert til 1991–1992 [K1].',
      'Agrees: the Market Court would not accept the acquisition, and the merger was unwound [K1]. The simulation assumes free pricing, whereas milk prices were regulated until 1991–1992 [K1].',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Kjeden er markedet Marknadsdomstolen la til grunn: konsummelk i Gävle–Stockholm, med bare Arla og Gefleorten.',
      'The chain is the market Marknadsdomstolen (the Swedish Market Court) based its ruling on: consumer milk in Gävle–Stockholm, with only Arla and Gefleorten.',
    ),
    to('Andelene er rundet (90/10) i kilden; målegrunnlaget er ikke oppgitt.', 'The shares are rounded (90/10) in the source; the measurement basis is not stated.'),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %. Prisene var regulert da saken ble avgjort; simuleringen antar fri prissetting, som kom med avreguleringen fra 1991–1992.',
      'Logit with ε 2–4 and outside share 2–30%. Prices were regulated when the case was decided; the simulation assumes free pricing, which came with deregulation from 1991–1992.',
    ),
    to(
      'Myndigheten er ført som domstol (Marknadsdomstolen); saken ble ført av Näringsfrihetsombudsmannen, forløperen til Konkurrensverket.',
      'The authority is recorded as a court (Marknadsdomstolen); the case was brought by Näringsfrihetsombudsmannen (the Swedish Competition Ombudsman), the predecessor of Konkurrensverket (Swedish Competition Authority).',
    ),
  ]),
  datakvalitet: to(
    'Lav. Andelene er rundede tall fra saken, gjengitt i evalueringen [K1]. Etterpå-vurderingen er kvalitativ og bygger på intervjuer med meieriene i 1997 og prisindekser som ikke skiller ut virkningen av saken [K1]. Marknadsdomstolens avgjørelse er ikke lest direkte.',
    'Low. The shares are rounded figures from the case, as cited in the evaluation [K1]. The hindsight is qualitative and rests on interviews with the dairies in 1997 and price indices that do not isolate the effect of the case [K1]. The Market Court’s decision has not been read directly.',
  ),
};
