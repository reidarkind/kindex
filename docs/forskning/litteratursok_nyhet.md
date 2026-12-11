# Litteratursøk: hva er nytt med K-index?

Desember 2026.

Notatet vurderer om K-index og Kindex kan bære en doktorgrad (dr.philos. eller ph.d.) i industriøkonomi. Spørsmålet er hva som er nytt, og hva andre har gjort før. Notatet er skrevet for å finne svakheter, ikke for å berolige.

**Hvordan søket er gjort.** Vi har søkt i OpenAlex, Crossref, arXiv (API), RePEc/IDEAS og på åpent nett. Semantic Scholar avviste søkene våre (for mange forespørsler), og Google Scholar kan ikke søkes maskinelt. Søkeordene dekket entropi og konsentrasjon, vertikal konsentrasjon og «vertical HHI», nettverkskonsentrasjon, gjensidig informasjon i nettverk, økologisk nettverksanalyse («ascendency»), maks-entropi og optimal transport, gravitasjonsmodeller, vertikale fusjonsverktøy, sammenhengen mellom konsentrasjon og markup, formalisering i bevisassistenter og etterkontroll av fusjoner.

**Hva vi har lest.** For de fleste verk har vi lest sammendraget og kontrollert metadata. Noen få har vi lest mer av: Moresi og Salops kommentar fra 2020, Hendricks og McAfee (2010), CMAs rapport fra 2026 og innholdslisten i EconCSLib. Gans (2007) har vi bare lest sammendraget av. Selve formelen for hans vertikale HHI har vi ikke sett. Det er et hull som bør tettes før en artikkel sendes inn.

**Referansene.** Hver referanse i del 6 er slått opp og kontrollert mot forfatter, år, tittel og tidsskrift. Merkingen sier hvordan.

---

## 1. Sammendrag

**Kort svar.** Byggesteinene i K-index er kjente. Entropi som konsentrasjonsmål er over 50 år gammelt. Kjederegelen h\_t = H\_t − I\_t er standard informasjonsteori. Den samme dekomponeringen brukes i økologi (Ulanowicz, Jost). Maks-entropi-koblingen er Wilsons transportmodell og Sinkhorn-skalering. Identifikasjonen av friksjon er matematisk den samme som i log-lineære modeller og gravitasjonsmodeller. Fusjonssimuleringen er standard.

Det vi *ikke* har funnet, er noen som bruker entropien over veier gjennom en verdikjede som konsentrasjonsmål i konkurransepolitikk. Vi har heller ikke funnet noen som deler kjedekonsentrasjonen i ledd med gjensidig informasjon og knytter hvert ledd til et markup-gulv. Det nye ligger altså i kombinasjonen, tolkningen og bruken, ikke i matematikken.

Det finnes tre nære naboer i industriøkonomien som en fagfelle vil trekke frem:

- Gans (2007) lager en «vertikal HHI» for kjeder med flere ledd og vertikal integrasjon.
- Moresi og Salop (2021) viser at vertikale fusjoner gir økt «effektiv konsentrasjon» nedstrøms uten at andelene endres, og lager et mål for det (dHHI).
- Dhyne, Kikkawa og Magerman (2022) lar markup avhenge av leverandørens andel av hver kundes innkjøp. Det er det samme som det kundemøtte HHI-et i sats 7.

**Dom per påstand.**

| # | Påstand | Dom | Hovedgrunn |
| --- | --- | --- | --- |
| 1 | K som entropi over veier, med maks-entropi-kobling | **delvis ny / ny kombinasjon** | Veientropi (Ekroot og Cover), maks-entropi-kobling (Wilson, Sinkhorn) og entropi som konsentrasjonsmål (Hart, Theil) er kjent hver for seg. Ingen bruker dem samlet som mål på kjedekonsentrasjon. |
| 2 | Leddvis dekomponering K = Σ h\_t og markup-gulv | **delvis ny / ny kombinasjon** | Identiteten er kjederegelen. Den finnes som Theil-dekomponering, Jost' alfa–beta-oppdeling og Ulanowicz' AMI. Budskapet om at bindinger øker effektiv konsentrasjon uten å endre andeler finnes hos Moresi og Salop. Selve gulvene e^(−h\_t) og (T/ε)e^(−K/T) har vi ikke funnet andre steder, men de er enkle følger av Jensen og AM–GM. |
| 3 | Lukkingspotensialet Λ(s) og lukking med prisrespons | **delvis ny** | Ulikheten I ≤ Λ(s) er en standard informasjonsulikhet. Bruken som mål på trusselen om lukking har vi ikke funnet. Sats 17 bygger på aggregative spill (Nocke og Schutz) og ligger nær kjente resultater om at utgang reduserer konsumentoverskuddet. |
| 4 | Identifikasjon av friksjon fra strømmer | **kjent** | Kryssforhold (oddsforhold), skalering opp til rader og kolonner og identifikasjon innen sammenhengende komponenter er kjent fra log-lineære modeller (Goodman 1968), gravitasjonsmodeller (Anderson og van Wincoop 2003), matching (Choo og Siow 2006) og arbeidsmarkedsdata (Abowd, Kramarz og Margolis 1999). Anvendelsen på lukking i verdikjeder er ny, men forskningsbidraget er lite. |
| 5 | Fusjonssimulering og terskler for K | **kjent** (simulering), **ny kombinasjon** (integrasjon i ett verktøy) | Logit-, CES- og Cournot-simulering er standard. Oversettelsen ln(1/HHI) er triviell. Nocke og Whinston (2022) argumenterer for terskler på *endringen* i HHI, ikke nivået. |
| 6 | Maskinbevis i Lean 4 | **delvis ny** | Vi har ikke funnet maskinbevis av industriøkonomiske resultater (Cournot, markup, fusjon). Formalisering av økonomi finnes for sosiale valg, auksjoner og matching. Shannon-entropi er formalisert i Lean før (PFR-prosjektet). Formalisering av egne artikler er en voksende praksis (EconCSLib, 2026). |
| 7 | Etterkontroll av 27 saker i tre lag | **delvis ny** | Etterkontroll av fusjoner og screeningmetoder er et stort felt (Kwoka, Ashenfelter og Hosken, Garmon, Bhattacharya mfl.). Å teste et kjedemål på saker, særlig nordiske, er nytt. Slik det står nå, holder det ikke som forskningsbevis: utvalget er lite, utfallene er kodet av utvikleren, og regelen er laget med kjennskap til utfallene. |

**Holder det til en doktorgrad?** Trolig ja, som en artikkelbasert avhandling, men ikke slik materialet står i dag. Teorien alene vil mange fagfeller lese som «kjederegelen og Jensen, med nye navn». Det som mangler, er bevis for at K-index forklarer noe HHI ikke forklarer: priser, marginer eller fusjonsutfall. Med én god empirisk artikkel og en skikkelig posisjonering mot Gans, Moresi og Salop og Ulanowicz er det et realistisk løp. Lean-delen og saksbiblioteket kan bli egne artikler, men de bærer ikke avhandlingen alene.

