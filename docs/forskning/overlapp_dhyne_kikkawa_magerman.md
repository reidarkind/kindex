# Overlapp: Dhyne, Kikkawa og Magerman (2022) og K-index

Desember 2026.

**Hva vi har lest.** Hele den publiserte artikkelen i *Journal of the European Economic Association* 20(5), 2022, som forhåndspublisert PDF (38 sider) fra en åpen kopi i institusjonsarkivet til Université de Mons. Sidetallene under viser til den PDF-en. Den trykte versjonen går over s. 1933–1970, så side n i PDF-en svarer etter alt å dømme til s. 1932 + n. Greske symboler falt ut da teksten ble hentet fra PDF-en. Vi har derfor kontrollert symbolene mot arbeidsnotatversjonen (NBB Working Paper 363, januar 2019), der markup-formelen er likning (14), og mot koden i replikasjonspakken (`setup.m`, `estimation.R`).

Vi har også lest hele nettappendiksen (Online Appendix D–G, 29 sider, datert 3. mars 2022) og replikasjonspakken (Stata, Matlab og R, med `readme.txt`). Sidetall med «A» foran viser til appendiksen. Koden er lest som tekst og ikke kjørt. Mikrodataene er fortrolige og følger ikke med.

**Kort svar.** Dhyne, Kikkawa og Magerman (heretter DKM) bruker den samme økonomiske antakelsen som sats 7. Leverandørene konkurrerer om hver kunde for seg, og markup avhenger av leverandørens andel av kundens innkjøp. De bruker HHI-logikk, ikke entropi. De har ingen veier, ingen lukking og ingen strukturell kobling. Kundemøtt HHI er *ikke* det samme som deres mål. De to er bygd av de samme andelene, men vektes ulikt, og i 2 × 2-eksemplet rangerer de leverandørene i motsatt rekkefølge. Vekten i Kindex er den riktige for deres egen avhengige variabel. Overlappet er **middels**. Det er farlig for påstanden om at sats 7 er ny økonomi. Det er ikke farlig for K, kjederegelen, lukking eller Λ. For empirien er artikkelen mer en mal enn en konkurrent.

---

## 1. Modellen og målet, skrevet ut

### 1.1 Data og mål

Data er det belgiske registeret over handel mellom foretak (NBB B2B). Alle foretak med mva-nummer må hvert år oppgi salget til hver annen mva-registrert kunde over 250 euro. Utvalget er 2002–2014, rundt 99 000 foretak i 2012 (s. 6–7). Mva-numre er slått sammen til foretak ved eierskap på minst 50 % (s. 6). Det tilsvarer «aktør = konsern» i Kindex.

**Innkjøpsandel per par (likning 1, s. 8).** For leverandør j i sektor v og kunde i:

```latex
s^{v(j)}_{ji} = \frac{\text{Salg}_{ji}}{\text{Innkjøp}_{v(j)i}}
```

Dette er leverandørens andel av kundens innkjøp fra leverandørens sektor (NACE tosiffer). I medianparet er andelen 2,8 %, i snitt 22 %. Mange par har andel 1 (s. 8).

**Snittandel per leverandør (likning 2, s. 9).** Andelene vektes med kundens innkjøp fra sektoren:

```latex
s^{v(j)}_{j} = \sum_{i\in W_j}\frac{\text{Innkjøp}_{v(j)i}}{\sum_{k\in W_j}\text{Innkjøp}_{v(j)k}}\; s^{v(j)}_{ji}
= \frac{\sum_{i\in W_j}\text{Salg}_{ji}}{\sum_{i\in W_j}\text{Innkjøp}_{v(j)i}}
```

der W\_j er leverandørens kunder. Snittforetaket har 8 % av kundenes innkjøp fra sektoren, men nesten 0 % av sektoren (s. 9). På firesiffernivå er tallet 27 %. Korrelasjonen mellom de to andelene (i log) er bare 0,22 (s. 10).

### 1.2 Det empiriske resultatet

**Regresjon (likning 3, s. 11).**

```latex
\mu_{j,t} = \beta\,\text{SektorAndel}_{j,t} + \gamma\, s^{v(j)}_{j,t} + \varphi X_{j,t} + \delta_t + \epsilon_{j,t}
```

Her er μ\_j regnskapsmarkup: salg delt på innsatskostnad (lønn pluss innkjøp, uten kapitalkostnad). Kontrollene er antall leverandører og kunder, sysselsetting og totalkapital. Tabell 2 (s. 12) gir γ = 0,0146 (standardfeil 0,00144, X-standardisert) med foretaksfaste effekter. Ett standardavvik høyere snittandel gir altså om lag 1,5 prosentpoeng høyere markup *innen samme foretak*, gitt sektorandelen. Sektorandelen gir 2,6 prosentpoeng.

**Robusthet (appendiks D.5, s. A4–A10).** Tallene er koeffisienten på snittandelen i spesifikasjonen med foretaksfaste effekter og kontroller:

| Variant | Tabell | Koeffisient (s.f.) |
| --- | --- | --- |
| Hovedresultat | 2 | 0,0146 (0,00144) |
| Markup etter De Loecker og Warzynski, bare industri, N = 104 000 | D.4 | 0,00866 (0,00153) |
| Kapitalkostnad i nevneren | D.5 | 0,0104 (0,00111) |
| Instrumentert, første trinn F = 359 | D.6 | 0,0207 (0,00357) |
| Alder, relasjonsalder, kundestørrelse, sluttetterspørsel | D.7 | 0,0141–0,0159 |
| Sektorer med lav σ\_v / høy σ\_v | D.8 | 0,0213 / 0,00447 |
| Firesiffer sektorer | D.9 | 0,0115 |
| Andel av alle innkjøp / med import | D.10 / D.11 | 0,0172 / 0,0146 |
| Enkelt snitt / median over kunder | D.12 | 0,0152 / 0,0130 |

Instrumentet er logaritmen av kundenes innkjøp fra sektoren *minus* foretakets eget salg til dem, altså kjøpene fra konkurrentene (`regressions.do`). Det er sterkt, men eksklusjonen er ikke opplagt: kjøpene fra konkurrentene følger kundenes størrelse, som også kan påvirke markup.

Tre funn er viktige for Kindex:

- **Annengrads andeler betyr lite.** Kundenes andel hos *sine* kunder har koeffisient −0,00105 (s.f. 0,00075) med foretaksfaste effekter (tabell D.13, s. A10). Uten foretaksfaste effekter er den −0,0164 og signifikant *negativ*. Markup avhenger av eget ledd, ikke av ledd lenger ned.
- **Kjøpermakt er ikke dokumentert.** Når leverandørens salg er konsentrert på én kunde, er koeffisienten «insignifikant eller til og med positiv» (fotnote 12, s. 12). Resultatet står bare i fotnoten. Det har ingen tabell i appendiksen og ingen kode i replikasjonspakken. Variablene for kundeandeler (`med_r_*`, `avg_r_*`) nevnes i `markup_reg_prep.do`, men brukes ikke i noen regresjon. Testen kan derfor ikke etterprøves. De har heller ikke priser, så det er en grov test.
- **Andelene er stabile.** Av parene der leverandøren er blant de 20 % største hos kunden, er 79 % det fortsatt året etter (tabell D.3, s. A3). Bindingene i dataene er altså varige, ikke støy fra ett år.

**Medianen på 2 leverandører per sektor** (s. 15) står bare i hovedteksten. Den er ikke i appendiksen, og vi finner ikke koden som regner den ut.

Forfatterne kaller selv resultatet «suggestive at most» (s. 14), fordi de ikke ser priser per par. Importdata med enhetspriser gir samme fortegn: belgiske importører betaler mer for en vare fra et land når landet har større andel av innkjøpet (tabell A.1–A.2, s. 32–33).

### 1.3 Modellen

Etterspørselssystemet er nøstet CES i produksjonsfunksjonen, etter Atkeson og Burstein (2008), med Bertrand-konkurranse per kunde (s. 15–19). Kunde i setter sammen

1. varer fra leverandørene i sektor v, med elastisitet σ\_v,
2. sektorbuntene og import, med elastisitet ρ,
3. mellomvarebunten og arbeidskraft, med elastisitet η.

Leverandør j setter prisen p\_ji til kunde i. Den tar andre leverandørers priser og kundens kostnad og produksjon som gitt. Den tar med at prisen påvirker kundens prisindekser. Da blir prisen p\_ji = μ\_ji c\_j, med (likning 19–20, s. 18):

```latex
\mu_{ji} = \frac{\varepsilon_{ji}}{\varepsilon_{ji}-1}, \qquad
\varepsilon_{ji} = \sigma_{v}\left(1-s^{v}_{ji}\right) + \rho\, s^{v}_{ji}\left(1-s^{m}_{vi}\right) + \eta\, s^{v}_{ji}\, s^{m}_{vi}
```

der s^m\_vi er sektor v sin andel av kundens mellomvarekjøp. Med andre ord: Lerner-indeksen per par er L\_ji = 1/ε\_ji. Er andelen liten, er markup σ\_v/(σ\_v − 1). Er leverandøren eneste kilde og sektoren hele mellomvarebunten, er den η/(η − 1). Salg til husholdninger følger samme form med én andel og øvre elastisitet 1 (likning 15–16, s. 17–18). Eksport har fast markup.

**Cournot (appendiks E.2.1, s. A12–A13).** Med mengdekonkurranse blir elastisiteten et vektet harmonisk snitt:

```latex
\varepsilon_{ji}^{-1} = \frac{1}{\sigma_v}\left(1-s^{v}_{ji}\right) + \frac{1}{\rho}\, s^{v}_{ji}\left(1-s^{m}_{vi}\right) + \frac{1}{\eta}\, s^{v}_{ji}\, s^{m}_{vi}
```

Lerner-indeksen per par er da *lineær* i innkjøpsandelen. Det brukes i avsnitt 2.2.

**Forhandling (appendiks E.1, s. A10–A12).** De skisserer en Nash-in-Nash-modell etter Alviarez mfl. Med forhandlingsmakt hos kunden er markup et vektet snitt av Bertrand-markupen og et ledd som avhenger av kundens andel av leverandørens salg, x\_ji = q\_ji/q\_j. Med avtakende skalautbytte *faller* markup med x\_ji. Det er den teoretiske kanalen for kjøpermakt i del 7.3. Hovedmodellen setter likevel all forhandlingsmakt hos leverandøren.

