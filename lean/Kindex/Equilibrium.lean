import Mathlib

/-!
# K-index: likevekten i den aggregative formen (del 7.5 og tillegg B)

Del 7.5 skriver likevekten i multiprodukt-logit (og CES) som et fikspunkt
𝒜 = 1 + Σ_f x_f(𝒜), der x_f er aktør f sin samlede attraktivitet. Steg 2 viser
at x_f er stigende og andelen x_f(𝒜)/𝒜 avtakende i 𝒜. Filen tar de to
egenskapene som forutsetninger og formaliserer stegene som bygger på dem.

* `type_identification` — Sats B2, identifikasjon: typen T = S · 𝒜 · e^{1/(1−S)}
  gjør andelen S til en løsning av førsteordensbetingelsen med m = 1/(1 − S)
* `foc_markup_unique`   — førsteordensbetingelsen T e^{−m} = 𝒜 (1 − 1/m) har
  høyst én løsning m > 0
* `equilibrium_unique`  — Sats B2, entydighet: med avtakende andeler har
  𝒜 = 1 + Σ_f x_f(𝒜) høyst én løsning 𝒜 > 0 (steg 3)
* `closure_price_response` — Sats 17 (steg 4): fjernes hele aktører med
  valgmasse q, er ln(𝒜_ny/𝒜₀) ≤ ln(1 − q)
* `partial_closure_lowers_aggregate` — Sats 18, første del (steg 5): senkes én
  aktørs attraktivitet, faller 𝒜, og dermed CS = (1/α) ln 𝒜, strengt
-/

open Finset Real

namespace Kindex

/-- **Sats B2, identifikasjon.** Med m = 1/(1 − S) og T = S · 𝒜 · e^m er
T e^{−m} = 𝒜 (1 − 1/m), og aktørens attraktivitet T e^{−m} er S · 𝒜. -/
theorem type_identification (S A : ℝ) :
    S * A * exp (1 / (1 - S)) * exp (-(1 / (1 - S))) = A * (1 - 1 / (1 / (1 - S))) ∧
    S * A * exp (1 / (1 - S)) * exp (-(1 / (1 - S))) = S * A := by
  have hx : S * A * exp (1 / (1 - S)) * exp (-(1 / (1 - S))) = S * A := by
    rw [mul_assoc (S * A), ← exp_add]
    simp
  refine ⟨?_, hx⟩
  rw [hx, one_div_one_div]
  ring

/-- **Førsteordensbetingelsen har én løsning.** Venstresiden T e^{−m} faller
strengt og høyresiden 𝒜 (1 − 1/m) stiger strengt i m > 0. -/
theorem foc_markup_unique (T A m₁ m₂ : ℝ) (hT : 0 < T) (hA : 0 < A)
    (h1 : 0 < m₁) (h2 : 0 < m₂)
    (e1 : T * exp (-m₁) = A * (1 - 1 / m₁)) (e2 : T * exp (-m₂) = A * (1 - 1 / m₂)) :
    m₁ = m₂ := by
  by_contra hne
  rcases lt_or_gt_of_ne hne with h | h
  · have a1 : T * exp (-m₂) < T * exp (-m₁) :=
      mul_lt_mul_of_pos_left (exp_lt_exp.mpr (by linarith)) hT
    have b1 : 1 / m₂ < 1 / m₁ := one_div_lt_one_div_of_lt h1 h
    have a2 : A * (1 - 1 / m₁) < A * (1 - 1 / m₂) :=
      mul_lt_mul_of_pos_left (by linarith) hA
    linarith
  · have a1 : T * exp (-m₁) < T * exp (-m₂) :=
      mul_lt_mul_of_pos_left (exp_lt_exp.mpr (by linarith)) hT
    have b1 : 1 / m₁ < 1 / m₂ := one_div_lt_one_div_of_lt h2 h
    have a2 : A * (1 - 1 / m₂) < A * (1 - 1 / m₁) :=
      mul_lt_mul_of_pos_left (by linarith) hA
    linarith

section Aggregate

variable {φ : Type*} [Fintype φ]

