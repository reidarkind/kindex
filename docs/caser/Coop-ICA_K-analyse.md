# K-analyse av Coop/ICA-saken (V2015-24)

## Casestudie-notat med fullstendige beregninger og kilder

*Rettet versjon, 24. november 2026. Første utkast august 2026. Metodegrunnlag: «K-index: grunnlagsartikkel» (november 2026).*

> **Hva er rettet.** Augustutgaven regnet velferdstap og kompenserende synergi som ΔK/α og sammenlignet ΔK med en terskel på 0,10. Begge deler var feil: for fusjoner er velferdseffekten av andre orden i andelene og følger ΔHHI, ikke entropiendringen (grunnlagsartikkelen del 6.1). Kap. 9 og 10 er nå regnet med eksakt fusjonssimulering i multiprodukt-logit (`../../skript/coopica_sim.py`). Kronetallene er om lag en tredel av de gamle, og vurderingen av kompenserende synergi er ikke lenger robust. Strukturtallene i kap. 5–7 står. *Desember 2026:* s̄ i omregningen til kroner følger nå definisjonen i grunnlagsartikkelen tillegg B.2 (s̄ = Σ S\_f²/Σ S\_f, regnet per S₀: 0,273, 0,251 og 0,195 for S₀ = 2, 10 og 30 %) i stedet for en fast s̄ = 0,288. Kronetallene og kostnadskravene i kap. 9 og 10 er 2–13 % høyere enn i novemberutgaven, og casen gir nå samme tall som appen. Friksjonstabellen i kap. 8 er regnet om med samme s̄ per S₀; A-verdiene stiger med 0,00–0,05, og konklusjonen står.

---

## Sammendrag av funn

1. **Oppkjøpet reduserte antallet effektive siloer fra 4,0 til 3,3.** K_struktur for norsk dagligvare falt fra 1,394 nats i 2014 til 1,202 med vedtakets tiltak (ΔK = 0,192). HHI på detaljistleddet steg fra 2 786 til 3 234, en økning på 448 punkter. Det er klart over både EUs trygge havn (over 2 000 med økning under 150) og den amerikanske presumpsjonen (over 1 800 med økning over 100).

2. **De avhjelpende tiltakene reparerte 5–7 prosent av skaden på kjedenivå,** uansett mål: 7 % målt i K, 6,6 % i HHI og 5,5 % i simulert konsumentoverskudd. Salget av 93 butikker (50 til NorgesGruppen, 43 til Bunnpris) var innrettet mot 90 lokale markeder og virket der, men nasjonalt omfordelte det volum inn i eksisterende siloer, halvparten til den største. Salg av alle 93 butikkene til en ny, femte aktør ville reparert om lag 24 %.

3. **«Failing firm»-forsvaret har reell kraft.** Dersom ICAs exit var uunngåelig, gir fire-til-tre-utfallene om lag samme K (1,18–1,20). I simuleringen er oppkjøpet med tiltak om lag 20 % mindre skadelig enn konkurs der butikkene overtas proporsjonalt, fordi NorgesGruppen da ville fått mest. Gitt at ICA måtte ut, var oppkjøpet ikke verre enn alternativene som gjensto i 2015.

4. **Det K-avgjørende veiskillet var 2013, ikke 2015.** ICA/NorgesGruppen-samarbeidet om innkjøp og distribusjon, stanset av Konkurransetilsynet i april 2013 (V2013-6), ville konsentrert grossistleddet (stegentropi 1,275 → 1,010) men bevart fire detaljist-siloer og K = 1,394. Utfallet som fulgte — ICAs exit — ga både grossistkonsentrasjon (1,064) *og* tap av en silo (K = 1,202). Målt i sti-mangfold stanset tilsynet det minste ondet og endte med det største. Dette kvantifiserer presist etterpåklokskapen fra tilsynets tidligere sjeføkonom (NHH, mars 2026): konkurransen i dagligvare ble avgjort for ti år siden, og reparasjon er vanskeligere enn forebygging. Viktige forbehold om informasjonsdeling og kjøpermakt i samarbeidet omtales i kap. 7.

5. **Velferdstap: om lag 1,3–4,4 mrd. kr per år** (2014-marked på 160 mrd. kr, elastisitet 2–4, utenforandel 2–30 %), sentralt anslag 3,0 mrd. kr/år. Tallene er simulert ved faste kostnader og er ikke nedre grenser. Utviklingen 2016–2024 viser at konsentrasjonen ikke er reversert: K i 2024 er 1,176, lavere enn rett etter oppkjøpet.

6. **Kompenserende kostnadsreduksjon: 2,9–8,7 prosent** av Coops kostnader etter fusjonen, sentralt 6,2 % (ε = 2,5, utenforandel 10 %). Det er reduksjonen som ville holdt forbrukerne skadesløse. Om Coop kunne dokumentert det, er åpent; kravet er lavere enn augustutgaven antok, og konklusjonen avhenger nå av elastisiteten.

