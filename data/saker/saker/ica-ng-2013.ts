import type { Sak } from '../../../motor/src/modell.js';
import { kilder, ref, to } from '../hjelp.js';
import { dagligvarekjede } from './dagligvare.js';

const K = kilder({
  K1: {
    tekst: 'Konkurransetilsynet, vedtak V2013-6 NorgesGruppen ASA – ICA Norge AS – midlertidig pålegg om opphør etter konkurranseloven § 12 fjerde ledd, 19. april 2013',
    url: encodeURI('https://konkurransetilsynet.no/wp-content/uploads/2018/11/V2013-06-–-NorgesGruppen-ASA-–-ICA-Norge-AS-–-midlertidig-pålegg-om-opphør-etter-konkurranseloven-§-12-fjerde-ledd.pdf'),
    dato: '2013-04-19',
    tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2013-6 NorgesGruppen ASA – ICA Norge AS – midlertidig pålegg om opphør etter konkurranseloven § 12 fjerde ledd (interim cease order), 19 April 2013',
  },
  K2: { tekst: 'Fornyings-, administrasjons- og kirkedepartementet, klagevedtak i saken NorgesGruppen/ICA Norge (V2013-6), vedtaksdelen, juli 2013', url: 'https://regjeringen.no/link/85e68a63ef2a4c369fc537fa4892ecb0.aspx?id=2150636', dato: '2013-07', tekstEn: 'Fornyings-, administrasjons- og kirkedepartementet (Ministry of Government Administration, Reform and Church Affairs), appeal decision in the case NorgesGruppen/ICA Norge (V2013-6), operative part, July 2013' },
  K3: { tekst: 'Konkurransetilsynet, vedtak V2015-24 Coop Norge Handel AS – ICA Norge AS (offentlig versjon), 4. mars 2015', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2015-24-coop-norge-handel-as-ica-norge-as-offentlig-versjon-av-vedtak.pdf', dato: '2015-03-04', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2015-24 Coop Norge Handel AS – ICA Norge AS (public version), 4 March 2015' },
  K4: { tekst: 'Menon Economics for Virke, «Konkurranse i dagligvaremarkedet», vedlegg, avsnitt 2.1.2 Grossistleddet', url: 'https://www.regjeringen.no/contentassets/4c26f095eaaa4f9c9d001762f78bcc72/virke-dagligvare---vedlegg.pdf', dato: '2018', tekstEn: 'Menon Economics for Virke, “Konkurranse i dagligvaremarkedet”, annex, section 2.1.2 Grossistleddet (the wholesale stage)' },
  K5: { tekst: 'Konkurransetilsynet, Dagligvarerapport 2024', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/04/Konkurransetilsynets-Dagligvarerapport-2024-25.pdf', dato: '2025-04', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), Dagligvarerapport 2024 (grocery report)' },
  K6: { tekst: 'NHH Bulletin, «Konkurransen i dagligvare ble avgjort for ti år siden», innlegg av Kurt R. Brekke (først i DN 22. mars 2026), 23. mars 2026', url: 'https://www.nhh.no/nhh-bulletin/artikkelarkiv/2026/mars/konkurransen-i-dagligvare-ble-avgjort-for-ti-ar-siden/', dato: '2026-03-23', tekstEn: 'NHH Bulletin, “Konkurransen i dagligvare ble avgjort for ti år siden”, opinion piece by Kurt R. Brekke (first in DN on 22 March 2026), 23 March 2026' },
  K7: { tekst: 'Konkurransetilsynet, Årsrapport 2014', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/arsrapport-2014-konkurransetilsynet.pdf', dato: '2015', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), Årsrapport 2014 (annual report)' },
});

const kjede = dagligvarekjede(
  'ica-ng-2012',
  2012,
  { ng: 0.385, coop: 0.233, rema: 0.222, ica: 0.123, bunnpris: 0.037 },
  K.K1,
  to(
    'V2013-6 avsn. 13: nasjonale andeler 2012 (kilde i vedtaket: NorgesGruppens Dagligvarerapporten 2013).',
    'V2013-6 para. 13: national shares 2012 (source in the decision: NorgesGruppen’s Dagligvarerapporten 2013).',
  ),
  K.K4,
  'rema-distribusjon',
  ref(K.K1, to('avsn. 11 og 17: Bunnpris har ingen egen grossistvirksomhet og har inngått et grossistsamarbeid med Rema.', 'paras. 11 and 17: Bunnpris has no wholesale business of its own and has entered a wholesale cooperation with Rema.')),
);

