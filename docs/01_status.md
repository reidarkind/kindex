# Status per 10. desember 2026

Kindex er i drift på https://reidarkind.github.io/kindex/ (norsk og engelsk). Kildekoden er åpen på GitHub (MIT for kode, CC BY 4.0 for tekst og data). Alle issues er lukket.

## Ferdig

- **Appen** (React + Vite, regnemotoren i en Web Worker, alt regnes i nettleseren):
  - *Katalog:* elleve fulle verdikjeder over flere år, 177 kjede-år, alle med status ok i regnemotoren:
    - torsk (fartøy → kjøper → eksportør, 2002–2025)
    - hyse, sei, makrell og sild (fartøy → kjøper med observerte strømmer, 2002–2025)
    - dagligvare (leverandør → grossist → kjede, 2004–2025)
    - kjøtt (bonde → slakteri → foredling → kjede, 2015–2025)
    - mobil (nett → tjenesteleverandør → kunde, 2015–2025)
    - apotek (2020–2026)
    - bank (2022–2025)
    - bøker (2023–2025)

    Anslag er merket og har kilde, og usikkerheten vises som intervaller. Datagrunnlaget står i `05_datakilder.md`.
  - *Saker:* 28 avgjorte konkurransesaker fra Norge, Sverige, EU og USA og én verserende (Mestergruppen/Optimera, der Kindex-beslutningen er låst før vedtaket), i tre lag: hva myndigheten gjorde, hva Kindex ville sagt, og hva ettertiden viste. Uavklarte saker forklarer hva som vil avgjøre dem. Hver sak har vurdering under alle terskelsett, og priseffekten av salgsvilkår der det er relevant.
  - *Mine markeder:* egne kjeder med fusjon, salg, oppsplitting, inn- og utgang som scenariosteg, kalibrering mot marginer, følsomhet og veiviser.
  - *Grenseverdier:* seks terskelsett (EU 2004 og 2026, USA 1982, 1992/1997, 2010 og 2023), valgt etter vedtaksår.
  - *Metode og Begreper:* grunnlagsartikkelen og 46 begreper på enkelt språk.
  - *To språk i dataene* (10. desember 2026): alle datatekster i katalogen og sakene har engelsk utgave i et parallelt felt med endelsen «En» (`navnEn`, `markedEn`, `tekstEn`, `merknadEn`, `antakelserEn`, `verdiEn`), valgfritt i `motor/src/modell.ts`. Engelsk visning velger det engelske feltet og faller ellers tilbake på norsk (`web/src/lib/sprakdata.ts`), også på de statiske sidene. Motoren leser aldri tekstene, og egne markeder med bare ett språk virker som før; en kopi til «Mine markeder» får tekstene på språket leseren så. Egennavn og dokumenttitler er ikke oversatt; norske institusjoner har engelsk forklaring i parentes. De engelske tekstene ligger ved siden av de norske i byggerne (`data/bygg/*.py`, som (norsk, engelsk)-par) og i saksfilene, og `web/src/test/sprakdata.test.tsx` feiler hvis en mangler.
- **Grunnlagsartikkelen** (`teori/grunnlagsartikkel.md`, engelsk utgave `teori/foundation-paper.en.md`). Den er skrevet for lesere med mastergrad, med lesehjelp, notasjonstabell og eksempler. Litteraturlisten er kontrollert, og 40 av 42 referanser har DOI, URL eller ISBN.
- **Lean-formalisering:** 409 satser og hjelpesetninger (`theorem`- og `lemma`-deklarasjoner) i 20 filer, uten `sorry`. CI kontrollerer at alle satsene i `Kindex.*` bare hviler på `propext`, `Classical.choice` og `Quot.sound` (`lean/scripts/Aksiomer.lean`). Issue #13 la til:
  - suksessiv Cournot over T ledd og K-grensene i del 9.2 for T ledd
  - sats 20 (c), både entydighet og eksistens
  - at kriteriet for døde lenker er uttømmende, og at Sinkhorn konvergerer
  - hele del 7.5, med streng sats 17 og marginalformelen i sats 18
  - kalibreringen i tillegg B og sats B1–B3, med m parter og ΔW
  - markupformlene for logit og CES, og at førsteordensbetingelsene gir beste respons i logit, CES og Cournot
  - indirekte nytte i CES og sats 17 i velferdsform
  - at veientropien er høyst K_real
  - eksakte grenser for Nocke–Schutz-tilnærmingen i logit

  Tabellen står i grunnlagsartikkelen del 11.
- **Kvalitet og drift:** tester for regnemotor og app, typekontroll og bygg kjøres i CI ved hver push. Sakskontrollen (`data/saker/kontroller.ts`) kjøres lokalt når saker endres. Lean bygges i egen CI-jobb. Siden publiseres med GitHub Pages, med 77 forhåndsgenererte sider for søkemotorer, sitemap og metadata.
- **Coop/ICA-caset, rettet** (`caser/Coop-ICA_K-analyse.md`): velferdstap og kompenserende kostnadsreduksjon er regnet om med eksakt fusjonssimulering. Sentralt anslag er 3,0 mrd. kr/år (spenn 1,3–4,4), ned fra om lag 9.

## Rettede feil fra tidligere utkast

Et tidligere working paper og to case-notater (august 2026) inneholdt feil som ble påvist i gjennomgangen 24. november 2026. Utkastene er ikke publisert. Feilene og rettingene:

| Feil | Hvor | Riktig |
| --- | --- | --- |
| Velferdstap ved fusjon regnet som ΔK/α | Working paper §7.4 og §10.1 | Fusjoner er av andre orden i andelene og følger ΔHHI (Nocke og Schutz 2025). Coop/ICA-notatet er rettet: sentralt 3,0 mrd. kr/år, ikke 8,8 |
| «Kronetallene er nedre grenser» | Working paper §7.4–7.5 | Grensen gjelder (1/α)·ln(1 − q) ved exit og full lukking av aktører (grunnlagsartikkelen sats 17), ikke ΔK_struct/α og ikke delvis lukking |
| K-tersklene er «strengere» enn HHI | Working paper §8 | De er mildere: HHI ≥ e^(−H) |
| K_frikt ≥ K_real | Working paper §4.2 | Ikke garantert |
| Compensating synergy 37 % i scenario A | Working paper §9 | Bygger på ΔK_struct/α; ugyldig |

Det som sto seg fra utkastene, er tatt inn i grunnlagsartikkelen: dekomponeringen og log-sum-lemmaet (sats 1, 2, 9), lukkingsformelen (sats 10), lukkingstap med prisrespons (sats 17), delvis lukking (sats 18), friksjonsidentifikasjonen (sats 19 og 20) og fusjonssimuleringen (tillegg B). I casene står remedie-funnet i Coop/ICA (5–7 % reparert i K, HHI og simulert overskudd), 2013-veiskillet som strukturpåstand, og Lerøy/Havfisk-mønsteret i sjømat. Resultatet om nøstet logit (K_λ) er ikke tatt inn; det brukes ikke av appen.


## Ikke formalisert i Lean

- At Sinkhorn konvergerer uten at døde lenker er fjernet først (matrisen konvergerer, etter Csiszár 1975), konvergenshastigheten og Newton-fasen
- Sats 20 (c): retningen «hvis» i eksistensen av normeringen når ankergrafen ikke er sammenhengende
- Restleddet O(s_max⁴) i utviklingen av Nocke–Schutz-tilnærmingen, og CES-varianten med faktoren (σ − 1)/σ. De eksakte grensene for logit er maskinbevist (grunnlagsartikkelen tillegg B.2)

## Kontrollert 9. desember 2026

- **Litteraturlisten** er kontrollert mot forlag, tidsskrift eller RePEc. Alle referansene finnes. Rettet: undertittel hos Hannah og Kay, anførselstegn i Adelmans tittel, full tittel hos Riso og Zoia (arXiv:2603.21918). Bind og sider er lagt til. Etterkontroll 10. desember 2026: sluttside hos Cowling og Waterson (267–274, bekreftet i Watersons egen litteraturliste) og hefte og sider hos Moresi og Salop (79(1), 185–214; neste artikkel i heftet starter på s. 215) er bekreftet. Csiszár (1975), lagt til ved Lean-arbeidet, er slått opp og bekreftet (*Annals of Probability* 3(1), 146–158, doi:10.1214/aop/1176996454). Påstanden om forhandlingsmodeller i del 6.5 er omskrevet: Horn og Wolinsky (1988) og Dobson og Waterson (1997) bruker forhandlede lineære priser, ikke effektive kontrakter. «Naked exclusion» (del 6.5) er merket som analogi. Referanser som sto i listen uten å være sitert, er nå sitert der de støtter teksten.
- **EUs retningslinjer** ble ikke vedtatt 1. november, men 7. desember 2026 (C(2026) 8802 final), og gjelder saker meldt fra 1. januar 2027. Horisontale terskler som i utkastet; ikke-horisontal trygg havn (30 %, HHI 2 000) er tatt inn igjen. Se `04_terskler.md` og grunnlagsartikkelen del 8.
- **DOI og URL i litteraturlisten** (10. desember 2026): 40 av 42 referanser har nå DOI, stabil URL eller ISBN, i både norsk og engelsk utgave. Hver DOI er slått opp i Crossref og metadata (forfatter, år, tittel, tidsskrift, bind, hefte, sider) avstemt mot listen; ingen bibliografiske felt måtte rettes. 28 DOI-er, 4 RePEc-lenker (AER før 1999 har ikke DOI), 4 andre URL-er (Project Euclid, mathnet.ru, arXiv, Kommisjonen) og 4 ISBN. Uten lenke: Theil (1967) og Galbraith (1952), som er fra før ISBN og ikke åpent tilgjengelige. Endret: NBER-lenkene hos Nocke og Schutz (2025) og Antràs og de Gortari (2020) er byttet med DOI til den publiserte artikkelen; Kommisjonens side er flyttet til `mergers/new-merger-guidelines_en`. Moresi og Salop (2013) har ingen DOI i *Antitrust Law Journal*; lenken går til arbeidsnotatet på SSRN.

## Må avklares

- Estimering av en begrenset form for friksjonsmatrisen (del 7.4) er ikke spesifisert.

## Gjenstår

Ingenting av dette hindrer bruk av appen.

1. **Svake anslag i katalogen** (se `05_datakilder.md`):
   - Torsk: kjøperleddet 2022–2025 er fordelt etter kjøpermiksen fra 2019–2021, med bare 32 % treff på enkeltkjøper. Eksportleddet har under 30 % dekning før 2010.
   - Dagligvare: leverandørandelen 0,8 har ikke kilde, og omtrent 46 OCR-tall er ikke avstemt. 2004–2009 er holdt konstant.
   - Kjøtt: foredlingsleddet er anslag fra ett år.
2. **Ankerlenker i dataene.** Delvis identifisering av A (sats 20 c) gir først utslag når kjedene får ankerlenker. Ingen kjede har det i dag.
3. **Lean:** postene i «Ikke formalisert i Lean» over.
