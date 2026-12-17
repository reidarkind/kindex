# Resultater: kjøpermakt i førstehåndsomsetning av fisk (fase 2)

Desember 2026. Dette er fase 2 av testen i `sluttsedler_forhandsregistrering.md`. Testene er kjørt slik de er registrert, med endringene i endringsloggen der. Avvik står i del 7.

Skript: `skript/forskning/sluttsedler_fase2.py` (alle tester) og `skript/forskning/fe_reg.py` (estimatoren). Kjør med `uv run --with pandas --with numpy --with statsmodels --with pyarrow --with scipy python -I skript/forskning/sluttsedler_fase2.py`. Tallene under er fra `data/raw/sluttsedler/fase2/` (ikke i git). Panelet er bygd med `sluttsedler_panel.py` (kjøpergrupper fra del 14).

---

## 1. Sammendrag

| Hypotese | Rolle | Resultat | Dom etter registrert regel |
| --- | --- | --- | --- |
| H1 (par, Y1) | Primær | +0,23 % per SD i x, 95 %-KI [−0,05 %, +0,50 %], Holm-p 0,21 | **Forkastet** (sammen med H2) |
| H2 (fartøy, Y1) | Primær | −0,14 % per SD i HHI^K, 95 %-KI [−0,32 %, +0,05 %], Holm-p 0,21 | **Forkastet** (sammen med H1) |
| H3a (Y2, andel på minsteprisen) | Sekundær | Par −0,58 pp per SD (p 0,30). Fartøy +0,88 pp (p 0,07) | Ingen effekt påvist |
| H3b (Y3, andel under A) | Sekundær | Par +1,31 pp per SD (p 0,0005). Fartøy −0,02 pp (p 0,84) | Positiv i par, ikke i fartøy |
| H4 (Lerøy 2016, ΔHHI) | Sekundær | +2,0 % per 0,1 ΔHHI, 95 %-KI [−7,6 %, +11,7 %]. Forhåndstesten feiler | Uinformativ |
| H5 (marked, I gitt H_K) | Utforskende | +0,21 % per SD i I (p 0,82) | Ingen effekt påvist |
| H6 (placebo, eierskifte) | Placebo | Y1 er ekvivalent med null. Y2 og Y3 er ikke. Ingen θ er ulik null etter Holm | **Uavklart** |

**Hovedfunnet.** Prisen et fartøy får, faller ikke med kjøpergruppens andel av fartøyets salg (H1). Den faller heller ikke når fartøyet blir mer bundet til få kjøpere over tid (H2). Begge 95 %-intervallene ligger innenfor ±0,5 % per standardavvik. Det betyr at vi kan utelukke en effekt av den størrelsen vi på forhånd sa var interessant. Etter beslutningsregelen i del 8 er hypotesen om kjøpermakt gjennom andeler **forkastet** for hvitfisk.

Funnet er et nullresultat. Det er ikke svak støtte. Punktestimatet for H1 har feil fortegn, og H2 har riktig fortegn, men er lite.

---

## 2. Utvalg

- Hvitfisk (torsk, hyse, sei), 2008–2021, hovedutvalget i del 2 i registreringen.
- Lagermottakere (Vesterålen Shipping) er ute, etter vedtaket 18.12.2026 i endringsloggen.
- 374 481 par (fartøy × kjøpergruppe × marked × år) i hvitfisk, 14 679 fartøy. Med pelagisk: 412 689 par.
- Regresjonene bruker bare observasjoner med utfall og uten singletons i de faste effektene. N står i hver tabell.

---

## 3. Primærtestene (H1 og H2, Y1, hvitfisk)

Y1 er relativ log pris. Koeffisienten er altså i log-enheter. «Per SD» er koeffisienten ganger det vektede standardavviket i x (H1) eller HHI^K (H2) i estimeringsutvalget. Den minste interessante effekten er −0,5 % per SD.

| Test | Koef. | Klyngerobust SE | p | p (Holm) | N | Klynger (fartøy / kjøper) | SD i forklaringsvariabel | Effekt per SD | 95 %-KI per SD | Utelukker −0,5 %? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H1: Y1 på x\_vb | 0,0064 | 0,0039 | 0,104 | 0,207 | 196 085 | 6 693 / 496 | 0,354 | +0,23 % | [−0,05 %, +0,50 %] | Ja |
| H2: Y1 på HHI^K\_vmt | −0,0042 | 0,0029 | 0,145 | 0,207 | 190 828 | 10 309 / 733 | 0,327 | −0,14 % | [−0,32 %, +0,05 %] | Ja |

