import Mathlib
import Kindex.Sinkhorn

/-!
# K-index: monotonisitet, kjedeterskel og intervaller

* `feasible_mono`, `structural_monotone` — Sats 11, første del: å stenge lenker
  kan aldri øke K, fordi maksimum tas over en mindre mengde
* `chain_threshold`, `chain_threshold_hhi` — Sats 13: er K under T · ln(1/HHI*),
  har minst ett ledd h_t under ln(1/HHI*), og der er e^{−h_t} over HHI*
* `residual_entropy_le` — Sats 15, øvre grense: en rest r fordelt på høyst N
  aktører bidrar høyst r · ln(N/r)
* `joint_entropy_ge_col`, `joint_entropy_ge_row`, `joint_entropy_le_sum`,
  `cond_entropy_bounds` — del 9.2: max(0, H_t − H_(t+1)) ≤ h_t ≤ H_t og
  max(H_t, H_(t+1)) ≤ K ≤ H_t + H_(t+1) for to ledd
-/

open Finset Real

namespace Kindex

section Monotone

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- Stenges flere lenker (`A' i j = 0` der `A i j = 0`), blir mengden av
tillatte koblinger mindre. -/
theorem feasible_mono (r : ι → ℝ) (c : κ → ℝ) (A A' : ι → κ → ℝ)
    (hclose : ∀ i j, A i j = 0 → A' i j = 0) :
    Feasible r c A' ⊆ Feasible r c A := by
  intro Q hQ
  exact ⟨hQ.1, hQ.2.1, hQ.2.2.1, fun i j h => hQ.2.2.2 i j (hclose i j h)⟩

/-- **Sats 11, første del (strukturell monotonisitet).** La `P` ha størst
entropi blant koblingene som er tillatt under `A`. Stenges lenker, slik at
tilgangsmatrisen blir `A'`, har ingen kobling som er tillatt under `A'`, større
entropi enn `P`. Å stenge lenker kan altså aldri øke K. -/
theorem structural_monotone (r : ι → ℝ) (c : κ → ℝ) (A A' : ι → κ → ℝ)
    (hclose : ∀ i j, A i j = 0 → A' i j = 0) (P P' : ι → κ → ℝ)
    (hPmax : ∀ X ∈ Feasible r c A,
      -∑ i, ∑ j, X i j * log (X i j) ≤ -∑ i, ∑ j, P i j * log (P i j))
    (hP' : P' ∈ Feasible r c A') :
    -∑ i, ∑ j, P' i j * log (P' i j) ≤ -∑ i, ∑ j, P i j * log (P i j) :=
  hPmax P' (feasible_mono r c A A' hclose hP')

end Monotone

section Threshold

variable {τ : Type*} [Fintype τ]

/-- **Sats 13 (kjedeterskel).** Er summen av T tall under T · L, er minst ett
av dem under L: gjennomsnittet kan ikke ligge under alle leddene. Med
K = Σ_t h_t og L = ln(1/HHI*) er dette kjedeterskelen. -/
theorem chain_threshold (h : τ → ℝ) (L : ℝ)
    (hK : ∑ t, h t < Fintype.card τ * L) : ∃ t, h t < L := by
  by_contra hcon
  push_neg at hcon
  have h1 : ∑ _t : τ, L ≤ ∑ t, h t := Finset.sum_le_sum (fun t _ => hcon t)
  rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul] at h1
  linarith

/-- **Sats 13 med terskelen i HHI.** Er K under T · ln(1/HHI*), finnes et ledd
der e^{−h_t} er over HHI*. Med sats 7 (`cond_concentration_bound`) er da
kundemøtt HHI på det leddet over HHI*. -/
theorem chain_threshold_hhi (h : τ → ℝ) (Hs : ℝ) (hHs : 0 < Hs)
    (hK : ∑ t, h t < Fintype.card τ * log (1 / Hs)) : ∃ t, Hs < exp (-h t) := by
  obtain ⟨t, ht⟩ := chain_threshold h (log (1 / Hs)) hK
  refine ⟨t, ?_⟩
  have h1 : -log (1 / Hs) < -h t := by linarith
  have h2 : exp (-log (1 / Hs)) = Hs := by
    rw [one_div, log_inv, neg_neg, exp_log hHs]
  calc Hs = exp (-log (1 / Hs)) := h2.symm
    _ < exp (-h t) := exp_lt_exp.mpr h1

end Threshold

section Entropy

variable {κ : Type*} [Fintype κ]

/-- **Sats 15, øvre grense.** Er resten `r` fordelt på aktører med positive
andeler, og er de høyst `N`, bidrar resten høyst r · ln(N/r) til entropien.
Lik fordeling gir likhet. -/
theorem residual_entropy_le (u : κ → ℝ) (r N : ℝ) (hu : ∀ k, 0 < u k)
    (hsum : ∑ k, u k = r) (hN : (Fintype.card κ : ℝ) ≤ N) :
    -∑ k, u k * log (u k) ≤ r * log (N / r) := by
  rcases isEmpty_or_nonempty κ with hκ | hκ
  · haveI := hκ
    have hr : r = 0 := by
      rw [← hsum]
      simp
    rw [hr]
    simp
  haveI := hκ
  have hr : 0 < r := by
    rw [← hsum]
    exact Finset.sum_pos (fun k _ => hu k) Finset.univ_nonempty
  have hw : ∀ k, 0 < u k / r := fun k => div_pos (hu k) hr
  have hwsum : ∑ k, u k / r = 1 := by
    rw [← Finset.sum_div, hsum, div_self hr.ne']
  have hJ : ∑ k, u k / r * log (1 / u k) ≤ log (∑ k, u k / r * (1 / u k)) :=
    sum_mul_log_le_log_sum (fun k => u k / r) (fun k => 1 / u k) hw hwsum
      (fun k => one_div_pos.mpr (hu k))
  have e1 : ∀ k, u k / r * log (1 / u k) = -(u k * log (u k)) / r := by
    intro k
    rw [one_div, log_inv]
    ring
  have e2 : ∀ k, u k / r * (1 / u k) = 1 / r := by
    intro k
    have hk := (hu k).ne'
    have hr' := hr.ne'
    first
      | (field_simp; done)
      | (rw [div_mul_div_comm, mul_one, mul_comm, ← div_div, div_self hk])
      | (field_simp; ring)
  have h1 : ∑ k, u k / r * log (1 / u k) = -(∑ k, u k * log (u k)) / r := by
    simp_rw [e1]
    rw [← Finset.sum_div, Finset.sum_neg_distrib]
  have h2 : ∑ k, u k / r * (1 / u k) = Fintype.card κ * (1 / r) := by
    simp_rw [e2]
    rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
  rw [h1, h2] at hJ
  have hcard : (0 : ℝ) < Fintype.card κ := by exact_mod_cast Fintype.card_pos
  have h3 : Fintype.card κ * (1 / r) ≤ N / r := by
    have := div_nonneg (sub_nonneg.mpr hN) hr.le
    rw [sub_div] at this
    have e3 : (Fintype.card κ : ℝ) * (1 / r) = Fintype.card κ / r := by ring
    linarith
  have h4 : log (Fintype.card κ * (1 / r)) ≤ log (N / r) :=
    log_le_log (mul_pos hcard (one_div_pos.mpr hr)) h3
  have h5 : -(∑ k, u k * log (u k)) ≤ log (N / r) * r :=
    (div_le_iff₀ hr).mp (hJ.trans h4)
  linarith [mul_comm (log (N / r)) r]

end Entropy

section UnknownCouplings

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- Den felles entropien er minst entropien i kolonnesummene (kundeleddet):
betinget entropi er ikke negativ, h_t ≥ 0. -/
theorem joint_entropy_ge_col (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j) :
    -∑ j, (∑ i, P i j) * log (∑ i, P i j) ≤ -∑ i, ∑ j, P i j * log (P i j) := by
  have hterm : ∀ i j, P i j * log (P i j) ≤ P i j * log (∑ i', P i' j) := by
    intro i j
    rcases (hP i j).eq_or_lt with h0 | hpos
    · rw [← h0]
      simp
    · exact mul_le_mul_of_nonneg_left
        (log_le_log hpos (Finset.single_le_sum (fun i' _ => hP i' j) (Finset.mem_univ i)))
        hpos.le
  have h1 : ∑ i, ∑ j, P i j * log (P i j) ≤ ∑ i, ∑ j, P i j * log (∑ i', P i' j) :=
    Finset.sum_le_sum (fun i _ => Finset.sum_le_sum (fun j _ => hterm i j))
  have h2 : ∑ i, ∑ j, P i j * log (∑ i', P i' j) = ∑ j, (∑ i, P i j) * log (∑ i, P i j) := by
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl (fun j _ => by rw [Finset.sum_mul])
  linarith

/-- Den felles entropien er minst entropien i radsummene (leverandørleddet). -/
theorem joint_entropy_ge_row (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j) :
    -∑ i, (∑ j, P i j) * log (∑ j, P i j) ≤ -∑ i, ∑ j, P i j * log (P i j) := by
  have h : -∑ i, (∑ j, P i j) * log (∑ j, P i j) ≤ -∑ j, ∑ i, P i j * log (P i j) :=
    joint_entropy_ge_col (fun j i => P i j) (fun j i => hP i j)
  have e : ∑ j, ∑ i, P i j * log (P i j) = ∑ i, ∑ j, P i j * log (P i j) :=
    Finset.sum_comm
  linarith

/-- Den felles entropien er høyst summen av leddentropiene (gjensidig
informasjon er ikke negativ): K ≤ H_t + H_(t+1). -/
theorem joint_entropy_le_sum (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j)
    (hsum : ∑ i, ∑ j, P i j = 1) :
    -∑ i, ∑ j, P i j * log (P i j)
      ≤ (-∑ i, (∑ j, P i j) * log (∑ j, P i j))
        + (-∑ j, (∑ i, P i j) * log (∑ i, P i j)) := by
  have h1 := mutual_info_nonneg P hP hsum
  rw [mutual_info_eq P hP] at h1
  linarith

/-- **Del 9.2 (ukjente koblinger).** Med `P` som koblingen mellom ledd t (rader)
og ledd t + 1 (kolonner) er h_t = H(P) − H_(t+1), og
max(0, H_t − H_(t+1)) ≤ h_t ≤ H_t. -/
theorem cond_entropy_bounds (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j)
    (hsum : ∑ i, ∑ j, P i j = 1) :
    max 0 ((-∑ i, (∑ j, P i j) * log (∑ j, P i j))
        - (-∑ j, (∑ i, P i j) * log (∑ i, P i j)))
      ≤ (-∑ i, ∑ j, P i j * log (P i j)) - (-∑ j, (∑ i, P i j) * log (∑ i, P i j)) ∧
    (-∑ i, ∑ j, P i j * log (P i j)) - (-∑ j, (∑ i, P i j) * log (∑ i, P i j))
      ≤ -∑ i, (∑ j, P i j) * log (∑ j, P i j) := by
  have h1 := joint_entropy_ge_col P hP
  have h2 := joint_entropy_ge_row P hP
  have h3 := joint_entropy_le_sum P hP hsum
  refine ⟨max_le ?_ ?_, ?_⟩ <;> linarith

end UnknownCouplings

end Kindex
