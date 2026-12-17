# Grossisttilgang for uavhengige dagligvarebutikker: hva Kindex kan vise

Desember 2026. Undersøkelse og forslag. Appen og katalogen er ikke endret.

**Spørsmålet.** Kan Kindex vise markedet for grossisttilgang til uavhengige dagligvarebutikker i Norge? Hvilke fakta er sikre, hva viser K-index med og uten stengte lenker, og hvilken form bør det få i appen?

**Kort svar.** Faktaene er godt dokumentert, men de uavhengige butikkene er svært små. Konkurransetilsynet finner ingen annen detaljist enn Bunnpris med over 0,25 % av markedet. Strukturelt er stengningen fra Coop og Rema *usynlig* i K-index: lenkene ville vært døde uansett, fordi grossistene til Coop og Rema bare har volum til sine egne kjeder. K endrer seg bare når volum faktisk flytter, og da med under 0,02 nats ved 1 % andel. Det som synes, er kundemøtt HHI for de uavhengige: 10 000 i dag (én grossist), om lag 4 900 hvis de kan kjøpe fra alle tre. Klagen fra butikkeieren gjelder dessuten pris (listepris uten forhandling). Det er friksjon, ikke stengning, og krever strøm- og prisdata. Anbefalingen er et scenario med forklaring (c) nå. En sak i saksbiblioteket (b) bør vente til forskriften om fullsortimentsgrossister er vedtatt.

**Skript.** `skript/forskning/grossisttilgang.ts` regner tallene i del 3 med regnemotoren på en kopi av `web/public/katalog/dagligvare/2025.json`. Kjøringen står øverst i skriptet.

---

## 1. Utløseren

Nettavisen skrev 13. desember 2026 om Fudi, en uavhengig butikk med asiatisk mat [1]. Daglig leder Mathias Havgar sier dette:

- Fudi kjøper norsk Imsdal-vann i Sverige til halv pris eller mindre.
- Coca-Cola, Pepsi og Fanta koster om lag en tredel i Sverige.
- I praksis kan Fudi bare kjøpe fra Asko (NorgesGruppen). Fudi får «en listepris mer eller mindre».
- Coop og Rema selger ikke til Fudi. Fudi snakket med Kolly (Rema 1000-systemet) for et par år siden, uten avtale.
- Sverige har uavhengige spesialgrossister for godteri, snacks og drikke. Der kan kjøperen forhandle.
- Bama har om lag 80 % av frukt og grønt. Fudi kjøper ingenting fra Bama.
- De tre kjedegruppene har om lag 95 % av markedet.

Dette er påstander fra butikkeieren. Kjedene svarte i samme sak [1]:

- NorgesGruppen: Asko er en åpen grossist som også betjener uavhengige. «Likebehandling er ikke ensbetydende med identiske priser.» Volum, leveringsmønster og kostnader kan gi ulike vilkår.
- Coop: Ingen formelle hindre, men det krever avtaler med tilfredsstillende og forutsigbare vilkår.
- Rema 1000: Positiv til å ta opp igjen dialogen. Rema har en grossistavtale med Oda.
- Bama: Leverer til om lag 3 000 butikker og er åpen for å selge til uavhengige.

Artikkelen sier også at Asko har kjøpt over halvparten av den asiatiske spesialgrossisten Mandarinen. Tallet på 80 % for Bama har vi ikke funnet i noen annen kilde.

## 2. Fakta

### 2.1 Imsdal

- Imsdal eies av Ringnes. Norsk kildevann AS i Imsdalen ble en del av Ringnes i 1990. Ringnes eies av danske Carlsberg, som ble eneeier i 2004 [2].
- Ringnes tapper vannet ved kilden ved foten av Rondane [3].
- Ringnes kunngjorde i september 2024 at selskapet overlater distribusjonen til butikk til kjedenes grossister [4, s. 13]. Departementet skriver at Diplom-Is (2023) og Ringnes (2024) var to av de siste uavhengige leverandørene med eget distribusjonssystem [5, s. 8].
- Imsdal når altså norske butikker gjennom Asko, Coop Norge Handel og Rema Distribusjon. En uavhengig butikk uten avtale med Coop eller Rema får Imsdal fra Asko, eller kjøper i Sverige.

