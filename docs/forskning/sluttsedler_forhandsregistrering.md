# Forhåndsregistrering: kjøpermakt i førstehåndsomsetning av fisk

Desember 2026. Fase 1 av testen som `sluttsedler_datagrunnlag.md` (del 6) anbefaler.

**Status.** Dette dokumentet er skrevet og committet *før* noen regresjon av utfall på kjøpermakt-målene er kjørt på panelet. Piloten i datagrunnlaget (del 4) er kjent. Den brukte linjedata for torsk og hyse i Nord-Norge 2015–2021, juridiske enheter og bare prisen som utfall. Valgene under er gjort med kjennskap til den. Alt annet som står her, er bestemt før utfallene er sett. Endringer etter registreringen skal stå i en egen logg nederst, med dato og grunn.

**Hva fase 1 gjør.** Fase 1 skriver ned testen, bygger panelet (`skript/forskning/sluttsedler_panel.py`) og lager beskrivende tall. Den kjører ikke de registrerte regresjonene. Det gjør fase 2. De beskrivende tallene legges til som del 11 i en egen commit etter registreringen.

---

## 1. Hypoteser

### 1.1 Teorien

Arbeidsnotatet (del 3.3 og 4.3) bruker h\_t for selgermakt og g\_t for kjøpermakt. Leddet her er fartøy → kjøper. Selgerne er fartøy, kjøperne er mottak og foredlere. Kjøpermakt er speilet av DKM sin modell. DKM finner at leverandørens markup stiger med leverandørens andel av kundens innkjøp. Speilet er at kjøperens *markdown* stiger med kjøperens andel av fartøyets salg.

Skriv x\_vb for kjøpergruppe b sin andel av fartøy v sitt salg i markedet og året, og s\_v for fartøyets andel av markedet. Under Cournot-oligopsoni med tilbudselastisitet η per fartøy gir speilet av sats 7

```latex
\bar M = \frac{\mathrm{HHI}^{\text{kjøpermøtt}}}{\eta} \;\ge\; \frac{e^{-g}}{\eta},
\qquad \mathrm{HHI}^{\text{kjøpermøtt}} = \sum_v s_v \sum_b x_{vb}^2,
\qquad g = H(\text{kjøper}\mid\text{fartøy}) = H_K - I .
```

M̄ er snittet av markdown, (verdi for kjøper − pris)/pris. Speilet er bare teori. Arbeidsnotatet sier det samme (del 3.3). DKM rapporterer ingen støtte for kjøpermakt i sine data (fotnote 12).

### 1.2 Kobling til K-index

K-index for kjeden er summen av leddenes entropi. For ett ledd fartøy → kjøper er g = H\_K − I og h = H\_F − I, der H\_F og H\_K er entropien i fartøyenes og kjøpernes markedsandeler og I er den gjensidige informasjonen. Høy I betyr at fartøy og kjøpere er bundet til hverandre. Gitt H\_K senker høy I g og hever gulvet for markdown. Vi regner H\_F, H\_K, I, h, g og kjøpermøtt HHI per marked og år.

### 1.3 Hypotesene som testes

Utfallene er definert i del 3. Fortegnene gjelder kjøpermakt.

| Nr. | Nivå | Påstand | Fortegn | Status |
| --- | --- | --- | --- | --- |
| H1 | Par | Prisen faller med x\_vb, sammenlignet innen samme fartøy, marked og år | β < 0 | Primær |
| H2 | Fartøy | Prisen faller når fartøyets kjøpermøtte HHI stiger, innen samme fartøy over tid | β < 0 | Primær |
| H3a | Par og fartøy | Andelen solgt på minsteprisen stiger med x\_vb og kjøpermøtt HHI | β > 0 | Sekundær |
| H3b | Par og fartøy | Andelen nedgradert vare stiger med x\_vb og kjøpermøtt HHI | β > 0 | Sekundær |
| H4 | Hendelse | Fartøy som solgte til både Lerøy og Norway Seafoods eller Havfisk før 2016, får lavere relativ pris etter sammenslåingen, mer jo større ΔHHI | β < 0 | Primær |
| H5 | Marked | Gitt H\_K har markeder med høy I lavere relativ pris | β < 0 | Utforskende |
| H6 | Hendelse (placebo) | Fartøy som solgte til Aker-enheter, men ikke til Lerøy, før 2016, får *ingen* endring i Y1, Y2 eller Y3 etter at Lerøy overtok. Eieren skifter, men kjøpermøtt HHI er uendret. Lagt til 15.12.2026, se del 6.4 | θ = 0 (ekvivalens) | Placebo |

Hovedutvalget for H1–H4 er hvitfisk (torsk, hyse, sei). Pelagisk (sild, makrell) testes for seg. Der går nesten alt over elektronisk auksjon, så bindingen er svakere og tolkningen en annen (se datagrunnlaget del 2.2).

---

## 2. Utvalg

- **År:** 2008–2021. Da har 95–97 % av verdien kjøper-ID (datagrunnlaget, tabell 1). 2021 er med, men sedler med salgsdato i desember 2021 tas ut, fordi kjøper-ID forsvinner fra da.
- **Arter:** torsk (Torsk, Nordøstarktisk torsk), hyse (Hyse, Nordøstarktisk hyse), sei, sild (alle sildeslag) og makrell. Artene følger `ARTSGRUPPE` i `sluttsedler_felles.py`.
- **Marked:** artsgruppe × landingsregion × redskapsgruppe × år. Regionene er Nord-Norge, Midt-Norge, Vestlandet og Sør- og Østlandet, som i datagrunnlaget. Redskapsgruppen er «Redskap - hovedgruppe» (konvensjonelle, trål, not, annet).
- **Dokumenter:** bare sluttsedler.

**Eksklusjonsregler**, i denne rekkefølgen:

1. Rundvekt ≤ 0 eller beløp for fisker mangler.
2. Landet utenfor Norge (landingsfylke tomt). Region «Utland/ukjent» er ute.
3. Salgsdato i desember 2021.
4. Ukjent fartøy etter koblingen i del 5.5.
5. Ukjent kjøper (tom «Mottaker ID»). *Fra 17.12.2026:* Mottakere som er lager eller terminal (`kjoper_lager`, del 14.4: Vesterålen Shipping) regnes også som ukjent kjøper. Robusthet: med dem.
6. Markeder med færre enn 20 fartøy eller færre enn 5 kjøpergrupper i året.
7. Par der fartøyets eier og kjøperen er i samme konsern (del 5.6). De er med i en robusthetstest.
8. For prisutfallene: linjer uten pris, linjer med «Anvendelse hovedgruppe» ulik konsum for hvitfisk, og linjer med pris mer enn faktor 3 fra cellemedianen.

Andelene (x, s, HHI, entropi) regnes på *alle* linjer som overlever regel 1–7. Prisutfallene regnes bare på linjene som også overlever regel 8.

---

## 3. Enhet og variabler

### 3.1 Enhet

Fartøy v × kjøpergruppe b × marked m × år t. Kjøpergruppe er konsern etter del 5.4, ikke juridisk enhet. Panelet vektes med rundvekt i paret.

### 3.2 Pris

Prisen per linje l er **kroner per kg rundvekt**: «Beløp for fisker» delt på «Rundvekt». «Enhetspris for fisker» er per kg produktvekt og brukes ikke (datagrunnlaget, del 2.1).

### 3.3 Utfall

**Y1: relativ log pris.** For hver linje regnes log p\_l minus det vektede snittet av log p i referansecellen. Cellen er art × produkttilstand × konserveringsmåte × størrelsesgruppe × salgsdato × landingsfylke. Kvalitet er *ikke* med i cellen, fordi kjøperen setter kvaliteten (del 4.2). Y1 for paret er snittet av linjeavvikene, vektet med rundvekt. Celler med bare én kjøpergruppe gir ingen informasjon og tas ut.

**Y2: andel solgt på minsteprisen.** Det åpne uttrekket har ingen kolonne for minstepris (133 kolonner, lest fra filhodet). Råfisklaget publiserer minstepriser i rundskriv, og fra oktober 2016 dynamiske minstepriser for torsk hver 14. dag (verifisert via Råfisklagets årsberetning 2016). Vi har ikke funnet en samlet, maskinlesbar serie for 2008–2021. Vi bruker derfor en proxy:

- Cellen for gulvet er art × produkttilstand × konserveringsmåte × størrelsesgruppe × salgslag × ISO-uke.
- Gulvet f\_c er den rundvektvektede 5-persentilen av pris per kg rundvekt i cellen.
- En linje er «på gulvet» når p\_l ≤ 1,02 · f\_c.
- Y2 for paret er andelen rundvekt på gulvet.
- Bare hvitfisk. Bare celler med minst 30 linjer og minst 3 kjøpergrupper.

Proxyen fanger at minsteprisen gir en masse i bunnen av fordelingen. Den er feil når hele cellen ligger over minsteprisen. Da måler den bare bunnen av fordelingen. Robusthet: 10-persentilen, og et gulv fra bunching (den laveste prisen med minst 5 % av cellens vekt innen ±1 %). Hvis minsteprislistene kan samles inn (open question, del 10), erstatter de proxyen i fase 2. Det må i så fall avgjøres og loggføres før utfallene kjøres.

*Endret 15.12.2026, før utfallene er kjørt:* Y2 bruker nå Råfisklagets faktiske minstepriser der de finnes, og proxyen ellers. Se del 12 og endringsloggen.

**Y3: kvalitetsfordelingen.** Y3 er andelen av parets rundvekt med kvalitet under A: «B», «Skadd», «Vrak», «Frostskadet», «Afrika» og «Offal». «Ekstra» og «A» regnes som god vare. «Uspesifisert» tas ut av nevneren. Bare hvitfisk, fordi kvalitetsfeltet ikke brukes for pelagisk (datagrunnlaget, del 2.1). I torsk 2019 er 99,0 % av rundvekten A. Utfallet er altså sjeldent, se del 9.

### 3.4 Forklaringsvariabler

