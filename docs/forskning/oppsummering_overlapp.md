# Oppsummering: de farligste overlappene (10. desember 2026)

Dette notatet samler fire analyser i fulltekst. Detaljene, regnestykkene og de verifiserte referansene står i hver fil:

- `overlapp_gans2007.md`
- `overlapp_moresi_salop.md`
- `overlapp_dhyne_kikkawa_magerman.md`
- `overlapp_ulanowicz_jost.md`

Utgangspunktet er litteratursøket i `litteratursok_nyhet.md`.

## Dom

| Verk | Overlapp | Hva de har | Hva K-index har som de mangler |
| --- | --- | --- | --- |
| Gans (2007), vertikal HHI | Middels | Et kjedemål fra en forhandlingsmodell: VHHI = Σ sᵢ·max{sᵢ, σᵢ}, lik snitt-Lerner gange ε. Integrasjon kommer inn via eierskap. | Eksklusivitet uten eierskap, utestenging av kunder, flere enn to ledd, og tall per ledd. K-index snur rangeringen av Gans' egne integrasjonseksempler (eksempel 2 er mer skadelig, ikke mindre). |
| Moresi og Salop (2021, 2013), dHHI og vGUPPI | Middels | Budskapet om at vertikale fusjoner øker «effektiv konsentrasjon» uten at andelene endres. dHHI måler insentivet et eierskifte skaper. De hevder også at insentivmål slår strukturelle mål som HHI (ALJ s. 211). | Lenker som faktisk er stengt. Målene går i motsatt retning i de rene tilfellene: leveringsnekt uten fusjon gir dHHI = 0 og −ΔK = 0,423, mens fusjon uten nekt gir dHHI = 300 og −ΔK = 0. Λ ligner dHHI mest, men rangeringen bytter i 10 av 36 par. |
| Dhyne, Kikkawa og Magerman (2022) | Middels (høy for sats 7) | Økonomien bak sats 7: markup stiger med leverandørens andel av kundens innkjøp. Modell, estimater og belgiske data på parnivå. | Entropi, veier, kobling, lukking og friksjon. Kundemøtt HHI vekter med leverandørens salg og er riktig mål for markup; deres mål vekter med kundens innkjøp og rangerer feil i 2×2-eksempelet. |
| Ulanowicz (ENA) og Jost | Middels, høy for påstanden «nytt mål» | I_t er AMI for ett ledd-par, og e^(h_t), e^(I_t) og e^(H_t) er Josts alfa, beta og gamma. Jost viser at bare Shannon kan deles slik. | Den strukturelle koblingen, retningen (kundemøtt h_t mot leverandørmøtt g_t), markup-gulvene, Λ og velferdskoblingen. ENA bruker AMI som «effektivitet» og «resiliens», ikke som markedsmakt. |
| Finkelstein og Friedberg (1967) | Lav–middels (prioritet) | Entropi som konsentrasjonsmål i amerikansk fusjonsrett, C = e^H, med en vedtatt (ikke utledet) regel for vertikal binding. | Utledning, oppdeling per ledd og kobling til markup. |

## Det viktigste formelle funnet

Når kjeden leses som ett Ulanowicz-nettverk med import inn på første ledd og eksport ut av siste, er Ulanowicz' overhead Φ = 2V·K. K-index er altså halve overheaden. Identiteten er kontrollert numerisk, men ikke funnet i Ulanowicz (2004), Hirata og Ulanowicz (1984), Ulanowicz (1986, ASTM-kapitlet), Ulanowicz og Norden (1990), Goerner mfl. (2009) eller Huang og Ulanowicz (2014). Med 1984-definisjonene (ensidig overhead) blir overheaden V(K + ln(T+1)), altså K én gang pluss en konstant. Identiteten følger av kjederegelen i to linjer. Teoriartikkelen bør derfor legge den fram som en merknad i del 3.1, «Forholdet til Ulanowicz' nettverksanalyse», ikke som en sats eller et bidrag. Merknaden bør:

- si at I_t = AMI
- vise Φ = 2V·K med to linjers bevis fra Ulanowicz og Nordens likn. 10–12
- påpeke at Ulanowicz summerer h_t og g_t, mens K-index holder selgermakt og kjøpermakt fra hverandre

Om prioritet bør artikkelen bare skrive: «vi har ikke funnet sammenhengen skrevet ut i litteraturen vi har gjennomgått».

## Det som må dempes eller presiseres i teorien

