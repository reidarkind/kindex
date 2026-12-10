# @kindex/motor

Regnemotoren for K-index. Ren TypeScript uten avhengigheter, kjører i nettleseren (ADR 0001). Den regner det `docs/02_regnemotor.md` beskriver, og hvert tall den gir er merket med tallklasse og en nøkkel inn i en forklaringstabell. Webflaten trenger ingen egen kunnskap om teorien.

```ts
import { analyser, sammenlign, horisontalFusjon, simulerFusjon, forklaring, type Sprak } from '@kindex/motor';
import type { Kjede } from '@kindex/motor/modell';
```

Pakken peker på kildekoden (`src/index.ts`), så Vite importerer den direkte via npm-workspacet. `npm run build` lager i tillegg `dist/` med `.js` og `.d.ts`.

Skript: `npm test` (vitest), `npm run typecheck`, `npm run build`.

## Språk

Motoren lager tekst på bokmål (standard) eller engelsk: `type Sprak = 'nb' | 'en'`. Språket styrer bare tekstene (forklaringer, varsler, feil, merknader, oppsummeringer, terskelsett, forbehold). Tall, koder (`Melding.kode`, `Kalibreringsvarsel.kode`, `status`), id-er, formler, LaTeX, Lean-navn og ankre er de samme på begge språk. Navn fra dataene (ledd, aktører) oversettes ikke.

| Hvor | Hvordan språket gis |
| --- | --- |
| `analyser(kjede, valg)`, `sammenlign(for, etter, valg)` | `valg.sprak` (i `Analysevalg`/`Sammenligningsvalg`, arvet fra `Koblingsvalg`) |
| `simulerFusjon(ledd, aktorer, valg, ny?)` | `valg.sprak` (i `Fusjonsvalg`) |
| `simulerTiltak(ledd, steg, valg)` | `valg.sprak` (i `Fusjonsvalg`) |
| `kalibrerLedd(ledd, form, obs, utenforandel?, sprak?)` | siste argument |
| Scenariofunksjonene (`horisontalFusjon` … `oppsplitting`, `utforSteg`) | siste argument; styrer bare `Scenariofeil`-meldingen |
| `vurderSak(sak, valg)` | `valg.sprak` (begrunnelser, regel, terskeltekster) |
| `forklaring(id, sprak?)`, `forklaringer(sprak?)` | argument |
| `terskelsett(id, sprak?)`, `alleTerskelsett(sprak?)`, `vurderEndring(sett, d, sprak?)` | argument |
| `risikoPerBruk(sprak?)`, `kalibreringsforbehold(sprak?)` | argument |
| Lavnivå: `valider`, `restoppsett`, `tilgangsmatrise`, `strukturellKobling` (`valg.sprak`), `kontrollerA9`, `estimerFriksjon`, `sjekkParameter`, `simulerCournot` | siste valgfrie argument |

De norske konstantene (`FORKLARINGER`, `TERSKELSETT`, `RISIKO_PER_BRUK`, `KALIBRERINGSFORBEHOLD`) er beholdt uendret. De engelske finnes også som konstanter: `FORKLARINGER_EN`, `TERSKELSETT_EN`, `RISIKO_PER_BRUK_EN`, `KALIBRERINGSFORBEHOLD_EN`. `STANDARDSPENN[form]` har `navnEn` og `kildeEn`.

```ts
const a = analyser(kjede, { sprak: 'en', terskelsett: ['eu2004', 'usa2023'] });
a.varsler[0]?.tekst;                         // engelsk
a.ledd[0].terskler[0].bandLav;               // 'below 1,000'
const f = forklaring(a.ledd[0].h!.forklaring, 'en');
f.navn;                                      // 'Customer-facing entropy h_t'
f.sats;                                      // 'Theorem 2'
f.anker;                                     // 'del-3-1' (likt på begge språk)

const s = sammenlign(kjede, horisontalFusjon(kjede, 'd', ['d3', 'd4'], {}, 'en'), { sprak: 'en' });
s.oppsummering;                              // ['Horizontal merger at d: …', …]
terskelsett('usa2023', 'en').nivaer[1].navn; // 'highly concentrated (above 1,800)'
```

### Ordliste norsk–engelsk