Alle andeler regnes på rundvekt i markedet og året, ikke på verdi. Da står ikke prisen på begge sider.

- x\_vbmt: kjøpergruppens andel av fartøyets salg i markedet.
- σ\_vbmt: fartøyets andel av kjøpergruppens innkjøp i markedet (kontroll, speilet av DKM sin selgerandel).
- HHI^K\_vmt = Σ\_b x\_vbmt²: kjøpermøtt HHI for fartøyet.
- g\_vmt = −Σ\_b x\_vbmt ln x\_vbmt: fartøyets kjøperentropi (alternativ til HHI^K).
- s\_vmt og m\_bmt: fartøyets og kjøpergruppens markedsandel.
- Per marked og år: H\_F, H\_K, I, h, g og kjøpermøtt HHI (del 1.2).

---

## 4. Spesifikasjoner, faste effekter og klynging

**H1 (par).**

```latex
Y_{vbmt} = \beta_1 x_{vbmt} + \beta_2 \sigma_{vbmt} + \beta_3 \ln Q_{vbmt}
         + \alpha_{vmt} + \gamma_{bmt} + \varepsilon_{vbmt}
```

α\_vmt er fartøy × marked × år. γ\_bmt er kjøpergruppe × marked × år. β\_1 identifiseres bare fra fartøy som selger til minst to kjøpergrupper i markedet og året. Det er sammenligningen DKM gjør, speilet.

**H2 (fartøy).** Y aggregert til fartøy × marked × år.

```latex
Y_{vmt} = \beta\,\mathrm{HHI}^{K}_{vmt} + \delta\, s_{vmt} + \alpha_{vm} + \tau_{mt} + \varepsilon_{vmt}
```

α\_vm er fartøy × marked. τ\_mt er marked × år. β identifiseres av endringer i samme fartøy over tid.

**H5 (marked).** Y1 regnes da mot en nasjonal referansecelle (vare × måned × år, uten fylke), fordi den lokale cellen fjerner forskjellene mellom markeder. Regresjon av markedets snitt på I og H\_K, med faste effekter for artsgruppe × redskap, region og år.

**Klynging.** Toveis på fartøy og kjøpergruppe (Cameron, Gelbach og Miller 2011, verifisert via api.crossref.org). Robusthet: klynging på kjøpergruppe × region, fordi de største gruppene er få.

**Vekter.** Rundvekt i enheten.

---

## 5. Trusler mot identifikasjonen

### 5.1 Minstepriser

Fiskesalslagslova gir salgslagene rett til å fastsette minstepris, og det er forbudt å selge under den (§§ 11–12, verifisert via lovdata.no). Prisen er altså avkortet nedenfra. Kjøpermakt kan vise seg som at prisen ligger *på* gulvet, ikke under. Tiltak:

- Y2 måler andelen på gulvet direkte.
- Y1 er relativ til cellen på samme dag og i samme fylke. Et gulv som er felles i cellen, faller ut.
- Råfisklaget innførte dynamiske minstepriser for torsk fra oktober 2016 og for sei fra februar 2017 (verifisert via årsberetning 2016). Minsteprisen regnes da fra oppnådde snittpriser. Vi deler utvalget i før og etter disse datoene som robusthet. Overgangen ligger nær Lerøy-hendelsen. Kontrollgruppen i del 6 møter den samme overgangen.

### 5.2 Kjøperen setter kvaliteten

Kvalitet er «kjøparane sine lokale vurderingar» (datagrunnlaget, del 2.1). Forringet vare kan prises inntil 40 % under minsteprisen etter avtale (rundskriv 20/2020, verifisert via rafisklaget.no). Kjøpermakt kan derfor gå gjennom graderingen. Tiltak: kvalitet er ikke med i referansecellen for Y1, og Y3 er eget utfall. Robusthet: Y1 med kvalitet i cellen. Hvis H1 bare gjelder uten kvalitet i cellen, tolkes det som at effekten går gjennom graderingen.

### 5.3 Endogen matching

Fartøy som er bundet til én kjøper, er ulike andre fartøy (lengde, redskap, havn). Piloten viste at fortegnet snur med fartøyfaste effekter. Tiltak:

- H1 har fartøy × marked × år-effekter. Bare variasjon mellom kjøpere for samme fartøy brukes.
- H2 har fartøy × marked-effekter. Bare endringer over tid brukes.
- H4 bruker en eierhendelse som fartøyene ikke styrer.
- Robusthet: et instrument i DKM-stil for x\_vb, kjøpergruppens innkjøp fra *andre* fartøy i markedet (leave-one-out). Eksklusjonen er svak, fordi begge følger størrelse. Den rapporteres, men brukes ikke i beslutningsregelen.

### 5.4 Juridisk enhet eller konsern

Kjøpermakt virker på konsernnivå. «Mottaker ID» er juridisk enhet. Enhetsregisteret har «overordnetEnhet» bare for underenheter, ikke for eierskap. Fremgangsmåten:

1. Er «Mottaker ID» en underenhet, brukes hovedenheten.
2. En kuratert konsernliste for de største kjøperne. Hver gruppe har en kilde og et gyldighetsrom i år. Medlemskap avgjøres av navnet enheten hadde midt i året, eller et tidligere navn i Enhetsregisteret, som må inneholde gruppens navnestamme.
3. Alle andre enheter er sin egen gruppe.

Gruppene i hovedspesifikasjonen:

| Gruppe | År | Navnestammer | Kilde |
| --- | --- | --- | --- |
| Aker (Norway Seafoods og Havfisk) | 2008–2015 | NORWAY SEAFOODS, AKER SEAFOODS, HAVFISK | Meldingen Lerøy/Havfisk/Norway Seafoods: begge kontrollert av Aker (verifisert via konkurransetilsynet.no) |
| Austevoll (Lerøy og Norway Pelagic; *endret 15.12.2026, se del 13*) | 2008–2013 | LERØY, NORWAY PELAGIC | Meldingen over: Lerøy kontrollert av Austevoll Seafood ASA. EU-sak M.7035: Norway Pelagic ASA heleid av Austevoll (verifisert via ec.europa.eu) |
| Lerøy | 2014–2015 | LERØY | Som over |
| Lerøy (med Norway Seafoods og Havfisk) | 2016–2021 | LERØY, NORWAY SEAFOODS, AKER SEAFOODS, HAVFISK | Meldingen over, aksjekjøpsavtaler datert 2. juni 2016 |
| Pelagia | 2014–2021 | PELAGIA, NORWAY PELAGIC | EU-sak M.7035: felleskontrollert foretak av Austevoll og Kverva (Kvefi), med Norway Pelagic, Welcon og Egersund Fisk, godkjent 19.12.2013 (verifisert via ec.europa.eu) |
| Nergård | 2008–2021 | NERGÅRD | Nergård AS, årsregnskap 2024: morselskap i Nergård-konsernet med datterselskapene Nergård Senja, Nergård Seafood, Nergård Fisk, Nergård Sørøya, Nergård Sild og Nergård Havfiske (verifisert via nergard.no) |

Begrensninger vi kjenner:

- Pelagia er felleskontrollert av Austevoll og Kverva. Hovedspesifikasjonen behandler Pelagia som egen gruppe. Robusthet: Pelagia i Austevoll-gruppen med Lerøy.
- Egersund Fisk inngikk i Pelagia, men vi har ikke funnet organisasjonsnummeret. Enheter med «EGERSUND» i navnet er derfor *ikke* lagt til Pelagia. Det er et åpent spørsmål.
- Nergård-listen er fra 2024. Vi har ikke kontrollert når hver enhet kom inn. Lofoten Viking (52,3 % i 2024) og Global Sildeinvest (49 % fra 31.12.2023) er ikke slått sammen med Nergård.
- Navnestammer som ikke er kontrollert mot en kilde (for eksempel SPERRE, FOSNAVAAG, PRESTFJORD, GLOBAL), brukes bare i en robusthetstest.

Dekningen rapporteres i del 11: hvor stor del av verdien som ligger i enheter som er slått sammen til en gruppe med flere enheter.

### 5.5 Utenlandske fartøy

Om lag 15 % av verdien mangler «Fartøy ID», og nesten alt er utenlandske fartøy (datagrunnlaget, del 1.1). Fartøyet identifiseres da med «Radiokallesignal (seddel)», ellers med «Registreringsmerke (seddel)», sammen med fartøynasjonaliteten. Linjer uten noen av dem er ute (regel 4). Robusthet: bare norske fartøy.

### 5.6 Vertikal integrasjon

Noen fartøy eies av samme konsern som kjøperen. Eksempler er Havfisk sine trålere og Norway Seafoods sine anlegg før 2016 (begge Aker), og Nergård Havfiske. Prisen i slike par er en internpris. Fartøyets eier finnes i «Fisker ID» når den er et organisasjonsnummer. For fartøy på 28 meter og mer slås «Fisker ID» opp i Enhetsregisteret, og navnet sjekkes mot navnestammene i del 5.4. Treff gir integrerte par, som tas ut av hovedutvalget (regel 7). Mindre fartøy sjekkes ikke. Det er en kjent mangel.

---

## 6. Hendelsesstudie

### 6.1 Lerøy, Havfisk og Norway Seafoods 2016

Lerøy Seafood Group meldte 30. juni 2016 kjøpet av 64,4 % av Havfisk ASA og 73,6 % av Norway Seafoods Group AS. Aksjekjøpsavtalene er datert 2. juni 2016. Norway Seafoods hadde «Norges største innkjøpsnettverk for hvitfisk (tretten stasjoner)» og kjøpte fra over 600 fartøy (verifisert via konkurransetilsynet.no, meldingen, offentlig versjon). Datoen da kontrollen gikk over, har vi ikke verifisert. 2016 er derfor et overgangsår og tas ut av estimeringen. Før er 2008–2015, etter er 2017–2021.

