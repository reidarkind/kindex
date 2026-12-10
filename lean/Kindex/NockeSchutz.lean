import Mathlib
import Kindex.Aggregative

/-!
# K-index: Nocke–Schutz-tilnærmingen α·ΔCS ≈ −ΔHHI med eksplisitte grenser

Del 4.3 og tillegg B.2. Multiprodukt-logit med utenforalternativ (del 7.5), andeler
av total etterspørsel. To aktører a og b med andeler S_a og S_b fusjonerer, og
sortimentene består: T_m = T_a + T_b. Resten av markedet er uendret.

* S* = σ(ρ(S_a) + ρ(S_b)) er den fusjonerte aktørens andel ved det gamle aggregatet 𝒜₀,
  og Δ = S_a + S_b − S* er fallet i summen av andeler ved 𝒜₀.
* `delta_nonneg`, `delta_lower`, `delta_upper`: Δ ≥ 0 og
  ΔHHI/(1 + 2(S_a + S_b)) ≤ Δ ≤ ΔHHI · (2 − S_a − S_b)/(2(1 − S_a − S_b)(1 − S_a)(1 − S_b)),
  der ΔHHI = 2 S_a S_b.
* `ns_aggregate_le`, `ns_welfare_upper`: α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − Δ) ≤ −Δ.
* `share_gain`, `ns_welfare_lower`: (1 − Δ − Φ̃) · ln(𝒜₀/𝒜₁) ≤ Δ, der
  Φ̃ = Σ_g S_g²/((1 − s_g¹)² + S_g) over aktørene etter fusjonen (S_m = S*),
  med s_g¹ andelene i den nye likevekten.
* `ns_bounds`: alt samlet for likevektene `eqA` før og etter fusjonen.

Til sammen: −α·ΔCS/ΔHHI ligger mellom 1/(1 + 2(S_a + S_b)) og
(1 + O(S_a + S_b))/(1 − Δ − Φ̃), og går mot 1 når alle andeler går mot null.
-/

open Finset Real

namespace Kindex
namespace Aggregative
namespace NockeSchutz

/-! ## Δ mot ΔHHI -/

/-- ρ er superadditiv: ρ(a) + ρ(b) ≤ ρ(a + b) når a, b ≥ 0 og a + b < 1. -/
lemma rho_add_ge {a b : ℝ} (ha : 0 ≤ a) (hb : 0 ≤ b) (hab : a + b < 1) :
    rho a + rho b ≤ rho (a + b) := by
  unfold rho
  have e1 : exp (1 / (1 - a)) ≤ exp (1 / (1 - (a + b))) :=
    exp_le_exp.mpr (one_div_le_one_div_of_le (by linarith) (by linarith))
  have e2 : exp (1 / (1 - b)) ≤ exp (1 / (1 - (a + b))) :=
    exp_le_exp.mpr (one_div_le_one_div_of_le (by linarith) (by linarith))
  nlinarith [mul_le_mul_of_nonneg_left e1 ha, mul_le_mul_of_nonneg_left e2 hb]

section Delta

variable {Sa Sb Sm : ℝ}

/-- Den fusjonerte andelen ved 𝒜₀ er minst hver av partenes. -/
lemma le_merged (ha : Sa ∈ Set.Ioo (0 : ℝ) 1) (hb : Sb ∈ Set.Ioo (0 : ℝ) 1)
    (hm : Sm ∈ Set.Ioo (0 : ℝ) 1) (h : rho Sm = rho Sa + rho Sb) : Sa ≤ Sm := by
  by_contra hlt
  push Not at hlt
  have := rho_strictMonoOn ⟨hm.1.le, hm.2⟩ ⟨ha.1.le, ha.2⟩ hlt
  have := rho_pos hb.1
  linarith

/-- **Δ ≥ 0**: S* ≤ S_a + S_b. -/
theorem delta_nonneg (ha : Sa ∈ Set.Ioo (0 : ℝ) 1) (hb : Sb ∈ Set.Ioo (0 : ℝ) 1)
    (hm : Sm ∈ Set.Ioo (0 : ℝ) 1) (h : rho Sm = rho Sa + rho Sb) : 0 ≤ Sa + Sb - Sm := by
  by_contra hlt
  push Not at hlt
  have hab : Sa + Sb < 1 := by linarith [hm.2]
  have h1 := rho_strictMonoOn ⟨by linarith [ha.1, hb.1], hab⟩ ⟨hm.1.le, hm.2⟩
    (show Sa + Sb < Sm by linarith)
  have h2 := rho_add_ge ha.1.le hb.1.le hab
  linarith

