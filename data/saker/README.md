# Saksbiblioteket

## Kindex-regelen for beslutning

Regelen gir `kindex.beslutning` for den meldte transaksjonen (det første scenariet i saken). Den ligger i motoren som `vurderSak(sak, { sprak?, terskelsett? })` i `motor/src/saksvurdering.ts`, som også gir begrunnelsene (kriteriene som slo til, med tallene) og nøkkeltallene per scenario. `kontroller.ts` og saksbiblioteket i webflaten bruker den samme funksjonen.

**Terskelsettet** er det som gjaldt da vedtaket ble fattet (`sakensTerskelsett`), etter vedtaksåret. Saker i USA (land `US`, FTC eller DOJ): 1982–1991 → `usa1982` (DOJ Merger Guidelines 1982; revisjonen i 1984 beholdt HHI-grensene), 1992–2009 → `usa1992` (Horizontal Merger Guidelines 1992 med effektivitetsavsnittet revidert i 1997), 2010–2022 → `usa2010`, fra 2023 → `usa2023`. Andre (EU, EØS, Norge, Sverige) bruker `eu2004` før 2027 og `eu2026` fra 2027; `eu2004` brukes også for saker før 2004 (Arla/Gefleorten 1991, Svedala/Skega 1995, Color/Larvik 1996, Airtours 1999, SAS/Braathens 2001, DnB/Gjensidige 2003), fordi EU ikke hadde tallfestede HHI-terskler før retningslinjene fra 2004. For de amerikanske settene regnes «innenfor trygg havn» som verken presumpsjon eller granskning. 1982-teksten har ingen formell presumpsjon: «likely to challenge» regnes som presumpsjon, og «more likely than not to challenge» og skjønnssonen (økning 50–100 over 1 800) som granskning. Settet kan overstyres med `valg.terskelsett`.

**Alle settene side om side.** `vurderEtterTerskelsett(sak, { sprak?, sett?, egne? })` gir én rad per terskelsett (standard `terskelsettForSak`: de fire nyere settene `eu2004`, `eu2026`, `usa2010` og `usa2023`, og for USA-saker før 2010 også de eldre USA-settene fra settet som gjaldt, så AT&T får seks rader og Microsoft fem; pluss egne terskler): HHI før og etter, ΔHHI med intervall, sonen (`trygg_havn`, `granskning` eller `presumpsjon`) med settets egne ord, reglene som slår til, og Kindex-beslutningen med settet byttet inn. Regelen er den samme funksjonen som i `vurderSak`, og raden merket `gjaldt` gir samme beslutning. `vurderScenarioEtterTerskelsett(kjede, steg)` gjør det samme for et scenario i Mine markeder. Per desember 2026 er Gilde/Prior og Exxon/Mobil de eneste sakene der beslutningen skifter med settet (Exxon/Mobil: bør undersøkes under `usa1992` og `usa2010`, ingen grunn til inngrep under `eu2004`, `eu2026` og `usa2023`).

**Grunnlag for inngrep** (`grunnlag_for_inngrep`) når minst én av disse holder:

1. *Horisontalt:* et fusjonssteg er utenfor terskelsettets trygge havner **og** simulert andelsvektet snittprisendring på leddet ved sentrale parametre er over 5 %.
2. *Vertikalt:* scenariet gir nye døde lenker, eller rivalenes kundemøtte HHI etter scenariet er over 2 500 og høyere enn før. Rivalene er kundene på ledd t + 1 som ikke tilhører et konsern som finnes på begge sider av leddparet (de integrerte).
3. *Umulig lukking:* lukkingen kan ikke oppfylles med andelene, fordi rivalene da mangler leverandører med nok volum (motoren gir `ingen_tillatt_kobling`). Det er det sterkeste vertikale signalet: rivalene kan ikke betjenes uten den integrerte leverandøren.

**Ingen grunn til inngrep** (`ingen_grunn_til_inngrep`) når alle disse holder:

- alle fusjonsstegene er innenfor en horisontal trygg havn i terskelsettet;
- scenariet stenger ingen lenker (ingen eksklusivavtale, leveringsnekt, vertikal integrasjon med lukking eller tilgangssteg som senker en verdi);
- hvert vertikalt integrasjonssteg er innenfor den ikke-horisontale trygge havnen (EUs retningslinjer 2008 pkt. 25, 2026 pkt. 223): hver part under 30 % og HHI under 2 000 på begge ledd (HHI på de observerte andelene).

