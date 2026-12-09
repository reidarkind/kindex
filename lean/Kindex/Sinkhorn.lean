import Mathlib
import Kindex.Potential

/-!
# K-indeksen, tillegg: den strukturelle koblingen (Sinkhorn)

* `Feasible`                     — koblinger med gitte andeler og stengte lenker
* `exists_max_entropy_coupling`  — en kobling med størst entropi finnes
* `product_form_max_entropy`     — en kobling på formen u_i · A_ij · v_j har
                                   størst entropi blant alle tillatte
* `cross_ratio_invariant`        — kryssforhold bestemmes av A alene
* `mutual_info_eq`               — I = Σ P ln P − Σ r ln r − Σ c ln c
* `closure_potential_maxent`     — Sats 16 for enhver kobling med størst
                                   entropi, uten å forutsette produktform
* `max_entropy_coupling_unique`  — koblingen med størst entropi er entydig
-/

open Finset Real

namespace Kindex

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- Tillatte koblinger: ikke-negative, med radsummer `r`, kolonnesummer `c`,
og null der tilgangsmatrisen `A` er null. -/
def Feasible (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ) : Set (ι → κ → ℝ) :=
  {Q | (∀ i j, 0 ≤ Q i j) ∧ ((∀ i, ∑ j, Q i j = r i) ∧
      ((∀ j, ∑ i, Q i j = c j) ∧ (∀ i j, A i j = 0 → Q i j = 0)))}