/-- Identiteten S* = S_a e^{−x_a} + S_b e^{−x_b} med x = 1/(1 − S*) − 1/(1 − S). -/
lemma merged_identity (h : rho Sm = rho Sa + rho Sb) :
    Sm = Sa * exp (-(1 / (1 - Sm) - 1 / (1 - Sa)))
      + Sb * exp (-(1 / (1 - Sm) - 1 / (1 - Sb))) := by
  unfold rho at h
  have he := (exp_pos (1 / (1 - Sm))).ne'
  rw [neg_sub, neg_sub, exp_sub, exp_sub]
  field_simp
  linarith

/-- **Nedre grense**: 2 S_a S_b ≤ Δ · (1 + 2(S_a + S_b)). -/
theorem delta_lower (ha : Sa ∈ Set.Ioo (0 : ℝ) 1) (hb : Sb ∈ Set.Ioo (0 : ℝ) 1)
    (hm : Sm ∈ Set.Ioo (0 : ℝ) 1) (h : rho Sm = rho Sa + rho Sb) :
    2 * Sa * Sb ≤ (Sa + Sb - Sm) * (1 + 2 * (Sa + Sb)) := by
  have hD := delta_nonneg ha hb hm h
  have hma := le_merged ha hb hm h
  have hmb := le_merged hb ha hm (by rw [h]; ring)
  have hid := merged_identity h
  -- 1 − e^{−x} ≥ x/(1 + x) ≥ c/(1 + S_a + S_b) for x ≥ c ≥ 0, c ≤ S_a + S_b
  have key : ∀ S c : ℝ, S ∈ Set.Ioo (0 : ℝ) 1 → 0 ≤ c → c ≤ Sa + Sb → c ≤ Sm - S → S ≤ Sm →
      c / (1 + Sa + Sb) ≤ 1 - exp (-(1 / (1 - Sm) - 1 / (1 - S))) := by
    intro S c hS hc0 hcs hcx hSm
    set x := 1 / (1 - Sm) - 1 / (1 - S) with hx
    have h1S : 0 < 1 - S := by linarith [hS.2]
    have h1m : 0 < 1 - Sm := by linarith [hm.2]
    have hxge : Sm - S ≤ x := by
      rw [hx, div_sub_div _ _ h1m.ne' h1S.ne']
      rw [le_div_iff₀ (mul_pos h1m h1S)]
      have hp : (1 - Sm) * (1 - S) ≤ 1 := by
        have := mul_le_mul (show 1 - Sm ≤ 1 by linarith [hm.1]) (show 1 - S ≤ 1 by linarith [hS.1])
          h1S.le zero_le_one
        linarith
      nlinarith [mul_nonneg (show 0 ≤ Sm - S by linarith)
         (show 0 ≤ 1 - (1 - Sm) * (1 - S) by linarith)]
    have hx0 : 0 ≤ x := by linarith
    have hexp : exp (-x) ≤ 1 / (1 + x) := by
      rw [exp_neg, ← one_div]
      exact one_div_le_one_div_of_le (by linarith) (by linarith [add_one_le_exp x])
    have h2 : c / (1 + Sa + Sb) ≤ x / (1 + x) := by
      rw [div_le_div_iff₀ (by linarith [ha.1, hb.1]) (by linarith)]
      nlinarith
    have h3 : 1 - 1 / (1 + x) = x / (1 + x) := by field_simp; ring
    linarith
  have ka := key Sa (Sb - (Sa + Sb - Sm)) ha (by linarith) (by linarith [ha.1]) (by linarith) hma
  have kb := key Sb (Sa - (Sa + Sb - Sm)) hb (by linarith) (by linarith [hb.1]) (by linarith) hmb
  have hpos : 0 < 1 + Sa + Sb := by linarith [ha.1, hb.1]
  have eD : Sa + Sb - Sm = Sa * (1 - exp (-(1 / (1 - Sm) - 1 / (1 - Sa))))
      + Sb * (1 - exp (-(1 / (1 - Sm) - 1 / (1 - Sb)))) := by
    linear_combination -hid
  have i1 := mul_le_mul_of_nonneg_left ka ha.1.le
  have i2 := mul_le_mul_of_nonneg_left kb hb.1.le
  set D := Sa + Sb - Sm with hDdef
  have : Sa * (Sb - D) / (1 + Sa + Sb) + Sb * (Sa - D) / (1 + Sa + Sb) ≤ D := by
    rw [mul_div_assoc, mul_div_assoc]; linarith
  rw [← add_div, div_le_iff₀ hpos] at this
  nlinarith

