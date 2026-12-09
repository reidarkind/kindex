# Lean-formalisering av K-indeksen

Lean 4.36.0 med Mathlib v4.36.0. 45 satser og hjelpesetninger, ingen `sorry`. Alle hviler bare på `propext`, `Classical.choice` og `Quot.sound`.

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

Tabellen over sats → Lean-navn står i `../docs/teori/grunnlagsartikkel.md`, del 11 og tillegg A.

## Ikke formalisert

Se `../docs/01_status.md`.
