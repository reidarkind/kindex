# Sluttsedler som datagrunnlag: markeder med realiserte strømmer og en test i DKM-stil

Desember 2026.

**Spørsmålet.** Kan Fiskeridirektoratets sluttsedler bære (a) Kindex-markeder per art og region med realiserte strømmer fra fartøy til kjøper, og (b) en empirisk test av K-index i stil med Dhyne, Kikkawa og Magerman (2022, heretter DKM)?

**Kort svar.** Ja for årene 2003–2021, og best for 2008–2020. Da har 95–97 % av førstehåndsverdien kjøper-ID. Fra 2022 er «Mottaker ID» tom i det åpne uttrekket. Kjøperen kan da avledes fra mottaksstasjonen for om lag 60 % av verdien, men bare for 43–49 % av torsken. Prisene per varelinje er rene: beløp er produktvekt ganger pris i praktisk talt alle linjer, og under 1 % av torskelinjene mangler pris. Etter faste effekter for vare × salgsdato × landingsfylke står bare 4–6 % (standardavvik i log pris) igjen for torsk og sei. Det er lite rom for kjøpermakt å vise seg i. Piloten finner ingen robust kjøpermakt-speiling. Koeffisienten på kjøperens andel av fartøyets salg skifter fortegn når fartøyfaste effekter tas med, og alle effekter er under 2 % per standardavvik. Det er en pilot, ikke et resultat.

**Data og skript.** Årsfilene `data/raw/fiskeridir/fangstdata_2002.csv.zip` … `2025` (1,2 GB zip, om lag 1,1–1,2 GB tekst per år, 133 kolonner). Skriptene ligger i `skript/forskning/`:

| Skript | Hva det gjør | Kjøretid |
| --- | --- | --- |
| `sluttsedler_uttrekk.py` | Leser zip i biter med `usecols`, skriver små mellomlagre til `data/raw/sluttsedler/` | 1 min for 24 år (6 prosesser) |
| `sluttsedler_dekning.py` | Spørsmål 1: kjøper-ID per år, avledet kjøper 2022–2025, kontroll utenfor utvalget | sekunder |
| `sluttsedler_pris.py` | Spørsmål 2: prisfeltene og variasjon etter faste effekter | 2 min |
| `sluttsedler_marked.py` | Spørsmål 3: kandidatmarkeder, HHI, I, h, g | sekunder |
| `sluttsedler_pilot.py` | Spørsmål 4: regresjonen | 4 min |
| `sluttsedler_personvern.py` | Spørsmål 5: organisasjonsform for fisker- og kjøper-ID (bare tellinger) | 40 s |
| `sluttsedler_felles.py` | Regioner, artsgrupper, entropi, faste effekter | – |

Mellomlagrene er 164 MB (linjenivå for fem arter 2015–2025 er 134 MB). Alt under `data/raw/` er gitignorert. Kjør med `uv run --with pandas --with numpy --with statsmodels --with pyarrow python -I skript/forskning/<skript>.py`.

Vekten er «Beløp for fisker» (verdi) når ikke annet står. Kjøper er «Mottaker ID», altså juridisk enhet, ikke konsern. Fartøy er «Fartøy ID». Marked er artsgruppe × landingsregion × år. Regionene er Nord-Norge (Nordland, Troms, Finnmark), Midt-Norge (Trøndelag, Møre og Romsdal), Vestlandet (Vestland, Rogaland) og resten.

---

## 1. Dekning av kjøper-ID per år

### 1.1 Mottaker ID 2002–2025

Tabell 1. Sluttsedler med rundvekt > 0. Andel med utfylt «Mottaker ID».

| År | Verdi (mrd. kr) | Rundvekt (kt) | Andel verdi med ID | Andel vekt med ID | Andel verdi med Fartøy ID |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2002 | 14,4 | 3 280 | 0,732 | 0,817 | 0,778 |
| 2003 | 10,8 | 2 932 | 0,896 | 0,837 | 0,827 |
| 2004 | 12,2 | 2 793 | 0,903 | 0,811 | 0,853 |
| 2005 | 13,4 | 2 561 | 0,931 | 0,875 | 0,875 |
| 2006 | 13,7 | 2 471 | 0,914 | 0,893 | 0,857 |
| 2007 | 14,3 | 2 677 | 0,944 | 0,908 | 0,846 |
| 2008 | 14,5 | 2 719 | 0,960 | 0,916 | 0,844 |
| 2009 | 13,3 | 2 836 | 0,961 | 0,943 | 0,851 |
| 2010 | 15,3 | 2 973 | 0,949 | 0,932 | 0,883 |
| 2011 | 18,6 | 2 716 | 0,963 | 0,950 | 0,868 |
| 2012 | 16,7 | 2 569 | 0,962 | 0,929 | 0,856 |
| 2013 | 14,7 | 2 507 | 0,966 | 0,926 | 0,868 |
| 2014 | 17,5 | 2 825 | 0,966 | 0,901 | 0,828 |
| 2015 | 20,6 | 2 856 | 0,962 | 0,896 | 0,827 |
| 2016 | 22,6 | 2 613 | 0,973 | 0,943 | 0,831 |
| 2017 | 22,1 | 2 925 | 0,970 | 0,925 | 0,848 |
| 2018 | 24,4 | 2 994 | 0,959 | 0,893 | 0,848 |
| 2019 | 25,3 | 2 761 | 0,974 | 0,943 | 0,847 |
| 2020 | 26,6 | 2 925 | 0,975 | 0,951 | 0,852 |
| 2021 | 27,5 | 2 899 | 0,911 | 0,921 | 0,860 |
| 2022 | 33,6 | 2 912 | 0,078 | 0,105 | 0,873 |
| 2023 | 35,7 | 2 911 | 0,000 | 0,000 | 0,853 |
| 2024 | 35,8 | 2 706 | 0,000 | 0,000 | 0,843 |
| 2025 | 39,1 | 2 418 | 0,000 | 0,000 | 0,837 |