### 1.4 Estimering og hovedresultater

Parametrene estimeres med ikke-lineære minste kvadrater (likning 26–28, s. 20–21). For hvert foretak deles hver salgskomponent på sin modellmarkup. Summen er modellens kostnad C^T\_j. Den skal være lik observert kostnad C^E\_j. Det krever konstant skalautbytte og ingen faste kostnader. Identifikasjonen kommer fra foretak med ytterpunktandeler (s. 21–22).

Estimatene (tabell 3, s. 23): η = 1,67, ρ = 2,59, husholdningenes elastisitet 2,98, og σ\_v mellom 1,91 og 7,32 for 29 sektorer. Modellen forklarer 85 % av variasjonen i kostnadene. Cournot gir nesten de samme tallene: η = 1,71, ρ = 2,52 og σ\_v mellom 1,89 og 8,79 (tabell F.1, s. A17). Tas kapitalkostnaden med, blir de fleste elastisitetene større. Med felles lønnsandel er ρ = 4,90 (tabell F.2, s. A19).

I koden (`estimation.R`) estimeres alt på 2012-tverrsnittet, med 2,5 % trimmet i hver hale av markup-fordelingen. Regresjonene trimmer 1 %. Parametrene er avgrenset til [1, 7] for ρ, η og husholdningselastisiteten, og til [1, 15] for σ\_v. Skriptet viser til en R²-variabel (`r2_price`) som ikke regnes ut noe sted. Tallet 85 % kan derfor ikke etterprøves fra pakken slik den er.

I modellen bruker paret leverandørens andel av kundens innkjøp fra *innenlandske* leverandører i sektoren (`setup.m`). Importen er med i s^m, men ikke i s^v.

Kontrafaktisk forbyr de prisdiskriminering, slik at hvert foretak tar én pris (likning 29, s. 24). Velferden stiger 5,6 % og reallønna 2,5 % (tabell 4, s. 27). Forbys diskriminering bare mellom foretak, stiger velferden 1,5 % (tabell 5, s. 28). Med Cournot eller kapitalkostnad ligger tallene på 5–8 % og 1,2–1,8 % (tabell G.2, s. A26). Grunnen er mindre dobbel marginalisering i par med store andeler. Forfatterne påpeker selv at all forhandlingsmakt ligger hos leverandøren (s. 29), og at nettverket holdes fast (s. 14).

---

## 2. Formell sammenheng med K-index

### 2.1 Er kundemøtt HHI det samme som deres mål?

Nei. Men det er nært beslektet, og forskjellen er presis.

Skriv p(j, i) for volumandelen på lenken fra leverandør j til kunde i, s\_j for leverandørens andel og c\_i for kundens andel. Leverandørens andel av kundens innkjøp er x\_ji = p(j|i) = p(j, i)/c\_i. Det er DKM sin s^v\_ji når «ledd» er sektor v.

Kundemøtt HHI kan skrives om:

```latex
\mathrm{HHI}^{\text{kunde}}_t = \sum_i c_i \sum_j x_{ji}^2 = \sum_j s_j\,\tilde s_j,
\qquad \tilde s_j = \sum_{i}\frac{p(j,i)}{s_j}\,x_{ji}
```

Kundemøtt HHI er altså det salgsvektede snittet over leverandører av en *salgsvektet* snittandel, s̃\_j: leverandørens andel hos kundene, vektet med hvor mye den selger til hver. DKM vekter med kundenes innkjøp (likning 2). Med vektene c\_i på kundene j selger til er

```latex
\tilde s_j = \frac{\sum_i c_i x_{ji}^2}{\sum_i c_i x_{ji}} \;\ge\; \frac{\sum_i c_i x_{ji}}{\sum_i c_i} = s^{v(j)}_j
```

Ulikheten er Cauchy–Schwarz. Likhet gjelder bare når leverandøren har samme andel hos alle sine kunder. Under åpen tilgang i den strukturelle koblingen er x\_ji = s\_j for alle i. Da faller alle målene sammen med markedsandelen, og kundemøtt HHI er lik leddets HHI. Forskjellen oppstår nøyaktig når det finnes bindinger, altså når I\_t > 0. *Status: bevist i teksten; enkel algebra, ikke maskinbevist.*

**Hvilken vekt er riktig?** DKM sin avhengige variabel er salg delt på kostnad. Fordi kostnaden er Σ\_i R\_ji(1 − L\_ji), der R\_ji er salget til kunde i, er 1 − kostnad/salg = Σ\_i (R\_ji/R\_j) L\_ji. Regnskaps-Lerner er altså det *salgsvektede* snittet av Lerner per par. Under Cournot med homogen vare er L\_ji = x\_ji/ε, og da er regnskaps-Lerner nøyaktig s̃\_j/ε. Den riktige forklaringsvariabelen for deres egen avhengige variabel er altså s̃\_j, ikke s^v\_j.

