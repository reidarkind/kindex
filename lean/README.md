# Lean-formalisering av K-index

Lean 4.36.0 med Mathlib v4.36.0. 409 satser og hjelpesetninger (deklarasjoner med `theorem` eller `lemma`) i 20 filer, ingen `sorry`. Alle hviler bare på `propext`, `Classical.choice` og `Quot.sound`.

## Bygge

```bash
# installer elan (Lean-verktøykjeden) først: https://github.com/leanprover/elan
lake exe cache get   # laster ned forhåndsbygd Mathlib (ca. 9 000 filer)
lake build
```

Kontroller aksiomene:

```lean
import Kindex
#print axioms Kindex.closure_potential_maxent
```

## Filer

| Fil | Innhold |
| --- | --- |
| `Kindex/Basic.lean` | Log-sum-dekomponering, lukkingsformel, sti-HHI, K under åpen tilgang, HHI ≥ e^(−H), KL-grensen, ΔHHI ved fusjon |
| `Kindex/Chain.lean` | Kjederegelen, gjensidig informasjon ≥ 0, markup-grenser (konveks m), fusjon og markup, Cournot, dobbel marginalisering, K-markup-grensen, intervaller for ufullstendige data |
| `Kindex/Potential.lean` | Lukkingspotensial (sats 16) for koblinger med felles fordeling i øvrige rader |
| `Kindex/Sinkhorn.lean` | Eksistens og entydighet av koblingen med størst entropi, gjenkjenning av produktform, kryssforhold, sats 16 uten produktform |
| `Kindex/Scaling.lean` | Døde lenker, gjenkjenning med døde lenker, Sinkhorns eksistenssats via dualproblemet, karakterisering |
| `Kindex/Paths.lean` | Kjederegelen for T ledd (`chain_rule_T`): veifordelingen bygd ledd for ledd, K = H(i_T) + Σ H(i_t \| i_(t+1)) |
| `Kindex/Bounds.lean` | Strukturell monotonisitet (sats 11), kjedeterskelen (sats 13), øvre entropigrense (sats 15), ukjente koblinger (del 9.2) |
| `Kindex/Friction.lean` | Friksjonskoblingen minimerer KL (sats 19 a), logit over veier gir produktform (19 b), identifikasjon opp til skalering (20 b) |
| `Kindex/Equilibrium.lean` | Aggregativ likevekt: identifikasjon av typer og entydig likevekt (sats B2), lukking med prisrespons (sats 17, steg 4), delvis lukking senker CS (sats 18), med monotonien fra steg 2 i del 7.5 som forutsetning. `Aggregative.lean` beviser monotonien |
| `Kindex/Multistage.lean` | Suksessiv Cournot over T ledd, prisforholdet i en kjede av Lerner-påslag og konstant elastisitet med T symmetriske ledd (del 5.1), K-grensene i del 9.2 for T ledd, sats 20 (c) |
| `Kindex/DeadLinks.lean` | Kriteriet for døde lenker i regnemotoren merker nøyaktig de døde lenkene, og A8 er uttømmende; etter fjerning finnes en kobling med full støtte |
| `Kindex/SinkhornConvergence.lean` | Sinkhorn-iterasjonen konvergerer mot koblingen med størst entropi (og mot friksjonskoblingen), når døde lenker er fjernet først |
| `Kindex/Calibration.lean` | Kalibreringen i tillegg B.1–B.3 (1/α = p̄(1 − s̄)/ε med felles pris p̄), sats B3 for logit og CES, markupformlene for logit og CES fra førsteordensbetingelsen, og at den gir beste respons |
| `Kindex/Aggregative.lean` | Del 7.5 steg 1–5 uten forutsetninger: eksistens og entydighet av likevekten, sats 17 med streng ulikhet (også i priser og for CES), marginalformelen i sats 18, sats B2 |
| `Kindex/CournotClosed.lean` | Cournot med konstant elastisitet: lukket form, entydig likevekt, sorteringsalgoritmen, sats B1 (prisformelen, ingen likevekt når ε(n − 1) ≤ 1, kompenserende kostnad) |
| `Kindex/CournotBestResponse.lean` | Cournot med konstant elastisitet: Kuhn–Tucker-betingelsene er nøyaktig beste respons (indre løsning og hjørne) |
| `Kindex/Normalisation.lean` | Sats 20 (c), eksistens: for en sammenhengende ankergraf finnes normeringen hvis og bare hvis hvert kryssforhold rundt en sykel er 1; for et tre finnes den alltid |
| `Kindex/Remaining.lean` | Kompenserende kostnad for m ≥ 2 parter (Σ s < ε), tapet ΔW i sats B1 med grenser, og at veientropien er høyst K_real (del 7.4) |
| `Kindex/CesWelfare.lean` | Indirekte nytte i CES (V = Y·H^(1/(σ−1)), via Hölder), sats 17 for CES i velferdsform og i kroner, og veien fra prisnivå til aggregatligningen |
| `Kindex/NockeSchutz.lean` | Eksakte grenser for Nocke–Schutz-tilnærmingen i logit: −α·ΔCS ≥ Δ ≥ ΔHHI/(1 + 2(S_a + S_b)) og (1 − Δ − Φ̃)(−α·ΔCS) ≤ Δ |

Tabellen over sats → Lean-navn står i `../docs/teori/grunnlagsartikkel.md`, del 11 og tillegg A.

## Ikke formalisert

- Sinkhorn uten at døde lenker er fjernet først, konvergenshastigheten og Newton-fasen
- Sats 20 (c): retningen «hvis» i eksistensen når ankergrafen ikke er sammenhengende
- Restleddet O(s_max⁴) i Nocke–Schutz-utviklingen, og CES-varianten med faktoren (σ − 1)/σ

Se også `../docs/01_status.md`.
