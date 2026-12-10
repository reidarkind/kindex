# Appspesifikasjon

Funksjonene under er Reidars ønsker (24. november 2026), ordnet og koblet til regnemotoren. Dokumentet er beholdt som historikk: appen er bygget (React, Vite og TypeScript, se `adr/0001-typescript-motor-i-nettleseren.md`), og hva den gjør i dag, står i `01_status.md`.

## Brukere

- Analytikere i konkurransetilsyn, departementer og forskning
- Bedrifter som vil vurdere egen posisjon med egne tall
- Rådgivere i fusjonssaker

## Funksjoner

### 1. Se eksisterende markeder
- Katalog over ferdig modellerte kjeder (pilotkjedene først)
- Per kjede: ledd, aktører, andeler, tilgangsmatrise, h_t, I_t, K, e^K, HHI per ledd, kundemøtt HHI begge veier, markup-grenser
- Historikk: utvikling over år der data finnes
- Datakilde og dekningsgrad på hvert tall

### 2. Bygge nye markeder
- Definere ledd og aktører
- Legge inn andeler, helt eller delvis (dekningsgrad)
- Legge inn hvem som kan levere til hvem; standard er åpen tilgang
- Hente aktører og nøkkeltall fra registre der det er mulig (se `05_datakilder.md`)

### 3. Delvis oversikt
- Når andeler eller koblinger mangler: vis intervaller (regnemotoren pkt. 10)
- Velg antakelse om resten: atomistisk, én aktør, samme fordeling som observert
- Følsomhet: intervallet som funksjon av dekningsgrad

### 4. Endre markeder og sammenligne scenarier
- Kopiere et marked til et scenario og endre det
- Scenariotyper: horisontal fusjon, vertikal integrasjon med og uten lukking, eksklusivavtale (selgerkrav eller kjøperkrav), leveringsnekt, nyetablering, exit
- Side ved side: før og etter, flere scenarier mot hverandre
- Vis hva som endret seg og hvorfor (hvilket ledd, hvilken lenke)

### 5. Eksklusivavtaler begge veier
- Legge inn avtaler som nuller i tilgangsmatrisen, med retning
- Vise døde lenker som følger
- Vise lukkingspotensial Λ(s) per aktør og utnyttelsesgrad
- Vise avhengighet per lenke og gjensidig låsing (s_i + c_j > 1)

### 6. Konkurranseform og markup
- Velge form per ledd: Cournot, logit-Bertrand, CES-Bertrand, ukjent
- Parametre: ε, α eller σ, med standardverdier og forklaring
- Vise markup-grenser per ledd og for kjeden, alltid merket som nedre grenser
- Ved «ukjent»: vise grensene for alle tre former

### 7. Kalibrering fra observerte tall
- Legge inn marginer eller priser og kostnader per aktør
- Regne ut ε, α eller σ (regnemotoren pkt. 11)
- Varsle når tallene er innbyrdes motstridende eller utenfor rimelige verdier
- Egne tall fra en bedrift skal kunne holdes lokale og ikke deles

### 8. Grenseverdier
- Forhåndsvalg: USA 2010, USA 2023, EU 2004, EU-utkast 2026 (se `04_terskler.md`)
- Egne terskler
- Oversette HHI-terskler til entropi (ln(1/HHI)) og vise begge
- Vise type I- og type II-risiko per bruk (artikkelen del 8.3)

### 9. Forklare
- Hvert tall skal kunne klikkes for å se formel, sats og forutsetning
- Tydelig skille mellom identiteter (alltid sanne), grenser (alltid sanne, men ikke anslag) og modellavhengige tall (krever valgt konkurranseform)

## Ikke-funksjonelle krav

- Regnemotoren adskilt fra brukerflaten og testet mot identitetene i `02_regnemotor.md` pkt. 12
- Sporbarhet: hvert inndatatall har kilde, dato og dekningsgrad
- Personvern: aksjonærdata er personopplysninger (se `05_datakilder.md`); egne bedriftstall er forretningshemmeligheter
- Norsk språk i brukerflaten

## Avklart (10. desember 2026)

- **Eierskap og åpenhet:** Kindex er et privat initiativ fra Reidar Kind, åpent på GitHub (MIT for kode, CC BY 4.0 for tekst og data).
- **Konkurransetilsynet:** ikke involvert. Appen bygger på offentlige kilder.
- **Historikk:** katalogen har 81 kjede-år over sju kjeder (se `01_status.md`).
