# K-analyse av norsk torskekjede: Sinkhorn-identifikasjon, α-estimering og Lerøy/Havfisk (2016)

## Casestudie-notat II — nivå 2 og 3 på faktiske lenkestrømmer

*Utkast, august 2026. Selvstendig notat, komplementært til «K-analyse av Coop/ICA-saken». Alle beregninger utført på Fiskeridirektoratets åpne seddel-data; fullstendig datarecept og kode i appendiks.*

---

## Sammendrag av funn

1. **Rammeverkets nivå 2–3 er gjennomførbart på ekte, åpne lenkestrømmer.** Fiskeridirektoratets landings- og sluttseddelregister gir transaksjonsnivå-strømmer fartøy→kjøper for all norsk fangst fra år 2000, med kjøper-organisasjonsnummer og (12 måneder forsinket) verdi. Analysen dekker torsk (inkl. nordøstarktisk), norske fartøy, sluttsedler, årene 2014–15 og 2017–18: 1,68 mill. tonn, ca. 984 000 sedler.

2. **Realisert K er ekstremt presist estimert.** For kystflåtens torskeleveranser (fartøygruppe = fylke × lengdegruppe → kjøper): K_real = 5,912 (2014–15) og 6,022 (2017–18) nats, med bootstrap-standardfeil 0,003 og Miller–Madow-korreksjon +0,002 — neglisjerbar ved N ≈ ½ mill. sedler per periode. Effektivt antall kjøpere: 55–57 av ~390 aktive. Kjedemangfoldet i kystleddet er *stabilt til svakt økende* over perioden.

3. **Geografien er hovedfriksjonen, og den er tallfestet.** 68,4 % av kystvolumet landes i eget fylke, mot 28,6 % forventet under uavhengig ruting: implisitt geografisk friksjonskostnad c_geo = 1,69 nats (log-odds). Residual vertikal binding *innen* eget fylke — der geografien er kontrollert — er I = 0,224 nats, under ln 2-flaggterskelen: kystleddet fremstår relasjonsmessig lite bundet når geografi hensyntas.

4. **Lerøy/Havfisk (2016) er synlig i strømmene som skarp internalisering — kvasi-eksperimentelt.** Havfisks tre GADUS-trålere (identifisert ved navn): effektivt antall kjøpere falt fra 23,5 til 10,3 (−56 %), og andelen levert til Lerøy-systemet (Lerøy Norway Seafoods m.fl., identifisert via Brønnøysund-oppslag på kjøper-orgnr) steg fra 21,0 % til 52,8 %. Kontrollgruppen (konvensjonelle havfiskefartøy 28 m+, autoline) gikk *motsatt* vei: effektive kjøpere 46,7 → 53,9, Lerøy-andel 6,8 % → 8,7 %. Differanse-i-differanse ≈ +30 prosentpoeng internalisering. Samtidig er sektor-K for hele torskekjeden stabil (6,18 → 6,15): integrasjonen viser seg som *realisert* konsentrasjon i de berørte strømmene uten (så langt) strukturelt mangfoldsfall for kjeden — nøyaktig skillet mellom nivå 3 og nivå 1 i rammeverket, og konsistent med et klarert vertikalt oppkjøp uten formell lukking.

5. **α er identifisert fra pris/strøm-responsen — og produkthomogenisering var nøkkelen.** Hovedestimat på homogent produkt (fersk torsk sløyd uten hode, Norges Råfisklag, toveis-FE, 4 907 obs., 277 kjøpere): **α̂ = 0,087 per kr/kg (cluster-SE 0,040, t = 2,2)** — én nat ≈ 11,5 kr/kg, α̂·p̄ = 1,04. Det sammenslåtte utvalget (alle ferskprodukter) ga 0,0405 (t = 1,8); produktheterogenitet attenuerte altså estimatet med en faktor to. Minstepris-IV-en (kap. 6.2) er implementert i shift-share-design med datadetektert prisgulv, men er underpowered i dette vinduet: gulvet binder for bredt til å gi kryss-kjøper-variasjon (F = 3,5). Veien til IV-styrke er presist spesifisert (daglig event-studie rundt gulvendringsdatoer, 2010–2024-panel).

6. **Metodisk konklusjon:** Alle tre nivåene i K-rammeverket, inferensapparatet og kardinaliseringen er demonstrert på reelle, fritt tilgjengelige data i en kjede med et faktisk, klarert vertikalt oppkjøp midt i observasjonsvinduet. Det som i dagligvare-caset måtte kalibreres, er her estimert eller målt.

---

## 1. Hvorfor denne kjeden