ID-en forsvinner gradvis fra desember 2021. For torsk, hyse, sei, sild og makrell har 75 % av verdien landet i desember 2021 ID, 63 % i januar 2022, 32 % i februar og 3 % i mars. Fra april 2022 er feltet tomt. Dokumentasjonen fra Fiskeridirektoratet (per 12.12.2023) omtaler ikke dette. Den sier at feltet «ikkje [er] komplett utfylt», ikke er kvalitetssikret, og at 2000–2002 har store mangler (verifisert via Fiskeridirektoratets PDF «Samansette driftsdata for fangst (setel) og fartøy», lastet ned fra datasettets side og lest).

Dekningen var svakest hos Norges Råfisklag i 2002 (57 % av verdien). Sildelaget ligger på 89–94 % i alle år, Skagerakfisk på 68–85 %. I 2008–2020 har Råfisklaget, Sunnmøre og Romsdal og Vest-Norges ID på 99–100 % av verdien.

Om lag 15 % av verdien mangler «Fartøy ID». 97–98 % av den verdien er fra utenlandske fartøy (2010 og 2019). I torsk landet med trål i Nord-Norge i 2019 er halve verdien (1,56 av 3,14 mrd. kr) fra utenlandske fartøy uten Fartøy ID. De kan trolig identifiseres med radiokallesignal eller registreringsmerke fra seddelen. Det er ikke prøvd her.

### 1.2 Avledet kjøper 2022–2025

`data/bygg/torsk_aggreger.py` avleder kjøperen fra «Mottaksstasjon» (Mattilsynets godkjenningsnummer) via Fiskeridirektoratets kjøperregister. Fryselagre og terminaler, og stasjoner der ingen kjøper hadde minst 90 % i 2019–2021, får ingen avledet kjøper. Torskeskriptet fordeler så volumet på disse stasjonene på kjøpere etter kjøperfordelingen i 2019–2021 (fartøy × stasjon, ellers fartøy, ellers stasjon, ellers fartøygruppe). Radene merkes `fordelt = 1` og er et anslag. De kan brukes til kjeden i katalogen, men ikke til pristester per par, fordi paret er gjettet.

Tabell 2 bruker de samme reglene, men med historikk fra alle arter.

Tabell 2. Andel av verdien etter stasjonstype, 2022–2025.

| År | Én kjøper | Flerkjøper eller lager | Ukjent stasjon | Torsk: én kjøper | Pelagisk: én kjøper |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2022 | 0,577 | 0,419 | 0,004 | 0,432 | 0,939 |
| 2023 | 0,611 | 0,386 | 0,004 | 0,476 | 0,923 |
| 2024 | 0,588 | 0,407 | 0,005 | 0,429 | 0,932 |
| 2025 | 0,601 | 0,393 | 0,006 | 0,489 | 0,928 |

**Kontroll utenfor utvalget.** Et kart bygd med historikk fra 2018 er brukt på 2019–2021, der den sanne ID-en finnes. Da ligger 58–64 % av verdien på enkeltkjøperstasjoner. Der treffer den avledede kjøperen den sanne i 94 % (2019), 96 % (2020) og 97 % (2021) av verdien. Kjøperregisteret er et øyeblikksbilde fra i dag, så kontrollen er litt for optimistisk for eldre år.

**Hvilke år er rene?** 2008–2020 har ID på 95–97 % av verdien. 2003–2007 har 90–94 % og kan brukes med forsiktighet. 2002 og 2021 er svakere. Fra 2022 finnes rene par bare på enkeltkjøperstasjoner, altså 60 % av verdien. For pelagisk er det over 90 %, men for hvitfisk under halvparten, fordi fryst trålfisk går over lagre og terminaler.

---

## 2. Priser per par

### 2.1 Feltene