/-- Likevektsligningen 𝒜 = 1 + Σ x_f(𝒜) skrevet i andeler: 1 = 1/𝒜 + Σ x_f(𝒜)/𝒜. -/
lemma shares_sum_one (x : φ → ℝ → ℝ) (s : Finset φ) (A : ℝ) (hA : 0 < A)
    (heq : A = 1 + ∑ f ∈ s, x f A) :
    1 = 1 / A + ∑ f ∈ s, x f A / A := by
  rw [← Finset.sum_div, ← add_div, ← heq, div_self hA.ne']

/-- To likevekter A < B er umulige når andelene er avtakende. -/
lemma not_two_equilibria (x : φ → ℝ → ℝ)
    (hshare : ∀ f, AntitoneOn (fun A => x f A / A) (Set.Ioi 0))
    (A B : ℝ) (hA : 0 < A) (hAB : A < B)
    (heqA : A = 1 + ∑ f, x f A) (heqB : B = 1 + ∑ f, x f B) : False := by
  have hB : 0 < B := lt_trans hA hAB
  have hmA : A ∈ Set.Ioi (0 : ℝ) := hA
  have hmB : B ∈ Set.Ioi (0 : ℝ) := hB
  have hs : ∀ f, x f B / B ≤ x f A / A := fun f => hshare f hmA hmB hAB.le
  have eA := shares_sum_one x Finset.univ A hA heqA
  have eB := shares_sum_one x Finset.univ B hB heqB
  have i1 : 1 / B < 1 / A := one_div_lt_one_div_of_lt hA hAB
  have i2 : ∑ f, x f B / B ≤ ∑ f, x f A / A := Finset.sum_le_sum (fun f _ => hs f)
  linarith

/-- **Sats B2, entydighet (steg 3).** Er hver aktørs andel x_f(𝒜)/𝒜 avtakende,
har likevektsligningen 𝒜 = 1 + Σ x_f(𝒜) høyst én løsning 𝒜 > 0. Det gjelder
etter enhver endring i typene, siden forutsetningen bare handler om x_f. -/
theorem equilibrium_unique (x : φ → ℝ → ℝ)
    (hshare : ∀ f, AntitoneOn (fun A => x f A / A) (Set.Ioi 0))
    (A B : ℝ) (hA : 0 < A) (hB : 0 < B)
    (heqA : A = 1 + ∑ f, x f A) (heqB : B = 1 + ∑ f, x f B) : A = B := by
  by_contra hne
  rcases lt_or_gt_of_ne hne with h | h
  · exact not_two_equilibria x hshare A B hA h heqA heqB
  · exact not_two_equilibria x hshare B A hB h heqB heqA

/-- **Sats 17 (lukking med prisrespons), steg 4.** La x_f være stigende med
avtakende andel x_f(𝒜)/𝒜, og ikke-negativ. 𝒜₀ er likevekten før, og 𝒜₁ er
likevekten når aktørene i `R` er fjernet. Med q = Σ_(f∈R) x_f(𝒜₀)/𝒜₀ er
α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − q). -/
theorem closure_price_response [DecidableEq φ] (x : φ → ℝ → ℝ) (R : Finset φ)
    (A0 A1 : ℝ) (hA0 : 0 < A0) (hA1 : 0 < A1)
    (hnn : ∀ f A, 0 < A → 0 ≤ x f A)
    (hmono : ∀ f, MonotoneOn (x f) (Set.Ioi 0))
    (hshare : ∀ f, AntitoneOn (fun A => x f A / A) (Set.Ioi 0))
    (heq0 : A0 = 1 + ∑ f, x f A0)
    (heq1 : A1 = 1 + ∑ f ∈ Rᶜ, x f A1) :
    log (A1 / A0) ≤ log (1 - (∑ f ∈ R, x f A0) / A0) := by
  obtain ⟨As, hAs⟩ : ∃ As, As = 1 + ∑ f ∈ Rᶜ, x f A0 := ⟨_, rfl⟩
  have hsplit : ∑ f ∈ R, x f A0 + ∑ f ∈ Rᶜ, x f A0 = ∑ f, x f A0 :=
    Finset.sum_add_sum_compl R (fun f => x f A0)
  have hRnn : 0 ≤ ∑ f ∈ R, x f A0 := Finset.sum_nonneg (fun f _ => hnn f A0 hA0)
  have hCnn : 0 ≤ ∑ f ∈ Rᶜ, x f A0 := Finset.sum_nonneg (fun f _ => hnn f A0 hA0)
  have hAs_pos : 0 < As := by linarith
  have hAs_le : As ≤ A0 := by linarith
  have hq : 1 - (∑ f ∈ R, x f A0) / A0 = As / A0 := by
    rw [eq_div_iff hA0.ne', sub_mul, div_mul_cancel₀ _ hA0.ne']
    linarith
  -- Den nye likevekten ligger ikke over 𝒜* = (1 − q) 𝒜₀.
  have hA1le : A1 ≤ As := by
    by_contra hlt
    push_neg at hlt
    have hmS : As ∈ Set.Ioi (0 : ℝ) := hAs_pos
    have hm1 : A1 ∈ Set.Ioi (0 : ℝ) := hA1
    have hm0 : A0 ∈ Set.Ioi (0 : ℝ) := hA0
    have hs : ∀ f, x f A1 / A1 ≤ x f As / As := fun f => hshare f hmS hm1 hlt.le
    have hm : ∀ f, x f As ≤ x f A0 := fun f => hmono f hmS hm0 hAs_le
    have e1 := shares_sum_one x Rᶜ A1 hA1 heq1
    have e2 : 1 / As + ∑ f ∈ Rᶜ, x f As / As = (1 + ∑ f ∈ Rᶜ, x f As) / As := by
      rw [← Finset.sum_div, ← add_div]
    have i1 : 1 / A1 < 1 / As := one_div_lt_one_div_of_lt hAs_pos hlt
    have i2 : ∑ f ∈ Rᶜ, x f A1 / A1 ≤ ∑ f ∈ Rᶜ, x f As / As :=
      Finset.sum_le_sum (fun f _ => hs f)
    have i3 : ∑ f ∈ Rᶜ, x f As ≤ ∑ f ∈ Rᶜ, x f A0 :=
      Finset.sum_le_sum (fun f _ => hm f)
    have i4 : (1 + ∑ f ∈ Rᶜ, x f As) / As ≤ 1 := by
      rw [div_le_iff₀ hAs_pos]
      linarith
    linarith
  rw [hq]
  have hdiv : A1 / A0 ≤ As / A0 := by
    have := div_nonneg (sub_nonneg.mpr hA1le) hA0.le
    rw [sub_div] at this
    linarith
  exact log_le_log (div_pos hA1 hA0) hdiv

