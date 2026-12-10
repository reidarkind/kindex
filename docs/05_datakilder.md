# Datakilder

Kartlagt 24. november 2026. «Kontrollert» betyr at kildesiden er åpnet og lest; «ikke kontrollert» betyr at kilden er funnet, men innholdet ikke er bekreftet.

## Oversikt

| Kilde | Gir | År | Nivå | Tilgang | Status |
| --- | --- | --- | --- | --- | --- |
| Enhetsregisteret (Brreg) | Foretak, næringskode, adresse, roller | Løpende | Foretak | Åpent API, NLOD | Kontrollert, brukt i sjømatcaset |
| Regnskapsregisteret, nøkkeltall-API (Brreg) | Nøkkeltall fra årsregnskap | Siste regnskap(er) | Foretak | Åpent, men midlertidig | Kontrollert |
| Regnskapsregisteret, fullt regnskap | Årsregnskap PDF per foretak; XML-abonnement | Historisk | Foretak | PDF gratis enkeltvis; XML mot gebyr | Kontrollert |
| Aksjonærregisteret (Skatteetaten) | Aksjeeiere per selskap 31.12. | 2005–2025 | Aksjonær | CSV på bestilling, inneholder personopplysninger | Kontrollert |
| SSB Statistikkbanken (PxWebApi v2) | Omsetning, struktur, priser per næring | Varierer | Næring | Åpent API | Kontrollert (API finnes) |
| SSB utenrikshandel, bulkfiler | Import/eksport per land og varenummer | 1988–2025 | Vare × land | Åpen CSV | Kontrollert |
| SSB mikrodata til forskere | Regnskap for ikke-finansielle AS | Ikke oppgitt | Foretak (selskapsregnskap, ikke konsern) | Søknad | Kontrollert |
| Fiskeridirektoratet, seddeldata | Fangst, kjøper, fartøy, verdi per transaksjon | 2000– | Transaksjon | Åpen CSV, NLOD | Kontrollert, brukt |
| Nkom ekomstatistikk | Abonnement, dekning per tjeneste | 2025 som fil; eldre i rapporter | Marked/operatør | Åpen XLSX/CSV | Kontrollert |
| Landbruksdirektoratet markedsrapport | Markedsbalanse; Tines andel melk | Årlig | Sektor | Åpen PDF | Kontrollert |
| Animalia, Kjøttets tilstand | Slaktevolum, struktur | Årlig, minst 2012– | Sektor | Åpen PDF | Delvis kontrollert |
| Konkurransetilsynet, meldinger | Partenes egne andelsanslag og markedsavgrensning | 2004– | Sak | Offentlige versjoner | Kontrollert |
| Konkurransetilsynet, Dagligvarerapporten | Kjedeandeler, innkjøpsprisforskjeller | 2020– | Kjede | Åpen PDF | Kontrollert |
| NIQ Dagligvarefasiten | Kjede- og butikktall | 2021– i siste utgave | Kjede, butikk | Åpen PDF via Dagligvarehandelen | Kontrollert |
| Konkurransetilsynet, kildedata-side | 36 lenker til sektordata | – | – | Åpne lenker | Kontrollert |
| Elhub / RME | Strømforbruk, leverandørbytter | – | – | – | Ikke kontrollert |

## Detaljer

### Foretak og eierskap