/-- **Eksistens.** Finnes det en tillatt kobling, finnes det en med størst
Shannon-entropi. Den strukturelle koblingen, og dermed K, er veldefinert. -/
theorem exists_max_entropy_coupling (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (hne : (Feasible r c A).Nonempty) :
    ∃ P ∈ Feasible r c A, ∀ Q ∈ Feasible r c A,
      -∑ i, ∑ j, Q i j * log (Q i j) ≤ -∑ i, ∑ j, P i j * log (P i j) := by
  have hsub : Feasible r c A ⊆
      Set.pi Set.univ (fun i => Set.pi Set.univ (fun _ : κ => Set.Icc (0 : ℝ) (r i))) := by
    intro Q hQ i _ j _
    refine ⟨hQ.1 i j, ?_⟩
    rw [← hQ.2.1 i]
    exact Finset.single_le_sum (fun j' _ => hQ.1 i j') (Finset.mem_univ j)
  have hK : IsCompact
      (Set.pi Set.univ (fun i => Set.pi Set.univ (fun _ : κ => Set.Icc (0 : ℝ) (r i)))) :=
    isCompact_univ_pi (fun i => isCompact_univ_pi (fun _ => isCompact_Icc))
  have hclosed : IsClosed (Feasible r c A) := by
    unfold Feasible
    simp only [Set.ofPred_and, Set.ofPred_forall]
    refine IsClosed.inter ?_ (IsClosed.inter ?_ (IsClosed.inter ?_ ?_))
    · exact isClosed_iInter (fun i => isClosed_iInter (fun j =>
        isClosed_le continuous_const ((continuous_apply j).comp (continuous_apply i))))
    · exact isClosed_iInter (fun i => isClosed_eq
        (continuous_finsetSum _ (fun j _ => (continuous_apply j).comp (continuous_apply i)))
        continuous_const)
    · exact isClosed_iInter (fun j => isClosed_eq
        (continuous_finsetSum _ (fun i _ => (continuous_apply j).comp (continuous_apply i)))
        continuous_const)
    · exact isClosed_iInter (fun i => isClosed_iInter (fun j => isClosed_iInter (fun _ =>
        isClosed_eq ((continuous_apply j).comp (continuous_apply i)) continuous_const)))
  have hcompact : IsCompact (Feasible r c A) := hK.of_isClosed_subset hclosed hsub
  have hcont : Continuous (fun Q : ι → κ → ℝ => -∑ i, ∑ j, Q i j * log (Q i j)) := by
    refine (continuous_finsetSum _ (fun i _ => continuous_finsetSum _ (fun j _ => ?_))).neg
    exact Real.continuous_mul_log.comp ((continuous_apply j).comp (continuous_apply i))
  obtain ⟨P, hPF, hmax⟩ := hcompact.exists_isMaxOn hne hcont.continuousOn
  exact ⟨P, hPF, fun Q hQ => isMaxOn_iff.mp hmax Q hQ⟩

/-- **Produktform gir størst entropi.** Har `P` formen u_i · A_ij · v_j med
positive u, v og A ∈ {0, 1}, har ingen kobling med samme andeler og samme
stengte lenker større entropi. -/
theorem product_form_max_entropy (P Q A : ι → κ → ℝ) (u : ι → ℝ) (v : κ → ℝ)
    (hu : ∀ i, 0 < u i) (hv : ∀ j, 0 < v j) (hA : ∀ i j, A i j = 0 ∨ A i j = 1)
    (hPform : ∀ i j, P i j = u i * A i j * v j)
    (hQ : ∀ i j, 0 ≤ Q i j) (hQsupp : ∀ i j, A i j = 0 → Q i j = 0)
    (hrow : ∀ i, ∑ j, Q i j = ∑ j, P i j) (hcol : ∀ j, ∑ i, Q i j = ∑ i, P i j) :
    -∑ i, ∑ j, Q i j * log (Q i j) ≤ -∑ i, ∑ j, P i j * log (P i j) := by
  have hPsupp : ∀ i j, A i j = 0 → P i j = 0 := by
    intro i j h
    rw [hPform, h]
    simp
  have hPone : ∀ i j, A i j = 1 → P i j = u i * v j := by
    intro i j h
    rw [hPform, h, mul_one]
  have hPnn : ∀ i j, 0 ≤ P i j := by
    intro i j
    rcases hA i j with h | h
    · rw [hPsupp i j h]
    · rw [hPone i j h]
      exact (mul_pos (hu i) (hv j)).le
  have hlogX : ∀ (X : ι → κ → ℝ), (∀ i j, A i j = 0 → X i j = 0) → ∀ i j,
      X i j * log (P i j) = X i j * log (u i) + X i j * log (v j) := by
    intro X hX i j
    rcases hA i j with h | h
    · rw [hX i j h]
      simp
    · rw [hPone i j h, log_mul (hu i).ne' (hv j).ne']
      ring
  have hsumX : ∀ (X : ι → κ → ℝ), (∀ i j, A i j = 0 → X i j = 0) →
      ∑ i, ∑ j, X i j * log (P i j)
        = ∑ i, (∑ j, X i j) * log (u i) + ∑ j, (∑ i, X i j) * log (v j) := by
    intro X hX
    have e1 : ∑ i, ∑ j, X i j * log (u i) = ∑ i, (∑ j, X i j) * log (u i) :=
      Finset.sum_congr rfl (fun i _ => by rw [Finset.sum_mul])
    have e2 : ∑ i, ∑ j, X i j * log (v j) = ∑ j, (∑ i, X i j) * log (v j) := by
      rw [Finset.sum_comm]
      exact Finset.sum_congr rfl (fun j _ => by rw [Finset.sum_mul])
    rw [← e1, ← e2, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl (fun i _ => ?_)
    rw [← Finset.sum_add_distrib]
    exact Finset.sum_congr rfl (fun j _ => hlogX X hX i j)
  have hQP : ∑ i, ∑ j, Q i j * log (P i j) = ∑ i, ∑ j, P i j * log (P i j) := by
    rw [hsumX Q hQsupp, hsumX P hPsupp]
    simp_rw [hrow, hcol]
  have hgibbs : ∀ i j, Q i j * log (P i j) - Q i j * log (Q i j) ≤ P i j - Q i j := by
    intro i j
    rcases (hQ i j).eq_or_lt with h0 | hpos
    · rw [← h0]
      simp only [zero_mul, sub_zero]
      exact hPnn i j
    · have hA1 : A i j = 1 := by
        rcases hA i j with h | h
        · exact absurd (hQsupp i j h) hpos.ne'
        · exact h
      have hPpos : 0 < P i j := by
        rw [hPone i j hA1]
        exact mul_pos (hu i) (hv j)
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
  rw [hL, hR, hQP] at hG
  linarith

/-- **Kryssforhold.** På produktform bestemmes kryssforholdene i strømmene av
tilgangsmatrisen alene; skaleringene u og v faller bort. -/
theorem cross_ratio_invariant (P A : ι → κ → ℝ) (u : ι → ℝ) (v : κ → ℝ)
    (hP : ∀ i j, P i j = u i * A i j * v j) (i k : ι) (j l : κ) :
    P i j * P k l * (A i l * A k j) = A i j * A k l * (P i l * P k j) := by
  simp only [hP]
  ring

/-- Gjensidig informasjon uttrykt ved entropiene, også med nuller. -/
theorem mutual_info_eq (Q : ι → κ → ℝ) (hQ : ∀ i j, 0 ≤ Q i j) :
    ∑ i, ∑ j, Q i j * log (Q i j / ((∑ j', Q i j') * (∑ i', Q i' j)))
      = ∑ i, ∑ j, Q i j * log (Q i j)
        - ∑ i, (∑ j, Q i j) * log (∑ j, Q i j)
        - ∑ j, (∑ i, Q i j) * log (∑ i, Q i j) := by
  have hterm : ∀ i j, Q i j * log (Q i j / ((∑ j', Q i j') * (∑ i', Q i' j)))
      = Q i j * log (Q i j) - Q i j * log (∑ j', Q i j')
        - Q i j * log (∑ i', Q i' j) := by
    intro i j
    rcases (hQ i j).eq_or_lt with h0 | hpos
    · rw [← h0]
      simp
    · have hr : 0 < ∑ j', Q i j' :=
        lt_of_lt_of_le hpos
          (Finset.single_le_sum (fun j' _ => hQ i j') (Finset.mem_univ j))
      have hc : 0 < ∑ i', Q i' j :=
        lt_of_lt_of_le hpos
          (Finset.single_le_sum (fun i' _ => hQ i' j) (Finset.mem_univ i))
      rw [log_div hpos.ne' (mul_pos hr hc).ne', log_mul hr.ne' hc.ne']
      ring
  have e1 : ∑ i, ∑ j, Q i j * log (∑ j', Q i j')
      = ∑ i, (∑ j, Q i j) * log (∑ j, Q i j) :=
    Finset.sum_congr rfl (fun i _ => by rw [Finset.sum_mul])
  have e2 : ∑ i, ∑ j, Q i j * log (∑ i', Q i' j)
      = ∑ j, (∑ i, Q i j) * log (∑ i, Q i j) := by
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl (fun j _ => by rw [Finset.sum_mul])
  rw [← e1, ← e2]
  simp_rw [← Finset.sum_sub_distrib]
  exact Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => hterm i j))