H1 har kontroller for σ\_vb og ln Q, og faste effekter for fartøy × marked × år og kjøpergruppe × marked × år. H2 har kontroll for s\_v, og faste effekter for fartøy × marked og marked × år. Klyngingen er toveis (Cameron, Gelbach og Miller 2011). Vekten er rundvekt.

**Regelen i del 8.** Støtte krever minst én negativ og signifikant primærtest etter Holm. Det finnes ikke. Forkastet krever at alle primærtestene har et 95 %-intervall med nedre grense over −0,5 % per SD. Det holder for begge. Ingen primærtest er positiv og signifikant. Dommen er **forkastet**.

Fortegnet i de 13 første robusthetstestene er vist i del 5. Det er bare nødvendig for «støtte», men vi rapporterer det likevel.

---

## 4. Sekundære og utforskende tester

P-verdiene er ujusterte. Ingen av testene påvirker dommen.

### 4.1 H3a og H3b

Y2 er andelen rundvekt solgt på minsteprisen. Den bruker Råfisklagets faktiske minstepris der den finnes, og proxyen ellers (del 12). Y3 er andelen rundvekt under kvalitet A. Effekt per SD er i prosentpoeng.

| Test | Koef. | SE | p | N | Klynger | Effekt per SD | 95 %-KI per SD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H3a par: Y2 på x | −0,0174 | 0,0167 | 0,30 | 181 237 | 6 605 / 453 | −0,58 pp | [−1,67, +0,51] |
| H3a fartøy: Y2 på HHI^K | 0,0278 | 0,0155 | 0,074 | 186 420 | 10 217 / 680 | +0,88 pp | [−0,08, +1,85] |
| H3b par: Y3 på x | 0,0364 | 0,0104 | 0,0005 | 208 226 | 6 960 / 522 | +1,31 pp | [+0,58, +2,04] |
| H3b fartøy: Y3 på HHI^K | −0,0007 | 0,0033 | 0,84 | 190 993 | 10 656 / 771 | −0,02 pp | [−0,24, +0,19] |

H3b i par er positiv og klart signifikant. Innenfor samme fartøy og år graderer kjøpere med stor andel av fartøyets salg mer av fisken under A. Effekten er stor sammenlignet med snittet (1–2 %). Den finnes ikke på fartøynivå over tid. Den kan bety at kjøpermakt går gjennom graderingen (del 5.2). Den kan også bety at fartøyet sender den dårligste fisken til hovedkjøperen. Testen skiller ikke mellom de to. Den er sekundær og ikke justert for flere tester.

### 4.2 Pelagisk (sekundær)

| Test | Koef. | SE | p | N | Klynger | Effekt per SD |
| --- | --- | --- | --- | --- | --- | --- |
| H1 pelagisk | −0,0253 | 0,0136 | 0,068 | 13 386 | 803 / 62 | −0,75 % [−1,55, +0,04] |
| H2 pelagisk | 0,0053 | 0,0025 | 0,039 | 12 348 | 1 054 / 94 | +0,14 % [+0,01, +0,27] |

Pelagisk selges på auksjon. Utvalget er lite, og fortegnene peker hver sin vei.

### 4.3 H4: Lerøy, Havfisk og Norway Seafoods 2016 (sekundær)

| Variant | θ | SE | p | 95 %-KI | Forhåndstest F (p) | Celler | Eksponerte | Klynger |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ΔHHI (per enhet) | 0,204 | 0,493 | 0,68 | [−0,76, +1,17] | 4,23 (0,0001) | 18 399 | 0 med ΔHHI ≥ 0,05 | 5 851 / 611 |
| Binær (ΔHHI > 0) | 0,013 | 0,009 | 0,15 | [−0,005, +0,031] | 8,03 (< 0,001) | 18 399 | 26 | 5 851 / 611 |

Per 0,1 i ΔHHI er effekten +2,0 %, med 95 %-KI [−7,6 %, +11,7 %]. Grensen for H4 var −1 % per 0,1. Intervallet er for bredt til å si noe. Forhåndstesten feiler: fartøyene med overlapp hadde en annen pristrend før 2015. Etter regelen i del 6.1 teller H4 ikke. Den var allerede flyttet ut av primærfamilien (del 11.4), fordi oppkjøpet nesten ikke slo sammen andeler for noe fartøy.

