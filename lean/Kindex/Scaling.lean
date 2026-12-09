import Mathlib
import Kindex.Sinkhorn

/-!
# K-indeksen, tillegg: døde lenker og eksistens av skaleringen

* `dead_link_of_tight`            — en mettet delmengde gjør lenker døde
* `product_form_max_entropy_dead` — gjenkjenning når døde lenker er fjernet
* `exists_dual_minimizer`         — det duale problemet har et minimum
* `row_stationary`                — i minimum stemmer radsummene
* `exists_scaling`                — Sinkhorns eksistenssats: finnes en tillatt
                                    kobling som bruker alle åpne lenker, finnes
                                    positive u, v slik at u_i · A_ij · v_j er
                                    tillatt
* `max_entropy_is_product_form`   — da er koblingen med størst entropi nettopp
                                    denne
-/

open Finset Real

namespace Kindex

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-! ### Døde lenker -/

/-- **Mettet delmengde.** Kan aktørene i `R` bare levere til kundene i `C`, og
summerer andelene deres til det samme, fyller `R` hele behovet i `C`. Enhver
lenke inn i `C` fra en aktør utenfor `R` er da død: den bærer null i alle
tillatte koblinger, selv om den er åpen. -/
theorem dead_link_of_tight [DecidableEq ι] (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (R : Finset ι) (C : Finset κ)
    (hclosed : ∀ k ∈ R, ∀ l, l ∉ C → A k l = 0)
    (htight : ∑ k ∈ R, r k = ∑ l ∈ C, c l)
    (Q : ι → κ → ℝ) (hQ : Q ∈ Feasible r c A)
    (i : ι) (hi : i ∉ R) (j : κ) (hj : j ∈ C) : Q i j = 0 := by
  have hterm : ∀ l ∈ C, 0 ≤ (∑ k, Q k l) - ∑ k ∈ R, Q k l := fun l _ =>
    sub_nonneg.mpr (Finset.sum_le_sum_of_subset_of_nonneg (Finset.subset_univ R)
      (fun k _ _ => hQ.1 k l))
  have hsum0 : ∑ l ∈ C, ((∑ k, Q k l) - ∑ k ∈ R, Q k l) = 0 := by
    rw [Finset.sum_sub_distrib]
    have e1 : ∑ l ∈ C, ∑ k, Q k l = ∑ l ∈ C, c l :=
      Finset.sum_congr rfl (fun l _ => hQ.2.2.1 l)
    have e2 : ∑ l ∈ C, ∑ k ∈ R, Q k l = ∑ k ∈ R, r k := by
      rw [Finset.sum_comm]
      refine Finset.sum_congr rfl (fun k hk => ?_)
      rw [← hQ.2.1 k]
      exact Finset.sum_subset (Finset.subset_univ C)
        (fun l _ hl => hQ.2.2.2 k l (hclosed k hk l hl))
    rw [e1, e2, htight]
    ring
  have hj0 := (Finset.sum_eq_zero_iff_of_nonneg hterm).mp hsum0 j hj
  have hins : ∑ k ∈ insert i R, Q k j ≤ ∑ k, Q k j :=
    Finset.sum_le_sum_of_subset_of_nonneg (Finset.subset_univ _) (fun k _ _ => hQ.1 k j)
  rw [Finset.sum_insert hi] at hins
  exact le_antisymm (by linarith) (hQ.1 i j)

/-- **Gjenkjenning med døde lenker.** La `B` være tilgangsmatrisen etter at
døde lenker er fjernet. Har en tillatt kobling formen u_i · B_ij · v_j, har den
størst entropi blant alle koblinger som er tillatt under den opprinnelige `A`. -/
theorem product_form_max_entropy_dead (r : ι → ℝ) (c : κ → ℝ) (A B P : ι → κ → ℝ)
    (u : ι → ℝ) (v : κ → ℝ) (hu : ∀ i, 0 < u i) (hv : ∀ j, 0 < v j)
    (hB : ∀ i j, B i j = 0 ∨ B i j = 1) (hPform : ∀ i j, P i j = u i * B i j * v j)
    (hPF : P ∈ Feasible r c A)
    (hdead : ∀ Q ∈ Feasible r c A, ∀ i j, B i j = 0 → Q i j = 0) :
    ∀ Q ∈ Feasible r c A,
      -∑ i, ∑ j, Q i j * log (Q i j) ≤ -∑ i, ∑ j, P i j * log (P i j) := by
  intro Q hQ
  exact product_form_max_entropy P Q B u v hu hv hB hPform hQ.1 (hdead Q hQ)
    (fun i => by rw [hQ.2.1 i, hPF.2.1 i]) (fun j => by rw [hQ.2.2.1 j, hPF.2.2.1 j])

/-! ### Eksistens av skaleringen -/

/-- Den lineære avbildningen (a, b) ↦ A_ij · (a_i + b_j). -/
def dualMap (A : ι → κ → ℝ) : ((ι → ℝ) × (κ → ℝ)) →ₗ[ℝ] (ι → κ → ℝ) where
  toFun ab := fun i j => A i j * (ab.1 i + ab.2 j)
  map_add' x y := by
    funext i j
    simp only [Prod.fst_add, Prod.snd_add, Pi.add_apply]
    ring
  map_smul' t x := by
    funext i j
    simp only [Prod.smul_fst, Prod.smul_snd, Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

lemma dualMap_apply (A : ι → κ → ℝ) (ab : (ι → ℝ) × (κ → ℝ)) (i : ι) (j : κ) :
    dualMap A ab i j = A i j * (ab.1 i + ab.2 j) := rfl

/-- Er (e^t − 1)·S − t·R ≥ 0 for alle t, med S, R > 0, er S = R. -/
lemma eq_of_exp_perturb (S R : ℝ) (hS : 0 < S) (hR : 0 < R)
    (h : ∀ t : ℝ, 0 ≤ (exp t - 1) * S - t * R) : S = R := by
  by_contra hne
  have hx : 0 < S / R := div_pos hS hR
  have hx1 : S / R ≠ 1 := by
    intro h1
    rw [div_eq_one_iff_eq hR.ne'] at h1
    exact hne h1
  have hlog := Real.log_lt_sub_one_of_pos hx hx1
  have ht := h (log (R / S))
  rw [exp_log (div_pos hR hS)] at ht
  have hinv : log (R / S) = -log (S / R) := by
    rw [← log_inv, inv_div]
  rw [hinv] at ht
  have h1 : (R / S - 1) * S = R - S := by
    field_simp
  rw [h1] at ht
  have h2 : log (S / R) * R < (S / R - 1) * R := mul_lt_mul_of_pos_right hlog hR
  have h3 : (S / R - 1) * R = S - R := by
    field_simp
  linarith

/-- **Det duale problemet har et minimum.** -/
theorem exists_dual_minimizer (A Q0 : ι → κ → ℝ) (hA : ∀ i j, A i j = 0 ∨ A i j = 1)
    (hpos : ∀ i j, A i j = 1 → 0 < Q0 i j) :
    ∃ (a : ι → ℝ) (b : κ → ℝ), ∀ (a' : ι → ℝ) (b' : κ → ℝ),
      ∑ i, ∑ j, A i j * (exp (a i + b j) - Q0 i j * (a i + b j))
        ≤ ∑ i, ∑ j, A i j * (exp (a' i + b' j) - Q0 i j * (a' i + b' j)) := by
  obtain ⟨Φ, hΦ⟩ : ∃ Φ : (ι → κ → ℝ) → ℝ, ∀ θ, Φ θ
      = ∑ i, ∑ j, A i j * (exp (θ i j) - Q0 i j * θ i j) := ⟨_, fun _ => rfl⟩
  have hΦT : ∀ (a : ι → ℝ) (b : κ → ℝ), Φ (dualMap A (a, b))
      = ∑ i, ∑ j, A i j * (exp (a i + b j) - Q0 i j * (a i + b j)) := by
    intro a b
    rw [hΦ]
    refine Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => ?_))
    rw [dualMap_apply]
    rcases hA i j with h | h
    · rw [h]
      simp
    · rw [h]
      simp
  obtain ⟨m, hm⟩ : ∃ m : ι → κ → ℝ, ∀ i j, m i j
      = A i j * (Q0 i j - Q0 i j * log (Q0 i j)) := ⟨_, fun _ _ => rfl⟩
  have hlow : ∀ (θ : ι → κ → ℝ) i j,
      m i j ≤ A i j * (exp (θ i j) - Q0 i j * θ i j) := by
    intro θ i j
    rw [hm]
    rcases hA i j with h | h
    · rw [h]
      simp
    · rw [h, one_mul, one_mul]
      have hq := hpos i j h
      have h1 := Real.add_one_le_exp (θ i j - log (Q0 i j))
      rw [exp_sub, exp_log hq, le_div_iff₀ hq] at h1
      nlinarith [h1]
  obtain ⟨D, hD⟩ : ∃ D : ℝ, D = Φ 0 - ∑ i, ∑ j, m i j := ⟨_, rfl⟩
  have hsub : ∀ θ : ι → κ → ℝ, Φ θ ≤ Φ 0 → ∀ i j,
      A i j * (exp (θ i j) - Q0 i j * θ i j) ≤ m i j + D := by
    intro θ hθ i j
    have h1 : A i j * (exp (θ i j) - Q0 i j * θ i j) - m i j
        ≤ ∑ j', (A i j' * (exp (θ i j') - Q0 i j' * θ i j') - m i j') :=
      Finset.single_le_sum
        (f := fun j' => A i j' * (exp (θ i j') - Q0 i j' * θ i j') - m i j')
        (fun j' _ => sub_nonneg.mpr (hlow θ i j')) (Finset.mem_univ j)
    have h2 : ∑ j', (A i j' * (exp (θ i j') - Q0 i j' * θ i j') - m i j')
        ≤ ∑ i', ∑ j', (A i' j' * (exp (θ i' j') - Q0 i' j' * θ i' j') - m i' j') :=
      Finset.single_le_sum
        (f := fun i' => ∑ j', (A i' j' * (exp (θ i' j') - Q0 i' j' * θ i' j') - m i' j'))
        (fun i' _ => Finset.sum_nonneg (fun j' _ => sub_nonneg.mpr (hlow θ i' j')))
        (Finset.mem_univ i)
    have h3 : ∑ i', ∑ j', (A i' j' * (exp (θ i' j') - Q0 i' j' * θ i' j') - m i' j')
        = Φ θ - ∑ i', ∑ j', m i' j' := by
      rw [hΦ]
      simp_rw [Finset.sum_sub_distrib]
    rw [hD]
    linarith
  obtain ⟨lo, hlo⟩ : ∃ lo : ι → κ → ℝ, ∀ i j, lo i j
      = -(A i j * ((m i j + D) / Q0 i j)) := ⟨_, fun _ _ => rfl⟩
  obtain ⟨hi, hhi⟩ : ∃ hi : ι → κ → ℝ, ∀ i j, hi i j
      = A i j * (Q0 i j + 2 * (m i j + D) + Q0 i j ^ 2 + 1) := ⟨_, fun _ _ => rfl⟩
  have hbox : ∀ θ : ι → κ → ℝ, (∀ i j, A i j = 0 → θ i j = 0) → Φ θ ≤ Φ 0 →
      ∀ i j, θ i j ∈ Set.Icc (lo i j) (hi i j) := by
    intro θ hz hθ i j
    rw [Set.mem_Icc, hlo, hhi]
    rcases hA i j with h | h
    · rw [h, hz i j h]
      simp
    · have hq := hpos i j h
      have hM := hsub θ hθ i j
      rw [h, one_mul] at hM
      rw [h, one_mul, one_mul]
      have hexp := exp_pos (θ i j)
      constructor
      · rw [neg_le, le_div_iff₀ hq]
        nlinarith
      · by_cases hθ0 : θ i j ≤ 0
        · nlinarith [mul_nonneg hq.le (neg_nonneg.mpr hθ0), sq_nonneg (Q0 i j)]
        · push_neg at hθ0
          have hquad := Real.quadratic_le_exp_of_nonneg hθ0.le
          have h1 : (θ i j - Q0 i j) ^ 2 ≤ 2 * (m i j + D) + Q0 i j ^ 2 := by
            nlinarith
          have h2 : θ i j - Q0 i j ≤ (θ i j - Q0 i j) ^ 2 + 1 := by
            nlinarith [sq_nonneg (θ i j - Q0 i j - 1 / 2)]
          linarith
  have hrange0 : ∀ θ ∈ LinearMap.range (dualMap A), ∀ i j, A i j = 0 → θ i j = 0 := by
    intro θ hθ i j h
    obtain ⟨ab, rfl⟩ := LinearMap.mem_range.mp hθ
    rw [dualMap_apply, h, zero_mul]
  have hBoxc : IsCompact (Set.pi Set.univ
      (fun i => Set.pi Set.univ (fun j => Set.Icc (lo i j) (hi i j)))) :=
    isCompact_univ_pi (fun i => isCompact_univ_pi (fun j => isCompact_Icc))
  have hKc := hBoxc.inter_right
    (Submodule.isClosed_of_finiteDimensional (LinearMap.range (dualMap A)))
  have hmemK : ∀ θ ∈ LinearMap.range (dualMap A), Φ θ ≤ Φ 0 →
      θ ∈ (Set.pi Set.univ (fun i => Set.pi Set.univ (fun j => Set.Icc (lo i j) (hi i j))))
        ∩ (LinearMap.range (dualMap A) : Set (ι → κ → ℝ)) := by
    intro θ hθ hle
    exact ⟨fun i _ j _ => hbox θ (hrange0 θ hθ) hle i j, hθ⟩
  have h0K := hmemK 0 (Submodule.zero_mem _) le_rfl
  have hcont : Continuous Φ := by
    have e : Φ = fun θ => ∑ i, ∑ j, A i j * (exp (θ i j) - Q0 i j * θ i j) := funext hΦ
    rw [e]
    exact continuous_finsetSum _ (fun i _ => continuous_finsetSum _ (fun j _ =>
      continuous_const.mul
        ((Real.continuous_exp.comp ((continuous_apply j).comp (continuous_apply i))).sub
          (continuous_const.mul ((continuous_apply j).comp (continuous_apply i))))))
  obtain ⟨θs, hθsK, hθsmin⟩ := hKc.exists_isMinOn ⟨0, h0K⟩ hcont.continuousOn
  have hglobal : ∀ θ ∈ LinearMap.range (dualMap A), Φ θs ≤ Φ θ := by
    intro θ hθ
    by_cases hle : Φ θ ≤ Φ 0
    · exact isMinOn_iff.mp hθsmin θ (hmemK θ hθ hle)
    · push_neg at hle
      have h0 := isMinOn_iff.mp hθsmin 0 h0K
      linarith
  have hθsR : θs ∈ LinearMap.range (dualMap A) := hθsK.2
  obtain ⟨⟨a, b⟩, hab⟩ := LinearMap.mem_range.mp hθsR
  refine ⟨a, b, fun a' b' => ?_⟩
  rw [← hΦT a b, ← hΦT a' b', hab]
  exact hglobal _ (LinearMap.mem_range_self _ _)

/-- **Stasjonaritet i en rad.** I et minimum av det duale problemet (i `a`)
er Σ_j A_ij · e^{a_i + b_j} lik Σ_j A_ij · Q0_ij for hver rad. -/
theorem row_stationary [DecidableEq ι] (A Q0 : ι → κ → ℝ) (a : ι → ℝ) (b : κ → ℝ)
    (hA : ∀ i j, A i j = 0 ∨ A i j = 1) (hpos : ∀ i j, A i j = 1 → 0 < Q0 i j)
    (hmin : ∀ a' : ι → ℝ,
      ∑ i, ∑ j, A i j * (exp (a i + b j) - Q0 i j * (a i + b j))
        ≤ ∑ i, ∑ j, A i j * (exp (a' i + b j) - Q0 i j * (a' i + b j)))
    (i0 : ι) :
    ∑ j, A i0 j * exp (a i0 + b j) = ∑ j, A i0 j * Q0 i0 j := by
  have hAnn : ∀ i j, 0 ≤ A i j := by
    intro i j
    rcases hA i j with h | h <;> rw [h] <;> norm_num
  by_cases hrow : ∃ j, A i0 j = 1
  · obtain ⟨j1, hj1⟩ := hrow
    have hS : 0 < ∑ j, A i0 j * exp (a i0 + b j) :=
      Finset.sum_pos' (fun j _ => mul_nonneg (hAnn i0 j) (exp_pos _).le)
        ⟨j1, Finset.mem_univ _, by rw [hj1, one_mul]; exact exp_pos _⟩
    have hR : 0 < ∑ j, A i0 j * Q0 i0 j := by
      refine Finset.sum_pos' (fun j _ => ?_)
        ⟨j1, Finset.mem_univ _, by rw [hj1, one_mul]; exact hpos i0 j1 hj1⟩
      rcases hA i0 j with h | h
      · rw [h, zero_mul]
      · rw [h, one_mul]
        exact (hpos i0 j h).le
    apply eq_of_exp_perturb _ _ hS hR
    intro t
    have hrowdiff : ∀ i,
        (∑ j, A i j * (exp (Function.update a i0 (a i0 + t) i + b j)
            - Q0 i j * (Function.update a i0 (a i0 + t) i + b j)))
          - (∑ j, A i j * (exp (a i + b j) - Q0 i j * (a i + b j)))
        = if i = i0 then
            (exp t - 1) * (∑ j, A i0 j * exp (a i0 + b j)) - t * (∑ j, A i0 j * Q0 i0 j)
          else 0 := by
      intro i
      by_cases h : i = i0
      · rw [if_pos h, h, Function.update_self, ← Finset.sum_sub_distrib, Finset.mul_sum,
          Finset.mul_sum, ← Finset.sum_sub_distrib]
        refine Finset.sum_congr rfl (fun j _ => ?_)
        have e : a i0 + t + b j = t + (a i0 + b j) := by ring
        rw [e, exp_add]
        ring
      · rw [if_neg h, Function.update_of_ne h]
        exact sub_self _
    have hdiff : (∑ i, ∑ j, A i j * (exp (Function.update a i0 (a i0 + t) i + b j)
            - Q0 i j * (Function.update a i0 (a i0 + t) i + b j)))
          - (∑ i, ∑ j, A i j * (exp (a i + b j) - Q0 i j * (a i + b j)))
        = (exp t - 1) * (∑ j, A i0 j * exp (a i0 + b j))
          - t * (∑ j, A i0 j * Q0 i0 j) := by
      rw [← Finset.sum_sub_distrib]
      simp_rw [hrowdiff]
      rw [Finset.sum_ite_eq']
      simp
    have hm := hmin (Function.update a i0 (a i0 + t))
    linarith
  · push_neg at hrow
    have hz : ∀ j, A i0 j = 0 := by
      intro j
      rcases hA i0 j with h | h
      · exact h
      · exact absurd h (hrow j)
    simp [hz]

/-- **Sinkhorns eksistenssats.** Finnes en tillatt kobling som er positiv på
alle åpne lenker, finnes positive skaleringer u og v slik at u_i · A_ij · v_j
er tillatt. -/
theorem exists_scaling [DecidableEq ι] [DecidableEq κ] (r : ι → ℝ) (c : κ → ℝ)
    (A : ι → κ → ℝ) (hA : ∀ i j, A i j = 0 ∨ A i j = 1)
    (Q0 : ι → κ → ℝ) (hQ0 : Q0 ∈ Feasible r c A)
    (hfull : ∀ i j, A i j = 1 → 0 < Q0 i j) :
    ∃ (u : ι → ℝ) (v : κ → ℝ), (∀ i, 0 < u i) ∧ (∀ j, 0 < v j) ∧
      (fun i j => u i * A i j * v j) ∈ Feasible r c A := by
  obtain ⟨a, b, hab⟩ := exists_dual_minimizer A Q0 hA hfull
  have hAQ : ∀ i j, A i j * Q0 i j = Q0 i j := by
    intro i j
    rcases hA i j with h | h
    · rw [h, zero_mul, hQ0.2.2.2 i j h]
    · rw [h, one_mul]
  have hAnn : ∀ i j, 0 ≤ A i j := by
    intro i j
    rcases hA i j with h | h <;> rw [h] <;> norm_num
  have hrowS : ∀ i0, ∑ j, A i0 j * exp (a i0 + b j) = r i0 := by
    intro i0
    rw [row_stationary A Q0 a b hA hfull (fun a' => hab a' b) i0, ← hQ0.2.1 i0]
    exact Finset.sum_congr rfl (fun j _ => hAQ i0 j)
  have hswap : ∀ (a' : ι → ℝ) (b' : κ → ℝ),
      ∑ j, ∑ i, A i j * (exp (b' j + a' i) - Q0 i j * (b' j + a' i))
        = ∑ i, ∑ j, A i j * (exp (a' i + b' j) - Q0 i j * (a' i + b' j)) := by
    intro a' b'
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => ?_))
    rw [add_comm (b' j) (a' i)]
  have hcolS : ∀ j0, ∑ i, A i j0 * exp (b j0 + a i) = c j0 := by
    intro j0
    have h := row_stationary (ι := κ) (κ := ι) (fun j i => A i j) (fun j i => Q0 i j) b a
      (fun j i => hA i j) (fun j i h => hfull i j h)
      (fun b' => by
        have := hab a b'
        rw [hswap a b, hswap a b']
        exact this) j0
    rw [h, ← hQ0.2.2.1 j0]
    exact Finset.sum_congr rfl (fun i _ => hAQ i j0)
  refine ⟨fun i => exp (a i), fun j => exp (b j), fun i => exp_pos _, fun j => exp_pos _, ?_⟩
  refine ⟨fun i j => ?_, fun i => ?_, fun j => ?_, fun i j h => ?_⟩
  · exact mul_nonneg (mul_nonneg (exp_pos _).le (hAnn i j)) (exp_pos _).le
  · rw [← hrowS i]
    refine Finset.sum_congr rfl (fun j _ => ?_)
    rw [exp_add]
    ring
  · rw [← hcolS j]
    refine Finset.sum_congr rfl (fun i _ => ?_)
    rw [exp_add]
    ring
  · simp only [h, mul_zero, zero_mul]

/-- **Karakterisering.** Under samme forutsetning er koblingen med størst
entropi nettopp koblingen på produktform. -/
theorem max_entropy_is_product_form [DecidableEq ι] [DecidableEq κ] (r : ι → ℝ)
    (c : κ → ℝ) (A : ι → κ → ℝ) (hA : ∀ i j, A i j = 0 ∨ A i j = 1)
    (Q0 : ι → κ → ℝ) (hQ0 : Q0 ∈ Feasible r c A)
    (hfull : ∀ i j, A i j = 1 → 0 < Q0 i j)
    (P : ι → κ → ℝ) (hP : P ∈ Feasible r c A)
    (hPmax : ∀ X ∈ Feasible r c A,
      -∑ i, ∑ j, X i j * log (X i j) ≤ -∑ i, ∑ j, P i j * log (P i j)) :
    ∃ (u : ι → ℝ) (v : κ → ℝ), (∀ i, 0 < u i) ∧ (∀ j, 0 < v j) ∧
      ∀ i j, P i j = u i * A i j * v j := by
  obtain ⟨u, v, hu, hv, hF⟩ := exists_scaling r c A hA Q0 hQ0 hfull
  refine ⟨u, v, hu, hv, ?_⟩
  have hUmax : ∀ X ∈ Feasible r c A,
      -∑ i, ∑ j, X i j * log (X i j)
        ≤ -∑ i, ∑ j, (u i * A i j * v j) * log (u i * A i j * v j) := by
    intro X hX
    exact product_form_max_entropy (fun i j => u i * A i j * v j) X A u v hu hv hA
      (fun _ _ => rfl) hX.1 hX.2.2.2
      (fun i => by rw [hX.2.1 i]; exact (hF.2.1 i).symm)
      (fun j => by rw [hX.2.2.1 j]; exact (hF.2.2.1 j).symm)
  have heq := max_entropy_coupling_unique r c A P (fun i j => u i * A i j * v j) hP hF
    hPmax hUmax
  intro i j
  rw [heq]

end Kindex