Appendiksen prøver to andre vektinger: enkelt snitt og median over kundene (tabell D.12, s. A9). Begge gir om lag samme koeffisient. Den salgsvektede varianten er ikke prøvd. Koden bekrefter at hovedmålet regnes som forholdet mellom summer, Σ salg / Σ kundenes sektorinnkjøp (`markup_reg_prep.do`). Den salgsvektede varianten er én linje til i samme skript.

**h\_t og deres mål.** DKM bruker ikke entropi. Kjeden fra deres data til K-index er

```latex
e^{-h_t} \;\le\; \mathrm{HHI}^{\text{kunde}}_t = \sum_j s_j\,\tilde s_j \;\ge\; \sum_j s_j\, s^{v(j)}_j
```

e^(−h\_t) og DKM sitt aggregerte mål er begge under kundemøtt HHI, men det er ingen fast ordning mellom dem.

### 2.2 Markup-formelen deres og sats 7

**Cournot.** Når sektoren er en liten del av kundens innkjøp (s^m ≈ 0), gir formelen i appendiks E.2.1 L\_ji = (1 − x\_ji)/σ + x\_ji/ρ. Den er *lineær* i andelen. Det salgsvektede snittet på ledd t blir eksakt

```latex
\bar L_t = \frac{1}{\sigma} + \left(\frac{1}{\rho}-\frac{1}{\sigma}\right)\mathrm{HHI}^{\text{kunde}}_t
\;\ge\; \frac{1}{\sigma} + \left(\frac{1}{\rho}-\frac{1}{\sigma}\right) e^{-h_t} \quad (\rho<\sigma)
```

Sats 7 i Kindex (L̄\_t = HHI^kunde/ε) er grensetilfellet σ → ∞ med ρ = ε: homogen vare innen leddet. Sats 7 er altså et spesialtilfelle av DKM sin Cournot-variant. Den generelle versjonen er like enkel og bør stå i artikkelen.

**Bertrand (deres hovedmodell).** For en gitt kunde er L\_ji = m(x\_ji) med m(x) = 1/(σ\_v − (σ\_v − ρ̃)x), der ρ̃ = ρ(1 − s^m) + η s^m. Funksjonen er stigende og konveks hvis og bare hvis σ\_v > ρ̃. Da gjelder grensen i sats 5 og 7: L̄\_t ≥ m(HHI^kunde) ≥ m(e^(−h\_t)), når m er felles for kundene.

To forbehold følger av deres egne estimater:

- **Markup kan falle med andelen i modellen.** Fem av 29 sektorer har σ\_v < ρ = 2,59: tekstil (2,41), juridiske og tekniske tjenester (1,91), IT (2,49), eiendom (2,34) og andre tjenester (2,35). For kunder der sektoren er en liten del av innkjøpet, sier den estimerte modellen at markup *faller* med innkjøpsandelen. For juridiske tjenester snur det først når sektoren er over 74 % av kundens mellomvarer.

  Funnet er robust i modellen. Med Cournot (tabell F.1) er det de samme fem sektorene, fordi ρ = 2,52. Med kapitalkostnad fra årsregnskapet er det sju (ρ = 2,81), og med felles lønnsandel tolv (ρ = 4,90).

  Men empirien peker motsatt vei. De sju sektorene med lavest σ\_v utgjør den laveste kvartilen i tabell D.8, og fem av dem har σ\_v < ρ. Der er sammenhengen mellom markup og innkjøpsandel *sterkest*: 0,0213 mot 0,00447 i høyeste kvartil. Den reduserte formen sier altså at markup stiger med andelen nettopp der strukturmodellen sier at den faller. Det taler for at fortegnsproblemet kommer fra den nøstede CES-formen, ikke fra virkeligheten. For sats 5 betyr det at monotonisiteten er en antakelse som må sjekkes, men at DKM sine data støtter den i alle sektorgrupper de har sett på.
- **m er ikke felles.** m avhenger av s^m\_vi, som varierer fra kunde til kunde. Grensen må da tas med den laveste m-en, eller kunde for kunde.

### 2.3 Eksempel 1: 2 × 2 med L2s leveringsnekt

Andeler L1 60 %, L2 40 %, X og Y 50 % hver. Bertrand-tallene bruker σ\_v = 4, η = 1,67 og s^m = 1 (leverandørleddet er kundens eneste mellomvare), i tråd med estimatene i tabell 3. Cournot bruker ε = 2 som i grunnlagsartikkelen.

| | Åpen tilgang | L2 nekter X |
| --- | --- | --- |
| h₁ (nats) / e^(−h₁) | 0,673 / 0,510 | 0,250 / 0,779 |
| Leddets HHI | 0,520 | 0,520 |
| Kundemøtt HHI | 0,520 | 0,840 |
| DKM s\_j, L1 / L2 (innkjøpsvektet) | 0,600 / 0,400 | **0,600** / 0,800 |
| Salgsvektet s̃\_j, L1 / L2 | 0,600 / 0,400 | 0,867 / 0,800 |
| Regnskaps-Lerner, Cournot, L1 / L2 | 0,300 / 0,200 | 0,433 / 0,400 |
| Regnskaps-Lerner, DKM-Bertrand, L1 / L2 | 0,384 / 0,326 | 0,546 / 0,468 |
| Leddsnitt Lerner, DKM-Bertrand | 0,361 | 0,515 |
| Grense m(HHI^kunde) / m(e^(−h₁)) | 0,359 / 0,356 | 0,490 / 0,458 |