### 4.4 Pelagia 2014 (del 6.2) og kjøpere som går ut (del 6.3)

- **Pelagia 2014.** Egersund Fisk er nå identifisert med kilde i aksjonærregisteret (del 14), så testen kan kjøres. θ = −0,009 per enhet ΔHHI (SE 0,015, p 0,54). 88 fartøy × marked har ΔHHI ≥ 0,05. Forhåndstesten holder (p 0,36). Ingen effekt.
- **Kjøpere som går ut.** 225 hendelser, 4 666 behandlede fartøy × marked. θ = +0,81 % (SE 0,27 %, p 0,003). Forhåndstesten holder (p 0,33). Prisen *stiger* for fartøy som mister en stor kjøper. Det er motsatt av det kjøpermakt gir. Vinduet var ikke registrert (avvik 9).

### 4.5 H5: markedsnivå (utforskende)

Snittet av Y1 mot nasjonal referansecelle per marked og år, på I og H\_K. Faste effekter for artsgruppe × redskap, region og år. 577 marked × år, 46 markeder.

| Variabel | Koef. | SE | p |
| --- | --- | --- | --- |
| I | 0,0022 | 0,0097 | 0,82 |
| H\_K | 0,0086 | 0,0088 | 0,33 |

Ett standardavvik i I (0,97 nats) gir +0,21 %. Markeder der fartøy og kjøpere er tett bundet, har ikke lavere pris gitt H\_K.

---

## 5. Robusthet (del 7 og endringsloggen)

Hver rad er H1, H2 og H4 på Y1 i hvitfisk, med samme oppsett som hovedtestene unntatt det raden endrer. «–» betyr at testen ikke er definert for varianten (avvik 6). Effekt per SD for H1 og H2. H4 er θ per enhet ΔHHI.

| # | Variant | H1 per SD | H1 p | H2 per SD | H2 p | H4 θ | H4 p |
| --- | --- | --- | --- | --- | --- | --- | --- |
| – | Hovedtest | +0,23 % | 0,10 | −0,14 % | 0,15 | 0,20 | 0,68 |
| 1 | Kvalitet i referansecellen | +0,46 % | 0,002 | −0,17 % | 0,061 | −0,11 | 0,87 |
| 2 | Måned i stedet for dato | −0,00 % | 0,98 | −0,11 % | 0,28 | −1,25 | 0,25 |
| 3 | Juridisk enhet | +0,19 % | 0,24 | −0,13 % | 0,18 | – | – |
| 4a | Pelagia i Austevoll-gruppen | +0,23 % | 0,10 | −0,14 % | 0,15 | 0,20 | 0,68 |
| 4b | Ukontrollerte navnestammer | +0,23 % | 0,10 | −0,14 % | 0,15 | 0,20 | 0,68 |
| 5 | Integrerte par med | +0,16 % | 0,23 | −0,09 % | 0,34 | 0,76 | 0,036 |
| 6 | Bare norske fartøy | +0,26 % | 0,062 | −0,16 % | 0,081 | 0,14 | 0,80 |
| 7a | Før dynamiske minstepriser (2008–2015) | +0,23 % | 0,17 | −0,13 % | 0,24 | – | – |
| 7b | Etter dynamiske minstepriser (2017–2021) | +0,31 % | 0,19 | −0,21 % | 0,28 | – | – |
| 8 | Bare 2008–2020 | +0,21 % | 0,13 | −0,10 % | 0,24 | 0,19 | 0,69 |
| 9 | Markeder med minst 50 fartøy og 10 grupper | +0,28 % | 0,037 | −0,12 % | 0,26 | 0,20 | 0,68 |
| 10 | g\_vmt i stedet for HHI^K i H2 | (som hovedtest) | | +0,14 % per SD i g | 0,22 | – | – |
| 11 | Klynging på kjøpergruppe × region | +0,23 % | 0,13 | −0,14 % | 0,14 | – | – |
| 12 | Andeler på verdi | +0,83 % | < 0,001 | −0,11 % | 0,26 | 0,20 | 0,69 |
| 13 | Torsk | +0,39 % | 0,041 | −0,36 % | 0,0007 | – | – |
| 13 | Hyse | −0,09 % | 0,88 | +0,32 % | 0,25 | – | – |
| 13 | Sei | −0,01 % | 0,97 | +0,05 % | 0,72 | – | – |
| 14 | Leave-one-out-instrument (H1, bare rapportert) | +9,0 % | 0,003 | – | – | – | – |
| E1 | Lagermottakere med | +0,32 % | 0,047 | −0,18 % | 0,096 | −0,14 | 0,71 |
| E2 | Båtsfjordbruket i Kverva fra 2018 | +0,23 % | 0,11 | −0,14 % | 0,14 | 0,20 | 0,68 |
| E3 | Bred Norsk Sjømat (Vikomar + Nergård 2008–2011) | +0,23 % | 0,10 | −0,14 % | 0,15 | 0,20 | 0,68 |

