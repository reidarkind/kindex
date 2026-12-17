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

## Tillegg 10. desember 2026: issue #7–#10 (torsk, dagligvare, kjøtt, mobil)

Kontrollert og brukt av `data/bygg/torsk.py`, `torsk_aggreger.py`, `dagligvare.py`, `kjott.py` og `mobil.py`. Nedlastede filer ligger i `data/raw/fiskeridir/`, `data/raw/fiskeridir_kjoper/`, `data/raw/dagligvare_kilder/`, `data/raw/kjott_kilder/` og `data/raw/mobil_kilder/` (git-ignorert). Kjøttallene er skrevet av fra PDF-ene til `../data/kjott_tidsserie.csv` med dokument, tabell og side per tall.

| Kilde | Gir | År | Lisens | Brukt i |
| --- | --- | --- | --- | --- |
| [Fiskeridirektoratet, fangstdata (seddel) koblet med fartøydata](https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/apne-data-fangstdata-seddel-koblet-med-fartoydata), årsfiler 2022–2025 | Sluttsedler med mottaksstasjon; Mottaker ID tom | 2022–2025 | NLOD | torsk |
| [Fiskeridirektoratet, kjøperregisteret (åpent API)](https://api.fiskeridir.no/buyer-api/swagger-ui/index.html), `/buyer-api/v1/locations` | 2 859 aktive kjøpssteder med Mattilsynets godkjenningsnummer, kjøpsstedtype og hovedenhetens orgnr (uttrekk 10.12.2026) | 2026 | NLOD (FDIR-lisens for databruk) | torsk 2022–2025 |
| SSB utenrikshandel (tabell 08801 og bulkfila) | Eksport per varenummer og land, ikke per eksportør | 1988– | CC BY 4.0 (ikke kontrollert nå) | torsk: eksportleddet ikke mulig |
| [Nielsen, pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009»](https://www.norgesgruppen.no/globalassets/nyhetsarkiv/dagligvarerapporten_132520a.pdf) (19.3.2009) | Paraplykjedenes andeler 2005–2008 og totalomsetning 2002–2008 (s. 2–3); Bunnpris 2007–2008 | 2005–2008 | Ikke oppgitt; Nielsen ber om kildeangivelse | dagligvare |
| [NOU 2011:4 Mat, makt og avmakt](https://regjeringen.no/contentassets/a46b6fc6d9e44882a47be0621ed899a4/pdfs/nou201120110004000dddpdfs.pdf), figur 3.6, og [særskilt vedlegg](https://www.regjeringen.no/contentassets/a46b6fc6d9e44882a47be0621ed899a4/serskilt-vedl-nou-4.pdf), vedlegg 12 | Kjedeandeler 1994–2010 (bare grafikk); leverandørandeler per varegruppe 2008–2010 (omtrentlige, «ca.») med CR3/HHI | 2008–2010 | Ikke oppgitt | dagligvare: kontroll; leverandørleddet ikke mulig |
| [Animalia, Kjøttets tilstand](https://animalia.no/statistikk/kjottets-tilstand), utgavene 2016–2026 | Norturas andel av avregnet slakt (tabell 5.1.2/5.4.2/5.3.2); antall dyr per slakteri og dyreslag | 2015–2025 | Ikke oppgitt | kjøtt |
| [Landbruksdirektoratet, Markedsrapport](https://www.landbruksdirektoratet.no/nb/nyhetsrom/rapporter) 2018, 2019, 2020, 2022, 2023, 2024, 2025 | Produksjon, import, eksport og totalt tilført for storfe-, svine- og sau/lammekjøtt | 2015–2025 | Ikke oppgitt | kjøtt |
| SSB tabell 08801 (varenummer 0201–0204) | Import i produktvekt | 2012–2025 | CC BY 4.0 (ikke kontrollert nå) | kjøtt: kontroll |
| Konkurransetilsynet, V2014-13 Nortura/Prima | Nortura overtok 100 % av Prima Slakt (avsn. 5) | 2014 | Ikke oppgitt | kjøtt |
| Nkom, M15-analyser 2016, 2020 og 2024, og «Bærekraftig konkurranse i det norske mobilmarkedet» (29.6.2023) | Vertsnett per tjenesteleverandør, nettbytter, nettandeler | 2015–2024 | Ikke oppgitt | mobil |
| [Ice/Lyse, «Ice bytter leverandør av nasjonal gjesting»](https://kommunikasjon.ntb.no/pressemelding/18260628/ice-bytter-leverandor-av-nasjonal-gjesting) (1.10.2024) | Nasjonal gjesting i Telenor-nettet fra 1.1.2025 | 2025 | Pressemelding | mobil |
| Tek.no (Chili 1.3.2017, Vipps 20.10.2020) | Nettbytte og vertsnett | 2017, 2020 | Ikke oppgitt | mobil |

### #7 Torsk etter 2021 og eksportledd

- **Kjøper-ID.** Fiskeridirektoratet har ikke et nyere åpent uttrekk med kjøper: årsfilene 2022–2025 (lastet ned 10.12.2026) har Mottaker ID tom for 98,5 % av torskevolumet i 2022 og 100 % i 2024 og 2025. **Mottaksstasjon** er derimot fylt ut (99,4–99,9 % av volumet) og er Mattilsynets godkjenningsnummer for anlegget.
- **Avledning.** Kjøperregisteret gir godkjenningsnummer → hovedenhetens orgnr. Fryselagre og terminaler (kjøpsstedtype `FROZEN_STORAGE_FACILITY_T` eller stasjonsnummer 9000–9999) tar imot frosne landinger for mange kjøpere (42 % av volumet i 2021). De var uobservert rest; nå er volumet anslått fordelt (se tillegget under). Stasjoner som ikke står i registeret, får kjøperen de hadde i 2019–2021 når én kjøper hadde minst 90 % der. Kontroll på 2021 med historikk fra 2018–2020: riktig kjøper for 96,5 % av det avledede volumet, som er 44 % av alt volum. Dekningsgraden på kjøperleddet blir 45–49 % i 2022–2025 (96 % i 2021).
- **Brudd i serien.** Bygget på samme måte gir 2021 K = 8,175 mot 7,992 med observert kjøper. Kjøperleddet 2022–2025 er derfor ikke direkte sammenlignbart med 2002–2021. Registeret viser eierskap i desember 2026; eierskifter i 2022–2025 er ikke fanget.
- **Eksportleddet kan ikke observeres med åpne data** (løst med anslag, se tillegget under om anslag for #7 og #8). SSBs utenrikshandel har varenummer og land, ikke eksportør. Eksport per foretak finnes bare i tolldeklarasjonene (Tolletaten/SSB, søknadspliktige mikrodata). Sjømatrådets åpne månedsstatistikk og analyser gir marked og produktform, ikke eksportør. Meldingen Lerøy/Havfisk 2016 har ingen eksportørandeler. Ingen åpen kilde med eksportørandeler for torsk ble funnet.

### #8 Dagligvare: leverandørledd og 2005–2008

- **2005–2008 er lagt til** fra Nielsens pressenotat om Dagligvarerapporten 2009. NorgesGruppen omfatter Bunnpris og andre assosierte kjeder i paraplytallene; Bunnpris er trukket ut for 2007 (3,3 %) og 2008 (3,6 %), der Nielsen oppgir den. For 2005–2006 ligger Bunnpris i NorgesGruppen (som i 2004). Serien stemmer med NOU 2011:4 figur 3.6 innen 0,2 prosentpoeng og med 2004-tallene i Coop/ICA-meldingen innen 0,1.
- **Leverandørleddet kan ikke observeres** (løst med anslag, se tillegget under om anslag for #7 og #8). Ingen åpen kilde gir leverandørandeler samlet. NOU 2011:4, særskilt vedlegg 12, har omtrentlige andeler per varegruppe for 2008–2010 (melk: Tine ca. 85 %; pølser: Nortura over 70 %; sjokolade: Freia drøyt 50 %; øl: Ringnes over 50 %). Konkurransetilsynets dagligvarerapporter 2022–2025 har bare enkelttall (Tine over 70 % av melk i 2022). SØA for Virke (2026) viser leverandørandeler per kategori uten navn og tall. Kontrollert uten treff: Konkurransetilsynets rapport om innkjøpsbetingelser (2019), Menon 67/2022. Ikke kontrollert: Menon for Virke (2018) om leverandørsiden, NorgesGruppens «Dagligvaremarkedet».
- **Grossistleddet** er fortsatt avledet fra silostrukturen (uendret).

### #9 Kjøtt som tidsserie, med import og flere private aktører

- **2015–2025** (før: bare 2025). 2012–2014 er utelatt: dyretall for sau mangler, og Ldirs handelstabeller for de årene er ikke funnet (markedsrapportene før 2018 og 2021-utgaven er ikke lastet ned).
- **Slakterileddet** har nå Nortura (offisiell andel), Fatland, Furuseth, Prima, Midt-Norge Slakteri, Kvål/Eidsmo Dullum, Horns, Nordfjord Kjøtt (til 2024) og import. De private er anslått fra antall dyr per dyreslag vektet med norsk produksjon; metoden treffer Norturas offisielle andel innen 0–1,4 prosentpoeng i 2015–2025.
- **Prima** er egen aktør: Nortura eier Prima Slakt (V2014-13), men Prima leieslakter og Norturas offisielle andel er uten Prima.
- **Import** er Ldirs tall for tolltariffens kapittel 2 i produktvekt (SSB som underliggende kilde), delt på totalt tilført. Importandelen (alle tre dyreslag) går fra 10,1 % (2015) og 13,1 % (2021) til 4,2 % (2024) og 7,3 % (2025). Ldirs 2015-tall for norsk produksjon av svinekjøtt (122 665 t) ser ut som 2008-tallet og er erstattet med Animalias 135 355 t.
- **Foredlingsleddet** har fortsatt bare ett observert Nortura-tall (ca. 45 %, om lag 2024) og Nordfjords omsetningsandel (2024); begge er brukt for alle år og merket som anslått.

### #10 Vertsnett per tjenesteleverandør (mobil)

- Vertsnett er kartlagt for alle tilbydere i Nkom-fila unntatt Bitpro og BT Solutions (ukjent). Kilde per tilbyder og år står i `VERTSNETT` i `mobil.py`. Bytter: Chili Telenor → Telia (2017), Phonero Telenor → Telia (første halvår 2018, M15-analysen 2020 avsn. 505), Fjordkraft Telenor → Telia (2023), Lycamobile Telia → Telenor (2024), og Ice' nasjonale gjesting Telia → Telenor (fra 1.1.2025).
- Vertsnettet gir strømmer nett → tjenesteleverandør (abonnement) fra 2017, og Nkom-fila gir strømmer tjenesteleverandør → kundesegment for alle år. 2015–2016 har ikke strømmer nett → tjenesteleverandør, fordi Phonero-kundene på Telenor-nettet ligger i Telia-tallene.
- Nettandeler for helår 2023–2025 er ikke publisert av Nkom (siste er første halvår 2023: Telenor 47,7 %, Telia 38,7 %, Ice 13,6 %); de er fortsatt regnet fra tilbydernes abonnement og vertsnettet.

## Tillegg 10. desember 2026: anslag for issue #7 og #8 (eksportledd, kjøpere fra 2022, leverandørledd)

Eieren besluttet at #7 og #8 skal løses med merkede anslag, fordi de virkelige dataene ikke kan skaffes (tolldeklarasjoner per eksportør, NielsenIQs leverandørandeler, kjøper-ID i seddeldataene fra 2022). Alt som er anslått, har `anslatt: true` på aktøren, en kilde med metode og inndata, og en antakelse i kjedefila som begynner med «ANSLAG». Intervallene kommer fra motorens rest med tak N (sats 14–15). Følsomheten er regnet med skript i scratch (`t7/folsomhet.py`, `t8/folsomhet.py`), ikke i repoet.

### #7 Torsk: kjøpere 2022–2025 (fryselagrene)

- **Metode.** Volum på stasjoner uten avledet kjøper (fryselagre, terminaler, flerkjøperstasjoner og stasjoner som ikke finnes i kjøperregisteret) fordeles på kjøpere etter kjøperfordelingen i 2019–2021, ført videre uendret. Nøkkel i fallende presisjon: fartøy × stasjon, fartøy, stasjon, nasjonalitet × lengdegruppe × redskap (`torsk_aggreger.fordel()`). Det fordelte volumet gir ingen strømmer. Kjøpere med fordelt volum er merket anslått, med fordelt andel i kilden.
- **Omfang.** Fordelt andel av volumet: 51 % (2022) til 53 % (2025). Avledet fra stasjonen: 47–48 %. Resten (uten treff) er under 0,1 %. Kjøpere merket anslått har 74–77 % av volumet.
- **Kontroll utenfor utvalget (2021, historikk 2018–2020, mot observert kjøper).** Riktig kjøper på radnivå for bare 32 % av det fordelte volumet, men kjøperfordelingen treffer 74 % (Σ min). Kjøperleddets H blir 3,977 mot observert 4,013 (HHI 0,035 mot 0,042), og K for fartøy → kjøper 7,956 mot 7,992. Med fryselagrene som uobservert rest (metoden før) ble K 8,175. Anslaget er altså brukbart for nivået, ikke for enkeltkjøpere. Vekting av nyere år (3-2-1) forbedret treffet med bare 1 prosentpoeng og er ikke brukt.
- **Intervall uten anslaget.** Kjedefila oppgir per år intervallet når det fordelte volumet regnes som rest: for 2025 H ∈ [2,374; 5,944] (sats 15, N = 904 hovedenheter i kjøperregisteret), eller [2,192; 5,944] hvis resten kan gå til kjente kjøpere; anslaget gir 3,975. HHI ∈ [0,011; 0,344], anslaget 0,034.
- **Brudd i serien.** 2002–2021 har observert kjøper; 2022–2025 er halvt avledet og halvt anslått. Kontrollen tyder på at anslaget gir litt for lav H (−0,04 i 2021) og for lav HHI.

### #7 Torsk: eksportleddet

- **Metode.** Nytt ledd «Eksportør» etter kjøperleddet (kjeden heter nå «Torsk: fartøy → kjøper → eksportør»). (1) Integrerte kjøpere eksporterer eget volum; andelen er lik andelen på kjøperleddet. Integrert er Lerøy (og Norway Seafoods før 2016) og Nergård, dokumentert med årsrapportene (Lerøy 2024 note G2.1; Nergård 2025 note 2), og kjøpere med næringskode 46.322 Engroshandel med fisk (hoved- eller bikode) i Enhetsregisteret. (2) Rene eksportører uten eget mottak får for 2023–2025 en andel fra regnskapet: driftsinntekter × torskeandel / SSBs eksportverdi for torsk, med torskeandel 0,4 (spenn 0,2–0,6), fordi omsetningen ikke er delt på art: Nor Seafoods, Norwegian Seafood Company, Nordic Group og Coast Tromsø. Er foretaket også kjøper, brukes det største av de to anslagene, og tillegget tas fra resten. (3) Resten er uobservert, med restantakelse som_observert og tak N = antall godkjente sjømateksportører.
- **Tilgang.** Integrert kjøper → seg selv på eksportleddet: eierbinding, markert (verdi 1). Øvrige lenker åpne. Ingen strømmer.
- **Dekning.** 6 % (2002), 28 % (2010), 43 % (2021), 64 % (2025). Den lave dekningen tidlig skyldes delvis at næringskoden er dagens: slettede foretak mangler ofte kode. Før om lag 2010 er leddet i praksis bare rest.
- **Svakheter.** All landet torsk antas eksportert, og volum- og verdiandeler blandes. Vesterålen Shipping AS (inntil 17 % av førstehåndskjøpet av torsk, næringskode 52.100 Lagring) er et kjølelager eid av Eimskip, ikke en kjøper. Det regnes som uobservert kjøper i alle sjømatkjedene, uten strømmer, slik at bindingene ikke blir overdrevet. Konsern ut over Lerøy og Nergård er ikke konsolidert (Lofoten Viking 52,3 % Nergård; Insula med Båtsfjordbruket og Nordic Group; North Coast med Coast, Br. Karlsen og Gunnar Klo). Lerøys hvitfiskomsetning (4,5 mrd. kr i 2024) tilsier en høyere eksportandel enn andelen av førstehåndskjøpet (5 %), men hvitfisk er ikke bare torsk.
- **Friksjonsnivået.** Motoren regner K på friksjonsnivå bare når alle leddpar har strømmer. Eksportleddet har ingen, så K_friksjon for hele kjeden faller bort; friksjonen for fartøy → kjøper vises fortsatt per leddpar.
- **Saken Lerøy/Havfisk 2016** leser `katalog/torsk/2015.json` og får nå tre ledd. Beslutningen er uendret («ingen grunn til inngrep»), og `data/saker/kontroller.ts` passerer for alle 27 saker. Sakens kjedenavn sier fortsatt «fartøy → kjøper».

| Kilde | Gir | År | Lisens | Brukt i |
| --- | --- | --- | --- | --- |
| [SSB tabell 08801](https://www.ssb.no/statbank/table/08801) (PxWebApi v2) | Eksportverdi for torsk, 47 varenumre for Gadus morhua, alle land | 2002–2025 | NLOD / CC BY 4.0 | torsk: markedsstørrelse og nevner for rene eksportører |
| [Sjømatrådet, månedsstatistikk desember 2024](https://seafood.no/globalassets/markedsinnsikt/apne-rapporter/manedsstatistikk/2024/manedsstatistikk-desember-20242.pdf), s. 16 | Kontroll: torsk 11 677 mill. kr (2024), 12 214 (2023); avvik mot SSB-summen 0,2–0,3 mrd. kr (saltet filet, annen torsk) | 2023–2024 | Ikke oppgitt | kontroll |
| [Sjømatrådet, årsberetning 2023](https://seafood.no/globalassets/om-norges-sjomatrad/arsmeldinger-og-generalforsamlinger/norges-sjomatrad-arsberetning-og-regnskap-2023.pdf), note 1 | 504 godkjente eksportører 31.12.2023 | 2023 | Ikke oppgitt | tak N 2020–2025 |
| [NFD, høringsnotat markedsavgiften (6.10.2016)](https://www.regjeringen.no/contentassets/9a8956192b3a4ef0aeb5d807f70d82db/horingsnotat-forsalg-om-endringer-i-markedsavgiften.pdf), avsn. 1.2 | 453 registrerte eksportører 8.6.2016 | 2016 | Offentlig dokument | tak N 2016–2019 |
| [NFD, høringsnotat om Sjømatrådet (2015)](https://www.regjeringen.no/contentassets/beaae00e345a426ca500597cd4f80d2d/horingsnotat-sjomatradet-130215.pdf) | 441 (2015) og 444 (2014) eksportører | 2014–2015 | Offentlig dokument | tak N 2002–2015 |
| Regnskapsregisteret, åpent API (`/regnskapsregisteret/regnskap/{orgnr}`) | Driftsinntekter 2023–2025 for eksportørene | 2023–2025 | Åpne data (API-et er merket midlertidig) | rene eksportører |
| Enhetsregisteret, næringskode (mellomlagret i `data/raw/brreg_nace.json`) | SN2025-kode for kjøperne, slik den står i dag | 2026 | NLOD | integrerte kjøpere |
| [Lerøy, årsrapport 2024](https://www.leroyseafood.com/globalassets/02--documents/english/annual-reports/lsg-annual-report-2024.pdf), note G2.1; [Nergård, årsregnskap 2025](https://nergard.no/wp-content/uploads/2026/04/Nergard_2025_Arsregnskap.pdf), note 2 | Integrasjon mottak–salg; hvitfiskomsetning | 2023–2025 | Ikke oppgitt | integrerte konsern |

**Følsomhet, torsk** (motoren; punkt og intervall; h for eksportleddet er lik H fordi det er siste ledd):

| Variant | K 2002 | h eksport 2002 | K 2025 | h kjøper 2025 | h eksport 2025 |
| --- | --- | --- | --- | --- | --- |
| Sentral | 9,743 [6,508; ∞] | 2,102 [0,356; 6,029] | 11,343 [10,307; 12,480] | 3,975 | 3,554 [2,518; 4,691] |
| Smal integrasjon (bare konsern) | 8,376 | 0,735 [0,089; 6,085] | 10,082 [9,021; 13,031] | 3,975 | 2,293 [1,233; 5,242] |
| Bred (alle navngitte kjøpere eksporterer selv) | 12,201 | 4,560 [3,062; 5,206] | 11,702 | 3,975 | 3,913 |
| Torskeandel 0,2 | – | – | 11,447 | 3,975 | 3,659 [2,296; 5,090] |
| Torskeandel 0,6 | – | – | 11,161 | 3,975 | 3,372 [2,657; 4,210] |
| Uten rene eksportører | – | – | 11,379 | 3,975 | 3,590 [2,070; 5,264] |
| Lukking (integrerte stengt mot andre) | 9,740 | 2,102 | 10,686 | 3,318 | 3,554 |
| Tak N halvert / doblet | 9,743 | øvre 5,344 / 6,695 | 11,343 | 3,975 | øvre 4,388 / 4,964 |
| Rest atomistisk | 13,670 | 6,029 | 12,480 | 3,975 | 4,691 |

Torskeandelen og de rene eksportørene virker bare 2023–2025. Det som flytter mest, er hvem som regnes som integrert og restantakelsen: h for eksportleddet i 2025 spenner fra 2,3 til 4,7. Før 2010 er punktanslaget nesten uten innhold (dekning under 30 %), og intervallet er det som gjelder. Før/etter: K 2002 7,641 → 9,743 og K 2025 8,044 → 11,343, mest fordi et nytt ledd er lagt til. Kjøperleddet 2025 gikk fra H 4,230 [2,374; ∞] til 3,975 (punkt, dekning 1).

### #8 Dagligvare: leverandørleddet

- **Metode.** Nytt første ledd «Leverandør» (kjeden heter nå «Dagligvare: leverandør → grossist → kjede»). Andel = omsetning fra regnskapet × dagligvareandel / markedet i innkjøpspris. Markedet i innkjøpspris = dagligvaremarkedet eks. mva. (Nielsen/NIQ, som på kjedeleddet) × (1 − kjedenes bruttomargin 0,30). Bruttomarginen er Konkurransetilsynets egen antakelse (dagligvarerapport 2023, fotnote 31). Dagligvareandelen 0,8 er en antakelse uten kilde: resten antas å gå til storhusholdning, industri og eksport. Bama Dagligvare får 1,0. Konsernomsetning for Tine (2013–2015) og Nortura (2018, 2023–2025) er skalert til Norge med andelen i år der begge tall finnes (Tine 0,785 fra 2016; Nortura 0,69 fra 2019–2022).
- **Leverandører (24).** Tine, Nortura, Orkla (Foods + Snacks), Bama, Ringnes, Coca-Cola Europacific Partners, Mondelez, Kavli (O. Kavli + Q-Meieriene), Mills, Synnøve Finden, Hansa Borg, Nestlé, Grilstad, Diplom-Is, Hennig-Olsen, Norgesmøllene, Norsk Kylling, Bakehuset, Joh. Johannson Kaffe, Coops industri (Goman, Røra, Coop Norge Industri), Lerøy (salg i Norge, 2020–2024), og for 2023–2025 bare Fatland, Findus og Nordfjord Kjøtt. Inndata med kilde, side og kontrollstatus per tall: `../data/dagligvare_leverandorer.csv` (337 rader).
- **År og konstant struktur.** Regnskap finnes for 2010–2025 for de fleste (2023–2025 fra Regnskapsregisterets API; 2010–2022 fra skannede årsregnskap, lest med OCR og kontrollert mot salg + annen driftsinntekt der det gikk). Der et år mangler, holdes leverandørens andel konstant fra nærmeste år med regnskap, og det står i kilden og antakelsene («HOLDT KONSTANT»). Det gjelder hele leddet 2004–2009 (holdt fra 2010), Tine 2010–2012 (fra 2013), Nortura 2010–2017 (fra 2018), Mills før 2017 og Coops industri før 2023. Fatland, Findus, Nordfjord Kjøtt og Lerøy holdes ikke konstant; de er i resten utenfor årene med regnskap. Markedet eks. mva. for 2009–2012 er interpolert geometrisk mellom 2008 og 2013.
- **Rest.** Dekning 46–59 %. Resten er uobservert: mindre leverandører, importører og kjedenes egne importer. Restantakelse som_observert, tak N = 1 414 bedrifter i matindustrien (2008, NOU 2011:4 s. 43) til 2015 og 2 191 (2016, NIBIO via Menon 67/2022) fra 2016. Som_observert gir trolig for lav entropi og atomistisk for høy.
- **Tilgang.** Åpen, unntatt: Norsk Kylling (Reitan fra 2011) stengt mot andre enn Rema Distribusjon («hovedsakelig selges hos REMA 1000», forenklet melding Spekeloftet 2026); Bakehuset (NorgesGruppen fra 2011), Joh. Johannson Kaffe (NorgesGruppen) og Coops industri har markert eierbinding til egen grossist; Nordfjord Kjøtt leverer bare til Rema (eksklusiv avtale, Menon 67/2022). EMV (24,5 % i 2023–2025) er ikke regnet som integrasjon. Unil er utelatt (dobbelttelling). Bama (NorgesGruppen 46 %, Reitan 20 %) har ingen binding.
- **Kontroll av nivået.** Konkurransetilsynet anslår at de sammenlignbare varene fra 16 store merkevareleverandører er om lag 30 % av kjedenes innkjøp i 2022, og at disse varelinjene for de fleste er over 70 % av leverandørens kjedesalg (dagligvarerapport 2023, s. 19–20). Ti av de 16 har her til sammen 36,7 % i 2022, altså samme størrelsesorden. NOU 2011:4, særskilt vedlegg 12, gir CR3 over 80 % og HHI 1 800–7 700 innen de fleste varegruppene i 2008–2010. Leverandørleddet her samler alle varegrupper (HHI 0,05–0,07) og er derfor ikke et relevant marked; det måler bredden i leverandørbasen, ikke makten i hver kategori.

**Følsomhet, dagligvare** (motoren):

| Variant | K 2010 | h leverandør 2010 | K 2025 | h leverandør 2025 |
| --- | --- | --- | --- | --- |
| Sentral | 4,568 [3,261; 7,144] | 3,127 [1,820; 5,703] | 4,516 [3,402; 6,577] | 3,338 [2,223; 5,398] |
| Bruttomargin 0,23 | 4,558 | 3,117 [1,708; 5,896] | 4,533 | 3,354 [2,095; 5,680] |
| Dagligvareandel 0,65 | 4,546 | 3,105 [1,597; 6,071] | 4,529 | 3,350 [1,972; 5,911] |
| Dagligvareandel 0,95 | 4,562 | 3,121 [2,015; 5,308] | 4,458 | 3,279 [2,431; 4,843] |
| Lukking (kjedeeide stengt mot andre) | 4,550 | 3,109 | 4,492 | 3,313 |
| Tak N halvert / doblet | 4,568 | øvre 5,324 / 6,079 | 4,516 | øvre 5,107 / 5,687 |
| Rest atomistisk | 7,144 | 5,703 | 6,577 | 5,398 |

Margin, dagligvareandel og lukking flytter punktet lite (under 0,07), men flytter grensene. Restantakelsen er det som teller: K 2025 er 4,5 med som_observert og 6,6 med atomistisk rest. Før/etter: K 2004 [1,438; ∞] → [3,259; ∞] (kjede- og grossistleddet har fortsatt atomistisk rest uten tak i 2004–2009 og 2014–2015), og K 2025 1,179 → 4,516 [3,402; 6,577], fordi et nytt ledd er lagt til.

| Kilde | Gir | År | Lisens | Brukt i |
| --- | --- | --- | --- | --- |
| Regnskapsregisteret, åpent API, og årsregnskap (kopi) `https://data.brreg.no/regnskapsregisteret/regnskap/aarsregnskap/kopi/{orgnr}/{år}` | Driftsinntekter per leverandør 2010–2025 (kopiene er skannet; OCR) | 2010–2025 | Åpne data (API-et er merket midlertidig) | leverandørleddet |
| Tine, årsrapporter 2017–2025, note 2 | Salg ferdigvarer Norge (konsern) 2016–2025 | 2013–2025 | Ikke oppgitt | Tine |
| Nortura, årsmeldinger 2019–2022 | Salg dagligvare, storhusholdning, KBS og industri (Norge) 2019–2022; konsern 2018 | 2018–2022 | Ikke oppgitt | Nortura |
| Lerøy, årsrapporter 2021–2024 | Driftsinntekter fra kunder i Norge 2020–2024 | 2020–2024 | Ikke oppgitt | Lerøy |
| [Konkurransetilsynet, dagligvarerapport 2023](https://konkurransetilsynet.no/wp-content/uploads/2024/01/Konkurransetilsynets-dagligvarerapport-2023.pdf), s. 19–20 og fotnote 31 | Bruttomargin 30 % (antakelse); 16 leverandører ≈ 30 % av innkjøpene | 2022 | Ikke oppgitt | nevner, kontroll |
| SSB tabell 12938 | Bruttofortjeneste 47.111 og 46.390 (spennet 0,23–0,30) | 2019–2024 | CC BY 4.0 | følsomhet |
| [Samfunnsøkonomisk analyse R15-2023](https://www.regjeringen.no/contentassets/41847427caa14feb8b8578af3d6d45bc/r15-2023-kartlegging-av-egne-merkevarer-og-vertikal-integrasjon-i-dagligvaremarkedet.pdf) | Kjedenes eierskap i leverandører (2022) | 2022 | Ikke oppgitt | eierbindinger |
| NOU 2011:4, kap. 3.5 og særskilt vedlegg 11–12 | 1 414 bedrifter i matindustrien (2008); CR3/HHI per varegruppe 2008–2010; Rema i Nordfjord Kjøtt, Coop i Goman (2010) | 2008–2010 | Offentlig dokument | tak N, kontroll |
| Menon Economics 67/2022 | 2 191 bedrifter i matindustrien (2016, NIBIO); Nordfjord Kjøtt eksklusivt til Rema | 2016–2021 | Ikke oppgitt | tak N, tilgang |
| Forenklet melding Stanges Gårdsprodukter/Spekeloftet (14.6.2026), avsn. 21–33 | Norsk Kylling selges hovedsakelig hos Rema 1000 | 2026 | Offentlig dokument | tilgang |

### #8 d) Grossistleddet er en antakelse

Grossistleddet er fortsatt **ikke målt**. Hver grossists andel er satt lik andelen til kjedegruppen som eier den (ASKO + Bunnpris), og tilgangen følger silostrukturen (Menon for Virke 2018). Ingen kilde oppgir grossistandeler i dagligvare. Det står nå i kjedefila som «ANTAKELSE» både i leddets kilde og i antakelsene. Grossistaktørene er nå merket `anslatt`, og leddets kilde sier at leddet er avledet.