### 2.2 De uavhengiges andel

- Konkurransetilsynet oppgir 2025-andelene NorgesGruppen 43,5 %, Coop 29,2 %, Rema 1000 24,0 % og Bunnpris 3,4 % [6, s. 25]. Summen er 100,1 % på grunn av avrunding. Tilsynet samler bare inn tall fra disse fire.
- Departementet skriver at det ikke finnes andre mindre detaljister enn Bunnpris med over 0,25 % nasjonal andel [5, s. 25].
- NIQs restpost «Øvrige» i tradisjonell dagligvare var 0,0–0,2 % i 2014–2019 (Dagligvarefasiten, allerede i `data/andelsanslag.csv`).
- Hele dagligvaremarkedet var 280,4 mrd. kr i 2025, mot 238,5 mrd. kr i tradisjonelle dagligvarebutikker [7]. Differansen (om lag 15 %) er kiosk, servicehandel, netthandel og andre kanaler. Mye av dette eies også av kjedene. Det er ikke et mål på de uavhengige.

Konklusjon: de uavhengige butikkene er godt under 1 % av markedet slik kilden måler det. Fudi har to butikker, i Asker og Oslo, og en nettbutikk [5, s. 19].

### 2.3 Hvem grossistene leverer til

| Grossist | Leverer til utenforstående? | Kilde |
| --- | --- | --- |
| Asko (NorgesGruppen) | Ja, i stor skala: Bunnpris, Foodora Market, Snarkjøp, Fudi m.fl. Bunnpris får også NorgesGruppens egne merkevarer. | [4, s. 23], [5, s. 17–19], [6, s. 14] |
| Rema Distribusjon (Reitan) | Ja, i stor skala, men flere opplever at Rema ikke er interessert i små aktører. Har tidligere levert til Bunnpris. Ny femårsavtale med Oda fra februar 2026. Kolly er Remas storhusholdningsgrossist. | [4, s. 23], [5, s. 18] |
| Coop Norge Handel | I liten skala. «Coop Distribusjon [tilbyr] ikke tjenester til eksterne aktører» (departementet). Coop har ikke inngått avtaler med konkurrerende detaljister i stor skala. | [4, s. 23], [5, s. 27] |

Menon intervjuet detaljister for departementet i 2024. Ingen sa at de var nektet tilgang [4, s. 3]. Flere små detaljister sa at Asko er det eneste reelle alternativet. Flere tror de betaler mer hos Asko enn NorgesGruppens egne butikker, fordi hyllepris hos Kiwi kan være lavere enn deres innkjøpspris [4, s. 23–26]. Bunnpris mener selv at den får samme vilkår som NorgesGruppens butikker [4, s. 25].

Påstanden «Rema og Coop selger ikke til utenforstående» stemmer dermed for Coop, men ikke for Rema som helhet. Rema selger til Oda og har solgt til Bunnpris. Den stemmer for Fudi.

### 2.4 Konkurransetilsynet og departementet

**Innkjøpspriser 2019–2025.** Tilsynet har kartlagt forskjeller i innkjøpspriser til NorgesGruppen, Coop og Rema hvert år siden 2017. I 2019 fant tilsynet at NorgesGruppen «jevnt over» får bedre betingelser enn Coop og Rema [8]. I rapporten for 2025 er funnet det samme, men forskjellene er «betydelig redusert siden 2017» [6, s. 10]. Tilsynet ser det ikke som et mål at innkjøpsprisene blir like [6, s. 10]. Kartleggingen dekker bare de tre kjedene, ikke uavhengige butikker.

