import Mathlib
import Kindex.Basic

/-!
# K-index: kjederegelen for T ledd

Veifordelingen bygges ledd for ledd nedenfra, slik del 2 beskriver: siste ledd
har andelene `q`, og for hvert ledd t gir `k t j` fordelingen over leverandører
på ledd t for en enhet som gikk til kunde `j` på ledd t + 1. En vei med n + 1
ledd er `ω : Fin (n + 1) → α`, der `ω 0` er leddet lengst opp og `ω (Fin.last n)`
siste ledd. Ledd som ikke har like mange aktører, fylles ut med andel null.

* `pathDist`           — veifordelingen p(ω) = q(i_T) · Π_t k_t(i_t | i_(t+1))
* `extend_entropy`     — ett ledd til: entropien øker med den forventede
                         entropien i leverandørvalget
* `path_entropy_succ`  — det samme for `pathDist`
* `pathDist_tail`      — forventninger over resten av veien er uendret
* `chain_rule_T`       — K = H(i_T) + Σ_t H(i_t | i_(t+1)) for vilkårlig antall ledd

Ingen ikke-negativitet trengs: identiteten a·b·ln(a·b) = b·(a ln a) + a·(b ln b)
gjelder for alle reelle tall med ln 0 = 0. Det eneste kravet er at hver rad i
`k t` summerer til 1, også for kunder uten masse (der kan raden velges fritt).
-/

open Finset Real

namespace Kindex

variable {α : Type*} [Fintype α]

/-- En vei med ett ledd til er et par: ny leverandør øverst og resten av veien. -/
def pathConsEquiv (n : ℕ) : α × (Fin (n + 1) → α) ≃ (Fin (n + 1 + 1) → α) where
  toFun x := Fin.cons x.1 x.2
  invFun ω := (ω 0, Fin.tail ω)
  left_inv x := by simp
  right_inv ω := by simp

/-- En vei med ett ledd er bare aktøren på det leddet. -/
def pathOneEquiv : (Fin (0 + 1) → α) ≃ α where
  toFun ω := ω 0
  invFun a := fun _ => a
  left_inv ω := by
    funext i
    rcases i with ⟨_ | m, hm⟩
    · rfl
    · exact absurd hm (by omega)
  right_inv _ := rfl

/-- Summen over veier med ett ledd til deles i ny leverandør og resten. -/
lemma sum_fin_cons {n : ℕ} (f : (Fin (n + 1 + 1) → α) → ℝ) :
    ∑ ω, f ω = ∑ i : α, ∑ ω' : Fin (n + 1) → α, f (Fin.cons i ω') := by
  calc ∑ ω, f ω = ∑ x : α × (Fin (n + 1) → α), f (Fin.cons x.1 x.2) :=
        (Fintype.sum_equiv (pathConsEquiv n) (fun x => f (Fin.cons x.1 x.2)) f
          (fun _ => rfl)).symm
    _ = ∑ i : α, ∑ ω' : Fin (n + 1) → α, f (Fin.cons i ω') := by
        first
          | exact Fintype.sum_prod_type _
          | simp only [Fintype.sum_prod_type]
          | rw [Fintype.sum_prod_type]

/-- **Veifordelingen.** `pathDist q n k ω` er sannsynligheten for veien `ω`
med n + 1 ledd, bygd nedenfra med siste ledds andeler `q` og leverandørvalg
`k t j i` = P(i på ledd t | j på ledd t + 1). -/
noncomputable def pathDist (q : α → ℝ) :
    (n : ℕ) → (Fin n → α → α → ℝ) → (Fin (n + 1) → α) → ℝ
  | 0, _, ω => q (ω 0)
  | n + 1, k, ω => k 0 (Fin.tail ω 0) (ω 0) * pathDist q n (fun t => k t.succ) (Fin.tail ω)

/-- **Ett ledd til.** Legges et nytt leverandørledd til en fordeling `P` over
veier, med leverandørvalg `g ω` for hver vei, øker entropien med den
`P`-vektede entropien i leverandørvalget. -/
lemma extend_entropy {Ω : Type*} [Fintype Ω] (P : Ω → ℝ) (g : Ω → α → ℝ)
    (hg : ∀ ω, ∑ i, g ω i = 1) :
    -∑ i, ∑ ω, g ω i * P ω * log (g ω i * P ω)
      = -∑ ω, P ω * log (P ω) + ∑ ω, P ω * (-∑ i, g ω i * log (g ω i)) := by
  have hterm : ∀ a b : ℝ, a * b * log (a * b) = b * (a * log a) + a * (b * log b) := by
    intro a b
    by_cases ha : a = 0
    · simp [ha]
    by_cases hb : b = 0
    · simp [hb]
    rw [log_mul ha hb]
    ring
  have hinner : ∀ ω, ∑ i, g ω i * P ω * log (g ω i * P ω)
      = P ω * ∑ i, g ω i * log (g ω i) + P ω * log (P ω) := by
    intro ω
    simp_rw [hterm]
    rw [Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.sum_mul, hg, one_mul]
  rw [Finset.sum_comm]
  simp_rw [hinner, mul_neg]
  rw [Finset.sum_add_distrib, Finset.sum_neg_distrib]
  ring

