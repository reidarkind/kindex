import type { Sak } from '../../../motor/src/modell.js';
import { kilder, ref, to } from '../hjelp.js';
import { dagligvarekjede } from './dagligvare.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2015-24 Coop Norge Handel AS – ICA Norge AS (offentlig versjon), 4. mars 2015', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2015-24-coop-norge-handel-as-ica-norge-as-offentlig-versjon-av-vedtak.pdf', dato: '2015-03-04', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2015-24 Coop Norge Handel AS – ICA Norge AS (public version), 4 March 2015' },
  K2: { tekst: 'Coop Norge Handel (Advokatfirmaet Wiersholm), melding om foretakssammenslutning Coop Norge Handel AS – ICA Norge AS, offentlig versjon (Nielsen-tall, tabell 4), 31. oktober 2014', url: 'https://konkurransetilsynet.no/wp-content/uploads/2014/11/Offentlig-versjon-Coop-Ica.pdf', dato: '2014-10-31', tekstEn: 'Coop Norge Handel (Advokatfirmaet Wiersholm), merger notification Coop Norge Handel AS – ICA Norge AS, public version (Nielsen figures, table 4), 31 October 2014' },
  K3: { tekst: 'Menon Economics for Virke, «Konkurranse i dagligvaremarkedet – konkurranse i alle ledd», Menon-publikasjon 33/2018, avsnitt 2.1.2 Grossistleddet', url: 'https://www.regjeringen.no/contentassets/4c26f095eaaa4f9c9d001762f78bcc72/virke-dagligvare---vedlegg.pdf', dato: '2018', tekstEn: 'Menon Economics for Virke, “Konkurranse i dagligvaremarkedet – konkurranse i alle ledd”, Menon publication 33/2018, section 2.1.2 Grossistleddet (the wholesale stage)' },
  K4: { tekst: 'Dagligvarehandelen, Dagligvarefasiten 2017 (Nielsen), «Paraplykjedenes markedsandeler i 2016»', url: 'https://www.dagligvarehandelen.no/files/2024/12/17/Dagligvarefasiten%202017.pdf', dato: '2017', tekstEn: 'Dagligvarehandelen, Dagligvarefasiten 2017 (Nielsen), “Paraplykjedenes markedsandeler i 2016” (the umbrella chains’ market shares in 2016)' },
  K5: { tekst: 'Konkurransetilsynet, Dagligvarerapport 2024 (figur 2)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/04/Konkurransetilsynets-Dagligvarerapport-2024-25.pdf', dato: '2025-04', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), Dagligvarerapport 2024 (grocery report), figure 2' },
  K6: { tekst: 'NHH Bulletin, «Konkurransen i dagligvare ble avgjort for ti år siden», innlegg av Kurt R. Brekke (først i DN 22. mars 2026), 23. mars 2026', url: 'https://www.nhh.no/nhh-bulletin/artikkelarkiv/2026/mars/konkurransen-i-dagligvare-ble-avgjort-for-ti-ar-siden/', dato: '2026-03-23', tekstEn: 'NHH Bulletin, “Konkurransen i dagligvare ble avgjort for ti år siden”, opinion piece by Kurt R. Brekke (first in DN on 22 March 2026), 23 March 2026' },
  K7: { tekst: 'Konkurransetilsynet, «Daglegvare: Forskjellar i innkjøpsprisar nær uendra frå fjoråret» (kartlegging 2025), 17. juni 2026', url: 'https://konkurransetilsynet.no/daglegvare-forskjellar-i-innkjopsprisar-naer-uendra-fra-fjoraret/', dato: '2026-06-17', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), “Daglegvare: Forskjellar i innkjøpsprisar nær uendra frå fjoråret” (survey 2025), 17 June 2026' },
  K8: { tekst: 'Kindex, «K-analyse av Coop/ICA-saken (V2015-24)», casenotat, kap. 5 og 9', url: 'https://github.com/reidarkind/kindex/blob/main/docs/caser/Coop-ICA_K-analyse.md', dato: '2026-11', tekstEn: 'Kindex, “K-analyse av Coop/ICA-saken (V2015-24)”, case note, ch. 5 and 9' },
  K9: { tekst: 'Konkurransetilsynet, «Coop’s acquisition of ICA Norge cleared with remedies», pressemelding', url: 'https://konkurransetilsynet.no/coops-acquisition-of-ica-norge-cleared-with-remedies/?lang=en', dato: '2015-03-04', tekstEn: 'Konkurransetilsynet, “Coop’s acquisition of ICA Norge cleared with remedies”, press release' },
});