**Forbud mot prisforskjeller, 2022–2025.** Departementet sendte et forbud mot usaklige forskjeller i innkjøpspriser på høring i 2022 og et nytt forslag i desember 2023. Det nye forslaget omfattet også grossister [9]. Tilsynet mente i februar 2024 at en forskrift ikke var egnet til å løse problemene for små detaljister. Håndheving ville bare treffe én avtale om gangen, og en markedsetterforskning ville passe bedre [10]. Regjeringen gikk 3. oktober 2025 bort fra forbudet. Den viste til «betydelig usikkerhet» og risiko for høyere priser [9].

**Markedsetterforskning.** Verktøyet trådte i kraft 1. juli 2025 og gjelder også dagligvare [11]. Vi har ikke funnet at tilsynet har åpnet en markedsetterforskning i dagligvare.

**Forskrift om fullsortimentsgrossister, 2026.** Departementet sendte 18. september 2026 et forslag på høring [5, 12, 13]. Kjernen:

- Gjelder fullsortimentsgrossister kontrollert av en kjede med minst 20 % nasjonal andel. Det treffer Asko, Coop Norge Handel og Rema Distribusjon.
- Detaljister med under 5 % nasjonal andel får rett til tilgang «på ikke-diskriminerende og rimelige vilkår» [5, s. 90–91]. Tilgangen dekker sortiment, også kjedenes egne merkevarer, logistikk og distribusjon.
- Ikke-diskriminerende betyr at like tilfeller behandles likt. Ulike vilkår er lov ved saklige grunner, for eksempel størrelse, beliggenhet og kostnader [5, s. 49]. Rimelig betyr kostnad pluss en rimelig fortjeneste [5, s. 50].
- Avslag skal begrunnes skriftlig. Detaljisten kan klage til Konkurransetilsynet.
- Forbud mot konkurranseskadelig favorisering av egne merkevarer.
- Fristen er 18. desember 2026 i pressemeldingen [12], men 18. januar 2027 på høringssiden [13]. Det bør sjekkes.

Butikkeieren ønsker et tallfestet tak på prisforskjellene, rundt 3 % [1]. Forslaget har ikke noe tall.

**Grossistleddet i tall.** Med Menons omsetningstall for 2023 beregner departementet grossistandeler på 46,2 % (NorgesGruppen), 34,5 % (Coop) og 19,3 % (Rema), og HHI om lag 3 700 [5, s. 28]. Det er nær, men ikke lik, kjedeandelene. Katalogen setter i dag grossistandelen lik egen kjedes andel.

### 2.5 Sverige

- Fire integrerte fullsortimentsgrossister: Ica, Axfood, Coop og Lidl, med til sammen over 94 % i 2022 [4, s. 14].
- Bare Axfoods grossist Dagab Inköp & Logistik selger til butikker som ikke er eid av eller knyttet til Axfood [14, s. 17]. Sverige har altså én åpen fullsortimentsgrossist. Norge har Asko og delvis Rema Distribusjon.
- Konkurrensverket konkluderer med at tilgang til en fullsortimentsgrossist er avgjørende for å konkurrere som detaljist [4, s. 30].
- Påstanden om uavhengige svenske spesialgrossister for godteri, snacks og drikke har vi ikke funnet i en kilde utover artikkelen.

Prisforskjellen på Imsdal og brus er en sammenligning av innkjøpspriser mellom land. Avgifter (sukkeravgift, emballasjeavgift), merverdiavgift og importvernet kan forklare deler av den. Kindex har ikke data om dette.

### 2.6 Bama

- Bama Gruppen eies av NorgesGruppen (46 %), AS Banan (34 %) og Rema Industrier (20 %) [15]. Katalogen har allerede Bama på leverandørleddet med disse eierbindingene (46 % og 20 %).
- Menon (2020) fant at nær 80 % av grossistomsetningen kom fra 20 foretak, alle helt eller delvis eid av de tre kjedegruppene, Bama medregnet [5, s. 27]. Det er grossistleddet samlet, ikke Bamas andel av frukt og grønt.
- Bamas andel på 80 % av frukt og grønt er ikke verifisert.

