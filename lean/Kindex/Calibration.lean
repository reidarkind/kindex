import Mathlib
import Kindex.Equilibrium

/-!
# K-index: kalibrering, markup-formler og kompenserende kostnadsreduksjon (tillegg B)

Filen formaliserer kalibreringen i tillegg B.1–B.3, sats B3 og markup-formlene for
logit og CES (del 4.1 og 7.5, steg 1), med beste respons.

Felles rammeverk: i både logit og CES løser aktørens andel S ved aggregatet 𝒜
(H i CES) ligningen T · k(S) = 𝒜 · S, der k er strengt avtakende på [0, 1) og går
mot 0 ved S → 1 (`ShareKernel`). Logit: k(S) = e^{−1/(1−S)}. CES: k(S) = (1 − L(S))^{σ−1}.

* `foc_exists`, `foc_unique`, `share_strictAnti_A`, `attract_strictMono_A` — steg 2 i
  del 7.5 bevist for kjernen (andelen faller og attraktiviteten stiger i 𝒜)
* `isEq_unique` — entydig likevekt uten monotonien som forutsetning
* `calibration`, `logit_calibration`, `ces_calibration` — sats B2 og B.3: typene er
  entydig bestemt av andelene og S₀, og gitt ved artikkelens formler
* `compensating`, `logit_compensating`, `ces_compensating` — sats B3 (logit og CES):
  φ gir 𝒜 = 𝒜₀, og er den minste faktoren som holder forbrukerne skadesløse
* `xStar_merger` — ved ren fusjon er S*_m = S_a + S_b
* `cournot_calibration` — B.1: c_i = 1 − s_i/ε, og c_i > 0 hvis og bare hvis s_i < ε
* `logit_alpha_calibration`, `ces_sigma_calibration` — 1/α = p̄(1 − s̄)/ε og
  σ = (ε − s̄)/(1 − s̄)
* `logit_foc_deriv`, `ces_foc_deriv_1d` — førsteordensbetingelsene er de deriverte
* `logit_foc_common_markup`, `ces_foc_common_lerner` — førsteordensbetingelsene gir
  felles markup 1/(α(1 − S_f)) og felles Lerner-indeks 1/(σ − (σ − 1) S_f)
* `logit_best_response`, `ces_best_response` — førsteordensbetingelsen gir beste
  respons (globalt maksimum) gitt rivalenes priser
-/

open Finset Real Filter Topology Set

namespace Kindex.Calibration

/-! ## Felles rammeverk: førsteordensbetingelsen T · k(S) = 𝒜 · S -/

/-- Kjernen k i førsteordensbetingelsen T · k(S) = 𝒜 · S for en aktør med type T
og andel S ved aggregatet 𝒜. Logit: k(S) = e^{−1/(1−S)}. CES: k(S) = (1 − L(S))^{σ−1}. -/
structure ShareKernel (k : ℝ → ℝ) : Prop where
  cont : ContinuousOn k (Ico 0 1)
  pos : ∀ s, 0 ≤ s → s < 1 → 0 < k s
  anti : ∀ s t, 0 ≤ s → s < t → t < 1 → k t < k s
  lim : Tendsto k (𝓝[<] 1) (𝓝 0)

/-- Andelen S løser førsteordensbetingelsen for type T ved aggregatet 𝒜. -/
def ShareFOC (k : ℝ → ℝ) (T A S : ℝ) : Prop := 0 < S ∧ S < 1 ∧ T * k S = A * S

variable {k : ℝ → ℝ}

lemma ShareKernel.anti_le (hk : ShareKernel k) {s t : ℝ} (hs : 0 ≤ s) (hst : s ≤ t)
    (ht : t < 1) : k t ≤ k s := by
  rcases hst.lt_or_eq with h | h
  · exact (hk.anti s t hs h ht).le
  · rw [h]

/-- Førsteordensbetingelsen har høyst én løsning. -/
theorem foc_unique (hk : ShareKernel k) {T A S₁ S₂ : ℝ} (hT : 0 < T) (hA : 0 < A)
    (h₁ : ShareFOC k T A S₁) (h₂ : ShareFOC k T A S₂) : S₁ = S₂ := by
  obtain ⟨p1, l1, e1⟩ := h₁
  obtain ⟨p2, l2, e2⟩ := h₂
  by_contra hne
  rcases lt_or_gt_of_ne hne with h | h
  · have := mul_lt_mul_of_pos_left (hk.anti S₁ S₂ p1.le h l2) hT
    have := mul_lt_mul_of_pos_left h hA
    linarith
  · have := mul_lt_mul_of_pos_left (hk.anti S₂ S₁ p2.le h l1) hT
    have := mul_lt_mul_of_pos_left h hA
    linarith

