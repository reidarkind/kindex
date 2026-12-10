import Mathlib
import Kindex.Scaling

/-!
# K-index, tillegg A.2: kriteriet for døde lenker er uttømmende

Regnemotoren (`motor/src/maksflyt.ts`, `finnDodeLenker`) finner døde lenker fra én tillatt
kobling `F` (flyten fra maks-flyt-beregningen når den metter alle andeler). Den bygger
restnettet på aktørene

* selger `k` → kjøper `l` når lenken er åpen (`A k l ≠ 0`),
* kjøper `l` → selger `k` når `F` bærer volum på lenken (`0 < F k l`),

og merker en åpen lenke `(i, j)` død når `F i j` er null og `i` og `j` ligger i ulike sterke
komponenter. Begrunnelsen `(R, C)` er mengden noder som kan nås fra `j`.

* `Residual`, `Reach`              — restnettet og nåbarhet i det
* `EngineDead`                     — motorens kriterium, slik koden skriver det
* `DeadLink`                       — en åpen lenke som bærer null i alle tillatte koblinger
* `reach_justification_closed`,
  `reach_justification_tight`      — motorens begrunnelse oppfyller forutsetningene i A8
* `exists_pos_of_reach`            — finnes en vei fra `j` tilbake til `i`, bærer lenken
                                     positivt volum i en tillatt kobling (syklusforskyvning)
* `dead_iff_not_reach`             — død ⇔ ingen vei fra `j` til `i` i restnettet
* `engineDead_iff_dead`            — motorens kriterium merker nøyaktig de døde lenkene
* `dead_iff_exists_tight`          — A8 er uttømmende: en lenke er død hvis og bare hvis
                                     en mettet delmengde begrunner det
* `removeDead`, `feasible_removeDead`, `exists_full_support_removeDead`
                                   — når døde lenker er fjernet, finnes en tillatt kobling
                                     som er positiv på alle gjenværende åpne lenker
                                     (forutsetningen i A6)

Alt holder for enhver tillatt `F`, ikke bare en maksimal flyt fra en bestemt algoritme.
-/

open Finset Real

namespace Kindex

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- Restnettet til en kobling `F` under tilgangsmatrisen `A`, på nodene `ι ⊕ κ`. -/
def Residual (A F : ι → κ → ℝ) : ι ⊕ κ → ι ⊕ κ → Prop
  | Sum.inl k, Sum.inr l => A k l ≠ 0
  | Sum.inr l, Sum.inl k => 0 < F k l
  | _, _ => False

/-- Nåbarhet i restnettet. -/
def Reach (A F : ι → κ → ℝ) : ι ⊕ κ → ι ⊕ κ → Prop :=
  Relation.ReflTransGen (Residual A F)

/-- Motorens kriterium (`finnDodeLenker`): lenken er åpen, `F` bærer ikke volum på den,
og `i` og `j` ligger i ulike sterke komponenter av restnettet. -/
def EngineDead (A F : ι → κ → ℝ) (i : ι) (j : κ) : Prop :=
  A i j ≠ 0 ∧ ¬ 0 < F i j ∧
    ¬ (Reach A F (Sum.inl i) (Sum.inr j) ∧ Reach A F (Sum.inr j) (Sum.inl i))

/-- En død lenke: åpen, men null i enhver tillatt kobling. -/
def DeadLink (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ) (i : ι) (j : κ) : Prop :=
  A i j ≠ 0 ∧ ∀ Q ∈ Feasible r c A, Q i j = 0

/-! ### Motorens begrunnelse er en mettet delmengde -/

/-- Selgerne som kan nås fra kjøper `j` (motorens `R`). -/
noncomputable def reachR (A F : ι → κ → ℝ) (j : κ) : Finset ι := by
  classical exact Finset.univ.filter (fun k => Reach A F (Sum.inr j) (Sum.inl k))

/-- Kjøperne som kan nås fra kjøper `j` (motorens `C`). -/
noncomputable def reachC (A F : ι → κ → ℝ) (j : κ) : Finset κ := by
  classical exact Finset.univ.filter (fun l => Reach A F (Sum.inr j) (Sum.inr l))

