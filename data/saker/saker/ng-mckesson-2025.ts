import type { Kilde, Sak } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, avgjørelse A2025-2 Norgesgruppen ASA – McKesson Norway AS, underretning om at saken henlegges, 17. desember 2025', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision A2025-2 Norgesgruppen ASA – McKesson Norway AS, notice that the case is closed, 17 December 2025', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/12/2025_0484_87_A2025-2-Norgesgruppen-McKesson.pdf', dato: '2025-12-17' },
  K2: { tekst: 'Konkurransetilsynet, «Norgesgruppen’s acquisition of Vitusapotek requires closer assessment», nyhet', tekstEn: 'Konkurransetilsynet, “Norgesgruppen’s acquisition of Vitusapotek requires closer assessment”, news item', url: 'https://konkurransetilsynet.no/norgesgruppens-acquisition-of-vitusapotek-requires-closer-assessment/?lang=en', dato: '2025-10-15' },
  K3: { tekst: 'Konkurransetilsynet, «Norgesgruppen allowed to acquire Vitusapotek», nyhet', tekstEn: 'Konkurransetilsynet, “Norgesgruppen allowed to acquire Vitusapotek”, news item', url: 'https://konkurransetilsynet.no/norgesgruppens-acquisition-of-vitusapotek/?lang=en', dato: '2025-12-15' },
  K4: { tekst: 'Melding av foretakssammenslutning: NorgesGruppen ASAs erverv av enekontroll over McKesson Norway Holding AS (offentlig versjon), 31. august 2025', tekstEn: 'Melding av foretakssammenslutning: NorgesGruppen ASAs erverv av enekontroll over McKesson Norway Holding AS (public version), 31 August 2025', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/09/OFF-2025_0484-1-NG-NMD.pdf', dato: '2025-08-31' },
  K5: { tekst: 'Direktoratet for medisinske produkter (DMP), «Evaluering av apotekavansen – med tilleggsoppdrag 2024», 1. desember 2024', tekstEn: 'Direktoratet for medisinske produkter (DMP, Norwegian Medical Products Agency), “Evaluering av apotekavansen – med tilleggsoppdrag 2024”, 1 December 2024', url: 'https://www.dmp.no/contentassets/1258bc813b784fd3b952c74964e33754/evaluering-av-apotekavansen-2024.pdf', dato: '2024-12-01' },
  K6: { tekst: 'Konkurransetilsynet, «Konkurransetilsynets dagligvarerapport 2024»', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), “Konkurransetilsynets dagligvarerapport 2024” (grocery report)', url: 'https://konkurransetilsynet.no/wp-content/uploads/2025/04/Konkurransetilsynets-Dagligvarerapport-2024-25.pdf', dato: '2025-04' },
  K7: { tekst: 'Innst. 318 S (2024–2025) fra næringskomiteen, med vedlagt brev fra næringsministeren 30. april 2025 (markedsandeler fra Konkurransetilsynets dagligvarerapport 2024)', tekstEn: 'Innst. 318 S (2024–2025) from the Standing Committee on Business and Industry, with an attached letter from the Minister of Trade and Industry of 30 April 2025 (market shares from Konkurransetilsynet’s grocery report 2024)', url: 'https://www.stortinget.no/globalassets/pdf/innstillinger/stortinget/2024-2025/inns-202425-318s.pdf', dato: '2025-05-15' },
  K8: { tekst: 'NorgesGruppen ASA, halvårsrapport 2026 (note 6 om kjøpet av Norsk Medisinaldepot)', tekstEn: 'NorgesGruppen ASA, half-year report 2026 (note 6 on the acquisition of Norsk Medisinaldepot)', url: 'https://www.norgesgruppen.no/globalassets/finansiell-informasjon/rapporter/2026/halvarsrapport_ngasa_2026..pdf', dato: '2026' },
});

// Leddet er salg av reseptfrie legemidler (LUA-varer) i apotek og dagligvare, målt i DDD.
// Kanalfordelingen er DMPs figur 6 (2023): apotek/institusjon 59,8 %, dagligvare 40,2 % [K5].
const APOTEK = 0.598;
const DAGLIGVARE = 0.402;
const APOTEK_I_ALT = 1051;
const apotek = (navn: string, antall: number, kilde: Kilde) =>
  ref(
    kilde,
    to(
      `Anslag: apotekkanalens andel av LUA-salget i DDD 2023 (59,8 %, DMP figur 6) × ${navn}s andel av de ${APOTEK_I_ALT} apotekene per juli 2024 (${antall} apotek). Antar at LUA-salget i apotek fordeler seg som antall apotek.`,
      `Estimate: the pharmacy channel’s share of LUA sales in DDD 2023 (59.8%, DMP figure 6) × ${navn}’s share of the ${APOTEK_I_ALT.toLocaleString('en-GB')} pharmacies as of July 2024 (${antall} pharmacies). Assumes that LUA sales in pharmacies are distributed like the number of pharmacies.`,
    ),
  );