*Lagt til 15.12.2026:* Kontrolldatoen er 31. august 2016. Da ble aksjene overført til Lerøy Seafood Group etter de siste offentlige godkjenningene. Lerøy fikk 100 % av begge selskapene 27. oktober 2016, og konsoliderte dem fra 1. september 2016 (verifisert via Lerøys årsrapport 2016 og kvartalsrapport for 4. kvartal 2016, leroyseafood.com). Datoen ligger inne i 2016, så regelen om å ta ut 2016 står.

**Behandling.** For hvert fartøy og hvitfiskmarked regnes andelene i 2014–2015 til Lerøy-enhetene (a\_L) og til Norway Seafoods og Havfisk (a\_N). Den mekaniske økningen i kjøpermøtt HHI ved sammenslåingen er ΔHHI\_vm = 2 a\_L a\_N. Det er dHHI-logikken brukt per fartøy, med andeler fra før hendelsen.

**Spesifikasjon.**

```latex
Y_{vmt} = \sum_{k \ne 2015} \beta_k\, \Delta\mathrm{HHI}_{vm}\, \mathbf{1}[t = k] + \alpha_{vm} + \tau_{mt} + \varepsilon_{vmt}
```

Kontrollgruppen er fartøy i samme marked med ΔHHI = 0. H4 er gjennomsnittet av β\_k for 2017–2021. Det er én hendelsesdato, så vanlig toveis faste effekter er gyldig her. Robusthet: binær behandling (ΔHHI > 0) med estimatoren til Sun og Abraham (2021), og fartøy som solgte til Norway Seafoods eller Havfisk *uten* Lerøy som egen gruppe (kjøperen forsvinner ikke, men eieren skifter).

**Forhåndstest.** β\_k for 2008–2014 skal samlet ikke være forskjellig fra null (F-test, 5 %). Feiler den, rapporteres H4, men den teller ikke i beslutningsregelen.

### 6.2 Pelagia 2014 (sekundær)

EU-kommisjonen godkjente 19. desember 2013 at Austevoll og Kvefi (Kverva) etablerte et felleskontrollert foretak. Austevoll bidro med Norway Pelagic ASA og Welcon Invest, Kvefi med Egersund Fisk AS (verifisert via ec.europa.eu, sak M.7035). Foretaket er Pelagia AS. Hendelsen brukes bare hvis Egersund Fisk sine kjøper-ID-er kan identifiseres med kilde før fase 2. Ellers endrer den ingen gruppe i dataene og kan ikke testes.

### 6.3 Kjøpere som går ut

En kjøpergruppe regnes som utgått når den hadde minst 1 % av markedets rundvekt i år t − 1 og ingen kjøp i noe marked i år t og t + 1. Fartøy med x\_vb ≥ 0,2 til gruppen i år t − 1 er behandlet. Dette er en sekundær hendelsesstudie med samme form som 6.1, stablet per hendelse. Den bygger bare på dataene og krever ingen ekstern kilde.

### 6.4 Placebo: eierskifte uten endring i konsentrasjon (H6, lagt til 15.12.2026)

Lagt til før noen utfallsregresjon er kjørt.

**Idé.** Når Lerøy overtar Aker-enhetene, skifter eieren for fartøyene som solgte til Aker. For et fartøy som ikke solgte til Lerøy før, endres ikke kjøpermøtt HHI: andelen som gikk til Aker, går nå til Lerøy, og ingen andeler slås sammen (ΔHHI\_vm = 2 a\_L a\_N = 0). Teorien sier da at prisen ikke skal endre seg. Finner vi en effekt, skyldes den noe annet enn konsentrasjon, for eksempel ny innkjøpspolitikk, endret drift i Norway Seafoods eller felles sjokk for Aker-fartøyene. Det ville svekke tolkningen av H4 og av H1–H2.

**Hypotese.** Eierskiftet har ingen effekt på Y1 (relativ log pris), Y2 (andel ved minsteprisen, del 12) og Y3 (andel under A): θ = 0. Vi vil kunne *støtte* «ingen effekt», ikke bare unnlate å forkaste den. Derfor brukes en ekvivalenstest (TOST). Der er nullhypotesen at |θ| er minst like stor som den minste interessante effekten. Den vanlige testen av θ = 0 kjøres også.

**Hendelsesdato.** 31. august 2016 (del 6.1, verifisert). 2016 tas ut.

**Hendelsesvindu.** Før: 2008–2015, med 2015 som referanseår. Etter: 2017–2021. θ er snittet av β\_k for 2017–2021.

**Utvalg.** Hvitfisk (torsk, hyse, sei), hovedutvalget i del 2. Enheten er fartøy × marked × år, som i H2. Marked er artsgruppe × region × redskapsgruppe. Andelene regnes i 2014–2015:

- a\_N: fartøyets andel av rundvekten i markedet til Aker-enhetene (gruppen «aker» i del 5.4 og del 13: Norway Seafoods, Havfisk og Aker Seafoods).
- a\_L: andelen til Lerøy-enhetene (gruppen «leroy» i 2014–2015).

**Behandlet:** fartøy × marked med a\_N > 0 og a\_L = 0.
**Kontroll:** fartøy × marked i samme marked med a\_N = 0 og a\_L = 0.
Fartøy × marked med a\_L > 0 er med i H4 og tas ut her. Fartøy × marked som ikke solgte i 2014–2015, har ingen andeler og tas ut. En celle må ha minst ett år før og ett år etter for å bidra.

**Spesifikasjon.**

```latex
Y_{vmt} = \sum_{k \ne 2015} \beta_k\, D_{vm}\, \mathbf{1}[t = k] + \alpha_{vm} + \tau_{mt} + \varepsilon_{vmt}
```

D\_vm er eksponeringen a\_N delt på standardavviket til a\_N blant behandlede og kontroller. Det gir effekten per standardavvik, som i beslutningsregelen. Robusthet: binær D\_vm = 1[a\_N > 0]. α\_vm er fartøy × marked. τ\_mt er marked × år. Vekter: rundvekt i cellen.

**Klynging.** På fartøy. Kjøpergruppe kan ikke brukes, fordi behandlingen er knyttet til én gruppe. Robusthet: toveis på fartøy og marked.

**Forhåndstest.** β\_k for 2008–2014 skal samlet ikke være forskjellig fra null (F-test, 5 %). Feiler den, rapporteres H6, men konklusjonen merkes som usikker.

**Beslutningsregel.** Minste interessante effekt er den samme som for H1 og H2: 0,5 % per standardavvik for Y1. For Y2 og Y3, som er andeler, er grensen 0,5 prosentpoeng per standardavvik.

- *Ingen effekt støttet:* For alle tre utfallene ligger 90 %-intervallet for θ innenfor ±grensen (TOST med to ensidige tester på 5 %). Siden alle tre må holde, trengs ingen justering for flere tester (intersection–union).
- *Placebo feiler:* For minst ett utfall er θ forskjellig fra null etter Holm-justering over de tre utfallene (5 %). Da rapporteres H1, H2 og H4 med en merknad om at eierskifte alene ser ut til å påvirke prisen.
- *Uavklart* ellers.

H6 er ikke i primærfamilien og endrer ikke regelen i del 8.

---

## 7. Robusthet

Hver test rapporteres for H1, H2 og H4 på Y1.

1. Kvalitet med i referansecellen for Y1.
2. Referansecelle med måned i stedet for dato.
3. Kjøper som juridisk enhet, ikke gruppe.
4. Bredere grupper: Pelagia i Austevoll-gruppen, og navnestammene som ikke er kontrollert.
5. Integrerte par med.
6. Bare norske fartøy.
7. Før og etter dynamiske minstepriser (oktober 2016 for torsk, februar 2017 for sei).
8. Bare 2008–2020 (uten 2021).
9. Markeder med minst 50 fartøy og 10 kjøpergrupper.
10. g\_vmt i stedet for HHI^K\_vmt i H2.
11. Klynging på kjøpergruppe × region.
12. Andeler på verdi i stedet for rundvekt.
13. Hver art for seg.
14. Leave-one-out-instrumentet (5.3), bare rapportert.

---

## 8. Beslutningsregel

**Primærfamilien** er H1, H2 og H4 på Y1 i hvitfisk. Tre tester. Signifikans justeres med Holm på 5 %.

**Minste interessante effekt.** 0,5 % lavere pris per standardavvik i x\_vb (H1) eller HHI^K (H2). For H4: 1 % lavere pris for et fartøy med ΔHHI = 0,1. Mindre effekter har liten økonomisk betydning gitt at restvariasjonen i prisen er 4–6 % (datagrunnlaget, tabell 4).

**Støtte** når

- minst én primærtest er negativ og signifikant etter Holm,
- ingen primærtest er positiv og signifikant,
- og fortegnet holder i minst 9 av de 13 første robusthetstestene for den testen som gir støtte.

**Forkastet** når alle tre primærtestene har et 95 %-intervall som utelukker den minste interessante effekten (det vil si at nedre grense er over −0,5 % per SD, eller over −1 % for H4). En positiv og signifikant primærtest regnes også som mot hypotesen.

**Uavklart** ellers.

Sekundærhypotesene (H3a, H3b, pelagisk, 6.2 og 6.3) og H5 rapporteres med ujusterte p-verdier og påvirker ikke konklusjonen.

---

## 9. Statistisk styrke

Vi bruker piloten (datagrunnlaget, tabell 7) som grunnlag. Torsk i Nord-Norge 2015–2021, med fartøy × år og kjøper × år: standardfeilen på x\_vb var 0,002–0,003, og ett standardavvik i x\_vb er om lag 0,4. Standardfeilen per standardavvik er da om lag 0,1 prosentpoeng. Minste påvisbare effekt med 80 % styrke og 5 % nivå er 2,8 standardfeil, altså om lag 0,3 % per SD. Det er under den minste interessante effekten. Panelet dobler antall år og tar med hyse og sei. Styrken bør derfor holde for H1.

For hyse var standardfeilen per SD om lag 0,25 prosentpoeng, og minste påvisbare effekt om lag 0,7 %. Hyse alene har altså ikke nok styrke.

For H2 er variasjonen innen fartøy over tid ukjent før panelet er bygd. Fase 1 rapporterer standardavviket i HHI^K innen fartøy (del 11).

