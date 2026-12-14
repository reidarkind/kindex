<p align="center"><img src="docs/logo/kindex-ordmerke.svg" alt="Kindex – konsentrasjon i verdikjeder" width="520"></p>

<p align="center">
  <b><a href="https://reidarkind.github.io/kindex/">Åpne appen</a></b> ·
  <a href="https://reidarkind.github.io/kindex/#/metode">Metoden</a> ·
  <a href="README.en.md">English</a>
</p>

# Hvem har makten i verdikjeden?

Tre kjedegrupper står for 97 prosent av dagligvaresalget i Norge, og hver av dem eier sin egen grossist. Nortura slakter nesten to av tre dyr. Tine tar imot tre av fire liter melk. At markedene er konsentrerte, vet vi. Hva det betyr for konkurransen gjennom hele kjeden, fra bonde og fisker til butikkhylla, ser vi ikke.

**Tilsynenes standardmål ser bare ett ledd om gangen.** Konkurransemyndigheter måler konsentrasjon med HHI, ett marked om gangen. Men eksklusivavtaler, leveringsnekt og eierbindinger *mellom* leddene kan stenge de fleste veiene en vare har til forbrukeren, uten at en eneste markedsandel endrer seg. Det fanger ikke HHI opp.

**Analysene er dessuten lukket.** Markedsandelene i fusjonsvedtak er ofte sladdet, og modellene bak er sjelden offentlige. En leverandør, en journalist, et departement eller en forsker kan ikke regne etter selv.

## Hva Kindex gjør

Kindex måler hvor mange reelle veier en vare har gjennom verdikjeden, og hvor makten sitter.

- **Ett tall per ledd.** K-index er entropien over alle veier fra råvare til forbruker. Den deler seg eksakt i ett tall per ledd. Tallet sier hvor mange reelle leverandører kundene på neste ledd har, så en flaskehals vises der den er.
- **Bindinger blir synlige.** Når en kjede eier grossisten, eller en avtale stenger en lenke, faller leddets tall, selv om andelene står stille. Appen finner også *døde lenker*: lenker som ser åpne ut, men som en binding et annet sted i kjeden i praksis har stengt.
- **Markedsmakt som nedre grense.** Tallet for hvert ledd gir en nedre grense for markup under Cournot-, logit- og CES-konkurranse. Grensene er bevist, ikke anslått.
- **Scenarier.** Hva skjer ved en fusjon, et vertikalt oppkjøp, en eksklusivavtale eller en exit? Appen viser endringen i HHI og per ledd, kronetall for lukking og fusjonssimulering, og vurderer endringen mot EUs og USAs terskler.
- **Ærlig om usikkerhet.** Mangler andeler eller koblinger, gir appen intervaller i stedet for falsk presisjon. Hvert tall er merket som *identitet* (alltid sant), *grense* (alltid sant, men bare et gulv eller tak) eller *modellanslag* (avhenger av antakelser).

## Helt åpent

Kindex er laget for å være et felles faktagrunnlag som alle kan etterprøve.

| | |
| --- | --- |
| **Åpen kildekode** | All kode, alle data og hele metoden ligger i dette repoet. |
| **Åpne data** | Katalogen bygges med skript fra offentlige kilder: Fiskeridirektoratet, Nkom, SSB, Konkurransetilsynets vedtak og bransjerapporter. Hvert tall har kilde, dato og dekningsgrad. |
| **Maskinbevist matematikk** | 409 satser og hjelpesetninger er bevist i Lean 4 med Mathlib, uten hull. Regnemotoren testes mot de samme identitetene. |
| **Kontrollerte svar** | Hvert resultat kontrolleres mot en matematisk gjenkjenningssats før det vises. Feiler kontrollen, vises ingen tall. |
| **Dine tall blir hos deg** | Alt regnes i nettleseren. Bedrifter kan legge inn egne tall uten at noe sendes noe sted. |

## Prøv det

