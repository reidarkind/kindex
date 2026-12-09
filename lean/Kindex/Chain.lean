import Mathlib
import Kindex.Basic

/-!
# K-indeksen, del 2: kjederegel, markup-grenser og ufullstendige data

* `chain_rule`               — K = H(nedstrøms) + Σ_j c_j · H(oppstrøms | j), også med nuller
* `mutual_info_nonneg`       — I(oppstrøms; nedstrøms) ≥ 0, også med nuller
* `exp_sum_le_sum_exp`       — Jensen for eksponentialfunksjonen
* `cond_concentration_bound` — kundemøtt konsentrasjon ≥ e^{−h}
* `chain_amgm`               — Σ_t e^{−h_t} ≥ T · e^{−K/T}
* `markup_ge_of_convex`      — snittmarkup ≥ m(HHI) for konveks m
* `markup_ge_entropy_bound`  — snittmarkup ≥ m(e^{−H}) for konveks, voksende m
* `merger_raises_markup`     — fusjon hever andelsvektet markup når m er voksende
* `merger_lowers_entropy`    — fusjon senker Shannon-entropien
* `cournot_lerner`, `cournot_hhi` — Cournot: Lerner = andel/ε, snitt = HHI/ε
* `successive_cournot`, `integrated_cournot`, `double_marginalization`
* `isoelastic_chain`         — P/c = Π 1/(1 − 1/(n_t ε))
* `path_sq_le_marginal_sq`   — sti-HHI ≤ leddets HHI
* `residual_sq_le`, `residual_sq_ge`, `residual_entropy_ge` — intervaller
-/

open Finset Real

namespace Kindex

section ChainRule

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

/-- **Kjederegelen (to ledd).** Stientropien er nedstrømsleddets entropi pluss
den andelsvektede entropien i hver kundes leverandørportefølje. Gjelder også
når noen lenker er stengt (P i j = 0). -/
theorem chain_rule (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j) :
    -∑ i, ∑ j, P i j * log (P i j)
      = -∑ j, (∑ i, P i j) * log (∑ i, P i j)
        + ∑ j, (∑ i, P i j) *
            (-∑ i, (P i j / ∑ i', P i' j) * log (P i j / ∑ i', P i' j)) := by
  rw [Finset.sum_comm]
  have key : ∀ j, ∑ i, P i j * log (P i j)
      = (∑ i, P i j) * log (∑ i, P i j)
        - (∑ i, P i j) *
            (-∑ i, (P i j / ∑ i', P i' j) * log (P i j / ∑ i', P i' j)) := by
    intro j
    by_cases h0 : ∑ i, P i j = 0
    · have hz : ∀ i, P i j = 0 := by
        intro i
        exact (Finset.sum_eq_zero_iff_of_nonneg (fun i _ => hP i j)).mp h0 i
          (Finset.mem_univ i)
      simp [hz]
    · have hterm : ∀ i, P i j * log (P i j)
          = P i j * log (∑ i', P i' j)
            + (∑ i', P i' j) *
                ((P i j / ∑ i', P i' j) * log (P i j / ∑ i', P i' j)) := by
        intro i
        by_cases hp : P i j = 0
        · simp [hp]
        · rw [log_div hp h0]
          field_simp
          ring
      have hsum : ∑ i, P i j * log (P i j)
          = (∑ i, P i j) * log (∑ i', P i' j)
            + (∑ i', P i' j) *
                ∑ i, (P i j / ∑ i', P i' j) * log (P i j / ∑ i', P i' j) := by
        rw [Finset.sum_mul, Finset.mul_sum, ← Finset.sum_add_distrib]
        exact Finset.sum_congr rfl (fun i _ => hterm i)
      rw [hsum]
      ring
  simp_rw [key]
  rw [Finset.sum_sub_distrib]
  ring