### 2.7 Mandarinen

Asko meldte 17. januar 2025 erverv av enekontroll over Mandarinen Import & Engros og Mandarinen Oslo [16]. Mandarinen er spesialgrossist for asiatiske varer, mest til storhusholdning. NorgesGruppen eide fra før 34 % av Mandarinen Import & Engros. Vi har ikke funnet at tilsynet grep inn. For en asiatisk matbutikk som Fudi er dette relevant: en av spesialgrossistene i nisjen er nå kontrollert av Asko.

## 3. Hva Kindex viser

### 3.1 Det som finnes i repoet

- `data/bygg/dagligvare.py` bygger kjeden leverandør → grossist → kjedegruppe for 2004–2025. Grossistandelen settes lik egen kjedes andel (+ Bunnpris for Asko). Grossist → annen kjedegruppe er stengt som eierbinding. Bunnpris har åpne lenker til Asko og Rema Distribusjon.
- `web/public/katalog/dagligvare/2025.json` har fire aktører på kjedeleddet (dekningsgrad 1,0). De uavhengige finnes ikke. Kundemøtt entropi på grossistleddet er h₁ = 0: hver kjede kjøper fra én grossist. Det er silosignaturen.
- Saksbiblioteket har tre dagligvaresaker: ICA/NorgesGruppen 2013 (`samarbeid`, stanset), Coop/ICA 2015 (`horisontal_fusjon`, godkjent med vilkår) og NorgesGruppen/McKesson 2025. ICA/NG 2013 er nærmest: der skulle en konkurrent kjøpe gjennom Asko. `Sak` krever myndighet, sakstype (`atferd` passer) og et utfall. Ingen av utfallene passer et forslag på høring.
- Motoren har det som trengs: `nyetablering`, `settTilgang`, `leveringsnekt`, `eksklusivavtale`, døde lenker (A8) og kundemøtt HHI per kunde (`perKunde`). Saksregelen gir `grunnlag_for_inngrep` for atferdssaker når stengte lenker gir døde lenker eller rivalenes kundemøtte HHI over 2 500.

### 3.2 Oppsettet

Skriptet legger «Uavhengige butikker» inn på kjedeleddet med andel s. De fire andre skaleres med (1 − s). Grossistene beholder egen kjedes andel (skalert) og får sin del av de uavhengiges innkjøp. Importen er en egen aktør på grossistleddet, stengt mot kjedene, og kjøper fra leverandørleddets uobserverte rest.

- **A, i dag:** Coop Norge Handel og Rema Distribusjon stengt mot de uavhengige. Alt går via Asko.
- **B, forskriften, men volumet blir hos Asko:** lenkene åpne.
- **C, forskriften, og volumet spres likt på de tre.**
- **D, i dag med import:** 20 % av innkjøpene via svensk grossist.
- **E, forskriften spredt og med import.**

### 3.3 Resultater

Tallene er i nats. K-intervallet kommer fra den uobserverte resten på leverandørleddet. Endringene er eksakte, fordi resten er den samme før og etter.

Katalogen 2025 uten uavhengige: K = 4,516 [3,402; 6,577], h₁ = 0, I₁ = 1,057.

Med s = 1 %:

| Scenario | K (punkt) | ΔK mot A | h₁ | I₁ | Kundemøtt HHI, uavhengige | Døde lenker |
| --- | --- | --- | --- | --- | --- | --- |
| A i dag | 4,560 | – | 0 | 1,054 | 10 000 | (Rema → Bunnpris) |
| B åpne lenker, samme volum | 4,560 | 0,000 | 0 | 1,054 | 10 000 | Coop → uavh., Rema → uavh. |
| C åpne og spredt volum | 4,579 | +0,018 | 0,018 | 1,040 | 4 882 | – |
| D i dag med import | 4,566 | +0,005 | 0,005 | 1,062 | 6 800 | (Rema → Bunnpris) |
| E spredt og import | 4,581 | +0,020 | 0,020 | 1,050 | 3 593 | – |