**Bør undersøkes** (`bor_undersokes`) ellers, for eksempel utenfor trygg havn med simulert snittpris på høyst 5 %, fusjon på et ledd med ukjent konkurranseform (der simuleres ingenting, f.eks. et innkjøpsledd), lukking uten døde lenker og uten rival-HHI over 2 500, eller vertikal integrasjon utenfor pkt. 223 uten lukking.

**Oppsplitting og atferd.** For saker der myndigheten vurderte en eksisterende struktur (sakstype `oppsplitting` eller `atferd`), brukes regelen på kjeden før, altså status quo: stengte lenker som gir døde lenker eller rivalenes kundemøtte HHI over 2 500, gir `grunnlag_for_inngrep`; integrerte konsern innenfor pkt. 223 og ingen stengte lenker gir `ingen_grunn_til_inngrep`; ellers `bor_undersokes`. Ulik pris for tilgang (friksjon) er ikke stengning og fanges bare på friksjonsnivået, som krever strømdata.

**Vertikale saker.** Det meldte scenariet legger inn den lukkingen myndigheten undersøkte (skadeteorien, typisk `lukking: 'salg'` for innsatsfaktorlukking), fordi regelen tester *evnen* til lukking. Insentivet vurderes ikke. Vedtaksscenariet viser integrasjonen slik den ble godkjent (f.eks. `lukking: 'ingen'` med leveringsplikt). Der myndigheten ikke undersøkte lukking, er det meldte scenariet integrasjon uten lukking.

### Simuleringen bak regelen

- `simulerFusjon` på leddet med leddets konkurranseform og parameterspenn. Sakene bruker logit med ε 2–4 (sentralt 2,5) og S₀ 2–30 % (sentralt 10 %), som dagligvarekatalogen, med mindre saken sier noe annet.
- Den uobserverte resten (dekningsgrad under 1) legges inn som mange små aktører på høyst 1 % hver. Motoren ville ellers skalert de observerte andelene opp, og dermed partene.
- Tapet regnes som prosent av omsetningen i markedet (markedsstørrelse 100), og i mill. kr der leddet har `markedsstorrelseMnok`.
- Partenes egen prisendring (andelsvektet) regnes med `simulerLogit` i hvert punkt i rutenettet og ved sentrale verdier.

### Forbehold

- ΔK brukes aldri om fusjoner. Fusjoner måles med ΔHHI og simulering.
- Simuleringen holder kostnadene faste: ingen synergier, ingen nyetablering, ingen koordinerte virkninger.
- Regelen ser bare på tallene. Myndighetene vurderer i tillegg lokale markeder, kjøpermakt, innovasjon, synergier og «failing firm». Uenighet mellom regelen og myndigheten er et signal, ikke en dom.

## Verserende saker

En sak som ikke er avgjort ennå, får `utfall: 'under_behandling'`. Kindex-beslutningen regnes og låses med det samme, og `dato` er datoen den ble låst. Saken skal ha `etterpa.utvikling: 'uavklart'` og `etterpa.avgjorende` (hva som vil avgjøre dommene). Begge dommene i ettertid er `uavklart` med koden `under_behandling` til vedtaket kommer; da settes det faktiske utfallet, og beslutningen endres ikke. Verserende saker står ikke i krysstabellen over myndighetens valg og Kindex-beslutningen. Per desember 2026: Mestergruppen/Optimera, låst 22. desember 2026.

## I ettertid: hva skjedde, og hvem traff

`etterpa.utvikling` beskriver hva som faktisk skjedde med konkurransen etterpå, med begrunnelse i `etterpa.begrunnelse` (nb og en, med [Kn]):

- `konkurransen_svekket`: priser opp, andeler samlet, rivaler ute, senere monopolsak eller dom som fant skade. Der transaksjonen ble stanset eller strukturen splittet opp, brukes det som faktisk ble observert: `konkurransen_svekket` betyr da at faren ble bekreftet (f.eks. at rivalene vokste da strukturen ble brutt opp).
- `konkurransen_holdt`: ex post-studier eller senere andeler og priser viser ingen svekkelse.
- `uavklart`: ingen dokumentasjon som avgjør det, eller blandede funn.

`etterpa.omgjort` (`{ av, aar, grunn, feilGrunnlag? }`) føres når en klagenemnd, et departement eller en domstol omgjorde eller annullerte vedtaket. `feilGrunnlag` er sann som standard (grunnlaget holdt ikke); sett den til `false` ved formelle feil eller en ren politisk avveining.