Tabell 3. Prisfeltene på sluttsedler med produktvekt > 0. Spenn over 2015–2021.

| Artsgruppe | Linjer per år | Pris 0 eller mangler (linjer) | Beløp = produktvekt × pris (±1 %) | Kjøpers pris = fiskers pris | Uteliggere (faktor 3 fra cellemedian) | Median kr/kg |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Torsk | 271–346 tusen | 0,1–0,4 % | 99,9–100 % | 98,4–100 % | 0,2–1,6 % | 13,5–23,3 |
| Hyse | 69–79 tusen | 0,0–0,3 % | 100 % | 97,7–100 % | 0,6–1,4 % | 9,3–11,0 |
| Sei | 100–113 tusen | 0,5–1,1 % | 100 % | 98,0–100 % | 0,3–0,6 % | 8,7–10,0 |
| Sild | 6–12 tusen | 8–15 % | 99,7–100 % | 100 % | 0,1–1,3 % | 3,8–7,0 |
| Makrell | 6–8 tusen | 16–26 % | 99,7–100 % | 100 % | 2,2–8,9 % | 7,8–13,0 |

Cellen for uteliggere er art × produkttilstand × kvalitet × størrelse × måned.

Det betyr:

- **Pris og beløp.** «Enhetspris for fisker» er kroner per kg *produktvekt*. «Beløp for fisker» er produktvekt × pris. Det stemmer i praktisk talt alle linjer. Mot rundvekt stemmer det bare der produktet landes rundt (alle pelagiske linjer, 15–30 % av hvitfisklinjene). Pris per kg rundvekt må derfor regnes som beløp delt på rundvekt. Dokumentasjonen sier det samme: beløpet er «eit produkt av produktvekts kvantum og [...] pris per måleeining», og rundvekt er produktvekt ganger omregningsfaktor (verifisert via Fiskeridirektoratets PDF, se over).
- **Nullpriser.** Under 1 % av hvitfisklinjene. I sild og makrell er 8–26 % av linjene uten pris, men de veier under 1 % av kvantumet. Det er biprodukter og små linjer. Datasettets side sier at pris per seddel som er påberopt som forretningshemmelighet, er holdt tilbake, og at data for de siste 12 månedene ikke er med (verifisert via fiskeridir.no, siden for datasettet og PDF-en). I 2025 er andelen nullpriser høyere (1,6–3 % for hvitfisk). Det kan skyldes at de siste månedene ennå er holdt tilbake.
- **Kjøpers og fiskers pris** er like i 98–100 % av linjene. Avvik skyldes ifølge dokumentasjonen prisutjamning mellom fiskere og landing i utlandet (verifisert via PDF-en).
- **Kvalitet og størrelse** er ikke standardisert. Kvalitet er «kjøparane sine lokale vurderingar», og feltet er ikke i bruk for pelagisk. Størrelseskoden er salgslagenes egen og kan endres mellom år (verifisert via PDF-en). Det er viktig for identifikasjonen, se del 6.

### 2.2 Minstepriser, auksjon og kontrakt

- **Loven.** Førstehåndsomsetning «skal skje gjennom eller med godkjenning av eit fiskesalslag» (§ 8). Det kan fastsettes minstepris (§ 11). Den forhandles mellom salgslaget og kjøpersiden. Blir partene ikke enige, går saken til mekling, og deretter kan salgslaget fastsette prisen selv (§ 12). Det er forbudt å selge under minsteprisen (fiskesalslagslova, LOV-2013-06-21-75; verifisert via lovdata.no).
- **Råfisklaget, hvitfisk.** Minsteprislisten fra april 2020 sier at det for torsk, sei og hyse gjelder «dynamiske minstepriser» som kunngjøres på nettsiden. For arter og størrelser uten egen minstepris gjelder «fri prisdannelse», der prisen avtales mellom fisker og kjøper. Minsteprisen gjelder god vare. For forringet vare kan prisen settes ned med inntil 40 % etter avtale mellom fisker og kjøper (verifisert via rafisklaget.no, rundskriv 20/2020, PDF lest).
- **Fryst hvitfisk.** Fra kvoteåret 2022 har fartøy som fryser fangsten om bord, en auksjonsplikt på minst 50 % av torsk og sei, som prøveordning. Startprisen kan ikke settes over en referansepris. Referanseprisen er vektet snittpris fra auksjoner og kontrakter siste periode, normalt to uker. Uten bud må partiet selges på kontrakt eller på ny auksjon. Auksjonsplikten gjelder ikke ferske landinger (verifisert via rafisklaget.no, «Vedlegg 6: Regelverk for auksjonsplikt på sei og torsk for fartøy som fryser hele eller deler av fangsten om bord», PDF lest). Vi har ikke kontrollert hvordan fryst fisk ble solgt før 2022.
- **Sildelaget, pelagisk.** «First Sales of fresh fish are as a rule sold at auction» (§ 6.3). Fiskere med line og garn kan levere direkte til en godkjent kjøper etter avtale (§ 6.11) (verifisert via sildelaget.no, Business Rules oppdatert 1.1.2025). Sildelaget skriver at «virtually all trading takes place via an electronic auction» (verifisert via sildelaget.no, «About Sildelaget»).

