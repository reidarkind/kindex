import Mathlib
import Kindex.Aggregative
import Kindex.Calibration

/-!
# K-index: indirekte nytte i CES og sats 17 i velferdsform (del 7.5 og tillegg B.3)

Del 1, indirekte nytte. Varene er indeksert med en endelig mengde `ι`; utenforalternativet
er én av varene (vekt 1, pris 1), se `cesH_option`. Med CES-nytte
U(q) = (Σ_j a_j^{1/σ} q_j^{(σ−1)/σ})^{σ/(σ−1)}, σ > 1, og budsjett Σ_j p_j q_j ≤ Y er

* `ces_utility_le`       — U(q) ≤ Y · H^{1/(σ−1)} for alle tillatte q (Hölder)
* `ces_demand_budget`, `ces_demand_utility` — etterspørselen q_j = a_j p_j^{−σ} Y/H
  bruker hele budsjettet og gir U = Y · H^{1/(σ−1)}
* `ces_indirect_utility` — V = Y · H^{1/(σ−1)} er maksimum (`IsGreatest`)
* `ces_log_V`            — ln V = ln Y + ln H/(σ − 1)
* `cesH_option`          — med utenforalternativet er H = 1 + Σ_j a_j p_j^{1−σ}

Del 2, sats 17 for CES i velferdsform:

* `ces_welfare_change`   — (σ − 1)(ln V₁ − ln V₀) = ln(H₁/H₀) ved fast Y
* `closure_welfare_ces`  — lukking: (σ − 1) Δ ln V ≤ ln(1 − q), strengt når både R og Rᶜ
  er ikke-tomme
* `ces_cv_spec`, `closure_cv_ces` — kompenserende variasjon ΔW = Y((H₀/H₁)^{1/(σ−1)} − 1)
  holder nytten uendret, og ved lukking er ΔW ≥ Y((1 − q)^{−1/(σ−1)} − 1) ≥ 0

Del 3, fra prisnivå til aggregatligningen:

* `ces_price_level_aggregate` — gir førsteordensbetingelsene på prisnivå (som i
  `Calibration.ces_foc_common_lerner`) felles Lerner-indeks L_f = 1/(σ − (σ − 1)S_f), så
  oppfyller aktørens utgiftsandel S_f = Σ_(j∈J_f) a_j p_j^{1−σ}/H ligningen
  T_f κ(S_f) = H S_f med T_f = Σ_(j∈J_f) a_j c_j^{1−σ}, og S_f = `cesShare σ T_f H`
-/

open Finset Real

namespace Kindex
namespace CesWelfare

variable {ι : Type*} [Fintype ι]

/-! ## Del 1: indirekte nytte -/

/-- CES-indeksen Σ_j a_j^{1/σ} q_j^{(σ−1)/σ}. -/
noncomputable def cesIndex (σ : ℝ) (a q : ι → ℝ) : ℝ :=
  ∑ j, a j ^ (1 / σ) * q j ^ ((σ - 1) / σ)

/-- CES-nytten U(q) = (Σ_j a_j^{1/σ} q_j^{(σ−1)/σ})^{σ/(σ−1)}. -/
noncomputable def cesU (σ : ℝ) (a q : ι → ℝ) : ℝ := cesIndex σ a q ^ (σ / (σ - 1))

/-- Prisindeksen H = Σ_j a_j p_j^{1−σ}. -/
noncomputable def cesH (σ : ℝ) (a p : ι → ℝ) : ℝ := ∑ j, a j * p j ^ (1 - σ)

/-- CES-etterspørselen q_j = a_j p_j^{−σ} Y/H. -/
noncomputable def cesDemand (σ : ℝ) (a p : ι → ℝ) (Y : ℝ) (j : ι) : ℝ :=
  a j * p j ^ (-σ) * Y / cesH σ a p

/-- Indirekte nytte V = Y · H^{1/(σ−1)}. -/
noncomputable def cesV (σ : ℝ) (a p : ι → ℝ) (Y : ℝ) : ℝ := Y * cesH σ a p ^ (1 / (σ - 1))

variable {σ Y : ℝ} {a p : ι → ℝ}

