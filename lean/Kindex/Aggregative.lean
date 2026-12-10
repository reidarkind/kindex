import Mathlib
import Kindex.Equilibrium

/-!
# K-index: det aggregative spillet i del 7.5 (multiprodukt-logit og CES)

`Equilibrium.lean` tar monotonien fra steg 2 som forutsetning. Denne filen beviser
den, og formaliserer resten av del 7.5.

Modell: aktør f eier produktene J_f (`own : ι → φ`). Produkt j har kvalitet v_j,
pris p_j og marginalkostnad c_j; 𝒜(p) = 1 + Σ_j e^{α(v_j − p_j)}, S_j = e^{α(v_j−p_j)}/𝒜,
og typen er T_f = Σ_(j∈J_f) e^{α(v_j − c_j)}.

* Steg 1: `hasDerivAt_profit` (førsteordensbetingelsen), `step1_common_markup`
  (felles markup μ_f = 1/(α(1 − S_f)))
* Steg 2: `step2_foc`, `step2_foc_unique` (T e^{−m} = 𝒜(1 − 1/m) har én løsning m > 1),
  `attr_strictMonoOn` (x_f stiger), `share_strictAntiOn` (x_f/𝒜 faller),
  `markup_strictAntiOn`, `price_eq_aggregate` (prislikevekt ⇒ aggregativ form)
* Steg 3: `equilibrium_existsUnique`, `price_equilibrium_existsUnique`
* Steg 4 (sats 17): `closure_price_response_strict`, `closure_price_response_logit`,
  `closure_price_response_logit_strict`, `closure_CS_logit`, `closure_price_level`
* Steg 5 (sats 18): `partial_closure_CS_logit`, `hasDerivAt_attr_A`, `hasDerivAt_attr_T`,
  `partial_closure_marginal_log`, `partial_closure_marginal`, `Phi_lt_one`
* Uten forutsetninger: `equilibrium_unique_logit`, `closure_price_response_logit`,
  `partial_closure_lowers_aggregate_logit`
* CES: `cesShare_strictAntiOn`, `cesAttr_strictMonoOn`, `ces_equilibrium_existsUnique`,
  `closure_price_response_ces`
-/

open Finset Real Filter Topology

namespace Kindex
namespace Aggregative

/-! ## Steg 2: andelen som funksjon av T/𝒜 -/

/-- ρ(s) = s · e^{1/(1−s)}. Med m = 1/(1 − s) er ρ(s) = s e^m, og
førsteordensbetingelsen T e^{−m} = 𝒜 (1 − 1/m) sier nettopp ρ(s) = T/𝒜. -/
noncomputable def rho (s : ℝ) : ℝ := s * exp (1 / (1 - s))

lemma rho_zero : rho 0 = 0 := by simp [rho]

lemma rho_pos {s : ℝ} (hs : 0 < s) : 0 < rho s := mul_pos hs (exp_pos _)

lemma rho_strictMonoOn : StrictMonoOn rho (Set.Ico 0 1) := by
  intro a ha b hb hab
  simp only [Set.mem_Ico] at ha hb
  have h1 : 1 / (1 - a) < 1 / (1 - b) :=
    one_div_lt_one_div_of_lt (by linarith) (by linarith)
  have h2 : exp (1 / (1 - a)) < exp (1 / (1 - b)) := exp_lt_exp.mpr h1
  unfold rho
  calc a * exp (1 / (1 - a)) ≤ a * exp (1 / (1 - b)) :=
        mul_le_mul_of_nonneg_left h2.le ha.1
    _ < b * exp (1 / (1 - b)) := mul_lt_mul_of_pos_right hab (exp_pos _)