Salgsformen (auksjon eller kontrakt) står *ikke* i det åpne uttrekket. Den kan bare tilnærmes med salgslag, konserveringsmåte og redskap.

### 2.3 Variasjon som står igjen etter faste effekter

Tabell 4. Log pris per kg produktvekt, vektet med produktvekt, 2015–2021. Hvitfisk: bare konsum. Rest-SD er standardavviket i residualen.

| Faste effekter | Torsk R² | Torsk rest-SD | Hyse rest-SD | Sei rest-SD | Sild rest-SD | Makrell rest-SD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ingen (SD i log pris) | – | 0,767 | 0,557 | 0,488 | 0,280 | 0,337 |
| Vare (art × tilstand × konservering × kvalitet × størrelse) | 0,908 | 0,233 | 0,247 | 0,197 | 0,260 | 0,241 |
| × måned × år | 0,989 | 0,079 | 0,136 | 0,098 | 0,113 | 0,147 |
| × måned × år × landingsfylke | 0,991 | 0,073 | 0,128 | 0,087 | 0,097 | 0,133 |
| × salgsdato × landingsfylke | 0,994 | 0,059 | 0,095 | 0,055 | 0,059 | 0,086 |
| + redskap × lengdegruppe × år | 0,995 | 0,056 | 0,094 | 0,054 | 0,059 | 0,085 |
| + fartøy × år | 0,997 | 0,043 | 0,076 | 0,043 | 0,053 | 0,064 |
| + fartøy × år + kjøper × år | 0,997 | 0,041 | 0,072 | 0,040 | 0,052 | 0,047 |

Torsk har 2,0 millioner linjer og 195 000 celler i raden med salgsdato. Etter vare × måned × fylke står 7 % igjen for torsk, 13 % for hyse. Etter salgsdato står 6 % og 10 % igjen. Det er dette rommet en kjøpermakt-effekt må vises i. Fartøy og kjøper forklarer til sammen om lag en tredel av resten.

---

## 3. Markeder

### 3.1 Antall markeder

I 2019 er det 284 markeder (artsgruppe × region) med minst 2 fartøy og 2 kjøpere. 151 har minst 20 fartøy og 5 kjøpere. De dekker 93 % av førstehåndsverdien. I 2010 er tallene 214 og 133, og dekningen den samme.

### 3.2 De 20 største markedene i 2019

Tabell 5. Mål på lenken fartøy → kjøper. h = H(fartøy | kjøper), g = H(kjøper | fartøy), I = gjensidig informasjon, i nats. «Dekning» er andelen av markedets verdi med både fartøy- og kjøper-ID. «Kjøpermøtt HHI» er Σ\_b x\_vb² per fartøy (x\_vb er kjøperens andel av fartøyets salg), vektet med fartøyets salg.

