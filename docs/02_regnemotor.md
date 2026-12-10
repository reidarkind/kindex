# Regnemotoren

Denne filen sier hva appen skal regne, i hvilken rekkefølge, og hvilken sats som begrunner hvert steg. Satsnumre viser til `teori/grunnlagsartikkel.md`; Lean-navn til filene i `../lean/Kindex/`.

## 1. Inndata

En kjede har ledd t = 1, …, T (råvare → … → detaljist). For hvert ledd:

- **Aktører med andeler** s_t, målt i volum som når sluttforbruk. Kan være ufullstendig: observerte andeler summerer til dekningsgraden c ≤ 1.
- **Tilgangsmatrise** A^(t) mellom ledd t og t+1. A_ij = 1: i kan levere til j. A_ij = 0: stengt (eksklusivavtale, leveringsnekt, eierbinding). Verdier mellom 0 og 1: hemmet (friksjonsnivå; se pkt. 9).
- **Konkurranseform** per ledd: Cournot (ε), logit-Bertrand (α), CES-Bertrand (σ), eller «ukjent».
- **Valgfritt:** observerte marginer, priser, volumstrømmer.

## 2. Døde lenker (sats A8, `dead_link_of_tight`)

En åpen lenke er død når den bærer null i enhver tillatt kobling. Finn dem slik:

1. Finn én tillatt kobling F med maks-flyt.
2. Bygg restnettet: kant selger i → kjøper j for hver åpen lenke, og kjøper j → selger i der F_ij > 0. En åpen lenke (i, j) med F_ij = 0 er død nøyaktig når det ikke går noen vei fra j tilbake til i (`engineDead_iff_dead`, `dead_iff_not_reach`). Numerisk regnes F_ij ≤ 1e-11 som null.
3. Begrunnelsen er mengden (R, C) som kan nås fra j: aktørene i R kan bare levere til C, og andelene summerer likt. Kontroller den mot A8. Kriteriet er uttømmende (`dead_iff_exists_tight`) og gjelder for enhver tillatt F, så maks-flyt trengs bare for å finne én.
4. Sett B = A med døde lenker fjernet. Da finnes en tillatt kobling som er positiv på alle åpne lenker i B (`exists_full_support_removeDead`), altså forutsetningen i A6.

Vis døde lenker i appen. De betyr at en binding ett sted stenger en tilsynelatende åpen lenke et annet sted.

Referanse: `../skript/dode_lenker_test.py` (LP-varianten, med kontroll mot kriteriet).

## 3. Strukturell kobling (satsene A1, A2, A5, A6, A7, A9)

For hvert par naboledd: finn P med radsummer s_t, kolonnesummer s_{t+1}, null der B er null, og størst entropi.

1. Kjør Sinkhorn: u ← r / (B v), v ← c / (Bᵀ u), til rad- og kolonnesummer stemmer innenfor toleranse. Bare de åpne lenkene lagres og regnes med (glissen matrise); summene blir de samme.
   - **Newton-fase.** Er Sinkhorn ikke ferdig etter 200 iterasjoner, prøves Newton-steg på likningene for x = ln u og y = ln v: Jacobimatrisen [[diag a, P], [Pᵀ, diag b]] løses med Schur-komplementet på den minste siden og Cholesky. Grunnen: Sinkhorn konvergerer lineært med en rate gitt av den andre singulærverdien til den skalerte koblingen. En nesten mettet delmengde (A8 med et lite overskudd, f.eks. en selger med andel 1e-6 som er den eneste andre leverandøren til en kunde) gir en rate like under 1 og hundretusener av iterasjoner. Newton konvergerer kvadratisk og trenger 5–11 steg i katalogen.
   - **Sikring.** Et Newton-steg tas bare når summen av kvadrerte restledd minker (Armijo med halvering) og alle skaleringer er positive og endelige. Fasen er alt eller ingenting: den godtas bare når den når toleransen og ett steg til ville endret hver P_ij med under 0,1 %. Ellers settes u og v tilbake, og Sinkhorn fortsetter som om Newton aldri var prøvd. Uten kobling på produktform (en død lenke som ikke er fjernet) driver Newton skaleringene mot null og uendelig i like store steg, og avvises; slike tilfeller feiler kontrollen som før.
   - Resultatet har produktform u_i · B_ij · v_j uansett vei, og godtas bare etter kontrollen i steg 2.
2. **Kontroller** (A9, `product_form_max_entropy_dead`): P = u_i · B_ij · v_j med u, v > 0, og riktige summer. Består P, er den den entydige strukturelle koblingen (A5, `max_entropy_coupling_unique`).
3. Konvergerer ikke Sinkhorn, eller feiler kontrollen: rapporter det. Ikke vis tall.

Sinkhorn-iterasjonen konvergerer mot den strukturelle koblingen når alle andeler er positive og døde lenker er fjernet først (sats A10, `sinkhorn_tendsto_after_dead_links`; `sinkhornIter_eq_engine` viser at det er motorens iterasjon). Det er matrisen som konvergerer, ikke nødvendigvis u og v. Konvergens uten at døde lenker er fjernet, konvergenshastigheten og Newton-fasen er ikke bevist. Kontrollen er fortsatt det som garanterer svaret.

