import type { Sak, Scenariosteg, Tilgang } from '../../../motor/src/modell.js';
import { antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'United States District Court for the District of Columbia, United States v. Google LLC, No. 1:20-cv-03010-APM, Memorandum Opinion (ansvar), 5. august 2024', url: 'https://www.texasattorneygeneral.gov/sites/default/files/images/press/Google%20Search%20Engine%20Monopoly%20Ruling.pdf', dato: '2024-08-05', tekstEn: 'United States District Court for the District of Columbia, United States v. Google LLC, No. 1:20-cv-03010-APM, Memorandum Opinion (liability), 5 August 2024' },
  K2: { tekst: 'United States District Court for the District of Columbia, United States v. Google LLC, Memorandum Opinion (tiltak), ECF 1436, 2. september 2025', url: 'https://storage.courtlistener.com/recap/gov.uscourts.dcd.223205/gov.uscourts.dcd.223205.1436.0.pdf', dato: '2025-09-02', tekstEn: 'United States District Court for the District of Columbia, United States v. Google LLC, Memorandum Opinion (remedies), ECF 1436, 2 September 2025' },
  K3: { tekst: 'United States District Court for the District of Columbia, United States v. Google LLC, No. 1:20-cv-03010-APM, Memorandum Opinion (endelig dom), ECF 1461, 5. desember 2025', url: 'https://www.justice.gov/atr/media/1421681/dl', dato: '2025-12-05', tekstEn: 'United States District Court for the District of Columbia, United States v. Google LLC, No. 1:20-cv-03010-APM, Memorandum Opinion (final judgment), ECF 1461, 5 December 2025' },
  K4: { tekst: 'U.S. Department of Justice og saksøkende delstater, Final Response Brief and Opening Brief on Cross-Appeal, United States v. Google LLC, D.C. Circuit nr. 26-5023, 26-5047, 26-5049', url: 'https://www.justice.gov/atr/media/1454586/dl?inline=', dato: '2026-10-21', tekstEn: 'U.S. Department of Justice and plaintiff states, Final Response Brief and Opening Brief on Cross-Appeal, United States v. Google LLC, D.C. Circuit Nos. 26-5023, 26-5047, 26-5049' },
});
const s = () => ref(K.K1, to('FoF ¶23–25 (s. 13–14): andel av generelle søk i USA 2020. ', 'FoF ¶23–25 (pp. 13–14): share of general search in the US 2020. '));
const p = (nb: string, en: string) => ref(K.K1, to(`FoF ¶62–64 (s. 25–26): andel av søk i USA etter tilgangspunkt. ${nb}`, `FoF ¶62–64 (pp. 25–26): share of searches in the US by access point. ${en}`));

const rivaler = ['bing', 'yahoo', 'ddg'];
const kontrakt = ['apple', 'android', 'tredjepart'];
const tilgang: Tilgang[] = [
  ...rivaler.flatMap((r) => kontrakt.map((c): Tilgang => ({ fra: r, til: c, verdi: 0, type: 'eksklusiv_selgerkrav', kilde: ref(K.K1, to('Standardavtalene (Apple ISA, Android-avtaler, tredjeparts nettlesere) behandles av retten som eksklusive avtaler.', 'The court treats the default agreements (Apple ISA, Android agreements, third-party browsers) as exclusive agreements.')) }))),
  { fra: 'google', til: 'chrome', verdi: 1, type: 'eierbinding', kilde: ref(K.K1, to('Chrome er Googles egen nettleser med Google som standard.', 'Chrome is Google’s own browser with Google as the default.')) },
  ...rivaler.map((r): Tilgang => ({ fra: r, til: 'chrome', verdi: 0, type: 'eierbinding', kilde: ref(K.K1, to('Chrome har Google som standard.', 'Chrome has Google as the default.')) })),
];
const apne = (til: string[]): Scenariosteg[] => rivaler.flatMap((r) => til.map((c): Scenariosteg => ({ type: 'tilgang', t: 0, fra: r, til: c, verdi: 1 })));