| Artsgruppe | Region | Verdi (mill. kr) | Dekning | Fartøy | Kjøpere | HHI fartøy | HHI kjøper | I | h | g | Kjøpermøtt HHI |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Torsk | Nord-Norge | 7 734 | 0,79 | 3 387 | 225 | 0,005 | 0,028 | 3,37 | 3,15 | 0,82 | 0,63 |
| Makrell | Midt-Norge | 1 798 | 0,66 | 167 | 20 | 0,013 | 0,127 | 1,52 | 2,96 | 0,65 | 0,60 |
| Makrell | Vestlandet | 1 754 | 0,67 | 336 | 24 | 0,013 | 0,478 | 0,85 | 3,84 | 0,28 | 0,82 |
| Hyse | Nord-Norge | 1 228 | 0,91 | 2 395 | 173 | 0,012 | 0,050 | 2,84 | 2,09 | 0,58 | 0,70 |
| Sild | Vestlandet | 1 162 | 0,87 | 225 | 15 | 0,013 | 0,475 | 0,65 | 4,02 | 0,56 | 0,67 |
| Torsk | Midt-Norge | 1 093 | 0,95 | 593 | 108 | 0,052 | 0,074 | 2,00 | 1,42 | 1,16 | 0,53 |
| Reke | Nord-Norge | 998 | 0,63 | 77 | 46 | 0,069 | 0,295 | 1,36 | 1,69 | 0,37 | 0,76 |
| Sei | Midt-Norge | 833 | 1,00 | 610 | 94 | 0,033 | 0,069 | 2,11 | 1,87 | 1,17 | 0,53 |
| Sild | Nord-Norge | 743 | 0,99 | 247 | 6 | 0,009 | 0,363 | 0,78 | 4,25 | 0,39 | 0,76 |
| Sei | Nord-Norge | 732 | 0,93 | 3 018 | 176 | 0,009 | 0,033 | 3,06 | 2,39 | 0,80 | 0,61 |
| Sild | Midt-Norge | 729 | 0,89 | 185 | 13 | 0,012 | 0,206 | 1,15 | 3,51 | 0,65 | 0,60 |
| Kolmule | Vestlandet | 544 | 0,99 | 62 | 6 | 0,024 | 0,536 | 0,48 | 3,41 | 0,33 | 0,78 |
| Blåkveite | Nord-Norge | 408 | 0,98 | 577 | 81 | 0,004 | 0,046 | 3,24 | 2,61 | 0,24 | 0,87 |
| Hyse | Midt-Norge | 360 | 1,00 | 508 | 80 | 0,046 | 0,074 | 2,16 | 1,28 | 0,73 | 0,63 |
| Tobis | Vestlandet | 297 | 1,00 | 25 | 4 | 0,061 | 0,435 | 0,37 | 2,58 | 0,60 | 0,62 |
| Kongekrabbe | Nord-Norge | 289 | 1,00 | 805 | 26 | 0,002 | 0,098 | 2,47 | 4,05 | 0,14 | 0,91 |
| Snøkrabbe | Nord-Norge | 264 | 1,00 | 11 | 12 | 0,153 | 0,153 | 2,03 | 0,00 | 0,00 | 1,00 |
| Reke | Sør- og Østlandet | 240 | 1,00 | 137 | 23 | 0,020 | 0,106 | 2,18 | 2,13 | 0,33 | 0,81 |
| Blåkveite | Midt-Norge | 206 | 0,98 | 72 | 36 | 0,056 | 0,071 | 2,30 | 1,01 | 0,62 | 0,69 |
| Torsk | Utland/ukjent | 183 | 0,64 | 45 | 52 | 0,069 | 0,160 | 1,76 | 1,13 | 0,74 | 0,61 |

Tabell 6. Torsk, hyse og sei i Nord-Norge 2019, delt på redskap.

| Artsgruppe | Redskap | Verdi (mill. kr) | Dekning | Fartøy | Kjøpere | HHI kjøper | I | h | g | Median kjøpere per fartøy | Andel fartøy med én kjøper | Kjøpermøtt HHI |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Torsk | Konvensjonelle | 4 595 | 0,98 | 3 357 | 211 | 0,027 | 3,57 | 3,36 | 0,59 | 1 | 0,52 | 0,70 |
| Torsk | Trål | 3 139 | 0,50 | 31 | 56 | 0,097 | 1,35 | 1,77 | 1,46 | 9 | 0,16 | 0,42 |
| Hyse | Konvensjonelle | 660 | 0,99 | 2 356 | 162 | 0,050 | 2,93 | 2,14 | 0,56 | 1 | 0,63 | 0,72 |
| Hyse | Trål | 568 | 0,82 | 40 | 36 | 0,158 | 1,53 | 1,59 | 0,60 | 3 | 0,43 | 0,69 |
| Sei | Konvensjonelle | 366 | 0,99 | 2 970 | 158 | 0,038 | 3,21 | 2,62 | 0,57 | 1 | 0,60 | 0,69 |
| Sei | Trål | 275 | 0,83 | 45 | 50 | 0,102 | 1,46 | 1,60 | 1,25 | 2 | 0,47 | 0,48 |

### 3.3 Hva tabellene viser

- **Leddets HHI er lav, men kjøpermøtt konsentrasjon er høy.** I torsk i Nord-Norge er kjøper-HHI 0,028 (36 effektive kjøpere). Halvparten av fartøyene selger likevel til én kjøper i året, og den salgsvektede kjøpermøtte HHI er 0,63. g er 0,82 nats, altså e^0,82 ≈ 2,3 effektive kjøpere per fartøy. Gjensidig informasjon I er 3,4 nats. Lenken er altså sterkt bundet. Det er DKM sitt poeng om glisne nettverk, i norsk fisk.
- **Kystflåten og trålerne er ulike markeder.** Kystfartøy i torsk har g = 0,59 og median én kjøper. Trålerne har g = 1,46 og median ni kjøpere. Markedene bør deles på redskap eller lengdegruppe.
- **Pelagisk har få kjøpere og lav I.** Sild på Vestlandet har 15 kjøpere, kjøper-HHI 0,48 og I = 0,65. Auksjon gir mindre binding enn kontraktsforhold i kystfisket. Det er en testbar forskjell.
- **Kjøperne er spredt over markeder.** I 2019 kjøper medianen av 668 kjøpere i 5 markeder (artsgruppe × region). Verdivektet er snittet 27. Medianandelen i kjøperens største marked er 0,73, verdivektet 0,53. Over alle arter er medianen 2 kjøpere per fartøy og 2 fartøy per kjøper. Innen torsk i Nord-Norge er medianen 1 kjøper per fartøy og 10 fartøy per kjøper.

---