omit [Fintype κ] in
lemma mem_reachR {A F : ι → κ → ℝ} {j : κ} {k : ι} :
    k ∈ reachR A F j ↔ Reach A F (Sum.inr j) (Sum.inl k) := by
  classical simp [reachR]

omit [Fintype ι] in
lemma mem_reachC {A F : ι → κ → ℝ} {j : κ} {l : κ} :
    l ∈ reachC A F j ↔ Reach A F (Sum.inr j) (Sum.inr l) := by
  classical simp [reachC]

/-- Aktørene i `R` kan bare levere til `C` (første forutsetning i A8). -/
theorem reach_justification_closed (A F : ι → κ → ℝ) (j : κ) :
    ∀ k ∈ reachR A F j, ∀ l, l ∉ reachC A F j → A k l = 0 := by
  intro k hk l hl
  by_contra h
  exact hl (mem_reachC.2 (Relation.ReflTransGen.tail (mem_reachR.1 hk) h))

/-- Andelene i `R` og `C` er like (andre forutsetning i A8). -/
theorem reach_justification_tight (r : ι → ℝ) (c : κ → ℝ) (A F : ι → κ → ℝ)
    (hF : F ∈ Feasible r c A) (j : κ) :
    ∑ k ∈ reachR A F j, r k = ∑ l ∈ reachC A F j, c l := by
  set R := reachR A F j
  set C := reachC A F j
  have e1 : ∑ k ∈ R, r k = ∑ k ∈ R, ∑ l ∈ C, F k l := by
    refine Finset.sum_congr rfl (fun k hk => ?_)
    rw [← hF.2.1 k]
    refine (Finset.sum_subset (Finset.subset_univ C) (fun l _ hl => ?_)).symm
    exact hF.2.2.2 k l (reach_justification_closed A F j k hk l hl)
  have e2 : ∑ l ∈ C, c l = ∑ l ∈ C, ∑ k ∈ R, F k l := by
    refine Finset.sum_congr rfl (fun l hl => ?_)
    rw [← hF.2.2.1 l]
    refine (Finset.sum_subset (Finset.subset_univ R) (fun k _ hk => ?_)).symm
    by_contra h
    have hpos : 0 < F k l := lt_of_le_of_ne (hF.1 k l) (Ne.symm h)
    exact hk (mem_reachR.2 (Relation.ReflTransGen.tail (mem_reachC.1 hl) hpos))
  rw [e1, e2, Finset.sum_comm]

/-- **Død uten vei tilbake.** Finnes ingen vei fra `j` til `i` i restnettet til en tillatt
kobling, bærer lenken `(i, j)` null i alle tillatte koblinger (via A8). -/
theorem dead_of_not_reach (r : ι → ℝ) (c : κ → ℝ) (A F : ι → κ → ℝ)
    (hF : F ∈ Feasible r c A) (i : ι) (j : κ)
    (h : ¬ Reach A F (Sum.inr j) (Sum.inl i)) :
    ∀ Q ∈ Feasible r c A, Q i j = 0 := by
  classical
  intro Q hQ
  exact dead_link_of_tight r c A (reachR A F j) (reachC A F j)
    (reach_justification_closed A F j) (reach_justification_tight r c A F hF j) Q hQ
    i (fun hi => h (mem_reachR.1 hi)) j (mem_reachC.2 Relation.ReflTransGen.refl)

/-! ### Syklusforskyvning: en vei tilbake gir positivt volum -/