/-- **Gjensidig informasjon er ikke-negativ**, også når lenker er stengt.
Dette er den vertikale komponenten C i K = Σ H_t − C. -/
theorem mutual_info_nonneg (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j)
    (hsum : ∑ i, ∑ j, P i j = 1) :
    0 ≤ ∑ i, ∑ j, P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j))) := by
  have hterm : ∀ i j,
      (P i j - (∑ j', P i j') * (∑ i', P i' j))
        ≤ P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j))) := by
    intro i j
    have hr : 0 ≤ ∑ j', P i j' := Finset.sum_nonneg (fun j' _ => hP i j')
    have hc : 0 ≤ ∑ i', P i' j := Finset.sum_nonneg (fun i' _ => hP i' j)
    rcases (hP i j).eq_or_lt with h0 | hpos
    · rw [← h0]
      simp only [zero_mul, zero_sub, zero_div]
      linarith [mul_nonneg hr hc]
    · have hr' : 0 < ∑ j', P i j' :=
        lt_of_lt_of_le hpos
          (Finset.single_le_sum (fun j' _ => hP i j') (Finset.mem_univ j))
      have hc' : 0 < ∑ i', P i' j :=
        lt_of_lt_of_le hpos
          (Finset.single_le_sum (fun i' _ => hP i' j) (Finset.mem_univ i))
      have hrc : 0 < (∑ j', P i j') * (∑ i', P i' j) := mul_pos hr' hc'
      have hx : 0 < (∑ j', P i j') * (∑ i', P i' j) / P i j := div_pos hrc hpos
      have hlog := Real.log_le_sub_one_of_pos hx
      have hinv : log (P i j / ((∑ j', P i j') * (∑ i', P i' j)))
          = -log ((∑ j', P i j') * (∑ i', P i' j) / P i j) := by
        rw [← Real.log_inv, inv_div]
      rw [hinv]
      have h2 : P i j * log ((∑ j', P i j') * (∑ i', P i' j) / P i j)
          ≤ P i j * ((∑ j', P i j') * (∑ i', P i' j) / P i j - 1) :=
        mul_le_mul_of_nonneg_left hlog hpos.le
      have h3 : P i j * ((∑ j', P i j') * (∑ i', P i' j) / P i j - 1)
          = (∑ j', P i j') * (∑ i', P i' j) - P i j := by
        field_simp
      linarith
  have hprod : ∑ i, ∑ j, (∑ j', P i j') * (∑ i', P i' j) = 1 := by
    rw [← Finset.sum_mul_sum, hsum]
    have : ∑ j, ∑ i', P i' j = 1 := by rw [Finset.sum_comm]; exact hsum
    rw [this]
    ring
  have hlow : ∑ i, ∑ j, (P i j - (∑ j', P i j') * (∑ i', P i' j))
      ≤ ∑ i, ∑ j, P i j * log (P i j / ((∑ j', P i j') * (∑ i', P i' j))) :=
    Finset.sum_le_sum (fun i _ => Finset.sum_le_sum (fun j _ => hterm i j))
  have hzero : ∑ i, ∑ j, (P i j - (∑ j', P i j') * (∑ i', P i' j)) = 0 := by
    simp_rw [Finset.sum_sub_distrib]
    rw [hsum, hprod]
    ring
  linarith

/-- **Sti-HHI er aldri større enn leddets HHI.** -/
theorem path_sq_le_marginal_sq (P : ι → κ → ℝ) (hP : ∀ i j, 0 ≤ P i j) :
    ∑ i, ∑ j, P i j ^ 2 ≤ ∑ i, (∑ j, P i j) ^ 2 := by
  apply Finset.sum_le_sum
  intro i _
  have hle : ∀ j, P i j ^ 2 ≤ P i j * ∑ j', P i j' := by
    intro j
    have h1 : P i j ≤ ∑ j', P i j' :=
      Finset.single_le_sum (fun j' _ => hP i j') (Finset.mem_univ j)
    nlinarith [hP i j]
  calc ∑ j, P i j ^ 2 ≤ ∑ j, P i j * ∑ j', P i j' :=
        Finset.sum_le_sum (fun j _ => hle j)
    _ = (∑ j, P i j) ^ 2 := by rw [← Finset.sum_mul]; ring

end ChainRule

section Jensen

variable {κ : Type*} [Fintype κ]

/-- Jensen for eksponentialfunksjonen. -/
theorem exp_sum_le_sum_exp (w x : κ → ℝ) (hw : ∀ j, 0 ≤ w j) (hsum : ∑ j, w j = 1) :
    exp (∑ j, w j * x j) ≤ ∑ j, w j * exp (x j) := by
  have h := convexOn_exp.map_sum_le (t := Finset.univ) (w := w) (p := x)
    (fun j _ => hw j) hsum (fun j _ => Set.mem_univ _)
  simpa [smul_eq_mul] using h