export const sak: Sak = {
  id: 'google-sok-2025',
  tittel: to('United States v. Google (søk)', 'United States v. Google (search)'),
  myndighet: 'domstol',
  saksnummer: '1:20-cv-03010-APM',
  aar: 2025,
  dato: '2025-09-02',
  land: 'US',
  sakstype: 'oppsplitting',
  utfall: 'oppsplitting_vurdert_ikke_palagt',
  marked: to('Generelle søketjenester i USA og annonser i generelle søk i USA [K1].', 'General search services in the US and general search text ads in the US [K1].'),
  sammendrag: to(
    'Justisdepartementet saksøkte Google for å opprettholde et monopol i generelle søk gjennom eksklusive standardavtaler med Apple, Android-produsenter, mobiloperatører og nettlesere. Retten fant Google ansvarlig 5. august 2024 [K1]. I tiltaksdommen 2. september 2025 forbød retten eksklusive avtaler og påla Google å dele data med kvalifiserte konkurrenter, men avviste krav om salg av Chrome og betinget salg av Android [K2]. Den endelige dommen kom 5. desember 2025 [K3].',
    'The Justice Department sued Google for maintaining a monopoly in general search through exclusive default agreements with Apple, Android makers, carriers and browsers. The court found Google liable on 5 August 2024 [K1]. In the remedies ruling of 2 September 2025 it banned exclusive agreements and ordered Google to share data with qualified competitors, but rejected demands for a divestiture of Chrome and a contingent divestiture of Android [K2]. The final judgment came on 5 December 2025 [K3].',
  ),
  vurdering: to(
    'Google hadde 89,2 % av generelle søk i USA i 2020, 94,9 % på mobil; Bing 5,5 % [K1]. Om lag 50 % av søkene gikk gjennom tilgangspunkter med de omstridte avtalene (Apple 28 %, Android 19,4 %, tredjeparts nettlesere 2,3 %), 20 % gjennom Chrome og bare 30 % gjennom tilgangspunkter uten Google som standard [K1]. Retten fant salg av Chrome «a poor fit» og «incredibly messy and highly risky», og saksøkernes ekspert anslo bare 7 % andelsforskyvning av et salg [K2]. Et fullt forbud mot betalinger for standardplassering ble avvist, først og fremst fordi det ville skade produsenter, operatører og nettleserutviklere; retten fant også ekspertens anslag på 31 % andelsforskyvning for spekulativt [K2].',
    'Google had 89.2% of general search queries in the US in 2020, 94.9% on mobile; Bing 5.5% [K1]. About 50% of queries went through access points covered by the challenged agreements (Apple 28%, Android 19.4%, third-party browsers 2.3%), 20% through Chrome and only 30% through access points without Google as default [K1]. The court found a Chrome divestiture “a poor fit” and “incredibly messy and highly risky”, and the plaintiffs’ expert estimated only a 7% share shift from a sale [K2]. A complete ban on payments for default placement was rejected, mainly because it would harm device makers, carriers and browser developers; the court also found the expert’s estimate of a 31% share shift too speculative [K2].',
  ),
  myndighetensTall: [
    { navn: to('Googles andel av generelle søk i USA 2020 (alle / mobil)', 'Google share of US general search 2020 (all / mobile)'), verdi: '89,2 % / 94,9 %', verdiEn: '89.2% / 94.9%', kilde: ref(K.K1, to('FoF ¶23–24', 'FoF ¶23–24')) },
    { navn: to('Søk via avtalebundne tilgangspunkter (Apple / Android / tredjepart)', 'Queries via contracted access points (Apple / Android / third party)'), verdi: '28 % / 19,4 % / 2,3 %', verdiEn: '28% / 19.4% / 2.3%', kilde: ref(K.K1, to('FoF ¶62', 'FoF ¶62')) },
    { navn: to('Søk via Chrome / uten Google som standard', 'Queries via Chrome / without Google default'), verdi: '20 % / 30 %', verdiEn: '20% / 30%', kilde: ref(K.K1, to('FoF ¶63–64', 'FoF ¶63–64')) },
    { navn: to('Anslått andelsforskyvning ved salg av Chrome', 'Estimated share shift from a Chrome divestiture'), verdi: '7 %', verdiEn: '7%', kilde: ref(K.K2, to('s. 113–114', 'pp. 113–114')) },
  ],
  kjede: {
    id: 'sok-usa-2020',
    navn: 'Søkemotor → tilgangspunkt, USA 2020',
    navnEn: 'Search engine → access point, US 2020',
    aar: 2020,
    ledd: [
      {
        id: 'sok',
        navn: 'Generelle søkemotorer',
        navnEn: 'General search engines',
        marked: 'Generelle søketjenester i USA',
        markedEn: 'General search services in the US',
        aktorer: [
          { id: 'google', navn: 'Google', andel: 0.892, konsern: 'Google', kilde: s() },
          { id: 'bing', navn: 'Bing (Microsoft)', andel: 0.055, kilde: s() },
          { id: 'yahoo', navn: 'Yahoo', andel: 0.022, kilde: s() },
          { id: 'ddg', navn: 'DuckDuckGo', andel: 0.021, kilde: s() },
        ],
        malegrunnlag: 'trafikk',
        dekningsgrad: 0.99,
        restantakelse: 'atomistisk',
        antallTak: 10,
        konkurranseform: 'ukjent',
        kilde: s(),
      },
      {
        id: 'tilgang',
        navn: 'Tilgangspunkter (nettlesere og enheter)',
        navnEn: 'Access points (browsers and devices)',
        marked: 'Tilgangspunkter for søk i USA',
        markedEn: 'Access points for search in the US',
        aktorer: [
          { id: 'apple', navn: 'Apple (Safari)', andel: 0.28, kilde: p('Apple ISA.', 'Apple ISA.') },
          { id: 'android', navn: 'Android-produsenter og operatører', navnEn: 'Android manufacturers and carriers', andel: 0.194, kilde: p('Android-avtalene.', 'The Android agreements.') },
          { id: 'tredjepart', navn: 'Tredjeparts nettlesere (f.eks. Firefox)', navnEn: 'Third-party browsers (e.g. Firefox)', andel: 0.023, kilde: p('', '') },
          { id: 'chrome', navn: 'Chrome (nedlastet av brukeren)', navnEn: 'Chrome (downloaded by the user)', andel: 0.2, konsern: 'Google', kilde: p('¶63.', '¶63.') },
          { id: 'andre', navn: 'Tilgangspunkter uten Google som standard', navnEn: 'Access points without Google as default', andel: 0.303, kilde: p('¶64: om lag 30 %; satt til 30,3 % slik at summen blir 100 %.', '¶64: about 30%; set to 30.3% so that the total is 100%.') },
        ],
        malegrunnlag: 'trafikk',
        konkurranseform: 'ukjent',
        kilde: p('', ''),
      },
    ],
    leddpar: [{ t: 0, tilgang }],
  },
  scenarier: [
    { id: 'status', navn: to('Før dommen: eksklusive standardavtaler', 'Before the ruling: exclusive default agreements'), steg: [], beskrivelse: to('Strukturen retten vurderte [K1].', 'The structure the court assessed [K1].') },
    {
      id: 'vedtaket',
      navn: to('Tiltaksdommen: eksklusive avtaler forbudt', 'Remedies ruling: exclusive agreements banned'),
      steg: apne(kontrakt),
      beskrivelse: to('Avtalene kan ikke lenger være eksklusive, så rivalene kan nå Apple-, Android- og tredjepartsbrukere [K2, K3]. Google kan fortsatt betale for standardplassering [K2].', 'The agreements can no longer be exclusive, so rivals can reach Apple, Android and third-party users [K2, K3]. Google may still pay for default placement [K2].'),
    },
    {
      id: 'chrome',
      navn: to('Vurdert, ikke pålagt: også salg av Chrome', 'Considered, not ordered: also a Chrome divestiture'),
      steg: [...apne(kontrakt), ...apne(['chrome'])],
      beskrivelse: to('Som tiltaksdommen, og Chrome får en eier uten egen søkemotor [K2].', 'As the remedies ruling, and Chrome gets an owner without its own search engine [K2].'),
    },
  ],
  etterpa: {
    tekst: to(
      'Den endelige dommen 5. desember 2025 krever at standardavtaler ikke varer mer enn ett år og at kvalifiserte konkurrenter sertifiseres årlig [K3]. Google anket dommen, og saksøkerne anket over at retten avviste forbudet mot betalinger, men ikke over avslaget på salg av Chrome; ankesaken var ikke avgjort i oktober 2026 [K4]. Det er for tidlig å se virkninger på andelene, og Kindex’ prediksjon om at forbudet mot eksklusive avtaler gir lite så lenge Google har 89 %, kan ennå ikke prøves.',
      'The final judgment of 5 December 2025 requires default agreements to last no more than one year and qualified competitors to be certified annually [K3]. Google appealed, and the plaintiffs cross-appealed the rejection of the payment ban, but not the refusal to order a Chrome divestiture; the appeal had not been decided in October 2026 [K4]. It is too early to see effects on shares, and Kindex’s prediction that the ban on exclusive agreements achieves little while Google has 89% cannot yet be tested.',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Den endelige dommen kom i desember 2025 og er anket av begge sider, og det finnes ingen data om virkningen ennå [K3, K4].',
      'The final judgment came in December 2025 and has been appealed by both sides, and there are no data on its effect yet [K3, K4].',
    ),
    hvorforUavklart: to(
      'Den endelige dommen kom i desember 2025, og begge sider har anket [K3, K4]. Tiltakene (ettårige standardavtaler og datadeling) har ikke virket lenge nok til at andelene kan vise noe, og det finnes ingen data om virkningen ennå [K3].',
      'The final judgment came in December 2025, and both sides have appealed [K3, K4]. The remedies (one-year default agreements and data sharing) have not run long enough for shares to show anything, and there are no data on their effect yet [K3].',
    ),
    avgjorende: {
      svekket: to(
        'Googles andel av generelle søk i USA holdt seg rundt 89 % etter at ettårige standardavtaler og datadeling tok til å virke, uten at Bing eller nye søketjenester vant standardplasseringer hos Apple eller Android-produsentene [K1, K3]',
        'Google’s share of general search in the US stayed around 89% after the one-year default agreements and data sharing took effect, without Bing or new search engines winning default placements at Apple or Android makers [K1, K3]',
      ),
      holdt: to(
        'Bing eller kvalifiserte konkurrenter som fikk data etter dommen, vant standardplasseringer eller tok merkbar andel av søkene i USA, slik at Googles andel falt klart under 89 % uten salg av Chrome [K1, K2, K3]',
        'Bing or qualified competitors that received data under the judgment won default placements or took a noticeable share of US searches, so that Google’s share fell clearly below 89% without a Chrome divestiture [K1, K2, K3]',
      ),
    },
  },
  kindex: { beslutning: 'grunnlag_for_inngrep', 
    prediksjon: to(
      'Søkeleddet har HHI om lag 8 000 [K1]. Med standardavtalene som stengte lenker får Apple-brukerne i praksis bare Google (kundemøtt HHI 9 779), og om lag 70 % av søkene går gjennom stengte tilgangspunkter [K1]. Grunnlag for inngrep. Forbudet mot eksklusive avtaler øker h på søkeleddet fra 0,36 til 0,47 nats (K +0,11), men rivalenes høyeste kundemøtte HHI er fortsatt om lag 7 600, fordi Google har 89 %. Salg av Chrome gir i tillegg bare +0,02 nats.',
      'The search stage has an HHI of about 8,000 [K1]. With the default agreements as closed links, Apple users in effect get only Google (customer-facing HHI 9,779), and about 70% of queries go through closed access points [K1]. Grounds for intervention. The ban on exclusive agreements raises h at the search stage from 0.36 to 0.47 nats (K +0.11), but the rivals’ highest customer-facing HHI is still about 7,600, because Google has 89%. A Chrome divestiture adds only +0.02 nats.',
    ),
    motMyndigheten: to(
      'Enig i inngrep og i at Chrome-salget gir lite ekstra: Kindex’ +0,02 nats stemmer med rettens vurdering og ekspertens anslag på 7 % andelsforskyvning [K2]. Kindex måler evnen til å nå brukerne; om de faktisk bytter, avgjør virkningen.',
      'Agrees with intervening and that the Chrome sale adds little: Kindex’s +0.02 nats matches the court’s view and the expert’s estimate of a 7% share shift [K2]. Kindex measures the ability to reach users; whether they actually switch decides the effect.',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'Standardavtalene er lagt inn som stengte lenker (eksklusive avtaler), og Chrome som eierbinding med Google som eneste søkemotor. I praksis kan brukere bytte søkemotor; Kindex ser bare strukturen.',
      'The default agreements are entered as closed links (exclusive agreements), and Chrome as an ownership tie with Google as the only search engine. In practice users can switch search engine; Kindex sees only the structure.',
    ),
    to(
      'Tilgangspunktenes andeler er rettens grove oppdeling av søk etter tilgangspunkt; «andre» er satt til 30,3 % for å få summen 100 %.',
      'The access points’ shares are the court’s rough breakdown of searches by access point; “others” is set to 30.3% to make the total 100%.',
    ),
    to(
      'Konkurranseformen er ukjent; det simuleres ingen priser (søk er gratis for brukerne).',
      'The form of competition is unknown; no prices are simulated (search is free for users).',
    ),
  ]),
  datakvalitet: to(
    'Andelene er rettens egne [K1]. Oppdelingen etter tilgangspunkt er grov og overlapper ikke helt med søkemotorandelene, som gjelder 2020 [K1].',
    'The shares are the court’s own [K1]. The split by access point is rough and does not line up exactly with the search shares, which are for 2020 [K1].',
  ),
};