`etterpa.hvorforUavklart` (nb og en, med minst én [Kn]) sier kort hvorfor utviklingen er uavklart: manglende data, sprikende funn eller en virkning som ikke kan observeres. `etterpa.avgjorende` (`{ svekket, holdt }`, nb og en) gir to konkrete observasjoner, én som ville telt som svekket konkurranse og én som ville telt som at den holdt, f.eks. prisene på gummifôringer til LKAB og Boliden etter 1995 (Svedala/Skega). Tekstene er leddsetninger uten «hvis»/«if» foran, fordi webflaten setter «Hvis …» foran og viser dommene motoren regner for hver (`ettertidHvis`, `Saksvurdering.hvis`). De har [Kn] der de bygger på kilder, og påstander utover kildene skal være formulert som vilkår. Begge feltene er påkrevd når `utvikling` er `uavklart`; `avgjorende` brukes også for avgjorte saker med svakt eller omstridt grunnlag, og vises da som «Hva kunne snudd dommen?». `kontroller.ts` sjekker kravene og henvisningene.

Motoren regner to dommer fra dette med en åpen regel (`myndighetenIEttertid` og `kindexIEttertid` i `motor/src/saksvurdering.ts`, tabellene i `motor/README.md`):

- **Myndigheten:** omgjort fordi grunnlaget ikke holdt ⇒ bommet uansett. Ellers: uavklart utvikling ⇒ uavklart; godkjent (med eller uten vilkår) og svekket ⇒ bommet, og holdt ⇒ traff; stanset, forbudt eller oppsplitting pålagt og faren bekreftet ⇒ traff, og holdt ⇒ uavklart; oppsplitting vurdert, ikke pålagt, og svekket ⇒ bommet, og holdt ⇒ traff.
- **Kindex:** uavklart utvikling ⇒ uavklart; grunnlag for inngrep eller bør undersøkes og svekket ⇒ traff; ingen grunn og svekket ⇒ bommet; ingen grunn og holdt ⇒ traff; bør undersøkes og holdt ⇒ delvis; grunnlag for inngrep og holdt ⇒ bommet (falsk alarm) bare når transaksjonen ble godkjent som meldt, ellers uavklart.

Dommene skrives ikke i saksfilene. `bygg.ts` regner dem inn i `index.json`, og `kontroller.ts` feiler hvis de avviker fra motoren. En svekkelse etter en godkjenning er ikke bevis for at vedtaket var årsaken; begrunnelsen skal si hvor sterkt grunnlaget er (fagfellevurdert studie, myndighetens egen etterprøving, presse).

## Filene

| Fil | Innhold |
| --- | --- |
| `saker/<id>.ts` | Én sak som `Sak` (motor/src/modell.ts). `tsc` kontrollerer typen. |
| `saker/index.ts` | Listen over sakene. |
| `hjelp.ts` | Hjelpere for kilder, aktører og standard parameterspenn. |
| `bygg.ts` | Skriver `web/public/saker/<id>.json` og `web/public/saker/index.json`. |
| `kontroller.ts` | Kontrollerer JSON-filene (format, kilder og henvisninger, scenariosteg mot aktørene), kjører `analyser`, `sammenlign` og `simulerFusjon`, og regner Kindex-beslutningen. Feiler hvis beslutningen i filen avviker fra regelen. |

```sh
npx tsc -p data/saker            # typekontroll av sakene
npx tsx data/saker/bygg.ts       # skriv JSON
npx tsx data/saker/kontroller.ts # kontroller og regn nøkkeltall (én sak: legg til id-en)
```

## Kilder

Hver sak har alle kilder i `kilder` med id K1, K2, … Tekstene viser til dem med `[K1]` eller `[K1, K4]`, med samme id-er på norsk og engelsk. Kilder på aktører, ledd, myndighetens tall og `etterpa.kilder` har id og finnes i `kilder`. Kontrollskriptet feiler når en henvisning mangler, en kilde ikke er brukt, eller en tekst med faktapåstander (sammendrag, vurdering, etterpå, begrunnelsen for utviklingen, grunnen til omgjøring) er uten henvisning. Kindex-tallene regnes av motoren og har ingen ekstern kilde, men inndataene har.

## Språk