| Norsk | Engelsk |
| --- | --- |
| K-index | K-index |
| kundemøtt entropi h_t | customer-facing entropy h_t |
| vertikal binding I_t (gjensidig informasjon) | vertical binding I_t (mutual information) |
| lukking | closure (foreclosure i forklarende tekst) |
| død lenke | dead link |
| strukturell kobling | structural coupling |
| dekningsgrad | coverage |
| uobservert rest | unobserved remainder |
| markup-grense (nedre grense) | markup bound (lower bound) |
| modellanslag / identitet / grense | model estimate / identity / bound |
| fusjonssimulering | merger simulation |
| kompenserende kostnadsreduksjon | compensating cost reduction |
| utenforalternativ, utenforandel S₀ | outside option, outside-option share S₀ |
| lukkingspotensial Λ(s) | closure potential Λ(s) |
| utnyttelsesgrad | utilisation rate |
| ledd / leddpar | stage / stage pair |
| aktør | actor |
| kjede | chain |
| tilgangsmatrise | access matrix |
| friksjonsnivå / realisert nivå | friction level / realised level |
| ankerlenke | anchor link |
| tilgangstap | access loss |
| trygg havn / presumpsjon | safe harbour / presumption |
| sats / del / tillegg | Theorem / Section / Appendix |

## Datamodellen

`src/modell.ts` er den delte kontrakten med katalogen og webflaten. Motoren har lagt til disse valgfrie feltene:

| Felt | Betydning |
| --- | --- |
| `Ledd.storsteObservert` | De største aktørene er observert, så ingen uobservert er større enn den minste observerte. Gir smalere intervaller (sats 14). |
| `Leddpar.tilgangUkjent` | Det er ikke kjent hvem som handler med hvem. h_t vises som intervallet i del 9.2. |
| `Leddpar.strommerDekning` | Andelen av volumet strømmene dekker. Bare informasjon. |
| `Strom.anker` | Lenken antas friksjonsfri (A = 1) og fastlegger skaleringen på friksjonsnivå (del 7.4). |
| `Strom.enhet` | Enhet for volumet, f.eks. `'tonn'`. Bare til visning. |
| `Parameterspenn.type` | `'epsilon' \| 'alpha' \| 'sigma'`. For logit kan ε gis i stedet for α (se under). |
| `Aktor.anslatt` | Andelen er anslått, ikke observert. |
| `Kjede.scenario` | Stegene scenariofunksjonene har lagt på. Mangler for observerte kjeder. |

Andeler er på skalaen 0–1, også HHI. Gang med 10 000 for HHI-punkter. Terskelfunksjonene tar punkter.

## Tall, intervaller og forklaringer

Hvert tall i resultatet er et `Tall`:

```ts
interface Tall {
  verdi: { lav: number | null; hoy: number | null; punkt?: number };
  klasse: 'identitet' | 'grense' | 'modellanslag';
  forklaring: ForklaringId; // nøkkel i FORKLARINGER
  merknad?: string;         // f.eks. hvilket parameterspenn som er brukt
}
```

- Med fullstendige data er `lav = hoy = punkt`.
- Med ufullstendige data er `lav`/`hoy` intervallet og `punkt` anslaget under valgt restantakelse. `punkt` mangler når anslaget ikke finnes (atomistisk rest uten tak gir ubegrenset entropi).
- `null` i `lav` eller `hoy` betyr ubegrenset i den retningen. JSON gjør ±∞ om til null, derfor typen.

«Klikk for formel, sats og forutsetning»:

```ts
const f = forklaring(tall.forklaring, sprak);   // eller FORKLARINGER[tall.forklaring] (norsk)
f.navn; f.beskrivelse; f.formel; f.latex; f.sats; f.lean; f.status; f.forutsetning; f.klasse; f.enhet; f.anker;
```

`f.anker` er en språkuavhengig id for delen i grunnlagsartikkelen, utledet av delnummeret: del 7.4 → `del-7-4`, del 7 → `del-7`, tillegg A.2 → `tillegg-a-2`, tillegg B → `tillegg-b` (`ankerForDel('7.4')`). `f.sats` er teksten på valgt språk («Sats 17» / «Theorem 17»). Formel og LaTeX er felles, men den engelske tabellen bytter ut norske ord i notasjonen (f.eks. HHI^kunde → HHI^cust, etter/før → after/before). `forklaring` kaster en feil for en ukjent id; `erForklaringId(id)` sjekker først.

`risikoPerBruk(sprak)` (eller `RISIKO_PER_BRUK`) er tabellen over type I- og type II-risiko (artikkelen del 8.3, anker `RISIKO_ANKER`).

## `analyser(kjede, valg?) → Analyse`

```ts
const a = analyser(kjede, {
  terskelsett: ['eu2004', 'usa2023'], // standard ['eu2004']
  restantakelse: 'som_observert',      // overstyrer alle ledd
  medKobling: true,                    // ta med koblingsmatrisene (standard sann)
  toleranse: 1e-9,                     // A8/A9-kontrollene
  maksIterasjoner: 20000,              // Sinkhorn
  sprak: 'nb',                         // 'nb' (standard) eller 'en'
});
if (a.status === 'feil') visFeil(a.feil); // aldri tall som ikke er kontrollert
```

