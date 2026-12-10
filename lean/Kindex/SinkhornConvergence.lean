import Mathlib
import Kindex.DeadLinks

/-!
# K-index, tillegg A: Sinkhorn-iterasjonen konvergerer

Sinkhorn skalerer radene og kolonnene i en ikke-negativ matrise etter tur:
`X ↦ rowScale r X ↦ colScale c (rowScale r X)`, med start i tilgangsmatrisen `A`. Dette er
nøyaktig motorens `u ← r / (A v)`, `v ← c / (Aᵀ u)` (`rowScale_product`, `colScale_product`,
`sinkhornIter_eq_engine`).

Forutsetning (`SinkhornData`): `A ≥ 0`, alle andeler `r i`, `c j` er positive (motoren holder
aktører med andel 0 utenfor), og det finnes en tillatt kobling `P` som er positiv på alle åpne
lenker (forutsetningen i A6). Etter at døde lenker er fjernet, holder den alltid
(`exists_full_support_removeDead`).

* `potV_step_le`               — KL-avstanden fra `P` til iteratene minker monotont
* `limit_point_spec`           — ethvert grensepunkt er tillatt og er den entydige
                                 minimeringen av KL(· ‖ A)
* `sinkhorn_tendsto`           — iterasjonen konvergerer mot den entydige minimeringen av
                                 KL(· ‖ A) blant tillatte koblinger (friksjonskoblingen, sats 19)
* `sinkhorn_tendsto_max_entropy` — for binær `A`: mot koblingen med størst entropi
* `sinkhorn_tendsto_after_dead_links` — med døde lenker fjernet: for binær `A` og enhver
                                 gjennomførbar kombinasjon av positive andeler konvergerer
                                 Sinkhorn på den reduserte matrisen mot den strukturelle koblingen

Beviset: `V(X) = −Σ P_ij ln X_ij` (KL fra `P` opp til en konstant) minker i hvert halvsteg med
henholdsvis `Σ r_i ln(r_i/ρ_i)` og `Σ c_j ln(c_j/γ_j)`, som er ikke-negative (Gibbs). Derfor
er `V` begrenset, og iteratene ligger i en kompakt mengde der alle åpne lenker er nedtil
begrenset bort fra null. I et grensepunkt er nedgangen null, så radsummene stemmer; og
`Σ Y ln(X/A)` er den samme for alle tillatte `Y` langs iterasjonen (produktform), også i
grensen, som gir at grensepunktet minimerer KL(· ‖ A). Minimeringen er entydig, så hele følgen
konvergerer.
-/

open Finset Real Filter Topology

namespace Kindex

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-! ### Definisjoner -/

/-- Radskalering: rad `i` ganges med `r i / Σ_l X i l`. -/
noncomputable def rowScale (r : ι → ℝ) (X : ι → κ → ℝ) : ι → κ → ℝ :=
  fun i j => X i j * (r i / ∑ l, X i l)

/-- Kolonneskalering: kolonne `j` ganges med `c j / Σ_k X k j`. -/
noncomputable def colScale (c : κ → ℝ) (X : ι → κ → ℝ) : ι → κ → ℝ :=
  fun i j => X i j * (c j / ∑ k, X k j)

/-- Ett Sinkhorn-steg: først rader, så kolonner. -/
noncomputable def sinkhornStep (r : ι → ℝ) (c : κ → ℝ) (X : ι → κ → ℝ) : ι → κ → ℝ :=
  colScale c (rowScale r X)

/-- Sinkhorn-iterasjonen startet i `A`. -/
noncomputable def sinkhornIter (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ) (n : ℕ) : ι → κ → ℝ :=
  (sinkhornStep r c)^[n] A

/-- Motorens skaleringer: `u ← r / (A v)`, `v ← c / (Aᵀ u)`, med start `v = 1`. -/
noncomputable def engineUV (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ) :
    ℕ → (ι → ℝ) × (κ → ℝ)
  | 0 => (fun _ => 1, fun _ => 1)
  | n + 1 =>
    let u : ι → ℝ := fun i => r i / ∑ l, A i l * (engineUV r c A n).2 l
    (u, fun j => c j / ∑ k, u k * A k j)

/-- KL-divergensen til `A`: `Σ Y_ij (ln Y_ij − ln A_ij)`. For binær `A` og `Y` som er null der
`A` er null, er dette minus entropien. -/
noncomputable def klA (A Y : ι → κ → ℝ) : ℝ :=
  ∑ i, ∑ j, Y i j * (Real.log (Y i j) - Real.log (A i j))

/-- `V(X) = −Σ P_ij ln X_ij`, KL-avstanden fra `P` til `X` opp til en konstant. -/
noncomputable def potV (P X : ι → κ → ℝ) : ℝ :=
  -∑ i, ∑ j, P i j * Real.log (X i j)

/-- `X` er positiv på de åpne lenkene og null på de stengte. -/
def PosOn (A X : ι → κ → ℝ) : Prop :=
  (∀ i j, A i j ≠ 0 → 0 < X i j) ∧ (∀ i j, A i j = 0 → X i j = 0)

/-- Produktform i logaritmer på de åpne lenkene: `ln X_ij = ln A_ij + a_i + b_j`. -/
def LogForm (A X : ι → κ → ℝ) : Prop :=
  ∃ (a : ι → ℝ) (b : κ → ℝ), ∀ i j, A i j ≠ 0 →
    Real.log (X i j) = Real.log (A i j) + a i + b j

/-- Forutsetningene for konvergens. -/
structure SinkhornData (r : ι → ℝ) (c : κ → ℝ) (A P : ι → κ → ℝ) : Prop where
  nonneg : ∀ i j, 0 ≤ A i j
  rpos : ∀ i, 0 < r i
  cpos : ∀ j, 0 < c j
  feas : P ∈ Feasible r c A
  full : ∀ i j, A i j ≠ 0 → 0 < P i j

/-! ### Motorens skaleringer -/