1. **«K er et nytt mål».** Det nye er tolkningen og bruken: veientropi som konkurransemål, retning og markup-gulv. Matematikken er kjent fra informasjonsteori, ENA og Jost.
2. **«Bindinger senker K uten at andelene endres».** Moresi og Salop har det samme budskapet for eierskap, og Finkelstein og Friedberg hadde en vertikal regel i 1967. K-index er ny ved å fange kontrakter og faktisk stengte lenker.
3. **«HHI ser ikke hva som skjer mellom leddene».** Dette må nyanseres, fordi både VHHI og dHHI er HHI-baserte og ser eierskap.
4. **Sats 7 og 8 forutsetter lineære priser.** I Gans' forhandlingsmodell påvirker konsentrasjon oppstrøms og eksklusivitet mellom uavhengige ikke sluttprisen. Dette må stå eksplisitt.
5. **At markup stiger og er konveks i andelen.** I 5 av 29 sektorer gir den estimerte modellen hos Dhyne mfl. fallende markup (7–12 med kapitalkostnad). Regresjonene viser likevel sterkest stigning nettopp der (tabell D.8). Problemet ser ut til å ligge i modellen deres, ikke i dataene. Konveksiteten er ikke testet direkte. Tabell D.13 viser at markup avhenger av andelene på eget ledd, ikke av andelene lenger ned, og det støtter å måle ledd for ledd. Antakelsen må testes.
6. **Kjøpermakt (del 7.3).** Den har ikke empirisk støtte hos Dhyne mfl.
7. **Strukturelt nivå med åpen tilgang.** Det undervurderer innlåsing: typisk firma kjøper fra bare 2 leverandører per sektor.
8. **Del 6.2 («K straffer ikke integrasjon»).** Den må nevne at Gans kommer til motsatt konklusjon for integrerte nettoleverandører.

## Det som står seg som nytt

- **Veientropi over T ledd som konkurransemål,** med oppdeling per ledd og retning: kundemøtt h_t skilles fra leverandørmøtt g_t.
- **Markup-gulvene** e^(−h_t)/ε per ledd og (T/ε)e^(−K/T) for kjeden, og at kundemøtt HHI (salgsvektet) er riktig mål for markup når kundene har ulike leverandørporteføljer.
- **Lukkingspotensialet Λ** som mål på utestengingstrussel, med prisrespons (sats 17 og 18).
- **Ett rammeverk for eierskap og kontrakter,** der begge virker gjennom hvilke lenker som er åpne.
- **Maskinsjekkede bevis i Lean.** Ingen av verkene, og ingen kjent formalisering i industriøkonomi, har dette.

## Konsekvenser for doktorgradsplanen

- **Teoriartikkelen** må posisjoneres eksplisitt mot alle fem verkene over. Den bør inneholde:
  - Φ = 2V·K
  - Jost-tolkningen
  - en tabell som viser hvor K-index og VHHI, dHHI og AMI gir ulike svar: leveringsnekt uten fusjon, Gans' eksempel 1 og 2, og 2×2-eksempelet
- **Den empiriske testen** har et tydelig design:
  - *Data:* sluttsedlene fra Fiskeridirektoratet har fartøy, kjøper og pris per enhet. Det er bedre enn de belgiske dataene, som mangler pris per par.
  - *Sammenligning:* h_t og kundemøtt HHI mot ledd-HHI, VHHI og dHHI.
  - *Hendelser:* oppkjøp og vertikale bindinger.
  - *Kode:* replikasjonspakken til Dhyne mfl. kan gjenbrukes til andelsbygging, en matrise over selger og kjøper, regresjoner med faste effekter og instrumentideen. Kostnadsestimeringen deres trengs ikke når prisen per par er kjent.
  - *Senere kilder:* Gans' andelstabell for Exxon–Mobil kan gjenbrukes, og e-faktura blir påbudt mellom bedrifter fra 2027.
- **Utvidelser i appen:**
  - vise dHHI (Moresi og Salop) og VHHI (Gans) ved siden av −ΔK og Λ
  - sammenligne observert AMI med strukturell I_t

## Forbehold om kildene

- **Gans** er lest i publisert versjon (J. Law & Econ. 50(4), s. 661–681). Modellen og eksemplene er de samme som i arbeidsnotatet fra 2006. Småfeilene står fortsatt: eksempel 2 og 3 på s. 670–671 oppgir 1300/1400 der andelene gir 1200/1300, og Corollary 2 mangler 1/ε. Konklusjonene endres ikke av dette.
- **Moresi og Salop** er lest i publisert versjon: RIO 2021, og vGUPPI i ALJ-format fra SSRN med vedlegg. Formlene, standardverdiene og eksemplene er de samme som i forløperen fra 2020, så tallene står.
- **Dhyne, Kikkawa og Magerman** er lest i publisert fulltekst, med nettvedlegget. Replikasjonspakken er lest som tekst, ikke kjørt. Kjøpermakt-resultatet (fotnote 12) og medianen på 2 leverandører kan ikke etterprøves: det finnes ingen tabell eller kode for dem.
- **Jost** er lest i publisert versjon, med rettelsen fra 2009 (som ikke påvirker tallene).
- **Hirata og Ulanowicz (1984)** og **Ulanowicz og Norden (1990)** er lest i sin helhet. Identiteten står ikke i noen av dem. 1990-artikkelen kommer nær: likn. 10–12 deler overheaden i import, interne strømmer og tap. Brukt på en kjede gir det V·H₁, V·Σ(h_t + g_t) og V·H_T, men leddene grupperes aldri som to kjederegler. Kapitlet **Ulanowicz (1986, ASTM STP 921, s. 73–81)** er også lest. Det bruker 1984-definisjonene og har ikke identiteten. Boka *Growth and Development* (1986) er ikke lest. Kapitlet viser til den, så den har trolig de samme definisjonene.