ΔK mot A for s = 0,2 % og 3 %:

| Scenario | s = 0,2 % | s = 3 % |
| --- | --- | --- |
| B | 0,000 | 0,000 |
| C | +0,005 | +0,046 |
| D | +0,001 | +0,016 |
| E | +0,005 | +0,054 |

Å stenge lenker og samtidig spre volumet (Coop og Rema stengt, men med volum til de uavhengige) gir `ingen_tillatt_kobling`. Det er riktig: volumet har ingen vei.

### 3.4 Hva tallene betyr

1. **Stengningen er usynlig strukturelt.** Fra A til B endres ingenting. Grossistene til Coop og Rema har akkurat nok volum til sine egne kjeder. En åpen lenke kan da ikke bære strøm, og motoren melder den som død (A8). Silostrukturen gjør stengningen overflødig i tallene. Det er et poeng i seg selv: i en mettet silo kan ikke K-index skille «vil ikke» fra «kan ikke».
2. **K endrer seg bare når volum flytter.** Δh₁ er om lag s ganger entropien i de uavhengiges grossistvalg. Ved realistisk andel (0,2 %) er ΔK høyst 0,005 nats. Det er under én promille av K.
3. **Importveien øker både h₁ og I₁.** Importen er en ny selger bundet til én kjøper. Det gir litt mer entropi og litt mer vertikal binding. Åpen tilgang senker I₁, fordi de uavhengige ikke lenger er bundet til Asko.
4. **Signalet ligger i kundemøtt HHI.** For de uavhengige går HHI fra 10 000 til om lag 4 900 med åpen tilgang, og 3 600 med import i tillegg. Saksregelen ser på nettopp dette (rival-HHI over 2 500).
5. **Klagen er friksjon, ikke stengning.** Fudi har tilgang til Asko, men til listepris. Det er en hemmet lenke (0 < A < 1), ikke en stengt. Friksjon krever observerte strømmer og priser. Vi har bare enkeltpriser fra avisen, for eksempel agurk til 16 kr hos en mindre grossist mot 27,90 kr hos Kiwi [1].

## 4. Alternativer

### (a) Utvide dagligvarekatalogen

Legge «Uavhengige» inn på kjedeleddet i `dagligvare.py`, med åpen lenke til Asko og stengte lenker til Coop og Rema, og eventuelt en importaktør.

- **For:** Én kjede for alle år. Viser silostrukturen med en ny aktør. Bruker data som allerede er i repoet.
- **Mot:** Andelen er under 0,25 % og har ingen årlig kilde. K endrer seg ikke synlig. Stengningen blir uansett døde lenker. Stengning mot Rema er ikke støttet av kildene (Rema leverer Oda og har levert Bunnpris). Importandelen er en ren antakelse. Det kan få katalogen til å se mer målt ut enn den er.
- **Data som trengs:** De uavhengiges andel per år. Grossistenes salg til eksterne kunder (Menons tall for 2023 [4, s. 12] er et startpunkt). Hvilken grossist hver uavhengig bruker.

### (b) Ny sak i saksbiblioteket

- **For:** Saksbiblioteket er laget for å sette Kindex opp mot myndighetens vurdering. Forskriften har tydelige tall (20 % og 5 %) som kan prøves mot strukturen.
- **Mot:** Det finnes ikke et vedtak ennå. Forskriften er på høring. Tilsynet har ikke åpnet markedsetterforskning. Forbudet mot prisforskjeller ble droppet. `Utfall` har ingen verdi for et forslag. En sak nå ville måtte bygge på påstander fra én butikkeier.
- **Data som trengs:** Den vedtatte forskriften, eller et vedtak fra tilsynet etter den. Senere tall for de uavhengiges tilgang og volum, slik at `etterpa` kan fylles.