7. **Friksjonsnivået er estimerbart fra publiserte kilder.** Konkurransetilsynets innkjøpspriskartlegginger 2017–2025 (NorgesGruppen systematisk lavest; forskjeller i enkelttilfeller over 15 prosent tidlig i perioden, betydelig redusert men «ikke uvesentlige» i 2025) kalibrerer friksjonen på leverandør→kjede-lenkene til A ≈ 0,44–0,88 avhengig av elastisitet, prisgap og utenforandel. Bevissikringen i november 2019 er en direkte realisering av rammeverkets «razzia-scenario»; volumdataene derfra ville tillate eksakt Sinkhorn-identifikasjon.

8. **Robusthet.** Strukturtallene og terskelvurderingene er parameterfrie. Tap over 1 mrd. kr/år holder for ε under 5,2–8,7 avhengig av utenforandelen. Vurderingen av kompenserende synergi er ikke robust: med dokumenterbare synergier på 3 % snur den ved ε mellom 3,8 og 5,8. Se kap. 10.

---

## 1. Formål

Notatet anvender K-index på et kjent norsk vedtak for å teste tre ting: (i) om indeksen kan beregnes fra offentlig tilgjengelige data alene, (ii) om den gir vurderinger som skiller seg substansielt fra leddvis HHI-analyse, og (iii) om vurderingene er konsistente med den faglige etterpåklokskapen om saken. Alle tre besvares bekreftende nedenfor.

## 2. Saken: tidslinje

| Tid | Hendelse | Kilde |
|---|---|---|
| Jan 2013 | ICA og NorgesGruppen inngår avtale om samarbeid om innkjøp og distribusjon; ICAs grossistledd skal legges ned. Samtidig varsler Coop og Rema 1000 eget innkjøpssamarbeid. | [K7], [K11] |
| Feb–apr 2013 | Konkurransetilsynet varsler og vedtar midlertidig stans (V2013-6, 19. april 2013). Begrunnelse: koordinerte og ikke-koordinerte virkninger, styrket kjøpermakt for NorgesGruppen, tilgang til konkurransesensitiv informasjon, nedleggelse av ICAs grossistledd. Med samarbeidet ville NorgesGruppen stått for innkjøp tilsvarende 50,4 % av dagligvaremarkedet. | [K7], [K8], [K9] |
| 2013–2014 | ICA svekkes; selskapet varslet selv «dramatisk situasjon» og risiko særlig for distriktsbutikkene uten avtalen. | [K10] |
| 3. okt 2014 | Coop Norge Handel inngår avtale om kjøp av samtlige aksjer i ICA Norge (ca. 550 butikker; omsetning ca. 16,1 mrd. kr i 2013). Coop hadde samtidig opsjonsavtale med NorgesGruppen om videresalg av butikker. | [K1], [K5] |
| 4. mars 2015 | Konkurransetilsynet godkjenner (V2015-24) på vilkår om salg av 93 butikker: 43 til Bunnpris, 50 til NorgesGruppen. Tilsynet identifiserte vesentlig begrenset konkurranse i 90 lokale markeder. | [K1], [K2], [K3] |
| 2017– | Tilsynet kartlegger årlig forskjeller i kjedenes innkjøpspriser; NorgesGruppen systematisk lavest; i enkelttilfeller forskjeller over 15 %. | [K12], [K13], [K14] |
| Nov 2019 | Bevissikring hos flere dagligvareaktører i innkjøpspris-sakskomplekset. | [K15] |
| 2024–2025 | Dagligvarerapporten 2024: NorgesGruppen 43,5 %, Coop 29,2 %, Rema 23,9 %, Bunnpris 3,3 %. Innkjøpsprisforskjellene betydelig redusert siden 2017, men «ikke uvesentlege»; utjevningen har stagnert. | [K4], [K14] |
| Mars 2026 | Tilsynets tidligere sjeføkonom (2016–2020): oppkjøpet i 2015 formet Norges mest konsentrerte dagligvaremarked i Europa med blant de høyeste matprisene; reparasjon pågår og er mye vanskeligere enn forebygging. | [K6] |

## 3. Modell og forutsetninger

**Kjedearkitektur.** Leverandører → grossist/distribusjon → detaljistparaply → forbruker. Norsk dagligvare er kjennetegnet ved *fullstendige vertikale siloer*: hver paraply eier sin distribusjon (ASKO/NorgesGruppen, Coop Norge Handel, Rema Distribusjon), og Bunnpris kjøper inn gjennom en av de store (historisk vekslende mellom NorgesGruppen og Rema; rutes her gjennom ASKO). Kjede→grossist-koblingen er dermed deterministisk, som gir to konsekvenser:

1. Sti-entropien reduseres til detaljistleddets entropi: K = H(detalj) + H(grossist | detalj) = H(detalj) + 0.
2. Totalkorrelasjonen C er på sitt tak: C = H(grossist). Norsk dagligvare er *maksimalt vertikalt kollapset* — hele grossistleddets potensielle mangfold er bundet opp. Dette er i seg selv et hovedfunn: enhver sammenlikning med et land med uavhengig grossistledd ville vist høyere K ved identiske detaljistandeler.