**Fortegn.** H1 er positiv (feil fortegn for kjøpermakt) i alle varianter 1–12 unntatt test 2, der den er null. Den er positiv i torsk og svakt negativ i hyse og sei. H2 har riktig fortegn i alle varianter unntatt hyse og sei (g i test 10 har motsatt skala, så + er riktig fortegn). H2 er altså stabil i fortegn, men liten. Ingen variant av H2 når −0,5 % per SD i punktestimat.

**Det som skiller seg ut.**

- *Torsk alene (13).* H2 er −0,36 % per SD og signifikant (p 0,0007). 95 %-intervallet går fra −0,57 % til −0,16 %. Det er det nærmeste vi kommer en effekt av interessant størrelse. Det er én av 16 varianter, og den er ikke justert for flere tester. H1 i torsk har feil fortegn (+0,39 %).
- *Kvalitet i cellen (1).* H1 blir positiv og signifikant (+0,46 %). Del 5.2 sa at H1 som bare holder uten kvalitet i cellen, ville bety at effekten går gjennom graderingen. Her holder H1 i ingen av variantene. Sammen med H3b tyder det på at kjøpere med stor andel betaler likt eller bedre for samme kvalitet, men graderer mer ned.
- *Andeler på verdi (12).* H1 blir +0,83 %. Det er ventet: prisen står da på begge sider. Det var grunnen til å bruke rundvekt.
- *Instrumentet (14).* +9 % per SD er urimelig stort. Første trinn er sterkt (F 443, ikke klyngerobust), men eksklusjonen er svak, som del 5.3 sa. Det brukes ikke.
- *Lagermottakere med (E1).* H1 blir signifikant positiv (p 0,047). Retningen er den samme som uten. Vedtaket om å ta dem ut endrer ikke konklusjonen.
- *Gruppene (3, 4a, 4b, E2, E3).* Valg av kjøpergruppe flytter nesten ingenting.

### 5.1 Minstepris: proxy mot faktisk (H3a)

| Y2-variant | Par per SD | 95 %-KI | N | Fartøy per SD | 95 %-KI | N |
| --- | --- | --- | --- | --- | --- | --- |
| Hoved (faktisk der den finnes, ellers proxy) | −0,58 pp | [−1,67, +0,51] | 181 237 | +0,88 pp | [−0,08, +1,85] | 186 420 |
| Bare proxy | −0,42 pp | [−1,52, +0,69] | 180 496 | +0,81 pp | [−0,13, +1,75] | 186 170 |
| Bare faktisk minstepris | +1,36 pp | [+0,24, +2,49] | 67 430 | +0,06 pp | [−1,02, +1,14] | 67 927 |
| Faktisk, bare entydig kobling | +1,87 pp | [+0,61, +3,14] | 62 391 | +0,56 pp | [−0,53, +1,66] | 66 366 |
| Proxy med 10-persentil | −0,67 pp | [−1,85, +0,51] | 180 496 | +0,73 pp | [−0,23, +1,69] | 186 170 |

Med den faktiske minsteprisen selger fartøyet mer på gulvet til kjøpere med stor andel. Det peker mot kjøpermakt. Proxyen viser ikke det samme. Utvalget med faktisk minstepris er en tredjedel av hovedutvalget (2011–2018, torsk, hyse og sei med kobling). Resultatet er sekundært og ujustert.

---

## 6. H6: placebo med ekvivalenstest

