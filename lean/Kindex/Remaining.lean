import Mathlib
import Kindex.CournotClosed
import Kindex.Multistage

/-!
# K-index: kompenserende kostnad for m parter, velferdstapet i B1 og realisert K

Del 1, tillegg B.1 (Cournot, konstant elastisitet), fusjon av en mengde parter R
med |R| ≥ 1 (sats B1 har to):

* `postCostR`               — kostnadene etter fusjonen: partene i R \ {a} er borte,
                              den fusjonerte aktøren a har kostnad c_m
* `compensating_general`    — P₀ = 1 er en likevekt etter fusjonen hvis og bare hvis
                              c_m = 1 − (Σ_R s)/ε
* `compensating_cost_eq`    — 1 − (Σ_R s)/ε = Σ_R c_i − (|R| − 1)·P₀
* `compensating_cost_pos`   — c_m > 0 ⇔ Σ_R s < ε
* `compensating_delta`      — Δc* = min_R c_i − c_m = (Σ_R s − max_R s)/ε
* `compensating_delta_two`  — for to parter er dette s_min/ε (sats B1)

Del 2, tillegg B.1, tapet i konsumentoverskudd:

* `cs_isoelastic`           — CS(P) = ∫_P^∞ x^(−ε) dx = P^(1−ε)/(ε − 1) for ε > 1
* `b1_welfare_cs`           — CS(1) − CS(P₁) = (P₁^(1−ε) − 1)/(1 − ε) for ε > 1
* `b1_welfare_integral`     — ∫_1^{P₁} x^(−ε) dx = (P₁^(1−ε) − 1)/(1 − ε) for ε ≠ 1
* `b1_welfare_integral_one` — ∫_1^{P₁} x^(−1) dx = ln P₁
* `b1_welfare_bounds`       — (P₁ − 1)·P₁^(−ε) ≤ ΔW/M ≤ P₁ − 1 for P₁ ≥ 1, ε ≥ 0
* `b1_welfare`              — med P₁ fra sats B1

Del 3, del 7.4, realisert K:

* `cond_entropy_le_coarse`  — betinging senker entropi: H(X | Y) ≤ H(X | f(Y))
* `pairMarginal`, `kReal`   — koblingen mellom ledd t og t + 1 under en veifordeling,
                              og K_real = Σ_t H(i_t | i_(t+1)) + H(i_T)
* `path_entropy_le_kReal`   — entropien i enhver veifordeling er høyst K_real
-/

open Finset Real

namespace Kindex

namespace CournotClosed

/-! ## Del 1: kompenserende kostnad for m parter -/

section Compensating

variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- Kostnadene etter at partene `R` slås sammen i `a ∈ R`: aktørene i R \ {a} er
borte, den fusjonerte aktøren `a` har kostnad `cm`, rivalene beholder sine. -/
def postCostR (c : ι → ℝ) (R : Finset ι) (a : ι) (cm : ℝ) : {i // i ∉ R.erase a} → ℝ :=
  fun i => if (i : ι) = a then cm else c i

/-- Summen over aktørene etter fusjonen er den fusjonerte pluss rivalene. -/
lemma sum_post (R : Finset ι) {a : ι} (ha : a ∈ R) (g : ι → ℝ) :
    ∑ i : {i // i ∉ R.erase a}, g i = g a + ∑ i ∈ univ \ R, g i := by
  rw [← Finset.sum_subtype (univ \ R.erase a) (by simp) g]
  have hset : univ \ R.erase a = insert a (univ \ R) := by
    ext x
    simp only [mem_sdiff, mem_univ, true_and, mem_erase, mem_insert]
    by_cases hx : x = a
    · subst hx; simp
    · simp [hx]
  rw [hset, Finset.sum_insert (by simp [ha])]

/-- **Kompenserende kostnad for m parter.** Med kalibreringen c_i = 1 − s_i/ε
(P₀ = 1) og en fusjon der partene `R` (med `a ∈ R`) blir én aktør med kostnad c_m,
er P₀ = 1 en likevekt etter fusjonen hvis og bare hvis c_m = 1 − (Σ_R s)/ε.
Da produserer den fusjonerte Σ_R s, og rivalene står stille. -/
theorem compensating_general {ε : ℝ} {s : ι → ℝ} (hε : 0 < ε) (hs : ∀ i, 0 < s i)
    (hsum : ∑ i, s i = 1) {R : Finset ι} {a : ι} (ha : a ∈ R) {cm : ℝ} :
    (∃ s', IsEq ε (postCostR (fun i => 1 - s i / ε) R a cm) 1 s') ↔
      cm = 1 - (∑ i ∈ R, s i) / ε := by
  set c : ι → ℝ := fun i => 1 - s i / ε with hc
  have hc1 : ∀ j, c j < 1 := fun j => by
    simp only [hc]; linarith [div_pos (hs j) hε]
  have haR : a ∉ R.erase a := by simp
  set a' : {i // i ∉ R.erase a} := ⟨a, haR⟩
  have hRpos : 0 < ∑ i ∈ R, s i :=
    lt_of_lt_of_le (hs a) (Finset.single_le_sum (fun i _ => (hs i).le) ha)
  -- Σ_{i ∉ R} s_i = 1 − Σ_R s
  have hrest : ∑ i ∈ univ \ R, s i = 1 - ∑ i ∈ R, s i := by
    rw [← hsum, ← Finset.sum_sdiff (Finset.subset_univ R)]; ring
  have hpost : ∑ i : {i // i ∉ R.erase a}, s i = s a + (1 - ∑ i ∈ R, s i) := by
    rw [sum_post R ha s, hrest]
  constructor
  · rintro ⟨s', h⟩
    have hriv : ∀ i, i ≠ a' → s' i = s i := by
      intro i hi
      have hia : (i : ι) ≠ a := fun e => hi (Subtype.ext e)
      rw [share_eq hε h i]
      have hci : postCostR c R a cm i < 1 := by simp only [postCostR, hia, ↓reduceIte]; exact hc1 i
      rw [ite_eq_left_iff.mpr (fun h => absurd hci h)]
      simp only [postCostR, hia, ↓reduceIte, div_one, hc]
      field_simp
      ring
    have hsplit := sum_split a' s' (fun i => s i) hriv
    rw [h.sum_one, hpost] at hsplit
    have hsa : s' a' = ∑ i ∈ R, s i := by simp only [a'] at hsplit ⊢; linarith
    have hfoc := h.foc a' (by rw [hsa]; exact hRpos)
    simp only [postCostR, a', ↓reduceIte] at hfoc
    rw [← hfoc, show s' ⟨a, haR⟩ = s' a' from rfl, hsa]
    ring
  · intro hcmeq
    refine ⟨fun i => if (i : ι) = a then ∑ j ∈ R, s j else s i, ⟨one_pos, ?_, ?_, ?_, ?_⟩⟩
    · intro i; split_ifs
      · exact hRpos.le
      · exact (hs i).le
    · rw [sum_split a' _ (fun i => s i) (fun i hi => by
        have hia : (i : ι) ≠ a := fun e => hi (Subtype.ext e)
        simp [hia]), hpost]
      simp [a']
      ring
    · intro i _
      simp only [postCostR]
      split_ifs with hia
      · rw [hcmeq]; ring
      · ring
    · intro i hi
      split_ifs at hi with hia
      · linarith
      · linarith [hs i]

omit [Fintype ι] [DecidableEq ι] in
/-- Den kompenserende kostnaden er Σ_R c_i − (|R| − 1)·P₀ (P₀ = 1): den fusjonerte
må ha samme samlede margin som partene hadde, P − c_m = Σ_R (P − c_i). -/
theorem compensating_cost_eq {ε : ℝ} (s : ι → ℝ) (R : Finset ι) :
    1 - (∑ i ∈ R, s i) / ε = ∑ i ∈ R, (1 - s i / ε) - ((#R : ℝ) - 1) := by
  rw [Finset.sum_sub_distrib, ← Finset.sum_div]
  simp

omit [Fintype ι] [DecidableEq ι] in
/-- Den kompenserende kostnaden er positiv hvis og bare hvis Σ_R s < ε. -/
theorem compensating_cost_pos {ε : ℝ} (hε : 0 < ε) (s : ι → ℝ) (R : Finset ι) :
    0 < 1 - (∑ i ∈ R, s i) / ε ↔ ∑ i ∈ R, s i < ε := by
  rw [sub_pos, div_lt_one hε]

omit [Fintype ι] [DecidableEq ι] in
/-- **Kompenserende kostnadsreduksjon for m parter.** Fra det billigste anlegget,
min_R c_i = 1 − max_R s/ε, til c_m = 1 − (Σ_R s)/ε er reduksjonen
(Σ_R s − max_R s)/ε. Det er formelen i motoren (`simulerCournot`). -/
theorem compensating_delta {ε : ℝ} (hε : 0 < ε) (s : ι → ℝ) {R : Finset ι}
    (hR : R.Nonempty) :
    R.inf' hR (fun i => 1 - s i / ε) - (1 - (∑ i ∈ R, s i) / ε)
      = ((∑ i ∈ R, s i) - R.sup' hR s) / ε := by
  have hinf : R.inf' hR (fun i => 1 - s i / ε) = 1 - R.sup' hR s / ε := by
    apply le_antisymm
    · obtain ⟨i, hi, hmax⟩ := Finset.exists_mem_eq_sup' hR s
      rw [hmax]
      exact Finset.inf'_le _ hi
    · apply Finset.le_inf'
      intro j hj
      have := Finset.le_sup' s hj
      have : s j / ε ≤ R.sup' hR s / ε := div_le_div_of_nonneg_right this hε.le
      linarith
  rw [hinf]
  ring

omit [Fintype ι] [DecidableEq ι] in
/-- For to parter er (Σ_R s − max_R s)/ε = s_min/ε, som i sats B1 (`b1_delta_c`). -/
theorem compensating_delta_two {ε : ℝ} (sa sb : ℝ) :
    (sa + sb - max sa sb) / ε = min sa sb / ε := by
  rw [← min_add_max sa sb]; ring

end Compensating

/-! ## Del 2: tapet i konsumentoverskudd i B1 -/

section Welfare

/-- **Konsumentoverskuddet ved konstant elastisitet.** Med etterspørsel x^(−ε)
(Q₀ = 1 ved P₀ = 1) og ε > 1 er CS(P) = ∫_P^∞ x^(−ε) dx = P^(1−ε)/(ε − 1). -/
theorem cs_isoelastic {ε P : ℝ} (hε : 1 < ε) (hP : 0 < P) :
    ∫ x in Set.Ioi P, x ^ (-ε) = P ^ (1 - ε) / (ε - 1) := by
  rw [integral_Ioi_rpow_of_lt (by linarith) hP]
  have h1 : -ε + 1 = 1 - ε := by ring
  rw [h1]
  have h2 : (1 - ε) = -(ε - 1) := by ring
  rw [div_eq_div_iff (by rw [h2]; exact neg_ne_zero.mpr (by linarith)) (by linarith)]
  rw [h2]; ring

/-- **Tapet i konsumentoverskudd, B1.** For ε > 1 er CS(1) − CS(P₁) =
(P₁^(1−ε) − 1)/(1 − ε): formelen for ΔW/M i tillegg B.1. -/
theorem b1_welfare_cs {ε P₁ : ℝ} (hε : 1 < ε) (hP : 0 < P₁) :
    (∫ x in Set.Ioi (1 : ℝ), x ^ (-ε)) - ∫ x in Set.Ioi P₁, x ^ (-ε)
      = (P₁ ^ (1 - ε) - 1) / (1 - ε) := by
  rw [cs_isoelastic hε one_pos, cs_isoelastic hε hP, Real.one_rpow]
  have hne : ε - 1 ≠ 0 := by linarith
  have hne' : 1 - ε ≠ 0 := by intro h; apply hne; linarith
  field_simp
  ring

/-- **Tapet som integral, ε ≠ 1.** ΔW/M = ∫_1^{P₁} x^(−ε) dx = (P₁^(1−ε) − 1)/(1 − ε).
Dette gjelder også for ε < 1, der CS selv er uendelig, men tapet er endelig. -/
theorem b1_welfare_integral {ε P₁ : ℝ} (hε : ε ≠ 1) (hP : 0 < P₁) :
    ∫ x in (1 : ℝ)..P₁, x ^ (-ε) = (P₁ ^ (1 - ε) - 1) / (1 - ε) := by
  have h0 : (0 : ℝ) ∉ Set.uIcc 1 P₁ := by
    intro h
    rcases Set.mem_uIcc.mp h with h | h <;> linarith [h.1]
  rw [integral_rpow (Or.inr ⟨fun h => hε (by linarith), h0⟩), Real.one_rpow]
  have : -ε + 1 = 1 - ε := by ring
  rw [this]

/-- **Tapet som integral, ε = 1.** ΔW/M = ∫_1^{P₁} x^(−1) dx = ln P₁. -/
theorem b1_welfare_integral_one {P₁ : ℝ} (hP : 0 < P₁) :
    ∫ x in (1 : ℝ)..P₁, x ^ (-1 : ℝ) = log P₁ := by
  simp_rw [Real.rpow_neg_one]
  rw [integral_inv_of_pos one_pos hP, div_one]

/-- **Grenser for tapet.** For P₁ ≥ 1 og ε ≥ 0 ligger ΔW/M mellom (P₁ − 1)·P₁^(−ε)
og P₁ − 1: tapet er prisøkningen ganget med et kvantum mellom Q₁ og Q₀ = 1. -/
theorem b1_welfare_bounds {ε P₁ : ℝ} (hε : 0 ≤ ε) (hP : 1 ≤ P₁) :
    (P₁ - 1) * P₁ ^ (-ε) ≤ ∫ x in (1 : ℝ)..P₁, x ^ (-ε) ∧
      ∫ x in (1 : ℝ)..P₁, x ^ (-ε) ≤ P₁ - 1 := by
  have h0 : (0 : ℝ) ∉ Set.uIcc 1 P₁ := by
    intro h
    rcases Set.mem_uIcc.mp h with h | h <;> linarith [h.1]
  have hint : IntervalIntegrable (fun x : ℝ => x ^ (-ε)) MeasureTheory.volume 1 P₁ :=
    intervalIntegral.intervalIntegrable_rpow (Or.inr h0)
  constructor
  · have := intervalIntegral.integral_mono_on hP intervalIntegrable_const hint
      (fun x hx => by
        have hx0 : 0 < x := by linarith [hx.1]
        exact Real.rpow_le_rpow_of_nonpos hx0 hx.2 (by linarith))
    simpa [mul_comm] using this
  · have := intervalIntegral.integral_mono_on hP hint intervalIntegrable_const
      (fun x hx => by
        have hx1 : 1 ≤ x := hx.1
        exact Real.rpow_le_one_of_one_le_of_nonpos hx1 (by linarith))
    simpa using this

/-- **Sats B1, tapet.** Med P₁ = 1 + s_min/(ε(n − 1) − 1) fra `b1_price` og ε ≠ 1 er
ΔW/M = ((1 + s_min/(ε(n − 1) − 1))^(1−ε) − 1)/(1 − ε). -/
theorem b1_welfare {ε smin n : ℝ} (hε : ε ≠ 1) (hP : 0 < 1 + smin / (ε * (n - 1) - 1)) :
    ∫ x in (1 : ℝ)..(1 + smin / (ε * (n - 1) - 1)), x ^ (-ε)
      = ((1 + smin / (ε * (n - 1) - 1)) ^ (1 - ε) - 1) / (1 - ε) :=
  b1_welfare_integral hε hP

end Welfare

end CournotClosed

/-! ## Del 3: realisert K er en øvre grense for veientropien (del 7.4) -/

section RealisedK

/-- Hjelpesats: en sum over Ω omskrevet som en sum over fibrene til f. -/
lemma sum_fiber {Ω β : Type*} [Fintype Ω] [Fintype β] [DecidableEq β] (f : Ω → β)
    (g : Ω → ℝ) (h : β → ℝ) :
    ∑ ω, g ω * h (f ω) = ∑ b, (∑ ω, if f ω = b then g ω else 0) * h b := by
  simp only [Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun ω _ => ?_)
  rw [Finset.sum_eq_single (f ω)]
  · simp
  · intro b _ hb
    simp [Ne.symm hb]
  · simp

/-- **Betinging senker entropi.** La P være en ikke-negativ fordeling over (i, ω),
q(ω) = Σ_i P(i, ω), og la f slå sammen utfallene ω. Med P₂(i, b) = Σ_{f(ω)=b} P(i, ω)
og q₂(b) = Σ_i P₂(i, b) er H(i | ω) ≤ H(i | f(ω)):

H(P) − H(q) ≤ H(P₂) − H(q₂). -/
theorem cond_entropy_le_coarse {κ Ω β : Type*} [Fintype κ] [Fintype Ω] [Fintype β]
    [DecidableEq β] (P : κ → Ω → ℝ) (hP : ∀ i ω, 0 ≤ P i ω) (f : Ω → β) :
    (-∑ i, ∑ ω, P i ω * log (P i ω)) - (-∑ ω, (∑ i, P i ω) * log (∑ i, P i ω))
      ≤ (-∑ i, ∑ b, (∑ ω, if f ω = b then P i ω else 0)
            * log (∑ ω, if f ω = b then P i ω else 0))
        - (-∑ b, (∑ i, ∑ ω, if f ω = b then P i ω else 0)
            * log (∑ i, ∑ ω, if f ω = b then P i ω else 0)) := by
  set q : Ω → ℝ := fun ω => ∑ i, P i ω with hq
  set P₂ : κ → β → ℝ := fun i b => ∑ ω, if f ω = b then P i ω else 0 with hP₂
  set q₂ : β → ℝ := fun b => ∑ i, P₂ i b with hq₂
  change (-∑ i, ∑ ω, P i ω * log (P i ω)) - (-∑ ω, q ω * log (q ω))
      ≤ (-∑ i, ∑ b, P₂ i b * log (P₂ i b)) - (-∑ b, q₂ b * log (q₂ b))
  have hqnn : ∀ ω, 0 ≤ q ω := fun ω => Finset.sum_nonneg (fun i _ => hP i ω)
  have hP₂nn : ∀ i b, 0 ≤ P₂ i b := fun i b =>
    Finset.sum_nonneg (fun ω _ => by split_ifs <;> simp [hP i ω])
  have hq₂nn : ∀ b, 0 ≤ q₂ b := fun b => Finset.sum_nonneg (fun i _ => hP₂nn i b)
  have hP_le_q : ∀ i ω, P i ω ≤ q ω := fun i ω =>
    Finset.single_le_sum (f := fun i => P i ω) (fun i _ => hP i ω) (Finset.mem_univ i)
  have hP_le_P₂ : ∀ i ω, P i ω ≤ P₂ i (f ω) := fun i ω => by
    have := Finset.single_le_sum (f := fun ω' => if f ω' = f ω then P i ω' else 0)
      (fun ω' _ => by split_ifs <;> simp [hP i ω']) (Finset.mem_univ ω)
    simpa using this
  have hq_le_q₂ : ∀ ω, q ω ≤ q₂ (f ω) := fun ω =>
    Finset.sum_le_sum (fun i _ => (by
      have := Finset.single_le_sum (f := fun ω' => if f ω' = f ω then P i ω' else 0)
        (fun ω' _ => by split_ifs <;> simp [hP i ω']) (Finset.mem_univ ω)
      simpa using this))
  -- leddvis: P (ln P − ln q − ln P₂ + ln q₂) ≥ P − q P₂/q₂
  have hterm : ∀ i ω, P i ω - q ω * P₂ i (f ω) / q₂ (f ω)
      ≤ P i ω * log (P i ω) - P i ω * log (q ω) - P i ω * log (P₂ i (f ω))
        + P i ω * log (q₂ (f ω)) := by
    intro i ω
    rcases (hP i ω).eq_or_lt with h0 | hpos
    · rw [← h0]
      have : 0 ≤ q ω * P₂ i (f ω) / q₂ (f ω) :=
        div_nonneg (mul_nonneg (hqnn ω) (hP₂nn i _)) (hq₂nn _)
      simp only [zero_mul, sub_zero, add_zero, zero_sub]
      linarith
    · have hqp : 0 < q ω := lt_of_lt_of_le hpos (hP_le_q i ω)
      have hP₂p : 0 < P₂ i (f ω) := lt_of_lt_of_le hpos (hP_le_P₂ i ω)
      have hq₂p : 0 < q₂ (f ω) := lt_of_lt_of_le hqp (hq_le_q₂ ω)
      set x := P i ω * q₂ (f ω) / (q ω * P₂ i (f ω)) with hx
      have hxpos : 0 < x := by positivity
      have hlog := Real.one_sub_inv_le_log_of_pos hxpos
      have hlogx : log x = log (P i ω) - log (q ω) - log (P₂ i (f ω)) + log (q₂ (f ω)) := by
        rw [hx, log_div (by positivity) (by positivity), log_mul hpos.ne' hq₂p.ne',
          log_mul hqp.ne' hP₂p.ne']
        ring
      have hinv : P i ω * x⁻¹ = q ω * P₂ i (f ω) / q₂ (f ω) := by
        rw [hx]; field_simp
      have := mul_le_mul_of_nonneg_left hlog hpos.le
      rw [hlogx, mul_sub, mul_one, hinv] at this
      linarith
  have hsum := Finset.sum_le_sum (fun i (_ : i ∈ univ) =>
    Finset.sum_le_sum (fun ω (_ : ω ∈ univ) => hterm i ω))
  -- de fire summene
  have e1 : ∑ i, ∑ ω, P i ω * log (q ω) = ∑ ω, q ω * log (q ω) := by
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl (fun ω _ => by rw [hq, Finset.sum_mul])
  have e2 : ∑ i, ∑ ω, P i ω * log (P₂ i (f ω)) = ∑ i, ∑ b, P₂ i b * log (P₂ i b) :=
    Finset.sum_congr rfl (fun i _ => sum_fiber f (P i) (fun b => log (P₂ i b)))
  have e3 : ∑ i, ∑ ω, P i ω * log (q₂ (f ω)) = ∑ b, q₂ b * log (q₂ b) := by
    rw [Finset.sum_comm]
    have : ∀ ω, ∑ i, P i ω * log (q₂ (f ω)) = q ω * log (q₂ (f ω)) := fun ω => by
      rw [hq, Finset.sum_mul]
    simp_rw [this]
    rw [sum_fiber f q (fun b => log (q₂ b))]
    refine Finset.sum_congr rfl (fun b _ => ?_)
    congr 1
    rw [hq₂]
    simp only [hP₂, hq]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl (fun ω _ => ?_)
    split_ifs <;> simp
  have e4 : ∑ i, ∑ ω, P i ω = ∑ ω, q ω := by rw [Finset.sum_comm]
  have e5 : ∑ i, ∑ ω, q ω * P₂ i (f ω) / q₂ (f ω) = ∑ ω, q ω := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl (fun ω _ => ?_)
    have : ∑ i, q ω * P₂ i (f ω) / q₂ (f ω) = q ω * q₂ (f ω) / q₂ (f ω) := by
      rw [← Finset.sum_div, ← Finset.mul_sum]
    rw [this]
    rcases (hq₂nn (f ω)).eq_or_lt with h0 | hpos
    · have : q ω = 0 := le_antisymm (h0 ▸ hq_le_q₂ ω) (hqnn ω)
      rw [this]; simp
    · field_simp
  simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib] at hsum
  rw [e1, e2, e3, e4, e5] at hsum
  linarith

variable {α : Type*} [Fintype α] [DecidableEq α]

/-- Koblingen mellom ledd t (rader) og ledd t + 1 (kolonner) under en fordeling `p`
over veier med n + 1 ledd. -/
noncomputable def pairMarginal {n : ℕ} (p : (Fin (n + 1) → α) → ℝ) (t : Fin n)
    (a b : α) : ℝ :=
  ∑ ω, if ω t.castSucc = a ∧ ω t.succ = b then p ω else 0

/-- **Realisert K** (del 7.4): K_real = Σ_t H(i_t | i_(t+1)) + H(i_T), der hvert
ledd regnes fra koblingen mellom naboledd og det siste fra andelene på siste ledd.
Det er entropien til Markov-kjeden som koblingene definerer. -/
noncomputable def kReal {n : ℕ} (p : (Fin (n + 1) → α) → ℝ) : ℝ :=
  ∑ t : Fin n, condEntropy (pairMarginal p t)
    + -∑ a, pathMarginal p (Fin.last n) a * log (pathMarginal p (Fin.last n) a)

lemma pairMarginal_zero {n : ℕ} (p : (Fin (n + 1 + 1) → α) → ℝ) (a b : α) :
    pairMarginal p 0 a b = ∑ ω', if ω' 0 = b then p (Fin.cons a ω') else 0 := by
  unfold pairMarginal
  rw [sum_fin_cons]
  rw [Finset.sum_eq_single a]
  · refine Finset.sum_congr rfl (fun ω' _ => ?_)
    simp only [Fin.castSucc_zero, Fin.cons_zero, Fin.succ_zero_eq_one, true_and]
    rfl
  · intro j _ hj
    refine Finset.sum_eq_zero (fun ω' _ => ?_)
    simp [Fin.castSucc_zero, hj]
  · simp

lemma pairMarginal_succ {n : ℕ} (p : (Fin (n + 1 + 1) → α) → ℝ) (t : Fin n) (a b : α) :
    pairMarginal p t.succ a b = pairMarginal (fun ω' => ∑ i, p (Fin.cons i ω')) t a b := by
  unfold pairMarginal
  rw [sum_fin_cons, Finset.sum_comm]
  refine Finset.sum_congr rfl (fun ω' _ => ?_)
  have h1 : ∀ i : α, (Fin.cons i ω' : Fin (n + 1 + 1) → α) t.succ.castSucc = ω' t.castSucc := by
    intro i; rw [← Fin.succ_castSucc, Fin.cons_succ]
  simp only [h1, Fin.cons_succ]
  split_ifs <;> simp

/-- **Del 7.4: den faktiske veientropien er høyst K_real.** For enhver fordeling
`p` over veier med n + 1 ledd (Markov eller ikke) er
H(i_0, …, i_n) ≤ Σ_t H(i_t | i_(t+1)) + H(i_n) = K_real, fordi
H(i_t | i_(t+1), …, i_n) ≤ H(i_t | i_(t+1)) (betinging senker entropi). -/
theorem path_entropy_le_kReal : ∀ (n : ℕ) (p : (Fin (n + 1) → α) → ℝ),
    (∀ ω, 0 ≤ p ω) → ∑ ω, p ω = 1 → -∑ ω, p ω * log (p ω) ≤ kReal p
  | 0, p, hp, hsum => by
    have h := path_entropy_le_sum_marginals 0 p hp hsum
    rw [Fin.sum_univ_one] at h
    unfold kReal
    simpa using h
  | n + 1, p, hp, hsum => by
    set P : α → (Fin (n + 1) → α) → ℝ := fun i ω' => p (Fin.cons i ω') with hPdef
    set q : (Fin (n + 1) → α) → ℝ := fun ω' => ∑ i, p (Fin.cons i ω') with hqdef
    have hPnn : ∀ i ω', 0 ≤ P i ω' := fun i ω' => hp _
    have hq : ∀ ω', 0 ≤ q ω' := fun ω' => Finset.sum_nonneg (fun i _ => hp _)
    have hqsum : ∑ ω', q ω' = 1 := by
      rw [← hsum, sum_fin_cons, Finset.sum_comm]
    have ih := path_entropy_le_kReal n q hq hqsum
    have hcond := cond_entropy_le_coarse P hPnn (fun ω' => ω' 0)
    have hlhs : ∑ ω, p ω * log (p ω) = ∑ i, ∑ ω', P i ω' * log (P i ω') := by
      rw [sum_fin_cons]
    -- P₂ er koblingen mellom ledd 0 og 1
    have hP₂ : ∀ i b, (∑ ω', if ω' 0 = b then P i ω' else 0) = pairMarginal p 0 i b :=
      fun i b => (pairMarginal_zero p i b).symm
    simp_rw [hP₂] at hcond
    have hcol : ∀ ω', ∑ i, P i ω' = q ω' := fun ω' => rfl
    simp_rw [hcol] at hcond
    have hc0 : condEntropy (pairMarginal p 0)
        = (-∑ i, ∑ b, pairMarginal p 0 i b * log (pairMarginal p 0 i b))
          - (-∑ b, (∑ i, pairMarginal p 0 i b) * log (∑ i, pairMarginal p 0 i b)) := rfl
    unfold kReal at ih ⊢
    rw [Fin.sum_univ_succ, hc0]
    have hs : ∀ t : Fin n, pairMarginal p t.succ = pairMarginal q t := fun t => by
      funext a b; exact pairMarginal_succ p t a b
    simp_rw [hs]
    have hlast : ∀ a, pathMarginal p (Fin.last (n + 1)) a = pathMarginal q (Fin.last n) a :=
      fun a => by rw [← Fin.succ_last, pathMarginal_succ]
    simp_rw [hlast]
    rw [hlhs]
    linarith

end RealisedK

end Kindex