/-- **Kundemøtt konsentrasjon.** Har kunde `j` vekt `c j`, og konsentrasjonen
`g j` blant leverandørene hennes er minst e^{−H_j}, så er den vektede
konsentrasjonen minst e^{−h}, der h = Σ c_j H_j er den betingede entropien. -/
theorem cond_concentration_bound (c g H : κ → ℝ) (hc : ∀ j, 0 ≤ c j)
    (hsum : ∑ j, c j = 1) (hg : ∀ j, exp (-H j) ≤ g j) :
    exp (-∑ j, c j * H j) ≤ ∑ j, c j * g j := by
  have h1 := exp_sum_le_sum_exp c (fun j => -H j) hc hsum
  have h2 : ∑ j, c j * -H j = -∑ j, c j * H j := by
    rw [← Finset.sum_neg_distrib]
    exact Finset.sum_congr rfl (fun j _ => by ring)
  rw [h2] at h1
  have h3 : ∑ j, c j * exp (-H j) ≤ ∑ j, c j * g j :=
    Finset.sum_le_sum (fun j _ => mul_le_mul_of_nonneg_left (hg j) (hc j))
  linarith

/-- **K-markup-grensen (AM–GM-steget).** For T ledd med kundemøtte entropier
h_t er Σ_t e^{−h_t} ≥ T · e^{−K/T}, der K = Σ_t h_t. -/
theorem chain_amgm {τ : Type*} [Fintype τ] [Nonempty τ] (h : τ → ℝ) :
    (Fintype.card τ : ℝ) * exp (-(∑ t, h t) / Fintype.card τ) ≤ ∑ t, exp (-h t) := by
  have hT : (0 : ℝ) < Fintype.card τ := by exact_mod_cast Fintype.card_pos
  have hJ := exp_sum_le_sum_exp (fun _ : τ => (1 : ℝ) / Fintype.card τ) (fun t => -h t)
    (fun _ => by positivity)
    (by simp [Finset.card_univ])
  have h1 : ∑ t, (1 : ℝ) / Fintype.card τ * -h t = -(∑ t, h t) / Fintype.card τ := by
    rw [← Finset.mul_sum, Finset.sum_neg_distrib]
    ring
  have h2 : ∑ t, (1 : ℝ) / Fintype.card τ * exp (-h t)
      = (∑ t, exp (-h t)) / Fintype.card τ := by
    rw [← Finset.mul_sum]
    ring
  rw [h1, h2] at hJ
  rw [le_div_iff₀ hT] at hJ
  linarith

end Jensen

section Markup

variable {ι : Type*} [Fintype ι]

/-- **Markup-grense fra HHI.** Er bedriftens markup en konveks funksjon `m`
av andelen, er andelsvektet snittmarkup minst m(HHI). -/
theorem markup_ge_of_convex (m : ℝ → ℝ) (hm : ConvexOn ℝ (Set.Icc 0 1) m)
    (s : ι → ℝ) (hs : ∀ i, 0 ≤ s i) (hsum : ∑ i, s i = 1) :
    m (∑ i, s i ^ 2) ≤ ∑ i, s i * m (s i) := by
  have hmem : ∀ i, s i ∈ Set.Icc (0 : ℝ) 1 := by
    intro i
    refine ⟨hs i, ?_⟩
    rw [← hsum]
    exact Finset.single_le_sum (fun i _ => hs i) (Finset.mem_univ i)
  have h := hm.map_sum_le (t := Finset.univ) (w := s) (p := s)
    (fun i _ => hs i) hsum (fun i _ => hmem i)
  have h2 : ∑ i, s i • s i = ∑ i, s i ^ 2 :=
    Finset.sum_congr rfl (fun i _ => by simp [smul_eq_mul]; ring)
  rw [h2] at h
  simpa [smul_eq_mul] using h