omit [Fintype ι] in
/-- Radskalering av `u_i A_ij v_j` gir `(r_i / (A v)_i) A_ij v_j`. -/
theorem rowScale_product (r : ι → ℝ) (A : ι → κ → ℝ) (u : ι → ℝ) (v : κ → ℝ)
    (hu : ∀ i, u i ≠ 0) :
    rowScale r (fun i j => u i * A i j * v j) =
      fun i j => (r i / ∑ l, A i l * v l) * A i j * v j := by
  funext i j
  simp only [rowScale]
  have e : ∑ l, u i * A i l * v l = u i * ∑ l, A i l * v l := by
    rw [Finset.mul_sum]; exact Finset.sum_congr rfl fun l _ => by ring
  rw [e]
  by_cases hS : ∑ l, A i l * v l = 0
  · simp [hS]
  · field_simp [hu i]

omit [Fintype κ] in
/-- Kolonneskalering av `u_i A_ij v_j` gir `u_i A_ij (c_j / (Aᵀ u)_j)`. -/
theorem colScale_product (c : κ → ℝ) (A : ι → κ → ℝ) (u : ι → ℝ) (v : κ → ℝ)
    (hv : ∀ j, v j ≠ 0) :
    colScale c (fun i j => u i * A i j * v j) =
      fun i j => u i * A i j * (c j / ∑ k, u k * A k j) := by
  funext i j
  simp only [colScale]
  have e : ∑ k, u k * A k j * v j = (∑ k, u k * A k j) * v j := by
    rw [Finset.sum_mul]
  rw [e]
  by_cases hS : ∑ k, u k * A k j = 0
  · simp [hS]
  · field_simp [hv j]

/-! ### Gibbs' ulikhet -/

/-- Ett ledd i Gibbs' ulikhet, med likhetstilfellet. -/
lemma gibbs_term {y x : ℝ} (hy : 0 ≤ y) (hx : 0 ≤ x) (hyx : 0 < y → 0 < x) :
    0 ≤ y * (Real.log y - Real.log x) - (y - x) ∧
      (y * (Real.log y - Real.log x) - (y - x) = 0 → y = x) := by
  rcases hy.eq_or_lt with rfl | hy'
  · refine ⟨by simpa using hx, fun h => ?_⟩
    simp at h; linarith
  · have hx' := hyx hy'
    have e : y * (Real.log y - Real.log x) - (y - x) =
        y * (x / y - 1 - Real.log (x / y)) := by
      rw [Real.log_div hx'.ne' hy'.ne']
      field_simp
      ring
    rw [e]
    refine ⟨mul_nonneg hy (by linarith [Real.log_le_sub_one_of_pos (div_pos hx' hy')]),
      fun h0 => ?_⟩
    by_contra hne
    have hq : x / y ≠ 1 := by
      intro hq
      rw [div_eq_one_iff_eq hy'.ne'] at hq
      exact hne hq.symm
    have hlt := Real.log_lt_sub_one_of_pos (div_pos hx' hy') hq
    have : 0 < y * (x / y - 1 - Real.log (x / y)) := mul_pos hy' (by linarith)
    linarith

/-- **Gibbs' ulikhet** for vektorer: `Σ y − Σ x ≤ Σ y (ln y − ln x)`, med likhet bare når
`y = x`. -/
lemma gibbs_vec {α : Type*} [Fintype α] (y x : α → ℝ) (hy : ∀ a, 0 ≤ y a)
    (hx : ∀ a, 0 ≤ x a) (hyx : ∀ a, 0 < y a → 0 < x a) :
    ∑ a, y a - ∑ a, x a ≤ ∑ a, y a * (Real.log (y a) - Real.log (x a)) ∧
      (∑ a, y a * (Real.log (y a) - Real.log (x a)) = ∑ a, y a - ∑ a, x a → y = x) := by
  have hsum : ∑ a, y a * (Real.log (y a) - Real.log (x a)) - (∑ a, y a - ∑ a, x a) =
      ∑ a, (y a * (Real.log (y a) - Real.log (x a)) - (y a - x a)) := by
    rw [Finset.sum_sub_distrib, Finset.sum_sub_distrib]
  have hnn : ∀ a ∈ (Finset.univ : Finset α),
      0 ≤ y a * (Real.log (y a) - Real.log (x a)) - (y a - x a) :=
    fun a _ => (gibbs_term (hy a) (hx a) (hyx a)).1
  refine ⟨by linarith [Finset.sum_nonneg hnn], fun heq => ?_⟩
  have h0 : ∑ a, (y a * (Real.log (y a) - Real.log (x a)) - (y a - x a)) = 0 := by
    rw [← hsum, heq, sub_self]
  funext a
  exact (gibbs_term (hy a) (hx a) (hyx a)).2
    ((Finset.sum_eq_zero_iff_of_nonneg hnn).1 h0 a (Finset.mem_univ a))

/-- Gibbs' ulikhet for matriser. -/
lemma gibbs_mat (Y X : ι → κ → ℝ) (hY : ∀ i j, 0 ≤ Y i j) (hX : ∀ i j, 0 ≤ X i j)
    (hYX : ∀ i j, 0 < Y i j → 0 < X i j) :
    ∑ i, ∑ j, Y i j - ∑ i, ∑ j, X i j ≤
        ∑ i, ∑ j, Y i j * (Real.log (Y i j) - Real.log (X i j)) ∧
      (∑ i, ∑ j, Y i j * (Real.log (Y i j) - Real.log (X i j)) =
          ∑ i, ∑ j, Y i j - ∑ i, ∑ j, X i j → Y = X) := by
  have g := gibbs_vec (fun p : ι × κ => Y p.1 p.2) (fun p => X p.1 p.2)
    (fun p => hY p.1 p.2) (fun p => hX p.1 p.2) (fun p => hYX p.1 p.2)
  have e1 : ∑ p : ι × κ, Y p.1 p.2 = ∑ i, ∑ j, Y i j := Fintype.sum_prod_type' _
  have e2 : ∑ p : ι × κ, X p.1 p.2 = ∑ i, ∑ j, X i j := Fintype.sum_prod_type' _
  have e3 : ∑ p : ι × κ, Y p.1 p.2 * (Real.log (Y p.1 p.2) - Real.log (X p.1 p.2)) =
      ∑ i, ∑ j, Y i j * (Real.log (Y i j) - Real.log (X i j)) :=
    Fintype.sum_prod_type' (fun i j => Y i j * (Real.log (Y i j) - Real.log (X i j)))
  rw [e1, e2, e3] at g
  refine ⟨g.1, fun h => ?_⟩
  have := g.2 h
  funext i j
  exact congrFun this (i, j)

