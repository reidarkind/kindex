import Mathlib

/-!
# K-indeksen: maskinverifiserte kjerneresultater (proof of concept)

Formaliserer de algebraiske kjerneresultatene i working paper-en:

* `logsum_decomposition`  — Lemma 1: CS = E_p[δ] + H(p)/α (eksakt)
* `closure_formula`, `closure_CS` — Prop 3(ii): lukking gir ΔCS = (1/α) ln(1 − q)
* `path_hhi_mul` — sti-HHI er produktet av ledd-HHI-ene under åpen tilgang
* `entropy_prod` — Shannon-K er summen av leddentropiene under åpen tilgang
* `hhi_ge_exp_neg_entropy` — HHI ≥ e^{−H} (Rényi-ordning, orden 2 mot orden 1)
* `kl_ge_neg_log_mass` — KL(w ‖ r) ≥ −ln(masse av r), som gir ΔK_struct ≥ −ln(1 − q)
* `merger_hhi` — fusjon: ΔHHI = 2·s₁·s₂
-/

open Finset Real

namespace Kindex

section Logit

variable {ι : Type*} [Fintype ι] [Nonempty ι]

/-- Logit-partisjonsfunksjonen Z = Σ exp(α δ). -/
noncomputable def Z (α : ℝ) (δ : ι → ℝ) : ℝ := ∑ i, exp (α * δ i)

/-- Logit-valgsannsynlighetene. -/
noncomputable def p (α : ℝ) (δ : ι → ℝ) (i : ι) : ℝ := exp (α * δ i) / Z α δ

/-- Shannon-entropi i nats. -/
noncomputable def entropy (q : ι → ℝ) : ℝ := -∑ i, q i * log (q i)

lemma Z_pos (α : ℝ) (δ : ι → ℝ) : 0 < Z α δ := by
  unfold Z
  exact Finset.sum_pos (fun i _ => exp_pos _) Finset.univ_nonempty

lemma sum_p (α : ℝ) (δ : ι → ℝ) : ∑ i, p α δ i = 1 := by
  unfold p
  rw [← Finset.sum_div]
  exact div_self (Z_pos α δ).ne'

/-- **Lemma 1.** Konsumentoverskuddet (log-sum) er eksakt lik forventet
nettonytte pluss valgentropi delt på α. -/
theorem logsum_decomposition (α : ℝ) (hα : 0 < α) (δ : ι → ℝ) :
    (1 / α) * log (Z α δ) = ∑ i, p α δ i * δ i + (1 / α) * entropy (p α δ) := by
  have hZ := Z_pos α δ
  have hlog : ∀ i, log (p α δ i) = α * δ i - log (Z α δ) := by
    intro i
    unfold p
    rw [log_div (exp_pos _).ne' hZ.ne', log_exp]
  have h1 : ∑ i, p α δ i * log (p α δ i)
      = α * ∑ i, p α δ i * δ i - log (Z α δ) := by
    simp_rw [hlog, mul_sub]
    rw [Finset.sum_sub_distrib, ← Finset.sum_mul, sum_p, one_mul, Finset.mul_sum]
    congr 1
    apply Finset.sum_congr rfl
    intro i _
    ring
  unfold entropy
  rw [h1]
  field_simp
  ring

variable [DecidableEq ι]