`Analyse` er rene data og kan sendes med `postMessage` til en Web Worker eller lagres som JSON.

| Felt | Innhold |
| --- | --- |
| `status`, `feil`, `varsler` | `feil` stopper tall (f.eks. `ingen_tillatt_kobling`, `ikke_konvergert`, `kontroll_feilet`). `varsler` er avvik som ikke stopper (avrunding, ugyldig parameter, friksjon som ikke lot seg regne). Hver melding har `kode`, `tekst` og eventuelt `ledd`/`leddpar`. |
| `niva` | `'strukturelt'`, eller `'friksjon'` når tilgangen har hemmede lenker (0 < A < 1). |
| `ledd[t]` | `H`, `effektiveAktorer` (e^H), `HHI`, `effektiveAktorerHHI`, `h`, `eMinusH`, `I`, `hhiKunde`, `markup[]`, `aktorer[]`, `terskler[]`, `dekningsgrad`, `restantakelse`. |
| `ledd[t].markup[]` | Én per form (alle tre ved `'ukjent'`): `grenseHHI` = m(HHI^kunde), `grenseEntropi` = m(e^(−h)), `enhet` (`'lerner'` eller `'alfa_markup'`), `parameter`, `parameterKilde` (`'ledd'`/`'standard'`), `standardKilde`. Logit med α gir også `grenseHHIKroner`/`grenseEntropiKroner`. Alt er nedre grenser. |
| `ledd[t].aktorer[]` | `lukkingspotensial` Λ(s), `maksTilgangstap` −ln(1 − s) (del på α), `utnyttelseNed`/`utnyttelseOpp` (andel av Λ som er realisert mot leddet under/over). |
| `ledd[t].terskler[]` | Nivåvurdering på kundemøtt HHI: `bandLav`, `bandHoy`, `sikker`, `entropiflagg` (h_t mot ln(10 000/HHI*), 'ja'/'nei'/'usikker'). |
| `leddpar[t]` | `status`, `feil`, `hemmet`, `dodeLenker[]` (med `R`, `C`, `sumR`, `sumC`: begrunnelsen etter sats A8), `kobling` (`rader`, `kolonner`, `P`), `sinkhorn` (iterasjoner, avvik), `I`, `g`, `hhiKunde`, `hhiKjoper`, `perKunde[]`, `perLeverandor[]`, `gjensidigLast[]` (s_i + c_j > 1), `internvolum`, `friksjon`, `realisert`. |
| `kjedemal` | `K`, `eK`, `sumH`, `sumI`, `stiHHI` (bare med fullstendige data), `cournot` (`sumLerner`, `entropigrense`, `kGrense`; bare når alle ledd er Cournot eller ukjent). |
| `nivaer` | `strukturelt` (A gjort binær), `friksjon` (A estimert fra strømmene, eller de hemmede lenkene), `realisert` (fra strømmene). Null når de ikke kan regnes. |

Den uobserverte resten på et ledd vises med id-en `REST_ID` (`'__rest__'`) i koblinger og porteføljelister.

### Eksempel

```ts
import { analyser } from '@kindex/motor';

const kjede: Kjede = {
  id: 'eksempel', navn: 'Regneeksemplet', aar: 2026,
  ledd: [
    { id: 'r', navn: 'Råvare', malegrunnlag: 'volum', konkurranseform: 'cournot',
      parameter: { min: 2, max: 2 }, aktorer: [
        { id: 'r1', navn: 'R1', andel: 0.5 }, { id: 'r2', navn: 'R2', andel: 0.3 }, { id: 'r3', navn: 'R3', andel: 0.2 }] },
    { id: 'd', navn: 'Distribusjon', malegrunnlag: 'volum', konkurranseform: 'ukjent', aktorer: [
        { id: 'd1', navn: 'D1', andel: 0.4 }, { id: 'd2', navn: 'D2', andel: 0.3 },
        { id: 'd3', navn: 'D3', andel: 0.2 }, { id: 'd4', navn: 'D4', andel: 0.1 }] },
  ],
  leddpar: [{ t: 0, tilgang: [
    { fra: 'r2', til: 'd1', verdi: 0, type: 'eksklusiv_selgerkrav' },
    { fra: 'r3', til: 'd1', verdi: 0, type: 'eksklusiv_selgerkrav' }] }],
};
const a = analyser(kjede);
a.ledd[0].h?.verdi.punkt;       // 0,607
a.ledd[0].I?.verdi.punkt;       // 0,423
a.ledd[0].hhiKunde?.verdi.punkt; // 0,633
a.kjedemal.K?.verdi.punkt;
```

## Scenarier: `Kjede → Kjede`