/-- **Sats 18, første del (steg 5).** Senkes attraktiviteten til minst én aktør
(x' ≤ x i den gamle likevekten, strengt for minst én), og er andelene
x'_f(𝒜)/𝒜 avtakende, ligger den nye likevekten strengt under den gamle.
Konsumentoverskuddet CS = (1/α) ln 𝒜 faller da strengt. -/
theorem partial_closure_lowers_aggregate (x x' : φ → ℝ → ℝ) (A0 A1 : ℝ)
    (hA0 : 0 < A0) (hA1 : 0 < A1)
    (hshare : ∀ f, AntitoneOn (fun A => x' f A / A) (Set.Ioi 0))
    (hle : ∀ f, x' f A0 ≤ x f A0) (hlt : ∃ f, x' f A0 < x f A0)
    (heq0 : A0 = 1 + ∑ f, x f A0) (heq1 : A1 = 1 + ∑ f, x' f A1) :
    A1 < A0 := by
  by_contra hcon
  push_neg at hcon
  have hm0 : A0 ∈ Set.Ioi (0 : ℝ) := hA0
  have hm1 : A1 ∈ Set.Ioi (0 : ℝ) := hA1
  have hs : ∀ f, x' f A1 / A1 ≤ x' f A0 / A0 := fun f => hshare f hm0 hm1 hcon
  have e1 := shares_sum_one x' Finset.univ A1 hA1 heq1
  have e2 : 1 / A0 + ∑ f, x' f A0 / A0 = (1 + ∑ f, x' f A0) / A0 := by
    rw [← Finset.sum_div, ← add_div]
  have i1 : 1 / A1 ≤ 1 / A0 := one_div_le_one_div_of_le hA0 hcon
  have i2 : ∑ f, x' f A1 / A1 ≤ ∑ f, x' f A0 / A0 := Finset.sum_le_sum (fun f _ => hs f)
  have i3 : ∑ f, x' f A0 < ∑ f, x f A0 := by
    obtain ⟨f0, hf0⟩ := hlt
    exact Finset.sum_lt_sum (fun f _ => hle f) ⟨f0, Finset.mem_univ _, hf0⟩
  have i4 : (1 + ∑ f, x' f A0) / A0 < 1 := by
    rw [div_lt_iff₀ hA0]
    linarith
  linarith

end Aggregate

end Kindex