### (c) Scenario eller forklaring

Et ferdig scenario på dagligvarekjeden 2025 (som i skriptet), med en kort forklaring. Det kan ligge som et eksempel i «Mine markeder» eller som en forklaringsside.

- **For:** Ingen nye fakta i katalogen. Viser tre ting motoren allerede kan: døde lenker i mettede siloer, kundemøtt HHI per kunde, og skillet mellom stengning og friksjon. Lett å oppdatere når forskriften kommer. Andelen kan settes av brukeren.
- **Mot:** Illustrasjon, ikke måling. Tallene for K blir små og kan oppleves som et ikke-funn.
- **Data som trengs:** Ingen nye. Verifiserte kilder for teksten (del 2).

### Anbefaling

Velg (c) nå. Formuler det som en forklaring av hva K-index *ikke* ser i en mettet silo, og hva den ser (kundemøtt HHI for de uavhengige). Vis A, C og E, og nevn B som døde lenker. La andelen være en glidebryter fra 0,2 % til 3 %.

Vent med (b) til forskriften er vedtatt, trolig i 2027. Da kan saken være `atferd` med departementet eller tilsynet som myndighet, kjeden før som i A, og forskriften som scenario C. Ta (a) bare hvis det kommer årlige tall for grossistenes eksterne salg.

## 5. Åpne spørsmål

1. Hvilken andel skal de uavhengige ha i eksempelet: 0,2 % (NIQs «øvrige»), 1 %, eller en bredere definisjon med andre kanaler?
2. Skal Rema Distribusjon vises som stengt (butikkeierens påstand) eller åpen (Oda-avtalen og Remas svar)?
3. Skal forklaringen ta med friksjonsnivået, med en hemmet lenke Asko → uavhengige? Det krever en antakelse om prisforskjellen, for eksempel butikkeierens 3 %.
4. Skal importen modelleres som egen aktør på grossistleddet, eller utelates fordi andelen er ukjent?
5. Hvilken høringsfrist gjelder, 18. desember 2026 eller 18. januar 2027?

---

## Kilder

Alle URL-ene svarte 14. desember 2026. PDF-ene er lastet ned og lest.

