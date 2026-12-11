# Overlapp: Moresi og Salop (dHHI og vGUPPI) mot K-index

Dec 10, 2026

*Formål: sammenligne Moresi og Salops mål for «effektiv konsentrasjon» ved vertikale fusjoner (dHHI) og vGUPPI-ene det bygger på, med K-index, I\_t, lukkingspotensialet Λ(s) og sats 16–18 i grunnlagsartikkelen. Svaret skal si hvor farlig overlappet er for doktorgradsplanen.*

## 0. Hva vi har lest

Alle tre er lest i sin helhet, i PDF-er eieren har lastet ned.

- **Moresi og Salop (2021), RIO 59, 177–204.** Den publiserte versjonen. Alle likninger og sidetall under viser til den.
- **Moresi og Salop (2013), «vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers».** SSRN 2085999, i den PDF-en SSRN leverer, som er satt i ALJ-format (79 Antitrust Law Journal nr. 1, s. 185–214, med ABAs opphavsrettsmerknad). Sidetallene for vGUPPI under er ALJ-sidetallene.
- **Tillegg I til vGUPPI-artikkelen, «The Technical Underpinnings of vGUPPI Analysis».** SSRN 2368872, 15 sider. Viser til den som «tillegget».

Tidligere utkast av dette notatet bygde på forfatternes kommentar til FTC og DOJ fra 24. februar 2020 og på forfatternes egen oppsummering av vGUPPI i et konferanseutkast. Vi har sammenlignet RIO-artikkelen med kommentaren. Likningene (1)–(11), standardverdiene (gjennomslag 50 %, marginforhold 0,3) og talleksemplene (200, 400, 120, 240, 320 og 640 punkter) er de samme. Regnestykkene i del 2 står derfor uendret. Forskjellene er i innramming og forbehold:

- RIO legger til *nedstrøms produksjonsreduksjon* som eget skadeforløp. Er det ingen lukking, består dHHI bare av andre ledd i likn. (6) (s. 193).
- RIO sier at dHHI er adskilt fra en eventuell økning i faktisk konsentrasjon når lukking flytter andeler (s. 178). dHHI er altså uttrykkelig et mål ved faste andeler.
- Første forbehold er strammet inn: «We do not derive a measure of the increase in effective concentration in the upstream market» (s. 180). Kommentaren sa bare at målet kanskje måtte kombineres med oppstrøms konsentrasjon.
- Sammenligningen med 20-prosentgrensen i utkastet til retningslinjer er fjernet, fordi de endelige retningslinjene fra 2020 droppet den (s. 179, note 3).
- Nytt er Sabre/Farelogix som rettseksempel (s. 178), navnet «Chen-effekten» på D-leddet (s. 184), og at dHHI krever markedsavgrensning, mens vGUPPI-ene ikke gjør det (s. 194).

## 1. Modellen og målene, skrevet ut

**Modell.** Oppstrøms selger differensierte innsatsvarer med Bertrand-priser, og hver leverandør kan sette ulik pris til hver kunde. Nedstrøms selger differensierte sluttprodukter med Bertrand-priser (RIO s. 179–180). Tillegget formaliserer dette som et tretrinnsspill med N leverandører og M produsenter, lineære innsatspriser og passive forventninger (tillegget s. 1–2). Hver produsent kjøper fra flere leverandører med innkjøpsandeler S\_mj(W), som faller i egen pris og stiger i rivalenes (tillegget s. 3). Før fusjonen er ingen integrert. Oppstrøms aktør U kjøper nedstrøms aktør D. R er en rival av D som kjøper innsatsvaren fra U. Enhetene velges slik at én enhet produkt bruker én enhet av U sin innsatsvare (ALJ s. 194, note 27 og 29; tillegget s. 9, note 12).

**Antakelser for dHHI.** Hovedantakelsen er *ingen innsatssubstitusjon*: R kan ikke bytte fra U til andre leverandører (RIO s. 183, note 15 s. 186, del 4.2 s. 196–197). Målene ser bare på førsterundeeffekter: andre aktørers priser holdes faste, og eliminert dobbel marginalisering (EDM) og andre effektivitetsgevinster holdes utenfor (RIO s. 180–181, 195). Kundelukking er ikke dekket (RIO s. 181).