Tre ting kommer fram:

1. **DKM sitt mål ser ikke at L1 fikk en bundet kunde.** L1 får X for seg selv, men taper andel hos Y. Innkjøpsvektet blir snittet 0,600, som før. Det salgsvektede snittet stiger til 0,867.
2. **Rangeringen snur.** DKM sitt mål sier at L2 har mest makt (0,800 mot 0,600). Begge markup-modellene, også deres egen Bertrand-modell, gir L1 høyest markup. Det salgsvektede målet, som kundemøtt HHI bygger på, rangerer riktig.
3. **Grensene i Kindex holder i deres modell.** Leddsnittet 0,515 ligger over m(HHI^kunde) = 0,490 og m(e^(−h₁)) = 0,458. Bindingen hever grensen med samme faktor e^(I₁) som i sats 7.

*Regnet med `skript/forskning/dkm.py`, ikke maskinbevist.*

### 2.4 Eksempel 2: flaskehalsen i del 5.3

Kjedene (3, 4), (2, 6) og (12, 1) har samme K = 2,485. Alle er symmetriske og har åpen tilgang. Da er innkjøpsandelen 1/n\_t i alle par, og DKM sitt mål, kundemøtt HHI og leddets HHI er like. Ledd 1 selger til ledd 2 (σ\_v = 4, η = 1,67, s^m = 1). Ledd 2 selger til husholdninger med elastisitet 2,98.

| Aktører per ledd | K | Σ L, Cournot ε = 2 | L₁ / L₂, DKM-Bertrand | Σ L, DKM-Bertrand |
| --- | --- | --- | --- | --- |
| (3, 4) | 2,485 | 0,292 | 0,310 / 0,402 | 0,713 |
| (2, 6) | 2,485 | 0,333 | 0,353 / 0,377 | 0,730 |
| (12, 1) | 2,485 | 0,542 | 0,263 / 1,000 | 1,263 |

Rangeringen er den samme i begge modellene: (3, 4) < (2, 6) < (12, 1). K ser de tre som like. Det bekrefter poenget i del 5.3: markup bestemmes ledd for ledd, og K alene skjuler flaskehalsen. DKM sitt funn om at annengrads andeler ikke betyr noe (s. 19), peker samme vei. Monopol mot husholdninger gir L = 1 i deres modell (øvre elastisitet 1), altså ingen indre likevekt. Det er en svakhet ved modellen, ikke ved K-index.

---

## 3. Hva den ene har som den andre mangler

**K-index har, DKM mangler:**

- *Veier og kjede.* DKM ser ett ledd om gangen og samler aldri til et mål for kjeden. K = Σ h\_t og sats 8 har ingen motsvarighet.
- *Lukking.* DKM holder nettverket fast (s. 14). Kindex handler om hva som skjer når lenker stenges: sats 10, 11, 16, 17 og Λ(s).
- *Strukturell kobling.* DKM trenger fullstendige data per par. Kindex gir et tall og intervaller når bare andeler og åpne/stengte lenker er kjent.
- *Robusthet over konkurranseform.* DKM forutsetter én modell. Sats 5 og 7 holder for alle stigende og konvekse m. Men se 2.2: deres estimater bryter forutsetningen i noen sektorer.
- *Entropi og dekomponering.* Skillet mellom H\_t (andeler) og I\_t (bindinger) er ikke i DKM. Deres funn (8 % mot nær 0 %) er i praksis et mål på at I\_t er stor i virkelige nettverk.

**DKM har, K-index mangler:**

- *Estimerte elastisiteter* for 29 sektorer, og en metode for å estimere dem fra andeler og regnskap.
- *Generell likevekt.* Velferd, reallønn og forplantning gjennom input–output-koblinger.
- *Empiri på hele økonomien.* Kindex har ingen estimert sammenheng mellom h\_t og markup.
- *Fordelingen av andeler i virkelige nettverk*: tykk høyre hale og mange par med andel 1.

---

## 4. Sier funnet deres noe om h\_t og markup?

Indirekte ja, direkte nei.

**Det som støtter Kindex.** Under åpen tilgang er innkjøpsandelen lik markedsandelen. DKM finner at innkjøpsandelen forklarer markup *gitt* markedsandelen. Det er den foretaksvise motsvarigheten til påstanden i sats 7 om at bindinger (I\_t) hever markup utover det H\_t sier. Funnet at annengrads andeler ikke betyr noe, støtter at markup bør måles per ledd (h\_t), ikke per vei.

Appendiksen gir tre tall til som peker samme vei:

- Modellens markup per par minus markup mot husholdninger korrelerer 0,31 med innkjøpsandelen (figur F.2, s. A15).
- Foretak med høy snittandel som selger mest til andre foretak, har median markup rundt 1,36, mot rundt 1,30 ellers (figur F.1, s. A14–A15).
- Par der markup faller når diskriminering forbys, har median innkjøpsandel 0,35. Par der den stiger, har 0,01 (figur G.1, s. A20).

