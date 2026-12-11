# Overlapp: Ulanowicz' nettverksanalyse, Jost' diversitetsdeling og Finkelstein–Friedberg

Desember 2026.

Notatet sammenligner K-index med tre tradisjoner som bruker den samme matematikken: Ulanowicz' økologiske nettverksanalyse (ascendency og AMI), Jost' deling av diversitet i alfa og beta, og Finkelstein og Friedbergs entropimål for konsentrasjon i fusjonssaker fra 1967. Spørsmålet er hvor mye av K-index som allerede finnes der.

**Hva vi har lest i fulltekst.**

- Ulanowicz (2004), oversiktsartikkelen, publisert versjon fra forfatterens nettside. Informasjonsdelen er s. 333–336.
- Goerner, Lietaer og Ulanowicz (2009), publisert versjon fra Ulanowicz' nettside.
- Huang og Ulanowicz (2014), åpen publisert versjon (PLoS ONE).
- Jost (2007), publisert versjon, med tillegg A (bevis 1–4) og rettelsen fra 2009.
- Finkelstein og Friedberg (1967), publisert versjon fra Yales åpne arkiv, og Stiglers kommentar i samme hefte.
- Hirata og Ulanowicz (1984), publisert versjon, s. 261–269. Siste side (s. 270, slutten av tillegget og litteraturlisten) manglet i filen vi fikk.
- Ulanowicz og Norden (1990), publisert versjon, s. 429–437. Filen er komplett: forside pluss alle ni sidene.
- Ulanowicz (1986) har vi *ikke* lest. Det vi sier om den, er gjengitt fra de andre tekstene.

Alle tall i notatet er regnet på nytt med et eget skript. Skriptet gjengir artikkelens tall (I₁ = 0,423, K = 0,943 og 2,967).

---

## 1. Sammendrag