**Notasjon.** DR\_RD er diversjonsraten fra R til D. DR\_DR er diversjonsraten fra D til R. DR\_UD er den *vertikale* diversjonsraten: hvor mye D vinner av det U taper i salg til R. M\_D, M\_R og M\_U er prosentmarginer. P\_D og P\_R er utsalgspriser. W\_R er U sin innsatspris til R per enhet produkt. S\_UR er U sin andel av R sine innkjøp av innsatsvaren. PTR\_U er U sitt kostnadsgjennomslag. S\_D, S\_R og S\_F er markedsandeler nedstrøms; S\_F er samlet andel for rivalene som utsettes for lukking.

**vGUPPI-u** (ALJ likn. 1, s. 193). Fusjonert U sitt insentiv til å heve innsatsprisen til R:

```latex
\mathrm{vGUPPI}_u = DR_{UD}\, M_D\, \frac{P_D}{W_R}
```

Uten innsatssubstitusjon er DR\_UD = DR\_RD (ALJ s. 194–195). Med substitusjon blir (ALJ likn. 5, s. 202; tillegget likn. A8 og B1, s. 8 og 13)

```latex
\mathrm{vGUPPI}_u = \frac{DR_{RD}\, M_D\, P_D / W_R}{1 + M_R\, E_{SR}/E_P}
```

der E\_SR er elastisiteten i U sin innkjøpsandel hos R med hensyn på W\_R, og E\_P er R sin prisrespons på W\_R. Jo lettere R bytter leverandør, jo svakere er insentivet.

**vGUPPI-r** (ALJ likn. 2, s. 196; RIO likn. 1, s. 186). Det samme insentivet regnet om til R sitt insentiv til å heve utsalgsprisen:

```latex
\mathrm{vGUPPI}_r = \mathrm{vGUPPI}_u \cdot PTR_U \cdot \frac{W_R}{P_R} = PTR_U\, DR_{RD}\, M_D\, \frac{P_D}{P_R}
```

Med substitusjon ganges i tillegg med S\_UR^post/S\_UR = 1 − vGUPPI-u · PTR\_U · E\_SR (ALJ likn. 6–7, s. 203).

**vGUPPI-d** (ALJ likn. 3–4, s. 197–199; tillegget likn. A13–A15, s. 12; RIO likn. 3, s. 189). D sitt insentiv til å heve egen pris, fordi tapt salg går til rivaler som kjøper fra U, minus EDM:

```latex
\mathrm{vGUPPI}_{d1} = DR_{DU}\, M_U\, \frac{W_U}{P_D}, \qquad
\mathrm{vGUPPI}_{d2} = \mathrm{vGUPPI}_{d1} - M_{UD}\,\frac{W_D}{P_D}
```

RIO bruker vGUPPI-d1 skrevet per rival etter tillegget (A14): vGUPPI-d = DR\_DR · S\_UR · M\_UR · W\_UR/P\_D (RIO likn. 3, s. 189, note 22–23). ALJ-artikkelen har også vGUPPI-d3 med substitusjon hos D (likn. 8, s. 204).

**Standardverdi.** Gjennomslag på 50 % er forfatternes standard «absent contrary evidence» (ALJ s. 195, note 30; RIO s. 187, note 17).

