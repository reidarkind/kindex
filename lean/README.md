# Lean-formalisering av K-index

Lean 4.36.0 med Mathlib v4.36.0. 70 satser og hjelpesetninger, ingen `sorry`. Alle hviler bare på `propext`, `Classical.choice` og `Quot.sound`.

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
| `Kindex/Equilibrium.lean` | Aggregativ likevekt: identifikasjon av typer og entydig likevekt (sats B2), lukking med prisrespons (sats 17, steg 4), delvis lukking senker CS (sats 18). Monotonien fra steg 2 i del 7.5 er forutsetning |

Tabellen over sats → Lean-navn står i `../docs/teori/grunnlagsartikkel.md`, del 11 og tillegg A.

## Ikke formalisert

Se `../docs/01_status.md`.
