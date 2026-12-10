# Status per 9. desember 2026

## Ferdig

- **Grunnlagsartikkelen** (`teori/grunnlagsartikkel.md`). Definerer K som Shannon-entropi over veier, deler den i ett tall per ledd (h_t), knytter hvert tall til nedre grenser for markup under Cournot, logit og CES, og behandler fusjoner, vertikal integrasjon, eksklusivavtaler begge veier, lukkingspotensial, terskler og ufullstendige data. Artikkelen er nå selvstendig:
  - del 1.1: hvordan appen bruker metoden (nivåer, tallklasser, kontroll, intervaller, spenn, terskler)
  - sats 17 og 18 (del 7.1, bevis i 7.5): lukkingstap med prisrespons, i logit og CES. Beviset fra august var ufullstendig (entydighet forutsatte F′ < 1 overalt) og for bredt formulert (gjelder ikke delvis lukking); begge deler er rettet
  - del 7.4, sats 19 og 20: estimering av friksjonsmatrisen fra strømmer, med ankerlenker, betingelse om sammenhengende ankergraf, algoritme og eksempel, og definisjon av realisert K
  - tillegg B: fusjonssimulering under Cournot (konstant elastisitet), multiprodukt-logit og CES, med algoritmer og testverdier (`../skript/fusjonssimulering.py`)
  - del 8: EUs nye retningslinjer (vedtatt 7. desember 2026)
  - litteraturlisten kontrollert
- **Lean-formalisering**: 409 satser og hjelpesetninger (`theorem`- og `lemma`-deklarasjoner) i 20 filer, uten `sorry`, bare standardaksiomer (`propext`, `Classical.choice`, `Quot.sound`). Issue #13 la til suksessiv Cournot over T ledd, K-grensene i del 9.2 for T ledd, sats 20 (c), at kriteriet for døde lenker er uttømmende, at Sinkhorn konvergerer, hele del 7.5 (steg 1–5, streng sats 17, marginalformelen i sats 18), kalibreringen i tillegg B, sats B1–B3, markupformlene for logit og CES, og at førsteordensbetingelsene gir beste respons i logit, CES og Cournot. Restpostene er nå også maskinbevist: at normeringen i sats 20 (c) finnes for en sammenhengende ankergraf, at veientropien er høyst K_real, kompenserende kostnad for flere enn to parter og tapet ΔW i sats B1, indirekte nytte i CES (ln V = ln Y + ln H/(σ − 1)) og sats 17 i velferdsform, og eksakte grenser for Nocke–Schutz-tilnærmingen i logit. Tabellen står i grunnlagsartikkelen del 11.
- **Coop/ICA-caset, rettet** (`caser/Coop-ICA_K-analyse.md`): velferdstap og kompenserende kostnadsreduksjon regnet om med eksakt fusjonssimulering (`../skript/coopica_sim.py`). Sentralt anslag 3,0 mrd. kr/år (spenn 1,3–4,4), ned fra om lag 9. s̄ følger tillegg B.2 per S₀, så casen og appen gir samme tall.
- **Andelsanslag** fra tolv meldinger og vedtak, pluss sektorkilder (`../data/andelsanslag.csv`).
- **Sjømatcaset**: Fiskeridirektoratets seddeldata for torsk, 2002–2021, med Lerøy/Havfisk-analysen (2016) og α-estimering.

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

1. Datakartlegging (påbegynt: `05_datakilder.md`, `06_fusjoner_forskning_nyheter.md`, `../data/andelsanslag.csv`)
2. Pilot på tre–fire kjeder (`07_pilotkjeder.md`)
3. Regnemotor, testet mot de maskinbeviste identitetene og testverdiene i grunnlagsartikkelen del 7.4, del 10 og tillegg B.4 (`02_regnemotor.md`)
4. Brukerflate (`03_app_spesifikasjon.md`)