Ingen av tallene er et mål på kundekonsentrasjon. Appendiksen har ingen HHI per kunde, ingen entropi og ingen fordeling over kunder av hvor konsentrert innkjøpet er. Det nærmeste er fordelingen av andeler per par (figur 1 og D.1) og stabiliteten i tabell D.3.

**Det som ikke er testet.**

- De tester ikke h\_t, e^(−h\_t) eller kundemøtt HHI på ledd- eller sektornivå. De tester et foretaksvist snitt med en annen vekt.
- Effekten er liten: 1,5 prosentpoeng per standardavvik.
- De tester realiserte strømmer, ikke den strukturelle koblingen. Kindex sitt strukturelle nivå med åpen tilgang ville gitt innkjøpsandeler lik markedsandeler. DKM viser at det er langt fra virkeligheten (8 % mot nær 0). For markup er det derfor realisert nivå som teller. Strukturelt h\_t med åpen tilgang vil overvurdere valget kundene har, kraftig.
- Kjøpermakt-speilingen i del 7.3 får ingen empirisk støtte (fotnote 12). Testen kan ikke etterprøves, men den teoretiske kanalen finnes i appendiks E.1.

---

## 5. Kan metoden eller datatypen brukes i den empiriske testen?

### 5.1 Datatypen

Ja. Data per par er nøyaktig det realisert nivå og friksjonsnivå i Kindex trenger. Fra slike data kan man regne

- realisert h\_t = Σ\_i c\_i H(p(·|i)) for hver sektor mot hver kundesektor,
- I\_t = H\_t − h\_t,
- friksjonsmatrisen Â etter sats 20,
- og avstanden mellom realisert og strukturelt K.

**Forslag til test i DKM-stil, men med Kindex-målene.**

1. *Foretaksnivå.* Regnskaps-Lerner (1 − kostnad/salg) mot salgsvektet s̃\_j, med markedsandelen som kontroll. Sammenlign med DKM sin vekting. Avsnitt 2.1 gir en ren prediksjon: under Cournot skal s̃\_j vinne.
2. *Ledd- eller sektornivå.* Snitt-Lerner mot H\_t og I\_t hver for seg. Hypotesen i sats 7 er at I\_t har positiv koeffisient gitt H\_t.
3. *Grensen.* Ligger snitt-Lerner over m(e^(−h\_t)), med DKM sine σ\_v-estimater? Det er en direkte test av sats 7 som ulikhet.
4. *Lukking.* Bruk hendelser der lenker forsvinner (konkurs, oppkjøp, eksklusivavtaler). DKM gjør ikke dette, og det er her Kindex er ny.

Metoden deres (ikke-lineære minste kvadrater på regnskapsidentiteten) kan brukes for å få elastisiteter. Den krever konstant skalautbytte og ingen faste kostnader. Det er sterke antakelser.

### 5.2 Hva i replikasjonspakken kan brukes direkte

Koden er kort (om lag 2 800 linjer) og skrevet for ett datasett med kolonnene selger, kjøper, år og salgsverdi, pluss regnskap per foretak. Stiene er hardkodet til en Windows-maskin. Tabellnumrene i `readme.txt` følger en eldre versjon av artikkelen.

| Skript | Hva det gjør | Bruk for K-index |
| --- | --- | --- |
| `markup_reg_prep.do` | Andel per par innen sektor (tosiffer, firesiffer, med og uten import), snitt over kunder som forholdet mellom summer, enkelt snitt og median, annengrads andeler, relasjonsalder, markedsandel | Direkte. Legg til salgsvektet s̃\_j og H(·\|kunde) per kunde. Da får man h\_t, I\_t og kundemøtt HHI fra de samme mellomresultatene. |
| `regressions.do` | `reghdfe` med faste effekter for foretak og år, klynger på sektor × år, og instrumentet `ivreghdfe` | Direkte som mal for tester på foretaksnivå (avsnitt 5.1, punkt 1). |
| `setup.m` | Glissen matrise V\_ij (selger × kjøper), andeler per par innen sektor, sektorens andel av kundens innkjøp, markup per par fra estimatene | Direkte. Matrisen er det Kindex trenger for realisert h\_t og for friksjonsmatrisen i sats 20. |
| `rank_correlations.m` | Spearman- og Pearson-korrelasjon per kunde mellom leverandørenes andel og deres størrelse | Direkte. Lav korrelasjon viser at bindingene er parspesifikke, altså at I\_t ikke bare speiler H\_t. |
| `markov.do` | Overgangsmatriser for andeler mellom kvintilgrupper fra år til år | Direkte, for å vise hvor stabil h\_t og I\_t er over tid. |
| `estimation.R` | Ikke-lineære minste kvadrater på kostnadsidentiteten, Bertrand og Cournot, bootstrap på foretak | Bare der det finnes regnskap per selger. Med priser per par er det unødvendig: da kan elastisiteten estimeres fra prisene. |
| `equalize_price.m` og løserne | Kontrafaktisk likevekt med «hat-algebra» | Ikke direkte. Kindex sine kontrafaktiske endringer er lukking av lenker, ikke ensretting av priser. |

