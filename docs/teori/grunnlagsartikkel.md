# K-index: grunnlagsartikkel

Dec 11, 2026 · @Reidar Kind

## Leseveiledning

**Hvem artikkelen er for.** Artikkelen er skrevet for lesere med mastergrad i for eksempel økonomi, juss, administrasjon eller ingeniørfag. Du trenger ikke kjenne industriøkonomi eller informasjonsteori fra før. Begrepene forklares første gang de brukes, og tabellen [Notasjon og begreper](#notasjon-og-begreper) samler dem.

**Hva du bør lese.**

| Du vil … | Les |
| --- | --- |
| bruke appen og forstå tallene | Sammendrag, del 1, del 2 og 3 (bare tekst og eksempler), og del 10 |
| vurdere en fusjon eller en eksklusivavtale | i tillegg del 6, del 8 og del 12 |
| forstå hva tallene garanterer | i tillegg «Hva sier dette?» foran hver sats i del 4–9 |
| etterprøve matematikken | alt, inkludert bevisene, del 7.4–7.5, del 11 og tilleggene |

**Hvordan artikkelen er bygget.** Hver del åpner med noen setninger om hva den viser og hvorfor det betyr noe for deg som bruker. Foran hver sats står et avsnitt merket **Hva sier dette?** som forklarer satsen med ord, ofte med et lite talleksempel. Bevisene står i egne, innrykkede avsnitt merket **Bevis**. Du kan hoppe over dem uten å miste tråden.

**To eksempler går igjen.**

- *2 × 2-eksemplet*: to leverandører, L1 med 60 % og L2 med 40 %, selger til to kjeder, X og Y, med 50 % hver. Det er lite nok til å regne for hånd.
- *Dagligvareleddet 2024*: NorgesGruppen 43,5 %, Coop 29,2 %, Rema 23,9 % og Bunnpris 3,3 %.

Del 6 og 10 bruker i tillegg en treleddskjede med råvare, distribusjon og detaljist.

**Status på hver påstand.** Hver sats er merket med status: *Lean* betyr maskinbevist i bevisassistenten Lean 4 (del 11), *bevist i teksten* betyr at beviset står her, og *litteratur* betyr at resultatet er hentet fra en oppgitt kilde.

## Sammendrag

K-index måler hvor mange reelle veier varene har fra råvare til forbruker. Teknisk er K-index Shannon-entropien over veiene, og e^K er det effektive antallet uavhengige veier. Høy K betyr mange veier og lav konsentrasjon. Det er motsatt av HHI, der et høyt tall betyr høy konsentrasjon. Artikkelen legger det matematiske grunnlaget for appen Kindex, som regner K-index for norske verdikjeder.

- **Ett tall per ledd.** Etter kjederegelen for entropi er K summen av ett tall per ledd, h\_t, som måler hvor mange reelle leverandører kundene på neste ledd har. Vertikale bindinger senker h\_t, altså gir kundene færre reelle leverandører, uten å endre en eneste markedsandel.
- **Markup.** Under Cournot, logit-Bertrand og CES-Bertrand er gjennomsnittlig markup på et ledd minst m(e^(−h\_t)), der m er modellens markup-funksjon. Over hele kjeden er summen av Lerner-indekser minst (T/ε)·e^(−K/T). Begge grensene stiger når h\_t og K faller: færre reelle alternativer gir høyere markup-gulv.
- **HHI.** HHI er alltid minst e^(−H). Et ledd som flagges på entropi (for lav h\_t), flagges derfor også på HHI (for høy HHI). HHI-tersklene oversettes til entropi med ln(1/HHI).
- **To kanaler.** Fusjoner vurderes med ΔHHI på leddet og med fusjonssimulering (tillegg B). Lukking vurderes med fallet i h\_t og med tilgangstapet (1/α)·ln(1 − q). Tallet er negativt, fordi det er en endring i konsumentoverskudd. Tapet er minst så stort også når prisene tilpasser seg, så lenge hele aktører stenges ute (sats 17). Vertikal integrasjon uten lukking gir ikke utslag i K-index, og senker markup når prisene er lineære. Med andre kontraktsformer kan integrasjon skade også uten lukking (del 6.2).
- **Friksjon.** Fra observerte volumstrømmer er tilgangsmatrisen bestemt opp til rad- og kolonneskalering. Ankerlenker som antas friksjonsfrie fastlegger den, når de binder sammen hele grafen (del 7.4).
- **Ufullstendige data.** Med ukjente andeler eller koblinger gir K-index et intervall. Observerer man de to største dagligvareaktørene, ligger HHI mellom 0,275 og 0,349.
- **Verifikasjon.** 409 satser og hjelpesetninger er maskinbevist i Lean 4 med Mathlib. Det som ikke er det, er merket.

K-index er et screeningverktøy. Den gir nedre grenser og intervaller, ikke anslag på faktisk markup, og den avgjør ikke vertikale oppkjøp alene. Fusjonssimuleringen i tillegg B gir modellanslag, og appen merker dem som det.

## Notasjon og begreper

Tabellen samler symbolene og begrepene artikkelen bruker. Begrepene følger ordlisten i repoet (`GLOSSARY.md`). Der ordlisten bruker et norsk ord, står det fagspråklige uttrykket i parentes.

| Symbol eller begrep | Betydning | Forklart i |
| --- | --- | --- |
| Ledd, t = 1, …, T | Ett trinn i kjeden, fra råvare (t = 1) til detaljist (t = T). Hvert ledd er ett relevant marked. | del 2 |
| Aktør, i\_t | En enhet med felles kontroll (konsern) på ett ledd. | del 2 |
| Andel, s\_i | Aktørens del av leddet, målt i volum som når sluttforbruk. Andelene på et ledd summerer til 1. | del 2 |
| Vei, ω | En sekvens av aktører, én per ledd, som en forbrukt enhet kan ha gått gjennom. | del 2 |
| p(ω) | Sannsynligheten for at en tilfeldig forbrukt enhet gikk vei ω. | del 2 |
| Lenke | Et mulig leveranseforhold fra en aktør på ett ledd til en aktør på neste. | del 2 |
| Tilgangsmatrise, A | Sier for hver lenke om den er åpen (1), stengt (0) eller hemmet (mellom 0 og 1). Lavere verdi = mer hemmet. | del 2 |
| Kobling | Fordelingen av volum over lenkene mellom to naboledd. | del 2 |
| Strukturell kobling | Den koblingen med størst entropi blant alle som respekterer andelene og tilgangsmatrisen. | del 2, tillegg A |
| Lukking (foreclosure) | Å stenge lenker, for eksempel gjennom eksklusivavtale, leveringsnekt eller eierbinding. | del 6, 7 |
| Entropi, H | Et mål på hvor uforutsigbar en fordeling er. H\_t er entropien i andelene på ledd t. Høyere = jevnere fordelt, altså mindre konsentrert. | del 3 |
| nats | Enheten for entropi når den regnes med naturlig logaritme (ln). | del 3 |
| e^H | Det effektive antallet aktører: så mange like store aktører ville gitt samme entropi. Høyere = mindre konsentrert. | del 3 |
| K | K-index: entropien over veiene. e^K er det effektive antallet uavhengige veier. Høyere = flere reelle veier, altså mindre konsentrert kjede. | del 3 |
| h\_t | Kundemøtt entropi: entropien i leverandørvalget på ledd t slik kundene på neste ledd møter det. K = Σ h\_t. Høyere = flere reelle leverandørvalg for kundene. | del 3.1 |
| I\_t | Vertikal binding (gjensidig informasjon): hvor mye det å kjenne kunden forteller om leverandøren. Aldri negativ. Høyere = sterkere binding, altså færre reelle valg. | del 3.1 |
| HHI | Herfindahl–Hirschman-indeksen, summen av kvadrerte andeler. Sannsynligheten for at to tilfeldige enheter kommer fra samme aktør. Høyere = mer konsentrert, altså motsatt retning av H, h\_t og K. | del 3.2 |
| Kundemøtt HHI | Snittet av HHI i hver kundes leverandørportefølje, vektet med kundens volum. Høyere = kundene møter et mer konsentrert ledd. | del 5.2 |
| Markup, Lerner-indeks | Markup er pris minus marginalkostnad. Lerner-indeksen er markup som andel av prisen, (P − c)/P. Høyere = mer markedsmakt. | del 4 |
| m(s) | Markup-funksjonen: aktørens markup som funksjon av egen andel, gitt konkurranseformen. | del 4.1 |
| ε | Etterspørselens priselastisitet: hvor mange prosent kvantumet faller når prisen stiger én prosent. Høyere = lavere markup. | del 4.1 |
| α | Prisfølsomheten i logit-modellen. 1/α er en kroneverdi. Høyere α = lavere markup. | del 4.1, 7 |
| σ | Substitusjonselastisiteten i CES-modellen. Høyere = lavere markup. | del 4.1 |
| Konkurranseform | Antakelsen om atferd på et ledd: Cournot, logit-Bertrand, CES-Bertrand eller ukjent. | del 4.1 |
| q | Volumandelen (sannsynlighetsmassen) på veiene som stenges. Høyere = mer av volumet stenges ute. | del 7.1 |
| Λ(s) | Lukkingspotensialet til en aktør med andel s: det største fallet i K den kan utløse alene mot ett naboledd. Høyere = større trussel. | del 6.6 |
| ΔK | Endringen i K, etter minus før. Negativ når K faller. Fallet skrives −ΔK (positivt), som i sats 11 og 16. | del 6.6, 7.1 |
| S₀ | Utenforandelen: andelen av etterspørselen som ikke kjøper fra noen aktør på leddet. | del 7.5, tillegg B |
| Identitet, grense, modellanslag | De tre tallklassene appen bruker. | del 1.1 |

## 1. Innledning

*Denne delen forklarer hvorfor vi trenger et nytt mål, hva artikkelen viser, og hvordan appen bruker metoden.*

Konkurransetilsyn måler konsentrasjon ledd for ledd med HHI. Leddvis HHI ser ikke det som skjer *mellom* leddene. Eksklusivavtaler, leveringsnekt og vertikal integrasjon kan fjerne de fleste veiene fra råvare til forbruker uten at en eneste markedsandel endres. Det finnes HHI-baserte mål for vertikale forhold, men de fanger eierskap og insentiver, ikke kontrakter eller lenker som faktisk er stengt (del 1.2).

Et lite eksempel viser problemet. I 2 × 2-eksemplet kan begge leverandørene selge til begge kjedene, og det finnes fire veier. Nekter L2 å levere til kjede X, finnes det bare tre veier, og kjede X har bare én leverandør. HHI på hvert ledd er uendret, fordi ingen andel er endret. K-index faller, fordi det er færre reelle veier. Et fall i K betyr altså mer konsentrasjon.

Riso og Zoia (2026) foreslår konsentrasjonsmål som tar hensyn til nettverkets topologi. K-index går en annen vei og måler entropien over veiene: hvor uforutsigbart det er hvilken vei et tilfeldig forbrukt produkt har tatt gjennom verdikjeden. Artikkelen viser fire ting:

1. K deler seg eksakt i ett tall per ledd, *leddets entropi slik kundene møter det*. Summen av dem er K.
2. Hvert slikt tall gir en nedre grense for markup på leddet, under enhver konkurranseform der en aktørs markup er stigende og konveks i markedsandelen. Cournot, logit-Bertrand og CES-Bertrand er alle slike. At markup har denne formen, er en antakelse (del 4.1).
3. På ett ledd uten vertikale bindinger faller grensen sammen med HHI-resultatet i det symmetriske tilfellet. Vertikale bindinger hever den med faktoren e^I, der I er den gjensidige informasjonen mellom to ledd. Faktoren er minst 1, fordi I aldri er negativ.
4. Når andeler eller koblinger er ukjente, gir K-index et intervall i stedet for et tall.

**Mot tidligere utkast.** Utkastet fra august 2026 brukte ΔK/α som kronemål også for fusjoner. Det var feil. For fusjoner er velferdseffekten av andre orden i andelene og følger ΔHHI, ikke ΔK.

Denne artikkelen skiller derfor mellom to kanaler:

- *Markedsmakt* måles gjennom markup-satsene i del 4–6 og fusjonssimuleringen i tillegg B.
- *Tilgang* måles gjennom logit-resultatene i del 7.

De bevisene fra utkastet som står, er gjennomgått, rettet der det trengtes, og tatt inn her (del 7.4, 7.5 og tillegg B). Artikkelen er dermed selvstendig. Hver påstand er merket med status: maskinbevist i Lean, bevist i teksten, eller hentet fra litteraturen.

### 1.1 Hvordan appen bruker metoden

Artikkelen er grunnlagsdokumentet for appen. Appen regner bare det som står her, og den viser alltid hvilken sats et tall hviler på.

**Tre analysenivåer.** Hver kjede kan regnes på tre nivåer (del 7.4):

- *Strukturelt nivå*: andeler og åpne/stengte lenker. Hva strukturen tillater. K er alltid høyest på dette nivået.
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

**Kontrollert svar.** Appen regner den strukturelle koblingen med Sinkhorn-iterasjon. Det er en enkel algoritme som skalerer rader og kolonner i en matrise etter tur til radsummene og kolonnesummene stemmer med andelene.

Før svaret vises, kontrollerer appen det mot gjenkjenningssatsen (A2, A9): riktige rad- og kolonnesummer og produktform. Feiler kontrollen, viser appen ingen tall, bare at svaret ikke er bekreftet. Det samme gjelder friksjonskoblingen (sats 19) og likevektene i fusjonssimuleringen, som kontrolleres mot førsteordensbetingelsene.

**Intervaller ved ufullstendige data.** Mangler andeler eller koblinger, viser appen intervaller (del 9), og alle utledede tall arver dem. Nedre HHI-grense gir den forsiktige markup-grensen, altså det laveste gulvet.

**Parametre som spenn.** Elastisiteter (ε, α, σ) og utenforandelen S₀ er sjelden kjent. Appen tar dem inn som spenn, med et sentralt valg, og viser resultatet for hele spennet. Det som ikke avhenger av parametrene (strukturtall, ΔHHI, h\_t), vises for seg.

**Terskler.** Standard er EUs retningslinjer, merket som «EU-praksis som Konkurransetilsynet viser til» (del 8). Tersklene er parametre, og brukeren kan velge amerikanske i stedet.

### 1.2 Forhold til litteraturen

*Byggesteinene i K-index er kjente. Denne delen sier hvor de kommer fra, hvilke mål som ligger nærmest, og hva som er nytt.*

- **Entropi som konsentrasjonsmål.** Finkelstein og Friedberg (1967) foreslo e^H som konsentrasjonsmål i amerikansk fusjonsrett, med en egen, vedtatt regel for vertikal binding (kommentert av Stigler 1967). Theil (1967) og Hart (1971) brukte entropi som konsentrasjonsmål. K-index utvider dette til veier gjennom flere ledd, og fallet ved binding følger av modellen i stedet for å bli vedtatt.
- **Vertikale konsentrasjonsmål.** Gans (2007) lager en vertikal HHI (VHHI) for to ledd fra en forhandlingsmodell. Integrasjon kommer inn gjennom eierskap. Moresi og Salop (2021) viser at vertikale fusjoner øker «effektiv konsentrasjon» uten at andelene endres, og måler insentivet med dHHI, som bygger på O'Brien og Salop (2000). K-index måler tilgang, uavhengig av om bindingen er eierskap eller kontrakt. Målene kan gi motsatt svar. Leveringsnekt uten fusjon gir dHHI = 0, mens K faller. Fusjon uten nekt gir dHHI > 0, mens K står stille (del 6.2–6.4).
- **Markup i handel mellom foretak.** Dhyne, Kikkawa og Magerman (2022) modellerer og estimerer at en leverandørs markup stiger med dens andel av hver kundes innkjøp. Det er antakelsen bak sats 7. Kundemøtt HHI er det salgsvektede snittet av slike innkjøpsandeler, mens deres mål er vektet med innkjøp. De to er like bare uten vertikale bindinger (del 5.2).
- **Informasjonsteori og økologi.** Kjederegelen h\_t = H\_t − I\_t er standard informasjonsteori (Cover og Thomas 2006). I\_t er den gjennomsnittlige gjensidige informasjonen (AMI) i Ulanowicz' nettverksanalyse (Ulanowicz 2004). e^(h\_t), e^(I\_t) og e^(H\_t) er alfa-, beta- og gammamangfold hos Jost (2007).
- **Maks-entropi og identifikasjon.** Den strukturelle koblingen er Wilsons transportmodell og Sinkhorn-skalering. Identifikasjonen av friksjon i sats 19–20 har samme struktur som log-lineære modeller (Goodman 1968), gravitasjonsmodeller (Anderson og van Wincoop 2003), matching (Choo og Siow 2006) og modeller med faste effekter for arbeidstaker og foretak (Abowd, Kramarz og Margolis 1999).

**Hva som er nytt her.** Vi har ikke funnet noen som bruker entropien over veier gjennom en verdikjede som konkurransemål. Det nye er:

- veientropi over T ledd som konkurransemål, med retning: kundemøtt h\_t skilles fra leverandørmøtt g\_t
- markup-gulvene i sats 7 og 8
- lukkingspotensialet Λ med prisrespons (sats 16–18)
- eierskap og kontrakter i samme rammeverk, der begge virker gjennom hvilke lenker som er åpne
- maskinsjekkede bevis i Lean

Matematikken bak er kjent. Bidraget ligger i kombinasjonen, tolkningen og bruken.

## 2. Modell

*Denne delen beskriver hvilke data K-index bygger på, og hvordan appen fyller inn det vi ikke vet: hvem som handler med hvem.*

**Kjede og veier.** En verdikjede har ledd t = 1, …, T, fra råvare til detaljist. Aktør i\_t er aktiv på ledd t. En *vei* er en sekvens ω = (i\_1, …, i\_T), altså én aktør per ledd. p(ω) er sannsynligheten for at en tilfeldig forbrukt enhet gikk den veien.

I 2 × 2-eksemplet er T = 2, og det finnes fire mulige veier: (L1, X), (L1, Y), (L2, X) og (L2, Y).

**Datagrunnlag.** K-index trenger to ting:

- markedsandeler s\_t på hvert ledd, målt i volum som når sluttforbruk
- en tilgangsmatrise A mellom naboledd, der A\_ij = 1 betyr at i kan levere til j, 0 at lenken er stengt, og verdier imellom at den er hemmet

**Strukturell veifordeling.** Andelene forteller hvor mye hver aktør selger og kjøper. De forteller ikke hvem som handler med hvem. Den fordelingen må vi fylle inn.

Regelen er denne: mellom to naboledd er koblingen den fordelingen som har størst Shannon-entropi blant alle som respekterer andelene og tilgangsmatrisen. Med ord: velg den mest spredte fordelingen som er forenlig med det vi vet. Når alle åpne lenker kan bære volum, har den formen

```latex
p(i,j) = u_i \, A_{ij} \, v_j
```

der u og v bestemmes av andelene og regnes ut med Sinkhorn-iterasjon. Formen kalles *produktform*. Tillegg A beviser dette og behandler unntaket.

Er alle lenker åpne, blir koblingen produktet av andelene: leddene er uavhengige. I 2 × 2-eksemplet er da p(L1, X) = 0,6 · 0,5 = 0,30, og de fire veiene har sannsynlighetene 0,30, 0,30, 0,20 og 0,20.

Kjeden settes sammen ledd for ledd. Veifordelingen blir dermed en Markov-kjede: hvilken aktør enheten går til på neste ledd, avhenger bare av hvor den er nå, ikke av hvor den var før.

**Hvorfor maks-entropi.** Det er tre grunner:

- Det er den minst forutinntatte fordelingen gitt det vi vet.
- Det er samtidig det en logit-modell for leverandørvalg gir (del 7).
- Den måler hva strukturen *tillater*, ikke tilfeldige trekk ved dagens strømmer. Faktiske strømmer er et eget nivå som kan sammenlignes med det strukturelle.

Maks-entropi-koblinger på produktform er også grunnlaget for transportmodellene i Wilson (1970).

## 3. K-index

*Denne delen definerer K-index og viser at den deler seg i ett tall per ledd. Den forklarer også hvordan K-index henger sammen med HHI, som tilsynene bruker i dag.*

**Entropi i ord.** Entropi måler hvor vanskelig det er å gjette utfallet. Selger én aktør alt, er det ingenting å gjette, og entropien er 0. Har n aktører like store andeler, er entropien ln n. Jo flere og jevnere aktørene er, jo høyere entropi. Høy entropi betyr altså lav konsentrasjon.

Formelen for et ledd med andeler s\_i er H = −Σ s\_i ln s\_i. Med naturlig logaritme måles entropien i *nats*.

**Effektivt antall.** Fordi n like store aktører gir H = ln n, kan vi snu det: e^H er antallet like store aktører som ville gitt samme entropi. Det kalles det *effektive antallet* aktører.

*Eksempel.* Dagligvareleddet har H = 1,176 nats. Da er e^H = 3,24. Fire kjeder der den minste er svært liten, tilsvarer altså litt over tre like store.

**Definisjon.** K er Shannon-entropien over veiene, i nats. e^K er det effektive antallet uavhengige veier.

```latex
K = -\sum_{\omega} p(\omega)\,\ln p(\omega)
```

I 2 × 2-eksemplet med åpen tilgang er K = 1,366 og e^K = 3,92: nesten fire like viktige veier. Nekter L2 å levere til kjede X, er det bare tre veier igjen, med sannsynlighetene 0,5, 0,1 og 0,4. Da er K = 0,943 og e^K = 2,57. K har falt, og kjeden er blitt mer konsentrert.

### 3.1 To dekomponeringer

*K er ett tall for hele kjeden. Denne delen viser at det kan deles opp, slik at appen kan vise hvor i kjeden konsentrasjonen sitter.*

**Gjensidig informasjon i ord.** I\_t måler hvor mye det å vite hvilken kunde på ledd t + 1 som kjøpte, forteller om hvilken leverandør på ledd t som solgte. Kan alle handle med alle, forteller kunden ingenting om leverandøren, og I\_t = 0. Er hver kunde låst til én leverandør, forteller kunden alt.

**Hva sier dette?** Satsen under sier at K kan regnes i to trinn. Først legger man sammen entropien på hvert ledd for seg. Så trekker man fra det bindingene mellom leddene tar bort. Konsentrasjon (lavere H\_t) og bindinger (høyere I\_t) senker begge K.

**Sats 1 (horisontalt og vertikalt).** K er summen av leddenes entropier minus den gjensidige informasjonen mellom naboledd, og den gjensidige informasjonen er aldri negativ.

```latex
K = \sum_{t=1}^{T} H_t \;-\; \sum_{t=1}^{T-1} I_t , \qquad I_t \ge 0
```

*Status: Lean (`mutual_info_nonneg`, også når lenker er stengt).* H\_t faller når andeler konsentreres. I\_t stiger når bindinger låser hvem som handler med hvem. Begge senker K.

*Eksempel.* I 2 × 2-eksemplet er H₁ = 0,673 og H₂ = 0,693. Med åpen tilgang er I₁ = 0 og K = 1,366. Nekter L2 å levere til X, er I₁ = 0,423 og K = 1,366 − 0,423 = 0,943. Andelene, og dermed H₁ og H₂, er de samme.

**Hva sier dette?** Den neste satsen pakker de to leddene i sats 1 sammen til ett tall per ledd, h\_t. Det tallet svarer på spørsmålet: hvor mye valg har kundene på neste ledd når de skal kjøpe fra dette leddet? Høy h\_t betyr mye valg. Lav h\_t betyr at kundene møter et konsentrert ledd. Det er dette tallet appen viser per ledd.

**Sats 2 (kundemøtt leddentropi).** Definer h\_t som entropien i leverandørvalget på ledd t slik kundene på ledd t+1 møter det, og h\_T som entropien på siste ledd slik forbrukerne møter det. Da er

```latex
h_t = H(i_t \mid i_{t+1}) = H_t - I_t , \qquad K = \sum_{t=1}^{T} h_t
```

*Status: Lean (`chain_rule` for to ledd og `chain_rule_T` for T ledd, også med nuller). Identiteten er kjederegelen for entropi (Cover og Thomas 2006).* Den bærer resten av artikkelen. K er ikke bare ett tall for kjeden, men en sum av ett tall per ledd. Hvert av dem måler hvor mange reelle leverandøralternativer kundene på neste ledd har.

*Eksempel.* Nekter L2 å levere til X, har kjede X bare L1 å kjøpe fra (entropi 0). Kjede Y kjøper 20 % fra L1 og 80 % fra L2 (entropi 0,500). Snittet er h₁ = 0,250, mot 0,673 med åpen tilgang. Kundene møter altså e^0,250 = 1,28 effektive leverandører, mot 1,96 før. Siste ledd har h₂ = H₂ = 0,693, og K = 0,250 + 0,693 = 0,943.

**Merknad (Ulanowicz' nettverksanalyse).** I\_t er den gjennomsnittlige gjensidige informasjonen (AMI) i Ulanowicz' nettverksanalyse, regnet på koblingen mellom to ledd. Det finnes også en sammenheng for hele kjeden. Les kjeden som ett strømnettverk med import inn på første ledd, strømmene mellom leddene og eksport ut av siste ledd, og samme volum V gjennom hvert ledd. Da er Ulanowicz' symmetriske overhead

```latex
\Phi = 2V\cdot K
```

> **Bevis.** Ulanowicz og Norden (1990, likn. 10–12) deler overheaden i import, interne strømmer og tap. I kjeden gir det V·H₁, V·Σ (h\_t + g\_t) og V·H\_T, der g\_t er entropien i kundevalget slik leverandørene på ledd t møter det (del 7.3). Kjederegelen lest oppover gir Σ h\_t + H\_T = K, og lest nedover H₁ + Σ g\_t = K. Summen er 2V·K. ∎

*Status: bevist i teksten; kontrollert numerisk. Vi har ikke funnet sammenhengen skrevet ut i litteraturen vi har gjennomgått, men den følger direkte av kjente identiteter.* Forskjellen er retningen: Ulanowicz summerer h\_t og g\_t, mens K-index holder dem fra hverandre. h\_t er knyttet til selgermakt (del 5.2) og g\_t til kjøpermakt (del 7.3).

### 3.2 Forholdet til HHI

*Tilsynene bruker HHI. Denne delen viser at K-index og HHI er i samme familie, og at et ledd som ser konsentrert ut målt med entropi, også gjør det målt med HHI.*

**HHI i ord.** HHI er summen av kvadrerte andeler. Det er sannsynligheten for at to tilfeldig valgte enheter kommer fra samme aktør. Høy HHI betyr derfor høy konsentrasjon: HHI er 1 ved monopol og 1/n med n like store aktører. 1/HHI er også et effektivt antall aktører. Dagligvareleddet har HHI = 0,333, altså 3,01 effektive aktører, mot 3,24 målt med entropi.

Entropi er brukt som konsentrasjonsmål siden Finkelstein og Friedberg (1967), Theil (1967) og Hart (1971). HHI og Shannon-entropi er to medlemmer av samme familie. HHI er e^(−H₂), der H₂ er Rényi-entropien av orden 2. Shannon er orden 1 (Rényi 1961; Hannah og Kay 1977). Ordenen sier hvor mye vekt de store aktørene får: jo høyere orden, jo mer vekt.

**Hva sier dette?** Satsen under sier at HHI aldri er lavere enn e^(−H). Det betyr at entropien alltid ser minst like mange effektive aktører som HHI. Et ledd som er konsentrert målt med entropi, er derfor også konsentrert målt med HHI.

**Sats 3 (ordning).** For alle andelsvektorer er HHI ≥ e^(−H), med likhet når andelene er like. *Status: Lean (`hhi_ge_exp_neg_entropy`).*

Følgen er at e^H aldri er mindre enn 1/HHI, HHI-ens tallekvivalent (Adelman 1969). Entropien ser altså *flere* effektive aktører enn HHI, fordi den gir randsonen mer vekt. Et duopol (50/50) har 2,00 effektive aktører i begge mål. En aktør med 72 % og ti à 2,8 % har 3,45 med entropi, men 1,90 med HHI.

**Hva sier dette?** Kan alle handle med alle, er leddene uavhengige. Da er K bare summen av entropiene på hvert ledd, og sannsynligheten for at to enheter gikk nøyaktig samme vei, er produktet av leddenes HHI.

**Sats 4 (åpen tilgang).** Er alle lenker åpne, er K summen av leddenes entropier, og sannsynligheten for at to tilfeldige enheter gikk samme vei er produktet av leddenes HHI. *Status: Lean (`entropy_prod`, `path_hhi_mul`).*

*Eksempel.* I 2 × 2-eksemplet med åpen tilgang er K = 0,673 + 0,693 = 1,366. Leddenes HHI er 0,52 og 0,50, så sannsynligheten for samme vei er 0,26. Det tilsvarer 1/0,26 = 3,85 effektive veier målt med HHI, mot e^K = 3,92 målt med entropi.

**Hvorfor Shannon og ikke orden 2 over veier.** Summen av p(ω)² over veier («sti-HHI») ser ut som den naturlige generaliseringen. Den har likevel to mangler:

- *Den har ingen dekomponering som i sats 1 og 2.* Grupperingsegenskapen bak kjederegelen bestemmer, sammen med symmetri og kontinuitet, Shannon-entropien opp til en konstant (Faddeev 1956). Bare Shannon-entropien deler seg altså pent i ledd. Jost (2007) viser det samme for mangfold: bare Shannon kan deles i uavhengige alfa- og betakomponenter når vektene er ulike, og det er nettopp situasjonen her.
- *Den er ikke monoton under lukking.* Stenges lenken mellom to små aktører (andeler på omtrent 21 % på hvert ledd: 21,2 og 21,4 %), tvinges begge til å handle med den store. Da faller sti-HHI fra 0,442 til 0,420, og K faller fra 1,036 til 0,977. Begge faller, men de to målene peker hver sin vei: høyere HHI betyr *mer* konsentrasjon, mens høyere K betyr *mindre*. Et fall i sti-HHI sier derfor at kjeden ble mindre konsentrert, mens et fall i K sier at den ble mer konsentrert. Regnet om til effektivt antall veier går 1/HHI *opp* fra 2,26 til 2,38, mens e^K går *ned* fra 2,82 til 2,66. Sti-HHI sier altså at kjeden fikk flere effektive veier, selv om en vei ble stengt. K gir riktig retning, og K er monoton under lukking uten unntak (del 7). Cournot-indeksen til Gans (2007, proposisjon 2) inneholder et slikt sti-HHI-ledd, og den har samme mangel.

Derfor er Shannon bærebjelken, og HHI kommer inn gjennom sats 3 og markup-grensene.

Sti-HHI er likevel aldri høyere enn HHI på noe enkelt ledd. Målt med HHI er kjeden altså aldri mer konsentrert enn sitt minst konsentrerte ledd. *Status: Lean (`path_sq_le_marginal_sq`).*

## 4. Markup på ett ledd

*Denne delen kobler entropi til markup, altså prisen over kostnad. Resultatet er en nedre grense: markup er minst så høy. Grensen holder i flere vanlige modeller for konkurranse, så brukeren slipper å vite nøyaktig hvordan aktørene konkurrerer.*

**Markup og Lerner-indeks.** Markup er pris minus marginalkostnad, P − c. Lerner-indeksen er markup som andel av prisen, (P − c)/P. Den er 0 under fullkommen konkurranse og høyere jo mer markedsmakt aktørene har.

Entropien bestemmer ikke markup alene. Andelsvektorene (0,50; 0,25; 0,25) og (0,41; 0,41; 0,18) har samme entropi, men ulik HHI og ulik markup i alle modellene under. Det entropien gir, er en *nedre grense* som holder på tvers av konkurranseformer.

### 4.1 Markup-funksjonen i tre modeller

Konkurranseformen er antakelsen om hvordan aktørene konkurrerer. Artikkelen bruker tre standardmodeller:

- *Cournot*: aktørene velger hvor mye de produserer av en lik vare, og prisen blir den som får markedet til å gå opp. ε er etterspørselens priselastisitet.
- *Bertrand med logit-etterspørsel*: aktørene setter priser på varer som er litt forskjellige. Hver kunde velger varen som gir høyest nytte, der nytten har et tilfeldig, personlig tillegg. α er prisfølsomheten: hvor raskt kundene går til en konkurrent når prisen stiger.
- *Bertrand med CES-etterspørsel*: som over, men kundene reagerer på relative priser. σ er substitusjonselastisiteten: hvor lett kundene bytter mellom varene.

I hver modell er en aktørs markup en funksjon m av dens egen markedsandel s.

| Konkurranseform | Markup m(s) | Andelsvektet snitt |
| --- | --- | --- |
| Cournot, homogen vare, elastisitet ε | Lerner = s/ε | HHI/ε, eksakt |
| Bertrand med logit-etterspørsel, prisfølsomhet α | p − c = 1/(α(1 − s)) | minst 1/(α(1 − HHI)) |
| Bertrand med CES, substitusjonselastisitet σ | Lerner = 1/(σ − (σ − 1)s) | minst 1/(σ − (σ − 1)·HHI) |

*Status: Lean. Cournot-raden er `cournot_lerner` og `cournot_hhi`, logit-raden `logit_foc_common_markup` og CES-raden `ces_foc_common_lerner`. For logit og CES er det også maskinbevist at førsteordensbetingelsen gir beste respons når rivalenes priser holdes faste (`logit_best_response`, `ces_best_response`). For Cournot med konstant elastisitet er det også maskinbevist (`eq_best_response`, tillegg B.1). Cournot-resultatet er Cowling og Waterson (1976). Logit- og CES-formlene er standard (Anderson, de Palma og Thisse 1992).* Alle tre funksjonene er stigende og konvekse i s.

At markup har denne formen, er en antakelse om konkurranseformen. Dhyne, Kikkawa og Magerman (2022) finner på belgiske data at markup stiger med leverandørens andel av kundens innkjøp. Om den stiger stadig raskere (konveksitet), tester de ikke direkte. De finner også at markup avhenger av andelene på eget ledd, ikke av andelene lenger ned i kjeden (tabell D.13 i nettvedlegget). Det støtter å måle ledd for ledd.

*Stigende og konveks* betyr at markup øker med andelen, og at den øker stadig raskere jo større andelen er.

### 4.2 Den konkurranseform-robuste satsen

**Hva sier dette?** Hvis store aktører tar mer enn proporsjonalt høyere markup, som i alle tre modellene, er snittmarkup på leddet minst den markupen en aktør med andel HHI ville tatt. Og fordi HHI ≥ e^(−H), er den også minst den markupen en aktør med andel e^(−H) ville tatt. Grensen trenger bare formen på m, ikke resten av modellen.

*Eksempel.* Dagligvareleddet under Cournot med ε = 2: eksakt snitt-Lerner er HHI/ε = 0,333/2 = 0,166. Entropigrensen er e^(−H)/ε = 0,308/2 = 0,154. Grensen ligger litt under det eksakte tallet, som den skal.

**Sats 5.** La aktørens markup være m(s), der m er stigende og konveks på \[0, 1\]. Da er andelsvektet snittmarkup M begrenset nedenfra slik:

```latex
M = \sum_i s_i\, m(s_i) \;\ge\; m(\mathrm{HHI}) \;\ge\; m\!\left(e^{-H}\right)
```

*Status: Lean (`markup_ge_of_convex`, `markup_ge_entropy_bound`).* Første ulikhet er Jensens ulikhet: for en konveks funksjon er snittet av funksjonsverdiene minst funksjonen av snittet. Andre ulikhet følger av sats 3 og at m er stigende. Begge er likheter når andelene er like.

**Hva sier dette?** Slår to aktører seg sammen, og andelene ellers står stille, stiger snittmarkup og entropien faller. Begge sier at leddet er blitt mer konsentrert.

**Sats 6 (fusjon).** Er m stigende, hever en sammenslåing av to andeler det andelsvektede markupet ved gitte andeler, og den senker entropien. *Status: Lean (`merger_raises_markup`, `merger_lowers_entropy`).*

### 4.3 Hva satsene ikke sier

- **De er grenser, ikke likheter.** For den dominerende aktøren med randsone er logit-snittet 2,86/α, HHI-grensen 2,11/α og entropigrensen 1,41/α. Jo skjevere andeler, jo lenger under faktisk markup ligger entropigrensen.
- **Atferden bestemmer nivået.** Homogen Bertrand (m = 0) og fullt samarbeid (m = 1/ε uansett andel) er grensetilfeller der satsene holder, men der konsentrasjon ikke betyr noe. Appen må derfor oppgi hvilken atferd tallene forutsetter. Atferden kan sjelden leses ut av andeler alene (Bresnahan 1989).
- **Andelene er endogene.** Etter en fusjon hever partene prisene og taper andeler. Sats 6 gjelder ved gitte andeler. For likevektseffekten viser Nocke og Schutz (2025) at markedsmakteffekten av en fusjon i logit, altså velferdseffekten uten fusjonsspesifikke synergier, til ledende orden er den naive HHI-endringen: −α·ΔCS ≈ ΔHHI, med andeler av total etterspørsel. I CES er proporsjonalitetsfaktoren (σ − 1)/σ, ikke 1. For logit gir tillegg B.2 eksakte grenser: tapet er minst ΔHHI/(1 + 2(S\_a + S\_b)). Tilnærmingen er god bare når *alle* andelene er små, også rivalenes. Simulering med denne artikkelens modell gir forholdet 0,99 mellom tilnærmingen og det eksakte tapet for to aktører à 1 % og 0,85 for to à 10 %. Med fire rivaler à 20 % er forholdet 0,78, selv om partene bare har 5 % hver. Tilnærmingen undervurderer altså tapet, mer jo større fusjonen er og jo større rivalene er. Bortsett fra små fusjoner i spredte markeder skal likevekten simuleres (tillegg B).

## 5. Markup gjennom kjeden

*Denne delen går fra ett ledd til hele kjeden. Hovedpoenget: vertikale bindinger øker markup-grensen selv når ingen andel endres, og ett samletall for kjeden kan skjule en flaskehals. Appen viser derfor alltid tallet per ledd.*

### 5.1 Dobbel marginalisering

**Hva sier dette?** Når hvert ledd legger på sin egen margin, legges marginene oppå hverandre, og sluttprisen blir høyere enn om kjeden var ett selskap. Hvert ledd med få aktører kutter kvantumet litt til. Fordi effektene ganges sammen, blir logaritmen av prisen en *sum* over leddene. Det er det som gjør det meningsfullt å dele K opp ledd for ledd.

Når hvert ledd tar sin margin, hoper marginene seg opp (Spengler 1950). Med lineær etterspørsel P = a − bQ, n\_t like aktører på ledd t og Cournot på hvert ledd (Greenhut og Ohta 1979) er kvantumet

```latex
Q = \frac{a-c}{b}\;\prod_{t=1}^{T}\frac{n_t}{n_t+1}
```

*Status: Lean for T ledd (`successive_cournot_T`).* Hvert ledd skalerer kvantumet ned med n/(n+1). En integrert kjede med n aktører har bare én slik faktor (`integrated_cournot`), og hvert ekstra ledd senker kvantumet strengt (`chain_factor_succ_lt`, `chain_factor_lt_integrated`).

*Eksempel.* To ledd med 3 og 4 aktører gir faktoren 3/4 · 4/5 = 0,60. Én integrert kjede med 4 aktører gir 4/5 = 0,80. Lavere faktor betyr lavere kvantum og høyere pris.

Den generelle formen trenger ingen etterspørselsmodell. Tell leddene fra forbrukeren. Ledd t selger til prisen p\_t og kjøper innsatsen til p\_(t+1), så p\_0 = P er sluttprisen og p\_T = c er kostnaden på øverste ledd. Tar ledd t Lerner-indeksen L\_t < 1, er p\_(t+1) = p\_t·(1 − L\_t). Da blir prisforholdet et produkt, og logaritmen minst summen av Lerner-indeksene:

```latex
\frac{P}{c} = \prod_{t}\frac{1}{1-L_t}, \qquad \ln\frac{P}{c} \;\ge\; \sum_{t} L_t
```

*Status: Lean (`price_chain_lerner`).* Kjedens markup er altså *additiv over ledd* i log, uansett hvordan leddene konkurrerer. Det er dette som gjør en leddvis oppdeling av K meningsfull.

Med konstant etterspørselselastisitet ε og n\_t like store aktører på ledd t er L\_t = HHI\_t/ε, med HHI\_t = 1/n\_t. Det krever HHI\_t/ε < 1. Da er

```latex
\frac{P}{c} = \prod_{t=1}^{T}\frac{1}{1-\mathrm{HHI}_t/\varepsilon}, \qquad \ln\frac{P}{c} \;\ge\; \sum_{t=1}^{T}\frac{\mathrm{HHI}_t}{\varepsilon}
```

*Status: Lean for T symmetriske ledd (`isoelastic_chain_T`).* Produktformelen er eksakt bare når aktørene på hvert ledd er like store. Med ulike andeler gjelder den generelle formen over.

### 5.2 Fra kundemøtt entropi til markup

**Antakelse.** Leverandørene på ledd t konkurrerer om hver kunde på ledd t+1 for seg, med andeler lik kundens leverandørportefølje i den strukturelle koblingen. Prisene er lineære: hver enhet selges til samme pris, uten fastbeløp. Antakelsen om kundevis konkurranse er modellen i Dhyne, Kikkawa og Magerman (2022), som også gir empirisk støtte for den. Sats 7 er derfor en entropigrense på et kjent mål, ikke en ny markup-modell.

**Kundemøtt HHI.** Hver kunde har sin egen HHI, regnet fra hvor mye den kjøper fra hver leverandør. Kundemøtt HHI er snittet av dem, vektet med kundenes volum.

**Hva sier dette?** Under Cournot er snitt-Lerner på et ledd lik kundemøtt HHI delt på elastisiteten. Den er minst e^(−h\_t)/ε. Det viktige er siste ledd i formelen: e^(−h\_t) = e^(−H\_t)·e^(I\_t). Bindinger endrer ikke andelene (H\_t), men øker I\_t, og da ganges grensen med e^(I\_t). Sterkere bindinger gir altså høyere markup-gulv.

*Eksempel.* I 2 × 2-eksemplet med åpen tilgang møter begge kjedene samme portefølje (60/40), så kundemøtt HHI er 0,52. Nekter L2 å levere til X, har X HHI 1 og Y HHI 0,68, og kundemøtt HHI er 0,84. Med ε = 2 stiger snitt-Lerner på leverandørleddet fra 0,26 til 0,42. Entropigrensen stiger fra e^(−0,673)/2 = 0,255 til e^(−0,250)/2 = 0,389, en faktor e^(0,423) = 1,53.

**Sats 7 (leddgrensen).** Under Cournot med elastisitet ε\_t er gjennomsnittlig Lerner-indeks på ledd t

```latex
\bar L_t \;=\; \frac{\mathrm{HHI}^{\text{kunde}}_t}{\varepsilon_t} \;\ge\; \frac{e^{-h_t}}{\varepsilon_t} \;=\; \frac{e^{-H_t}\,e^{I_t}}{\varepsilon_t}
```

der HHI-kunde er det kundevektede snittet av HHI i hver kundes leverandørportefølje. *Status: Lean (`cond_concentration_bound` med `hhi_ge_exp_neg_entropy`).*

Siste likhet er poenget. Vertikale bindinger endrer ikke H\_t, men de øker I\_t, og grensen skaleres med e^I. En binding med I = ln 2 dobler den.

For en generell markup-funksjon m\_t som er stigende og konveks, er grensen m\_t(e^(−h\_t)). *Status: følger av sats 5 og sats 7; ikke maskinbevist som én sats.*

**Merknad (salgsvekting).** Kundemøtt HHI kan også leses fra leverandørens side. Den er det salgsvektede snittet av leverandørenes andeler av kundenes innkjøp. Dhyne, Kikkawa og Magerman (2022) bruker samme andeler, men vektet med kundenes innkjøp. De to snittene er like bare når I\_t = 0. Med bindinger er det salgsvektede større. Det er den riktige vekten for snitt-Lerner, fordi leddets Lerner-indeks er et salgsvektet snitt av Lerner-indeksene per lenke.

**Merknad (nøstet CES).** Under Cournot med nøstet CES-etterspørsel, der σ er substitusjonen mellom leverandører og ρ mellom produktgrupper, er snitt-Lerner på leddet eksakt 1/σ + (1/ρ − 1/σ)·HHI-kunde (Dhyne, Kikkawa og Magerman 2022, vedlegg E.2.1; formen er Atkeson og Burstein 2008). Sats 7 er grensetilfellet σ → ∞, og entropigrensen gjelder for hele familien når 1/ρ > 1/σ.

**Hva sier dette?** Legger man sammen leddgrensene for alle ledd, får man en grense som bare avhenger av K. Det er et gulv for hele kjeden. Gulvet er skarpt bare når alle ledd er like konsentrerte.

**Sats 8 (K-markup-grensen).** Med felles elastisitet ε er summen av leddenes Lerner-indekser begrenset av K alene:

```latex
\sum_{t=1}^{T}\bar L_t \;\ge\; \frac{1}{\varepsilon}\sum_{t=1}^{T} e^{-h_t} \;\ge\; \frac{T}{\varepsilon}\,e^{-K/T}
```

*Status: Lean (`chain_amgm`).* Likhet krever at alle ledd er like konsentrerte. Siste ulikhet er ulikheten mellom aritmetisk og geometrisk snitt. Som sats 7 forutsetter satsen lineære priser. Med effektive kontrakter, for eksempel todelte tariffer, påvirker konsentrasjon oppstrøms ikke sluttprisen (Gans 2007; del 6.5).

*Eksempel.* I 2 × 2-eksemplet med L2s leveringsnekt og ε = 2 er h₁ = 0,250 og h₂ = 0,693. Eksakt sum Lerner er (0,84 + 0,50)/2 = 0,67. Leddgrensene gir (0,779 + 0,500)/2 = 0,639. K-grensen gir (2/2)·e^(−0,943/2) = 0,624.

### 5.3 Flaskehalsen

**Hva sier dette?** To kjeder kan ha samme K, men den ene kan ha et ledd med nesten bare én aktør. Det leddet tar høy margin, og K-grensen i sats 8 ser det ikke. Tabellen viser det med ε = 2:

| Aktører per ledd | K (nats) | Σ HHI\_t/ε (eksakt sum Lerner) | K-grensen (gulv fra sats 8) |
| --- | --- | --- | --- |
| (3, 4) | 2,485 | 0,292 | 0,289 |
| (2, 6) | 2,485 | 0,333 | 0,289 |
| (12, 1) | 2,485 | 0,542 | 0,289 |
| (4, 4, 4) | 4,159 | 0,375 | 0,375 |
| (2, 8, 4) | 4,159 | 0,438 | 0,375 |

Grensen i sats 8 er løs når leddene er ulike: den ligger da godt under den eksakte summen. Samme K kan skjule en flaskehals. Appen skal derfor alltid vise h\_t per ledd, og bruke K som samletall. Leddgrensen i sats 7 er den skarpe; kjedegrensen i sats 8 er gulvet under.

## 6. Fusjoner, integrasjon og eksklusivitet

*Denne delen bruker resultatene på de sakene et tilsyn møter: horisontale fusjoner, vertikale oppkjøp, eksklusivavtaler og leveringsnekt. Den viser hva K-index fanger som HHI ikke ser, og hvor K-index ikke avgjør saken alene.*

Eksemplene bruker treleddskjeden i del 10: råvare (50/30/20 %), distribusjon (40/30/20/10 %) og detaljist (40/35/25 %), med ε = 2.

### 6.1 Horisontal fusjon

*En horisontal fusjon er en sammenslåing av to aktører på samme ledd.*

Slås to aktører med andeler a og b sammen, øker leddets HHI med 2ab (`merger_hhi`), markup stiger og entropien faller (sats 6). Fusjonerer distributør 3 og 4 (20 % og 10 %), øker HHI med 0,040, altså 400 punkter, og h₂ faller med 0,191 nats. Begge sier at leddet blir mer konsentrert: det effektive antallet distributører går fra 3,33 til 2,94 målt med 1/HHI, og fra 3,60 til 2,97 målt med e^h.

**Hvorfor ΔHHI og ikke ΔK.** De to målene reagerer ulikt på små fusjoner. Entropifallet er av første orden i andelene: det er proporsjonalt med andelene. HHI-økningen og velferdseffekten er av andre orden: de er proporsjonale med produktet av andelene. For to aktører à 1 % er fallet i entropi derfor 76 ganger så stort som det eksakte velferdstapet, begge målt i nats.

**Horisontale fusjoner vurderes derfor med ΔHHI på leddet, ikke med ΔK.** Kronetall og prisvirkning regnes med fusjonssimulering (tillegg B).

### 6.2 Vertikal integrasjon uten lukking

*En vertikal integrasjon er at en aktør kjøper en aktør på et annet ledd i samme kjede.*

Kjøper en råvareaktør en distributør, og begge fortsetter å handle med alle, er tilgangsmatrisen uendret. Da er den strukturelle koblingen, K og alle h\_t uendret. K-index straffer ikke integrasjonen.

Markup *faller*, fordi internleveransen ikke lenger bærer margin. Integreres to hele ledd med (3, 4) aktører til ett med 4, faller prismarginen (P − c)/(a − c) fra 0,40 til 0,20 i den lineære modellen. Appen bør vise dette som en egen kreditt: andelen av volumet som går internt, ganger marginen på leddet.

Når bare én aktør integrerer, er nettoeffekten tvetydig (Salinger 1988). Det er et resultat fra litteraturen som K-index ikke opphever.

Konklusjonen om at markup faller, gjelder modellen med lineære priser. I Gans' (2007) forhandlingsmodell øker integrasjon av en netto leverandør hans vertikale HHI, også uten lukking. Moresi og Salop (2021) finner prispress nedstrøms fra en vertikal fusjon også uten lukking, og Kadner-Graziano (2025) viser at vertikale fusjoner kan heve prisene uten lukking. K-index ser ikke slike virkninger. Det er en kjent type II-risiko (del 8.3).

### 6.3 Eksklusivavtaler og leveringsnekt

Bindinger setter nuller i tilgangsmatrisen. Andelene står stille, så leddvis HHI ser ingenting. K-index ser dem gjennom I₁ og h₁. Gans' VHHI ser bindingen bare når den er eierskap, ikke når den er en kontrakt. Finkelstein og Friedberg (1967) lot et entropimål falle ved vertikal binding etter en vedtatt regel. I K-index følger fallet av modellen, fordi h\_t = H\_t − I\_t. I tabellen stiger I₁, e^(−h₁) og kundemøtt HHI når bindingene strammer til, mens h₁, K og e^K faller. Alle seks sier det samme: mer konsentrasjon.

| Scenario | I₁ | h₁ | e^(−h₁) | HHI-kunde, ledd 1 | K | e^K |
| --- | --- | --- | --- | --- | --- | --- |
| Åpen tilgang | 0 | 1,030 | 0,357 | 0,380 | 3,390 | 29,7 |
| A: distributør 1 kjøper bare fra råvareaktør 1 | 0,423 | 0,607 | 0,545 | 0,633 | 2,967 | 19,4 |
| B: råvareaktør 1 nekter å levere til distributør 3 og 4 | 0,274 | 0,755 | 0,470 | 0,543 | 3,116 | 22,5 |

**Slik leser du tabellen.**

- *Scenario A.* Kjeden mister en tredel av de effektive veiene (fra 29,7 til 19,4). Kundemøtt HHI på råvareleddet stiger fra 0,38 til 0,63.
- *Scenario B.* Distributør 3 og 4 møter bare to leverandører (kundemøtt HHI stiger fra 0,38 til 0,52). Innkjøpskostnaden deres presses opp. Det er «raising rivals' costs» (Ordover, Saloner og Salop 1990), altså å øke rivalenes kostnader, uttrykt i K-index.

Lukkingsteorien er oppsummert i Hart og Tirole (1990) og Rey og Tirole (2007).

### 6.4 Vertikalt oppkjøp med lukking

*Her trekker to effekter mot hverandre: marginen faller fordi noe går internt, mens rivalene mister tilgang. Appen må vise begge.*

Ta scenario A som et oppkjøp der råvareaktør 1 kjøper distributør 1, og distributøren deretter bare kjøper internt.

| Effekt | Før | Etter |
| --- | --- | --- |
| Snittmargin på råvareleddet (Lerner, Cournot) | 0,190 | 0,117 |
| Rivalenes kundemøtte HHI (distributør 2–4) | 0,380 | 0,389 |
| Volum på lenker som stenges | 20 % | 0 |

Marginen på leddet *faller*, fordi 40 % av volumet nå går internt uten margin, og rivalene knapt møter høyere konsentrasjon. Samtidig mister råvareaktør 2 og 3 tilgang til 40 % av markedet. Tilgangstapet er (1/α)·ln(1 − 0,20) = −0,223/α til faste priser (del 7). Minustegnet viser at konsumentoverskuddet faller.

K-index avgjør altså ikke saken alene. Den viser de to vektskålene med tall fra samme datagrunnlag. Selve avveiningen hører hjemme i saksverktøy som vGUPPI (Moresi og Salop 2013), dHHI (Moresi og Salop 2021) og forhandlingsbasert simulering (Sheu og Taragin 2021). Moresi og Salop (2013) argumenterer for at slike insentivmål er mer informative enn strukturmål som HHI. K-index krever ikke marginer, diversjonsrater eller markedsavgrensning ut over leddene, og den kan måle lukking som allerede har skjedd. Den erstatter ikke insentivmålene i en fusjonssak.

### 6.5 Oppstrøms konsolidering: motmakt og trusselen om lukking

*Denne delen viser hva som skjer når mange små leverandører slår seg sammen mot få store kjøpere: hvem som får makt, og hvem som kan true med å stenge andre ute.*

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

**Hva K tilfører.** Under åpen tilgang faller K like mye som entropien på leddet, her 1,96 nats. K gir altså ikke noe nytt om selve fusjonen.

Det K og h\_t fanger bedre enn ΔHHI, er *gradvis* konsolidering. Kjøper én aktør 49 bakerier etter tur, øker hvert kjøp HHI med mellom 2 og 98 punkter. Ingen enkeltsteg passerer en grense på 100, men summen er 2 450. Appen bør derfor vise nivå og utvikling over tid, ikke bare siste endring.

**Motmakt.** Hver lenke har to sider (del 7.3). Før sammenslåingen ligger makten hos kjedene: kjøper-HHI 0,333 mot selger-HHI 0,010. Høyere HHI på en side betyr mer makt på den siden. Etterpå er lenken nær balansert. Appen viser begge tallene, slik at man ser om en sammenslåing skaper ny makt eller utjevner en skjevhet (Galbraith 1952).

Om utjevningen kommer forbrukerne til gode, avgjør ikke K-index. Svaret avhenger av modellen:

- *Lineære priser og Cournot på hvert ledd*, som i del 5: det kommer én margin til, og butikkprisen stiger.
- *Forhandlede lineære innkjøpspriser*: strukturen på begge sider påvirker innkjøpsprisene og dermed butikkprisen (Horn og Wolinsky 1988). Økt konsentrasjon blant kjedene senker butikkprisen bare når kjedene er svært nære substitutter (Dobson og Waterson 1997).
- *Effektive kontrakter, for eksempel todelte tariffer* (fastbeløp pluss pris per enhet): sammenslåingen flytter overskudd fra kjedene til bakeriene uten at butikkprisen endres.

*Status: de to første resultatene er fra litteraturen. Det siste er en standardegenskap ved effektive kontrakter i enkle modeller, ikke et resultat i de to artiklene.*

**Trusselen om lukking.** Konsentrasjon øker også evnen til å stenge andre ute. To enkle mål følger av modellen:

- **Største mulige tilgangstap.** En aktør med andel s kan høyst stenge lenker med masse s. Tilgangstapet er da høyst (1/α)·ln(1/(1 − s)), etter sats 10. Her er tapet skrevet som et positivt tall. For et bakeri med 1 % er det 0,010/α. For det sammenslåtte er det 0,693/α.
- **Uunnværlighet.** Leverandør i og kunde j er gjensidig låst når s\_i + c\_j > 1, der c\_j er kundens andel av sitt ledd. Da dekker de øvrige leverandørene ikke kundens volum, og de øvrige kundene tar ikke unna leverandørens. Det sammenslåtte bakeriet og største kjede har 0,50 + 0,435 = 0,935, like under grensen.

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

Ingen andel er endret, og halvparten av veiene er borte. Skaden ligger ikke der en selgermaktsanalyse leter: de andre kjedene har fortsatt 56 bakerier å velge mellom. Den ligger på *kjøpersiden*. De bundne bakeriene har én kunde, og kjøper-HHI bakeriene møter er doblet, fra 0,333 til 0,690.

**Hvorfor kravet er troverdig.** Avhengigheten er skjev i utgangspunktet. For et bakeri med 1 % er største kjede 43,5 % av markedet. For kjeden er bakeriet 1 % av tilførselen. Det er denne skjevheten som gjør kravet troverdig. Mange små leverandører kan dessuten godta eksklusivitet enkeltvis selv om de samlet taper på det.

*Status: analogi til litteraturen. Rasmusen, Ramseyer og Wiley (1991) og Segal og Whinston (2000) viser mekanismen for mange små kjøpere som binder seg til én selger; her er rollene speilvendt. Skjevheten som grunn til troverdighet er ikke et resultat i de to artiklene.*

Appen bør derfor vise avhengigheten på hver lenke i begge retninger, s\_i og c\_j, sammen med selger- og kjøper-HHI. Sammenslåingen av bakerier lenger opp endrer nettopp dette forholdet, fra 1 : 43,5 til 50 : 43,5.

### 6.6 Lukkingspotensial: trusselen uttrykt i K

*Trusselen kan måles i samme enhet som K-index. Spørsmålet er hvor mye K en enkelt aktør* kan *senke ved å stenge egne lenker.*

**Binær entropi.** Λ(s) er entropien i et ja/nei-spørsmål der «ja» har sannsynlighet s: «gikk enheten gjennom denne aktøren?». Den er 0 når s = 0 eller s = 1, og størst, ln 2 = 0,693, når s = 50 %.

**Hva sier dette?** En aktør som stenger egne lenker, kan i verste fall dele kjeden i to: sin egen silo og resten. Mer enn det kan den ikke gjøre alene mot ett naboledd. Da er fallet i K høyst Λ(s). I satsen er ΔK endringen etter minus før, så −ΔK er størrelsen på fallet.

*Eksempel.* I 2 × 2-eksemplet stenger L2 (40 %) lenken til X. K faller med 0,423. Lukkingspotensialet er Λ(0,4) = 0,673, så L2 har tatt ut 63 % av sitt potensial.

**Sats 16 (lukkingspotensial).** La en aktør ha andel s på sitt ledd. Uansett hvilke av sine egne lenker mot ett naboledd den stenger, faller K med høyst den binære entropien av andelen:

```latex
-\Delta K \;\le\; \Lambda(s) \;=\; -s\ln s - (1-s)\ln(1-s)
```

med likhet nøyaktig når motparter med samlet andel s er bundet helt til aktøren, slik at kjeden deles i aktørens silo og resten.

> **Bevis.** Stenges bare lenker i aktørens egen rad, har alle andre aktører på leddet samme fordeling over motparter i den strukturelle koblingen. Motparten avhenger da av leddet bare gjennom spørsmålet «er det denne aktøren eller ikke», en variabel med entropi Λ(s). Den gjensidige informasjonen kan ikke overstige den.

*Status: Lean. closure\_potential dekker koblinger der de andre aktørene har felles fordeling over motparter, og closure\_potential\_maxent dekker enhver kobling med størst entropi (tillegg A). Etterprøvd numerisk på 1 560 tilfeldige tilfeller.*

| Aktør | Andel | Lukkingspotensial Λ (nats; største mulige fall i K) | Høyeste andel veier som kan fjernes, ett naboledd |
| --- | --- | --- | --- |
| Ett lite bakeri | 1 % | 0,056 | 5 % |
| Bunnpris | 3,3 % | 0,145 | 13 % |
| Rema | 23,9 % | 0,550 | 42 % |
| Coop | 29,2 % | 0,604 | 45 % |
| NorgesGruppen | 43,5 % | 0,685 | 50 % |
| Sammenslått bakeri | 50 % | 0,693 | 50 % |

Siste kolonne er 1 − e^(−Λ): hvor stor del av de effektive veiene som forsvinner når K faller med Λ.

Tre egenskaper gjør målet nyttig:

- **Det er symmetrisk.** Samme formel gjelder kjøper og selger. Eksklusivitetskravet fra største kjede i 6.5 utnytter hele potensialet: I = 0,685.
- **Det er størst ved 50 %.** Mot ett naboledd kan en aktør aldri mer enn halvere antall effektive veier alene. En aktør midt i kjeden kan stenge i begge retninger og har da inntil det dobbelte potensialet.
- **Det gir en utnyttelsesgrad.** Forholdet mellom aktørens faktiske bidrag til I og potensialet Λ(s) sier hvor mye av trusselen som er realisert. Det kan følges over tid.

Sammenslåingen av bakerier flytter potensialet på leverandørsiden fra 0,056 til 0,693, altså til samme nivå som kjedenes. Det er motmakten fra 6.5 uttrykt i K.

**Merknad (dHHI).** I det symmetriske tilfellet er Moresi og Salops dHHI proporsjonal med s(1 − s). Det er et mål av orden 2 på den samme ja/nei-oppdelingen («gikk enheten gjennom siloen eller ikke»), nemlig én minus HHI for oppdelingen, delt på to. Λ(s) er Shannon-målet, av orden 1, på samme oppdeling. Andelen s er likevel ikke den samme. I dHHI er det nedstrømspartnerens andel, i Λ den lukkende aktørens. Målene rangerer saker likt bare når siloen er symmetrisk.

## 7. Tilgangskanalen

*Markup er én kanal. Den andre er verdien av å* ha *veiene: flere reelle alternativer gir bedre treff og lavere forventet kostnad, også når marginene er uendret. Denne delen gjør den verdien om til kroner, og viser hvor mye en lukking koster.*

### 7.1 Logit over veier

**Modellen i ord.** Hver vei ω har en gjennomsnittlig nettonytte δ\_ω for kjøperen. I tillegg har hver kjøper et tilfeldig, personlig tillegg for hver vei. Kjøperen velger veien med høyest samlet nytte. Når det tilfeldige tillegget følger en bestemt fordeling (Gumbel), blir valgsannsynlighetene en *logit*-formel, og den forventede nytten av å kunne velge blir log-summen under. α er prisfølsomheten, og 1/α gjør nytte om til kroner.

**Hva sier dette?** Konsumentoverskuddet deles eksakt i to: den gjennomsnittlige nytten av veiene som faktisk brukes, pluss K/α. K/α er verdien av å ha mange veier å velge mellom. Entropien er altså ikke bare en indikator for velferd, men en del av den.

*Eksempel.* Har fire veier samme δ, velges hver med sannsynlighet 1/4. Da er K = ln 4 = 1,386, og verdien av valgmuligheten er 1,386/α kroner per kjøp.

La nettonytten av vei ω være δ\_ω pluss et Gumbel-sjokk med skala 1/α. Konsumentoverskuddet er log-summen.

**Sats 9 (eksakt dekomponering).**

```latex
CS = \frac{1}{\alpha}\ln\sum_{\omega} e^{\alpha\delta_\omega} \;=\; \mathbb{E}_p[\delta] + \frac{K}{\alpha}
```

*Status: Lean (`logsum_decomposition`). Log-sum-formelen for konsumentoverskudd er Small og Rosen (1981).* Entropien er her en komponent av velferden, ikke en indikator for den. Samme struktur gjelder i CES med α erstattet av σ − 1.

**Hva sier dette?** Stenges veier som bar en andel q av kjøpene, og prisene ikke endres, endres konsumentoverskuddet med (1/α)·ln(1 − q) per kjøp. Tallet er negativt: kjøperne taper (1/α)·ln(1/(1 − q)). Tapet er null når q = 0 og vokser raskt når q nærmer seg 1.

*Eksempel.* I 2 × 2-eksemplet med åpen tilgang bærer lenken fra L2 til X q = 0,4 · 0,5 = 0,20 av volumet. Stenges den, er endringen til faste priser (1/α)·ln 0,8 = −0,223/α per kjøp, altså et tap på 0,223/α.

**Sats 10 (lukking).** Stenges veier som bærer sannsynlighetsmasse q, er endringen til faste priser

```latex
\Delta CS = \frac{1}{\alpha}\ln(1-q)
```

*Status: Lean (`closure_formula`, `closure_CS`).* Her er q målt mot total etterspørsel, inkludert utenforalternativet.

Når prisene tilpasser seg, avhenger svaret av hva som stenges. Stenges hele aktører ute, er tapet minst så stort (sats 17). Stenges bare en del av en aktørs sortiment, kan det bli mindre (sats 18).

**Hva sier dette?** Når en hel aktør forsvinner, mister kjøperne ikke bare veiene den aktøren hadde. De gjenværende aktørene møter også mindre konkurranse og hever prisene. Tapet blir derfor minst like stort som til faste priser. Fastpristallet er en nedre grense for tapet. I satsen står det som ΔCS ≤ (1/α)·ln(1 − q). Begge sider er negative, så ulikheten sier at ΔCS ligger minst like langt under null.

**Sats 17 (lukking med prisrespons).** Anta Bertrand-konkurranse med logit-etterspørsel, et utenforalternativ og konstante marginalkostnader. Hver aktør kan eie flere produkter (veier). Fjernes hele sortimentet til én eller flere aktører, og hadde de valgmassen q før endringen, er endringen i konsumentoverskudd i den nye likevekten

```latex
\Delta CS \;\le\; \frac{1}{\alpha}\ln(1-q)
```

med streng ulikhet når q > 0 (minst én fjernet aktør har produkter) og minst én gjenværende aktør har produkter. Det samme gjelder CES-Bertrand, med α erstattet av σ − 1 og ΔCS av endringen i ln nytte.

*Status: Lean. For logit: `closure_price_response_logit` (ulikheten), `closure_price_response_logit_strict` og `closure_CS_logit` (den strenge ulikheten), og `closure_price_level` (samme påstand regnet fra prisene). For CES: `closure_price_response_ces` for aggregatet, og `closure_welfare_ces` og `closure_cv_ces` for endringen i ln nytte og i kroner. At aggregatligningen følger av prisene, er `ces_price_level_aggregate` (del 7.5). Steg 1–3 i del 7.5 er også Lean. At førsteordensbetingelsene gir beste respons, er kjent fra litteraturen (Caplin og Nalebuff 1991; Nocke og Schutz 2018) og maskinbevist med rivalenes priser faste (`logit_best_response`, `ces_best_response`). Etterprøvd numerisk på 400 tilfeldige tilfeller, både logit og CES (`fusjonssimulering.py`, del 3).*

**Hva sier dette?** Fjernes bare en del av en aktørs sortiment, går to effekter mot hverandre. Rivalene hever prisene, som øker tapet. Men aktøren selv kan senke prisene på det den har igjen, for å holde på kundene, som minsker tapet. For små aktører dominerer den første effekten, for store kan den andre gjøre det. Da finnes ingen ensidig grense, og appen må regne tapet med fusjonssimuleringen.

**Sats 18 (delvis lukking).** I samme modell: fjernes en andel τ ∈ (0, 1] av aktør f sitt sortiment (målt i type, T\_f → (1 − τ)·T\_f, se del 7.5), faller konsumentoverskuddet strengt. Ved τ = 0 er

```latex
\alpha\,\frac{dCS}{d\tau} \;=\; -\,S_f\,\frac{1-D_f}{1-\Phi}, \qquad D_g=\frac{S_g}{S_g+(1-S_g)^2}, \qquad \Phi=\sum_g S_g D_g
```

der S\_g er andelene av total etterspørsel. Til faste priser er raten −S\_f. Faktoren (1 − D\_f)/(1 − Φ) er over 1 for små aktører, der rivalenes prisøkning dominerer, og kan være godt under 1 for store, der aktørens egne gjenværende produkter prises ned.

*Eksempel.* Med S₀ = 0,10 og fire aktører med andeler av total på 5, 30, 25 og 30 % er raten for den minste −0,068 mot −0,050 til faste priser. Med 60, 10, 10 og 10 % er raten for den største −0,256 mot −0,600. Ratene er negative, og et tall lenger fra null betyr større tap. Lukkingen fra den lille aktøren koster altså mer enn fastpristallet sier, og lukkingen fra den store mindre.

*Status: Lean. `partial_closure_CS_logit` viser at CS faller strengt. `partial_closure_marginal` viser marginalformelen, og beviset viser underveis at 𝒜(τ) er deriverbar (`hasDerivAt_attr_A`, `hasDerivAt_attr_T`). `Phi_lt_one` viser at Φ < 1. Formelen er også etterprøvd numerisk (`fusjonssimulering.py`, del 3).* Ved delvis lukking finnes derfor ingen ensidig grense. Appen regner da tapet eksakt med fusjonssimuleringen i tillegg B (fjern τ av typen, løs likevekten på nytt), og merker tallet som modellanslag.

**Hva sier dette?** Å stenge lenker kan aldri øke K. Og fra åpen tilgang faller K minst like mye som −ln(1 − q).

*Eksempel.* I 2 × 2-eksemplet er q = 0,20 og −ln 0,8 = 0,223. K faller med 0,423, som er mer enn 0,223.

**Sats 11 (strukturell monotonisitet).** Å stenge lenker kan aldri øke K, fordi maksimum tas over en mindre mengde. Og fra åpen tilgang er fallet i K minst −ln(1 − q). *Status: Lean (`structural_monotone` for første del, `kl_ge_neg_log_mass` for ulikheten).*

**Konsekvens for kronetall.** Lukkingstap regnes med ln(1 − q), aldri med ΔK/α. I scenariet med full leveringsnekt fra tidligere utkast faller K med 0,693, mens fastpristapet er −ln(1 − q) = 0,288. Begge er her skrevet som positive tall. ΔK er et øvre mål på omruting, ikke et velferdsanslag. Sats 17 gjør (1/α)·ln(1 − q) til en grense når hele aktører stenges ute. Den gjør ikke ΔK/α til en grense.

### 7.2 To tolkninger av sjokket

Det tilfeldige tillegget i logit-modellen kan forstås på to måter:

- **Smak.** Forbrukeren verdsetter variasjon. Det passer på detaljistleddet og for differensierte varer.
- **Innkjøpstreff.** Hver lenke har et tilfeldig kostnads- eller kvalitetstreff, og kjøperen velger det beste. Da er log-summen forventet levert kostnad, og K/α er kostnadsgevinsten av rutemangfold. Det passer for mellomledd med homogene varer, og er modellen i Eaton og Kortum (2002) og Antràs og de Gortari (2020).

For homogene mellomvarer uten treffvariasjon er tilgangsverdien liten, og markup-kanalen i del 5 bærer vurderingen.

### 7.3 Kjøpermakt

*Alt over kan leses speilvendt: ikke bare hvor mange leverandører kundene har, men hvor mange kunder leverandørene har.*

Kjederegelen kan like gjerne leses nedover. Med g\_t som entropien i kundevalget slik leverandørene på ledd t møter det, er K summen av første ledds entropi og alle g\_t.

Under Cournot-oligopsoni (få kjøpere som velger hvor mye de kjøper) er prisnedslaget kjøper-HHI delt på tilbudselastisiteten, og satsene 5–8 gjelder speilvendt. Samme K gir dermed både selgermakt (oppover) og kjøpermakt (nedover). Fiskeres valg mellom mottak er et mulig eksempel. Summen av de to lesningene er Ulanowicz' overhead (merknaden i del 3.1).

Speilingen er et teoretisk resultat. Dhyne, Kikkawa og Magerman (2022, fotnote 12) fant ikke støtte for kjøpermakt på belgiske data, og den teoretiske kanalen står i vedlegg E.1 hos dem. En forhåndsregistrert test på norsk førstehåndsomsetning av hvitfisk 2008–2021 fant heller ikke at prisen fartøyet får, faller med kjøperens andel eller med kjøpermøtt HHI (`docs/forskning/sluttsedler_resultater.md`). Leddet har minstepriser fra salgslagene, så resultatet gjelder et regulert ledd. Appen viser kjøper-HHI, men artikkelen påstår ikke at kanalen er empirisk viktig.

### 7.4 Tre nivåer og identifikasjon

*Denne delen er for den som skal bruke strømdata. Den viser hvordan appen kan anslå hvor hemmet hver lenke er, ut fra hvor mye som faktisk går på den, og hva som må antas for at anslaget skal være entydig.*

| Nivå | Datagrunnlag | Måler |
| --- | --- | --- |
| Strukturelt | andeler og åpen/stengt | hva som er mulig |
| Friksjon | andeler og estimert A mellom 0 og 1 | hva hemmingene tillater |
| Realisert | faktiske volumstrømmer | hva som skjer |

Med samme andeler er strukturelt K alltid størst, fordi det er maksimum over alle tillatte koblinger. De to andre har ingen fast ordning seg imellom.

**Friksjonskoblingen.** Når lenker kan være delvis hemmet, erstatter vi «størst entropi» med «nærmest tilgangsmatrisen». Avstanden måles med KL-divergens (Kullback–Leibler), et standardmål på hvor ulike to fordelinger er.

Er A en tilgangsmatrise med verdier i \[0, 1\], er koblingen på friksjonsnivå den som minimerer

```latex
\mathrm{KL}(P\,\|\,A) = \sum_{ij} P_{ij}\ln\frac{P_{ij}}{A_{ij}}
```

blant koblinger med andelene som rad- og kolonnesummer og null der A er null. Er A binær, er det den strukturelle koblingen. Med A\_ij = e^(−α·c\_ij) er dette et entropiregularisert transportproblem (Galichon 2016).

**Hva sier dette?** Del (a) sier at appen kan kjenne igjen den riktige friksjonskoblingen på formen alene: har den produktform og riktige summer, er den riktig. Del (b) gir den økonomiske tolkningen: en hemmet lenke virker som en ekstra kostnad c\_ij i kroner per enhet, og A\_ij = e^(−α·c\_ij).

**Sats 19 (friksjonskobling).** (a) Har en tillatt kobling formen P\_ij = u\_i · A\_ij · v\_j med positive u og v, minimerer den KL(· ‖ A) blant alle tillatte koblinger, og ingen annen gjør det. (b) La nettonytten av en vei være additiv over ledd, med lenkekostnad c\_ij i kroner, og la valget av vei være logit med prisfølsomhet α. Da har koblingen mellom to naboledd formen i (a) med A\_ij = e^(−α·c\_ij).

> **Bevis.** (a) La Q være tillatt. Fordi ln P\_ij = ln u\_i + ln A\_ij + ln v\_j, og Q og P har samme rad- og kolonnesummer, er Σ (Q\_ij − P\_ij)·ln P\_ij = Σ (Q\_ij − P\_ij)·ln A\_ij. Dermed er KL(Q ‖ A) − KL(P ‖ A) = Σ Q\_ij ln(Q\_ij/P\_ij), som er ikke-negativ og null bare når Q = P (Gibbs' ulikhet). (b) Sannsynligheten for vei ω er proporsjonal med e^(α·δ\_ω), og δ\_ω er en sum av leddledd og lenkeledd. Summeres alle andre ledd ut, står det igjen en faktor som bare avhenger av i, faktoren e^(−α·c\_ij), og en faktor som bare avhenger av j. ∎

*Status: Lean (`friction_coupling_min_kl` for (a), `logit_product_form` for (b)). A2 er det binære spesialtilfellet (`product_form_max_entropy`). Resultatet er kjent: (a) er I-projeksjonen til Csiszár (1975), og (b) er strukturen i gravitasjonsmodeller og i Choo og Siow (2006). Her er det maskinbevist.*

Sats 19 gjør friksjonsnivået like kontrollerbart som det strukturelle: appen kjører Sinkhorn med A i stedet for B, og godtar svaret bare når det har produktform og riktige summer. Del (b) gir tolkningen: −ln A\_ij/α er kilekostnaden på lenken i kroner per enhet, regnet i forhold til ankrene under. Jo lavere A\_ij, jo høyere kilekostnad.

**Inndata for estimering.**

- Observerte strømmer F\_ij ≥ 0 fra aktør i på ledd t til aktør j på ledd t + 1, for én periode og i samme målegrunnlag som andelene.
- Tilgangsmatrisen B (åpen/stengt), med døde lenker fjernet (tillegg A.2).
- En mengde *ankerlenker* som antas friksjonsfrie, A\_ij = 1: for eksempel gruppeinterne lenker, lenker uten tvist, eller lenker der prisene er kjent å være like.

**Hva sier dette?** Strømmene alene sier ikke hvor hemmet hver lenke er. En aktør kan selge lite fordi den er liten, eller fordi lenkene dens er hemmet, og strømmene skiller ikke de to. Det strømmene bestemmer, er *kryssforholdene*: hvor mye mer i selger til j enn til l, sammenlignet med hvor mye mer k selger til j enn til l. For å komme fra kryssforhold til hele A må vi anta at noen lenker er friksjonsfrie (ankrene), og ankrene må henge sammen.

**Sats 20 (identifikasjon).** La P = F/ΣF, og anta at P har formen u\_i · A\_ij · v\_j med u, v > 0 på lenkene med positiv strøm. Da gjelder:

(a) Kryssforholdene er bestemt av strømmene alene, uten ankre:

```latex
\frac{A_{ij}\,A_{kl}}{A_{il}\,A_{kj}} \;=\; \frac{P_{ij}\,P_{kl}}{P_{il}\,P_{kj}}
```

(b) A er bestemt av P opp til A\_ij → ρ\_i · A\_ij · κ\_j med positive ρ og κ.

(c) La *ankergrafen* være den todelte grafen med aktørene på de to leddene som noder og ankerlenkene med positiv strøm som kanter. Settes A = 1 på ankrene, er A entydig bestemt på alle lenker med positiv strøm hvis ankergrafen er sammenhengende og når alle aktive aktører på begge ledd. Har grafen c komponenter, er A fortsatt entydig bestemt på lenker innenfor hver komponent. På lenker mellom komponenter er A bare bestemt opp til c − 1 frie faktorer.

> **Bevis.** (a) er sats A3. (b): to faktoriseringer u · A · v = u′ · A′ · v′ gir A′\_ij = (u\_i/u′\_i) · A\_ij · (v\_j/v′\_j). (c): skriv a = ln u og b = ln v. Hvert anker gir ligningen a\_i + b\_j = ln P\_ij. Langs en sti i ankergrafen bestemmer én verdi den neste, så i en sammenhengende graf er a og b bestemt opp til (a + k, b − k). Den konstanten faller bort i A\_ij = P\_ij · e^(−a\_i − b\_j). Har grafen c komponenter, kan k velges for seg i hver. Lenker innenfor en komponent merker ikke valget. En felles konstant for alle komponentene endrer heller ingenting, så det er c − 1 frie faktorer, og de endrer A bare på lenkene mellom komponentene. ∎

*Status: (a) Lean (`cross_ratio_invariant`); (b) Lean (`factorization_scaling`); (c) Lean (`anchor_identification` for en sammenhengende ankergraf, `anchor_components` og `anchor_components_realizable` for flere komponenter). Lean viser entydigheten. Eksistensen står under.* Resultatene er kjente. Kryssforholdene og identifikasjon opp til rad- og kolonneskalering er Goodman (1968). Normeringen svarer til «multilateral resistance» i Anderson og van Wincoop (2003). Identifikasjon innen sammenhengende komponenter er kjent fra Abowd, Kramarz og Margolis (1999). Bidraget her er anvendelsen på lukking i verdikjeder og testen av ankerantakelsen.

**Når finnes normeringen?** Ligningene a\_i + b\_j = ln P\_ij er én per anker. Med flere ankre enn i et tre er det flere ligninger enn ukjente, og de har ikke alltid en løsning. Svaret er dette: er ankergrafen sammenhengende, finnes a og b hvis og bare hvis kryssforholdet rundt hver sykel i ankergrafen er 1. Er ankergrafen et utspennende tre, finnes de alltid. Med normeringen er Â\_ij = P\_ij · e^(−a\_i − b\_j) = 1 på hvert anker.

> **Bevis.** Skriv φ(i) = a\_i for selgerne og φ(j) = −b\_j for kjøperne. Ankerligningen blir ln P\_ij = φ(i) − φ(j). *Bare hvis:* gå rundt en sykel i ankergrafen, med fortegn + fra selger til kjøper og − tilbake. Summen av ln P teleskoperer til φ(start) − φ(slutt) = 0. Summen er logaritmen til kryssforholdet rundt sykelen, så kryssforholdet er 1. Denne retningen gjelder i enhver graf. *Hvis:* velg et utspennende tre. Avbildningen (a, b) ↦ (a\_i + b\_j) på trekantene har kjernen {(k, −k)}, som har dimensjon 1. Bildet har da dimensjon n + m − 1, like mange som kantene i treet, så ligningene på treet har alltid en løsning. Et anker (i, j) utenfor treet lukker en sykel sammen med stien i treet fra j til i. Summen rundt sykelen er ln P\_ij − a\_i − b\_j, og den er 0 etter antakelsen. Ligningen holder altså også på (i, j). ∎

Retningen «hvis» krever at ankergrafen er sammenhengende. Har den flere komponenter, kan argumentet brukes i hver komponent for seg, men det er ikke formalisert. *Status: Lean (`normalisation_iff_cycles` og `anchor_normalisation_iff` for en sammenhengende graf, `closedWalk_sum_zero` for «bare hvis» i enhver graf, `tree_normalisation` og `anchor_tree_normalisation` for treet, `normalised_A_anchor` for Â = 1 på ankrene).*

Et utspennende tre i ankergrafen er et sett ankre som binder sammen alle aktørene uten å danne sløyfer. Det har n + m − 1 lenker, der n og m er antall aktive aktører på de to leddene. Med nøyaktig et tre er normaliseringen eksakt, og A = 1 på ankrene per konstruksjon. Med flere ankre har grafen sykler, og antakelsen A = 1 kan testes: kryssforholdet rundt hver sykel skal være 1.

**Fremgangsmåte for appen.**

1. Sett P = F/ΣF. Fjern aktører uten strøm. Kontroller at det ikke er strøm på lenker som er stengt i B; er det det, er dataene eller B feil, og appen stopper.
2. Bygg ankergrafen av ankrene med P\_ij > 0, og finn komponentene (bredde-først-søk eller union-find, to standardalgoritmer for å finne sammenhengende deler av en graf). Et anker med null strøm er i strid med modellen og rapporteres. Er grafen ikke sammenhengende, eller når den ikke alle aktive aktører, normerer appen A innenfor hver komponent og merker lenkene mellom komponentene som ikke identifisert (status «delvis identifisert»). Kryssforholdene i (a) gjelder uansett.
3. Velg et utspennende tre i hver komponent av ankergrafen. Sett a = 0 for første selger i komponenten, og gå gjennom treet: b\_j = ln P\_ij − a\_i og a\_k = ln P\_kj − b\_j.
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

**Realisert K.** Realisert nivå regnes rett fra strømmene. For hvert par naboledd er h\_t = H(i\_t | i\_(t+1)) regnet fra P^(t), og h\_T er entropien i siste ledds andeler. Da er K\_real = Σ h\_t. I eksemplet er h₁ = 0,927 og I₁ = 0,102 nats, mot h₁ = 1,030 når alle lenker er friksjonsfrie. Friksjonen senker altså h₁: kundene møter 2,53 effektive leverandører i stedet for 2,80.

Er bare strømmene mellom naboledd kjent, er K\_real entropien til den Markov-kjeden de definerer. Den faktiske veifordelingen kan ha mer binding over flere ledd. Da er den faktiske entropien høyst K\_real, fordi H(i\_1, …, i\_T) = H(i\_T) + Σ H(i\_t | i\_(t+1), …, i\_T) ≤ H(i\_T) + Σ H(i\_t | i\_(t+1)). Ulikheten bruker at betinging senker entropi: ulikheten ln x ≥ 1 − 1/x gir H(X | Y) ≤ H(X | f(Y)) for enhver funksjon f. Den gjelder for enhver veifordeling, Markov eller ikke. *Status: Lean (`path_entropy_le_kReal`, med `cond_entropy_le_coarse` for at betinging senker entropi).* Stemmer ikke andelene på ledd t + 1 fra P^(t) og P^(t+1) overens, regnes hver h\_t fra sin egen matrise, og avviket vises.

**Hva friksjonsnivået tilfører.** Estimeres Â fra de samme strømmene, er K\_frikt = K\_real per konstruksjon, fordi P selv har produktform (sats 19 a). Nivået har derfor innhold på to måter:

- *Kontrafaktisk.* Behold Â og endre noe annet: andelene etter en fusjon, en lukking, eller Â med friksjonen fjernet på utvalgte lenker (A\_ij = 1). Forskjellen i K viser hvor mye hemmingene binder.
- *Begrenset form.* Gis A færre frie parametre, for eksempel én felles verdi på lenker fra en gruppe, blir gapet mellom K\_frikt og K\_real et mål på hvor godt formen passer. Estimering av slike former er ikke spesifisert her.

**Tre forbehold.**

- Modellen er mettet, så A fanger alt parspesifikt, også geografi og vane.
- Å lese −ln A\_ij/α som et diskriminerende prispåslag krever at alt annet er likt mellom lenken og ankrene.
- Tallet avhenger av ankrene: andre ankre gir en annen A, men samme kryssforhold.

### 7.5 Bevis for sats 17 og 18

*Denne delen er for spesialister. Den inneholder bevisene for sats 17 og 18 og grunnlaget for fusjonssimuleringen i tillegg B. Du trenger den ikke for å bruke appen.*

**Idéen i ord.** Hver aktørs beste pris avhenger bare av én felles størrelse, aggregatet 𝒜, som oppsummerer hvor attraktivt hele markedet er. Det gjør at likevekten kan finnes ved å løse én ligning i én ukjent (steg 3). Fjernes aktører, faller 𝒜. Beviset viser at det faller minst like mye som til faste priser, fordi de gjenværende aktørene reagerer ved å heve prisene, ikke senke dem.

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

G er strengt avtakende, G(1) ≥ 1, og G → 0 når 𝒜 → ∞, fordi s\_f(𝒜) ≤ T\_f/(e·𝒜). Det finnes altså nøyaktig én likevekt. (G(1) > 1 når det finnes minst én aktør, men G(1) ≥ 1 er nok.)

*Steg 4: sats 17.* La R være aktørene som fjernes, med q = Σ\_(f∈R) x\_f(𝒜₀)/𝒜₀ i den gamle likevekten 𝒜₀. Sett 𝒜\* = (1 − q)·𝒜₀ = 1 + Σ\_(f∉R) x\_f(𝒜₀) ≥ 1. For de gjenværende er G\_ny(𝒜) = Σ\_(f∉R) s\_f(𝒜) + 1/𝒜, og fordi x\_f er stigende og 𝒜\* ≤ 𝒜₀:

```latex
G_{\text{ny}}(\mathcal{A}^*) = \frac{1+\sum_{f\notin R} x_f(\mathcal{A}^*)}{\mathcal{A}^*} \;\le\; \frac{1+\sum_{f\notin R} x_f(\mathcal{A}_0)}{\mathcal{A}^*} = 1
```

med streng ulikhet når minst én aktør står igjen og q > 0. G\_ny er strengt avtakende og lik 1 i den nye likevekten, så 𝒜\_ny ≤ 𝒜\*. Dermed er α·ΔCS = ln(𝒜\_ny/𝒜₀) ≤ ln(1 − q). ∎

*CES.* Med etterspørsel q\_j = a\_j·p\_j^(−σ)·Y/H, H = 1 + Σ\_j a\_j·p\_j^(1−σ) og fast utgift Y gir samme regning en felles Lerner-indeks L\_f = 1/(σ − (σ − 1)·S\_f) for aktørens produkter. Med T\_f = Σ a\_j·c\_j^(1−σ) er h\_f = T\_f·(1 − L\_f)^(σ−1) og S\_f = h\_f/H. For gitt H løser S\_f ligningen T\_f·((σ − 1)(1 − S)/(σ − (σ − 1)S))^(σ−1) = H·S, der venstresiden faller og høyresiden stiger i S. Da er S\_f(H) avtakende og h\_f(H) = H·S\_f(H) stigende i H, og steg 3 og 4 gjelder uendret med 𝒜 erstattet av H. Den indirekte nytten er V = Y·H^(1/(σ−1)), altså ln V = ln Y + ln H/(σ − 1), uten noen konstant (se under). Ved fast Y er derfor (σ − 1)·Δ ln V = ln(H\_ny/H₀) ≤ ln(1 − q). ∎

*Indirekte nytte i CES.* Nytten er U(q) = (Σ\_j a\_j^(1/σ)·q\_j^((σ−1)/σ))^(σ/(σ−1)), og budsjettet er Σ p\_j·q\_j ≤ Y. Utenforalternativet er en vare med a = 1 og pris 1; det gir leddet 1 i H. Hölders ulikhet med eksponentene σ og σ/(σ − 1) gir Σ a\_j^(1/σ)·q\_j^((σ−1)/σ) ≤ H^(1/σ)·(Σ p\_j·q\_j)^((σ−1)/σ). Opphøyd i σ/(σ − 1) blir det U(q) ≤ H^(1/(σ−1))·Σ p\_j·q\_j ≤ Y·H^(1/(σ−1)). Etterspørselen q\_j = a\_j·p\_j^(−σ)·Y/H bruker hele budsjettet og når grensen. Altså er V = Y·H^(1/(σ−1)). Den kompenserende variasjonen, inntekten som holder nytten uendret, er da Y·((H₀/H\_ny)^(1/(σ−1)) − 1). Ved lukking er den minst Y·((1 − q)^(−1/(σ−1)) − 1) ≥ 0.

*Fra prisene til aggregatligningen.* Med felles Lerner-indeks er p\_j = c\_j/(1 − L\_f), så H·S\_f = Σ\_(j∈J\_f) a\_j·p\_j^(1−σ) = T\_f·(1 − L\_f)^(σ−1). Med L\_f = 1/(σ − (σ − 1)·S\_f) er 1 − L\_f = (σ − 1)(1 − S\_f)/(σ − (σ − 1)·S\_f). Det gir nettopp ligningen for S\_f over.

Merk at h\_f her er aktørens attraktivitet i CES-modellen, ikke den kundemøtte entropien h\_t.

*Steg 5: sats 18.* Senkes T\_f ved gitt 𝒜, faller venstresiden i steg 2, og m\_f og s\_f faller. G faller da i hvert punkt, og den entydige løsningen 𝒜 faller strengt. CS faller med den. For marginalformelen: implisitt derivasjon av ligningen i steg 2 gir (at 𝒜(τ) er deriverbar, er bevist i Lean) ∂x\_f/∂𝒜 = S\_f·D\_f og ∂x\_f/∂T\_f = (x\_f/T\_f)(1 − D\_f), der D\_f = x\_f/(x\_f + 𝒜/m\_f²). Med m\_f = 1/(1 − S\_f) og x\_f = S\_f·𝒜 blir D\_f = S\_f/(S\_f + (1 − S\_f)²). Fikspunktet 𝒜 = 1 + Σ x\_g(𝒜) med T\_f(τ) = (1 − τ)·T\_f gir d𝒜/dτ = −x\_f(1 − D\_f)/(1 − Φ), der Φ = Σ S\_g·D\_g < 1 fordi D\_g < 1 og Σ S\_g < 1. Siden α·CS = ln 𝒜, er α·dCS/dτ = −S\_f(1 − D\_f)/(1 − Φ). ∎

*Status: Lean for alle stegene. Steg 1: `step1_common_markup`. Steg 2: `step2_foc_unique`, `attr_strictMonoOn`, `share_strictAntiOn`. Steg 3: `equilibrium_existsUnique`, og `price_equilibrium_existsUnique` for likevekten i priser. Steg 4 og 5: se sats 17 og 18. CES: `cesShare_strictAntiOn`, `cesAttr_strictMonoOn`, `ces_equilibrium_existsUnique` og `closure_price_response_ces`. Utledningen fra prisene er `ces_foc_common_lerner` og `ces_price_level_aggregate`. Den indirekte nytten er `ces_indirect_utility` og `ces_log_V`, og sats 17 i velferdsform er `closure_welfare_ces`, `ces_cv_spec` og `closure_cv_ces`.*

*Merknad om beviset.* Utkastet fra august viste entydighet ved å påstå at F(𝒜) = 1 + Σ x\_f(𝒜) har F′ < 1 for alle 𝒜. Det følger bare i likevekten: ulikheten F′ < Σ x\_f/𝒜 gir F′ < 1 bare der Σ x\_f < 𝒜, og for små 𝒜 er Σ x\_f/𝒜 nær antall aktører. Steg 3 over unngår problemet ved å skrive likevekten i andeler, der G er avtakende overalt. Utkastet formulerte dessuten resultatet som at kronetall regnet til faste priser er nedre grenser. Det gjelder bare (1/α)·ln(1 − q) når hele aktører fjernes, ikke ΔK/α og ikke delvis lukking (sats 18). CES-varianten er ny.

## 8. Terskler: fra HHI-nivåer til K-nivåer

*Denne delen oversetter tilsynenes HHI-terskler til entropi, slik at appen kan flagge ledd på samme skala som tilsynene bruker. Den viser også hva et flagg garanterer, og hva det ikke garanterer.*

HHI oppgis her på skalaen 0–10 000 (andeler i prosent, kvadrert og summert). En nivågrense på HHI tilsvarer 10 000/HHI effektive aktører og entropigrensen ln(10 000/HHI). Tersklene anvendes på h\_t, altså på leddet slik kundene møter det. Retningen snur i oversettelsen: et ledd er over en HHI-grense når h\_t er *under* den tilsvarende entropigrensen.

Regelverkene er av to typer:

- USA bruker *presumpsjoner*: over grensen antas fusjonen å skade.
- EU bruker *trygge havner*: under grensen er problemer lite sannsynlige, men over grensen følger ingen presumpsjon. EUs nye retningslinjer kaller dem markedsstrukturer som er «indicative» for at fusjonen ikke gir konkurranseskadelige virkninger (Europakommisjonen 2026, pkt. 133).

| Regelverk | Type | Grenser (HHI etter, økning) | Status |
| --- | --- | --- | --- |
| USA 2010 | Presumpsjon | Over 2 500 med økning over 200. Moderat konsentrert 1 500–2 500 | Erstattet 2023 |
| USA 2023 | Presumpsjon | Over 1 800 med økning over 100; eller økning over 100 og en aktør over 30 % | Gjeldende, bekreftet februar 2025 |
| EU 2004 | Trygg havn | Under 1 000; 1 000–2 000 med økning under 250; over 2 000 med økning under 150. Samlet andel under 25 % | Gjelder saker meldt før 1. januar 2027 |
| EU 2026, horisontale (pkt. 133) | Trygg havn | Under 1 000; 1 000–2 000 med økning under 250. Samlet andel under 25 %, eller under 50 % med økning under 150 | Vedtatt 7. desember 2026, C(2026) 8802 final. Gjelder saker meldt fra 1. januar 2027 |
| EU 2026, ikke-horisontale (pkt. 223) | Trygg havn for lukking | Hver part og partene samlet under 30 % og HHI etter under 2 000 i hvert relevant marked | Som over |
| Norge | Ingen egne | Konkurransetilsynet viser til at EUs retningslinjer «kan gi nyttig veiledning» | – |

Kilder og datoer: `04_terskler.md` i overleveringsmappen. Nivågrensene oversettes til entropi med ln(10 000/HHI):

| HHI (flagg når over) | Effektive aktører | Grense for h\_t i nats (flagg når under) |
| --- | --- | --- |
| 1 000 | 10,0 | 2,303 |
| 1 500 | 6,7 | 1,897 |
| 1 800 | 5,6 | 1,715 |
| 2 000 | 5,0 | 1,609 |
| 2 500 | 4,0 | 1,386 |

Økningsgrensene har ingen entropiekvivalent. Fusjoner vurderes derfor med ΔHHI direkte (del 6.1 og 8.2). Nocke og Whinston (2022) viser at det er endringen i HHI, ikke nivået, som bør styre fusjonskontrollen. Nivåflagg på h\_t er derfor screening av markeder, ikke en test av enkeltfusjoner.

**EUs nye retningslinjer.** Retningslinjene fra 7. desember 2026 erstatter retningslinjene fra 2004 (horisontale) og 2008 (ikke-horisontale). De horisontale tersklene er de samme som i utkastet fra april: kategorien «over 2 000 med økning under 150» er borte, og «under 50 % med økning under 150» er ny. Retningslinjene beskriver markeder med HHI under 1 000 som ukonsentrerte og over 2 000 som høyt konsentrerte (pkt. 69).

Tre forbehold følger med tersklene:

- En fusjon kan likevel undersøkes når en part er ny i markedet, er en viktig konkurransekraft eller er en viktig innovatør.
- Har en part allerede betydelig markedsmakt, kan selv en liten økning gi bekymring (pkt. 132).
- Ved høye andeler eller HHI over 2 000 krever kommisjonen tungt motbevis (pkt. 131).

Appen bruker EU-tersklene som standard, merket som «EU-praksis som Konkurransetilsynet viser til». Tersklene er parametre.

### 8.1 Hva en entropiterskel garanterer

**Hva sier dette?** Ligger h\_t under entropigrensen, er kundemøtt HHI over HHI-grensen. Et flagg på entropi er altså også et flagg på HHI. Det motsatte gjelder ikke.

*Eksempel.* Grensen for HHI 1 800 (HHI\* = 0,18) er h\_t = ln(1/0,18) = 1,715. HHI\* er terskelen på skalaen 0–1. Råvareleddet i del 6.3 har h₁ = 1,030 med åpen tilgang, langt under. Da er kundemøtt HHI over 0,18; den er 0,380.

**Sats 12 (trygg flagging).** Er h\_t under ln(1/HHI\*), er kundemøtt HHI på leddet over HHI\*. *Status: følger av sats 3 og 7, begge Lean.*

Det motsatte gjelder ikke. Et ledd kan ha HHI over grensen og entropi som ser frisk ut, typisk en dominerende aktør med stor randsone. Entropitersklene er altså *mildere* enn HHI-tersklene i nivå: de flagger færre ledd. De er ikke strengere, som tidligere utkast hevdet. Appen viser derfor begge: h\_t for kjedesammenhengen, kundemøtt HHI for nivåvurderingen.

**Hva sier dette?** Er K lav nok, må minst ett ledd ha h\_t under leddgrensen, altså være for konsentrert. Er K høy, kan ett ledd likevel være en flaskehals.

**Sats 13 (kjedeterskel).** Er K under T·ln(1/HHI\*), har minst ett ledd h\_t under ln(1/HHI\*). *Status: Lean (`chain_threshold`, `chain_threshold_hhi`).* For tre ledd og HHI\* = 0,18 er grensen K = 5,15. Et K over grensen frikjenner ikke, på grunn av flaskehalsen i del 5.3.

### 8.2 Endringsregler

- **Horisontale fusjoner:** bruk ΔHHI på leddet direkte, med regelverkets egne grenser (for eksempel økning over 100 til nivå over 1 800 i USA 2023, eller utenfor EUs trygge havner). Se samtidig på nivået i h\_t og utviklingen i K, som fanger gradvis konsolidering der hvert enkeltkjøp er lite (del 6.5).
- **Vertikale bindinger:** bruk endringen i kundemøtt HHI på samme punktskala. Uttrykt i entropi tilsvarer 100 punkter en økning i I\_t på om lag 0,054 nats ved nivå 1 800 og 0,039 ved nivå 2 500. h\_t faller like mye.
- **Vertikalt flagg:** I\_t over ln 2 betyr at bindingene har halvert kundenes effektive leverandørantall.

Endringsreglene for vertikale bindinger er et forslag. De er ikke kalibrert mot saker.

### 8.3 K-index som test: type I- og type II-feil

*Hvor ofte tar K-index feil, og i hvilken retning? Det avhenger av hva den brukes til.*

La nullhypotesen være at en transaksjon ikke endrer konkurransebildet. En type I-feil er å gripe inn feilaktig (falsk alarm). En type II-feil er å la en skadelig transaksjon passere.

| Bruk | Type I-risiko | Type II-risiko | Hva et utslag betyr |
| --- | --- | --- | --- |
| Nivå på et ledd (h\_t under terskel) | lav | reell | konsentrasjonen er over terskelen, også målt med HHI |
| Horisontal fusjon (ΔHHI) | som i dagens praksis | som i dagens praksis | samme test som tilsynene bruker |
| Vertikal lukking (fall i h\_t) | avhenger av gevinsten | lav for tilgangstap | tilgangen er svekket og kundemøtt konsentrasjon har økt; nettoeffekten er åpen |
| Vertikal integrasjon uten lukking | ingen | reell | K-index gir ikke utslag |

**Nivå.** Entropigrensen er et gulv for markup, så et utslag er sjelden falsk alarm. Styrken er lavere: en dominerende aktør med stor randsone kan passere på entropi og likevel ha høy markup. Derfor vises kundemøtt HHI ved siden av.

**Vertikal lukking.** Her måler K-index bare kostnadssiden. Gevinsten ved at internleveransen går uten margin er ikke med. Et utslag er derfor et pålitelig varsel om at saken bør undersøkes, ikke en konklusjon om skade. I del 6.4 slår K-index ut mens marginen på leddet samlet faller.

**Uten lukking.** Integrasjon som holder alle lenker åpne gir aldri utslag. Skade som oppstår uten formell lukking, for eksempel gjennom vridde vilkår, fanges først på friksjonsnivået i del 7.4. Moresi og Salop (2021) og Kadner-Graziano (2025) viser at slik skade kan oppstå, også når alle lenker er åpne.

## 9. Ufullstendige data: intervaller

*Appen vil sjelden ha alle andeler og koblinger. Denne delen viser hvordan den da gir et intervall som garantert inneholder det sanne tallet, og hvor smalt intervallet blir med de dataene som finnes.*

Notasjonen i denne delen:

- *c* er dekningsgraden: summen av de observerte andelene.
- *r = 1 − c* er den uobserverte resten.
- *m* er den minste observerte andelen, når det er de største aktørene som er observert.

### 9.1 Andeler på ett ledd

**Hva sier dette?** HHI er minst summen av de observerte kvadratene; da er resten delt på uendelig mange små aktører. HHI er høyst den summen pluss bidraget fra en rest som er delt på aktører som ikke er større enn den minste observerte.

**Sats 14 (HHI-intervall).**

```latex
\sum_{\text{obs}} s_i^2 \;\le\; \mathrm{HHI}_t \;\le\; \sum_{\text{obs}} s_i^2 + \min(m,r)\cdot r
```

*Status: Lean (`residual_sq_ge`, `residual_sq_le`).* Nedre grense er en atomistisk rest. Øvre er en rest der ingen er større enn m. Vet man ikke at de største er observert, settes m = r, og bredden er r².

**Hva sier dette?** For entropien er det motsatt: en rest delt på mange små aktører gir *høy* entropi. Uten et tak på antallet uobserverte aktører finnes derfor ingen øvre grense. Det er grunnen til at HHI-intervallet er det robuste.

**Sats 15 (entropi-intervall).** Med H\_obs = −Σ s\_i ln s\_i over de observerte og N som tak på antall uobserverte aktører:

```latex
H_{\text{obs}} + r\ln\frac{1}{\min(m,r)} \;\le\; H_t \;\le\; H_{\text{obs}} + r\ln\frac{N}{r}
```

*Status: Lean (`residual_entropy_ge` for nedre grense, `residual_entropy_le` for øvre).* Uten et tak N er entropien ubegrenset oppad. HHI-intervallet er derfor det robuste, og N kan hentes fra foretaksregistre.

**Punktanslag.** Antas resten å ha samme fordeling som de observerte, er HHI lik Σs² + r²·Σ(s\_i/c)².

**Eksempel, dagligvare 2024** (NorgesGruppen 43,5 %, Coop 29,2 %, Rema 23,9 %, Bunnpris 3,3 %; sann HHI 0,333):

| Observert | Dekning | HHI-intervall | Bredde |
| --- | --- | --- | --- |
| De to største | 72,8 % | 0,275 – 0,349 | 0,074 |
| De tre største | 96,7 % | 0,332 – 0,333 | 0,001 |

Med de to største er c = 0,728, r = 0,272 og m = 0,292. Nedre grense er 0,435² + 0,292². Øvre grense legger til min(0,292; 0,272) · 0,272 = 0,074, som er bredden.

### 9.2 Ukjente koblinger

**Hva sier dette?** Vet vi andelene, men ikke hvem som handler med hvem, ligger h\_t mellom to ytterpunkter: full binding (laveste verdi) og åpen tilgang (H\_t). Hver kjent binding snevrer inn intervallet.

Når andelene er kjent, men ikke hvem som handler med hvem, ligger den gjensidige informasjonen mellom null (åpen tilgang) og den minste av de to leddentropiene (full binding). Da er

```latex
\max(0,\,H_t - H_{t+1}) \;\le\; h_t \;\le\; H_t , \qquad \max_t H_t \;\le\; K \;\le\; \sum_t H_t
```

Grensene for K krever at koblingene for to naboleddpar er enige om andelene på leddet de deler. *Status: Lean for to ledd (`cond_entropy_bounds`, `joint_entropy_ge_col`, `joint_entropy_ge_row`, `joint_entropy_le_sum`) og for T ledd (`K_bounds_T`, `path_entropy_ge_marginal`, `path_entropy_le_sum_marginals`, `pathDist_K_bounds`).* Hver kjent eksklusivavtale eller eierbinding legges inn i tilgangsmatrisen og snevrer intervallet inn.

*Eksempel.* I 2 × 2-eksemplet er H₁ = 0,673 og H₂ = 0,693. Da ligger h₁ mellom 0 og 0,673, og K mellom 0,693 og 1,366.

### 9.3 Følsomhet

Appen viser intervallet som funksjon av dekningsgraden. Markup-grensene i del 4 og 5 arver intervallet: nedre HHI-grense gir den forsiktige markup-grensen, altså det laveste gulvet. Er selve dekningsgraden usikker, regnes intervallet for et spenn av c.

## 10. Regneeksempel

*Denne delen samler tallene for treleddskjeden på ett sted. Den viser at grensene holder i rekkefølge, og at bindinger flytter K uten å flytte HHI.*

Kjeden har tre ledd: råvare (50/30/20 %), distribusjon (40/30/20/10 %) og detaljist (40/35/25 %). Elastisiteten er 2 på alle ledd. Summen av Lerner-indekser er regnet under Cournot per kunde. I tabellen betyr lavere h og K mer konsentrasjon, mens høyere tall i de tre siste kolonnene betyr mer markedsmakt.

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

*Lean er en bevisassistent: et program som kontrollerer hvert steg i et matematisk bevis. Denne delen viser hvilke satser som er kontrollert slik, og hvilke som ikke er det.*

Matematikken er formalisert i Lean 4.36.0 med Mathlib, i 20 filer under `lean/Kindex/`: `Basic.lean`, `Chain.lean`, `Potential.lean`, `Sinkhorn.lean`, `Scaling.lean`, `Paths.lean`, `Bounds.lean`, `Friction.lean`, `Equilibrium.lean`, `Multistage.lean`, `DeadLinks.lean`, `SinkhornConvergence.lean`, `Calibration.lean`, `Aggregative.lean`, `CournotClosed.lean`, `CournotBestResponse.lean`, `Normalisation.lean`, `Remaining.lean`, `CesWelfare.lean` og `NockeSchutz.lean`. De inneholder 409 satser og hjelpesetninger (deklarasjoner med `theorem` eller `lemma`), kompilerer uten `sorry` (Leans merke for et bevis som mangler), og hviler bare på Leans tre standardaksiomer. Lukkingspotensialet (sats 16) er `closure_potential`, og satsene i tillegg A ligger i `Sinkhorn.lean`, `Scaling.lean`, `DeadLinks.lean` og `SinkhornConvergence.lean`.

| Sats i artikkelen | Lean-navn | Dekning |
| --- | --- | --- |
| 1 Gjensidig informasjon ≥ 0 | `mutual_info_nonneg` | to ledd, med nuller |
| 2 Kjederegelen, K = Σ h\_t | `chain_rule`, `chain_rule_T` | vilkårlig antall ledd, med nuller |
| 3 HHI ≥ e^(−H) | `hhi_ge_exp_neg_entropy` | positive andeler |
| 4 Åpen tilgang | `entropy_prod`, `path_hhi_mul` | to ledd |
| 5 Markup-grensen | `markup_ge_of_convex`, `markup_ge_entropy_bound` | generell m |
| 6 Fusjon | `merger_raises_markup`, `merger_lowers_entropy`, `merger_hhi` | generell m |
| Cournot | `cournot_lerner`, `cournot_hhi` | fra førsteordensbetingelsen |
| Logit og CES (del 4.1) | `logit_foc_common_markup`, `ces_foc_common_lerner`, `logit_best_response`, `ces_best_response` | markupformlene, og at førsteordensbetingelsen gir beste respons |
| Dobbel marginalisering | `successive_cournot_T`, `chain_factor_succ_lt`, `chain_factor_lt_integrated`, `integrated_cournot`, `double_marginalization` | T ledd, lineær etterspørsel |
| Markup additiv i log (del 5.1) | `price_chain_lerner`, `isoelastic_chain_T` | generell form; konstant elastisitet med T symmetriske ledd |
| 7 Leddgrensen | `cond_concentration_bound` | generell |
| 8 K-markup-grensen | `chain_amgm` | vilkårlig antall ledd |
| 9 Log-sum | `logsum_decomposition` | generell |
| 10 Lukking | `closure_formula`, `closure_CS` | faste priser |
| 11 Strukturell monotonisitet | `feasible_mono`, `structural_monotone` | koblingen mellom to naboledd |
| 11 −ΔK ≥ −ln(1 − q) | `kl_ge_neg_log_mass` | kjerneulikheten |
| 13 Kjedeterskel | `chain_threshold`, `chain_threshold_hhi` | vilkårlig antall ledd |
| 14–15 Intervaller | `residual_sq_le`, `residual_sq_ge`, `residual_entropy_ge`, `residual_entropy_le` | HHI og entropi begge veier |
| 9.2 Ukjente koblinger | `cond_entropy_bounds`, `joint_entropy_ge_col`, `joint_entropy_ge_row`, `joint_entropy_le_sum`, `K_bounds_T`, `pathDist_K_bounds` | T ledd, når naboleddparene er enige om andelene |
| Del 7.5, steg 1–3 | `step1_common_markup`, `step2_foc_unique`, `attr_strictMonoOn`, `share_strictAntiOn`, `equilibrium_existsUnique`, `price_equilibrium_existsUnique` | logit |
| Del 7.5, CES | `ces_price_level_aggregate`, `ces_indirect_utility`, `ces_log_V` | fra prisene til aggregatligningen, og ln V = ln Y + ln H/(σ − 1) |
| 17 Lukking med prisrespons | `closure_price_response_logit`, `closure_price_response_logit_strict`, `closure_CS_logit`, `closure_price_level`, `closure_price_response_ces`, `closure_welfare_ces`, `closure_cv_ces` | med streng ulikhet; logit også regnet fra prisene; CES også i nytte og kroner |
| 18 Delvis lukking | `partial_closure_CS_logit`, `partial_closure_marginal`, `Phi_lt_one` | CS faller strengt, og marginalformelen |
| 19 Friksjonskobling | `friction_coupling_min_kl`, `logit_product_form` | (a) og (b) |
| 20 Identifikasjon | `cross_ratio_invariant`, `factorization_scaling`, `anchor_identification`, `anchor_components`, `anchor_components_realizable`, `normalisation_iff_cycles`, `anchor_normalisation_iff`, `anchor_tree_normalisation`, `normalised_A_anchor` | (a), (b), entydigheten i (c), og eksistensen for en sammenhengende ankergraf |
| Realisert K (del 7.4) | `cond_entropy_le_coarse`, `path_entropy_le_kReal` | veientropien er høyst K\_real for enhver veifordeling |
| A8 er uttømmende | `dead_iff_exists_tight`, `engineDead_iff_dead`, `dead_iff_not_reach` | motorens kriterium |
| A10 Sinkhorn konvergerer | `sinkhorn_tendsto`, `sinkhorn_tendsto_max_entropy`, `sinkhorn_tendsto_after_dead_links` | positive andeler, døde lenker fjernet |
| Cournot, beste respons (B.1) | `best_response_interior`, `best_response_corner`, `eq_best_response` | Kuhn–Tucker-betingelsene er beste respons, enhver ε > 0 |
| B1 Cournot, lukket form | `cournot_calibration`, `eq_closed_form`, `eq_unique`, `algo_sound`, `algo_complete`, `b1_price`, `b1_no_eq`, `b1_compensating`, `b1_delta_c` | kalibrering, likevekt, algoritme og satsen |
| B.1 Flere parter og tapet | `compensating_general`, `compensating_cost_eq`, `compensating_cost_pos`, `compensating_delta`, `compensating_delta_two`, `cs_isoelastic`, `b1_welfare_cs`, `b1_welfare_integral`, `b1_welfare_integral_one`, `b1_welfare_bounds`, `b1_welfare` | kompenserende kostnad for m ≥ 2 parter, og ΔW |
| Nocke–Schutz-grensene (B.2) | `delta_lower`, `delta_upper`, `ns_welfare_upper`, `ns_welfare_lower`, `ns_bounds` | logit, eksakte grenser |
| B2 Identifikasjon og entydighet | `logit_calibration`, `logit_alpha_calibration`, `equilibrium_unique_logit` | uten forutsetninger om monotoni |
| B3 Kompenserende kostnadsreduksjon | `logit_compensating`, `ces_compensating`, `xStar_merger` | logit og CES, når x\* > 0 |
| B.3 Kalibrering i CES | `ces_calibration`, `ces_sigma_calibration` | generell |
| Sti-HHI ≤ leddets HHI | `path_sq_le_marginal_sq` | to ledd |

**Ikke formalisert:**

- at Sinkhorn-iterasjonen konvergerer uten at døde lenker er fjernet først, konvergenshastigheten og Newton-fasen i regnemotoren (tillegg A.2)
- sats 20 (c): retningen «hvis» i eksistensen når ankergrafen ikke er sammenhengende (del 7.4)
- restleddet O(s\_max⁴) i utviklingen av Nocke–Schutz-tilnærmingen, og CES-varianten med faktoren (σ − 1)/σ (del 4.3 og tillegg B.2); de eksakte grensene for logit er maskinbevist

**Hva Lean ikke gjør.** Lean kontrollerer at en sats følger av forutsetningene. Den kontrollerer ikke at forutsetningene passer et marked, eller at riktig sats brukes på riktig hendelse. Feilen i forrige utkast var av den typen.

## 12. Begrensninger

*Denne delen samler det K-index ikke kan si, og de vanligste feilkildene i dataene.*

**Om teorien**

- **Grenser, ikke anslag.** Markup-satsene gir gulv. Faktisk markup kan ligge langt over, særlig med skjeve andeler eller samordnet atferd.
- **Atferd må antas.** Satsene dekker atferd der markup er stigende og konveks i andelen. Hvilken modell som passer et marked, sier K-index ingenting om.
- **Kundevis konkurranse.** Sats 7 forutsetter at leverandørene konkurrerer om hver kunde for seg, med felles elastisitet. Forhandlinger mellom store parter er ikke modellert.
- **Lineære priser.** Sats 7 og 8 forutsetter lineære priser. Med effektive kontrakter påvirker konsentrasjon oppstrøms ikke sluttprisen (Gans 2007).
- **Formen på markup.** At markup stiger med andelen, har empirisk støtte (Dhyne, Kikkawa og Magerman 2022). At den er konveks, er ikke testet direkte.
- **Lite empirisk prøving.** Den eneste testen av K-index-målene så langt er den forhåndsregistrerte testen av kjøpermakt på sluttsedler for hvitfisk (del 7.3 og `docs/forskning/sluttsedler_resultater.md`). Den fant ingen priseffekt av kjøperkonsentrasjon, men mer fangst satt til lavere kvalitet hos kjøpere med stor andel av fartøyets salg. Markup-gulvene er altså ikke vist i data. Om de binder der prisene er frie, er ikke testet.
- **Glisne nettverk.** Virkelige nettverk mellom foretak er glisne. Medianforetaket i Dhyne mfl. kjøper fra to leverandører per sektor. Strukturelt nivå med åpen tilgang undervurderer derfor bindingene, og I\_t der er et nedre anslag.
- **Utenforalternativ.** Med et utenforalternativ i logit gjelder sats 5 på andelene blant de interne varene, med markup-funksjonen justert tilsvarende.
- **Gitte andeler.** Andeler er endogene. Fusjonssimuleringen i tillegg B lar dem tilpasse seg, men bare innenfor den valgte konkurranseformen. Høy konsentrasjon kan komme av at den beste aktøren har vokst (Demsetz 1973), og da er den ikke et velferdstap.
- **Faste proporsjoner og statikk.** Kjedemodellen har én innsatsenhet per produktenhet. Nyetablering, investering og innovasjon er utenfor.
- **Delvis vertikal integrasjon.** Nettoeffekten er tvetydig, og K-index viser bare de to vektskålene.

**Om dataene appen vil bruke**

- **Næringskode er ikke relevant marked.** Lokale markeder, import og konsern med én kode gir feil andeler.
- **Eierskap må konsolideres**, ellers telles datterselskaper som konkurrenter. Felles eierskap på tvers av konkurrenter (Azar, Schmalz og Tecu 2018) fanges ikke.
- **Koblinger mellom ledd er sjelden åpne data.** Uten dem gir appen intervallet i del 9.2.
- **Nodedefinisjonen styrer tallet.** K avhenger av om nodene er foretak, konsern eller grupper. Sammenligninger krever samme definisjon.

Appen er et screeningverktøy. Den peker ut kjeder og ledd som fortjener et nærmere blikk, og sier hvor mye av bildet som er ukjent.

## Tillegg A. Den strukturelle koblingen

*Del 2 definerer koblingen mellom to ledd som den med størst entropi blant alle som respekterer andelene og de stengte lenkene. Tillegget viser at den finnes, at den er entydig, hvordan appen kjenner den igjen, at Sinkhorn-iterasjonen finner den, og at sats 16 ikke avhenger av formen. Alt er formalisert i `Sinkhorn.lean`, `Scaling.lean`, `DeadLinks.lean` og `SinkhornConvergence.lean`.*

**Hvorfor dette betyr noe for brukeren.** Satsene A2, A5 og A9 er grunnen til at appen kan kontrollere hvert svar. Appen trenger ikke stole på at algoritmen har regnet riktig: den sjekker at svaret har riktig form og riktige summer, og da er det per sats det eneste riktige svaret.

**Sats A1 (eksistens).** Finnes det én tillatt kobling, finnes det en med størst entropi. *Status: Lean (`exists_max_entropy_coupling`).* Mengden av tillatte koblinger er lukket og begrenset, og entropien er kontinuerlig. K er dermed veldefinert for enhver gjennomførbar kombinasjon av andeler og tilgangsmatrise.

**Sats A2 (gjenkjenning).** Har en tillatt kobling formen u\_i · A\_ij · v\_j med positive u og v, har ingen annen tillatt kobling større entropi. *Status: Lean (`product_form_max_entropy`).*

Dette er det som gjør utregningen etterprøvbar. Appen kjører Sinkhorn-iterasjon og får en matrise. Har den riktige rad- og kolonnesummer og produktform, er den per sats A2 den strukturelle koblingen. Iterasjonen konvergerer (sats A10), men appen trenger ikke stole på det: resultatet kan kontrolleres direkte.

**Sats A3 (kryssforhold).** På produktform bestemmes kryssforholdene i strømmene av tilgangsmatrisen alene. Skaleringene faller bort. *Status: Lean (`cross_ratio_invariant`).* Dette er grunnlaget for identifikasjonen i del 7.4.

**Sats A4 (sats 16 uten produktform).** Har en kobling størst entropi blant alle med samme andeler og samme rad for aktøren, er den gjensidige informasjonen høyst Λ(s). *Status: Lean (`closure_potential_maxent`, med `mutual_info_eq`).* Beviset bytter ut de andre radene med et felles gjennomsnitt, som er tillatt og ikke har lavere entropi, og bruker så sats 16 på den nye koblingen.

**Sats A5 (entydighet).** To tillatte koblinger som begge har størst entropi, er like. *Status: Lean (`max_entropy_coupling_unique`).* Var de ulike, ville gjennomsnittet av dem vært tillatt og hatt strengt større entropi, fordi x·ln x er strengt konveks. Den strukturelle koblingen er altså entydig bestemt av andelene og tilgangsmatrisen, og det samme gjelder alt som regnes fra den: K, h\_t, I\_t og kundemøtt HHI.

### A.1 Når produktformen finnes

**Sats A6 (Sinkhorns eksistenssats).** Finnes det en tillatt kobling som er positiv på alle åpne lenker, finnes det positive skaleringer u og v slik at u\_i · A\_ij · v\_j er tillatt. *Status: Lean (`exists_scaling`). Sinkhorn (1964) beviste tilfellet med strengt positiv kvadratisk matrise og like rad- og kolonnesummer.*

> **Bevis (skisse).** Beviset går gjennom det duale problemet: man minimerer summen av A\_ij·(e^(a\_i + b\_j) − Q\_ij·(a\_i + b\_j)) over a og b, der Q er den positive koblingen. Minimum finnes fordi hvert ledd vokser uten grense i begge retninger (`exists_dual_minimizer`). I minimum stemmer rad- og kolonnesummene (`row_stationary`), vist med ulikheten ln x ≤ x − 1 i stedet for derivasjon.

**Sats A7 (karakterisering).** Under samme forutsetning er koblingen med størst entropi nettopp koblingen på produktform. *Status: Lean (`max_entropy_is_product_form`), fra A2, A5 og A6.* Påstanden i del 2 om formen u\_i · A\_ij · v\_j er dermed bevist, med forutsetningen uttalt.

### A.2 Døde lenker

*En lenke kan være åpen og likevel ikke kunne bære volum, fordi andelene ikke gir plass. Da må appen finne og fjerne den før Sinkhorn kjøres.*

Forutsetningen i A6 kan svikte. En lenke kan være åpen i tilgangsmatrisen og likevel ikke kunne bære volum, fordi andelene ikke gir plass.

*Eksempel.* To aktører på hvert ledd, alle med 50 %. Oppstrømsaktør 2 kan bare levere til kunde 2. Da fyller aktør 2 hele behovet til kunde 2, og lenken fra aktør 1 til kunde 2 bærer null i enhver tillatt kobling, selv om den er åpen. Den eneste tillatte koblingen kan ikke skrives på produktform med positive skaleringer, og Sinkhorn-iterasjonen driver skaleringene mot null og uendelig.

Sammenlign med 2 × 2-eksemplet, der L1 har 60 %. Der har L1 10 prosentpoeng igjen til kjede Y etter å ha fylt kjede X, så lenken fra L1 til Y er ikke død.

**Sats A8 (mettet delmengde).** Kan aktørene i en mengde R bare levere til kundene i en mengde C, og summerer andelene i R og C til det samme, er enhver lenke inn i C fra en aktør utenfor R død. Omvendt har enhver død lenke en slik mettet delmengde som begrunnelse, så kriteriet er uttømmende. *Status: Lean (`dead_link_of_tight` for kriteriet, `dead_iff_exists_tight` for at det er uttømmende).* Dette gir appen en kontrollerbar grunn til å fjerne en lenke.

**Sats A9 (gjenkjenning med døde lenker).** La B være tilgangsmatrisen etter at døde lenker er fjernet. Har en tillatt kobling formen u\_i · B\_ij · v\_j, har den størst entropi blant alle koblinger som er tillatt under den opprinnelige matrisen. *Status: Lean (`product_form_max_entropy_dead`).*

**Fremgangsmåte for appen.** Finn først én tillatt kobling med en flytberegning (maks-flyt, Ford og Fulkerson 1956): en standardalgoritme som finner det største volumet som kan sendes gjennom et nettverk med kapasiteter. Bygg så *restnettet* til koblingen. Det har en kant fra leverandør til kunde på hver åpen lenke, og en kant tilbake fra kunde til leverandør der koblingen bærer volum. En åpen lenke i → j er død nøyaktig når det ikke går noen vei fra j tilbake til i i restnettet. Mengden som kan nås fra j, er den mettede delmengden, og A8 kontrollerer begrunnelsen. Kriteriet holder for enhver tillatt kobling, så maks-flyt trengs bare for å finne én; min-kutt trengs ikke. Numerisk regner regnemotoren flyt ≤ 10⁻¹¹ som null.

*Status: Lean. Kriteriet merker nøyaktig de døde lenkene (`engineDead_iff_dead`, `dead_iff_not_reach`), motorens begrunnelse oppfyller forutsetningene i A8 (`reach_justification_closed`, `reach_justification_tight`), og når de døde lenkene er fjernet, finnes en tillatt kobling som er positiv på alle gjenværende åpne lenker (`exists_full_support_removeDead`), altså forutsetningen i A6.*

Kjør så Sinkhorn-iterasjon på den reduserte matrisen, og kontroller resultatet mot A9. Består det kontrollen, er det per A5 den eneste strukturelle koblingen.

**Sats A10 (Sinkhorn konvergerer).** La alle andeler være positive, og fjern de døde lenkene først. Da konvergerer Sinkhorn-iterasjonen mot den strukturelle koblingen. Mer generelt: finnes en tillatt kobling som er positiv på alle åpne lenker, konvergerer iterasjonen med en tilgangsmatrise A mot koblingen som minimerer KL(· ‖ A), altså friksjonskoblingen i sats 19. *Status: Lean (`sinkhorn_tendsto_after_dead_links`, `sinkhorn_tendsto_max_entropy`, `sinkhorn_tendsto`; `sinkhornIter_eq_engine` viser at iterasjonen er den regnemotoren bruker).* Det er matrisen som konvergerer, ikke nødvendigvis skaleringene u og v.

> **Bevis (skisse).** Fra en positiv tillatt kobling Q kan man måle avstanden til iteratene med KL. Den faller i hvert halvsteg (`potV_step_le`). Iteratene ligger derfor i en begrenset mengde der alle åpne lenker holder seg unna null. I et grensepunkt stemmer rad- og kolonnesummene, og grensepunktet minimerer KL(· ‖ A) (`limit_point_spec`). Minimeringen er entydig, så hele følgen konvergerer.

Døde lenker har også økonomisk innhold. De viser at en binding ett sted kan stenge en tilsynelatende åpen lenke et annet sted. Appen bør vise dem, ikke bare fjerne dem.

**Ikke formalisert.** At iterasjonen konvergerer også når døde lenker ikke er fjernet først. Matrisen konvergerer da også (Csiszár 1975), men det er ikke formalisert. Heller ikke konvergenshastigheten eller Newton-fasen i regnemotoren er formalisert. Det kan ikke gi et galt tall som ser riktig ut: appen kontrollerer hvert svar mot A9 og viser ingen tall når kontrollen feiler.

## Tillegg B. Fusjonssimulering

*Del 6.1 sier at horisontale fusjoner vurderes med ΔHHI. Dette tillegget gir det neste steget: hva skjer med prisene og forbrukerne etter fusjonen, i kroner? Det er tallene appen viser i fusjonssimuleringen.*

**Hva simuleringen gjør.** Appen bruker de observerte andelene til å finne kostnader og attraktivitet for hver aktør, slik at dagens andeler er en likevekt. Så slår den sammen de to partene og regner ut den nye likevekten. Resultatet er prisendring, tap i konsumentoverskudd i kroner, og den kostnadsreduksjonen som ville holdt forbrukerne skadesløse (Werden 1996).

Alt i dette tillegget er **modellanslag**, ikke grenser. Tallene avhenger av:

- konkurranseformen
- parameteren (ε, α eller σ)
- for logit og CES, utenforandelen S₀

Kostnadene holdes faste. Nyetablering og samordnet atferd er utenfor. Appen viser derfor tallene for hele parameterspennet og oppgir alltid formen. Fusjoner måles aldri med ΔK/α.

**Felles inndata.**

- Andelene s\_f på leddet (summerer til 1 over aktørene).
- De to aktørene a og b som fusjonerer.
- Markedsstørrelsen M: omsetningen på leddet per år, i kroner, før fusjonen.

**Valg av form.** Formen velges etter leddet: Cournot for homogene varer, logit for differensierte varer med absolutte påslag, CES for differensierte varer med proporsjonale påslag.

**Ufullstendige andeler.** Simuleringen trenger alle aktører. Er bare en del observert, kjøres den for to ytterpunkter: resten som én aktør, og resten som mange små aktører med andel høyst lik den minste observerte. Resultatet vises som spenn.

### B.1 Cournot med konstant elastisitet

**Antakelser.** Homogen vare, konstante marginalkostnader og etterspørsel Q = Q₀·P^(−ε) med markedselastisitet ε.

**Hvorfor konstant elastisitet.** Tre grunner:

- Den er samme form som i del 5.1, så tallene henger sammen med markup-grensene.
- Den kalibreres med én parameter, ε, som appen allerede bruker, uten et ekstra metningspunkt slik lineær etterspørsel krever.
- Likevekten har lukket form.

Formen er konveks, og konveks etterspørsel gir høyere gjennomvelting av kostnadsøkninger enn lineær. Prisvirkningen blir derfor større enn med lineær etterspørsel ved samme ε i utgangspunktet. I eksemplet i B.4 gir lineær etterspørsel en prisøkning på 1,250 %, mot 2,000 % med konstant elastisitet. Det er del av modellvalget, og grunnen til at ε vises som spenn.

**Kalibrering.** *Kalibrering* betyr å velge de ukjente kostnadene slik at de observerte andelene blir en likevekt. Sett P₀ = 1 og Q₀ = 1. Førsteordensbetingelsen (P − c\_i)/P = s\_i/ε gir c\_i = 1 − s\_i/ε. Det krever s\_i < ε for alle i, fordi c\_i > 0 nøyaktig når s\_i < ε. *Status: Lean (`cournot_calibration`).*

**Fusjonen.** Med konstante marginalkostnader produserer den fusjonerte aktøren bare ved det billigste anlegget: c\_m = min(c\_a, c\_b), minus eventuell effektivitetsgevinst (Salant, Switzer og Reynolds 1983; Farrell og Shapiro 1990).

**Likevekt.** Summeres førsteordensbetingelsene q\_i = ε·Q·(1 − c\_i/P) over de k aktive aktørene, blir

```latex
P = \frac{\sum_{i\,\text{aktiv}} c_i}{k - 1/\varepsilon}
```

En aktør er aktiv når c\_i < P. Algoritme: sorter kostnadene, regn P med alle, og fjern den dyreste så lenge c\_i ≥ P. Krever k > 1/ε; ellers finnes ingen likevekt, og appen sier det. Uten effektivitetsgevinst faller ingen ut, fordi prisen stiger.

*Status: Lean. Formelen gjelder i enhver likevekt (`eq_closed_form`), likevekten er entydig (`eq_unique`), de aktive er de billigste (`active_lower`), og algoritmen finner likevekten når den finnes og svarer «ingen» bare når ingen finnes (`algo_sound`, `algo_complete`, `algo_none_iff`).*

**Beste respons.** Likevekten over er definert ved Kuhn–Tucker-betingelsene: P·(1 − s\_i/ε) = c\_i for en aktør som produserer, og P ≤ c\_i for en som ikke gjør det. Disse betingelsene er nøyaktig beste respons. Det gjelder for enhver ε > 0.

> **Bevis.** Se på aktør i når rivalene til sammen produserer R > 0. Med P(Q) = A·Q^(−1/ε), kostnad c > 0 og s = q/(q + R) er profitten π(q) = q·A·(q + R)^(−1/ε) − c·q, og
>
> π′(q) = A·(q + R)^(−1/ε)·(1 − s/ε) − c.
>
> Er 1 − s/ε > 0, er begge faktorene i første ledd positive og strengt avtakende i q, fordi s stiger med q. Da er π′ strengt avtakende. Er 1 − s/ε ≤ 0, er π′ ≤ −c < 0, og slik forblir det når q øker. π′ krysser altså null høyst én gang, og bare ovenfra. Er π′(0) = A·R^(−1/ε) − c > 0, har π et entydig indre maksimum der π′ = 0, altså i punktet førsteordensbetingelsen gir. Ellers er π′ < 0 for alle q > 0, og q = 0 er optimalt. Det første tilfellet er P·(1 − s/ε) = c med q > 0, det andre er P ≤ c med q = 0. ∎

*Status: Lean (`best_response_interior` for det indre maksimumet, som også dekker R = 0, altså monopol; `best_response_corner` for hjørnet; `eq_best_response`: i en likevekt etter Kuhn–Tucker-betingelsene er hver aktørs kvantum dens entydige beste respons).*

**Hva sier dette?** Under Cournot uten effektivitetsgevinst virker fusjonen som om den minste parten forsvinner. Prisøkningen er da større jo større den minste parten er, og jo færre aktører det er. Kostnadsreduksjonen som holder prisen uendret, er den minste partens andel delt på ε.

*Eksempel.* Distribusjonsleddet (40/30/20/10 %), aktør 3 og 4 fusjonerer, ε = 2, n = 4: prisøkningen er 0,10/(2 · 3 − 1) = 2,000 %, og kompenserende kostnadsreduksjon er 0,10/2 = 5,000 % av P₀. Det er tallene i B.4.

**Sats B1 (Cournot, lukket form).** Uten effektivitetsgevinst, med n aktører før fusjonen, s\_min = min(s\_a, s\_b) og ε(n − 1) > 1, er

```latex
\frac{P_1}{P_0} - 1 = \frac{s_{\min}}{\varepsilon\,(n-1) - 1}, \qquad \frac{\Delta c^*}{P_0} = \frac{s_{\min}}{\varepsilon}
```

der Δc\* er reduksjonen i marginalkostnad ved det billigste anlegget som holder prisen uendret. Den andre formelen er meningsfull bare når s\_a + s\_b < ε. Da er kostnaden som holder prisen, c\_m = 1 − (s\_a + s\_b)/ε, positiv. Er s\_a + s\_b ≥ ε, er c\_m ≤ 0, og ingen kostnadsreduksjon holder prisen uendret. Appen viser da «finnes ikke».

> **Bevis.** Σ c\_i = n − 1/ε fordi andelene summerer til 1. Etter fusjonen faller den dyreste av c\_a og c\_b ut, med c = 1 − s\_min/ε, og nevneren blir n − 1 − 1/ε. Det gir første formel. For den andre: er prisen uendret, er rivalenes kvanta uendret, så den fusjonerte må produsere q\_a + q\_b. Førsteordensbetingelsen gir da P − c\_m = (P − c\_a) + (P − c\_b), altså c\_m = c\_a + c\_b − P. ∎

*Status: Lean (`b1_price` for prisformelen, også at likevekten er entydig og at ingen faller ut; `b1_compensating` og `b1_delta_c` for Δc\*). Er ε(n − 1) ≤ 1, finnes ingen likevekt etter fusjonen (`b1_no_eq`). Betingelsen c\_m = c\_a + c\_b − P gjelder for enhver etterspørselsform (Farrell og Shapiro 1990).*

Fusjonen virker altså som om den minste parten forsvinner. Prisvirkningen avhenger av n direkte, så en uobservert randsone betyr mye. Det er grunnen til spennet over.

**Flere enn to parter.** Slår partene i R seg sammen, bruker regnemotoren

```latex
\frac{\Delta c^*}{P_0} = \frac{\sum_{i\in R} s_i - \max_{i\in R} s_i}{\varepsilon}
```

Den finnes bare når Σ\_R s\_i < ε. For to parter er den s\_min/ε, som i sats B1.

> **Bevis.** Ta P₀ = 1, så c\_i = 1 − s\_i/ε. Er prisen uendret, er rivalenes kvanta uendret, fordi q\_i = ε·Q·(1 − c\_i/P). Den fusjonerte må da produsere partenes samlede kvantum, med andel Σ\_R s\_i. Førsteordensbetingelsen gir c\_m = 1 − Σ\_R s\_i/ε, altså P − c\_m = Σ\_R (P − c\_i): den fusjonerte har samme samlede margin som partene hadde. Omvendt er P₀ = 1 en likevekt etter fusjonen bare med denne c\_m. Den er positiv nøyaktig når Σ\_R s\_i < ε. Det billigste anlegget har kostnaden min\_R c\_i = 1 − max\_R s\_i/ε, og differansen er formelen over. ∎

*Status: Lean (`compensating_general` for likevekten, `compensating_cost_eq` for P − c\_m = Σ\_R (P − c\_i), `compensating_cost_pos` for betingelsen Σ\_R s\_i < ε, `compensating_delta` for formelen og `compensating_delta_two` for to parter).* Er Σ\_R s\_i ≥ ε, viser appen «finnes ikke».

**Tap i konsumentoverskudd.** Med Q₀ = 1 ved P₀ = 1 er

```latex
\Delta W = M\int_1^{P_1} x^{-\varepsilon}\,dx = M\,\frac{P_1^{\,1-\varepsilon}-1}{1-\varepsilon} \quad (\varepsilon \ne 1), \qquad \Delta W = M\ln P_1 \quad (\varepsilon = 1)
```

> **Bevis.** Etterspørselen i kroner ved P₀ er M, så etterspørselskurven er M·x^(−ε). For ε > 1 er konsumentoverskuddet CS(P) = M·∫\_P^∞ x^(−ε) dx = M·P^(1−ε)/(ε − 1), og tapet CS(1) − CS(P₁) er integralet fra 1 til P₁. For ε ≤ 1 er CS uendelig, men tapet er det samme endelige integralet. Integralet gir formlene. ∎

På [1, P₁] ligger x^(−ε) mellom P₁^(−ε) og 1. Derfor er

```latex
(P_1 - 1)\,P_1^{-\varepsilon} \;\le\; \frac{\Delta W}{M} \;\le\; P_1 - 1
```

Tapet er altså prisøkningen ganget med et kvantum mellom Q₁ og Q₀. I eksemplet i B.4 gir P₁ = 1,02 fra sats B1 et tap på 19,608 mill. kr. *Status: Lean (`cs_isoelastic`, `b1_welfare_cs`, `b1_welfare_integral`, `b1_welfare_integral_one`, `b1_welfare_bounds`, og `b1_welfare` med P₁ fra sats B1).*

### B.2 Multiprodukt-logit-Bertrand med utenforalternativ

**Antakelser.** Modellen i del 7.5: Bertrand, logit-etterspørsel, konstante marginalkostnader, aktører med flere produkter, og et utenforalternativ med andel S₀. Logit-simulering av fusjoner er standard i praksis (Werden og Froeb 1994).

**Inndata.** Andelene s\_f, S₀, gjennomsnittlig egenpriselastisitet ε for aktørene, og M.

**Kalibrering.** Andelene av total etterspørsel er S\_f = s\_f·(1 − S₀). Anta at alle aktørene har samme pris p̄. Da er aktør f sin egenpriselastisitet α·p̄·(1 − S\_f). La ε være det andelsvektede snittet av dem, og s̄ = Σ S\_f² / Σ S\_f. Det gir

```latex
\frac{1}{\alpha} = \frac{\bar p\,(1-\bar s)}{\varepsilon}
```

*Status: Lean (`logit_alpha_calibration`).* Regn videre med α = 1, slik at markup og priser er i enheter av 1/α.

**Hva sier dette?** Fra andelene og utenforandelen kan appen regne seg tilbake til hver aktørs type, altså samlet attraktivitet til kostpris. Det finnes nøyaktig én slik løsning, og etter fusjonen finnes nøyaktig én ny likevekt. Simuleringen gir derfor ett svar, ikke flere.

**Sats B2 (identifikasjon og entydighet).** Gitt S\_f > 0 og S₀ > 0 med S₀ + Σ S\_f = 1 finnes nøyaktig én typevektor som gjør de observerte andelene til en likevekt:

```latex
\mathcal{A}_0 = \frac{1}{S_0}, \qquad m_f = \frac{1}{1-S_f}, \qquad T_f = S_f\,\mathcal{A}_0\,e^{m_f}
```

Etter enhver endring i typene er den nye likevekten entydig. *Status: Lean (`logit_calibration` for typene, `equilibrium_unique_logit` og `price_equilibrium_existsUnique` for likevekten, uten forutsetninger om monotoni). Steg 1–2 i del 7.5 er også Lean, og førsteordensbetingelsene gir beste respons (`logit_best_response`).*

**Fusjonen og andre endringer.** En fusjon der begge sortimentene består, gir T\_m = T\_a + T\_b. Salg av butikker flytter en andel av en type til en annen aktør. Exit fjerner en type. Delvis lukking ganger en type med 1 − τ.

**Algoritme.** To nestede rotsøk, begge på strengt monotone funksjoner, så bisection (gjentatt halvering av et intervall som inneholder løsningen) konvergerer alltid:

1. For gitt 𝒜 og type T: finn m i (1, m\_hi) der ψ(m) = ln T − m − ln 𝒜 − ln(1 − 1/m) = 0, med m\_hi = max(2, ln T − ln 𝒜 + ln 2 + 1). ψ er strengt avtakende, går mot +∞ ved m = 1 og er negativ i m\_hi. Da er x = T·e^(−m) og s = 1 − 1/m.
2. Finn 𝒜 i (1, 1 + Σ T\_f/e) der G(𝒜) = Σ\_f s\_f(𝒜) + 1/𝒜 − 1 = 0. G er strengt avtakende, positiv i 1 og negativ i øvre ende.

Med relativ toleranse 10⁻¹⁴ trengs om lag 50–60 halveringer per rot. Brent-metoden er raskere, men ikke nødvendig. Fikspunktiterasjon 𝒜 ← 1 + Σ x\_f(𝒜) fra 𝒜 = 1 konvergerer også, men langsomt når Φ i sats 18 er nær 1, og anbefales ikke. Kontroll før visning: andelene etter skal summere til 1 − 1/𝒜, og m\_f(1 − S\_f) = 1 for hver aktør.

**Utdata.**

- *Prisendring.* For rivaler α·Δp\_f = m\_f,etter − m\_f,før. For de fusjonerte produktene α·Δp = m\_m,etter − m\_a,før og m\_m,etter − m\_b,før. Som andel av snittprisen: Δp/p̄ = α·Δp·(1 − s̄)/ε.
- *Konsumentoverskudd.* α·ΔCS = ln(𝒜\_etter/𝒜\_før) per kjøp. Tallet er negativt når forbrukerne taper. Antall kjøp er M/(p̄·(1 − S₀)), så tapet i kroner er

```latex
\Delta W = \frac{M}{1-S_0}\cdot\frac{1-\bar s}{\varepsilon}\cdot\bigl|\ln(\mathcal{A}_{\text{etter}}/\mathcal{A}_{\text{før}})\bigr|
```

- *Kompenserende kostnadsreduksjon* (sats B3 under): α·Δc\* = ln φ, og som andel av snittprisen Δc\*/p̄ = ln φ·(1 − s̄)/ε.
- *Kontrolltall.* Nocke og Schutz (2025): −α·ΔCS ≈ ΔHHI, med andeler av total etterspørsel. Det er ledende orden bare når alle andelene er små, også rivalenes. Grensene etter sats B3 viser hvor langt fra det kan ligge. Tallet vises som kontroll, ikke som resultat.

**Hva sier dette?** Forbrukerne er like godt stilt som før når aggregatet 𝒜 er det samme som før. Da står rivalene stille, og man kan regne direkte ut hvor attraktiv den fusjonerte aktøren må være. Kostnadsreduksjonen som gir det, har en lukket formel; appen trenger ikke søke etter den.

**Sats B3 (kompenserende kostnadsreduksjon, lukket form).** La aktør m være den fusjonerte. Forbrukerne er skadesløse når 𝒜 ≥ 𝒜₀. Ved 𝒜 = 𝒜₀ er de andres x\_g(𝒜₀) uendret, og m må ha

```latex
x_m^* = \mathcal{A}_0 - 1 - \sum_{g\ne m} x_g(\mathcal{A}_0), \qquad S_m^* = \frac{x_m^*}{\mathcal{A}_0}, \qquad \varphi = \frac{x_m^*\,e^{1/(1-S_m^*)}}{T_m}
```

Anta x\_m\* > 0. Ved en ren fusjon holder det alltid, fordi S\_m\* = S\_a + S\_b, men ikke generelt, for eksempel når fusjonen kombineres med salg. En lik reduksjon Δc i marginalkostnaden på alle m sine produkter ganger T\_m med e^(α·Δc), så α·Δc\* = ln φ. φ er den minste faktoren som holder forbrukerne skadesløse: en større faktor gir 𝒜 > 𝒜₀, en mindre gir 𝒜 < 𝒜₀.

> **Bevis.** CS = (1/α)·ln 𝒜, x\_g avhenger bare av 𝒜 og T\_g (del 7.5, steg 2), og identifikasjonen i sats B2 gir T fra S. ∎

*Status: Lean (`logit_compensating`, `xStar_merger`; `compensating` for den felles formen bak logit og CES). Etterprøvd mot rotfinning (`fusjonssimulering.py`, del 3).* Ingen ytre rotfinning trengs; x\_g(𝒜₀) regnes med steg 1 i algoritmen.

**Hvor godt stemmer kontrolltallet?** La S\_a og S\_b være partenes andeler av total etterspørsel før fusjonen, så ΔHHI = 2·S\_a·S\_b. La S\* være andelen den fusjonerte aktøren ville hatt ved det gamle aggregatet 𝒜₀, før rivalene svarer. Sett Δ = S\_a + S\_b − S\*. Δ er hvor mye partenes samlede andel faller når de begynner å sette prisene sammen. Den er av andre orden i andelene, som ΔHHI.

**Nocke–Schutz-grensene (logit).** Ved en fusjon der begge sortimentene består (T\_m = T\_a + T\_b), er

```latex
-\alpha\,\Delta CS \;\ge\; \Delta \;\ge\; \frac{\Delta\mathrm{HHI}}{1 + 2\,(S_a+S_b)}, \qquad (1 - \Delta - \tilde\Phi)\,(-\alpha\,\Delta CS) \;\le\; \Delta
```

Her er Φ̃ = Σ\_g S\_g²/((1 − s\_g¹)² + S\_g), summert over aktørene etter fusjonen. S\_g er andelene ved 𝒜₀, med S\* for den fusjonerte, og s\_g¹ er andelene i den nye likevekten. Er 1 − Δ − Φ̃ > 0, ligger tapet altså mellom Δ og Δ/(1 − Δ − Φ̃).

> **Bevis.** *Δ mot ΔHHI.* Etter sats B2 er T\_f = 𝒜·ρ(S\_f) med ρ(S) = S·e^(1/(1−S)). Ved 𝒜₀ gir T\_m = T\_a + T\_b derfor ρ(S\*) = ρ(S\_a) + ρ(S\_b). Det kan skrives S\* = S\_a·e^(−x\_a) + S\_b·e^(−x\_b), med x = 1/(1 − S\*) − 1/(1 − S) ≥ 0. Da er Δ = S\_a(1 − e^(−x\_a)) + S\_b(1 − e^(−x\_b)). Ulikhetene x/(1 + x) ≤ 1 − e^(−x) ≤ x gir den nedre grensen over, og den øvre Δ ≤ ΔHHI·(2 − S\_a − S\_b)/(2(1 − S\_a − S\_b)(1 − S\_a)(1 − S\_b)).
>
> *Tapet er minst Δ.* Sett 𝒜\* = (1 − Δ)·𝒜₀. Det er 1 pluss summen av x\_g(𝒜₀) over aktørene etter fusjonen. Som i steg 4 i del 7.5 gir det at x\_g er stigende, at 𝒜₁ ≤ 𝒜\*. Dermed er α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − Δ) ≤ −Δ.
>
> *Tapet er høyst Δ/(1 − Δ − Φ̃).* Sett r = 𝒜₀/𝒜₁ ≥ 1, så ln r = −α·ΔCS. Når aggregatet faller, stiger hver aktørs andel. Fra førsteordensbetingelsen i steg 2 er økningen minst (S\_g − S\_g²/((1 − s\_g¹)² + S\_g))·ln r. Utenforandelen stiger fra 1/𝒜₀ til 1/𝒜₁, altså med minst (1/𝒜₀)·ln r, fordi ln r ≤ r − 1. Ved 𝒜₀ summerer andelene etter fusjonen, med utenforandelen, til 1 − Δ. I den nye likevekten summerer de til 1. Økningene summerer altså til Δ, og summen av de nedre grensene er (1 − Δ − Φ̃)·ln r. ∎

*Status: Lean (`delta_lower`, `delta_upper`, `ns_welfare_upper`, `ns_welfare_lower`, og `ns_bounds` for alt samlet i likevektene før og etter).*

**Ledende orden.** Utvikles tapet i andelene, er

```latex
-\alpha\,\Delta CS \;=\; \Delta\mathrm{HHI}\cdot\Bigl(1 + \frac{S_a+S_b}{4} + \sum_{g\ne a,b} S_g^2\Bigr) + O(s_{\max}^4)
```

der s\_max er den største andelen. Utviklingen er analytisk og ikke formalisert. Den viser at −α·ΔCS ≈ ΔHHI er ledende orden bare når *alle* andelene er små. Det siste leddet er HHI blant rivalene, så en stor rival gjør tilnærmingen dårlig også for en liten fusjon. Eksempel: to aktører à 5 % fusjonerer, fire rivaler har 20 % hver, og S₀ = 10 %. Da er ΔHHI = 0,0050 og det eksakte tapet 0,0064, så forholdet er 0,78. I CES er proporsjonalitetsfaktoren hos Nocke og Schutz (σ − 1)/σ, ikke 1. Den varianten er heller ikke formalisert.

### B.3 CES-Bertrand med utenforalternativ

**Antakelser.** Etterspørsel q\_j = a\_j·p\_j^(−σ)·Y/H med H = 1 + Σ a\_j·p\_j^(1−σ), fast utgift Y på sektoren, konstante marginalkostnader og σ > 1 (del 7.5). Andelene er utgiftsandeler.

**Inndata.** Andelene s\_f, S₀, substitusjonselastisiteten σ og M. Er en egenpriselastisitet ε kjent i stedet, gir e\_f = σ − (σ − 1)·S\_f, vektet med andelene, σ = (ε − s̄)/(1 − s̄) (`ces_sigma_calibration`).

**Kalibrering.** S\_f = s\_f·(1 − S₀), H₀ = 1/S₀, L\_f = 1/(σ − (σ − 1)·S\_f) og T\_f = S\_f·H₀/(1 − L\_f)^(σ−1). Identifikasjon og entydighet følger som i sats B2 (del 7.5, CES). *Status: Lean (`ces_calibration`, `ces_equilibrium_existsUnique`; `ces_best_response` for beste respons).*

**Algoritme.**

1. For gitt H og type T: finn S i (0, 1) der ψ(S) = ln T + (σ − 1)·\[ln(σ − 1) + ln(1 − S) − ln(σ − (σ − 1)·S)\] − ln H − ln S = 0. ψ er strengt avtakende fra +∞ til −∞.
2. Finn H i (1, 1 + Σ T\_f·((σ − 1)/σ)^(σ−1)) der G(H) = Σ\_f S\_f(H) + 1/H − 1 = 0. G er strengt avtakende, positiv i 1 og negativ i øvre ende, fordi 1 − L\_f ≤ (σ − 1)/σ.

**Utdata.**

- *Prisendring,* relativ: p\_etter/p\_før = (1 − L\_før)/(1 − L\_etter), for de fusjonerte produktene med felles L\_m,etter.
- *Konsumentoverskudd.* (σ − 1)·Δ ln V = ln(H\_etter/H\_før). Med Y = M/(1 − S₀) er tapet, målt som kompenserende variasjon,

```latex
\Delta W = Y\left[\left(\frac{H_{\text{før}}}{H_{\text{etter}}}\right)^{1/(\sigma-1)} - 1\right]
```

- *Kompenserende kostnadsreduksjon.* Som i sats B3: S\_m\* = 1 − 1/H₀ − Σ\_(g≠m) S\_g(H₀), L\_m\* = 1/(σ − (σ − 1)·S\_m\*), T\* = H₀·S\_m\*/(1 − L\_m\*)^(σ−1) og φ = T\*/T\_m. En proporsjonal kostnadsreduksjon δ ganger T med (1 − δ)^(1−σ), så δ = 1 − φ^(−1/(σ−1)), som andel av marginalkostnaden. Det krever S\_m\* > 0, som alltid holder ved en ren fusjon. *Status: Lean (`ces_compensating`).*

### B.4 Eksempler for testing

*Tabellen er referansetallene som motorens tester kontrollerer mot. Den viser også hvor mye formvalget betyr.*

Distribusjonsleddet fra del 10: andeler 40, 30, 20 og 10 %. Aktør 3 og 4 fusjonerer, M = 1 000 mill. kr. Tallene er regnet med `fusjonssimulering.py` og er referanse for motorens tester. Prisendringer er i prosent.

| Utdata | Cournot, ε = 2 | Logit, S₀ = 0,10, ε = 2 | CES, S₀ = 0,10, σ = 3 |
| --- | --- | --- | --- |
| Hjelpestørrelser | c = (0,800; 0,850; 0,900; 0,950) | s̄ = 0,270; 𝒜₀ = 10,000; 𝒜₁ = 9,503 | H₀ = 10,000; H₁ = 9,693 |
| Velferd per kjøp (negativt = tap) | – | α·ΔCS = −0,051 | (σ − 1)·Δ ln V = −0,031 |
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

Logit-raden viser hvorfor Nocke–Schutz-tallet bare er kontroll: for en fusjon av 18 og 9 % av total etterspørsel er det eksakte tapet 0,051 mot tilnærmingens 0,032. Tilnærmingen undervurderer her tapet. Grensene i B.2 holder: Δ = 0,0329 ≤ 0,0510 ≤ Δ/(1 − Δ − Φ̃) = 0,0519.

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
- Hart, P. E. (1971): «Entropy and Other Measures of Concentration», *Journal of the Royal Statistical Society, Series A* 134, 73–85. [doi:10.2307/2343975](https://doi.org/10.2307/2343975)
- Hannah, L. og J. A. Kay (1977): *Concentration in Modern Industry: Theory, Measurement and the U.K. Experience*. Macmillan. ISBN 9780333190821.
- Adelman, M. A. (1969): «Comment on the "H" Concentration Measure as a Numbers-Equivalent», *Review of Economics and Statistics* 51(1), 99–101. [doi:10.2307/1926955](https://doi.org/10.2307/1926955)
- Rényi, A. (1961): «On Measures of Entropy and Information», *Proceedings of the Fourth Berkeley Symposium on Mathematical Statistics and Probability*, bind 1, 547–561. University of California Press. [projecteuclid.org](https://projecteuclid.org/euclid.bsmsp/1200512181)
- Faddeev, D. K. (1956): «On the Concept of Entropy of a Finite Probabilistic Scheme», *Uspekhi Matematicheskikh Nauk* 11(1), 227–231. På russisk. [mathnet.ru](https://www.mathnet.ru/eng/rm7756)
- Finkelstein, M. O. og R. M. Friedberg (1967): «The Application of an Entropy Theory of Concentration to the Clayton Act», *Yale Law Journal* 76(4), 677–717. [doi:10.2307/795029](https://doi.org/10.2307/795029)
- Stigler, G. J. (1967): «Comment», *Yale Law Journal* 76(4), 718–720. [doi:10.2307/795030](https://doi.org/10.2307/795030)
- Riso, L. og M. G. Zoia (2026): «Structural Concentration in Weighted Networks: A Class of Topology-Aware Indices», [arXiv:2603.21918](https://arxiv.org/abs/2603.21918).

**Markup og markedsstruktur**

- Cowling, K. og M. Waterson (1976): «Price-Cost Margins and Market Structure», *Economica* 43(171), 267–274. [doi:10.2307/2553125](https://doi.org/10.2307/2553125)
- Bresnahan, T. F. (1989): «Empirical Studies of Industries with Market Power», i R. Schmalensee og R. D. Willig (red.), *Handbook of Industrial Organization*, bind 2, 1011–1057. North-Holland. [doi:10.1016/S1573-448X(89)02005-4](https://doi.org/10.1016/S1573-448X%2889%2902005-4)
- Anderson, S. P., A. de Palma og J.-F. Thisse (1992): *Discrete Choice Theory of Product Differentiation*. MIT Press. ISBN 9780262011280.
- Caplin, A. og B. Nalebuff (1991): «Aggregation and Imperfect Competition: On the Existence of Equilibrium», *Econometrica* 59(1), 25–59. [doi:10.2307/2938239](https://doi.org/10.2307/2938239)
- Nocke, V. og N. Schutz (2018): «Multiproduct-Firm Oligopoly: An Aggregative Games Approach», *Econometrica* 86(2), 523–557. [doi:10.3982/ECTA14720](https://doi.org/10.3982/ECTA14720)
- Nocke, V. og N. Schutz (2025): «An Aggregative Games Approach to Merger Analysis in Multiproduct-Firm Oligopoly», *RAND Journal of Economics* 56(3), 233–250. [doi:10.1111/1756-2171.12500](https://doi.org/10.1111/1756-2171.12500)
- Anderson, S. P., N. Erkal og D. Piccinin (2020): «Aggregative Games and Oligopoly Theory: Short-Run and Long-Run Analysis», *RAND Journal of Economics* 51(2), 470–495. [doi:10.1111/1756-2171.12322](https://doi.org/10.1111/1756-2171.12322)
- Demsetz, H. (1973): «Industry Structure, Market Rivalry, and Public Policy», *Journal of Law and Economics* 16(1), 1–9. [doi:10.1086/466752](https://doi.org/10.1086/466752)
- Atkeson, A. og A. Burstein (2008): «Pricing-to-Market, Trade Costs, and International Relative Prices», *American Economic Review* 98(5), 1998–2031. [doi:10.1257/aer.98.5.1998](https://doi.org/10.1257/aer.98.5.1998)
- Dhyne, E., A. K. Kikkawa og G. Magerman (2022): «Imperfect Competition in Firm-to-Firm Trade», *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013)
- Azar, J., M. C. Schmalz og I. Tecu (2018): «Anticompetitive Effects of Common Ownership», *Journal of Finance* 73(4), 1513–1565. [doi:10.1111/jofi.12698](https://doi.org/10.1111/jofi.12698)

**Fusjonssimulering**

- Salant, S. W., S. Switzer og R. J. Reynolds (1983): «Losses from Horizontal Merger: The Effects of an Exogenous Change in Industry Structure on Cournot-Nash Equilibrium», *Quarterly Journal of Economics* 98(2), 185–199. [doi:10.2307/1885620](https://doi.org/10.2307/1885620)
- Farrell, J. og C. Shapiro (1990): «Horizontal Mergers: An Equilibrium Analysis», *American Economic Review* 80(1), 107–126. [RePEc](https://ideas.repec.org/a/aea/aecrev/v80y1990i1p107-26.html)
- Werden, G. J. og L. M. Froeb (1994): «The Effects of Mergers in Differentiated Products Industries: Logit Demand and Merger Policy», *Journal of Law, Economics, and Organization* 10(2), 407–426. [doi:10.1093/oxfordjournals.jleo.a036857](https://doi.org/10.1093/oxfordjournals.jleo.a036857)
- Nocke, V. og M. D. Whinston (2022): «Concentration Thresholds for Horizontal Mergers», *American Economic Review* 112(6), 1915–1948. [doi:10.1257/aer.20201038](https://doi.org/10.1257/aer.20201038)
- Werden, G. J. (1996): «A Robust Test for Consumer Welfare Enhancing Mergers among Sellers of Differentiated Products», *Journal of Industrial Economics* 44(4), 409–413. [doi:10.2307/2950522](https://doi.org/10.2307/2950522)

**Vertikale forhold**

- Spengler, J. J. (1950): «Vertical Integration and Antitrust Policy», *Journal of Political Economy* 58(4), 347–352. [doi:10.1086/256964](https://doi.org/10.1086/256964)
- Greenhut, M. L. og H. Ohta (1979): «Vertical Integration of Successive Oligopolists», *American Economic Review* 69(1), 137–141. [RePEc](https://ideas.repec.org/a/aea/aecrev/v69y1979i1p137-41.html)
- Salinger, M. A. (1988): «Vertical Mergers and Market Foreclosure», *Quarterly Journal of Economics* 103(2), 345–356. [doi:10.2307/1885117](https://doi.org/10.2307/1885117)
- Ordover, J. A., G. Saloner og S. C. Salop (1990): «Equilibrium Vertical Foreclosure», *American Economic Review* 80(1), 127–142. [RePEc](https://ideas.repec.org/a/aea/aecrev/v80y1990i1p127-42.html)
- Hart, O. og J. Tirole (1990): «Vertical Integration and Market Foreclosure», *Brookings Papers on Economic Activity: Microeconomics* 1990, 205–286. [doi:10.2307/2534783](https://doi.org/10.2307/2534783)
- Rey, P. og J. Tirole (2007): «A Primer on Foreclosure», i M. Armstrong og R. Porter (red.), *Handbook of Industrial Organization*, bind 3, 2145–2220. North-Holland. [doi:10.1016/S1573-448X(06)03033-0](https://doi.org/10.1016/S1573-448X%2806%2903033-0)
- Moresi, S. og S. C. Salop (2013): «vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers», *Antitrust Law Journal* 79(1), 185–214. Arbeidsnotatversjon: [doi:10.2139/ssrn.2085999](https://doi.org/10.2139/ssrn.2085999).
- Moresi, S. og S. C. Salop (2021): «When Vertical Is Horizontal: How Vertical Mergers Lead to Increases in "Effective Concentration"», *Review of Industrial Organization* 59(2), 177–204. [doi:10.1007/s11151-021-09827-w](https://doi.org/10.1007/s11151-021-09827-w)
- O'Brien, D. P. og S. C. Salop (2000): «Competitive Effects of Partial Ownership: Financial Interest and Corporate Control», *Antitrust Law Journal* 67, 559–614. [scholarship.law.georgetown.edu](https://scholarship.law.georgetown.edu/facpub/209)
- Gans, J. S. (2007): «Concentration-Based Merger Tests and Vertical Market Structure», *Journal of Law and Economics* 50(4), 661–681. [doi:10.1086/519819](https://doi.org/10.1086/519819)
- Kadner-Graziano, A. S. (2025): «Vertical Mergers without Foreclosure», *Journal of Economics & Management Strategy* 34(2), 593–611. [doi:10.1111/jems.12611](https://doi.org/10.1111/jems.12611)
- Sheu, G. og C. Taragin (2021): «Simulating Mergers in a Vertical Supply Chain with Bargaining», *RAND Journal of Economics* 52(3), 596–632. [doi:10.1111/1756-2171.12385](https://doi.org/10.1111/1756-2171.12385)

* Galbraith, J. K. (1952): *American Capitalism: The Concept of Countervailing Power*. Houghton Mifflin.
* Horn, H. og A. Wolinsky (1988): «Bilateral Monopolies and Incentives for Merger», *RAND Journal of Economics* 19(3), 408–419. [doi:10.2307/2555664](https://doi.org/10.2307/2555664)
* Dobson, P. W. og M. Waterson (1997): «Countervailing Power and Consumer Prices», *Economic Journal* 107(441), 418–430. [doi:10.1111/j.0013-0133.1997.167.x](https://doi.org/10.1111/j.0013-0133.1997.167.x)

- Rasmusen, E. B., J. M. Ramseyer og J. S. Wiley Jr. (1991): «Naked Exclusion», *American Economic Review* 81(5), 1137–1145. [RePEc](https://ideas.repec.org/a/aea/aecrev/v81y1991i5p1137-45.html)
- Segal, I. R. og M. D. Whinston (2000): «Naked Exclusion: Comment», *American Economic Review* 90(1), 296–309. [doi:10.1257/aer.90.1.296](https://doi.org/10.1257/aer.90.1.296)

**Velferd, ruting og maks-entropi**

- Small, K. A. og H. S. Rosen (1981): «Applied Welfare Economics with Discrete Choice Models», *Econometrica* 49(1), 105–130. [doi:10.2307/1911129](https://doi.org/10.2307/1911129)
- Eaton, J. og S. Kortum (2002): «Technology, Geography, and Trade», *Econometrica* 70(5), 1741–1779. [doi:10.1111/1468-0262.00352](https://doi.org/10.1111/1468-0262.00352)
- Antràs, P. og A. de Gortari (2020): «On the Geography of Global Value Chains», *Econometrica* 88(4), 1553–1598. [doi:10.3982/ECTA15362](https://doi.org/10.3982/ECTA15362)
- Wilson, A. G. (1970): *Entropy in Urban and Regional Modelling*. Pion. ISBN 9780850860214.
- Sinkhorn, R. (1964): «A Relationship Between Arbitrary Positive Matrices and Doubly Stochastic Matrices», *Annals of Mathematical Statistics* 35(2), 876–879. [doi:10.1214/aoms/1177703591](https://doi.org/10.1214/aoms/1177703591)
- Csiszár, I. (1975): «I-Divergence Geometry of Probability Distributions and Minimization Problems», *Annals of Probability* 3(1), 146–158. [doi:10.1214/aop/1176996454](https://doi.org/10.1214/aop/1176996454)
- Galichon, A. (2016): *Optimal Transport Methods in Economics*. Princeton University Press. ISBN 9780691172767.

* Ford, L. R. Jr. og D. R. Fulkerson (1956): «Maximal Flow Through a Network», *Canadian Journal of Mathematics* 8, 399–404. [doi:10.4153/CJM-1956-045-5](https://doi.org/10.4153/CJM-1956-045-5)

**Informasjonsteori, nettverksanalyse og mangfold**

- Cover, T. M. og J. A. Thomas (2006): *Elements of Information Theory*, 2. utg. Wiley. [doi:10.1002/047174882X](https://doi.org/10.1002/047174882X)
- Ulanowicz, R. E. og J. S. Norden (1990): «Symmetrical Overhead in Flow Networks», *International Journal of Systems Science* 21(2), 429–437. [doi:10.1080/00207729008910372](https://doi.org/10.1080/00207729008910372)
- Ulanowicz, R. E. (2004): «Quantitative Methods for Ecological Network Analysis», *Computational Biology and Chemistry* 28(5–6), 321–339. [doi:10.1016/j.compbiolchem.2004.09.001](https://doi.org/10.1016/j.compbiolchem.2004.09.001)
- Jost, L. (2007): «Partitioning Diversity into Independent Alpha and Beta Components», *Ecology* 88(10), 2427–2439. [doi:10.1890/06-1736.1](https://doi.org/10.1890/06-1736.1)

**Identifikasjon fra strømmer**

- Goodman, L. A. (1968): «The Analysis of Cross-Classified Data: Independence, Quasi-Independence, and Interactions in Contingency Tables with or without Missing Entries», *Journal of the American Statistical Association* 63(324), 1091–1131. [doi:10.1080/01621459.1968.10480916](https://doi.org/10.1080/01621459.1968.10480916)
- Abowd, J. M., F. Kramarz og D. N. Margolis (1999): «High Wage Workers and High Wage Firms», *Econometrica* 67(2), 251–333. [doi:10.1111/1468-0262.00020](https://doi.org/10.1111/1468-0262.00020)
- Anderson, J. E. og E. van Wincoop (2003): «Gravity with Gravitas: A Solution to the Border Puzzle», *American Economic Review* 93(1), 170–192. [doi:10.1257/000282803321455214](https://doi.org/10.1257/000282803321455214)
- Choo, E. og A. Siow (2006): «Who Marries Whom and Why», *Journal of Political Economy* 114(1), 175–201. [doi:10.1086/498585](https://doi.org/10.1086/498585)

**Regelverk**

- Europakommisjonen (2026): [*Guidelines on the assessment of mergers under Council Regulation (EC) No 139/2004*](https://competition-policy.ec.europa.eu/mergers/new-merger-guidelines_en), C(2026) 8802 final, 7. desember 2026. Pkt. 67–69, 131–133 og 223.