const kjede = dagligvarekjede(
  'coop-ica-2013',
  2013,
  { ng: 0.39, coop: 0.229, rema: 0.237, ica: 0.104, bunnpris: 0.036 },
  K.K1,
  to(
    'V2015-24 avsn. 152 og fotnote 104: nasjonale andeler 2013 etter butikkomsetning (Tradesolution butikkregister 29.11.2014).',
    'V2015-24 para. 152 and footnote 104: national shares 2013 by store revenue (Tradesolution store register 29 Nov 2014).',
  ),
  K.K3,
  'rema-distribusjon',
  ref(
    K.K2,
    to(
      'Meldingen s. 21 og 25: Bunnpris gikk i januar 2012 over fra NorgesGruppen til innkjøps- og distribusjonssamarbeid med Rema 1000.',
      'The notification pp. 21 and 25: in January 2012 Bunnpris moved from NorgesGruppen to a purchasing and distribution cooperation with Rema 1000.',
    ),
  ),
  153506,
);
kjede.ledd[1]!.kilde = ref(K.K2, to('Markedsstørrelse 153 506 mill. kr ekskl. mva. i 2013 (Nielsen), meldingen tabell 4.', 'Market size NOK 153,506m excl. VAT in 2013 (Nielsen), the notification table 4.'));