/-- **Øvre grense**: Δ ≤ S_a S_b (2 − S_a − S_b)/((1 − S_a − S_b)(1 − S_a)(1 − S_b)),
altså ΔHHI · (2 − S_a − S_b)/(2(1 − S_a − S_b)(1 − S_a)(1 − S_b)). -/
theorem delta_upper (ha : Sa ∈ Set.Ioo (0 : ℝ) 1) (hb : Sb ∈ Set.Ioo (0 : ℝ) 1)
    (hm : Sm ∈ Set.Ioo (0 : ℝ) 1) (h : rho Sm = rho Sa + rho Sb) (hab : Sa + Sb < 1) :
    Sa + Sb - Sm ≤ 2 * Sa * Sb * (2 - Sa - Sb) / (2 * ((1 - Sa - Sb) * (1 - Sa) * (1 - Sb))) := by
  have hD := delta_nonneg ha hb hm h
  have hid := merged_identity h
  have h1m : 0 < 1 - Sm := by linarith [hm.2]
  have h1ab : 0 < 1 - Sa - Sb := by linarith
  -- 1 − e^{−x} ≤ x ≤ 1/(1 − S_a − S_b) − 1/(1 − S)
  have key : ∀ S : ℝ, S ∈ Set.Ioo (0 : ℝ) 1 →
      1 - exp (-(1 / (1 - Sm) - 1 / (1 - S))) ≤ 1 / (1 - Sa - Sb) - 1 / (1 - S) := by
    intro S hS
    have e1 := add_one_le_exp (-(1 / (1 - Sm) - 1 / (1 - S)))
    have e2 : 1 / (1 - Sm) ≤ 1 / (1 - Sa - Sb) :=
      one_div_le_one_div_of_le h1ab (by linarith)
    linarith
  have ka := mul_le_mul_of_nonneg_left (key Sa ha) ha.1.le
  have kb := mul_le_mul_of_nonneg_left (key Sb hb) hb.1.le
  have eD : Sa + Sb - Sm = Sa * (1 - exp (-(1 / (1 - Sm) - 1 / (1 - Sa))))
      + Sb * (1 - exp (-(1 / (1 - Sm) - 1 / (1 - Sb)))) := by
    linear_combination -hid
  have h1a : 0 < 1 - Sa := by linarith [ha.2]
  have h1b : 0 < 1 - Sb := by linarith [hb.2]
  have eR : Sa * (1 / (1 - Sa - Sb) - 1 / (1 - Sa)) + Sb * (1 / (1 - Sa - Sb) - 1 / (1 - Sb))
      = 2 * Sa * Sb * (2 - Sa - Sb) / (2 * ((1 - Sa - Sb) * (1 - Sa) * (1 - Sb))) := by
    field_simp; ring
  linarith

end Delta

/-! ## Likevekten før og etter -/

section Bounds

variable {φ : Type*}

/-- Andelen faller i 𝒜: s(𝒜₀) ≤ s(𝒜₁) når 𝒜₁ ≤ 𝒜₀. -/
lemma share_anti {T A0 A1 : ℝ} (hT : 0 ≤ T) (hA1 : 0 < A1) (h : A1 ≤ A0) :
    shareOf (T / A0) ≤ shareOf (T / A1) :=
  shareOf_strictMonoOn.monotoneOn (div_nonneg hT (hA1.trans_le h).le) (div_nonneg hT hA1.le)
    (div_le_div_of_nonneg_left hT hA1 h)