Coop/ICA-notatet demonstrerer nivå 1 (struktur-K fra andeler og adjasens) med policy-tyngde, men lenkestrømmene i dagligvare er konfidensielle. Torskekjeden er komplementet: **strømmene er offentlige på transaksjonsnivå**, kjeden har reell vertikal integrasjon (Lerøy-systemet: fangst–mottak–foredling–eksport), institusjonalisert eksklusivitet (pliktsystemet/leveringsplikt for torsketrålere), og et klarert vertikalt oppkjøp — Lerøys overtakelse av Havfisk ASA (trålrederiet) og Norway Seafoods (foredling) i 2016 — midt i dataperioden. Før 2016 var Havfisk og Norway Seafoods separat børsnoterte søsterselskaper i Aker-sfæren med leveringsarrangementer; transaksjonen samlet fangst og foredling under full felles eierkontroll i Lerøy. Kjeden er dermed en naturlig testbenk: predikerer og måler rammeverket det som faktisk skjedde i strømmene?

## 2. Data

| Element | Innhold | Kilde |
|---|---|---|
| Grunndata | Landings- og sluttseddelregisteret koblet med fartøydata; alle norske landinger fra 2000; CSV, NLOD-lisens, daglig oppdatert | Fiskeridirektoratet åpne data [S1] |
| Nøkkelfelt brukt | Mottaker ID (orgnr), Mottaksstasjon, Landingsfylke/-måned, Fartøy ID/-navn/-fylke, Lengdegruppe, Redskap-hovedgruppe, Art (FDIR), Konserveringsmåte, Rundvekt, Beløp/Enhetspris for fisker | [S1] |
| Verdifelt | Frigis 12 måneder etter landing → tilgjengelig for hele analysevinduet | [S2] |
| Kjøpernavn | Oppslag på Mottaker ID (orgnr) mot Enhetsregisteret | Brønnøysund åpne API [S3] |
| Avgrensning | Art ∈ {Torsk, Nordøstarktisk torsk}; norske fartøy; sluttseddeldokument; 2014, 2015, 2017, 2018 (2016 utelatt som transaksjonsår) | — |
| Omfang | 472/420/415/374 kt per år; kyst fersk (α-utvalget): 182–239 kt/år | beregnet |

Aggregeringsnivåer: (a) *lenker*: fartøygruppe (fylke × lengdegruppe × redskaps-hovedgruppe) × kjøper × landingsfylke, med vekt, beløp og seddelantall; (b) *α-data*: kyst (<28 m), fersk/iset, fylke × måned × kjøper; (c) *trål*: fartøynivå for 28 m+ med fartøynavn.

## 3. Realisert K og inferens (kystflåten)

Kobling: fartøygruppe (fylke × lengdegruppe 1–4) → kjøper (orgnr), volumvekter.

| Periode | H(gruppe) | H(kjøper) | eff. kjøpere | K_real | I(gruppe;kjøper) | MM-korr. | bootstrap-SE | N sedler |
|---|---|---|---|---|---|---|---|---|
| 2014–15 | 2,928 | 4,011 | 55 (av 385) | 5,912 | 1,027 | +0,0015 | 0,0027 | 559 663 |
| 2017–18 | 2,992 | 4,049 | 57 (av 390) | 6,022 | 1,019 | +0,0022 | 0,0032 | 424 346 |

Inferens: plug-in-entropi har negativ skjevhet av størrelsesorden (m−1)/(2N) (Miller–Madow), her +0,002 med m ≈ 1 900 lenker — neglisjerbart. Bootstrap (multinomisk på seddelnivå, 200 replikasjoner, lenkevekt fordelt på seddelantall) gir SE ≈ 0,003. Endringen i K mellom periodene (+0,110) er dermed mange titalls standardfeil og reelt — kystleddets mangfold har *økt* svakt. Metoden demonstrerer at K-estimater på registerdata kommer med meningsfull, beregnbar usikkerhet, og at usikkerheten er liten når N er stor.

## 4. Friksjonsdekomponering: geografi mot relasjon

Sinkhorn-inversjon direkte på hele koblingen degenererer her (usammenhengende blokker: mange fartøygrupper og kjøpere deler ingen mulige lenker på tvers av landet), hvilket i seg selv er informativt: geografien setter harde nuller. To robuste mål i stedet:

- **Geografisk friksjon (log-odds):** observert egen-fylke-andel 68,4 % mot 28,6 % under uavhengig ruting gitt kjøperkapasitetenes fylkesfordeling → c_geo = ln(odds_obs/odds_uavh) = **1,69 nats**. Fysisk avstand, ferskfiskens holdbarhet og sesongfiskeriets geografi bærer altså en friksjon på nivå med to halveringer av tilgjengelige veier.
- **Residual binding innen eget fylke:** vektet over fylker er I(gruppe; kjøper | eget fylke) = **0,224 nats** — under ln 2-flaggterskelen. Når geografien er kontrollert, fremstår kystomsetningen relasjonsmessig lite bundet: konsistent med auksjons-/minsteprisinstitusjonene i salgslagene.

## 5. Lerøy/Havfisk 2016: før/etter i faktiske strømmer

Behandlet gruppe: Havfisks tre GADUS-trålere (Gadus Njord, Poseidon, Neptun — entydig navneidentifisert; en delmengde av Havfisk-flåten, valgt for ren identifikasjon). Kontroll: konvensjonelle havfiskefartøy 28 m+ (autolineflåten), som ikke skiftet eier. Lerøy-systemet = kjøpere hvis orgnr slår opp til navn med «Lerøy» eller «Norway Seafoods» (samme anlegg/orgnr før og etter navneskiftet fra Norway Seafoods til Lerøy Norway Seafoods).

| Gruppe | Periode | Volum | Eff. kjøpere e^H | Andel til Lerøy-systemet |
|---|---|---|---|---|
| GADUS (behandlet) | 2014–15 | 27,0 kt | 23,5 | 21,0 % |
| GADUS (behandlet) | 2017–18 | 27,6 kt | **10,3** | **52,8 %** |
| Autoline 28 m+ (kontroll) | 2014–15 | 161,5 kt | 46,7 | 6,8 % |
| Autoline 28 m+ (kontroll) | 2017–18 | 163,1 kt | 53,9 | 8,7 % |
| Alle trålere | 2014–15 | 278,5 kt | 32,1 | 13,1 % |
| Alle trålere | 2017–18 | 241,7 kt | 25,3 | 20,7 % |

Lesning: (i) Behandlingsgruppen halverte kjøperbredden og økte intern-andelen med 31,8 prosentpoeng; kontrollgruppen beveget seg svakt motsatt — differanse-i-differanse ≈ +30 pp internalisering, med uendret totalvolum i begge grupper. (ii) Effekten er synlig også for trålsegmentet samlet, svakere (Lerøy-andelen der reflekterer at flere rederier inngår). (iii) At internaliseringen skjer *fra et allerede koblet utgangspunkt* (Aker-sfærens leveringsarrangementer og pliktsystemet før 2016) gjør spranget mer, ikke mindre, talende: full eierintegrasjon endret rutingatferden markant utover det eksisterende bindinger gjorde.

**Rammeverkets lesning:** Dette er nivå 3-signaturen til «integrasjon uten formell lukking»: realiserte strømmer konsentreres kraftig (K_real for de berørte strømmene faller), mens sektorens K er stabil (6,18 → 6,15) og kystleddets K svakt økende — strukturen har (så langt) ikke lukket seg for andre. Det er nøyaktig det mønsteret grunnlagsartikkelen del 6.2 og 6.4 beskriver for vertikal integrasjon uten lukking, og gapet K_frik − K_real for GADUS-strømmene er den løpende overvåkingsstørrelsen: skulle *andre* fartøysgruppers tilgang til Lerøy-anleggene eller GADUS-fiskens tilgjengelighet for andre kjøpere strammes til (adjasens-nuller), flytter skaden seg til strukturnivået — og da slår terskelapparatet inn.

## 6. α-estimering: logit-ruting på pris

### 6.1 OLS med toveis faste effekter

Modell: innen celle (landingsfylke × måned × år) velger kystflåten kjøper med sannsynlighet ∝ exp(α·pris_j + γ_j); estimert ved vektet toveis-FE-regresjon av ln(volumandel) på pris, cluster-SE på kjøper.

| Utvalg | α̂ | SE | t | 1 nat (kr/kg) | α̂·p̄ | Obs. |
|---|---|---|---|---|---|---|
| Alle ferskprodukter, alle salgslag | 0,0405 | 0,023 | 1,8 | 24,7 | 0,50 | 8 087 |
| **Homogent: sløyd u/hode, Råfisklaget** | **0,0871** | **0,040** | **2,2** | **11,5** | **1,04** | 4 907 |

Produkthomogenisering dobler estimatet og gir signifikans på 5 %-nivå: heterogenitet i tilstand/kvalitet i det sammenslåtte utvalget virket som klassisk målefeil-attenuasjon. Homogent-utvalget er hovedestimatet; α̂·p̄ ≈ 1 er en plausibel lenkenivå-prisfølsomhet. Simultanitet (kapasitetsrasjonering hos høytbetalende kjøpere) kan fortsatt trekke mot null, slik at kardinaliseringen er konservativ.