**Instrumentet.** Ideen kan overføres. DKM bruker kundenes kjøp fra konkurrentene som kilde til variasjon i andelen. I sluttseddeldataene er motstykket på kjøpersiden mottakets kjøp fra *andre* fartøy, eller fartøyets salg til *andre* mottak. Eksklusjonen må begrunnes på nytt, fordi begge følger størrelse.

**For sluttsedlene trengs mindre enn DKM brukte.** Med pris per par kan man regressere prisen direkte på andelen, med faste effekter for art × dato × sted. Det trengs ingen regnskapsmarkup og ingen kostnadsidentitet. Det er en sterkere test enn deres, og den svarer på kritikken de selv reiser (s. 14 og 29).

### 5.3 Hva finnes i Norge?

**Ingen full motsvarighet funnet.** Vi har ikke funnet noe norsk register over salg mellom alle foretak, slik som den belgiske årlige kundelisten for mva. Mva-meldingen har ikke motpart per transaksjon, så vidt vi har funnet.

**E-faktura fra 2027.** Fra 1. januar 2027 skal bokføringspliktige sende e-faktura (EHF/Peppol) når de selger til andre bokføringspliktige som er registrert i ELMA. Det skaper strukturerte fakturadata med selger, kjøper, beløp og ofte pris og mengde per linje. Vi har ikke funnet at dataene skal rapporteres til Skatteetaten eller SSB. Dette er en mulig fremtidig kilde, ikke en kilde i dag.

**Sluttsedler fra Fiskeridirektoratet: det beste norske tilfellet.** Det åpne datasettet «fangstdata (seddel) koblet med fartøydata» har én rad per varelinje på hver landings- og sluttseddel fra 2000. Feltene omfatter

- fartøy (Fartøy ID og registreringsmerke), altså selgeren,
- mottaker/kjøper (organisasjonsnummer, «Mottaker ID») og mottaksstasjon,
- art, kvantum og dato,
- *pris per måleenhet* for kjøper og for fisker, og beløp.

Det er data per par *med priser*. Det er nettopp det DKM mangler og kaller sin største svakhet (s. 14, 29). Tre forbehold fra dokumentasjonen og loven:

- «Mottaker ID» er ikke komplett utfylt og har ikke vært kvalitetssikret historisk. Kravet om at den alltid oppgis, er nyere.
- Førstehåndssalg skal gå gjennom eller godkjennes av et fiskesalgslag (fiskesalslagslova). Lagene fastsetter minstepriser, og pelagisk fisk selges på auksjon. Prisdannelsen er dermed regulert, og konkurranseformen er ikke DKM sin.
- Leddet er fisker → mottak. Her er det kjøperne som kan ha makt. Testen blir derfor av kjøpermakt-speilingen i del 7.3, med g\_t og kjøper-HHI. Det er nettopp den DKM ikke fant støtte for (fotnote 12). Mottak må slås sammen til konsern før analysen.

Testen blir da: faller prisen fiskeren får, med mottakets andel av fartøyets salg, gitt art, dato og sted? Faller den mer der h\_t (kjøpersiden) er lav? Med priser per par kan dette testes direkte, ikke bare gjennom regnskapsmarkup.

**Eksportdata.** Bernard, Moxnes og Ulltveit-Moe (2018) bruker norske tolldata med identitet på både eksportør og utenlandsk kjøper. Det er data per par, men bare over grensen. Det kan dekke leddet eksportør → utenlandsk kjøper i sjømatkjeden.

---

## 6. Konsekvenser for doktorgradsplanen

**Må siteres og posisjoneres mot.**

- DKM (2022) som kilden til antakelsen bak sats 7: markup per kunde bestemt av innkjøpsandelen. Sats 7 må presenteres som en *entropigrense på et kjent mål*, ikke som en ny modell for markup.
- Atkeson og Burstein (2008) for markup-formen. Cournot-raden i tabellen i del 4.1 er grensetilfellet σ → ∞ av den nøstede formen.
- Alviarez mfl. (2023) for makt på begge sider. Den er relevant for del 7.3.

**Må tones ned.**

- «Hvert slikt tall gir en nedre grense for markup ... under enhver konkurranseform der markup er stigende og konveks.» Påstanden er riktig, men DKM sin estimerte modell bryter forutsetningen i fem til tolv sektorer, avhengig av spesifikasjon. Deres reduserte form støtter den likevel, også i de samme sektorene (tabell D.8). Teksten bør si at monotonisiteten er en antakelse, og vise til at den har empirisk støtte.
- Del 7.3 om kjøpermakt bør ikke påstå at speilingen er empirisk relevant før den er testet. DKM fant ikke støtte, men testen deres står bare i en fotnote og kan ikke etterprøves. Appendiks E.1 gir den teoretiske kanalen, og den bør siteres.
- Strukturelt nivå med åpen tilgang bør ikke brukes som anslag på markup. DKM viser at virkelige nettverk er glisne (median 2 leverandører per sektor), så realisert I\_t er stor.

**Kan styrkes.**