lemma cesH_pos [Nonempty ι] (ha : ∀ j, 0 < a j) (hp : ∀ j, 0 < p j) : 0 < cesH σ a p :=
  Finset.sum_pos (fun j _ => mul_pos (ha j) (rpow_pos_of_pos (hp j) _)) Finset.univ_nonempty

/-- Med utenforalternativet som vare `none` (vekt 1, pris 1) er H = 1 + Σ_j a_j p_j^{1−σ}. -/
theorem cesH_option (a : ι → ℝ) (p : ι → ℝ) :
    cesH σ (fun o : Option ι => o.elim 1 a) (fun o => o.elim 1 p) = 1 + cesH σ a p := by
  simp [cesH, Fintype.sum_option]

/-- **Hölder-steget.** For q ≥ 0 med Σ_j p_j q_j ≤ Y er U(q) ≤ Y · H^{1/(σ−1)}. -/
theorem ces_utility_le (hσ : 1 < σ) (ha : ∀ j, 0 < a j) (hp : ∀ j, 0 < p j)
    (q : ι → ℝ) (hq : ∀ j, 0 ≤ q j) (hb : ∑ j, p j * q j ≤ Y) :
    cesU σ a q ≤ cesV σ a p Y := by
  have hσ0 : 0 < σ := by linarith
  have hσ1 : 0 < σ - 1 := by linarith
  set e : ℝ := (σ - 1) / σ with he
  set r : ℝ := σ / (σ - 1) with hr
  have hpq : σ.HolderConjugate r := (Real.holderConjugate_iff_eq_conjExponent hσ).2 rfl
  set f : ι → ℝ := fun j => a j ^ (1 / σ) * p j ^ (-e)
  set g : ι → ℝ := fun j => (p j * q j) ^ e
  have hf : ∀ j, 0 ≤ f j := fun j =>
    mul_nonneg (rpow_nonneg (ha j).le _) (rpow_nonneg (hp j).le _)
  have hg : ∀ j, 0 ≤ g j := fun j => rpow_nonneg (mul_nonneg (hp j).le (hq j)) _
  have hfg : ∀ j, f j * g j = a j ^ (1 / σ) * q j ^ e := by
    intro j
    simp only [f, g]
    rw [mul_rpow (hp j).le (hq j), mul_assoc, ← mul_assoc (p j ^ (-e)),
      ← rpow_add (hp j), neg_add_cancel, rpow_zero, one_mul]
  have hfσ : ∀ j, f j ^ σ = a j * p j ^ (1 - σ) := by
    intro j
    simp only [f]
    rw [mul_rpow (rpow_nonneg (ha j).le _) (rpow_nonneg (hp j).le _), ← rpow_mul (ha j).le,
      ← rpow_mul (hp j).le, one_div, inv_mul_cancel₀ hσ0.ne', rpow_one]
    congr 2
    rw [he]; field_simp; ring
  have hgr : ∀ j, g j ^ r = p j * q j := by
    intro j
    simp only [g]
    rw [← rpow_mul (mul_nonneg (hp j).le (hq j)), he, hr]
    rw [show (σ - 1) / σ * (σ / (σ - 1)) = 1 by field_simp, rpow_one]
  have hold := inner_le_Lp_mul_Lq_of_nonneg Finset.univ hpq (fun j _ => hf j) (fun j _ => hg j)
  simp only [hfg, hfσ, hgr] at hold
  -- hold : cesIndex ≤ H^{1/σ} · (Σ p q)^{1/r}
  have hI0 : 0 ≤ cesIndex σ a q :=
    Finset.sum_nonneg (fun j _ => mul_nonneg (rpow_nonneg (ha j).le _) (rpow_nonneg (hq j) _))
  have hH0 : 0 ≤ cesH σ a p :=
    Finset.sum_nonneg (fun j _ => mul_nonneg (ha j).le (rpow_nonneg (hp j).le _))
  have hB0 : 0 ≤ ∑ j, p j * q j :=
    Finset.sum_nonneg (fun j _ => mul_nonneg (hp j).le (hq j))
  have hr0 : 0 < r := div_pos hσ0 hσ1
  have hle : cesIndex σ a q ^ r ≤
      ((cesH σ a p) ^ (1 / σ) * (∑ j, p j * q j) ^ (1 / r)) ^ r :=
    rpow_le_rpow hI0 hold hr0.le
  rw [mul_rpow (rpow_nonneg hH0 _) (rpow_nonneg hB0 _), ← rpow_mul hH0, ← rpow_mul hB0,
    one_div_mul_cancel hr0.ne', rpow_one] at hle
  have hexp : 1 / σ * r = 1 / (σ - 1) := by rw [hr]; field_simp
  rw [hexp] at hle
  unfold cesU cesV
  calc cesIndex σ a q ^ r ≤ cesH σ a p ^ (1 / (σ - 1)) * ∑ j, p j * q j := hle
    _ ≤ cesH σ a p ^ (1 / (σ - 1)) * Y :=
        mul_le_mul_of_nonneg_left hb (rpow_nonneg hH0 _)
    _ = Y * cesH σ a p ^ (1 / (σ - 1)) := mul_comm _ _

/-- Etterspørselen bruker hele budsjettet: Σ_j p_j q_j = Y. -/
theorem ces_demand_budget [Nonempty ι] (ha : ∀ j, 0 < a j) (hp : ∀ j, 0 < p j) :
    ∑ j, p j * cesDemand σ a p Y j = Y := by
  have hH := cesH_pos (σ := σ) ha hp
  have e : ∀ j, p j * cesDemand σ a p Y j = a j * p j ^ (1 - σ) * (Y / cesH σ a p) := by
    intro j
    unfold cesDemand
    rw [show (1 : ℝ) - σ = 1 + -σ by ring, rpow_add (hp j), rpow_one]
    field_simp
  simp_rw [e, ← Finset.sum_mul]
  change cesH σ a p * (Y / cesH σ a p) = Y
  field_simp

lemma cesDemand_nonneg (ha : ∀ j, 0 < a j) (hp : ∀ j, 0 < p j) (hY : 0 ≤ Y) (j : ι) :
    0 ≤ cesDemand σ a p Y j := by
  unfold cesDemand
  have : 0 ≤ cesH σ a p :=
    Finset.sum_nonneg (fun j _ => mul_nonneg (ha j).le (rpow_nonneg (hp j).le _))
  exact div_nonneg (mul_nonneg (mul_nonneg (ha j).le (rpow_nonneg (hp j).le _)) hY) this

/-- Etterspørselen gir nytten U = Y · H^{1/(σ−1)}. -/
theorem ces_demand_utility [Nonempty ι] (hσ : 1 < σ) (ha : ∀ j, 0 < a j)
    (hp : ∀ j, 0 < p j) (hY : 0 ≤ Y) :
    cesU σ a (cesDemand σ a p Y) = cesV σ a p Y := by
  have hσ0 : 0 < σ := by linarith
  have hσ1 : 0 < σ - 1 := by linarith
  have hH := cesH_pos (σ := σ) ha hp
  set H := cesH σ a p
  set e : ℝ := (σ - 1) / σ with he
  have hYH : 0 ≤ Y / H := div_nonneg hY hH.le
  have hterm : ∀ j, a j ^ (1 / σ) * cesDemand σ a p Y j ^ e
      = a j * p j ^ (1 - σ) * (Y / H) ^ e := by
    intro j
    have hq : cesDemand σ a p Y j = a j * p j ^ (-σ) * (Y / H) := by
      unfold cesDemand; ring
    rw [hq, mul_rpow (mul_nonneg (ha j).le (rpow_nonneg (hp j).le _)) hYH,
      mul_rpow (ha j).le (rpow_nonneg (hp j).le _), ← rpow_mul (hp j).le,
      ← mul_assoc, ← mul_assoc, ← rpow_add (ha j)]
    rw [show 1 / σ + e = 1 by rw [he]; field_simp; ring, rpow_one,
      show -σ * e = 1 - σ by rw [he]; field_simp; ring]
  have hI : cesIndex σ a (cesDemand σ a p Y) = H * (Y / H) ^ e := by
    unfold cesIndex
    exact (Finset.sum_congr rfl (fun j _ => hterm j)).trans (by rw [← Finset.sum_mul]; rfl)
  unfold cesU cesV
  rw [hI, mul_rpow hH.le (rpow_nonneg hYH _), ← rpow_mul hYH,
    show e * (σ / (σ - 1)) = 1 by rw [he]; field_simp, rpow_one, div_eq_mul_inv Y H,
    show σ / (σ - 1) = 1 / (σ - 1) + 1 by field_simp; ring, rpow_add hH, rpow_one]
  field_simp
  exact mul_comm _ _

/-- **Indirekte nytte i CES.** V = Y · H^{1/(σ−1)} er maksimal nytte under budsjettet,
og den nås av etterspørselen q_j = a_j p_j^{−σ} Y/H. -/
theorem ces_indirect_utility [Nonempty ι] (hσ : 1 < σ) (ha : ∀ j, 0 < a j)
    (hp : ∀ j, 0 < p j) (hY : 0 ≤ Y) :
    IsGreatest {u | ∃ q : ι → ℝ, (∀ j, 0 ≤ q j) ∧ ∑ j, p j * q j ≤ Y ∧ u = cesU σ a q}
      (cesV σ a p Y) := by
  refine ⟨⟨cesDemand σ a p Y, cesDemand_nonneg ha hp hY, (ces_demand_budget ha hp).le,
    (ces_demand_utility hσ ha hp hY).symm⟩, ?_⟩
  rintro u ⟨q, hq, hb, rfl⟩
  exact ces_utility_le hσ ha hp q hq hb

/-- **ln V = ln Y + ln H/(σ − 1).** -/
theorem ces_log_V [Nonempty ι] (ha : ∀ j, 0 < a j) (hp : ∀ j, 0 < p j) (hY : 0 < Y) :
    log (cesV σ a p Y) = log Y + log (cesH σ a p) / (σ - 1) := by
  have hH := cesH_pos (σ := σ) ha hp
  unfold cesV
  rw [log_mul hY.ne' (rpow_pos_of_pos hH _).ne', log_rpow hH]
  ring

/-! ## Del 2: sats 17 i velferdsform -/

/-- Nytten som funksjon av H ved fast utgift Y: V = Y · H^{1/(σ−1)}. -/
noncomputable def VofH (σ Y H : ℝ) : ℝ := Y * H ^ (1 / (σ - 1))

/-- **(σ − 1) Δ ln V = ln(H₁/H₀)** ved fast Y. -/
theorem ces_welfare_change (hσ : 1 < σ) (hY : 0 < Y) {H0 H1 : ℝ} (hH0 : 0 < H0)
    (hH1 : 0 < H1) :
    (σ - 1) * (log (VofH σ Y H1) - log (VofH σ Y H0)) = log (H1 / H0) := by
  have hσ1 : σ - 1 ≠ 0 := by linarith
  unfold VofH
  rw [log_mul hY.ne' (rpow_pos_of_pos hH1 _).ne', log_mul hY.ne' (rpow_pos_of_pos hH0 _).ne',
    log_rpow hH1, log_rpow hH0, log_div hH1.ne' hH0.ne']
  field_simp
  ring

/-- **Sats 17 for CES, velferdsform.** H₀ er likevekten før og H₁ likevekten når
aktørene i `R` er fjernet, q = Σ_(f∈R) h_f(H₀)/H₀. Ved fast utgift Y er
(σ − 1)(ln V₁ − ln V₀) ≤ ln(1 − q), strengt når R og Rᶜ begge er ikke-tomme. -/
theorem closure_welfare_ces {φ : Type*} [Fintype φ] [DecidableEq φ] (hσ : 1 < σ) (hY : 0 < Y)
    (T : φ → ℝ) (hT : ∀ f, 0 < T f) (R : Finset φ) (H0 H1 : ℝ) (hH0 : 0 < H0) (hH1 : 0 < H1)
    (heq0 : H0 = 1 + ∑ f, Aggregative.cesAttr σ (T f) H0)
    (heq1 : H1 = 1 + ∑ f ∈ Rᶜ, Aggregative.cesAttr σ (T f) H1) :
    (σ - 1) * (log (VofH σ Y H1) - log (VofH σ Y H0))
        ≤ log (1 - (∑ f ∈ R, Aggregative.cesAttr σ (T f) H0) / H0) ∧
    (R.Nonempty → (Rᶜ).Nonempty →
      (σ - 1) * (log (VofH σ Y H1) - log (VofH σ Y H0))
        < log (1 - (∑ f ∈ R, Aggregative.cesAttr σ (T f) H0) / H0)) := by
  rw [ces_welfare_change hσ hY hH0 hH1]
  exact Aggregative.closure_price_response_ces hσ T hT R H0 H1 hH0 hH1 heq0 heq1

/-- Kompenserende variasjon ΔW = Y((H₀/H₁)^{1/(σ−1)} − 1). -/
noncomputable def cesCV (σ Y H0 H1 : ℝ) : ℝ := Y * ((H0 / H1) ^ (1 / (σ - 1)) - 1)

/-- ΔW er inntekten som holder nytten uendret: V(Y + ΔW, H₁) = V(Y, H₀). -/
theorem ces_cv_spec {H0 H1 : ℝ} (hH0 : 0 < H0) (hH1 : 0 < H1) :
    VofH σ (Y + cesCV σ Y H0 H1) H1 = VofH σ Y H0 := by
  unfold VofH cesCV
  rw [div_rpow hH0.le hH1.le]
  have : 0 < H1 ^ (1 / (σ - 1)) := rpow_pos_of_pos hH1 _
  field_simp
  ring

/-- **Sats 17 for CES, i kroner.** Ved lukking er den kompenserende variasjonen minst
Y((1 − q)^{−1/(σ−1)} − 1), som er ikke-negativ. -/
theorem closure_cv_ces {φ : Type*} [Fintype φ] [DecidableEq φ] (hσ : 1 < σ) (hY : 0 < Y)
    (T : φ → ℝ) (hT : ∀ f, 0 < T f) (R : Finset φ) (H0 H1 : ℝ) (hH0 : 0 < H0) (hH1 : 0 < H1)
    (heq0 : H0 = 1 + ∑ f, Aggregative.cesAttr σ (T f) H0)
    (heq1 : H1 = 1 + ∑ f ∈ Rᶜ, Aggregative.cesAttr σ (T f) H1) :
    let q := (∑ f ∈ R, Aggregative.cesAttr σ (T f) H0) / H0
    0 ≤ Y * ((1 - q)⁻¹ ^ (1 / (σ - 1)) - 1) ∧
      Y * ((1 - q)⁻¹ ^ (1 / (σ - 1)) - 1) ≤ cesCV σ Y H0 H1 := by
  intro q
  have hσ1 : 0 < σ - 1 := by linarith
  have hk : 0 < 1 / (σ - 1) := by positivity
  have hle := (Aggregative.closure_price_response_ces hσ T hT R H0 H1 hH0 hH1 heq0 heq1).1
  have hrat : 0 < H1 / H0 := div_pos hH1 hH0
  have hq1 : 0 < 1 - q := by
    -- 1 − q = (1 + Σ_{f∉R} h_f(H₀))/H₀ > 0
    have hsplit : ∑ f, Aggregative.cesAttr σ (T f) H0
        = ∑ f ∈ R, Aggregative.cesAttr σ (T f) H0 + ∑ f ∈ Rᶜ, Aggregative.cesAttr σ (T f) H0 :=
      (Finset.sum_add_sum_compl R _).symm
    have hrest : 0 ≤ ∑ f ∈ Rᶜ, Aggregative.cesAttr σ (T f) H0 :=
      Finset.sum_nonneg (fun f _ =>
        mul_nonneg hH0.le (Aggregative.cesShare_spec hσ (hT f) hH0).1.1.le)
    have : 1 - q = (1 + ∑ f ∈ Rᶜ, Aggregative.cesAttr σ (T f) H0) / H0 := by
      simp only [q]; field_simp; linarith
    rw [this]; positivity
  have hle' : H1 / H0 ≤ 1 - q := (log_le_log_iff hrat hq1).1 hle
  have hinv : (1 - q)⁻¹ ≤ H0 / H1 := by
    rw [← inv_div]; exact inv_anti₀ hrat hle'
  have hq1le : 1 - q ≤ 1 := by
    have : 0 ≤ q := div_nonneg (Finset.sum_nonneg (fun f _ =>
      mul_nonneg hH0.le (Aggregative.cesShare_spec hσ (hT f) hH0).1.1.le)) hH0.le
    linarith
  constructor
  · apply mul_nonneg hY.le
    have : 1 ≤ (1 - q)⁻¹ := one_le_inv₀ hq1 |>.2 hq1le
    linarith [one_le_rpow this hk.le]
  · unfold cesCV
    apply mul_le_mul_of_nonneg_left _ hY.le
    linarith [rpow_le_rpow (inv_pos.2 hq1).le hinv hk.le]

/-! ## Del 3: fra førsteordensbetingelsene på prisnivå til aggregatligningen -/

/-- **Prisnivå → aggregatligning (del 7.5, CES).** Aktøren har produktene `J` med vekter
a_j > 0 og kostnader c_j > 0, og prisene p_j = c_j/(1 − L) med felles Lerner-indeks L.
Utgiftsandelen er S_f = Σ_(j∈J) a_j p_j^{1−σ}/H. Er L = 1/(σ − (σ − 1)S_f), slik
`Calibration.ces_foc_common_lerner` gir fra førsteordensbetingelsene, og S_f < 1, så er
T_f κ(S_f) = H S_f med T_f = Σ_(j∈J) a_j c_j^{1−σ}, altså S_f = `cesShare σ T_f H`. -/
theorem ces_price_level_aggregate {κ : Type*} (J : Finset κ) (hJ : J.Nonempty)
    (a c : κ → ℝ) (ha : ∀ j, 0 < a j) (hc : ∀ j, 0 < c j) (hσ : 1 < σ) (H : ℝ) (hH : 0 < H)
    (L : ℝ) (Sf : ℝ) (hSf : Sf = (∑ j ∈ J, a j * (c j / (1 - L)) ^ (1 - σ)) / H)
    (hSf1 : Sf < 1) (hL : L = Calibration.cesLerner σ Sf) :
    (∑ j ∈ J, a j * c j ^ (1 - σ)) * Aggregative.kappa σ Sf = H * Sf ∧
      Aggregative.cesShare σ (∑ j ∈ J, a j * c j ^ (1 - σ)) H = Sf := by
  have hd := Calibration.ces_den_pos hσ hSf1
  have hL1 : 0 < 1 - L := by rw [hL]; linarith [Calibration.cesLerner_lt_one hσ hSf1]
  have hbase : Aggregative.cesBase σ Sf = 1 - L := by
    rw [hL]; unfold Aggregative.cesBase Calibration.cesLerner
    field_simp; ring
  have hkap : Aggregative.kappa σ Sf = (1 - L) ^ (σ - 1) := by
    unfold Aggregative.kappa; rw [hbase]
  have hterm : ∀ j, a j * (c j / (1 - L)) ^ (1 - σ) = a j * c j ^ (1 - σ) * (1 - L) ^ (σ - 1) := by
    intro j
    rw [div_rpow (hc j).le hL1.le, show (1 : ℝ) - σ = -(σ - 1) by ring, rpow_neg hL1.le]
    field_simp
  have hmain : (∑ j ∈ J, a j * c j ^ (1 - σ)) * Aggregative.kappa σ Sf = H * Sf := by
    rw [hkap, hSf, Finset.sum_mul]
    simp_rw [hterm]
    field_simp
    exact Finset.sum_congr rfl (fun j _ => by ring)
  have hT : 0 < ∑ j ∈ J, a j * c j ^ (1 - σ) :=
    Finset.sum_pos (fun j _ => mul_pos (ha j) (rpow_pos_of_pos (hc j) _)) hJ
  have hS0 : 0 ≤ Sf := by
    rw [hSf]
    exact div_nonneg (Finset.sum_nonneg (fun j _ =>
      mul_nonneg (ha j).le (rpow_nonneg (div_pos (hc j) hL1).le _))) hH.le
  exact ⟨hmain, Aggregative.cesShare_eq hσ hT hH ⟨hS0, hSf1.le⟩ hmain⟩

end CesWelfare
end Kindex