**Struktur-K og lukking.** Siloene innebærer at grossistene ikke leverer til rivalers kjeder (leveringsnekt-ekvivalent adjasens). ICAs exit fjernet en hel silo — en ren stegentropi-effekt i det kollapsede systemet.

**Forenklinger.** (i) Andelsoverføringer ved oppkjøp/remedier beregnes mekanisk (butikk-proporsjonalt) fra 2014-andeler, slik at før/etter-differansen isolerer strukturendringen fra organisk vekst; faktiske 2016- og 2024-tall rapporteres separat. (ii) Leverandørleddet holdes utenfor nivå 1 og behandles som friksjonsmodul i nivå 2. (iii) Netthandel (Oda m.fl.) og grensehandel utelates (< 2 % i perioden).

## 4. Datagrunnlag

| Størrelse | Verdi | Kilde |
|---|---|---|
| Coop markedsandel 2013 | 22,9 % | V2015-24 [K1] |
| ICA markedsandel 2013 | 10,4 % | V2015-24 [K1] |
| NorgesGruppen / Rema / Bunnpris 2014 | 39,9 / 23,1 / 3,4 % | Nielsen-nivå, gjengitt i bransje-/rapportmateriale [K4], [K5]; avrundet |
| Butikker ICA / solgt NG / solgt Bunnpris | ca. 553 / 50 / 43 | V2015-24, NTB/DN [K1], [K2], [K3] |
| Markedsandeler 2016 | NG 43,1; Coop 29,7; Rema 23,4; Bunnpris 3,8 % | Dagligvarerapporten 2018/Nielsen, gjengitt i [K5] |
| Markedsandeler 2024 | NG 43,5; Coop 29,2; Rema 23,9; Bunnpris 3,3 % | Konkurransetilsynets Dagligvarerapport 2024 [K4] |
| Marked (omsetning 2014) | ca. 160 mrd. kr | DN 4.3.2015 [K3] |
| NG innkjøpsandel med ICA-samarbeid | 50,4 % | BAHR-utredning med referanse til V2013-6 [K9] |
| Innkjøpsprisforskjeller | > 15 % i enkelttilfeller (tidlig periode); betydelig redusert, «ikke uvesentlige» (2025) | [K12]–[K14] |
| Elastisitet ε (kjedevalg) | 2–4 (sentralverdi 2,5) | Antatt. Publiserte norske varegruppe-elastisiteter ligger i snitt mellom −0,3 og −0,9; enkeltanslag går ned mot −1,9 (korn) og −2,3 (frukt og bær) (oversikt i [K17]). Kjedevalg-elastisiteten bør overstige varegruppe-elastisiteten, siden kjedesubstitusjon kommer i tillegg, men kildene fastlegger ingen nedre grense på 2. Begge ender er valg. Se kap. 11 |
| Utenforandel S₀ | 2–30 % (sentralt 10 %) | Andelen kjøp som går utenom de fire kjedene (grensehandel, netthandel, servering m.m.). Kalibreringsantakelse; se kap. 9 |

## 5. Nivå 1: K_struktur før og etter

Alle entropier i nats. e^K = effektive siloer. Andeler normalisert.

| Scenario | Andeler (NG/Coop/Rema/[ICA]/BP) | K | e^K | HHI | ΔK vs. 2014 |
|---|---|---|---|---|---|
| **2014, før** | 39,9/22,9/23,1/10,4/3,4 | **1,394** | 4,03 | 0,279 | — |
| 2015 m/ vedtakets tiltak (mekanisk) | 40,8/31,6/23,1/–/4,2 | **1,202** | 3,33 | 0,323 | **0,192** |
| 2015 uten tiltak | 39,9/33,3/23,1/–/3,4 | 1,187 | 3,28 | 0,327 | 0,207 |
| Alt-A: alle 93 butikker til Bunnpris | 39,9/31,6/23,1/–/5,2 | 1,222 | 3,40 | 0,317 | 0,172 |
| Alt-B: alle 93 til ny (femte) aktør | 39,9/31,6/23,1/1,8(ny)/3,4 | 1,256 | 3,51 | 0,315 | 0,139 |
| Alt-C: forbud, ICA består | som 2014 | 1,394 | 4,03 | 0,279 | 0,000 |
| Alt-E: ICA konkurs, proporsjonal omfordeling | 44,6/25,6/25,8/–/3,8 | 1,183 | 3,26 | — | 0,211 |
| **2016 faktisk** | 43,1/29,7/23,4/–/3,8 | 1,187 | 3,28 | 0,330 | 0,207 |
| **2024 faktisk** | 43,5/29,2/23,9/–/3,3 | 1,176 | 3,24 | 0,333 | 0,218 |

**Lesning.**

