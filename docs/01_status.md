# Status per 9. desember 2026

## Ferdig

- **Grunnlagsartikkelen** (`teori/grunnlagsartikkel.md`). Definerer K som Shannon-entropi over veier, deler den i ett tall per ledd (h_t), knytter hvert tall til nedre grenser for markup under Cournot, logit og CES, og behandler fusjoner, vertikal integrasjon, eksklusivavtaler begge veier, lukkingspotensial, terskler og ufullstendige data. Artikkelen er nå selvstendig:
  - del 1.1: hvordan appen bruker metoden (nivåer, tallklasser, kontroll, intervaller, spenn, terskler)
  - sats 17 og 18 (del 7.1, bevis i 7.5): lukkingstap med prisrespons, i logit og CES. Beviset fra august var ufullstendig (entydighet forutsatte F′ < 1 overalt) og for bredt formulert (gjelder ikke delvis lukking); begge deler er rettet
  - del 7.4, sats 19 og 20: estimering av friksjonsmatrisen fra strømmer, med ankerlenker, betingelse om sammenhengende ankergraf, algoritme og eksempel, og definisjon av realisert K
  - tillegg B: fusjonssimulering under Cournot (konstant elastisitet), multiprodukt-logit og CES, med algoritmer og testverdier (`../skript/fusjonssimulering.py`)
  - del 8: EUs nye retningslinjer (vedtatt 7. desember 2026)
  - litteraturlisten kontrollert
- **Lean-formalisering**: 45 satser og hjelpesetninger i fem filer, uten `sorry`, bare standardaksiomer (`propext`, `Classical.choice`, `Quot.sound`).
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

- Suksessiv Cournot for T ledd (bevist for to; følger ved gjentakelse). Kjederegelen for T ledd er Lean (`chain_rule_T`)
- Grensene for K i del 9.2 for mer enn to ledd (to ledd er Lean: `cond_entropy_bounds`)
- Steg 1–2 i del 7.5: felles markup, og at x_f stiger og andelen x_f/𝒜 faller i 𝒜. Lean-satsene for sats 17 (`closure_price_response`), 18 (`partial_closure_lowers_aggregate`) og B2 (`equilibrium_unique`) tar dette som forutsetning
- Eksistensen av likevekten, den strenge ulikheten i sats 17 og marginalformelen i sats 18 (bevist i teksten, del 7.5)
- Sats 20 (c): en sammenhengende ankergraf bestemmer A entydig (bevist i teksten, del 7.4)
- Sats B3 og kalibreringen i tillegg B.1 og B.3 (bevist i teksten). At førsteordensbetingelsene gir beste respons, er fra litteraturen
- At Sinkhorn-iterasjonen konvergerer (appen trenger det ikke; den kontrollerer svaret)
- At kriteriet for døde lenker er uttømmende (maks-flyt/min-kutt; etterprøvd numerisk på 21 215 lenker)
- Logit- og CES-markupformlene og Nocke–Schutz-tilnærmingen (hentet fra litteraturen)

## Kontrollert 9. desember 2026

- **Litteraturlisten** er kontrollert mot forlag, tidsskrift eller RePEc. Alle referansene finnes. Rettet: undertittel hos Hannah og Kay, anførselstegn i Adelmans tittel, full tittel hos Riso og Zoia (arXiv:2603.21918). Bind og sider er lagt til. Etterkontroll 10. desember 2026: sluttside hos Cowling og Waterson (267–274, bekreftet i Watersons egen litteraturliste) og hefte og sider hos Moresi og Salop (79(1), 185–214; neste artikkel i heftet starter på s. 215) er bekreftet. Påstanden om forhandlingsmodeller i del 6.5 er omskrevet: Horn og Wolinsky (1988) og Dobson og Waterson (1997) bruker forhandlede lineære priser, ikke effektive kontrakter. «Naked exclusion» (del 6.5) er merket som analogi. Referanser som sto i listen uten å være sitert, er nå sitert der de støtter teksten.
- **EUs retningslinjer** ble ikke vedtatt 1. november, men 7. desember 2026 (C(2026) 8802 final), og gjelder saker meldt fra 1. januar 2027. Horisontale terskler som i utkastet; ikke-horisontal trygg havn (30 %, HHI 2 000) er tatt inn igjen. Se `04_terskler.md` og grunnlagsartikkelen del 8.

## Må avklares

- Estimering av en begrenset form for friksjonsmatrisen (del 7.4) er ikke spesifisert.

## Gjenstår

1. Datakartlegging (påbegynt: `05_datakilder.md`, `06_fusjoner_forskning_nyheter.md`, `../data/andelsanslag.csv`)
2. Pilot på tre–fire kjeder (`07_pilotkjeder.md`)
3. Regnemotor, testet mot de maskinbeviste identitetene og testverdiene i grunnlagsartikkelen del 7.4, del 10 og tillegg B.4 (`02_regnemotor.md`)
4. Brukerflate (`03_app_spesifikasjon.md`)