/-! ### Enkle egenskaper ved skaleringene -/

section Basic

variable {r : ι → ℝ} {c : κ → ℝ} {A P : ι → κ → ℝ}

omit [Fintype ι] [Fintype κ] in
lemma PosOn.nonneg {X : ι → κ → ℝ} (hX : PosOn A X) (i : ι) (j : κ) : 0 ≤ X i j := by
  by_cases h : A i j = 0
  · rw [hX.2 i j h]
  · exact (hX.1 i j h).le

lemma SinkhornData.row_open (h : SinkhornData r c A P) (i : ι) : ∃ j, A i j ≠ 0 := by
  by_contra hno
  push Not at hno
  have : ∑ j, P i j = 0 := Finset.sum_eq_zero fun j _ => h.feas.2.2.2 i j (hno j)
  rw [h.feas.2.1 i] at this
  exact (h.rpos i).ne' this

lemma SinkhornData.col_open (h : SinkhornData r c A P) (j : κ) : ∃ i, A i j ≠ 0 := by
  by_contra hno
  push Not at hno
  have : ∑ i, P i j = 0 := Finset.sum_eq_zero fun i _ => h.feas.2.2.2 i j (hno i)
  rw [h.feas.2.2.1 j] at this
  exact (h.cpos j).ne' this

lemma SinkhornData.sum_eq (h : SinkhornData r c A P) : ∑ i, r i = ∑ j, c j := by
  rw [← Finset.sum_congr rfl fun i _ => h.feas.2.1 i,
    ← Finset.sum_congr rfl fun j _ => h.feas.2.2.1 j, Finset.sum_comm]

lemma SinkhornData.posOn_A (h : SinkhornData r c A P) : PosOn A A :=
  ⟨fun i j hA => lt_of_le_of_ne (h.nonneg i j) (Ne.symm hA), fun _ _ hA => hA⟩

lemma rowSum_pos (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) (i : ι) :
    0 < ∑ l, X i l := by
  obtain ⟨j, hj⟩ := h.row_open i
  exact lt_of_lt_of_le (hX.1 i j hj)
    (Finset.single_le_sum (fun l _ => hX.nonneg i l) (Finset.mem_univ j))

lemma colSum_pos (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) (j : κ) :
    0 < ∑ k, X k j := by
  obtain ⟨i, hi⟩ := h.col_open j
  exact lt_of_lt_of_le (hX.1 i j hi)
    (Finset.single_le_sum (fun k _ => hX.nonneg k j) (Finset.mem_univ i))

lemma rowScale_posOn (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) :
    PosOn A (rowScale r X) :=
  ⟨fun i j hA => mul_pos (hX.1 i j hA) (div_pos (h.rpos i) (rowSum_pos h hX i)),
    fun i j hA => by simp [rowScale, hX.2 i j hA]⟩

lemma colScale_posOn (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) :
    PosOn A (colScale c X) :=
  ⟨fun i j hA => mul_pos (hX.1 i j hA) (div_pos (h.cpos j) (colSum_pos h hX j)),
    fun i j hA => by simp [colScale, hX.2 i j hA]⟩

lemma step_posOn (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) :
    PosOn A (sinkhornStep r c X) :=
  colScale_posOn h (rowScale_posOn h hX)

lemma rowScale_logForm (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X)
    (hL : LogForm A X) : LogForm A (rowScale r X) := by
  obtain ⟨a, b, hab⟩ := hL
  refine ⟨fun i => a i + Real.log (r i / ∑ l, X i l), b, fun i j hA => ?_⟩
  simp only [rowScale]
  rw [Real.log_mul (hX.1 i j hA).ne' (div_pos (h.rpos i) (rowSum_pos h hX i)).ne', hab i j hA]
  ring

lemma colScale_logForm (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X)
    (hL : LogForm A X) : LogForm A (colScale c X) := by
  obtain ⟨a, b, hab⟩ := hL
  refine ⟨a, fun j => b j + Real.log (c j / ∑ k, X k j), fun i j hA => ?_⟩
  simp only [colScale]
  rw [Real.log_mul (hX.1 i j hA).ne' (div_pos (h.cpos j) (colSum_pos h hX j)).ne', hab i j hA]
  ring