const dagligvare = (navn: string, andel: string, kilde: Kilde) =>
  ref(
    kilde,
    to(
      `Anslag: dagligvarekanalens andel av LUA-salget i DDD 2023 (40,2 %, DMP figur 6 [K5]) × ${navn}s andel av dagligvareomsetningen 2024 (${andel}). Antar at LUA-salget i dagligvare fordeler seg som omsetningen.`,
      `Estimate: the grocery channel’s share of LUA sales in DDD 2023 (40.2%, DMP figure 6 [K5]) × ${navn}’s share of grocery sales 2024 (${andel.replace(',', '.').replace(' %', '%')}). Assumes that LUA sales in grocery stores are distributed like sales.`,
    ),
  );
const r = (x: number) => Math.round(x * 1000) / 1000;

export const sak: Sak = {
  id: 'ng-mckesson-2025',
  tittel: to('NorgesGruppen / McKesson Norway (Vitusapotek)', 'NorgesGruppen / McKesson Norway (Vitusapotek)'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'A2025-2',
  aar: 2025,
  dato: '2025-12-15',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent',
  marked: to(
    'Tilsynet avgrenset ikke markedene endelig. Det la foreløpig til grunn et dagligvaremarked og et apotekmarked, begge med nasjonal og lokal dimensjon, mulige segmenter eller markeder for salg av reseptfrie legemidler (LUA-varer) og handelsvarer på tvers av apotek og dagligvarebutikker, og ett eller flere markeder for utleie av næringseiendom til detaljhandel [K1].',
    'The authority did not define the markets definitively. It provisionally assumed a grocery market and a pharmacy market, both with a national and a local dimension, possible segments or markets for the sale of over-the-counter medicines (LUA products) and health and beauty products across pharmacies and grocery stores, and one or more markets for leasing commercial property to retailers [K1].',
  ),
  sammendrag: to(
    'NorgesGruppen, Norges største dagligvarekonsern med Kiwi, Meny, Spar og Joker og grossisten ASKO, kjøpte McKesson Norway, som eier Norsk Medisinaldepot (NMD): grossist til apotek og eier av apotekkjedene Vitusapotek og Ditt Apotek [K1]. NMD hadde apotek på 386 steder, medregnet franchise- og kjedetilknyttede apotek [K4]. Tilsynet varslet 15. oktober 2025 at inngrep kunne bli aktuelt [K1, K2], men henla saken 15. desember 2025 uten vilkår [K1, K3]. NorgesGruppen overtok NMD 30. januar 2026 [K8].',
    'NorgesGruppen, Norway’s largest grocery group with Kiwi, Meny, Spar and Joker and the wholesaler ASKO, acquired McKesson Norway, which owns Norsk Medisinaldepot (NMD): a wholesaler to pharmacies and owner of the pharmacy chains Vitusapotek and Ditt Apotek [K1]. NMD had pharmacies at 386 locations, counting franchised and affiliated pharmacies [K4]. The authority warned on 15 October 2025 that it might intervene [K1, K2], but closed the case on 15 December 2025 without conditions [K1, K3]. NorgesGruppen took over NMD on 30 January 2026 [K8].',
  ),
  vurdering: to(
    'Tilsynet undersøkte to skadeteorier [K1, K2]. Den første var horisontal: reseptfrie legemidler (LUA-varer) og handelsvarer selges både i apotek og dagligvarebutikker, partene overlappet i de fleste lokale områdene der NMD var til stede, og konkurransepresset mellom dem kunne falle bort [K1]. Etter varselet fant tilsynet ikke konkrete holdepunkter for at dette presset var stort nok til at terskelen for inngrep var nådd [K1]. Den andre var vertikal: NorgesGruppen eier og deleier mange næringseiendommer som leies ut til apotek og er en sterk leietaker, og kunne nekte andre apotek tilgang til attraktive lokaler [K1]. Etter en helhetsvurdering fant tilsynet at heller ikke dette ville hindre effektiv konkurranse i betydelig grad [K1]. Melder pekte på at dagligvare bare sto for om lag 35 % av salget av reseptfrie legemidler i 2024 målt i DDD, at salget per kunde er begrenset og at butikkansatte ikke kan gi veiledning, og at ASKO ikke leverer til apotek og NMD ikke til dagligvare [K4]. Tilsynet oppga ingen andeler [K1]. På grossistleddet hadde NMD 24 % av salget til apotek i 2023, mot 40 % for Apotek 1 Gruppen og 36 % for Alliance Healthcare (Boots); hver grossist er vertikalt integrert med sin apotekkjede [K5]. Grossistleddet var ikke en del av skadeteoriene [K1].',
    'The authority examined two theories of harm [K1, K2]. The first was horizontal: over-the-counter medicines (LUA products) and health and beauty products are sold in both pharmacies and grocery stores, the parties overlapped in most local areas where NMD was present, and the competitive pressure between them could disappear [K1]. After the warning, the authority found no concrete evidence that this pressure was strong enough to meet the threshold for intervention [K1]. The second was vertical: NorgesGruppen owns and part-owns many commercial properties leased to pharmacies and is a strong tenant, and could deny other pharmacies access to attractive premises [K1]. On an overall assessment the authority found that this would not significantly impede effective competition either [K1]. The notifying party argued that grocery accounted for only about 35% of sales of non-prescription medicines in 2024 measured in DDD, that sales per customer are limited and store staff may not give advice, and that ASKO does not supply pharmacies and NMD does not supply grocery stores [K4]. The authority gave no shares [K1]. At the wholesale level NMD had 24% of sales to pharmacies in 2023, against 40% for Apotek 1 Gruppen and 36% for Alliance Healthcare (Boots); each wholesaler is vertically integrated with its pharmacy chain [K5]. The wholesale level was not part of the theories of harm [K1].',
  ),
  myndighetensTall: [
    { navn: to('Markedsandeler, HHI', 'Market shares, HHI'), verdi: 'ikke oppgitt i den offentlige avgjørelsen', verdiEn: 'not given in the public decision', kilde: ref(K.K1) },
    { navn: to('NMDs apotek (egeneide, franchise og kjedetilknyttede)', 'NMD pharmacies (owned, franchised and affiliated)'), verdi: '386 steder', verdiEn: '386 locations', kilde: ref(K.K4, to('avsn. (7), oppgitt av melder', 'para. (7), stated by the notifying party')) },
  ],
  kjede: {
    id: 'lua-salg-2023',
    navn: 'Salg av reseptfrie legemidler (LUA) i apotek og dagligvare, Norge 2023/2024',
    navnEn: 'Sales of non-prescription medicines (LUA) in pharmacies and grocery stores, Norway 2023/2024',
    aar: 2023,
    ledd: [
      {
        id: 'lua',
        navn: 'Salg av reseptfrie legemidler',
        navnEn: 'Sales of non-prescription medicines',
        marked: 'De mest solgte reseptfrie legemidlene i LUA-ordningen, solgt i apotek og dagligvare, målt i DDD',
        markedEn: 'The best-selling non-prescription medicines in the LUA scheme (sale outside pharmacies), sold in pharmacies and grocery stores, measured in DDD',
        aktorer: [
          { id: 'nmd', navn: 'NMD (Vitusapotek, Ditt Apotek)', andel: r((APOTEK * 386) / APOTEK_I_ALT), anslatt: true, kilde: apotek('NMD', 386, K.K4) },
          { id: 'apotek1', navn: 'Apotek 1', andel: r((APOTEK * 389) / APOTEK_I_ALT), anslatt: true, kilde: apotek('Apotek 1', 389, K.K5) },
          { id: 'boots', navn: 'Boots Apotek', andel: r((APOTEK * 147) / APOTEK_I_ALT), anslatt: true, kilde: apotek('Boots Apotek', 147, K.K5) },
          { id: 'ng', navn: 'NorgesGruppen', andel: r(DAGLIGVARE * 0.435), anslatt: true, kilde: dagligvare('NorgesGruppen', '43,5 %', K.K6) },
          { id: 'coop', navn: 'Coop', andel: r(DAGLIGVARE * 0.292), anslatt: true, kilde: dagligvare('Coop', '29,2 %', K.K7) },
          { id: 'rema', navn: 'Rema 1000 (Reitan)', andel: r(DAGLIGVARE * 0.239), anslatt: true, kilde: dagligvare('Rema 1000', '23,9 %', K.K7) },
        ],
        malegrunnlag: 'volum',
        dekningsgrad: 0.913,
        restantakelse: 'atomistisk',
        antallTak: 150,
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(K.K5, to('figur 6 (kanalfordeling 2023) og tabell 1 (apotek per kjede, juli 2024)', 'figure 6 (channel split 2023) and table 1 (pharmacies per chain, July 2024)')),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt transaksjon', 'Notified transaction'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'lua', aktorer: ['ng', 'nmd'], ny: 'ng' }],
      beskrivelse: to('NorgesGruppen kjøper NMD; dagligvarebutikkene og apotekene får felles eier, som i tilsynets horisontale skadeteori [K1].', 'NorgesGruppen buys NMD; the grocery stores and the pharmacies come under common ownership, as in the authority’s horizontal theory of harm [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: henlagt uten vilkår', 'The decision: closed without conditions'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'lua', aktorer: ['ng', 'nmd'], ny: 'ng' }],
      beskrivelse: to('Som meldt [K1].', 'As notified [K1].'),
    },
  ],
  etterpa: {
    tekst: to(
      'NorgesGruppen gjennomførte kjøpet 30. januar 2026 og skriver at integrasjonen går etter planen, også med tanke på synergier; kort etter eierskiftet vant Vitusapotek storbyanbudet for multidose og legemiddelleveranser til kommuner for tredje gang på rad [K8]. Ingen kilde som er funnet, sier noe om prisene på reseptfrie legemidler i NorgesGruppens butikker og NMDs apotek etter oppkjøpet, eller om at andre apotek har mistet lokaler hos NorgesGruppen.',
      'NorgesGruppen completed the acquisition on 30 January 2026 and writes that integration is going to plan, including synergies; shortly after the change of ownership Vitusapotek won the large-city tender for multi-dose and medicine supply to municipalities for the third time running [K8]. No source found says anything about prices of non-prescription medicines in NorgesGruppen stores and NMD pharmacies after the acquisition, or about other pharmacies losing premises leased from NorgesGruppen.',
    ),
    katalogkjede: 'apotek',
    kilder: [ref(K.K8)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Oppkjøpet ble gjennomført i januar 2026 [K8], under ett år før denne gjennomgangen. Det finnes ingen ex post-studie eller offentlige data om priser på LUA-varer eller om leieforhold for apotek etter oppkjøpet.',
      'The acquisition was completed in January 2026 [K8], less than a year before this review. There is no ex post study or public data on prices of LUA products or on pharmacy leases after the acquisition.',
    ),
    hvorforUavklart: to(
      'Virkningen kan ennå ikke observeres: oppkjøpet ble gjennomført 30. januar 2026 [K8], leiekontrakter for apotek løper over flere år [K4], og ingen offentlig statistikk viser priser på reseptfrie legemidler per kjede.',
      'The effect cannot yet be observed: the acquisition was completed on 30 January 2026 [K8], pharmacy leases run for several years [K4], and no public statistics show prices of non-prescription medicines by chain.',
    ),
    avgjorende: {
      svekket: to(
        'prisene på reseptfrie legemidler i NorgesGruppens butikker eller Vitusapotek steg mer enn hos Coop, Rema og Apotek 1 der partene ligger nær hverandre, eller andre apotek mistet lokaler i NorgesGruppens eiendommer til Vitusapotek da kontraktene løp ut [K1]',
        'prices of non-prescription medicines in NorgesGruppen stores or Vitusapotek rose more than at Coop, Rema and Apotek 1 where the parties are close to each other, or other pharmacies lost premises in NorgesGruppen properties to Vitusapotek when their leases expired [K1]',
      ),
      holdt: to(
        'prisene på reseptfrie legemidler i NorgesGruppens butikker og Vitusapotek fulgte prisene hos Coop, Rema og Apotek 1, og andre apotek fikk fornyet leiekontraktene sine i NorgesGruppens eiendommer [K1]',
        'prices of non-prescription medicines in NorgesGruppen stores and Vitusapotek tracked those at Coop, Rema and Apotek 1, and other pharmacies had their leases in NorgesGruppen properties renewed [K1]',
      ),
    },
  },
  kindex: {
    beslutning: 'bor_undersokes',
    prediksjon: to(
      'Med anslåtte andeler (NorgesGruppen 17,5 %, NMD 22,0 % av LUA-salget i DDD [K4, K5, K6]) gir oppkjøpet ΔHHI 770 til 2 348, utenfor EUs trygge havner. Simulering: snittpris +3,3 % (1,5–4,6), partene +7,7 % (3,6–10,7), tap 3,1 % av omsetningen (1,4–4,3); kompenserende kostnadsreduksjon 11,3 %. Snittprisen er under 5 %, så regelen gir «bør undersøkes», ikke grunnlag for inngrep.',
      'With estimated shares (NorgesGruppen 17.5%, NMD 22.0% of LUA sales in DDD [K4, K5, K6]) the acquisition gives ΔHHI 770 to 2,348, outside the EU safe harbours. Simulation: average price +3.3% (1.5–4.6), parties +7.7% (3.6–10.7), loss 3.1% of revenue (1.4–4.3); compensating cost reduction 11.3%. The average price is below 5%, so the rule gives “should be investigated”, not grounds for intervention.',
    ),
    motMyndigheten: to(
      'Delvis enig. Kindex ville undersøkt, som tilsynet gjorde da det varslet inngrep [K1, K2], men ville ikke grepet inn, og tilsynet henla saken [K1]. Simuleringen bygger på at apotek og dagligvare er nære substitutter for reseptfrie legemidler; tilsynet fant ikke holdepunkter for at presset mellom partene var så sterkt [K1], så tallene er trolig en øvre grense. Den vertikale bekymringen om apoteklokaler i NorgesGruppens eiendommer [K1] ser ikke Kindex, fordi ingen kilde gir andeler i utleie av næringseiendom.',
      'Partly agrees. Kindex would have investigated, as the authority did when it warned of intervention [K1, K2], but would not have intervened, and the authority closed the case [K1]. The simulation assumes pharmacies and grocery stores are close substitutes for non-prescription medicines; the authority found no evidence that the pressure between the parties was that strong [K1], so the figures are probably an upper bound. Kindex does not see the vertical concern about pharmacy premises in NorgesGruppen properties [K1], because no source gives shares in commercial property leasing.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Leddet er salg av de mest solgte reseptfrie legemidlene i LUA-ordningen, målt i DDD, med apotek og dagligvare som én konkurranseflate. Tilsynet avgrenset ikke markedet endelig.',
      'The stage is sales of the best-selling non-prescription medicines in the LUA scheme, measured in DDD, with pharmacies and grocery stores as one competitive arena. The authority did not finally define the market.',
    ),
    to(
      'Kanalfordelingen (apotek 59,8 %, dagligvare 40,2 %) er fra 2023; apotekene er fordelt etter antall apotek per kjede (juli 2024; NMDs 386 steder fra meldingen 2025), dagligvarekjedene etter omsetningsandel 2024.',
      'The channel split (pharmacies 59.8%, grocery 40.2%) is from 2023; the pharmacies are allocated by the number of pharmacies per chain (July 2024; NMD’s 386 locations from the 2025 notification), the grocery chains by sales share 2024.',
    ),
    to(
      'NMDs 386 steder omfatter franchise- og kjedetilknyttede apotek; tallene for Apotek 1 og Boots gjelder heleide apotek. Kjedetilknyttede apotek til Apotek 1 og Boots, sykehusapotek, frittstående apotek, Bunnpris og servicehandel er uobservert rest (8,7 %).',
      'NMD’s 386 locations include franchised and chain-affiliated pharmacies; the figures for Apotek 1 and Boots are for wholly owned pharmacies. Chain-affiliated pharmacies of Apotek 1 and Boots, hospital pharmacies, independent pharmacies, Bunnpris and the convenience trade are the unobserved residual (8.7%).',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %. Leietilgang (den vertikale skadeteorien) er ikke modellert, fordi ingen kilde gir andeler for utleie av næringseiendom til apotek.',
      'Logit with ε 2–4 and outside share 2–30%. Access to leased premises (the vertical theory of harm) is not modelled, because no source gives shares for leasing commercial property to pharmacies.',
    ),
  ]),
  datakvalitet: to(
    'Svak. Tilsynet oppga ingen andeler [K1]. Andelene er anslag satt sammen av DMPs kanalfordeling og apotektall [K5], melderens tall for NMD [K4] og dagligvareandeler [K6, K7], fra ulike år. Logitmodellen behandler apotek og dagligvare som nære substitutter for reseptfrie legemidler, mens melder pekte på begrenset utvalg, kjøpsgrenser og manglende veiledning i dagligvare [K4], og tilsynet fant presset mellom partene for svakt til inngrep [K1].',
    'Weak. The authority gave no shares [K1]. The shares are estimates combining DMP’s channel split and pharmacy counts [K5], the notifying party’s figure for NMD [K4] and grocery shares [K6, K7], from different years. The logit model treats pharmacies and grocery stores as close substitutes for non-prescription medicines, whereas the notifying party pointed to limited range, purchase limits and no advice in grocery stores [K4], and the authority found the pressure between the parties too weak for intervention [K1].',
  ),
};