lemma rho_continuousOn : ContinuousOn rho (Set.Iio 1) := by
  intro s hs
  have hs' : (1 : ℝ) - s ≠ 0 := by simp only [Set.mem_Iio] at hs; linarith
  apply ContinuousAt.continuousWithinAt
  unfold rho
  fun_prop (disch := exact hs')

/-- ρ når alle positive verdier på (0, 1). -/
lemma rho_surj {r : ℝ} (hr : 0 < r) : ∃ s ∈ Set.Ioo (0 : ℝ) 1, rho s = r := by
  set s₁ : ℝ := 1 - 1 / (2 * r + 2) with hs₁
  have hpos : 0 < 2 * r + 2 := by linarith
  have hs₁lt : s₁ < 1 := by
    have : 0 < 1 / (2 * r + 2) := by positivity
    linarith
  have hs₁half : 1 / 2 ≤ s₁ := by
    have : 1 / (2 * r + 2) ≤ 1 / 2 := one_div_le_one_div_of_le (by norm_num) (by linarith)
    linarith
  have hfrac : 1 / (1 - s₁) = 2 * r + 2 := by
    rw [hs₁]; field_simp; ring
  have hval : r < rho s₁ := by
    unfold rho
    rw [hfrac]
    have he : 2 * r + 2 + 1 ≤ exp (2 * r + 2) := add_one_le_exp _
    nlinarith
  have hcont : ContinuousOn rho (Set.Icc 0 s₁) :=
    rho_continuousOn.mono (fun x hx => by
      simp only [Set.mem_Icc] at hx; exact lt_of_le_of_lt hx.2 hs₁lt)
  obtain ⟨s, hs, hrs⟩ := intermediate_value_Icc (by linarith) hcont
    (show r ∈ Set.Icc (rho 0) (rho s₁) from ⟨by rw [rho_zero]; exact hr.le, hval.le⟩)
  refine ⟨s, ⟨?_, lt_of_le_of_lt hs.2 hs₁lt⟩, hrs⟩
  rcases hs.1.lt_or_eq with h | h
  · exact h
  · rw [← h, rho_zero] at hrs; linarith

/-- Andelen σ(r): den entydige s ∈ (0, 1) med ρ(s) = r for r > 0, og 0 ellers. -/
noncomputable def shareOf (r : ℝ) : ℝ :=
  if h : 0 < r then Classical.choose (rho_surj h) else 0

lemma shareOf_spec {r : ℝ} (hr : 0 < r) :
    shareOf r ∈ Set.Ioo (0 : ℝ) 1 ∧ rho (shareOf r) = r := by
  unfold shareOf
  simp only [hr, ↓reduceDIte]
  exact Classical.choose_spec (rho_surj hr)

lemma shareOf_mem {r : ℝ} (hr : 0 < r) : shareOf r ∈ Set.Ioo (0 : ℝ) 1 := (shareOf_spec hr).1

lemma rho_shareOf {r : ℝ} (hr : 0 < r) : rho (shareOf r) = r := (shareOf_spec hr).2

lemma shareOf_of_nonpos {r : ℝ} (hr : r ≤ 0) : shareOf r = 0 := by
  unfold shareOf
  simp only [not_lt.mpr hr, ↓reduceDIte]

lemma shareOf_rho {s : ℝ} (hs : s ∈ Set.Ioo (0 : ℝ) 1) : shareOf (rho s) = s := by
  have hr := rho_pos hs.1
  have h1 := shareOf_spec hr
  exact rho_strictMonoOn.injOn ⟨h1.1.1.le, h1.1.2⟩ ⟨hs.1.le, hs.2⟩ h1.2

lemma shareOf_nonneg (r : ℝ) : 0 ≤ shareOf r := by
  by_cases hr : 0 < r
  · exact (shareOf_mem hr).1.le
  · rw [shareOf_of_nonpos (not_lt.mp hr)]

lemma shareOf_lt_one (r : ℝ) : shareOf r < 1 := by
  by_cases hr : 0 < r
  · exact (shareOf_mem hr).2
  · rw [shareOf_of_nonpos (not_lt.mp hr)]; norm_num

lemma shareOf_strictMonoOn : StrictMonoOn shareOf (Set.Ici 0) := by
  intro a ha b hb hab
  simp only [Set.mem_Ici] at ha hb
  have hb0 : 0 < b := lt_of_le_of_lt ha hab
  rcases ha.lt_or_eq with ha0 | ha0
  · by_contra hle
    push Not at hle
    have hsa := shareOf_mem ha0
    have hsb := shareOf_mem hb0
    have := rho_strictMonoOn.monotoneOn ⟨hsb.1.le, hsb.2⟩ ⟨hsa.1.le, hsa.2⟩ hle
    rw [rho_shareOf ha0, rho_shareOf hb0] at this
    linarith
  · rw [← ha0, shareOf_of_nonpos le_rfl]
    exact (shareOf_mem hb0).1

/-- Andelen er høyst r/e, fordi m = 1/(1 − s) ≥ 1. -/
lemma shareOf_le {r : ℝ} (hr : 0 ≤ r) : shareOf r ≤ r / exp 1 := by
  rcases hr.lt_or_eq with hr | hr
  · have hs := shareOf_mem hr
    have hrho := rho_shareOf hr
    unfold rho at hrho
    have h1 : 1 ≤ 1 / (1 - shareOf r) := by
      rw [le_div_iff₀ (by linarith [hs.2])]; linarith [hs.1]
    have h2 : exp 1 ≤ exp (1 / (1 - shareOf r)) := exp_le_exp.mpr h1
    rw [le_div_iff₀ (exp_pos 1)]
    calc shareOf r * exp 1 ≤ shareOf r * exp (1 / (1 - shareOf r)) :=
          mul_le_mul_of_nonneg_left h2 hs.1.le
      _ = r := hrho
  · rw [← hr, shareOf_of_nonpos le_rfl]; simp

lemma shareOf_continuousAt {r : ℝ} (hr : 0 < r) : ContinuousAt shareOf r := by
  apply continuousAt_of_monotoneOn_of_image_mem_nhds
    (shareOf_strictMonoOn.monotoneOn.mono Set.Ioi_subset_Ici_self) (Ioi_mem_nhds hr)
  have hsub : Set.Ioo (0 : ℝ) 1 ⊆ shareOf '' Set.Ioi 0 := by
    intro s hs
    exact ⟨rho s, rho_pos hs.1, shareOf_rho hs⟩
  exact Filter.mem_of_superset (Ioo_mem_nhds (shareOf_mem hr).1 (shareOf_mem hr).2) hsub


/-- ρ'(s) = e^{1/(1−s)} · (1 + s/(1 − s)²). -/
noncomputable def rho' (s : ℝ) : ℝ := exp (1 / (1 - s)) * (1 + s / (1 - s) ^ 2)

lemma hasDerivAt_rho {s : ℝ} (hs : s ≠ 1) : HasDerivAt rho (rho' s) s := by
  have h1 : (1 : ℝ) - s ≠ 0 := sub_ne_zero.mpr (Ne.symm hs)
  have hd : HasDerivAt (fun t => 1 / (1 - t)) (1 / (1 - s) ^ 2) s := by
    have := (hasDerivAt_const s (1 : ℝ)).div ((hasDerivAt_id s).const_sub 1) h1
    convert this using 1
    · ext t; simp
    · simp
  have := (hasDerivAt_id s).mul hd.exp
  unfold rho rho'
  convert this using 1
  · ext t; simp
  · simp only [id]; ring

lemma rho'_pos {s : ℝ} (hs : s ∈ Set.Ioo (0 : ℝ) 1) : 0 < rho' s := by
  unfold rho'
  have : 0 ≤ s / (1 - s) ^ 2 := div_nonneg hs.1.le (sq_nonneg _)
  positivity

/-- **Andelen er deriverbar** (omvendt funksjon av ρ): σ'(r) = 1/ρ'(σ(r)). -/
lemma hasDerivAt_shareOf {r : ℝ} (hr : 0 < r) :
    HasDerivAt shareOf (rho' (shareOf r))⁻¹ r := by
  have hs := shareOf_mem hr
  apply HasDerivAt.of_local_left_inverse (shareOf_continuousAt hr)
    (hasDerivAt_rho (ne_of_lt hs.2)) (rho'_pos hs).ne'
  filter_upwards [Ioi_mem_nhds hr] with y hy
  exact rho_shareOf hy

/-- D(s) = s / (s + (1 − s)²), elastisitetsfaktoren i sats 18. -/
noncomputable def Dfac (s : ℝ) : ℝ := s / (s + (1 - s) ^ 2)

/-- ρ(s)/ρ'(s) = s (1 − D(s)). -/
lemma rho_div_rho' {s : ℝ} (hs : s ∈ Set.Ioo (0 : ℝ) 1) :
    rho s / rho' s = s * (1 - Dfac s) := by
  have h1 : (1 : ℝ) - s ≠ 0 := by linarith [hs.2]
  have h2 : s + (1 - s) ^ 2 ≠ 0 := by nlinarith [hs.1, hs.2]
  unfold rho rho' Dfac
  have he := (exp_pos (1 / (1 - s))).ne'
  have h3 : 1 + s / (1 - s) ^ 2 = (s + (1 - s) ^ 2) / (1 - s) ^ 2 := by
    field_simp; ring
  have h4 : 1 - s / (s + (1 - s) ^ 2) = (1 - s) ^ 2 / (s + (1 - s) ^ 2) := by
    field_simp; ring
  rw [h3, h4]
  field_simp


/-! ## Steg 2: markup og attraktivitet for gitt 𝒜 -/

/-- m_f(𝒜) = 1/(1 − σ(T/𝒜)): løsningen av T e^{−m} = 𝒜 (1 − 1/m). -/
noncomputable def markup (T A : ℝ) : ℝ := 1 / (1 - shareOf (T / A))

/-- x_f(𝒜) = 𝒜 · σ(T/𝒜) = T e^{−m_f(𝒜)}: aktørens samlede attraktivitet. -/
noncomputable def attr (T A : ℝ) : ℝ := A * shareOf (T / A)

/-- **Steg 2, eksistens.** For T > 0 og 𝒜 > 0 løser m = m_f(𝒜) > 1
førsteordensbetingelsen T e^{−m} = 𝒜 (1 − 1/m). -/
theorem step2_foc {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    1 < markup T A ∧ T * exp (-markup T A) = A * (1 - 1 / markup T A) := by
  have hr : 0 < T / A := div_pos hT hA
  have hs := shareOf_mem hr
  have hrho := rho_shareOf hr
  unfold rho at hrho
  set s := shareOf (T / A) with hsdef
  have h1 : (0 : ℝ) < 1 - s := by linarith [hs.2]
  unfold markup
  rw [← hsdef]
  refine ⟨?_, ?_⟩
  · rw [lt_div_iff₀ h1]; linarith [hs.1]
  · have hTe : T = A * (s * exp (1 / (1 - s))) := by
      rw [hrho]; field_simp
    rw [one_div_one_div, hTe, mul_assoc, mul_assoc, ← exp_add]
    simp

/-- **Steg 2, entydighet.** Løsningen m > 1 er entydig: den er m_f(𝒜). -/
theorem step2_foc_unique {T A m : ℝ} (hT : 0 < T) (hA : 0 < A) (hm : 1 < m)
    (h : T * exp (-m) = A * (1 - 1 / m)) : m = markup T A := by
  obtain ⟨h1, h2⟩ := step2_foc hT hA
  exact foc_markup_unique T A m (markup T A) hT hA (by linarith) (by linarith) h h2

lemma markup_eq {T A : ℝ} : 1 / markup T A = 1 - shareOf (T / A) := by
  unfold markup; rw [one_div_one_div]

/-- x_f(𝒜) = T e^{−m_f(𝒜)}. -/
theorem attr_eq_type_mul {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    attr T A = T * exp (-markup T A) := by
  rw [(step2_foc hT hA).2, markup_eq]
  unfold attr; ring

/-- Andelen x_f(𝒜)/𝒜 = 1 − 1/m_f(𝒜) = σ(T/𝒜). -/
lemma attr_div {T A : ℝ} (hA : A ≠ 0) : attr T A / A = shareOf (T / A) := by
  unfold attr; field_simp

lemma attr_div_eq {T A : ℝ} (hA : A ≠ 0) : attr T A / A = 1 - 1 / markup T A := by
  rw [attr_div hA, markup_eq]; ring

lemma attr_nonneg {T A : ℝ} (hA : 0 ≤ A) : 0 ≤ attr T A :=
  mul_nonneg hA (shareOf_nonneg _)

lemma attr_pos {T A : ℝ} (hT : 0 < T) (hA : 0 < A) : 0 < attr T A :=
  mul_pos hA (shareOf_mem (div_pos hT hA)).1

lemma attr_zero {A : ℝ} : attr 0 A = 0 := by
  unfold attr; rw [zero_div, shareOf_of_nonpos le_rfl, mul_zero]

/-- **Steg 2: andelen s_f(𝒜) = x_f(𝒜)/𝒜 er strengt avtakende** i 𝒜 (for T > 0). -/
theorem share_strictAntiOn {T : ℝ} (hT : 0 < T) :
    StrictAntiOn (fun A => attr T A / A) (Set.Ioi 0) := by
  intro a ha b hb hab
  simp only [Set.mem_Ioi] at ha hb
  simp only [attr_div ha.ne', attr_div hb.ne']
  apply shareOf_strictMonoOn (div_pos hT hb).le (div_pos hT ha).le
  exact div_lt_div_of_pos_left hT ha hab

/-- Andelen er avtakende også når T = 0 (da er den null). -/
theorem share_antitoneOn {T : ℝ} (hT : 0 ≤ T) :
    AntitoneOn (fun A => attr T A / A) (Set.Ioi 0) := by
  rcases hT.lt_or_eq with hT | hT
  · exact (share_strictAntiOn hT).antitoneOn
  · intro a _ b _ _
    simp [← hT, attr_zero]

/-- **Steg 2: markupen m_f(𝒜) er strengt avtakende** i 𝒜. -/
theorem markup_strictAntiOn {T : ℝ} (hT : 0 < T) : StrictAntiOn (markup T) (Set.Ioi 0) := by
  intro a ha b hb hab
  have h := share_strictAntiOn hT ha hb hab
  simp only [attr_div_eq (ne_of_gt ha), attr_div_eq (ne_of_gt hb)] at h
  have hma := (step2_foc hT ha).1
  have hmb := (step2_foc hT hb).1
  have : 1 / markup T a < 1 / markup T b := by linarith
  exact (one_div_lt_one_div (by linarith) (by linarith)).mp this

/-- **Steg 2: attraktiviteten x_f(𝒜) = T e^{−m_f(𝒜)} er strengt stigende** i 𝒜. -/
theorem attr_strictMonoOn {T : ℝ} (hT : 0 < T) : StrictMonoOn (attr T) (Set.Ioi 0) := by
  intro a ha b hb hab
  rw [attr_eq_type_mul hT ha, attr_eq_type_mul hT hb]
  apply mul_lt_mul_of_pos_left _ hT
  exact exp_lt_exp.mpr (neg_lt_neg (markup_strictAntiOn hT ha hb hab))

theorem attr_monotoneOn {T : ℝ} (hT : 0 ≤ T) : MonotoneOn (attr T) (Set.Ioi 0) := by
  rcases hT.lt_or_eq with hT | hT
  · exact (attr_strictMonoOn hT).monotoneOn
  · intro a _ b _ _
    simp [← hT, attr_zero]

/-- Steg 3: s_f(𝒜) ≤ T/(e · 𝒜). -/
theorem share_le {T A : ℝ} (hT : 0 ≤ T) (hA : 0 < A) : attr T A / A ≤ T / (exp 1 * A) := by
  rw [attr_div hA.ne']
  calc shareOf (T / A) ≤ T / A / exp 1 := shareOf_le (div_nonneg hT hA.le)
    _ = T / (exp 1 * A) := by rw [div_div, mul_comm]

/-- Attraktiviteten stiger strengt i typen T (for gitt 𝒜 > 0). -/
lemma attr_lt_attr {T T' A : ℝ} (hA : 0 < A) (hT' : 0 ≤ T') (h : T' < T) :
    attr T' A < attr T A := by
  unfold attr
  apply mul_lt_mul_of_pos_left _ hA
  exact shareOf_strictMonoOn (div_nonneg hT' hA.le) (div_nonneg (hT'.trans h.le) hA.le)
    (div_lt_div_of_pos_right h hA)

lemma attr_le_attr {T T' A : ℝ} (hA : 0 < A) (hT' : 0 ≤ T') (h : T' ≤ T) :
    attr T' A ≤ attr T A := by
  rcases h.lt_or_eq with h | h
  · exact (attr_lt_attr hA hT' h).le
  · rw [h]

/-- A ↦ σ(T/A) er kontinuerlig for A > 0 og T ≥ 0. -/
lemma continuousAt_share {T A : ℝ} (hT : 0 ≤ T) (hA : 0 < A) :
    ContinuousAt (fun B => shareOf (T / B)) A := by
  rcases hT.lt_or_eq with hT | hT
  · exact (shareOf_continuousAt (div_pos hT hA)).comp
      (continuousAt_const.div continuousAt_id hA.ne')
  · simp only [← hT, zero_div, shareOf_of_nonpos le_rfl]
    exact continuousAt_const


/-! ## Steg 3: likevekten finnes og er entydig -/

section Equilibrium

variable {φ : Type*}

/-- 𝒜 er en likevekt for aktørene i `s` med typer `T`: 𝒜 = 1 + Σ_(f∈s) x_f(𝒜). -/
def IsEq (s : Finset φ) (T : φ → ℝ) (A : ℝ) : Prop := A = 1 + ∑ f ∈ s, attr (T f) A

/-- G(𝒜) = Σ_f s_f(𝒜) + 1/𝒜, likevekten skrevet i andeler. -/
noncomputable def Gfun (s : Finset φ) (T : φ → ℝ) (A : ℝ) : ℝ :=
  1 / A + ∑ f ∈ s, shareOf (T f / A)

lemma isEq_iff {s : Finset φ} {T : φ → ℝ} {A : ℝ} (hA : 0 < A) :
    IsEq s T A ↔ Gfun s T A = 1 := by
  have h : Gfun s T A = (1 + ∑ f ∈ s, attr (T f) A) / A := by
    unfold Gfun
    rw [add_div, Finset.sum_div]
    congr 1
    exact Finset.sum_congr rfl (fun f _ => (attr_div hA.ne').symm)
  rw [h, div_eq_one_iff_eq hA.ne', IsEq, eq_comm]

/-- G er strengt avtakende på (0, ∞). -/
lemma Gfun_strictAntiOn {s : Finset φ} {T : φ → ℝ} (hT : ∀ f, 0 ≤ T f) :
    StrictAntiOn (Gfun s T) (Set.Ioi 0) := by
  intro a ha b hb hab
  simp only [Set.mem_Ioi] at ha hb
  unfold Gfun
  have h1 : 1 / b < 1 / a := one_div_lt_one_div_of_lt ha hab
  have h2 : ∑ f ∈ s, shareOf (T f / b) ≤ ∑ f ∈ s, shareOf (T f / a) := by
    apply Finset.sum_le_sum
    intro f _
    have := share_antitoneOn (hT f) ha hb hab.le
    simpa only [attr_div ha.ne', attr_div hb.ne'] using this
  linarith

/-- **Steg 3, eksistens.** Med typer T_f ≥ 0 har 𝒜 = 1 + Σ_f x_f(𝒜) en løsning 𝒜 > 0. -/
theorem equilibrium_exists (s : Finset φ) (T : φ → ℝ) (hT : ∀ f, 0 ≤ T f) :
    ∃ A, 0 < A ∧ IsEq s T A := by
  set b : ℝ := 2 + ∑ f ∈ s, T f with hb
  have hsumT : 0 ≤ ∑ f ∈ s, T f := Finset.sum_nonneg (fun f _ => hT f)
  have hb1 : (1 : ℝ) / 2 ≤ b := by linarith
  have hbpos : 0 < b := by linarith
  have hcont : ContinuousOn (Gfun s T) (Set.Icc (1 / 2) b) := by
    intro A hA
    have hA0 : 0 < A := lt_of_lt_of_le (by norm_num) hA.1
    apply ContinuousAt.continuousWithinAt
    unfold Gfun
    apply ContinuousAt.add (continuousAt_const.div continuousAt_id hA0.ne')
    exact tendsto_finsetSum s (fun f _ => continuousAt_share (hT f) hA0)
  have hGa : 1 ≤ Gfun s T (1 / 2) := by
    unfold Gfun
    have := Finset.sum_nonneg (fun f (_ : f ∈ s) => shareOf_nonneg (T f / (1 / 2)))
    norm_num
    linarith
  have hGb : Gfun s T b ≤ 1 := by
    unfold Gfun
    have hle : ∑ f ∈ s, shareOf (T f / b) ≤ ∑ f ∈ s, T f / b := by
      apply Finset.sum_le_sum
      intro f _
      have h1 := shareOf_le (div_nonneg (hT f) hbpos.le)
      have h2 : T f / b / exp 1 ≤ T f / b :=
        div_le_self (div_nonneg (hT f) hbpos.le) (one_le_exp zero_le_one)
      linarith
    rw [← Finset.sum_div] at hle
    have : 1 / b + (∑ f ∈ s, T f) / b ≤ 1 := by
      rw [← add_div, div_le_one hbpos]; linarith
    linarith
  obtain ⟨A, hA, hGA⟩ := intermediate_value_Icc' hb1 hcont ⟨hGb, hGa⟩
  have hA0 : 0 < A := lt_of_lt_of_le (by norm_num) hA.1
  exact ⟨A, hA0, (isEq_iff hA0).mpr hGA⟩

/-- **Steg 3, entydighet.** Likevekten 𝒜 > 0 er entydig. -/
theorem isEq_unique {s : Finset φ} {T : φ → ℝ} (hT : ∀ f, 0 ≤ T f) {A B : ℝ}
    (hA : 0 < A) (hB : 0 < B) (hEA : IsEq s T A) (hEB : IsEq s T B) : A = B := by
  have hGA := (isEq_iff hA).mp hEA
  have hGB := (isEq_iff hB).mp hEB
  exact (Gfun_strictAntiOn hT).injOn hA hB (hGA.trans hGB.symm)

/-- **Sats B2 / steg 3: likevekten finnes og er entydig.** -/
theorem equilibrium_existsUnique (s : Finset φ) (T : φ → ℝ) (hT : ∀ f, 0 ≤ T f) :
    ∃! A, 0 < A ∧ IsEq s T A := by
  obtain ⟨A, hA, hE⟩ := equilibrium_exists s T hT
  exact ⟨A, ⟨hA, hE⟩, fun B hB => isEq_unique hT hB.1 hA hB.2 hE⟩

open Classical in
/-- Likevektsaggregatet 𝒜(s, T). -/
noncomputable def eqA (s : Finset φ) (T : φ → ℝ) : ℝ :=
  if h : ∃ A, 0 < A ∧ IsEq s T A then Classical.choose h else 1

lemma eqA_spec (s : Finset φ) {T : φ → ℝ} (hT : ∀ f, 0 ≤ T f) :
    0 < eqA s T ∧ IsEq s T (eqA s T) := by
  have h := equilibrium_exists s T hT
  unfold eqA
  simp only [h, ↓reduceDIte]
  exact Classical.choose_spec h

lemma eqA_pos (s : Finset φ) {T : φ → ℝ} (hT : ∀ f, 0 ≤ T f) : 0 < eqA s T :=
  (eqA_spec s hT).1

lemma eqA_eq {s : Finset φ} {T : φ → ℝ} (hT : ∀ f, 0 ≤ T f) {A : ℝ} (hA : 0 < A)
    (hE : IsEq s T A) : eqA s T = A :=
  isEq_unique hT (eqA_pos s hT) hA (eqA_spec s hT).2 hE

/-- Lavere typer gir et lavere (eller likt) likevektsaggregat. -/
lemma eqA_mono {s : Finset φ} {T T' : φ → ℝ} (hT' : ∀ f, 0 ≤ T' f) (hle : ∀ f, T' f ≤ T f) :
    eqA s T' ≤ eqA s T := by
  have hT : ∀ f, 0 ≤ T f := fun f => (hT' f).trans (hle f)
  set A := eqA s T
  set A' := eqA s T'
  have hA := eqA_pos s hT
  have hA' := eqA_pos s hT'
  have hG := (isEq_iff hA).mp (eqA_spec s hT).2
  have hG' := (isEq_iff hA').mp (eqA_spec s hT').2
  by_contra hlt
  push Not at hlt
  have h1 : Gfun s T A' < Gfun s T A := Gfun_strictAntiOn hT hA hA' hlt
  have h2 : Gfun s T' A' ≤ Gfun s T A' := by
    unfold Gfun
    have : ∑ f ∈ s, shareOf (T' f / A') ≤ ∑ f ∈ s, shareOf (T f / A') := by
      apply Finset.sum_le_sum
      intro f _
      exact shareOf_strictMonoOn.monotoneOn (div_nonneg (hT' f) hA'.le)
        (div_nonneg (hT f) hA'.le) (div_le_div_of_nonneg_right (hle f) hA'.le)
    linarith
  linarith

end Equilibrium


/-! ## Steg 4: sats 17 med streng ulikhet -/

section Closure

variable {φ : Type*} [Fintype φ] [DecidableEq φ]

/-- **Sats 17, streng ulikhet (abstrakt form).** Som `closure_price_response`, men
står minst én aktør igjen med strengt stigende x_f, og er q > 0, er
ln(𝒜₁/𝒜₀) < ln(1 − q). -/
theorem closure_price_response_strict (x : φ → ℝ → ℝ) (R : Finset φ)
    (A0 A1 : ℝ) (hA0 : 0 < A0) (hA1 : 0 < A1)
    (hnn : ∀ f A, 0 < A → 0 ≤ x f A)
    (hmono : ∀ f, MonotoneOn (x f) (Set.Ioi 0))
    (hshare : ∀ f, AntitoneOn (fun A => x f A / A) (Set.Ioi 0))
    (hq : 0 < ∑ f ∈ R, x f A0) (hrest : ∃ f ∈ Rᶜ, StrictMonoOn (x f) (Set.Ioi 0))
    (heq0 : A0 = 1 + ∑ f, x f A0)
    (heq1 : A1 = 1 + ∑ f ∈ Rᶜ, x f A1) :
    log (A1 / A0) < log (1 - (∑ f ∈ R, x f A0) / A0) := by
  obtain ⟨As, hAs⟩ : ∃ As, As = 1 + ∑ f ∈ Rᶜ, x f A0 := ⟨_, rfl⟩
  have hsplit : ∑ f ∈ R, x f A0 + ∑ f ∈ Rᶜ, x f A0 = ∑ f, x f A0 :=
    Finset.sum_add_sum_compl R (fun f => x f A0)
  have hCnn : 0 ≤ ∑ f ∈ Rᶜ, x f A0 := Finset.sum_nonneg (fun f _ => hnn f A0 hA0)
  have hAs_pos : 0 < As := by linarith
  have hAs_lt : As < A0 := by linarith
  have hq' : 1 - (∑ f ∈ R, x f A0) / A0 = As / A0 := by
    rw [eq_div_iff hA0.ne', sub_mul, div_mul_cancel₀ _ hA0.ne']
    linarith
  have hA1lt : A1 < As := by
    by_contra hle
    push Not at hle
    have hmS : As ∈ Set.Ioi (0 : ℝ) := hAs_pos
    have hm1 : A1 ∈ Set.Ioi (0 : ℝ) := hA1
    have hm0 : A0 ∈ Set.Ioi (0 : ℝ) := hA0
    have hs : ∀ f, x f A1 / A1 ≤ x f As / As := fun f => hshare f hmS hm1 hle
    have hm : ∀ f, x f As ≤ x f A0 := fun f => hmono f hmS hm0 hAs_lt.le
    have e1 := shares_sum_one x Rᶜ A1 hA1 heq1
    have e2 : 1 / As + ∑ f ∈ Rᶜ, x f As / As = (1 + ∑ f ∈ Rᶜ, x f As) / As := by
      rw [← Finset.sum_div, ← add_div]
    have i1 : 1 / A1 ≤ 1 / As := one_div_le_one_div_of_le hAs_pos hle
    have i2 : ∑ f ∈ Rᶜ, x f A1 / A1 ≤ ∑ f ∈ Rᶜ, x f As / As :=
      Finset.sum_le_sum (fun f _ => hs f)
    have i3 : ∑ f ∈ Rᶜ, x f As < ∑ f ∈ Rᶜ, x f A0 :=
      (by obtain ⟨g, hg, hgs⟩ := hrest
          exact Finset.sum_lt_sum (fun f _ => hm f) ⟨g, hg, hgs hmS hm0 hAs_lt⟩)
    have i4 : (1 + ∑ f ∈ Rᶜ, x f As) / As < 1 := by
      rw [div_lt_iff₀ hAs_pos]
      linarith
    linarith
  rw [hq']
  exact log_lt_log (div_pos hA1 hA0) (div_lt_div_of_pos_right hA1lt hA0)

omit [DecidableEq φ] in
/-- **Sats B2 (entydighet) uten forutsetningen om avtakende andeler.** I
multiprodukt-logit med typer T_f ≥ 0 er likevekten entydig; forutsetningen
`hshare` i `equilibrium_unique` er her bevist (steg 2, `share_antitoneOn`). -/
theorem equilibrium_unique_logit (T : φ → ℝ) (hT : ∀ f, 0 ≤ T f)
    (A B : ℝ) (hA : 0 < A) (hB : 0 < B)
    (heqA : A = 1 + ∑ f, attr (T f) A) (heqB : B = 1 + ∑ f, attr (T f) B) : A = B :=
  equilibrium_unique (fun f A => attr (T f) A) (fun f => share_antitoneOn (hT f))
    A B hA hB heqA heqB

/-- **Sats 17 uten forutsetningene om monotoni.** I multiprodukt-logit med typer
T_f ≥ 0: fjernes aktørene i `R`, og var q = Σ_(f∈R) x_f(𝒜₀)/𝒜₀ deres valgmasse,
er α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − q). Forutsetningene `hnn`, `hmono` og `hshare`
i `closure_price_response` er her bevist fra steg 2. -/
theorem closure_price_response_logit (T : φ → ℝ) (hT : ∀ f, 0 ≤ T f) (R : Finset φ)
    (A0 A1 : ℝ) (hA0 : 0 < A0) (hA1 : 0 < A1)
    (heq0 : A0 = 1 + ∑ f, attr (T f) A0)
    (heq1 : A1 = 1 + ∑ f ∈ Rᶜ, attr (T f) A1) :
    log (A1 / A0) ≤ log (1 - (∑ f ∈ R, attr (T f) A0) / A0) :=
  closure_price_response (fun f A => attr (T f) A) R A0 A1 hA0 hA1
    (fun _ _ hA => attr_nonneg hA.le) (fun f => attr_monotoneOn (hT f))
    (fun f => share_antitoneOn (hT f)) heq0 heq1

/-- **Sats 17, streng ulikhet, i multiprodukt-logit.** Med typer T_f ≥ 0: fjernes
minst én aktør med produkter (T_f > 0 for en f ∈ R) og står minst én aktør med
produkter igjen (T_g > 0 for en g ∉ R), er α·ΔCS = ln(𝒜₁/𝒜₀) < ln(1 − q). -/
theorem closure_price_response_logit_strict (T : φ → ℝ) (hT : ∀ f, 0 ≤ T f)
    (R : Finset φ) (hR : ∃ f ∈ R, 0 < T f) (hrest : ∃ g ∈ Rᶜ, 0 < T g)
    (A0 A1 : ℝ) (hA0 : 0 < A0) (hA1 : 0 < A1)
    (heq0 : A0 = 1 + ∑ f, attr (T f) A0)
    (heq1 : A1 = 1 + ∑ f ∈ Rᶜ, attr (T f) A1) :
    log (A1 / A0) < log (1 - (∑ f ∈ R, attr (T f) A0) / A0) := by
  obtain ⟨f, hfR, hf⟩ := hR
  obtain ⟨g, hgR, hg⟩ := hrest
  exact closure_price_response_strict (fun f A => attr (T f) A) R A0 A1 hA0 hA1
    (fun _ _ hA => attr_nonneg hA.le) (fun f => attr_monotoneOn (hT f))
    (fun f => share_antitoneOn (hT f))
    (Finset.sum_pos' (fun f _ => attr_nonneg hA0.le) ⟨f, hfR, attr_pos hf hA0⟩)
    ⟨g, hgR, attr_strictMonoOn hg⟩ heq0 heq1

/-- **Sats 17 i CS-form, med likevektene konstruert.** For α > 0 og typer T_f > 0
er 𝒜₀ = `eqA univ T` og 𝒜₁ = `eqA Rᶜ T` de entydige likevektene før og etter at
aktørene i `R` er fjernet, og ΔCS = (1/α) ln(𝒜₁/𝒜₀) ≤ (1/α) ln(1 − q), med
streng ulikhet når `R` og `Rᶜ` begge er ikke-tomme. -/
theorem closure_CS_logit (α : ℝ) (hα : 0 < α) (T : φ → ℝ) (hT : ∀ f, 0 < T f)
    (R : Finset φ) :
    let A0 := eqA Finset.univ T
    let A1 := eqA Rᶜ T
    let q := (∑ f ∈ R, attr (T f) A0) / A0
    (1 / α * log A1 - 1 / α * log A0 ≤ 1 / α * log (1 - q)) ∧
    (R.Nonempty → (Rᶜ).Nonempty → 1 / α * log A1 - 1 / α * log A0 < 1 / α * log (1 - q)) := by
  intro A0 A1 q
  have hT0 : ∀ f, 0 ≤ T f := fun f => (hT f).le
  have hA0 := eqA_pos Finset.univ hT0
  have hA1 := eqA_pos Rᶜ hT0
  have e0 := (eqA_spec Finset.univ hT0).2
  have e1 := (eqA_spec Rᶜ hT0).2
  have hlog : 1 / α * log A1 - 1 / α * log A0 = 1 / α * log (A1 / A0) := by
    rw [log_div hA1.ne' hA0.ne']; ring
  have hα' : 0 < 1 / α := by positivity
  rw [hlog]
  refine ⟨?_, fun hR hrest => ?_⟩
  · exact mul_le_mul_of_nonneg_left
      (closure_price_response_logit T hT0 R A0 A1 hA0 hA1 e0 e1) hα'.le
  · exact mul_lt_mul_of_pos_left
      (closure_price_response_logit_strict T hT0 R
        (by obtain ⟨f, hf⟩ := hR; exact ⟨f, hf, hT f⟩)
        (by obtain ⟨g, hg⟩ := hrest; exact ⟨g, hg, hT g⟩) A0 A1 hA0 hA1 e0 e1) hα'

omit [DecidableEq φ] in
/-- **Sats 18, første del, uten forutsetningen om avtakende andeler.** Senkes
typene (T' ≤ T, strengt for minst én aktør), faller likevektsaggregatet strengt.
Forutsetningen `hshare` i `partial_closure_lowers_aggregate` er her bevist. -/
theorem partial_closure_lowers_aggregate_logit (T T' : φ → ℝ) (hT' : ∀ f, 0 ≤ T' f)
    (hle : ∀ f, T' f ≤ T f) (hlt : ∃ f, T' f < T f) (A0 A1 : ℝ)
    (hA0 : 0 < A0) (hA1 : 0 < A1)
    (heq0 : A0 = 1 + ∑ f, attr (T f) A0) (heq1 : A1 = 1 + ∑ f, attr (T' f) A1) :
    A1 < A0 :=
  partial_closure_lowers_aggregate (fun f A => attr (T f) A) (fun f A => attr (T' f) A)
    A0 A1 hA0 hA1 (fun f => share_antitoneOn (hT' f))
    (fun f => attr_le_attr hA0 (hT' f) (hle f))
    (by obtain ⟨f, hf⟩ := hlt; exact ⟨f, attr_lt_attr hA0 (hT' f) hf⟩) heq0 heq1

/-- Typene etter at andelen τ av aktør f sitt sortiment er fjernet: T_f → (1 − τ) T_f. -/
noncomputable def cut (T : φ → ℝ) (f : φ) (τ : ℝ) : φ → ℝ :=
  Function.update T f ((1 - τ) * T f)

omit [Fintype φ] in
lemma cut_zero (T : φ → ℝ) (f : φ) : cut T f 0 = T := by
  unfold cut; simp

omit [Fintype φ] in
lemma cut_nonneg {T : φ → ℝ} (hT : ∀ g, 0 ≤ T g) (f : φ) {τ : ℝ} (hτ : τ ≤ 1) :
    ∀ g, 0 ≤ cut T f τ g := by
  intro g
  unfold cut
  rcases eq_or_ne g f with h | h
  · subst h; simp only [Function.update_self]
    exact mul_nonneg (by linarith) (hT g)
  · rw [Function.update_of_ne h]; exact hT g

omit [Fintype φ] in
lemma cut_le {T : φ → ℝ} (hT : ∀ g, 0 ≤ T g) (f : φ) {τ τ' : ℝ} (h : τ' ≤ τ) :
    ∀ g, cut T f τ g ≤ cut T f τ' g := by
  intro g
  unfold cut
  rcases eq_or_ne g f with hg | hg
  · subst hg; simp only [Function.update_self]
    exact mul_le_mul_of_nonneg_right (by linarith) (hT g)
  · rw [Function.update_of_ne hg, Function.update_of_ne hg]

/-- **Sats 18, første del.** Fjernes en andel τ ∈ (0, 1] av aktør f sitt sortiment
(T_f → (1 − τ) T_f, med T_f > 0), faller likevektsaggregatet strengt, og dermed
CS = (1/α) ln 𝒜 strengt. -/
theorem partial_closure_CS_logit (α : ℝ) (hα : 0 < α) (T : φ → ℝ) (hT : ∀ g, 0 ≤ T g)
    (f : φ) (hTf : 0 < T f) {τ : ℝ} (hτ0 : 0 < τ) (hτ1 : τ ≤ 1) :
    eqA Finset.univ (cut T f τ) < eqA Finset.univ T ∧
    1 / α * log (eqA Finset.univ (cut T f τ)) < 1 / α * log (eqA Finset.univ T) := by
  have hc := cut_nonneg hT f hτ1
  have hlt : eqA Finset.univ (cut T f τ) < eqA Finset.univ T := by
    apply partial_closure_lowers_aggregate_logit T (cut T f τ) hc
    · intro g; have := cut_le hT f hτ0.le g; rwa [cut_zero] at this
    · refine ⟨f, ?_⟩
      unfold cut; simp only [Function.update_self]
      nlinarith
    · exact eqA_pos _ hT
    · exact eqA_pos _ hc
    · exact (eqA_spec _ hT).2
    · exact (eqA_spec _ hc).2
  refine ⟨hlt, ?_⟩
  exact mul_lt_mul_of_pos_left (log_lt_log (eqA_pos _ hc) hlt) (by positivity)

end Closure


/-! ## Steg 5: marginalformelen i sats 18 -/

lemma hasDerivAt_const_div (c : ℝ) {x : ℝ} (hx : x ≠ 0) :
    HasDerivAt (fun B => c / B) (-c / x ^ 2) x := by
  have h := (hasDerivAt_inv hx).const_mul c
  have hf : (fun B : ℝ => c / B) = fun B => c * B⁻¹ := by
    ext B; rw [div_eq_mul_inv]
  rw [hf]
  refine h.congr_deriv ?_
  field_simp

/-- Den deriverte av σ(T/𝒜) med hensyn på 𝒜 er −s (1 − D(s))/𝒜, med s = σ(T/𝒜). -/
lemma hasDerivAt_share_A {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    HasDerivAt (fun B => shareOf (T / B))
      (-(shareOf (T / A) * (1 - Dfac (shareOf (T / A)))) / A) A := by
  have hr : 0 < T / A := div_pos hT hA
  have hs := shareOf_mem hr
  have hd : HasDerivAt (fun B => T / B) (-T / A ^ 2) A := hasDerivAt_const_div T hA.ne'
  refine ((hasDerivAt_shareOf hr).comp A hd).congr_deriv ?_
  rw [← rho_div_rho' hs, rho_shareOf hr]
  have := (rho'_pos hs).ne'
  field_simp

/-- **Steg 5: ∂x_f/∂𝒜 = S_f · D_f**, med S_f = x_f/𝒜. -/
theorem hasDerivAt_attr_A {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    HasDerivAt (fun B => attr T B) (attr T A / A * Dfac (attr T A / A)) A := by
  have h := (hasDerivAt_id A).mul (hasDerivAt_share_A hT hA)
  unfold attr
  refine h.congr_deriv ?_
  simp only [id]
  field_simp
  ring

/-- **Steg 5: ∂x_f/∂T_f = (x_f/T_f)(1 − D_f).** -/
theorem hasDerivAt_attr_T {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    HasDerivAt (fun T' => attr T' A) (attr T A / T * (1 - Dfac (attr T A / A))) T := by
  have hr : 0 < T / A := div_pos hT hA
  have hs := shareOf_mem hr
  have hd : HasDerivAt (fun T' => T' / A) (1 / A) T := by
    simpa using (hasDerivAt_id T).div_const A
  unfold attr
  refine (((hasDerivAt_shareOf hr).comp T hd).const_mul A).congr_deriv ?_
  have h1 := rho_div_rho' hs
  rw [rho_shareOf hr] at h1
  have := (rho'_pos hs).ne'
  have := hA.ne'
  have := hT.ne'
  rw [mul_div_cancel_left₀ _ hA.ne', show A * shareOf (T / A) / T * (1 - Dfac (shareOf (T / A)))
    = A / T * (shareOf (T / A) * (1 - Dfac (shareOf (T / A)))) by ring, ← h1]
  field_simp

section Marginal

variable {φ : Type*} [Fintype φ] [DecidableEq φ]

/-- R(𝒜) = 1 − 1/𝒜 − Σ_(g≠f) σ(T_g/𝒜): andelen aktør f må ha for at 𝒜 skal være
likevekt. -/
noncomputable def Rfun (T : φ → ℝ) (f : φ) (A : ℝ) : ℝ :=
  1 - 1 / A - ∑ g ∈ Finset.univ.erase f, shareOf (T g / A)

/-- Θ(𝒜) = 1 − 𝒜 ρ(R(𝒜))/T_f: den τ som gjør 𝒜 til likevekt. -/
noncomputable def Theta (T : φ → ℝ) (f : φ) (A : ℝ) : ℝ :=
  1 - A * rho (Rfun T f A) / T f

omit [DecidableEq φ] in
lemma Gfun_split (T : φ → ℝ) (f : φ) [DecidableEq φ] (A : ℝ) :
    Gfun Finset.univ T A = 1 / A + shareOf (T f / A)
      + ∑ g ∈ Finset.univ.erase f, shareOf (T g / A) := by
  unfold Gfun
  rw [← Finset.add_sum_erase _ _ (Finset.mem_univ f)]
  ring

lemma Gfun_cut_eq_one_iff (T : φ → ℝ) (f : φ) (τ A : ℝ) :
    Gfun Finset.univ (cut T f τ) A = 1 ↔ shareOf ((1 - τ) * T f / A) = Rfun T f A := by
  rw [Gfun_split (cut T f τ) f A]
  have hcf : cut T f τ f = (1 - τ) * T f := by unfold cut; simp
  have hcg : ∑ g ∈ Finset.univ.erase f, shareOf (cut T f τ g / A)
      = ∑ g ∈ Finset.univ.erase f, shareOf (T g / A) := by
    apply Finset.sum_congr rfl
    intro g hg
    unfold cut
    rw [Function.update_of_ne (Finset.ne_of_mem_erase hg)]
  rw [hcf, hcg]
  unfold Rfun
  constructor <;> intro h <;> linarith

/-- Θ er en venstreinvers: Θ(𝒜(τ)) = τ for τ < 1. -/
lemma Theta_eqA_cut {T : φ → ℝ} (hT : ∀ g, 0 < T g) (f : φ) {τ : ℝ} (hτ : τ < 1) :
    Theta T f (eqA Finset.univ (cut T f τ)) = τ := by
  have hc := cut_nonneg (fun g => (hT g).le) f hτ.le
  set A := eqA Finset.univ (cut T f τ)
  have hA : 0 < A := eqA_pos Finset.univ hc
  have hG := (isEq_iff hA).mp (eqA_spec Finset.univ hc).2
  have h := (Gfun_cut_eq_one_iff T f τ A).mp hG
  have hpos : 0 < (1 - τ) * T f / A := div_pos (mul_pos (by linarith) (hT f)) hA
  unfold Theta
  rw [← h, rho_shareOf hpos]
  have := (hT f).ne'
  have hA' : A ≠ 0 := hA.ne'
  field_simp
  ring

/-- Er R(𝒜) ∈ (0, 1), er 𝒜 likevekten ved τ = Θ(𝒜). -/
lemma eqA_cut_Theta {T : φ → ℝ} (hT : ∀ g, 0 < T g) (f : φ) {A : ℝ} (hA : 0 < A)
    (hR : Rfun T f A ∈ Set.Ioo (0 : ℝ) 1) :
    Theta T f A < 1 ∧ eqA Finset.univ (cut T f (Theta T f A)) = A := by
  have hρ := rho_pos hR.1
  have hTf := hT f
  have h1 : (1 - Theta T f A) * T f = A * rho (Rfun T f A) := by
    unfold Theta; field_simp; ring
  have hlt : Theta T f A < 1 := by
    have : 0 < (1 - Theta T f A) * T f := by rw [h1]; positivity
    have := (pos_iff_pos_of_mul_pos this).mpr hTf
    linarith
  refine ⟨hlt, ?_⟩
  have hc := cut_nonneg (fun g => (hT g).le) f hlt.le
  apply eqA_eq hc hA
  rw [isEq_iff hA, Gfun_cut_eq_one_iff, h1, mul_div_cancel_left₀ _ hA.ne', shareOf_rho hR]

/-- **Sats 18, marginalformelen (steg 5).** Med typer T_g > 0, likevekten
𝒜₀ = `eqA univ T`, andelene S_g = x_g(𝒜₀)/𝒜₀ av total etterspørsel,
D_g = S_g/(S_g + (1 − S_g)²) og Φ = Σ_g S_g D_g, har d ln 𝒜/dτ ved τ = 0 verdien
−S_f (1 − D_f)/(1 − Φ), når T_f → (1 − τ) T_f. -/
theorem partial_closure_marginal_log (T : φ → ℝ) (hT : ∀ g, 0 < T g) (f : φ) :
    let A0 := eqA Finset.univ T
    let S := fun g => attr (T g) A0 / A0
    let Φ := ∑ g, S g * Dfac (S g)
    HasDerivAt (fun τ => log (eqA Finset.univ (cut T f τ)))
      (-(S f * (1 - Dfac (S f))) / (1 - Φ)) 0 := by
  intro A0 S Φ
  have hT0 : ∀ g, 0 ≤ T g := fun g => (hT g).le
  have hA0 : 0 < A0 := eqA_pos Finset.univ hT0
  have hG0 : Gfun Finset.univ T A0 = 1 := (isEq_iff hA0).mp (eqA_spec Finset.univ hT0).2
  have hS : ∀ g, S g = shareOf (T g / A0) := fun g => attr_div hA0.ne'
  have hSmem : ∀ g, S g ∈ Set.Ioo (0 : ℝ) 1 := fun g => by
    rw [hS]; exact shareOf_mem (div_pos (hT g) hA0)
  -- E_g = S_g (1 − D_g) > 0
  set E : φ → ℝ := fun g => S g * (1 - Dfac (S g)) with hE
  have hDlt : ∀ g, Dfac (S g) < 1 := fun g => by
    have h := hSmem g
    unfold Dfac
    rw [div_lt_one (by nlinarith [h.1, h.2])]
    nlinarith [h.1, h.2]
  have hDnn : ∀ g, 0 ≤ Dfac (S g) := fun g => by
    have h := hSmem g
    unfold Dfac
    exact div_nonneg h.1.le (by nlinarith [h.1, h.2])
  have hEpos : ∀ g, 0 < E g := fun g => mul_pos (hSmem g).1 (by linarith [hDlt g])
  -- R(𝒜₀) = S_f
  have hR0 : Rfun T f A0 = S f := by
    rw [hS]
    have := (Gfun_cut_eq_one_iff T f 0 A0).mp (by rw [cut_zero]; exact hG0)
    rw [← this]; simp
  -- 1 − Φ = 1/𝒜₀ + Σ_g E_g
  have hsumS : 1 / A0 + ∑ g, S g = 1 := by
    have h := hG0; unfold Gfun at h; simp only [hS]; exact h
  have hΦ : 1 - Φ = 1 / A0 + ∑ g, E g := by
    have : ∑ g, E g = ∑ g, S g - Φ := by
      simp only [hE, Φ, ← Finset.sum_sub_distrib]
      exact Finset.sum_congr rfl (fun g _ => by ring)
    linarith
  have hΦpos : 0 < 1 - Φ := by
    rw [hΦ]
    have := Finset.sum_nonneg (fun g (_ : g ∈ Finset.univ) => (hEpos g).le)
    have : 0 < 1 / A0 := by positivity
    linarith
  -- Deriverte av R og Θ
  set R' : ℝ := 1 / A0 ^ 2 + (∑ g ∈ Finset.univ.erase f, E g) / A0 with hR'
  have hRd : HasDerivAt (Rfun T f) R' A0 := by
    have h1 : HasDerivAt (fun B : ℝ => 1 / B) (-1 / A0 ^ 2) A0 :=
      hasDerivAt_const_div 1 hA0.ne'
    have h2 := HasDerivAt.fun_sum (u := Finset.univ.erase f)
      (fun g _ => hasDerivAt_share_A (hT g) hA0)
    have h3 := ((hasDerivAt_const A0 (1 : ℝ)).sub h1).sub h2
    unfold Rfun
    refine h3.congr_deriv ?_
    rw [hR']
    simp only [← hS, hE]
    rw [Finset.sum_div]
    simp only [neg_div, Finset.sum_neg_distrib]
    ring
  set Θ' : ℝ := -(rho (Rfun T f A0) + A0 * (rho' (Rfun T f A0) * R')) / T f with hΘ'
  have hΘd : HasDerivAt (Theta T f) Θ' A0 := by
    have hρ := hasDerivAt_rho (ne_of_lt (by rw [hR0]; exact (hSmem f).2) : Rfun T f A0 ≠ 1)
    have h := (((hasDerivAt_id A0).mul (hρ.comp A0 hRd)).div_const (T f)).const_sub 1
    unfold Theta
    refine h.congr_deriv ?_
    rw [hΘ']
    simp only [id, Function.comp_def]
    ring
  -- Θ' = −(1 − Φ)/(𝒜₀ E_f)
  have hρS : rho (S f) = T f / A0 := by rw [hS]; exact rho_shareOf (div_pos (hT f) hA0)
  have hρ'S : rho' (S f) = T f / (A0 * E f) := by
    have h := rho_div_rho' (hSmem f)
    have hne := (rho'_pos (hSmem f)).ne'
    rw [hρS] at h
    have hEf := (hEpos f).ne'
    field_simp at h ⊢
    linarith
  have hsplitE : ∑ g, E g = E f + ∑ g ∈ Finset.univ.erase f, E g :=
    (Finset.add_sum_erase _ _ (Finset.mem_univ f)).symm
  have hΘval : Θ' = -(1 - Φ) / (A0 * E f) := by
    rw [hΘ', hR0, hρS, hρ'S, hΦ, hsplitE, hR']
    have := (hT f).ne'
    have := (hEpos f).ne'
    have := hA0.ne'
    field_simp
    ring
  have hΘne : Θ' ≠ 0 := by
    rw [hΘval]
    exact div_ne_zero (neg_ne_zero.mpr hΦpos.ne') (mul_pos hA0 (hEpos f)).ne'
  -- u(τ) = 𝒜(τ) er kontinuerlig i 0
  set u : ℝ → ℝ := fun τ => eqA Finset.univ (cut T f τ) with hu
  have hu0 : u 0 = A0 := by simp only [hu, cut_zero, A0]
  have hanti : AntitoneOn u (Set.Iio 1) := by
    intro a ha b hb hab
    exact eqA_mono (cut_nonneg hT0 f (le_of_lt hb)) (cut_le hT0 f hab)
  have hRcont : ContinuousAt (Rfun T f) A0 := hRd.continuousAt
  have hev : ∀ᶠ A in 𝓝 A0, 0 < A ∧ Rfun T f A ∈ Set.Ioo (0 : ℝ) 1 := by
    have h1 : ∀ᶠ A in 𝓝 A0, 0 < A := Ioi_mem_nhds hA0
    have h2 : ∀ᶠ A in 𝓝 A0, Rfun T f A ∈ Set.Ioo (0 : ℝ) 1 :=
      hRcont.preimage_mem_nhds (by rw [hR0]; exact Ioo_mem_nhds (hSmem f).1 (hSmem f).2)
    exact h1.and h2
  have hucont : ContinuousAt u 0 := by
    have himg : u '' Set.Iio 1 ∈ 𝓝 (u 0) := by
      rw [hu0]
      filter_upwards [hev] with A hA
      obtain ⟨hlt, heq⟩ := eqA_cut_Theta hT f hA.1 hA.2
      exact ⟨Theta T f A, hlt, heq⟩
    exact continuousAt_of_monotoneOn_of_image_mem_nhds (β := ℝᵒᵈ) (f := OrderDual.toDual ∘ u)
      hanti.dual_right (Iio_mem_nhds one_pos) himg
  -- Den deriverte av 𝒜(τ) i 0
  have hud : HasDerivAt u Θ'⁻¹ 0 := by
    apply HasDerivAt.of_local_left_inverse hucont (by rw [hu0]; exact hΘd) hΘne
    filter_upwards [Iio_mem_nhds (one_pos : (0 : ℝ) < 1)] with τ hτ
    exact Theta_eqA_cut hT f hτ
  have hlog := hud.log (by rw [hu0]; exact hA0.ne')
  convert hlog using 1
  rw [hu0, hΘval]
  have := (hEpos f).ne'
  have := hA0.ne'
  have := hΦpos.ne'
  field_simp
  rfl

/-- **Sats 18, marginalformelen i CS-form.** Med CS(τ) = (1/α) ln 𝒜(τ) er
α · dCS/dτ = −S_f (1 − D_f)/(1 − Φ) ved τ = 0. -/
theorem partial_closure_marginal (α : ℝ) (hα : 0 < α) (T : φ → ℝ) (hT : ∀ g, 0 < T g)
    (f : φ) :
    let A0 := eqA Finset.univ T
    let S := fun g => attr (T g) A0 / A0
    let Φ := ∑ g, S g * Dfac (S g)
    HasDerivAt (fun τ => α * (1 / α * log (eqA Finset.univ (cut T f τ))))
      (-(S f * (1 - Dfac (S f))) / (1 - Φ)) 0 := by
  intro A0 S Φ
  have h := partial_closure_marginal_log T hT f
  convert h using 1
  ext τ
  field_simp

omit [DecidableEq φ] in
/-- I modellen er Φ = Σ_g S_g D_g < 1. -/
theorem Phi_lt_one (T : φ → ℝ) (hT : ∀ g, 0 ≤ T g) :
    let A0 := eqA Finset.univ T
    let S := fun g => attr (T g) A0 / A0
    ∑ g, S g * Dfac (S g) < 1 := by
  intro A0 S
  have hA0 : 0 < A0 := eqA_pos Finset.univ hT
  have hG0 : Gfun Finset.univ T A0 = 1 := (isEq_iff hA0).mp (eqA_spec Finset.univ hT).2
  have hS : ∀ g, S g = shareOf (T g / A0) := fun g => attr_div hA0.ne'
  have hsumS : 1 / A0 + ∑ g, S g = 1 := by
    have h := hG0; unfold Gfun at h; simp only [hS]; exact h
  have hle : ∑ g, S g * Dfac (S g) ≤ ∑ g, S g := by
    apply Finset.sum_le_sum
    intro g _
    rw [hS]
    have h0 := shareOf_nonneg (T g / A0)
    have h1 := shareOf_lt_one (T g / A0)
    have hD : Dfac (shareOf (T g / A0)) ≤ 1 := by
      unfold Dfac
      rcases h0.lt_or_eq with h | h
      · rw [div_le_one (by nlinarith)]; nlinarith
      · rw [← h]; simp
    nlinarith
  have : 0 < 1 / A0 := by positivity
  linarith

end Marginal


/-! ## Steg 1: prismodellen og felles markup -/

section Prices

variable {ι φ : Type*} [Fintype ι] [DecidableEq ι] [DecidableEq φ]
variable (α : ℝ) (own : ι → φ) (v c : ι → ℝ)

/-- Aggregatet 𝒜(p) = 1 + Σ_j e^{α(v_j − p_j)} (utenforalternativet har δ = 0). -/
noncomputable def aggr (p : ι → ℝ) : ℝ := 1 + ∑ j, exp (α * (v j - p j))

/-- Produktandelen S_j = e^{α(v_j − p_j)}/𝒜(p). -/
noncomputable def sh (p : ι → ℝ) (j : ι) : ℝ := exp (α * (v j - p j)) / aggr α v p

/-- Aktør f sin andel S_f = Σ_(j∈J_f) S_j. -/
noncomputable def firmShare (p : ι → ℝ) (f : φ) : ℝ :=
  ∑ j ∈ Finset.univ.filter (fun k => own k = f), sh α v p j

/-- Aktør f sin profitt Σ_(j∈J_f) (p_j − c_j) S_j. -/
noncomputable def profit (p : ι → ℝ) (f : φ) : ℝ :=
  ∑ j ∈ Finset.univ.filter (fun k => own k = f), (p j - c j) * sh α v p j

/-- Leddet i førsteordensbetingelsen for p_j:
1 − α(p_j − c_j) + α Σ_(k∈J_f) (p_k − c_k) S_k. -/
noncomputable def focTerm (p : ι → ℝ) (j : ι) : ℝ :=
  1 - α * (p j - c j) +
    α * ∑ k ∈ Finset.univ.filter (fun k => own k = own j), (p k - c k) * sh α v p k

omit [DecidableEq ι] in
/-- Aggregatet er minst 1. -/
lemma one_le_aggr (p : ι → ℝ) : 1 ≤ aggr α v p := by
  unfold aggr
  have := Finset.sum_nonneg (fun j (_ : j ∈ Finset.univ) => (exp_pos (α * (v j - p j))).le)
  linarith

omit [DecidableEq ι] in
lemma aggr_pos (p : ι → ℝ) : 0 < aggr α v p := lt_of_lt_of_le one_pos (one_le_aggr α v p)

omit [DecidableEq ι] in
lemma sh_pos (p : ι → ℝ) (j : ι) : 0 < sh α v p j := div_pos (exp_pos _) (aggr_pos α v p)

omit [DecidableEq ι] in
lemma profit_eq (p : ι → ℝ) (f : φ) :
    profit α own v c p f = (∑ k ∈ Finset.univ.filter (fun k => own k = f),
      (p k - c k) * exp (α * (v k - p k))) / aggr α v p := by
  unfold profit sh
  rw [Finset.sum_div]
  exact Finset.sum_congr rfl (fun k _ => by rw [mul_div_assoc])

omit [DecidableEq φ] in
lemma aggr_update (p : ι → ℝ) (j : ι) (t : ℝ) :
    aggr α v (Function.update p j t) =
      (1 + ∑ k ∈ Finset.univ.erase j, exp (α * (v k - p k))) + exp (α * (v j - t)) := by
  unfold aggr
  rw [← Finset.add_sum_erase _ _ (Finset.mem_univ j)]
  simp only [Function.update_self]
  have : ∑ k ∈ Finset.univ.erase j, exp (α * (v k - Function.update p j t k))
      = ∑ k ∈ Finset.univ.erase j, exp (α * (v k - p k)) :=
    Finset.sum_congr rfl (fun k hk => by rw [Function.update_of_ne (Finset.ne_of_mem_erase hk)])
  rw [this]; ring

lemma num_update (p : ι → ℝ) (j : ι) (t : ℝ) :
    ∑ k ∈ Finset.univ.filter (fun k => own k = own j),
        (Function.update p j t k - c k) * exp (α * (v k - Function.update p j t k)) =
      (∑ k ∈ (Finset.univ.filter (fun k => own k = own j)).erase j,
        (p k - c k) * exp (α * (v k - p k))) + (t - c j) * exp (α * (v j - t)) := by
  have hj : j ∈ Finset.univ.filter (fun k => own k = own j) := by simp
  rw [← Finset.add_sum_erase _ _ hj]
  simp only [Function.update_self]
  have : ∑ k ∈ (Finset.univ.filter (fun k => own k = own j)).erase j,
        (Function.update p j t k - c k) * exp (α * (v k - Function.update p j t k))
      = ∑ k ∈ (Finset.univ.filter (fun k => own k = own j)).erase j,
        (p k - c k) * exp (α * (v k - p k)) :=
    Finset.sum_congr rfl (fun k hk => by rw [Function.update_of_ne (Finset.ne_of_mem_erase hk)])
  rw [this]; ring

/-- **Steg 1, førsteordensbetingelsen.** Den partielle deriverte av aktør f sin
profitt med hensyn på prisen p_j på et eget produkt (f = eier av j) er
S_j · (1 − α(p_j − c_j) + α Σ_(k∈J_f) (p_k − c_k) S_k). -/
theorem hasDerivAt_profit (p : ι → ℝ) (j : ι) :
    HasDerivAt (fun t => profit α own v c (Function.update p j t) (own j))
      (sh α v p j * focTerm α own v c p j) (p j) := by
  set J := Finset.univ.filter (fun k => own k = own j) with hJ
  set C := 1 + ∑ k ∈ Finset.univ.erase j, exp (α * (v k - p k)) with hC
  set N := ∑ k ∈ J.erase j, (p k - c k) * exp (α * (v k - p k)) with hN
  have hfun : (fun t => profit α own v c (Function.update p j t) (own j)) =
      fun t => (N + (t - c j) * exp (α * (v j - t))) / (C + exp (α * (v j - t))) := by
    funext t
    rw [profit_eq, aggr_update, num_update]
  have hCpos : 0 < C := by
    have := Finset.sum_nonneg
      (fun k (_ : k ∈ Finset.univ.erase j) => (exp_pos (α * (v k - p k))).le)
    linarith
  have he : HasDerivAt (fun t => exp (α * (v j - t)))
      (exp (α * (v j - p j)) * (α * (0 - 1))) (p j) :=
    (((hasDerivAt_const (p j) (v j)).sub (hasDerivAt_id (p j))).const_mul α).exp
  have hnum := (hasDerivAt_const (p j) N).add (((hasDerivAt_id (p j)).sub_const (c j)).mul he)
  have hden := (hasDerivAt_const (p j) C).add he
  have hq := hnum.div hden (ne_of_gt (add_pos hCpos (exp_pos _)))
  rw [hfun]
  refine hq.congr_deriv ?_
  -- uttrykk S_j og summen i focTerm ved N og C
  have hA : aggr α v p = C + exp (α * (v j - p j)) := by
    have := aggr_update α v p j (p j)
    rwa [Function.update_eq_self] at this
  have hsum : ∑ k ∈ J, (p k - c k) * sh α v p k
      = (N + (p j - c j) * exp (α * (v j - p j))) / (C + exp (α * (v j - p j))) := by
    have h1 := profit_eq α own v c p (own j)
    have h2 := num_update α own v c p j (p j)
    rw [Function.update_eq_self] at h2
    unfold profit at h1
    rw [← hJ] at h1 h2
    rw [h1, h2, hA]
  rw [show focTerm α own v c p j = 1 - α * (p j - c j) + α * ∑ k ∈ J, (p k - c k) * sh α v p k
    from rfl, hsum]
  unfold sh
  rw [hA]
  simp only [id, Pi.add_apply, Pi.mul_apply]
  have := (exp_pos (α * (v j - p j))).ne'
  have : C + exp (α * (v j - p j)) ≠ 0 := by positivity
  field_simp
  ring

omit [DecidableEq ι] in
/-- Førsteordensbetingelsen: den deriverte er null hvis og bare hvis leddet er null
(fordi S_j > 0). -/
theorem foc_iff (p : ι → ℝ) (j : ι) :
    sh α v p j * focTerm α own v c p j = 0 ↔ focTerm α own v c p j = 0 := by
  constructor
  · intro h
    rcases mul_eq_zero.mp h with h | h
    · exact absurd h (sh_pos α v p j).ne'
    · exact h
  · intro h; rw [h, mul_zero]

omit [DecidableEq ι] in
/-- **Steg 1, felles markup.** Holder førsteordensbetingelsen for alle aktør f sine
produkter, har de samme markup μ_f = p_j − c_j, og μ_f = 1/(α (1 − S_f)). -/
theorem step1_common_markup (hα : 0 < α) (p : ι → ℝ) (f : φ)
    (hfoc : ∀ j, own j = f → focTerm α own v c p j = 0) :
    ∀ j, own j = f → p j - c j = 1 / (α * (1 - firmShare α own v p f)) := by
  set J := Finset.univ.filter (fun k => own k = f) with hJ
  set M := ∑ k ∈ J, (p k - c k) * sh α v p k with hM
  have hμ : ∀ j, own j = f → α * (p j - c j) = 1 + α * M := by
    intro j hj
    have h := hfoc j hj
    unfold focTerm at h
    rw [hj, ← hJ, ← hM] at h
    linarith
  set μ := (1 + α * M) / α with hμdef
  have hμ' : ∀ j, own j = f → p j - c j = μ := by
    intro j hj
    rw [hμdef, eq_div_iff hα.ne', mul_comm]
    exact hμ j hj
  have hMS : M = μ * firmShare α own v p f := by
    rw [hM]
    unfold firmShare
    rw [← hJ, Finset.mul_sum]
    apply Finset.sum_congr rfl
    intro k hk
    rw [hμ' k (Finset.mem_filter.mp hk).2]
  have hkey : α * μ * (1 - firmShare α own v p f) = 1 := by
    have : α * μ = 1 + α * M := by rw [hμdef]; field_simp
    rw [hMS] at this
    linarith
  intro j hj
  rw [hμ' j hj]
  have hne : α * (1 - firmShare α own v p f) ≠ 0 := by
    intro h0
    have h2 : μ * (α * (1 - firmShare α own v p f)) = 1 := by linear_combination hkey
    rw [h0, mul_zero] at h2
    exact zero_ne_one h2
  rw [eq_div_iff hne]
  linarith

/-- Typen T_f = Σ_(j∈J_f) e^{α(v_j − c_j)}. -/
noncomputable def ftype (f : φ) : ℝ :=
  ∑ j ∈ Finset.univ.filter (fun k => own k = f), exp (α * (v j - c j))

omit [DecidableEq ι] in
lemma ftype_nonneg (f : φ) : 0 ≤ ftype α own v c f :=
  Finset.sum_nonneg (fun _ _ => (exp_pos _).le)

omit [DecidableEq ι] in
/-- **Steg 2, aggregativ form.** Er p en likevekt (førsteordensbetingelsen holder for
alle produkter), er 𝒜(p) en løsning av 𝒜 = 1 + Σ_f x_f(𝒜) med typene T_f, og hver
aktør har α μ_f = m_f(𝒜(p)). -/
theorem price_eq_aggregate [Fintype φ] (hα : 0 < α) (p : ι → ℝ)
    (hfoc : ∀ j, focTerm α own v c p j = 0) :
    IsEq Finset.univ (ftype α own v c) (aggr α v p) ∧
      (∀ j, α * (p j - c j) = markup (ftype α own v c (own j)) (aggr α v p)) ∧
      (∀ f, ∑ j ∈ Finset.univ.filter (fun k => own k = f), exp (α * (v j - p j))
        = attr (ftype α own v c f) (aggr α v p)) := by
  set A := aggr α v p with hAdef
  have hA : 0 < A := aggr_pos α v p
  -- x_f(p) = Σ_(j∈J_f) e^{α(v_j − p_j)}
  set x : φ → ℝ := fun f => ∑ j ∈ Finset.univ.filter (fun k => own k = f),
    exp (α * (v j - p j)) with hx
  have hxS : ∀ f, firmShare α own v p f = x f / A := by
    intro f; unfold firmShare sh; rw [hx]; simp only; rw [Finset.sum_div]
  have hAx : A = 1 + ∑ f, x f := by
    rw [hAdef]; unfold aggr; congr 1
    exact (Finset.sum_fiberwise Finset.univ own (fun j => exp (α * (v j - p j)))).symm
  have hxlt : ∀ f, x f < A := by
    intro f
    have h1 := Finset.single_le_sum (fun g (_ : g ∈ Finset.univ) =>
      Finset.sum_nonneg (fun j (_ : j ∈ Finset.univ.filter (fun k => own k = g)) =>
        (exp_pos (α * (v j - p j))).le)) (Finset.mem_univ f)
    rw [hAx]; simp only [hx] at h1 ⊢; linarith
  -- For aktører med produkter: m_f = α μ_f løser steg 2-ligningen
  have hfirm : ∀ f, (Finset.univ.filter (fun k => own k = f)).Nonempty →
      ∃ m, 1 < m ∧ (∀ j, own j = f → α * (p j - c j) = m) ∧
        x f = ftype α own v c f * exp (-m) ∧ m = markup (ftype α own v c f) A := by
    intro f hne
    have hcm := step1_common_markup α own v c hα p f (fun j' _ => hfoc j')
    set m := 1 / (1 - firmShare α own v p f) with hm
    have hm' : ∀ j, own j = f → α * (p j - c j) = m := by
      intro j hj
      rw [hcm j hj, hm]
      have : 1 - firmShare α own v p f ≠ 0 := by
        rw [hxS]; have := hxlt f
        intro h0; rw [sub_eq_zero, eq_div_iff hA.ne'] at h0; linarith
      field_simp
    have hxpos : 0 < x f := by
      obtain ⟨j, hj⟩ := hne
      exact Finset.sum_pos (fun k _ => exp_pos _) ⟨j, hj⟩
    have hS : firmShare α own v p f ∈ Set.Ioo (0 : ℝ) 1 := by
      rw [hxS]
      exact ⟨div_pos hxpos hA, (div_lt_one hA).mpr (hxlt f)⟩
    have hm1 : 1 < m := by
      rw [hm, lt_div_iff₀ (by linarith [hS.2])]; linarith [hS.1]
    have hxT : x f = ftype α own v c f * exp (-m) := by
      rw [hx]; unfold ftype; rw [Finset.sum_mul]
      apply Finset.sum_congr rfl
      intro j hj
      have := hm' j (Finset.mem_filter.mp hj).2
      rw [← exp_add]; congr 1; linarith
    have hTpos : 0 < ftype α own v c f := by
      obtain ⟨j, hj⟩ := hne
      exact Finset.sum_pos (fun k _ => exp_pos _) ⟨j, hj⟩
    have hfoc2 : ftype α own v c f * exp (-m) = A * (1 - 1 / m) := by
      rw [← hxT, hm, one_div_one_div, sub_sub_cancel, hxS]
      field_simp
    exact ⟨m, hm1, hm', hxT, step2_foc_unique hTpos hA hm1 hfoc2⟩
  have hxattr : ∀ f, x f = attr (ftype α own v c f) A := by
    intro f
    by_cases hne : (Finset.univ.filter (fun k => own k = f)).Nonempty
    · obtain ⟨m, hm1, _, hxT, hmk⟩ := hfirm f hne
      have hTpos : 0 < ftype α own v c f := by
        obtain ⟨j, hj⟩ := hne
        exact Finset.sum_pos (fun k _ => exp_pos _) ⟨j, hj⟩
      rw [attr_eq_type_mul hTpos hA, ← hmk, hxT]
    · rw [Finset.not_nonempty_iff_eq_empty] at hne
      have hT0 : ftype α own v c f = 0 := by unfold ftype; rw [hne, Finset.sum_empty]
      rw [hT0, attr_zero, hx]; simp only; rw [hne, Finset.sum_empty]
  refine ⟨?_, ?_, hxattr⟩
  · unfold IsEq
    calc A = 1 + ∑ f, x f := hAx
      _ = 1 + ∑ f, attr (ftype α own v c f) A := by simp only [hxattr]
  · intro j
    have hne : (Finset.univ.filter (fun k => own k = own j)).Nonempty := ⟨j, by simp⟩
    obtain ⟨m, _, hm', _, hmk⟩ := hfirm (own j) hne
    rw [hm' j rfl, hmk]


lemma attr_eq_type_mul' {T A : ℝ} (hT : 0 ≤ T) (hA : 0 < A) :
    attr T A = T * exp (-markup T A) := by
  rcases hT.lt_or_eq with hT | hT
  · exact attr_eq_type_mul hT hA
  · rw [← hT, attr_zero, zero_mul]

omit [DecidableEq ι] in
/-- Likevektsaggregatet i prismodellen er `eqA univ T` med typene T_f. -/
theorem price_eq_aggr_eq [Fintype φ] (hα : 0 < α) (p : ι → ℝ)
    (hfoc : ∀ j, focTerm α own v c p j = 0) :
    aggr α v p = eqA Finset.univ (ftype α own v c) :=
  (eqA_eq (ftype_nonneg α own v c) (aggr_pos α v p)
    (price_eq_aggregate α own v c hα p hfoc).1).symm

omit [DecidableEq ι] in
/-- **Steg 3 i prisform: likevekten finnes og er entydig.** I multiprodukt-logit
med α > 0 finnes nøyaktig én prisvektor der førsteordensbetingelsen holder for
alle produkter. Den har p_j = c_j + m_f(𝒜)/α med 𝒜 = `eqA univ T`. -/
theorem price_equilibrium_existsUnique [Finite φ] (hα : 0 < α) :
    ∃! p : ι → ℝ, ∀ j, focTerm α own v c p j = 0 := by
  have := Fintype.ofFinite φ
  set T := ftype α own v c with hTdef
  have hT : ∀ f, 0 ≤ T f := ftype_nonneg α own v c
  set A := eqA Finset.univ T with hAdef
  have hA : 0 < A := eqA_pos Finset.univ hT
  have hEq : A = 1 + ∑ f, attr (T f) A := (eqA_spec Finset.univ hT).2
  set m : φ → ℝ := fun f => markup (T f) A with hm
  set p : ι → ℝ := fun j => c j + m (own j) / α with hp
  have hw : ∀ j, exp (α * (v j - p j)) = exp (α * (v j - c j)) * exp (-m (own j)) := by
    intro j
    rw [← exp_add]; congr 1
    simp only [hp]; field_simp; ring
  have hfib : ∀ f, ∑ j ∈ Finset.univ.filter (fun k => own k = f), exp (α * (v j - p j))
      = attr (T f) A := by
    intro f
    rw [attr_eq_type_mul' (hT f) hA]
    change _ = T f * exp (-m f)
    rw [show T f = ∑ j ∈ Finset.univ.filter (fun k => own k = f), exp (α * (v j - c j))
      from rfl, Finset.sum_mul]
    apply Finset.sum_congr rfl
    intro j hj
    rw [hw j, (Finset.mem_filter.mp hj).2]
  have haggr : aggr α v p = A := by
    unfold aggr
    rw [← Finset.sum_fiberwise Finset.univ own (fun j => exp (α * (v j - p j)))]
    simp only [hfib]
    exact hEq.symm
  have hshare : ∀ f, ∑ k ∈ Finset.univ.filter (fun k => own k = f), sh α v p k
      = 1 - 1 / m f := by
    intro f
    unfold sh
    rw [← Finset.sum_div, hfib, haggr, attr_div_eq hA.ne']
  have hm1 : ∀ f, m f ≠ 0 := by
    intro f
    simp only [hm, markup]
    have := shareOf_lt_one (T f / A)
    exact one_div_ne_zero (by linarith)
  refine ⟨p, ?_, ?_⟩
  · intro j
    unfold focTerm
    have hpc : ∀ k, p k - c k = m (own k) / α := fun k => by simp only [hp]; ring
    have hsum : ∑ k ∈ Finset.univ.filter (fun k => own k = own j), (p k - c k) * sh α v p k
        = m (own j) / α * (1 - 1 / m (own j)) := by
      rw [← hshare, Finset.mul_sum]
      apply Finset.sum_congr rfl
      intro k hk
      rw [hpc k, (Finset.mem_filter.mp hk).2]
    rw [hsum, hpc j]
    have := hm1 (own j)
    field_simp
    ring
  · intro p' hp'
    have h := price_eq_aggregate α own v c hα p' hp'
    have hA' : aggr α v p' = A := price_eq_aggr_eq α own v c hα p' hp'
    funext j
    have h2 := h.2.1 j
    rw [hA'] at h2
    simp only [hp, hm]
    rw [← h2]
    field_simp
    ring


omit [DecidableEq ι] in
/-- Typene i markedet der aktørene i `R` er fjernet (produktene j med eier utenfor `R`):
T'_f = 0 for f ∈ R og T'_f = T_f ellers. -/
lemma ftype_restrict (R : Finset φ) (f : φ) :
    ftype α (fun j : {j // own j ∉ R} => own j.1) (fun j => v j.1) (fun j => c j.1) f
      = if f ∈ R then 0 else ftype α own v c f := by
  unfold ftype
  rw [Finset.sum_filter]
  have hsub : ∀ j, j ∈ Finset.univ.filter (fun j => own j ∉ R) ↔ own j ∉ R := by simp
  rw [← Finset.sum_subtype _ hsub (fun j => if own j = f then exp (α * (v j - c j)) else 0)]
  rw [Finset.sum_filter, Finset.sum_filter]
  split_ifs with hf
  · apply Finset.sum_eq_zero
    intro j _
    by_cases h2 : own j = f
    · have : own j ∈ R := h2 ▸ hf
      simp [this]
    · simp [h2]
  · apply Finset.sum_congr rfl
    intro j _
    by_cases h2 : own j = f
    · simp [h2, hf]
    · simp [h2]

omit [DecidableEq ι] in
/-- **Sats 17 i prisform.** La p₀ være likevekten i hele markedet og p₁ likevekten
i markedet der hele sortimentet til aktørene i `R` er fjernet (produktene med eier
utenfor `R`). Med q = Σ_(j: eier i R) S_j(p₀) er α·ΔCS = ln(𝒜(p₁)/𝒜(p₀)) ≤ ln(1 − q),
med streng ulikhet når minst én fjernet og minst én gjenværende aktør har produkter. -/
theorem closure_price_level [Finite φ] (hα : 0 < α) (R : Finset φ)
    (p0 : ι → ℝ) (hp0 : ∀ j, focTerm α own v c p0 j = 0)
    (p1 : {j // own j ∉ R} → ℝ)
    (hp1 : ∀ j, focTerm α (fun j : {j // own j ∉ R} => own j.1) (fun j => v j.1)
      (fun j => c j.1) p1 j = 0) :
    let q := ∑ j ∈ Finset.univ.filter (fun j => own j ∈ R), sh α v p0 j
    log (aggr α (fun j : {j // own j ∉ R} => v j.1) p1 / aggr α v p0) ≤ log (1 - q) ∧
    ((∃ j, own j ∈ R) → (∃ j, own j ∉ R) →
      log (aggr α (fun j : {j // own j ∉ R} => v j.1) p1 / aggr α v p0) < log (1 - q)) := by
  intro q
  have := Fintype.ofFinite φ
  set T := ftype α own v c with hTdef
  have hT : ∀ f, 0 ≤ T f := ftype_nonneg α own v c
  set A0 := aggr α v p0 with hA0def
  set A1 := aggr α (fun j : {j // own j ∉ R} => v j.1) p1 with hA1def
  have hA0 : 0 < A0 := aggr_pos α v p0
  have hA1 : 0 < A1 := aggr_pos α _ p1
  obtain ⟨e0, -, hx0⟩ := price_eq_aggregate α own v c hα p0 hp0
  obtain ⟨e1, -, -⟩ := price_eq_aggregate α (fun j : {j // own j ∉ R} => own j.1)
    (fun j => v j.1) (fun j => c j.1) hα p1 hp1
  have heq0 : A0 = 1 + ∑ f, attr (T f) A0 := e0
  have heq1 : A1 = 1 + ∑ f ∈ Rᶜ, attr (T f) A1 := by
    have h : A1 = 1 + ∑ f, attr (ftype α (fun j : {j // own j ∉ R} => own j.1)
      (fun j => v j.1) (fun j => c j.1) f) A1 := e1
    refine h.trans ?_
    congr 1
    simp only [ftype_restrict]
    rw [← Finset.sum_add_sum_compl R]
    have hz : ∑ f ∈ R, attr (if f ∈ R then 0 else T f) A1 = 0 :=
      Finset.sum_eq_zero (fun f hf => by simp [hf, attr_zero])
    have hc : ∑ f ∈ Rᶜ, attr (if f ∈ R then 0 else T f) A1 = ∑ f ∈ Rᶜ, attr (T f) A1 :=
      Finset.sum_congr rfl (fun f hf => by simp [Finset.mem_compl.mp hf])
    rw [hz, hc, zero_add]
  -- q = Σ_(f∈R) x_f(𝒜₀)/𝒜₀
  have hq : q = (∑ f ∈ R, attr (T f) A0) / A0 := by
    have h1 : q = (∑ j, if own j ∈ R then exp (α * (v j - p0 j)) else 0) / A0 := by
      simp only [q, sh, ← hA0def]
      rw [← Finset.sum_div, Finset.sum_filter]
    rw [h1, ← Finset.sum_fiberwise Finset.univ own]
    congr 1
    rw [← Finset.sum_filter_add_sum_filter_not Finset.univ (fun f => f ∈ R)]
    have hin : ∀ f ∈ Finset.univ.filter (fun f => f ∈ R),
        ∑ j ∈ Finset.univ.filter (fun k => own k = f),
          (if own j ∈ R then exp (α * (v j - p0 j)) else 0) = attr (T f) A0 := by
      intro f hf
      rw [← hx0 f]
      apply Finset.sum_congr rfl
      intro j hj
      have h : own j ∈ R := (Finset.mem_filter.mp hj).2 ▸ (Finset.mem_filter.mp hf).2
      simp [h]
    have hout : ∀ f ∈ Finset.univ.filter (fun f => f ∉ R),
        ∑ j ∈ Finset.univ.filter (fun k => own k = f),
          (if own j ∈ R then exp (α * (v j - p0 j)) else 0) = 0 := by
      intro f hf
      apply Finset.sum_eq_zero
      intro j hj
      have h : own j ∉ R := (Finset.mem_filter.mp hj).2 ▸ (Finset.mem_filter.mp hf).2
      simp [h]
    rw [Finset.sum_congr rfl hin, Finset.sum_congr rfl hout, Finset.sum_const_zero, add_zero]
    congr 1
    ext f; simp
  rw [hq]
  refine ⟨closure_price_response_logit T hT R A0 A1 hA0 hA1 heq0 heq1, ?_⟩
  intro hR hrest
  have hTpos : ∀ j, 0 < T (own j) := fun j =>
    Finset.sum_pos (fun _ _ => exp_pos _) ⟨j, by simp⟩
  obtain ⟨j, hj⟩ := hR
  obtain ⟨k, hk⟩ := hrest
  exact closure_price_response_logit_strict T hT R ⟨own j, hj, hTpos j⟩
    ⟨own k, Finset.mem_compl.mpr hk, hTpos k⟩ A0 A1 hA0 hA1 heq0 heq1

end Prices


/-! ## CES-varianten av steg 2–4 -/

section CES

/-- Grunntallet (σ − 1)(1 − S)/(σ − (σ − 1)S) = 1 − L i CES, med L = 1/(σ − (σ − 1)S). -/
noncomputable def cesBase (σ S : ℝ) : ℝ := (σ - 1) * (1 - S) / (σ - (σ - 1) * S)

/-- κ(S) = (1 − L)^{σ−1}: venstresiden T κ(S) = H S i CES. -/
noncomputable def kappa (σ S : ℝ) : ℝ := cesBase σ S ^ (σ - 1)

variable {σ : ℝ}

lemma cesDen_pos (hσ : 1 < σ) {S : ℝ} (hS : S ≤ 1) : 0 < σ - (σ - 1) * S := by
  nlinarith

lemma cesBase_nonneg (hσ : 1 < σ) {S : ℝ} (hS : S ∈ Set.Icc (0 : ℝ) 1) : 0 ≤ cesBase σ S :=
  div_nonneg (mul_nonneg (by linarith) (by linarith [hS.2])) (cesDen_pos hσ hS.2).le

lemma cesBase_le_one (hσ : 1 < σ) {S : ℝ} (hS : S ∈ Set.Icc (0 : ℝ) 1) : cesBase σ S ≤ 1 := by
  unfold cesBase
  rw [div_le_one (cesDen_pos hσ hS.2)]
  nlinarith [hS.1]

lemma cesBase_strictAntiOn (hσ : 1 < σ) : StrictAntiOn (cesBase σ) (Set.Icc 0 1) := by
  intro a ha b hb hab
  unfold cesBase
  rw [div_lt_div_iff₀ (cesDen_pos hσ hb.2) (cesDen_pos hσ ha.2)]
  nlinarith

lemma kappa_strictAntiOn (hσ : 1 < σ) : StrictAntiOn (kappa σ) (Set.Icc 0 1) := by
  intro a ha b hb hab
  exact rpow_lt_rpow (cesBase_nonneg hσ hb) (cesBase_strictAntiOn hσ ha hb hab) (by linarith)

lemma kappa_one (hσ : 1 < σ) : kappa σ 1 = 0 := by
  unfold kappa cesBase
  simp only [sub_self, mul_zero, zero_div]
  exact zero_rpow (by linarith)

lemma kappa_zero_pos (hσ : 1 < σ) : 0 < kappa σ 0 := by
  unfold kappa cesBase
  apply rpow_pos_of_pos
  simp only [sub_zero, mul_one, mul_zero]
  exact div_pos (by linarith) (by linarith)

lemma kappa_nonneg (hσ : 1 < σ) {S : ℝ} (hS : S ∈ Set.Icc (0 : ℝ) 1) : 0 ≤ kappa σ S :=
  rpow_nonneg (cesBase_nonneg hσ hS) _

lemma kappa_le_one (hσ : 1 < σ) {S : ℝ} (hS : S ∈ Set.Icc (0 : ℝ) 1) : kappa σ S ≤ 1 :=
  rpow_le_one (cesBase_nonneg hσ hS) (cesBase_le_one hσ hS) (by linarith)

lemma kappa_continuousOn (hσ : 1 < σ) : ContinuousOn (kappa σ) (Set.Icc 0 1) := by
  intro S hS
  apply ContinuousAt.continuousWithinAt
  unfold kappa
  apply ContinuousAt.rpow_const _ (Or.inr (by linarith))
  unfold cesBase
  exact (continuousAt_const.mul (continuousAt_const.sub continuousAt_id)).div
    (continuousAt_const.sub (continuousAt_const.mul continuousAt_id)) (cesDen_pos hσ hS.2).ne'

/-- **CES, steg 2, eksistens.** For T > 0 og H > 0 har T κ(S) = H S en løsning S ∈ (0, 1). -/
lemma ces_root_exists (hσ : 1 < σ) {T H : ℝ} (hT : 0 < T) (hH : 0 < H) :
    ∃ S ∈ Set.Ioo (0 : ℝ) 1, T * kappa σ S = H * S := by
  have hcont : ContinuousOn (fun S => T * kappa σ S - H * S) (Set.Icc 0 1) :=
    (continuousOn_const.mul (kappa_continuousOn hσ)).sub (continuousOn_const.mul continuousOn_id)
  have h0 : 0 < T * kappa σ 0 - H * 0 := by
    have := kappa_zero_pos hσ; simp only [mul_zero, sub_zero]; positivity
  have h1 : T * kappa σ 1 - H * 1 < 0 := by rw [kappa_one hσ]; linarith
  obtain ⟨S, hS, hval⟩ := intermediate_value_Icc' zero_le_one hcont
    (show (0 : ℝ) ∈ Set.Icc (T * kappa σ 1 - H * 1) (T * kappa σ 0 - H * 0) from ⟨h1.le, h0.le⟩)
  simp only at hval
  refine ⟨S, ⟨?_, ?_⟩, by linarith⟩
  · rcases hS.1.lt_or_eq with h | h
    · exact h
    · rw [← h] at hval; linarith
  · rcases hS.2.lt_or_eq with h | h
    · exact h
    · rw [h] at hval; linarith

/-- **CES, steg 2, entydighet.** Venstresiden faller og høyresiden stiger i S. -/
lemma ces_root_unique (hσ : 1 < σ) {T H S₁ S₂ : ℝ} (hT : 0 < T) (hH : 0 < H)
    (h1 : S₁ ∈ Set.Icc (0 : ℝ) 1) (h2 : S₂ ∈ Set.Icc (0 : ℝ) 1)
    (e1 : T * kappa σ S₁ = H * S₁) (e2 : T * kappa σ S₂ = H * S₂) : S₁ = S₂ := by
  by_contra hne
  rcases lt_or_gt_of_ne hne with h | h
  · have := mul_lt_mul_of_pos_left (kappa_strictAntiOn hσ h1 h2 h) hT
    nlinarith
  · have := mul_lt_mul_of_pos_left (kappa_strictAntiOn hσ h2 h1 h) hT
    nlinarith

/-- CES-andelen S_f(H): løsningen av T κ(S) = H S. -/
noncomputable def cesShare (σ T H : ℝ) : ℝ :=
  if h : 1 < σ ∧ 0 < T ∧ 0 < H then Classical.choose (ces_root_exists h.1 h.2.1 h.2.2) else 0

/-- h_f(H) = H · S_f(H) = T (1 − L_f)^{σ−1}: aktørens attraktivitet i CES. -/
noncomputable def cesAttr (σ T H : ℝ) : ℝ := H * cesShare σ T H

lemma cesShare_spec (hσ : 1 < σ) {T H : ℝ} (hT : 0 < T) (hH : 0 < H) :
    cesShare σ T H ∈ Set.Ioo (0 : ℝ) 1 ∧ T * kappa σ (cesShare σ T H) = H * cesShare σ T H := by
  have h : 1 < σ ∧ 0 < T ∧ 0 < H := ⟨hσ, hT, hH⟩
  unfold cesShare
  simp only [h, and_self, ↓reduceDIte]
  exact Classical.choose_spec (ces_root_exists hσ hT hH)

lemma cesShare_eq (hσ : 1 < σ) {T H S : ℝ} (hT : 0 < T) (hH : 0 < H)
    (hS : S ∈ Set.Icc (0 : ℝ) 1) (e : T * kappa σ S = H * S) : cesShare σ T H = S := by
  have h := cesShare_spec hσ hT hH
  exact ces_root_unique hσ hT hH ⟨h.1.1.le, h.1.2.le⟩ hS h.2 e

/-- **CES, steg 2: S_f(H) er strengt avtakende** i H. -/
theorem cesShare_strictAntiOn (hσ : 1 < σ) {T : ℝ} (hT : 0 < T) :
    StrictAntiOn (cesShare σ T) (Set.Ioi 0) := by
  intro a ha b hb hab
  simp only [Set.mem_Ioi] at ha hb
  obtain ⟨ma, ea⟩ := cesShare_spec hσ hT ha
  obtain ⟨mb, eb⟩ := cesShare_spec hσ hT hb
  by_contra hle
  push Not at hle
  have hk := (kappa_strictAntiOn hσ).antitoneOn ⟨ma.1.le, ma.2.le⟩ ⟨mb.1.le, mb.2.le⟩ hle
  have := mul_le_mul_of_nonneg_left hk hT.le
  have : a * cesShare σ T a < b * cesShare σ T a := mul_lt_mul_of_pos_right hab ma.1
  nlinarith

/-- **CES, steg 2: h_f(H) = H S_f(H) er strengt stigende** i H. -/
theorem cesAttr_strictMonoOn (hσ : 1 < σ) {T : ℝ} (hT : 0 < T) :
    StrictMonoOn (cesAttr σ T) (Set.Ioi 0) := by
  intro a ha b hb hab
  simp only [Set.mem_Ioi] at ha hb
  obtain ⟨ma, ea⟩ := cesShare_spec hσ hT ha
  obtain ⟨mb, eb⟩ := cesShare_spec hσ hT hb
  unfold cesAttr
  rw [← ea, ← eb]
  apply mul_lt_mul_of_pos_left _ hT
  exact kappa_strictAntiOn hσ ⟨mb.1.le, mb.2.le⟩ ⟨ma.1.le, ma.2.le⟩
    (cesShare_strictAntiOn hσ hT ha hb hab)

lemma cesAttr_div {H : ℝ} (hH : H ≠ 0) (T : ℝ) : cesAttr σ T H / H = cesShare σ T H := by
  unfold cesAttr; field_simp

lemma cesShare_continuousAt (hσ : 1 < σ) {T H : ℝ} (hT : 0 < T) (hH : 0 < H) :
    ContinuousAt (cesShare σ T) H := by
  have himg : cesShare σ T '' Set.Ioi 0 ∈ 𝓝 (cesShare σ T H) := by
    have hm := (cesShare_spec hσ hT hH).1
    apply Filter.mem_of_superset (Ioo_mem_nhds hm.1 hm.2)
    intro S hS
    have hk : 0 < kappa σ S := by
      unfold kappa
      apply rpow_pos_of_pos
      exact div_pos (mul_pos (by linarith) (by linarith [hS.2])) (cesDen_pos hσ hS.2.le)
    refine ⟨T * kappa σ S / S, div_pos (mul_pos hT hk) hS.1, ?_⟩
    apply cesShare_eq hσ hT (div_pos (mul_pos hT hk) hS.1) ⟨hS.1.le, hS.2.le⟩
    field_simp [hS.1.ne']
  exact continuousAt_of_monotoneOn_of_image_mem_nhds (β := ℝᵒᵈ)
    (f := OrderDual.toDual ∘ cesShare σ T)
    (cesShare_strictAntiOn hσ hT).antitoneOn.dual_right (Ioi_mem_nhds hH) himg

lemma cesShare_le (hσ : 1 < σ) {T H : ℝ} (hT : 0 < T) (hH : 0 < H) :
    cesShare σ T H ≤ T / H := by
  obtain ⟨m, e⟩ := cesShare_spec hσ hT hH
  rw [le_div_iff₀ hH, mul_comm, ← e]
  have := kappa_le_one hσ ⟨m.1.le, m.2.le⟩
  nlinarith

variable {φ : Type*} [Fintype φ] [DecidableEq φ]

omit [Fintype φ] [DecidableEq φ] in
/-- **CES, steg 3: likevekten H = 1 + Σ_f h_f(H) finnes og er entydig.** -/
theorem ces_equilibrium_existsUnique (hσ : 1 < σ) (s : Finset φ) (T : φ → ℝ)
    (hT : ∀ f, 0 < T f) : ∃! H, 0 < H ∧ H = 1 + ∑ f ∈ s, cesAttr σ (T f) H := by
  set G : ℝ → ℝ := fun H => 1 / H + ∑ f ∈ s, cesShare σ (T f) H with hG
  have hiff : ∀ H, 0 < H → (H = 1 + ∑ f ∈ s, cesAttr σ (T f) H ↔ G H = 1) := by
    intro H hH
    have : G H = (1 + ∑ f ∈ s, cesAttr σ (T f) H) / H := by
      simp only [hG]
      rw [add_div, Finset.sum_div]
      congr 1
      exact Finset.sum_congr rfl (fun f _ => (cesAttr_div hH.ne' _).symm)
    rw [this, div_eq_one_iff_eq hH.ne', eq_comm]
  have hanti : StrictAntiOn G (Set.Ioi 0) := by
    intro a ha b hb hab
    simp only [Set.mem_Ioi] at ha hb
    simp only [hG]
    have h1 : 1 / b < 1 / a := one_div_lt_one_div_of_lt ha hab
    have h2 : ∑ f ∈ s, cesShare σ (T f) b ≤ ∑ f ∈ s, cesShare σ (T f) a :=
      Finset.sum_le_sum (fun f _ => (cesShare_strictAntiOn hσ (hT f) ha hb hab).le)
    linarith
  set b : ℝ := 2 + ∑ f ∈ s, T f
  have hsumT : 0 ≤ ∑ f ∈ s, T f := Finset.sum_nonneg (fun f _ => (hT f).le)
  have hb1 : (1 : ℝ) / 2 ≤ b := by linarith
  have hbpos : 0 < b := by linarith
  have hcont : ContinuousOn G (Set.Icc (1 / 2) b) := by
    intro H hH
    have hH0 : 0 < H := lt_of_lt_of_le (by norm_num) hH.1
    apply ContinuousAt.continuousWithinAt
    exact (continuousAt_const.div continuousAt_id hH0.ne').add
      (tendsto_finsetSum s (fun f _ => cesShare_continuousAt hσ (hT f) hH0))
  have hGa : 1 ≤ G (1 / 2) := by
    simp only [hG]
    have := Finset.sum_nonneg (fun f (_ : f ∈ s) =>
      (cesShare_spec hσ (hT f) (by norm_num : (0 : ℝ) < 1 / 2)).1.1.le)
    norm_num
    linarith
  have hGb : G b ≤ 1 := by
    simp only [hG]
    have hle : ∑ f ∈ s, cesShare σ (T f) b ≤ ∑ f ∈ s, T f / b :=
      Finset.sum_le_sum (fun f _ => cesShare_le hσ (hT f) hbpos)
    rw [← Finset.sum_div] at hle
    have : 1 / b + (∑ f ∈ s, T f) / b ≤ 1 := by
      rw [← add_div, div_le_one hbpos]; linarith
    linarith
  obtain ⟨H, hH, hGH⟩ := intermediate_value_Icc' hb1 hcont ⟨hGb, hGa⟩
  have hH0 : 0 < H := lt_of_lt_of_le (by norm_num) hH.1
  refine ⟨H, ⟨hH0, (hiff H hH0).mpr hGH⟩, ?_⟩
  rintro H' ⟨hH', e'⟩
  exact hanti.injOn hH' hH0 (((hiff H' hH').mp e').trans hGH.symm)

/-- **Sats 17, CES.** Med σ > 1 og typer T_f > 0: er H₀ likevekten før og H₁
likevekten når aktørene i `R` er fjernet, og q = Σ_(f∈R) h_f(H₀)/H₀, er
(σ − 1) Δ ln V = ln(H₁/H₀) ≤ ln(1 − q), med streng ulikhet når `R` og `Rᶜ` begge
er ikke-tomme. -/
theorem closure_price_response_ces (hσ : 1 < σ) (T : φ → ℝ) (hT : ∀ f, 0 < T f)
    (R : Finset φ) (H0 H1 : ℝ) (hH0 : 0 < H0) (hH1 : 0 < H1)
    (heq0 : H0 = 1 + ∑ f, cesAttr σ (T f) H0)
    (heq1 : H1 = 1 + ∑ f ∈ Rᶜ, cesAttr σ (T f) H1) :
    log (H1 / H0) ≤ log (1 - (∑ f ∈ R, cesAttr σ (T f) H0) / H0) ∧
    (R.Nonempty → (Rᶜ).Nonempty →
      log (H1 / H0) < log (1 - (∑ f ∈ R, cesAttr σ (T f) H0) / H0)) := by
  have hnn : ∀ f H, 0 < H → 0 ≤ cesAttr σ (T f) H := fun f H hH =>
    mul_nonneg hH.le (cesShare_spec hσ (hT f) hH).1.1.le
  have hshare : ∀ f, AntitoneOn (fun H => cesAttr σ (T f) H / H) (Set.Ioi 0) := by
    intro f a ha b hb hab
    simp only
    rw [cesAttr_div (ne_of_gt ha), cesAttr_div (ne_of_gt hb)]
    exact (cesShare_strictAntiOn hσ (hT f)).antitoneOn ha hb hab
  refine ⟨closure_price_response (fun f H => cesAttr σ (T f) H) R H0 H1 hH0 hH1 hnn
    (fun f => (cesAttr_strictMonoOn hσ (hT f)).monotoneOn) hshare heq0 heq1, ?_⟩
  intro hR hrest
  obtain ⟨g, hg⟩ := hrest
  exact closure_price_response_strict (fun f H => cesAttr σ (T f) H) R H0 H1 hH0 hH1 hnn
    (fun f => (cesAttr_strictMonoOn hσ (hT f)).monotoneOn) hshare
    (Finset.sum_pos (fun f _ => mul_pos hH0 (cesShare_spec hσ (hT f) hH0).1.1) hR)
    ⟨g, hg, cesAttr_strictMonoOn hσ (hT g)⟩ heq0 heq1

end CES

end Aggregative
end Kindex
