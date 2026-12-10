# K-index: grunnlagsartikkel

Dec 9, 2026 · @Reidar Kind

## Sammendrag

K-index er Shannon-entropien over veiene fra råvare til forbruker, og e^K er det effektive antallet uavhengige veier. Artikkelen legger det matematiske grunnlaget for en app som regner indeksen for norske verdikjeder.

- **Én identitet bærer alt.** K er summen av ett tall per ledd, h\_t, som måler hvor mange reelle leverandører kundene på neste ledd har. Vertikale bindinger senker h\_t uten å endre en eneste markedsandel.
- **Markup.** Under Cournot, logit-Bertrand og CES-Bertrand er gjennomsnittlig markup på et ledd minst m(e^(−h\_t)), der m er modellens markup-funksjon. Over hele kjeden er summen av Lerner-indekser minst (T/ε)·e^(−K/T).
- **HHI.** HHI er alltid minst e^(−H). Et ledd som flagges på entropi, flagges derfor også på HHI. HHI-tersklene oversettes til entropi med ln(1/HHI).
- **To kanaler.** Fusjoner vurderes med ΔHHI på leddet og med fusjonssimulering (tillegg B). Lukking vurderes med fallet i h\_t og med tilgangstapet (1/α)·ln(1 − q), som er en nedre grense for tapet også når prisene tilpasser seg, så lenge hele aktører stenges ute (sats 17). Vertikal integrasjon uten lukking gir ikke utslag i indeksen, og senker markup.
- **Friksjon.** Fra observerte volumstrømmer er tilgangsmatrisen bestemt opp til rad- og kolonneskalering. Ankerlenker som antas friksjonsfrie fastlegger den, når de binder sammen hele grafen (del 7.4).
- **Ufullstendige data.** Med ukjente andeler eller koblinger gir indeksen et intervall. Observerer man de to største dagligvareaktørene, ligger HHI mellom 0,275 og 0,349.
- **Verifikasjon.** 45 satser er maskinbevist i Lean 4 med Mathlib. Det som ikke er det, er merket.

Indeksen er et screeningverktøy. Den gir nedre grenser og intervaller, ikke anslag på faktisk markup, og den avgjør ikke vertikale oppkjøp alene. Fusjonssimuleringen i tillegg B gir modellanslag, og appen merker dem som det.

## 1. Innledning

Konkurransetilsyn måler konsentrasjon ledd for ledd med HHI. Det målet ser ikke det som skjer *mellom* leddene: eksklusivavtaler, leveringsnekt og vertikal integrasjon kan fjerne de fleste veiene fra råvare til forbruker uten at en eneste markedsandel endres. Riso og Zoia (2026) foreslår konsentrasjonsmål som tar hensyn til nettverkets topologi; K-index går en annen vei og måler entropien over veiene.

K-index er Shannon-entropien over veiene et tilfeldig forbrukt produkt kan ha tatt gjennom verdikjeden. Artikkelen viser fire ting:

1. K deler seg eksakt i ett tall per ledd, *leddets entropi slik kundene møter det*. Summen av dem er K.
2. Hvert slikt tall gir en nedre grense for markup på leddet, under enhver konkurranseform der en bedrifts markup er stigende og konveks i markedsandelen. Cournot, logit-Bertrand og CES-Bertrand er alle slike.
3. På ett ledd uten vertikale bindinger faller grensen sammen med HHI-resultatet i det symmetriske tilfellet. Vertikale bindinger skjerper den med faktoren e^I, der I er den gjensidige informasjonen mellom to ledd.
4. Når andeler eller koblinger er ukjente, gir indeksen et intervall i stedet for et tall.

**Mot tidligere utkast.** Utkastet fra august 2026 brukte ΔK/α som kronemål også for fusjoner. Det var feil: for fusjoner er velferdseffekten av andre orden i andelene og følger ΔHHI, ikke ΔK. Denne artikkelen skiller derfor mellom to kanaler. *Markedsmakt* måles gjennom markup-satsene i del 4–6 og fusjonssimuleringen i tillegg B. *Tilgang* måles gjennom logit-resultatene i del 7. De bevisene fra utkastet som står, er gjennomgått, rettet der det trengtes, og tatt inn her (del 7.4, 7.5 og tillegg B). Artikkelen er dermed selvstendig. Hver påstand er merket med status: maskinbevist i Lean, bevist i teksten, eller hentet fra litteraturen.

### 1.1 Hvordan appen bruker metoden

Artikkelen er grunnlagsdokumentet for appen. Appen regner bare det som står her, og den viser alltid hvilken sats et tall hviler på.

**Tre analysenivåer.** Hver kjede kan regnes på tre nivåer (del 7.4):

- *Strukturelt nivå*: andeler og åpne/stengte lenker. Hva strukturen tillater. Alltid størst.
- *Friksjonsnivå*: andeler og en tilgangsmatrise med hemmede lenker, estimert fra observerte strømmer. Hva hemmingene tillater.
- *Realisert nivå*: faktiske volumstrømmer. Hva som skjer.

Appen starter på strukturelt nivå, fordi det bare krever andeler og kjente bindinger. De to andre nivåene krever strømdata.

**Tre tallklasser.** Hvert tall appen viser, har én av tre merkelapper:

| Tallklasse | Betydning | Eksempler |
| --- | --- | --- |
| Identitet | følger eksakt av inndataene | K = Σ h\_t, ΔHHI = 2·s\_a·s\_b, I\_t, Λ(s) |
| Grense | alltid sant, men sier bare at den faktiske verdien ligger over eller under | markup-grensene (sats 5, 7, 8), lukkingstapet ln(1 − q) med prisrespons (sats 17), HHI-intervallet (sats 14) |
| Modellanslag | avhenger av valgt konkurranseform og parametre | fusjonssimulering (tillegg B), implisert prisgap fra friksjon (del 7.4) |

Et modellanslag vises aldri uten konkurranseformen og parameterverdiene det bygger på. Fusjoner måles aldri med ΔK/α.

**Kontrollert svar.** Den strukturelle koblingen regnes med Sinkhorn-iterasjon. Svaret kontrolleres mot gjenkjenningssatsen (A2, A9) før det vises: riktige rad- og kolonnesummer og produktform. Feiler kontrollen, viser appen ingen tall, bare at svaret ikke er bekreftet. Det samme gjelder friksjonskoblingen (sats 19) og likevektene i fusjonssimuleringen, som kontrolleres mot førsteordensbetingelsene.

**Intervaller ved ufullstendige data.** Mangler andeler eller koblinger, viser appen intervaller (del 9), og alle utledede tall arver dem. Nedre HHI-grense gir den forsiktige markup-grensen.

**Parametre som spenn.** Elastisiteter (ε, α, σ) og utenforandelen S₀ er sjelden kjent. Appen tar dem inn som spenn, med et sentralt valg, og viser resultatet for hele spennet. Det som ikke avhenger av parametrene (strukturtall, ΔHHI, h\_t), vises for seg.

**Terskler.** Standard er EUs retningslinjer, merket som «EU-praksis som Konkurransetilsynet viser til» (del 8). Tersklene er parametre, og brukeren kan velge amerikanske i stedet.

## 2. Modell

**Kjede og veier.** En verdikjede har ledd t = 1, …, T, fra råvare til detaljist. Bedrift i\_t er aktiv på ledd t. En *vei* er en sekvens ω = (i\_1, …, i\_T), og p(ω) er sannsynligheten for at en tilfeldig forbrukt enhet gikk den veien.

**Datagrunnlag.** Indeksen trenger to ting:

- markedsandeler s\_t på hvert ledd, målt i volum som når sluttforbruk
- en tilgangsmatrise A mellom naboledd, der A\_ij = 1 betyr at i kan levere til j, 0 at lenken er stengt, og verdier imellom at den er hemmet

**Strukturell veifordeling.** Mellom to naboledd er koblingen den fordelingen som har størst Shannon-entropi blant alle som respekterer andelene og tilgangsmatrisen. Når alle åpne lenker kan bære volum, har den formen

```latex
p(i,j) = u_i \, A_{ij} \, v_j
```

der u og v bestemmes av andelene og regnes ut med Sinkhorn-iterasjon. Tillegg A beviser dette og behandler unntaket. Er alle lenker åpne, blir koblingen produktet av andelene: leddene er uavhengige. Kjeden settes sammen ledd for ledd, slik at veifordelingen er en Markov-kjede.

**Hvorfor maks-entropi.** Det er den minst forutinntatte fordelingen gitt det vi vet, og den er samtidig det en logit-modell for leverandørvalg gir (del 7). Den måler hva strukturen *tillater*, ikke tilfeldige trekk ved dagens strømmer. Faktiske strømmer er et eget nivå som kan sammenlignes med det strukturelle. Maks-entropi-koblinger på produktform er også grunnlaget for transportmodellene i Wilson (1970).

## 3. Indeksen

**Definisjon.** K er Shannon-entropien over veiene, i nats. e^K er det effektive antallet uavhengige veier.

```latex
K = -\sum_{\omega} p(\omega)\,\ln p(\omega)
```

### 3.1 To dekomponeringer

**Sats 1 (horisontalt og vertikalt).** K er summen av leddenes entropier minus den gjensidige informasjonen mellom naboledd, og den gjensidige informasjonen er aldri negativ.

```latex
K = \sum_{t=1}^{T} H_t \;-\; \sum_{t=1}^{T-1} I_t , \qquad I_t \ge 0
```

*Status: Lean (`mutual_info_nonneg`, også når lenker er stengt).* H\_t faller når andeler konsentreres. I\_t stiger når bindinger låser hvem som handler med hvem. Begge senker K.

**Sats 2 (kundemøtt leddentropi).** Definer h\_t som entropien i leverandørvalget på ledd t slik kundene på ledd t+1 møter det, og h\_T som entropien på siste ledd slik forbrukerne møter det. Da er

```latex
h_t = H(i_t \mid i_{t+1}) = H_t - I_t , \qquad K = \sum_{t=1}^{T} h_t
```

*Status: Lean (`chain_rule`, to ledd, også med nuller).* Dette er artikkelens bærende identitet. K er ikke bare ett tall for kjeden, men en sum av ett tall per ledd, og hvert av dem måler hvor mange reelle leverandøralternativer kundene på neste ledd har.

### 3.2 Forholdet til HHI

Entropi er brukt som konsentrasjonsmål siden Theil (1967) og Hart (1971). HHI og Shannon-entropi er to medlemmer av samme familie. HHI er e^(−H₂), der H₂ er Rényi-entropien av orden 2. Shannon er orden 1 (Rényi 1961; Hannah og Kay 1977).

**Sats 3 (ordning).** For alle andelsvektorer er HHI ≥ e^(−H), med likhet når andelene er like. *Status: Lean (`hhi_ge_exp_neg_entropy`).*

Følgen er at e^H aldri er mindre enn 1/HHI, HHI-ens tallekvivalent (Adelman 1969). Entropien ser altså *flere* effektive bedrifter enn HHI, fordi den gir randsonen mer vekt. Et duopol (50/50) har 2,00 effektive bedrifter i begge mål. En aktør med 72 % og ti à 2,8 % har 3,45 med entropi, men 1,90 med HHI.

**Sats 4 (åpen tilgang).** Er alle lenker åpne, er K summen av leddenes entropier, og sannsynligheten for at to tilfeldige enheter gikk samme vei er produktet av leddenes HHI. *Status: Lean (`entropy_prod`, `path_hhi_mul`).*

**Hvorfor Shannon og ikke orden 2 over veier.** Summen av p(ω)² over veier («sti-HHI») ser ut som den naturlige generaliseringen, men den har to mangler. Den har ingen dekomponering som i sats 1 og 2. Grupperingsegenskapen bak kjederegelen bestemmer, sammen med symmetri og kontinuitet, Shannon-entropien opp til en konstant (Faddeev 1956). Og den er ikke monoton under lukking: stenges lenken mellom to små aktører (andeler 21 % på hvert ledd), tvinges begge til å handle med den store, og sti-HHI *faller* fra 0,442 til 0,420 mens K faller fra 1,036 til 0,977. K er monoton under lukking uten unntak (del 7). Derfor er Shannon bærebjelken, og HHI kommer inn gjennom sats 3 og markup-grensene.

Sti-HHI er likevel begrenset oppad av hvert ledds HHI. *Status: Lean (`path_sq_le_marginal_sq`).*

## 4. Markup på ett ledd

Entropien bestemmer ikke markup alene. Andelsvektorene (0,50; 0,25; 0,25) og (0,41; 0,41; 0,18) har samme entropi, men ulik HHI og ulik markup i alle modellene under. Det entropien gir, er en *nedre grense* som holder på tvers av konkurranseformer.