Behandlet: fartøy × marked som solgte til Aker-enhetene i 2014–2015, men ikke til Lerøy. Kontroll: fartøy × marked i samme markeder som solgte til ingen av dem. D er a\_N delt på standardavviket. θ er snittet av β for 2017–2021, med 2015 som referanse. Klynging på fartøy. Grense: ±0,5 % per SD for Y1, ±0,5 pp per SD for Y2 og Y3.

| Utfall | θ per SD | SE | p | 90 %-KI | Innenfor grensen? | Forhåndstest F (p) | N | Fartøy |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Y1 | −0,09 % | 0,15 % | 0,56 | [−0,33 %, +0,15 %] | Ja | 2,45 (0,017) | 117 407 | 4 835 |
| Y2 | +2,49 pp | 1,53 pp | 0,10 | [−0,03, +5,02] | Nei | 7,98 (< 0,001) | 115 605 | 4 807 |
| Y3 | −0,34 pp | 0,32 pp | 0,29 | [−0,86, +0,18] | Nei | 1,46 (0,18) | 116 719 | 4 916 |

13 469 fartøy × marked, hvorav 2 012 behandlet.

- **TOST.** Y1 er ekvivalent med null. Y2 og Y3 er ikke. Regelen krever alle tre. «Ingen effekt» er altså ikke støttet.
- **Vanlig test.** Holm-justerte p-verdier: 0,31 (Y2), 0,57 (Y3) og 0,57 (Y1). Ingen er signifikant. «Placebo feiler» gjelder altså ikke.
- **Dom: uavklart.** Forhåndstesten feiler for Y1 og Y2. Konklusjonen er derfor merket som usikker (del 6.4). For Y2 ligger β for 2008–2014 på samme nivå (+0,03) som etter 2016. Det tyder på at 2015 var et uvanlig år for de behandlede, ikke at eierskiftet endret noe.

**Robusthet for H6.**

| Variant | Y1 θ (90 %-KI) | Y2 θ (90 %-KI) | Y3 θ (90 %-KI) |
| --- | --- | --- | --- |
| Binær D | −0,30 % [−0,95, +0,35] | +3,97 pp [−0,02, +7,95] | +0,08 pp [−0,43, +0,60] |
| Toveis klynging, fartøy og marked (28 markeder) | −0,09 % [−0,28, +0,11] | +2,49 pp [−1,20, +6,18] | −0,34 pp [−1,13, +0,45] |

Med binær D er heller ikke Y1 innenfor grensen. Ingen variant gir en signifikant θ.

---

## 7. Avvik fra registreringen

1. **Klynging på fartøynivå (H2, H4, 6.2, 6.3).** En fartøy × marked × år-observasjon har ingen enkelt kjøpergruppe. Vi klynger toveis på fartøy og fartøyets *hovedkjøper* (gruppen med størst x) i markedet og året. Robusthet 11 bruker hovedkjøper × region.
2. **Frihetsgrader.** P-verdier og intervall for koeffisientene bruker t med G − 1 frihetsgrader, der G er det minste antall klynger. Intervallene per SD bruker 1,96. Med minst 46 klynger er forskjellen under 2 % av bredden.
3. **Toveis klynging.** Når varians-matrisen fra Cameron–Gelbach–Miller ikke er positiv semidefinitt, settes negative egenverdier til null. Singletons i de faste effektene fjernes før estimering.
4. **H4-robusthet med Sun og Abraham.** Det er én hendelsesdato og én kohort. Da er estimatoren lik vanlig toveis faste effekter med binær behandling. Vi rapporterer den.
5. **H4-robusthet «Aker uten Lerøy som egen gruppe».** Den er lik placebotesten H6 og er ikke kjørt på nytt.
6. **Robusthet uten H4.** H4 er ikke definert når kjøperen er juridisk enhet (3), når utvalget deles ved 2016 (7a, 7b), og for varianter som bare gjelder H1 eller H2 (10, 11, 13). Robusthet 4 i del 7 er delt i 4a og 4b.
7. **Robusthet 12.** Andelene er på verdi, men ln Q og vekten er fortsatt rundvekt.
8. **Pelagia 2014 (6.2).** Testen krevde at Egersund Fisk kunne identifiseres med kilde. Det er gjort i del 14 (Kverva-gruppen). Testen bruker Norway Pelagic og Austevoll mot Kverva, med andeler fra 2012–2013.
9. **Kjøpere som går ut (6.3).** Vinduet var ikke registrert. Vi brukte −3 til +2 år rundt utgangsåret, med −1 som referanse, θ som snittet av år 0 til +2, og faste effekter per hendelse. Kontroll er fartøy i samme marked som ikke solgte til gruppen året før.
10. **H5.** Klynging er ikke registrert for markedsnivå. Vi klynger på marked (46). Vekt er rundvekt.
11. **H6-utvalget.** Variabelfilen fra `sluttsedler_placebo_h6.py` har 2 021 behandlede celler. Den er bygd før lagermottakerne ble tatt ut. Analysen tar dem ut og krever minst ett år før og ett etter. Da er det 2 012 behandlede celler. Kontroller i markeder uten behandlede er med. De påvirker bare marked × år-effektene.
12. **Instrumentet (14).** F for første trinn er ikke klyngerobust. Testen er bare rapportert, som registrert.
13. **Retting etter første kjøring.** H4 i robusthet 4a ble først null, fordi Lerøy heter «austevoll» når Pelagia er slått sammen med Austevoll. Det er rettet i funksjonen `tillegg()`. Ingen andre tall er endret etter at de ble sett.