### 6.2 Minstepris-IV: implementert design, ærlig diagnose

Siden minstepris er felles for alle kjøpere i et salgslag, kan den ikke instrumentere kryss-kjøper-prisvariasjon direkte. Designet er derfor shift-share: **z_jt = eksponering_j(2014) × gulv_t**, der eksponering er kjøperens basisårsandel av volum priset ≤ 1,03 × gulvet, og gulvet detekteres fra dataene som det dominerende prispunktet i nedre halvdel av volumfordelingen per måned (minstepris-transaksjoner klumper seg på eksakte punkter). Interaksjonen overlever både kjøper- og celle-faste effekter.

*Gulvdeteksjonen validerer seg selv:* de detekterte gulvene følger den kjente minstepris-banen for fersk torsk — ca. 10–12 kr/kg (2014), 13–15,5 (2015), 19–24 (2017), 22–25 (2018) — med sesongstruktur (lavere i Lofot-sesongen). Dette bør kryssjekkes mot Råfisklagets rundskriv i publikasjonsversjonen, men mønsteret er umiskjennelig.

*Trinn 1 — månedsdesign (2014–18):* Førstesteget har riktig fortegn (π = 0,32) men er svakt (**F = 3,5**); IV uinformativt. Diagnose: eksponeringen er komprimert — 77 % av kjøperne har over halvparten av basisvolumet nær gulvet. **Minsteprisen binder bredt**, konsistent med kap. 4-funnet om lav residual binding.

*Trinn 2 — powered event-studie (gjennomført):* Full daglig pipeline 2002–2021 (20 år; kjøper-ID er fjernet fra det åpne uttrekket f.o.m. 2022 — se kap. 7): gulvdeteksjon på dagsnivå (7-dagers rullerende median, minst 20 tonn/dag), **79 detekterte gulvendringer** med kjente sprang (f.eks. −5,00 kr april 2002, +3,25 kr oktober 2002, … , +2,00 kr oktober 2021), stacket design med 78 brukbare events, pre-/post-vinduer ±(7–42) dager, forhåndsbestemt binær nær-gulv-eksponering fra pre-vinduet, event-faste effekter, 5 787 kjøper-event-observasjoner, 293 kjøpere. **Førstesteget er nå sterkt: π = 0,41 (SE 0,13), F = 10,1** — eksponerte kjøperes priser løftes mekanisk når gulvet heves, presist estimert.

*Resultatet — og identifikasjonslærdommen:* α_IV = **−0,43** (SE 0,30, t = −1,5). Det negative fortegnet er informativt: gulvhevinger får eksponerte kjøperes *andeler til å falle*, ikke stige. Instrumentet flytter altså ikke bare prisen fiskeren mottar (rutingskanalen, som predikerer +), men også kjøperens etterspurte kvantum direkte — et hevet gulv skviser marginen hos nær-gulv-kjøpere, som rasjonerer innkjøp. **Eksklusjonsrestriksjonen for fisker-rutingslikningen brytes: minstepris er en regulerings-/kostnadsskifter på kjøpersiden, ikke en ren prisskifter i fiskerens valgproblem.** Det svake månedsdesignet skjulte dette; det sterke avslører det. To konklusjoner følger: (i) event-studien leverer i stedet direkte kvasi-eksperimentell evidens for at **gulvet binder kjøperatferd** — førstesteg pluss negativ redusert form er nettopp rasjoneringssignaturen; (ii) korrekt identifikasjon av ruting-α krever en *etterspørselsside*-skifter som løfter kjøpers betalingsvilje og kvantum samtidig — den naturlige kandidaten er en eksport-Bartik (kjøpers destinasjonsmiks i basisår × valutakurs-/handelssjokk per destinasjon), som krever kobling mot eksportdata på foretaksnivå (SSB/tolldata, søknadspliktig tilgang) og derfor ligger utenfor åpne data. Inntil da står det produkthomogene OLS-estimatet (0,087, t = 2,2) som hovedanslag, med rasjoneringsfunnet som selvstendig institusjonelt bidrag.

## 7. Begrensninger