/-- **Andelsgevinst.** Faller aggregatet fra 𝒜₀ til 𝒜₁ og er r = 𝒜₀/𝒜₁, er
s¹ − S ≥ (S − S²/((1 − s¹)² + S)) · ln r, med S = s(𝒜₀) og s¹ = s(𝒜₁). -/
theorem share_gain {T A0 A1 : ℝ} (hT : 0 ≤ T) (hA1 : 0 < A1) (h : A1 ≤ A0) :
    (shareOf (T / A0) - shareOf (T / A0) ^ 2 / ((1 - shareOf (T / A1)) ^ 2 + shareOf (T / A0)))
        * log (A0 / A1)
      ≤ shareOf (T / A1) - shareOf (T / A0) := by
  have hA0 : 0 < A0 := hA1.trans_le h
  rcases hT.lt_or_eq with hT | hT
  swap
  · simp [← hT, shareOf_of_nonpos le_rfl]
  set S := shareOf (T / A0) with hSdef
  set s := shareOf (T / A1) with hsdef
  have hS := shareOf_mem (div_pos hT hA0)
  have hs := shareOf_mem (div_pos hT hA1)
  rw [← hSdef] at hS
  rw [← hsdef] at hs
  have hSs : S ≤ s := share_anti hT.le hA1 h
  have hS0 : S ≠ 0 := hS.1.ne'
  have r0 := rho_shareOf (div_pos hT hA0)
  have r1 := rho_shareOf (div_pos hT hA1)
  rw [← hSdef] at r0
  rw [← hsdef] at r1
  unfold rho at r0 r1
  -- ln s + 1/(1−s) = ln r + ln S + 1/(1−S)
  have hlog : log (A0 / A1) = log (s / S) + (1 / (1 - s) - 1 / (1 - S)) := by
    have : A0 / A1 = (s * exp (1 / (1 - s))) / (S * exp (1 / (1 - S))) := by
      rw [r0, r1]; field_simp
    rw [this, mul_div_mul_comm, log_mul (div_pos hs.1 hS.1).ne' (by positivity), ← exp_sub,
      log_exp]
  have h1 : log (s / S) ≤ (s - S) / S := by
    have := log_le_sub_one_of_pos (div_pos hs.1 hS.1)
    have e : s / S - 1 = (s - S) / S := by field_simp
    linarith
  have h1s : 0 < 1 - s := by linarith [hs.2]
  have h1S : 0 < 1 - S := by linarith [hS.2]
  set q := (1 - s) ^ 2 with hq
  have hqpos : 0 < q := by positivity
  have h2 : 1 / (1 - s) - 1 / (1 - S) ≤ (s - S) / q := by
    rw [div_sub_div _ _ h1s.ne' h1S.ne', div_le_div_iff₀ (mul_pos h1s h1S) hqpos, hq]
    have : 0 ≤ s - S := by linarith
    nlinarith [mul_nonneg this (mul_nonneg h1s.le (by linarith : (0:ℝ) ≤ s - S))]
  have hL : log (A0 / A1) ≤ (s - S) * (q + S) / (S * q) := by
    have : (s - S) / S + (s - S) / q = (s - S) * (q + S) / (S * q) := by
      field_simp
    linarith
  have hqS : 0 < q + S := by linarith [hS.1]
  have hc : S - S ^ 2 / (q + S) = S * q / (q + S) := by
    field_simp; ring
  rw [hc]
  have hc0 : 0 ≤ S * q / (q + S) := div_nonneg (mul_nonneg hS.1.le hqpos.le) hqS.le
  calc S * q / (q + S) * log (A0 / A1)
      ≤ S * q / (q + S) * ((s - S) * (q + S) / (S * q)) := mul_le_mul_of_nonneg_left hL hc0
    _ = s - S := by field_simp [hqS.ne', hqpos.ne']

variable (rest : Finset φ) (T : φ → ℝ) (Ta Tb A0 A1 : ℝ)

/-- Δ = S_a + S_b − S*, med andelene regnet ved 𝒜₀. -/
noncomputable def delta : ℝ :=
  shareOf (Ta / A0) + shareOf (Tb / A0) - shareOf ((Ta + Tb) / A0)

/-- Φ̃ = Σ_g S_g²/((1 − s_g¹)² + S_g) over aktørene etter fusjonen. -/
noncomputable def phiTilde : ℝ :=
  ∑ f ∈ rest, shareOf (T f / A0) ^ 2 / ((1 - shareOf (T f / A1)) ^ 2 + shareOf (T f / A0))
    + shareOf ((Ta + Tb) / A0) ^ 2
      / ((1 - shareOf ((Ta + Tb) / A1)) ^ 2 + shareOf ((Ta + Tb) / A0))

variable {rest T Ta Tb A0 A1}