*Skadeomfang:* ΔK = 0,192 tilsvarer 17,5 % færre effektive siloer (1 − e^(−0,192)). Som vurdering av en fusjon er det ΔHHI som teller: 448 punkter til et nivå på 3 234, klart over EU- og USA-tersklene (grunnlagsartikkelen del 6.1 og 8). Sensitivitetstest der de solgte butikkene antas halvparten av gjennomsnittsstørrelse gir ΔK = 0,199 — konklusjonen er robust for butikkstørrelse.

*Remedievurdering:* Vedtakets tiltak bidro +0,015 nats (K 1,187 → 1,202), 7 % av skaden. Målt i HHI er tallet 6,6 %, og i simulert konsumentoverskudd 5,5 %. Årsaken er strukturell: begge kjøperne var eksisterende siloer, og den største fikk mest. Alt-A (alt til Bunnpris) hadde mer enn doblet remediebidraget (0,035 nats); Alt-B (ny aktør) hadde mer enn firedoblet det (0,069 nats) og redusert ΔK til 0,139 — fortsatt over presumpsjonsnivået, men vesentlig nærmere. Tilsynets egen begrunnelse var lokal («90 lokale markeder») og tiltaket virket etter sin hensikt lokalt; K-analysen viser hva hensikten *ikke* omfattet.

*Failing firm:* Alt-E (konkurs) gir K = 1,183 ≈ oppkjøpsutfallet. Dersom ICAs exit var uunngåelig i 2015, var oppkjøpet ikke målbart verre enn avvikling — et reelt forsvar for V2015-24 isolert sett. Men det flytter tyngden av vurderingen bakover i tid (kap. 7).

*Persistens:* K har fortsatt å falle etter 2015 (1,187 → 1,176), drevet av NorgesGruppens vekst — konsistent med friksjonsfortellingen i kap. 8. Skaden ble ikke konkurrert bort; den har konsolidert seg.

## 6. Vertikal dekomponering

2014: K = H(detalj) + H(grossist) − C = 1,394 + 1,275 − 1,275. Totalkorrelasjonen er lik grossistleddets fulle entropi — den vertikale bindingen er total, og *hele* grossistleddets mangfoldspotensial (e^1,275 ≈ 3,6 effektive grossister) er nøytralisert av silostrukturen. C = 1,275 er nesten dobbelt over flaggterskelen ln 2 ≈ 0,69. Norsk dagligvare hadde altså allerede før 2015 en vertikal bindingsindeks på alarmnivå; oppkjøpet reduserte i tillegg antallet siloer. Merk at leddvis HHI-analyse av detaljistleddet alene (0,279 → 0,323) fanger det siste, men er per konstruksjon blind for det første.

## 7. Grossistleddet: samarbeidssaken (2013) mot oppkjøpet (2015)

| Utfall | H(grossist) | K (detaljist-sti) | Kommentar |
|---|---|---|---|
| 2014 status quo | 1,275 | 1,394 | fire grossister, fem paraplyer |
| ICA/NG-samarbeid gjennomført | 1,010 | **1,394** | tre grossister, ICA rir ASKO — men fire uavhengige detaljist-siloer bevart |
| Faktisk utfall (oppkjøp m/ tiltak) | 1,064 | **1,202** | tre grossister *og* tap av silo |

Samarbeidet ville konsentrert grossistleddet omtrent like mye som oppkjøpet endte med å gjøre (1,010 mot 1,064) — men bevart K. Det faktiske hendelsesforløpet ga begge skadene. Målt i sti-mangfold stanset tilsynet i 2013 det alternativet som ville bevart 0,19 nats mer enn utfallet som fulgte.

**Nødvendige forbehold, uttalt tydelig:** V2013-6 hvilte også på hensyn K ikke måler: NorgesGruppens tilgang til konkurransesensitiv informasjon om en rival (omsetning, lagerutvikling), styrket kjøpermakt mot leverandørene (50,4 % innkjøpsandel), og koordineringsfare. Dette er reelle skader utenfor sti-mangfoldsdimensjonen, og K-analysen *feller* derfor ikke 2013-vedtaket. Det analysen etablerer er svakere, men viktig: beslutningsrekken 2013–2015 manglet et felles kvantitativt mål som kunne holdt kjedemangfoldet opp mot informasjons- og kjøpermaktshensynene, og sekvensen endte i det utfallet som var dårligst på den dimensjonen som lar seg måle. Tilsynets tidligere sjeføkonoms formulering — at konkurransen ble avgjort for ti år siden [K6] — får her et presist tallmessig innhold: valgrommet som fantes i 2013 (K = 1,394-utfall tilgjengelig) var borte i 2015 (alle gjenværende utfall K ≈ 1,18–1,26).

## 8. Nivå 2: Friksjonskalibrering fra innkjøpspriskartleggingene

Innkjøpsprisforskjellene [K12]–[K14] er de facto-friksjoner på leverandør→kjede-lenkene: rivalene betaler mer enn NorgesGruppen for samme varer. Med logit-ruting er friksjonskostnaden α·Δp = ε/(1−s̄) · (Δp/p) og A = e^(−α·Δp), med s̄ = Σ S\_f²/Σ S\_f per S₀ som i kap. 9 (grunnlagsartikkelen tillegg B.2; 0,273, 0,251 og 0,195 for S₀ = 2, 10 og 30 %):