- Skriv inn den generelle Cournot-formen fra avsnitt 2.2, med henvisning til DKM appendiks E.2.1. Den gjør sats 7 til en eksakt likhet for nøstet CES, med e^(−h\_t) som grense.
- Skriv inn resultatet i avsnitt 2.1: kundemøtt HHI er det salgsvektede snittet av innkjøpsandeler, og den vekten er riktig for regnskaps-Lerner. Det er et konkret, lite bidrag også til DKM sin litteratur.

---

## 7. Dom: middels

**Begrunnelse.**

- *Høyt overlapp i økonomien bak sats 7.* Antakelsen «konkurranse per kunde, markup stiger i innkjøpsandelen» er DKM sin. De har modellen, estimatene og empirien. En leser som kjenner DKM, vil se sats 7 som Atkeson–Burstein per kunde, slått sammen med Jensen og HHI ≥ e^(−H).
- *Ingen overlapp i det som bærer avhandlingen.* DKM har ikke entropi, veier, K, kjederegelen, strukturell kobling, lukking, Λ eller identifikasjon av friksjon. Ingenting i artikkelen tar fra Kindex sine satser om lukking og dekomponering.
- *Kindex sier noe DKM ikke sier.* Vektingen i avsnitt 2.1 og eksempel 1 viser at deres aggregering kan rangere leverandører feil. Det er et lite, men ekte bidrag.
- *Empirisk er DKM en mal.* Datatypen deres er den Kindex trenger, og det meste av dataforberedelsen i replikasjonspakken kan brukes direkte. I Norge finnes datatypen for førstehåndsomsetning av fisk, med priser, som DKM ikke har.

Appendiksen endrer ikke dommen. Den styrker DKM som empirisk støtte for antakelsen i sats 7, og den svekker innvendingen om at markup kan falle med andelen.

Overlappet blir høyt bare hvis avhandlingen selger sats 7 som ny økonomi. Det må den ikke gjøre.

---

## Referanser

- Alviarez, V., M. Fioretti, K. Kikkawa og M. Morlacco (2023): «Two-Sided Market Power in Firm-to-Firm Trade», NBER Working Paper 31253. [doi:10.3386/w31253](https://doi.org/10.3386/w31253). Verifisert via Crossref.
- Atkeson, A. og A. Burstein (2008): «Pricing-to-Market, Trade Costs, and International Relative Prices», *American Economic Review* 98(5), 1998–2031. [doi:10.1257/aer.98.5.1998](https://doi.org/10.1257/aer.98.5.1998). Verifisert via Crossref.
- Bernard, A. B., A. Moxnes og K. H. Ulltveit-Moe (2018): «Two-Sided Heterogeneity and Trade», *Review of Economics and Statistics* 100(3), 424–439. [doi:10.1162/rest\_a\_00721](https://doi.org/10.1162/rest_a_00721). Verifisert via Crossref.
- De Loecker, J. og F. Warzynski (2012): «Markups and Firm-Level Export Status», *American Economic Review* 102(6), 2437–2471. [doi:10.1257/aer.102.6.2437](https://doi.org/10.1257/aer.102.6.2437). Verifisert via Crossref.
- Dhyne, E., A. K. Kikkawa og G. Magerman (2022): «Imperfect Competition in Firm-to-Firm Trade», *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013). Verifisert via Crossref. Lest i åpen kopi: [orbi.umons.ac.be](https://orbi.umons.ac.be/bitstream/20.500.12907/43017/1/jvac013.pdf), verifisert via URL (svarer, PDF lastet ned og lest).
- Dhyne, E., A. K. Kikkawa og G. Magerman (2022): «Online Appendix for Imperfect Competition in Firm-to-Firm Trade» og replikasjonspakke (Stata, Matlab, R), tilleggsmateriale til artikkelen over. Lastet ned av eieren og lest som lokale kopier. Verifisert mot filene: tittel, forfattere, tidsskrift og filnavn (`jvac013_…`) stemmer med artikkelen, som er verifisert via Crossref. Vi har ikke funnet en offentlig URL vi kan kontrollere.
- Kikkawa, A. K., G. Magerman og E. Dhyne (2019): «Imperfect Competition in Firm-to-Firm Trade», NBB Working Paper 363. [nbb.be](https://www.nbb.be/doc/ts/publications/wp/wp363en.pdf). Verifisert via URL (svarer, PDF lastet ned; brukt til å kontrollere symbolene).
- Fiskeridirektoratet: «Åpne data: fangstdata (seddel) koblet med fartøydata». [fiskeridir.no](https://www.fiskeridir.no/Tall-og-analyse/AApne-data/Fangstdata-seddel-koblet-med-fartoeydata). Verifisert via URL. Feltbeskrivelsen er fra dokumentet «Samansette driftsdata for fangst (setel) og fartøy», per 12.12.2023, lastet ned fra samme side og lest.
- Lov om førstehandsomsetning av viltlevande marine ressursar (fiskesalslagslova), LOV-2013-06-21-75. [lovdata.no](https://lovdata.no/dokument/NL/lov/2013-06-21-75). Verifisert via URL.
- Skatteetaten: «Plikt til å sende e-faktura fra 1. januar 2027». [skatteetaten.no](https://www.skatteetaten.no/bedrift-og-organisasjon/starte-og-drive/rutiner-regnskap-og-kassasystem/pliktig-efaktura/). Verifisert via URL (svarer, lest).