For H4 avhenger styrken av hvor mange fartøy som er eksponert. Regel: har færre enn 50 fartøy ΔHHI ≥ 0,05, flyttes H4 ut av primærfamilien. Holm gjelder da for to tester. Tallet rapporteres i del 11 og er kjent før fase 2.

Y3 har et snitt under 1 % for torsk. Utfallet er sjeldent, og styrken er lav. Det er en grunn til at H3b er sekundær.

---

## 10. Åpne spørsmål før fase 2

1. Kan Råfisklagets minsteprislister 2008–2021 samles inn og kodes? Da erstatter de proxyen for Y2. *Besvart 15.12.2026: delvis. Se del 12.*
2. Egersund Fisk sine kjøper-ID-er og Pelagia-hendelsen (6.2).
3. Skal konsernlisten utvides med eierdata, for eksempel fra Aksjonærregisteret eller årsregnskap? Det må gjøres før utfallene kjøres. *Delvis gjort 15.12.2026 for de 50 største kjøperne. Se del 13.*
4. Datoen da Lerøy fikk kontroll over Havfisk og Norway Seafoods. *Besvart 15.12.2026: 31. august 2016, se del 6.1.*
5. Bør Fiskeridirektoratet spørres om kjøper-ID for 2022–2025?

---

## 11. Beskrivende tall (lagt til etter registreringen)

Denne delen er skrevet etter at del 1–10 ble committet. Den bygger på `skript/forskning/sluttsedler_panel.py`. Ingen regresjon av utfall på andelene er kjørt. Tallene er bare panelets størrelse, dekning, behandlingsvariablene og hvor mye av utfallene som finnes. Byggingen tar om lag 4 minutter med fire prosesser, og panelet er 42 MB (gitignorert).

### 11.1 Panelets størrelse

Tabell 11.1. Hovedutvalget: markeder med minst 20 fartøy og 5 kjøpergrupper, uten integrerte par.

| År | Par | Fartøy | Kjøpergrupper | Markeder | Verdi (mrd. kr) | Andel av verdien i panelet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2008 | 34 739 | 6 045 | 432 | 39 | 11,2 | 0,991 |
| 2010 | 29 827 | 5 360 | 396 | 42 | 11,2 | 0,975 |
| 2012 | 29 804 | 5 287 | 415 | 44 | 13,0 | 0,980 |
| 2014 | 28 073 | 5 835 | 436 | 42 | 13,1 | 0,973 |
| 2016 | 29 765 | 6 220 | 395 | 42 | 16,0 | 0,956 |
| 2018 | 29 833 | 6 528 | 418 | 41 | 16,8 | 0,962 |
| 2020 | 31 383 | 6 927 | 429 | 42 | 18,9 | 0,961 |
| 2021 | 28 155 | 5 679 | 404 | 43 | 17,6 | 0,957 |

Over alle 14 år har panelet om lag 418 000 par (fartøy × kjøpergruppe × marked × år). Om lag 30 av markedene per år er hvitfisk og 12 er pelagiske. Regel 1–5 beholder 97–99 % av verdien i 2008–2020 og 89 % i 2021. I 2021 mangler 3,1 % av verdien kjøper, selv uten desember.

### 11.2 Fartøy og kjøpere

- **Utenlandske fartøy.** 13–19 % av verdien er fra utenlandske fartøy. 97–100 % av den verdien kobles med radiokallesignal. Ingen verdi står igjen uten fartøy etter koblingen.
- **Kjøpergrupper.** 25–35 juridiske enheter er slått sammen til de kuraterte gruppene. De har 21–28 % av verdien (tabell 11.2). Med navnestammene som ikke er kontrollert, er andelen 38–47 %. Resten er enheter som står alene. Det er altså fortsatt mange enheter som kan tilhøre konsern vi ikke kjenner.
- **Integrerte par.** Fartøy på 28 m og over der eieren (Fisker ID) har samme navnestamme som kjøpergruppen, står for 3,8 % av rundvekten i torsk, 5,2 % i hyse og 1,6 % i sei. De er ute av hovedutvalget.

Tabell 11.2. Andel av verdien (alle fem arter) i de kuraterte gruppene.

| År | Aker | Austevoll | Lerøy | Nergård | Pelagia | Sum | Sum med navnestammer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2008 | 0,045 | 0,144 | – | 0,018 | – | 0,207 | 0,379 |
| 2012 | 0,041 | 0,167 | – | 0,050 | – | 0,258 | 0,479 |
| 2014 | 0,038 | – | 0,008 | 0,043 | 0,128 | 0,216 | 0,445 |
| 2015 | 0,046 | – | 0,012 | 0,044 | 0,158 | 0,260 | 0,423 |
| 2016 | – | – | 0,052 | 0,048 | 0,157 | 0,257 | 0,433 |
| 2018 | – | – | 0,081 | 0,043 | 0,145 | 0,269 | 0,444 |
| 2021 | – | – | 0,058 | 0,048 | 0,171 | 0,277 | 0,463 |

### 11.3 Kjøpermøtt HHI

Tabell 11.3. Kjøpermøtt HHI per fartøy × marked × år, vektet med rundvekt. «Én kjøper» er andelen fartøy × marked med bare én kjøpergruppe.

| År | Hvitfisk: HHI^K | Hvitfisk: p25 | Hvitfisk: én kjøper (antall / vekt) | Hvitfisk: g | Pelagisk: HHI^K | Pelagisk: én kjøper (antall / vekt) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2008 | 0,641 | 0,75 | 0,59 / 0,28 | 0,76 | 0,616 | 0,47 / 0,21 |
| 2010 | 0,649 | 0,80 | 0,61 / 0,30 | 0,74 | 0,600 | 0,43 / 0,21 |
| 2012 | 0,642 | 0,82 | 0,63 / 0,26 | 0,75 | 0,660 | 0,52 / 0,31 |
| 2014 | 0,659 | 0,86 | 0,65 / 0,30 | 0,74 | 0,698 | 0,61 / 0,35 |
| 2016 | 0,649 | 0,91 | 0,68 / 0,27 | 0,75 | 0,754 | 0,67 / 0,41 |
| 2018 | 0,707 | 0,91 | 0,68 / 0,33 | 0,63 | 0,733 | 0,57 / 0,37 |
| 2020 | 0,667 | 0,92 | 0,68 / 0,32 | 0,72 | 0,724 | 0,54 / 0,32 |
| 2021 | 0,699 | 0,89 | 0,66 / 0,30 | 0,62 | 0,689 | 0,54 / 0,34 |

Medianen er 1 i alle år: over halvparten av fartøyene selger til én kjøpergruppe i markedet. De er små. Målt i rundvekt selger 70 % til minst to grupper. H1 identifiseres bare fra dem.

Kjøpermøtt HHI i hvitfisk steg fra 0,64 i 2008 til 0,70 i 2021. Det meste av økningen kom fra 2017. I pelagisk steg den fra 0,62 til 0,75 mellom 2008 og 2015 og har falt litt siden. Pelagia ble etablert i 2014, men økningen startet før.

Tabell 11.4. Markedsmål for hvitfisk, snitt over markedene vektet med verdi (nats).

| År | H\_F | H\_K | I | h | g | HHI kjøperleddet | Kjøpermøtt HHI |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2008 | 5,39 | 3,39 | 2,72 | 2,67 | 0,67 | 0,089 | 0,673 |
| 2012 | 5,06 | 3,31 | 2,56 | 2,50 | 0,76 | 0,076 | 0,641 |
| 2016 | 5,09 | 3,30 | 2,52 | 2,57 | 0,78 | 0,083 | 0,643 |
| 2018 | 5,20 | 3,16 | 2,53 | 2,67 | 0,63 | 0,109 | 0,707 |
| 2021 | 5,08 | 3,05 | 2,40 | 2,69 | 0,65 | 0,106 | 0,689 |

Leddets HHI er 0,08–0,11, men kjøpermøtt HHI er 0,64–0,71. Fra 2008 til 2021 falt H\_K med 0,34 nats og I med 0,33. g er derfor nesten uendret. Kjøpersiden ble mer konsentrert, men bindingen mellom fartøy og kjøper ble svakere.

### 11.4 Hva dette betyr for styrken

- **H2.** Standardavviket i kjøpermøtt HHI er 0,32 i alt og 0,175 innen samme fartøy og marked over tid (hvitfisk, vektet). Om lag halvparten av variasjonen er altså innen fartøy. Med standardfeilen fra piloten (0,0025 per enhet HHI) er minste påvisbare effekt om lag 0,1 % per standardavvik. Styrken holder trolig, men standardfeilen kan bli større med fartøyfaste effekter.
- **H4.** Bare 26 fartøy × marked hadde salg til både Lerøy-enheter og Aker-enheter i 2014–2015. Ingen har ΔHHI ≥ 0,05. Største snitt i et marked er 0,02. Lerøy kjøpte lite hvitfisk før 2016 (0,8–1,2 % av verdien). Etter regelen i del 9 er H4 ute av primærfamilien. Primærfamilien er H1 og H2, og Holm gjelder for to tester.
- **Hva hendelsen likevel gir.** 2 341 fartøy × marked solgte til Aker-enheter uten å selge til Lerøy. For dem skiftet eieren av kjøperen, men konsentrasjonen de møtte, endret seg ikke. Det er en test av eierskifte uten ΔHHI, og den er ikke registrert. Den må eventuelt legges til i endringsloggen før fase 2.
- **Utfallene.** Y1 finnes for 60–75 % av rundvekten. Resten ligger i celler med bare én kjøpergruppe. Y2 finnes for 39–69 % av hvitfisken. Snittet er høyt: 39 % i torsk, 25 % i hyse og 52 % i sei. Proxyen fanger altså en stor masse i bunnen av fordelingen. Det stemmer med et bindende gulv, men kan også bety at 5-persentilen er for grov. Y3 har snitt 1,1 % i torsk og sei og 2,0 % i hyse.