## 4. Pilot: speilingen av DKM sin reduserte form

**Dette er en pilot, ikke et resultat.** Spesifikasjonen er ikke forhåndsregistrert. Kjøperne er juridiske enheter, ikke konsern. Andelene er endogene. Standardfeilene tar ikke hensyn til at andelene er estimert fra de samme dataene.

**Oppsett.** Torsk og hyse landet i Nord-Norge, 2015–2021, konsum, pris > 0, kjent fartøy og kjøper. Én observasjon per varelinje, vektet med produktvekt. Venstreside: log pris per kg til fisker. Andelene regnes på *rundvekt* i markedet og året, for at prisen ikke skal stå på begge sider:

- x\_vb: kjøperens andel av fartøyets salg (speilet av DKM sin innkjøpsandel; kjøpermakt gir negativ koeffisient),
- s\_vb: fartøyets andel av kjøperens innkjøp,
- m\_v og m\_b: markedsandelene.

Tabell 7. Koeffisienter. Standardfeil i parentes, toveis klynget på fartøy og kjøper. «Per SD» er koeffisienten ganger standardavviket til variabelen, i log-poeng.

| Spesifikasjon | x\_vb | per SD | s\_vb | per SD | m\_b |
| --- | --- | ---: | --- | ---: | --- |
| **Torsk** (N = 1,67 mill., 4 894 fartøy, 441 kjøpere) | | | | | |
| (1) vare × måned × år × fylke | −0,034 (0,005) | −0,012 | +0,065 (0,011) | +0,010 | +0,30 (0,06) |
| (2) vare × dato × fylke + redskap × lengde × år | −0,013 (0,004) | −0,004 | +0,016 (0,011) | +0,002 | +0,22 (0,05) |
| (3) + fartøy × år | +0,007 (0,003) | +0,003 | +0,010 (0,007) | +0,002 | +0,05 (0,04) |
| (4) + fartøy × år + kjøper × år | +0,005 (0,002) | +0,002 | +0,015 (0,010) | +0,002 | – |
| **Hyse** (N = 0,37 mill., 4 184 fartøy, 338 kjøpere) | | | | | |
| (1) vare × måned × år × fylke | +0,033 (0,012) | +0,011 | −0,007 (0,020) | −0,002 | −0,01 (0,10) |
| (2) vare × dato × fylke + redskap × lengde × år | +0,021 (0,011) | +0,007 | −0,017 (0,020) | −0,004 | +0,04 (0,11) |
| (3) + fartøy × år | +0,062 (0,011) | +0,020 | −0,070 (0,017) | −0,015 | −0,09 (0,09) |
| (4) + fartøy × år + kjøper × år | +0,019 (0,008) | +0,006 | +0,017 (0,017) | +0,004 | – |

Fartøyets markedsandel m\_v er med i (1) og (2), men ikke signifikant (torsk −1,29 og +0,92, standardfeil 0,75). Klynging på bare fartøy eller bare kjøper gir standardfeil av samme størrelse.

**Lesning.** I torsk uten fartøyfaste effekter får fartøy som selger mye til én kjøper, 1,2 % lavere pris per standardavvik. Det er fortegnet kjøpermakt-speilingen spår. Men det forsvinner med salgsdato og redskap (−0,4 %), og det snur når fartøyfaste effekter tas med (+0,3 %). Variasjonen mellom fartøy, som hvilke fartøy som er bundet til én kjøper, bærer altså det negative fortegnet. Innen samme fartøy og år er effekten null eller svakt positiv. I hyse er fortegnet positivt i alle spesifikasjoner. Kjøperens markedsandel har positiv koeffisient i torsk. Store kjøpere betaler litt mer, ikke mindre.

**Kjøpermøtt konsentrasjon per fartøy.** For torsk (23 681 fartøy × år) er korrelasjonen mellom Σ\_b x\_vb² og fartøyets snittresidual (etter vare × dato × fylke og redskap × lengde) −0,06. Med markedsandel og lengdegruppe som kontroll er koeffisienten −0,010 (standardfeil 0,0025). Fartøy med bare én kjøper får altså om lag 0,5–1 % lavere pris enn fartøy med spredt salg. Snittresidualen per kvintil er +0,2, 0,0, −0,4, −0,5 og 0,0 %. For hyse er koeffisienten +0,005 (0,005).

**Konklusjon av piloten.** Dataene kan bære testen. Effektene er små, og fortegnet er ikke robust. Det stemmer med at DKM ikke fant støtte for kjøpermakt (fotnote 12). Men piloten kan ikke skille «ingen kjøpermakt» fra «kjøpermakt som går gjennom kvalitetsgradering og minstepriser», se del 6.

---

## 5. Praktisk og juridisk

### 5.1 Lisens

