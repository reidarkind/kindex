# Overlapp: Gans (2007) og K-index

*Notat til litteratursøket (`litteratursok_nyhet.md`). Skrevet 10. desember 2026, oppdatert 11. desember mot den publiserte versjonen.*

## Hva vi har lest

**Versjon.** Vi har lest den publiserte artikkelen i full tekst: *Journal of Law and Economics* 50(4), november 2007, s. 661–681. Sidetall, likninger og proposisjoner under viser til den. Vi har også lest arbeidsnotatet fra 11. november 2006 (hentet fra Gans' gamle nettside via Internet Archive) og sammenlignet.

**Forskjeller mellom arbeidsnotat og artikkel.** Proposisjonene, antakelsene, eksemplene og tabellene er de samme. Forskjellene er språklige, pluss tre ting:

- Likningene er nummerert om. Lerner-likningen for et par heter (4) i arbeidsnotatet og (3) i artikkelen. Likningen for kjeden uten integrasjon, (5) i arbeidsnotatet, har ikke nummer i artikkelen.
- Den prosentvise økningen i kontrakts-VHHI for Exxon–Mobil er 9,6 % i arbeidsnotatet og 9,4 % i artikkelen. Artikkelen har rett: (1953 − 1786)/1786 = 9,35 %.
- Innledningen lister fem funn i stedet for fire og en avslutning.

Ingen av våre utregninger påvirkes. Tallene i del 2 er derfor uendret.

**Arbeider rundt.** Vi har lest de delene av Hendricks og McAfee (2010) og Shi og Chavas (2010, 2011) som omtaler Gans. Ingen av dem kritiserer formelen hans. Shi og Chavas utvider den til differensierte varer. Hendricks og McAfee påpeker at kontraktsmodellen hans ikke har noen forvridning i engrosleddet. Chavas og Shis notat nr. 551, som sammenligner med Gans direkte, har vi ikke fått lastet ned.

## 1. Gans' modell og mål

### 1.1 Kontraktsmodellen (del 2, s. 665–668)

**Oppsett.** N foretak. Hvert foretak i kan være aktivt både oppstrøms og nedstrøms. s\_i er nedstrømsandelen og σ\_i oppstrømsandelen. Sluttvaren er homogen, med etterspørsel P(Q). Det finnes bare to ledd. Integrasjon betyr at samme foretak har andeler på begge ledd. q\_ij er kvantumet j leverer til i, og q\_ii er intern leveranse.

**Atferd.** Hvert par (i, j) forhandler bilateralt om kvantum og et fast beløp (Nash-forhandling, passive oppfatninger). Utfallet er *bilateralt effektivt*: paret maksimerer felles profitt gitt de andre kontraktene. Dette er de Fontenay og Gans' modell.

**Lerner for et par, likning (3), s. 667:**

```latex
\frac{P - \partial c_i/\partial q_{ij} - \partial C_j/\partial q_{ij}}{P} = \frac{1}{\varepsilon}\,(s_i + s_j)
```

Forvridningen i leveransen fra j til i avhenger bare av *nedstrømsandelene* til de to. Er j en ren oppstrømsaktør, er s\_j = 0, og forvridningen er s\_i/ε, som i vanlig Cournot.

**Proposisjon 1 (s. 667).** Volumvektet snitt-Lerner over hele kjeden er

```latex
\bar L = \frac{1}{\varepsilon}\sum_i s_i\Big(s_i + \sigma_i - \frac{q_{ii}}{Q}\Big)
       = \frac{1}{\varepsilon}\,\mathrm{HHI} + \frac{1}{\varepsilon}\sum_i s_i\Big(\sigma_i - \frac{q_{ii}}{Q}\Big).
```

**Korollar 1 og definisjonen (s. 667–668).** Anta at integrerte foretak dekker eget behov internt først: q\_ii = min{s\_i, σ\_i}·Q. Da er

```latex
\bar L = \frac{1}{\varepsilon}\,\mathrm{VHHI}, \qquad \mathrm{VHHI} \equiv \sum_{i=1}^{N} s_i \max\{s_i, \sigma_i\}.
```

Det er Gans' vertikale HHI. Den ligger mellom 0 og 10 000, akkurat som HHI.

**Hva målet avhenger av.** Beviset (tillegg, s. 675–676) summerer likning (3) over alle par. Leddet med s\_j summerer seg til (σ\_j − q\_jj/Q)·s\_j. Hvem som handler med hvem mellom *ulike* foretak, faller altså ut. VHHI er en funksjon av andelene på to ledd og av hvem som er integrert. Den avhenger ikke av koblingen.

### 1.2 Hva modellen sier om integrasjon og ledd (del 3, s. 668–671)

- **Uten integrasjon er VHHI lik nedstrøms HHI.** Oppstrøms struktur betyr ingenting for sluttprisen. Fusjoner mellom rene oppstrømsaktører endrer ikke VHHI.
- **Integrerte netto-leverandører (σ\_i > s\_i) løfter VHHI over HHI.** Integrerte netto-kjøpere gjør det ikke.
- **Vertikal fusjon.** Fire like oppstrømsaktører og ti like nedstrømsaktører gir VHHI = 1000. Fusjonerer én oppstrøms og én nedstrøms, blir VHHI = 1150. Andelene på hvert ledd er uendret.
- **Flere ledd.** Modellen har to ledd. Gans generaliserer ikke til T ledd.

### 1.3 Successiv Cournot (del 4, s. 671–673)

Med lineære priser og Cournot på begge ledd (Salinger 1988) får Gans en annen indeks, proposisjon 2 (s. 672):

```latex
\varepsilon\cdot\mathrm{VHHI}^{C} = \sum_j \sigma_j^2 + \sum_i s_i^2 - \frac{1}{Q}\sum_j q_{jj}\,s_j + \frac{1}{Q^2}\sum_j\sum_{i\neq j} q_{ij}^2 .
```

Det er HHI oppstrøms pluss HHI nedstrøms, minus et ledd for intern handel, pluss kvadratsummen av den eksterne handelen. *Det siste leddet avhenger av koblingen.* To monopoler i serie gir 3/ε (s. 672). Korollar 2 (s. 672) erstatter q\_ij med en proporsjonal fordelingsregel, slik at indeksen igjen bare trenger andeler.

Merk: faktoren 1/ε mangler på siste ledd i korollar 2. Feilen står både i arbeidsnotatet og i artikkelen. Beviset (s. 679) er ikke konsistent: på midterste linje står siste ledd innenfor 1/ε, på første og siste linje utenfor. Det er altså en trykkfeil som har overlevd korrekturen, ikke en annen formel.

### 1.4 Terskeltesten (s. 661, 668, 670–671, 674)

Gans foreslår å bruke VHHI med de samme tersklene som DOJ bruker for HHI: under 1000 ukonsentrert, 1000–1800 moderat, over 1800 høy, og grenser for endringen på 100 og 50 punkter. Han begrunner det med at VHHI har samme skala som HHI og samme tolkning: snitt-Lerner ganger ε. Han regner ikke ut nye terskler.

**Anvendelse (del 5, s. 673–674, tabell 1 og 2).** Exxon–Mobil i California, med andeler fra Hendricks og McAfee. VHHI (kontrakt) går fra 1786 til 1953, VHHI (Cournot) fra 1963 til 2103. Begge bryter tersklene. Salg av Exxons detaljistledd gir minst økning i kontrakts-VHHI (1833). Vi har regnet etter tallene: med tabell 1 får vi 1791 og 1964. Avviket skyldes trolig avrunding i tabellen.

**Regnefeil i artikkelen.** I eksempel 2 på s. 670 (åtte nedstrømsaktører à 10 % og én à 20 %) oppgir Gans nedstrøms HHI = 1300 og VHHI fra 1300 til 1400. Med de oppgitte andelene er HHI 1200, og VHHI går fra 1200 til 1300. Økningen på 100 og konklusjonen står seg. Eksempel 3 på s. 671 har samme feil: nedstrøms HHI går fra 1000 til 1200, ikke 1300, og VHHI fra 1150 til 1300, ikke 1400. Endringene blir da 200 og 150, ikke 300 og 250. Gans' poeng, at VHHI stiger mindre enn HHI, står seg. Feilene står både i arbeidsnotatet og i artikkelen. De er ikke rettet.

## 2. Formelt forhold til K-index

### 2.1 Ingen av målene er et spesialtilfelle av det andre

- **Kontrakts-VHHI** er en funksjon av (s, σ, hvem som er integrert). K er en funksjon av andelene og tilgangsmatrisen A. VHHI bruker ikke A. K bruker ikke eierskap.
- **Uten integrasjon** er VHHI = HHI på nedstrømsleddet. Det er Rényi-2-motstykket til h\_T = H\_T. K har i tillegg h\_1, …, h\_(T−1). Gans sier at disse ikke betyr noe for prisen i hans modell.
- **Cournot-VHHI uten integrasjon og med åpen tilgang** blir (sats 4 i grunnlagsartikkelen gir Σ q\_ij²/Q² = HHI₁·HHI₂):

```latex
\varepsilon\cdot\mathrm{VHHI}^{C} = \mathrm{HHI}_1 + \mathrm{HHI}_2 + \mathrm{HHI}_1\,\mathrm{HHI}_2 .
```

Siste ledd er sti-HHI, altså Rényi-2-versjonen av e^(−K). Med sats 3 brukt på hvert ledd og på veiene får vi en ny nedre grense:

```latex
\varepsilon\cdot\mathrm{VHHI}^{C} \;\ge\; e^{-H_1} + e^{-H_2} + e^{-K}.
```

Det er den nærmeste formelle broen. Gans' Cournot-indeks *inneholder* et veimål, men i Rényi-2-form og som ett av tre ledd.

- **Gans bruker ikke kundemøtt konsentrasjon.** Sats 7 i grunnlagsartikkelen bruker kundemøtt HHI, et snitt over kunder. Gans' kobling går inn som Σ (q\_ij/Q)², en ubetinget kvadratsum. Sats 7 forutsetter Cournot per kunde. Gans' Cournot-modell har også priser per kunde (bevis for proposisjon 2), men forvridningen per par blir (σ\_j + s\_i + q\_ij/Q)/ε. Det er ikke det samme som sats 7.

### 2.2 Regneeksempler

Alle tall er regnet med ε = 2 der markup inngår. Skriptene er `skript/forskning/gans_k.py` og `skript/forskning/em.py`.

**A. 2 × 2-eksemplet (L1 60 %, L2 40 %; X og Y 50 % hver; ingen integrasjon).**

| | K | e^K | h₁ | HHI-kunde | VHHI kontrakt | ε·VHHI Cournot |
| --- | --- | --- | --- | --- | --- | --- |
| Åpen tilgang | 1,366 | 3,92 | 0,673 | 0,520 | 0,500 | 1,280 |
| L2 nekter å levere til X | 0,943 | 2,57 | 0,250 | 0,840 | 0,500 | 1,440 |

Kontrakts-VHHI ser ingenting: ingen er integrert, og nedstrømsandelene er uendret. Cournot-VHHI stiger, i samme retning som K faller.

**B. Lukking mellom to små (andeler 78,8/21,2 % og 78,6/21,4 %; lenken liten–liten stenges).**

| | K | HHI-kunde | VHHI kontrakt | ε·VHHI Cournot |
| --- | --- | --- | --- | --- |
| Åpen tilgang | 1,036 | 0,666 | 0,664 | 1,771 |
| Liten–liten stengt | 0,977 | 0,690 | 0,664 | 1,750 |

Her *faller* Cournot-VHHI når en lenke stenges. Den arver sti-HHIs feil (grunnlagsartikkelen del 3.2): kvadratsummen over lenker belønner at volumet spres, ikke at kundene har valg. K og kundemøtt HHI sier begge at kjeden ble mer konsentrert. Forbehold: proposisjon 2 er en likevektsidentitet. Å sette inn strømmer fra en annen struktur er bruk av indeksen som screeningmål, slik Gans selv foreslår, ikke en likevektsberegning.

**C. Flaskehalsen i del 5.3 (symmetriske ledd, åpen tilgang, ingen integrasjon).**

| Aktører per ledd | K | Σ HHI\_t/ε (eksakt) | K-grensen | VHHI kontrakt / ε | VHHI Cournot / ε |
| --- | --- | --- | --- | --- | --- |
| (3, 4) | 2,485 | 0,292 | 0,289 | 0,125 | 0,333 |
| (2, 6) | 2,485 | 0,333 | 0,289 | 0,083 | 0,375 |
| (12, 1) | 2,485 | 0,542 | 0,289 | 0,500 | 0,583 |

Kontrakts-VHHI ser bare nedstrømsleddet. Cournot-VHHI rangerer som den eksakte summen og ser flaskehalsen, som K ikke gjør. Differansen mellom Cournot-VHHI og den eksakte summen er HHI₁·HHI₂/ε = e^(−K)/ε = 0,042 i alle tre. Her er det altså K som skiller dem fra hverandre i Gans' indeks, og K som er konstant.

**D. Gans' egne vertikale eksempler (s. 670), regnet i K.** Fire oppstrømsaktører à 25 %. Den integrerte nedstrømsaktøren kjøper bare internt, slik korollar 1 antar. I K er det en binding: kolonnen til den integrerte er stengt for de tre andre oppstrømsaktørene.

| | ΔVHHI (Gans) | K før → etter | ΔK | HHI-kunde før → etter |
| --- | --- | --- | --- | --- |
| Eks. 1: ti à 10 %, én av dem integrerer | +150 | 3,689 → 3,532 | −0,157 | 0,250 → 0,333 |
| Eks. 2: åtte à 10 % + én à 20 %, 20 %-aktøren integrerer | +100 | 3,550 → 3,175 | −0,375 | 0,250 → 0,437 |

**Rangeringen snur.** Gans sier at eksempel 2 er minst skadelig, fordi den integrerte bare er en liten netto-leverandør (5 % ekstern salg mot 15 %). K sier at eksempel 2 er mer enn dobbelt så skadelig, fordi de tre andre oppstrømsaktørene mister tilgang til 20 % av markedet, ikke 10 %. Gans måler *utnytting av forhandlingsmakt* hos en integrert leverandør. K måler *tapte veier*, altså kundelukking. I Gans' kontraktsmodell finnes ikke kundelukking som kanal, fordi oppstrøms struktur ikke påvirker prisen.

**E. Eksklusivitet uten eierskap.** Samme struktur som eksempel 1, men nedstrømsaktøren binder seg til én leverandør ved kontrakt, uten fusjon.

| | K | VHHI kontrakt | ε·VHHI Cournot |
| --- | --- | --- | --- |
| Åpen tilgang | 3,689 | 1000 | 0,375 |
| Eksklusiv kontrakt | 3,532 | 1000 | 0,383 |
| Integrasjon med internt kjøp | 3,532 | 1150 | 0,363 |

Tre mål, tre svar. K behandler kontrakt og eierskap likt. Kontrakts-VHHI ser bare eierskap. Cournot-VHHI ser begge, men med motsatt fortegn: kontrakten øker forvridningen, integrasjonen fjerner en dobbel margin og senker den. For eksempel 2 er tallene 0,400 → 0,434 (kontrakt) og 0,400 → 0,354 (integrasjon).

### 2.3 Svar på de fire spørsmålene

1. **Definisjon.** VHHI = Σ s\_i max{s\_i, σ\_i}, med s nedstrøms- og σ oppstrømsandel. Den er snitt-Lerner i kjeden ganger ε, under bilateralt effektive forhandlinger og antakelsen om at integrerte dekker eget behov først.
2. **Integrasjon og ledd.** Integrasjon går inn gjennom σ\_i for foretak som er aktive på begge ledd. Bare netto-leverandører løfter indeksen. Modellen har to ledd, ikke flere.
3. **Kobling til markup og velferd.** Direkte: VHHI/ε er volumvektet snitt-Lerner (proposisjon 1, korollar 1). Lerner tolkes som mål på velferdstap. Det er ingen kronebrøk eller konsumentoverskudd.
4. **Terskel.** DOJs HHI-terskler (1000/1800 og 100/50) brukt direkte på VHHI.

**Er målet en funksjon av andeler og integrasjon, eller av koblingen?** Kontrakts-VHHI: bare andeler og integrasjon. Koblingen mellom ulike foretak faller ut i beviset. Cournot-VHHI: også av koblingen, gjennom Σ q\_ij², men korollar 2 fjerner den igjen med en fast fordelingsregel.

**Fanger det eksklusivitet uten eierskap?** Kontrakts-VHHI: nei, per konstruksjon. Cournot-VHHI: ja, i prinsippet, men ikke monotont (eksempel B).

## 3. Hva hver side har som den andre mangler

**K-index har, Gans mangler:**

- Vilkårlig mange ledd, med eksakt deling i h\_t (sats 1–2).
- En eksplisitt kobling under kjente bindinger (tilgangsmatrisen og maks-entropi). Bindinger som ikke er eierskap, vises.
- Monotonisitet under lukking (sats 11). Cournot-VHHI har den ikke.
- Lukkingspotensialet Λ(s) og tilgangskanalen med kronetall (del 6.6 og 7).
- Grenser som holder på tvers av konkurranseformer (sats 5).

**Gans har, K-index mangler:**

- **En modell der integrasjon i seg selv skaper markedsmakt**, uten at noen lenke stenges. K straffer ikke integrasjon uten lukking (del 6.2). Gans gjør det for netto-leverandører. Det er et motsatt syn på samme sak, og fagfeller vil spørre hvorfor K ser bort fra det.
- **En modell der oppstrøms konsentrasjon ikke betyr noe.** Med ikke-lineære, forhandlede kontrakter blir h\_1 irrelevant for sluttprisen. Det undergraver sats 7 og 8 for oppstrømsledd i markeder med slike kontrakter.
- **Effektivitetsgevinsten ved integrasjon i samme indeks** (Cournot-VHHI). K holder den utenfor som en egen kreditt (del 6.2 og 6.4).
- **Likhet med en eksakt markup**, ikke bare en nedre grense.
- **Samme skala som HHI**, slik at DOJs terskler kan brukes direkte.

## 4. Konsekvenser for doktorgradsplanen

**Grunnlagsartikkelen må sitere og posisjonere seg mot:**

- Gans (2007) som det første vertikale konsentrasjonsmålet med terskeltest.
- Hendricks og McAfee (2010) som det andre, for bilateralt oligopol.
- Shi og Chavas (2011) som empirisk bruk av VHHI.

Posisjoneringen bør ha to setninger. (1) Gans måler forvridning som følger av *eierskap* under en bestemt kontraktsmodell. K måler *tilgang* uavhengig av om bindingen er eierskap eller kontrakt. (2) Gans' Cournot-indeks inneholder et Rényi-2-veimål, men den er ikke monoton under lukking. K er det.

**Påstander som bør tones ned:**

- «Ingen av arbeidene over gjør dette» (`litteratursok_nyhet.md`): Gans' Cournot-indeks bruker strømmene mellom foretak. Påstanden må gjelde *entropi over veier med flere enn to ledd og en eksplisitt binding*, ikke at koblingen er brukt.
- «Bindinger endrer ikke andelene, så leddvis HHI ser ingenting» (del 6.3): riktig for leddvis HHI, men en fagfelle vil peke på Gans' VHHI, som ser vertikal integrasjon uten at andelene endres. Nevn Gans eksplisitt og si at han fanger eierskap, ikke kontrakter.
- Sats 7 og 8 bør få et tydelig forbehold: de gjelder lineære priser. Under bilateralt effektive kontrakter (Gans' modell, del 6.5 i grunnlagsartikkelen) betyr oppstrøms konsentrasjon ingenting for sluttprisen.
- Del 6.2 («K-index straffer ikke integrasjonen») bør nevne at Gans' kontraktsmodell kommer til motsatt konklusjon for integrerte netto-leverandører.

**Kan metoden eller dataene brukes empirisk?**

- Exxon–Mobil-tabellen (tabell 1) er et ferdig datasett med andeler på to ledd. K med åpen tilgang går fra 3,812 til 3,586 (ΔK = −0,226). Etter salg av raffinerier blir K 3,683, etter salg av detaljistleddet 3,715. K rangerer altså også detaljistsalg som best, som Gans' kontrakts-VHHI. Uten data om hvem som handler med hvem, sier dette bare noe om H\_t.
- En god empirisk test er et *kappløp mellom målene*: forklarer h\_t eller ΔK priser eller marginer bedre enn VHHI? Shi og Chavas (2011) regresserte frøpriser på VHHI-varianter. Samme design kan få K som konkurrerende forklaringsvariabel.
- Det skarpeste skillet er eksempel D og E: saker der en stor kunde bindes eksklusivt, med og uten eierskap. Der spår K og VHHI motsatt. Finnes det data på slike saker, er det en ren test.

## 5. Dom

**Middels.**

Begrunnelse:

- Gans er nærmest i *formål*: et konsentrasjonsmål for vertikale kjeder, utledet fra Lerner, med terskeltest. Det må siteres, og K-index må forklare hvorfor den er annerledes.
- Gans er *ikke* nær i *matematikk eller mekanisme*. Kontrakts-VHHI er ikke et veimål og ser ikke bindinger mellom uavhengige foretak. Den har to ledd. Cournot-VHHI har et Rényi-2-veiledd, men det er ett ledd av tre, er ikke monotont under lukking, og fjernes i korollar 2.
- Den farligste innvendingen er ikke at Gans har gjort det samme. Den er at Gans' kontraktsmodell sier at oppstrøms konsentrasjon og eksklusivitet mellom uavhengige foretak ikke påvirker sluttprisen. Da må K-index begrunne hvorfor forbrukerne skulle bry seg om h\_1. Svaret finnes i grunnlagsartikkelen (tilgangskanalen i del 7 og lineære priser i del 5), men det må sies eksplisitt og med Gans som motpart.
- Regneeksempel D gir K-index et konkret salgsargument: i Gans' egne eksempler rangerer K motsatt, og forskjellen kan forklares med kundelukking.

## Referanser

- Gans, J. S. (2007): «Concentration-Based Merger Tests and Vertical Market Structure», *Journal of Law and Economics* 50(4), 661–681. [doi:10.1086/519819](https://doi.org/10.1086/519819). Verifisert via Crossref. Lest i full tekst.
- Gans, J. S. (2005): samme tittel, arbeidsnotat, SSRN. [doi:10.2139/ssrn.779704](https://doi.org/10.2139/ssrn.779704). Verifisert via Crossref.
- Gans, J. S. (2006): samme tittel, arbeidsnotat, versjon 11. november 2006, lest i full tekst og sammenlignet med artikkelen. [Internet Archive-kopi](https://web.archive.org/web/20070907224421id_/http://www.mbs.edu/home/jgans/papers/Concentration.pdf). Verifisert via HTTP 200 og nedlasting.
- Hendricks, K. og R. P. McAfee (2010): «A Theory of Bilateral Oligopoly», *Economic Inquiry* 48(2), 391–414. [doi:10.1111/j.1465-7295.2009.00241.x](https://doi.org/10.1111/j.1465-7295.2009.00241.x). Verifisert via Crossref. Innledningen lest i full tekst fra forfatterens side ([PDF](https://users.ssc.wisc.edu/~hendrick/publications/BilateralOligoopoly.pdf), verifisert via HTTP 200).
- Shi, G. og J.-P. Chavas (2011): «The Effects of Vertical Organization on the Pricing of Differentiated Products», *Journal of Agricultural and Resource Economics* 36(3), 448–464. [doi:10.22004/ag.econ.119157](https://doi.org/10.22004/ag.econ.119157). Verifisert via doi.org-videresending til AgEcon Search og nedlasting.
- Shi, G. og J.-P. Chavas (2010): «On Pricing and Vertical Organization of Differentiated Products», arbeidsnotat FSWP2010-6, University of Wisconsin–Madison. [AgEcon Search](https://ageconsearch.umn.edu/record/201438). Verifisert via nedlasting av PDF.
- Chavas, J.-P. og G. Shi: «Market Concentration and the Analysis of Vertical Market Structures», Staff Paper 551, University of Wisconsin–Madison. [RePEc](https://econpapers.repec.org/RePEc:ecl:wisagr:551). Verifisert via HTTP 200. Ikke lest; PDF-en er ikke lenger tilgjengelig.
- de Fontenay, C. C. og J. S. Gans: «Vertical Integration in the Presence of Upstream Competition», arbeidsnotat, SSRN. [doi:10.2139/ssrn.352221](https://doi.org/10.2139/ssrn.352221). Verifisert via Crossref. Publisert i *RAND Journal of Economics* 36, 2005, s. 544–572, ifølge referanselisten i Gans (2007). Ikke lest.
- Salinger, M. A. (1988): «Vertical Mergers and Market Foreclosure», *Quarterly Journal of Economics* 103(2), 345–356. [doi:10.2307/1885117](https://doi.org/10.2307/1885117). Verifisert via Crossref.