## 12. Råfisklagets minstepriser (lagt til 15.12.2026)

Dette er gjort før noen utfallsregresjon er kjørt.

### 12.1 Hva vi fant

Råfisklaget gir ut minsteprislistene som rundskriv, «Minstepriser til fisker fra og med …», tre ganger i året. Det gamle nettstedet med rundskrivarkivet svarer ikke lenger. Rundskrivene ligger i Internet Archive. Listen over utgåtte rundskriv (verifisert via web.archive.org, svarer 200) har oppføringer fra juni 2009. Det nye nettstedet har bare rundskriv fra 2016 og dagens priser (verifisert via rafisklaget.no, API-ene svarer 200).

| Periode | Torsk | Hyse | Sei |
|---|---|---|---|
| 1.1.2008–9.1.2011 | ikke funnet | ikke funnet | ikke funnet |
| 10.1.2011–2.10.2016 | faste lister | faste lister | faste lister |
| 3.10.2016–29.1.2017 | dynamisk, ikke funnet | faste lister | faste lister |
| 30.1.2017–16.12.2018 | dynamisk, ikke funnet | faste lister | dynamisk, ikke funnet |
| 17.12.2018–31.12.2021 | dynamisk, ikke funnet | dynamisk, ikke funnet | dynamisk, ikke funnet |

- 2008 til juni 2009: listene står ikke i det arkiverte rundskrivarkivet.
- Juni 2009 til 2010: rundskrivene 26/2009, 38/2009, 46/2009, 16/2010 og 34/2010 står i arkivet, men PDF-ene er ikke arkivert.
- 2011–2018: 25 hovedlister er hentet. I tillegg tre rundskriv som forlenger en liste (29/2011, 27/2014 og 13/2015).
- Dynamiske minstepriser: torsk fra 3.10.2016 (rundskriv 31/2016), sei fra 30.1.2017 (4/2017), hyse fra 17.12.2018 (34/2018). Prisene ble kunngjort på nettsiden hver 14. dag. Vi har ikke funnet en historisk serie. Disse periodene bruker proxyen.
- I 2015/14 er pristabellen for sløyd fisk et bilde. Prisene er lest av og merket i tabellen.

Tabellen er `data/forskning/minstepriser_rafisklaget.csv` (751 rader). Den lages av `skript/forskning/rafisklaget_minstepris_uttrekk.py`. Hver rad har rundskrivnummer og en Wayback-lenke som svarer. Listen gir øre per kg sløyd fisk uten hode etter størrelse, og egne tabeller for rund torsk, rund hyse og rund sei. Sløyd med hode og sløyd uten hode og ørebein er regnet om med listens egne faktorer (torsk 0,787 og 1,200, hyse 0,814 og 1,179, sei 0,889). Raden er da merket «avledet».

### 12.2 Kobling til sluttseddelen

| Liste | Sluttseddel |
|---|---|
| Torsk | `Art - FDIR` = Torsk, Nordøstarktisk torsk, Annen torsk |
| Hyse | Hyse, Nordøstarktisk hyse, Nordsjøhyse |
| Sei | Sei |
| Sløyd u/hode | `Produkttilstand` = «Sløyd uten hode, …» (unntatt «uten ørebein») |
| Sløyd u/hode og ørebein | «Sløyd uten hode, uten ørebein» |
| Sløyd m/hode | «Sløyd med hode» |
| Rund | «Rund» |
| God vare | `Kvalitet` = A, Superior eller Ekstra |
| Størrelse | `Størrelsesgruppering (kode)`: 4AAABBB er kg × 10, 7AAABBB er gram, 999 er åpen øvre grense |
| Snørefanget hyse | `Redskap - gruppe` = Krokredskap |

Regler og tvil:

- Bare Råfisklagets distrikt, sluttseddel, konsum og fersk fisk. Til og med 2011 er fersk fisk ført med konservering «Uspesifisert». Vi regner den som fersk. Fryst fisk står alltid som «Frossen».
- Skadd vare kan prises inntil 40 % lavere. Den kobles ikke. Levende torsk og sjøltilvirket tørrfisk har egne lister og kobles ikke.
- Størrelseskoden kobles til de priskategoriene den overlapper, med 5 % toleranse på grensene. Mange koder spenner over to kategorier, for eksempel torsk «2,5 kg og over» mot «2,5–6 kg» og «minst 6 kg». Da bruker vi den laveste prisen. Det er en nedre grense for gulvet. Linjen kan derfor se ut til å ligge over gulvet når den ligger på det høyere gulvet. I torsk er bare en tredjedel av den koblede vekten entydig. Robusthet: bare entydige linjer (`y2_mp_entydig`).
- Koder i centimeter og «uspesifisert» kobles ikke. Sei under 35 cm har fri pris.
- Listens fotnoter om vårpris for småhyse (2016 og 2017) er lagt inn som egne perioder.
- Pris på linjen er `Beløp for fisker / Produktvekt`, i samme enhet som listen. Ved gulvet betyr pris ≤ 1,01 × minstepris. Proxyen bruker 1,02 × P5.
- Dato er dokumentets salgsdato.

### 12.3 Validering

Skriptet `skript/forskning/sluttsedler_minstepris.py` kobler alle linjer for torsk, hyse og sei i Råfisklagets distrikt til konsum, 2008–2021. Andeler av rundvekt.

| År | Koblet | Herav entydig | Ved gulvet (≤ 1,01) | Innen ±1 % | Under 0,99 | Proxy på samme linjer | Enighet (linjer) |
|---|---|---|---|---|---|---|---|
| 2008–2010 | 0 % | – | – | – | – | – | – |
| 2011 | 50 % | 30 % | 39 % | 39 % | 0,1 % | 44 % | 93 % |
| 2012 | 51 % | 30 % | 45 % | 45 % | 0,0 % | 45 % | 90 % |
| 2013 | 51 % | 25 % | 80 % | 80 % | 0,1 % | 77 % | 85 % |
| 2014 | 54 % | 25 % | 68 % | 68 % | 0,0 % | 63 % | 91 % |
| 2015 | 52 % | 25 % | 18 % | 18 % | 0,0 % | 20 % | 95 % |
| 2016 | 46 % | 24 % | 15 % | 15 % | 0,0 % | 17 % | 92 % |
| 2017 | 5 % | 5 % | 20 % | 20 % | 0,0 % | 21 % | 80 % |
| 2018 | 4 % | 4 % | 19 % | 19 % | 0,0 % | 18 % | 84 % |
| 2019–2021 | 0 % | – | – | – | – | – | – |

Det som ikke kobles, er for det meste fryst fisk (48 % av rundvekten), skadd vare og koder uten kg. I 2012–2015, da alle tre artene har faste lister, er under 3 000 tonn av den kvalifiserte ferske fisken uten kobling.

Tre ting skiller seg ut:

1. Medianprisen på de koblede linjene er nøyaktig lik minsteprisen (forhold 1,000) i alle år og arter unntatt torsk 2015–2016 (1,07 og 1,21) og sei 2017 (1,03). Nesten ingen linjer ligger under. Kodingen treffer altså listen.
2. Proxyens gulv er også lik minsteprisen i medianen (forhold 1,000), unntatt hyse 2013 (0,79) og torsk 2016 (1,03). Proxyen og minsteprisen er enige om 85–95 % av linjene. Proxyen var altså bedre enn fryktet i del 11.
3. Andelen ved gulvet svinger mye mellom år. Torsk 2013–2014: 78–84 %. Torsk 2016: 5 %. Det følger av at listen ligger fast i fire måneder mens markedsprisen beveger seg.

### 12.4 Y2 i panelet

`sluttsedler_panel.py` regner nå tre varianter: `y2_mp` (faktisk minstepris), `y2_proxy` (den registrerte proxyen) og `y2`, som er `y2_mp` der den finnes og ellers `y2_proxy`. Hvitfisk i hovedutvalget, andel av rundvekt:

| År | Y2 i alt | Fra minstepris | Herav entydig | Proxy alene (før) | Snitt Y2 | Snitt proxy | Snitt minstepris |
|---|---|---|---|---|---|---|---|
| 2008 | 44 % | 0 % | 0 % | 44 % | 30 % | 30 % | – |
| 2009 | 41 % | 0 % | 0 % | 41 % | 55 % | 55 % | – |
| 2010 | 49 % | 0 % | 0 % | 49 % | 65 % | 65 % | – |
| 2011 | 56 % | 37 % | 22 % | 51 % | 39 % | 42 % | 39 % |
| 2012 | 61 % | 40 % | 23 % | 59 % | 41 % | 41 % | 45 % |
| 2013 | 64 % | 40 % | 19 % | 63 % | 62 % | 60 % | 80 % |
| 2014 | 62 % | 43 % | 20 % | 61 % | 59 % | 55 % | 68 % |
| 2015 | 64 % | 42 % | 20 % | 63 % | 23 % | 24 % | 18 % |
| 2016 | 63 % | 38 % | 20 % | 62 % | 23 % | 24 % | 15 % |
| 2017 | 61 % | 4 % | 4 % | 61 % | 24 % | 24 % | 20 % |
| 2018 | 61 % | 4 % | 4 % | 61 % | 29 % | 29 % | 19 % |
| 2019 | 57 % | 0 % | 0 % | 57 % | 28 % | 28 % | – |
| 2020 | 58 % | 0 % | 0 % | 58 % | 30 % | 30 % | – |
| 2021 | 63 % | 0 % | 0 % | 63 % | 38 % | 38 % | – |

Over hele perioden har Y2 verdi for 69 % av torsken (før 69 %), 43 % av hysen (før 43 %) og 41 % av seien (før 39 %). Faktisk minstepris dekker 22 % av torsken, 17 % av hysen og 14 % av seien.

Hovedanalysen i fase 2 bruker `y2`. To robusthetstester legges til: bare `y2_mp` (2011–2018), og bare entydige linjer. Hvis resultatet for H3a snur fortegn mellom `y2` og `y2_proxy`, rapporteres begge.

## 13. Konsern for de største kjøperne (lagt til 15.12.2026)