Fiskeridirektoratet skriver: «All bruk av data fra Fiskeridirektoratet er underlagt Norsk lisens for offentlige data (NLOD).» Brukere må oppgi kilden, for eksempel «Kilde: Fiskeridirektoratet». Kildeangivelsen må ikke gi inntrykk av at direktoratet går god for bruken (verifisert via fiskeridir.no, «Lisens for bruk av Fiskeridirektoratets data», som lenker til NLOD 1.0). NLOD 1.0 gir rett til å kopiere, bruke og tilgjengeliggjøre informasjonen. Punkt 3 sier at lisensen *ikke* omfatter «informasjon som inneholder personopplysninger [...] med mindre det foreligger lovlig behandlingsgrunnlag» (verifisert via data.norge.no/nlod/no/1.0, siden svarer og er lest).

### 5.2 Personopplysninger

- **Fisker ID.** Feltet kan være fødselsnummer, organisasjonsnummer eller salgslagets kundenummer. Fødselsnummer og kundenummer er slettet i det åpne datasettet (verifisert via PDF-en og datasettets side). Det som står igjen, er organisasjonsnumre. I 2021 har 86 % av verdien et nisifret Fisker ID, og 90 % av fartøyene har én fisker-ID.
- **Mange er enkeltpersonforetak.** Av et tilfeldig utvalg på 400 av 4 343 fisker-ID-er i 2021 er 244 (61 %) ENK og 141 AS. ENK-ene står for 12 % av utvalgets verdi. Et ENK sitt organisasjonsnummer peker på én person. Data per fartøy for slike fartøy er i praksis opplysninger om en person, også uten navn.
- **Kjøpere.** Av 731 kjøper-ID-er i 2021 er 190 ENK, men de har bare 0,14 % av verdien.
- **Hva som er trygt i appen.** Torskekjeden publiserer allerede andeler for store selskaper og for fartøygrupper (fylke × lengdegruppe), og egne aktører bare for de største havfiskefartøyene. Det samme mønsteret bør gjelde for nye arter. Publiser andeler for kjøpere som er AS eller konsern. Slå sammen fartøy i grupper (region × lengdegruppe × redskap). Vis enkeltfartøy bare når eieren er et selskap og fartøyet er stort. Publiser realiserte mål (I, h, g, kjøpermøtt HHI) bare som aggregater per marked. Ikke publiser pris per fartøy eller per par.

### 5.3 Størrelse og kjøretid

Zip-filene er 1,2 GB til sammen. Hvert år er om lag 1,1–1,2 GB tekst og 1,0–1,1 millioner linjer. Uttrekket av 24 år tar om lag ett minutt med seks prosesser. Mellomlagrene er 164 MB. Regresjonene med fem sett faste effekter på 1,7 millioner linjer tar 2–3 minutter.

### 5.4 Hva appen trenger

Regnemotoren har allerede et realisert nivå. `Leddpar` har `strommer` (observert volum per lenke) og `strommerDekning` (`motor/src/modell.ts`). `realisertPar` i `motor/src/friksjon.ts` regner h, I og g fra strømmene. `analyser.ts` legger dem ut som `K_realisert`. Torskekatalogen (`web/public/katalog/torsk/*.json`) bruker allerede strømmer på leddet fartøy → kjøper, med dekning 0,998 i 2019.

En katalog per art og region trenger derfor bare nye byggeskript etter mønsteret i `data/bygg/torsk.py`: fartøygrupper og kjøpere som aktører, og lenkene fra `lenker_ÅÅÅÅ.parquet` som strømmer. Kandidater i første omgang er hyse og sei i Nord-Norge, sild og makrell på Vest- og Midt-Norge, og blåkveite i Nord-Norge. For 2022–2025 er de pelagiske kjedene best, fordi over 90 % av verdien har avledet kjøper.

---

## 6. Anbefaling

**Er det gjennomførbart?** Ja. Data per par med priser finnes for 2003–2021, med god dekning fra 2008. Prisene er rene og fullstendige. Det er nok markeder med mange fartøy og kjøpere. Bindingen (I) er stor og varierer mellom markeder, mellom redskap og over tid. Det er variasjonen en test trenger.

**Hovedtruslene mot identifikasjonen.**

