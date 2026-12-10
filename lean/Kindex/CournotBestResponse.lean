import Mathlib
import Kindex.CournotClosed

/-!
# Cournot med konstant elastisitet: Kuhn–Tucker gir beste svar

En aktør møter konkurrentenes samlede mengde R ≥ 0, invers etterspørsel
P(Q) = A·Q^(−1/ε) (A > 0, ε > 0) og kostnad c > 0. Profitten er
π(q) = q·A·(q + R)^(−1/ε) − c·q for q ≥ 0, med derivert π′(q) = MR(q) − c der
MR(q) = A·(q + R)^(−1/ε)·(1 − s/ε) og s = q/(q + R).

MR er strengt avtagende der den er positiv (begge faktorene er positive og
avtagende), og π′ ≤ −c < 0 der 1 − s/ε ≤ 0. Derfor krysser π′ null høyst én gang,
ovenfra, og Kuhn–Tucker-betingelsene gir det globale maksimum.

* `invDemand`, `profit`, `mr` — invers etterspørsel, profitt og marginalinntekt
* `hasDerivAt_profit`        — π′(q) = MR(q) − c for q + R > 0
* `mr_lt`                    — MR er strengt avtagende der den er positiv
* `best_response_interior`   — q* > 0 med MR(q*) = c er entydig globalt maksimum på [0, ∞)
* `best_response_corner`     — A·R^(−1/ε) ≤ c (π′(0) ≤ 0) gir q = 0 som entydig maksimum
* `eq_best_response`         — i en likevekt etter `IsEq` (normalisert: Q = 1, A = P,
                               R_i = Σ_{j≠i} s_j) er s_i entydig globalt beste svar
-/

open Set Finset

namespace Kindex.CournotBestResponse

/-- Invers etterspørsel P(Q) = A·Q^(−1/ε). -/
noncomputable def invDemand (A ε Q : ℝ) : ℝ := A * Q ^ (-(1 / ε))

/-- Profitten π(q) = q·P(q + R) − c·q når konkurrentene produserer R til sammen. -/
noncomputable def profit (A ε c R q : ℝ) : ℝ := q * invDemand A ε (q + R) - c * q

/-- Marginalinntekten MR(q) = P(q + R)·(1 − s/ε) med s = q/(q + R). -/
noncomputable def mr (A ε R q : ℝ) : ℝ := invDemand A ε (q + R) * (1 - q / (q + R) / ε)

variable {A ε c R : ℝ}

/-- Normaliseringen: med samlet mengde 1 er prisen A. -/
@[simp] lemma invDemand_one (A ε : ℝ) : invDemand A ε 1 = A := by
  simp [invDemand]