Dette er gjort før noen utfallsregresjon er kjørt.

### 13.1 Hvilke registre gir konsern bakover i tid

Vi testet fire kilder mot Lerøy-, Nergård- og Pelagia-enhetene.

| Kilde | Hva den gir | År | Åpen? |
|---|---|---|---|
| Enhetsregisteret, `overordnetEnhet` | Bare underenhet → hovedenhet (f.eks. «Lerøy Norway Seafoods AS avd. Båtsfjord» → selskapet). For aksjeselskapene er feltet tomt. Gir ikke eier. | i dag | Ja, gratis API |
| Regnskapsregisteret, `data.brreg.no/regnskapsregisteret/regnskap/{orgnr}` | Siste årsregnskap, med flagg for om selskapet er morselskap. Ikke navn på morselskapet. Parameter for år gir feil 400. | bare siste år | Ja, gratis API |
| Register over reelle rettighetshavere | Personer bak selskapet. Bare via API for virksomheter med hvitvaskingsplikt, myndigheter, presse, frivillige organisasjoner og høyere utdanning. Åpnet 1.10.2024. | fra 2024 | Nei |
| Aksjonærregisteret (Skatteetaten) | Eiere per 31.12. Uttrekk i CSV for inntektsårene 2005–2025, bestilles og leveres innen fem virkedager. Alle kan få tilgang. Inneholder personopplysninger, så mottakeren må ha behandlingsgrunnlag. Pris er ikke oppgitt. | 2005–2025 | Ja, etter bestilling |

Aksjonærregisteret er den beste åpne kilden for 2008–2021. Vi har ikke bestilt det ennå. Listen under bygger derfor på årsrapporter, vedtak fra Konkurransetilsynet og EU, og selskapenes egne sider.

### 13.2 Listen

`data/forskning/kjoperkonsern.csv` har én rad per orgnr og periode, med kilde. Den dekker de 50 største kjøperne etter førstehåndsverdi 2008–2021 (74 % av verdien), der vi fant en kilde. Listen går foran navnestammene i del 5.4. Et konsern begynner i det første hele året etter kjøpet, unntatt der del 5.4 allerede har en regel.

Endringer mot del 5.4:

- Norway Pelagic var ikke kontrollert av Austevoll før februar 2013. Austevoll eide 33 % fra 2010 og 43 % fra juni 2011 (Austevolls årsrapport 2012). Norway Pelagic er derfor egen gruppe 2008–2012. Modolv Sjøset Pelagic er i Austevoll-gruppen 2008–2010, i Norway Pelagic 2011–2012 og i Pelagia 2014.
- Egersund Seafood og Egersund Nor er i én gruppe (Egersund Fisk) i 2013 og i Pelagia i 2014. Koblingen er delvis: kilden nevner anleggene i Egersund og Tromsø, ikke selskapene ved navn.
- Nye grupper med flere kjøpere: Fjordlaks (Fjordlaks, Tufjordbruket, Karlsøybruket) fra 2015, og Insula (Tobø Fisk fra 2017, Båtsfjordbruket fra 2018).
- Lofoten Viking er i Nergård-gruppen fra 2013.

Ikke funnet med kilde for 2008–2021: Sperre-selskapene (Brødrene Sperre, Vikomar og Sevrin Tranvåg er i samme konsern i dag, men vi vet ikke fra når), Global Florø (i Nergård-konsernet først i 2023), Fosnavaag Seafood og de fleste mindre eksportører. For dem har vi bare dagens eierskap fra aggregatorer. Det er ikke brukt.

### 13.3 Dekning

Andel av førstehåndsverdien (panelets arter, alle kjøpere) hos kjøpere med kildebelagt konsern:

| År | Før (del 5.4) | Etter | Herav i konsern med flere kjøpere |
|---|---|---|---|
| 2008 | 20 % | 24 % | 11 % |
| 2009 | 22 % | 26 % | 11 % |
| 2010 | 24 % | 25 % | 10 % |
| 2011 | 24 % | 26 % | 26 % |
| 2012 | 26 % | 28 % | 27 % |
| 2013 | 24 % | 33 % | 33 % |
| 2014 | 22 % | 31 % | 31 % |
| 2015 | 26 % | 32 % | 16 % |
| 2016 | 26 % | 31 % | 16 % |
| 2017 | 26 % | 33 % | 17 % |
| 2018 | 27 % | 33 % | 18 % |
| 2019 | 24 % | 33 % | 17 % |
| 2020 | 26 % | 35 % | 18 % |
| 2021 | 27 % | 38 % | 20 % |

Pelagia er ett selskap fra 2015. Derfor faller andelen i konsern med flere kjøpere da.

## 14. Konsern fra aksjonærregisteret (lagt til 17.12.2026)

Dette er gjort før noen utfallsregresjon er kjørt. Del 14 erstatter listen i del 13.2. Den gamle listen ligger urørt i `data/forskning/kjoperkonsern_arsrapporter.csv`.

### 14.1 Regel og kilde