| Δp/p | S₀ | ε = 2,0 | ε = 2,5 | ε = 4,0 |
|---|---|---|---|---|
| 15 % (tidlig periode, enkelttilfeller) | 2 % | A = 0,66 | A = 0,60 | A = 0,44 |
| | 10 % | A = 0,67 | A = 0,61 | A = 0,45 |
| | 30 % | A = 0,69 | A = 0,63 | A = 0,47 |
| 5 % (illustrativt, sen periode) | 2 % | A = 0,87 | A = 0,84 | A = 0,76 |
| | 10 % | A = 0,88 | A = 0,85 | A = 0,77 |
| | 30 % | A = 0,88 | A = 0,86 | A = 0,78 |

Lesning: i tilfellene med 15 % prisgap opererte rivalenes lenker til de aktuelle leverandørene med om lag 30–55 % «stengningsgrad» relativt til NorgesGruppens. Dette gir en strukturell drivkraft mot ytterligere andelskonsentrasjon — konsistent med observert utvikling (NG 39,9 % → 43,5 %) og med at K har fortsatt å falle etter 2015. Kartleggingenes reduserte gap over tid tilsier fallende friksjon, men 2025-rapporten [K14] viser at utjevningen har stagnert på et «ikke uvesentlig» nivå.

**Sinkhorn-identifikasjon:** Kartleggingene publiserer ikke lenkevise volumstrømmer, så full identifikasjon av friksjonsmatrisen kan ikke gjøres fra åpne kilder. Bevissikringen i november 2019 [K15] innebærer imidlertid at leverandørreskontro og strømdata foreligger hos tilsynet. Metoden i grunnlagsartikkelen del 7.4 (sats 19 og 20: Sinkhorn-faktorisering med gruppeinterne lenker som friksjonsfrie ankre) er direkte anvendbar på det materialet. Den gir estimert A per leverandør–kjede-lenke og et implisert prisgap −ln A/α i forhold til ankrene, uten behov for prisdata. To betingelser må holde: ankerlenkene må binde sammen alle leverandører og kjeder i én sammenhengende graf, og ankrene må faktisk være de minst hemmede lenkene. Med siloer der hver leverandør bare har gruppeinterne ankre mot én kjede, er grafen ikke sammenhengende; da trengs minst ett anker på tvers per kjede, for eksempel en lenke der prisene er kjent å være like, og ellers gir metoden bare kryssforholdene. Dette er et konkret, gjennomførbart forslag til tilsynet.

## 9. Velferdstap og kompenserende kostnadsreduksjon

**Metode.** Fusjonen simuleres i multiprodukt-logit med de fire–fem kjedegruppene som bedrifter (grunnlagsartikkelen tillegg B.2, med modellen og beviset i del 7.5). Hver gruppes type identifiseres fra 2014-andelene og utenforandelen S₀. ICAs type legges til Coop, minus de solgte butikkene, og likevekten løses på nytt. Endringen i konsumentoverskudd per forbruker er α·ΔCS = ln(A_etter/A_før). Omregnet til kroner:

ΔW = M/(1 − S₀) · (1 − s̄)/ε · |α·ΔCS|

med M = 160 mrd. kr (2014), s̄ = Σ S\_f²/Σ S\_f over 2014-andelene av total etterspørsel (tillegg B.2; 0,273, 0,251 og 0,195 for S₀ = 2, 10 og 30 %) og ε som kjedevalgselastisitet. Skript: `../../skript/coopica_sim.py`; `../../skript/fusjonssimulering.py` gjenskaper tabellene med motorens algoritme.

**Simulert endring i konsumentoverskudd** (α·ΔCS, nats per forbruker):

| Scenario | S₀ = 2 % | S₀ = 10 % | S₀ = 30 % |
|---|---|---|---|
| Uten tiltak | −0,078 | −0,059 | −0,030 |
| Vedtaket (93 butikker solgt) | −0,073 | −0,056 | −0,028 |
| Alt-A: alle 93 til Bunnpris | −0,061 | −0,047 | −0,024 |
| Alt-B: alle 93 til ny aktør | −0,059 | −0,045 | −0,023 |
| ICA konkurs, butikker overtatt proporsjonalt | −0,092 | −0,070 | −0,036 |
| ICA nedlagt, butikker forsvinner | −0,175 | −0,144 | −0,092 |

**Velferdstap ved vedtaket** (mrd. kr/år, 2014-kroner):

| | ε = 2 | ε = 2,5 | ε = 3 | ε = 4 |
|---|---|---|---|---|
| S₀ = 2 % | 4,4 | 3,5 | 2,9 | 2,2 |
| S₀ = 10 % | 3,7 | **3,0** | 2,5 | 1,9 |
| S₀ = 30 % | 2,6 | 2,1 | 1,7 | 1,3 |

