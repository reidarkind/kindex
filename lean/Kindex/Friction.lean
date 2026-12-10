import Mathlib
import Kindex.Sinkhorn

/-!
# K-index: friksjonskoblingen og identifikasjon (del 7.4)

* `friction_coupling_min_kl` — Sats 19 (a): en tillatt kobling på formen
  u_i · A_ij · v_j minimerer KL(· ‖ A) blant alle tillatte koblinger
* `logit_product_form`       — Sats 19 (b): logit over veier med additiv nytte og
  lenkekostnad c_ij gir koblingen formen u_i · e^{−α c_ij} · v_j når resten av
  veien summeres ut
* `factorization_scaling`    — Sats 20 (b): to faktoriseringer av samme P gir
  samme A opp til A_ij → ρ_i · A_ij · κ_j
-/

open Finset Real

namespace Kindex

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- **Sats 19 (a), friksjonskobling.** Har `P` formen u_i · A_ij · v_j med
positive u, v og ikke-negativ A, minimerer `P` KL(· ‖ A) = Σ X ln(X/A) blant
alle koblinger med samme rad- og kolonnesummer og null der A er null. -/
theorem friction_coupling_min_kl (P Q A : ι → κ → ℝ) (u : ι → ℝ) (v : κ → ℝ)
    (hu : ∀ i, 0 < u i) (hv : ∀ j, 0 < v j) (hA : ∀ i j, 0 ≤ A i j)
    (hPform : ∀ i j, P i j = u i * A i j * v j)
    (hQ : ∀ i j, 0 ≤ Q i j) (hQsupp : ∀ i j, A i j = 0 → Q i j = 0)
    (hrow : ∀ i, ∑ j, Q i j = ∑ j, P i j) (hcol : ∀ j, ∑ i, Q i j = ∑ i, P i j) :
    ∑ i, ∑ j, P i j * log (P i j / A i j) ≤ ∑ i, ∑ j, Q i j * log (Q i j / A i j) := by
  have hPsupp : ∀ i j, A i j = 0 → P i j = 0 := by
    intro i j h
    rw [hPform, h]
    simp
  have hPnn : ∀ i j, 0 ≤ P i j := by
    intro i j
    rw [hPform]
    exact mul_nonneg (mul_nonneg (hu i).le (hA i j)) (hv j).le
  -- KL som entropiledd minus kryssledd mot A
  have hkl : ∀ X : ι → κ → ℝ, (∀ i j, A i j = 0 → X i j = 0) → ∀ i j,
      X i j * log (X i j / A i j) = X i j * log (X i j) - X i j * log (A i j) := by
    intro X hX i j
    by_cases hX0 : X i j = 0
    · rw [hX0]
      simp
    by_cases hA0 : A i j = 0
    · exact absurd (hX i j hA0) hX0
    rw [log_div hX0 hA0]
    ring
  have hKL : ∀ X : ι → κ → ℝ, (∀ i j, A i j = 0 → X i j = 0) →
      ∑ i, ∑ j, X i j * log (X i j / A i j)
        = ∑ i, ∑ j, X i j * log (X i j) - ∑ i, ∑ j, X i j * log (A i j) := by
    intro X hX
    have hexp : ∑ i, ∑ j, X i j * log (X i j / A i j)
        = ∑ i, ∑ j, (X i j * log (X i j) - X i j * log (A i j)) :=
      Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => hkl X hX i j))
    rw [hexp]
    simp only [Finset.sum_sub_distrib]
  -- ln P splittes i ln u + ln A + ln v der A > 0
  have hlogP : ∀ X : ι → κ → ℝ, (∀ i j, A i j = 0 → X i j = 0) → ∀ i j,
      X i j * log (P i j)
        = X i j * log (u i) + X i j * log (A i j) + X i j * log (v j) := by
    intro X hX i j
    by_cases hA0 : A i j = 0
    · rw [hX i j hA0]
      simp
    rw [hPform, log_mul (mul_ne_zero (hu i).ne' hA0) (hv j).ne', log_mul (hu i).ne' hA0]
    ring
  have hsumX : ∀ X : ι → κ → ℝ, (∀ i j, A i j = 0 → X i j = 0) →
      ∑ i, ∑ j, X i j * log (P i j)
        = ∑ i, (∑ j, X i j) * log (u i) + ∑ i, ∑ j, X i j * log (A i j)
          + ∑ j, (∑ i, X i j) * log (v j) := by
    intro X hX
    have e1 : ∑ i, ∑ j, X i j * log (u i) = ∑ i, (∑ j, X i j) * log (u i) :=
      Finset.sum_congr rfl (fun i _ => by rw [Finset.sum_mul])
    have e2 : ∑ i, ∑ j, X i j * log (v j) = ∑ j, (∑ i, X i j) * log (v j) := by
      rw [Finset.sum_comm]
      exact Finset.sum_congr rfl (fun j _ => by rw [Finset.sum_mul])
    have hexp : ∑ i, ∑ j, X i j * log (P i j)
        = ∑ i, ∑ j, (X i j * log (u i) + X i j * log (A i j) + X i j * log (v j)) :=
      Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => hlogP X hX i j))
    rw [hexp, ← e1, ← e2]
    simp only [Finset.sum_add_distrib]
  have hQP : ∑ i, ∑ j, Q i j * log (P i j) - ∑ i, ∑ j, Q i j * log (A i j)
      = ∑ i, ∑ j, P i j * log (P i j) - ∑ i, ∑ j, P i j * log (A i j) := by
    rw [hsumX Q hQsupp, hsumX P hPsupp]
    simp_rw [hrow, hcol]
    ring
  -- Gibbs: Σ Q ln P − Σ Q ln Q ≤ Σ P − Σ Q = 0
  have hgibbs : ∀ i j, Q i j * log (P i j) - Q i j * log (Q i j) ≤ P i j - Q i j := by
    intro i j
    rcases (hQ i j).eq_or_lt with h0 | hpos
    · rw [← h0]
      simp only [zero_mul, sub_zero]
      exact hPnn i j
    · have hA0 : A i j ≠ 0 := fun h => hpos.ne' (hQsupp i j h)
      have hApos : 0 < A i j := lt_of_le_of_ne (hA i j) (Ne.symm hA0)
      have hPpos : 0 < P i j := by
        rw [hPform]
        exact mul_pos (mul_pos (hu i) hApos) (hv j)
      have hl := Real.log_le_sub_one_of_pos (div_pos hPpos hpos)
      rw [log_div hPpos.ne' hpos.ne'] at hl
      have h3 := mul_le_mul_of_nonneg_left hl hpos.le
      have h4 : Q i j * (P i j / Q i j - 1) = P i j - Q i j := by
        field_simp
      nlinarith [h3, h4]
  have hG : ∑ i, ∑ j, (Q i j * log (P i j) - Q i j * log (Q i j))
      ≤ ∑ i, ∑ j, (P i j - Q i j) :=
    Finset.sum_le_sum (fun i _ => Finset.sum_le_sum (fun j _ => hgibbs i j))
  have hL : ∑ i, ∑ j, (Q i j * log (P i j) - Q i j * log (Q i j))
      = ∑ i, ∑ j, Q i j * log (P i j) - ∑ i, ∑ j, Q i j * log (Q i j) := by
    simp_rw [Finset.sum_sub_distrib]
  have hR : ∑ i, ∑ j, (P i j - Q i j) = 0 := by
    simp_rw [Finset.sum_sub_distrib, hrow]
    simp
  rw [hL, hR] at hG
  rw [hKL P hPsupp, hKL Q hQsupp]
  linarith