**Enhetsregisteret.** Åpent API på `https://data.brreg.no/enhetsregisteret/api/enheter/{orgnr}`. Brukt til å slå opp kjøpernavn i sjømatcaset. Brreg tilbyr også API for roller og reelle rettighetshavere ([oversikt](https://www.brreg.no/bruke-data-fra-bronnoysundregistrene/apne-data/)). Konsernstruktur er ikke nevnt som eget datasett.

**Regnskapsregisteret.** Nøkkeltall-API på `https://data.brreg.no/regnskapsregisteret/regnskap`. Data.norge oppgir de tre sist innsendte regnskapene, oppdatert fem dager i uken, uten banker og forsikring. Brreg beskriver API-et som midlertidig: det «kan bli lagt ned uten varsel». GitHub-repoet ble arkivert 18. november 2025, og datasettet er avpublisert fra data.norge.no ([data.norge](https://data.norge.no/en/datasets/7c87f169-2520-4e56-ba2a-b7a3cc7de2e9/regnskapsregisteret); [GitHub](https://github.com/brreg/regnskapsregister-api)). Fullt regnskap kan hentes gratis som PDF per foretak; XML i bulk er et betalt abonnement. **Historiske regnskap i bulk er altså ikke åpne.** Alternativer: betalt abonnement, kommersielle leverandører (Proff Forvalt o.l.), eller SSB-mikrodata.

**Aksjonærregisteret.** Åpent for alle, CSV for alle selskaper eller ett selskap, inntektsår 2005–2025, levert som lenke innen fem virkedager. Felter: orgnr, selskap, aksjeklasse, aksjonær, fødselsår eller orgnr, postnummer, antall aksjer. Inneholder personopplysninger; mottaker blir behandlingsansvarlig etter GDPR ([kilde](https://www.skatteetaten.no/nn/deling/aksjonarregisteret/)). Nyttig for å konsolidere eierskap og finne felles eiere.

### SSB

**Statistikkbanken** har API (PxWebApi v2) ([dokumentasjon](https://www.ssb.no/en/api/pxwebapiv2)). Relevant: strukturstatistikk for varehandel, omsetning i varehandel, priser. Næringsnivå, ikke foretak.

**Utenrikshandel.** Komplett fil tilsvarende tabell 08801: år, import/eksport, varenummer, land, mengde, verdi. 1988–2024 samlet (ca. 5,9 mill. rader) pluss foreløpig 2025, semikolonseparert CSV i ZIP ([kilde](https://www.ssb.no/en/utenriksokonomi/utenrikshandel/artikler/import-og-eksport-alle-land-og-varenummer)). Gir importandel per vare, som er en egen «aktør» i mange kjeder.

**Mikrodata.** SSB låner ut regnskapsdata for ikke-finansielle aksjeselskaper til forskere, på selskapsnivå, ikke konsern, etter søknad ([kilde](https://www.ssb.no/data-til-forskning/utlan-av-data-til-forskere/variabellister/regnskap)). Microdata.no via NTNU er begrenset til forskning, ikke inntektsgivende oppdragsforskning ([kilde](https://i.ntnu.no/wiki/-/wiki/English/microdata.no)). Om et privat, ikke-kommersielt prosjekt som dette kvalifiserer, må avklares.

### Sektordata

**Sjømat (Fiskeridirektoratet).** Transaksjonsdata for all førstehåndsomsetning fra 2000, årsfiler på `https://register.fiskeridir.no/uttrekk/fangstdata_ÅÅÅÅ.csv.zip`. Verdier frigis med 12 måneders forsinkelse. **Kjøper-ID er tom i det åpne uttrekket fra 2022** (om lag 97 % blanke i 2022–24, observert i august 2026). Detaljer og fallgruver: `../data/sjomat/Sjomat_K-analyse.md`.

**Telekom (Nkom).** Nedlastbare filer for helår 2025 per tjeneste (mobil, fast bredbånd, TV m.m.) i XLSX og CSV ([kilde](https://nkom.no/statistikk/nedlasting-av-datasett)). Eldre år finnes i PDF-rapporter. Konkurransetilsynet lenker også til tilsvarende statistikk for Sverige, Danmark, Finland og Island.

**Kjøtt.** Ruralis (Pettersen og Mittenzwei, 2025): Nortura har om lag 65 % av slaktingen og 45 % av foredlingen; Nordfjordkjøtt er knyttet til Rema, Fatland til Coop, Nortura nærmest NorgesGruppen; kanskje så lite som 10 % av skåret vare omsettes på tvers av søylene ([kilde](https://ruralis.no/wp-content/uploads/2025/07/arbeidsnotat-1-kjottsektor-i-endring-1.pdf)). Animalia, Kjøttets tilstand, har nasjonale slaktevolum og et kapittel om slakteriene ([oversikt over utgavene](https://animalia.no/statistikk/kjottets-tilstand)); andeler per slakteri ikke kontrollert.

**Melk.** Tine sto for 75,3 % av anvendt melk i 2025 (Landbruksdirektoratet, Markedsrapport 2025, [kilde](https://www.landbruksdirektoratet.no/nb/nyhetsrom/rapporter/markedsrapport-2025)). Andeler for Q-meieriene, Synnøve m.fl. er ikke oppgitt der.

**Dagligvare.** Konkurransetilsynets Dagligvarerapport 2025 (april 2026): markedet 239 mrd. kr i 2025, kjedeandeler 2020–2025 i figur, svært stabile, lavprisandel over 70 % ([kilde](https://konkurransetilsynet.no/wp-content/uploads/2026/04/Dagligvarerapport-2025.pdf)). NIQ Dagligvarefasiten 2026: kjede- og butikktall 2021–2025, totalmarked om lag 280 mrd. kr med bredere definisjon ([kilde](https://www.dagligvarehandelen.no/files/2026/06/02/Dagligvarefasiten_2026.pdf)). Lengre tidsserier finnes i eldre utgaver og i NorgesGruppens årlige «Dagligvare- og matmarkedet» (ikke kontrollert).

**Drivstoff.** Konkurransetilsynets rapporter fra 2008 og 2014 og vedtak om YX (V2020-27, fornyet V2025-14). Pumpepriser og marginer: ikke kontrollert.

**Energi.** Konkurransetilsynets kildedata-side lenker til NVE, Nord Pool og Strompris.no. Elhub og RME har data om sluttbrukermarkedet; innhold ikke kontrollert.

**Konkurransetilsynets kildedata-side** samler 36 lenker til sektordata (bank, medier, kraft, drosje, telekom, luftfart, dagligvare). Kontaktperson for dataressurser er oppgitt på siden ([kilde](https://konkurransetilsynet.no/forskning/kjeldedata/)).

## Hva dette betyr for appen

- **Andeler per ledd** kan bygges fra fusjonsmeldinger, sektorrapporter og regnskapstall, men næringskode er ikke relevant marked.
- **Koblinger mellom ledd** er sjelden åpne. Unntak: sjømat (transaksjoner) og kjøtt (eierbindinger beskrevet i litteraturen). Ellers må appen bruke intervaller.
- **Historikk i bulk** krever enten betalte regnskapsdata eller SSB-mikrodata.
- **Eierskap** kan konsolideres med Aksjonærregisteret, men det krever personvernvurdering.

## Tillegg 9. desember 2026: brukt i katalogbyggingen

Kontrollert og brukt av `data/bygg/bygg.py` (katalogen i `web/public/katalog/`):

- **Fiskeridirektoratet, årsfiler 2002–2021.** Lastes ned av skriptet til `data/raw/fiskeridir/` (om lag 50 MB zip per år, 1 GB utpakket; leses direkte fra zip). Kjøper-ID mangler for 38 % av torskevolumet i 2002 og 5–6 % i 2003–2006, under 1 % fra 2008, og 4 % i 2021. Fylkene skiftet inndeling i 2020; skriptet harmoniserer til 2020-regionene.
- **Enhetsregisteret.** Navn og historiske navn for om lag 1 500 kjøper-orgnr, mellomlagret i `data/raw/brreg_navn.json`. Slettede enheter svarer med 410 og har fortsatt navn. **CORS:** `GET` mot `/enhetsregisteret/api/enheter/{orgnr}`, `/enheter?navn=…`, `/enheter/{orgnr}/roller` og `/underenheter?overordnetEnhet=…` svarer med `access-control-allow-origin: *` når forespørselen har et `Origin`-hode. Preflight (`OPTIONS`) svarer 200 med `access-control-allow-origin` lik opprinnelsen og `access-control-allow-methods: GET`. `HEAD` med `Origin` gir 403 (bare `GET` er tillatt). En statisk side kan altså kalle API-ene direkte med `fetch`.
- **NIQ/Nielsen Dagligvarefasiten 2015–2022** (`https://www.dagligvarehandelen.no/files/2024/12/17/Dagligvarefasiten%20ÅÅÅÅ.pdf`): kjedeandeler 2014–2021 og omsetning. Utgavene 2023, 2025 og 2026 har ikke kjedeandeler; 2024-utgaven gir 404. Konkurransetilsynets Dagligvarerapport 2025 (figur 10) gir andeler 2022–2025, både egne tall og NIQ for 2022–2023 (avvik høyst 0,2 prosentpoeng).
- **Nkom, Ekomstat_Mobiltjenester.csv** (datasett helår 2025): abonnement og inntekter per tilbyder, privat/bedrift, 2015–2025, hel- og halvår. Har ikke vertsnett, og historikken er ført under dagens tilbydernavn (Talkmore i Telenor, Phonero/OneCall i Telia; Ice heter «lyse tele» fra 2020). Nettandeler (abonnement) 2014–2023H1 og nettilknytning for tjenesteleverandører står i Nkoms markedsanalyser for marked 15 (2016, 2020, 2024).
- **Animalia, Kjøttets tilstand 2026**: Norturas andel av avregnet slaktevolum per dyreslag 2021–2025 (tabell 5.3.2) og antall dyr per slakteri 2025 (tabell 5.4.1). Lenkene under `animalia.no/globalassets/` virker ikke lenger; se `https://animalia.no/statistikk/kjottets-tilstand`.
- **SSB tabell 12910**: omsetning i kjøttindustrien (SN 10.1) 69,5 mrd. kr og 348 foretak i 2024.
- **Menon 67/2022 og Menon for Virke (2018)**: Nordfjord Kjøtt leverer bare til Rema 1000 (eksklusiv avtale, ikke eierskap); Fatland lager egne merkevarer for både Coop og NorgesGruppen; Nortura leverer eksklusivt til NorgesGruppen gjennom Norfersk; Coop Norge leverer bare til egne butikker.

Nye tall står i `../data/andelsanslag.csv` (206 rader).

## Tillegg 10. desember 2026: apotek, bank og bok

Kontrollert og brukt av `data/bygg/apotek.py`, `bank.py` og `bok.py`. Filene lastes ned til `data/raw/apotek/`, `data/raw/bank/` og `data/raw/bok/` (git-ignorert). Ingen av kildene under oppgir en åpen lisens (NLOD, CC BY e.l.) på siden eller i dokumentet; der det står noe, er det sagt. Tallene er gjengitt som fakta med kildehenvisning.

| Kilde | Gir | År | Lisens | Brukt i |
| --- | --- | --- | --- | --- |
| [DMP, Landets apotek (xlsx)](https://www.dmp.no/globalassets/documents/tilvirkning-import-og-salg/apotekdrift/apotektillatelser/landets-apotek-1.xlsx) | 1 075 apotek med eier og org.nr., oppdatert 9.12.2026 | 2026 | Ikke oppgitt | apotek 2026 |
| [DMP, Evaluering av apotekavansen 2024](https://www.dmp.no/contentassets/1258bc813b784fd3b952c74964e33754/evaluering-av-apotekavansen-2024.pdf) | Tabell 1: apotek per kjede 2020–2024 (2024 per juli); figur 1: grossistenes AIP-andeler 2020–2023; avsnitt 2.1.1: grossistene leverer «i all hovedsak» til egen kjede | 2020–2024 | Ikke oppgitt | apotek |
| [DMP, Apotekstatistikk 2024](https://www.dmp.no/contentassets/d2d3c9392a5e469db5386b01ac666640/apotekstatistikk-2024.pdf) | Tabell 9: omsetning per grossistselskap 2022–2024 (avvikende regnskapsår). Har ikke omsetning per apotekkjede | 2022–2024 | Ikke oppgitt | apotek 2024, 2026 |
| [Konkurransetilsynet, A2025-2 Norgesgruppen/McKesson](https://konkurransetilsynet.no/wp-content/uploads/2025/12/2025_0484_87_A2025-2-Norgesgruppen-McKesson.pdf) | Henleggelse 15.12.2025 (dokument 17.12.2025) | 2025 | Ikke oppgitt (offentlig dokument) | apotek, hendelse |
| [Norges Bank, bankstatistikk](https://www.norges-bank.no/tema/statistikk/bankstatistikk/) (xlsx 2022, 2023, 2024, 2025) | Tabell 6: andeler av brutto utlån og innskudd, person- og næringsmarkedet, per gruppe (DNB, Nordea, filialer, SpareBank 1-alliansen, Eika, øvrige); tabell 5: antall institusjoner | 2022–2025 | Ikke oppgitt på statistikksiden (bunnteksten lenker til en side om opphavsrett, ikke kontrollert) | bank |
| [Finanstilsynet, Konkurransen i det norske bankmarkedet (2. februar 2024)](https://www.finanstilsynet.no/494e0e/contentassets/57018beddcf64384ba0df63e5e00f992/finanstilsynets-rapport-om-konkurransen-i-det-norske-bankmarkedet.pdf) | HHI for boliglån og innskudd 1990–2023 (figur 5, bare grafikk), 3/5 største bankers andel | 1990–2023 | Ikke oppgitt | bank, kontroll |
| [Forleggerforeningen, Bokmarkedet 2025](https://forleggerforeningen.no/wp-content/uploads/2026/06/Bransjestatistikk_2025_web_v3.pdf) | Forlagsomsetning per medlemsforlag 2023–2025 (s. 63), eierskap per 31.12.2025 (s. 64), medlemmenes andel av totalmarkedet (s. 7) | 2021–2025 | «© Den norske Forleggerforening», ingen åpen lisens | bok |
| [Konkurransetilsynet, sak 2021/0103 Gyldendal/Forlagssentralen](https://konkurransetilsynet.no/wp-content/uploads/2021/02/2021_0103-1-OFF-Gyldendal-Norsk-Forlag-AS-Forlagssentralen-ANS.pdf) | FS og SD «omtrent like store»; andelene sladdet. Ark eid av Gyldendal ASA (151 butikker i 2019) | 2019–2021 | Ikke oppgitt | bok |
| [Konkurransetilsynet, sak 2024/0375 Norli/Platekompaniet](https://konkurransetilsynet.no/wp-content/uploads/2024/07/2024_0375-1-OFF-Norli-AS-Platekompaniet-Holding-AS.pdf) | Norli: 202 butikker, 51 % Aschehoug / 49 % NorgesGruppen, felles kontroll. Markedsandelene (s. 12, skannet side) er sladdet | 2024 | Ikke oppgitt | bok |
| [Bokhandlerforeningen, Årsmelding 2025](https://bokhandlerforeningen.no/wp-content/uploads/Bokhandlerforeningens-arsmelding-2025.pdf) | Antall butikker per kjede 2021–2025 (Norli, Ark, Akademika, Fri Bokhandel, kjedefrie) | 2021–2025 | Ikke oppgitt | bok |
| [NTB Kommunikasjon, «Amediastiftelsen kjøper Aschehoug»](https://kommunikasjon.ntb.no/pressemelding/19049712/amediastiftelsen-kjoper-aschehoug?lang=no) | Kunngjort 3.9.2026, overtakelse ventet rundt årsskiftet | 2026 | Pressemelding | bok, hendelse |

Merknader:

- **DMP-lista** har en kolonne med navnet på apotekeren (en person). Byggeskriptet fjerner kolonnen straks fila er lest, og navnene skrives ikke noe sted.
- **Grossistandelene** i DMPs figur 1 står som dataetiketter i hele prosent; de er merket som anslått (±0,5 prosentpoeng). Tabell 9 i Apotekstatistikk gjelder hele selskapene med avvikende regnskapsår, og for 2023 gir den andre andeler enn figur 1 (Apotek 1 Gruppen 41,5 mot 40 %, Alliance 31,8 mot 36 %).
- **Norges Banks tabell 6** har to desimaler for 2022–2024 og hele prosent for 2025. Filene for 2021 og tidligere ligger ikke ute (prøvd 10.12.2026). Gruppene er samlegrupper; bare DNB og Nordea er konsern.
- **Forleggerforeningens PDF** svarte 403 på direkte nedlasting med `curl` og ble hentet med et nettleserbasert verktøy. `bok.py` laster derfor ikke ned noe; tallene er skrevet av fra PDF-ene og står i skriptet med side. Bransjestatistikken dekker bare medlemsforlag (85,6 % av totalmarkedet i 2025).
- **Amedia/Aschehoug:** kjøpet ble kunngjort i september 2026, ikke i desember 2025.