**[reidarkind.github.io/kindex](https://reidarkind.github.io/kindex/)** – på norsk og engelsk.

Katalogen har elleve ferdig modellerte kjeder, blant annet disse:

| Kjede | Ledd | År | Hendelse å teste mot |
| --- | --- | --- | --- |
| Torsk | Fartøy → kjøper, med observerte strømmer | 2002–2025 | Lerøys oppkjøp av Havfisk (2016) |
| Hyse, sei, makrell, sild | Fartøy → kjøper, med observerte strømmer | 2002–2025 | Hvitfisk med mange kjøpere mot pelagisk med få |
| Dagligvare | Grossist → kjedegruppe | 2004, 2009–2025 | ICA/NorgesGruppen (2013), Coop/ICA (2015) |
| Kjøtt | Bonde → slakteri → foredling → kjede | 2025 | Søylestrukturen og eksklusive leveranser |
| Mobil | Nett → tjenesteleverandør → kunde | 2015–2025 | Grossistavtaler og eierbindinger |

Du kan også bygge et eget marked, kopiere en kjede og lage scenarier.

Et eksempel fra katalogen: Coop/ICA-fusjonen i 2015 reduserte antallet effektive dagligvaresiloer fra 4,0 til 3,3. Tiltakene i vedtaket reparerte 5–7 prosent av skaden. Fusjonssimuleringen gir et modellanslag på om lag 3,0 mrd. kr per år i velferdstap (spenn 1,3–4,4).

## Saksbiblioteket

Appen har et bibliotek med 28 kjente konkurransesaker fra Norge, Sverige, EU og USA, regnet med Kindex. Hver sak har tre lag:

1. **Hva myndigheten gjorde:** saken, markedet, vurderingen, utfallet og myndighetens egne tall.
2. **Hva Kindex ville konkludert:** en åpen regel i motoren (`vurderSak`) gjør tallene før vedtaket om til én av tre beslutninger: ingen grunn til inngrep, bør undersøkes eller grunnlag for inngrep. Den bruker terskelsettet som gjaldt da vedtaket ble fattet, fusjonssimulering og de vertikale målene, og viser scenariene (meldt transaksjon og vedtaket med tiltak) side om side.
3. **I etterpåklokskapens lys:** hva som skjedde med konkurransen etterpå (svekket, holdt eller uavklart), med ex post-studier, senere andeler, senere saker og dommer, og om en klagenemnd eller domstol omgjorde vedtaket. Ut fra dette regner motoren to dommer: om myndigheten traff, og om Kindex traff.

Hver faktapåstand har en kildehenvisning, og kontrollskriptet (`data/saker/kontroller.ts`) feiler hvis en kilde mangler. Regelen ser bare på tallene; myndighetene vurderer også lokale markeder, kjøpermakt, innovasjon og synergier.

| Sak | Myndighet, år | Utfall | Kindex | Hva skjedde | Myndigheten i ettertid | Kindex i ettertid |
| --- | --- | --- | --- | --- | --- | --- |
| United States v. AT&T: oppsplittingen av Bell-systemet | DOJ, 1982 | Oppsplitting pålagt | Bør undersøkes | Konkurransen svekket | Traff | Traff |
| Arla / Gefleortens Mejeriförening | Domstol (Sverige), 1991 | Stanset | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| Svedala / Skega | Konkurrensverket, 1995 | Godkjent | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| Color Line / Larvik Line | Konkurransetilsynet, 1996 | Godkjent | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| Airtours / First Choice | Europakommisjonen, 1999 | Forbudt (omgjort) | Bør undersøkes | Uavklart | **Bommet** | Uavklart |
| Evanston Northwestern / Highland Park Hospital | FTC, 2000 | Godkjent | Bør undersøkes | Konkurransen svekket | **Bommet** | Traff |
| United States v. Microsoft | Domstol (USA), 2001 | Oppsplitting vurdert, ikke pålagt | Bør undersøkes | Uavklart | Uavklart | Uavklart |
| SAS / Braathens | Konkurransetilsynet, 2001 | Godkjent | Grunnlag for inngrep | Konkurransen svekket | **Bommet** | Traff |
| DnB / Gjensidige NOR | Konkurransetilsynet, 2003 | Godkjent med vilkår | Grunnlag for inngrep | Konkurransen holdt | Traff | Uavklart |
| Gilde / Prior | Konkurransetilsynet, 2006 | Forbudt (omgjort) | Bør undersøkes | Konkurransen holdt | **Bommet** | Delvis |
| Whirlpool / Maytag | DOJ, 2006 | Godkjent | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| Google / DoubleClick | FTC, 2007 | Godkjent | Bør undersøkes | Konkurransen svekket | **Bommet** | Traff |
| Miller / Coors (MillerCoors) | DOJ, 2008 | Godkjent | Bør undersøkes | Konkurransen svekket | **Bommet** | Traff |
| Shell / 92 YX-stasjoner | Konkurransetilsynet, 2008 | Godkjent med vilkår | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| TomTom / Tele Atlas | Europakommisjonen, 2008 | Godkjent | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| Ticketmaster / Live Nation | DOJ, 2010 | Godkjent med vilkår | Grunnlag for inngrep | Konkurransen svekket | **Bommet** | Traff |
| ICA Norge / NorgesGruppen: samarbeid om innkjøp og distribusjon | Konkurransetilsynet, 2013 | Stanset | Bør undersøkes | Uavklart | Uavklart | Uavklart |
| Elixia / SATS | Konkurransetilsynet, 2014 | Godkjent med vilkår | Grunnlag for inngrep | Konkurransen svekket | **Bommet** | Traff |
| Coop / ICA Norge | Konkurransetilsynet, 2015 | Godkjent med vilkår | Bør undersøkes | Uavklart | Uavklart | Uavklart |
| TeliaSonera / Tele2 Norge | Konkurransetilsynet, 2015 | Godkjent med vilkår | Bør undersøkes | Konkurransen holdt | Traff | Delvis |
| Lerøy Seafood / Havfisk og Norway Seafoods | Konkurransetilsynet, 2016 | Godkjent | Ingen grunn til inngrep | Konkurransen holdt | Traff | Traff |
| Amazon / Whole Foods | FTC, 2017 | Godkjent | Ingen grunn til inngrep | Konkurransen holdt | Traff | Traff |
| Siemens / Alstom | Europakommisjonen, 2019 | Forbudt | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| United States v. Google (søk) | Domstol (USA), 2025 | Oppsplitting vurdert, ikke pålagt | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |
| Retriever / Infomedia | Konkurransetilsynet, 2025 | Godkjent med vilkår | Grunnlag for inngrep | Konkurransen svekket | **Bommet** | Traff |
| NorgesGruppen / McKesson Norway (Vitusapotek) | Konkurransetilsynet, 2025 | Godkjent | Bør undersøkes | Uavklart | Uavklart | Uavklart |
| Schlumberger (SLB) / ChampionX | Konkurransetilsynet, 2025 | Godkjent med vilkår | Grunnlag for inngrep | Uavklart | Uavklart | Uavklart |

**Slik regnes dommene.** Hva som skjedde, bygger bare på dokumenterte senere utviklinger, aldri på Kindex. Der myndigheten grep inn, betyr «konkurransen svekket» at det som ble observert, bekreftet faren (AT&T: rivalene vokste da strukturen ble brutt opp). Myndigheten *bommet* når den godkjente (med eller uten vilkår) og konkurransen svekket seg, eller når en klagenemnd eller domstol omgjorde vedtaket fordi grunnlaget ikke holdt. Den *traff* når den godkjente og konkurransen holdt, eller grep inn og det som ble observert, bekreftet faren. Kindex *traff* når den varslet (grunnlag for inngrep eller bør undersøkes) og konkurransen svekket seg, eller ikke varslet og konkurransen holdt. Den *bommet* når den ikke varslet og konkurransen svekket seg, eller ga grunnlag for inngrep i en sak som ble godkjent som meldt og konkurransen holdt. Bør undersøkes og holdt gir *delvis*. Er utviklingen uavklart, er dommen uavklart. Hele regelen står i `data/saker/README.md`.

Les tabellen med forbehold. Elleve av sakene ble valgt ut fordi myndigheten så ut til å ha tatt feil (for Whirlpool/Maytag viste kildekontrollen at funnene spriker, og for Color Line/Larvik Line og Svedala/Skega er grunnlaget i ettertid for tynt til en dom), så tabellen er ikke et representativt mål på hvor ofte myndigheter eller Kindex treffer. At konkurransen svekket seg etter en godkjenning, betyr heller ikke alltid at vedtaket var årsaken, og flere av funnene er omstridt. Begrunnelsen i hver sak sier hvor sterkt grunnlaget er.

Se `data/saker/README.md` for reglene og hvordan sakene er modellert.

## Hva Kindex ikke er

Kindex er et screeningverktøy. Det peker ut kjeder og ledd som fortjener et nærmere blikk, og sier hvor mye av bildet som er ukjent. Det erstatter ikke en full konkurranseanalyse og avgjør ingen sak alene. Markup-tallene er nedre grenser, ikke anslag på faktisk markup.

## Metoden

Grunnlagsartikkelen beskriver hele metoden. Hver påstand har status: maskinbevist, bevist i teksten eller hentet fra litteraturen.

- [Grunnlagsartikkelen](docs/teori/grunnlagsartikkel.md) (norsk, kildeversjon)
- [Foundation paper](docs/teori/foundation-paper.en.md) (English)
- [Lean-bevisene](lean/)
- [Begrepsliste](GLOSSARY.md)

## For utviklere

| Mappe | Innhold |
| --- | --- |
| `motor/` | Regnemotoren i TypeScript: Sinkhorn med kontroll, døde lenker, mål, markup-grenser, scenarier, fusjonssimulering og terskler. `npm test -w motor` |
| `web/` | Appen (React og Vite). `npm run dev -w web`. `npm run build -w web` lager også statiske sider for søkemotorer (saker, katalogkjeder, metode, begreper, grenseverdier) med `sitemap.xml`, se `web/scripts/statiske-sider.ts` |
| `data/` | Kildedata og byggeskript for katalogen. `uv run --with pandas --with numpy python data/bygg/bygg.py` |
| `lean/` | Lean 4-formaliseringen. `lake build` |
| `skript/` | Python-referanser for artikkelens eksempler og fusjonssimuleringen |
| `docs/` | Spesifikasjoner, datakilder, caser og arkitekturbeslutninger. Start med [`docs/README.md`](docs/README.md) |

Tre regler for den som bygger videre:

1. Fusjoner måles med ΔHHI og fusjonssimulering, aldri med ΔK/α. Kronetall fra entropiendringer gjelder bare lukking av lenker.
2. Markup-tall er nedre grenser og skal alltid merkes slik.
3. Ingen tall vises før Sinkhorn-resultatet har bestått gjenkjenningskontrollen (sats A2/A9).

## Lisens og sitering

Koden er lisensiert under [MIT](LICENSE), og tekst og data under [CC BY 4.0](LICENSE-docs.md). Du kan bruke, endre og dele alt fritt, også kommersielt, så lenge du krediterer. Bruk skjer på eget ansvar. Bruker du Kindex i arbeid eller publikasjoner, siter det gjerne. Knappen «Cite this repository» på GitHub gir et ferdig sitat ([`CITATION.cff`](CITATION.cff)).

## Om

Kindex er et privat initiativ fra meg, Reidar Kind. Ideen dukket først opp mens jeg skrev masteroppgaven min i 2003, [«Analytisk modellering av strukturendringer: en studie av det norske dagligvaremarkedet»](https://snf.no/publikasjoner/2003/analytisk-modellering-av-strukturendringer-en-studie-av-det-norske-dagligvaremarkedet/) (SNF). Den opprinnelige ideen og videreutviklingen av den er mitt eget arbeid, men mye av koden, tekstene og datagrunnlaget er utviklet med hjelp av kunstig intelligens (Claude fra Anthropic). Spørsmål, feil og forslag tas gjerne imot som [issues](https://github.com/reidarkind/kindex/issues).
