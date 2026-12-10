# K-index

Måler konsentrasjon og markedsmakt i verdikjeder som entropi over veiene fra råvare til forbruker, ledd for ledd.

## Kjeden

**Kjede**:
En verdikjede med ledd ordnet fra råvare til detaljist.
_Avoid_: Verdikjede (i kode), marked

**Ledd**:
Ett trinn i en kjede (t = 1, …, T). Hvert ledd er ett relevant marked (produkt × geografi), avgrenset utenfor appen.
_Avoid_: Nivå, trinn, sektor, næring

**Aktør**:
En enhet med felles kontroll (konsern) på ett ledd. Samme konsern på to ledd er to aktører, og eierskapet mellom dem uttrykkes som binding i tilgangsmatrisen.
_Avoid_: Bedrift, foretak, node, selskap

**Importaktør**:
Én aktør som samler all import inn på et ledd. Den kan deles per opprinnelsesland når data finnes.

**Andel**:
En aktørs del av leddet. Hver andel har et målegrunnlag.
_Avoid_: Markedsandel (når leddet er underforstått)

**Målegrunnlag**:
Det en andel er målt i: volum som når sluttforbruk (teoriens forutsetning), omsetning, abonnementer, trafikk eller annet.

**Dekningsgrad**:
Summen av de observerte andelene på et ledd, mellom 0 og 1.

**Uobservert rest**:
Den delen av et ledd som dekningsgraden ikke dekker. Den regnes som én aktør med åpen tilgang, og gir intervaller i stedet for tall.

**Vei**:
En sekvens av aktører, én per ledd, som en forbrukt enhet kan ha gått gjennom.
_Avoid_: Sti, rute

## Tilgang

**Lenke**:
Et mulig leveranseforhold fra en aktør på ett ledd til en aktør på neste.

**Tilgangsmatrise**:
Angir for hver lenke om den er åpen (1), stengt (0) eller hemmet (mellom 0 og 1).

**Lukking**:
Å stenge lenker, for eksempel gjennom eksklusivavtale, leveringsnekt eller eierbinding.
_Avoid_: Foreclosure, utestengning

**Delvis lukking**:
Å stenge bare en del av en aktørs sortiment eller lenker. Gir ingen ensidig grense for tapet; tapet regnes med fusjonssimulering.

**Død lenke**:
En åpen lenke som bærer null i enhver kobling som respekterer andelene og tilgangsmatrisen.

**Mettet delmengde**:
To grupper aktører (R, C) på naboledd der R bare kan levere til C og andelene summerer likt. Den begrunner at en lenke er død.

**Kobling**:
Fordelingen av volum over lenkene mellom to naboledd.

**Strukturell kobling**:
Den koblingen med størst entropi blant alle som respekterer andelene og tilgangsmatrisen. Den er entydig.

## Analysenivåer

**Strukturelt nivå**:
K regnet fra andeler og åpne/stengte lenker: hva strukturen tillater. Alltid størst av de tre nivåene.

**Friksjonsnivå**:
K regnet fra andeler og en tilgangsmatrise med hemmede lenker, estimert fra observerte strømmer: hva hemmingene tillater.

**Realisert nivå**:
K regnet fra faktiske volumstrømmer: hva som skjer.

**Strøm**:
Observert volum på en lenke i en periode.

**Friksjonskobling**:
Koblingen med minst avstand (KL) til en tilgangsmatrise med hemmede lenker, blant alle som respekterer andelene. Den strukturelle koblingen er spesialtilfellet der matrisen bare har 0 og 1.

**Ankerlenke**:
En lenke som antas friksjonsfri (verdi 1 i tilgangsmatrisen) når tilgangsmatrisen estimeres fra strømmer, for eksempel en gruppeintern lenke.
_Avoid_: Referanselenke

**Ankergraf**:
Grafen med aktørene på to naboledd som noder og ankerlenkene med positiv strøm som kanter. Tilgangsmatrisen er bare bestemt når den er sammenhengende og når alle aktive aktører.

**Kryssforhold**:
A_ij·A_kl/(A_il·A_kj) for to aktører på hvert av to naboledd. Bestemt av strømmene alene, uten ankerlenker.

**Implisert prisgap**:
−ln A_ij/α: kostnaden i kroner per enhet som en hemmet lenke tilsvarer under logit-ruting, regnet i forhold til ankerlenkene. Et modellanslag.

## Mål

**K-index (K)**:
Shannon-entropien over veiene, i nats. e^K er det effektive antallet uavhengige veier. Heter «K-index» også i norsk tekst, uten bøyning.
_Avoid_: K-indeksen, K-indeks, kjedeentropi

**Kindex**:
Appen og repoet som regner K-index for verdikjeder.
_Avoid_: K-index (om appen), kind-x

**Kundemøtt entropi (h_t)**:
Entropien i leverandørvalget på ledd t slik kundene på neste ledd møter det. K er summen av h_t.

**Vertikal binding (I_t)**:
Den gjensidige informasjonen mellom ledd t og t+1. Den er aldri negativ.

**Lukkingspotensial (Λ)**:
Det største fallet i K en aktør kan utløse ved å stenge egne lenker mot ett naboledd.

**Utnyttelsesgrad**:
Hvor stor del av lukkingspotensialet en aktør faktisk har tatt ut, målt som aktørens bidrag til I_t delt på Λ(s).

**Markup-grense**:
En nedre grense for gjennomsnittlig markup på et ledd, gitt konkurranseformen. Den er aldri et anslag.
_Avoid_: Markup-anslag

**Konkurranseform**:
Antakelsen om atferd på et ledd: Cournot, logit-Bertrand, CES-Bertrand eller ukjent.

**Utenforalternativ**:
Forbrukerens mulighet til ikke å kjøpe fra noen aktør på leddet. Andelen kalles S₀.

## Hva slags tall

**Identitet**:
Et tall som følger eksakt av inndataene og alltid er sant, for eksempel K = Σ h_t.

**Grense**:
Et tall som alltid er sant, men som bare sier at den faktiske verdien ligger over eller under.
_Avoid_: Anslag

**Modellanslag**:
Et tall som avhenger av valgt konkurranseform og parametre, for eksempel resultatet av en fusjonssimulering.
_Avoid_: Estimat, prognose

**Fusjonssimulering**:
Ny likevekt på ett ledd etter en fusjon, regnet under valgt konkurranseform. Gir modellanslag for prisendring, velferdstap og kompenserende kostnadsreduksjon.

**Tiltak**:
Salg av en del av virksomheten (for eksempel butikker) som vilkår for en fusjon. Simuleres sammen med fusjonen på leddet: den solgte delen av typen, eller kostnaden i Cournot, flyttes til kjøperen. Gir modellanslag ved siden av fusjonen alene.
_Avoid_: Avhjelpende tiltak, remedies (i norsk tekst)

**Type**:
En aktørs samlede attraktivitet til kostpris i logit eller CES, identifisert fra andelen og utenforandelen. En fusjon legger sammen typene; exit fjerner en type.

**Kompenserende kostnadsreduksjon**:
Den reduksjonen i den fusjonerte aktørens marginalkostnad som ville holdt forbrukerne like godt stilt som før fusjonen. Et krav, ikke et anslag på faktiske synergier.
_Avoid_: Kompenserende synergi

**Parameterspenn**:
Intervallet for en usikker parameter (ε, α, σ, S₀) som appen regner modellanslag over, med et sentralt valg.