Augustutgaven oppga 5,5–12,4 mrd. kr/år med sentralt anslag om lag 9. Den brukte ΔK/α, som overvurderer fusjonseffekter fordi entropiendringen er av første orden i andelene mens velferdseffekten er av andre (grunnlagsartikkelen del 6.1).

Simuleringen holder kostnadene faste. Den fanger altså ikke synergier, og heller ikke at NorgesGruppen og Coop kan ha fått bedre innkjøpsvilkår. Tallene er modellanslag, ikke nedre grenser.

**Kompenserende kostnadsreduksjon.** Hvor mye måtte Coops marginalkostnad falle etter fusjonen for at forbrukerne skulle stått like godt? Løst eksakt i simuleringen, som andel av pris:

| | ε = 2 | ε = 2,5 | ε = 3 | ε = 4 |
|---|---|---|---|---|
| S₀ = 2 % | 8,7 % | 6,9 % | 5,8 % | 4,3 % |
| S₀ = 10 % | 7,8 % | **6,2 %** | 5,2 % | 3,9 % |
| S₀ = 30 % | 5,8 % | 4,6 % | 3,8 % | 2,9 % |

Reduksjonen gjelder hele Coop etter fusjonen, om lag 32 % av markedet. Coops anførte gevinster var volum- og nettverkskomplementaritet [K5]. Om de nådde 3–9 % av kostnadene, kan ikke avgjøres fra åpne kilder.

## 10. Sensitivitet

**Parameterfritt:** strukturtallene i kap. 5–7, ΔHHI på 448 punkter, remediebidraget på 5–7 % og at Alt-B ville reparert om lag fire ganger så mye som vedtaket. Disse avhenger ikke av ε eller S₀.

**Skalerer, men flipper ikke i rimelig intervall:** tapets størrelsesorden. Tapet ved vedtaket er over 1 mrd. kr/år for ε under 8,7 (S₀ = 2 %), 7,5 (S₀ = 10 %) eller 5,2 (S₀ = 30 %). Innenfor det antatte intervallet 2–4 er «tap i milliardklassen» godt begrunnet, men ikke ved høy elastisitet kombinert med høy utenforandel. Nedre grense på 2 er en antakelse, ikke dokumentert i [K17] (se kap. 11, punkt 1).

**Kan flippe:** vurderingen av kompenserende synergi. Vedtaket «stryker» når dokumenterbare synergier er lavere enn kravet i tabellen over. Grensen for ε der dommen snur:

| Dokumenterbare synergier | S₀ = 10 % | S₀ = 30 % |
|---|---|---|
| 2 % av pris | ε < 7,8 | ε < 5,8 |
| 3 % av pris | ε < 5,2 | ε < 3,8 |
| 5 % av pris | ε < 3,1 | ε < 2,3 |

Augustutgaven konkluderte med at dommen bare snudde «i et hjørne». Det holder ikke. Med 3 % synergier snur den innenfor det elastisitetsintervallet notatet selv bruker.

**Friksjonsmodulen (kap. 8)** avhenger lite av S₀ (A endres med høyst 0,04 fra S₀ = 2 % til 30 %): den kvalitative konklusjonen om vesentlig de facto-friksjon på rivalenes leverandørlenker i tidlig periode holder for ε mellom 2 og 4.

## 11. Begrensninger og forbehold

1. **Elastisiteten er antatt, ikke identifisert.** Publiserte norske varegruppe-elastisiteter ligger i snitt under 1 i absoluttverdi, med enkeltanslag opp mot 2,3 ([K17]). Kjedevalg-elastisiteten bør være høyere, siden substitusjon mellom kjeder kommer i tillegg til substitusjon mellom varegrupper, men kildene gir ingen dokumentert nedre grense på 2. Intervallet 2–4 er et valg i begge ender. Full identifikasjon ville kreve diversjonsrate- eller etterspørselsestimering på kjedenivå (metodisk presedens for norsk dagligvare: [K18]). Alle kronetall og synergikrav skalerer om lag i 1/ε og avhenger av utenforandelen S₀; strukturtallene i kap. 5–7 er parameterfrie.
2. **Mekanisk andelsoverføring.** Butikk-proporsjonal omfordeling ignorerer formats- og beliggenhetsforskjeller; sensitivitetstesten viser lav følsomhet, men en fullversjon bør bruke butikkomsetning fra vedtakets vedlegg (delvis konfidensielt). Grunnlagsartikkelen tillegg B (sats B2) gir i tillegg modellkonsistent *likevektsoppdatering* av andeler fra samme datagrunnlag (typer identifiseres fra andelene, likevekten løses på nytt) — en naturlig raffinering av de mekaniske scenariene i kap. 5.
3. **Statisk analyse.** Entry (Oda, ev. utenlandske aktører), formatendringer og organisk dynamikk fanges ikke; 2016/2024-tallene viser dog at ingen slik dynamikk har reversert K-fallet på ti år.
4. **Failing firm.** Alt-C (ICA består) kan ha vært urealistisk gitt ICAs økonomi [K5], [K10]; kap. 5 og 7 behandler dette eksplisitt, og konklusjonen om 2013 som det reelle veiskillet er formulert nettopp for å være robust for denne innvendingen.
5. **K måler ikke alt.** Informasjonsdeling, kjøpermakt mot leverandører og koordineringsfare — kjernen i V2013-6 — ligger utenfor indeksen og må veies ved siden av, ikke i, K-tallene. Notatet påstår ikke at V2013-6 var feil; det påstår at sekvensen manglet et kjedemangfoldsmål og at utfallet ble deretter.
6. **Andelskilder.** Nielsen/NIQ-tall er innrapporterte og ikke lenger offentliggjort direkte [K16]; vedtaks- og rapporttall er brukt der de finnes.

