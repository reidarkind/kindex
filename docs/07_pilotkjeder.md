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

## Status 9. desember 2026: katalogen er bygget

`data/bygg/bygg.py` skriver `web/public/katalog/` (kjør med `uv run --with pandas --with numpy python data/bygg/bygg.py`). Antakelsene står i hver kjedefil.

| Kjede | År | Ledd (aktører) | Mangler |
| --- | --- | --- | --- |
| Torsk | 2002–2021 | Fartøy (111–151) → kjøper (190–191), med strømmer per lenke | Eksportledd (krever tolldata); rederi/konsern på fartøyleddet; Havfisk er bare de tre GADUS-trålerne; kjøper-ID mangler etter 2021 |
| Dagligvare | 2004, 2009–2025 | Grossist (3–4, avledet fra siloene) → kjede (4–5) | Leverandørleddet; målte grossistandeler; 2005–2008 |
| Kjøtt | 2025 | Bonde (atomistisk) → slakteri (3, dekning 0,86) → foredling (4, dekning 0,74) → kjede (4) | Andeler for de fleste private slakterier og foredlere; foredling har blandet målegrunnlag og delvis anslåtte andeler; tidsserie |
| Mobil | 2015–2025 | Nett (2–3) → tjenesteleverandør (13–17) → kunde (privat/bedrift) | Vertsnett per år for tjenesteleverandørene; nettandeler 2023–2025 er beregnet |

Funn underveis: Rema 1000 eier ikke Nordfjord Kjøtt, men har en eksklusiv leveringsavtale (Menon 2022). Fatland er knyttet til Coop, men lager også egne merkevarer for NorgesGruppen.

## Anbefalt rekkefølge

1. **Torsk:** eneste kjede med observerte strømmer. Tester friksjonsnivået og identifikasjonen.
2. **Dagligvare:** tester strukturnivået mot en kjent sak, og retter de gamle kronetallene.
3. **Kjøtt:** tester eksklusivitet begge veier og lukkingspotensial med reelle eierbindinger.
4. **Mobil:** tester horisontale fusjoner mot ex post-studier.

For hver kjede: dokumenter kilde, dekningsgrad og antakelser per tall, slik at appen kan vise intervaller.
