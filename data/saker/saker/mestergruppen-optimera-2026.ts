import type { Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

// Verserende sak: Kindex-beslutningen er låst 22. desember 2026, før Konkurransetilsynet har fått
// melding. Kildene er slått opp og kontrollert samme dag.
const K = kilder({
  K1: { tekst: 'Mestergruppen (NTB), «Mestergruppen inngår avtale om å kjøpe Optimera fra Saint-Gobain», pressemelding', tekstEn: 'Mestergruppen (NTB), “Mestergruppen inngår avtale om å kjøpe Optimera fra Saint-Gobain”, press release', url: 'https://kommunikasjon.ntb.no/pressemelding/19171812/mestergruppen-inngar-avtale-om-a-kjope-optimera-fra-saint-gobain?lang=no', dato: '2026-12-10' },
  K2: { tekst: 'Norsk Byggebransje, «Mestergruppen vil kjøpe Optimera»', tekstEn: 'Norsk Byggebransje, “Mestergruppen vil kjøpe Optimera”', url: 'https://norskbyggebransje.no/nyheter/mestergruppen-vil-kjope-optimera', dato: '2026-12-10' },
  K3: { tekst: 'Byggmesteren, «Frykter enda dyrere byggevarer»', tekstEn: 'Byggmesteren, “Frykter enda dyrere byggevarer”', url: 'https://byggmesteren.as/2026/12/14/frykter-enda-dyrere-byggevarer/', dato: '2026-12-14' },
  K4: { tekst: 'bygg.no (leder), «Ordrebøkene fylles opp hos Konkurransetilsynet»', tekstEn: 'bygg.no (editorial), “Ordrebøkene fylles opp hos Konkurransetilsynet”', url: 'https://www.bygg.no/byggnomeninger-meninger/ordrebokene-fylles-opp-hos-konkurransetilsynet/2982821', dato: '2026-12-16' },
  K5: { tekst: 'bygg.no, «Konkurransetilsynet vil vurdere Optimera-oppkjøp grundig»', tekstEn: 'bygg.no, “Konkurransetilsynet vil vurdere Optimera-oppkjøp grundig”', url: 'https://www.bygg.no/byggevarer-eierskifte-oppkjop/konkurransetilsynet-vil-vurdere-optimera-oppkjop-grundig/2982104', dato: '2026-12-11' },
  K6: { tekst: 'bygg.no, «Optimera omsatte for over 15 milliarder» (Virkes årsstatistikk for byggevarehandelen 2022)', tekstEn: 'bygg.no, “Optimera omsatte for over 15 milliarder” (Virke’s annual statistics for building-supplies retail 2022)', url: 'https://www.bygg.no/byggevare/optimera-omsatte-for-over-15-milliarder-topper-virkes-arsstatistikk/1145655', dato: '2023-03-14' },
  K7: { tekst: 'Melding av foretakssammenslutning 2022/0197: Byggmakker CF AS – Seljord Elektriske AS (offentlig versjon)', tekstEn: 'Merger notification 2022/0197: Byggmakker CF AS – Seljord Elektriske AS (public version)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2022/04/2022_0197-1-OFF-Byggmakker-CF-AS-Seljord-Elektriske-AS.pdf', dato: '2022-04-07' },
  K8: { tekst: 'Melding av foretakssammenslutning 2021/0118: Løvenskiold Handel AS – Ivar O. Haugen AS (offentlig versjon)', tekstEn: 'Merger notification 2021/0118: Løvenskiold Handel AS – Ivar O. Haugen AS (public version)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2021/02/2021_0118-1-OFF-Lovenskiold-Handel-AS-Ivar-O.-Haugen-AS.pdf', dato: '2021-02-16' },
  K9: { tekst: 'Melding av foretakssammenslutning 2023/0238: Optimera AS – Bygg-Gros AS m.fl. (offentlig versjon)', tekstEn: 'Merger notification 2023/0238: Optimera AS – Bygg-Gros AS and others (public version)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2023/06/2023_0238-1-OFF-Optimera-AS-Bygg-Gros-AS.-m-fl.pdf', dato: '2023-05-31' },
  K10: { tekst: 'Melding av foretakssammenslutning 2025/0188: Mestergruppen Byggevare AS – Byggvell AS, Tretec Byggesystemer AS m.fl. (offentlig versjon)', tekstEn: 'Merger notification 2025/0188: Mestergruppen Byggevare AS – Byggvell AS, Tretec Byggesystemer AS and others (public version)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/04/2025_0188-1-OFF-Mestergruppen-Byggevare-AS-Byggvell-AS-Tretec-Byggesystemer-AS-Ing-Pro-AS-Trefiberisolering-Sor-AS.pdf', dato: '2025-04-02' },
  K11: { tekst: 'Konkurransetilsynet, vedtak V2001-52 Byggtorget AS', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2001-52 Byggtorget AS', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2001-52.pdf', dato: '2001-05-28' },
  K12: { tekst: 'Mestergruppen (NTB), «Økt boligsalg i 2025, men rammevilkår bremser boligbyggingen», pressemelding', tekstEn: 'Mestergruppen (NTB), “Økt boligsalg i 2025, men rammevilkår bremser boligbyggingen”, press release', url: 'https://kommunikasjon.ntb.no/pressemelding/18780151/okt-boligsalg-i-2025-men-rammevilkar-bremser-boligbyggingen?publisherId=17847948&lang=no', dato: '2026-01-22' },
  K13: { tekst: 'Mestergruppen, «Bolig og eiendom» (nettside)', tekstEn: 'Mestergruppen, “Bolig og eiendom” (web page)', url: 'https://mestergruppen.no/bolig-og-eiendom/', dato: '2026-12-22' },
  K14: { tekst: 'SSB, statistikkbanken tabell 05940 Boligbygg: igangsettingstillatelser for boliger etter bygningstype, hele landet 2025', tekstEn: 'Statistics Norway (SSB), StatBank table 05940 Housing construction: building permits for dwellings by building type, Norway 2025', url: 'https://www.ssb.no/statbank/table/05940/', dato: '2026' },
  K15: { tekst: 'Virke (NTB), «Moderat verdivekst i byggevarehandelen i 2025», pressemelding', tekstEn: 'Virke (Federation of Norwegian Enterprise, NTB), “Moderat verdivekst i byggevarehandelen i 2025”, press release', url: 'https://kommunikasjon.ntb.no/pressemelding/18824805/moderat-verdivekst-i-byggevarehandelen-i-2025?publisherId=13569120&lang=no', dato: '2026-03-05' },
  K16: { tekst: 'Coop Norge (NTB), «Obs BYGG er vekstvinneren i norsk byggevarehandel», pressemelding', tekstEn: 'Coop Norge (NTB), “Obs BYGG er vekstvinneren i norsk byggevarehandel”, press release', url: 'https://kommunikasjon.ntb.no/pressemelding/18825093/obs-bygg-er-vekstvinneren-i-norsk-byggevarehandel?lang=no', dato: '2026-03-05' },
  K17: { tekst: 'Optimera (NTB), «Bolyhus og Optimera inngår langsiktig samarbeid», pressemelding', tekstEn: 'Optimera (NTB), “Bolyhus og Optimera inngår langsiktig samarbeid”, press release', url: 'https://kommunikasjon.ntb.no/pressemelding/19106205/bolyhus-og-optimera-inngar-langsiktig-samarbeid?publisherId=17848659', dato: '2026-10-16' },
});

const andel2022 = (navn: string, mrd: string, prosent: string) =>
  ref(K.K6, to(`Virke, byggevarehandelen 2022: ${navn} ${mrd} mrd. kr, ${prosent} av 62,4 mrd. kr`, `Virke, building-supplies retail 2022: ${navn} NOK ${mrd.replace(',', '.')} bn, ${prosent.replace(',', '.').replace(' %', '%')} of NOK 62.4 bn`));

// Mestergruppens boligkjeder satte i gang 2 200 boliger i 2025 [K13]; SSB har 8 236
// igangsettingstillatelser for småhus (bygningstype 111–136) samme år [K14].
const MG_BOLIG = Math.round((2200 / 8236) * 1000) / 1000;

export const sak: Sak = {
  id: 'mestergruppen-optimera-2026',
  tittel: to('Mestergruppen / Optimera', 'Mestergruppen / Optimera'),
  myndighet: 'konkurransetilsynet',
  aar: 2026,
  dato: '2026-12-22',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'under_behandling',
  marked: to(
    'Ikke avgrenset ennå. I Byggtorget-saken avgrenset tilsynet markedet til byggevarer solgt til sluttbrukere, private og profesjonelle samlet, og det geografiske markedet til Norge, fordi kjedene konkurrerer nasjonalt [K11]. Senere meldinger fra partene beskriver også en lokal dimensjon, uten skille mellom proff og privat [K8, K9].',
    'Not yet defined. In the Byggtorget case the authority defined the market as building supplies sold to end users, private and professional together, and the geographic market as Norway, because the chains compete nationally [K11]. Later notifications from the parties also describe a local dimension, without splitting professional and consumer customers [K8, K9].',
  ),
  sammendrag: to(
    'Mestergruppen (XL-BYGG, Byggtorget, Byggeriet) inngikk 10. desember 2026 avtale om å kjøpe Optimera (Montér, Optimera Proff) fra Saint-Gobain, med 186 utsalg og om lag 1,5 mrd. euro i omsetning i Norge, Sverige, Estland og Latvia [K1]. I Norge følger også logistikk og produksjon av byggelementer med [K2]. Partene hadde til sammen 44,3 % av byggevarehandelen i Norge i 2025 [K4]. Mestergruppen er også Norges største boligbygger, med Mesterhus, Systemhus, Nordbohus, BoligPartner og Blink Hus [K13]. Kjøpet skal gjennomføres i løpet av 2027 og krever godkjenning [K1]. Tilsynet hadde ikke fått melding 11. desember, men sa at det vil gjøre en grundig vurdering [K5].',
    'On 10 December 2026 Mestergruppen (XL-BYGG, Byggtorget, Byggeriet) agreed to buy Optimera (Montér, Optimera Proff) from Saint-Gobain, with 186 outlets and about EUR 1.5 bn in revenue in Norway, Sweden, Estonia and Latvia [K1]. In Norway, logistics and production of building elements are included [K2]. Together the parties had 44.3% of Norwegian building-supplies retail in 2025 [K4]. Mestergruppen is also Norway’s largest housebuilder, with Mesterhus, Systemhus, Nordbohus, BoligPartner and Blink Hus [K13]. The deal is to close during 2027 and needs approval [K1]. The authority had not been notified on 11 December, but said it will make a thorough assessment [K5].',
  ),
  vurdering: to(
    'Saken er ikke avgjort. Konkurransetilsynet har ikke vurdert den ennå [K5]. Det er to mulige skadeteorier. Den horisontale: de to største kjedene slås sammen, med 24,7 % og 22,5 % av byggevarehandelen i 2022 [K6], foran Byggmakker (13,1 %) og Coop (12,0 %) [K6]. Byggmakker eies av Kesko [K7]. Om lag 80 % av Optimeras salg går til proffkunder [K3], og proffkundene stod for 61 % av omsetningen i bransjen i 2019 [K8]. Den vertikale: Mestergruppen eier boligkjeder som satte i gang 2 200 boliger i 2025 [K13], og fabrikker for takstoler og elementer [K10, K13]. Uavhengige boligbyggere og byggmestere konkurrerer med Mestergruppens huskjeder og kjøper byggevarer hos partene. Optimera inngikk i oktober 2026 en langsiktig innkjøpsavtale med Bolyhus, en ny kjede for etablerte boligbyggere og byggmestere [K17]. Etter kjøpet ville den største leverandøren som ikke eier en konkurrent til dem, bli en del av Mestergruppen.',
    'The case has not been decided. Konkurransetilsynet has not assessed it yet [K5]. There are two possible theories of harm. The horizontal one: the two largest chains merge, with 24.7% and 22.5% of building-supplies retail in 2022 [K6], ahead of Byggmakker (13.1%) and Coop (12.0%) [K6]. Byggmakker is owned by Kesko [K7]. About 80% of Optimera’s sales go to professional customers [K3], and professionals accounted for 61% of the industry’s turnover in 2019 [K8]. The vertical one: Mestergruppen owns housebuilding chains that started 2,200 homes in 2025 [K13], and plants for trusses and elements [K10, K13]. Independent housebuilders and builders compete with Mestergruppen’s house chains and buy building supplies from the parties. In October 2026 Optimera signed a long-term purchasing agreement with Bolyhus, a new chain for established housebuilders and builders [K17]. After the deal, the largest supplier that does not own a competitor of theirs would become part of Mestergruppen.',
  ),
  myndighetensTall: [
    { navn: to('Partenes samlede andel av byggevarehandelen i Norge 2025 (Virke)', 'The parties’ combined share of Norwegian building-supplies retail 2025 (Virke)'), verdi: '44,3 %', verdiEn: '44.3%', kilde: ref(K.K4) },
    { navn: to('Myndighetens tall', 'The authority’s figures'), verdi: 'ingen ennå: saken er ikke meldt', verdiEn: 'none yet: the case has not been notified', kilde: ref(K.K5) },
  ],
  kjede: {
    id: 'byggevarer-bolig',
    navn: 'Byggevarehandel og boligbygging (småhus), Norge 2022/2025',
    navnEn: 'Building-supplies retail and housebuilding (small houses), Norway 2022/2025',
    aar: 2022,
    ledd: [
      {
        id: 'handel',
        navn: 'Byggevarehandel',
        navnEn: 'Building-supplies retail',
        marked: 'Byggevarer solgt til private og proffkunder gjennom kjedene, Norge, omsetning 2022',
        markedEn: 'Building supplies sold to consumers and professionals through the chains, Norway, turnover 2022',
        aktorer: [
          { id: 'optimera', navn: 'Optimera (Montér, Optimera Proff)', andel: 0.247, konsern: 'Optimera', kilde: andel2022('Optimera', '15,4', '24,7 %') },
          { id: 'mestergruppen', navn: 'Mestergruppen (XL-BYGG, Byggtorget, Byggeriet)', andel: 0.225, konsern: 'Mestergruppen', kilde: andel2022('Mestergruppen', '14,0', '22,5 %') },
          { id: 'byggmakker', navn: 'Byggmakker (Kesko)', andel: 0.131, kilde: andel2022('Byggmakker', '8,2', '13,1 %') },
          { id: 'coop', navn: 'Coop (Obs Bygg)', andel: 0.12, kilde: andel2022('Coop', '7,5', '12,0 %') },
          { id: 'maxbo', navn: 'Løvenskiold Handel (Maxbo)', andel: 0.085, kilde: andel2022('Løvenskiold Handel', '5,3', '8,5 %') },
          { id: 'byggern', navn: 'E.A. Smith (Bygger’n)', andel: 0.065, kilde: andel2022('E.A. Smith', '4,1', '6,5 %') },
        ],
        malegrunnlag: 'omsetning',
        dekningsgrad: 0.873,
        restantakelse: 'atomistisk',
        antallTak: 100,
        storsteObservert: true,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        markedsstorrelseMnok: 62400,
        kilde: ref(K.K6),
      },
      {
        id: 'bolig',
        navn: 'Boligbygging, småhus',
        navnEn: 'Housebuilding, small houses',
        marked: 'Igangsatte småhus (eneboliger, tomannsboliger, rekkehus og lignende), Norge 2025',
        markedEn: 'Small houses started (detached, semi-detached, terraced and similar), Norway 2025',
        aktorer: [
          {
            id: 'mestergruppen-bolig',
            navn: 'Mestergruppens boligkjeder (Mesterhus, Systemhus, Nordbohus, BoligPartner, Blink Hus)',
            navnEn: 'Mestergruppen’s housebuilding chains (Mesterhus, Systemhus, Nordbohus, BoligPartner, Blink Hus)',
            andel: MG_BOLIG,
            konsern: 'Mestergruppen',
            anslatt: true,
            kilde: ref(
              K.K13,
              to(
                'Anslag: 2 200 igangsatte boliger i 2025 delt på 8 236 igangsettingstillatelser for småhus (SSB 05940, bygningstype 111–136 [K14]). Øvre anslag: noen av boligene kan være leiligheter. Mesterhus alene hadde 8,7 % av småhusmarkedet [K12].',
                'Estimate: 2,200 homes started in 2025 divided by 8,236 building permits for small houses (SSB 05940, building types 111–136 [K14]). Upper estimate: some of the homes may be flats. Mesterhus alone had 8.7% of the small-house market [K12].',
              ),
            ),
          },
        ],
        malegrunnlag: 'volum',
        restantakelse: 'atomistisk',
        antallTak: 1000,
        konkurranseform: 'ukjent',
        kilde: ref(K.K14),
      },
    ],
    kilder: [ref(K.K12), ref(K.K15), ref(K.K16)],
    leddpar: [
      {
        t: 0,
        tilgang: [
          {
            fra: 'mestergruppen',
            til: 'mestergruppen-bolig',
            verdi: 1,
            type: 'eierbinding',
            kilde: ref(K.K13, to('Samme konsern. Ingen kilde sier at boligkjedene bare kjøper i egne butikker, så lenkene til andre kjeder står åpne.', 'Same group. No source says the housebuilding chains buy only in their own stores, so the links to other chains are left open.')),
          },
        ],
        tilgangUkjent: true,
      },
    ],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Avtalt transaksjon', 'Agreed transaction'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'handel', aktorer: ['mestergruppen', 'optimera'], ny: 'mestergruppen' }],
      beskrivelse: to(
        'Mestergruppen kjøper Optimera [K1]. Mestergruppens boligkjeder blir værende i konsernet, uten lukking.',
        'Mestergruppen buys Optimera [K1]. Mestergruppen’s housebuilding chains stay in the group, without foreclosure.',
      ),
    },
    {
      id: 'lukking',
      navn: to('Trusselen: egne boligkjeder kjøper bare internt', 'The threat: own housebuilders buy only in-house'),
      steg: [
        { type: 'horisontal_fusjon', ledd: 'handel', aktorer: ['mestergruppen', 'optimera'], ny: 'mestergruppen' },
        { type: 'vertikal_integrasjon', t: 0, oppstrom: 'mestergruppen', nedstrom: 'mestergruppen-bolig', konsern: 'Mestergruppen', lukking: 'innkjop' },
      ],
      beskrivelse: to(
        'Som den avtalte transaksjonen, men Mestergruppens boligkjeder kjøper bare i konsernets butikker. Scenariet viser hvor mye av handelen som da låses inne. Det er ikke en påstand om at det vil skje.',
        'As the agreed transaction, but Mestergruppen’s housebuilding chains buy only in the group’s stores. The scenario shows how much of the trade is then locked in. It is not a claim that this will happen.',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Saken er ikke avgjort. Kindex-beslutningen under er låst 22. desember 2026, før tilsynet har fått melding [K5]. Når vedtaket kommer, føres det inn her, og dommene i ettertid felles etter samme regel som for de andre sakene.',
      'The case has not been decided. The Kindex decision below was locked on 22 December 2026, before the authority was notified [K5]. When the decision comes, it will be entered here, and the verdicts in hindsight will follow the same rule as for the other cases.',
    ),
    utvikling: 'uavklart',
    begrunnelse: to(
      'Avtalen ble inngått 10. desember 2026 og skal gjennomføres i løpet av 2027 [K1]. Det finnes ennå verken vedtak eller observasjoner etter kjøpet.',
      'The agreement was signed on 10 December 2026 and is to close during 2027 [K1]. There is as yet neither a decision nor any observation after the deal.',
    ),
    hvorforUavklart: to(
      'Saken er ikke meldt og ikke avgjort [K1, K5]. Ingen virkning kan observeres før kjøpet eventuelt er gjennomført.',
      'The case has not been notified or decided [K1, K5]. No effect can be observed before the deal is completed, if it is.',
    ),
    avgjorende: {
      svekket: to(
        'byggevareprisene til proffkunder steg mer enn byggekostnadene ellers etter kjøpet, eller uavhengige boligbyggere som Bolyhus-kjeden [K17] mistet innkjøpsavtaler eller fikk dårligere vilkår enn Mestergruppens egne huskjeder',
        'building-supply prices to professional customers rose more than other construction costs after the deal, or independent housebuilders such as the Bolyhus chain [K17] lost purchasing agreements or got worse terms than Mestergruppen’s own house chains',
      ),
      holdt: to(
        'byggevareprisene til proffkunder fulgte byggekostnadene ellers, og uavhengige boligbyggere beholdt innkjøpsavtaler på vilkår som før [K17]',
        'building-supply prices to professional customers tracked other construction costs, and independent housebuilders kept their purchasing agreements on unchanged terms [K17]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'Med Virkes andeler for 2022 (Optimera 24,7 %, Mestergruppen 22,5 % [K6]) gir kjøpet ΔHHI 1 111 til 2 658 i byggevarehandelen, utenfor de trygge havnene i alle terskelsettene og over presumpsjonsgrensen i USA. Simulering med logit: snittpris +4,9 % (2,2–6,9), partene +9,9 % (4,6–13,9), tap 4,5 % av omsetningen, om lag 2,8 mrd. kr i året (1,3–4,0); kompenserende kostnadsreduksjon 16,1 %. Det sentrale anslaget ligger like under grensen på 5 %, så regelen gir «bør undersøkes», ikke grunnlag for inngrep. Med andelene for 2025 (44,3 % samlet [K4]) ville anslaget vært noe lavere. Vertikalt: K faller med 0,33, og andelen av handelen som går internt i Mestergruppen, dobles (6 % → 13 %). Kjøper boligkjedene bare internt, faller K med 0,50 og internandelen blir 21 %. Ingen lenker blir døde, fordi de andre kjedene fortsatt kan selge til uavhengige boligbyggere.',
      'With Virke’s shares for 2022 (Optimera 24.7%, Mestergruppen 22.5% [K6]) the deal gives ΔHHI 1,111 to 2,658 in building-supplies retail, outside the safe harbours of every threshold set and above the US presumption. Logit simulation: average price +4.9% (2.2–6.9), parties +9.9% (4.6–13.9), loss 4.5% of turnover, about NOK 2.8 bn a year (1.3–4.0); compensating cost reduction 16.1%. The central estimate is just below the 5% limit, so the rule gives “should be investigated”, not grounds for intervention. With the 2025 shares (44.3% combined [K4]) the estimate would be somewhat lower. Vertically: K falls by 0.33, and the share of trade that stays inside Mestergruppen doubles (6% → 13%). If the housebuilding chains buy only in-house, K falls by 0.50 and the internal share becomes 21%. No links die, because the other chains can still sell to independent housebuilders.',
    ),
    motMyndigheten: to(
      'Tilsynet har ikke vurdert saken ennå [K5]. Kindex-beslutningen er låst før vedtaket, og sammenligningen gjøres når vedtaket kommer.',
      'The authority has not assessed the case yet [K5]. The Kindex decision is locked before the decision, and the comparison will be made when the decision comes.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Andelene i byggevarehandelen er fra 2022, det siste året der alle kjedene er offentlige [K6]. Partenes samlede andel var 47,2 % i 2022 og 44,3 % i 2025 [K4]. Totalen for kjedene var 57,4 mrd. kr i 2025 [K15], og Coop hadde 14,9 % [K16].',
      'The shares in building-supplies retail are from 2022, the latest year in which all the chains are public [K6]. The parties’ combined share was 47.2% in 2022 and 44.3% in 2025 [K4]. The chains’ total was NOK 57.4 bn in 2025 [K15], and Coop had 14.9% [K16].',
    ),
    to(
      'Ett nasjonalt marked for byggevarer, proff og privat samlet, som i Byggtorget-saken [K11]. Lokale markeder kan være mer konsentrerte. Uobservert rest (12,7 %: Gausdal Landhandleri, Byggmax, Jernia og andre) er atomistisk.',
      'One national market for building supplies, professional and consumer together, as in the Byggtorget case [K11]. Local markets may be more concentrated. The unobserved residual (12.7%: Gausdal Landhandleri, Byggmax, Jernia and others) is atomistic.',
    ),
    to(
      'Mestergruppens andel av småhusbyggingen er et øvre anslag fra konsernets egne tall og SSB [K13, K14]. De andre boligbyggerne, også Optimeras Florvaag Bolig [K9], er uobservert rest. Kjeden blander omsetning 2022 og volum 2025.',
      'Mestergruppen’s share of small-house building is an upper estimate from the group’s own figures and SSB [K13, K14]. The other housebuilders, including Optimera’s Florvaag Bolig [K9], are the unobserved residual. The chain mixes turnover 2022 and volume 2025.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %, som de andre sakene. Hvem som kjøper hos hvem, er ikke kjent utover konsernbindingen. Taket på antall aktører (100 i handelen, 1 000 boligbyggere) er et grovt anslag og brukes bare til entropigrensene.',
      'Logit with ε 2–4 and outside share 2–30%, as in the other cases. Who buys from whom is not known beyond the group tie. The cap on the number of firms (100 in retail, 1,000 housebuilders) is a rough estimate used only for the entropy bounds.',
    ),
  ]),
  datakvalitet: to(
    'Middels. Andelene i handelen er Virkes tall for alle kjedene [K6], men fra 2022, og myndigheten har ikke gitt egne tall. Andelen i boligbyggingen er et grovt anslag [K13, K14]. Skillet mellom proff og privat og de lokale markedene er ikke modellert.',
    'Medium. The retail shares are Virke’s figures for all the chains [K6], but from 2022, and the authority has given no figures of its own. The share in housebuilding is a rough estimate [K13, K14]. The split between professional and consumer customers and the local markets are not modelled.',
  ),
};