## 12. Konklusjon for artikkelbruk

Caset gir tre poenger: (i) K og tilhørende tall kan beregnes for en reell sak fra åpne kilder alene; (ii) indeksen tilfører det leddvis HHI ikke viser, nemlig den vertikale bindingen (I = 1,275, alle grossistledd låst i siloer) og den kontrafaktiske menyen i kap. 5 og 7. Selve fusjonen flagges like godt av ΔHHI; (iii) tallene gir etterpåklokskapen innhold: tiltakene reparerte 5–7 %, et krav om ny aktør ville reparert om lag 24 %, og valgrommet fra 2013 var borte i 2015. Kronetallene i kap. 9 er modellanslag med bred usikkerhet, og vurderingen av kompenserende synergi er åpen.

---

## Kilder

- [K1] Konkurransetilsynet, Vedtak V2015-24 Coop Norge Handel AS – ICA Norge AS (offentlig versjon). https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2015-24-coop-norge-handel-as-ica-norge-as-offentlig-versjon-av-vedtak.pdf
- [K2] Coop Norge/NTB, «Coop har fullført kjøpet av ICA Norge», 13.4.2015. https://kommunikasjon.ntb.no/pressemelding/7977495/coop-har-fullfort-kjopet-av-ica-norge?publisherId=89490
- [K3] Dagens Næringsliv, «Coop får kjøpe Ica-butikkene», 4.3.2015. https://www.dn.no/dagligvare/rema/coop/konkurransetilsynet/coop-far-kjope-ica-butikkene/1-1-5323634
- [K4] Konkurransetilsynets Dagligvarerapport 2024, gjengitt i Finansavisen 11.4.2025. https://www.finansavisen.no/handel/2025/04/11/8257472/rema-tar-mest-markedsandeler
- [K5] Melding om foretakssammenslutning Coop/ICA (offentlig versjon, 2014) og Virke-rapport «Konkurranse i dagligvaremarkedet» (med Dagligvarerapporten 2018/Nielsen-tall for 2016). https://konkurransetilsynet.no/wp-content/uploads/2014/11/Offentlig-versjon-Coop-Ica.pdf ; https://www.regjeringen.no/contentassets/4c26f095eaaa4f9c9d001762f78bcc72/virke-dagligvare---vedlegg.pdf
- [K6] NHH Bulletin, «Konkurransen i dagligvare ble avgjort for ti år siden», mars 2026 (forfatter: professor, sjeføkonom i Konkurransetilsynet 2016–2020). https://www.nhh.no/nhh-bulletin/artikkelarkiv/2026/mars/konkurransen-i-dagligvare-ble-avgjort-for-ti-ar-siden/
- [K7] Nationen/NTB, «Konkurransetilsynet stanser Icas avtale med Norgesgruppen», 26.2.2013. https://www.nationen.no/norgesgruppen/distribusjon/dagligvarehandel/konkurransetilsynet-stanser-icas-avtale-med-norgesgruppen/s/23-148-13968807
- [K8] Dagens Næringsliv, «Stopper Norgesgruppen og Ica» (V2013-6, midlertidig stans 19.4.2013). https://www.dn.no/stopper-norgesgruppen-og-ica/1-1-1116437
- [K9] Advokatfirmaet BAHR, «Dagligvareleverandørenes prisdiskriminering 2004–2022» (utredning, 2022), med referanser til V2013-6 og tallet 50,4 %. https://bahr.no/content/uploads/2022/09/Dagligvareleverandorenes-prisdiskriminering-2004-2022.pdf
- [K10] Avisa Hordaland/NPK-NTB, om ICAs situasjon og utsatt behandling. https://www.avisa-hordaland.no/konkurransetilsynet-utset-behandlinga-av-ica-norgesgruppen-avtalen/s/5-132-241431
- [K11] Nettavisen, «ICA og NorgesGruppen dropper frukt og grønt», 13.3.2013. https://www.nettavisen.no/nyheter/ica-og-norgesgruppen-dropper-frukt-og-gront/s/12-95-3588212
- [K12] Konkurransetilsynet, «Mindre forskjeller i dagligvarekjedenes innkjøpspriser» (kartlegging 2022). https://konkurransetilsynet.no/mindre-forskjeller-i-dagligvarekjedenes-innkjopspriser/
- [K13] Konkurransetilsynet, «Dagligvare: Forskjeller i innkjøpspriser ytterligere redusert» (kartlegging 2023). https://konkurransetilsynet.no/dagligvare-forskjeller-i-innkjopspriser-ytterligere-redusert/
- [K14] Konkurransetilsynet, «Daglegvare: Forskjellar i innkjøpsprisar nær uendra frå fjoråret» (kartlegging 2025). https://konkurransetilsynet.no/daglegvare-forskjellar-i-innkjopsprisar-naer-uendra-fra-fjoraret/
- [K15] Menon Economics for Nærings- og fiskeridepartementet, «Årsaker til forskjeller i innkjøpspriser» (om bevissikringen november 2019 og forskjeller over 15 %). https://www.regjeringen.no/globalassets/departementene/nfd/dokumenter/vedlegg/rapport-arsaker-innkjopspriser.pdf ; https://menon.no/nyheter/menon-kartlagt-mulige-arsaker-forskjeller-innkjopspris-norsk-dagligvare/
- [K16] Nettavisen, om NielsenIQ-andelene og innrapportering, mars 2026. https://www.nettavisen.no/okonomi/na-kiwi-drar-fra-rema/s/5-95-2936335
- [K17] Miljødirektoratet (2019), «Effekter av prisregulerende virkemidler rettet mot mat» (M-1492), med gjennomgang av norske priselastisiteter for matvaregrupper: snitt mellom −0,3 (melk) og −0,9 (storfe/lam, frukt og bær), største anslag −2,34 (frukt og bær); for enslige uten barn fisk −1,29, korn −1,35 og frukt −2,34 (studier segmentert på husholdningstype). https://www.miljodirektoratet.no/globalassets/publikasjoner/m1492/m1492.pdf
- [K18] SNF Arbeidsnotat 24/2010, empirisk undersøkelse med diversjonsrater og kritisk tap-analyse for et lokalt norsk dagligvaremarked (metodisk presedens for kjedenivå-substitusjon). https://snf.no/media/svynowee/a24_10_-1.pdf