### 4.1 Markup-funksjonen i tre modeller

I hver modell er en bedrifts markup en funksjon m av dens egen markedsandel s.

| Konkurranseform | Markup m(s) | Andelsvektet snitt |
| --- | --- | --- |
| Cournot, homogen vare, elastisitet ε | Lerner = s/ε | HHI/ε, eksakt |
| Bertrand med logit-etterspørsel, prisfølsomhet α | p − c = 1/(α(1 − s)) | minst 1/(α(1 − HHI)) |
| Bertrand med CES, substitusjonselastisitet σ | Lerner = 1/(σ − (σ − 1)s) | minst 1/(σ − (σ − 1)·HHI) |

*Status: Cournot-raden er Lean (`cournot_lerner`, `cournot_hhi`). Cournot-resultatet er Cowling og Waterson (1976). Logit- og CES-formlene er standard (Anderson, de Palma og Thisse 1992).* Alle tre funksjonene er stigende og konvekse i s.

### 4.2 Den konkurranseform-robuste satsen

**Sats 5.** La bedriftens markup være m(s), der m er stigende og konveks på \[0, 1\]. Da er andelsvektet snittmarkup M begrenset nedenfra slik:

```latex
M = \sum_i s_i\, m(s_i) \;\ge\; m(\mathrm{HHI}) \;\ge\; m\!\left(e^{-H}\right)
```

*Status: Lean (`markup_ge_of_convex`, `markup_ge_entropy_bound`).* Første ulikhet er Jensen. Andre følger av sats 3 og at m er stigende. Begge er likheter når andelene er like.

**Sats 6 (fusjon).** Er m stigende, hever en sammenslåing av to andeler det andelsvektede markupet ved gitte andeler, og den senker entropien. *Status: Lean (`merger_raises_markup`, `merger_lowers_entropy`).*

### 4.3 Hva satsene ikke sier

- **De er grenser, ikke likheter.** For den dominerende aktøren med randsone er logit-snittet 2,86/α, HHI-grensen 2,11/α og entropigrensen 1,41/α. Jo skjevere andeler, jo løsere entropigrense.
- **Atferden bestemmer nivået.** Homogen Bertrand (m = 0) og fullt samarbeid (m = 1/ε uansett andel) er grensetilfeller der satsene holder, men der konsentrasjon ikke betyr noe. Appen må derfor oppgi hvilken atferd tallene forutsetter. Atferden kan sjelden leses ut av andeler alene (Bresnahan 1989).
- **Andelene er endogene.** Etter en fusjon hever partene prisene og taper andeler. Sats 6 gjelder ved gitte andeler. For likevektseffekten viser Nocke og Schutz (2025) at markedsmakteffekten av en fusjon i logit og CES, altså velferdseffekten uten fusjonsspesifikke synergier, tilnærmes av den naive HHI-endringen. Simulering med denne artikkelens modell bekrefter det: forholdet er 0,99 for to bedrifter à 1 % og 0,85 for to à 10 %. For større fusjoner skal likevekten simuleres (tillegg B).

## 5. Markup gjennom kjeden

### 5.1 Dobbel marginalisering

Når hvert ledd tar sin margin, hoper marginene seg opp (Spengler 1950). Med lineær etterspørsel P = a − bQ, n\_t like bedrifter på ledd t og Cournot på hvert ledd (Greenhut og Ohta 1979) er kvantumet

```latex
Q = \frac{a-c}{b}\;\prod_{t=1}^{T}\frac{n_t}{n_t+1}
```

*Status: Lean for to ledd (`successive_cournot`); flere ledd følger ved gjentakelse.* Hvert ledd skalerer kvantumet ned med n/(n+1). En integrert kjede med n bedrifter har bare én slik faktor (`integrated_cournot`), og to ledd gir alltid strengt lavere kvantum enn ett (`double_marginalization`).

Med konstant etterspørselselastisitet ε blir prisforholdet et produkt, og logaritmen en sum over leddene:

```latex
\frac{P}{c} = \prod_{t=1}^{T}\frac{1}{1-\mathrm{HHI}_t/\varepsilon}, \qquad \ln\frac{P}{c} \;\ge\; \sum_{t=1}^{T}\frac{\mathrm{HHI}_t}{\varepsilon}
```

*Status: Lean for to symmetriske ledd (`isoelastic_chain`).* Kjedens markup er altså *additiv over ledd* i log. Det er dette som gjør en leddvis oppdeling av K meningsfull.

### 5.2 Fra kundemøtt entropi til markup

Anta at leverandørene på ledd t konkurrerer om hver kunde på ledd t+1 for seg, med andeler lik kundens leverandørportefølje i den strukturelle koblingen.

**Sats 7 (leddgrensen).** Under Cournot med elastisitet ε\_t er gjennomsnittlig Lerner-indeks på ledd t

```latex
\bar L_t \;=\; \frac{\mathrm{HHI}^{\text{kunde}}_t}{\varepsilon_t} \;\ge\; \frac{e^{-h_t}}{\varepsilon_t} \;=\; \frac{e^{-H_t}\,e^{I_t}}{\varepsilon_t}
```

der HHI-kunde er det kundevektede snittet av HHI i hver kundes leverandørportefølje. *Status: Lean (`cond_concentration_bound` med `hhi_ge_exp_neg_entropy`).*

Siste likhet er poenget. Vertikale bindinger endrer ikke H\_t, men de øker I\_t, og grensen skaleres med e^I. En binding med I = ln 2 dobler den.

For en generell markup-funksjon m\_t som er stigende og konveks, er grensen m\_t(e^(−h\_t)). *Status: følger av sats 5 og sats 7; ikke maskinbevist som én sats.*

**Sats 8 (K-markup-grensen).** Med felles elastisitet ε er summen av leddenes Lerner-indekser begrenset av K alene:

```latex
\sum_{t=1}^{T}\bar L_t \;\ge\; \frac{1}{\varepsilon}\sum_{t=1}^{T} e^{-h_t} \;\ge\; \frac{T}{\varepsilon}\,e^{-K/T}
```

*Status: Lean (`chain_amgm`).* Likhet krever at alle ledd er like konsentrerte.

### 5.3 Flaskehalsen

Grensen i sats 8 er løs når leddene er ulike. Med ε = 2:

| Bedrifter per ledd | K | Σ HHI\_t/ε | K-grensen |
| --- | --- | --- | --- |
| (3, 4) | 2,485 | 0,292 | 0,289 |
| (2, 6) | 2,485 | 0,333 | 0,289 |
| (12, 1) | 2,485 | 0,542 | 0,289 |
| (4, 4, 4) | 4,159 | 0,375 | 0,375 |
| (2, 8, 4) | 4,159 | 0,438 | 0,375 |

Samme K kan skjule en flaskehals. Appen skal derfor alltid vise h\_t per ledd, og bruke K som samletall. Leddgrensen i sats 7 er den skarpe; kjedegrensen i sats 8 er gulvet under.

## 6. Fusjoner, integrasjon og eksklusivitet

Eksemplene bruker treleddskjeden i del 10: råvare (50/30/20 %), distribusjon (40/30/20/10 %) og detaljist (40/35/25 %), med ε = 2.

### 6.1 Horisontal fusjon

Slås to bedrifter med andeler a og b sammen, øker leddets HHI med 2ab (`merger_hhi`), markup stiger og entropien faller (sats 6). Fusjonerer distributør 3 og 4 (20 % og 10 %), øker HHI med 0,040, altså 400 punkter, og h₂ faller med 0,191 nats.

De to målene har ulik orden. Entropifallet er av første orden i andelene, HHI-økningen og velferdseffekten av andre. For to bedrifter à 1 % er ΔH 76 ganger den eksakte velferdseffekten. **Horisontale fusjoner vurderes derfor med ΔHHI på leddet, ikke med ΔK.** Kronetall og prisvirkning regnes med fusjonssimulering (tillegg B).

### 6.2 Vertikal integrasjon uten lukking

Kjøper en råvareaktør en distributør, og begge fortsetter å handle med alle, er tilgangsmatrisen uendret. Da er den strukturelle koblingen, K og alle h\_t uendret. Indeksen straffer ikke integrasjonen.

Markup *faller*, fordi internleveransen ikke lenger bærer margin. Integreres to hele ledd med (3, 4) bedrifter til ett med 4, faller prismarginen (P − c)/(a − c) fra 0,40 til 0,20 i den lineære modellen. Appen bør vise dette som en egen kreditt: andelen av volumet som går internt, ganger marginen på leddet.

Når bare én aktør integrerer, er nettoeffekten tvetydig (Salinger 1988). Det er et resultat fra litteraturen som indeksen ikke opphever.

### 6.3 Eksklusivavtaler og leveringsnekt

Bindinger setter nuller i tilgangsmatrisen. Andelene står stille, så leddvis HHI ser ingenting.

| Scenario | I₁ | h₁ | e^(−h₁) | HHI-kunde, ledd 1 | K | e^K |
| --- | --- | --- | --- | --- | --- | --- |
| Åpen tilgang | 0 | 1,030 | 0,357 | 0,380 | 3,390 | 29,7 |
| A: distributør 1 kjøper bare fra råvareaktør 1 | 0,423 | 0,607 | 0,545 | 0,633 | 2,967 | 19,4 |
| B: råvareaktør 1 nekter å levere til distributør 3 og 4 | 0,274 | 0,755 | 0,470 | 0,543 | 3,116 | 22,5 |

I A mister kjeden en tredel av de effektive veiene, og kundemøtt konsentrasjon på råvareleddet går fra 0,38 til 0,63. I B møter distributør 3 og 4 bare to leverandører (HHI 0,52 mot 0,38 før): deres innkjøpskostnad presses opp. Det er «raising rivals' costs» (Ordover, Saloner og Salop 1990) uttrykt i indeksen. Lukkingsteorien er oppsummert i Hart og Tirole (1990) og Rey og Tirole (2007).

### 6.4 Vertikalt oppkjøp med lukking

Her trekker de to effektene mot hverandre, og appen må vise begge. Ta scenario A som et oppkjøp der råvareaktør 1 kjøper distributør 1 og distributøren deretter bare kjøper internt.

| Effekt | Før | Etter |
| --- | --- | --- |
| Snittmargin på råvareleddet (Lerner, Cournot) | 0,190 | 0,117 |
| Rivalenes kundemøtte HHI (distributør 2–4) | 0,380 | 0,389 |
| Volum på lenker som stenges | 20 % | 0 |

Marginen på leddet *faller*, fordi 40 % av volumet nå går internt uten margin, og rivalene knapt møter høyere konsentrasjon. Samtidig mister råvareaktør 2 og 3 tilgang til 40 % av markedet. Tilgangstapet er (1/α)·ln(1 − 0,20) til faste priser (del 7).

Indeksen avgjør altså ikke saken alene. Den viser de to vektskålene med tall fra samme datagrunnlag. Selve avveiningen hører hjemme i saksverktøy som vGUPPI (Moresi og Salop 2013) og forhandlingsbasert simulering (Sheu og Taragin 2021).

### 6.5 Oppstrøms konsolidering: motmakt og trusselen om lukking

Et eksempel: hundre bakerier à 1 % leverer til fire dagligvarekjeder (43,5/29,2/23,9/3,3 %). Femti av bakeriene slår seg sammen til ett med 50 %.

|  | Før | Etter |
| --- | --- | --- |
| HHI, bakeriledd | 0,010 | 0,255 |
| Effektive bakerier, e^H | 100 | 14 |
| K for kjeden | 5,78 | 3,83 |
| Effektive veier, e^K | 324 | 46 |
| Selger-HHI kjedene møter | 0,010 | 0,255 |
| Kjøper-HHI bakeriene møter | 0,333 | 0,333 |
| Sum Lerner, Cournot per ledd, ε = 2 | 0,172 | 0,294 |

**Hva K tilfører.** Under åpen tilgang er ΔK lik entropifallet på leddet, her 1,96 nats. K gir altså ikke nytt om selve fusjonen. Det K og h\_t fanger bedre enn ΔHHI, er *gradvis* konsolidering: kjøper én aktør 49 bakerier etter tur, øker hvert kjøp HHI med mellom 2 og 98 punkter. Ingen enkeltsteg passerer en grense på 100, men summen er 2 450. Appen bør derfor vise nivå og utvikling over tid, ikke bare siste endring.

**Motmakt.** Hver lenke har to sider (del 7.3). Før sammenslåingen ligger makten hos kjedene: 0,333 mot 0,010. Etterpå er lenken nær balansert. Appen viser begge tallene, slik at man ser om en sammenslåing skaper ny makt eller utjevner en skjevhet (Galbraith 1952).