/-- **Markup-grense fra entropi.** Er `m` i tillegg voksende, er snittmarkup
minst m(e^{−H}), der H er Shannon-entropien til andelene. -/
theorem markup_ge_entropy_bound (m : ℝ → ℝ) (hm : ConvexOn ℝ (Set.Icc 0 1) m)
    (hmono : MonotoneOn m (Set.Icc 0 1))
    (s : ι → ℝ) (hs : ∀ i, 0 < s i) (hsum : ∑ i, s i = 1) :
    m (exp (∑ i, s i * log (s i))) ≤ ∑ i, s i * m (s i) := by
  have h1 := hhi_ge_exp_neg_entropy s hs hsum
  have hle1 : ∑ i, s i ^ 2 ≤ 1 := by
    rw [← hsum]
    apply Finset.sum_le_sum
    intro i _
    have hi1 : s i ≤ 1 := by
      rw [← hsum]
      exact Finset.single_le_sum (fun i _ => (hs i).le) (Finset.mem_univ i)
    nlinarith [hs i]
  have hmemE : exp (∑ i, s i * log (s i)) ∈ Set.Icc (0 : ℝ) 1 :=
    ⟨(exp_pos _).le, le_trans h1 hle1⟩
  have hmemH : ∑ i, s i ^ 2 ∈ Set.Icc (0 : ℝ) 1 :=
    ⟨Finset.sum_nonneg (fun i _ => sq_nonneg _), hle1⟩
  exact le_trans (hmono hmemE hmemH h1)
    (markup_ge_of_convex m hm s (fun i => (hs i).le) hsum)

/-- **Fusjon hever markup.** Er markup voksende i andelen, gir
sammenslåing av to andeler høyere andelsvektet markup (ved gitte andeler). -/
theorem merger_raises_markup (m : ℝ → ℝ) (hmono : MonotoneOn m (Set.Ici 0))
    (a b : ℝ) (ha : 0 ≤ a) (hb : 0 ≤ b) :
    a * m a + b * m b ≤ (a + b) * m (a + b) := by
  have h1 : m a ≤ m (a + b) :=
    hmono (Set.mem_Ici.mpr ha) (Set.mem_Ici.mpr (by linarith)) (by linarith)
  have h2 : m b ≤ m (a + b) :=
    hmono (Set.mem_Ici.mpr hb) (Set.mem_Ici.mpr (by linarith)) (by linarith)
  nlinarith [mul_le_mul_of_nonneg_left h1 ha, mul_le_mul_of_nonneg_left h2 hb]

/-- **Fusjon senker entropien.** -/
theorem merger_lowers_entropy (a b : ℝ) (ha : 0 < a) (hb : 0 < b) :
    -((a + b) * log (a + b)) ≤ -(a * log a) + -(b * log b) := by
  have h1 : log a ≤ log (a + b) := log_le_log ha (by linarith)
  have h2 : log b ≤ log (a + b) := log_le_log hb (by linarith)
  nlinarith [mul_le_mul_of_nonneg_left h1 ha.le, mul_le_mul_of_nonneg_left h2 hb.le]

/-- **Cournot, én bedrift.** Førsteordensbetingelsen P + P'·q = c gir
Lerner-indeks lik andel delt på etterspørselselastisitet. -/
theorem cournot_lerner (P dP Q q c eps : ℝ) (hP : P ≠ 0) (hQ : Q ≠ 0) (hdP : dP ≠ 0)
    (foc : P + dP * q = c) (heps : eps = -P / (dP * Q)) :
    (P - c) / P = (q / Q) / eps := by
  rw [heps, ← foc]
  field_simp
  ring

/-- **Cournot, bransjen.** Andelsvektet Lerner-indeks er HHI/ε. -/
theorem cournot_hhi (s L : ι → ℝ) (eps : ℝ) (h : ∀ i, L i = s i / eps) :
    ∑ i, s i * L i = (∑ i, s i ^ 2) / eps := by
  simp_rw [h]
  rw [Finset.sum_div]
  exact Finset.sum_congr rfl (fun i _ => by ring)

end Markup

section DoubleMarginalization

/-- **Suksessiv Cournot, lineær etterspørsel P = a − bQ.** n₂ nedstrøms og n₁
oppstrøms bedrifter; `foc2` og `foc1` er de symmetriske førsteordens-
betingelsene. Kvantum er konkurransekvantum ganger n₁/(n₁+1) · n₂/(n₂+1). -/
theorem successive_cournot (a b c w Q n1 n2 : ℝ) (hb : 0 < b) (hn1 : 0 < n1)
    (hn2 : 0 < n2)
    (foc2 : a - b * Q - b * Q / n2 = w)
    (foc1 : w - b * (1 + 1 / n2) * Q / n1 = c) :
    Q = (a - c) / b * (n1 / (n1 + 1)) * (n2 / (n2 + 1)) := by
  have h1 : (0 : ℝ) < n1 + 1 := by linarith
  have h2 : (0 : ℝ) < n2 + 1 := by linarith
  have hac : a - c = b * Q * ((n2 + 1) / n2) * ((n1 + 1) / n1) := by
    rw [← foc1, ← foc2]
    field_simp
    ring
  rw [hac]
  field_simp