/-- **Sats 19 (b), logit over veier.** La nytten av en vei være additiv: et ledd
`du x i` for den øvre delen av veien (rest `x`) fram til og med aktør `i`, en
lenkekostnad `c i j`, og et ledd `dd j y` for kunde `j` og resten `y` nedover.
Summeres restene ut av logit-sannsynlighetene, får koblingen mellom de to
naboleddene formen u_i · e^{−α c_ij} · v_j. -/
theorem logit_product_form {μ ν : Type*} [Fintype μ] [Fintype ν]
    (α Z : ℝ) (du : μ → ι → ℝ) (dd : κ → ν → ℝ) (c : ι → κ → ℝ) (i : ι) (j : κ) :
    ∑ x, ∑ y, exp (α * (du x i - c i j + dd j y)) / Z
      = (∑ x, exp (α * du x i) / Z) * exp (-(α * c i j)) * (∑ y, exp (α * dd j y)) := by
  have h : ∀ x y, exp (α * (du x i - c i j + dd j y)) / Z
      = exp (α * du x i) / Z * exp (-(α * c i j)) * exp (α * dd j y) := by
    intro x y
    rw [show α * (du x i - c i j + dd j y) = α * du x i + -(α * c i j) + α * dd j y by ring,
      exp_add, exp_add]
    ring
  simp_rw [h]
  rw [Finset.sum_mul, Finset.sum_mul]
  refine Finset.sum_congr rfl (fun x _ => ?_)
  rw [Finset.mul_sum]

/-- **Sats 20 (b), identifikasjon opp til skalering.** Gir to faktoriseringer
u · A · v og u' · A' · v' samme strømmer, er A' = ρ_i · A · κ_j med
ρ = u/u' og κ = v/v'. -/
theorem factorization_scaling (A A' : ι → κ → ℝ) (u u' : ι → ℝ) (v v' : κ → ℝ)
    (hu' : ∀ i, u' i ≠ 0) (hv' : ∀ j, v' j ≠ 0)
    (h : ∀ i j, u i * A i j * v j = u' i * A' i j * v' j) (i : ι) (j : κ) :
    A' i j = (u i / u' i) * A i j * (v j / v' j) := by
  have e : u' i * A' i j * v' j = u i * A i j * v j := (h i j).symm
  calc A' i j = (u' i * A' i j * v' j) / (u' i * v' j) := by
        rw [eq_div_iff (mul_ne_zero (hu' i) (hv' j))]
        ring
    _ = (u i * A i j * v j) / (u' i * v' j) := by rw [e]
    _ = (u i / u' i) * A i j * (v j / v' j) := by ring

end Kindex