Om utjevningen kommer forbrukerne til gode, avgjør ikke indeksen. Med lineære priser og Cournot på hvert ledd, som i del 5, kommer det én margin til og butikkprisen stiger. I forhandlingsmodeller avhenger svaret av kontraktsformen. Med forhandlede lineære innkjøpspriser påvirker strukturen på begge sider innkjøpsprisene og dermed butikkprisen (Horn og Wolinsky 1988), og økt konsentrasjon blant kjedene senker butikkprisen bare når kjedene er svært nære substitutter (Dobson og Waterson 1997). Med effektive kontrakter, for eksempel todelte tariffer, flytter sammenslåingen overskudd fra kjedene til bakeriene uten at butikkprisen endres. *Status: de to første resultatene er fra litteraturen. Det siste er en standardegenskap ved effektive kontrakter i enkle modeller, ikke et resultat i de to artiklene.*

**Trusselen om lukking.** Konsentrasjon øker også evnen til å stenge andre ute. To enkle mål følger av modellen:

- **Største mulige tilgangstap.** En aktør med andel s kan høyst stenge lenker med masse s. Tilgangstapet er da høyst (1/α)·ln(1/(1 − s)), etter sats 10. For et bakeri med 1 % er det 0,010/α. For det sammenslåtte er det 0,693/α.
- **Uunnværlighet.** Leverandør i og kunde j er gjensidig låst når s\_i + c\_j > 1: de øvrige leverandørene dekker da ikke kundens volum, og de øvrige kundene tar ikke unna leverandørens. Det sammenslåtte bakeriet og største kjede har 0,50 + 0,435 = 0,935, like under grensen.

*Status: første mål følger av sats 10; uunnværlighet er en ren volumbetingelse ved gitte andeler. Begge er forslag til hva appen kan vise, ikke kalibrerte terskler.* En trussel er ikke en handling. Målene sier hvor en lukking ville gjort mest skade, og dermed hvor tilgangsmatrisen bør følges.

**Begge veier.** Trusselen går like gjerne oppover. En kjede kan kreve at leverandørene bare leverer til den. Ta utgangspunktet igjen, med hundre små bakerier, og la største kjede (43,5 %) binde de bakeriene den trenger til eksklusiv leveranse.

|  | Åpen tilgang | Største kjede krever eksklusivitet |
| --- | --- | --- |
| K for kjeden | 5,78 | 5,10 |
| Effektive veier, e^K | 324 | 163 |
| Gjensidig informasjon I | 0 | 0,685 |
| Kjøper-HHI bakeriene møter, snitt | 0,333 | 0,690 |
| Kjøper-HHI for de bundne bakeriene | 0,333 | 1,000 |
| Selger-HHI de andre kjedene møter | 0,010 | 0,018 |

Ingen andel er endret, og halvparten av veiene er borte. Skaden ligger ikke der en selgermaktsanalyse leter: de andre kjedene har fortsatt 56 bakerier å velge mellom. Den ligger på *kjøpersiden*. De bundne bakeriene har én kunde, og kjøpermakten bakeriene møter er doblet.

Avhengigheten er skjev i utgangspunktet. For et bakeri med 1 % er største kjede 43,5 % av markedet. For kjeden er bakeriet 1 % av tilførselen. Det er denne skjevheten som gjør kravet troverdig. Mange små leverandører kan dessuten godta eksklusivitet enkeltvis selv om de samlet taper på det. *Status: analogi til litteraturen. Rasmusen, Ramseyer og Wiley (1991) og Segal og Whinston (2000) viser mekanismen for mange små kjøpere som binder seg til én selger; her er rollene speilvendt. Skjevheten som grunn til troverdighet er ikke et resultat i de to artiklene.*

Appen bør derfor vise avhengigheten på hver lenke i begge retninger, s\_i og c\_j, sammen med selger- og kjøper-HHI. Sammenslåingen av bakerier lenger opp endrer nettopp dette forholdet, fra 1 : 43,5 til 50 : 43,5.

### 6.6 Lukkingspotensial: trusselen uttrykt i K

Trusselen kan måles i samme enhet som indeksen. Spørsmålet er hvor mye K en enkelt aktør *kan* senke ved å stenge egne lenker.

**Sats 16 (lukkingspotensial).** La en aktør ha andel s på sitt ledd. Uansett hvilke av sine egne lenker mot ett naboledd den stenger, faller K med høyst den binære entropien av andelen:

```latex
\Delta K \;\le\; \Lambda(s) \;=\; -s\ln s - (1-s)\ln(1-s)
```

med likhet nøyaktig når motparter med samlet andel s er bundet helt til aktøren, slik at kjeden deles i aktørens silo og resten.

*Bevis.* Stenges bare lenker i aktørens egen rad, har alle andre aktører på leddet samme fordeling over motparter i den strukturelle koblingen. Motparten avhenger da av leddet bare gjennom spørsmålet «er det denne aktøren eller ikke», en variabel med entropi Λ(s). Den gjensidige informasjonen kan ikke overstige den. *Status: Lean. closure\_potential dekker koblinger der de andre aktørene har felles fordeling over motparter, og closure\_potential\_maxent dekker enhver kobling med størst entropi (tillegg A). Etterprøvd numerisk på 1 560 tilfeldige tilfeller.*

| Aktør | Andel | Lukkingspotensial Λ | Høyeste andel veier som kan fjernes, ett naboledd |
| --- | --- | --- | --- |
| Ett lite bakeri | 1 % | 0,056 | 5 % |
| Bunnpris | 3,3 % | 0,145 | 13 % |
| Rema | 23,9 % | 0,550 | 42 % |
| Coop | 29,2 % | 0,604 | 45 % |
| NorgesGruppen | 43,5 % | 0,685 | 50 % |
| Sammenslått bakeri | 50 % | 0,693 | 50 % |

Tre egenskaper gjør målet nyttig:

- **Det er symmetrisk.** Samme formel gjelder kjøper og selger. Eksklusivitetskravet fra største kjede i 6.5 utnytter hele potensialet: I = 0,685.
- **Det er størst ved 50 %.** Mot ett naboledd kan en aktør aldri mer enn halvere antall effektive veier alene. En aktør midt i kjeden kan stenge i begge retninger og har da inntil det dobbelte potensialet.
- **Det gir en utnyttelsesgrad.** Forholdet mellom aktørens faktiske bidrag til I og potensialet Λ(s) sier hvor mye av trusselen som er realisert. Det kan følges over tid.

Sammenslåingen av bakerier flytter potensialet på leverandørsiden fra 0,056 til 0,693, altså til samme nivå som kjedenes. Det er motmakten fra 6.5 uttrykt i K.

## 7. Tilgangskanalen

Markup er én kanal. Den andre er verdien av å *ha* veiene: flere reelle alternativer gir bedre treff og lavere forventet kostnad, også ved uendrede marginer.

### 7.1 Logit over veier

La nettonytten av vei ω være δ\_ω pluss et Gumbel-sjokk med skala 1/α. Konsumentoverskuddet er log-summen.

**Sats 9 (eksakt dekomponering).**

```latex
CS = \frac{1}{\alpha}\ln\sum_{\omega} e^{\alpha\delta_\omega} \;=\; \mathbb{E}_p[\delta] + \frac{K}{\alpha}
```

*Status: Lean (`logsum_decomposition`). Log-sum-formelen for konsumentoverskudd er Small og Rosen (1981).* Entropien er her en komponent av velferden, ikke en indikator for den. Samme struktur gjelder i CES med α erstattet av σ − 1.

**Sats 10 (lukking).** Stenges veier som bærer sannsynlighetsmasse q, er endringen til faste priser

```latex
\Delta CS = \frac{1}{\alpha}\ln(1-q)
```

*Status: Lean (`closure_formula`, `closure_CS`).* Her er q målt mot total etterspørsel, inkludert utenforalternativet.

Når prisene tilpasser seg, avhenger svaret av hva som stenges. Stenges hele aktører ute, er tapet minst så stort (sats 17). Stenges bare en del av en aktørs sortiment, kan det bli mindre (sats 18).

**Sats 17 (lukking med prisrespons).** Anta Bertrand-konkurranse med logit-etterspørsel, et utenforalternativ og konstante marginalkostnader. Hver aktør kan eie flere produkter (veier). Fjernes hele sortimentet til én eller flere aktører, og hadde de valgmassen q før endringen, er endringen i konsumentoverskudd i den nye likevekten

```latex
\Delta CS \;\le\; \frac{1}{\alpha}\ln(1-q)
```

med streng ulikhet når minst én aktør står igjen. Det samme gjelder CES-Bertrand, med α erstattet av σ − 1 og ΔCS av endringen i ln nytte.

*Status: bevist i teksten (del 7.5). At førsteordensbetingelsene gir beste respons, er fra litteraturen (Caplin og Nalebuff 1991; Nocke og Schutz 2018). Etterprøvd numerisk på 400 tilfeldige tilfeller, både logit og CES (`fusjonssimulering.py`, del 3). Ikke maskinbevist.*

**Sats 18 (delvis lukking).** I samme modell: fjernes en andel τ av aktør f sitt sortiment (målt i type, T\_f → (1 − τ)·T\_f, se del 7.5), faller konsumentoverskuddet strengt for hver τ > 0. Ved τ = 0 er

```latex
\alpha\,\frac{dCS}{d\tau} \;=\; -\,S_f\,\frac{1-D_f}{1-\Phi}, \qquad D_g=\frac{S_g}{S_g+(1-S_g)^2}, \qquad \Phi=\sum_g S_g D_g
```

der S\_g er andelene av total etterspørsel. Til faste priser er raten −S\_f. Faktoren (1 − D\_f)/(1 − Φ) er over 1 for små aktører, der rivalenes prisøkning dominerer, og kan være godt under 1 for store, der aktørens egne gjenværende produkter prises ned. Med S₀ = 0,10 og fire aktører med andeler av total på 5, 30, 25 og 30 % er raten for den minste −0,068 mot −0,050 til faste priser. Med 60, 10, 10 og 10 % er raten for den største −0,256 mot −0,600.

*Status: bevist i teksten (del 7.5); marginalformelen er etterprøvd numerisk (`fusjonssimulering.py`, del 3).* Ved delvis lukking finnes derfor ingen ensidig grense. Appen regner da tapet eksakt med fusjonssimuleringen i tillegg B (fjern τ av typen, løs likevekten på nytt), og merker tallet som modellanslag.

**Sats 11 (strukturell monotonisitet).** Å stenge lenker kan aldri øke K, fordi maksimum tas over en mindre mengde. Og fra åpen tilgang er fallet i K minst −ln(1 − q). *Status: første del bevist i teksten; ulikheten er Lean (`kl_ge_neg_log_mass`).*

**Konsekvens for kronetall.** Lukkingstap regnes med ln(1 − q), aldri med ΔK/α. I scenariet med full leveringsnekt fra tidligere utkast er ΔK = 0,693 mens fastpristapet er 0,288. ΔK er et øvre mål på omruting, ikke et velferdsanslag. Sats 17 gjør (1/α)·ln(1 − q) til en grense når hele aktører stenges ute. Den gjør ikke ΔK/α til en grense.

### 7.2 To tolkninger av sjokket

- **Smak.** Forbrukeren verdsetter variasjon. Det passer på detaljistleddet og for differensierte varer.
- **Innkjøpstreff.** Hver lenke har et tilfeldig kostnads- eller kvalitetstreff, og kjøperen velger det beste. Da er log-summen forventet levert kostnad, og K/α er kostnadsgevinsten av rutemangfold. Det passer for mellomledd med homogene varer, og er modellen i Eaton og Kortum (2002) og Antràs og de Gortari (2020).

For homogene mellomvarer uten treffvariasjon er tilgangsverdien liten, og markup-kanalen i del 5 bærer vurderingen.

### 7.3 Kjøpermakt

Kjederegelen kan like gjerne leses nedover. Med g\_t som entropien i kundevalget slik leverandørene på ledd t møter det, er K summen av første ledds entropi og alle g\_t. Under Cournot-oligopsoni er prisnedslaget kjøper-HHI delt på tilbudselastisiteten, og satsene 5–8 gjelder speilvendt. Samme K gir dermed både selgermakt (oppover) og kjøpermakt (nedover). Fiskeres valg mellom mottak er et eksempel på det siste.

### 7.4 Tre nivåer og identifikasjon

| Nivå | Datagrunnlag | Måler |
| --- | --- | --- |
| Strukturelt | andeler og åpen/stengt | hva som er mulig |
| Friksjon | andeler og estimert A mellom 0 og 1 | hva hemmingene tillater |
| Realisert | faktiske volumstrømmer | hva som skjer |