Alle tar en kjede og returnerer en ny (originalen endres ikke), og legger et steg på `kjede.scenario`. Feil (ukjent aktør, ugyldig andel) kastes som `Scenariofeil`, med melding på språket i det siste, valgfrie argumentet `sprak`.

```ts
horisontalFusjon(kjede, ledd: string | number, aktorer: string[], ny?: { id?, navn?, konsern? }, sprak?)
vertikalIntegrasjon(kjede, t, oppstrom, nedstrom, { lukking?: 'ingen' | 'innkjop' | 'salg' | 'begge', konsern? }, sprak?)
eksklusivavtale(kjede, t, { selgere: string | string[], kjopere: string | string[], krav: 'selgerkrav' | 'kjoperkrav' }, sprak?)
leveringsnekt(kjede, t, selger, kjopere: string[], sprak?)
nyetablering(kjede, ledd, { id, navn, andel, konsern? }, sprak?)   // de andre skaleres med (1 − andel)
exit(kjede, ledd, aktorId, { til? }, sprak?)                       // ellers fordeles andelen proporsjonalt
settTilgang(kjede, t, fra, til, verdi, type?, sprak?)
salg(kjede, ledd, selger, kjoper: string | { id, navn?, konsern? }, andel, sprak?)  // bare selger og kjøper endres
oppsplitting(kjede, ledd, aktorId, nye: { id, navn, andel, konsern? }[], { t?, tilgang?: 'arv' | 'apen' }, sprak?)
utforSteg(kjede, steg: Scenariosteg, sprak?)      // et lagret steg (Kjede.scenario, Sak.scenarier[].steg)
utforScenario(kjede, steg: Scenariosteg[], sprak?)
```

- *Salg*: `andel` (andel av leddet) flyttes fra selgeren til kjøperen; finnes ikke kjøperen, opprettes den med åpne lenker. Selges alt, går selgeren ut. Typisk tiltak (salg av butikker).
- *Oppsplitting*: aktøren deles i uavhengige enheter med andelene i `nye` (summen må være aktørens andel); enhetene arver lenkene (`'arv'`) eller får åpne lenker (`'apen'`). Med `t` er oppsplittingen vertikal over leddpar t: enhetene står utenfor konsernet, eierbindingene mellom dem og motsiden fjernes, og har konsernet ikke lenger aktører på begge sider, fjernes også de andre eierbindingene det hadde der. Internvolumet forsvinner; er lenkene åpne fra før, er HHI og K uendret.

- *Selgerkrav*: kjøperne i avtalen kjøper bare fra selgerne i avtalen. *Kjøperkrav*: selgerne leverer bare til kjøperne i avtalen (en kjede binder leverandører, del 6.5).
- Ved fusjon får den nye aktøren den beste tilgangen partene hadde.
- `t` er leddpar-indeksen: selgerne er på ledd t, kjøperne på ledd t + 1.

## Saker: `vurderSak(sak, valg?) → Saksvurdering`

Kindex-regelen for saksbiblioteket (`web/public/saker`, `data/saker/README.md`). `valg`: `{ sprak?, terskelsett? }`. Terskelsettet er som standard det som gjaldt da vedtaket ble fattet (`sakensTerskelsett(sak)`: USA → `usa1982` før 1992, `usa1992` 1992–2009, `usa2010` 2010–2022, ellers `usa2023`; andre → `eu2004` før 2027, ellers `eu2026`), og kan overstyres. `vurderEtterTerskelsett` viser som standard settene i `terskelsettForSak(sak)`: de fire nyere, og for USA-saker før 2010 også de eldre USA-settene fra settet som gjaldt.

- `beslutning`: `'ingen_grunn_til_inngrep' | 'bor_undersokes' | 'grunnlag_for_inngrep'`, for det første scenariet (den meldte transaksjonen), eller for kjeden før når sakstypen er `oppsplitting` eller `atferd` (`grunnlag: 'status_quo'`).
- `begrunnelser`: kriteriene som slo til i retning av beslutningen, med tallene i teksten (`kriterier` har alle).
- `scenarier[]`: nøkkeltall per scenario: per fusjonssteg ΔHHI, HHI etter, trygg havn, simulert snittprisendring og partenes prisendring med spenn, tap og kompenserende kostnadsreduksjon; per ledd med fusjon og salg (`tiltak[]`) de samme tallene simulert samlet med salgene (`simulerTiltak`), med fusjonen alene i `utenTiltak`; per leddpar nye døde lenker og rivalenes kundemøtte HHI; HHI per ledd før og etter, ΔK, internvolum og oppsummeringen fra `sammenlign`.
- `klasse: 'modellanslag'`, `forklaring: 'saksvurdering'`; `regel` er regelen i ord. Grensene står i `SAKSREGEL` (snittpris 5 %, rival-HHI 2 500, ikke-horisontal trygg havn 30 % og HHI 2 000).

