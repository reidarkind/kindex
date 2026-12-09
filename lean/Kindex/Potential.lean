import Mathlib
import Kindex.Basic
import Kindex.Chain

/-!
# K-indeksen, del 3: lukkingspotensial

* `closure_potential` — Sats 16: stenger én aktør (rad `i0`, andel `s`) egne
  lenker mot ett naboledd, er den gjensidige informasjonen høyst den binære
  entropien −s ln s − (1 − s) ln(1 − s).

Forutsetningen `hrow` sier at alle andre rader har samme fordeling `v` over
motparter. Det er nettopp formen maks-entropi-koblingen u_i · A_ij · v_j har
når bare rad `i0` i tilgangsmatrisen avviker fra 1.
-/

open Finset Real

namespace Kindex

variable {ι κ : Type*} [Fintype ι] [Fintype κ] [DecidableEq ι]

theorem closure_potential (P : ι → κ → ℝ) (i0 : ι) (v : κ → ℝ) (s : ℝ)
    (hP : ∀ i j, 0 ≤ P i j) (hsum : ∑ i, ∑ j, P i j = 1) (hv : ∀ j, 0 ≤ v j)
    (hrow : ∀ k, k ≠ i0 → ∀ j, P k j = (∑ j', P k j') * v j)
    (hs : ∑ j, P i0 j = s) (hs0 : 0 < s) (hs1 : s < 1) :
    ∑ i, ∑ j, P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j)))
      ≤ -s * log s - (1 - s) * log (1 - s) := by
  have h1s : 0 < 1 - s := by linarith
  -- Kolonnemassen er minst (1 − s) · v j.
  have hcol : ∀ j, (1 - s) * v j ≤ ∑ i', P i' j := by
    intro j
    have hle : ∀ i', (∑ j', P i' j') * v j - (if i' = i0 then s * v j else 0) ≤ P i' j := by
      intro i'
      by_cases h : i' = i0
      · rw [if_pos h, h, hs]
        linarith [hP i0 j]
      · rw [if_neg h, sub_zero]
        exact (hrow i' h j).ge
    have heq : ∑ i', ((∑ j', P i' j') * v j - (if i' = i0 then s * v j else 0))
        = (1 - s) * v j := by
      rw [Finset.sum_sub_distrib, ← Finset.sum_mul, hsum, Finset.sum_ite_eq']
      simp
      ring
    rw [← heq]
    exact Finset.sum_le_sum (fun i' _ => hle i')
  -- Leddvis grense.
  have hterm : ∀ i j, P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j)))
      ≤ -(P i j * log (1 - s))
        + (if i = i0 then P i j * (log (1 - s) - log s) else 0) := by
    intro i j
    rcases (hP i j).eq_or_lt with h0 | hpos
    · rw [← h0]
      by_cases h : i = i0 <;> simp [h]
    · have hc : 0 < ∑ i', P i' j :=
        lt_of_lt_of_le hpos
          (Finset.single_le_sum (fun i' _ => hP i' j) (Finset.mem_univ i))
      by_cases h : i = i0
      · rw [if_pos h]
        have hr : ∑ j', P i j' = s := by rw [h]; exact hs
        rw [hr]
        have hPc : P i j ≤ ∑ i', P i' j :=
          Finset.single_le_sum (fun i' _ => hP i' j) (Finset.mem_univ i)
        have hlog : log (P i j / (s * ∑ i', P i' j)) ≤ -log s := by
          rw [log_div hpos.ne' (mul_pos hs0 hc).ne', log_mul hs0.ne' hc.ne']
          have := log_le_log hpos hPc
          linarith
        have h3 := mul_le_mul_of_nonneg_left hlog hpos.le
        nlinarith [h3]
      · rw [if_neg h, add_zero]
        have hPk := hrow i h j
        have hr : 0 < ∑ j', P i j' :=
          lt_of_lt_of_le hpos
            (Finset.single_le_sum (fun j' _ => hP i j') (Finset.mem_univ j))
        have hvpos : 0 < v j := by
          rcases (hv j).eq_or_lt with hv0 | hvp
          · rw [← hv0, mul_zero] at hPk
            linarith
          · exact hvp
        have hfrac : P i j / ((∑ j', P i j') * (∑ i', P i' j))
            = v j / (∑ i', P i' j) := by
          have : P i j / ((∑ j', P i j') * (∑ i', P i' j))
              = ((∑ j', P i j') * v j) / ((∑ j', P i j') * (∑ i', P i' j)) := by
            congr 1
          rw [this]
          exact mul_div_mul_left _ _ hr.ne'
        have hlog : log (v j / ∑ i', P i' j) ≤ -log (1 - s) := by
          have hle : v j / (∑ i', P i' j) ≤ 1 / (1 - s) := by
            rw [div_le_div_iff₀ hc h1s]
            linarith [hcol j]
          have h4 := log_le_log (div_pos hvpos hc) hle
          rw [one_div, log_inv] at h4
          exact h4
        rw [hfrac]
        have h3 := mul_le_mul_of_nonneg_left hlog hpos.le
        linarith
  -- Summering.
  have hA : ∑ i, ∑ j, P i j * log (1 - s) = log (1 - s) := by
    simp_rw [← Finset.sum_mul]
    rw [hsum, one_mul]
  have hB : ∑ i, ∑ j, (if i = i0 then P i j * (log (1 - s) - log s) else 0)
      = s * (log (1 - s) - log s) := by
    have hinner : ∀ i, ∑ j, (if i = i0 then P i j * (log (1 - s) - log s) else 0)
        = if i = i0 then (∑ j, P i j) * (log (1 - s) - log s) else 0 := by
      intro i
      by_cases h : i = i0 <;> simp [h, Finset.sum_mul]
    simp_rw [hinner]
    rw [Finset.sum_ite_eq']
    simp [hs]
  have hsplit : ∑ i, ∑ j, (-(P i j * log (1 - s))
        + (if i = i0 then P i j * (log (1 - s) - log s) else 0))
      = -(∑ i, ∑ j, P i j * log (1 - s))
        + ∑ i, ∑ j, (if i = i0 then P i j * (log (1 - s) - log s) else 0) := by
    simp_rw [Finset.sum_add_distrib, Finset.sum_neg_distrib]
  calc ∑ i, ∑ j, P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j)))
      ≤ ∑ i, ∑ j, (-(P i j * log (1 - s))
          + (if i = i0 then P i j * (log (1 - s) - log s) else 0)) :=
        Finset.sum_le_sum (fun i _ => Finset.sum_le_sum (fun j _ => hterm i j))
    _ = -s * log s - (1 - s) * log (1 - s) := by
        rw [hsplit, hA, hB]
        ring

end Kindex