1. **Minstepriser.** Torsk, hyse og sei har dynamiske minstepriser, og det er forbudt å selge under dem. Prisen er avkortet nedenfra. Kjøpermakt kan vise seg som at prisen ligger på minsteprisen, ikke under den. Testen bør se på andelen kvantum solgt på eller nær minsteprisen, ikke bare på snittprisen. Det krever minsteprisseriene fra Råfisklaget.
2. **Kvalitet settes av kjøperen.** Kvalitetskoden er kjøpers «lokale vurdering», og forringet vare kan prises inntil 40 % under minsteprisen etter avtale. Kjøpermakt kan derfor gå gjennom graderingen. Faste effekter for kvalitet fjerner da selve effekten. En test bør også ha kvalitetsfordelingen per par som utfall.
3. **Endogen matching.** Fartøy som er bundet til én kjøper, er systematisk ulike (lengde, redskap, havn). Fortegnet på x\_vb snur med fartøyfaste effekter. Variasjon innen fartøy over tid, og hendelser der kjøpere forsvinner eller slås sammen, er bedre kilder enn tverrsnittet.
4. **Kjøper-ID mangler etter 2021.** Avledet kjøper gir rene par bare på enkeltkjøperstasjoner: 60 % av verdien, under 50 % for torsk. Fordelingen i torskeskriptet er et anslag og kan ikke brukes per par. Paneler som går over 2021, får et brudd.
5. **Juridisk enhet er ikke konsern.** Kjøpermakt virker på konsernnivå. Kjøperne må slås sammen før analysen. Det vil øke kjøpermøtt konsentrasjon.
6. **Utenlandske fartøy uten Fartøy ID.** Halve torskeverdien med trål i Nord-Norge er utenlandsk og mangler fartøy-ID.

**Første konkrete steg.** Bygg et panel fartøy × kjøperkonsern × marked × år for 2008–2021. Slå sammen kjøperne til konsern med eierdata, og identifiser utenlandske fartøy med kallesignal. Skriv ned testen før den kjøres: utfall (pris, andel på minstepris, kvalitetsfordeling), regressorer (x\_vb, g per fartøy, kjøpermøtt HHI), faste effekter og hendelser. Kandidathendelsene er Lerøys kjøp av Havfisk i 2016 (arbeidsnotatet del 9) og kjøpere som går ut av markedet. Kjør så denne piloten på nytt på konsernnivå, med minsteprisseriene og med skille mellom kystflåte og trålere. Parallelt bør en vurdere å be Fiskeridirektoratet om kjøper-ID for 2022–2025 til forskningsformål.

---

## Kilder

- Fiskeridirektoratet: «Åpne data: fangstdata (seddel) koblet med fartøydata». [fiskeridir.no](https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/apne-data-fangstdata-seddel-koblet-med-fartoydata). Verifisert via URL (svarer, lest 11.12.2026).
- Fiskeridirektoratet: «Samansette driftsdata for fangst (setel) og fartøy», per 12.12.2023, PDF lenket fra siden over. Verifisert via URL (lastet ned og lest; feltbeskrivelsene for Mottaker ID, Fisker ID, Mottaksstasjon, Kvalitet, Størrelsesgruppering, Produktvekt, Rundvekt, prisene og beløpene).
- Fiskeridirektoratet: «Lisens for bruk av Fiskeridirektoratets data». [fiskeridir.no](https://www.fiskeridir.no/statistikk-tall-og-analyse/lisens-for-bruk-av-fiskeridirektoratets-data). Verifisert via URL (svarer, lest).
- Norsk lisens for offentlige data (NLOD) 1.0. [data.norge.no](https://data.norge.no/nlod/no/1.0). Verifisert via URL (svarer, lest, punkt 3).
- Lov om førstehandsomsetning av viltlevande marine ressursar (fiskesalslagslova), LOV-2013-06-21-75, §§ 8, 11 og 12. [lovdata.no](https://lovdata.no/dokument/NL/lov/2013-06-21-75). Verifisert via URL (svarer, lest).
- Norges Råfisklag: rundskriv 20/2020, «Minstepriser til fisker fra og med 4. mai», datert 30.4.2020. [rafisklaget.no](https://rafisklaget.no/media/5julwxkt/rundskriv-20-2020-minstepriser-til-fisker-fra-og-med-4-mai.pdf). Verifisert via URL (PDF lastet ned og lest).
- Norges Råfisklag: «Vedlegg 6: Regelverk for auksjonsplikt på sei og torsk for fartøy som fryser hele eller deler av fangsten om bord». [rafisklaget.no](https://rafisklaget.no/media/docj2wi0/vedlegg-6-regelverk-for-auksjonsplikt-paa-sei-og-torsk-for-fartoey-som-fryser-hele-eller-deler-av-fangsten-ombord.pdf). Verifisert via URL (PDF lastet ned og lest).
- Norges Sildesalgslag: «Business Rules», oppdatert 1.1.2025, §§ 6.3 og 6.11. [sildelaget.no](https://sildelaget.no/no/fiskeri/regelverk/business-rules). Verifisert via URL (svarer, lest).
- Norges Sildesalgslag: «About Sildelaget». [sildelaget.no](https://sildelaget.no/en/about-us/about-sildelaget/). Verifisert via URL (svarer, lest).
- Brønnøysundregistrene: Enhetsregisteret, åpent API (`data.brreg.no/enhetsregisteret/api/enheter/{orgnr}`), brukt til organisasjonsform. Verifisert via URL (svarer; oppslag 11.12.2026, bare tellinger lagret).
- Dhyne, E., A. K. Kikkawa og G. Magerman (2022): «Imperfect Competition in Firm-to-Firm Trade», *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013). Verifisert via api.crossref.org.