---

## 2. Per påstand

### 2.1 K som entropi over veier

**Nærmeste arbeider.**

- **Entropi som konsentrasjonsmål.** Hart (1971) sammenligner entropi med andre konsentrasjonsmål. Horowitz og Horowitz (1968) brukte entropi og Markov-prosesser i en konkurranseanalyse av bryggeribransjen. Finkelstein og Friedberg (1967) foreslo allerede i 1967 en entropiteori for konsentrasjon i fusjonssaker etter Clayton Act. Jacquemin og Berry (1979) brukte entropi med dekomponering i grupper for å måle diversifisering. Encaoua og Jacquemin (1980) knytter monopolgrad til konsentrasjonsindekser.
- **Entropi over stier i en Markov-kjede.** Ekroot og Cover (1993) regner ut entropien til tilfeldige stier (trajektorier) i en Markov-kjede. Tutzauer (2007) bruker entropi over stibasert strøm som sentralitetsmål i nettverk.
- **Entropi i strømnettverk.** Ulanowicz' økologiske nettverksanalyse (Ulanowicz 1986; Rutledge, Basore og Mulholland 1976; Ulanowicz og Norden 1990) måler hvor organisert et strømnettverk er. Målet er den gjennomsnittlige gjensidige informasjonen (AMI) mellom hvor en strømenhet kommer fra og hvor den går. Zorach og Ulanowicz (2003) gjør det om til et effektivt antall «roller». Metoden er brukt på økonomier: Goerner, Lietaer og Ulanowicz (2009), Kharrazi mfl. (2013) og Huang og Ulanowicz (2014, kryssløpstabeller for Beijing). Disse måler bærekraft og robusthet, ikke markedsmakt.
- **Maks-entropi-kobling.** Wilson (1967) utleder transportmodeller med doble randbetingelser fra maks-entropi. Sinkhorn (1964) og Csiszár (1975) gir skaleringen og geometrien. Idel (2016) oppsummerer når skaleringen finnes med nuller i matrisen, altså døde lenker. Rekonstruksjon av forsyningsnettverk med maks-entropi er et eget felt (Cimini mfl. 2019; Mungo mfl. 2024).
- **Konsentrasjon i nettverk og kjeder.** Riso og Zoia (2026) lager en topologibevisst konsentrasjonsindeks. Den er en kvadratisk form over lenker, ikke en entropi over veier. Alves mfl. (2018) måler entropi i fordelingen av handelsstrømmer i flerlagsnettverk fra kryssløpsdata. CMA (2026) studerer markedsmakt i britiske forsyningskjeder med sentralitet, kjedelengde og HHI per sektor. CMA påpeker selv at HHI innen en sektor ikke sier noe om markedsmakten gjennom hele kjeden.
- **Produksjonsnettverk.** Acemoglu mfl. (2012), Carvalho (2014) og Baqaee og Farhi (2020) viser hvordan sjokk og markup forplanter seg gjennom kryssløpsnettverk. De måler ikke konsentrasjon over veier.
- **Vertikal konsentrasjon.** Gans (2007) utleder en «vertikal Hirschman–Herfindahl-indeks» fra en forhandlingsmodell med integrasjon. Hendricks og McAfee (2010) utleder en modifisert HHI for bilateralt oligopol.

**Hvordan K-index skiller seg.** K er en entropi over hele veien fra råvare til forbruker, satt sammen ledd for ledd med en maks-entropi-kobling under kjente bindinger. Ingen av arbeidene over gjør dette. Ulanowicz-tradisjonen er nærmest i matematikken, men måler ett nettverk under ett og har ingen kobling til markup eller lukking. Gans og Hendricks–McAfee er nærmest i formålet, men bygger på HHI og en bestemt atferdsmodell.

**Hvor sterk er forskjellen?** Middels. Matematikken er kjent, og en fagfelle vil se det. Det forsvarbare bidraget er (a) å definere kjedekonsentrasjon som veientropi og (b) å vise hva den garanterer om markup og velferd. K-index må forklare hvorfor den er bedre enn Gans' vertikale HHI. Det krever at noen leser Gans (2007) i fulltekst og sammenligner formlene.

### 2.2 Leddvis dekomponering og markup-gulv

**Nærmeste arbeider.**