1. **GADUS er en delmengde av Havfisk-flåten** — valgt for entydig navneidentifikasjon; en fullversjon bør koble hele flåtelisten via Fartøy ID og rederiregister.
2. **2016 utelatt** som transaksjonsår; lengre vindu (2010–2024) er rett frem med samme pipeline og ville gitt placebo-tester og trendkontroll.
3. **α-endogenitet**: minstepris-IV er implementert i powered event-design (78 events, F = 10) men identifiserer kjøperrasjonering, ikke ruting (kap. 6.2); eksport-Bartik på foretakskoblede tolldata er den korrekte, søknadspliktige veien.
4. **Kjøper-ID er fjernet fra det åpne uttrekket f.o.m. 2022** (Mottaker ID ~97 % tom i 2022–24) — kjøpernivå-analyser stopper i 2021 med mindre stasjonskode brukes som enhet eller innsyn innvilges; i seg selv et datapolitisk funn verdt å dokumentere.
5. **Sluttseddel måler førstehåndsomsetning**; leddene videre (foredling→eksport) krever kobling mot tolldata/eksportstatistikk for full kjede-K — mulig, men utenfor dette notatet.
6. **Geografifriksjonen** er målt som log-odds på fylkesnivå; en gravitasjonsmodell med faktiske avstander ville skilt avstand fra fylkesgrense-artefakter.
7. **Pliktsystemet** er ikke eksplisitt modellert som adjasens-restriksjon her; det er en naturlig utvidelse der strukturnivået får institusjonelle nuller/friksjoner direkte fra forskrift.

## 8. Konklusjon for artikkelbruk

Notatet leverer det Coop/ICA-caset ikke kunne: nivå 2–3 på ekte strømmer, inferens med reelle standardfeil, et estimert α, og et klarert vertikalt oppkjøp der rammeverkets prediksjon (realisert internalisering uten strukturelt fall) bekreftes kvasi-eksperimentelt med kontrollgruppe. Innarbeidet som torskekjeden i appens katalog; friksjonsmetoden står i grunnlagsartikkelen del 7.4.

---

## Kilder

- [S1] Fiskeridirektoratet, «Fangstdata (seddel) koblet med fartøydata (åpne data)», NLOD. https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/apne-data-fangstdata-seddel-koblet-med-fartoydata — årsfiler: https://register.fiskeridir.no/uttrekk/fangstdata_ÅÅÅÅ.csv.zip
- [S2] Samme side: «Verditall frigis løpende 12 måneder etter landingstidspunktet.»
- [S3] Brønnøysundregistrene, Enhetsregisteret åpne API. https://data.brreg.no/enhetsregisteret/api/enheter/{orgnr}
- [S4] Forskrift om landings- og sluttseddel (landingsforskriften), FOR-2014-05-06-607. https://lovdata.no/dokument/SF/forskrift/2014-05-06-607
- Lerøy Seafood Group, årsrapporter 2016–2017 (Havfisk/Norway Seafoods-transaksjonen); Konkurransetilsynets behandling av ervervet (2016).

## Appendiks: Reproduserbar pipeline

**Nedlasting og aggregering** (per år; filtre: art ∈ {Torsk, Nordøstarktisk torsk}, norske fartøy, sluttseddeldokument, Rundvekt > 0):

```python
# aggreger.py <år> — chunket lesing av ~1 GB CSV (sep=';', encoding='utf-8-sig', decimal=',')
# Output: lenker_<år>.csv  (fartøyfylke, lengdegruppe, redskaps-hovedgruppe, mottaker-orgnr,
#                           mottaksstasjon, landingsfylke, vekt, beløp, n_sedler)
#         alfa_<år>.csv    (landingsfylke, måned, mottaker; kyst <28 m, konservering ∈ {Fersk/ukonservert, Iset})
#         traal_<år>.csv   (fartøy-ID, fartøynavn, redskaps-hovedgruppe, mottaker; lengdegruppe 28 m+)
```

**Analyse:** (1) K, I, Miller–Madow (m−1)/(2N), multinomisk seddel-bootstrap (200 rep.); (2) geografisk log-odds-friksjon og innen-fylke-I; (3) Brønnøysund-oppslag → Lerøy-systemliste; GADUS- og kontrollgruppe-metrikk før/etter; (4) α via vektet toveis-demeaning (celle- og kjøper-FE, 12 iterasjoner) og cluster-SE på kjøper. Fullstendige skript følger datapakken (K-sjomat-datapakke.zip): aggregerte lenkefiler for alle fire år, aggregerings- og analyseskript, kjøpernavn-oppslag.

Nøkkeltall for reproduksjon: totalvolum 472,4/420,2/415,2/374,0 kt (2014/15/17/18); K_real 5,9119/6,0217; I 1,0272/1,0192; GADUS e^H 23,47→10,30, Lerøy-andel 21,0 %→52,8 %; kontroll 46,68→53,92, 6,8 %→8,7 %; c_geo 1,69; innen-fylke-I 0,224; α̂ 0,0405 (0,0230).