Kilden er Skatteetatens aksjonærregister (aksjeeierbok), inntektsår 2008–2021, bestilt fra [skatteetaten.no](https://www.skatteetaten.no/deling/aksjonarregisteret/). Eierkjedene står i `data/forskning/eierkjeder_2008_2025.csv`. Den har bare selskaper; personlige eiere er pseudonymisert og ikke lagret.

Regel: kontroll er toppen av kjeden av eiere med mer enn 50 %, per 31.12. i året. `skript/forskning/kjoperkonsern_fra_register.py` lager `data/forskning/kjoperkonsern.csv` fra kjedene. Kilden er «Skatteetaten, aksjonærregisteret (aksjeeierbok), inntektsår ÅÅÅÅ». Der en årsrapport eller et vedtak sier det samme, står lenken i `annen_kilde_url`. Der selskapet mangler i registeret, eller ikke har noen eier det året (fusjonsåret), beholdes den gamle raden.

### 14.2 Vurderinger: navnebytte og omorganisering er ikke konsernbytte

Registeret bruker dagens navn. Det gir én felle og flere skjønnsvurderinger:

1. **Norway Pelagic.** Kjeden viser Norway Pelagic AS under «Pelagia AS» i 2008–2012. Orgnr 989094823 het Norway Pelagic ASA fram til 2013 (Enhetsregisteret, historiske navn). Den største eieren hadde 33–43 % (Insula og så Austevoll). Det er altså ingen konflikt: registeret og Austevolls årsrapport 2012 sier begge at Norway Pelagic ikke var kontrollert før 2013. Gruppen heter «norway_pelagic» 2008–2012, «austevoll» 2013 og «pelagia» fra 2014.
2. **Lerøy og Austevoll.** Toppen er LACO AS i alle år. Gruppen heter «austevoll» til 2013 og «leroy» fra 2014, som i del 5.4.
3. **Pelagia.** Toppen er Pelagia Holding AS, eid 50/50 av Austevoll og Kvefi. Felles kontroll, egen gruppe.
4. **Nergård.** Nergård AS er morselskap i alle år. Over det skifter toppen: Nergård Holding (2010–2013), Arne Stang AS (2014–2016), ingen (2017), Norsk Sjømat via Bollagrunn (2018), ingen (2019–2021). Vi regner det som én gruppe, fordi kjøperne ligger under det samme morselskapet hele tiden.
5. **Kverva.** Kverva Industrier AS er fast mellomledd. Over det står GMW Venture (til 2015) og så Kvarv. I 2021 eier Kverva Industrier 48 % av Insula, så Insula blir toppen. Vi regner alt som «kverva». Egersund Nor (2008–2013, via Egersund Fisk), Tobø Fisk (fra 2016) og Båtsfjordbruket (fra 2019) er i gruppen.
6. **Sperre.** Brødrene Sperre er under Sperrefish i alle år. Vikomar kommer inn i 2012, Sevrin Tranvåg i 2018. Nils Sperre AS og Fosnavaag Pelagic (2014–2019) er en egen gruppe. Toppen der skifter fra Nils Sperre Eiendom til Nils Sperre Holding og så til Nils Sperre AS. Det er samme familieselskap. Vi har ikke funnet felles kontroll mellom de to Sperre-gruppene.
7. **Andre navnebytter i holdingleddet:** Aalesund Enterprises Ltd A/S → Aalesund Enterprises AS (Jangaard), Holmøy Holding → Holmøy Holding Invest, Holm Eiendom → Holms Eftf., Global Fish → Global Fish Holding, Ervik Group → Ervik Havfiske Holding → KMS Ervik, Fosnavaag Seafood → Fosnavaag Seafood Holding. Alle har bare én kjøper i panelet, så vurderingen påvirker ikke gruppene.

### 14.3 Det vi sjekket

| Punkt | Registeret | Tidligere kilde | Valgt |
|---|---|---|---|
| Norway Pelagic 2008–2012 | Under Norway Pelagic ASA, uten eier over 50 % | Austevoll 33–43 % | Egen gruppe (enig) |
| Modolv Sjøset Pelagic | LACO 2008–2010, Norway Pelagic ASA 2011–2012, LACO 2013 | Samme | Samme |
| Tobø Fisk | Kverva fra 2016 (Insula 90 % per 31.12.2016) | Insula fra november 2016 | Kverva fra 2016 |
| Båtsfjordbruket | Uten eier over 50 % til 2018, Kverva fra 2019 | Insula fikk enekontroll i november 2017 (Konkurransetilsynet) | Registeret: fra 2019. Registeret viser bare 9 % selskapseie i 2017–2018, så tallene kan være ufullstendige. Robusthet: fra 2018 |
| Vikomar | Norsk Sjømat 2008–2011 (50–90 %), Sperrefish fra 2012 | Ikke funnet | Registeret |
| Sevrin Tranvåg | Sperrefish fra 2018 | Ikke funnet | Registeret |
| Brødrene Sperre og Vikomar | Samme topp (Sperrefish) 2012–2021 | Ikke funnet | Én gruppe |
| Fosnavaag Pelagic | Nils Sperre 2014–2019 (50,1 %), ellers uten eier over 50 % | Ikke funnet | Registeret |
| Fjordlaks | Tufjordbruket under Fjordlaks/Cape Invest fra 2008, Karlsøybruket fra 2010 | Konsernside januar 2015 | Registeret |
| Lerøy Norway Seafoods | Aker Capital II 2010–2015, LACO fra 2016 | Konkurransetilsynet 2016 | Enig |
| Egersund Seafood | Største eier 33 %, ingen kontroll | Egersund Fisk 2013 (delvis) | Frittstående til 2013 |
| Egersund Nor | Kverva via Egersund Fisk 2008–2013 | Egersund Fisk 2013 | Kverva |

**Norsk Sjømat.** Norsk Sjømat kontrollerte Vikomar i 2008–2011 og Nergård i 2018. I 2008–2011 eide Norsk Sjømat en tredjedel av Bollagrunn, som ikke hadde kontroll over Nergård. I 2018 var Vikomar under Sperrefish. Norsk Sjømat kontrollerte altså aldri to av kjøperne i samme år. Gruppene endres ikke. Men Norsk Sjømat var minoritetseier i Nergård i flere år, og majoritetseier i Vikomar samtidig. En bred variant som slår sammen Vikomar og Nergård i 2008–2011 legges til som robusthetstest.

### 14.4 Vesterålen Shipping AS

Vesterålen Shipping (879418712) er den største kjøperen uten gruppe, med 5,6 % av førstehåndsverdien 2008–2021. Den er heleid av Eimskip Norway AS i alle år.

- Næringskode i Enhetsregisteret: 52.100 Lagring (verifisert via data.brreg.no, svarer 200).
- I 2009, 2014 og 2019 er 100 % av verdien fryst fisk, og 100 % kommer fra utenlandske fartøy. Mest nordøstarktisk torsk.
- Mottaksstasjonene ligger i Tromsø, Hammerfest, Sør-Varanger, Båtsfjord og Sortland.
- Eimskip Norway beskriver konsernet slik: «Konsernet tilbyr tjenester for lagring og transport av ulike varer, primært frossen fisk.» Vesterålen Shipping er ett av datterselskapene (Eimskip Norway, redegjørelse etter åpenhetsloven 2023, verifisert via old.eimskip.com, svarer 200).

Vår vurdering: Vesterålen Shipping er et kjølelager og en terminal som står som mottaker for frosne landinger fra utenlandske trålere. Den forhandler trolig ikke prisen selv. Den bør ikke regnes som en kjøper med markedsmakt.

Anbefaling: Panelet flagger parene som `kjoper_lager`. Hovedanalysen i fase 2 tar dem ut. Robusthet: med dem. Siden alle disse parene er utenlandske fartøy og fryst fisk, berører det mest robusthetstesten for utenlandske fartøy (del 5.5) og ikke Y2.

### 14.5 Dekning

Andel av førstehåndsverdien (panelets arter, alle kjøpere) hos kjøpere med kildebelagt konsern, også frittstående:

| År | Del 5.4 (navnestammer) | Del 13 (15.12.2026) | Del 14 (registeret) | Herav i konsern med flere kjøpere (del 14) |
|---|---|---|---|---|
| 2008 | 20 % | 24 % | 57 % | 15 % |
| 2009 | 22 % | 26 % | 60 % | 15 % |
| 2010 | 24 % | 25 % | 62 % | 15 % |
| 2011 | 24 % | 26 % | 66 % | 32 % |
| 2012 | 26 % | 28 % | 69 % | 40 % |
| 2013 | 24 % | 33 % | 71 % | 38 % |
| 2014 | 22 % | 31 % | 71 % | 46 % |
| 2015 | 26 % | 32 % | 72 % | 28 % |
| 2016 | 26 % | 31 % | 72 % | 29 % |
| 2017 | 26 % | 33 % | 72 % | 29 % |
| 2018 | 27 % | 33 % | 75 % | 30 % |
| 2019 | 24 % | 33 % | 75 % | 30 % |
| 2020 | 26 % | 35 % | 76 % | 25 % |
| 2021 | 27 % | 38 % | 80 % | 28 % |

Ikke funnet i registeret: Atlantic Dawn Seafoods og SN Seafood. De står uten konsern.

**Hvilken definisjon som gjelder (17.12.2026).** Dekningen måles som i kolonnen «Del 14»: andelen av verdien hos kjøpere med kildebelagt kontrollforhold, enten de er i et konsern eller frittstående. Kolonnen «Del 13» og tabellen i del 13.3 telte bare kjøpere i konsern. De er ikke sammenlignbare med del 14 og brukes ikke videre.

---

## Kilder

- Dhyne, E., A. K. Kikkawa og G. Magerman (2022): «Imperfect Competition in Firm-to-Firm Trade», *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013). Verifisert via api.crossref.org.
- Cameron, A. C., J. B. Gelbach og D. L. Miller (2011): «Robust Inference With Multiway Clustering», *Journal of Business & Economic Statistics* 29(2), 238–249. [doi:10.1198/jbes.2010.07136](https://doi.org/10.1198/jbes.2010.07136). Verifisert via api.crossref.org.
- Sun, L. og S. Abraham (2021): «Estimating dynamic treatment effects in event studies with heterogeneous treatment effects», *Journal of Econometrics* 225(2), 175–199. [doi:10.1016/j.jeconom.2020.09.006](https://doi.org/10.1016/j.jeconom.2020.09.006). Verifisert via api.crossref.org.
- Berry, S., M. Gaynor og F. Scott Morton (2019): «Do Increasing Markups Matter? Lessons from Empirical Industrial Organization», *Journal of Economic Perspectives* 33(3), 44–68. [doi:10.1257/jep.33.3.44](https://doi.org/10.1257/jep.33.3.44). Verifisert via api.crossref.org.
- Konkurransetilsynet: «Melding om foretakssammenslutning. Lerøy Seafood Group ASA oppkjøp av Havfisk ASA og Norway Seafoods Group AS», 30. juni 2016, offentlig versjon. [konkurransetilsynet.no](https://konkurransetilsynet.no/wp-content/uploads/2016/06/2016_0292-1-OFF-Leroy-Leroy-Seafood-Group-ASA-Havfisk-ASA-Norway-Seafoods-Group-AS.pdf). Verifisert via URL (PDF lastet ned og lest: avsnitt 1–2, 3.2–3.3).
- Europakommisjonen: sak COMP/M.7035, Austevoll Seafood / Kvefi / JV, vedtak 19.12.2013. [ec.europa.eu](https://ec.europa.eu/competition/mergers/cases/decisions/m7035_20131219_20310_3469503_EN.pdf). Verifisert via URL (PDF lastet ned og lest: avsnitt 1–6).
- Norges Råfisklag: årsberetning 2016, «Dynamiske minstepriser for torsk, sei og kongekrabbe». [rafisklaget.no](https://rafisklaget.no/media/mdgb3cjr/nr_aarsberetning_2016.pdf). Verifisert via URL (PDF lastet ned og lest).
- Norges Råfisklag: rundskriv 20/2020, «Minstepriser til fisker fra og med 4. mai». [rafisklaget.no](https://rafisklaget.no/media/5julwxkt/rundskriv-20-2020-minstepriser-til-fisker-fra-og-med-4-mai.pdf). Verifisert via URL (svarer 200; lest i datagrunnlaget).
- Fiskesalslagslova, LOV-2013-06-21-75, §§ 8, 11 og 12. [lovdata.no](https://lovdata.no/dokument/NL/lov/2013-06-21-75). Verifisert via URL (svarer 200; lest i datagrunnlaget).
- Nergård AS: årsregnskap 2024, konsernoversikt og note om datterselskaper. [nergard.no](https://nergard.no/wp-content/uploads/2025/05/Nergard_2024_Arsregnskap-Spreads.pdf). Verifisert via URL (PDF lastet ned og lest).
- Brønnøysundregistrene: Enhetsregisteret, åpent API (`data.brreg.no/enhetsregisteret/api/enheter/{orgnr}`), navn og historiske navn. Verifisert via URL (svarer 200).
- Norges Råfisklag: minsteprislister 2011–2018, rundskriv 1, 13 og 22/2011, 3, 17, 26 og 35/2012, 17, 29 og 38/2013, 15, 21 og 28/2014, 14, 24 og 29/2015, 17, 28 og 36/2016, 17, 23 og 30/2017, 16 og 29/2018. Én Wayback-lenke per rundskriv står i kolonnen `kilde_url` i `data/forskning/minstepriser_rafisklaget.csv`. Verifisert via web.archive.org (alle 24 lenker svarer 200, 15.12.2026; PDF-ene lastet ned og lest).
- Norges Råfisklag: rundskriv 29/2011 «Videreføring av gjeldende minstepriser for fisk inntil videre» ([web.archive.org](https://web.archive.org/web/20221206004749/https://gammel.rafisklaget.no/portal/pls/portal/docs/1/1891803.PDF)), 27/2014 «Forlenget prisperiode» ([web.archive.org](https://web.archive.org/web/20221126121000/https://gammel.rafisklaget.no/portal/pls/portal/docs/1/3097804.PDF)) og 13/2015 «Forlenget prisperiode» ([web.archive.org](https://web.archive.org/web/20221208023742/https://gammel.rafisklaget.no/portal/pls/portal/docs/1/3273795.PDF)). Verifisert via web.archive.org (svarer 200; lest).
- Norges Råfisklag: rundskriv 31/2016 «Dynamiske minstepriser på torsk – forsøksordning» ([web.archive.org](https://web.archive.org/web/20220625141704/https://gammel.rafisklaget.no/portal/pls/portal/docs/1/3831802.PDF)), 4/2017 «Dynamiske minstepriser for sei – forsøksordning» ([web.archive.org](https://web.archive.org/web/20170627144332/http://www.rafisklaget.no/portal/pls/portal/docs/1/3961796.PDF)) og 34/2018 «Dynamiske minstepriser for hyse – prøveordning» ([web.archive.org](https://web.archive.org/web/20210120190431/https://www.rafisklaget.no/portal/pls/portal/docs/1/4907794.PDF)). Verifisert via web.archive.org (svarer 200; lest).
- Norges Råfisklag: «Utgåtte rundskriv og meldinger», arkivert 17.9.2021. [web.archive.org](https://web.archive.org/web/20210917191433/https://gammel.rafisklaget.no/portal/page/portal/NR/Omoss/Regelverk/Utgatte_rundskriv_og_meldinger). Verifisert via web.archive.org (svarer 200; lest).
- Norges Råfisklag: rundskrivarkiv og gjeldende minstepriser på det nye nettstedet, `https://rafisklaget.no/umbraco/Surface/Rundskriv/GetRundskrivs/` og `https://rafisklaget.no/umbraco/Surface/MinimalPrice/GetMinimalPrices/`. Verifisert via URL (svarer 200, 15.12.2026).
- Austevoll Seafood ASA: årsrapport 2011 (selskapsoversikt) og 2012 (viktige hendelser, eierandel i Norway Pelagic). [auss.no 2011](https://auss.no/Files/Filer/Auss/pdf/Annual%20report/auss_annualreport2011.pdf), [auss.no 2012](https://auss.no/Files/Filer/Auss/pdf/Annual%20report/austevoll_annual_report_2012.pdf). Verifisert via URL (svarer 200; PDF lastet ned og lest).
- Nergård AS: årsrapport 2013 og årsregnskap 2018. [nergard.no 2013](https://nergard.no/wp-content/uploads/2019/10/nergard_aarsrap2013_lowres.pdf), [nergard.no 2018](https://nergard.no/wp-content/uploads/2019/10/Nergard_Aarsregnskap_2018.pdf). Verifisert via URL (svarer 200; 2013 lest).
- iLaks: «Kverva og Austevoll samler krefter i pelagisk», 12.8.2013. [ilaks.no](https://ilaks.no/kverva-og-austevoll-samler-krefter-i-pelagisk/). Verifisert via URL (svarer 200).
- Fjordlaks: konsernside, arkivert 17.1.2015. [web.archive.org](http://web.archive.org/web/20150117063209/http://www.fjordlaks.no/public.aspx?pageid=93987). Verifisert via web.archive.org (svarer 200; Tufjordbruket AS og Karlsøybruket AS står på siden).
- Insula: sidene om Tobø Fisk og Båtsfjordbruket. [Tobø Fisk](https://insula-com.stage22.coretrek.no/about-insula/our-companies/tobo-fisk/), [Båtsfjordbruket](https://insula-com.stage22.coretrek.no/about-insula/our-companies/batsfjordbruket/). Verifisert via URL (svarer 200).
- Konkurransetilsynet: meldinger 2017_0403 (Insula / Båtsfjordbruket), 2012_0394 (Eidsfjord Sjøfarm / Skottneslaks) og 2024_0691 (Holmøy Havbruk / Mortenlaks). [2017](https://konkurransetilsynet.no/wp-content/uploads/2017/09/2017_0403-1-OFF-Insula-AS-Nordic-Group-AS-og-AS-Batsfjordbruket.pdf), [2012](https://konkurransetilsynet.no/wp-content/uploads/2012/05/2012_0394-1-Eidsfjord-Sjofarm-AS-–-Skottneslaks-AS-OFF.pdf), [2024](https://konkurransetilsynet.no/wp-content/uploads/2025/01/2024_0691-1-OFF-Holmoy-Havbruk-AS-Mortenlaks-AS.pdf). Verifisert via URL (svarer 200).
- iLaks om Nor Seafoods ([ilaks.no](https://ilaks.no/nor-seafoods-okte-omsetningen-med-over-en-halv-milliard/)) og Fiskerforum om Ramoen ([fiskerforum.com](https://fiskerforum.com/ramoen-ready-for-sea/)). Verifisert via URL (svarer 200).
- Brønnøysundregistrene: «Data on beneficial owners». [brreg.no](https://www.brreg.no/en/use-of-data-from-the-bronnoysund-register-centre/datasets-and-api/data-on-beneficial-owners/). Verifisert via URL (lest). Regjeringen: «Register over reelle rettighetshavere … åpnet i dag», 1.10.2024. [regjeringen.no](https://www.regjeringen.no/no/aktuelt/register-over-reelle-rettighetshavere-viktig-verktoy-i-kampen-mot-okonomisk-kriminalitet-apnet-i-dag/id3055901/). Verifisert via URL (lest).
- Brønnøysundregistrene: Regnskapsregisteret, åpent API (`data.brreg.no/regnskapsregisteret/regnskap/{orgnr}`). Verifisert via URL (svarer 200, testet 15.12.2026).
- Skatteetaten: «Aksjonærregisteret». [skatteetaten.no](https://www.skatteetaten.no/nn/deling/aksjonarregisteret/). Verifisert via URL (lest).
- Lerøy Seafood Group ASA: «Annual Report 2016» og «Q4 2016». [Årsrapport](https://www.leroyseafood.com/globalassets/02--documents/english/annual-reports/annual-report-2016.pdf), [4. kvartal](https://www.leroyseafood.com/globalassets/02--documents/rapporter/kvartalsrapporter/2016/q42016.pdf). Verifisert via URL (svarer 200; PDF lastet ned og lest: «the shares were transferred to Lerøy Seafood Group on 31 August 2016. This date represents the control date»; 100 % kontroll 27.10.2016; konsolidert fra 1.9.2016).
- Skatteetaten: aksjonærregisteret (aksjeeierbok), inntektsår 2008–2021, uttrekk «Alle aksjeselskap». [skatteetaten.no](https://www.skatteetaten.no/deling/aksjonarregisteret/). Verifisert via URL (svarer 200). Personopplysningene er slettet; bare selskapseie er beholdt.
- Eimskip Norway AS: redegjørelse etter åpenhetsloven, 20.6.2023. [old.eimskip.com](https://old.eimskip.com/media/3545/2023-06-20-eimskip-norway-as-redegjoerelse-iht-a-penhetsloven.pdf). Verifisert via URL (svarer 200; PDF lest).
- Brønnøysundregistrene: Enhetsregisteret, Vesterålen Shipping AS (`data.brreg.no/enhetsregisteret/api/enheter/879418712`), næringskode 52.100. Verifisert via URL (svarer 200).
- Fiskeridirektoratet: «Åpne data: fangstdata (seddel) koblet med fartøydata» og dokumentasjonen «Samansette driftsdata for fangst (setel) og fartøy». Se kildene i `sluttsedler_datagrunnlag.md`.

---

## Endringslogg

- 14.12.2026: Del 11 lagt til (beskrivende tall). Ingen endring i del 1–10. Etter regelen i del 9 er H4 ute av primærfamilien, fordi ingen fartøy har ΔHHI ≥ 0,05 (del 11.4).
- 15.12.2026: Y2 bruker nå Råfisklagets faktiske minstepriser der de finnes, og proxyen ellers (del 3.3 og del 12). Grunnen: proxyen er et anslag, mens listene er det faktiske gulvet. Listene finnes for torsk 10.1.2011–2.10.2016, sei 10.1.2011–29.1.2017 og hyse 10.1.2011–16.12.2018. De gjelder fersk fisk av god kvalitet i Råfisklagets distrikt. Før 2011 er listene ikke arkivert. Etter innføringen av dynamiske minstepriser finnes ingen historisk serie. Endringen er gjort før noen utfallsregresjon er kjørt. Den registrerte proxyen beholdes som `y2_proxy`, og to robusthetstester er lagt til (del 12.4).
- 15.12.2026: Kjøpergruppene bruker nå `data/forskning/kjoperkonsern.csv` for de 50 største kjøperne der vi fant kilde (del 13). Listen går foran navnestammene i del 5.4. Viktigste endring: Norway Pelagic er egen gruppe 2008–2012, fordi Austevoll ikke hadde kontroll før februar 2013. Nye grupper: Egersund Fisk (2013), Fjordlaks (fra 2015) og Insula (fra 2017). Andelen av verdien hos kjøpere med kildebelagt konsern øker fra 20–27 % til 24–38 %. Endringen er gjort før noen utfallsregresjon er kjørt.
- 15.12.2026: H6 lagt til, en placebotest for eierskifte uten endring i konsentrasjon (del 1.3 og del 6.4), med ekvivalenstest (TOST). Kontrolldatoen for Lerøys overtakelse er verifisert til 31.8.2016 (del 6.1). Lagt til før noen utfallsregresjon er kjørt, og før koden for testen er skrevet.
- 17.12.2026: Kjøpergruppene bygger nå på aksjonærregisteret 2008–2021: kontroll er toppen av kjeden av eiere med mer enn 50 % (del 14). Endringer: Kverva (Egersund Nor 2008–2013, Tobø Fisk fra 2016, Båtsfjordbruket fra 2019), Sperre (Brødrene Sperre, Vikomar fra 2012, Sevrin Tranvåg fra 2018), Nils Sperre (med Fosnavaag Pelagic 2014–2019), Fjordlaks fra 2008, Lofoten Viking i Nergård fra 2008, Egersund Seafood frittstående. Navnestammen for Norway Pelagic i del 5.4 er rettet (egen gruppe 2008–2012). Vesterålen Shipping flagges som lagerholder (`kjoper_lager`) og anbefales tatt ut av hovedanalysen. Andelen av verdien med kildebelagt konsern øker fra 24–38 % til 57–80 %. Endringen er gjort før noen utfallsregresjon er kjørt.
- 17.12.2026 (rettet fra feilskrevet «18.12.2026»; commit 98f9f78 kl. 10:46, før utfallsregresjonene i 34fd99e kl. 11:03): Lager- og terminalmottakere (`kjoper_lager`, Vesterålen Shipping) tas ut av hovedanalysen og regnes som ukjent kjøper (del 2, regel 5). De er med bare i en robusthetstest. Dekningen av konsern måles som i del 14.5 (konsern eller frittstående med kilde). Besluttet før noen utfallsregresjon er kjørt.