export const sak: Sak = {
  id: 'coop-ica-2015',
  tittel: to('Coop / ICA Norge', 'Coop / ICA Norway'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2015-24',
  aar: 2015,
  dato: '2015-03-04',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to(
    'Salg av dagligvarer gjennom dagligvarebutikker (uten kiosk og bensinstasjoner), med lokale markeder avgrenset etter kjøretid og en nasjonal dimensjon [K1].',
    'Sale of groceries through grocery stores (excluding kiosks and petrol stations), with local markets delimited by drive time and a national dimension [K1].',
  ),
  sammendrag: to(
    'Coop Norge Handel kjøpte ICA Norge, den fjerde største kjedegruppen med 10,4 % av dagligvaresalget i 2013. Konkurransetilsynet godkjente kjøpet 4. mars 2015 på vilkår om salg av 93 butikker, 50 til NorgesGruppen og 43 til Bunnpris [K1, K9]. Med dette gikk Norge fra fire til tre store kjedegrupper, hver med egen grossist [K1, K3].',
    'Coop Norge Handel acquired ICA Norway, the fourth-largest grocery group with 10.4% of grocery sales in 2013. The Norwegian Competition Authority cleared the deal on 4 March 2015 on condition that 93 stores were sold, 50 to NorgesGruppen and 43 to Bunnpris [K1, K9]. Norway went from four to three large grocery groups, each with its own wholesaler [K1, K3].',
  ),
  vurdering: to(
    'Tilsynet regnet nasjonal HHI til 2 731 før kjøpet; Coop fikk 33,3 % [K1]. Vurderingen ble gjort lokalt: etter to filtre (minst tre kjedegrupper; samlet andel under 40 % eller økning under 5 %) og en kvalitativ gjennomgang med marginer og GUPPI over 3 % fant tilsynet vesentlig begrenset konkurranse i 90 lokale markeder [K1]. Tiltaket var salg av 93 navngitte butikker i disse markedene til forhåndsgodkjente kjøpere [K1]. Fordi de 90 markedene ga Coop insentiv til å begrense konkurransen nasjonalt, fant tilsynet også en vesentlig begrensning i det nasjonale markedet, og mente at butikksalget avbøtet den også [K1, K9].',
    'The authority put the national HHI at 2,731 before the deal; Coop would get 33.3% [K1]. The assessment was local: after two filters (at least three grocery groups; combined share below 40% or increment below 5%) and a qualitative review with margins and a GUPPI threshold of 3%, it found a significant lessening of competition in 90 local markets [K1]. The remedy was the sale of 93 named stores in these markets to buyers approved up front [K1]. Because the 90 markets gave Coop an incentive to restrict competition nationally, the authority also found a significant restriction in the national market, and held that the store sale remedied that as well [K1, K9].',
  ),
  myndighetensTall: [
    { navn: to('Nasjonal HHI før', 'National HHI before'), verdi: '2 731', verdiEn: '2,731', kilde: ref(K.K1, to('avsn. 153', 'para. 153')) },
    { navn: to('Andeler 2013 (NG / Coop / Rema / ICA / Bunnpris)', 'Shares 2013 (NG / Coop / Rema / ICA / Bunnpris)'), verdi: '39 / 22,9 / 23,7 / 10,4 / 3,6 %', verdiEn: '39 / 22.9 / 23.7 / 10.4 / 3.6%', kilde: ref(K.K1, to('avsn. 152', 'para. 152')) },
    { navn: to('Coops andel etter', 'Coop share after'), verdi: '33,3 %', verdiEn: '33.3%', kilde: ref(K.K1, to('avsn. 154', 'para. 154')) },
    { navn: to('Lokale markeder med vesentlig begrenset konkurranse', 'Local markets with significant lessening of competition'), verdi: '90', verdiEn: '90', kilde: ref(K.K1, to('avsn. 228', 'para. 228')) },
    { navn: to('Butikker som skulle selges', 'Stores to be sold'), verdi: '93 (50 til NorgesGruppen, 43 til Bunnpris)', verdiEn: '93 (50 to NorgesGruppen, 43 to Bunnpris)', kilde: ref(K.K1, to('avsn. 1742', 'para. 1742')) },
  ],
  kjede,
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt transaksjon', 'Notified transaction'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'kjede', aktorer: ['coop', 'ica'], ny: 'coop' },
        { type: 'horisontal_fusjon', ledd: 'grossist', aktorer: ['coop-grossist', 'ica-grossist'], ny: 'coop-grossist' },
      ],
      beskrivelse: to('Coop overtar alle ICA-butikkene og ICAs grossistledd [K1].', 'Coop takes over all ICA stores and ICA’s wholesale arm [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket', 'The decision'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'kjede', aktorer: ['coop', 'ica'], ny: 'coop' },
        { type: 'horisontal_fusjon', ledd: 'grossist', aktorer: ['coop-grossist', 'ica-grossist'], ny: 'coop-grossist' },
        { type: 'salg', ledd: 'kjede', selger: 'coop', kjoper: 'ng', andel: 0.009 },
        { type: 'salg', ledd: 'kjede', selger: 'coop', kjoper: 'bunnpris', andel: 0.008 },
        { type: 'salg', ledd: 'grossist', selger: 'coop-grossist', kjoper: 'asko', andel: 0.009 },
        { type: 'salg', ledd: 'grossist', selger: 'coop-grossist', kjoper: 'rema-distribusjon', andel: 0.008 },
      ],
      beskrivelse: to(
        'Som meldt, men 93 butikker selges: 50 til NorgesGruppen og 43 til Bunnpris [K1]. Regnet mekanisk etter butikkantall flytter salget om lag 1,7 prosentpoeng [K8]; salgsstegene gir 0,9 poeng til NorgesGruppen og 0,8 til Bunnpris, og tilsvarende fra Coops grossist 0,9 poeng til ASKO og 0,8 til Rema 1000, som Bunnpris kjøpte gjennom [K2]. HHI-økningen på kjedeleddet blir 443 i stedet for 476 (7 % mindre), og K faller 0,19 i stedet for 0,21 nats. Simulert samlet med salget (logit, ε 2–4, S₀ 2–30 %) øker snittprisen på kjedeleddet 1,9 % (0,8–2,8) mot 2,0 % (0,9–3,0) for fusjonen alene, og tapet for forbrukerne faller fra om lag 3,0 til 2,8 mrd. kr per år. Tallene er modellanslag.',
        'As notified, but 93 stores are sold: 50 to NorgesGruppen and 43 to Bunnpris [K1]. Computed mechanically by store count, the sale moves about 1.7 percentage points [K8]; the divestiture steps give 0.9 points to NorgesGruppen and 0.8 to Bunnpris, and likewise move 0.9 points from Coop’s wholesaler to ASKO and 0.8 to Rema 1000, through which Bunnpris bought [K2]. The HHI increase at the retail stage becomes 443 instead of 476 (7% smaller), and K falls by 0.19 instead of 0.21 nats. Simulated together with the divestiture (logit, ε 2–4, S₀ 2–30%), the average price at the retail stage rises 1.9% (0.8–2.8) against 2.0% (0.9–3.0) for the merger alone, and the consumer loss falls from about NOK 3.0 to 2.8 billion a year. The figures are model estimates.',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Coop vokste fra 22,9 % i 2013 til 29,4 % i 2016 og 29,2 % i 2024, og NorgesGruppen fra 39 % til 42,3 % og 43,5 % [K1, K4, K5]. HHI i kjedeleddet var dermed om lag 3 260 i 2016 og 3 330 i 2024, over nivået Kindex regnet for den meldte fusjonen. Tilsynets kartlegginger viser at NorgesGruppen fortsatt får lavere innkjøpspriser enn Coop og Rema, med forskjeller som var «ikkje uvesentlege» i 2025 [K7]. Brekke (NHH) peker på ICA-salget som et av to strukturelle veivalg som avgjorde konkurransen [K6]. Ingen ex post-studie av prisene etter fusjonen er funnet. Prediksjonen om varig høyere konsentrasjon traff; prediksjonen om prisøkning (2–5 %) kan ikke prøves.',
      'Coop grew from 22.9% in 2013 to 29.4% in 2016 and 29.2% in 2024, and NorgesGruppen from 39% to 42.3% and 43.5% [K1, K4, K5]. The retail HHI was thus about 3,260 in 2016 and 3,330 in 2024, above the level Kindex computed for the notified merger. The authority’s surveys show that NorgesGruppen still gets lower purchase prices than Coop and Rema, with differences that were “not insignificant” in 2025 [K7]. Brekke (NHH) points to the ICA sale as one of two structural turning points that settled competition [K6]. No ex post price study of the merger has been found. The prediction of lasting higher concentration was borne out; the prediction of price increases (2–5%) cannot be tested.',
    ),
    katalogkjede: 'dagligvare',
    kilder: [ref(K.K4), ref(K.K5), ref(K.K6), ref(K.K7)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Strukturen etter fusjonen har holdt seg og blitt mer konsentrert [K4, K5], men det finnes ingen ex post-studie av prisene, og de lokale tiltakenes virkning er ikke evaluert. Grunnlaget er for tynt til å si om konkurransen svekket seg eller holdt.',
      'The post-merger structure has persisted and become more concentrated [K4, K5], but there is no ex post price study, and the effect of the local remedies has not been evaluated. The evidence is too thin to say whether competition weakened or held.',
    ),
    hvorforUavklart: to(
      'Konsentrasjonen har økt siden fusjonen [K4, K5], men det finnes ingen ex post-studie av prisene, og salget av 93 butikker til NorgesGruppen og Bunnpris er ikke evaluert [K1]. Struktur alene sier ikke om prisene ble høyere enn de ellers ville vært.',
      'Concentration has risen since the merger [K4, K5], but there is no ex post price study, and the sale of 93 stores to NorgesGruppen and Bunnpris has not been evaluated [K1]. Structure alone does not say whether prices ended up higher than they otherwise would have been.',
    ),
    avgjorende: {
      svekket: to(
        'en prisstudie viste at prisene steg mer etter 2015 i lokalmarkedene der Coop og ICA overlappet enn ellers i landet, eller at butikkene som ble solgt til NorgesGruppen og Bunnpris, ikke holdt konkurransen oppe der [K1]',
        'a price study showed that prices rose more after 2015 in the local markets where Coop and ICA overlapped than elsewhere in the country, or that the stores sold to NorgesGruppen and Bunnpris did not keep competition up there [K1]',
      ),
      holdt: to(
        'prisene i lokalmarkedene der Coop og ICA overlappet, fulgte resten av landet etter 2015, og Coop brukte det større volumet til å snevre inn forskjellen i innkjøpspriser mot NorgesGruppen [K1, K7]',
        'prices in the local markets where Coop and ICA overlapped tracked the rest of the country after 2015, and Coop used the larger volume to narrow the gap in purchase prices to NorgesGruppen [K1, K7]',
      ),
    },
  },
  kindex: { beslutning: 'bor_undersokes', 
    prediksjon: to(
      'ΔHHI 476 til 3 205 på kjedeleddet (tilsynet: fra 2 731 [K1]), utenfor EUs trygge havner og over USAs presumpsjon. Simulering (logit, ε 2–4, S₀ 2–30 %): snittpris +2,0 % (0,9–3,0), Coop og ICA +4,9 % (2,4–6,7), tap om lag 3,0 mrd. kr per år (1,3–4,4) i et marked på 153,5 mrd. kr [K2]. Kompenserende kostnadsreduksjon 6,5 %. K faller fra 1,47 til 1,26 nats (effektive veier 4,3 → 3,5). Snittprisen under 5 % gir «bør undersøkes».',
      'ΔHHI 476 to 3,205 at the retail stage (the authority: from 2,731 [K1]), outside the EU safe harbours and above the US presumption. Simulation (logit, ε 2–4, S₀ 2–30%): average price +2.0% (0.9–3.0), Coop and ICA +4.9% (2.4–6.7), loss about NOK 3.0bn a year (1.3–4.4) in a NOK 153.5bn market [K2]. Compensating cost reduction 6.5%. K falls from 1.47 to 1.26 nats (effective paths 4.3 → 3.5). An average price below 5% gives “should be investigated”.',
    ),
    motMyndigheten: to(
      'Enig i at saken krevde nærmere undersøkelse, men uenig i at tiltaket løste det nasjonale problemet. Tilsynet fant også nasjonal skade, men mente at salget av 93 butikker i de 90 lokale markedene avbøtet den [K1]. Salget flytter om lag 1,7 prosentpoeng [K8]; i vedtaksscenariet blir HHI-økningen 443 i stedet for 476, 7 % mindre, og nesten hele økningen står igjen. Partenes simulerte prisøkning (4,9 %) ligger like under grensen for grunnlag for inngrep.',
      'Agrees that the case called for closer investigation, but not that the remedy solved the national problem. The authority also found national harm, but held that selling 93 stores in the 90 local markets remedied it [K1]. The sale moves about 1.7 percentage points [K8]; in the decision scenario the HHI increase is 443 instead of 476, 7% smaller, and almost all of the increase remains. The parties’ simulated price increase (4.9%) is just below the threshold for grounds for intervention.',
    ),
   },
  kilder: K.alle,
  antakelser: kjede.antakelser,
  antakelserEn: kjede.antakelserEn,
  datakvalitet: to(
    'Kjedeandelene er tilsynets egne (avsn. 152) [K1]. Grossistandelene er avledet fra silostrukturen og merket som anslått [K3]; Bunnpris kjøpte gjennom Rema 1000 fra januar 2012 [K2]. Markedsstørrelsen er Nielsens tall for 2013 [K2]. Salget av 93 butikker er lagt inn som andeler etter butikkantall, ikke omsetning [K8].',
    'The chain shares are the authority’s own (para. 152) [K1]. The wholesale shares are derived from the silo structure and marked as estimates [K3]; Bunnpris bought through Rema 1000 from January 2012 [K2]. Market size is Nielsen’s figure for 2013 [K2]. The sale of 93 stores is entered as shares by store count, not revenue [K8].',
  ),
};