/-- Førsteordensbetingelsen har en løsning (skjæringssetningen). -/
theorem foc_exists (hk : ShareKernel k) {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    ∃ S, ShareFOC k T A S := by
  set f : ℝ → ℝ := fun s => T * k s - A * s with hf
  have hlim : Tendsto f (𝓝[<] 1) (𝓝 (T * 0 - A * 1)) :=
    (hk.lim.const_mul T).sub
      ((tendsto_nhdsWithin_of_tendsto_nhds tendsto_id).const_mul A)
  have hneg : T * 0 - A * 1 < 0 := by linarith
  have ev1 : ∀ᶠ s in 𝓝[<] (1 : ℝ), f s < 0 := hlim.eventually (gt_mem_nhds hneg)
  have ev2 : ∀ᶠ s in 𝓝[<] (1 : ℝ), s ∈ Ioo (0 : ℝ) 1 := Ioo_mem_nhdsLT one_pos
  obtain ⟨s1, hs1, hs1'⟩ := (ev1.and ev2).exists
  have hcont : ContinuousOn f (Icc 0 s1) := by
    have : ContinuousOn k (Icc 0 s1) :=
      hk.cont.mono (fun x hx => ⟨hx.1, lt_of_le_of_lt hx.2 hs1'.2⟩)
    exact (this.const_smul T).sub (continuousOn_const.mul continuousOn_id)
  have hf0 : 0 < f 0 := by
    simp only [hf, mul_zero, sub_zero]
    exact mul_pos hT (hk.pos 0 le_rfl one_pos)
  have hmem : (0 : ℝ) ∈ Icc (f s1) (f 0) := ⟨hs1.le, hf0.le⟩
  obtain ⟨S, ⟨hS0, hS1⟩, hfS⟩ := intermediate_value_Icc' hs1'.1.le hcont hmem
  have hSpos : 0 < S := by
    rcases hS0.lt_or_eq with h | h
    · exact h
    · rw [← h] at hfS; linarith
  refine ⟨S, hSpos, lt_of_le_of_lt hS1 hs1'.2, ?_⟩
  simp only [hf] at hfS
  linarith

open Classical in
/-- Løsningen S(T, 𝒜) av førsteordensbetingelsen (0 når den ikke finnes). -/
noncomputable def share (k : ℝ → ℝ) (T A : ℝ) : ℝ :=
  if h : ∃ S, ShareFOC k T A S then h.choose else 0

lemma share_spec (hk : ShareKernel k) {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    ShareFOC k T A (share k T A) := by
  have h := foc_exists hk hT hA
  simp only [share, h, dite_true]
  exact h.choose_spec

lemma share_eq (hk : ShareKernel k) {T A S : ℝ} (hT : 0 < T) (hA : 0 < A)
    (h : ShareFOC k T A S) : share k T A = S :=
  foc_unique hk hT hA (share_spec hk hT hA) h

/-- Aktørens attraktivitet x(T, 𝒜) = 𝒜 · S(T, 𝒜) = T · k(S(T, 𝒜)). -/
noncomputable def attract (k : ℝ → ℝ) (T A : ℝ) : ℝ := A * share k T A

lemma attract_pos (hk : ShareKernel k) {T A : ℝ} (hT : 0 < T) (hA : 0 < A) :
    0 < attract k T A :=
  mul_pos hA (share_spec hk hT hA).1

/-- Steg 2 i del 7.5: andelen S(T, 𝒜) er strengt avtakende i 𝒜. -/
theorem share_strictAnti_A (hk : ShareKernel k) {T A B : ℝ} (hT : 0 < T) (hA : 0 < A)
    (hAB : A < B) : share k T B < share k T A := by
  have hB : 0 < B := hA.trans hAB
  obtain ⟨pa, la, ea⟩ := share_spec hk hT hA
  obtain ⟨pb, lb, eb⟩ := share_spec hk hT hB
  by_contra hle
  have hle := not_lt.mp hle
  have h1 := mul_le_mul_of_nonneg_left (hk.anti_le pa.le hle lb) hT.le
  have h2 := mul_lt_mul_of_pos_right hAB pa
  have h3 := mul_le_mul_of_nonneg_left hle hB.le
  linarith

/-- Steg 2 i del 7.5: attraktiviteten x(T, 𝒜) er strengt stigende i 𝒜. -/
theorem attract_strictMono_A (hk : ShareKernel k) {T A B : ℝ} (hT : 0 < T) (hA : 0 < A)
    (hAB : A < B) : attract k T A < attract k T B := by
  have hB : 0 < B := hA.trans hAB
  obtain ⟨pa, la, ea⟩ := share_spec hk hT hA
  obtain ⟨pb, lb, eb⟩ := share_spec hk hT hB
  have hs := share_strictAnti_A hk hT hA hAB
  have := mul_lt_mul_of_pos_left (hk.anti _ _ pb.le hs la) hT
  simp only [attract]
  linarith

/-- Andelen S(T, 𝒜) er strengt stigende i typen T. -/
theorem share_strictMono_T (hk : ShareKernel k) {T T' A : ℝ} (hT : 0 < T) (hA : 0 < A)
    (hTT : T < T') : share k T A < share k T' A := by
  have hT' : 0 < T' := hT.trans hTT
  obtain ⟨p1, l1, e1⟩ := share_spec hk hT hA
  obtain ⟨p2, l2, e2⟩ := share_spec hk hT' hA
  by_contra hle
  have hle := not_lt.mp hle
  have h1 := mul_le_mul_of_nonneg_left (hk.anti_le p2.le hle l1) hT'.le
  have h2 := mul_lt_mul_of_pos_right hTT (hk.pos _ p1.le l1)
  have h3 := mul_le_mul_of_nonneg_left hle hA.le
  linarith

theorem attract_strictMono_T (hk : ShareKernel k) {T T' A : ℝ} (hT : 0 < T) (hA : 0 < A)
    (hTT : T < T') : attract k T A < attract k T' A :=
  mul_lt_mul_of_pos_left (share_strictMono_T hk hT hA hTT) hA

lemma attract_div {T A : ℝ} (hA : 0 < A) :
    attract k T A / A = share k T A := by
  simp only [attract]; field_simp

/-- Forutsetningen i `Kindex.equilibrium_unique`: andelen x(𝒜)/𝒜 er avtakende. -/
theorem share_antitoneOn (hk : ShareKernel k) {T : ℝ} (hT : 0 < T) :
    AntitoneOn (fun A => attract k T A / A) (Ioi 0) := by
  intro A hA B hB hAB
  simp only [attract_div hA, attract_div hB]
  rcases hAB.lt_or_eq with h | h
  · exact (share_strictAnti_A hk hT hA h).le
  · rw [h]

/-- Forutsetningen i `Kindex.closure_price_response`: x(𝒜) er stigende. -/
theorem attract_monotoneOn (hk : ShareKernel k) {T : ℝ} (hT : 0 < T) :
    MonotoneOn (fun A => attract k T A) (Ioi 0) := by
  intro A hA B _ hAB
  rcases hAB.lt_or_eq with h | h
  · exact (attract_strictMono_A hk hT hA h).le
  · rw [h]

section Equilibrium

variable {φ : Type*} [Fintype φ]

/-- 𝒜 er en likevekt for typevektoren T: 𝒜 = 1 + Σ_f x_f(𝒜). -/
def IsEq (k : ℝ → ℝ) (T : φ → ℝ) (A : ℝ) : Prop := 0 < A ∧ A = 1 + ∑ f, attract k (T f) A

/-- Likevekten er entydig (sats B2, steg 3), nå uten monotonien som forutsetning. -/
theorem isEq_unique (hk : ShareKernel k) {T : φ → ℝ} (hT : ∀ f, 0 < T f) {A B : ℝ}
    (hA : IsEq k T A) (hB : IsEq k T B) : A = B :=
  equilibrium_unique (fun f A => attract k (T f) A) (fun f => share_antitoneOn hk (hT f))
    A B hA.1 hB.1 hA.2 hB.2

/-- I likevekt er utenforandelen 1/𝒜 og andelene summerer til 1 − 1/𝒜. -/
lemma isEq_shares {T : φ → ℝ} {A : ℝ} (hA : IsEq k T A) :
    1 / A + ∑ f, share k (T f) A = 1 := by
  have h := shares_sum_one (fun f A => attract k (T f) A) Finset.univ A hA.1 hA.2
  simp only [attract_div hA.1] at h
  linarith

end Equilibrium

/-! ## Kalibrering (sats B2 og tillegg B.3) og kompenserende kostnadsreduksjon (sats B3) -/

/-- Typen som gjør S til andelen ved aggregatet 𝒜: T = 𝒜 · S / k(S). -/
noncomputable def calType (k : ℝ → ℝ) (S A : ℝ) : ℝ := A * S / k S

lemma calType_pos (hk : ShareKernel k) {S A : ℝ} (hS : 0 < S) (hS1 : S < 1) (hA : 0 < A) :
    0 < calType k S A :=
  div_pos (mul_pos hA hS) (hk.pos S hS.le hS1)

lemma calType_foc (hk : ShareKernel k) {S A : ℝ} (hS : 0 < S) (hS1 : S < 1) :
    ShareFOC k (calType k S A) A S := by
  refine ⟨hS, hS1, ?_⟩
  have := (hk.pos S hS.le hS1).ne'
  simp only [calType]
  field_simp

/-- Bare typen T = 𝒜 · S / k(S) gir andelen S ved 𝒜. -/
lemma calType_unique (hk : ShareKernel k) {T S A : ℝ} (hT : 0 < T) (hA : 0 < A)
    (h : share k T A = S) : T = calType k S A := by
  obtain ⟨hS, hS1, e⟩ := share_spec hk hT hA
  rw [h] at hS hS1 e
  have := (hk.pos S hS.le hS1).ne'
  simp only [calType]
  field_simp
  linarith

section Equilibrium

variable {φ : Type*} [Fintype φ]

/-- **Kalibrering (sats B2 og B.3, abstrakt).** Gitt andeler S_f > 0 av total
etterspørsel og utenforandel S₀ > 0 med S₀ + Σ S_f = 1:

* typene T_f = 𝒜₀ · S_f / k(S_f) med 𝒜₀ = 1/S₀ gjør 𝒜₀ til en likevekt med andelene S_f;
* enhver annen positiv typevektor med en likevekt som har utenforandel S₀ og
  andelene S_f, er lik denne.

Likevekten til en gitt typevektor er entydig (`isEq_unique`). -/
theorem calibration (hk : ShareKernel k) (S : φ → ℝ) (S0 : ℝ) (hS : ∀ f, 0 < S f)
    (hS0 : 0 < S0) (hsum : S0 + ∑ f, S f = 1) :
    (∀ f, 0 < calType k (S f) (1 / S0)) ∧
    IsEq k (fun f => calType k (S f) (1 / S0)) (1 / S0) ∧
    (∀ f, share k (calType k (S f) (1 / S0)) (1 / S0) = S f) ∧
    ∀ (T : φ → ℝ) (A : ℝ), (∀ f, 0 < T f) → IsEq k T A → 1 / A = S0 →
      (∀ f, share k (T f) A = S f) → T = fun f => calType k (S f) (1 / S0) := by
  have hA0 : 0 < 1 / S0 := one_div_pos.mpr hS0
  have hS1 : ∀ f, S f < 1 := by
    intro f
    have := Finset.single_le_sum (fun g _ => (hS g).le) (Finset.mem_univ f)
    linarith
  have hsh : ∀ f, share k (calType k (S f) (1 / S0)) (1 / S0) = S f := fun f =>
    share_eq hk (calType_pos hk (hS f) (hS1 f) hA0) hA0 (calType_foc hk (hS f) (hS1 f))
  refine ⟨fun f => calType_pos hk (hS f) (hS1 f) hA0, ⟨hA0, ?_⟩, hsh, ?_⟩
  · simp only [attract, hsh, ← Finset.mul_sum]
    have : ∑ f, S f = 1 - S0 := by linarith
    rw [this]
    field_simp
    ring
  · intro T A hT hA hout hshare
    have hA' : A = 1 / S0 := by rw [← hout, one_div_one_div]
    funext f
    rw [← hA']
    exact calType_unique hk (hT f) hA.1 (hshare f)

/-- Høyere type for én aktør, ellers like typer, gir strengt høyere likevekt. -/
theorem isEq_lt_of_type_lt (hk : ShareKernel k) {T' T'' : φ → ℝ}
    (h' : ∀ f, 0 < T' f) (m : φ) (hlt : T' m < T'' m) (hoth : ∀ f, f ≠ m → T' f = T'' f)
    {A' A'' : ℝ} (e' : IsEq k T' A') (e'' : IsEq k T'' A'') : A' < A'' := by
  classical
  refine partial_closure_lowers_aggregate (fun f A => attract k (T'' f) A)
    (fun f A => attract k (T' f) A) A'' A' e''.1 e'.1 (fun f => share_antitoneOn hk (h' f))
    ?_ ⟨m, attract_strictMono_T hk (h' m) e''.1 hlt⟩ e''.2 e'.2
  intro f
  by_cases hf : f = m
  · subst hf; exact (attract_strictMono_T hk (h' f) e''.1 hlt).le
  · simp only [hoth f hf, le_refl]

variable [DecidableEq φ]

/-- x*_m = 𝒜₀ − 1 − Σ_(g≠m) x_g(𝒜₀): attraktiviteten aktør m må ha for at 𝒜₀ er likevekt. -/
noncomputable def xStar (k : ℝ → ℝ) (T : φ → ℝ) (m : φ) (A0 : ℝ) : ℝ :=
  A0 - 1 - ∑ g ∈ univ.erase m, attract k (T g) A0

/-- Ved en ren fusjon (𝒜₀ var likevekt med partene a og b i stedet for m) er
x*_m = x_a + x_b, altså S*_m = S_a + S_b. -/
lemma xStar_merger (T : φ → ℝ) (m : φ) (A0 xa xb : ℝ)
    (h0 : A0 = 1 + ∑ g ∈ univ.erase m, attract k (T g) A0 + xa + xb) :
    xStar k T m A0 = xa + xb := by
  simp only [xStar]; linarith

/-- **Sats B3 (abstrakt).** La aktør m være den fusjonerte, med typer T etter
fusjonen, og 𝒜₀ likevekten før. Med x* = 𝒜₀ − 1 − Σ_(g≠m) x_g(𝒜₀) > 0,
S* = x*/𝒜₀ og φ = T*/T_m, der T* = 𝒜₀ · S*/k(S*), gjelder:

* med typen φ · T_m for m er 𝒜₀ likevekten;
* med typen c · T_m (c > 0) er likevekten 𝒜₁ lik 𝒜₀ hvis og bare hvis c = φ,
  og 𝒜₁ ≥ 𝒜₀ hvis og bare hvis c ≥ φ.

Siden konsumentoverskuddet er stigende i 𝒜, er φ den minste faktoren på m sin
type som holder forbrukerne skadesløse. -/
theorem compensating (hk : ShareKernel k) (T : φ → ℝ) (hT : ∀ f, 0 < T f) (m : φ)
    (A0 : ℝ) (hA0 : 0 < A0) (hx : 0 < xStar k T m A0) :
    IsEq k (Function.update T m (calType k (xStar k T m A0 / A0) A0 / T m * T m)) A0 ∧
    ∀ c, 0 < c → ∀ A1, IsEq k (Function.update T m (c * T m)) A1 →
      (A1 = A0 ↔ c = calType k (xStar k T m A0 / A0) A0 / T m) ∧
      (A0 ≤ A1 ↔ calType k (xStar k T m A0 / A0) A0 / T m ≤ c) := by
  set x := xStar k T m A0 with hxdef
  set Ss := x / A0 with hSs
  set ph := calType k Ss A0 / T m with hph
  have hrest : 0 ≤ ∑ g ∈ univ.erase m, attract k (T g) A0 :=
    Finset.sum_nonneg (fun g _ => (attract_pos hk (hT g) hA0).le)
  have hxlt : x < A0 := by simp only [hxdef, xStar]; linarith
  have hSs0 : 0 < Ss := div_pos hx hA0
  have hSs1 : Ss < 1 := (div_lt_one hA0).mpr hxlt
  have hTs := calType_pos hk hSs0 hSs1 hA0
  have hph0 : 0 < ph := div_pos hTs (hT m)
  have hphT : ph * T m = calType k Ss A0 := by
    have := (hT m).ne'
    simp only [hph]; field_simp
  -- 𝒜₀ er likevekt med typen φ · T_m.
  have heq : IsEq k (Function.update T m (ph * T m)) A0 := by
    refine ⟨hA0, ?_⟩
    rw [← Finset.add_sum_erase _ _ (Finset.mem_univ m)]
    have hm : attract k (Function.update T m (ph * T m) m) A0 = x := by
      rw [Function.update_self, hphT]
      simp only [attract]
      rw [share_eq hk hTs hA0 (calType_foc hk hSs0 hSs1), hSs]
      field_simp
    have ho : ∑ g ∈ univ.erase m, attract k (Function.update T m (ph * T m) g) A0
        = ∑ g ∈ univ.erase m, attract k (T g) A0 :=
      Finset.sum_congr rfl (fun g hg => by rw [Function.update_of_ne (Finset.ne_of_mem_erase hg)])
    rw [hm, ho]
    simp only [hxdef, xStar]
    ring
  refine ⟨heq, ?_⟩
  intro c hc A1 h1
  have hpos : ∀ d, 0 < d → ∀ f, 0 < Function.update T m (d * T m) f := by
    intro d hd f
    by_cases hf : f = m
    · subst hf; rw [Function.update_self]; exact mul_pos hd (hT f)
    · rw [Function.update_of_ne hf]; exact hT f
  have hoth : ∀ d d', ∀ f, f ≠ m →
      Function.update T m (d * T m) f = Function.update T m (d' * T m) f := by
    intro d d' f hf
    rw [Function.update_of_ne hf, Function.update_of_ne hf]
  have hlt1 : c < ph → A1 < A0 := fun h =>
    isEq_lt_of_type_lt hk (hpos c hc) m
      (by simp only [Function.update_self]; exact mul_lt_mul_of_pos_right h (hT m))
      (hoth c ph) h1 heq
  have hlt2 : ph < c → A0 < A1 := fun h =>
    isEq_lt_of_type_lt hk (hpos ph hph0) m
      (by simp only [Function.update_self]; exact mul_lt_mul_of_pos_right h (hT m))
      (hoth ph c) heq h1
  have heq3 : c = ph → A1 = A0 := fun h => by
    subst h; exact isEq_unique hk (hpos _ hph0) h1 heq
  refine ⟨⟨fun h => ?_, heq3⟩, ⟨fun h => ?_, fun h => ?_⟩⟩
  · rcases lt_trichotomy c ph with h' | h' | h'
    · exact absurd h (hlt1 h').ne
    · exact h'
    · exact absurd h (hlt2 h').ne'
  · by_contra h'
    exact absurd h (not_le.mpr (hlt1 (not_le.mp h')))
  · rcases h.lt_or_eq with h' | h'
    · exact (hlt2 h').le
    · exact (heq3 h'.symm).ge

end Equilibrium

/-! ## Logit (tillegg B.2) -/

/-- Logit-kjernen: k(S) = e^{−m} med markup m = 1/(1 − S) (i enheter av 1/α). -/
noncomputable def logitKernel (S : ℝ) : ℝ := exp (-(1 / (1 - S)))

theorem logitKernel_isKernel : ShareKernel logitKernel where
  cont := by
    refine Real.continuous_exp.comp_continuousOn ?_
    refine ContinuousOn.neg (continuousOn_const.div (continuousOn_const.sub continuousOn_id) ?_)
    intro s hs
    exact (sub_pos.mpr hs.2).ne'
  pos := fun _ _ _ => exp_pos _
  anti := by
    intro s t hs hst ht
    simp only [logitKernel]
    exact exp_lt_exp.mpr (neg_lt_neg (one_div_lt_one_div_of_lt (sub_pos.mpr ht) (by linarith)))
  lim := by
    have h1 : Tendsto (fun s : ℝ => 1 - s) (𝓝[<] 1) (𝓝[>] 0) := by
      refine tendsto_nhdsWithin_iff.mpr ⟨?_, eventually_nhdsWithin_of_forall
        (fun s hs => show (0:ℝ) < 1 - s from sub_pos.mpr hs)⟩
      have : Tendsto (fun s : ℝ => 1 - s) (𝓝 1) (𝓝 (1 - 1)) := tendsto_const_nhds.sub tendsto_id
      simpa using this.mono_left nhdsWithin_le_nhds
    have h2 := (tendsto_neg_atTop_atBot.comp (tendsto_inv_nhdsGT_zero.comp h1))
    have h3 := Real.tendsto_exp_atBot.comp h2
    refine h3.congr (fun s => ?_)
    simp [logitKernel, one_div]

/-- Førsteordensbetingelsen i markup-form (del 7.5, steg 2) og i andelsform er
den samme: for m > 1 er T e^{−m} = 𝒜 (1 − 1/m) det samme som at S = 1 − 1/m løser
T · k(S) = 𝒜 · S. Markupen er da m = 1/(1 − S). -/
theorem logit_foc_iff {T A m : ℝ} (hm : 1 < m) :
    T * exp (-m) = A * (1 - 1 / m) ↔ ShareFOC logitKernel T A (1 - 1 / m) := by
  have hm0 : 0 < m := by linarith
  have h1 : 1 / m < 1 := (div_lt_one hm0).mpr hm
  have h2 : 1 / (1 - (1 - 1 / m)) = m := by rw [sub_sub_cancel, one_div_one_div]
  simp only [ShareFOC, logitKernel, h2]
  constructor
  · intro h
    exact ⟨by linarith, by linarith [one_div_pos.mpr hm0], h⟩
  · exact fun h => h.2.2

/-- Logit-typen fra kalibreringen er artikkelens T = S · 𝒜 · e^{1/(1−S)}. -/
lemma logit_calType (S A : ℝ) : calType logitKernel S A = S * A * exp (1 / (1 - S)) := by
  simp only [calType, logitKernel, exp_neg, div_inv_eq_mul]
  ring

/-- **Sats B2, kalibrering i logit.** Gitt S_f > 0 og S₀ > 0 med S₀ + Σ S_f = 1
er T_f = S_f · 𝒜₀ · e^{m_f} med 𝒜₀ = 1/S₀ og m_f = 1/(1 − S_f) den eneste
positive typevektoren som gjør de observerte andelene til en likevekt. -/
theorem logit_calibration {φ : Type*} [Fintype φ] (S : φ → ℝ) (S0 : ℝ)
    (hS : ∀ f, 0 < S f) (hS0 : 0 < S0) (hsum : S0 + ∑ f, S f = 1) :
    IsEq logitKernel (fun f => S f * (1 / S0) * exp (1 / (1 - S f))) (1 / S0) ∧
    (∀ f, share logitKernel (S f * (1 / S0) * exp (1 / (1 - S f))) (1 / S0) = S f) ∧
    ∀ (T : φ → ℝ) (A : ℝ), (∀ f, 0 < T f) → IsEq logitKernel T A → 1 / A = S0 →
      (∀ f, share logitKernel (T f) A = S f) →
      T = fun f => S f * (1 / S0) * exp (1 / (1 - S f)) := by
  obtain ⟨_, h1, h2, h3⟩ := calibration logitKernel_isKernel S S0 hS hS0 hsum
  simp only [logit_calType] at h1 h2 h3
  exact ⟨h1, h2, h3⟩

/-- En lik kostnadsreduksjon Δc på alle produktene til en aktør ganger typen
T = Σ_j e^{α(v_j − c_j)} med e^{α·Δc}. -/
lemma logit_type_shift {ι : Type*} (J : Finset ι) (v c : ι → ℝ) (α Δc : ℝ) :
    ∑ j ∈ J, exp (α * (v j - (c j - Δc))) = exp (α * Δc) * ∑ j ∈ J, exp (α * (v j - c j)) := by
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  rw [← exp_add]; ring_nf

/-- **Sats B3 (logit).** La m være den fusjonerte aktøren, T typene etter fusjonen
og 𝒜₀ likevekten før. Med x* = 𝒜₀ − 1 − Σ_(g≠m) x_g(𝒜₀) > 0, S* = x*/𝒜₀ og
φ = x* · e^{1/(1−S*)} / T_m gjelder for en lik kostnadsreduksjon Δc på alle m sine
produkter (typen blir e^{α·Δc} · T_m) og den nye likevekten 𝒜₁:

* 𝒜₁ = 𝒜₀ hvis og bare hvis α·Δc = ln φ;
* CS₁ = (1/α) ln 𝒜₁ ≥ CS₀ hvis og bare hvis α·Δc ≥ ln φ.

Med α·Δc = ln φ er 𝒜₀ en likevekt. -/
theorem logit_compensating {φ : Type*} [Fintype φ] [DecidableEq φ] (T : φ → ℝ)
    (hT : ∀ f, 0 < T f) (m : φ) (A0 α : ℝ) (hA0 : 0 < A0) (hα : 0 < α)
    (hx : 0 < xStar logitKernel T m A0) :
    let x := xStar logitKernel T m A0
    let ph := x * exp (1 / (1 - x / A0)) / T m
    0 < ph ∧
    IsEq logitKernel (Function.update T m (exp (log ph) * T m)) A0 ∧
    ∀ Δc A1, IsEq logitKernel (Function.update T m (exp (α * Δc) * T m)) A1 →
      (A1 = A0 ↔ α * Δc = log ph) ∧
      ((1 / α) * log A0 ≤ (1 / α) * log A1 ↔ log ph ≤ α * Δc) := by
  intro x ph
  obtain ⟨h1, h2⟩ := compensating logitKernel_isKernel T hT m A0 hA0 hx
  have hph : calType logitKernel (x / A0) A0 / T m = ph := by
    simp only [logit_calType, ph]; field_simp
  rw [hph] at h1 h2
  have hph0 : 0 < ph := by
    have hTs := calType_pos logitKernel_isKernel (div_pos hx hA0)
      ((div_lt_one hA0).mpr (by
        have : 0 ≤ ∑ g ∈ univ.erase m, attract logitKernel (T g) A0 :=
          Finset.sum_nonneg (fun g _ => (attract_pos logitKernel_isKernel (hT g) hA0).le)
        simp only [xStar]; linarith)) hA0
    rw [← hph]; exact div_pos hTs (hT m)
  refine ⟨hph0, by rw [exp_log hph0]; exact h1, ?_⟩
  intro Δc A1 hA1
  obtain ⟨e1, e2⟩ := h2 _ (exp_pos _) A1 hA1
  have hA1 : 0 < A1 := hA1.1
  refine ⟨e1.trans ⟨fun h => by rw [← h, log_exp], fun h => by rw [h, exp_log hph0]⟩, ?_⟩
  rw [mul_le_mul_iff_of_pos_left (one_div_pos.mpr hα), log_le_log_iff hA0 hA1, e2,
    log_le_iff_le_exp hph0]

/-! ## CES (tillegg B.3) -/

/-- CES-Lerner-indeksen L(S) = 1/(σ − (σ − 1) S). -/
noncomputable def cesLerner (σ S : ℝ) : ℝ := 1 / (σ - (σ - 1) * S)

/-- CES-kjernen: k(S) = (1 − L(S))^{σ−1}. -/
noncomputable def cesKernel (σ S : ℝ) : ℝ := (1 - cesLerner σ S) ^ (σ - 1)

lemma ces_den_pos {σ S : ℝ} (hσ : 1 < σ) (hS : S < 1) : 1 < σ - (σ - 1) * S := by
  nlinarith

lemma cesLerner_lt_one {σ S : ℝ} (hσ : 1 < σ) (hS : S < 1) : cesLerner σ S < 1 := by
  simp only [cesLerner]
  rw [div_lt_one (by linarith [ces_den_pos hσ hS])]
  exact ces_den_pos hσ hS

theorem cesKernel_isKernel {σ : ℝ} (hσ : 1 < σ) : ShareKernel (cesKernel σ) where
  cont := by
    refine ContinuousOn.rpow_const ?_ (fun _ _ => Or.inr (by linarith))
    refine continuousOn_const.sub (continuousOn_const.div
      (continuousOn_const.sub (continuousOn_const.mul continuousOn_id)) ?_)
    intro s hs
    exact (lt_trans one_pos (ces_den_pos hσ hs.2)).ne'
  pos := fun s _ hs => rpow_pos_of_pos (sub_pos.mpr (cesLerner_lt_one hσ hs)) _
  anti := by
    intro s t hs hst ht
    have hdt := ces_den_pos hσ ht
    have hL : cesLerner σ s < cesLerner σ t := by
      simp only [cesLerner]
      exact one_div_lt_one_div_of_lt (by linarith) (by nlinarith)
    exact rpow_lt_rpow (sub_pos.mpr (cesLerner_lt_one hσ ht)).le (by linarith) (by linarith)
  lim := by
    have hc : ContinuousAt (fun s : ℝ => 1 - 1 / (σ - (σ - 1) * s)) 1 := by
      refine continuousAt_const.sub (continuousAt_const.div
        (continuousAt_const.sub (continuousAt_const.mul continuousAt_id)) ?_)
      have hden : σ - (σ - 1) * (1 : ℝ) ≠ 0 := by ring_nf; exact one_ne_zero
      exact hden
    have ht := (hc.tendsto.mono_left (nhdsWithin_le_nhds (s := Iio 1))).rpow_const
      (p := σ - 1) (Or.inr (by linarith))
    have h0 : (1 - 1 / (σ - (σ - 1) * 1)) ^ (σ - 1) = 0 := by
      rw [show σ - (σ - 1) * 1 = 1 by ring]
      simp only [div_one, sub_self]
      exact zero_rpow (by linarith)
    rw [h0] at ht
    exact ht

/-- **Kalibrering i CES (tillegg B.3).** Med H₀ = 1/S₀, L_f = 1/(σ − (σ − 1) S_f)
er T_f = S_f · H₀ / (1 − L_f)^{σ−1} den eneste positive typevektoren som gjør de
observerte andelene til en likevekt. -/
theorem ces_calibration {φ : Type*} [Fintype φ] {σ : ℝ} (hσ : 1 < σ) (S : φ → ℝ) (S0 : ℝ)
    (hS : ∀ f, 0 < S f) (hS0 : 0 < S0) (hsum : S0 + ∑ f, S f = 1) :
    IsEq (cesKernel σ) (fun f => S f * (1 / S0) / (1 - cesLerner σ (S f)) ^ (σ - 1)) (1 / S0) ∧
    (∀ f, share (cesKernel σ) (S f * (1 / S0) / (1 - cesLerner σ (S f)) ^ (σ - 1)) (1 / S0)
      = S f) ∧
    ∀ (T : φ → ℝ) (H : ℝ), (∀ f, 0 < T f) → IsEq (cesKernel σ) T H → 1 / H = S0 →
      (∀ f, share (cesKernel σ) (T f) H = S f) →
      T = fun f => S f * (1 / S0) / (1 - cesLerner σ (S f)) ^ (σ - 1) := by
  have e : ∀ S A, calType (cesKernel σ) S A = S * A / (1 - cesLerner σ S) ^ (σ - 1) := by
    intro S A; simp only [calType, cesKernel]; ring
  obtain ⟨_, h1, h2, h3⟩ := calibration (cesKernel_isKernel hσ) S S0 hS hS0 hsum
  simp only [e] at h1 h2 h3
  exact ⟨h1, h2, h3⟩

/-- En proporsjonal kostnadsreduksjon δ ganger typen T = Σ a_j c_j^{1−σ} med (1 − δ)^{1−σ}. -/
lemma ces_type_shift {ι : Type*} (J : Finset ι) (a c : ι → ℝ) (σ δ : ℝ) (hc : ∀ j, 0 ≤ c j)
    (hδ : δ ≤ 1) :
    ∑ j ∈ J, a j * ((1 - δ) * c j) ^ (1 - σ) =
      (1 - δ) ^ (1 - σ) * ∑ j ∈ J, a j * c j ^ (1 - σ) := by
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  rw [mul_rpow (by linarith) (hc j)]; ring

/-- (1 − δ)^{1−σ} = φ hvis og bare hvis δ = 1 − φ^{−1/(σ−1)}, og (1 − δ)^{1−σ} ≥ φ hvis
og bare hvis δ ≥ 1 − φ^{−1/(σ−1)}. -/
lemma ces_delta_iff {σ ph δ : ℝ} (hσ : 1 < σ) (hph : 0 < ph) (hδ : δ < 1) :
    ((1 - δ) ^ (1 - σ) = ph ↔ δ = 1 - ph ^ (-1 / (σ - 1))) ∧
    (ph ≤ (1 - δ) ^ (1 - σ) ↔ 1 - ph ^ (-1 / (σ - 1)) ≤ δ) := by
  have hu : 0 < 1 - δ := by linarith
  set w := ph ^ (-1 / (σ - 1)) with hw
  have hw0 : 0 < w := rpow_pos_of_pos hph _
  have hσ1 : σ - 1 ≠ 0 := by linarith
  have hwph : w ^ (1 - σ) = ph := by
    rw [hw, ← rpow_mul hph.le]
    have : -1 / (σ - 1) * (1 - σ) = 1 := by field_simp; ring
    rw [this, rpow_one]
  have hneg : 1 - σ < 0 := by linarith
  -- x ↦ x^{1−σ} er strengt avtakende på (0, ∞).
  have key : ∀ x y : ℝ, 0 < x → 0 < y → (x ^ (1 - σ) ≤ y ^ (1 - σ) ↔ y ≤ x) := by
    intro x y hx hy
    constructor
    · intro h
      by_contra h'
      exact absurd h (not_le.mpr (rpow_lt_rpow_of_neg hx (not_le.mp h') hneg))
    · intro h
      exact rpow_le_rpow_of_nonpos hy h hneg.le
  rw [← hwph]
  constructor
  · constructor
    · intro h
      have := (key _ _ hu hw0).mp h.le
      have := (key _ _ hw0 hu).mp h.ge
      linarith
    · intro h
      rw [show 1 - δ = w by linarith]
  · rw [key _ _ hw0 hu]
    constructor <;> intro h <;> linarith

/-- **Sats B3 for CES (tillegg B.3).** La m være den fusjonerte aktøren, T typene
etter fusjonen og H₀ likevekten før. Med S*_m = 1 − 1/H₀ − Σ_(g≠m) S_g(H₀) > 0,
L* = L(S*), T* = H₀ · S*/(1 − L*)^{σ−1} og φ = T*/T_m gjelder for en proporsjonal
kostnadsreduksjon δ < 1 på alle m sine produkter (typen blir (1 − δ)^{1−σ} T_m) og
den nye likevekten H₁:

* H₁ = H₀ hvis og bare hvis δ = 1 − φ^{−1/(σ−1)};
* H₁ ≥ H₀ (forbrukerne skadesløse, siden ln V = ln Y + ln H/(σ − 1) + konstant)
  hvis og bare hvis δ ≥ 1 − φ^{−1/(σ−1)}. -/
theorem ces_compensating {φ : Type*} [Fintype φ] [DecidableEq φ] {σ : ℝ} (hσ : 1 < σ)
    (T : φ → ℝ) (hT : ∀ f, 0 < T f) (m : φ) (H0 : ℝ) (hH0 : 0 < H0)
    (hS : 0 < 1 - 1 / H0 - ∑ g ∈ univ.erase m, share (cesKernel σ) (T g) H0) :
    let Ss := 1 - 1 / H0 - ∑ g ∈ univ.erase m, share (cesKernel σ) (T g) H0
    let ph := H0 * Ss / (1 - cesLerner σ Ss) ^ (σ - 1) / T m
    0 < ph ∧
    ∀ δ, δ < 1 → ∀ H1, IsEq (cesKernel σ) (Function.update T m ((1 - δ) ^ (1 - σ) * T m)) H1 →
      (H1 = H0 ↔ δ = 1 - ph ^ (-1 / (σ - 1))) ∧
      (H0 ≤ H1 ↔ 1 - ph ^ (-1 / (σ - 1)) ≤ δ) := by
  intro Ss ph
  have hk := cesKernel_isKernel hσ
  have hxS : xStar (cesKernel σ) T m H0 / H0 = Ss := by
    simp only [xStar, attract, Ss, ← Finset.mul_sum]
    field_simp
  have hx : 0 < xStar (cesKernel σ) T m H0 := by
    have e : xStar (cesKernel σ) T m H0 = Ss * H0 := by rw [← hxS]; field_simp
    rw [e]; exact mul_pos hS hH0
  obtain ⟨_, h2⟩ := compensating hk T hT m H0 hH0 hx
  have hph : calType (cesKernel σ) (xStar (cesKernel σ) T m H0 / H0) H0 / T m = ph := by
    rw [hxS]; simp only [calType, cesKernel, ph]
  rw [hph] at h2
  have hSs1 : Ss < 1 := by
    have : 0 ≤ ∑ g ∈ univ.erase m, share (cesKernel σ) (T g) H0 :=
      Finset.sum_nonneg (fun g _ => (share_spec hk (hT g) hH0).1.le)
    have : 0 < 1 / H0 := one_div_pos.mpr hH0
    simp only [Ss]; linarith
  have hph0 : 0 < ph := by
    rw [← hph, hxS]; exact div_pos (calType_pos hk hS hSs1 hH0) (hT m)
  refine ⟨hph0, fun δ hδ H1 hH1 => ?_⟩
  obtain ⟨e1, e2⟩ := h2 _ (rpow_pos_of_pos (by linarith) _) H1 hH1
  obtain ⟨d1, d2⟩ := ces_delta_iff hσ hph0 hδ
  exact ⟨e1.trans d1, e2.trans d2⟩

/-! ## Cournot med konstant elastisitet: kalibrering (tillegg B.1) -/

/-- Med P₀ = Q₀ = 1 og etterspørsel Q = P^{−ε} er invers etterspørsel P = Q^{−1/ε}.
Aktør i med andel s og rivaler som produserer 1 − s har profitt
π(q) = q · (q + 1 − s)^{−1/ε} − c · q, og den deriverte i q = s er 1 − s/ε − c. -/
theorem cournot_profit_deriv (s c ε : ℝ) :
    HasDerivAt (fun q => q * (q + (1 - s)) ^ (-1 / ε) - c * q) (1 - s / ε - c) s := by
  have hb : HasDerivAt (fun q : ℝ => q + (1 - s)) 1 s := (hasDerivAt_id s).add_const _
  have hpow := hb.rpow_const (p := -1 / ε) (Or.inl (by ring_nf; exact one_ne_zero))
  have h : HasDerivAt (fun q => q * (q + (1 - s)) ^ (-1 / ε) - c * q)
      (1 * (s + (1 - s)) ^ (-1 / ε) + s * (1 * (-1 / ε) * (s + (1 - s)) ^ (-1 / ε - 1)) - c * 1)
      s := ((hasDerivAt_id s).mul hpow).sub ((hasDerivAt_id s).const_mul c)
  refine h.congr_deriv ?_
  simp only [add_sub_cancel, one_rpow]
  ring

/-- **Kalibrering i B.1.** Førsteordensbetingelsen (deriverte lik null i q = s)
holder hvis og bare hvis c = 1 − s/ε, og kostnaden er positiv hvis og bare hvis
s < ε. -/
theorem cournot_calibration (s c ε : ℝ) (hε : 0 < ε) :
    (HasDerivAt (fun q => q * (q + (1 - s)) ^ (-1 / ε) - c * q) 0 s ↔ c = 1 - s / ε) ∧
    (0 < 1 - s / ε ↔ s < ε) := by
  refine ⟨⟨fun h => ?_, fun h => ?_⟩, ?_⟩
  · have := (cournot_profit_deriv s c ε).unique h
    linarith
  · have := cournot_profit_deriv s c ε
    rwa [show 1 - s / ε - c = 0 by rw [h]; ring] at this
  · rw [sub_pos, div_lt_one hε]

/-- Kalibrerte kostnader summerer til n − 1/ε når andelene summerer til 1
(brukt i beviset for sats B1). -/
lemma cournot_cost_sum {ι : Type*} [Fintype ι] (s : ι → ℝ) (ε : ℝ) (hs : ∑ i, s i = 1) :
    ∑ i, (1 - s i / ε) = Fintype.card ι - 1 / ε := by
  rw [Finset.sum_sub_distrib, ← Finset.sum_div, hs]
  simp

/-! ## Elastisiteter i kalibreringen (tillegg B.2 og B.3) -/

/-- **Logit, B.2.** Er aktørenes egenpriselastisitet α · p̄ · (1 − S_f) med felles pris
p̄, og ε det andelsvektede snittet, er 1/α = p̄ (1 − s̄)/ε med s̄ = Σ S_f²/Σ S_f. -/
theorem logit_alpha_calibration {φ : Type*} [Fintype φ] (S : φ → ℝ) (α p ε : ℝ)
    (hα : α ≠ 0) (hε : ε ≠ 0) (hS : 0 < ∑ f, S f)
    (hdef : ε = (∑ f, S f * (α * p * (1 - S f))) / ∑ f, S f) :
    1 / α = p * (1 - (∑ f, S f ^ 2) / ∑ f, S f) / ε := by
  have he : ε = α * p * (1 - (∑ f, S f ^ 2) / ∑ f, S f) := by
    rw [hdef]
    have : ∑ f, S f * (α * p * (1 - S f)) = α * p * (∑ f, S f - ∑ f, S f ^ 2) := by
      rw [← Finset.sum_sub_distrib, Finset.mul_sum]
      exact Finset.sum_congr rfl (fun f _ => by ring)
    rw [this]; field_simp
  have hp : p * (1 - (∑ f, S f ^ 2) / ∑ f, S f) ≠ 0 := by
    intro h; apply hε; rw [he, mul_assoc, h, mul_zero]
  rw [he, mul_assoc, div_mul_cancel_right₀ hp, one_div]

/-- **CES, B.3.** Er aktørenes elastisitet e_f = σ − (σ − 1) S_f og ε det andelsvektede
snittet, er σ = (ε − s̄)/(1 − s̄). -/
theorem ces_sigma_calibration {φ : Type*} [Fintype φ] (S : φ → ℝ) (σ ε : ℝ)
    (hS : 0 < ∑ f, S f) (hs : (∑ f, S f ^ 2) / ∑ f, S f ≠ 1)
    (hdef : ε = (∑ f, S f * (σ - (σ - 1) * S f)) / ∑ f, S f) :
    σ = (ε - (∑ f, S f ^ 2) / ∑ f, S f) / (1 - (∑ f, S f ^ 2) / ∑ f, S f) := by
  have he : ε = σ - (σ - 1) * ((∑ f, S f ^ 2) / ∑ f, S f) := by
    rw [hdef]
    have : ∑ f, S f * (σ - (σ - 1) * S f) = σ * ∑ f, S f - (σ - 1) * ∑ f, S f ^ 2 := by
      rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
      exact Finset.sum_congr rfl (fun f _ => by ring)
    rw [this]; field_simp
  have h1 : 1 - (∑ f, S f ^ 2) / ∑ f, S f ≠ 0 := sub_ne_zero.mpr (Ne.symm hs)
  rw [he, eq_div_iff h1]; ring

/-- Logit: ved en lik prisøkning t på alle aktørens produkter er andelen
S(t) = W e^{−αt}/(R + W e^{−αt}), og dS/dt = −α S (1 − S). Elastisiteten ved pris p
er dermed α · p · (1 − S). -/
theorem logit_share_deriv (W R α t : ℝ) (hW : 0 < W) (hR : 0 < R) :
    HasDerivAt (fun t => W * exp (-(α * t)) / (R + W * exp (-(α * t))))
      (-α * (W * exp (-(α * t)) / (R + W * exp (-(α * t)))) *
        (1 - W * exp (-(α * t)) / (R + W * exp (-(α * t))))) t := by
  have hE : HasDerivAt (fun t => W * exp (-(α * t))) (W * (exp (-(α * t)) * (-(α * 1)))) t :=
    (((hasDerivAt_id t).const_mul α).neg.exp).const_mul W
  have hD : R + W * exp (-(α * t)) ≠ 0 := by positivity
  convert hE.div (hE.const_add R) hD using 1
  field_simp
  ring

/-- CES: ved en proporsjonal prisendring t på alle aktørens produkter er
kvantumet q(t) = b t^{−σ} Y/(R + a t^{1−σ}) (b og a er summer over aktørens
produkter), og elastisiteten −t q'/q er
σ − (σ − 1) S med S = a t^{1−σ}/(R + a t^{1−σ}). -/
theorem ces_quantity_deriv (a b R Y σ t : ℝ) (ha : 0 < a) (hR : 0 < R) (ht : 0 < t) :
    HasDerivAt (fun t => b * t ^ (-σ) * Y / (R + a * t ^ (1 - σ)))
      (-(b * t ^ (-σ) * Y / (R + a * t ^ (1 - σ))) / t *
        (σ - (σ - 1) * (a * t ^ (1 - σ) / (R + a * t ^ (1 - σ))))) t := by
  have h1 : HasDerivAt (fun t => t ^ (-σ)) (-σ * t ^ (-σ - 1)) t :=
    hasDerivAt_rpow_const (Or.inl ht.ne')
  have h2 : HasDerivAt (fun t => t ^ (1 - σ)) ((1 - σ) * t ^ (1 - σ - 1)) t :=
    hasDerivAt_rpow_const (Or.inl ht.ne')
  have hD : R + a * t ^ (1 - σ) ≠ 0 := by positivity
  have e1 : t ^ (-σ - 1) = t ^ (-σ) / t := rpow_sub_one ht.ne' _
  have e2 : t ^ (1 - σ - 1) = t ^ (-σ) := by ring_nf
  have e3 : t ^ (1 - σ) = t * t ^ (-σ) := by
    rw [show 1 - σ = 1 + -σ by ring, rpow_add ht, rpow_one]
  convert ((h1.const_mul b).mul_const Y).div (h2.const_mul a |>.const_add R) hD using 1
  rw [e1, e2, e3]
  have : 0 < t ^ (-σ) := rpow_pos_of_pos ht _
  have hD' : R + a * (t * t ^ (-σ)) ≠ 0 := by positivity
  field_simp
  ring

/-! ## Markup-formlene: førsteordensbetingelsene (del 4.1 og 7.5, steg 1) -/

/-- **Logit, steg 1.** Førsteordensbetingelsene 1 − α μ_j + α Σ_(k∈J_f) μ_k S_k = 0 for
alle produktene til aktøren holder hvis og bare hvis alle har markupen
μ = 1/(α (1 − S_f)), S_f = Σ_(k∈J_f) S_k. -/
theorem logit_foc_common_markup {ι : Type*} (J : Finset ι) (S μ : ι → ℝ) (α : ℝ)
    (hα : 0 < α) (hS : ∑ k ∈ J, S k < 1) :
    (∀ j ∈ J, 1 - α * μ j + α * ∑ k ∈ J, μ k * S k = 0) ↔
      ∀ j ∈ J, μ j = 1 / (α * (1 - ∑ k ∈ J, S k)) := by
  set Sf := ∑ k ∈ J, S k
  have h1 : 0 < 1 - Sf := by linarith
  constructor
  · intro h
    set B := ∑ k ∈ J, μ k * S k with hBdef
    have hμ : ∀ j ∈ J, μ j = (1 + α * B) / α := by
      intro j hj; have := h j hj; field_simp; linarith
    have hB : B = (1 + α * B) / α * Sf := by
      rw [hBdef, Finset.mul_sum]
      exact Finset.sum_congr rfl (fun k hk => by rw [hμ k hk])
    intro j hj
    rw [hμ j hj]
    have hB2 : B * α = (1 + α * B) * Sf := by
      calc B * α = (1 + α * B) / α * Sf * α := by rw [← hB]
        _ = (1 + α * B) * Sf := by field_simp
    have hB' : B * α * (1 - Sf) = Sf := by linear_combination hB2
    rw [div_eq_div_iff hα.ne' (by positivity)]
    linear_combination α * hB'
  · intro h j hj
    have hsum : ∑ k ∈ J, μ k * S k = 1 / (α * (1 - Sf)) * Sf := by
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl (fun k hk => by rw [h k hk])
    rw [hsum, h j hj]
    field_simp
    ring

/-- **CES, del 7.5.** Førsteordensbetingelsene 1 − σ L_j + (σ − 1) Σ_(k∈J_f) L_k S_k = 0
holder hvis og bare hvis alle produktene har Lerner-indeksen
L = 1/(σ − (σ − 1) S_f). -/
theorem ces_foc_common_lerner {ι : Type*} (J : Finset ι) (S L : ι → ℝ) (σ : ℝ)
    (hσ : 1 < σ) (hS : ∑ k ∈ J, S k < 1) :
    (∀ j ∈ J, 1 - σ * L j + (σ - 1) * ∑ k ∈ J, L k * S k = 0) ↔
      ∀ j ∈ J, L j = cesLerner σ (∑ k ∈ J, S k) := by
  set Sf := ∑ k ∈ J, S k
  have hd := ces_den_pos hσ hS
  have hσ0 : σ ≠ 0 := by linarith
  simp only [cesLerner]
  constructor
  · intro h
    set B := ∑ k ∈ J, L k * S k with hBdef
    have hL : ∀ j ∈ J, L j = (1 + (σ - 1) * B) / σ := by
      intro j hj; have := h j hj; field_simp; linarith
    have hB : B = (1 + (σ - 1) * B) / σ * Sf := by
      rw [hBdef, Finset.mul_sum]
      exact Finset.sum_congr rfl (fun k hk => by rw [hL k hk])
    intro j hj
    rw [hL j hj]
    have hB2 : B * σ = (1 + (σ - 1) * B) * Sf := by
      calc B * σ = (1 + (σ - 1) * B) / σ * Sf * σ := by rw [← hB]
        _ = (1 + (σ - 1) * B) * Sf := by field_simp
    have hB' : B * (σ - (σ - 1) * Sf) = Sf := by linear_combination hB2
    have hd0 : σ - (σ - 1) * Sf ≠ 0 := by linarith
    rw [div_eq_div_iff hσ0 hd0]
    linear_combination (σ - 1) * hB'
  · intro h j hj
    have hsum : ∑ k ∈ J, L k * S k = 1 / (σ - (σ - 1) * Sf) * Sf := by
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl (fun k hk => by rw [h k hk])
    rw [hsum, h j hj]
    have hd0 : σ - (σ - 1) * Sf ≠ 0 := by linarith
    field_simp
    ring

/-- Logit, profitten som funksjon av prisen t på produkt j, med de andre prisene
faste: Π(t) = ((t − c) E(t) + K)/(B + E(t)), E(t) = e^{α(v − t)}. Den deriverte er
S_j · (1 − α (t − c) + α Π(t)), der S_j = E/(B + E) og Π = Σ_(k∈J_f) μ_k S_k. -/
lemma logit_foc_deriv_1d (α v c B K t : ℝ) (hB : 0 < B) :
    HasDerivAt (fun t => ((t - c) * exp (α * (v - t)) + K) / (B + exp (α * (v - t))))
      (exp (α * (v - t)) / (B + exp (α * (v - t))) *
        (1 - α * (t - c) +
          α * (((t - c) * exp (α * (v - t)) + K) / (B + exp (α * (v - t)))))) t := by
  have hE : HasDerivAt (fun t => exp (α * (v - t))) (exp (α * (v - t)) * (α * -1)) t :=
    ((hasDerivAt_id' t).const_sub v |>.const_mul α).exp
  have hN := (((hasDerivAt_id' t).sub_const c).mul hE).add_const K
  have hD := hE.const_add B
  have hpos : 0 < B + exp (α * (v - t)) := by positivity
  convert hN.div hD hpos.ne' using 1
  simp only [Pi.mul_apply]
  field_simp
  ring

/-- **Logit, førsteordensbetingelsen (del 7.5, steg 1).** I modellen med aggregat
𝒜(p) = 1 + Σ_k e^{α(v_k − p_k)} og andeler S_k = e^{α(v_k − p_k)}/𝒜 er den partielle
deriverte av aktørens profitt Σ_(k∈J_f) (p_k − c_k) S_k med hensyn på p_j lik
S_j · (1 − α (p_j − c_j) + α Σ_(k∈J_f) (p_k − c_k) S_k). -/
theorem logit_foc_deriv {ι : Type*} [Fintype ι] [DecidableEq ι] (J : Finset ι) (j : ι)
    (hj : j ∈ J) (v c p : ι → ℝ) (α : ℝ) :
    let A : (ι → ℝ) → ℝ := fun q => 1 + ∑ k, exp (α * (v k - q k))
    let Sh : (ι → ℝ) → ι → ℝ := fun q k => exp (α * (v k - q k)) / A q
    HasDerivAt (fun t => ∑ k ∈ J, (Function.update p j t k - c k) * Sh (Function.update p j t) k)
      (Sh p j * (1 - α * (p j - c j) + α * ∑ k ∈ J, (p k - c k) * Sh p k)) (p j) := by
  intro A Sh
  set B := 1 + ∑ k ∈ univ.erase j, exp (α * (v k - p k)) with hBdef
  set K := ∑ k ∈ J.erase j, (p k - c k) * exp (α * (v k - p k)) with hKdef
  have hB : 0 < B := by
    have : 0 ≤ ∑ k ∈ univ.erase j, exp (α * (v k - p k)) :=
      Finset.sum_nonneg (fun k _ => (exp_pos _).le)
    linarith
  have hA : ∀ t, A (Function.update p j t) = B + exp (α * (v j - t)) := by
    intro t
    simp only [A, hBdef]
    rw [← Finset.add_sum_erase _ _ (Finset.mem_univ j), Function.update_self]
    rw [Finset.sum_congr rfl (fun k hk => by
      rw [Function.update_of_ne (Finset.ne_of_mem_erase hk)])]
    ring
  have hN : ∀ t, ∑ k ∈ J, (Function.update p j t k - c k) * Sh (Function.update p j t) k
      = ((t - c j) * exp (α * (v j - t)) + K) / (B + exp (α * (v j - t))) := by
    intro t
    simp only [Sh, hA, mul_div_assoc']
    rw [← Finset.sum_div, ← Finset.add_sum_erase _ _ hj, Function.update_self]
    rw [Finset.sum_congr rfl (fun k hk => by
      rw [Function.update_of_ne (Finset.ne_of_mem_erase hk)])]
  have hf := funext hN
  rw [hf]
  have hSj : Sh p j = exp (α * (v j - p j)) / (B + exp (α * (v j - p j))) := by
    have := hA (p j)
    rw [Function.update_eq_self] at this
    simp only [Sh, this]
  have hP := hN (p j)
  rw [Function.update_eq_self] at hP
  rw [hSj, hP]
  exact logit_foc_deriv_1d α (v j) (c j) B K (p j) hB

/-- CES, profitten som funksjon av prisen t på produkt j, med de andre prisene
faste: Π(t) = ((t − c) a t^{−σ} Y + K)/(B + a t^{1−σ}). Den deriverte er
(s_j Y / t) · (1 − σ L_j + (σ − 1) Π(t)/Y), der s_j = a t^{1−σ}/(B + a t^{1−σ}),
L_j = (t − c)/t og Π/Y = Σ_(k∈J_f) L_k s_k. -/
lemma ces_foc_deriv_1d (σ a c B K Y t : ℝ) (ha : 0 < a) (hB : 0 < B) (hY : 0 < Y) (ht : 0 < t) :
    HasDerivAt (fun t => ((t - c) * (a * t ^ (-σ) * Y) + K) / (B + a * t ^ (1 - σ)))
      (a * t ^ (1 - σ) / (B + a * t ^ (1 - σ)) * Y / t *
        (1 - σ * ((t - c) / t) + (σ - 1) *
          ((((t - c) * (a * t ^ (-σ) * Y) + K) / (B + a * t ^ (1 - σ))) / Y))) t := by
  have h1 : HasDerivAt (fun t => t ^ (-σ)) (-σ * t ^ (-σ - 1)) t :=
    hasDerivAt_rpow_const (Or.inl ht.ne')
  have h2 : HasDerivAt (fun t => t ^ (1 - σ)) ((1 - σ) * t ^ (1 - σ - 1)) t :=
    hasDerivAt_rpow_const (Or.inl ht.ne')
  have hN := (((hasDerivAt_id' t).sub_const c).mul ((h1.const_mul a).mul_const Y)).add_const K
  have hD := (h2.const_mul a).const_add B
  have e1 : t ^ (-σ - 1) = t ^ (-σ) / t := rpow_sub_one ht.ne' _
  have e2 : t ^ (1 - σ - 1) = t ^ (-σ) := by ring_nf
  have e3 : t ^ (1 - σ) = t * t ^ (-σ) := by
    rw [show 1 - σ = 1 + -σ by ring, rpow_add ht, rpow_one]
  have hpos : 0 < B + a * t ^ (1 - σ) := by positivity
  convert hN.div hD hpos.ne' using 1
  simp only [Pi.mul_apply]
  rw [e1, e2, e3]
  have : 0 < t ^ (-σ) := rpow_pos_of_pos ht _
  have hD' : B + a * (t * t ^ (-σ)) ≠ 0 := by positivity
  field_simp
  ring

/-! ## Beste respons i multiprodukt-logit -/

/-- Profitten til en aktør med produktene J, typevekter w_j = e^{α(v_j − c_j)} og
markuper μ_j, når rivalene (og utenforalternativet) bidrar med R til aggregatet:
Π = Σ_j μ_j w_j e^{−α μ_j} / (R + Σ_j w_j e^{−α μ_j}). -/
noncomputable def logitProfit {ι : Type*} (J : Finset ι) (w : ι → ℝ) (α R : ℝ) (μ : ι → ℝ) : ℝ :=
  (∑ j ∈ J, μ j * (w j * exp (-(α * μ j)))) / (R + ∑ j ∈ J, w j * exp (-(α * μ j)))

/-- Gitt summen Y = Σ_j w_j e^{−α μ_j} er Σ_j μ_j w_j e^{−α μ_j} ≤ (Y/α) ln(W/Y): en
felles markup med samme Y gir minst like høy profitt. -/
lemma logit_common_markup_better {ι : Type*} (J : Finset ι) (w μ : ι → ℝ) (α : ℝ)
    (hw : ∀ j ∈ J, 0 < w j) (hJ : J.Nonempty) :
    α * ∑ j ∈ J, μ j * (w j * exp (-(α * μ j))) ≤
      (∑ j ∈ J, w j * exp (-(α * μ j))) *
        log ((∑ j ∈ J, w j) / ∑ j ∈ J, w j * exp (-(α * μ j))) := by
  set Y := ∑ j ∈ J, w j * exp (-(α * μ j)) with hYdef
  set W := ∑ j ∈ J, w j with hWdef
  have hY : 0 < Y := Finset.sum_pos (fun j hj => mul_pos (hw j hj) (exp_pos _)) hJ
  have hW : 0 < W := Finset.sum_pos hw hJ
  set L := log (W / Y)
  have heL : exp L = W / Y := exp_log (div_pos hW hY)
  have key : ∀ j ∈ J, w j * exp (-(α * μ j)) * (α * μ j - L) ≤
      w j * Y / W - w j * exp (-(α * μ j)) := by
    intro j hj
    have h := add_one_le_exp (α * μ j - L)
    have hy : 0 < w j * exp (-(α * μ j)) := mul_pos (hw j hj) (exp_pos _)
    have he : w j * exp (-(α * μ j)) * exp (α * μ j - L) = w j * Y / W := by
      rw [mul_assoc, ← exp_add, show -(α * μ j) + (α * μ j - L) = -L by ring, exp_neg, heL]
      field_simp
    nlinarith [mul_le_mul_of_nonneg_left h hy.le]
  have hsum := Finset.sum_le_sum key
  have hz : ∑ j ∈ J, (w j * Y / W - w j * exp (-(α * μ j))) = 0 := by
    rw [Finset.sum_sub_distrib, ← Finset.sum_div, ← Finset.sum_mul, ← hWdef, ← hYdef]
    field_simp; ring
  rw [hz] at hsum
  have : ∑ j ∈ J, w j * exp (-(α * μ j)) * (α * μ j - L) =
      α * ∑ j ∈ J, μ j * (w j * exp (-(α * μ j))) - Y * L := by
    rw [Finset.mul_sum, hYdef, Finset.sum_mul, ← Finset.sum_sub_distrib]
    exact Finset.sum_congr rfl (fun j _ => by ring)
  rw [this] at hsum
  linarith

/-- Én variabel: med Y(u) = W e^{−u} og u* = α μ* som oppfyller
u* (1 − Y*/(R + Y*)) = 1 er u Y/(R + Y) ≤ u* Y*/(R + Y*) for alle u. Beviset bruker
bare 1 + t ≤ e^t. -/
lemma logit_single_markup_max (W R u us : ℝ) (hW : 0 < W) (hR : 0 < R)
    (hfoc : us * (1 - W * exp (-us) / (R + W * exp (-us))) = 1) :
    u * (W * exp (-u)) / (R + W * exp (-u)) ≤ us * (W * exp (-us)) / (R + W * exp (-us)) := by
  set Ys := W * exp (-us) with hYs
  set Y := W * exp (-u) with hY
  have hYs0 : 0 < Ys := by positivity
  have hY0 : 0 < Y := by positivity
  have hfoc' : us * R = R + Ys := by
    have hd : (R + Ys) ≠ 0 := by positivity
    field_simp at hfoc
    linarith
  set t := u - us
  have hYe : Y = Ys * exp (-t) := by
    simp only [hY, hYs, t, mul_assoc, ← exp_add]; ring_nf
  have he : exp (-t) * (1 + t) ≤ 1 := by
    have h := add_one_le_exp t
    have := mul_le_mul_of_nonneg_left h (exp_pos (-t)).le
    rw [← exp_add, neg_add_cancel, exp_zero] at this
    linarith
  rw [div_le_div_iff₀ (by positivity) (by positivity)]
  have hu : u = us + t := by simp only [t]; ring
  clear_value Ys Y t
  have hdiff : us * Ys * (R + Y) - u * Y * (R + Ys) = Ys * (R + Ys) * (1 - exp (-t) * (1 + t)) := by
    rw [hYe, hu]
    linear_combination (Ys - Ys * exp (-t)) * hfoc'
  nlinarith [mul_nonneg (mul_pos hYs0 (by positivity : (0:ℝ) < R + Ys)).le (sub_nonneg.mpr he)]

/-- **Beste respons i multiprodukt-logit.** Med faste rivalpriser (R > 0) og
typevekter w_j > 0 maksimerer en felles markup μ* som oppfyller førsteordens-
betingelsen α μ* (1 − S_f(μ*)) = 1, altså μ* = 1/(α (1 − S_f)), profitten over alle
markupvektorer. Førsteordensbetingelsen gir altså beste respons. -/
theorem logit_best_response {ι : Type*} (J : Finset ι) (w : ι → ℝ) (α R μs : ℝ)
    (hα : 0 < α) (hR : 0 < R) (hw : ∀ j ∈ J, 0 < w j) (hJ : J.Nonempty)
    (hfoc : α * μs * (1 - (∑ j ∈ J, w j) * exp (-(α * μs)) /
      (R + (∑ j ∈ J, w j) * exp (-(α * μs)))) = 1) (μ : ι → ℝ) :
    logitProfit J w α R μ ≤ logitProfit J w α R (fun _ => μs) := by
  set W := ∑ j ∈ J, w j with hWdef
  have hW : 0 < W := Finset.sum_pos hw hJ
  set Y := ∑ j ∈ J, w j * exp (-(α * μ j)) with hYdef
  have hY : 0 < Y := Finset.sum_pos (fun j hj => mul_pos (hw j hj) (exp_pos _)) hJ
  set L := log (W / Y)
  have hWL : W * exp (-L) = Y := by
    rw [exp_neg, exp_log (div_pos hW hY)]; field_simp
  -- Steg 1: felles markup L/α med samme Y er minst like god.
  have h1 : logitProfit J w α R μ ≤ (L / α) * Y / (R + Y) := by
    simp only [logitProfit]
    rw [div_le_div_iff_of_pos_right (by positivity)]
    have := logit_common_markup_better J w μ α hw hJ
    rw [← hYdef, ← hWdef] at this
    rw [div_mul_eq_mul_div, le_div_iff₀ hα]
    linarith
  -- Steg 2: én variabel.
  have h2 := logit_single_markup_max W R L (α * μs) hW hR hfoc
  rw [hWL] at h2
  have hc : logitProfit J w α R (fun _ => μs) = μs * (W * exp (-(α * μs))) /
      (R + W * exp (-(α * μs))) := by
    simp only [logitProfit, hWdef, Finset.sum_mul, Finset.mul_sum]
  rw [hc]
  calc logitProfit J w α R μ ≤ (L / α) * Y / (R + Y) := h1
    _ = (L * Y / (R + Y)) / α := by field_simp
    _ ≤ (α * μs * (W * exp (-(α * μs))) / (R + W * exp (-(α * μs)))) / α :=
        div_le_div_of_nonneg_right h2 hα.le
    _ = μs * (W * exp (-(α * μs))) / (R + W * exp (-(α * μs))) := by field_simp

/-- Førsteordensbetingelsen α μ (1 − S_f(μ)) = 1 har en løsning μ* > 0. -/
theorem logit_best_response_exists (W R α : ℝ) (hW : 0 < W) (hR : 0 < R) (hα : 0 < α) :
    ∃ μs, 0 < μs ∧ α * μs * (1 - W * exp (-(α * μs)) / (R + W * exp (-(α * μs)))) = 1 := by
  set g : ℝ → ℝ := fun u => u * R - R - W * exp (-u) with hg
  have hc : ContinuousOn g (Icc 1 (1 + W / R)) := by
    simp only [hg]; fun_prop
  have hg1 : g 1 < 0 := by simp only [hg]; nlinarith [mul_pos hW (exp_pos (-1))]
  have hg2 : 0 ≤ g (1 + W / R) := by
    simp only [hg]
    have : exp (-(1 + W / R)) ≤ 1 := exp_le_one_iff.mpr (by have := div_pos hW hR; linarith)
    have e : (1 + W / R) * R - R = W := by field_simp; ring
    nlinarith [mul_le_mul_of_nonneg_left this hW.le]
  obtain ⟨u, hu, hgu⟩ := intermediate_value_Icc (by have := div_pos hW hR; linarith) hc
    ⟨hg1.le, hg2⟩
  refine ⟨u / α, div_pos (by linarith [hu.1]) hα, ?_⟩
  rw [mul_div_cancel₀ _ hα.ne']
  simp only [hg] at hgu
  have hd : R + W * exp (-u) ≠ 0 := by positivity
  field_simp
  linarith

/-! ## Beste respons i multiprodukt-CES -/

/-- CES-profitten delt på utgiften Y, med prisene skrevet som p_j = c_j e^{x_j}, slik at
L_j = 1 − e^{−x_j} og a_j p_j^{1−σ} = T_j e^{−(σ−1) x_j} med T_j = a_j c_j^{1−σ}. -/
noncomputable def cesProfitX {ι : Type*} (J : Finset ι) (T : ι → ℝ) (k R : ℝ) (x : ι → ℝ) : ℝ :=
  (∑ j ∈ J, (1 - exp (-x j)) * (T j * exp (-(k * x j)))) /
    (R + ∑ j ∈ J, T j * exp (-(k * x j)))

/-- Gitt h = Σ_j T_j e^{−k x_j}: en felles x̄ med Σ_j T_j e^{−k x̄} = h gir minst like
høy profitt. Beviset bruker konveksiteten til exp (vektet AM–GM). -/
lemma ces_common_lerner_better {ι : Type*} (J : Finset ι) (T x : ι → ℝ) (k xb : ℝ)
    (hk : 0 < k) (hT : ∀ j ∈ J, 0 < T j)
    (hxb : (∑ j ∈ J, T j) * exp (-(k * xb)) = ∑ j ∈ J, T j * exp (-(k * x j))) :
    ∑ j ∈ J, (1 - exp (-x j)) * (T j * exp (-(k * x j))) ≤
      (1 - exp (-xb)) * ∑ j ∈ J, T j * exp (-(k * x j)) := by
  have hk1 : 0 < k + 1 := by linarith
  -- (k + 1) e^{−k x_j − x̄} ≤ k e^{−(k+1) x_j} + e^{−(k+1) x̄}
  have key : ∀ j ∈ J, (k + 1) * (T j * exp (-(k * x j)) * exp (-xb)) ≤
      k * (T j * exp (-(k * x j)) * exp (-x j)) + T j * exp (-(k * xb)) * exp (-xb) := by
    intro j hj
    have hc := convexOn_exp.2 (Set.mem_univ (-(k + 1) * (x j - xb))) (Set.mem_univ 0)
      (div_pos hk hk1).le (one_div_pos.mpr hk1).le (by field_simp)
    simp only [smul_eq_mul, mul_zero, add_zero, exp_zero, mul_one] at hc
    have e1 : k / (k + 1) * (-(k + 1) * (x j - xb)) = -(k * (x j - xb)) := by field_simp
    rw [e1] at hc
    have hc' : (k + 1) * exp (-(k * (x j - xb))) ≤ k * exp (-(k + 1) * (x j - xb)) + 1 := by
      have := mul_le_mul_of_nonneg_left hc hk1.le
      have e2 : (k + 1) * (k / (k + 1) * exp (-(k + 1) * (x j - xb)) + 1 / (k + 1)) =
          k * exp (-(k + 1) * (x j - xb)) + 1 := by field_simp
      linarith
    have hE : 0 < T j * exp (-((k + 1) * xb)) := mul_pos (hT j hj) (exp_pos _)
    have := mul_le_mul_of_nonneg_left hc' hE.le
    have g1 : exp (-((k + 1) * xb)) * exp (-(k * (x j - xb))) = exp (-(k * x j)) * exp (-xb) := by
      rw [← exp_add, ← exp_add]; congr 1; ring
    have g2 : exp (-((k + 1) * xb)) * exp (-(k + 1) * (x j - xb)) =
        exp (-(k * x j)) * exp (-x j) := by
      rw [← exp_add, ← exp_add]; congr 1; ring
    have g3 : exp (-((k + 1) * xb)) = exp (-(k * xb)) * exp (-xb) := by
      rw [← exp_add]; congr 1; ring
    have f1 : T j * exp (-((k + 1) * xb)) * ((k + 1) * exp (-(k * (x j - xb)))) =
        (k + 1) * (T j * exp (-(k * x j)) * exp (-xb)) := by
      rw [show T j * exp (-((k + 1) * xb)) * ((k + 1) * exp (-(k * (x j - xb)))) =
        (k + 1) * (T j * (exp (-((k + 1) * xb)) * exp (-(k * (x j - xb))))) by ring, g1]; ring
    have f2 : T j * exp (-((k + 1) * xb)) * (k * exp (-(k + 1) * (x j - xb)) + 1) =
        k * (T j * exp (-(k * x j)) * exp (-x j)) + T j * exp (-(k * xb)) * exp (-xb) := by
      rw [show T j * exp (-((k + 1) * xb)) * (k * exp (-(k + 1) * (x j - xb)) + 1) =
        k * (T j * (exp (-((k + 1) * xb)) * exp (-(k + 1) * (x j - xb)))) +
          T j * exp (-((k + 1) * xb)) by ring, g2, g3]; ring
    linarith
  have hsum := Finset.sum_le_sum key
  rw [← Finset.mul_sum, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.sum_mul,
    ← Finset.sum_mul, ← Finset.sum_mul, hxb] at hsum
  have h2 : (∑ j ∈ J, T j * exp (-(k * x j))) * exp (-xb) ≤
      ∑ j ∈ J, T j * exp (-(k * x j)) * exp (-x j) := by
    nlinarith
  have e3 : ∑ j ∈ J, (1 - exp (-x j)) * (T j * exp (-(k * x j))) =
      ∑ j ∈ J, T j * exp (-(k * x j)) - ∑ j ∈ J, T j * exp (-(k * x j)) * exp (-x j) := by
    rw [← Finset.sum_sub_distrib]
    exact Finset.sum_congr rfl (fun j _ => by ring)
  rw [e3]
  nlinarith

/-- Én variabel: med h(x) = T e^{−k x} og x* > 0 som oppfyller
e^{−x*}/(1 − e^{−x*}) = k (1 − S*), S* = h*/(R + h*), er
(1 − e^{−x}) h/(R + h) ≤ (1 − e^{−x*}) h*/(R + h*) for alle x. -/
lemma ces_single_max (T R k x xs : ℝ) (hT : 0 < T) (hR : 0 < R) (hxs : 0 < xs)
    (hfoc : exp (-xs) / (1 - exp (-xs)) =
      k * (1 - T * exp (-(k * xs)) / (R + T * exp (-(k * xs))))) :
    (1 - exp (-x)) * (T * exp (-(k * x))) / (R + T * exp (-(k * x))) ≤
      (1 - exp (-xs)) * (T * exp (-(k * xs))) / (R + T * exp (-(k * xs))) := by
  have hes : exp (-xs) < 1 := exp_lt_one_iff.mpr (by linarith)
  have hL : 0 < 1 - exp (-xs) := by linarith
  have hhs : 0 < T * exp (-(k * xs)) := by positivity
  have hrhs : 0 < (1 - exp (-xs)) * (T * exp (-(k * xs))) / (R + T * exp (-(k * xs))) := by
    positivity
  rcases le_or_gt x 0 with hx | hx
  · have : 1 - exp (-x) ≤ 0 := by
      have := one_le_exp_iff.mpr (by linarith : 0 ≤ -x); linarith
    have : (1 - exp (-x)) * (T * exp (-(k * x))) / (R + T * exp (-(k * x))) ≤ 0 :=
      div_nonpos_of_nonpos_of_nonneg (mul_nonpos_of_nonpos_of_nonneg this (by positivity))
        (by positivity)
    linarith
  set hs := T * exp (-(k * xs)) with hhsdef
  set Ss := hs / (R + hs) with hSs
  set t := x - xs with htdef
  set d1 := exp (-xs) / (1 - exp (-xs)) with hd1
  have hRhs : 0 < R + hs := by positivity
  have hSs0 : 0 ≤ Ss := by positivity
  have hSs1 : Ss ≤ 1 := by rw [hSs, div_le_one hRhs]; linarith
  have hh : T * exp (-(k * x)) = hs * exp (-(k * t)) := by
    simp only [hhsdef, htdef, mul_assoc, ← exp_add]; ring_nf
  have hex : exp (-x) = exp (-xs) * exp (-t) := by
    rw [← exp_add]; simp only [htdef]; ring_nf
  -- (a) 1 − e^{−x} ≤ (1 − e^{−x*}) e^{d₁ t}
  have ha : 1 - exp (-x) ≤ (1 - exp (-xs)) * exp (d1 * t) := by
    have hx1 : 0 < 1 - exp (-x) := by
      have := exp_lt_one_iff.mpr (by linarith : -x < 0); linarith
    have hq : 0 < (1 - exp (-x)) / (1 - exp (-xs)) := div_pos hx1 hL
    have hlog := log_le_sub_one_of_pos hq
    have h1t : 1 - exp (-t) ≤ t := by have := add_one_le_exp (-t); linarith
    have hr : (1 - exp (-x)) / (1 - exp (-xs)) - 1 ≤ d1 * t := by
      rw [hex, hd1, div_sub_one hL.ne', div_mul_eq_mul_div, div_le_div_iff_of_pos_right hL]
      have := mul_le_mul_of_nonneg_left h1t (exp_pos (-xs)).le
      linarith
    have := (log_le_iff_le_exp hq).mp (hlog.trans hr)
    rwa [div_le_iff₀ hL, mul_comm] at this
  -- (b) R + h ≥ (R + h*) e^{−k S* t}
  have hb : (R + hs) * exp (-(k * Ss * t)) ≤ R + T * exp (-(k * x)) := by
    have hc := convexOn_exp.2 (Set.mem_univ 0) (Set.mem_univ (-(k * t)))
      (sub_nonneg.mpr hSs1) hSs0 (by ring)
    simp only [smul_eq_mul, mul_zero, zero_add, exp_zero, mul_one] at hc
    have := mul_le_mul_of_nonneg_left hc hRhs.le
    have e1 : Ss * -(k * t) = -(k * Ss * t) := by ring
    rw [e1] at this
    have e2 : (R + hs) * (1 - Ss + Ss * exp (-(k * t))) = R + hs * exp (-(k * t)) := by
      rw [hSs]; field_simp; ring
    rw [hh]; linarith
  have hfoc' : d1 = k * (1 - Ss) := hfoc
  have hpos1 : 0 < (R + hs) * exp (-(k * Ss * t)) := by positivity
  calc (1 - exp (-x)) * (T * exp (-(k * x))) / (R + T * exp (-(k * x)))
      ≤ ((1 - exp (-xs)) * exp (d1 * t)) * (hs * exp (-(k * t))) /
          ((R + hs) * exp (-(k * Ss * t))) := by
        rw [hh] at hb ⊢
        exact div_le_div₀ (by positivity)
          (mul_le_mul_of_nonneg_right ha (by positivity)) hpos1 hb
    _ = (1 - exp (-xs)) * hs / (R + hs) * exp (d1 * t + -(k * t) - -(k * Ss * t)) := by
        rw [exp_sub, exp_add]; field_simp
    _ = (1 - exp (-xs)) * hs / (R + hs) := by
        rw [hfoc', show k * (1 - Ss) * t + -(k * t) - -(k * Ss * t) = 0 by ring, exp_zero,
          mul_one]

/-- **Beste respons i multiprodukt-CES (x-form).** Med faste rivalpriser (R > 0),
σ > 1 og T_j > 0 maksimerer en felles x* > 0 (felles Lerner-indeks
L* = 1 − e^{−x*}) som oppfyller førsteordensbetingelsen L* = 1/(σ − (σ − 1) S*)
profitten over alle prisvektorer. -/
theorem ces_best_response_x {ι : Type*} (J : Finset ι) (T : ι → ℝ) (σ R xs : ℝ)
    (hσ : 1 < σ) (hR : 0 < R) (hT : ∀ j ∈ J, 0 < T j) (hJ : J.Nonempty) (hxs : 0 < xs)
    (hfoc : 1 - exp (-xs) = cesLerner σ ((∑ j ∈ J, T j) * exp (-((σ - 1) * xs)) /
      (R + (∑ j ∈ J, T j) * exp (-((σ - 1) * xs))))) (x : ι → ℝ) :
    cesProfitX J T (σ - 1) R x ≤ cesProfitX J T (σ - 1) R (fun _ => xs) := by
  set k := σ - 1 with hkdef
  have hk : 0 < k := by linarith
  set TT := ∑ j ∈ J, T j with hTT
  have hTT0 : 0 < TT := Finset.sum_pos hT hJ
  set h := ∑ j ∈ J, T j * exp (-(k * x j)) with hhdef
  have hh0 : 0 < h := Finset.sum_pos (fun j hj => mul_pos (hT j hj) (exp_pos _)) hJ
  set xb := -(log (h / TT)) / k with hxb
  have hxbe : TT * exp (-(k * xb)) = h := by
    rw [hxb, show -(k * (-(log (h / TT)) / k)) = log (h / TT) by field_simp,
      exp_log (div_pos hh0 hTT0)]
    field_simp
  have h1 := ces_common_lerner_better J T x k xb hk hT (by rw [← hTT, hxbe])
  -- FOC i formen e^{−x*}/(1 − e^{−x*}) = k (1 − S*)
  set hs := TT * exp (-(k * xs))
  set Ss := hs / (R + hs)
  have hSs1 : Ss < 1 := by
    rw [div_lt_one (by positivity)]; linarith
  have hd := ces_den_pos hσ hSs1
  have hfoc' : exp (-xs) / (1 - exp (-xs)) = k * (1 - Ss) := by
    have he : exp (-xs) = 1 - cesLerner σ Ss := by linarith
    rw [he, hkdef]; simp only [cesLerner]
    have : σ - (σ - 1) * Ss ≠ 0 := by linarith
    field_simp
    ring
  have h2 := ces_single_max TT R k xb xs hTT0 hR hxs hfoc'
  rw [hxbe] at h2
  have hc : cesProfitX J T k R (fun _ => xs) = (1 - exp (-xs)) * hs / (R + hs) := by
    simp only [cesProfitX, ← Finset.mul_sum, ← Finset.sum_mul]
    rfl
  rw [hc]
  calc cesProfitX J T k R x ≤ (1 - exp (-xb)) * h / (R + h) := by
        simp only [cesProfitX]
        exact div_le_div_of_nonneg_right h1 (by positivity)
    _ ≤ _ := h2

/-- CES-profitten delt på utgiften Y, i priser: Σ_j (p_j − c_j) a_j p_j^{−σ} / H, der
H = R + Σ_j a_j p_j^{1−σ} og R er utenforalternativet pluss rivalene. -/
noncomputable def cesProfit {ι : Type*} (J : Finset ι) (a c : ι → ℝ) (σ R : ℝ) (p : ι → ℝ) : ℝ :=
  (∑ j ∈ J, (p j - c j) * (a j * p j ^ (-σ))) / (R + ∑ j ∈ J, a j * p j ^ (1 - σ))

lemma cesProfit_eq_X {ι : Type*} (J : Finset ι) (a c : ι → ℝ) (σ R : ℝ) (p : ι → ℝ)
    (hc : ∀ j ∈ J, 0 < c j) (hp : ∀ j ∈ J, 0 < p j) :
    cesProfit J a c σ R p =
      cesProfitX J (fun j => a j * c j ^ (1 - σ)) (σ - 1) R (fun j => log (p j / c j)) := by
  have key : ∀ j ∈ J, a j * p j ^ (1 - σ) =
      a j * c j ^ (1 - σ) * exp (-((σ - 1) * log (p j / c j))) := by
    intro j hj
    have hpc : 0 < p j / c j := div_pos (hp j hj) (hc j hj)
    rw [show -((σ - 1) * log (p j / c j)) = log (p j / c j) * (1 - σ) by ring,
      ← rpow_def_of_pos hpc, mul_assoc, ← mul_rpow (hc j hj).le hpc.le,
      mul_div_cancel₀ _ (hc j hj).ne']
  have key2 : ∀ j ∈ J, (p j - c j) * (a j * p j ^ (-σ)) =
      (1 - exp (-log (p j / c j))) * (a j * p j ^ (1 - σ)) := by
    intro j hj
    have hpc : 0 < p j / c j := div_pos (hp j hj) (hc j hj)
    rw [exp_neg, exp_log hpc, show 1 - σ = 1 + -σ by ring, rpow_add (hp j hj), rpow_one]
    have := (hp j hj).ne'; have := (hc j hj).ne'
    field_simp
  simp only [cesProfit, cesProfitX]
  rw [Finset.sum_congr rfl key2, Finset.sum_congr rfl (fun j hj => by rw [key j hj]),
    Finset.sum_congr rfl key]

/-- **Beste respons i multiprodukt-CES (i priser).** Med faste rivalpriser og
utenforalternativ (R > 0), σ > 1, a_j > 0 og c_j > 0: prisene p*_j = c_j/(1 − L*) med
felles Lerner-indeks L* ∈ (0, 1) som oppfyller L* = 1/(σ − (σ − 1) S*), der
S* = h*/(R + h*) og h* = Σ_j a_j (p*_j)^{1−σ}, maksimerer profitten over alle
positive prisvektorer. -/
theorem ces_best_response {ι : Type*} (J : Finset ι) (a c : ι → ℝ) (σ R Ls : ℝ)
    (hσ : 1 < σ) (hR : 0 < R) (ha : ∀ j ∈ J, 0 < a j) (hc : ∀ j ∈ J, 0 < c j)
    (hJ : J.Nonempty) (hL0 : 0 < Ls) (hL1 : Ls < 1)
    (hfoc : Ls = cesLerner σ ((∑ j ∈ J, a j * (c j / (1 - Ls)) ^ (1 - σ)) /
      (R + ∑ j ∈ J, a j * (c j / (1 - Ls)) ^ (1 - σ))))
    (p : ι → ℝ) (hp : ∀ j ∈ J, 0 < p j) :
    cesProfit J a c σ R p ≤ cesProfit J a c σ R (fun j => c j / (1 - Ls)) := by
  have h1L : 0 < 1 - Ls := by linarith
  set xs := -log (1 - Ls) with hxs
  have hxs0 : 0 < xs := by
    rw [hxs, neg_pos]; exact log_neg h1L (by linarith)
  have hexs : exp (-xs) = 1 - Ls := by rw [hxs, neg_neg, exp_log h1L]
  have hps : ∀ j ∈ J, 0 < c j / (1 - Ls) := fun j hj => div_pos (hc j hj) h1L
  have hlog : ∀ j ∈ J, log (c j / (1 - Ls) / c j) = xs := by
    intro j hj
    rw [div_div_cancel_left₀ (hc j hj).ne', hxs, log_inv]
  rw [cesProfit_eq_X J a c σ R p hc hp, cesProfit_eq_X J a c σ R _ hc hps]
  have hT : ∀ j ∈ J, 0 < a j * c j ^ (1 - σ) := fun j hj =>
    mul_pos (ha j hj) (rpow_pos_of_pos (hc j hj) _)
  have hX : cesProfitX J (fun j => a j * c j ^ (1 - σ)) (σ - 1) R
      (fun j => log (c j / (1 - Ls) / c j)) =
      cesProfitX J (fun j => a j * c j ^ (1 - σ)) (σ - 1) R (fun _ => xs) := by
    have hnum : ∑ j ∈ J, (1 - exp (-log (c j / (1 - Ls) / c j))) *
        (a j * c j ^ (1 - σ) * exp (-((σ - 1) * log (c j / (1 - Ls) / c j)))) =
        ∑ j ∈ J, (1 - exp (-xs)) * (a j * c j ^ (1 - σ) * exp (-((σ - 1) * xs))) :=
      Finset.sum_congr rfl (fun j hj => by rw [hlog j hj])
    have hden : ∑ j ∈ J, a j * c j ^ (1 - σ) * exp (-((σ - 1) * log (c j / (1 - Ls) / c j))) =
        ∑ j ∈ J, a j * c j ^ (1 - σ) * exp (-((σ - 1) * xs)) :=
      Finset.sum_congr rfl (fun j hj => by rw [hlog j hj])
    simp only [cesProfitX]
    rw [hnum, hden]
  rw [hX]
  refine ces_best_response_x J _ σ R xs hσ hR hT hJ hxs0 ?_ _
  have hh : ∀ j ∈ J, a j * (c j / (1 - Ls)) ^ (1 - σ) =
      a j * c j ^ (1 - σ) * exp (-((σ - 1) * xs)) := by
    intro j hj
    rw [div_rpow (hc j hj).le h1L.le, show (1:ℝ) - σ = -(σ - 1) by ring, rpow_neg h1L.le,
      show -((σ - 1) * xs) = log (1 - Ls) * (σ - 1) by rw [hxs]; ring, ← rpow_def_of_pos h1L,
      div_inv_eq_mul]
    ring
  rw [Finset.sum_congr rfl hh] at hfoc
  rw [hexs, Finset.sum_mul, ← hfoc]
  ring

end Kindex.Calibration