1. Molland, E. (2026): «Han vil utfordre Kiwi: Må til Sverige», *Nettavisen*, 13.12.2026. <https://www.nettavisen.no/okonomi/dagligvarepriser-ma-kjope-norsk-imsdal-i-sverige-til-halv-pris/f/80-95-296273>. Verifisert via URL.
2. Store norske leksikon: «Ringnes AS». <https://snl.no/Ringnes_AS>. Verifisert via URL.
3. Carlsberg Group: «Imsdal». <https://www.carlsberggroup.com/products/imsdal/imsdal>. Verifisert via URL.
4. Menon Economics (2024): *Kartlegging av tilgang til dagligvaregrossisttjenester*, Menon-publikasjon nr. 177/2024, for Nærings- og fiskeridepartementet. <https://regjeringen.no/contentassets/8487e2f5db78484cb3af5250416badd3/menon-rapport-kartlegging-av-tilgang-til-dagligvaregrossisttjenester.pdf>. Verifisert via URL (PDF lest). Omtale: <https://www.regjeringen.no/no/aktuelt/rapport-om-tilgang-til-grossisttjenester-i-dagligvarebransjen/id3081174/>.
5. Nærings- og fiskeridepartementet (2026): *Høringsnotat – forslag til forskrift om fullsortimentsgrossister i dagligvarebransjen*, 18.9.2026. <https://www.regjeringen.no/contentassets/2ce0c04ea739485fa991ee5c06e56f75/horingsnotat-forslag-til-forskrift-om-fullsortimensgrossister-i-dagligvarebransjen.pdf>. Verifisert via URL (PDF lest).
6. Konkurransetilsynet (2026): *Dagligvarerapport 2025*. <https://konkurransetilsynet.no/wp-content/uploads/2026/04/Dagligvarerapport-2025.pdf>. Verifisert via URL (PDF lest).
7. NIQ: *Dagligvarefasiten 2026*, s. 1. <https://www.dagligvarehandelen.no/files/2026/06/02/Dagligvarefasiten_2026.pdf>. Verifisert via URL. Tallene er hentet fra `data/andelsanslag.csv`.
8. Nærings- og fiskeridepartementet (2019): «Store forskjeller i dagligvarekjedenes innkjøpspriser», 13.11.2019. <https://www.regjeringen.no/no/aktuelt/store-forskjeller-i-dagligvarekjedenes-innkjopspriser/id2677762/>. Verifisert via URL. Rapporten: <https://konkurransetilsynet.no/wp-content/uploads/2019/11/Rapport-om-innkj%C3%B8psbetingelser_2019.pdf> (svarer, ikke lest).
9. Regjeringen: saksside «Dagligvare», med oppføringene 25.10.2022, 15.12.2023 og 3.10.2025. <https://www.regjeringen.no/no/dokument/dep/nfd/sak/dagligvare/id2924715/>. Verifisert via URL.
10. Konkurransetilsynet (2024): «Høringsuttalelse – forslag til forskrift mot konkurranseskadelige forskjeller i innkjøpspriser i verdikjeden for mat», 9.2.2024, ref. 2023/0574-2. <https://konkurransetilsynet.no/wp-content/uploads/2024/02/H_2023_0574-2_Horingsuttalelse-forslag-til-forskrift-mot-konkurranseskadelige-forskjeller-i-innkjopspriser-i-verdikjeden-for-mat.pdf>. Verifisert via URL (PDF lest).
11. Nærings- og fiskeridepartementet (2025): «I dag får Konkurransetilsynet et nytt verktøy for å bekjempe alvorlige konkurranseproblemer», 1.7.2025. <https://www.regjeringen.no/no/aktuelt/i-dag-far-konkurransetilsynet-et-nytt-verktoy-for-a-bekjempe-alvorlige-konkurranseproblemer/id3113837/>. Verifisert via URL.
12. Nærings- og fiskeridepartementet (2026): «Legger fram nye tiltak for dagligvarebransjen», 18.9.2026. <https://www.regjeringen.no/no/aktuelt/legger-fram-nye-tiltak-for-dagligvarebransjen/id3173104/>. Verifisert via URL.
13. Nærings- og fiskeridepartementet (2026): høringsside «Høring av forslag til forskrift om fullsortimentsgrossister i dagligvarebransjen». <https://www.regjeringen.no/no/dokumenter/horing-av-forslag-til-forskrift-om-fullsortimentsgrossister-i-dagligvarebransjen/id3173027/>. Verifisert via URL.
14. Konkurrensverket (2026): *Åtgärder för att förbättra förutsättningarna för etablering av dagligvarubutiker*, rapport 2026:4. <https://regeringen.se/contentassets/d89531e7ee47424c82de6594418a47df/kkv-rapport_2026-4.pdf>. Verifisert via URL (PDF lest).
15. BAMA Gruppen AS og Gartnerhallen SA: frivillig melding om etablering av Sortselskapet AS til Konkurransetilsynet, 16.1.2025, avsnitt 4.1. <https://konkurransetilsynet.no/wp-content/uploads/2025/01/2025_0029-1-OFF-BAMA-Gruppen-AS-og-Gartnerhallen-SA-Sortselskapet-AS.pdf>. Verifisert via URL (PDF lest).
16. ASKO Norge AS: melding om erverv av enekontroll over Mandarinen Import & Engros AS og Mandarinen Oslo AS, 17.1.2025. <https://konkurransetilsynet.no/wp-content/uploads/2025/01/OFF-ASKO-Norge-AS-Mandarinen-Import-Engros-AS-og-Mandarinen-Oslo-AS.pdf>. Verifisert via URL (PDF lest).