open Classical in
/-- En vei `a ⤳ b` i restnettet gir en forskyvning `D` som bare er negativ der `F` er
positiv, bare bruker åpne lenker, og har netto utstrøm 1 i `a` og innstrøm 1 i `b`. -/
lemma exists_path_perturbation (A F : ι → κ → ℝ) (hFA : ∀ k l, A k l = 0 → F k l = 0)
    {a b : ι ⊕ κ} (h : Reach A F a b) :
    ∃ D : ι → κ → ℝ, (∀ k l, D k l < 0 → 0 < F k l) ∧ (∀ k l, A k l = 0 → D k l = 0) ∧
      (∀ k, ∑ l, D k l =
        (if a = Sum.inl k then 1 else 0) - (if b = Sum.inl k then 1 else 0)) ∧
      (∀ l, ∑ k, D k l =
        (if b = Sum.inr l then 1 else 0) - (if a = Sum.inr l then 1 else 0)) := by
  classical
  induction h with
  | refl =>
    exact ⟨0, fun k l h => by simp at h, fun _ _ _ => rfl, fun k => by simp,
      fun l => by simp⟩
  | @tail b' c' _ hbc ih =>
    obtain ⟨D, hneg, hsupp, hrow, hcol⟩ := ih
    rcases b' with k0 | l0 <;> rcases c' with k1 | l1 <;> simp only [Residual] at hbc
    · -- framoverkant k0 → l1: legg til 1 på (k0, l1)
      refine ⟨fun k l => D k l + (if k = k0 ∧ l = l1 then 1 else 0), ?_, ?_, ?_, ?_⟩
      · intro k l hkl
        by_cases hk : k = k0 ∧ l = l1
        · obtain ⟨rfl, rfl⟩ := hk
          simp at hkl
          exact hneg _ _ (by linarith)
        · exact hneg k l (by simpa [hk] using hkl)
      · intro k l hA
        have : ¬ (k = k0 ∧ l = l1) := by
          rintro ⟨rfl, rfl⟩; exact hbc hA
        simp [hsupp k l hA, this]
      · intro k
        rw [Finset.sum_add_distrib, hrow k]
        by_cases hk : k = k0
        · subst hk; simp [Finset.sum_ite_eq']
        · simp [hk, Ne.symm hk]
      · intro l
        rw [Finset.sum_add_distrib, hcol l]
        by_cases hl : l = l1
        · subst hl; simp [Finset.sum_ite_eq']; ring
        · simp [hl, Ne.symm hl]
    · -- bakoverkant l0 → k1: trekk fra 1 på (k1, l0)
      refine ⟨fun k l => D k l - (if k = k1 ∧ l = l0 then 1 else 0), ?_, ?_, ?_, ?_⟩
      · intro k l hkl
        by_cases hk : k = k1 ∧ l = l0
        · obtain ⟨rfl, rfl⟩ := hk; exact hbc
        · exact hneg k l (by simpa [hk] using hkl)
      · intro k l hA
        have : ¬ (k = k1 ∧ l = l0) := by
          rintro ⟨rfl, rfl⟩; rw [hFA k l hA] at hbc; exact lt_irrefl 0 hbc
        simp [hsupp k l hA, this]
      · intro k
        rw [Finset.sum_sub_distrib, hrow k]
        by_cases hk : k = k1
        · subst hk; simp [Finset.sum_ite_eq']
        · simp [hk, Ne.symm hk]
      · intro l
        rw [Finset.sum_sub_distrib, hcol l]
        by_cases hl : l = l0
        · subst hl; simp [Finset.sum_ite_eq']
        · simp [hl, Ne.symm hl]

omit [Fintype ι] [Fintype κ] in
/-- For små nok `ε > 0` er `F + ε · D` ikke-negativ, når `D` bare er negativ der `F` er
positiv. -/
lemma exists_eps_nonneg [Finite ι] [Finite κ] (F D : ι → κ → ℝ) (hF : ∀ k l, 0 ≤ F k l)
    (hneg : ∀ k l, D k l < 0 → 0 < F k l) :
    ∃ ε : ℝ, 0 < ε ∧ ∀ k l, 0 ≤ F k l + ε * D k l := by
  have hev : ∀ᶠ ε in nhdsWithin (0 : ℝ) (Set.Ioi 0),
      0 < ε ∧ ∀ k l, 0 ≤ F k l + ε * D k l := by
    refine (eventually_mem_nhdsWithin).and
      (Filter.eventually_all.2 fun k => Filter.eventually_all.2 fun l => ?_)
    by_cases hD : 0 ≤ D k l
    · filter_upwards [eventually_mem_nhdsWithin] with ε hε
      exact add_nonneg (hF k l) (mul_nonneg (le_of_lt hε) hD)
    · have hpos := hneg k l (lt_of_not_ge hD)
      have ht : Filter.Tendsto (fun ε : ℝ => F k l + ε * D k l) (nhds 0)
          (nhds (F k l + 0 * D k l)) :=
        ((continuous_const.add (continuous_id.mul continuous_const)).tendsto 0)
      rw [zero_mul, add_zero] at ht
      exact nhdsWithin_le_nhds ((ht.eventually (lt_mem_nhds hpos)).mono fun _ h => h.le)
  obtain ⟨ε, hε, h⟩ := hev.exists
  exact ⟨ε, hε, h⟩

/-- **Levende ved vei tilbake.** Er lenken `(i, j)` åpen og finnes en vei fra `j` til `i` i
restnettet til en tillatt kobling `F`, finnes en tillatt kobling som er positiv på
`(i, j)`. Beviset forskyver volum rundt syklusen `i → j ⤳ i`. -/
theorem exists_pos_of_reach (r : ι → ℝ) (c : κ → ℝ) (A F : ι → κ → ℝ)
    (hF : F ∈ Feasible r c A) (i : ι) (j : κ) (hA : A i j ≠ 0)
    (h : Reach A F (Sum.inr j) (Sum.inl i)) :
    ∃ Q ∈ Feasible r c A, 0 < Q i j := by
  classical
  by_cases hFij : 0 < F i j
  · exact ⟨F, hF, hFij⟩
  obtain ⟨D, hneg, hsupp, hrow, hcol⟩ := exists_path_perturbation A F hF.2.2.2 h
  set D' : ι → κ → ℝ := fun k l => D k l + (if k = i ∧ l = j then 1 else 0) with hD'
  have hDij : 0 ≤ D i j := le_of_not_gt fun hlt => hFij (hneg i j hlt)
  have hneg' : ∀ k l, D' k l < 0 → 0 < F k l := by
    intro k l hkl
    by_cases hk : k = i ∧ l = j
    · obtain ⟨rfl, rfl⟩ := hk; simp [hD'] at hkl; linarith
    · exact hneg k l (by simpa [hD', hk] using hkl)
  obtain ⟨ε, hε, hnn⟩ := exists_eps_nonneg F D' hF.1 hneg'
  refine ⟨fun k l => F k l + ε * D' k l, ⟨hnn, fun k => ?_, fun l => ?_, fun k l hkl => ?_⟩, ?_⟩
  · rw [Finset.sum_add_distrib, ← Finset.mul_sum, hF.2.1 k]
    have : ∑ l, D' k l = 0 := by
      simp only [hD']
      rw [Finset.sum_add_distrib, hrow k]
      by_cases hk : k = i
      · subst hk; simp [Finset.sum_ite_eq']
      · simp [hk, Ne.symm hk]
    rw [this, mul_zero, add_zero]
  · rw [Finset.sum_add_distrib, ← Finset.mul_sum, hF.2.2.1 l]
    have : ∑ k, D' k l = 0 := by
      simp only [hD']
      rw [Finset.sum_add_distrib, hcol l]
      by_cases hl : l = j
      · subst hl; simp [Finset.sum_ite_eq']
      · simp [hl, Ne.symm hl]
    rw [this, mul_zero, add_zero]
  · have hne : ¬ (k = i ∧ l = j) := by rintro ⟨rfl, rfl⟩; exact hA hkl
    simp [hD', hF.2.2.2 k l hkl, hsupp k l hkl, hne]
  · have h0 : F i j = 0 := le_antisymm (le_of_not_gt hFij) (hF.1 i j)
    simp only [hD', and_self, ite_true, h0, zero_add]
    positivity

/-! ### Hovedsatsene -/

/-- **Kriteriet er uttømmende og sunt.** For en åpen lenke og en tillatt kobling `F`: lenken
er død hvis og bare hvis restnettet til `F` ikke har noen vei fra `j` tilbake til `i`. -/
theorem dead_iff_not_reach (r : ι → ℝ) (c : κ → ℝ) (A F : ι → κ → ℝ)
    (hF : F ∈ Feasible r c A) (i : ι) (j : κ) (hA : A i j ≠ 0) :
    (∀ Q ∈ Feasible r c A, Q i j = 0) ↔ ¬ Reach A F (Sum.inr j) (Sum.inl i) := by
  constructor
  · intro hdead hreach
    obtain ⟨Q, hQ, hpos⟩ := exists_pos_of_reach r c A F hF i j hA hreach
    rw [hdead Q hQ] at hpos
    exact lt_irrefl 0 hpos
  · exact dead_of_not_reach r c A F hF i j

/-- **Motorens kriterium er riktig.** Gitt en tillatt kobling `F` (flyten fra maks-flyt når den
metter andelene) merker `finnDodeLenker` en lenke nøyaktig når den er død: merket ⇒ null i
alle tillatte koblinger, og umerket åpen ⇒ positiv i en tillatt kobling. -/
theorem engineDead_iff_dead (r : ι → ℝ) (c : κ → ℝ) (A F : ι → κ → ℝ)
    (hF : F ∈ Feasible r c A) (i : ι) (j : κ) :
    EngineDead A F i j ↔ DeadLink r c A i j := by
  constructor
  · rintro ⟨hA, _, hscc⟩
    refine ⟨hA, (dead_iff_not_reach r c A F hF i j hA).2 fun hback => hscc
      ⟨Relation.ReflTransGen.single hA, hback⟩⟩
  · rintro ⟨hA, hdead⟩
    have hback := (dead_iff_not_reach r c A F hF i j hA).1 hdead
    refine ⟨hA, fun hpos => ?_, fun hscc => hback hscc.2⟩
    exact hback (Relation.ReflTransGen.single hpos)

/-- Umerkede åpne lenker bærer volum i en tillatt kobling. -/
theorem exists_pos_of_not_engineDead (r : ι → ℝ) (c : κ → ℝ) (A F : ι → κ → ℝ)
    (hF : F ∈ Feasible r c A) (i : ι) (j : κ) (hA : A i j ≠ 0)
    (h : ¬ EngineDead A F i j) : ∃ Q ∈ Feasible r c A, 0 < Q i j := by
  by_contra hno
  push Not at hno
  exact h ((engineDead_iff_dead r c A F hF i j).2
    ⟨hA, fun Q hQ => le_antisymm (hno Q hQ) (hQ.1 i j)⟩)

/-- **A8 er uttømmende.** Finnes en tillatt kobling, er en åpen lenke død hvis og bare hvis
det finnes en mettet delmengde `(R, C)` med `i ∉ R` og `j ∈ C`. -/
theorem dead_iff_exists_tight (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (hne : (Feasible r c A).Nonempty) (i : ι) (j : κ) (hA : A i j ≠ 0) :
    DeadLink r c A i j ↔
      ∃ R : Finset ι, ∃ C : Finset κ, (∀ k ∈ R, ∀ l, l ∉ C → A k l = 0) ∧
        ∑ k ∈ R, r k = ∑ l ∈ C, c l ∧ i ∉ R ∧ j ∈ C := by
  classical
  obtain ⟨F, hF⟩ := hne
  constructor
  · rintro ⟨_, hdead⟩
    have hback := (dead_iff_not_reach r c A F hF i j hA).1 hdead
    exact ⟨reachR A F j, reachC A F j, reach_justification_closed A F j,
      reach_justification_tight r c A F hF j, fun hi => hback (mem_reachR.1 hi),
      mem_reachC.2 Relation.ReflTransGen.refl⟩
  · rintro ⟨R, C, hcl, ht, hi, hj⟩
    exact ⟨hA, fun Q hQ => dead_link_of_tight r c A R C hcl ht Q hQ i hi j hj⟩

/-! ### Etter fjerning av døde lenker -/

/-- Tilgangsmatrisen med døde lenker satt til null: en lenke beholdes når en tillatt kobling
bærer positivt volum på den. -/
noncomputable def removeDead (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ) : ι → κ → ℝ := by
  classical exact fun i j => if ∃ Q ∈ Feasible r c A, 0 < Q i j then A i j else 0

/-- Fjerning av døde lenker endrer ikke mengden av tillatte koblinger. -/
theorem feasible_removeDead (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ) :
    Feasible r c (removeDead r c A) = Feasible r c A := by
  classical
  ext Q
  constructor
  · rintro ⟨h0, hr, hc, hs⟩
    refine ⟨h0, hr, hc, fun i j hA => hs i j ?_⟩
    simp [removeDead, hA]
  · rintro hQ
    refine ⟨hQ.1, hQ.2.1, hQ.2.2.1, fun i j hB => ?_⟩
    simp only [removeDead] at hB
    split_ifs at hB with hlive
    · exact hQ.2.2.2 i j hB
    · push Not at hlive
      exact le_antisymm (hlive Q hQ) (hQ.1 i j)

/-- Er `A` binær, er også den reduserte matrisen det. -/
theorem removeDead_binary (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (hA : ∀ i j, A i j = 0 ∨ A i j = 1) (i : ι) (j : κ) :
    removeDead r c A i j = 0 ∨ removeDead r c A i j = 1 := by
  classical
  simp only [removeDead]
  split_ifs
  · exact hA i j
  · exact Or.inl rfl

/-- **Forutsetningen i A6 holder etter fjerning.** Finnes en tillatt kobling, finnes en tillatt
kobling som er positiv på alle åpne lenker i den reduserte matrisen: gjennomsnittet av `F` og
ett vitne per levende lenke. -/
theorem exists_full_support_removeDead (r : ι → ℝ) (c : κ → ℝ) (A : ι → κ → ℝ)
    (hne : (Feasible r c A).Nonempty) :
    ∃ P ∈ Feasible r c (removeDead r c A), ∀ i j, removeDead r c A i j ≠ 0 → 0 < P i j := by
  classical
  obtain ⟨F, hF⟩ := hne
  let g : ι × κ → ι → κ → ℝ := fun p =>
    if h : ∃ Q ∈ Feasible r c A, 0 < Q p.1 p.2 then h.choose else F
  have hg : ∀ p, g p ∈ Feasible r c A := by
    intro p
    simp only [g]
    split_ifs with h
    · exact h.choose_spec.1
    · exact hF
  set N : ℝ := (Fintype.card (ι × κ) : ℝ) + 1 with hN
  have hNpos : 0 < N := by positivity
  let P : ι → κ → ℝ := fun i j => (F i j + ∑ p, g p i j) / N
  have hcard : ∀ x : ℝ, x + ∑ _p : ι × κ, x = x * N := by
    intro x; simp [hN, Finset.sum_const, Finset.card_univ]; ring
  rw [feasible_removeDead]
  refine ⟨P, ⟨fun i j => ?_, fun i => ?_, fun j => ?_, fun i j hA => ?_⟩, fun i j hB => ?_⟩
  · exact div_nonneg (add_nonneg (hF.1 i j)
      (Finset.sum_nonneg fun p _ => (hg p).1 i j)) hNpos.le
  · simp only [P]
    rw [← Finset.sum_div, Finset.sum_add_distrib, Finset.sum_comm, hF.2.1 i]
    simp_rw [fun p => (hg p).2.1 i]
    rw [hcard, mul_div_assoc, div_self hNpos.ne', mul_one]
  · simp only [P]
    rw [← Finset.sum_div, Finset.sum_add_distrib]
    rw [show ∑ i, ∑ p, g p i j = ∑ p, ∑ i, g p i j from Finset.sum_comm, hF.2.2.1 j]
    simp_rw [fun p => (hg p).2.2.1 j]
    rw [hcard, mul_div_assoc, div_self hNpos.ne', mul_one]
  · simp only [P, hF.2.2.2 i j hA, fun p => (hg p).2.2.2 i j hA, Finset.sum_const_zero,
      add_zero, zero_div]
  · simp only [removeDead] at hB
    split_ifs at hB with hlive
    · have hgij : 0 < g (i, j) i j := by
        have hgdef : g (i, j) = hlive.choose := by simp [g, hlive]
        rw [hgdef]
        exact hlive.choose_spec.2
      have hle : g (i, j) i j ≤ ∑ p, g p i j :=
        Finset.single_le_sum (f := fun p => g p i j) (fun p _ => (hg p).1 i j)
          (Finset.mem_univ (i, j))
      exact div_pos (by linarith [hF.1 i j]) hNpos
    · exact absurd rfl hB

end Kindex