Regelen: grunnlag for inngrep når et fusjonssteg er utenfor trygg havn (USA: presumpsjon eller «warrant scrutiny») og simulert snittpris ved sentrale parametre er over 5 %, når scenariet gir nye døde lenker, når rivalenes kundemøtte HHI blir over 2 500 og høyere enn før, eller når lukkingen ikke kan oppfylles. Ingen grunn til inngrep når alle fusjonsstegene er i trygg havn, ingen lenker stenges og vertikal integrasjon er innenfor den ikke-horisontale trygge havnen. Ellers bør saken undersøkes. Regelen ser bare på tallene; myndighetene vurderer mer.

### I ettertid: `myndighetenIEttertid(sak, sprak?)` og `kindexIEttertid(sak, beslutning, sprak?)`

Begge gir `{ dom: 'traff' | 'bommet' | 'delvis' | 'uavklart', kode, begrunnelse }`, der `begrunnelse` er generert fra regelen. `vurderSak` legger dem på `Saksvurdering` (Kindex-dommen bruker den regnede beslutningen) når saken har `etterpa`. `ettertidsregel(sprak?)` gir regelen i ord, og forklaringen er `ettertid`. Inndata er `sak.utfall`, `sak.etterpa.utvikling` (`'konkurransen_svekket' | 'konkurransen_holdt' | 'uavklart'`, en faktabeskrivelse med kilder) og `sak.etterpa.omgjort`.

Myndigheten, i rekkefølge:

| Vilkår | Dom |
| --- | --- |
| Omgjort av klagenemnd, departement eller domstol fordi grunnlaget ikke holdt (`omgjort.feilGrunnlag` ikke `false`) | bommet, uansett utvikling |
| Utviklingen er uavklart | uavklart |
| Godkjent, svekket | bommet |
| Godkjent, holdt | traff |
| Godkjent med vilkår, svekket | bommet (vilkårene strakk ikke til) |
| Godkjent med vilkår, holdt | traff |
| Forbudt, stanset, trukket eller oppsplitting pålagt, svekket (faren bekreftet i det som ble observert) | traff |
| Forbudt, stanset, trukket eller oppsplitting pålagt, holdt | uavklart (bommet bare ved omgjøring) |
| Oppsplitting vurdert, ikke pålagt, svekket | bommet |
| Oppsplitting vurdert, ikke pålagt, holdt | traff |

Kindex:

| Vilkår | Dom |
| --- | --- |
| Utviklingen er uavklart | uavklart |
| Grunnlag for inngrep eller bør undersøkes, svekket | traff |
| Ingen grunn til inngrep, svekket | bommet |
| Ingen grunn til inngrep, holdt | traff |
| Bør undersøkes, holdt | delvis |
| Grunnlag for inngrep, holdt, transaksjonen godkjent som meldt (`utfall: 'godkjent'`) | bommet (falsk alarm) |
| Grunnlag for inngrep, holdt, ellers | uavklart (det Kindex vurderte, ble aldri observert) |

Omgjøring påvirker bare myndighetens dom. Utviklingen er en vurdering av kilder, ikke et modellanslag fra motoren.

## `sammenlign(for, etter, valg?) → Sammenligning`

```ts
const s = sammenlign(kjede, horisontalFusjon(kjede, 'd', ['d3', 'd4']));
s.ledd[1].deltaHHI;        // 0,040 = 2·0,2·0,1 (identitet)
s.ledd[1].deltah;          // −0,191
s.ledd[1].terskler;        // vurdering per terskelsett, med `sikker`
s.deltaK;
s.lukking;                 // null: ingen kronetall for fusjoner
s.oppsummering;            // hva som endret seg og hvorfor, i klartekst
```

| Felt | Innhold |
| --- | --- |
| `for`, `etter` | De to analysene. |
| `steg` | Scenariostegene som skiller etter fra før. |
| `ledd[t]` | `andeler` (endrede), `deltaHHI`, `deltaH`, `deltah`, `deltaI`, `deltaHhiKunde`, `markup[]` (endring i grensene), `terskler[]` (bare når andelene er endret). |
| `leddpar[t]` | `lenker` (endrede tilgangsverdier), `nyeDodeLenker`, `borteDodeLenker`, `deltaHhiKjoper`, `deltaInternvolum`. |
| `deltaK` | ΔK. Et mål på omruting, ikke et velferdsanslag. |
| `lukking` | Bare når lenker stenges: `q`, `alfaDeltaCS` = ln(1 − q), `deltaCS` = (1/α)·ln(1 − q) når α er kjent (fra `valg.alfa` eller siste logit-ledd med α), `kGulv` (−ΔK ≥ −ln(1 − q) fra åpen tilgang). |