/-- π′(q) = MR(q) − c der q + R > 0. -/
lemma hasDerivAt_profit {q : ℝ} (hqR : 0 < q + R) :
    HasDerivAt (profit A ε c R) (mr A ε R q - c) q := by
  have h1 : HasDerivAt (fun x => (x + R) ^ (-(1 / ε))) (1 * (-(1 / ε)) * (q + R) ^ (-(1 / ε) - 1))
      q := ((hasDerivAt_id' q).add_const R).rpow_const (Or.inl hqR.ne')
  have h2 := ((hasDerivAt_id' q).mul (h1.const_mul A)).sub ((hasDerivAt_id' q).const_mul c)
  convert h2 using 1
  · funext x
    simp only [profit, invDemand, Pi.mul_apply, Pi.sub_apply]
  · rw [Real.rpow_sub_one hqR.ne']
    simp only [mr, invDemand]
    field_simp
    ring

lemma continuousOn_profit {D : Set ℝ} (hD : ∀ q ∈ D, 0 < q + R) :
    ContinuousOn (profit A ε c R) D :=
  fun q hq =>
    (hasDerivAt_profit (A := A) (ε := ε) (c := c) (hD q hq)).continuousAt.continuousWithinAt

/-- **MR er strengt avtagende der den er positiv.** For 0 ≤ q₁ < q₂ med MR(q₂) > 0 er
MR(q₂) < MR(q₁). -/
lemma mr_lt (hA : 0 < A) (hε : 0 < ε) (hR : 0 ≤ R) {q₁ q₂ : ℝ}
    (h1R : 0 < q₁ + R) (h12 : q₁ < q₂) (hpos : 0 < mr A ε R q₂) :
    mr A ε R q₂ < mr A ε R q₁ := by
  have h2R : 0 < q₂ + R := by linarith
  have hX₁ : 0 < (q₁ + R) ^ (-(1 / ε)) := Real.rpow_pos_of_pos h1R _
  have hX₂ : 0 < (q₂ + R) ^ (-(1 / ε)) := Real.rpow_pos_of_pos h2R _
  have hX : (q₂ + R) ^ (-(1 / ε)) < (q₁ + R) ^ (-(1 / ε)) :=
    Real.rpow_lt_rpow_of_neg h1R (by linarith) (by have := one_div_pos.mpr hε; linarith)
  have hs : q₁ / (q₁ + R) ≤ q₂ / (q₂ + R) := by
    rw [div_le_div_iff₀ h1R h2R]; nlinarith
  have hY : q₁ / (q₁ + R) / ε ≤ q₂ / (q₂ + R) / ε := div_le_div_of_nonneg_right hs hε.le
  unfold mr invDemand at hpos ⊢
  have hY₂ : 0 < 1 - q₂ / (q₂ + R) / ε := (pos_iff_pos_of_mul_pos hpos).mp (mul_pos hA hX₂)
  calc A * (q₂ + R) ^ (-(1 / ε)) * (1 - q₂ / (q₂ + R) / ε)
      < A * (q₁ + R) ^ (-(1 / ε)) * (1 - q₂ / (q₂ + R) / ε) := by gcongr
    _ ≤ A * (q₁ + R) ^ (-(1 / ε)) * (1 - q₁ / (q₁ + R) / ε) := by gcongr

/-- π′ < 0 på (q₀, ∞) når MR(q₀) ≤ c: enten er MR(q) ≤ 0 < c, eller MR(q) < MR(q₀). -/
lemma mr_lt_c (hA : 0 < A) (hε : 0 < ε) (hc : 0 < c) (hR : 0 ≤ R) {q₀ q : ℝ}
    (h0R : 0 < q₀ + R) (hq : q₀ < q) (hle : mr A ε R q₀ ≤ c) : mr A ε R q < c := by
  rcases le_or_gt (mr A ε R q) 0 with h | h
  · linarith
  · exact lt_of_lt_of_le (mr_lt hA hε hR h0R hq h) hle

/-- **Indre beste svar.** Er q* > 0 og MR(q*) = c (π′(q*) = 0), er π(q) < π(q*) for
alle q ≥ 0 med q ≠ q*: q* er entydig globalt maksimum av π på [0, ∞). -/
theorem best_response_interior (hA : 0 < A) (hε : 0 < ε) (hc : 0 < c) (hR : 0 ≤ R)
    {qs : ℝ} (hqs : 0 < qs) (hfoc : mr A ε R qs = c) {q : ℝ} (hq : 0 ≤ q) (hne : q ≠ qs) :
    profit A ε c R q < profit A ε c R qs := by
  have hsR : 0 < qs + R := by linarith
  rcases hq.lt_or_eq with hq0 | hq0
  · rcases lt_or_gt_of_ne hne with hlt | hgt
    · -- π er strengt voksende på (0, q*]
      have hmono : StrictMonoOn (profit A ε c R) (Ioc 0 qs) := by
        refine strictMonoOn_of_deriv_pos (convex_Ioc 0 qs)
          (continuousOn_profit fun x hx => by linarith [hx.1]) fun x hx => ?_
        rw [interior_Ioc] at hx
        rw [(hasDerivAt_profit (A := A) (ε := ε) (c := c) (by linarith [hx.1] : 0 < x + R)).deriv,
          sub_pos, ← hfoc]
        exact mr_lt hA hε hR (by linarith [hx.1]) hx.2 (by rw [hfoc]; exact hc)
      exact hmono ⟨hq0, hlt.le⟩ ⟨hqs, le_rfl⟩ hlt
    · -- π er strengt avtagende på [q*, ∞)
      have hanti : StrictAntiOn (profit A ε c R) (Ici qs) := by
        refine strictAntiOn_of_deriv_neg (convex_Ici qs)
          (continuousOn_profit fun x hx => by linarith [mem_Ici.mp hx]) fun x hx => ?_
        rw [interior_Ici] at hx
        rw [(hasDerivAt_profit (A := A) (ε := ε) (c := c)
          (by linarith [mem_Ioi.mp hx] : 0 < x + R)).deriv, sub_neg]
        exact mr_lt_c hA hε hc hR hsR hx hfoc.le
      exact hanti (mem_Ici.mpr le_rfl) (mem_Ici.mpr hgt.le) hgt
  · -- q = 0: π(0) = 0 < q*·(P(q* + R) − c), siden c = P·(1 − s*/ε) < P
    subst hq0
    have hD : 0 < invDemand A ε (qs + R) := mul_pos hA (Real.rpow_pos_of_pos hsR _)
    have ht : 0 < qs / (qs + R) / ε := div_pos (div_pos hqs hsR) hε
    have hcD : c < invDemand A ε (qs + R) := by
      rw [← hfoc, mr]; nlinarith
    simp only [profit, zero_mul, mul_zero, sub_zero]
    nlinarith

/-- Ikke-streng form: q* er et globalt maksimum av π på [0, ∞). -/
theorem best_response_interior_le (hA : 0 < A) (hε : 0 < ε) (hc : 0 < c) (hR : 0 ≤ R)
    {qs : ℝ} (hqs : 0 < qs) (hfoc : mr A ε R qs = c) {q : ℝ} (hq : 0 ≤ q) :
    profit A ε c R q ≤ profit A ε c R qs := by
  rcases eq_or_ne q qs with h | h
  · rw [h]
  · exact (best_response_interior hA hε hc hR hqs hfoc hq h).le

/-- **Hjørneløsning.** Er R > 0 og A·R^(−1/ε) ≤ c (π′(0) ≤ 0), er π(q) < π(0) = 0 for
alle q > 0: q = 0 er entydig globalt maksimum av π på [0, ∞). -/
theorem best_response_corner (hA : 0 < A) (hε : 0 < ε) (hc : 0 < c) (hR : 0 < R)
    (h0 : A * R ^ (-(1 / ε)) ≤ c) {q : ℝ} (hq : 0 < q) :
    profit A ε c R q < profit A ε c R 0 := by
  have hmr0 : mr A ε R 0 ≤ c := by simpa [mr, invDemand] using h0
  have hanti : StrictAntiOn (profit A ε c R) (Ici 0) := by
    refine strictAntiOn_of_deriv_neg (convex_Ici 0)
      (continuousOn_profit fun x hx => by linarith [mem_Ici.mp hx]) fun x hx => ?_
    rw [interior_Ici] at hx
    rw [(hasDerivAt_profit (A := A) (ε := ε) (c := c)
      (by linarith [mem_Ioi.mp hx] : 0 < x + R)).deriv, sub_neg]
    exact mr_lt_c hA hε hc hR.le (by linarith) hx hmr0
  exact hanti (mem_Ici.mpr le_rfl) (mem_Ici.mpr hq.le) hq

/-! ## Koblingen til `IsEq`

Normaliseringen i `CournotClosed`: samlet mengde Q = 1, så q_i = s_i, og invers
etterspørsel P(Q) = P·Q^(−1/ε) går gjennom likevektsprisen (A = P, `invDemand_one`).
Aktør i møter R_i = Σ_{j≠i} s_j = 1 − s_i. -/

section Link

open Kindex.CournotClosed

variable {ι : Type*} [Fintype ι] [DecidableEq ι] {P : ℝ} {cs s : ι → ℝ}

/-- **Likevekt gir beste svar.** I en likevekt etter `IsEq` (normalisert: Q = 1, A = P)
er hver aktørs andel s_i entydig globalt beste svar på de andres samlede mengde
R_i = Σ_{j≠i} s_j: π_i(q) < π_i(s_i) for alle q ≥ 0 med q ≠ s_i. -/
theorem eq_best_response (hε : 0 < ε) (hc : ∀ i, 0 < cs i) (h : IsEq ε cs P s) (i : ι)
    {q : ℝ} (hq : 0 ≤ q) (hne : q ≠ s i) :
    profit P ε (cs i) (∑ j ∈ univ.erase i, s j) q <
      profit P ε (cs i) (∑ j ∈ univ.erase i, s j) (s i) := by
  have hP := h.pos
  have htot : s i + ∑ j ∈ univ.erase i, s j = 1 := by
    rw [Finset.add_sum_erase _ _ (Finset.mem_univ i), h.sum_one]
  have hR : 0 ≤ ∑ j ∈ univ.erase i, s j := Finset.sum_nonneg fun j _ => h.nonneg j
  rcases (h.nonneg i).lt_or_eq with hs | hs
  · refine best_response_interior hP hε (hc i) hR hs ?_ hq hne
    rw [mr, htot, invDemand_one, div_one]
    exact h.foc i hs
  · have hR1 : ∑ j ∈ univ.erase i, s j = 1 := by rw [← hs] at htot; linarith
    rw [← hs] at hne ⊢
    rw [hR1] at *
    refine best_response_corner hP hε (hc i) one_pos ?_ (lt_of_le_of_ne hq hne.symm)
    simpa using h.corner i hs.symm

/-- Ikke-streng form: s_i er et globalt beste svar, π_i(q) ≤ π_i(s_i) for alle q ≥ 0. -/
theorem eq_best_response_le (hε : 0 < ε) (hc : ∀ i, 0 < cs i) (h : IsEq ε cs P s) (i : ι)
    {q : ℝ} (hq : 0 ≤ q) :
    profit P ε (cs i) (∑ j ∈ univ.erase i, s j) q ≤
      profit P ε (cs i) (∑ j ∈ univ.erase i, s j) (s i) := by
  rcases eq_or_ne q (s i) with h' | h'
  · rw [h']
  · exact (eq_best_response hε hc h i hq h').le

end Link

end Kindex.CournotBestResponse