- **Identiteten.** h\_t = H\_t − I\_t er kjederegelen for entropi. I ulikhetslitteraturen er det Theils dekomponering i «innen» og «mellom» grupper (Cowell 2006). I økologi viser Jost (2007) at Shannon-entropien er det eneste vanlige diversitetsmålet som deler seg i uavhengige alfa- og betakomponenter når gruppene har ulik vekt. I effektive tall er gamma = alfa × beta. I vår lesning svarer det nøyaktig til e^(H\_t) = e^(h\_t) · e^(I\_t): e^(h\_t) er alfa (effektive leverandører per kunde), og e^(I\_t) er beta (effektivt antall ulike leverandørporteføljer). Jost' argument for Shannon er det samme som artikkelens argument fra Faddeev.
- **Nasjonal mot lokal konsentrasjon.** Rossi-Hansberg, Sarte og Trachter (2021) viser at nasjonal og lokal konsentrasjon kan gå hver sin vei. Strukturen er den samme: H\_t er «nasjonal», h\_t er «lokal» sett fra kunden.
- **Markup per kunde.** Dhyne, Kikkawa og Magerman (2022) dokumenterer med belgiske data for alle handler mellom foretak at markup stiger med leverandørens andel av kundens innkjøp. De estimerer en modell med markup per par. Det er sats 7 sin antakelse («leverandørene konkurrerer om hver kunde for seg»), estimert. Alviarez mfl. (2023) utvider dette til makt på begge sider med forhandling.
- **HHI og markup.** Cowling og Waterson (1976) gir Lerner = HHI/ε under Cournot. Hendricks og McAfee (2010) gir en modifisert HHI når kjøperne har makt.
- **Effektiv konsentrasjon fra vertikale bindinger.** Moresi og Salop (2021; kommentar til de amerikanske retningslinjene i 2020) viser at en vertikal fusjon med risiko for innsatslukking gir økt «effektiv konsentrasjon» nedstrøms, selv om ingen andel endres. De lager et mål, dHHI, via vGUPPI og den modifiserte HHI-en for delvis eierskap (O'Brien og Salop 2000). Dette er det samme budskapet som artikkelens hovedeksempel i del 1 og 6.3.

**Hvordan K-index skiller seg.** K-index gjør bindingen synlig gjennom en ren strukturell størrelse, I\_t, som ikke trenger diversjonsrater eller marginer. Gulvet e^(−h\_t) holder for enhver markup-funksjon som er stigende og konveks, ikke bare i én modell. Kjedegulvet (T/ε)e^(−K/T) samler leddene i ett tall. Vi har ikke funnet disse gulvene publisert.

**Hvor sterk er forskjellen?** Svak til middels. Identiteten er kjent. Gulvene følger av Jensen, HHI ≥ e^(−H) og AM–GM, og en teoretiker vil kalle dem enkle. Kjedegulvet er dessuten løst når leddene er ulike (del 5.3), og bindingen virker bare gjennom antakelsen om kundevis konkurranse. Det sterkeste argumentet er robusthet på tvers av konkurranseformer og at målet trenger lite data. Det må vises at det betyr noe i praksis, og at det fanger det dHHI fanger, med mindre data.

### 2.3 Lukkingspotensialet Λ(s)

**Nærmeste arbeider.**

- Ulikheten I(X;Y) ≤ H(f(X)), her med en binær f, er standard informasjonsteori.
- Lukkingsteorien: Ordover, Saloner og Salop (1990), Rey og Tirole (2007), Inderst og Valletti (2011).
- Lukking med prisrespons i logit og CES: aggregative spill (Caplin og Nalebuff 1991; Nocke og Schutz 2018; Anderson, Erkal og Piccinin 2020). Log-sum-formelen for konsumentoverskudd er Small og Rosen (1981).

**Hvordan K-index skiller seg.** Λ(s) gir et tak på hvor mye én aktør kan senke K alene, i samme enhet som K, og gjelder begge retninger (selger og kjøper). Vi har ikke funnet et tilsvarende mål. Sats 17 (tapet med prisrespons er minst fastpristapet når hele aktører stenges ute) er et ryddig resultat. Det ligger nær kjent komparativ statikk i aggregative spill, der utgang hever prisene til de gjenværende.

**Hvor sterk er forskjellen?** Middels for Λ som *mål*, svak for matematikken. Sats 17 må sjekkes mot Anderson, Erkal og Piccinin (2020) og Nocke og Schutz (2018) før den kalles ny. Den kan stå der som et spesialtilfelle.

### 2.4 Identifikasjon av friksjon

**Nærmeste arbeider.**

- **Log-lineære modeller.** Goodman (1968) behandler uavhengighet og kvasi-uavhengighet i krysstabeller med strukturelle nuller. Produktformen u\_i A\_ij v\_j og oddsforholdet (kryssforholdet) er kjernen der.
- **Gravitasjonsmodeller.** Anderson og van Wincoop (2003) lager en teoretisk gravitasjonsligning der handelen mellom to land avhenger av alle lands handelskostnader (multilateral motstand). Det svarer til u\_i og v\_j. Head og Mayer (2014) oppsummerer estimering med eksportør- og importøreffekter.
- **Matching og optimal transport.** Choo og Siow (2006) og Galichon og Salanié (2022) identifiserer gevinsten av et par fra observerte matchingstrømmer. Galichon (2016; 2021) viser sammenhengen med entropiregularisert optimal transport og gravitasjonsmodellen. Gaskin mfl. (2024) lærer kostnadsfunksjonen i et optimalt transportproblem fra handelsdata.
- **Sammenhengende komponenter.** At rad- og kolonneeffekter bare er identifisert innen sammenhengende deler av en todelt graf, er velkjent fra litteraturen om arbeider- og foretakseffekter som startet med Abowd, Kramarz og Margolis (1999).

**Hvordan K-index skiller seg.** Anvendelsen: friksjon på lenker mellom ledd i en verdikjede, tolket som en kilekostnad mot ankerlenker, og brukt kontrafaktisk for lukking. Ankertesten rundt sykler er en ryddig praktisk regel.

**Hvor sterk er forskjellen?** Svak. Sats 19 og 20 er kjent matematikk. De bør presenteres som anvendelse med henvisning til litteraturen, ikke som egne bidrag. Gjør man det ikke, er dette den delen som lettest gir avslag.

### 2.5 Fusjonssimulering og terskler

**Nærmeste arbeider.** Werden og Froeb (1994) for logit-simulering. Nocke og Schutz (2018; 2025) for aggregative spill og sammenhengen mellom ΔHHI og velferd. Koh (2024) utleder også forholdet mellom velferdstap og ΔHHI i logit og CES. Nocke og Whinston (2022) viser at screening bør se på endringen i HHI og ikke nivået. Björnerstedt og Verboven (2016) og Peters (2006) tester hvor godt simulering treffer. For vertikale fusjoner: Moresi og Salop (vGUPPI, 2012), Rogerson (2020), Sheu og Taragin (2021) og Boshoff mfl. (2025) om modellvalg i forhandlingsmodeller. De amerikanske retningslinjene fra 2023 er gjeldende ramme.

**Hvordan K-index skiller seg.** Kindex samler simulering, kjedemål og terskler i ett åpent verktøy, og merker hvert tall som identitet, grense eller modellanslag. Det er god praksis, men ikke forskning i seg selv.

**Hvor sterk er forskjellen?** Svak som forskning, sterk som verktøy. Nivåtersklene på h\_t går dessuten mot Nocke og Whinstons argument for endringsterskler. Det må drøftes.

### 2.6 Maskinbevis i Lean 4

**Nærmeste arbeider.**

- Sosiale valg i Isabelle/HOL (Nipkow 2009) og datamaskinstøttede bevis for Arrows teorem (Tang og Lin 2009).
- Auksjonsteori i Isabelle (Caminati mfl. 2015) og en innføring for økonomer i *Journal of Mathematical Economics* (Kerber, Lange og Rowat 2016).
- EconCSLib (Garg 2026; Bei mfl. 2026): et Lean 4-bibliotek for økonomi og beregning, med 20 formaliserte artikler og om lag én million linjer. Listen dekker matching, auksjoner, sosiale valg, køer og anbefalingssystemer. Vi fant ingen industriøkonomi der: ikke Cournot, markup, konsentrasjon eller fusjoner.
- Shannon-entropi og entropiulikheter er formalisert i Lean i PFR-prosjektet (Gowers, Green, Manners og Tao 2023).

**Hvordan K-index skiller seg.** Så langt vi har funnet, er Kindex det første maskinbeviste settet av industriøkonomiske resultater: markup-grenser, dobbel marginalisering, likevekt i logit og CES og Nocke–Schutz-grenser. Prosjektet dokumenterer også hva som *ikke* er bevist, og skiller mellom å bevise en sats og å bruke den riktig.

**Hvor sterk er forskjellen?** Middels. Det er nytt for industriøkonomi. Men formalisering av egne artikler, ofte med KI-hjelp, sprer seg raskt (EconCSLib er nettopp det), og forspranget varer kort. Mange økonomer vil se Lean som kvalitetssikring, ikke som et bidrag. Bidraget må formuleres som noe Lean *avslørte*: feil i tidligere utkast, antakelser som manglet, eller grenser som var feil. Artikkelen nevner selv at ΔK/α-feilen ble funnet.

### 2.7 Etterkontroll av 27 saker

**Nærmeste arbeider.**

- Kwoka (2015) samler etterkontroller av amerikanske fusjoner. Boken er omstridt, og FTC-økonomer har kritisert metoden.
- Ashenfelter og Hosken (2010) studerer fem fusjoner i grenseland for inngrep.
- Bhattacharya, Illanes og Stillerman (2026) studerer alle fusjoner blant produsenter av dagligvarer i USA. De finner liten gjennomsnittlig priseffekt og stor spredning, og anslår hvilken terskel tilsynene i praksis bruker.
- Garmon (2017) sammenligner screeningmetoder (HHI, diversjon, UPP, simulering) med faktiske prisendringer etter 28 sykehusfusjoner. HHI treffer dårligere enn de modellbaserte målene. Oppsettet er det samme som Kindex' tre lag: hva verktøyet ville sagt, mot hva som skjedde.
- Miller mfl. (2017) tester UPP som spådom for priseffekter. Allain mfl. (2017) studerer dagligvarefusjoner i Frankrike.

**Hvordan K-index skiller seg.** Ingen av disse tester et *kjedemål*, og ingen bruker et bredt nordisk utvalg med både horisontale og vertikale saker.

**Hvor sterk er forskjellen?** Innholdet er nytt, men metoden holder ikke som forskning ennå. Fire problemer:

1. **Lite utvalg.** 27 saker, og mange har utfallet «uavklart».
2. **Etterpåklokskap.** Regelen i `vurderSak` er laget med kjennskap til utfallene. Det gir en innebygd fordel for Kindex.
3. **Koding.** Utviklerens egne vurderinger avgjør både «hva skjedde» og «traff Kindex».
4. **Ingen nullmodell.** Det trengs en sammenligning med en ren HHI-regel og med tilfeldig gjetting.

Garmon (2017) viser hvordan det kan gjøres skikkelig: forhåndsdefinerte mål, kontrollgrupper og målte prisendringer.

---

## 3. Risikoer: hva en fagfelle vil si er gjort før

1. **«Dette er Ulanowicz' AMI og ascendency.»** I\_t mellom to ledd er nøyaktig gjennomsnittlig gjensidig informasjon i et todelt strømnettverk. Metoden er brukt på kryssløpstabeller siden 2009. Risikoen er størst hvis artikkelen sendes til et tverrfaglig tidsskrift eller et tidsskrift om økologisk økonomi. *Tiltak:* sitere tradisjonen, og vise hva den ikke har: kobling til markup, lukking og velferd.
2. **«Dette er Jost' alfa–beta-dekomponering.»** e^(h\_t) og e^(I\_t) er alfa- og betadiversitet. *Tiltak:* si det selv, og bruk det som støtte for valget av Shannon.
3. **«Gans (2007) har allerede en vertikal HHI med terskeltest.»** Dette er den farligste i industriøkonomi. *Tiltak:* les Gans i fulltekst, regn hans indeks på de samme eksemplene, og vis hvor de spriker.
4. **«Moresi og Salop har allerede vist at vertikale bindinger øker effektiv konsentrasjon.»** Budskapet i artikkelens innledning er det samme. *Tiltak:* sammenligne h\_t med dHHI, og vise at K-index trenger mindre data (ingen diversjon eller marginer).
5. **«Sats 7 er bare Cournot per kunde, og Dhyne mfl. har estimert det.»** *Tiltak:* bruk dem som empirisk støtte for antakelsen, ikke som konkurrent.
6. **«Sats 19–20 er lærebokstoff.»** Goodman (1968), gravitasjonslitteraturen og Abowd mfl. (1999). *Tiltak:* omtal dem som anvendelser.
7. **«Grensene er for løse til å bety noe.»** Artikkelen viser selv at entropigrensen kan ligge langt under faktisk markup (2,86/α mot 1,41/α). *Tiltak:* vis på data hvor ofte grensen biter.
8. **«Integrasjon uten lukking kan også skade.»** Kadner-Graziano (2025) viser at vertikale fusjoner kan heve prisene uten lukking. K-index gir da ikke utslag. Det er en kjent type II-feil som må omtales.
9. **«Nivåterskler er feil instrument.»** Nocke og Whinston (2022) argumenterer for endringsterskler. Kindex flagger nivåer på h\_t.
10. **«Etterkontrollen er sirkulær.»** Se 2.7.

Vi fant ingen enkeltartikkel som gjør det samme som K-index. Risikoen ligger i summen av nære naboer, ikke i ett treff.

---

## 4. Mulige artikler og tidsskrift

Tidsskriftene er forslag. Krav og nivå bør sjekkes før innsending.

**Artikkel A: Kjedekonsentrasjon som veientropi (teori).**
*Posisjonering:* Et konsentrasjonsmål for verdikjeder som deler seg eksakt i ledd, fanger vertikale bindinger uten at andeler endres, og gir markup-gulv på tvers av konkurranseformer, sammenlignet med Gans' vertikale HHI og Moresi–Salops dHHI.
*Tidsskrift:* Journal of Industrial Economics; International Journal of Industrial Organization; Review of Industrial Organization.

**Artikkel B: Treffer kundemøtt konsentrasjon? (empiri).**
*Posisjonering:* Den første testen av om h\_t eller kundemøtt HHI forklarer marginer eller priser bedre enn leddvis HHI, med data på handler mellom foretak eller observerte strømmer (for eksempel torsk fra fartøy til kjøper).
*Tidsskrift:* Journal of Industrial Economics; RAND Journal of Economics (ambisiøst); American Journal of Agricultural Economics eller European Review of Agricultural Economics hvis dataene er fra mat og fisk.

**Artikkel C: Lukkingspotensial og tilgangsverdi (teori).**
*Posisjonering:* Et mål på hvor mye én aktør kan stenge alene, i begge retninger, og en nedre grense for velferdstapet med prisrespons i logit og CES.
*Tidsskrift:* Economics Letters (kort versjon); Journal of Economics & Management Strategy; Journal of Mathematical Economics.

**Artikkel D: Maskinbevist industriøkonomi (formelle metoder).**
*Posisjonering:* Den første formaliseringen i Lean 4 av markup-grenser, dobbel marginalisering og fusjonslikevekter, med vekt på hvilke feil formaliseringen fant og hvordan et regneverktøy kan kontrolleres mot bevisene.
*Tidsskrift:* Journal of Automated Reasoning; konferansene ITP (Interactive Theorem Proving) eller CPP (Certified Programs and Proofs); Journal of Mathematical Economics for en versjon rettet mot økonomer, slik Kerber, Lange og Rowat (2016).

**Artikkel E: Etterkontroll av nordiske fusjoner (empiri og politikk).**
*Posisjonering:* Hvordan ville et kjedemål og en enkel HHI-regel ha truffet i nordiske saker, kodet blindt og sammenlignet med kjente etterkontroller.
*Tidsskrift:* Journal of Competition Law & Economics; Journal of Antitrust Enforcement; European Competition Journal.

**Hvordan det kan bli en avhandling.** A + B + én av C, D eller E, pluss en kappe, er en realistisk artikkelbasert avhandling. B er den viktigste. Uten B står avhandlingen på teori som fagfeller vil kalle tynn.

---

## 5. Hull litteraturen peker på

1. **Empirisk validering.** Ingen har testet om et kjedemål forklarer marginer bedre enn HHI per ledd. Det er hullet Kindex kan fylle, og det er også det som mangler.
2. **Hvilke data andre har brukt.**
   - Handler mellom foretak: belgiske data for alle handler mellom foretak (Dhyne mfl. 2022) og amerikanske importdata (Alviarez mfl. 2023).
   - Betalingsstrømmer mellom sektorer og kryssløpstabeller: CMA (2026) med britiske data.
   - Skannerdata for priser: Bhattacharya mfl. (2026).
   - Pasientdata for sykehuspriser: Garmon (2017).
   - Flydata: Peters (2006).
   For Norge bør det undersøkes om tilsvarende data for handler mellom foretak finnes (for eksempel faktura- eller mva-data) og kan brukes til forskning. Det har vi ikke kontrollert.
3. **Identifikasjon, ikke korrelasjon.** Berry, Gaynor og Scott Morton (2019) advarer mot å regressere marginer på konsentrasjon på tvers av bransjer, fordi konsentrasjon er endogen. En test av K-index bør derfor bruke hendelser: lukkinger, eksklusivavtaler og vertikale oppkjøp, med før/etter og kontrollgrupper.
4. **Kjøpermakt og forhandling.** Litteraturen beveger seg mot forhandling og makt på begge sider (Alviarez mfl. 2023; Sheu og Taragin 2021; Avignon, Chambolle og Guigue 2026, ikke tatt med i referanselisten). K-index bygger på Cournot per kunde. En forhandlingsversjon av sats 7 ville styrke teorien.
5. **Integrasjon uten lukking.** Kadner-Graziano (2025) viser skade uten lukking. K-index trenger et svar, for eksempel via friksjonsnivået.
6. **Konsentrasjon i forsyningsnettverk.** CMA (2026), Riso og Zoia (2026) og OECDs gjennomgang av matkjeden (Deconinck 2021) viser at temaet er aktuelt nå. Det gir et vindu for publisering, men også konkurranse.

---

## 6. Referanseliste

Alle referanser er slått opp i desember 2026. «Crossref» betyr at DOI-en er slått opp i Crossref og at forfatter, år, tittel og tidsskrift stemmer. «arXiv» betyr oppslag i arXivs API. «Landingsside» betyr at nettadressen svarte og viste riktig verk.

**Entropi, informasjon og konsentrasjon**

- Cowell, F. A. (2006): «Theil, Inequality Indices and Decomposition», *Research on Economic Inequality* 13, 341–356. [doi:10.1016/S1049-2585(06)13012-4](https://doi.org/10.1016/S1049-2585(06)13012-4). Verifisert via Crossref (år via OpenAlex).
- Ekroot, L. og T. M. Cover (1993): «The Entropy of Markov Trajectories», *IEEE Transactions on Information Theory* 39(4), 1418–1421. [doi:10.1109/18.243461](https://doi.org/10.1109/18.243461). Verifisert via Crossref.
- Encaoua, D. og A. Jacquemin (1980): «Degree of Monopoly, Indices of Concentration and Threat of Entry», *International Economic Review* 21(1), 87–105. [doi:10.2307/2526242](https://doi.org/10.2307/2526242). Verifisert via Crossref.
- Finkelstein, M. O. og R. M. Friedberg (1967): «The Application of an Entropy Theory of Concentration to the Clayton Act», *Yale Law Journal* 76(4), 677–. [doi:10.2307/795029](https://doi.org/10.2307/795029). Verifisert via Crossref (sluttside ikke oppgitt).
- Hart, P. E. (1971): «Entropy and Other Measures of Concentration», *Journal of the Royal Statistical Society, Series A* 134(1), 73–85. [doi:10.2307/2343975](https://doi.org/10.2307/2343975). Verifisert via Crossref.
- Horowitz, A. R. og I. Horowitz (1968): «Entropy, Markov Processes and Competition in the Brewing Industry», *Journal of Industrial Economics* 16(3), 196–. [doi:10.2307/2097560](https://doi.org/10.2307/2097560). Verifisert via Crossref (sluttside ikke oppgitt).
- Jacquemin, A. P. og C. H. Berry (1979): «Entropy Measure of Diversification and Corporate Growth», *Journal of Industrial Economics* 27(4), 359–. [doi:10.2307/2097958](https://doi.org/10.2307/2097958). Verifisert via Crossref (sluttside ikke oppgitt).
- Jost, L. (2007): «Partitioning Diversity into Independent Alpha and Beta Components», *Ecology* 88(10), 2427–2439. [doi:10.1890/06-1736.1](https://doi.org/10.1890/06-1736.1). Verifisert via Crossref.
- Tutzauer, F. (2007): «Entropy as a Measure of Centrality in Networks Characterized by Path-Transfer Flow», *Social Networks* 29(2), 249–265. [doi:10.1016/j.socnet.2006.10.001](https://doi.org/10.1016/j.socnet.2006.10.001). Verifisert via Crossref.

**Økologisk nettverksanalyse**

- Goerner, S. J., B. Lietaer og R. E. Ulanowicz (2009): «Quantifying Economic Sustainability: Implications for Free-Enterprise Theory, Policy and Practice», *Ecological Economics* 69(1), 76–81. [doi:10.1016/j.ecolecon.2009.07.018](https://doi.org/10.1016/j.ecolecon.2009.07.018). Verifisert via Crossref.
- Huang, J. og R. E. Ulanowicz (2014): «Ecological Network Analysis for Economic Systems: Growth and Development and Implications for Sustainable Development», *PLoS ONE* 9(6), e100923. [doi:10.1371/journal.pone.0100923](https://doi.org/10.1371/journal.pone.0100923). Verifisert via Crossref.
- Kharrazi, A., E. Rovenskaya, B. D. Fath, M. Yarime og S. Kraines (2013): «Quantifying the Sustainability of Economic Resource Networks: An Ecological Information-Based Approach», *Ecological Economics* 90, 177–186. [doi:10.1016/j.ecolecon.2013.03.018](https://doi.org/10.1016/j.ecolecon.2013.03.018). Verifisert via Crossref.
- Rutledge, R. W., B. L. Basore og R. J. Mulholland (1976): «Ecological Stability: An Information Theory Viewpoint», *Journal of Theoretical Biology* 57(2), 355–371. [doi:10.1016/0022-5193(76)90007-2](https://doi.org/10.1016/0022-5193(76)90007-2). Verifisert via Crossref.
- Ulanowicz, R. E. (1986): *Growth and Development: Ecosystems Phenomenology*. Springer. [doi:10.1007/978-1-4612-4916-0](https://doi.org/10.1007/978-1-4612-4916-0). Verifisert via Crossref.
- Ulanowicz, R. E. og J. S. Norden (1990): «Symmetrical Overhead in Flow Networks», *International Journal of Systems Science* 21(2), 429–437. [doi:10.1080/00207729008910372](https://doi.org/10.1080/00207729008910372). Verifisert via Crossref.
- Zorach, A. C. og R. E. Ulanowicz (2003): «Quantifying the Complexity of Flow Networks: How Many Roles Are There?», *Complexity* 8(3), 68–76. [doi:10.1002/cplx.10075](https://doi.org/10.1002/cplx.10075). Verifisert via Crossref.

**Konsentrasjon i nettverk, kjeder og produksjonsnettverk**

- Acemoglu, D., V. M. Carvalho, A. Ozdaglar og A. Tahbaz-Salehi (2012): «The Network Origins of Aggregate Fluctuations», *Econometrica* 80(5), 1977–2016. [doi:10.3982/ECTA9623](https://doi.org/10.3982/ECTA9623). Verifisert via Crossref (forfattere via OpenAlex).
- Alves, L. G. A., G. Mangioni, F. A. Rodrigues, P. Panzarasa og Y. Moreno (2018): «Unfolding the Complexity of the Global Value Chain: Strength and Entropy in the Single-Layer, Multiplex, and Multi-Layer International Trade Networks», *Entropy* 20(12), 909. [doi:10.3390/e20120909](https://doi.org/10.3390/e20120909). Verifisert via Crossref og arXiv.
- Alviarez, V., M. Fioretti, K. Kikkawa og M. Morlacco (2023): «Two-Sided Market Power in Firm-to-Firm Trade», NBER Working Paper 31253. [doi:10.3386/w31253](https://doi.org/10.3386/w31253). Verifisert via Crossref.
- Baqaee, D. R. og E. Farhi (2020): «Productivity and Misallocation in General Equilibrium», *Quarterly Journal of Economics* 135(1), 105–163. [doi:10.1093/qje/qjz030](https://doi.org/10.1093/qje/qjz030). Verifisert via Crossref.
- Carvalho, V. M. (2014): «From Micro to Macro via Production Networks», *Journal of Economic Perspectives* 28(4), 23–48. [doi:10.1257/jep.28.4.23](https://doi.org/10.1257/jep.28.4.23). Verifisert via Crossref.
- Cimini, G., T. Squartini, F. Saracco, D. Garlaschelli og A. Gabrielli (2019): «The Statistical Physics of Real-World Networks», *Nature Reviews Physics* 1(1), 58–71. [doi:10.1038/s42254-018-0002-6](https://doi.org/10.1038/s42254-018-0002-6). Verifisert via Crossref.
- CMA Microeconomics Unit (2026): *Supply Chains and Market Power*, CMA212, Competition and Markets Authority. [gov.uk](https://www.gov.uk/government/publications/supply-chains-and-market-power), [PDF](https://assets.publishing.service.gov.uk/media/6a02f8a84fb0713aa63ea790/Supply_chains_and_market_power_1.pdf). Verifisert via landingsside og lest i PDF.
- Deconinck, K. (2021): «Concentration and Market Power in the Food Chain», *OECD Food, Agriculture and Fisheries Papers*. [doi:10.1787/3151e4ca-en](https://doi.org/10.1787/3151e4ca-en). Verifisert via Crossref (forfatter via OpenAlex).
- Dhyne, E., A. K. Kikkawa og G. Magerman (2022): «Imperfect Competition in Firm-to-Firm Trade», *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013). Verifisert via Crossref.
- Mungo, L., A. Brintrup, D. Garlaschelli og F. Lafond (2024): «Reconstructing Supply Networks», *Journal of Physics: Complexity* 5(1), 012001. [doi:10.1088/2632-072X/ad30bf](https://doi.org/10.1088/2632-072X/ad30bf). Verifisert via Crossref.
- Riso, L. og M. G. Zoia (2026): «Structural Concentration in Weighted Networks: A Class of Topology-Aware Indices», [arXiv:2603.21918](https://arxiv.org/abs/2603.21918). Verifisert via arXiv.
- Rossi-Hansberg, E., P.-D. Sarte og N. Trachter (2021): «Diverging Trends in National and Local Concentration», *NBER Macroeconomics Annual* 35, 115–150. [doi:10.1086/712317](https://doi.org/10.1086/712317). Verifisert via Crossref.

**Markup, konsentrasjon og aggregative spill**

- Anderson, S. P., N. Erkal og D. Piccinin (2020): «Aggregative Games and Oligopoly Theory: Short-Run and Long-Run Analysis», *RAND Journal of Economics* 51(2), 470–495. [doi:10.1111/1756-2171.12322](https://doi.org/10.1111/1756-2171.12322). Verifisert via Crossref.
- Berry, S., M. Gaynor og F. Scott Morton (2019): «Do Increasing Markups Matter? Lessons from Empirical Industrial Organization», *Journal of Economic Perspectives* 33(3), 44–68. [doi:10.1257/jep.33.3.44](https://doi.org/10.1257/jep.33.3.44). Verifisert via Crossref.
- Caplin, A. og B. Nalebuff (1991): «Aggregation and Imperfect Competition: On the Existence of Equilibrium», *Econometrica* 59(1), 25–59. [doi:10.2307/2938239](https://doi.org/10.2307/2938239). Verifisert via Crossref.
- Cowling, K. og M. Waterson (1976): «Price-Cost Margins and Market Structure», *Economica* 43(171), 267–274. [doi:10.2307/2553125](https://doi.org/10.2307/2553125). Verifisert via Crossref.
- Hendricks, K. og R. P. McAfee (2010): «A Theory of Bilateral Oligopoly», *Economic Inquiry* 48(2), 391–414. [doi:10.1111/j.1465-7295.2009.00241.x](https://doi.org/10.1111/j.1465-7295.2009.00241.x). Verifisert via Crossref og lest i forfatterens PDF.
- Koh, P. S. (2024): «Concentration-Based Inference for Evaluating Horizontal Mergers», [arXiv:2407.12924](https://arxiv.org/abs/2407.12924). Verifisert via arXiv.
- Nocke, V. og N. Schutz (2018): «Multiproduct-Firm Oligopoly: An Aggregative Games Approach», *Econometrica* 86(2), 523–557. [doi:10.3982/ECTA14720](https://doi.org/10.3982/ECTA14720). Verifisert via Crossref.
- Nocke, V. og N. Schutz (2025): «An Aggregative Games Approach to Merger Analysis in Multiproduct-Firm Oligopoly», *RAND Journal of Economics* 56(3), 233–250. [doi:10.1111/1756-2171.12500](https://doi.org/10.1111/1756-2171.12500). Verifisert via Crossref.
- Nocke, V. og M. D. Whinston (2022): «Concentration Thresholds for Horizontal Mergers», *American Economic Review* 112(6), 1915–1948. [doi:10.1257/aer.20201038](https://doi.org/10.1257/aer.20201038). Verifisert via Crossref.
- Small, K. A. og H. S. Rosen (1981): «Applied Welfare Economics with Discrete Choice Models», *Econometrica* 49(1), 105–130. [doi:10.2307/1911129](https://doi.org/10.2307/1911129). Verifisert via Crossref.

**Vertikale forhold, lukking og felles eierskap**

- Azar, J., M. C. Schmalz og I. Tecu (2018): «Anticompetitive Effects of Common Ownership», *Journal of Finance* 73(4), 1513–1565. [doi:10.1111/jofi.12698](https://doi.org/10.1111/jofi.12698). Verifisert via Crossref.
- Boshoff, W. H., L. M. Froeb, W. Marais mfl. (2025): «Bargaining Competition and Vertical Mergers: The Problem of Model Selection», *Review of Industrial Organization*. [doi:10.1007/s11151-025-10009-1](https://doi.org/10.1007/s11151-025-10009-1). Verifisert via Crossref (bind og sider ikke oppgitt).
- Gans, J. S. (2007): «Concentration-Based Merger Tests and Vertical Market Structure», *Journal of Law and Economics* 50(4), 661–681. [doi:10.1086/519819](https://doi.org/10.1086/519819). Verifisert via Crossref og RePEc. Bare sammendraget er lest.
- Inderst, R. og T. Valletti (2011): «Incentives for Input Foreclosure», *European Economic Review* 55, 820–831. [doi:10.1016/j.euroecorev.2010.12.002](https://doi.org/10.1016/j.euroecorev.2010.12.002). Verifisert via Crossref.
- Kadner-Graziano, A. S. (2025): «Vertical Mergers without Foreclosure», *Journal of Economics & Management Strategy* 34(2), 593–611. [doi:10.1111/jems.12611](https://doi.org/10.1111/jems.12611). Verifisert via Crossref.
- Moresi, S. og S. C. Salop (2012): «vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers», SSRN-arbeidsnotat. [doi:10.2139/ssrn.2085999](https://doi.org/10.2139/ssrn.2085999). Verifisert via Crossref.
- Moresi, S. og S. C. Salop (2021): «When Vertical Is Horizontal: How Vertical Mergers Lead to Increases in "Effective Concentration"», *Review of Industrial Organization* 59(2), 177–204. [doi:10.1007/s11151-021-09827-w](https://doi.org/10.1007/s11151-021-09827-w). Verifisert via Crossref. Innholdet er lest i forfatternes kommentar til FTC fra 24. februar 2020.
- O'Brien, D. P. og S. C. Salop (2000): «Competitive Effects of Partial Ownership: Financial Interest and Corporate Control», *Antitrust Law Journal* 67, 559–614. [Georgetown Law](https://scholarship.law.georgetown.edu/facpub/209). Verifisert via landingsside.
- Ordover, J. A., G. Saloner og S. C. Salop (1990): «Equilibrium Vertical Foreclosure», *American Economic Review* 80(1), 127–142. [RePEc](https://ideas.repec.org/a/aea/aecrev/v80y1990i1p127-42.html). Verifisert via landingsside.
- Rey, P. og J. Tirole (2007): «A Primer on Foreclosure», i *Handbook of Industrial Organization*, bind 3, 2145–2220. [doi:10.1016/S1573-448X(06)03033-0](https://doi.org/10.1016/S1573-448X(06)03033-0). Verifisert via Crossref.
- Rogerson, W. P. (2020): «Modelling and Predicting the Competitive Effects of Vertical Mergers: The Bargaining Leverage over Rivals Effect», *Canadian Journal of Economics* 53(2), 407–436. [doi:10.1111/caje.12448](https://doi.org/10.1111/caje.12448). Verifisert via Crossref.
- Sheu, G. og C. Taragin (2021): «Simulating Mergers in a Vertical Supply Chain with Bargaining», *RAND Journal of Economics* 52(3), 596–632. [doi:10.1111/1756-2171.12385](https://doi.org/10.1111/1756-2171.12385). Verifisert via Crossref.
- U.S. Department of Justice og Federal Trade Commission (2023): *Merger Guidelines*. [justice.gov](https://www.justice.gov/atr/merger-guidelines). Verifisert via landingsside.

**Maks-entropi, optimal transport, gravitasjon og identifikasjon**

- Abowd, J. M., F. Kramarz og D. N. Margolis (1999): «High Wage Workers and High Wage Firms», *Econometrica* 67(2), 251–333. [doi:10.1111/1468-0262.00020](https://doi.org/10.1111/1468-0262.00020). Verifisert via Crossref.
- Anderson, J. E. og E. van Wincoop (2003): «Gravity with Gravitas: A Solution to the Border Puzzle», *American Economic Review* 93(1), 170–192. [doi:10.1257/000282803321455214](https://doi.org/10.1257/000282803321455214). Verifisert via Crossref.
- Choo, E. og A. Siow (2006): «Who Marries Whom and Why», *Journal of Political Economy* 114(1), 175–201. [doi:10.1086/498585](https://doi.org/10.1086/498585). Verifisert via Crossref.
- Csiszár, I. (1975): «I-Divergence Geometry of Probability Distributions and Minimization Problems», *Annals of Probability* 3(1), 146–158. [doi:10.1214/aop/1176996454](https://doi.org/10.1214/aop/1176996454). Verifisert via Crossref.
- Galichon, A. (2016): *Optimal Transport Methods in Economics*. Princeton University Press. ISBN 9780691172767. Ikke slått opp på nytt her; står i grunnlagsartikkelens kontrollerte liste.
- Galichon, A. (2021): «The Unreasonable Effectiveness of Optimal Transport in Economics», [arXiv:2107.04700](https://arxiv.org/abs/2107.04700). Verifisert via arXiv.
- Galichon, A. og B. Salanié (2022): «Cupid's Invisible Hand: Social Surplus and Identification in Matching Models», *Review of Economic Studies* 89(5), 2600–2629. [doi:10.1093/restud/rdab090](https://doi.org/10.1093/restud/rdab090). Verifisert via Crossref.
- Gaskin, T., G. Demirel, M.-T. Wolfram og A. Duncan (2024): «Modelling Global Trade with Optimal Transport», [arXiv:2409.06554](https://arxiv.org/abs/2409.06554). Verifisert via arXiv.
- Goodman, L. A. (1968): «The Analysis of Cross-Classified Data: Independence, Quasi-Independence, and Interactions in Contingency Tables with or without Missing Entries», *Journal of the American Statistical Association* 63(324), 1091–1131. [doi:10.1080/01621459.1968.10480916](https://doi.org/10.1080/01621459.1968.10480916). Verifisert via Crossref.
- Head, K. og T. Mayer (2014): «Gravity Equations: Workhorse, Toolkit, and Cookbook», i *Handbook of International Economics*, 131–195. [doi:10.1016/B978-0-444-54314-1.00003-3](https://doi.org/10.1016/B978-0-444-54314-1.00003-3). Verifisert via Crossref.
- Idel, M. (2016): «A Review of Matrix Scaling and Sinkhorn's Normal Form for Matrices and Positive Maps», [arXiv:1609.06349](https://arxiv.org/abs/1609.06349). Verifisert via arXiv.
- Sinkhorn, R. (1964): «A Relationship Between Arbitrary Positive Matrices and Doubly Stochastic Matrices», *Annals of Mathematical Statistics* 35(2), 876–879. [doi:10.1214/aoms/1177703591](https://doi.org/10.1214/aoms/1177703591). Verifisert via Crossref.
- Wilson, A. G. (1967): «A Statistical Theory of Spatial Distribution Models», *Transportation Research* 1(3), 253–269. [doi:10.1016/0041-1647(67)90035-4](https://doi.org/10.1016/0041-1647(67)90035-4). Verifisert via Crossref.

**Fusjonssimulering og etterkontroll**

- Allain, M.-L., C. Chambolle, S. Turolla og S. B. Villas-Boas (2017): «Retail Mergers and Food Prices: Evidence from France», *Journal of Industrial Economics* 65(3), 469–509. [doi:10.1111/joie.12153](https://doi.org/10.1111/joie.12153). Verifisert via Crossref.
- Ashenfelter, O. og D. Hosken (2010): «The Effect of Mergers on Consumer Prices: Evidence from Five Mergers on the Enforcement Margin», *Journal of Law and Economics* 53(3), 417–466. [doi:10.1086/605092](https://doi.org/10.1086/605092). Verifisert via Crossref.
- Bhattacharya, V., G. Illanes og D. Stillerman (2026): «Merger Effects and Antitrust Enforcement: Evidence from US Consumer Packaged Goods», *American Economic Review* 116(8), 2996–3035. [doi:10.1257/aer.20240497](https://doi.org/10.1257/aer.20240497). Verifisert via Crossref.
- Björnerstedt, J. og F. Verboven (2016): «Does Merger Simulation Work? Evidence from the Swedish Analgesics Market», *American Economic Journal: Applied Economics* 8(3), 125–164. [doi:10.1257/app.20130034](https://doi.org/10.1257/app.20130034). Verifisert via Crossref.
- Garmon, C. (2017): «The Accuracy of Hospital Merger Screening Methods», *RAND Journal of Economics* 48(4), 1068–1102. [doi:10.1111/1756-2171.12215](https://doi.org/10.1111/1756-2171.12215). Verifisert via Crossref.
- Kwoka, J. (2015): *Mergers, Merger Control, and Remedies: A Retrospective Analysis of U.S. Policy*. MIT Press. [doi:10.7551/mitpress/9841.001.0001](https://doi.org/10.7551/mitpress/9841.001.0001). Verifisert via Crossref (Crossref oppgir 2014 som utgivelsesår for e-boken).
- Miller, N. H., M. Remer, C. Ryan og G. Sheu (2017): «Upward Pricing Pressure as a Predictor of Merger Price Effects», *International Journal of Industrial Organization* 52, 216–247. [doi:10.1016/j.ijindorg.2017.01.010](https://doi.org/10.1016/j.ijindorg.2017.01.010). Verifisert via Crossref.
- Peters, C. (2006): «Evaluating the Performance of Merger Simulation: Evidence from the U.S. Airline Industry», *Journal of Law and Economics* 49(2), 627–649. [doi:10.1086/505369](https://doi.org/10.1086/505369). Verifisert via Crossref.
- Werden, G. J. og L. M. Froeb (1994): «The Effects of Mergers in Differentiated Products Industries: Logit Demand and Merger Policy», *Journal of Law, Economics, and Organization* 10(2), 407–426. [doi:10.1093/oxfordjournals.jleo.a036857](https://doi.org/10.1093/oxfordjournals.jleo.a036857). Verifisert via Crossref (tittel og år) og OpenAlex (forfattere); bind og sider fra grunnlagsartikkelens liste.

**Formalisering i bevisassistenter**

- Bei, X., J. Ma, Z. Jing, H. Fu og Z. G. Tang (2026): «EconCSLib: A Lean Library for Computational Economics and AI-Assisted Research», [arXiv:2606.16144](https://arxiv.org/abs/2606.16144). Verifisert via arXiv.
- Caminati, M. B., M. Kerber, C. Lange og C. Rowat (2015): «Sound Auction Specification and Implementation», *Proceedings of the Sixteenth ACM Conference on Economics and Computation*, 547–564. [doi:10.1145/2764468.2764511](https://doi.org/10.1145/2764468.2764511). Verifisert via Crossref.
- Garg, N. (2026): «EconCSLib: AI-Assisted Lean Formalization for Economics & Computation Research», [arXiv:2606.13306](https://arxiv.org/abs/2606.13306). Verifisert via arXiv. Innholdsliste lest i [GitHub-repoet](https://github.com/nikhgarg/EconCSLib).
- Gowers, W. T., B. Green, F. Manners og T. Tao (2023): «On a Conjecture of Marton», [arXiv:2311.05762](https://arxiv.org/abs/2311.05762). Lean-formaliseringen med Shannon-entropi ligger i [github.com/teorth/pfr](https://github.com/teorth/pfr). Verifisert via arXiv og landingsside.
- Kerber, M., C. Lange og C. Rowat (2016): «An Introduction to Mechanized Reasoning», *Journal of Mathematical Economics* 66, 26–39. [doi:10.1016/j.jmateco.2016.06.005](https://doi.org/10.1016/j.jmateco.2016.06.005). Verifisert via Crossref.
- Nipkow, T. (2009): «Social Choice Theory in HOL: Arrow and Gibbard–Satterthwaite», *Journal of Automated Reasoning* 43(3), 289–304. [doi:10.1007/s10817-009-9147-4](https://doi.org/10.1007/s10817-009-9147-4). Verifisert via Crossref.
- Tang, P. og F. Lin (2009): «Computer-Aided Proofs of Arrow's and Other Impossibility Theorems», *Artificial Intelligence* 173(11), 1041–1053. [doi:10.1016/j.artint.2009.02.005](https://doi.org/10.1016/j.artint.2009.02.005). Verifisert via Crossref.

**Funnet, men ikke verifisert eller ikke lest**

- Avignon, R., C. Chambolle og E. Guigue (2026): «Markups, Markdowns, and Bargaining in a Vertical Supply Chain», CESifo. Funnet i OpenAlex, ikke kontrollert mot utgiver.
- Shi, G. og J.-P. Chavas (2011) utvider ifølge et søkeresultat Gans' vertikale HHI til differensierte varer (AgEcon Search, [doi:10.22004/ag.econ.119157](https://doi.org/10.22004/ag.econ.119157)). PDF-en avviste nedlasting, så innholdet er ikke kontrollert. Bør leses sammen med Gans (2007).