## 4. Veifordeling og K (satsene 1, 2)

Kjeden er en Markov-kjede over ledd. For hvert ledd:

- H_t = −Σ s ln s (leddets entropi)
- h_t = H(i_t | i_{t+1}) for t < T, og h_T = H_T (kundemøtt entropi)
- I_t = H_t − h_t ≥ 0 (vertikal binding, `mutual_info_nonneg`)
- **K = Σ_t h_t** (`chain_rule`), og e^K = effektive veier

Vis alltid h_t per ledd. K alene kan skjule en flaskehals (artikkelen del 5.3).

## 5. Konsentrasjon per lenke, begge veier

For koblingen P mellom ledd t (selgere i) og t+1 (kjøpere j), med r = radsummer og c = kolonnesummer:

- **Selger-HHI kunden møter:** HHI_kunde_t = Σ_j c_j · Σ_i (P_ij / c_j)²
- **Kjøper-HHI leverandøren møter:** Σ_i r_i · Σ_j (P_ij / r_i)²
- **Kundemøtt entropi nedover:** g_t = H(i_{t+1} | i_t), for kjøpermakt (del 7.3)
- **Avhengighet per lenke:** s_i og c_j; gjensidig låst når s_i + c_j > 1 (del 6.5)

## 6. Markup (satsene 5, 7, 8)

Markup-funksjon m(s) per konkurranseform:

| Form | m(s) | Snittets nedre grense |
| --- | --- | --- |
| Cournot | Lerner = s/ε | eksakt HHI/ε |
| Logit-Bertrand | α·(p − c) = 1/(1 − s) | 1/(1 − HHI) |
| CES-Bertrand | Lerner = 1/(σ − (σ − 1)s) | 1/(σ − (σ − 1)·HHI) |

For hvert ledd, vis to grenser: m(HHI_kunde_t) (skarpest) og m(e^(−h_t)) (fra entropien). For kjeden under Cournot med felles ε: Σ_t L̄_t ≥ (T/ε)·e^(−K/T) (`chain_amgm`).

Alt er **nedre grenser**. Homogen Bertrand og samordning er grensetilfeller der konsentrasjon ikke bestemmer markup.

## 7. Scenarier og endringer

| Hendelse | Hva appen endrer | Hva appen viser |
| --- | --- | --- |
| Horisontal fusjon | Slår sammen andeler på ett ledd | ΔHHI = 2·s_a·s_b (`merger_hhi`), Δh_t, ΔK, endring i markup-grenser |
| Vertikal integrasjon uten lukking | Ingenting i A | Ingen endring i K. Vis separat at internvolum ikke bærer margin |
| Vertikalt oppkjøp med lukking | Nuller i A | Δh_t, ΔI_t, rivalenes kundemøtte HHI, tilgangstap, endring i margin (del 6.4) |
| Eksklusivavtale (selger- eller kjøperkrav) | Nuller i A | Som over, begge veier |
| Gradvis konsolidering | Serie av fusjoner | Nivå og utvikling i h_t og K, ikke bare siste ΔHHI (del 6.5) |

**Kronetall:**
- Lukking av lenker med masse q (målt mot total etterspørsel inkludert utenforalternativ): ΔCS = (1/α)·ln(1 − q) til faste priser (sats 10, `closure_CS`). Stenges hele aktører ute, er tapet med prisrespons minst så stort, i logit og CES (sats 17, del 7.5). Merk som **grense**.
- Delvis lukking av en aktørs sortiment: ingen ensidig grense (sats 18). Regn tapet med fusjonssimuleringen (fjern τ av typen, løs likevekten på nytt). Merk som **modellanslag**.
- Fusjoner: **aldri ΔK/α.** Vis ΔHHI (identitet) og simuler likevekten etter grunnlagsartikkelen tillegg B: Cournot med konstant elastisitet (B.1), multiprodukt-logit (B.2) eller CES (B.3). Utdata: prisendring, tap i kroner og kompenserende kostnadsreduksjon, alle **modellanslag**, vist for hele parameterspennet. α·ΔCS ≈ −ΔHHI (Nocke og Schutz 2025) vises bare som kontrolltall. Under Cournot finnes kompenserende kostnadsreduksjon bare når partenes samlede andel er under ε (sats B1); ellers merker motoren punktet (`null` og `kompenserendeFinnesIkke`) i stedet for å gi et tall, og appen viser «finnes ikke».
- Rotfinning: bisection på de monotone funksjonene i tillegg B; ingen numeriske biblioteker trengs. Kontroller førsteordensbetingelsene før visning.
- Testverdier: tabellen i tillegg B.4 og Coop/ICA-tabellene, til tre desimaler (`../skript/fusjonssimulering.py`).

## 8. Lukkingspotensial (sats 16, `closure_potential_maxent`)

For hver aktør med andel s: Λ(s) = −s ln s − (1 − s) ln(1 − s). Det er det største fallet i K aktøren kan utløse ved å stenge egne lenker mot ett naboledd. Utnyttelsesgrad = aktørens faktiske bidrag til I_t delt på Λ(s).