Fusjoner måles med ΔHHI, aldri med ΔK/α. `sammenlign` gir ingen kronetall for fusjoner; dem gir `simulerFusjon` (under) som modellanslag.

Med ufullstendige data regnes Δ med samme uobserverte rest før og etter når restmassen er uendret. Da er ΔHHI for en fusjon eksakt 2·s_a·s_b selv om HHI-nivået er et intervall.

## Fusjonssimulering: `simulerFusjon(ledd, aktorer, valg, ny?) → Simuleringsresultat`

Ny likevekt på ett ledd etter en horisontal fusjon (grunnlagsartikkelen tillegg B, issue #19). Alle tall er **modellanslag**, ikke grenser (B.5). Kostnadene holdes faste.

```ts
const r = simulerFusjon(ledd, ['a3', 'a4'], {
  form: 'logit',                                  // 'cournot' | 'logit' | 'ces'
  parameter: { min: 2, max: 4, sentral: 2.5, type: 'epsilon' }, // ε (cournot, logit) eller σ (ces)
  utenforandel: { min: 0.02, max: 0.3, sentral: 0.1 },          // S₀, kreves for logit og ces
  markedsstorrelseMnok: 160_000,                   // mill. kr/år; uten den ingen kronetall
  rutenett: 5,                                     // punkter per akse (standard 5)
  sprak: 'en',                                     // feil, varsler og merknader (standard 'nb')
}, { id: 'a34', navn: 'Aktør 3 + 4' });            // standard: id-en til første part
if (r.status === 'feil') visFeil(r.feil);
r.tap;                               // Tall: spenn over rutenettet, punkt ved sentrale verdier
r.snittprisendring;                  // Tall, prosent, andelsvektet med andelene før
r.kompenserendeKostnadsreduksjon;    // Tall, prosent av grunnlaget (se under)
r.deltaHHI;                          // Tall (identitet), til sammenligning
r.punkter[i];                        // ett per punkt i rutenettet
```

| Felt i `punkter[i]` | Innhold |
| --- | --- |
| `parameter`, `utenforandel` | Punktet i rutenettet (verdien slik den er gitt, også når ε er regnet om til σ). |
| `prisendring[]` | `{ aktor, prosent }` per aktør etter fusjonen; den fusjonerte med ny id. For logit og CES har partenes produkter ulike prisendringer; den fusjonerte får snittet vektet med partenes andeler før. |
| `snittprisendring` | Σ s_i·Δp_i/p_i over aktørene før, prosent. |
| `velferdPerKjop` | α·ΔCS = ln(𝒜_etter/𝒜_før) (logit) eller (σ − 1)·Δln V = ln(H_etter/H_før) (CES). Mangler for Cournot. |
| `tapMnok` | Tap i konsumentoverskudd, mill. kr/år, positivt tall. Bare med markedsstørrelse. |
| `kompenserendeKostnadsreduksjon`, `grunnlag` | Sats B1/B3. Grunnlaget er `'pris'` (Cournot, andel av P₀), `'snittpris'` (logit) eller `'marginalkostnad'` (CES). |
| `andelerEtter[]` | Andeler av leddet etter (uten utenforalternativet, summerer til 1). |

### Fusjon med salg: `simulerTiltak(ledd, steg, valg) → Tiltakssimulering`

Alle fusjons- og salgsstegene på ett ledd simulert samlet, for tiltak som salg av butikker (issue #3). `steg`: `{ type: 'fusjon', aktorer, ny }` og `{ type: 'salg', selger, kjoper, andel }` i rekkefølge, med `andel` som andel av leddet slik scenariosteget `salg` har den; `valg` som for `simulerFusjon`. Andelene kalibreres på leddet før det første steget.

- Logit og CES: typen er summen over produktene, og produktene til én aktør har samme markup, så den solgte delen av selgerens type flyttes til kjøperen i forhold til andelen: T_kjøper += (δ/s_selger)·T_selger. Salget fra en fusjonert aktør tas forholdsmessig fra partene.
- Cournot: hver eier produserer med den laveste kostnaden blant delene den eier. Salg til en eksisterende aktør med lavere kostnad endrer ingenting; salg til en ny aktør gir en konkurrent til.
- `prisendring[]` i punktene gjelder eierne etter (`eiere`); `snittprisendring` er andelsvektet over aktørene før, og prisendringen per del regnes mot eieren delen har etter. Kompenserende kostnadsreduksjon gjelder den siste fusjonen (`fokus`).
- `snittprisendring` har forklaring `tiltak_pris`; tap og kompenserende har formens forklaringer. Merknaden gir form, parametre og antall salg. Med bare én fusjon gir den de samme tallene som `simulerFusjon`.
- Et salg til markedslederen kan gi høyere snittpris enn fusjonen alene.

Parametrene:

- **Cournot** krever ε. Logit krever **ε** (`type: 'epsilon'`): da er 1/α = p̄·(1 − s̄)/ε med s̄ = Σ S_f²/Σ S_f over andelene av total etterspørsel, S_f = s_f·(1 − S₀) (tillegg B.2), regnet per S₀. Med α alene er prisnivået ukjent, så logit med α (eller uten `type`) gir `status: 'feil'`. NB: katalogens logit-ledd (dagligvare, kjøtt, mobil) har ε i `parameter` uten `type`, så webflaten må sette `type: 'epsilon'` selv inntil katalogen er rettet.
- **CES** tar σ, eller ε som regnes om med σ = (ε − s̄)/(1 − s̄) (B.3).
- `utenforandel` og `markedsstorrelseMnok` faller tilbake til feltene på leddet. S₀ må ligge strengt mellom 0 og 1.
- Rutenettet er likt fordelt over hvert spenn (endepunktene med). Punktanslaget i `Tall` regnes ved `sentral` (geometrisk snitt når den mangler) og trenger ikke ligge i rutenettet. Punkter uten likevekt (Cournot med s_i ≥ ε eller k ≤ 1/ε, CES med σ ≤ 1) hoppes over med varsel.

**Ufullstendige data.** Simuleringen trenger alle aktører. Med dekningsgrad under 1 gir motoren varsel og simulerer på de observerte andelene skalert opp til summen 1, altså som om resten fordeler seg som de observerte. Tillegg B anbefaler å regne to ytterpunkter for resten (én aktør, eller mange små); det er ikke gjort, så spennet undervurderer usikkerheten. `deltaHHI` regnes på de observerte andelene og er eksakt.

**Lavnivå.** `simulerCournot(s, ε, parter, M?)`, `simulerLogit(s, S₀, ε, parter, M?)` og `simulerCes(s, S₀, σ, parter, M?)` tar andeler som summerer til 1 og indekser, og gir også prisendringen per opprinnelig produkt og hjelpestørrelsene (c, P₁; s̄, 𝒜₀, 𝒜₁, φ; H₀, H₁, φ). `logitTyper`, `logitLikevekt`, `logitKompenserende`, `cesTyper` og `cesLikevekt` regner scenarier som ikke er rene fusjoner (salg av butikker, exit), slik Coop/ICA-testene gjør. Rotsøkene er bisection (`halver`), som i tillegg B.

## Markup og parametre

| Form | m(s) | Standardspenn | Enhet |
| --- | --- | --- | --- |
| Cournot | s/ε | ε 2–4, sentralt 2,5 (Coop/ICA-casen) | Lerner |
| Logit, α oppgitt eller ingen | α·(p − c) = 1/(1 − (1 − S₀)s) | ingen α; S₀ = 0 | α·(p − c); kroner når α er gitt |
| Logit, ε oppgitt (`type: 'epsilon'`) | Lerner = (1 − s̄)/(ε·(1 − (1 − S₀)s)), s̄ = leddets HHI | – | Lerner |
| CES | 1/(σ − (σ − 1)s) | σ 2–6, sentralt 4 | Lerner |

Kildene for standardspennene står i `src/markup.ts` (`STANDARDSPENN`). Intervallet går over hele spennet: lav ende med største parameter og laveste konsentrasjon. `punkt` bruker `sentral` (geometrisk snitt når den mangler).

## Ufullstendige data

Dekningsgrad < 1 gir en uobservert rest. Den føres som én samlet aktør, åpen mot alle. Restens egen sammensetning er ukjent og gir intervallene:

- HHI etter sats 14, entropi etter sats 15 (øvre grense krever `antallTak`; N = antallTak − antall observerte).
- Alle utledede tall (h_t, K, kundemøtt HHI, markup-grenser, terskler) arver intervallet.
- Punktanslaget følger `restantakelse`: `atomistisk` (HHI-bidrag 0; entropi ln N med tak, ellers ingen punkt), `en_aktor` (én aktør, eller så få som mulig når `storsteObservert`), `som_observert` (standard).
- Et ledd uten aktører (dekningsgrad 0) er lov.
- Andeler som summerer litt over 1 (inntil 1 %) skaleres ned med varsel.

## Friksjon og realisert nivå

Når alle leddpar har `strommer`:

Fremgangsmåten følger grunnlagsartikkelen del 7.4 (steg 1–7):

- `leddpar[t].friksjon`: A estimert fra strømmene, normert med ankerlenkene (`status: 'ok'`), eller bare opp til skalering (`'ikke_identifisert'`, med `komponenter`). `ankeravvik` tester ankrene (kryssforhold rundt sykler), `ubrukteLenker` teller åpne lenker uten strøm (A = 0, «ikke brukt i perioden»), `kontrollavvik` er kontrollen i sats 19 a. Strøm på en stengt lenke gir `status: 'feil'`. A > 1 gir varsel, men klippes ikke.
- `nivaer.friksjon`: K med estimert A og *andelene fra kjeden* (den kontrafaktiske bruken i del 7.4). Med strømmenes egne marginaler er K_frikt = K_real per konstruksjon. Aktører med andel, men uten strøm, regnes som åpne. Rommer ikke strømmenes nullmønster andelene, gir motoren varsel og ingen tall (det skjer for flere torskeår).
- `nivaer.realisert` og `leddpar[t].realisert`: h, I og g fra strømmene alene.

`kryssforhold(A, m, i, j, k, l)` gir de skaleringsfrie størrelsene (sats A3).

## Terskler

```ts
TERSKELSETT.eu2004 | eu2026 | usa1982 | usa1992 | usa2010 | usa2023   // STANDARD_TERSKELSETT = eu2026 (norsk tekst)
terskelsett('usa2023', 'en'), alleTerskelsett('en') // samme sett med engelsk tekst (TERSKELSETT_EN)
vurderEndring(sett, { hhiEtter, delta, samletAndel?, storsteAndel?, storstePartFor?, ledende? }, sprak?) // punkter; ledende: «leading firm proviso» (USA 1982)
vurderNiva(sett, { lav, hoy } /* HHI-punkter */, { lav, hoy } /* h_t */)
entropiEkvivalent(hhiPunkter)  // ln(10 000/HHI)
entropiTabell(sett)
```

Egne terskler er et `Terskelsett` med `nivaer` og `regler` (hver regel har `utfall` og betingelser). EU-settene er merket «EU-praksis som Konkurransetilsynet viser til».

## Kalibrering

```ts
const k = kalibrerLedd(ledd, 'cournot' | 'logit' | 'ces', [
  { aktor: 'a', lerner: 0.2 },             // Cournot og CES
  { aktor: 'b', pris: 30, kostnad: 22 },   // logit (p − c) eller Lerner via pris
], utenforandel = 0, sprak?);
k.perAktor; k.spenn; k.fraSnitt; k.varsler; k.forbehold;
```

Varsler: `ugyldig` (f.eks. Lerner utenfor (0, 1)), `urimelig` (utenfor rimelige verdier), `motstridende` (aktørenes verdier spriker mer enn en faktor 2), `mangler`. `forbehold` er de tre forbeholdene appen alltid skal vise, på valgt språk (`kalibreringsforbehold(sprak)` gir dem uten kalibrering).

## Lavnivåfunksjoner

`strukturellKobling(r, c, A, valg?)`, `maksFlyt`, `finnDodeLenker`, `kontrollerA8`, `sinkhorn`, `kontrollerA9`, `entropi`, `hhi`, `binaerEntropi`, `markupFunksjon`, `markupGrense`, `snittMarkup`, `hhiIntervall`, `entropiIntervall`, `logsum`, `logsumDekomponering`, `lukkingstap`, `lukketMasse`, `estimerFriksjon`, `realisertPar`. Matriser er radvise `ArrayLike<number>` (n × m).

## Tester

- `test/regneeksempel.test.ts`: del 10 og del 6.1–6.4 til tre desimaler, sti-HHI i del 3.2.
- `test/identiteter.test.ts`: identitetene i pkt. 12 som egenskapstester på tilfeldige kjeder.
- `test/dode_lenker.test.ts`: maks-flyt mot uttømmende søk etter mettede delmengder.
- `test/python.test.ts`: mot `test/fasit/fasit.json`, laget av `test/fasit/lag_fasit.py` (numpy/scipy). Lag fasiten på nytt med `uv run --with numpy --with scipy python motor/test/fasit/lag_fasit.py` fra repo-roten.
- `test/simulering.test.ts`: tillegg B.4 til tre desimaler for alle tre former, Coop/ICA-tabellene i casenotatet kap. 9, og egenskaper (ingen fusjon gir ingen endring; større fusjonerte andeler gir større tap).
- `test/sprak.test.ts`: engelsk tekst for alle forklaring-id-er, ankrene, terskelsett og risikotabell på engelsk, og at analyser, sammenlign, simulerFusjon, kalibrering og scenariofeil med `sprak: 'en'` ikke gir norsk tekst (regneeksemplet og fire katalogfiler; navn fra dataene tas ut før sjekken).
- `test/ufullstendig.test.ts`, `test/scenarier.test.ts`, `test/katalog.test.ts` (alle filer i `web/public/katalog`), `test/ytelse.test.ts` (5 ledd × 200 aktører).