Med samme andeler er strukturelt K alltid størst, fordi det er maksimum over alle tillatte koblinger. De to andre har ingen fast ordning seg imellom.

**Friksjonskoblingen.** Er A en tilgangsmatrise med verdier i \[0, 1\], er koblingen på friksjonsnivå den som minimerer

```latex
\mathrm{KL}(P\,\|\,A) = \sum_{ij} P_{ij}\ln\frac{P_{ij}}{A_{ij}}
```

blant koblinger med andelene som rad- og kolonnesummer og null der A er null. Er A binær, er det den strukturelle koblingen. Med A\_ij = e^(−α·c\_ij) er dette et entropiregularisert transportproblem (Galichon 2016).

**Sats 19 (friksjonskobling).** (a) Har en tillatt kobling formen P\_ij = u\_i · A\_ij · v\_j med positive u og v, minimerer den KL(· ‖ A) blant alle tillatte koblinger, og ingen annen gjør det. (b) La nettonytten av en vei være additiv over ledd, med lenkekostnad c\_ij i kroner, og la valget av vei være logit med prisfølsomhet α. Da har koblingen mellom to naboledd formen i (a) med A\_ij = e^(−α·c\_ij).

*Bevis.* (a) La Q være tillatt. Fordi ln P\_ij = ln u\_i + ln A\_ij + ln v\_j, og Q og P har samme rad- og kolonnesummer, er Σ (Q\_ij − P\_ij)·ln P\_ij = Σ (Q\_ij − P\_ij)·ln A\_ij. Dermed er KL(Q ‖ A) − KL(P ‖ A) = Σ Q\_ij ln(Q\_ij/P\_ij), som er ikke-negativ og null bare når Q = P (Gibbs' ulikhet). (b) Sannsynligheten for vei ω er proporsjonal med e^(α·δ\_ω), og δ\_ω er en sum av leddledd og lenkeledd. Summeres alle andre ledd ut, står det igjen en faktor som bare avhenger av i, faktoren e^(−α·c\_ij), og en faktor som bare avhenger av j. ∎ *Status: bevist i teksten. A2 er det binære spesialtilfellet, og det er Lean (`product_form_max_entropy`).*

Sats 19 gjør friksjonsnivået like kontrollerbart som det strukturelle: appen kjører Sinkhorn med A i stedet for B, og godtar svaret bare når det har produktform og riktige summer. Del (b) gir tolkningen: −ln A\_ij/α er kilekostnaden på lenken i kroner per enhet, regnet i forhold til ankrene under.

**Inndata for estimering.**

- Observerte strømmer F\_ij ≥ 0 fra aktør i på ledd t til aktør j på ledd t + 1, for én periode og i samme målegrunnlag som andelene.
- Tilgangsmatrisen B (åpen/stengt), med døde lenker fjernet (tillegg A.2).
- En mengde *ankerlenker* som antas friksjonsfrie, A\_ij = 1: for eksempel gruppeinterne lenker, lenker uten tvist, eller lenker der prisene er kjent å være like.

**Sats 20 (identifikasjon).** La P = F/ΣF, og anta at P har formen u\_i · A\_ij · v\_j på lenkene med positiv strøm. Da gjelder:

(a) Kryssforholdene er bestemt av strømmene alene, uten ankre:

```latex
\frac{A_{ij}\,A_{kl}}{A_{il}\,A_{kj}} \;=\; \frac{P_{ij}\,P_{kl}}{P_{il}\,P_{kj}}
```

(b) A er bestemt av P opp til A\_ij → ρ\_i · A\_ij · κ\_j med positive ρ og κ.

(c) La *ankergrafen* være den todelte grafen med aktørene på de to leddene som noder og ankerlenkene med positiv strøm som kanter. Settes A = 1 på ankrene, er A entydig bestemt på alle lenker med positiv strøm hvis ankergrafen er sammenhengende og når alle aktive aktører på begge ledd. Er den ikke sammenhengende, er A på lenker mellom to komponenter bare bestemt opp til én faktor per komponent.

*Bevis.* (a) er sats A3. (b): to faktoriseringer u · A · v = u′ · A′ · v′ gir A′\_ij = (u\_i/u′\_i) · A\_ij · (v\_j/v′\_j). (c): skriv a = ln u og b = ln v. Hvert anker gir ligningen a\_i + b\_j = ln P\_ij. Langs en sti i ankergrafen bestemmer én verdi den neste, så i en sammenhengende graf er a og b bestemt opp til (a + k, b − k). Den konstanten faller bort i A\_ij = P\_ij · e^(−a\_i − b\_j). Har grafen to komponenter, kan k velges for seg i hver, og da endres A på lenkene mellom dem. ∎ *Status: (a) Lean (`cross_ratio_invariant`); (b) og (c) bevist i teksten.*

Et utspennende tre i ankergrafen har n + m − 1 lenker, der n og m er antall aktive aktører på de to leddene. Med nøyaktig et tre er normaliseringen eksakt, og A = 1 på ankrene per konstruksjon. Med flere ankre har grafen sykler, og antakelsen A = 1 kan testes: kryssforholdet rundt hver sykel skal være 1.

**Fremgangsmåte for appen.**

1. Sett P = F/ΣF. Fjern aktører uten strøm. Kontroller at det ikke er strøm på lenker som er stengt i B; er det det, er dataene eller B feil, og appen stopper.
2. Bygg ankergrafen av ankrene med P\_ij > 0, og finn komponentene (bredde-først-søk eller union-find). Et anker med null strøm er i strid med modellen og rapporteres. Er grafen ikke sammenhengende, eller når den ikke alle aktive aktører, viser appen bare kryssforholdene i (a).
3. Velg et utspennende tre i ankergrafen. Sett a = 0 for første selger, og gå gjennom treet: b\_j = ln P\_ij − a\_i og a\_k = ln P\_kj − b\_j.
4. For ankre utenfor treet: regn e\_ij = ln P\_ij − a\_i − b\_j, som skal være 0. Vis største |e\_ij| som en test av ankerantakelsen.
5. Sett A\_ij = P\_ij · e^(−a\_i − b\_j) på lenker med positiv strøm. Åpne lenker uten strøm får A\_ij = 0 og et eget flagg («ikke brukt i perioden»), fordi null strøm i en kort periode ikke beviser full friksjon.
6. Er A\_ij > 1 på en lenke, er den mer brukt enn ankrene tilsier. Vis det som et varsel om at ankrene kanskje ikke er de minst hemmede lenkene. Ikke klipp verdien.
7. Kontroll: Sinkhorn med Â og radsummene og kolonnesummene til P skal gi P tilbake (sats 19 a).

**Eksempel.** Tre selgere og tre kjøpere, med strømmer (30, 10, 10), (5, 15, 10) og (5, 5, 10) og ankre (1,1), (1,2), (2,2), (2,3) og (3,3), som er et utspennende tre. Da er

| Â | Kjøper 1 | Kjøper 2 | Kjøper 3 |
| --- | --- | --- | --- |
| Selger 1 | 1 | 1 | 1,500 |
| Selger 2 | 0,111 | 1 | 1 |
| Selger 3 | 0,111 | 0,333 | 1 |

Kryssforholdet for selger 1 og 3 mot kjøper 1 og 3 er 6,000 i både P og Â. Lenken (1,3) har Â > 1 og gir varsel i steg 6.

**Realisert K.** Realisert nivå regnes rett fra strømmene. For hvert par naboledd er h\_t = H(i\_t | i\_(t+1)) regnet fra P^(t), og h\_T er entropien i siste ledds andeler. Da er K\_real = Σ h\_t. I eksemplet er h₁ = 0,927 og I₁ = 0,102 nats, mot h₁ = 1,030 når alle lenker er friksjonsfrie.

Er bare strømmene mellom naboledd kjent, er K\_real entropien til den Markov-kjeden de definerer. Den faktiske veifordelingen kan ha mer binding over flere ledd. Da er den faktiske entropien høyst K\_real, fordi H(i\_1, …, i\_T) = H(i\_T) + Σ H(i\_t | i\_(t+1), …, i\_T) ≤ H(i\_T) + Σ H(i\_t | i\_(t+1)). *Status: bevist i teksten (betinging senker entropi).* Stemmer ikke andelene på ledd t + 1 fra P^(t) og P^(t+1) overens, regnes hver h\_t fra sin egen matrise, og avviket vises.

**Hva friksjonsnivået tilfører.** Estimeres Â fra de samme strømmene, er K\_frikt = K\_real per konstruksjon, fordi P selv har produktform (sats 19 a). Nivået har derfor innhold på to måter:

- *Kontrafaktisk.* Behold Â og endre noe annet: andelene etter en fusjon, en lukking, eller Â med friksjonen fjernet på utvalgte lenker (A\_ij = 1). Forskjellen i K viser hvor mye hemmingene binder.
- *Begrenset form.* Gis A færre frie parametre, for eksempel én felles verdi på lenker fra en gruppe, blir gapet mellom K\_frikt og K\_real et mål på hvor godt formen passer. Estimering av slike former er ikke spesifisert her.

**Tre forbehold.** Modellen er mettet, så A fanger alt parspesifikt, også geografi og vane. Å lese −ln A\_ij/α som et diskriminerende prispåslag krever at alt annet er likt mellom lenken og ankrene. Og tallet avhenger av ankrene: andre ankre gir en annen A, men samme kryssforhold.

### 7.5 Bevis for sats 17 og 18

*Modell.* Aktør f eier produktene J\_f. Produkt j har kvalitet v\_j, pris p\_j og konstant marginalkostnad c\_j, og δ\_j = v\_j − p\_j. Utenforalternativet har δ = 0. Med aggregatet 𝒜 = 1 + Σ\_j e^(α·δ\_j) er produktandelen e^(α·δ\_j)/𝒜, utenforandelen S₀ = 1/𝒜, og CS = (1/α)·ln 𝒜 (sats 9).

*Steg 1: felles markup.* Aktør f maksimerer Σ\_(j∈J\_f) (p\_j − c\_j)·S\_j. Førsteordensbetingelsen for p\_j er 1 − α(p\_j − c\_j) + α·Σ\_(k∈J\_f) (p\_k − c\_k)·S\_k = 0. Høyresiden avhenger ikke av j, så alle produktene har samme markup μ\_f, og den oppfyller

```latex
\mu_f = \frac{1}{\alpha\,(1-S_f)}, \qquad S_f = \sum_{j\in J_f} S_j
```

*Steg 2: aggregativ form.* Definer aktørens *type* T\_f = Σ\_(j∈J\_f) e^(α(v\_j − c\_j)) og m\_f = α·μ\_f. Aktørens samlede attraktivitet er x\_f = T\_f·e^(−m\_f), og S\_f = x\_f/𝒜. For gitt 𝒜 sier førsteordensbetingelsen

```latex
T_f\,e^{-m} = \mathcal{A}\left(1-\frac{1}{m}\right), \qquad m > 1
```

Venstresiden faller strengt fra T\_f/e mot 0, og høyresiden stiger strengt fra 0 mot 𝒜. Det gir én løsning m\_f(𝒜). Øker 𝒜, stiger høyresiden, og m\_f faller. Altså er x\_f(𝒜) = T\_f·e^(−m\_f(𝒜)) strengt stigende og s\_f(𝒜) = 1 − 1/m\_f(𝒜) strengt avtakende i 𝒜.

*Steg 3: entydig likevekt.* En likevekt er et 𝒜 med 𝒜 = 1 + Σ\_f x\_f(𝒜), det vil si

```latex
G(\mathcal{A}) \;=\; \sum_f s_f(\mathcal{A}) + \frac{1}{\mathcal{A}} \;=\; 1
```

G er strengt avtakende, G(1) > 1, og G → 0 når 𝒜 → ∞, fordi s\_f(𝒜) ≤ T\_f/(e·𝒜). Det finnes altså nøyaktig én likevekt.

*Steg 4: sats 17.* La R være aktørene som fjernes, med q = Σ\_(f∈R) x\_f(𝒜₀)/𝒜₀ i den gamle likevekten 𝒜₀. Sett 𝒜\* = (1 − q)·𝒜₀ = 1 + Σ\_(f∉R) x\_f(𝒜₀) ≥ 1. For de gjenværende er G\_ny(𝒜) = Σ\_(f∉R) s\_f(𝒜) + 1/𝒜, og fordi x\_f er stigende og 𝒜\* ≤ 𝒜₀:

```latex
G_{\text{ny}}(\mathcal{A}^*) = \frac{1+\sum_{f\notin R} x_f(\mathcal{A}^*)}{\mathcal{A}^*} \;\le\; \frac{1+\sum_{f\notin R} x_f(\mathcal{A}_0)}{\mathcal{A}^*} = 1
```

med streng ulikhet når minst én aktør står igjen og q > 0. G\_ny er strengt avtakende og lik 1 i den nye likevekten, så 𝒜\_ny ≤ 𝒜\*. Dermed er α·ΔCS = ln(𝒜\_ny/𝒜₀) ≤ ln(1 − q). ∎

*CES.* Med etterspørsel q\_j = a\_j·p\_j^(−σ)·Y/H, H = 1 + Σ\_j a\_j·p\_j^(1−σ) og fast utgift Y gir samme regning en felles Lerner-indeks L\_f = 1/(σ − (σ − 1)·S\_f) for aktørens produkter. Med T\_f = Σ a\_j·c\_j^(1−σ) er h\_f = T\_f·(1 − L\_f)^(σ−1) og S\_f = h\_f/H. For gitt H løser S\_f ligningen T\_f·((σ − 1)(1 − S)/(σ − (σ − 1)S))^(σ−1) = H·S, der venstresiden faller og høyresiden stiger i S. Da er S\_f(H) avtakende og h\_f(H) = H·S\_f(H) stigende i H, og steg 3 og 4 gjelder uendret med 𝒜 erstattet av H. Nytten er ln Y + ln H/(σ − 1) pluss en konstant, så (σ − 1)·Δ ln V = ln(H\_ny/H₀) ≤ ln(1 − q). ∎

*Steg 5: sats 18.* Senkes T\_f ved gitt 𝒜, faller venstresiden i steg 2, og m\_f og s\_f faller. G faller da i hvert punkt, og den entydige løsningen 𝒜 faller strengt. CS faller med den. For marginalformelen: implisitt derivasjon av ligningen i steg 2 gir ∂x\_f/∂𝒜 = S\_f·D\_f og ∂x\_f/∂T\_f = (x\_f/T\_f)(1 − D\_f), der D\_f = x\_f/(x\_f + 𝒜/m\_f²). Med m\_f = 1/(1 − S\_f) og x\_f = S\_f·𝒜 blir D\_f = S\_f/(S\_f + (1 − S\_f)²). Fikspunktet 𝒜 = 1 + Σ x\_g(𝒜) med T\_f(τ) = (1 − τ)·T\_f gir d𝒜/dτ = −x\_f(1 − D\_f)/(1 − Φ), der Φ = Σ S\_g·D\_g < 1 fordi D\_g < 1 og Σ S\_g < 1. Siden α·CS = ln 𝒜, er α·dCS/dτ = −S\_f(1 − D\_f)/(1 − Φ). ∎

*Merknad om beviset.* Utkastet fra august viste entydighet ved å påstå at F(𝒜) = 1 + Σ x\_f(𝒜) har F′ < 1 for alle 𝒜. Det følger bare i likevekten: ulikheten F′ < Σ x\_f/𝒜 gir F′ < 1 bare der Σ x\_f < 𝒜, og for små 𝒜 er Σ x\_f/𝒜 nær antall aktører. Steg 3 over unngår problemet ved å skrive likevekten i andeler, der G er avtakende overalt. Utkastet formulerte dessuten resultatet som at kronetall regnet til faste priser er nedre grenser. Det gjelder bare (1/α)·ln(1 − q) når hele aktører fjernes, ikke ΔK/α og ikke delvis lukking (sats 18). CES-varianten er ny.

## 8. Terskler: fra HHI-nivåer til K-nivåer

HHI oppgis her på skalaen 0–10 000. En nivågrense på HHI tilsvarer 10 000/HHI effektive bedrifter og entropigrensen ln(10 000/HHI). Tersklene anvendes på h\_t, altså på leddet slik kundene møter det.

Regelverkene er av to typer. USA bruker *presumpsjoner*: over grensen antas fusjonen å skade. EU bruker *trygge havner*: under grensen er problemer lite sannsynlige, men over grensen følger ingen presumpsjon. EUs nye retningslinjer kaller dem markedsstrukturer som er «indicative» for at fusjonen ikke gir konkurranseskadelige virkninger (Europakommisjonen 2026, pkt. 133).

| Regelverk | Type | Grenser (HHI etter, økning) | Status |
| --- | --- | --- | --- |
| USA 2010 | Presumpsjon | Over 2 500 med økning over 200. Moderat konsentrert 1 500–2 500 | Erstattet 2023 |
| USA 2023 | Presumpsjon | Over 1 800 med økning over 100; eller økning over 100 og en aktør over 30 % | Gjeldende, bekreftet februar 2025 |
| EU 2004 | Trygg havn | Under 1 000; 1 000–2 000 med økning under 250; over 2 000 med økning under 150. Samlet andel under 25 % | Gjelder saker meldt før 1. januar 2027 |
| EU 2026, horisontale (pkt. 133) | Trygg havn | Under 1 000; 1 000–2 000 med økning under 250. Samlet andel under 25 %, eller under 50 % med økning under 150 | Vedtatt 7. desember 2026, C(2026) 8802 final. Gjelder saker meldt fra 1. januar 2027 |
| EU 2026, ikke-horisontale (pkt. 223) | Trygg havn for lukking | Hver part og partene samlet under 30 % og HHI etter under 2 000 i hvert relevant marked | Som over |
| Norge | Ingen egne | Konkurransetilsynet viser til at EUs retningslinjer «kan gi nyttig veiledning» | – |

Kilder og datoer: `04_terskler.md` i overleveringsmappen. Nivågrensene oversettes til entropi med ln(10 000/HHI):

| HHI | Effektive bedrifter | Grense for h\_t (nats) |
| --- | --- | --- |
| 1 000 | 10,0 | 2,303 |
| 1 500 | 6,7 | 1,897 |
| 1 800 | 5,6 | 1,715 |
| 2 000 | 5,0 | 1,609 |
| 2 500 | 4,0 | 1,386 |

Økningsgrensene har ingen entropiekvivalent. Fusjoner vurderes derfor med ΔHHI direkte (del 6.1 og 8.2).

EUs retningslinjer fra 7. desember 2026 erstatter retningslinjene fra 2004 (horisontale) og 2008 (ikke-horisontale). De horisontale tersklene er de samme som i utkastet fra april: kategorien «over 2 000 med økning under 150» er borte, og «under 50 % med økning under 150» er ny. Retningslinjene beskriver markeder med HHI under 1 000 som ukonsentrerte og over 2 000 som høyt konsentrerte (pkt. 69). Tre forbehold følger med tersklene: en fusjon kan likevel undersøkes når en part er ny i markedet, er en viktig konkurransekraft eller er en viktig innovatør; har en part allerede betydelig markedsmakt, kan selv en liten økning gi bekymring (pkt. 132); og ved høye andeler eller HHI over 2 000 krever kommisjonen tungt motbevis (pkt. 131). Appen bruker EU-tersklene som standard, merket som «EU-praksis som Konkurransetilsynet viser til». Tersklene er parametre.

### 8.1 Hva en entropiterskel garanterer

**Sats 12 (trygg flagging).** Er h\_t under ln(1/h\*), er kundemøtt HHI på leddet over h\*. *Status: følger av sats 3 og 7, begge Lean.*

Det motsatte gjelder ikke. Et ledd kan ha HHI over grensen og entropi som ser frisk ut, typisk en dominerende aktør med stor randsone. Entropitersklene er altså *mildere* enn HHI-tersklene i nivå, ikke strengere som tidligere utkast hevdet. Appen viser derfor begge: h\_t for kjedesammenhengen, kundemøtt HHI for nivåvurderingen.

**Sats 13 (kjedeterskel).** Er K under T·ln(1/h\*), har minst ett ledd h\_t under ln(1/h\*). *Status: bevist i teksten (gjennomsnittet kan ikke ligge under alle leddene).* For tre ledd og h\* = 0,18 er grensen K = 5,15. Et K over grensen frikjenner ikke, på grunn av flaskehalsen i del 5.3.

### 8.2 Endringsregler

- **Horisontale fusjoner:** bruk ΔHHI på leddet direkte, med regelverkets egne grenser (for eksempel økning over 100 til nivå over 1 800 i USA 2023, eller utenfor EUs trygge havner). Se samtidig på nivået i h\_t og utviklingen i K, som fanger gradvis konsolidering der hvert enkeltkjøp er lite (del 6.5).
- **Vertikale bindinger:** bruk endringen i kundemøtt HHI på samme punktskala. Uttrykt i entropi tilsvarer 100 punkter en økning i I\_t på om lag 0,054 nats ved nivå 1 800 og 0,039 ved nivå 2 500.
- **Vertikalt flagg:** I\_t over ln 2 betyr at bindingene har halvert kundenes effektive leverandørantall.

Endringsreglene for vertikale bindinger er et forslag. De er ikke kalibrert mot saker.

### 8.3 Indeksen som test: type I- og type II-feil

La nullhypotesen være at en transaksjon ikke endrer konkurransebildet. En type I-feil er å gripe inn feilaktig. En type II-feil er å la en skadelig transaksjon passere.

| Bruk | Type I-risiko | Type II-risiko | Hva et utslag betyr |
| --- | --- | --- | --- |
| Nivå på et ledd (h\_t mot terskel) | lav | reell | konsentrasjonen er over terskelen, også målt med HHI |
| Horisontal fusjon (ΔHHI) | som i dagens praksis | som i dagens praksis | samme test som tilsynene bruker |
| Vertikal lukking (fall i h\_t) | avhenger av gevinsten | lav for tilgangstap | tilgang og kundemøtt konsentrasjon er svekket; nettoeffekten er åpen |
| Vertikal integrasjon uten lukking | ingen | reell | indeksen gir ikke utslag |

**Nivå.** Entropigrensen er et gulv for markup, så et utslag er sjelden falsk alarm. Styrken er lavere: en dominerende aktør med stor randsone kan passere på entropi og likevel ha høy markup. Derfor vises kundemøtt HHI ved siden av.

**Vertikal lukking.** Her måler indeksen bare kostnadssiden. Gevinsten ved at internleveransen går uten margin er ikke med, så et utslag er et pålitelig varsel om at saken bør undersøkes, ikke en konklusjon om skade. I del 6.4 slår indeksen ut mens marginen på leddet samlet faller.

**Uten lukking.** Integrasjon som holder alle lenker åpne gir aldri utslag. Skade som oppstår uten formell lukking, for eksempel gjennom vridde vilkår, fanges først på friksjonsnivået i del 7.4.

## 9. Ufullstendige data: intervaller

Appen vil sjelden ha alle andeler og koblinger. Da gir den et intervall. La de observerte andelene summere til dekningsgraden c, la r = 1 − c være resten, og la m være den minste observerte andelen når det er de største som er observert.

### 9.1 Andeler på ett ledd

**Sats 14 (HHI-intervall).**

```latex
\sum_{\text{obs}} s_i^2 \;\le\; \mathrm{HHI}_t \;\le\; \sum_{\text{obs}} s_i^2 + \min(m,r)\cdot r
```

*Status: Lean (`residual_sq_ge`, `residual_sq_le`).* Nedre grense er en atomistisk rest. Øvre er en rest der ingen er større enn m. Vet man ikke at de største er observert, settes m = r, og bredden er r².

**Sats 15 (entropi-intervall).** Med H\_obs = −Σ s\_i ln s\_i over de observerte og N som tak på antall uobserverte bedrifter:

```latex
H_{\text{obs}} + r\ln\frac{1}{\min(m,r)} \;\le\; H_t \;\le\; H_{\text{obs}} + r\ln\frac{N}{r}
```

*Status: nedre grense Lean (`residual_entropy_ge`); øvre er standard (lik fordeling maksimerer entropien).* Uten et tak N er entropien ubegrenset oppad. HHI-intervallet er derfor det robuste, og N kan hentes fra foretaksregistre.

**Punktanslag.** Antas resten å ha samme fordeling som de observerte, er HHI lik Σs² + r²·Σ(s\_i/c)².

**Eksempel, dagligvare 2024** (NorgesGruppen 43,5 %, Coop 29,2 %, Rema 23,9 %, Bunnpris 3,3 %; sann HHI 0,333):

| Observert | Dekning | HHI-intervall | Bredde |
| --- | --- | --- | --- |
| De to største | 72,8 % | 0,275 – 0,349 | 0,074 |
| De tre største | 96,7 % | 0,332 – 0,333 | 0,001 |

### 9.2 Ukjente koblinger

Når andelene er kjent, men ikke hvem som handler med hvem, ligger den gjensidige informasjonen mellom null (åpen tilgang) og den minste av de to leddentropiene (full binding). Da er

```latex
\max(0,\,H_t - H_{t+1}) \;\le\; h_t \;\le\; H_t , \qquad \max_t H_t \;\le\; K \;\le\; \sum_t H_t
```

*Status: standard entropiulikheter; ikke maskinbevist.* Hver kjent eksklusivavtale eller eierbinding legges inn i tilgangsmatrisen og snevrer intervallet inn.

### 9.3 Følsomhet

Appen viser intervallet som funksjon av dekningsgraden. Markup-grensene i del 4 og 5 arver intervallet: nedre HHI-grense gir den forsiktige markup-grensen. Er selve dekningsgraden usikker, regnes intervallet for et spenn av c.

## 10. Regneeksempel

Kjeden har tre ledd: råvare (50/30/20 %), distribusjon (40/30/20/10 %) og detaljist (40/35/25 %). Elastisiteten er 2 på alle ledd. Summen av Lerner-indekser er regnet under Cournot per kunde.

| Scenario | h₁ | h₂ | h₃ | K | e^K | Σ Lerner, eksakt | Entropigrense (sats 7) | K-grense (sats 8) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Åpen tilgang | 1,030 | 1,280 | 1,081 | 3,390 | 29,7 | 0,512 | 0,487 | 0,485 |
| A: eksklusivt innkjøp | 0,607 | 1,280 | 1,081 | 2,967 | 19,4 | 0,639 | 0,581 | 0,558 |
| B: leveringsnekt | 0,755 | 1,280 | 1,081 | 3,116 | 22,5 | 0,594 | 0,544 | 0,531 |
| D: fusjon, distributør 3 og 4 | 1,030 | 1,089 | 1,081 | 3,199 | 24,5 | 0,533 | 0,517 | 0,516 |

Tre ting er verdt å lese ut:

- **Rekkefølgen holder.** I alle scenarier er eksakt sum større enn entropigrensen, som er større enn K-grensen.
- **Bindingene i A og B endrer ingen andel.** Leddvis HHI er 0,380, 0,300 og 0,345 i alle tre første rader. Hele utslaget kommer gjennom I₁.
- **A regner distributør 1 som kunde hos én selger.** Er bindingen et oppkjøp, går det volumet internt uten margin, og bildet snur (del 6.4).

Skriptet `grunnlagsartikkel_eksempler.py` regner ut eksemplene i del 3–10. Fusjonssimuleringen i del 4.3 og 6.1 ligger i `gjennomgang_etterproving.py`, og eksemplene i tillegg B og kontrollene av sats 17 og 18 i `fusjonssimulering.py`.

## 11. Lean-verifikasjon

Matematikken er formalisert i Lean 4.36.0 med Mathlib, i fem filer: `Kindex_Basic.lean`, `Kindex_Chain.lean`, `Kindex_Potential.lean`, `Kindex_Sinkhorn.lean` og `Kindex_Scaling.lean`. De inneholder 45 satser og hjelpesetninger, kompilerer uten `sorry`, og hviler bare på Leans tre standardaksiomer. Lukkingspotensialet (sats 16) er `closure_potential`, og satsene i tillegg A ligger i de to siste filene.

| Sats i artikkelen | Lean-navn | Dekning |
| --- | --- | --- |
| 1 Gjensidig informasjon ≥ 0 | `mutual_info_nonneg` | to ledd, med nuller |
| 2 Kjederegelen, K = Σ h\_t | `chain_rule` | to ledd, med nuller |
| 3 HHI ≥ e^(−H) | `hhi_ge_exp_neg_entropy` | positive andeler |
| 4 Åpen tilgang | `entropy_prod`, `path_hhi_mul` | to ledd |
| 5 Markup-grensen | `markup_ge_of_convex`, `markup_ge_entropy_bound` | generell m |
| 6 Fusjon | `merger_raises_markup`, `merger_lowers_entropy`, `merger_hhi` | generell m |
| Cournot | `cournot_lerner`, `cournot_hhi` | fra førsteordensbetingelsen |
| Dobbel marginalisering | `successive_cournot`, `integrated_cournot`, `double_marginalization`, `isoelastic_chain` | to symmetriske ledd |
| 7 Leddgrensen | `cond_concentration_bound` | generell |
| 8 K-markup-grensen | `chain_amgm` | vilkårlig antall ledd |
| 9 Log-sum | `logsum_decomposition` | generell |
| 10 Lukking | `closure_formula`, `closure_CS` | faste priser |
| 11 ΔK ≥ −ln(1 − q) | `kl_ge_neg_log_mass` | kjerneulikheten |
| 14–15 Intervaller | `residual_sq_le`, `residual_sq_ge`, `residual_entropy_ge` | HHI begge veier, entropi nedre |
| Sti-HHI ≤ leddets HHI | `path_sq_le_marginal_sq` | to ledd |

**Ikke maskinbevist:**

- utvidelsen fra to til T ledd for kjederegelen og suksessiv Cournot (følger ved induksjon)
- strukturell monotonisitet (sats 11, første del) og kjedeterskelen (sats 13)
- øvre entropigrense i sats 15 og ulikhetene i del 9.2
- lukkingstap med prisrespons (sats 17 og 18, bevist i del 7.5)
- friksjonskoblingen og identifikasjonen utover kryssforholdene (sats 19 og 20 b–c, bevist i del 7.4)
- entydig likevekt og identifikasjon av typer i fusjonssimuleringen (tillegg B)
- at kriteriet for døde lenker i sats A8 er uttømmende
- logit- og CES-formlene for markup og Nocke–Schutz-tilnærmingen, som er hentet fra litteraturen

* at Sinkhorn-iterasjonen konvergerer (se tillegg A)

**Hva Lean ikke gjør.** Lean kontrollerer at en sats følger av forutsetningene. Den kontrollerer ikke at forutsetningene passer et marked, eller at riktig sats brukes på riktig hendelse. Feilen i forrige utkast var av den typen.

## 12. Begrensninger

**Om teorien**

- **Grenser, ikke anslag.** Markup-satsene gir gulv. Faktisk markup kan ligge langt over, særlig med skjeve andeler eller samordnet atferd.
- **Atferd må antas.** Satsene dekker atferd der markup er stigende og konveks i andelen. Hvilken modell som passer et marked, sier indeksen ingenting om.
- **Kundevis konkurranse.** Sats 7 forutsetter at leverandørene konkurrerer om hver kunde for seg, med felles elastisitet. Forhandlinger mellom store parter er ikke modellert.
- **Utenforalternativ.** Med et utenforalternativ i logit gjelder sats 5 på andelene blant de interne varene, med markup-funksjonen justert tilsvarende.
- **Gitte andeler.** Andeler er endogene. Fusjonssimuleringen i tillegg B lar dem tilpasse seg, men bare innenfor den valgte konkurranseformen. Høy konsentrasjon kan komme av at den beste bedriften har vokst (Demsetz 1973), og da er den ikke et velferdstap.
- **Faste proporsjoner og statikk.** Kjedemodellen har én innsatsenhet per produktenhet. Nyetablering, investering og innovasjon er utenfor.
- **Delvis vertikal integrasjon.** Nettoeffekten er tvetydig, og indeksen viser bare de to vektskålene.

**Om dataene appen vil bruke**

- **Næringskode er ikke relevant marked.** Lokale markeder, import og konsern med én kode gir feil andeler.
- **Eierskap må konsolideres**, ellers telles datterselskaper som konkurrenter. Felles eierskap på tvers av konkurrenter (Azar, Schmalz og Tecu 2018) fanges ikke.
- **Koblinger mellom ledd er sjelden åpne data.** Uten dem gir appen intervallet i del 9.2.
- **Nodedefinisjonen styrer tallet.** K avhenger av om nodene er foretak, konsern eller grupper. Sammenligninger krever samme definisjon.

Appen er et screeningverktøy. Den peker ut kjeder og ledd som fortjener et nærmere blikk, og sier hvor mye av bildet som er ukjent.

## Tillegg A. Den strukturelle koblingen

Del 2 definerer koblingen mellom to ledd som den med størst entropi blant alle som respekterer andelene og de stengte lenkene. Tillegget viser at den finnes, hvordan man kjenner den igjen, og at sats 16 ikke avhenger av formen. Alt er formalisert i `Kindex_Sinkhorn.lean`.

**Sats A1 (eksistens).** Finnes det én tillatt kobling, finnes det en med størst entropi. *Status: Lean (`exists_max_entropy_coupling`).* Mengden av tillatte koblinger er lukket og begrenset, og entropien er kontinuerlig. K er dermed veldefinert for enhver gjennomførbar kombinasjon av andeler og tilgangsmatrise.

**Sats A2 (gjenkjenning).** Har en tillatt kobling formen u\_i · A\_ij · v\_j med positive u og v, har ingen annen tillatt kobling større entropi. *Status: Lean (`product_form_max_entropy`).*

Dette er det som gjør utregningen etterprøvbar. Appen kjører Sinkhorn-iterasjon og får en matrise. Har den riktige rad- og kolonnesummer og produktform, er den per sats A2 den strukturelle koblingen. Man trenger altså ikke stole på at iterasjonen konvergerer; resultatet kan kontrolleres direkte.

**Sats A3 (kryssforhold).** På produktform bestemmes kryssforholdene i strømmene av tilgangsmatrisen alene. Skaleringene faller bort. *Status: Lean (`cross_ratio_invariant`).* Dette er grunnlaget for identifikasjonen i del 7.4.

**Sats A4 (sats 16 uten produktform).** Har en kobling størst entropi blant alle med samme andeler og samme rad for aktøren, er den gjensidige informasjonen høyst Λ(s). *Status: Lean (`closure_potential_maxent`, med `mutual_info_eq`).* Beviset bytter ut de andre radene med et felles gjennomsnitt, som er tillatt og ikke har lavere entropi, og bruker så sats 16 på den nye koblingen.

**Sats A5 (entydighet).** To tillatte koblinger som begge har størst entropi, er like. *Status: Lean (`max_entropy_coupling_unique`).* Var de ulike, ville gjennomsnittet av dem vært tillatt og hatt strengt større entropi, fordi x·ln x er strengt konveks. Den strukturelle koblingen er altså entydig bestemt av andelene og tilgangsmatrisen, og det samme gjelder alt som regnes fra den: K, h\_t, I\_t og kundemøtt HHI.

### A.1 Når produktformen finnes

**Sats A6 (Sinkhorns eksistenssats).** Finnes det en tillatt kobling som er positiv på alle åpne lenker, finnes det positive skaleringer u og v slik at u\_i · A\_ij · v\_j er tillatt. *Status: Lean (`exists_scaling`). Sinkhorn (1964) beviste tilfellet med strengt positiv kvadratisk matrise og like rad- og kolonnesummer.*

Beviset går gjennom det duale problemet: man minimerer summen av A\_ij·(e^(a\_i + b\_j) − Q\_ij·(a\_i + b\_j)) over a og b, der Q er den positive koblingen. Minimum finnes fordi hvert ledd vokser uten grense i begge retninger (`exists_dual_minimizer`). I minimum stemmer rad- og kolonnesummene (`row_stationary`), vist med ulikheten ln x ≤ x − 1 i stedet for derivasjon.

**Sats A7 (karakterisering).** Under samme forutsetning er koblingen med størst entropi nettopp koblingen på produktform. *Status: Lean (`max_entropy_is_product_form`), fra A2, A5 og A6.* Påstanden i del 2 om formen u\_i · A\_ij · v\_j er dermed bevist, med forutsetningen uttalt.

### A.2 Døde lenker

Forutsetningen i A6 kan svikte. En lenke kan være åpen i tilgangsmatrisen og likevel ikke kunne bære volum, fordi andelene ikke gir plass.

*Eksempel.* To aktører på hvert ledd, alle med 50 %. Oppstrømsaktør 2 kan bare levere til kunde 2. Da fyller aktør 2 hele behovet til kunde 2, og lenken fra aktør 1 til kunde 2 bærer null i enhver tillatt kobling, selv om den er åpen. Den eneste tillatte koblingen kan ikke skrives på produktform med positive skaleringer, og Sinkhorn-iterasjonen driver skaleringene mot null og uendelig.

**Sats A8 (mettet delmengde).** Kan aktørene i en mengde R bare levere til kundene i en mengde C, og summerer andelene i R og C til det samme, er enhver lenke inn i C fra en aktør utenfor R død. *Status: Lean (`dead_link_of_tight`).* Dette gir appen en kontrollerbar grunn til å fjerne en lenke.

**Sats A9 (gjenkjenning med døde lenker).** La B være tilgangsmatrisen etter at døde lenker er fjernet. Har en tillatt kobling formen u\_i · B\_ij · v\_j, har den størst entropi blant alle koblinger som er tillatt under den opprinnelige matrisen. *Status: Lean (`product_form_max_entropy_dead`).*

**Fremgangsmåte for appen.** Finn døde lenker med en flytberegning: en lenke er død når største mulige volum på den er null. Beregningen gir samtidig den mettede delmengden som begrunnelse, og A8 kontrollerer begrunnelsen. Kjør så Sinkhorn-iterasjon på den reduserte matrisen, og kontroller resultatet mot A9. Består det kontrollen, er det per A5 den eneste strukturelle koblingen.

Døde lenker har også økonomisk innhold. De viser at en binding ett sted kan stenge en tilsynelatende åpen lenke et annet sted. Appen bør vise dem, ikke bare fjerne dem.

**Ikke formalisert.** To ting.

- *At Sinkhorn-iterasjonen konvergerer.* Appen trenger det ikke, fordi den kontrollerer svaret i stedet for å stole på iterasjonen.
- *At A8 er uttømmende,* altså at enhver død lenke har en mettet delmengde som begrunnelse. Det er maks-flyt/min-kutt-satsen (Ford og Fulkerson 1956) anvendt på transportproblemet, og siteres som kjent teori. Den er etterprøvd numerisk: av 21 215 åpne lenker i tilfeldige kjeder var 4 026 døde, og kriteriet fant alle, uten avvik mot en uavhengig lineær optimering (`dode_lenker_test.py`).

Ingen av dem kan gi et galt tall som ser riktig ut. Skulle en død lenke bli oversett, feiler kontrollen mot A9, og appen vet at svaret ikke er bekreftet.

## Tillegg B. Fusjonssimulering

Del 6.1 sier at horisontale fusjoner vurderes med ΔHHI. Tillegget gir det neste steget: en ny likevekt på leddet etter fusjonen, regnet under en valgt konkurranseform. Resultatet er prisendring, tap i konsumentoverskudd i kroner, og den kostnadsreduksjonen som ville holdt forbrukerne skadesløse (Werden 1996).

Alt i dette tillegget er **modellanslag**, ikke grenser. Tallene avhenger av konkurranseformen, av parameteren (ε, α eller σ) og, for logit og CES, av utenforandelen S₀. Kostnadene holdes faste. Nyetablering og samordnet atferd er utenfor. Appen viser derfor tallene for hele parameterspennet og oppgir alltid formen. Fusjoner måles aldri med ΔK/α.

**Felles inndata.** Andelene s\_f på leddet (summerer til 1 over aktørene), de to aktørene a og b som fusjonerer, og markedsstørrelsen M: omsetningen på leddet per år, i kroner, før fusjonen. Formen velges etter leddet: Cournot for homogene varer, logit for differensierte varer med absolutte påslag, CES for differensierte varer med proporsjonale påslag.

**Ufullstendige andeler.** Simuleringen trenger alle aktører. Er bare en del observert, kjøres den for to ytterpunkter: resten som én aktør, og resten som mange små aktører med andel høyst lik den minste observerte. Resultatet vises som spenn.

### B.1 Cournot med konstant elastisitet

**Antakelser.** Homogen vare, konstante marginalkostnader og etterspørsel Q = k·P^(−ε) med markedselastisitet ε.

**Hvorfor konstant elastisitet.** Tre grunner. Den er samme form som i del 5.1, så tallene henger sammen med markup-grensene. Den kalibreres med én parameter, ε, som appen allerede bruker, uten et ekstra metningspunkt slik lineær etterspørsel krever. Og likevekten har lukket form. Formen er konveks, og konveks etterspørsel gir høyere gjennomvelting av kostnadsøkninger enn lineær. Prisvirkningen blir derfor større enn med lineær etterspørsel ved samme ε i utgangspunktet. I eksemplet i B.4 gir lineær etterspørsel en prisøkning på 1,250 % mot 2,000 %. Det er del av modellvalget, og grunnen til at ε vises som spenn.

**Kalibrering.** Sett P₀ = 1 og Q₀ = 1. Førsteordensbetingelsen (P − c\_i)/P = s\_i/ε gir c\_i = 1 − s\_i/ε. Det krever s\_i < ε for alle i.

**Fusjonen.** Med konstante marginalkostnader produserer den fusjonerte aktøren bare ved det billigste anlegget: c\_m = min(c\_a, c\_b), minus eventuell effektivitetsgevinst (Salant, Switzer og Reynolds 1983; Farrell og Shapiro 1990).

**Likevekt.** Summeres førsteordensbetingelsene q\_i = ε·Q·(1 − c\_i/P) over de k aktive aktørene, blir

```latex
P = \frac{\sum_{i\,\text{aktiv}} c_i}{k - 1/\varepsilon}
```

En aktør er aktiv når c\_i < P. Algoritme: sorter kostnadene, regn P med alle, og fjern den dyreste så lenge c\_i ≥ P. Krever k > 1/ε; ellers finnes ingen likevekt, og appen sier det. Uten effektivitetsgevinst faller ingen ut, fordi prisen stiger.

**Sats B1 (Cournot, lukket form).** Uten effektivitetsgevinst, med n aktører før fusjonen og s\_min = min(s\_a, s\_b), er

```latex
\frac{P_1}{P_0} - 1 = \frac{s_{\min}}{\varepsilon\,(n-1) - 1}, \qquad \frac{\Delta c^*}{P_0} = \frac{s_{\min}}{\varepsilon}
```

der Δc\* er reduksjonen i marginalkostnad ved det billigste anlegget som holder prisen uendret. *Bevis.* Σ c\_i = n − 1/ε fordi andelene summerer til 1. Etter fusjonen faller den dyreste av c\_a og c\_b ut, med c = 1 − s\_min/ε, og nevneren blir n − 1 − 1/ε. Det gir første formel. For den andre: er prisen uendret, er rivalenes kvanta uendret, så den fusjonerte må produsere q\_a + q\_b. Førsteordensbetingelsen gir da P − c\_m = (P − c\_a) + (P − c\_b), altså c\_m = c\_a + c\_b − P. ∎ *Status: bevist i teksten. Betingelsen c\_m = c\_a + c\_b − P gjelder for enhver etterspørselsform (Farrell og Shapiro 1990).*

Fusjonen virker altså som om den minste parten forsvinner. Prisvirkningen avhenger av n direkte, så en uobservert randsone betyr mye. Det er grunnen til spennet over.

**Tap i konsumentoverskudd.** Med Q₀ = 1 ved P₀ = 1 er

```latex
\Delta W = M\int_1^{P_1} x^{-\varepsilon}\,dx = M\,\frac{P_1^{\,1-\varepsilon}-1}{1-\varepsilon} \quad (\varepsilon \ne 1), \qquad \Delta W = M\ln P_1 \quad (\varepsilon = 1)
```

### B.2 Multiprodukt-logit-Bertrand med utenforalternativ

**Antakelser.** Modellen i del 7.5: Bertrand, logit-etterspørsel, konstante marginalkostnader, aktører med flere produkter, og et utenforalternativ med andel S₀. Logit-simulering av fusjoner er standard i praksis (Werden og Froeb 1994).

**Inndata.** Andelene s\_f, S₀, gjennomsnittlig egenpriselastisitet ε for aktørene, og M.

**Kalibrering.** Andelene av total etterspørsel er S\_f = s\_f·(1 − S₀). Aktør f sin egenpriselastisitet er α·p·(1 − S\_f). Med s̄ = Σ S\_f² / Σ S\_f gir det

```latex
\frac{1}{\alpha} = \frac{\bar p\,(1-\bar s)}{\varepsilon}
```

Regn videre med α = 1, slik at markup og priser er i enheter av 1/α.

**Sats B2 (identifikasjon og entydighet).** Gitt S\_f > 0 og S₀ > 0 finnes nøyaktig én typevektor som gjør de observerte andelene til en likevekt:

```latex
\mathcal{A}_0 = \frac{1}{S_0}, \qquad m_f = \frac{1}{1-S_f}, \qquad T_f = S_f\,\mathcal{A}_0\,e^{m_f}
```

Etter enhver endring i typene er den nye likevekten entydig. *Status: bevist i teksten (del 7.5, steg 1–3); at førsteordensbetingelsene gir beste respons, er fra litteraturen.*

**Fusjonen og andre endringer.** En fusjon der begge sortimentene består, gir T\_m = T\_a + T\_b. Salg av butikker flytter en andel av en type til en annen aktør. Exit fjerner en type. Delvis lukking ganger en type med 1 − τ.

**Algoritme.** To nestede rotsøk, begge på strengt monotone funksjoner, så bisection konvergerer alltid:

1. For gitt 𝒜 og type T: finn m i (1, m\_hi) der ψ(m) = ln T − m − ln 𝒜 − ln(1 − 1/m) = 0, med m\_hi = max(2, ln T − ln 𝒜 + ln 2 + 1). ψ er strengt avtakende, går mot +∞ ved m = 1 og er negativ i m\_hi. Da er x = T·e^(−m) og s = 1 − 1/m.
2. Finn 𝒜 i (1, 1 + Σ T\_f/e) der G(𝒜) = Σ\_f s\_f(𝒜) + 1/𝒜 − 1 = 0. G er strengt avtakende, positiv i 1 og negativ i øvre ende.

Med relativ toleranse 10⁻¹⁴ trengs om lag 50–60 halveringer per rot. Brent-metoden er raskere, men ikke nødvendig. Fikspunktiterasjon 𝒜 ← 1 + Σ x\_f(𝒜) fra 𝒜 = 1 konvergerer også, men langsomt når Φ i sats 18 er nær 1, og anbefales ikke. Kontroll før visning: andelene etter skal summere til 1 − 1/𝒜, og m\_f(1 − S\_f) = 1 for hver aktør.

**Utdata.**

- *Prisendring.* For rivaler α·Δp\_f = m\_f,etter − m\_f,før. For de fusjonerte produktene α·Δp = m\_m,etter − m\_a,før og m\_m,etter − m\_b,før. Som andel av snittprisen: Δp/p̄ = α·Δp·(1 − s̄)/ε.
- *Konsumentoverskudd.* α·ΔCS = ln(𝒜\_etter/𝒜\_før) per kjøp. Antall kjøp er M/(p̄·(1 − S₀)), så tapet i kroner er

```latex
\Delta W = \frac{M}{1-S_0}\cdot\frac{1-\bar s}{\varepsilon}\cdot\bigl|\ln(\mathcal{A}_{\text{etter}}/\mathcal{A}_{\text{før}})\bigr|
```

- *Kompenserende kostnadsreduksjon* (sats B3 under): α·Δc\* = ln φ, og som andel av snittprisen Δc\*/p̄ = ln φ·(1 − s̄)/ε.
- *Kontrolltall.* Nocke og Schutz (2025): α·ΔCS ≈ −ΔHHI, med andeler av total etterspørsel. Tilnærmingen er god for små fusjoner og blir dårligere for store (del 4.3). Den vises som kontroll, ikke som resultat.

**Sats B3 (kompenserende kostnadsreduksjon, lukket form).** La aktør m være den fusjonerte. Forbrukerne er skadesløse når 𝒜 = 𝒜₀. Da er de andres x\_g(𝒜₀) uendret, og m må ha

```latex
x_m^* = \mathcal{A}_0 - 1 - \sum_{g\ne m} x_g(\mathcal{A}_0), \qquad S_m^* = \frac{x_m^*}{\mathcal{A}_0}, \qquad \varphi = \frac{x_m^*\,e^{1/(1-S_m^*)}}{T_m}
```

En lik reduksjon Δc i marginalkostnaden på alle m sine produkter ganger T\_m med e^(α·Δc), så α·Δc\* = ln φ. Ved en ren fusjon er S\_m\* = S\_a + S\_b. *Bevis.* CS = (1/α)·ln 𝒜, x\_g avhenger bare av 𝒜 og T\_g (del 7.5, steg 2), og identifikasjonen i sats B2 gir T fra S. ∎ *Status: bevist i teksten; etterprøvd mot rotfinning (`fusjonssimulering.py`, del 3).* Ingen ytre rotfinning trengs; x\_g(𝒜₀) regnes med steg 1 i algoritmen.

### B.3 CES-Bertrand med utenforalternativ

**Antakelser.** Etterspørsel q\_j = a\_j·p\_j^(−σ)·Y/H med H = 1 + Σ a\_j·p\_j^(1−σ), fast utgift Y på sektoren, konstante marginalkostnader og σ > 1 (del 7.5). Andelene er utgiftsandeler.

**Inndata.** Andelene s\_f, S₀, substitusjonselastisiteten σ og M. Er en egenpriselastisitet ε kjent i stedet, gir e\_f = σ − (σ − 1)·S\_f, vektet med andelene, σ = (ε − s̄)/(1 − s̄).

**Kalibrering.** S\_f = s\_f·(1 − S₀), H₀ = 1/S₀, L\_f = 1/(σ − (σ − 1)·S\_f) og T\_f = S\_f·H₀/(1 − L\_f)^(σ−1). Identifikasjon og entydighet følger som i sats B2 (del 7.5, CES). *Status: bevist i teksten.*

**Algoritme.**

1. For gitt H og type T: finn S i (0, 1) der ψ(S) = ln T + (σ − 1)·\[ln(σ − 1) + ln(1 − S) − ln(σ − (σ − 1)·S)\] − ln H − ln S = 0. ψ er strengt avtakende fra +∞ til −∞.
2. Finn H i (1, 1 + Σ T\_f·((σ − 1)/σ)^(σ−1)) der G(H) = Σ\_f S\_f(H) + 1/H − 1 = 0. G er strengt avtakende, positiv i 1 og negativ i øvre ende, fordi 1 − L\_f ≤ (σ − 1)/σ.

**Utdata.**

- *Prisendring,* relativ: p\_etter/p\_før = (1 − L\_før)/(1 − L\_etter), for de fusjonerte produktene med felles L\_m,etter.
- *Konsumentoverskudd.* (σ − 1)·Δ ln V = ln(H\_etter/H\_før). Med Y = M/(1 − S₀) er tapet, målt som kompenserende variasjon,

```latex
\Delta W = Y\left[\left(\frac{H_{\text{før}}}{H_{\text{etter}}}\right)^{1/(\sigma-1)} - 1\right]
```

- *Kompenserende kostnadsreduksjon.* Som i sats B3: S\_m\* = 1 − 1/H₀ − Σ\_(g≠m) S\_g(H₀), L\_m\* = 1/(σ − (σ − 1)·S\_m\*), T\* = H₀·S\_m\*/(1 − L\_m\*)^(σ−1) og φ = T\*/T\_m. En proporsjonal kostnadsreduksjon δ ganger T med (1 − δ)^(1−σ), så δ = 1 − φ^(−1/(σ−1)), som andel av marginalkostnaden.

### B.4 Eksempler for testing

Distribusjonsleddet fra del 10: andeler 40, 30, 20 og 10 %. Aktør 3 og 4 fusjonerer, M = 1 000 mill. kr. Tallene er regnet med `fusjonssimulering.py` og er referanse for motorens tester. Prisendringer er i prosent.

| Utdata | Cournot, ε = 2 | Logit, S₀ = 0,10, ε = 2 | CES, S₀ = 0,10, σ = 3 |
| --- | --- | --- | --- |
| Hjelpestørrelser | c = (0,800; 0,850; 0,900; 0,950) | s̄ = 0,270; 𝒜₀ = 10,000; 𝒜₁ = 9,503 | H₀ = 10,000; H₁ = 9,693 |
| Velferd per kjøp | – | α·ΔCS = −0,051 | (σ − 1)·Δ ln V = −0,031 |
| Prisendring aktør 1 | 2,000 % (felles pris) | 0,884 % | 0,524 % |
| Prisendring aktør 2 | 2,000 % | 0,639 % | 0,367 % |
| Prisendring, produktene til aktør 3 | 2,000 % | 3,883 % | 3,688 % |
| Prisendring, produktene til aktør 4 | 2,000 % | 8,285 % | 7,723 % |
| Andelsvektet prisendring | 2,000 % | 2,150 % | 1,829 % |
| Andeler av total etter (1, 2, fusjonert) | – | 0,370; 0,279; 0,246 | 0,368; 0,277; 0,253 |
| Tap i konsumentoverskudd | 19,608 mill. kr | 20,692 mill. kr | 17,476 mill. kr |
| φ | – | 1,208 | 1,123 |
| Kompenserende kostnadsreduksjon | 5,000 % av P₀ | 6,897 % av snittpris | 5,640 % av marginalkostnad |
| Kontrolltall | – | −ΔHHI = −0,032 | – |

Logit-raden viser hvorfor Nocke–Schutz-tallet bare er kontroll: for en fusjon av 18 og 9 % av total etterspørsel er det eksakte tapet 0,051 mot tilnærmingens 0,032.

**Coop/ICA.** Skriptet gjenskaper tabellene i kap. 9 og 10 i `caser/Coop-ICA_K-analyse.md`, blant annet α·ΔCS = −0,056 ved vedtaket med S₀ = 0,10, og tap på 3,0 mrd. kr/år ved ε = 2,5. s̄ regnes per S₀ etter definisjonen i B.2 og er 0,273, 0,251 og 0,195 for S₀ = 2, 10 og 30 %.

### B.5 Hva simuleringen ikke sier

- **Modellanslag, ikke grenser.** Ingen av tallene er en nedre eller øvre grense for den faktiske virkningen. Formvalget alene kan endre dem mye, som tabellen over viser.
- **Faste kostnader.** Effektivitetsgevinster kommer bare inn gjennom den kompenserende kostnadsreduksjonen, som er et krav, ikke et anslag.
- **Statisk.** Nyetablering og reposisjonering er utenfor. Med fri etablering kan virkningen på lang sikt bli mindre (Anderson, Erkal og Piccinin 2020).
- **Ett ledd.** Simuleringen regner leddet for seg. Vertikale virkninger behandles i del 6.4 og i del 7.

## 13. Litteratur

Referansene er kontrollert mot forlag, tidsskrift eller RePEc i desember 2026. Felt som ikke kunne bekreftes, er merket.

**Konsentrasjonsmål og entropi**

- Theil, H. (1967): *Economics and Information Theory*. North-Holland.
- Hart, P. E. (1971): «Entropy and Other Measures of Concentration», *Journal of the Royal Statistical Society, Series A* 134, 73–85.
- Hannah, L. og J. A. Kay (1977): *Concentration in Modern Industry: Theory, Measurement and the U.K. Experience*. Macmillan.
- Adelman, M. A. (1969): «Comment on the "H" Concentration Measure as a Numbers-Equivalent», *Review of Economics and Statistics* 51(1), 99–101.
- Rényi, A. (1961): «On Measures of Entropy and Information», *Proceedings of the Fourth Berkeley Symposium on Mathematical Statistics and Probability*, bind 1, 547–561. University of California Press.
- Faddeev, D. K. (1956): «On the Concept of Entropy of a Finite Probabilistic Scheme», *Uspekhi Matematicheskikh Nauk* 11(1), 227–231. På russisk.
- Riso, L. og M. G. Zoia (2026): «Structural Concentration in Weighted Networks: A Class of Topology-Aware Indices», arXiv:2603.21918.

**Markup og markedsstruktur**

- Cowling, K. og M. Waterson (1976): «Price-Cost Margins and Market Structure», *Economica* 43(171), 267–274.
- Bresnahan, T. F. (1989): «Empirical Studies of Industries with Market Power», i R. Schmalensee og R. D. Willig (red.), *Handbook of Industrial Organization*, bind 2, 1011–1057. North-Holland.
- Anderson, S. P., A. de Palma og J.-F. Thisse (1992): *Discrete Choice Theory of Product Differentiation*. MIT Press.
- Caplin, A. og B. Nalebuff (1991): «Aggregation and Imperfect Competition: On the Existence of Equilibrium», *Econometrica* 59(1), 25–59.
- Nocke, V. og N. Schutz (2018): «Multiproduct-Firm Oligopoly: An Aggregative Games Approach», *Econometrica* 86(2), 523–557.
- Nocke, V. og N. Schutz (2025): [«An Aggregative Games Approach to Merger Analysis in Multiproduct-Firm Oligopoly»](https://www.nber.org/papers/w24578), *RAND Journal of Economics* 56(3), 233–250.
- Anderson, S. P., N. Erkal og D. Piccinin (2020): «Aggregative Games and Oligopoly Theory: Short-Run and Long-Run Analysis», *RAND Journal of Economics* 51(2), 470–495.
- Demsetz, H. (1973): «Industry Structure, Market Rivalry, and Public Policy», *Journal of Law and Economics* 16(1), 1–9.
- Azar, J., M. C. Schmalz og I. Tecu (2018): «Anticompetitive Effects of Common Ownership», *Journal of Finance* 73(4), 1513–1565.

**Fusjonssimulering**

- Salant, S. W., S. Switzer og R. J. Reynolds (1983): «Losses from Horizontal Merger: The Effects of an Exogenous Change in Industry Structure on Cournot-Nash Equilibrium», *Quarterly Journal of Economics* 98(2), 185–199.
- Farrell, J. og C. Shapiro (1990): «Horizontal Mergers: An Equilibrium Analysis», *American Economic Review* 80(1), 107–126.
- Werden, G. J. og L. M. Froeb (1994): «The Effects of Mergers in Differentiated Products Industries: Logit Demand and Merger Policy», *Journal of Law, Economics, and Organization* 10(2), 407–426.
- Werden, G. J. (1996): «A Robust Test for Consumer Welfare Enhancing Mergers among Sellers of Differentiated Products», *Journal of Industrial Economics* 44(4), 409–413.

**Vertikale forhold**

- Spengler, J. J. (1950): «Vertical Integration and Antitrust Policy», *Journal of Political Economy* 58(4), 347–352.
- Greenhut, M. L. og H. Ohta (1979): «Vertical Integration of Successive Oligopolists», *American Economic Review* 69(1), 137–141.
- Salinger, M. A. (1988): «Vertical Mergers and Market Foreclosure», *Quarterly Journal of Economics* 103(2), 345–356.
- Ordover, J. A., G. Saloner og S. C. Salop (1990): «Equilibrium Vertical Foreclosure», *American Economic Review* 80(1), 127–142.
- Hart, O. og J. Tirole (1990): «Vertical Integration and Market Foreclosure», *Brookings Papers on Economic Activity: Microeconomics* 1990, 205–286.
- Rey, P. og J. Tirole (2007): «A Primer on Foreclosure», i M. Armstrong og R. Porter (red.), *Handbook of Industrial Organization*, bind 3, 2145–2220. North-Holland.
- Moresi, S. og S. C. Salop (2013): «vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers», *Antitrust Law Journal* 79(1), 185–214.
- Sheu, G. og C. Taragin (2021): «Simulating Mergers in a Vertical Supply Chain with Bargaining», *RAND Journal of Economics* 52(3), 596–632.

* Galbraith, J. K. (1952): *American Capitalism: The Concept of Countervailing Power*. Houghton Mifflin.
* Horn, H. og A. Wolinsky (1988): «Bilateral Monopolies and Incentives for Merger», *RAND Journal of Economics* 19(3), 408–419.
* Dobson, P. W. og M. Waterson (1997): «Countervailing Power and Consumer Prices», *Economic Journal* 107(441), 418–430.

- Rasmusen, E. B., J. M. Ramseyer og J. S. Wiley Jr. (1991): «Naked Exclusion», *American Economic Review* 81(5), 1137–1145.
- Segal, I. R. og M. D. Whinston (2000): «Naked Exclusion: Comment», *American Economic Review* 90(1), 296–309.

**Velferd, ruting og maks-entropi**

- Small, K. A. og H. S. Rosen (1981): «Applied Welfare Economics with Discrete Choice Models», *Econometrica* 49(1), 105–130.
- Eaton, J. og S. Kortum (2002): «Technology, Geography, and Trade», *Econometrica* 70(5), 1741–1779.
- Antràs, P. og A. de Gortari (2020): [«On the Geography of Global Value Chains»](https://www.nber.org/papers/w23456), *Econometrica* 88(4), 1553–1598.
- Wilson, A. G. (1970): *Entropy in Urban and Regional Modelling*. Pion.
- Sinkhorn, R. (1964): «A Relationship Between Arbitrary Positive Matrices and Doubly Stochastic Matrices», *Annals of Mathematical Statistics* 35(2), 876–879.
- Galichon, A. (2016): *Optimal Transport Methods in Economics*. Princeton University Press.

* Ford, L. R. Jr. og D. R. Fulkerson (1956): «Maximal Flow Through a Network», *Canadian Journal of Mathematics* 8, 399–404.

**Regelverk**

- Europakommisjonen (2026): [*Guidelines on the assessment of mergers under Council Regulation (EC) No 139/2004*](https://competition-policy.ec.europa.eu/mergers/review-merger-guidelines_en), C(2026) 8802 final, 7. desember 2026. Pkt. 67–69, 131–133 og 223.