## 9. Friksjon og identifikasjon (satsene 19, 20 og A3, `cross_ratio_invariant`)

Metoden står i grunnlagsartikkelen del 7.4. Kort:

1. **Inndata:** strømmer F_ij for én periode, tilgangsmatrisen B (døde lenker fjernet) og en mengde ankerlenker som antas friksjonsfrie (A = 1).
2. **Normaliser:** P = F/ΣF. Fjern aktører uten strøm. Stopp hvis det er strøm på stengte lenker.
3. **Ankergrafen** (todelt, ankre med P > 0 som kanter) må være sammenhengende og nå alle aktive aktører. Ellers: vis bare kryssforhold A_ij·A_kl/(A_il·A_kj) = P_ij·P_kl/(P_il·P_kj), som ikke trenger ankre.
4. **Løs** a_i + b_j = ln P_ij langs et utspennende tre i ankergrafen (a = 0 for første selger). Ankre utenfor treet gir residualer som tester ankerantakelsen.
5. **A_ij = P_ij·e^(−a_i − b_j)** på lenker med strøm. Åpne lenker uten strøm: A = 0 med flagg «ikke brukt i perioden». A > 1: varsel, ikke klipp.
6. **Kontroll:** Sinkhorn med Â og marginalene til P skal gi P tilbake (sats 19 a).
7. **Realisert K:** K_real = Σ h_t med h_t = H(i_t | i_{t+1}) fra hver P^(t). Det er en øvre grense for den faktiske veientropien når bare nabostrømmer er kjent.
8. **Friksjonsnivå:** K_frikt = K_real på samme marginaler (per konstruksjon). Bruk Â kontrafaktisk: nye andeler, eller friksjon fjernet på utvalgte lenker. Implisert prisgap −ln A_ij/α er **modellanslag**.

Modellen er mettet: «friksjon» fanger alt parspesifikt, også geografi og vane. Testverdier: eksemplet i del 7.4 (Â, kryssforhold 6,000, h₁ = 0,927).

## 10. Ufullstendige data (satsene 14, 15)

Observerte andeler s_obs med dekning c, rest r = 1 − c, m = minste observerte andel (hvis de største er observert, ellers m = r):

- HHI ∈ [Σ s_obs², Σ s_obs² + min(m, r)·r] (`residual_sq_le`, `residual_sq_ge`)
- H ≥ H_obs + r·ln(1/min(m, r)) (`residual_entropy_ge`); øvre grense krever tak N på antall aktører: H ≤ H_obs + r·ln(N/r)
- Punktanslag: HHI ≈ Σ s_obs² + r²·Σ (s_i/c)²
- Ukjente koblinger: max(0, H_t − H_{t+1}) ≤ h_t ≤ H_t, og max_t H_t ≤ K ≤ Σ_t H_t

Alle utledede tall (markup-grenser, terskelvurderinger) skal vises som intervaller når inndata er ufullstendige.

## 11. Kalibrering baklengs fra observerte marginer

Kjenner man marginer, kan én ukjent per ledd løses ut:

| Form | Observert | Utledet |
| --- | --- | --- |
| Cournot | andelsvektet Lerner L̄ og HHI | ε = HHI / L̄ |
| Logit | bedriftens p − c og andel s | α = 1 / ((p − c)(1 − s)) |
| CES | bedriftens Lerner L og andel s | σ = (1/L − s) / (1 − s) |

Forbehold appen må vise: atferd og elastisitet kan ikke skilles fra marginen alene; regnskapsmargin er ikke markup (faste kostnader, kapital, flere produkter); flere bedrifter gir en overbestemt modell som kan testes.

## 12. Tester regnemotoren må bestå

Bruk de maskinbeviste identitetene som enhetstester:

- Åpen tilgang: K = Σ H_t og sti-HHI = Π HHI_t (`entropy_prod`, `path_hhi_mul`)
- K = Σ h_t for vilkårlige koblinger med nuller (`chain_rule`)
- I_t ≥ 0 (`mutual_info_nonneg`)
- HHI ≥ e^(−H) (`hhi_ge_exp_neg_entropy`)
- Markup-snitt ≥ m(HHI) ≥ m(e^(−H)) for alle tre former
- Logsum = E[δ] + H/α (`logsum_decomposition`)
- Lukking: Z etter = (1 − q)·Z før (`closure_formula`)
- ΔK fra åpen tilgang ≥ −ln(1 − q) (`kl_ge_neg_log_mass`)
- I_t ≤ Λ(s) når én aktør stenger (`closure_potential_maxent`)
- Regneeksemplet i artikkelen del 10 skal gjenskapes til tre desimaler (`../skript/grunnlagsartikkel_eksempler.py`)
- Friksjonseksemplet i del 7.4 skal gjenskapes til tre desimaler
- Fusjonssimuleringen skal gjenskape tabellen i tillegg B.4 og Coop/ICA-tabellene i casen kap. 9 til tre desimaler (`../skript/fusjonssimulering.py`)