Tekstene i saken er tospråklige. Lange tekster er `Tospraklig` (`to('norsk', 'engelsk')`). De andre datatekstene har den engelske utgaven i et parallelt felt med endelsen «En», som i katalogen: `kjede.navnEn`, `ledd[].navnEn` og `markedEn`, `antakelserEn` (sakens og kjedens), kildenes `tekstEn` og `merknadEn`, `myndighetensTall[].verdiEn` og `nye[].navnEn` i oppsplittinger. Bruk `kilder({ K1: { tekst, tekstEn, … } })`, `ref(K.K1, to('s. 11', 'p. 11'))` og `...antakelser([to(…), …])` fra `hjelp.ts`. Egennavn og dokumenttitler oversettes ikke; norske institusjoner får en engelsk forklaring i parentes første gang. Aktørnavn får `navnEn` bare når de er beskrivende. Appen viser engelsk når den finnes og ellers norsk (`web/src/lib/sprakdata.ts`), og `web/src/test/sprakdata.test.tsx` feiler hvis en engelsk utgave mangler.

## Modellering av tiltak

Tiltakene i vedtakene legges inn med scenariostegene i motoren:

- Salg av en del av virksomheten: `{ type: 'salg', ledd, selger, kjoper, andel, navn? }` flytter `andel` av leddet fra selgeren til en eksisterende eller ny aktør. Coop/ICA: 0,9 poeng til NorgesGruppen og 0,8 til Bunnpris (93 butikker etter butikkantall), og på grossistleddet tilsvarende 0,9 poeng fra Coops grossist til ASKO og 0,8 til Rema Distribusjon (Bunnpris kjøpte gjennom Rema fra 2012). TeliaSonera/Tele2: 1,9 % fra Telia til ICE, som gir tilsynets tabell 7 eksakt; tabellen viser situasjonen med oppkjøpet før tiltak, og tiltakene er ikke tallfestet i den offentlige versjonen.
- Salg av hele den overlappende virksomheten i markedet: fusjonen tas ikke med i vedtaksscenariet, eller kjøperen overtar med `exit` (`til`).
- Oppsplitting: `{ type: 'oppsplitting', ledd, aktor, nye, t?, tilgang? }` deler en aktør i uavhengige enheter. Med `t` er oppsplittingen vertikal: enhetene står utenfor konsernet, og eierbindingene over leddpar t fjernes. AT&T: de lokale Bell-selskapene skilles fra AT&T og deles i de sju regionale holdingselskapene, med Bell-andelen fordelt etter aksesslinjene ved utgangen av 1984 (CRS 84-58 E). Hvert selskap har sin egen region, men Kindex har ett nasjonalt lokalledd, så HHI på lokalleddet faller (7 225 → om lag 1 050) og K øker uten at det blir mer konkurranse i noen region. Microsoft: Internet Explorer skilles fra Windows. I begge sakene var rivalenes lenker formelt åpne, så fjernsambandet (AT&T) og HHI og K (Microsoft) er uendret; det som forsvinner, er internvolumet. Forskjellen i vilkår for tilgang ligger på friksjonsnivået og krever strømdata.
- Salg som tiltak simuleres sammen med fusjonen (`simulerTiltak`, forklaring `tiltak_pris`): alle fusjons- og salgsstegene på samme ledd i et scenario regnes samlet, kalibrert på leddet før det første av dem, med samme form, parametre og uobserverte rest som fusjonen alene. I logit og CES flyttes den solgte delen av typen til kjøperen i forhold til andelen som selges (den solgte delen tas forholdsmessig fra partene); i Cournot tar kjøperen med seg kostnaden til delen. Resultatet står i `Scenarionokkeltall.tiltak` ved siden av fusjonen alene (`utenTiltak`). Coop/ICA: snittprisen på kjedeleddet øker 1,9 % med de 93 butikkene solgt, mot 2,0 % uten. Et salg til markedslederen kan gi høyere snittpris enn fusjonen alene, fordi det øker lederens markedsmakt. Leddet simuleres ikke samlet hvis andre steg (nyetablering, exit, oppsplitting) også endrer andelene der.
- **Grunnlaget for regelen.** Beslutningen gjelder fortsatt det meldte scenariet. Tiltak i vedtaksscenariet endrer ikke beslutningen. Er salg meldt sammen med fusjonen (salgssteg i det første scenariet på et ledd med fusjon), bruker kriterium 1 snittprisen med salgene (kodene `horisontal_tiltak_pris` og `horisontal_tiltak_under_prisgrense`); sonen under terskelsettet gjelder fortsatt fusjonssteget. Ingen sak i biblioteket har salg i det meldte scenariet per desember 2026.