lemma rho_merged (hTa : 0 < Ta) (hTb : 0 < Tb) (hA0 : 0 < A0) :
    rho (shareOf ((Ta + Tb) / A0)) = rho (shareOf (Ta / A0)) + rho (shareOf (Tb / A0)) := by
  rw [rho_shareOf (div_pos hTa hA0), rho_shareOf (div_pos hTb hA0),
    rho_shareOf (div_pos (add_pos hTa hTb) hA0), add_div]

lemma delta_nonneg' (hTa : 0 < Ta) (hTb : 0 < Tb) (hA0 : 0 < A0) : 0 ≤ delta Ta Tb A0 :=
  delta_nonneg (shareOf_mem (div_pos hTa hA0)) (shareOf_mem (div_pos hTb hA0))
    (shareOf_mem (div_pos (add_pos hTa hTb) hA0)) (rho_merged hTa hTb hA0)

/-- **Aggregatet etter fusjonen.** 𝒜₁ ≤ (1 − Δ) · 𝒜₀, og 1 − Δ > 0. -/
theorem ns_aggregate_le (hT : ∀ f, 0 ≤ T f) (hTa : 0 < Ta) (hTb : 0 < Tb)
    (hA0 : 0 < A0)
    (hpre : 1 / A0 + ∑ f ∈ rest, shareOf (T f / A0) + shareOf (Ta / A0) + shareOf (Tb / A0) = 1)
    (hpost : 1 / A1 + ∑ f ∈ rest, shareOf (T f / A1) + shareOf ((Ta + Tb) / A1) = 1) :
    0 < 1 - delta Ta Tb A0 ∧ A1 ≤ (1 - delta Ta Tb A0) * A0 := by
  have hD := delta_nonneg' hTa hTb hA0
  have hTm : 0 ≤ Ta + Tb := by linarith
  set As := (1 - delta Ta Tb A0) * A0 with hAs
  have hrest0 : 0 ≤ ∑ f ∈ rest, shareOf (T f / A0) :=
    Finset.sum_nonneg (fun f _ => shareOf_nonneg _)
  have h1D : 1 - delta Ta Tb A0 = 1 / A0 + ∑ f ∈ rest, shareOf (T f / A0)
      + shareOf ((Ta + Tb) / A0) := by
    unfold delta; linarith
  have h1Dpos : 0 < 1 - delta Ta Tb A0 := by
    rw [h1D]; have := shareOf_nonneg ((Ta + Tb) / A0); positivity
  refine ⟨h1Dpos, ?_⟩
  have hAspos : 0 < As := mul_pos h1Dpos hA0
  have hAsle : As ≤ A0 := by nlinarith
  -- As = 1 + Σ x_f(𝒜₀) + x_m(𝒜₀)
  have hAsx : As = 1 + ∑ f ∈ rest, attr (T f) A0 + attr (Ta + Tb) A0 := by
    rw [hAs, h1D]; unfold attr; rw [← Finset.mul_sum]; field_simp
  by_contra hlt
  push Not at hlt
  have m0 : A0 ∈ Set.Ioi (0 : ℝ) := hA0
  have ms : As ∈ Set.Ioi (0 : ℝ) := hAspos
  -- G_post(As) ≤ 1
  have hG : 1 / As + ∑ f ∈ rest, shareOf (T f / As) + shareOf ((Ta + Tb) / As) ≤ 1 := by
    have i1 : ∑ f ∈ rest, attr (T f) As ≤ ∑ f ∈ rest, attr (T f) A0 :=
      Finset.sum_le_sum (fun f _ => attr_monotoneOn (hT f) ms m0 hAsle)
    have i2 : attr (Ta + Tb) As ≤ attr (Ta + Tb) A0 := attr_monotoneOn hTm ms m0 hAsle
    have e : 1 / As + ∑ f ∈ rest, shareOf (T f / As) + shareOf ((Ta + Tb) / As)
        = (1 + ∑ f ∈ rest, attr (T f) As + attr (Ta + Tb) As) / As := by
      unfold attr; rw [← Finset.mul_sum]; field_simp
    rw [e, div_le_one hAspos]
    linarith
  have j1 : 1 / A1 < 1 / As := one_div_lt_one_div_of_lt hAspos hlt
  have j2 : ∑ f ∈ rest, shareOf (T f / A1) ≤ ∑ f ∈ rest, shareOf (T f / As) :=
    Finset.sum_le_sum (fun f _ => share_anti (hT f) hAspos hlt.le)
  have j3 : shareOf ((Ta + Tb) / A1) ≤ shareOf ((Ta + Tb) / As) := share_anti hTm hAspos hlt.le
  linarith