- **I\_t er AMI.** For ett ledd-par er Ulanowicz' gjennomsnittlige gjensidige informasjon (AMI) nøyaktig I\_t, når nettverket er strømmene mellom de to leddene.
- **K er halve overheaden.** Vi viser en identitet vi ikke har funnet i noen av tekstene vi leste, heller ikke i Hirata og Ulanowicz (1984). Se kjeden som ett Ulanowicz-nettverk: import inn på første ledd, strømmer mellom leddene og eksport ut av siste ledd, med samme volum V gjennom hvert ledd. Da er overheaden Φ = 2V·K, og ascendency er A = V·[(T+1)·ln(T+1) + Σ I\_t]. Halvparten av overheaden er kjederegelen lest oppover (Σ h\_t + H\_T). Den andre halvparten er kjederegelen lest nedover (H₁ + Σ g\_t, del 7.3). K-index er altså, for en lagdelt kjede, Ulanowicz' overhead per volumenhet delt på to.
- **e^(h\_t) og e^(I\_t) er Jost' alfa og beta.** La kundene på ledd t+1 være «samfunnene», med vekt lik volumandelen, og leverandørene «artene». Da er Jost' alfa e^(h\_t), gamma e^(H\_t) og beta e^(I\_t). Jost viser at bare Shannon-mål kan deles i uavhengig alfa og beta når vektene er ulike. Det er nettopp K-index' situasjon.
- **Entropi som konsentrasjonsmål i fusjonsrett er fra 1967, og det er vertikal binding også.** Finkelstein og Friedbergs mål er C = e^H. De har også en egen regel for vertikal integrasjon og eksklusive kontrakter: entropimålet faller uten at andelene endres. Regelen er ad hoc. Den treffer e^(h\_t) i ett symmetrisk eksempel, men ikke ellers.
- **Goerner mfl. (2009) bruker ikke AMI som mål på markedsmakt.** AMI ganget med gjennomstrømningen heter der «systemisk effektivitet». Overheaden heter «resiliens». Konsentrasjon drøftes bare i ord, som tap av resiliens. Det finnes ingen kobling til pris, markup eller velferd.
- **Vurdering: middels fare samlet, høy for påstanden om at målet er nytt.** Selve målet og begge dekomponeringene finnes. Det nye er den strukturelle koblingen under tilgangsmatrisen, retningen (kundemøtt h\_t i stedet for Ulanowicz' symmetriske sum), markup-gulvene, lukkingspotensialet og velferdskoblingen.

## 2. Definisjonene, slik de står

### 2.1 Ulanowicz (2004)

T\_ij er strømmen fra rom i til rom j. En prikk betyr sum over indeksen. Logaritmen kan ha vilkårlig grunntall og skalakonstant k. Goerner mfl. bruker naturlig logaritme, altså nats. Huang og Ulanowicz bruker bits.

| Størrelse | Definisjon | Kilde |
| --- | --- | --- |
| Total gjennomstrømning (TST) | T.. = Σ\_ij T\_ij | Huang og Ulanowicz, likn. (1) |
| Strømdiversitet (MacArthur) | H = −Σ (T\_ij/T..) log(T\_ij/T..) | Ulanowicz 2004, s. 333 |
| AMI | Σ (T\_ij/T..) log(T\_ij T.. / (T\_i. T.\_j)) | s. 333, likn. (3) |
| Restdiversitet H\_c | −Σ (T\_ij/T..) log(T\_ij² / (T\_i. T.\_j)), og H = AMI + H\_c | s. 333, likn. (3) |
| Ascendency A | T.. · AMI = Σ T\_ij log(T\_ij T.. / (T\_i. T.\_j)) | s. 333 |
| Utviklingskapasitet C | T.. · H = −Σ T\_ij log(T\_ij/T..) | s. 333, likn. (4) |
| Overhead Φ | T.. · H\_c = −Σ T\_ij log(T\_ij² / (T\_i. T.\_j)), og C = A + Φ | s. 333, likn. (5) |

Restdiversiteten H\_c er H(i | j) + H(j | i). Ulanowicz kaller den uttrykkelig ikke den betingede entropien. Den er altså en *symmetrisk* sum av begge retningene. Overheaden deles videre i fire deler: indre redundans R og overhead på import, eksport og dissipasjon (s. 334–335). Den symmetriske formen er innført av Ulanowicz og Norden (1990), se 2.1c. Zorach og Ulanowicz (2003) tolker e^AMI som «antall roller».

AMI ≥ 0 og H ≥ AMI (Huang og Ulanowicz, etter likn. (7)). Ulanowicz utvider indeksene til flere dimensjoner: tid, rom og medium, T\_ijk… (s. 335–336). Utvidelsen er en flerveis gjensidig informasjon over samtidige dimensjoner. Den er ikke en entropi over veier gjennom flere steg, og den tredimensjonale AMI kan bli negativ.

### 2.1b Hirata og Ulanowicz (1984): en eldre, ensidig versjon

Artikkelen ser nettverket som en kommunikasjonskanal over *ett* tidssteg θ (fig. 3–4, s. 264–265). Inngangen A er rommene ved tid t₁, inkludert omverdenen (rom 0). Utgangen B er rommene ved t₁ + θ, pluss eksport (n+1) og dissipasjon (n+2). Sannsynlighetene er

- Q\_k = T\_k/(T + I) og Q₀ = I/(T + I) (likn. 6)
- f\_kj = T\_kj/T\_k, f\_0j = I\_j/I, e\_k = E\_k/T\_k og r\_k = D\_k/T\_k (likn. 7–9)

Her er T\_k rommets gjennomstrømning målt på utstrømmene (likn. 1), T = Σ T\_k og I = Σ I\_k (likn. 10–11). Simultanfordelingen f\_kj·Q\_k er da T\_kj/T.. med 2004-notasjonen, og T + I er T.. (TST).

- **Sats 1 (likn. 12–15, s. 266):** den gjensidige informasjonen deles i M = M\_s+σ + M\_e + M\_r. Leddene gjelder strømmer til andre rom, eksport og dissipasjon. Summen M er AMI slik 2004-artikkelen definerer den.
- **Sats 2 (likn. 16–18):** alle tre leddene er ikke-negative.
- **Ascendency** er A = M\_s+σ, skalert med T + I (s. 267). Eksport- og dissipasjonsleddene er altså *ikke* med, i motsetning til i 2004.
- **Sats 3 (likn. 19–23, s. 267):** A = C − (E + D + R), der C = −Σ Q\_k log Q\_k (likn. 20) er entropien i *kilden*, ikke entropien i strømmene. R (likn. 23) er den betingede entropien H(kilde | mottaker) over strømmer mellom rom. E og D (likn. 21–22) er −Σ e\_k Q\_k log Q\_k og −Σ r\_k Q\_k log Q\_k.
- **Stabilitet:** R svarer til Rutledge mfl.s stabilitetsindeks S, og S = C − (E + D + A) (likn. 25–27).

Tillegget skriver M = H(A) − H(A | B) = H(B) − H(B | A) (likn. A1, s. 268), altså begge retningene. Overheaden bruker likevel bare den ene: H(kilde | mottaker).

**Forskjell fra 2004.** I 2004 er kapasiteten entropien i strømmene, og overheaden er den symmetriske summen H(i | j) + H(j | i). I 1984 er kapasiteten entropien i kilden, og overheaden er ensidig. Notatets tall i del 3–4 bruker 2004-definisjonene. Det står slik.

**Hva 1984-definisjonene gir for en lagdelt kjede.** Bruk samme kjede som i 3.2: import V inn på ledd 1, eksport V ut av ledd T, ingen dissipasjon. Da gir likn. 19–23

```latex
E + D + R \;\to\; V\,\big[K + \ln(T+1)\big], \qquad A \;\to\; V\,\big[T\ln(T+1) + \textstyle\sum_t I_t\big]
```

etter skalering med T + I. Overheaden er da K én gang, kjederegelen lest oppover (Σ h\_t fra R og H\_T fra E), pluss en konstant. Vi har kontrollert dette numerisk på seks tilfeldige kjeder med 2–6 ledd. Artikkelen selv sier ikke noe om kjeder, veier eller flere steg.

### 2.1c Ulanowicz og Norden (1990): den symmetriske overheaden

Artikkelen bygger på Hirata og Ulanowicz (1984), med virtuelle rom 0 (import) og n+1 (alle tap). T er summen av alle T\_ij for i, j = 0, …, n+1, altså TST (s. 431). Problemet de løser, er at 1984-overheaden er asymmetrisk mellom inngang og utgang. Grunnen er at kapasiteten der bygger på entropien i kilden (s. 432).

- **Ascendency** (likn. 7–8, s. 431–432): A = Σ T\_ij log(T\_ij T / (T\_i T'\_j)). Den er symmetrisk, fordi den gjensidige informasjonen kan regnes fra både inngangs- og utgangssiden (likn. 7).
- **Kapasitet** (likn. 9, s. 432): den simultane entropien H\_J = −Σ (T\_ij/T) log(T\_ij/T), og C\_J = T·H\_J.
- **Overhead** θ = C\_J − A. Den er symmetrisk fordi den er differansen mellom to symmetriske ledd (s. 432).
- **Oppdeling** (likn. 10–11, s. 433, tabell 1): A, θ og C deles etter import (indeks 0), interne strømmer (I) og tap (E). For hver del er θ\_x = −Σ T\_ij log(T\_ij² / (T\_i T'\_j)) over strømmene i delen. Likn. 12–13 (s. 434) skiller tapene i eksport (E) og dissipasjon (S).
- **Snur man alle strømmene**, bytter import- og tapsraden plass, og ellers endres ingenting (s. 434).
- **Eksempel:** Cone Spring-nettverket (tabell 2, s. 436).

Dette er nøyaktig definisjonene notatet bruker fra Ulanowicz (2004): C = T..·H og Φ = −Σ T\_ij log(T\_ij² / (T\_i. T.\_j)). Overheaden heter θ i 1990 og Φ i 2004. Merk at indeksene er brukt ulikt: i 1990 er θ\_I den *interne* overheaden, mens 2004 bruker Φ\_I om overhead på *import* og R om den interne. Notatets tall endres ikke.

Artikkelen skriver ikke overheaden som H(i | j) + H(j | i). Den nevner betinget entropi bare om Rutledges D\_R = H − I (likn. 4, s. 430), som er den gamle, ensidige formen.

### 2.1d Ulanowicz (1986), kapittel i ASTM STP 921: samme definisjoner som 1984

Kapitlet «A Phenomenological Perspective of Ecological Development» (s. 73–81) er en kort fremstilling for et toksikologisk publikum, skrevet samme år som boka, som det viser til. Det er lest i sin helhet (skannet, ni sider).

- Strømmene er T\_ij mellom rom, import T\_0i, eksport T\_i,n+1 og tap T\_i,n+2 (fig. 2, s. 76). Gjennomstrømningen er T = Σ T\_i (s. 76).
- Ascendency er A = T · AMI, med AMI = Σ (T\_ij/T) log(T\_ij T/(T\_j T′\_i)) (s. 77–78).
- A = C − (E + S + R) (s. 78), der C = −T Σ (T\_i/T) log(T\_i/T) er utviklingskapasiteten. Det er entropien i rommenes gjennomstrømning, som i 1984. E er eksport, S tap og R = −Σ Σ T\_ij log(T\_ij/T′\_i) redundans.
- De tre leddene i parentes kalles samlet «overhead» og beskrives som en betinget entropi (s. 79). Overheaden er ensidig, som i 1984. Den symmetriske formen kom først i 1990.

**Ingen identitet.** Kapitlet har ingen kjeder, ingen veientropi og ingen kjederegel i to retninger. Med disse definisjonene gir en lagdelt kjede samme resultat som i 2.1b: overhead V(K + ln(T+1)), altså K én gang pluss en konstant.

**En nyttig formulering.** R «rises with the number of redundant or parallel pathways in the network». Lavere R gir et mer strømlinjeformet, men skjørere nettverk, fordi forstyrrelser ett sted slår hardere ut nedstrøms (s. 79). Det er den økologiske tolkningen av h\_t: mange parallelle leverandørveier gir robusthet. Den kan siteres i teoriartikkelen som en parallell.

### 2.2 Goerner, Lietaer og Ulanowicz (2009)

Samme definisjoner, med nye navn i fotnote 5–7 (s. 77–78):

- «Systemic Efficiency» SE = T.. · AMI, altså ascendency
- «Resilience Capacity» RC = overhead Φ
- «Sustainability» S = C = SE + RC

Teksten bruker samtidig «bærekraft» om en balansefunksjon av effektivitet og resiliens med ett maksimum (fig. 1). Formelen for den står i Ulanowicz mfl. (2009), ikke her. Det eneste talleksemplet er økologisk: karbonstrøm fra reker til alligator. Der er TST 102,6, E 53,9 og R 121,3 mg C m⁻² år⁻¹. Lar man all strøm gå gjennom én vei (stor fisk), stiger E til 100,3, og R faller til 0 (s. 78).

### 2.3 Huang og Ulanowicz (2014)

Samme definisjoner, likn. (1)–(10), med R = C − A. Elleve kryssløpstabeller for Beijing (1985–2010) er gjort om til pengestrømnettverk med seks sektorer. Funnet er at TST vokser eksponentielt, mens AMI bare svinger mellom 0,45 og 0,58 bits. Forfatterne anbefaler å øke ascendency. Artikkelen handler om vekst og utvikling, ikke om konkurranse.

### 2.4 Jost (2007)

Samfunn j har vekt w\_j og artsfrekvenser p\_ij. For Shannon (q = 1) gjelder:

- **Alfa** (likn. 11b, s. 2431, og 17a, s. 2433): ¹D\_α = exp(Σ\_j w\_j H\_j), der H\_j er Shannon-entropien i samfunn j.
- **Gamma** (likn. 17b, s. 2433): ¹D\_γ = exp(H(Σ\_j w\_j p\_·j)), altså entropien i det sammenslåtte utvalget.
- **Beta** (likn. 9, s. 2431, og 17c, s. 2433): ¹D\_β = ¹D\_γ / ¹D\_α. Additivt er H\_β = H\_γ − H\_α (likn. 15b, s. 2432).
- **Grenser** (likn. 21, s. 2434): beta ligger mellom 1 (like samfunn) og exp(−Σ w\_j ln w\_j) (helt ulike samfunn).
- **MacArthurs homogenitet** (likn. 18, s. 2434) er 1/¹D\_β.
- **Horns overlapp** for to like tunge samfunn (likn. 24, s. 2434) er (ln 2 − H\_β)/ln 2.

Hovedresultatet (avsnittet «Alpha and beta», tilfelle 2, s. 2432–2433): når vektene er ulike, er Shannon-mål de eneste standardmålene som kan deles i uavhengig alfa og beta der alfa aldri overstiger gamma. Bevis 3 i tillegg A gir moteksempler for andre ordener q. Jost bruker ikke ordet gjensidig informasjon i artikkelen. H\_γ − H\_α er likevel nøyaktig den gjensidige informasjonen mellom samfunn og art.

**Rettelsen fra 2009.** Rettelsen flytter en klamme i gamma-summen for q ≠ 1 med like vekter, i teksten foran likn. 16 (s. 2433). Riktig er ^qλ\_γ = Σ\_i [(1/N)(p\_i1 + … + p\_iN)]^q. Rettelsen berører ikke Shannon-formlene (q = 1) og ikke alfa med ulike vekter (likn. 11b og 17a–c). Ingen av formlene notatet bruker, endres. Tallene i 2 × 2-eksemplet og koblingen til e^(h\_t), e^(I\_t) og e^(H\_t) står derfor uendret.

### 2.5 Finkelstein og Friedberg (1967)

Andelene skrives 1/n\_i. Målet er

```latex
C = n_1^{1/n_1}\, n_2^{1/n_2} \cdots n_k^{1/n_k} = e^{H}
```

(s. 693). C er antallet like store foretak i et «likeverdig marked». Målet utledes på tre måter, og alle gir samme C:

- **Konkurranseaktivitet**, s. 690–693: f(C) = Σ (1/n\_i) f(n\_i), med f = log.
- **Permutasjoner av kunder**, s. 694–697, via Stirling.
- **Sannsynligheten for at ingen kunde skifter leverandør**, s. 697–699.

Tallene for et rovdyrforetak som kjøper opp konkurrenter i et marked med 100 like foretak (s. 699): C går fra 100 til 89,8, 76,8, 13,5 og 10,5. Vi har regnet dem om og fått de samme tallene.

**Vertikal regel (s. 702–703).** Når et foretak binder kunder gjennom fusjon eller eksklusive kontrakter, gjelder dette for foretakets ledd i log C:

- vekten 1/n blir foretakets andel *frie* kunder av hele markedet
- log n beregnes fortsatt av hele andelen

Bundet volum teller altså null. Regelen er uttrykkelig en konvensjon («we adopt the rule»). Tre talleksempler følger. «Ni like foretak, alle binder halvparten» gir 9 → 3, og det følger av regelen. «Ett binder halvparten» (9 → 8,7) og «ett binder alle» (9 → 8,5) følger ikke av regelen. Den gir 7,97 og 7,05. Også eksemplet med 90/10 (C = 1,15, s. 701) avviker fra formelen, som gir 1,38.

**Stigler (1967).** Kommentaren kritiserer at målet mangler teoretisk grunnlag. Stigler foreslår HHI, utledet fra en kartellteori, og nevner forholdet mellom selger- og kjøperkonsentrasjon som et bedre mål. Han påpeker at HHI rangerer fusjonene i artikkelen likt med entropimålet (s. 718–720).

## 3. Kobling ledd for ledd

### 3.1 Ett ledd-par

La nettverket være strømmene T\_ij = V·p(i, j) fra leverandør i på ledd t til kunde j på ledd t+1. Da er

| Ulanowicz / Jost / F&F | K-index |
| --- | --- |
| T.. (TST) | V |
| H (strømdiversitet), C/T.. | H(i\_t, i\_(t+1)) = H\_t + H\_(t+1) − I\_t, som er K når T = 2 |
| AMI = A/T.. | I\_t, eksakt |
| H\_c = Φ/T.. | h\_t + g\_t, der g\_t = H(i\_(t+1) \| i\_t) er leverandørmøtt kundeentropi (del 7.3) |
| e^AMI («roller») | e^(I\_t) = Jost' beta |
| Jost' alfa, samfunn = kunder, w\_j = andel | e^(h\_t) |
| Jost' alfa, samfunn = leverandører | e^(g\_t) |
| Jost' gamma | e^(H\_t) |
| Øvre grense for beta (Jost, likn. 21, s. 2434) | e^(H\_(t+1)), siden I\_t ≤ H\_(t+1) |
| F&F C på ledd t | e^(H\_t) (åpen tilgang: e^(h\_t)) |

**Svar på spørsmål 1: Er I\_t og AMI identiske?** Ja, for ett ledd-par, hvis nettverket bare er de to leddene og strømmene er de samme. To forskjeller gjenstår:

- *Hvilke strømmer.* Ulanowicz regner på observerte strømmer. K-index regner på den strukturelle koblingen (størst entropi gitt andeler og tilgangsmatrisen). Tallene er like bare hvis de observerte strømmene er den strukturelle koblingen. Del 7.4 i artikkelen kaller faktiske strømmer et eget nivå. Det er Ulanowicz' nivå.
- *Hvilket nettverk.* I et helt Ulanowicz-nettverk med flere ledd, import og eksport er AMI ikke I\_t (se 3.2).

### 3.2 Hele kjeden: K er halve overheaden

Se kjeden som ett nettverk: import fra omverdenen inn på ledd 1, strømmene mellom leddene og eksport fra ledd T til forbruk. Hvert ledd har gjennomstrømning V. Nettverket har da T+1 «steg» med volum V hver, og nodene forteller hvilket steg en strøm hører til. Ulanowicz' indekser deler seg da steg for steg:

```latex
\mathrm{AMI} = \ln(T+1) + \frac{1}{T+1}\sum_{t=1}^{T-1} I_t, \qquad
A = V\Big[(T+1)\ln(T+1) + \sum_t I_t\Big]
```

```latex
\Phi = V\Big[\underbrace{\textstyle\sum_t h_t + H_T}_{K} \;+\; \underbrace{H_1 + \textstyle\sum_t g_t}_{K}\Big] = 2V K
```

Importsteget bidrar med H₁ til overheaden, eksportsteget med H\_T, og hvert mellomsteg med h\_t + g\_t. Summen er kjederegelen lest begge veier. Uten import og eksport blir Φ = V(2K − H₁ − H\_T) og AMI = ln(T−1) + snittet av I\_t. Begge identitetene er kontrollert numerisk på åtte tilfeldige Markov-kjeder med 2–6 ledd. Avviket er under 10⁻⁶.

Identiteten gjelder for en lagdelt kjede uten sykluser og uten tap mellom leddene. Ulanowicz' nettverk har vanligvis sykluser, dissipasjon og rom som både kjøper og selger av hverandre. Der finnes ingen slik enkel sammenheng.

**Står identiteten i Hirata og Ulanowicz (1984)?** Nei. Vi har lett etter fire ting:

- *Stientropi:* ingen. Modellen er én kanal over ett tidssteg (fig. 3, s. 264).
- *Betingede entropier i begge retninger:* bare i beviset for sats 1 (likn. A1, s. 268), som de to vanlige uttrykkene for gjensidig informasjon. Overheaden (likn. 19–23) bruker én retning.
- *Overheaden delt i kjederegel oppover og nedover:* ingen. Overheaden deles etter type utstrømning (eksport, dissipasjon, redundans), ikke etter retning.
- *Entropi for en Markov-kjede over flere steg:* ingen. Tid kommer inn bare som ett steg θ.

Med 1984-definisjonene gir en lagdelt kjede overhead V(K + ln(T+1)) (se 2.1b), men artikkelen trekker ikke den slutningen.

**Står identiteten i Ulanowicz og Norden (1990)?** Nei. Vi har lett etter tre ting:

- *Den symmetriske overheaden delt i to betingede entropier med en kjederegeltolkning:* ingen. Overheaden innføres som C\_J − A (likn. 9, s. 432), uten å skrives som H(i | j) + H(j | i). Den deles etter type strøm (import, interne strømmer, tap; likn. 10–13), ikke etter retning.
- *Lagdelte eller serielle nettverk:* ingen. Eneste eksempel er Cone Spring, med sykluser (s. 435–437).
- *Stientropi eller entropi over flere steg:* ingen. Indeksene er ettstegs.

Artikkelen har likevel to byggesteiner som ligger svært nær. Oppdelingen i likn. 10–12 gir for en lagdelt kjede θ\_0 = V·H₁, θ\_I = V·Σ\_t (h\_t + g\_t) og θ\_E = V·H\_T. Det eneste som mangler, er å gruppere leddene som to kjederegler: (Σ h\_t + H\_T) + (H₁ + Σ g\_t) = 2K. Merknaden om at det å snu strømmene bytter import- og tapsraden (s. 434) svarer i kjeden til at H₁ og H\_T bytter plass, mens K er den samme lest begge veier.

**Hvor sterkt kan vi si at identiteten er ny?** Fortsatt bare svakt. Vi har ikke funnet den i Hirata og Ulanowicz (1984), Ulanowicz (1986, ASTM-kapitlet), Ulanowicz og Norden (1990), Ulanowicz (2004), Goerner mfl. (2009) eller Huang og Ulanowicz (2014). Boka Ulanowicz (1986) er ikke lest. Kapitlet fra samme år bruker 1984-definisjonene og viser til boka, så boka har trolig de samme. Den kom før 1990-artikkelen, som innfører den symmetriske overheaden, og har derfor neppe identiteten med 2004-definisjonene. Den kan likevel ha noe tilsvarende med 1984-definisjonene. Senere litteratur om ENA har vi ikke søkt systematisk gjennom.

Identiteten følger dessuten i to linjer når man setter Ulanowicz og Nordens likn. 10–12 inn i en lagdelt kjede. En fagfelle vil se den som en observasjon, ikke en sats.

**Hvordan identiteten bør presenteres i teoriartikkelen.** Som en *merknad* i del 3.1 med tittelen «Forholdet til Ulanowicz' nettverksanalyse», ikke som en sats og ikke som et bidrag. Merknaden bør:

- si at I\_t er AMI for ett ledd-par (Hirata og Ulanowicz 1984; Ulanowicz og Norden 1990)
- vise at en lagdelt kjede med import og eksport har overhead Φ = 2V·K, med Ulanowicz og Nordens likn. 10–12 som utgangspunkt og to linjers bevis: import gir H₁, interne strømmer Σ (h\_t + g\_t), eksport H\_T
- si at K dermed er Ulanowicz og Nordens overhead per volumenhet delt på to. Ulanowicz' symmetriske overhead summerer de to retningene (h\_t og g\_t), mens K-index holder dem fra hverandre og gir dem hver sin økonomiske tolkning (selgermakt og kjøpermakt)
- formulere seg varsomt om prioritet: «vi har ikke funnet denne sammenhengen skrevet ut i litteraturen vi har gjennomgått», ikke «ny»

Gevinsten er at K-index får et etablert slektskap og en kontroll av regnemotoren. Risikoen for å bli tatt i å selge kjent stoff som nytt forsvinner.

**Svar på spørsmål 2: Finnes en stientropi over flere ledd hos Ulanowicz?** Ikke som et eget, navngitt mål i tekstene vi har lest. Indeksene er ettstegs: de ser på hvor en strømenhet kommer fra og går til i ett steg. Utvidelsen til flere dimensjoner gjelder tid, rom og medium, ikke veier gjennom flere steg (2004, s. 335–336). Stientropien finnes likevel *implisitt*: i en lagdelt kjede er K = Φ/(2V) med 2004-definisjonene, og K = (E + D + R)/V − ln(T+1) med 1984-definisjonene.

I informasjonsteori er K = Σ h\_t + H\_T bare kjederegelen for den simultane entropien til en Markov-kjede X₁, …, X\_T. Den er lærebokstoff (Cover og Thomas 2006, kap. 2 om kjederegelen og kap. 4 om entropirater). Den gir ingen prioritet til noen.

### 3.3 Retning: det K-index har og Ulanowicz ikke har

Ulanowicz' H\_c = H(i | j) + H(j | i) i 2004-versjonen er symmetrisk. Den skiller ikke mellom hvor mange leverandører kundene møter (h\_t) og hvor mange kunder leverandørene møter (g\_t). Hirata og Ulanowicz (1984) brukte bare H(kilde | mottaker), som i en kjede er h\_t. De hadde altså én av retningene, men uten å tolke den eller stille den mot den andre. K-index bruker begge og gir dem hver sin tolkning. Det er dette som gir selgermakt (sats 7–8) og kjøpermakt (del 7.3) hver for seg. I eksemplet under er h₁ = 0,250 og g₁ = 0,270, men Ulanowicz ser bare summen 0,520.

## 4. Regneeksempler

### 4.1 2 × 2-eksemplet

L1 har 60 %, L2 40 %, og X og Y har 50 % hver. Volum V = 100. «Topart» betyr nettverket med bare strømmene mellom leddene. «Lukket» betyr med import til L og eksport fra X og Y.

| Mål | Åpen tilgang | L2 nekter X |
| --- | --- | --- |
| H₁, H₂ | 0,673; 0,693 | 0,673; 0,693 |
| I₁ (= AMI, topart) | 0 | 0,423 |
| h₁ / g₁ | 0,673 / 0,693 | 0,250 / 0,270 |
| K (= C/T.., topart) | 1,366 | 0,943 |
| Topart: A / C / Φ | 0 / 136,6 / 136,6 | 42,3 / 94,3 / 52,1 |
| Lukket: TST / AMI | 300 / 1,099 (= ln 3) | 300 / 1,240 |
| Lukket: A / C / Φ | 329,6 / 602,8 / 273,2 | 371,9 / 560,5 / 188,7 |
| Lukket: Φ/(2V) | 1,366 = K | 0,943 = K |
| Roller e^AMI (topart) = Jost' beta e^(I₁) | 1,00 | 1,53 (grense: 2,00) |
| Jost' alfa e^(h₁) / gamma e^(H₁) | 1,96 / 1,96 | 1,28 / 1,96 |
| Horns overlapp mellom porteføljene til X og Y | 1,00 | 0,39 |
| F&F C per ledd | 1,96; 2,00 | 1,96; 2,00 (uendret) |
| F&F med vertikal regel (X bundet til L1) | 1,96 | 1,52 |

**Slik leser du tabellen.**

- Leveringsnekten gir samme signal i alle tre tradisjonene.
- *Ulanowicz:* ascendency opp, overhead ned. Goerner ville kalt det økt effektivitet og tapt resiliens.
- *Jost:* beta opp, alfa ned.
- *K-index:* I₁ opp, h₁ og K ned.
- *Finkelstein og Friedberg:* uten den vertikale regelen ser målet ingenting. Med regelen faller det til 1,52, mot e^(h₁) = 1,28. Regelen teller L1s gjenværende frie volum (0,1) med vekten log(1/0,6), uansett hvem som faktisk kan kjøpe det.

### 4.2 Flaskehalsen i del 5.3: (3, 4), (2, 6) og (12, 1)

Alle tre har åpen tilgang og K = 2,485.

- **Ulanowicz.** Topart har alle tre AMI = 0, A = 0 og C = Φ = 248,5. Lukket har alle AMI = ln 3, A = 329,6 og Φ = 497,0 = 2V·K. Systemindeksene ser ikke flaskehalsen, akkurat som K.
- **Jost.** Beta er 1 i alle tre, og alfa er lik gamma per ledd.
- **Per ledd.** e^(H\_t), som er F&F-målet og Jost' gamma, gir (3, 4), (2, 6) og (12, 1). Det er de samme tallene som e^(h\_t).

Lærdommen fra del 5.3 gjelder altså også ENA (økologisk nettverksanalyse): ett systemtall skjuler flaskehalsen, og tallet per ledd må vises.

### 4.3 Treleddskjeden, scenario A (del 6.3)

I₁ = 0,423, h₁ = 0,607 og K = 2,967. Lukket ENA-nettverk (V = 100): AMI = 1,492 = ln 4 + 0,423/4, A = 596,8 og Φ = 593,4 = 2·100·2,967. Ved åpen tilgang er Φ = 678,0 = 2·100·3,390.

## 5. Hva K-index tilfører, og hva de andre har

**K-index tilfører:**

- *Den strukturelle koblingen.* Maks-entropi under tilgangsmatrisen fyller inn strømmer som ikke er observert. ENA og Jost trenger hele strømmatrisen eller artsfrekvensene.
- *Retning.* h\_t og g\_t hver for seg, ikke Ulanowicz' symmetriske sum.
- *Økonomisk innhold.* Markup-gulvene e^(−h\_t)/ε og (T/ε)·e^(−K/T) (sats 7–8), lukkingspotensialet Λ(s) (sats 16), velferdsdelingen CS = E\[δ\] + K/α (sats 9) og lukkingsformlene (sats 10, 11 og 17). Ingen av de tre tradisjonene har noe tilsvarende.
- *Monotonisitet under lukking* (sats 11). ENA har ingen tilsvarende sats, fordi ENA ikke har noe begrep om stengte lenker.

**De andre har:**

- *Ulanowicz:* et ferdig begrepsapparat for strømnettverk med sykluser, import, eksport og dissipasjon, og en normativ tese om at et sunt system trenger *både* ascendency og overhead («window of vitality»). Tesen går imot konkurranseøkonomisk intuisjon: Goerner mfl. mener at noe binding (AMI) er bra.
- *Jost:* aksiomatisk begrunnelse for Shannon ved ulike vekter, og overlappsmål (Horn, MacArthur) som K-index kan låne for å måle hvor like kundenes leverandørporteføljer er.
- *Finkelstein og Friedberg:* tre uavhengige utledninger av e^H som konsentrasjonsmål, en vertikal regel for binding og en rettslig drøfting av hvordan små foretak skal telle.
- *Stigler:* et konkurranseteoretisk argument for HHI. Det er samme kritikk som K-index møter, og grunnen til at artikkelen bruker HHI i markup-grensene.

## 6. Konsekvenser for doktorgradsplanen

**Hva teoriartikkelen må sitere og posisjonere seg mot.**

- Ulanowicz (1986, 2004), Hirata og Ulanowicz (1984) og Ulanowicz og Norden (1990). Si eksplisitt at I\_t er AMI, og at K = Φ/(2V) i en lagdelt kjede, som en merknad (se 3.2). Det er bedre å vise identiteten selv enn å få den påpekt av en fagfelle. Les Ulanowicz (1986) før artikkelen sendes inn.
- Jost (2007): e^(h\_t) og e^(I\_t) er alfa og beta. Bruk resultatet som støtte for Shannon ved siden av Faddeev.
- Finkelstein og Friedberg (1967) og Stigler (1967). Dette er den første bruken av e^H i fusjonsrett og den første entropiregelen for vertikal binding. Den hører hjemme i del 3.2 og del 6.3.
- Goerner mfl. (2009) og Huang og Ulanowicz (2014): ENA brukt på økonomier, men om bærekraft og vekst, ikke markedsmakt.

**Påstander som må tones ned.**

- Ikke «et nytt konsentrasjonsmål for kjeder». Skriv heller: K er stientropien til Markov-kjeden. Den er kjent i informasjonsteori, og for lagdelte kjeder er den halvparten av Ulanowicz' overhead per volumenhet. Det nye er den strukturelle koblingen og de økonomiske satsene.
- Ikke at det er nytt at «bindinger øker effektiv konsentrasjon uten å endre andeler». Finkelstein og Friedberg hadde dette i 1967, som en konvensjon. Det K-index tilfører, er at fallet *følger av* modellen (h\_t = H\_t − I\_t), i stedet for å bli vedtatt, og at det knyttes til markup.
- Litteratursøket (punkt 2 i tabellen) kaller dekomponeringen «delvis ny». Det holder. Men selve uttrykket «K = Σ h\_t» bør presenteres som kjederegelen, ikke som en sats med eget innhold.

**Kan metode eller data brukes empirisk?**

- *Data:* Huangs kryssløpstabeller er på sektornivå (seks sektorer). De gir ikke andeler per aktør og kan derfor ikke gi H\_t eller h\_t. De kan i beste fall gi volumene mellom ledd.
- *Metode:* ENA-indeksene kan brukes som uavhengig kontroll av regnemotoren: Φ/(2V) skal gi K for lagdelte kjeder.
- *Test av to nivåer:* forskjellen mellom AMI på observerte strømmer og I\_t i den strukturelle koblingen er et mål på hvor mye faktiske bindinger avviker fra det strukturen tillater. Det kan bli en empirisk variabel.
- *Overlappsmål:* Horns overlapp kan vise likhet mellom kundeporteføljer i appen.

## 7. Vurdering: hvor farlig er overlappet?

**Middels samlet, høy for selve målet.**

- *Høy for målet.* Alle byggesteinene i K-index' første del finnes, i to tradisjoner med egen litteratur: I\_t = AMI, Φ = 2VK, alfa = e^(h\_t), beta = e^(I\_t) og C = e^H. En fagfelle fra økologisk økonomi vil kjenne dem igjen.
- *Middels samlet.* Ingen av tekstene har strukturell kobling under tilgangsmatrisen, retning (h\_t mot g\_t), markup-grenser, lukkingspotensial eller velferdskobling. Ingen bruker målene til å si noe om markedsmakt. Goerner mfl. bruker AMI om effektivitet, ikke konsentrasjon. Finkelstein og Friedberg mangler både teori (Stiglers kritikk) og en konsistent vertikal regel. Tallene deres følger ikke alltid deres egen formel.
- *Det farlige* er å ikke sitere dem. Gjør artikkelen det selv, og viser identiteten Φ = 2VK, blir overlappet en styrke: K-index kobler et etablert mål til industriøkonomiske satser.

## 8. Referanser

- Cover, T. M. og J. A. Thomas (2006): *Elements of Information Theory*, 2. utg. Wiley. [doi:10.1002/047174882X](https://doi.org/10.1002/047174882X). Verifisert via Crossref. Kapittelhenvisningene er ikke kontrollert mot teksten.
- Finkelstein, M. O. og R. M. Friedberg (1967): «The Application of an Entropy Theory of Concentration to the Clayton Act», *Yale Law Journal* 76(4), 677–717. [doi:10.2307/795029](https://doi.org/10.2307/795029). Verifisert via Crossref. Fulltekst lest fra Yales arkiv: [openyls.law.yale.edu](https://openyls.law.yale.edu/entities/publication/1faab670-515a-4a59-88cc-aa6760783248).
- Goerner, S. J., B. Lietaer og R. E. Ulanowicz (2009): «Quantifying Economic Sustainability: Implications for Free-Enterprise Theory, Policy and Practice», *Ecological Economics* 69(1), 76–81. [doi:10.1016/j.ecolecon.2009.07.018](https://doi.org/10.1016/j.ecolecon.2009.07.018). Verifisert via Crossref. Fulltekst: [people.clas.ufl.edu/ulan/files/Goerner.pdf](https://people.clas.ufl.edu/ulan/files/Goerner.pdf).
- Hirata, H. og R. E. Ulanowicz (1984): «Information Theoretical Analysis of Ecological Networks», *International Journal of Systems Science* 15(3), 261–270. [doi:10.1080/00207728408926559](https://doi.org/10.1080/00207728408926559). Verifisert via Crossref, og mot forlagets forside i filen (hefte 3). Lest s. 261–269.
- Huang, J. og R. E. Ulanowicz (2014): «Ecological Network Analysis for Economic Systems: Growth and Development and Implications for Sustainable Development», *PLoS ONE* 9(6), e100923. [doi:10.1371/journal.pone.0100923](https://doi.org/10.1371/journal.pone.0100923). Verifisert via Crossref.
- Jost, L. (2007): «Partitioning Diversity into Independent Alpha and Beta Components», *Ecology* 88(10), 2427–2439. [doi:10.1890/06-1736.1](https://doi.org/10.1890/06-1736.1). Verifisert via Crossref. Publisert versjon lest, sammen med tillegg A: [esapubs.org/Archive/ecol/E088/145/appendix-A.pdf](https://esapubs.org/Archive/ecol/E088/145/appendix-A.pdf) (verifisert, URL svarer).
- «Errata» (2009), *Ecology* 90(12), 3593. Rettelse til Jost (2007), meldt av Jost. [doi:10.1890/0012-9658-90.12.3593](https://doi.org/10.1890/0012-9658-90.12.3593). Verifisert via Crossref (tittel «ERRATA», bind 90, hefte 12, s. 3593; Crossref oppgir ingen forfatter).
- Stigler, G. J. (1967): «Comment», *Yale Law Journal* 76(4), 718–720. [doi:10.2307/795030](https://doi.org/10.2307/795030). Verifisert via Crossref. Fulltekst lest fra Yales arkiv.
- Trancón y Widemann, B. og C. Bogner (2016): «Comments on "the return of information theory"». [arXiv:1602.05056](https://arxiv.org/abs/1602.05056). Verifisert via arXiv. Bare sammendraget er lest. Det påpeker at Ulanowicz mfl. (2009) bruker ikke-standard navn på entropi og gjensidig informasjon.
- Ulanowicz, R. E. (1986): «A Phenomenological Perspective of Ecological Development», i T. M. Poston og R. Purdy (red.), *Aquatic Toxicology and Environmental Fate: Ninth Volume*, ASTM STP 921, 73–81. American Society for Testing and Materials. [doi:10.1520/STP29016S](https://doi.org/10.1520/STP29016S). Verifisert via Crossref. Lest i sin helhet.
- Ulanowicz, R. E. (1986): *Growth and Development: Ecosystems Phenomenology*. Springer. [doi:10.1007/978-1-4612-4916-0](https://doi.org/10.1007/978-1-4612-4916-0). Verifisert via Crossref. Ikke lest.
- Ulanowicz, R. E. (2004): «Quantitative Methods for Ecological Network Analysis», *Computational Biology and Chemistry* 28(5–6), 321–339. [doi:10.1016/j.compbiolchem.2004.09.001](https://doi.org/10.1016/j.compbiolchem.2004.09.001). Verifisert via Crossref. Fulltekst: [people.clas.ufl.edu/ulan/files/METHODS.pdf](https://people.clas.ufl.edu/ulan/files/METHODS.pdf).
- Ulanowicz, R. E., S. J. Goerner, B. Lietaer og R. Gomez (2009): «Quantifying Sustainability: Resilience, Efficiency and the Return of Information Theory», *Ecological Complexity* 6(1), 27–36. [doi:10.1016/j.ecocom.2008.10.005](https://doi.org/10.1016/j.ecocom.2008.10.005). Verifisert via Crossref. Ikke lest.
- Ulanowicz, R. E. og J. S. Norden (1990): «Symmetrical Overhead in Flow Networks», *International Journal of Systems Science* 21(2), 429–437. [doi:10.1080/00207729008910372](https://doi.org/10.1080/00207729008910372). Verifisert via Crossref. Verifisert også mot forlagets forside i filen. Lest i sin helhet.
- Zorach, A. C. og R. E. Ulanowicz (2003): «Quantifying the Complexity of Flow Networks: How Many Roles Are There?», *Complexity* 8(3), 68–76. [doi:10.1002/cplx.10075](https://doi.org/10.1002/cplx.10075). Verifisert via Crossref. Ikke lest. Tolkningen av e^AMI er hentet fra Ulanowicz (2004).