/-- **Integrert kjede.** Med n integrerte bedrifter og ingen mellompris. -/
theorem integrated_cournot (a b c Q n : ℝ) (hb : 0 < b) (hn : 0 < n)
    (foc : a - b * Q - b * Q / n = c) :
    Q = (a - c) / b * (n / (n + 1)) := by
  have h1 : (0 : ℝ) < n + 1 := by linarith
  have hac : a - c = b * Q * ((n + 1) / n) := by
    rw [← foc]
    field_simp
    ring
  rw [hac]
  field_simp

/-- **Dobbel marginalisering.** To ledd gir strengt lavere kvantumsfaktor enn
ett integrert ledd med samme antall nedstrømsbedrifter. -/
theorem double_marginalization (n1 n2 : ℝ) (hn1 : 0 < n1) (hn2 : 0 < n2) :
    n1 / (n1 + 1) * (n2 / (n2 + 1)) < n2 / (n2 + 1) := by
  have h1 : n1 / (n1 + 1) < 1 := by
    rw [div_lt_one (by linarith)]
    linarith
  have h2 : 0 < n2 / (n2 + 1) := div_pos hn2 (by linarith)
  nlinarith

/-- **Isoelastisk kjede.** Med Lerner-indeks 1/(n_t ε) på hvert ledd er
P/c = 1 / ((1 − 1/(n₁ε)) (1 − 1/(n₂ε))). -/
theorem isoelastic_chain (P w c n1 n2 eps : ℝ)
    (h2 : w = P * (1 - 1 / (n2 * eps))) (h1 : c = w * (1 - 1 / (n1 * eps)))
    (hpos1 : 1 - 1 / (n1 * eps) ≠ 0) (hpos2 : 1 - 1 / (n2 * eps) ≠ 0) (hP : P ≠ 0) :
    P / c = 1 / ((1 - 1 / (n1 * eps)) * (1 - 1 / (n2 * eps))) := by
  rw [h1, h2]
  field_simp

end DoubleMarginalization

section PartialInformation

variable {κ : Type*} [Fintype κ]

/-- **Øvre grense for restens bidrag til HHI.** Er ingen uobservert andel
større enn `m`, og resten summerer til `r`, er Σ u² ≤ m · r. Med m = r
(resten kan være én aktør) gir dette r². -/
theorem residual_sq_le (u : κ → ℝ) (m r : ℝ) (hu : ∀ k, 0 ≤ u k) (hm : ∀ k, u k ≤ m)
    (hsum : ∑ k, u k = r) :
    ∑ k, u k ^ 2 ≤ m * r := by
  rw [← hsum, Finset.mul_sum]
  apply Finset.sum_le_sum
  intro k _
  nlinarith [hu k, hm k]

/-- **Nedre grense for restens bidrag til HHI.** -/
theorem residual_sq_ge (u : κ → ℝ) : 0 ≤ ∑ k, u k ^ 2 :=
  Finset.sum_nonneg (fun k _ => sq_nonneg _)

/-- **Nedre grense for restens bidrag til entropien.** Er ingen uobservert
andel større enn `m`, bidrar resten minst −r · ln m. -/
theorem residual_entropy_ge (u : κ → ℝ) (m r : ℝ) (hu : ∀ k, 0 < u k)
    (hm : ∀ k, u k ≤ m) (hsum : ∑ k, u k = r) :
    -(r * log m) ≤ -∑ k, u k * log (u k) := by
  have h : ∑ k, u k * log (u k) ≤ ∑ k, u k * log m := by
    apply Finset.sum_le_sum
    intro k _
    exact mul_le_mul_of_nonneg_left (log_le_log (hu k) (hm k)) (hu k).le
  rw [← Finset.sum_mul, hsum] at h
  linarith

end PartialInformation

end Kindex