/-- **Sats (Nocke–Schutz, øvre grense for velferden).** α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − Δ) ≤ −Δ.
Tapet er altså minst Δ, og Δ ≥ ΔHHI/(1 + 2(S_a + S_b)) (`delta_lower`). -/
theorem ns_welfare_upper (hT : ∀ f, 0 ≤ T f) (hTa : 0 < Ta) (hTb : 0 < Tb)
    (hA0 : 0 < A0) (hA1 : 0 < A1)
    (hpre : 1 / A0 + ∑ f ∈ rest, shareOf (T f / A0) + shareOf (Ta / A0) + shareOf (Tb / A0) = 1)
    (hpost : 1 / A1 + ∑ f ∈ rest, shareOf (T f / A1) + shareOf ((Ta + Tb) / A1) = 1) :
    log (A1 / A0) ≤ log (1 - delta Ta Tb A0) ∧ log (1 - delta Ta Tb A0) ≤ -delta Ta Tb A0 := by
  obtain ⟨hpos, hle⟩ := ns_aggregate_le hT hTa hTb hA0 hpre hpost
  refine ⟨?_, ?_⟩
  · apply log_le_log (div_pos hA1 hA0)
    rw [div_le_iff₀ hA0]; exact hle
  · have := log_le_sub_one_of_pos hpos; linarith

/-- **Sats (Nocke–Schutz, nedre grense for velferden).**
(1 − Δ − Φ̃) · ln(𝒜₀/𝒜₁) ≤ Δ. Er 1 − Δ − Φ̃ > 0, er altså −α·ΔCS ≤ Δ/(1 − Δ − Φ̃). -/
theorem ns_welfare_lower (hT : ∀ f, 0 ≤ T f) (hTa : 0 < Ta) (hTb : 0 < Tb)
    (hA0 : 0 < A0) (hA1 : 0 < A1)
    (hpre : 1 / A0 + ∑ f ∈ rest, shareOf (T f / A0) + shareOf (Ta / A0) + shareOf (Tb / A0) = 1)
    (hpost : 1 / A1 + ∑ f ∈ rest, shareOf (T f / A1) + shareOf ((Ta + Tb) / A1) = 1) :
    (1 - delta Ta Tb A0 - phiTilde rest T Ta Tb A0 A1) * log (A0 / A1) ≤ delta Ta Tb A0 := by
  obtain ⟨hpos, hle⟩ := ns_aggregate_le hT hTa hTb hA0 hpre hpost
  have hD := delta_nonneg' hTa hTb hA0
  have hA10 : A1 ≤ A0 := hle.trans (by nlinarith)
  have hTm : 0 ≤ Ta + Tb := by linarith
  set L := log (A0 / A1) with hL
  have hL0 : 0 ≤ L := log_nonneg (by rw [le_div_iff₀ hA1]; linarith)
  -- utenforalternativet: 1/𝒜₁ − 1/𝒜₀ ≥ (1/𝒜₀) · ln r
  have hout : 1 / A0 * L ≤ 1 / A1 - 1 / A0 := by
    have := log_le_sub_one_of_pos (div_pos hA0 hA1)
    have e : 1 / A1 - 1 / A0 = 1 / A0 * (A0 / A1 - 1) := by field_simp
    rw [e]; exact mul_le_mul_of_nonneg_left this (by positivity)
  have hrest : ∑ f ∈ rest, (shareOf (T f / A0) - shareOf (T f / A0) ^ 2
        / ((1 - shareOf (T f / A1)) ^ 2 + shareOf (T f / A0))) * L
      ≤ ∑ f ∈ rest, (shareOf (T f / A1) - shareOf (T f / A0)) :=
    Finset.sum_le_sum (fun f _ => share_gain (hT f) hA1 hA10)
  have hm := share_gain hTm hA1 hA10
  rw [← Finset.sum_mul, Finset.sum_sub_distrib, Finset.sum_sub_distrib] at hrest
  unfold delta phiTilde
  unfold delta at hpos
  rw [← hL] at hm
  nlinarith

end Bounds

/-! ## Likevektene før og etter fusjonen -/

section Merger

variable {φ : Type*} [DecidableEq φ]