**Fra vGUPPI til dHHI.** Grepet er å finne en tenkt *horisontal* transaksjon med stille (passivt) eierskap som gir nøyaktig samme prispress. Den modifiserte HHI-en for delvis eierskap (O'Brien og Salop 2000) øker med β·S\_A·S\_B når A får en stille eierandel β i B (RIO s. 187).

- Rivalens prispress: mGUPPI-r = B\_RD · DR\_RD · M\_D · P\_D/P\_R (RIO likn. 2, s. 186). Settes den lik vGUPPI-r, blir B\_RD = PTR\_U. Hver rival som rammes av lukking, oppfører seg som om den eide andelen PTR\_U av D (s. 186–187).
- D sitt prispress: mGUPPI-d = B\_DR · DR\_DR · M\_R · P\_R/P\_D (RIO likn. 4, s. 190). Settes den lik vGUPPI-d, blir (RIO likn. 5, s. 191)

```latex
B_{DR} = \frac{S_{UR}\, M_{UR}\, W_{UR}}{M_R\, P_R}
```

**dHHI** (RIO likn. 6, s. 193) er summen av mHHI-økningene fra de tenkte transaksjonene:

```latex
\mathrm{dHHI} = PTR_U\, S_D\, S_F \;+\; \sum_{R} S_{UR}\,\frac{M_{UR} W_{UR}}{M_R P_R}\, S_R\, S_D
```

Er alle rivaler like og alle rammes (RIO likn. 7, s. 193):

```latex
\mathrm{dHHI} = \Big(PTR_U + S_{UR}\,\frac{M_{UR} W_{UR}}{M_R P_R}\Big)\, S_D\,(1 - S_D)
```

**«Effektiv konsentrasjon»** er ikke definert som et eget tall. Det er HHI nedstrøms etter fusjonen pluss dHHI: den konsentrasjonen markedet *oppfører seg som om* det har, ved uendrede andeler (RIO s. 178, 194). Målet skal brukes til to ting: vise at vertikale fusjoner har horisontale virkninger, og gi et grovt mål på bekymring, slik ΔHHI brukes ved horisontale fusjoner. Det kan også bli grunnlag for trygg havn eller presumpsjon (RIO s. 178–179, 194).

**Forfatternes tall** (RIO s. 187, 191–193, med PTR\_U = 0,5 og marginforhold 0,3, fem nedstrømsaktører à 20 %):

| Tilfelle | Bidrag fra vGUPPI-r | Bidrag fra vGUPPI-d | dHHI |
| --- | --- | --- | --- |
| Én rival fullt forsynt av U, rammes | 0,5 · 20 · 20 = 200 | 0,3 · 20 · 20 = 120 | 320 |
| To rivaler fullt forsynt av U, rammes | 400 | 240 | 640 |

**Hovedpåstander.** (i) Før fusjonen er U en *indirekte konkurrent* til D, fordi U forsyner D sine rivaler (RIO s. 182–183). (ii) Fusjonen fjerner den indirekte konkurransen, og effekten er den samme som et sett stille eierandeler mellom nedstrømsaktørene (s. 184). (iii) Det finnes derfor ingen «iboende» forskjell mellom vertikale og horisontale fusjoner (s. 179, 202). (iv) D-leddet (Chen-effekten) er positivt *også uten lukking* (s. 189, 192–193).

**To ting fra vGUPPI-artikkelen som angår K-index direkte.**

- *Leveringsnekt.* «Vertikal aritmetikk» vurderer insentivet til å holde tilbake leveranser til fast pris, altså leveringsnekt. Den er lønnsom hvis og bare hvis vGUPPI-u > (1 − F)·M\_U, der F er andelen av det tilbakeholdte volumet U får tilbake via andre kunder (ALJ likn. 11–12, s. 209–210). Forfatterne viser at prisøkning normalt er mer lønnsomt enn nekt (s. 208–210).
- *Strukturmål.* Forfatterne skriver at insentivmål er «more informative than simple structural measures such as the HHI» (ALJ s. 211), og at de vertikale HHI-ene hos Gans (2007) forutsetter homogene varer (ALJ s. 188, note 11). Det er den innvendingen K-index, som er et strukturmål, må svare på.

## 2. Formelt forhold til K-index

### 2.1 Måler de lukking uten endring i andeler, slik I\_t gjør?

**Delvis, men de måler noe annet.** Begge sier at konsentrasjonen øker uten at en eneste andel endres. Utløseren er likevel forskjellig:

| | dHHI (Moresi–Salop) | I\_t og ΔK (K-index) |
| --- | --- | --- |
| Hva endres | eierskap (U kjøper D) | tilgangsmatrisen (lenker stenges) |
| Hva måles | *insentivet* til å lukke, som prispress | den *strukturelle* følgen av lukkingen |
| Andeler | faste i målet; uttrykkelig adskilt fra andelsendringer (RIO s. 178) | faste per definisjon |
| Leveringsnekt uten fusjon | dHHI = 0 (ingen eierendring) | ΔK < 0 |
| Integrasjon uten lukking | dHHI > 0 (bare andre ledd i likn. 6, RIO s. 193) | ΔK = 0 (del 6.2) |
| Hvilket ledd | bare nedstrøms; intet oppstrøms mål (RIO s. 180) | lenken mellom ledd: h\_t faller, siste ledds h\_T er uendret |
| Substitusjon | ingen: R kan ikke bytte leverandør | full: volumet rutes om innenfor åpne lenker |
| Data | andeler, marginer, diversjon, gjennomslag, avgrenset marked (RIO s. 194, 196) | andeler og åpen/stengt |

De to målene er dermed nesten speilvendte. dHHI måler en fusjon som *kan* føre til lukking. I\_t måler en lukking, uansett om den skyldes fusjon. Det nærmeste K-index har til dHHI, er derfor ikke I\_t, men **lukkingspotensialet Λ(s)** i sats 16: også det er et mål på trussel, ikke på handling.

Substitusjonsantakelsene er motsatte. Moresi og Salop antar at rivalen er låst til U, og lar R sitt prispress bære skaden. K-index holder andelene faste og lar volumet gå andre veier. Skaden viser seg da som færre veier og høyere kundemøtt HHI oppstrøms. Den ene modellen er ingen spesialisering av den andre.

VGUPPI-artikkelen gjør motsetningen skarp. Med substitusjon deles vGUPPI-u med 1 + M\_R·E\_SR/E\_P (ALJ likn. 5). Fri omruting, som K-index forutsetter, svarer til at E\_SR blir stor, og da går *insentivet* mot null. K-index måler likevel et fall i K, fordi veiene er færre selv om volumet finner fram. Forfatterne argumenterer for at null substitusjon er en god tilnærming når konkurrerende leverandører følger prisøkningen (RIO s. 196–197). Det er en atferdsantakelse om oppstrømsleddet som K-index ikke gjør.

### 2.2 Er dHHI et spesialtilfelle av K, h\_t, I\_t eller Λ, eller omvendt?

**Nei, i ingen retning.** dHHI inneholder marginer, diversjon og gjennomslag, som K-index ikke har. K-index inneholder veistruktur over flere ledd, som dHHI ikke har. Ingen innsetting av parametre gjør det ene målet til det andre.

**Men formen er i samme familie.** I det symmetriske tilfellet (RIO likn. 7) er dHHI = β · S\_D(1 − S\_D), med β = PTR\_U + S\_UR · marginforholdet. Uttrykket S\_D(1 − S\_D) er halvparten av Gini–Simpson-indeksen 1 − S\_D² − (1 − S\_D)² for ja/nei-delingen «D eller ikke D». Λ(s) er Shannon-entropien for den samme typen deling. De to er altså Rényi-orden 2 og orden 1 av samme binære fordeling, slik HHI og H er det på ett ledd (del 3.2). Begge er null ved 0 og 1, symmetriske og størst ved 50 %. Etterprøvd numerisk her: Λ(s) ≥ 4 ln 2 · s(1 − s), med likhet bare ved s = 1/2. Forholdet Λ(s)/(s(1 − s)) vokser som ln(1/s) for små s. Entropien gir altså små aktører mer vekt enn dHHI, slik den gjør på ett ledd.

Likheten gjelder bare formen. I dHHI er s andelen til *nedstrøms* fusjonspart D. I Λ(s) er s andelen til aktøren som *stenger*, her U. Rangeringene sammenfaller bare når U og D er like store og danner en silo (S\_U = S\_D), se 2.4.

### 2.3 2 × 2-eksemplet

L1 60 %, L2 40 % oppstrøms. X og Y 50 % hver nedstrøms. Moresi og Salop trenger en fusjon, så vi lar L2 kjøpe Y og lukke mot X. Før fusjonen er koblingen produktformet, så L2 dekker S\_UR = 40 % av X sine innkjøp, og like mye av Y sine. Parametrene er forfatternes standardvalg PTR\_U = 0,5 og marginforhold μ = 0,3.

| Scenario | dHHI (punkter) | −ΔK | I₁ | h₁ | Kundemøtt HHI oppstrøms | Λ(0,4) |
| --- | --- | --- | --- | --- | --- | --- |
| Åpen tilgang, ingen fusjon | 0 | 0 | 0 | 0,673 | 0,52 | 0,673 |
| L2 nekter å levere til X, ingen fusjon | 0 | 0,423 | 0,423 | 0,250 | 0,84 | 0,673 |
| L2 kjøper Y, ingen lukking | 0,4 · 0,3 · 0,5 · 0,5 = **300** | **0** | 0 | 0,673 | 0,52 | 0,673 |
| L2 kjøper Y og lukker mot X | 0,5 · 0,5 · 0,5 + 300 = **1 550** | **0,423** | 0,423 | 0,250 | 0,84 | 0,673 |

Generelt er dHHI her 2 500 · PTR\_U + 1 000 · μ punkter. Tre ting kommer fram:

- **Leddet med lukking (1 250 av 1 550) avhenger ikke av S\_UR.** Det skyldes antakelsen om ingen substitusjon. Leverte L2 bare 5 % av X sine innkjøp, ville leddet fortsatt vært 1 250. I K-index ville fallet vært lite, fordi X lett kan kjøpe resten fra L1.
- **Integrasjon uten lukking gir 300 punkter i dHHI og null i K-index.** Det er den skarpeste forskjellen.
- **Nivåene er ulike.** dHHI måler nedstrøms. K-index flytter skaden til lenken oppstrøms: kundemøtt HHI stiger fra 0,52 til 0,84, altså 3 200 punkter, mens h₂ = 0,693 står fast.

### 2.4 Rangering i enkle familier

Skript: `skript/forskning/ms.py` (Sinkhorn som i appen, PTR\_U = 0,5, μ = 0,3). Standardverdiene er de samme i RIO som i kommentaren fra 2020, så tallene er uendret.

**(a) Forfatternes eksempel i K-index.** Fem nedstrømsaktører à 20 %, U med 20 % oppstrøms. K-index er regnet fra åpen tilgang. dHHI i de to første radene er forfatternes egne tall, der de rammede rivalene får alt fra U:

| U stenger mot | dHHI | −ΔK | Kundemøtt HHI oppstrøms |
| --- | --- | --- | --- |
| én rival | 320 | 0,051 | 0,680 → 0,700 |
| to rivaler | 640 | 0,118 | 0,680 → 0,733 |
| alle fire rivaler (silo U–D) | 896 (med S\_UR = 0,2 for hver rival, som i produktkoblingen) | 0,500 = Λ(0,2) | 0,680 → 1,000 |

Rekkefølgen er den samme. Forholdene er ulike: dHHI er lineær i antall rammede rivaler, −ΔK er konveks og når taket Λ(0,2) først når siloen er lukket. Merk også: forfatterne antar at U *bare* forsyner én rival før fusjonen. På realisert nivå har K-index da allerede I = Λ(0,2) før fusjonen, og et partnerbytte med faste andeler endrer ikke K. Den forskjellen viser at dHHI måler eierskiftet, mens K måler strukturen.

**(b) (3, 4) mot (2, 6) mot (12, 1) fra del 5.3.** Alle har K = 2,485. U er én oppstrømsaktør, D én nedstrømsaktør, og U stenger mot én rival:

| Kjede | dHHI | −ΔK | Lukking mot alle rivaler |
| --- | --- | --- | --- |
| (3, 4) | 500 | 0,121 | ikke mulig med faste andeler (S\_U = 1/3 > S\_D = 1/4); dHHI = 1 125 |
| (2, 6) | 347 | 0,132 | ikke mulig (1/2 > 1/6); dHHI = 903 |
| (12, 1) | 0 | 0 | ingen rival å lukke mot |

**Rangeringen snur** mellom (3, 4) og (2, 6). dHHI ser størst skade i (3, 4), fordi D er større nedstrøms. K-index ser størst skade i (2, 6), fordi U er større oppstrøms og tar flere veier med seg. Og K-index kan ikke representere full lukking når U er større enn D: andelene ville måttet endres. Moresi og Salop har ikke det problemet, fordi lukking hos dem er en prisøkning, ikke en stengt lenke.

**(c) Siloer med ulik størrelse.** U med andel S\_U og D med S\_D, U stenger mot alle rivaler:

| S\_U | S\_D | −ΔK | Λ(S\_U) | dHHI |
| --- | --- | --- | --- | --- |
| 0,1 | 0,1 | 0,325 | 0,325 | 477 |
| 0,2 | 0,2 | 0,500 | 0,500 | 896 |
| 0,3 | 0,3 | 0,611 | 0,611 | 1 239 |
| 0,5 | 0,5 | 0,693 | 0,693 | 1 625 |
| 0,1 | 0,5 | 0,075 | 0,325 | 1 325 |
| 0,3 | 0,5 | 0,274 | 0,611 | 1 475 |
| 0,4 | 0,6 | 0,291 | 0,673 | 1 488 |
| 0,2 | 0,8 | 0,051 | 0,500 | 896 |
| 0,1 | 0,9 | 0,011 | 0,325 | 477 |

På diagonalen (S\_U = S\_D) gir −ΔK = Λ(s) og dHHI samme rekkefølge. Utenfor diagonalen er 10 av 36 par rangert motsatt. Grunnen er den samme som i (b): dHHI drives av D sin andel nedstrøms, K av U sin andel og av hvor mye av D som kan bindes.

**Svar på spørsmålet.** dHHI er ikke ekvivalent med −ΔK eller Λ. De rangerer likt bare i det symmetriske silotilfellet. Ellers kan rangeringen snu, og målene går i motsatt retning ved integrasjon uten lukking og ved lukking uten fusjon.

### 2.5 Forholdet til sats 16–18

- **Sats 16 (Λ).** Nærmest dHHI i ånd: begge måler trussel. Λ er et tak som bare bruker andeler. dHHI er et anslag på prispress som bruker marginer og gjennomslag. Λ er symmetrisk mellom kjøper og selger. dHHI er bygget for innsatslukking og sier uttrykkelig at kundelukking ikke er dekket (RIO s. 181). Leveringsnekt er hos forfatterne et spørsmål om insentiv (ALJ likn. 12); i sats 16 er det et spørsmål om hvor mye K kan falle.
- **Sats 17 (lukking med prisrespons).** Moresi og Salop har ingen velferdsgrense. Deres mål er førsterunde, og de sier selv at tilbakekoblinger kan øke eller minske skaden (RIO s. 195–196, 198–201). Sats 17 er altså et resultat de mangler: en ensidig grense for konsumenttapet når hele aktører stenges ute.
- **Sats 18 (delvis lukking).** Her møtes de mest. Prisøkningen i vGUPPI-u er en delvis lukking. Sats 18 viser at det ikke finnes noen ensidig grense, og det stemmer med kritikken forfatterne svarer på i del 5: simuleringer viser at rivalens innsatspris kan både stige og falle når EDM er stor (RIO s. 198–199). Begge peker mot simulering for fortegnet.

## 3. Hva hver side har som den andre mangler

**K-index tilfører:**

- Et mål for lukking som *har skjedd*, også uten fusjon: leveringsnekt, eksklusivavtaler og friksjon (I\_t, del 6.3 og 7.4).
- Eksakt dekomponering over mange ledd (K = Σ h\_t). dHHI gjelder bare nedstrømsmarkedet, og forfatterne sier selv at de ikke har noe mål for oppstrøms effektiv konsentrasjon (RIO s. 180).
- Bare andeler og tilgangsmatrise som data, og intervaller når data mangler. dHHI krever i tillegg et avgrenset marked (RIO s. 194).
- Markupgulv (sats 7–8) og en velferdsgrense for full lukking (sats 17), med maskinbevis.
- Symmetri mellom selger- og kjøpermakt (del 7.3).

**Moresi og Salop har:**

- Et mål for *insentivet* fra en eierendring, før noe har skjedd. Det er hva en fusjonskontroll trenger.
- Kobling til HHI-skalaen tilsynene alt bruker (mHHI-punkter og terskler).
- Marginer, diversjon og gjennomslag, altså prisvirkning og ikke bare struktur.
- D-leddet: integrasjon kan gi prispress også uten lukking. K-index sier det motsatte (del 6.2: markup faller). Begge er betinget: K-index forutsetter at internleveransen er uten margin, dHHI ser bort fra EDM.
- Tilbakekobling i simultane vGUPPI-er (RIO likn. 8–11, s. 200–201).
- Et eksplisitt spillteoretisk grunnlag med innkjøpsandeler som reagerer på priser (tillegget s. 1–5). K-index har ingen slik atferdsmodell for lukkingen.

## 4. Følger for doktorgradsplanen

**Teoriartikkelen må sitere og posisjonere seg mot:**

- Moresi og Salop (2021) for budskapet «vertikalt er horisontalt»: effektiv konsentrasjon kan øke uten at andeler endres. Innledningen i grunnlagsartikkelen sier i dag at HHI «ikke ser det som skjer mellom leddene». Det må nyanseres: dHHI er et HHI-basert mål som nettopp ser vertikale effekter, men gjennom eierskap og marginer.
- Moresi og Salop (2013) for vGUPPI, som allerede er sitert i del 6.4, og for påstanden at insentivmål er mer informative enn strukturmål som HHI (ALJ s. 211). Teoriartikkelen må si hvorfor et strukturmål likevel trengs: det krever ikke marginer, diversjon eller markedsavgrensning, og det kan måle lukking som har skjedd.
- O'Brien og Salop (2000) for mHHI, siden dHHI bygger på den.

**Posisjonering i én setning:** dHHI måler hvor sterkt en *eierendring* frister til lukking, i prisenheter. K-index måler hvor mye *strukturen* er lukket eller kan lukkes, i veier. De to er komplementære, og bør regnes på samme saker.

**Påstander som må tones ned eller presiseres:**

- «Vertikale bindinger senker h\_t uten å endre en eneste markedsandel» er riktig, men budskapet er ikke nytt. Det nye er *målet* (I\_t, h\_t, Λ) og dekomponeringen, ikke observasjonen.
- Notatets formulering «K-index trenger mindre data (ingen diversjon eller marginer)» (litteratursok\_nyhet.md, risiko 4) er sann, men ikke en fordel i seg selv. K-index trenger mindre data fordi den svarer på et annet spørsmål. Den kan ikke erstatte vGUPPI i en fusjonssak.
- Del 6.2 («K-index straffer ikke integrasjonen») bør nevne at Moresi og Salop finner prispress fra D-leddet også uten lukking, når EDM ikke er fusjonsspesifikk.
- Litteratursøket kaller Moresi og Salop «det samme budskapet som artikkelens hovedeksempel». Presiser: samme budskap, men 2 × 2-eksemplet (leveringsnekt uten fusjon) gir dHHI = 0.

**Kan metoden eller dataene brukes empirisk?**

- **dHHI med standardverdier trenger bare andeler.** Med PTR\_U = 0,5 og et fast marginforhold er dHHI = (0,5 + μ · S\_UR) · S\_D · S\_F + …, og S\_UR kan leses av den strukturelle koblingen. Appen kan derfor vise en «dHHI med standardverdier» ved siden av Λ og −ΔK, merket som modellanslag. Det gir en direkte sammenligning på samme saker.
- **Testdesign.** På et sett vertikale fusjonssaker (for eksempel saker med kjent utfall hos FTC, DOJ eller Konkurransetilsynet) kan man regne dHHI, Λ(S\_U) og −ΔK og se hvilket som best skiller inngrep fra godkjenning, eller som best forklarer prisutfall etterpå. Uenighetstilfellene i 2.4 (b) og (c) er de mest informative.
- Moresi og Salop har ingen egne data. Metoden deres er et beregningsoppsett, ikke et datasett. RIO peker på Sabre/Farelogix som en sak der dHHI kunne vært regnet (s. 178); den er en kandidat for testsettet.

## 5. Dom: middels

**Middels.** Begrunnelse:

- *Mot høy:* Det finnes ingen formell overlapp. dHHI er ikke et spesialtilfelle av K, I\_t eller Λ, og ikke omvendt. Utløser, nivå, substitusjonsantakelse og datakrav er forskjellige. Rangeringen snur i enkle eksempler, og målene går i motsatt retning ved integrasjon uten lukking og ved leveringsnekt uten fusjon. Dekomponeringen, markupgulvene, sats 16–18 og tilgangskanalen har ingen motpart hos dem.
- *Mot lav:* Kjernebudskapet i innledningen, at vertikale bindinger øker effektiv konsentrasjon uten at andeler endres, er publisert i RIO i 2021 av sentrale forfattere, og RIO sier uttrykkelig at målet gjelder ved faste andeler (s. 178). En fagfelle vil kjenne det. Uten tydelig posisjonering vil K-index leses som en ny pakke rundt et kjent poeng. Den binære formlikheten (Gini–Simpson mot Shannon av «silo mot resten») gjør sammenligningen nærliggende. vGUPPI-artikkelen kritiserer dessuten strukturmål generelt (ALJ s. 211).

Lesingen av de publiserte versjonene endrer ikke dommen. Formlene og eksemplene er de samme som i kommentaren fra 2020, og de nye forbeholdene i RIO (bare nedstrøms, adskilt fra andelsendringer) gjør skillet mot K-index tydeligere, ikke svakere.

Det viktigste formelle funnet: dHHI og Λ(s) er orden 2 og orden 1 av samme binære deling og rangerer likt bare når fusjonspartene danner en symmetrisk silo. Utenom det måler de forskjellige ting: dHHI en eierendring, I\_t en stengt lenke.

## Referanser

- Moresi, S. og S. C. Salop (2021): «When Vertical is Horizontal: How Vertical Mergers Lead to Increases in "Effective Concentration"», *Review of Industrial Organization* 59(2), 177–204. [doi:10.1007/s11151-021-09827-w](https://doi.org/10.1007/s11151-021-09827-w). Verifisert via Crossref (tittel, volum 59, sider 177–204). Publisert versjon lest i sin helhet.
- Moresi, S. og S. C. Salop (2013): «vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers», *Antitrust Law Journal* 79(1), 185–214. SSRN: [doi:10.2139/ssrn.2085999](https://doi.org/10.2139/ssrn.2085999). Verifisert via Crossref (SSRN-DOI, forfattere og tittel). Lest i sin helhet i SSRN-PDF-en, som er satt i ALJ-format med tidsskriftets sidetall 185–214.
- Moresi, S. og S. C. Salop (2013): «vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers (Appendix)», tillegg I, «The Technical Underpinnings of vGUPPI Analysis». SSRN: [doi:10.2139/ssrn.2368872](https://doi.org/10.2139/ssrn.2368872). Verifisert via Crossref. Lest i sin helhet.
- Moresi, S. og S. C. Salop (2020): «Quantifying the Increase in "Effective Concentration" from Vertical Mergers that Raise Input Foreclosure Concerns: Comment on the Draft Vertical Merger Guidelines», 24. februar 2020. [justice.gov](https://media.justice.gov/vod/atr/comments-draft-vmg/dvmg-0018.pdf). Verifisert via URL (svarer). Brukt bare til sammenligningen med RIO i del 0.
- Gans, J. S. (2007): «Concentration-Based Merger Tests and Vertical Market Structure», *Journal of Law and Economics* 50(4), 661–681. [doi:10.1086/519819](https://doi.org/10.1086/519819). Verifisert via Crossref. Bare nevnt slik Moresi og Salop omtaler den.
- O'Brien, D. P. og S. C. Salop (2000): «Competitive Effects of Partial Ownership: Financial Interest and Corporate Control», *Antitrust Law Journal* 67, 559–614. [Georgetown Law](https://scholarship.law.georgetown.edu/facpub/209/). Verifisert via landingsside (svarer). Bare brukt slik Moresi og Salop gjengir mHHI-formelen.
