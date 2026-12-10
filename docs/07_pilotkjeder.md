# Forslag til pilotkjeder

Kriterier: åpne data for andeler, helst også koblinger mellom ledd; en kjent hendelse å teste mot; politisk eller faglig interesse.

| Kjede | Ledd | Koblinger | Hendelse å teste | Datagrunnlag | Vurdering |
| --- | --- | --- | --- | --- | --- |
| **Torsk** | Fartøy → mottak/kjøper → (eksport) | Observert per transaksjon | Lerøy/Havfisk 2016 | Fiskeridirektoratet 2000–2021, SSB eksport | Best. Allerede i gang (`../data/sjomat/`) |
| **Kjøtt** | Bonde → slakteri → foredling → dagligvarekjede | Eierbindinger kjent: Nordfjordkjøtt–Rema, Fatland–Coop, Nortura nærmest NorgesGruppen | Søylestrukturen; markedsregulatorrollen | Ruralis 2025, Animalia, Landbruksdirektoratet | Svært god for vertikale bindinger og eksklusivitet begge veier |
| **Dagligvare** | Leverandør → grossist → kjede | Silostruktur: hver kjede eier sin grossist | Coop/ICA 2015, ICA/NorgesGruppen 2013 | Vedtak, Dagligvarerapporten, NIQ | God; ferdig modellert, kronetall regnet med fusjonssimulering |
| **Mobil** | Nett → tjenesteleverandør → kunde | Grossistavtaler (delvis kjent) | TeliaSonera/Chess 2005, Telia/Tele2 2015, ev. ny Telenor-sak | Nkom, ex post-studier | God for horisontalt; nordisk sammenligning mulig |

Alternativ: **byggevarer** (produsent → grossist/kjede → proff/forbruker). Mange fusjonsmeldinger med andelsanslag (Byggmakker, Optimera, Byggmax), men koblinger og produsentandeler er lite kartlagt.

## Status 24. november 2026

- **Torsk:** transaksjonsdata 2002–2021 i `../data/sjomat/`; nøkkeltall fra Lerøy/Havfisk-meldingen i `../data/andelsanslag.csv`.
- **Dagligvare:** kjedeandeler 2004, 2009–2013 og 2024 i `../data/andelsanslag.csv`; Coop/ICA-caset rettet (`caser/Coop-ICA_K-analyse.md`).
- **Kjøtt:** HHI-nivåer fra 2013 og grove andeler fra Ruralis; bedriftsandeler mangler.
- **Mobil:** andeler H1 2021 per segment; tidsserie mangler.

## Status 10. desember 2026: katalogen er bygget

`data/bygg/bygg.py` skriver `web/public/katalog/`. Antakelsene og kildene står i hver kjedefil, og metoden for anslagene i `05_datakilder.md`. Alle 81 kjede-år gir status ok i regnemotoren.

| Kjede | År | Ledd | Svakheter |
| --- | --- | --- | --- |
| Torsk | 2002–2025 | Fartøy → kjøper → eksportør, med strømmer fartøy → kjøper | Kjøper-ID mangler etter 2021, så kjøperleddet 2022–2025 er fordelt etter miksen 2019–2021. Eksportleddet er anslått (integrerte kjøpere og driftsinntekter) |
| Dagligvare | 2004–2025 | Leverandør → grossist → kjede | Leverandørleddet er anslått fra årsrapporter. Grossistleddet er avledet fra siloene |
| Kjøtt | 2015–2025 | Bonde → slakteri og import → foredling → kjede | Foredlingsleddet er anslag fra ett år |
| Mobil | 2015–2025 | Nett → tjenesteleverandør → kunde, med vertsnett per år | Vertsnett ukjent for to små tjenesteleverandører |
| Apotek | 2020–2026 | Grossist → apotekkjede | |
| Bank | 2022–2025 | Allianse/kredittforetak → bankkonsern → kundemarked | |
| Bøker | 2023–2025 | Forlag → distributør → bokhandelkjede | |

Funn underveis: Rema 1000 eier ikke Nordfjord Kjøtt, men har en eksklusiv leveringsavtale (Menon 2022). Fatland er knyttet til Coop, men lager også egne merkevarer for NorgesGruppen.

## Anbefalt rekkefølge (november 2026, gjennomført)

1. **Torsk:** eneste kjede med observerte strømmer. Tester friksjonsnivået og identifikasjonen.
2. **Dagligvare:** tester strukturnivået mot en kjent sak, og retter de gamle kronetallene.
3. **Kjøtt:** tester eksklusivitet begge veier og lukkingspotensial med reelle eierbindinger.
4. **Mobil:** tester horisontale fusjoner mot ex post-studier.

For hver kjede: dokumenter kilde, dekningsgrad og antakelser per tall, slik at appen kan vise intervaller.