export const sak: Sak = {
  id: 'ica-ng-2013',
  tittel: to('ICA Norge / NorgesGruppen: samarbeid om innkjøp og distribusjon', 'ICA Norway / NorgesGruppen: purchasing and distribution cooperation'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2013-6',
  aar: 2013,
  dato: '2013-04-19',
  land: 'NO',
  sakstype: 'samarbeid',
  utfall: 'stanset',
  marked: to(
    'Salg av dagligvarer til forbrukere gjennom dagligvarebutikker, nasjonalt og lokalt; innkjøpsmarkedene per leverandørmarked. Avgrensningen ble stående åpen [K1].',
    'Sale of groceries to consumers through grocery stores, national and local; purchasing markets per supplier market. The definition was left open [K1].',
  ),
  sammendrag: to(
    'ICA Norge og NorgesGruppen avtalte 14. januar 2013 at NorgesGruppen skulle stå for store deler av ICAs innkjøp og distribusjon, og ICA skulle legge ned store deler av sitt grossistledd [K1]. Konkurransetilsynet påla 19. april 2013 partene midlertidig å stanse gjennomføringen [K1]. Departementet stadfestet pålegget med en endring i juli 2013: avtalen kunne gjennomføres inntil tilsynet hadde avsluttet saken, hvis ICA beholdt et eget, selvstendig grossist- og distribusjonsledd [K2]. Tilsynet varslet i februar 2014 at det mente samarbeidet var ulovlig, men saken ble ikke avsluttet med vedtak fordi Coop meldte kjøp av ICA Norge [K7]. ICA Norge ble deretter solgt til Coop [K3].',
    'On 14 January 2013 ICA Norway and NorgesGruppen agreed that NorgesGruppen would handle large parts of ICA’s purchasing and distribution, and ICA would close large parts of its wholesale arm [K1]. On 19 April 2013 the Norwegian Competition Authority ordered the parties to stop implementation for the time being [K1]. In July 2013 the ministry upheld the order with a change: the agreement could go ahead until the authority had concluded the case, provided ICA kept its own self-standing wholesale and distribution operation [K2]. In February 2014 the authority gave notice that it considered the cooperation unlawful, but the case was not closed with a decision because Coop notified its acquisition of ICA Norway [K7]. ICA Norway was later sold to Coop [K3].',
  ),
  vurdering: to(
    'Tilsynet fryktet svekket konkurranse mellom NorgesGruppen og ICA, fordi NorgesGruppen ville få innsyn i ICAs forhold og fastsette ICAs innkjøpsbetingelser, og sterkere kjøpermakt for NorgesGruppen [K1]. Partene hadde samlet over 50 % av dagligvaresalget (38,5 % og 12,3 % i 2012) [K1]. I 2012 kjøpte Bunnpris gjennom Rema, ikke NorgesGruppen [K1]. Effektivitetsgevinstene ble ikke godtatt etter § 10 tredje ledd [K1]. Vedtaket oppga ingen HHI [K1].',
    'The authority feared weaker competition between NorgesGruppen and ICA, because NorgesGruppen would see ICA’s business and set ICA’s purchasing terms, and stronger buyer power for NorgesGruppen [K1]. Together the parties had more than 50% of grocery sales (38.5% and 12.3% in 2012) [K1]. In 2012 Bunnpris bought through Rema, not NorgesGruppen [K1]. The efficiency defence under section 10(3) was rejected [K1]. The decision gave no HHI [K1].',
  ),
  myndighetensTall: [
    { navn: to('Andeler 2012 (NG / Coop / Rema / ICA / Bunnpris)', 'Shares 2012 (NG / Coop / Rema / ICA / Bunnpris)'), verdi: '38,5 / 23,3 / 22,2 / 12,3 / 3,7 %', verdiEn: '38.5 / 23.3 / 22.2 / 12.3 / 3.7%', kilde: ref(K.K1, to('avsn. 13', 'para. 13')) },
    { navn: to('NorgesGruppen og ICA samlet', 'NorgesGruppen and ICA combined'), verdi: 'over 50 %', verdiEn: 'over 50%', kilde: ref(K.K1, to('avsn. 104', 'para. 104')) },
  ],
  kjede,
  scenarier: [
    {
      id: 'meldt',
      navn: to('Avtalen: NorgesGruppen overtar ICAs innkjøp og distribusjon', 'The agreement: NorgesGruppen takes over ICA’s purchasing and distribution'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'grossist', aktorer: ['asko', 'ica-grossist'], ny: 'asko' }],
      beskrivelse: to(
        'ASKO skulle overta store deler av ICAs grossistvirksomhet [K1]; i modellen slås hele ICAs grossistledd sammen med ASKO. ICA-butikkene forsynes av ASKO, men forblir en egen kjedegruppe.',
        'ASKO was to take over large parts of ICA’s wholesale operation [K1]; in the model all of ICA’s wholesale arm merges into ASKO. The ICA stores are supplied by ASKO but remain a separate grocery group.',
      ),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: samarbeidet stanses', 'The decision: the cooperation is stopped'),
      steg: [],
      beskrivelse: to('Markedet som før: ICA beholder egen grossist [K1, K2].', 'The market as before: ICA keeps its own wholesaler [K1, K2].'),
    },
  ],
  etterpa: {
    tekst: to(
      'Departementet lot avtalen gjennomføres inntil tilsynet hadde avsluttet saken, hvis ICA beholdt et eget, selvstendig grossist- og distribusjonsledd [K2]. Tilsynet varslet i februar 2014 at samarbeidet var ulovlig, men saken ble ikke avsluttet med vedtak fordi Coop meldte kjøp av ICA Norge [K7]. ICA Norge ble kjøpt av Coop og forsvant som egen kjedegruppe i 2015 [K3]. I 2024 hadde NorgesGruppen 43,5 %, Coop 29,2 %, Rema 23,9 % og Bunnpris 3,3 % [K5]; HHI i kjedeleddet var dermed om lag 3 330, mot 2 680 i 2012. Brekke (NHH) har kalt ICA-salget i 2015 ett av de to strukturelle veivalgene som avgjorde konkurransen i dagligvare [K6]. Kindex’ prediksjon (konsentrert innkjøp, men fire kjedegrupper) ble ikke prøvd, fordi samarbeidet aldri ble gjennomført i den formen som ble avtalt.',
      'The ministry allowed the agreement to go ahead until the authority had concluded the case, provided ICA kept its own self-standing wholesale and distribution operation [K2]. In February 2014 the authority gave notice that the cooperation was unlawful, but the case was not closed with a decision because Coop notified its acquisition of ICA Norway [K7]. ICA Norway was bought by Coop and disappeared as a separate grocery group in 2015 [K3]. In 2024 NorgesGruppen had 43.5%, Coop 29.2%, Rema 23.9% and Bunnpris 3.3% [K5]; the retail HHI was thus about 3,330, against 2,680 in 2012. Brekke (NHH) has called the ICA sale in 2015 one of the two structural turning points that settled competition in Norwegian groceries [K6]. Kindex’s prediction (concentrated purchasing, but four grocery groups) was never tested, because the cooperation was never implemented in the form agreed.',
    ),
    katalogkjede: 'dagligvare',
    kilder: [ref(K.K3), ref(K.K5), ref(K.K6), ref(K.K7)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Samarbeidet ble aldri gjennomført i den formen som ble avtalt: departementet krevde at ICA beholdt eget grossistledd, og saken ble avsluttet uten vedtak da Coop kjøpte ICA [K2, K7, K3]. Ettertiden viser derfor ikke hva det ville gjort. Det som skjedde i stedet, ICAs exit og høyere konsentrasjon [K3, K5], sier ikke om stansen var riktig.',
      'The cooperation was never implemented in the form agreed: the ministry required ICA to keep its own wholesale operation, and the case was closed without a decision when Coop bought ICA [K2, K7, K3]. Hindsight therefore does not show what it would have done. What happened instead, ICA’s exit and higher concentration [K3, K5], does not say whether stopping it was right.',
    ),
    hvorforUavklart: to(
      'Samarbeidet ble aldri gjennomført slik det var avtalt: departementet krevde at ICA beholdt eget grossistledd, og saken ble lukket uten vedtak da Coop kjøpte ICA [K2, K7]. Det som skjedde etterpå, er et annet marked enn det samarbeidet ville gitt, så virkningen av samarbeidet kan ikke observeres [K3].',
      'The cooperation was never implemented as agreed: the ministry required ICA to keep its own wholesale operation, and the case was closed without a decision when Coop bought ICA [K2, K7]. What happened afterwards is a different market from the one the cooperation would have produced, so its effect cannot be observed [K3].',
    ),
    avgjorende: {
      svekket: to(
        'innkjøpsvilkårene i 2013–2014, mens samarbeidet virket med ICAs eget grossistledd, viste at NorgesGruppens fordel overfor leverandørene økte og Coop og Rema fikk dårligere vilkår [K2]',
        'purchasing terms in 2013–2014, while the cooperation ran with ICA’s own wholesale arm, showed that NorgesGruppen’s advantage with suppliers grew and Coop and Rema got worse terms [K2]',
      ),
      holdt: to(
        'innkjøpsprisene til Coop og Rema ikke endret seg i forhold til NorgesGruppens i 2013–2014, mens samarbeidet virket med ICAs eget grossistledd [K2]',
        'Coop’s and Rema’s purchase prices did not change relative to NorgesGruppen’s in 2013–2014, while the cooperation ran with ICA’s own wholesale arm [K2]',
      ),
    },
  },
  kindex: { beslutning: 'bor_undersokes', 
    prediksjon: to(
      'Avtalen ville økt HHI på grossistleddet med 947 punkter til 3 794, klart utenfor EUs trygge havner. Kjedeleddet var uendret (HHI 2 683), og K holdt seg på 1,42 nats (4,1 effektive veier): fire kjedegrupper ville fortsatt konkurrere i butikk. Kindex simulerer ikke kjøpermakt, så det er ingen prisprediksjon. Prediksjonen er altså mer konsentrert innkjøp uten strukturell endring i butikkleddet.',
      'The agreement would have raised the wholesale HHI by 947 points to 3,794, well outside the EU safe harbours. The retail stage was unchanged (HHI 2,683), and K stayed at 1.42 nats (4.1 effective paths): four grocery groups would still compete in stores. Kindex does not simulate buyer power, so there is no price prediction. The prediction is thus more concentrated purchasing with no structural change at the retail stage.',
    ),
    motMyndigheten: to(
      'Delvis enig. Kindex og tilsynet ser begge konsentrasjonen på innkjøpssiden [K1]. Tilsynets hovedbekymring, at NorgesGruppen ville få innsyn i ICAs forhold og fastsette ICAs betingelser [K1], ligger utenfor det Kindex måler. Kindex ville bedt om nærmere undersøkelse, ikke stans.',
      'Partly agrees. Kindex and the authority both see the concentration on the purchasing side [K1]. The authority’s main concern, that NorgesGruppen would see ICA’s business and set ICA’s terms [K1], lies outside what Kindex measures. Kindex would have called for closer investigation, not a stop.',
    ),
   },
  kilder: K.alle,
  antakelser: kjede.antakelser,
  antakelserEn: kjede.antakelserEn,
  datakvalitet: to(
    'Kjedeandelene er fra vedtaket (avsn. 13) [K1]. Grossistandelene er avledet fra silostrukturen og merket som anslått [K4]. Innkjøpsandeler per leverandørmarked er ikke oppgitt [K1], så grossistleddet står for innkjøpssiden.',
    'The chain shares are from the decision (para. 13) [K1]. The wholesale shares are derived from the silo structure and marked as estimates [K4]. Purchasing shares per supplier market are not given [K1], so the wholesale stage stands in for the purchasing side.',
  ),
};