---

## Appendiks: Beregningskode (Python, reproduserbar)

```python
import numpy as np

def H(p):
    p = np.array(p, float); p = p / p.sum(); q = p[p > 0]
    return -(q * np.log(q)).sum()

# --- Nivaa 1: K_struktur, detaljistledd ---
pre = [39.9, 22.9, 23.1, 10.4, 3.4]        # NG, Coop, Rema, ICA, Bunnpris (2014)
K_pre = H(pre)                              # 1.394, e^K = 4.03

per_butikk = 10.4 / 553
til_NG, til_BP = 50 * per_butikk, 43 * per_butikk
til_Coop = 10.4 - til_NG - til_BP
post_vedtak = [39.9 + til_NG, 22.9 + til_Coop, 23.1, 3.4 + til_BP]   # K = 1.202
post_uten   = [39.9, 33.3, 23.1, 3.4]                                # K = 1.187
alt_A = [39.9, 22.9 + til_Coop, 23.1, 3.4 + til_NG + til_BP]         # K = 1.222
alt_B = [39.9, 22.9 + til_Coop, 23.1, 3.4, til_NG + til_BP]          # K = 1.256
rest = np.array([39.9, 22.9, 23.1, 3.4])
alt_E = rest + rest / rest.sum() * 10.4                              # K = 1.183
k2016 = [43.1, 29.7, 23.4, 3.8]                                      # K = 1.187
k2024 = [43.5, 29.2, 23.9, 3.3]                                      # K = 1.176

# --- Vertikal dekomponering (siloer => C = H(grossist)) ---
gross_pre = [39.9 + 3.4, 22.9, 23.1, 10.4]          # H = 1.275
gross_samarbeid = [39.9 + 3.4 + 10.4, 22.9, 23.1]   # H = 1.010
gross_oppkjop = [39.9 + 3.4 + til_NG, 22.9 + til_Coop, 23.1]  # H = 1.064

# --- sbar per S0 etter grunnlagsartikkelen tillegg B.2 (kap. 8, 9 og 10) ---
def sbar(S0, andeler=pre):
    S = np.array(andeler, float); S = S / S.sum() * (1 - S0)
    return (S**2).sum() / S.sum()          # 0.273, 0.251, 0.195 for S0 = 0.02, 0.10, 0.30

# --- Nivaa 2: friksjon fra innkjoepsprisgap ---
def friksjon(eps, dp, S0):
    c = eps / (1 - sbar(S0)) * dp          # alpha * dp
    return c, np.exp(-c)                   # A; f.eks. (2.5, 0.15, 0.10) -> A = 0.606

# --- Kardinalisering (kap. 9 og 10) ---
# Velferdstap og kompenserende kostnadsreduksjon regnes med fusjonssimulering i
# skript/coopica_sim.py, med sbar(S0) over.
```