/-- **Ett ledd til, for veifordelingen.** -/
theorem path_entropy_succ (q : α → ℝ) (n : ℕ) (k : Fin (n + 1) → α → α → ℝ)
    (hk : ∀ t j, ∑ i, k t j i = 1) :
    -∑ ω, pathDist q (n + 1) k ω * log (pathDist q (n + 1) k ω)
      = -∑ ω, pathDist q n (fun t => k t.succ) ω * log (pathDist q n (fun t => k t.succ) ω)
        + ∑ ω, pathDist q n (fun t => k t.succ) ω * (-∑ i, k 0 (ω 0) i * log (k 0 (ω 0) i)) := by
  rw [sum_fin_cons]
  simp only [pathDist, Fin.cons_zero, Fin.tail_cons]
  exact extend_entropy (pathDist q n (fun t => k t.succ)) (fun ω => k 0 (ω 0))
    (fun ω => hk 0 (ω 0))

/-- **Resten av veien.** En forventning over leddene under det øverste er den
samme under hele veifordelingen som under fordelingen uten det øverste leddet. -/
theorem pathDist_tail (q : α → ℝ) (n : ℕ) (k : Fin (n + 1) → α → α → ℝ)
    (hk : ∀ t j, ∑ i, k t j i = 1) (g : (Fin (n + 1) → α) → ℝ) :
    ∑ ω, pathDist q (n + 1) k ω * g (Fin.tail ω)
      = ∑ ω, pathDist q n (fun t => k t.succ) ω * g ω := by
  rw [sum_fin_cons]
  simp only [pathDist, Fin.cons_zero, Fin.tail_cons]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun ω _ => ?_)
  rw [← Finset.sum_mul, ← Finset.sum_mul, hk, one_mul]

/-- Veier med ett ledd: entropien er leddets entropi. -/
theorem path_entropy_zero (q : α → ℝ) (k : Fin 0 → α → α → ℝ) :
    -∑ ω, pathDist q 0 k ω * log (pathDist q 0 k ω)
      = (-∑ i, q i * log (q i))
        + ∑ t : Fin 0, ∑ ω, pathDist q 0 k ω * (-∑ i, k t (ω t.succ) i * log (k t (ω t.succ) i)) := by
  have h0 : ∑ ω : Fin (0 + 1) → α, pathDist q 0 k ω * log (pathDist q 0 k ω)
      = ∑ i, q i * log (q i) :=
    Fintype.sum_equiv pathOneEquiv _ _
      (fun ω => by first | rfl | simp [pathDist, pathOneEquiv])
  rw [h0]
  simp

/-- **Kjederegelen for T ledd (sats 2).** For en veifordeling bygd ledd for ledd
er stientropien K summen av siste ledds entropi og den forventede entropien i
leverandørvalget på hvert ledd, K = H(i_T) + Σ_t H(i_t | i_(t+1)) = Σ_t h_t. -/
theorem chain_rule_T (q : α → ℝ) : ∀ (n : ℕ) (k : Fin n → α → α → ℝ),
    (∀ t j, ∑ i, k t j i = 1) →
    -∑ ω, pathDist q n k ω * log (pathDist q n k ω)
      = (-∑ i, q i * log (q i))
        + ∑ t : Fin n, ∑ ω, pathDist q n k ω * (-∑ i, k t (ω t.succ) i * log (k t (ω t.succ) i))
  | 0, k, _ => path_entropy_zero q k
  | n + 1, k, hk => by
    have ih := chain_rule_T q n (fun t => k t.succ) (fun t j => hk t.succ j)
    have htail : ∀ t : Fin (n + 1),
        ∑ ω, pathDist q (n + 1) k ω * (-∑ i, k t (ω t.succ) i * log (k t (ω t.succ) i))
          = ∑ ω, pathDist q n (fun s => k s.succ) ω * (-∑ i, k t (ω t) i * log (k t (ω t) i)) :=
      fun t => pathDist_tail q n k hk (fun ω => -∑ i, k t (ω t) i * log (k t (ω t) i))
    have hrest : ∑ t : Fin n, ∑ ω, pathDist q (n + 1) k ω *
          (-∑ i, k t.succ (ω t.succ.succ) i * log (k t.succ (ω t.succ.succ) i))
        = ∑ t : Fin n, ∑ ω, pathDist q n (fun s => k s.succ) ω *
          (-∑ i, k t.succ (ω t.succ) i * log (k t.succ (ω t.succ) i)) :=
      Finset.sum_congr rfl (fun t _ => htail t.succ)
    rw [path_entropy_succ q n k hk, ih, Fin.sum_univ_succ, hrest]
    have h0 := htail 0
    first
      | (rw [h0]; ring)
      | linarith [h0]

end Kindex