lemma rowScale_rowSum (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) (i : ι) :
    ∑ l, rowScale r X i l = r i := by
  simp only [rowScale]
  rw [← Finset.sum_mul, mul_div_cancel₀ _ (rowSum_pos h hX i).ne']

lemma colScale_colSum (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) (j : κ) :
    ∑ k, colScale c X k j = c j := by
  simp only [colScale]
  rw [← Finset.sum_mul, mul_div_cancel₀ _ (colSum_pos h hX j).ne']

lemma colScale_le (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) (i : ι)
    (j : κ) : colScale c X i j ≤ c j := by
  simp only [colScale]
  have hγ := colSum_pos h hX j
  rw [mul_div_assoc', div_le_iff₀ hγ]
  have := Finset.single_le_sum (fun k _ => hX.nonneg k j) (Finset.mem_univ i)
  nlinarith [h.cpos j]

/-- Alle iterater er positive på åpne lenker, null på stengte, og på produktform. -/
lemma iter_posOn_logForm (h : SinkhornData r c A P) (n : ℕ) :
    PosOn A (sinkhornIter r c A n) ∧ LogForm A (sinkhornIter r c A n) := by
  induction n with
  | zero => exact ⟨h.posOn_A, ⟨0, 0, fun i j _ => by simp [sinkhornIter]⟩⟩
  | succ n ih =>
    have e : sinkhornIter r c A (n + 1) = sinkhornStep r c (sinkhornIter r c A n) :=
      Function.iterate_succ_apply' _ _ _
    rw [e]
    exact ⟨step_posOn h ih.1, colScale_logForm h (rowScale_posOn h ih.1)
      (rowScale_logForm h ih.1 ih.2)⟩

lemma iter_succ (n : ℕ) :
    sinkhornIter r c A (n + 1) = sinkhornStep r c (sinkhornIter r c A n) :=
  Function.iterate_succ_apply' _ _ _

/-- Etter første steg stemmer kolonnesummene. -/
lemma iter_colSum (h : SinkhornData r c A P) (n : ℕ) (j : κ) :
    ∑ k, sinkhornIter r c A (n + 1) k j = c j := by
  rw [iter_succ]
  exact colScale_colSum h (rowScale_posOn h (iter_posOn_logForm h n).1) j

lemma iter_le (h : SinkhornData r c A P) (n : ℕ) (i : ι) (j : κ) :
    sinkhornIter r c A (n + 1) i j ≤ c j := by
  rw [iter_succ]
  exact colScale_le h (rowScale_posOn h (iter_posOn_logForm h n).1) i j

lemma iter_total (h : SinkhornData r c A P) (n : ℕ) :
    ∑ i, ∑ j, sinkhornIter r c A (n + 1) i j = ∑ j, c j := by
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun j _ => iter_colSum h n j

/-- **Motoren regner det samme.** Iteratene er `u_i A_ij v_j` med motorens skaleringer. -/
theorem sinkhornIter_eq_engine (h : SinkhornData r c A P) (n : ℕ) :
    (∀ i, 0 < (engineUV r c A n).1 i) ∧ (∀ j, 0 < (engineUV r c A n).2 j) ∧
      sinkhornIter r c A n =
        fun i j => (engineUV r c A n).1 i * A i j * (engineUV r c A n).2 j := by
  induction n with
  | zero =>
    refine ⟨fun _ => one_pos, fun _ => one_pos, ?_⟩
    funext i j; simp [sinkhornIter, engineUV]
  | succ n ih =>
    obtain ⟨hu, hv, hX⟩ := ih
    set u := (engineUV r c A n).1
    set v := (engineUV r c A n).2
    have hpos : PosOn A (fun i j => u i * A i j * v j) := by
      rw [← hX]; exact (iter_posOn_logForm h n).1
    set u' : ι → ℝ := fun i => r i / ∑ l, A i l * v l with hu'
    have hAv : ∀ i, 0 < ∑ l, A i l * v l := by
      intro i
      obtain ⟨j, hj⟩ := h.row_open i
      exact lt_of_lt_of_le (mul_pos (lt_of_le_of_ne (h.nonneg i j) (Ne.symm hj)) (hv j))
        (Finset.single_le_sum (f := fun l => A i l * v l)
          (fun l _ => mul_nonneg (h.nonneg i l) (hv l).le) (Finset.mem_univ j))
    have hu'pos : ∀ i, 0 < u' i := fun i => div_pos (h.rpos i) (hAv i)
    have hrow : rowScale r (fun i j => u i * A i j * v j) = fun i j => u' i * A i j * v j :=
      rowScale_product r A u v (fun i => (hu i).ne')
    have huA : ∀ j, 0 < ∑ k, u' k * A k j := by
      intro j
      obtain ⟨i, hi⟩ := h.col_open j
      exact lt_of_lt_of_le (mul_pos (hu'pos i) (lt_of_le_of_ne (h.nonneg i j) (Ne.symm hi)))
        (Finset.single_le_sum (f := fun k => u' k * A k j)
          (fun k _ => mul_nonneg (hu'pos k).le (h.nonneg k j)) (Finset.mem_univ i))
    have hcol := colScale_product c A u' v (fun j => (hv j).ne')
    have e1 : (engineUV r c A (n + 1)).1 = u' := rfl
    have e2 : (engineUV r c A (n + 1)).2 = fun j => c j / ∑ k, u' k * A k j := rfl
    refine ⟨by rw [e1]; exact hu'pos, by rw [e2]; exact fun j => div_pos (h.cpos j) (huA j),
      ?_⟩
    rw [iter_succ, hX, e1, e2]
    change colScale c (rowScale r _) = _
    rw [hrow, hcol]

end Basic

/-! ### KL-avstanden fra `P` minker -/

section Convergence

variable {r : ι → ℝ} {c : κ → ℝ} {A P : ι → κ → ℝ}

/-- Nedgangen i `V` i et radsteg er `Σ r_i (ln r_i − ln ρ_i)`. -/
lemma potV_rowScale (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) :
    potV P X - potV P (rowScale r X) =
      ∑ i, r i * (Real.log (r i) - Real.log (∑ l, X i l)) := by
  have e : ∀ i j, P i j * Real.log (rowScale r X i j) = P i j * Real.log (X i j) +
      P i j * (Real.log (r i) - Real.log (∑ l, X i l)) := by
    intro i j
    by_cases hA : A i j = 0
    · simp [h.feas.2.2.2 i j hA]
    · simp only [rowScale]
      rw [Real.log_mul (hX.1 i j hA).ne' (div_pos (h.rpos i) (rowSum_pos h hX i)).ne',
        Real.log_div (h.rpos i).ne' (rowSum_pos h hX i).ne']
      ring
  have e2 : ∑ i, ∑ j, P i j * (Real.log (r i) - Real.log (∑ l, X i l)) =
      ∑ i, r i * (Real.log (r i) - Real.log (∑ l, X i l)) :=
    Finset.sum_congr rfl fun i _ => by rw [← Finset.sum_mul, h.feas.2.1 i]
  simp only [potV]
  simp_rw [e, Finset.sum_add_distrib]
  rw [e2]
  ring

/-- Nedgangen i `V` i et kolonnesteg er `Σ c_j (ln c_j − ln γ_j)`. -/
lemma potV_colScale (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) :
    potV P X - potV P (colScale c X) =
      ∑ j, c j * (Real.log (c j) - Real.log (∑ k, X k j)) := by
  have e : ∀ i j, P i j * Real.log (colScale c X i j) = P i j * Real.log (X i j) +
      P i j * (Real.log (c j) - Real.log (∑ k, X k j)) := by
    intro i j
    by_cases hA : A i j = 0
    · simp [h.feas.2.2.2 i j hA]
    · simp only [colScale]
      rw [Real.log_mul (hX.1 i j hA).ne' (div_pos (h.cpos j) (colSum_pos h hX j)).ne',
        Real.log_div (h.cpos j).ne' (colSum_pos h hX j).ne']
      ring
  have e2 : ∑ i, ∑ j, P i j * (Real.log (c j) - Real.log (∑ k, X k j)) =
      ∑ j, c j * (Real.log (c j) - Real.log (∑ k, X k j)) := by
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun j _ => by rw [← Finset.sum_mul, h.feas.2.2.1 j]
  simp only [potV]
  simp_rw [e, Finset.sum_add_distrib]
  rw [e2]
  ring

/-- **KL-avstanden minker.** Et helt Sinkhorn-steg øker ikke `V`, og står `V` stille, stemmer
radsummene allerede. -/
theorem potV_step_le (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X)
    (hsum : ∑ i, ∑ j, X i j = ∑ j, c j) :
    potV P (sinkhornStep r c X) ≤ potV P X ∧
      (potV P X ≤ potV P (sinkhornStep r c X) → ∀ i, ∑ l, X i l = r i) := by
  have hR := rowScale_posOn h hX
  have h1 := potV_rowScale h hX
  have h2 := potV_colScale h hR
  have g1 := gibbs_vec r (fun i => ∑ l, X i l) (fun i => (h.rpos i).le)
    (fun i => (rowSum_pos h hX i).le) (fun i _ => rowSum_pos h hX i)
  have g2 := gibbs_vec c (fun j => ∑ k, rowScale r X k j) (fun j => (h.cpos j).le)
    (fun j => (colSum_pos h hR j).le) (fun j _ => colSum_pos h hR j)
  beta_reduce at g1 g2
  have s1 : ∑ i, r i - ∑ i, ∑ l, X i l = 0 := by rw [hsum, h.sum_eq, sub_self]
  have s2 : ∑ j, c j - ∑ j, ∑ k, rowScale r X k j = 0 := by
    rw [Finset.sum_comm, Finset.sum_congr rfl fun i _ => rowScale_rowSum h hX i, h.sum_eq,
      sub_self]
  rw [s1] at g1
  rw [s2] at g2
  have hstep : sinkhornStep r c X = colScale c (rowScale r X) := rfl
  rw [hstep]
  refine ⟨by linarith [g1.1, g2.1], fun hle => ?_⟩
  have hD1 : ∑ i, r i * (Real.log (r i) - Real.log (∑ l, X i l)) = 0 := by
    linarith [g1.1, g2.1]
  have := g1.2 hD1
  intro i
  exact (congrFun this i).symm

/-- `V` er nedtil begrenset på iteratene. -/
lemma potV_ge (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X)
    (hle : ∀ i j, X i j ≤ c j) :
    -∑ i, ∑ j, P i j * Real.log (c j) ≤ potV P X := by
  simp only [potV]
  rw [neg_le_neg_iff]
  refine Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => ?_
  by_cases hA : A i j = 0
  · simp [h.feas.2.2.2 i j hA]
  · exact mul_le_mul_of_nonneg_left (Real.log_le_log (hX.1 i j hA) (hle i j)) (h.feas.1 i j)

lemma potV_antitone (h : SinkhornData r c A P) :
    Antitone (fun n => potV P (sinkhornIter r c A (n + 1))) := by
  refine antitone_nat_of_succ_le fun n => ?_
  change potV P (sinkhornIter r c A (n + 1 + 1)) ≤ potV P (sinkhornIter r c A (n + 1))
  rw [iter_succ (n := n + 1)]
  exact (potV_step_le h (iter_posOn_logForm h (n + 1)).1 (iter_total h n)).1

lemma sum_le_of_nonpos {α : Type*} [Fintype α] (f : α → ℝ) (hf : ∀ a, f a ≤ 0) (a : α) :
    ∑ b, f b ≤ f a := by
  classical
  rw [← Finset.add_sum_erase _ _ (Finset.mem_univ a)]
  linarith [Finset.sum_nonpos (fun b (_ : b ∈ Finset.univ.erase a) => hf b)]

/-! ### Iteratene ligger i en kompakt mengde borte fra null på åpne lenker -/

/-- Nedre grense for iteratene på en åpen lenke, fra at `V` er begrenset. -/
noncomputable def lowerB (r : ι → ℝ) (c : κ → ℝ) (A P : ι → κ → ℝ) (i : ι) (j : κ) : ℝ :=
  Real.exp ((P i j * Real.log (c j) - potV P (sinkhornIter r c A 1) -
    ∑ k, ∑ l, P k l * Real.log (c l)) / P i j)

lemma iter_ge_lowerB (h : SinkhornData r c A P) (n : ℕ) (i : ι) (j : κ) (hA : A i j ≠ 0) :
    lowerB r c A P i j ≤ sinkhornIter r c A (n + 1) i j := by
  set X := sinkhornIter r c A (n + 1) with hXdef
  have hX := (iter_posOn_logForm h (n + 1)).1
  have hV : potV P X ≤ potV P (sinkhornIter r c A 1) := potV_antitone h (Nat.zero_le n)
  set g : ι → κ → ℝ := fun k l => P k l * Real.log (X k l) - P k l * Real.log (c l) with hg
  have hgle : ∀ k l, g k l ≤ 0 := by
    intro k l
    simp only [hg]
    by_cases hAkl : A k l = 0
    · simp [h.feas.2.2.2 k l hAkl]
    · have := mul_le_mul_of_nonneg_left
        (Real.log_le_log (hX.1 k l hAkl) (iter_le h n k l)) (h.feas.1 k l)
      linarith
  have hsum : ∑ k, ∑ l, g k l = -potV P X - ∑ k, ∑ l, P k l * Real.log (c l) := by
    simp only [hg, potV, Finset.sum_sub_distrib, neg_neg]
  have hsingle : ∑ k, ∑ l, g k l ≤ g i j :=
    (sum_le_of_nonpos (fun k => ∑ l, g k l)
      (fun k => Finset.sum_nonpos fun l _ => hgle k l) i).trans
      (sum_le_of_nonpos (g i) (hgle i) j)
  have hPpos := h.full i j hA
  have key : (P i j * Real.log (c j) - potV P (sinkhornIter r c A 1) -
      ∑ k, ∑ l, P k l * Real.log (c l)) / P i j ≤ Real.log (X i j) := by
    rw [div_le_iff₀ hPpos]
    simp only [hg] at hsingle
    linarith
  calc lowerB r c A P i j ≤ Real.exp (Real.log (X i j)) := Real.exp_le_exp.2 key
    _ = X i j := Real.exp_log (hX.1 i j hA)

/-- Den kompakte mengden: på åpne lenker mellom `lowerB` og `c j`, ellers null. -/
noncomputable def boxK (r : ι → ℝ) (c : κ → ℝ) (A P : ι → κ → ℝ) : Set (ι → κ → ℝ) :=
  Set.univ.pi fun i => Set.univ.pi fun j =>
    Set.Icc (if A i j = 0 then 0 else lowerB r c A P i j) (if A i j = 0 then 0 else c j)

lemma isCompact_boxK (r : ι → ℝ) (c : κ → ℝ) (A P : ι → κ → ℝ) :
    IsCompact (boxK r c A P) :=
  isCompact_univ_pi fun _ => isCompact_univ_pi fun _ => isCompact_Icc

lemma iter_mem_boxK (h : SinkhornData r c A P) (n : ℕ) :
    sinkhornIter r c A (n + 1) ∈ boxK r c A P := by
  rw [boxK, Set.mem_univ_pi]
  intro i
  rw [Set.mem_univ_pi]
  intro j
  by_cases hA : A i j = 0
  · simp [hA, (iter_posOn_logForm h (n + 1)).1.2 i j hA]
  · simp only [hA, ite_false]
    exact ⟨iter_ge_lowerB h n i j hA, iter_le h n i j⟩

lemma posOn_of_mem_boxK {X : ι → κ → ℝ} (hX : X ∈ boxK r c A P) : PosOn A X := by
  rw [boxK, Set.mem_univ_pi] at hX
  refine ⟨fun i j hA => ?_, fun i j hA => ?_⟩
  · have := (Set.mem_univ_pi.1 (hX i)) j
    simp only [hA, ite_false] at this
    exact lt_of_lt_of_le (Real.exp_pos _) this.1
  · have := (Set.mem_univ_pi.1 (hX i)) j
    simp only [hA, ite_true] at this
    exact le_antisymm this.2 this.1

/-! ### Kontinuitet -/

lemma continuousAt_crossLog (W X : ι → κ → ℝ) (hWX : ∀ i j, W i j ≠ 0 → 0 < X i j) :
    ContinuousAt (fun Y : ι → κ → ℝ => ∑ i, ∑ j, W i j * Real.log (Y i j)) X := by
  unfold ContinuousAt
  refine tendsto_finsetSum _ fun i _ => tendsto_finsetSum _ fun j _ => ?_
  by_cases hw : W i j = 0
  · simp only [hw, zero_mul]
    exact tendsto_const_nhds
  · have hc : Continuous fun Y : ι → κ → ℝ => Y i j :=
      (continuous_apply j).comp (continuous_apply i)
    have := ((Real.continuousAt_log (hWX i j hw).ne').comp (x := X)
      (f := fun Y : ι → κ → ℝ => Y i j) hc.continuousAt).const_mul (W i j)
    exact this

lemma continuousAt_potV (P X : ι → κ → ℝ) (hPX : ∀ i j, P i j ≠ 0 → 0 < X i j) :
    ContinuousAt (potV P) X :=
  (continuousAt_crossLog P X hPX).neg

lemma continuousAt_step (h : SinkhornData r c A P) {X : ι → κ → ℝ} (hX : PosOn A X) :
    ContinuousAt (sinkhornStep r c) X := by
  have hrow : ContinuousAt (rowScale r) X := by
    refine continuousAt_pi.2 fun i => continuousAt_pi.2 fun j => ?_
    have h1 : Continuous fun Y : ι → κ → ℝ => Y i j :=
      (continuous_apply j).comp (continuous_apply i)
    have h2 : Continuous fun Y : ι → κ → ℝ => ∑ l, Y i l :=
      continuous_finsetSum _ fun l _ => (continuous_apply l).comp (continuous_apply i)
    exact h1.continuousAt.mul (continuousAt_const.div h2.continuousAt (rowSum_pos h hX i).ne')
  have hcol : ContinuousAt (colScale c) (rowScale r X) := by
    refine continuousAt_pi.2 fun i => continuousAt_pi.2 fun j => ?_
    have h1 : Continuous fun Y : ι → κ → ℝ => Y i j :=
      (continuous_apply j).comp (continuous_apply i)
    have h2 : Continuous fun Y : ι → κ → ℝ => ∑ k, Y k j :=
      continuous_finsetSum _ fun k _ => (continuous_apply j).comp (continuous_apply k)
    exact h1.continuousAt.mul (continuousAt_const.div h2.continuousAt
      (colSum_pos h (rowScale_posOn h hX) j).ne')
  exact hcol.comp hrow

/-! ### Produktform gir en invariant -/

omit [Fintype ι] [Fintype κ] in
/-- Langs produktformen er `Σ Y ln X − Σ Y ln A` den samme for alle tillatte `Y`. -/
lemma logForm_invariant [Fintype ι] [Fintype κ] {X : ι → κ → ℝ} (hX : LogForm A X)
    {Y Z : ι → κ → ℝ} (hY : Y ∈ Feasible r c A) (hZ : Z ∈ Feasible r c A) :
    ∑ i, ∑ j, Y i j * Real.log (X i j) - ∑ i, ∑ j, Z i j * Real.log (X i j) =
      ∑ i, ∑ j, Y i j * Real.log (A i j) - ∑ i, ∑ j, Z i j * Real.log (A i j) := by
  obtain ⟨a, b, hab⟩ := hX
  have key : ∀ W ∈ Feasible r c A, ∑ i, ∑ j, W i j * Real.log (X i j) =
      ∑ i, ∑ j, W i j * Real.log (A i j) + ∑ i, r i * a i + ∑ j, c j * b j := by
    intro W hW
    have e : ∀ i j, W i j * Real.log (X i j) =
        W i j * Real.log (A i j) + W i j * a i + W i j * b j := by
      intro i j
      by_cases hA : A i j = 0
      · simp [hW.2.2.2 i j hA]
      · rw [hab i j hA]; ring
    have ea : ∑ i, ∑ j, W i j * a i = ∑ i, r i * a i :=
      Finset.sum_congr rfl fun i _ => by rw [← Finset.sum_mul, hW.2.1 i]
    have eb : ∑ i, ∑ j, W i j * b j = ∑ j, c j * b j := by
      rw [Finset.sum_comm]
      exact Finset.sum_congr rfl fun j _ => by rw [← Finset.sum_mul, hW.2.2.1 j]
    simp_rw [e, Finset.sum_add_distrib]
    rw [ea, eb]
  rw [key Y hY, key Z hZ]
  ring

omit [Fintype ι] [Fintype κ] in
lemma klA_eq [Fintype ι] [Fintype κ] (Y : ι → κ → ℝ) :
    klA A Y = ∑ i, ∑ j, Y i j * Real.log (Y i j) - ∑ i, ∑ j, Y i j * Real.log (A i j) := by
  simp only [klA, mul_sub, Finset.sum_sub_distrib]

/-! ### Grensepunkter -/

/-- **Ethvert grensepunkt er løsningen.** Konvergerer en delfølge av iteratene mot `Q`, er `Q`
tillatt, minimerer KL(· ‖ A) blant tillatte koblinger, og er den eneste som gjør det. -/
theorem limit_point_spec (h : SinkhornData r c A P) {ψ : ℕ → ℕ}
    (hψ : Tendsto ψ atTop atTop) {Q : ι → κ → ℝ}
    (hQ : Tendsto (fun k => sinkhornIter r c A (ψ k + 1)) atTop (𝓝 Q)) :
    Q ∈ Feasible r c A ∧ (∀ Y ∈ Feasible r c A, klA A Q ≤ klA A Y) ∧
      (∀ Y ∈ Feasible r c A, klA A Y ≤ klA A Q → Y = Q) := by
  have hK : IsClosed (boxK r c A P) := (isCompact_boxK r c A P).isClosed
  have hQK : Q ∈ boxK r c A P :=
    hK.mem_of_tendsto hQ (Eventually.of_forall fun k => iter_mem_boxK h (ψ k))
  have hQpos : PosOn A Q := posOn_of_mem_boxK hQK
  -- kolonnesummene
  have hcolQ : ∀ j, ∑ k, Q k j = c j := by
    intro j
    have ht := ((continuous_finsetSum (Finset.univ : Finset ι)
      fun i _ => (continuous_apply j).comp (continuous_apply i)).tendsto Q).comp hQ
    simp only [Function.comp_def, iter_colSum h] at ht
    exact tendsto_nhds_unique ht tendsto_const_nhds
  have htot : ∑ i, ∑ j, Q i j = ∑ j, c j := by
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun j _ => hcolQ j
  -- grensen for V
  have hbdd : BddBelow (Set.range fun n => potV P (sinkhornIter r c A (n + 1))) :=
    ⟨-∑ i, ∑ j, P i j * Real.log (c j), by
      rintro _ ⟨n, rfl⟩
      exact potV_ge h (iter_posOn_logForm h _).1 (iter_le h n)⟩
  have hL := tendsto_atTop_ciInf (potV_antitone h) hbdd
  have hPQ : ∀ i j, P i j ≠ 0 → 0 < Q i j :=
    fun i j hP => hQpos.1 i j fun hA => hP (h.feas.2.2.2 i j hA)
  have hVQ := tendsto_nhds_unique ((continuousAt_potV P Q hPQ).tendsto.comp hQ) (hL.comp hψ)
  -- ett steg videre
  have hψ1 : Tendsto (fun k => ψ k + 1) atTop atTop := (Filter.tendsto_add_atTop_nat 1).comp hψ
  have hstepQ : Tendsto (fun k => sinkhornIter r c A ((ψ k + 1) + 1)) atTop
      (𝓝 (sinkhornStep r c Q)) := by
    refine ((continuousAt_step h hQpos).tendsto.comp hQ).congr fun k => ?_
    simp only [Function.comp_def]
    exact (iter_succ (ψ k + 1)).symm
  have hTK : sinkhornStep r c Q ∈ boxK r c A P :=
    hK.mem_of_tendsto hstepQ (Eventually.of_forall fun k => iter_mem_boxK h _)
  have hTpos : PosOn A (sinkhornStep r c Q) := posOn_of_mem_boxK hTK
  have hPT : ∀ i j, P i j ≠ 0 → 0 < sinkhornStep r c Q i j :=
    fun i j hP => hTpos.1 i j fun hA => hP (h.feas.2.2.2 i j hA)
  have hVT := tendsto_nhds_unique ((continuousAt_potV P _ hPT).tendsto.comp hstepQ)
    (hL.comp hψ1)
  -- radsummene stemmer, så Q er tillatt
  have hrowQ := (potV_step_le h hQpos htot).2 (by rw [hVQ, hVT])
  have hQF : Q ∈ Feasible r c A := ⟨hQpos.nonneg, hrowQ, hcolQ, hQpos.2⟩
  -- invarianten i grensen
  have hinv : ∀ Y ∈ Feasible r c A,
      ∑ i, ∑ j, Y i j * Real.log (Q i j) - ∑ i, ∑ j, Q i j * Real.log (Q i j) =
        ∑ i, ∑ j, Y i j * Real.log (A i j) - ∑ i, ∑ j, Q i j * Real.log (A i j) := by
    intro Y hY
    have hYQ : ∀ i j, Y i j ≠ 0 → 0 < Q i j :=
      fun i j hy => hQpos.1 i j fun hA => hy (hY.2.2.2 i j hA)
    have hQQ : ∀ i j, Q i j ≠ 0 → 0 < Q i j :=
      fun i j hq => lt_of_le_of_ne (hQpos.nonneg i j) (Ne.symm hq)
    have t := ((continuousAt_crossLog Y Q hYQ).tendsto.comp hQ).sub
      ((continuousAt_crossLog Q Q hQQ).tendsto.comp hQ)
    have hc : ∀ k, ((fun X : ι → κ → ℝ => ∑ i, ∑ j, Y i j * Real.log (X i j)) ∘
        (fun k => sinkhornIter r c A (ψ k + 1))) k -
        ((fun X : ι → κ → ℝ => ∑ i, ∑ j, Q i j * Real.log (X i j)) ∘
        (fun k => sinkhornIter r c A (ψ k + 1))) k =
        ∑ i, ∑ j, Y i j * Real.log (A i j) - ∑ i, ∑ j, Q i j * Real.log (A i j) :=
      fun k => logForm_invariant (iter_posOn_logForm h _).2 hY hQF
    simp only [hc] at t
    exact tendsto_nhds_unique t tendsto_const_nhds
  -- minimalitet og entydighet
  have hgap : ∀ Y ∈ Feasible r c A, klA A Y - klA A Q =
      ∑ i, ∑ j, Y i j * (Real.log (Y i j) - Real.log (Q i j)) := by
    intro Y hY
    rw [klA_eq, klA_eq]
    have := hinv Y hY
    simp only [mul_sub, Finset.sum_sub_distrib]
    linarith
  have hsumY : ∀ Y ∈ Feasible r c A, ∑ i, ∑ j, Y i j - ∑ i, ∑ j, Q i j = 0 := by
    intro Y hY
    rw [htot, Finset.sum_comm, Finset.sum_congr rfl fun j _ => hY.2.2.1 j, sub_self]
  have hg : ∀ Y ∈ Feasible r c A, _ := fun Y hY => gibbs_mat Y Q hY.1 hQpos.nonneg
    fun i j hy => hQpos.1 i j fun hA => hy.ne' (hY.2.2.2 i j hA)
  refine ⟨hQF, fun Y hY => ?_, fun Y hY hle => ?_⟩
  · have := (hg Y hY).1
    rw [hsumY Y hY] at this
    linarith [hgap Y hY]
  · have h1 := (hg Y hY).1
    rw [hsumY Y hY] at h1
    have h0 : ∑ i, ∑ j, Y i j * (Real.log (Y i j) - Real.log (Q i j)) = 0 := by
      linarith [hgap Y hY]
    exact (hg Y hY).2 (by rw [h0, hsumY Y hY])

/-! ### Hovedsatsene -/

/-- **Sinkhorn konvergerer.** Med `A ≥ 0`, positive andeler og en tillatt kobling som er positiv
på alle åpne lenker, konvergerer Sinkhorn-iterasjonen mot en tillatt kobling `M` som er den
entydige minimeringen av KL(· ‖ A) blant tillatte koblinger (friksjonskoblingen, sats 19). -/
theorem sinkhorn_tendsto (h : SinkhornData r c A P) :
    ∃ M ∈ Feasible r c A, Tendsto (sinkhornIter r c A) atTop (𝓝 M) ∧
      (∀ Y ∈ Feasible r c A, klA A M ≤ klA A Y) ∧
      (∀ Y ∈ Feasible r c A, klA A Y ≤ klA A M → Y = M) := by
  obtain ⟨M, -, φ, hφ, hxφ⟩ := (isCompact_boxK r c A P).tendsto_subseq
    (x := fun n => sinkhornIter r c A (n + 1)) (fun n => iter_mem_boxK h n)
  obtain ⟨hMF, hMmin, hMuniq⟩ := limit_point_spec h hφ.tendsto_atTop hxφ
  refine ⟨M, hMF, ?_, hMmin, hMuniq⟩
  rw [← Filter.tendsto_add_atTop_iff_nat 1]
  apply Filter.tendsto_of_subseq_tendsto
  intro ns hns
  obtain ⟨Q, -, φ', hφ', hxφ'⟩ := (isCompact_boxK r c A P).tendsto_subseq
    (x := fun k => sinkhornIter r c A (ns k + 1)) (fun k => iter_mem_boxK h (ns k))
  obtain ⟨hQF, hQmin, -⟩ := limit_point_spec h (hns.comp hφ'.tendsto_atTop) hxφ'
  have hQM : Q = M := hMuniq Q hQF (hQmin M hMF)
  subst hQM
  exact ⟨φ', hxφ'⟩

omit [Fintype ι] [Fintype κ] in
/-- For binær `A` er KL(· ‖ A) minus entropien på tillatte koblinger. -/
lemma klA_binary [Fintype ι] [Fintype κ] (hbin : ∀ i j, A i j = 0 ∨ A i j = 1)
    {Y : ι → κ → ℝ} (hY : Y ∈ Feasible r c A) :
    klA A Y = ∑ i, ∑ j, Y i j * Real.log (Y i j) := by
  refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
  rcases hbin i j with h0 | h1
  · simp [hY.2.2.2 i j h0]
  · simp [h1]

/-- **Sinkhorn konvergerer mot den strukturelle koblingen.** For binær `A`, under
forutsetningen i A6, konvergerer iterasjonen mot koblingen med størst entropi (som per A5 er
entydig). -/
theorem sinkhorn_tendsto_max_entropy (h : SinkhornData r c A P)
    (hbin : ∀ i j, A i j = 0 ∨ A i j = 1) :
    ∃ M ∈ Feasible r c A, Tendsto (sinkhornIter r c A) atTop (𝓝 M) ∧
      ∀ Y ∈ Feasible r c A,
        -∑ i, ∑ j, Y i j * Real.log (Y i j) ≤ -∑ i, ∑ j, M i j * Real.log (M i j) := by
  obtain ⟨M, hMF, hT, hmin, -⟩ := sinkhorn_tendsto h
  refine ⟨M, hMF, hT, fun Y hY => ?_⟩
  have := hmin Y hY
  rw [klA_binary hbin hMF, klA_binary hbin hY] at this
  linarith

end Convergence

/-- **Etter fjerning av døde lenker.** For binær `A`, positive andeler og en hvilken som helst
gjennomførbar kombinasjon konvergerer Sinkhorn på den reduserte matrisen `B` (døde lenker satt
til null) mot den strukturelle koblingen: koblingen med størst entropi blant alle som er
tillatt under den opprinnelige `A`. -/
theorem sinkhorn_tendsto_after_dead_links (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (hbin : ∀ i j, A i j = 0 ∨ A i j = 1) (hr : ∀ i, 0 < r i) (hc : ∀ j, 0 < c j)
    (hne : (Feasible r c A).Nonempty) :
    ∃ M ∈ Feasible r c A, Tendsto (sinkhornIter r c (removeDead r c A)) atTop (𝓝 M) ∧
      ∀ Y ∈ Feasible r c A,
        -∑ i, ∑ j, Y i j * Real.log (Y i j) ≤ -∑ i, ∑ j, M i j * Real.log (M i j) := by
  obtain ⟨P, hPF, hPfull⟩ := exists_full_support_removeDead r c A hne
  have hBbin := removeDead_binary r c A hbin
  have h : SinkhornData r c (removeDead r c A) P :=
    { nonneg := fun i j => by rcases hBbin i j with h0 | h1 <;> simp [*]
      rpos := hr
      cpos := hc
      feas := hPF
      full := hPfull }
  have := sinkhorn_tendsto_max_entropy h hBbin
  rwa [feasible_removeDead] at this

end Kindex