/-- **Nocke–Schutz med eksplisitte grenser, for likevektene.** Aktørene `s` med typer
T ≥ 0 er i likevekt 𝒜₀ = `eqA s T`. Aktør a og b i `s` (a ≠ b, T_a, T_b > 0) fusjonerer
med sortimentene i behold; etter fusjonen er aktørene `s.erase b` med typen T_a + T_b
på a, og likevekten 𝒜₁. Med S_a, S_b andelene før, ΔHHI = 2 S_a S_b, Δ og Φ̃ som over:

* ΔHHI ≤ Δ · (1 + 2(S_a + S_b)),
* α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − Δ) ≤ −Δ,
* (1 − Δ − Φ̃) · (−α·ΔCS) ≤ Δ. -/
theorem ns_bounds (s : Finset φ) (T : φ → ℝ) (hT : ∀ f, 0 ≤ T f) {a b : φ}
    (ha : a ∈ s) (hb : b ∈ s) (hab : a ≠ b) (hTa : 0 < T a) (hTb : 0 < T b) :
    let A0 := eqA s T
    let A1 := eqA (s.erase b) (Function.update T a (T a + T b))
    let Sa := shareOf (T a / A0)
    let Sb := shareOf (T b / A0)
    let rest := (s.erase b).erase a
    2 * Sa * Sb ≤ delta (T a) (T b) A0 * (1 + 2 * (Sa + Sb)) ∧
    log (A1 / A0) ≤ log (1 - delta (T a) (T b) A0) ∧
    log (1 - delta (T a) (T b) A0) ≤ -delta (T a) (T b) A0 ∧
    (1 - delta (T a) (T b) A0 - phiTilde rest T (T a) (T b) A0 A1) * (-log (A1 / A0))
      ≤ delta (T a) (T b) A0 := by
  intro A0 A1 Sa Sb rest
  set T' := Function.update T a (T a + T b) with hT'
  have hT'nn : ∀ f, 0 ≤ T' f := by
    intro f; rw [hT']; by_cases h : f = a
    · subst h; simp; linarith
    · simp [h, hT f]
  have hA0 : 0 < A0 := eqA_pos s hT
  have hA1 : 0 < A1 := eqA_pos (s.erase b) hT'nn
  have hG0 := (isEq_iff hA0).mp (eqA_spec s hT).2
  have hG1 := (isEq_iff hA1).mp (eqA_spec (s.erase b) hT'nn).2
  unfold Gfun at hG0 hG1
  have hab' : a ∈ s.erase b := Finset.mem_erase.mpr ⟨hab, ha⟩
  have hpre : 1 / A0 + ∑ f ∈ rest, shareOf (T f / A0) + shareOf (T a / A0)
      + shareOf (T b / A0) = 1 := by
    rw [← Finset.add_sum_erase s _ hb, ← Finset.add_sum_erase _ _ hab'] at hG0
    linarith
  have hpost : 1 / A1 + ∑ f ∈ rest, shareOf (T f / A1) + shareOf ((T a + T b) / A1) = 1 := by
    rw [← Finset.add_sum_erase _ _ hab'] at hG1
    have e1 : T' a = T a + T b := by simp [hT']
    have e2 : ∑ f ∈ rest, shareOf (T' f / A1) = ∑ f ∈ rest, shareOf (T f / A1) := by
      apply Finset.sum_congr rfl
      intro f hf
      have : f ≠ a := (Finset.mem_erase.mp hf).1
      simp [hT', this]
    rw [e1, e2] at hG1
    linarith
  have hSa := shareOf_mem (div_pos hTa hA0)
  have hSb := shareOf_mem (div_pos hTb hA0)
  have hSm := shareOf_mem (div_pos (add_pos hTa hTb) hA0)
  have hlow := delta_lower hSa hSb hSm (rho_merged hTa hTb hA0)
  obtain ⟨u1, u2⟩ := ns_welfare_upper hT hTa hTb hA0 hA1 hpre hpost
  have hl := ns_welfare_lower hT hTa hTb hA0 hA1 hpre hpost
  have hlog : log (A0 / A1) = -log (A1 / A0) := by
    rw [← log_inv, inv_div]
  refine ⟨?_, u1, u2, ?_⟩
  · unfold delta; exact hlow
  · rw [← hlog]; exact hl

end Merger

end NockeSchutz
end Aggregative
end Kindex