/-- **Sats 16 uten produktform.** La `P` ha størst entropi blant alle
koblinger med samme andeler og samme rad `i0`. Da er den gjensidige
informasjonen høyst den binære entropien av aktørens andel. -/
theorem closure_potential_maxent [DecidableEq ι] (P : ι → κ → ℝ) (i0 : ι) (s : ℝ)
    (hP : ∀ i j, 0 ≤ P i j) (hsum : ∑ i, ∑ j, P i j = 1)
    (hs : ∑ j, P i0 j = s) (hs0 : 0 < s) (hs1 : s < 1)
    (hopt : ∀ Q : ι → κ → ℝ, (∀ i j, 0 ≤ Q i j) → (∀ i, ∑ j, Q i j = ∑ j, P i j) →
      (∀ j, ∑ i, Q i j = ∑ i, P i j) → (∀ j, Q i0 j = P i0 j) →
      -∑ i, ∑ j, Q i j * log (Q i j) ≤ -∑ i, ∑ j, P i j * log (P i j)) :
    ∑ i, ∑ j, P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j)))
      ≤ -s * log s - (1 - s) * log (1 - s) := by
  have h1s : 0 < 1 - s := by linarith
  obtain ⟨w, hw⟩ : ∃ w : κ → ℝ, ∀ j, w j = (∑ i, P i j) - P i0 j := ⟨_, fun _ => rfl⟩
  have hwnn : ∀ j, 0 ≤ w j := by
    intro j
    rw [hw]
    linarith [Finset.single_le_sum (fun i _ => hP i j) (Finset.mem_univ i0)]
  have hwsum : ∑ j, w j = 1 - s := by
    simp_rw [hw]
    rw [Finset.sum_sub_distrib, Finset.sum_comm, hsum, hs]
  obtain ⟨Q, hQdef⟩ : ∃ Q : ι → κ → ℝ, ∀ i j, Q i j
      = (∑ j', P i j') * (w j / (1 - s))
        + (if i = i0 then P i0 j - s * (w j / (1 - s)) else 0) := ⟨_, fun _ _ => rfl⟩
  have hQi0 : ∀ j, Q i0 j = P i0 j := by
    intro j
    rw [hQdef, if_pos rfl, hs]
    ring
  have hQother : ∀ i, i ≠ i0 → ∀ j, Q i j = (∑ j', P i j') * (w j / (1 - s)) := by
    intro i h j
    rw [hQdef, if_neg h, add_zero]
  have hQnn : ∀ i j, 0 ≤ Q i j := by
    intro i j
    by_cases h : i = i0
    · rw [h, hQi0]
      exact hP i0 j
    · rw [hQother i h]
      exact mul_nonneg (Finset.sum_nonneg (fun j' _ => hP i j'))
        (div_nonneg (hwnn j) h1s.le)
  have hQrow : ∀ i, ∑ j, Q i j = ∑ j, P i j := by
    intro i
    by_cases h : i = i0
    · rw [h]
      exact Finset.sum_congr rfl (fun j _ => hQi0 j)
    · simp_rw [hQother i h]
      rw [← Finset.mul_sum, ← Finset.sum_div, hwsum, div_self h1s.ne', mul_one]
  have hQcol : ∀ j, ∑ i, Q i j = ∑ i, P i j := by
    intro j
    simp_rw [hQdef]
    rw [Finset.sum_add_distrib, ← Finset.sum_mul, hsum, Finset.sum_ite_eq']
    simp only [Finset.mem_univ, if_true]
    have hfrac : w j / (1 - s) - s * (w j / (1 - s)) = w j := by
      field_simp
    linarith [hw j, hfrac]
  have hQtot : ∑ i, ∑ j, Q i j = 1 := by
    rw [← hsum]
    exact Finset.sum_congr rfl (fun i _ => hQrow i)
  have hQform : ∀ k, k ≠ i0 → ∀ j, Q k j = (∑ j', Q k j') * (w j / (1 - s)) := by
    intro k hk j
    rw [hQrow k, hQother k hk]
  have hQs : ∑ j, Q i0 j = s := by
    rw [hQrow i0, hs]
  have hIQ := closure_potential Q i0 (fun j => w j / (1 - s)) s hQnn hQtot
    (fun j => div_nonneg (hwnn j) h1s.le) hQform hQs hs0 hs1
  have hEnt := hopt Q hQnn hQrow hQcol hQi0
  rw [mutual_info_eq Q hQnn] at hIQ
  rw [mutual_info_eq P hP]
  simp_rw [hQrow, hQcol] at hIQ
  linarith

/-- **Entydighet.** To tillatte koblinger som begge har størst entropi, er
like. Den strukturelle koblingen, og alt som regnes fra den, er dermed
entydig bestemt av andelene og tilgangsmatrisen. -/
theorem max_entropy_coupling_unique (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (P Q : ι → κ → ℝ) (hP : P ∈ Feasible r c A) (hQ : Q ∈ Feasible r c A)
    (hPmax : ∀ X ∈ Feasible r c A,
      -∑ i, ∑ j, X i j * log (X i j) ≤ -∑ i, ∑ j, P i j * log (P i j))
    (hQmax : ∀ X ∈ Feasible r c A,
      -∑ i, ∑ j, X i j * log (X i j) ≤ -∑ i, ∑ j, Q i j * log (Q i j)) :
    P = Q := by
  by_contra hne
  obtain ⟨i0, j0, hij⟩ : ∃ i j, P i j ≠ Q i j := by
    by_contra h
    push_neg at h
    exact hne (funext fun i => funext fun j => h i j)
  obtain ⟨M, hM⟩ : ∃ M : ι → κ → ℝ, ∀ i j, M i j = (1 / 2 : ℝ) * P i j + (1 / 2) * Q i j :=
    ⟨_, fun _ _ => rfl⟩
  have hMF : M ∈ Feasible r c A := by
    refine ⟨fun i j => ?_, fun i => ?_, fun j => ?_, fun i j h => ?_⟩
    · rw [hM]
      linarith [hP.1 i j, hQ.1 i j]
    · simp_rw [hM]
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum, hP.2.1 i, hQ.2.1 i]
      ring
    · simp_rw [hM]
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum, hP.2.2.1 j,
        hQ.2.2.1 j]
      ring
    · rw [hM, hP.2.2.2 i j h, hQ.2.2.2 i j h]
      ring
  have hconv : ∀ i j, M i j * log (M i j)
      ≤ (1 / 2) * (P i j * log (P i j)) + (1 / 2) * (Q i j * log (Q i j)) := by
    intro i j
    have h := Real.convexOn_mul_log.2 (Set.mem_Ici.mpr (hP.1 i j))
      (Set.mem_Ici.mpr (hQ.1 i j)) (by norm_num : (0 : ℝ) ≤ 1 / 2)
      (by norm_num : (0 : ℝ) ≤ 1 / 2) (by norm_num : (1 / 2 : ℝ) + 1 / 2 = 1)
    simp only [smul_eq_mul] at h
    rw [hM]
    exact h
  have hstrict : M i0 j0 * log (M i0 j0)
      < (1 / 2) * (P i0 j0 * log (P i0 j0)) + (1 / 2) * (Q i0 j0 * log (Q i0 j0)) := by
    have h := Real.strictConvexOn_mul_log.2 (Set.mem_Ici.mpr (hP.1 i0 j0))
      (Set.mem_Ici.mpr (hQ.1 i0 j0)) hij (by norm_num : (0 : ℝ) < 1 / 2)
      (by norm_num : (0 : ℝ) < 1 / 2) (by norm_num : (1 / 2 : ℝ) + 1 / 2 = 1)
    simp only [smul_eq_mul] at h
    rw [hM]
    exact h
  have hsumlt : ∑ i, ∑ j, M i j * log (M i j)
      < ∑ i, ∑ j, ((1 / 2) * (P i j * log (P i j)) + (1 / 2) * (Q i j * log (Q i j))) := by
    apply Finset.sum_lt_sum
    · intro i _
      exact Finset.sum_le_sum (fun j _ => hconv i j)
    · exact ⟨i0, Finset.mem_univ _,
        Finset.sum_lt_sum (fun j _ => hconv i0 j) ⟨j0, Finset.mem_univ _, hstrict⟩⟩
  have hsplit : ∑ i, ∑ j, ((1 / 2) * (P i j * log (P i j)) + (1 / 2) * (Q i j * log (Q i j)))
      = (1 / 2) * ∑ i, ∑ j, P i j * log (P i j)
        + (1 / 2) * ∑ i, ∑ j, Q i j * log (Q i j) := by
    simp_rw [Finset.sum_add_distrib, ← Finset.mul_sum]
  have h1 := hPmax M hMF
  have h3 := hPmax Q hQ
  have h4 := hQmax P hP
  rw [hsplit] at hsumlt
  linarith

end Kindex
