import type { Sak } from '../../../motor/src/modell.js';
import { antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2025-1 Schlumberger Limited – ChampionX Corporation, konkurranseloven § 16 – inngrep mot foretakssammenslutning (vilkår), offentlig versjon, 26. mai 2025', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2025-1 Schlumberger Limited – ChampionX Corporation, konkurranseloven § 16 – inngrep mot foretakssammenslutning (conditions), public version, 26 May 2025', url: encodeURI('https://konkurransetilsynet.no/wp-content/uploads/2025/08/V2025-1-Offentlig-Schlumberger-Limited-ChampionX-Corporation-konkurranseloven-§-16-inngrep-mot-foretakssammenslutning-vilkar-.pdf'), dato: '2025-05-26' },
  K2: { tekst: 'Konkurransetilsynet, vedtak V2025-10 (godkjenning av leveringsavtaler, lisensavtale og lisenstaker), offentlig versjon, 14. juli 2025', tekstEn: 'Konkurransetilsynet, decision V2025-10 (approval of supply agreements, licence agreement and licensee), public version, 14 July 2025', url: encodeURI('https://konkurransetilsynet.no/wp-content/uploads/2025/07/V2025-10-Offentlig-versjon-Schlumberger-Limited-ChampionX-Corporation-konkurranseloven-§-16-godkjenning-av-leveringsavtaler-lisensavtale-og-lisens-1.pdf'), dato: '2025-07-14' },
  K3: { tekst: 'SLB, «SLB completes acquisition of ChampionX», pressemelding', tekstEn: 'SLB, “SLB completes acquisition of ChampionX”, press release', url: 'https://www.slb.com/news-and-insights/newsroom/press-release/2025/slb-completes-acquisition-of-championx', dato: '2025-07-16' },
  K4: { tekst: 'LongRange Capital, «LongRange Capital Completes Acquisition of US Synthetic», pressemelding via Business Wire (kopi hos FinancialContent)', tekstEn: 'LongRange Capital, “LongRange Capital Completes Acquisition of US Synthetic”, press release via Business Wire (copy at FinancialContent)', url: 'https://markets.financialcontent.com/wral/article/bizwire-2025-7-21-longrange-capital-completes-acquisition-of-us-synthetic', dato: '2025-07-21' },
  K5: { tekst: 'Konkurransetilsynet, «Schlumberger’s acquisition of ChampionX approved with remedies», pressemelding', tekstEn: 'Konkurransetilsynet, “Schlumberger’s acquisition of ChampionX approved with remedies”, press release', url: 'https://konkurransetilsynet.no/schlumbergers-acquisition-of-championx-approved-with-remedies/?lang=en', dato: '2025-05-26' },
});

const like = ref(
  K.K1,
  to(
    'Anslag: tilsynets tabell 2 (avsn. 369–370) har bare SLB, Halliburton og Baker Hughes, men alle andeler og HHI er sladdet. Like andeler (1/3) er en nøytral antakelse, ikke et tall fra vedtaket.',
    'Estimate: the authority’s table 2 (paras. 369–370) has only SLB, Halliburton and Baker Hughes, but all shares and the HHI are redacted. Equal shares (1/3) are a neutral assumption, not a figure from the decision.',
  ),
);