/-- **Prop 3(ii), kjerne.** Fjernes mengden `R` av veier med samlet
sannsynlighetsmasse q, blir partisjonsfunksjonen (1 − q)·Z. -/
theorem closure_formula (α : ℝ) (δ : ι → ℝ) (R : Finset ι) :
    ∑ i ∈ Rᶜ, exp (α * δ i) = (1 - ∑ i ∈ R, p α δ i) * Z α δ := by
  have hZ := Z_pos α δ
  have h1 : ∑ i ∈ R, p α δ i = (∑ i ∈ R, exp (α * δ i)) / Z α δ := by
    unfold p
    rw [Finset.sum_div]
  rw [h1, sub_mul, one_mul, div_mul_cancel₀ _ hZ.ne']
  have h2 := Finset.sum_add_sum_compl R (fun i => exp (α * δ i))
  unfold Z
  linarith

/-- **Prop 3(ii).** ΔCS = (1/α)·ln(1 − q) ved lukking til faste priser. -/
theorem closure_CS (α : ℝ) (δ : ι → ℝ) (R : Finset ι)
    (hq : ∑ i ∈ R, p α δ i < 1) :
    (1 / α) * log (∑ i ∈ Rᶜ, exp (α * δ i)) - (1 / α) * log (Z α δ)
      = (1 / α) * log (1 - ∑ i ∈ R, p α δ i) := by
  have hZ := Z_pos α δ
  rw [closure_formula, log_mul (by linarith) hZ.ne']
  ring

end Logit

section Chain

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- **Sti-HHI.** Under åpen tilgang (uavhengige ledd) er HHI over veier lik
produktet av leddenes HHI. -/
theorem path_hhi_mul (a : ι → ℝ) (b : κ → ℝ) :
    ∑ x : ι × κ, (a x.1 * b x.2) ^ 2 = (∑ i, a i ^ 2) * (∑ j, b j ^ 2) := by
  rw [Fintype.sum_prod_type, Finset.sum_mul_sum]
  apply Finset.sum_congr rfl
  intro i _
  apply Finset.sum_congr rfl
  intro j _
  ring

/-- **Shannon-K under åpen tilgang.** Stientropien er summen av leddentropiene. -/
theorem entropy_prod (a : ι → ℝ) (b : κ → ℝ)
    (ha : ∑ i, a i = 1) (hb : ∑ j, b j = 1) :
    -∑ x : ι × κ, (a x.1 * b x.2) * log (a x.1 * b x.2)
      = (-∑ i, a i * log (a i)) + (-∑ j, b j * log (b j)) := by
  have hterm : ∀ i j, (a i * b j) * log (a i * b j)
      = b j * (a i * log (a i)) + a i * (b j * log (b j)) := by
    intro i j
    by_cases hi : a i = 0
    · simp [hi]
    by_cases hj : b j = 0
    · simp [hj]
    rw [log_mul hi hj]
    ring
  rw [Fintype.sum_prod_type]
  simp_rw [hterm, Finset.sum_add_distrib, ← Finset.sum_mul, ← Finset.mul_sum, hb]
  rw [← Finset.sum_mul, ha]
  ring

end Chain

section Inequalities

variable {ι : Type*} [Fintype ι]

/-- Jensen for logaritmen med positive vekter som summerer til 1. -/
lemma sum_mul_log_le_log_sum (w x : ι → ℝ) (hw : ∀ i, 0 < w i)
    (hsum : ∑ i, w i = 1) (hx : ∀ i, 0 < x i) :
    ∑ i, w i * log (x i) ≤ log (∑ i, w i * x i) := by
  have h := strictConcaveOn_log_Ioi.concaveOn.le_map_sum
    (t := Finset.univ) (w := w) (p := x)
    (fun i _ => (hw i).le) hsum (fun i _ => hx i)
  simpa [smul_eq_mul] using h

/-- **HHI ≥ e^{−H}.** Rényi-ordningen mellom orden 2 (HHI) og orden 1 (Shannon). -/
theorem hhi_ge_exp_neg_entropy (s : ι → ℝ) (hs : ∀ i, 0 < s i)
    (hsum : ∑ i, s i = 1) :
    exp (∑ i, s i * log (s i)) ≤ ∑ i, s i ^ 2 := by
  have h := sum_mul_log_le_log_sum s s hs hsum hs
  have hpos : 0 < ∑ i, s i * s i := by
    have hne : (Finset.univ : Finset ι).Nonempty := by
      by_contra hcon
      rw [Finset.not_nonempty_iff_eq_empty] at hcon
      rw [hcon] at hsum
      simp at hsum
    exact Finset.sum_pos (fun i _ => mul_pos (hs i) (hs i)) hne
  calc exp (∑ i, s i * log (s i))
      ≤ exp (log (∑ i, s i * s i)) := exp_le_exp.mpr h
    _ = ∑ i, s i * s i := exp_log hpos
    _ = ∑ i, s i ^ 2 := by
        apply Finset.sum_congr rfl
        intro i _
        ring

/-- **KL-grense.** For en fordeling `w` og positive tall `r` (en delmasse) er
KL(w ‖ r) ≥ −ln(Σ r). Med `w` = maks-entropi-koblingen på den gjenværende
støtten og `r` = den åpne koblingens masse der, gir dette
ΔK_struct ≥ −ln(1 − q). -/
theorem kl_ge_neg_log_mass (w r : ι → ℝ) (hw : ∀ i, 0 < w i)
    (hsum : ∑ i, w i = 1) (hr : ∀ i, 0 < r i) :
    -log (∑ i, r i) ≤ ∑ i, w i * log (w i / r i) := by
  have h := sum_mul_log_le_log_sum w (fun i => r i / w i) hw hsum
    (fun i => div_pos (hr i) (hw i))
  have h1 : ∑ i, w i * (r i / w i) = ∑ i, r i := by
    apply Finset.sum_congr rfl
    intro i _
    field_simp [(hw i).ne']
  have h2 : ∑ i, w i * log (r i / w i) = -∑ i, w i * log (w i / r i) := by
    rw [← Finset.sum_neg_distrib]
    apply Finset.sum_congr rfl
    intro i _
    rw [log_div (hr i).ne' (hw i).ne', log_div (hw i).ne' (hr i).ne']
    ring
  rw [h1, h2] at h
  linarith

/-- **Fusjon og HHI.** Slås to andeler sammen, øker kvadratsummen med 2·s₁·s₂. -/
theorem merger_hhi (s₁ s₂ : ℝ) : (s₁ + s₂) ^ 2 - (s₁ ^ 2 + s₂ ^ 2) = 2 * s₁ * s₂ := by
  ring

end Inequalities

end Kindex