Ingen spesifikasjoner utover de registrerte er lagt til.

---

## 8. Hva resultatene betyr for K-index

**Speilet for kjøpermakt.** Arbeidsnotatet (del 3.3 og 4) gir et gulv for markdown under Cournot-oligopsoni: M̄ ≥ e^(−g)/η. Om gulvet binder, skal prisen falle med kjøperens andel og med kjøpermøtt HHI. Vi finner ikke det i hvitfisk. Effekten er mindre enn 0,5 % per standardavvik i begge retninger. Dette er det samme som DKM fant for kjøpermakt i sine data.

**Hva det ikke betyr.** Gulvet er en matematisk følge av antagelsene. Resultatet viser ikke at det er galt. Det viser at antagelsene ikke beskriver dette leddet godt nok til at gulvet binder i prisene. Det er rimelig: salgslagene setter minstepris, mye selges på gulvet, og prisen er regulert. Leddet er et svakt sted å lete etter kjøpermakt. Et gulv som er sant, men ikke binder, er det tredje punktet under «what would count against the K-index» i arbeidsnotatet, del 9.

**I gitt H.** H5 er det første punktet i den samme listen: prisen reagerer ikke på I gitt H\_K. Testen er utforskende og har bare 577 observasjoner. Den teller mot, men svakt.

**Graderingen.** H3b i par og Y2 med faktisk minstepris peker i retning av kjøpermakt gjennom kvalitet og gulv, ikke gjennom pris for gitt kvalitet. Begge er sekundære, ujusterte og kan ha andre forklaringer. De er grunn til en ny, registrert test, ikke til en påstand.

**Lerøy-hendelsen.** Katalogen bruker torskekjeden med Lerøys kjøp av Havfisk som eksempel. Oppkjøpet slo nesten ikke sammen kjøpere for noe fartøy. Den kan derfor ikke teste ΔHHI eller K-index. Placeboen (H6) viser at eierskiftet alene ikke ga noen påviselig effekt på prisen, men den kan ikke utelukke effekter på gulvandel og kvalitet.

**Påstander i Kindex.** Kindex bør ikke si at K-index eller g forklarer priser i førstehåndsomsetning av fisk. Den kan si at dette er testet med forhåndsregistrering, og at testen fant ingen effekt av betydning. Påstander om markup-gulvet bør stå som teoretiske grenser, ikke som noe som er vist i data.

**Forslag til arbeidsnotatet, del 9.** Første setning («None of the tests below has been carried out») er ikke lenger riktig. Forslag:

> The buyer-side test on Norwegian first-hand sales has been run as pre-registered (whitefish 2008–2021, buyers consolidated to groups from the shareholder register). The price a vessel receives does not fall with the buyer group's share of its sales, nor with the buyer-facing HHI over time. Both 95 % intervals exclude effects of 0.5 % per standard deviation. The pre-registered verdict is that the hypothesis is rejected for this stage. Market-level prices do not respond to \( I_t \) given \( H_K \) (exploratory). Minimum prices set by the sales organisations make this a stage where the bound need not bind. The remaining tests below have not been carried out.

Teksten er et forslag. Arbeidsnotatet er ikke endret på denne grenen.