export const sak: Sak = {
  id: 'slb-championx-2025',
  tittel: to('Schlumberger (SLB) / ChampionX', 'Schlumberger (SLB) / ChampionX'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2025-1',
  aar: 2025,
  dato: '2025-05-26',
  land: 'NO',
  sakstype: 'vertikal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to(
    'Oppstrøms (globalt): kvartsbaserte trykksensorer (ChampionX’ Quartzdyne) og diamantlagre (US Synthetic). Nedstrøms (norsk sokkel): retningsboring og permanent brønnovervåking [K1].',
    'Upstream (global): quartz pressure transducers (ChampionX’s Quartzdyne) and diamond bearings (US Synthetic). Downstream (Norwegian continental shelf): directional drilling and permanent downhole well monitoring [K1].',
  ),
  sammendrag: to(
    'SLB kjøpte ChampionX, som gjennom Quartzdyne og US Synthetic er nær eneleverandør av to innsatsfaktorer SLBs konkurrenter på norsk sokkel trenger. Konkurransetilsynet grep inn 26. mai 2025 og godkjente kjøpet på vilkår: leveringsplikt for Quartzdyne, lisens til en uavhengig tredjepart og salg av US Synthetic [K1, K5].',
    'SLB acquired ChampionX, which through Quartzdyne and US Synthetic is close to the sole supplier of two inputs that SLB’s rivals on the Norwegian shelf need. The Norwegian Competition Authority intervened on 26 May 2025 and cleared the deal on conditions: a supply obligation for Quartzdyne, a licence to an independent third party and the sale of US Synthetic [K1, K5].',
  ),
  vurdering: to(
    'Skadeteorien var ren vertikal innsatsfaktorlukking i retningsboring og brønnovervåking [K1]. ChampionX hadde [90–100] % av kvartssensorene globalt etter CMAs anslag, og retningsboring på norsk sokkel er sterkt konsentrert med tre aktører (SLB, Halliburton, Baker Hughes); andelene er sladdet [K1]. Vilkårene gjelder i fem år: Quartzdyne må levere til alle på ikke-diskriminerende vilkår, lisens skal gis til en uavhengig produsent, og US Synthetic skal selges [K1]. Leveringsavtalene og lisenstakeren ble godkjent i juli 2025 [K2].',
    'The theory of harm was purely vertical input foreclosure in directional drilling and well monitoring [K1]. ChampionX had [90–100]% of quartz transducers globally on the CMA’s estimate, and directional drilling on the Norwegian shelf is highly concentrated with three players (SLB, Halliburton, Baker Hughes); the shares are redacted [K1]. The conditions run for five years: Quartzdyne must supply everyone on non-discriminatory terms, a licence must go to an independent producer, and US Synthetic must be sold [K1]. The supply agreements and the licensee were approved in July 2025 [K2].',
  ),
  myndighetensTall: [
    { navn: to('Quartzdyne, andel av kvartssensorer globalt (2023)', 'Quartzdyne, share of quartz transducers globally (2023)'), verdi: '[90–100] % (CMAs anslag)', verdiEn: '[90–100]% (CMA estimate)', kilde: ref(K.K1, to('avsn. 304–305', 'paras. 304–305')) },
    { navn: to('US Synthetic, andel av diamantlagre globalt', 'US Synthetic, share of diamond bearings globally'), verdi: '[90–100] % (CMAs anslag)', verdiEn: '[90–100]% (CMA estimate)', kilde: ref(K.K1, to('avsn. 545', 'para. 545')) },
    { navn: to('Retningsboring norsk sokkel: andeler og HHI 2024', 'Directional drilling NCS: shares and HHI 2024'), verdi: 'sladdet; «sterkt konsentrert»', verdiEn: 'redacted; “highly concentrated”', kilde: ref(K.K1, to('avsn. 369–370, 602', 'paras. 369–370, 602')) },
  ],
  kjede: {
    id: 'retningsboring-2024',
    navn: 'Kvartssensorer → retningsboring på norsk sokkel',
    navnEn: 'Quartz transducers → directional drilling on the Norwegian continental shelf',
    aar: 2024,
    ledd: [
      {
        id: 'sensor',
        navn: 'Kvartsbaserte trykksensorer',
        navnEn: 'Quartz pressure transducers',
        marked: 'Kvartsbaserte trykksensorer, globalt',
        markedEn: 'Quartz-based pressure transducers, global',
        aktorer: [{ id: 'quartzdyne', navn: 'Quartzdyne (ChampionX)', andel: 0.95, konsern: 'ChampionX', anslatt: true, kilde: ref(K.K1, to('Midtpunkt i CMAs intervall [90–100] %, avsn. 304.', 'Midpoint of the CMA’s range [90–100]%, para. 304.')) }],
        malegrunnlag: 'annet',
        dekningsgrad: 0.95,
        restantakelse: 'atomistisk',
        antallTak: 4,
        konkurranseform: 'ukjent',
        kilde: ref(K.K1, to('avsn. 304–306', 'paras. 304–306')),
      },
      {
        id: 'boring',
        navn: 'Retningsboring',
        navnEn: 'Directional drilling',
        marked: 'Retningsboring på norsk kontinentalsokkel',
        markedEn: 'Directional drilling on the Norwegian continental shelf',
        aktorer: [
          { id: 'slb', navn: 'SLB', andel: 1 / 3, konsern: 'SLB', anslatt: true, kilde: like },
          { id: 'halliburton', navn: 'Halliburton', andel: 1 / 3, anslatt: true, kilde: like },
          { id: 'baker-hughes', navn: 'Baker Hughes', andel: 1 / 3, anslatt: true, kilde: like },
        ],
        malegrunnlag: 'omsetning',
        konkurranseform: 'ukjent',
        kilde: ref(K.K1, to('tabell 2', 'table 2')),
      },
    ],
    leddpar: [{ t: 0, tilgang: [] }],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt transaksjon med lukking (skadeteorien)', 'Notified transaction with foreclosure (theory of harm)'),
      steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'quartzdyne', nedstrom: 'slb', konsern: 'SLB', lukking: 'salg' }],
      beskrivelse: to('SLB eier Quartzdyne og slutter å levere sensorer til Halliburton og Baker Hughes; dette er lukkingen tilsynet undersøkte [K1].', 'SLB owns Quartzdyne and stops supplying transducers to Halliburton and Baker Hughes; this is the foreclosure the authority examined [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: integrasjon med leveringsplikt', 'The decision: integration with a supply obligation'),
      steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'quartzdyne', nedstrom: 'slb', konsern: 'SLB', lukking: 'ingen' }],
      beskrivelse: to('SLB eier Quartzdyne, men må levere til alle på ikke-diskriminerende vilkår i fem år, og en lisens skal gi en ny produsent [K1, K2].', 'SLB owns Quartzdyne but must supply everyone on non-discriminatory terms for five years, and a licence is to create a new producer [K1, K2].'),
    },
  ],
  etterpa: {
    tekst: to(
      'SLB fullførte kjøpet 16. juli 2025 [K3], og LongRange Capital kunngjorde 21. juli 2025 at den hadde fullført kjøpet av US Synthetic fra ChampionX [K4]. Leveringsavtalene med Baker Hughes og Weatherford og lisenstakeren ble godkjent 14. juli 2025 [K2]. Ingen rapporter om brudd på leveringsplikten er funnet. Kindex’ prediksjon gjelder hva som ville skjedd uten leveringsplikt; den kan ikke prøves.',
      'SLB completed the acquisition on 16 July 2025 [K3], and on 21 July 2025 LongRange Capital announced that it had completed its purchase of US Synthetic from ChampionX [K4]. The supply agreements with Baker Hughes and Weatherford and the licensee were approved on 14 July 2025 [K2]. No reports of breaches of the supply obligation have been found. Kindex’s prediction concerns what would have happened without a supply obligation; it cannot be tested.',
    ),
    kilder: [ref(K.K2), ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Vilkårene gjelder i fem år, og det finnes ennå ingen dokumentert erfaring med dem [K2, K3].',
      'The conditions run for five years, and there is no documented experience with them yet [K2, K3].',
    ),
    hvorforUavklart: to(
      'Vilkårene gjelder i fem år fra 2025, og det finnes ennå ingen dokumentert erfaring med leveringsplikten, lisensen eller salget av US Synthetic [K1, K2, K4]. Ingen kilde viser priser eller leveranser av kvartssensorer til SLBs konkurrenter etter kjøpet.',
      'The conditions run for five years from 2025, and there is no documented experience yet with the supply obligation, the licence or the sale of US Synthetic [K1, K2, K4]. No source shows prices or deliveries of quartz sensors to SLB’s rivals after the acquisition.',
    ),
    avgjorende: {
      svekket: to(
        'Baker Hughes, Weatherford eller Halliburton fikk dårligere pris, leveringstid eller kvalitet på kvartssensorer fra Quartzdyne enn SLB, eller lisenstakeren ikke kom i gang som uavhengig produsent i løpet av vilkårenes fem år [K1, K2]',
        'Baker Hughes, Weatherford or Halliburton got worse prices, delivery times or quality on quartz sensors from Quartzdyne than SLB, or the licensee did not get going as an independent producer within the five years of the conditions [K1, K2]',
      ),
      holdt: to(
        'Quartzdyne leverte til alle på samme vilkår gjennom de fem årene, lisenstakeren begynte å produsere sensorer, og US Synthetic konkurrerte som uavhengig selskap under LongRange Capital [K1, K2, K4]',
        'Quartzdyne supplied everyone on the same terms throughout the five years, the licensee began producing sensors, and US Synthetic competed as an independent company under LongRange Capital [K1, K2, K4]',
      ),
    },
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'Sensorleddet har HHI om lag 9 000 (Quartzdyne [90–100] % [K1]). Lukker SLB leveransene til Halliburton og Baker Hughes, finnes ingen kobling som respekterer andelene: rivalene trenger om lag to tredeler av volumet, mens de andre sensorleverandørene har 5 %. Rivalene kan altså ikke betjenes uten Quartzdyne; det er det sterkeste vertikale signalet. Med leveringsplikt er kjeden uendret (K 1,35 nats).',
      'The sensor stage has an HHI of about 9,000 (Quartzdyne [90–100]% [K1]). If SLB stops supplying Halliburton and Baker Hughes, no coupling respects the shares: the rivals need about two thirds of the volume, while the other sensor suppliers have 5%. The rivals thus cannot be served without Quartzdyne; this is the strongest vertical signal. With the supply obligation the chain is unchanged (K 1.35 nats).',
    ),
    motMyndigheten: to(
      'Enig: tilsynet fant grunnlag for innsatsfaktorlukking og påla leveringsplikt, lisens og salg [K1].',
      'Agrees: the authority found grounds for input foreclosure and imposed a supply obligation, a licence and a divestiture [K1].',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'To ledd: kvartssensorer (globalt) og retningsboring på norsk sokkel. Brønnovervåking og diamantlagre er ikke modellert.',
      'Two stages: quartz transducers (global) and directional drilling on the Norwegian continental shelf. Well monitoring and diamond bearings are not modelled.',
    ),
    to(
      'Nedstrømsandelene er sladdet; like andeler er en nøytral antakelse.',
      'The downstream shares are redacted; equal shares are a neutral assumption.',
    ),
    to(
      'Konkurranseformen er ukjent på begge ledd; det simuleres ingen priser.',
      'The form of competition is unknown at both stages; no prices are simulated.',
    ),
  ]),
  datakvalitet: to(
    'Svak på nedstrømsleddet. Quartzdynes andel er midtpunktet i CMAs intervall gjengitt av tilsynet [K1]. Andelene i retningsboring er sladdet og satt like [K1]. Resultatet om lukking avhenger lite av fordelingen nedstrøms, fordi Quartzdyne nesten er alene oppstrøms [K1].',
    'Weak at the downstream stage. Quartzdyne’s share is the midpoint of the CMA range cited by the authority [K1]. The directional-drilling shares are redacted and set equal [K1]. The foreclosure result depends little on the downstream split, because Quartzdyne is almost alone upstream [K1].',
  ),
};
