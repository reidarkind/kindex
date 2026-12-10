import Mathlib

/-!
# Cournot med konstant elastisitet: lukket form (tillegg B.1, sats B1)

Etterspørsel Q = A·P^(−ε), homogen vare, konstante marginalkostnader c_i > 0.
Med andeler s_i = q_i/Q er førsteordensbetingelsen for en aktør som produserer
P·(1 − s_i/ε) = c_i, og en aktør som ikke produserer har P ≤ c_i
(Kuhn–Tucker). `IsEq` er dette systemet; likevekten beskrives ved prisen og andelene.

* `IsEq`                — Kuhn–Tucker-betingelsene for Cournot-likevekt
* `share_eq`            — s_i = ε(1 − c_i/P) for c_i < P, ellers 0
* `eq_closed_form`      — P = Σ_{aktiv} c_i / (k − 1/ε), k > 1/ε, aktiv ⇔ c_i < P
* `eq_of_active`        — omvendt: k > 1/ε, c_i < P for aktive og c_i ≥ P for de
                          andre gir en likevekt
* `eq_unique`           — likevekten (pris og andeler) er entydig
* `active_lower`        — den aktive mengden er de billigste aktørene
* `algo`, `algo_sound`, `algo_eq`, `algo_complete`, `algo_none_iff` — sorteringsalgoritmen i B.1
  (og i `simulerCournot`) finner likevekten, og svarer «ingen» bare når ingen finnes
* `calibrated_eq`       — med c_i = 1 − s_i/ε er P₀ = 1 med andelene s en likevekt
* `b1_price`            — sats B1: P₁/P₀ − 1 = s_min/(ε(n − 1) − 1), ingen faller ut
* `b1_no_eq`            — ε(n − 1) ≤ 1 gir ingen likevekt etter fusjonen
* `b1_compensating`     — sats B1: prisen er uendret hvis og bare hvis
                          c_m = c_a + c_b − P₀
* `b1_delta_c`          — sats B1: Δc*/P₀ = min(c_a, c_b) − c_m = s_min/ε

Kalibreringen c_i = 1 − s_i/ε som førsteordensbetingelse (derivert av profitten)
er bevist i `Calibration.lean` (`cournot_calibration`); her brukes bare formelen.
-/

open Finset

namespace Kindex.CournotClosed

section General

variable {ι : Type*} [Fintype ι]

/-- **Cournot-likevekt med konstant elastisitet** (Kuhn–Tucker-form). Pris P > 0,
andeler s_i ≥ 0 som summerer til 1, førsteordensbetingelsen P·(1 − s_i/ε) = c_i for
aktører som produserer, og P ≤ c_i for aktører som ikke produserer. -/
structure IsEq (ε : ℝ) (c : ι → ℝ) (P : ℝ) (s : ι → ℝ) : Prop where
  pos : 0 < P
  nonneg : ∀ i, 0 ≤ s i
  sum_one : ∑ i, s i = 1
  foc : ∀ i, 0 < s i → P * (1 - s i / ε) = c i
  corner : ∀ i, s i = 0 → P ≤ c i

variable {ε P : ℝ} {c s : ι → ℝ}

/-- I likevekt er andelen s_i = ε(1 − c_i/P) for c_i < P og 0 ellers. -/
theorem share_eq (hε : 0 < ε) (h : IsEq ε c P s) (i : ι) :
    s i = if c i < P then ε * (1 - c i / P) else 0 := by
  have hP := h.pos
  rcases (h.nonneg i).lt_or_eq with hs | hs
  · have hf := h.foc i hs
    have hc : c i < P := by
      rw [← hf]
      have : 0 < P * (s i / ε) := mul_pos hP (div_pos hs hε)
      nlinarith
    simp only [hc, ↓reduceIte]
    rw [← hf]
    field_simp
    ring
  · have hc := h.corner i hs.symm
    simp only [not_lt.mpr hc, ↓reduceIte, hs]

/-- En aktør er aktiv (produserer) hvis og bare hvis c_i < P. -/
theorem active_iff (hε : 0 < ε) (h : IsEq ε c P s) (i : ι) : 0 < s i ↔ c i < P := by
  rw [share_eq hε h i]
  constructor
  · intro hs
    by_contra hc
    simp only [hc, ↓reduceIte, lt_irrefl] at hs
  · intro hc
    simp only [hc, ↓reduceIte]
    have hP := h.pos
    exact mul_pos hε (by rw [sub_pos, div_lt_one hP]; exact hc)

/-- **Lukket form (B.1).** I enhver likevekt er den aktive mengden A = {i | c_i < P},
k = |A| > 1/ε og P = Σ_{i ∈ A} c_i / (k − 1/ε). -/
theorem eq_closed_form (hε : 0 < ε) (hc : ∀ i, 0 < c i) (h : IsEq ε c P s) :
    1 / ε < (#{i | c i < P} : ℝ) ∧
    P = (∑ i ∈ {i | c i < P}, c i) / ((#{i | c i < P} : ℝ) - 1 / ε) := by
  set A : Finset ι := {i | c i < P} with hA
  have hP := h.pos
  have hsum : ∑ i, s i = ∑ i ∈ A, ε * (1 - c i / P) := by
    rw [Finset.sum_filter]
    exact Finset.sum_congr rfl (fun i _ => share_eq hε h i)
  rw [h.sum_one, ← Finset.mul_sum, Finset.sum_sub_distrib, ← Finset.sum_div] at hsum
  simp only [Finset.sum_const, nsmul_eq_mul, mul_one] at hsum
  -- hsum : 1 = ε * (|A| − Σ_A c / P)
  have hkey : ∑ i ∈ A, c i = P * ((#A : ℝ) - 1 / ε) := by
    field_simp at hsum ⊢
    linarith
  have hne : A.Nonempty := by
    rw [Finset.nonempty_iff_ne_empty]
    intro he
    rw [he] at hsum
    simp at hsum
  have hpos : 0 < ∑ i ∈ A, c i := Finset.sum_pos (fun i _ => hc i) hne
  have hk : 0 < (#A : ℝ) - 1 / ε := by
    rw [hkey] at hpos
    exact (pos_iff_pos_of_mul_pos hpos).mp hP
  refine ⟨by linarith, ?_⟩
  rw [hkey, mul_div_assoc, div_self hk.ne', mul_one]

/-- **Betingelsene er tilstrekkelige (B.1).** Er A en mengde med k = |A| > 1/ε, og
P = Σ_A c_i / (k − 1/ε) slik at c_i < P for i ∈ A og c_i ≥ P ellers, så er P med
andelene s_i = ε(1 − c_i/P) på A og 0 ellers en likevekt. -/
theorem eq_of_active [DecidableEq ι] (hε : 0 < ε) (hc : ∀ i, 0 < c i) (A : Finset ι)
    (hk : 1 / ε < (#A : ℝ))
    (hin : ∀ i ∈ A, c i < (∑ j ∈ A, c j) / ((#A : ℝ) - 1 / ε))
    (hout : ∀ i ∉ A, (∑ j ∈ A, c j) / ((#A : ℝ) - 1 / ε) ≤ c i) :
    IsEq ε c ((∑ j ∈ A, c j) / ((#A : ℝ) - 1 / ε))
      (fun i => if i ∈ A then ε * (1 - c i / ((∑ j ∈ A, c j) / ((#A : ℝ) - 1 / ε))) else 0) := by
  set P := (∑ j ∈ A, c j) / ((#A : ℝ) - 1 / ε) with hPdef
  have hk' : 0 < (#A : ℝ) - 1 / ε := by linarith
  have hne : A.Nonempty := by
    rw [Finset.nonempty_iff_ne_empty]
    intro he
    rw [he] at hk
    simp at hk
    linarith [one_div_pos.mpr hε]
  have hP : 0 < P := div_pos (Finset.sum_pos (fun i _ => hc i) hne) hk'
  have hlt : ∀ i ∈ A, 0 < ε * (1 - c i / P) := fun i hi =>
    mul_pos hε (by rw [sub_pos, div_lt_one hP]; exact hin i hi)
  refine ⟨hP, ?_, ?_, ?_, ?_⟩
  · intro i
    split_ifs with hi
    · exact (hlt i hi).le
    · exact le_rfl
  · rw [← Finset.sum_filter]
    simp only [Finset.filter_mem_eq_inter, Finset.univ_inter]
    rw [← Finset.mul_sum, Finset.sum_sub_distrib, ← Finset.sum_div]
    simp only [Finset.sum_const, nsmul_eq_mul, mul_one]
    rw [hPdef]
    have : (∑ j ∈ A, c j) ≠ 0 := (Finset.sum_pos (fun i _ => hc i) hne).ne'
    field_simp
    ring
  · intro i hs
    split_ifs at hs ⊢ with hi
    · field_simp
      ring
    · exact absurd hs (lt_irrefl 0)
  · intro i hs
    split_ifs at hs with hi
    · exact absurd hs (hlt i hi).ne'
    · exact hout i hi

/-- **Entydighet.** To likevekter har samme pris og samme andeler. -/
theorem eq_unique (hε : 0 < ε) (hc : ∀ i, 0 < c i) {P' : ℝ} {s' : ι → ℝ}
    (h : IsEq ε c P s) (h' : IsEq ε c P' s') : P = P' ∧ s = s' := by
  -- Andelene er voksende i prisen, strengt for aktive aktører.
  have key : ∀ {P₁ P₂ : ℝ} {s₁ s₂ : ι → ℝ}, IsEq ε c P₁ s₁ → IsEq ε c P₂ s₂ → P₁ < P₂ →
      False := by
    intro P₁ P₂ s₁ s₂ h₁ h₂ hlt
    have hP₁ := h₁.pos
    have mono : ∀ i, s₁ i ≤ s₂ i := by
      intro i
      rw [share_eq hε h₁ i, share_eq hε h₂ i]
      split_ifs with ha hb hb
      · have : c i / P₂ ≤ c i / P₁ := div_le_div_of_nonneg_left (hc i).le hP₁ hlt.le
        nlinarith
      · exact absurd (ha.trans hlt) hb
      · exact (mul_pos hε (by rw [sub_pos, div_lt_one h₂.pos]; exact hb)).le
      · exact le_rfl
    obtain ⟨i, hi⟩ : ∃ i, 0 < s₁ i := by
      by_contra hn
      push Not at hn
      have : ∑ i, s₁ i ≤ 0 := Finset.sum_nonpos (fun i _ => hn i)
      linarith [h₁.sum_one]
    have strict : s₁ i < s₂ i := by
      have ha := (active_iff hε h₁ i).mp hi
      rw [share_eq hε h₁ i, share_eq hε h₂ i]
      simp only [ha, ha.trans hlt, ↓reduceIte]
      have : c i / P₂ < c i / P₁ := div_lt_div_of_pos_left (hc i) hP₁ hlt
      nlinarith
    have : ∑ j, s₁ j < ∑ j, s₂ j :=
      Finset.sum_lt_sum (fun j _ => mono j) ⟨i, Finset.mem_univ _, strict⟩
    linarith [h₁.sum_one, h₂.sum_one]
  have hPP : P = P' := by
    rcases lt_trichotomy P P' with hlt | heq | hgt
    · exact (key h h' hlt).elim
    · exact heq
    · exact (key h' h hgt).elim
  refine ⟨hPP, funext fun i => ?_⟩
  rw [share_eq hε h i, share_eq hε h' i, hPP]

/-- **De billigste er aktive.** Er j minst like billig som en aktiv aktør i, er j aktiv. -/
theorem active_lower (hε : 0 < ε) (h : IsEq ε c P s) {i j : ι} (hji : c j ≤ c i)
    (hi : 0 < s i) : 0 < s j :=
  (active_iff hε h j).mpr (lt_of_le_of_lt hji ((active_iff hε h i).mp hi))

end General

/-! ## Algoritmen: sorter, regn P med alle, fjern den dyreste så lenge c ≥ P

Kostnadene er sortert stigende, c₀ ≤ c₁ ≤ … (her en monoton følge `c : ℕ → ℝ`; de
n første er aktørene). `Pk k` er prisen når de k billigste er aktive. -/

section Algorithm

/-- Prisen når de k billigste er aktive: Σ_{i<k} c_i / (k − 1/ε). -/
noncomputable def Pk (ε : ℝ) (c : ℕ → ℝ) (k : ℕ) : ℝ := (∑ i ∈ range k, c i) / ((k : ℝ) - 1 / ε)

/-- Algoritmen i B.1 og i `simulerCournot`: med k aktører igjen, stopp med feil hvis
k − 1/ε ≤ 0; ellers regn P = Pk k, og stopp hvis den dyreste har c < P, eller fjern
den og fortsett. Svaret er antallet aktive, eller `none` (ingen likevekt). -/
noncomputable def algo (ε : ℝ) (c : ℕ → ℝ) : ℕ → Option ℕ
  | 0 => none
  | k + 1 =>
    if (k + 1 : ℝ) - 1 / ε ≤ 0 then none
    else if c k < Pk ε c (k + 1) then some (k + 1) else algo ε c k

variable {ε : ℝ} {c : ℕ → ℝ}

/-- Å legge til aktør k: (P_{k+1} − c_k)(k + 1 − 1/ε) = (P_k − c_k)(k − 1/ε). -/
lemma Pk_succ (k : ℕ) (h0 : (k : ℝ) - 1 / ε ≠ 0) (h1 : (k + 1 : ℝ) - 1 / ε ≠ 0) :
    (Pk ε c (k + 1) - c k) * ((k + 1 : ℝ) - 1 / ε) = (Pk ε c k - c k) * ((k : ℝ) - 1 / ε) := by
  unfold Pk
  rw [Finset.sum_range_succ]
  push_cast
  field_simp
  ring

lemma algo_spec (hε : 0 < ε) : ∀ m k, algo ε c m = some k →
    k ≤ m ∧ 1 / ε < (k : ℝ) ∧ 0 < k ∧ c (k - 1) < Pk ε c k ∧ (k < m → Pk ε c (k + 1) ≤ c k)
  | 0, k, h => by simp [algo] at h
  | m + 1, k, h => by
    simp only [algo] at h
    split_ifs at h with h1 h2
    · cases h
      refine ⟨le_rfl, by push_cast at h1 ⊢; linarith, Nat.succ_pos _, by simpa using h2,
        fun h => absurd h (lt_irrefl _)⟩
    · obtain ⟨hkm, hk, hk0, hlast, hnext⟩ := algo_spec hε m k h
      refine ⟨by omega, hk, hk0, hlast, fun _ => ?_⟩
      rcases hkm.lt_or_eq with hlt | heq
      · exact hnext hlt
      · subst heq
        exact not_lt.mp h2

/-- **Algoritmen er sunn.** Svarer den k, er de k billigste aktive og resten
inaktive med P = Pk k: betingelsene i `eq_of_active` holder. -/
theorem algo_sound (hε : 0 < ε) (hmono : Monotone c) {n k : ℕ}
    (h : algo ε c n = some k) :
    k ≤ n ∧ 1 / ε < (k : ℝ) ∧ (∀ i < k, c i < Pk ε c k) ∧
      (∀ i, k ≤ i → i < n → Pk ε c k ≤ c i) := by
  obtain ⟨hkn, hk, hk0, hlast, hnext⟩ := algo_spec hε n k h
  refine ⟨hkn, hk, fun i hi => lt_of_le_of_lt (hmono (by omega)) hlast, fun i hi hin => ?_⟩
  have h0 : (0 : ℝ) < (k : ℝ) - 1 / ε := by linarith
  have h1 : (0 : ℝ) < (k + 1 : ℝ) - 1 / ε := by linarith
  have hn1 := hnext (by omega)
  have hs := Pk_succ (ε := ε) (c := c) k h0.ne' h1.ne'
  have : Pk ε c k - c k ≤ 0 := by
    by_contra hpos
    push Not at hpos
    have : 0 < (Pk ε c k - c k) * ((k : ℝ) - 1 / ε) := mul_pos hpos h0
    rw [← hs] at this
    have := (pos_iff_pos_of_mul_pos this).mpr h1
    linarith
  linarith [hmono hi]

/-- Hjelpesats: holder betingelsene for de k billigste, går algoritmen fra m ≥ k ned
til k uten å stoppe før. -/
lemma algo_of_prefix (hε : 0 < ε) (hmono : Monotone c) {n k : ℕ} (hkn : k ≤ n)
    (hk : 1 / ε < (k : ℝ)) (hlast : ∀ i < k, c i < Pk ε c k)
    (hout : ∀ i, k ≤ i → i < n → Pk ε c k ≤ c i) : algo ε c n = some k := by
  have hk0 : 0 < k := by
    rcases Nat.eq_zero_or_pos k with h | h
    · subst h; simp at hk; linarith [one_div_pos.mpr hε]
    · exact h
  -- P_m ≤ c_m for k ≤ m < n
  have hP : ∀ m, k ≤ m → m < n → Pk ε c m ≤ c m := by
    intro m hm
    induction m, hm using Nat.le_induction with
    | base => exact fun hn => hout k le_rfl hn
    | succ m hkm ih =>
      intro hn
      have h0 : (0 : ℝ) < (m : ℝ) - 1 / ε := by
        have : (k : ℝ) ≤ m := by exact_mod_cast hkm
        linarith
      have h1 : (0 : ℝ) < (m + 1 : ℝ) - 1 / ε := by linarith
      have hs := Pk_succ (ε := ε) (c := c) m h0.ne' h1.ne'
      have hle : (Pk ε c m - c m) * ((m : ℝ) - 1 / ε) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg (by linarith [ih (by omega)]) h0.le
      rw [← hs] at hle
      have : Pk ε c (m + 1) - c m ≤ 0 := by
        by_contra hpos
        push Not at hpos
        linarith [mul_pos hpos h1]
      linarith [hmono (Nat.le_succ m)]
  have main : ∀ m, k ≤ m → m ≤ n → algo ε c m = some k := by
    intro m hm
    induction m, hm using Nat.le_induction with
    | base =>
      intro _
      obtain ⟨j, rfl⟩ : ∃ j, k = j + 1 := ⟨k - 1, by omega⟩
      simp only [algo]
      have : ¬ ((j + 1 : ℝ) - 1 / ε ≤ 0) := by push_cast at hk; linarith
      simp only [this, hlast j (by omega), ↓reduceIte]
    | succ m hkm ih =>
      intro hn
      simp only [algo]
      have hkm' : (k : ℝ) ≤ m := by exact_mod_cast hkm
      have h1 : ¬ ((m + 1 : ℝ) - 1 / ε ≤ 0) := by linarith
      have h0 : (0 : ℝ) < (m : ℝ) - 1 / ε := by linarith
      have hs := Pk_succ (ε := ε) (c := c) m h0.ne' (by linarith)
      have hle : (Pk ε c m - c m) * ((m : ℝ) - 1 / ε) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg (by linarith [hP m hkm (by omega)]) h0.le
      rw [← hs] at hle
      have h2 : ¬ (c m < Pk ε c (m + 1)) := by
        intro hlt
        have : 0 < (Pk ε c (m + 1) - c m) * ((m + 1 : ℝ) - 1 / ε) :=
          mul_pos (by linarith) (by linarith)
        linarith
      simp only [h1, h2, ↓reduceIte]
      exact ih (by omega)
  exact main n hkn le_rfl

/-- De k billigste av n (sortert): sum og antall. -/
lemma sum_prefix {n k : ℕ} (hkn : k ≤ n) :
    (∑ i ∈ ({i | (i : ℕ) < k} : Finset (Fin n)), c i) = ∑ i ∈ range k, c i ∧
    (#({i | (i : ℕ) < k} : Finset (Fin n)) : ℝ) = k := by
  constructor
  · rw [Finset.sum_filter, Fin.sum_univ_eq_sum_range (fun i => if i < k then c i else 0) n,
      ← Finset.sum_filter]
    congr 1
    ext i
    simp only [Finset.mem_filter, Finset.mem_range]
    omega
  · rw [Fin.card_filter_val_lt, min_eq_right hkn]

/-- **Algoritmen er sunn.** Svarer den k, er de k billigste med pris P_k en likevekt. -/
theorem algo_eq (hε : 0 < ε) (hmono : Monotone c) (hc : ∀ i, 0 < c i) {n k : ℕ}
    (h : algo ε c n = some k) :
    IsEq ε (fun i : Fin n => c i) (Pk ε c k)
      (fun i => if (i : ℕ) < k then ε * (1 - c i / Pk ε c k) else 0) := by
  obtain ⟨hkn, hk, hin, hout⟩ := algo_sound hε hmono h
  obtain ⟨hsum, hcard⟩ := sum_prefix (c := c) hkn
  have hPk : Pk ε c k = (∑ i ∈ ({i | (i : ℕ) < k} : Finset (Fin n)), c i) /
      ((#({i | (i : ℕ) < k} : Finset (Fin n)) : ℝ) - 1 / ε) := by
    rw [hsum, hcard]; rfl
  have := eq_of_active (c := fun i : Fin n => c i) hε (fun i => hc i)
    ({i | (i : ℕ) < k} : Finset (Fin n)) (by rw [hcard]; exact hk)
    (fun i hi => by rw [← hPk]; exact hin i (by simpa using hi))
    (fun i hi => by rw [← hPk]; exact hout i (by simpa using hi) i.isLt)
  rw [← hPk] at this
  convert this using 2 with i
  simp

/-- **Algoritmen er fullstendig.** Finnes en likevekt blant n aktører med sorterte
kostnader, finner algoritmen den: den svarer k, P = P_k, og de aktive er de k
billigste. -/
theorem algo_complete (hε : 0 < ε) (hmono : Monotone c) (hc : ∀ i, 0 < c i) {n : ℕ}
    {P : ℝ} {s : Fin n → ℝ} (h : IsEq ε (fun i : Fin n => c i) P s) :
    ∃ k, algo ε c n = some k ∧ P = Pk ε c k ∧ ∀ i : Fin n, (0 < s i ↔ (i : ℕ) < k) := by
  obtain ⟨hk, hP⟩ := eq_closed_form (c := fun i : Fin n => c i) hε (fun i => hc i) h
  set A : Finset (Fin n) := {i | c i < P} with hA
  set k := #A
  have hiff : ∀ i : Fin n, c i < P ↔ (i : ℕ) < k := by
    intro i
    constructor
    · intro hi
      have hsub : ({j | (j : ℕ) < (i : ℕ) + 1} : Finset (Fin n)) ⊆ A := by
        intro j hj
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, hA] at hj ⊢
        exact lt_of_le_of_lt (hmono (by omega)) hi
      have := Finset.card_le_card hsub
      rw [Fin.card_filter_val_lt] at this
      have := i.isLt
      omega
    · intro hi
      by_contra hni
      have hsub : A ⊆ ({j | (j : ℕ) < (i : ℕ)} : Finset (Fin n)) := by
        intro j hj
        simp only [Finset.mem_filter, Finset.mem_univ, true_and, hA] at hj ⊢
        by_contra hji
        exact hni (lt_of_le_of_lt (hmono (by omega)) hj)
      have := Finset.card_le_card hsub
      rw [Fin.card_filter_val_lt] at this
      omega
  have hkn : k ≤ n := by
    have := Finset.card_le_univ A
    simpa using this
  have hAeq : A = ({i | (i : ℕ) < k} : Finset (Fin n)) := by
    ext i; simp only [Finset.mem_filter, Finset.mem_univ, true_and, hA]; exact hiff i
  obtain ⟨hsum, hcard⟩ := sum_prefix (c := c) hkn
  have hPk : P = Pk ε c k := by
    rw [hP]; unfold Pk
    rw [← hsum, ← hAeq]
  refine ⟨k, ?_, hPk, fun i => (active_iff hε h i).trans (hiff i)⟩
  have hk' : 1 / ε < (k : ℝ) := hk
  refine algo_of_prefix hε hmono hkn hk' (fun i hi => ?_) (fun i hki hin => ?_)
  · rw [← hPk]
    exact (hiff ⟨i, by omega⟩).mpr hi
  · rw [← hPk]
    exact not_lt.mp (fun hlt => by have := (hiff ⟨i, hin⟩).mp hlt; simp at this; omega)

/-- Algoritmen svarer «ingen likevekt» hvis og bare hvis ingen likevekt finnes. -/
theorem algo_none_iff (hε : 0 < ε) (hmono : Monotone c) (hc : ∀ i, 0 < c i) {n : ℕ} :
    algo ε c n = none ↔ ¬ ∃ P s, IsEq ε (fun i : Fin n => c i) P s := by
  constructor
  · rintro hn ⟨P, s, h⟩
    obtain ⟨k, hk, -⟩ := algo_complete hε hmono hc h
    rw [hn] at hk
    cases hk
  · intro hno
    cases hk : algo ε c n with
    | none => rfl
    | some k => exact absurd ⟨_, _, algo_eq hε hmono hc hk⟩ hno

end Algorithm

/-! ## Sats B1: fusjon uten effektivitetsgevinst

Normalisering P₀ = Q₀ = 1 og kalibrerte kostnader c_i = 1 − s_i/ε. Etter fusjonen
mellom a og b produserer den fusjonerte aktøren bare ved det billigste anlegget, med
kostnad min(c_a, c_b). Spillet etter fusjonen har n − 1 aktører: alle unntatt b, der
aktør a nå er den fusjonerte. -/

section B1

variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- Hjelpesats: summen over alle unntatt b. -/
lemma sum_ne (f : ι → ℝ) (b : ι) : ∑ i : {i // i ≠ b}, f i = ∑ i, f i - f b := by
  rw [← Finset.sum_subtype (Finset.univ.erase b) (by simp) f,
    Finset.sum_erase_eq_sub (Finset.mem_univ b)]

/-- Hjelpesats: to funksjoner som er like utenfor a' har summer som skiller seg i a'. -/
lemma sum_split {κ : Type*} [Fintype κ] (a' : κ) (g h : κ → ℝ)
    (heq : ∀ i, i ≠ a' → g i = h i) : ∑ i, g i = g a' - h a' + ∑ i, h i := by
  classical
  rw [← Finset.add_sum_erase _ g (Finset.mem_univ a'),
    ← Finset.add_sum_erase _ h (Finset.mem_univ a'),
    Finset.sum_congr rfl (fun i hi => heq i (Finset.ne_of_mem_erase hi))]
  ring

omit [DecidableEq ι] in
/-- **Kalibreringen gir en likevekt.** Med c_i = 1 − s_i/ε er P₀ = 1 med de
observerte andelene en likevekt (Kuhn–Tucker-betingelsene holder). -/
theorem calibrated_eq {ε : ℝ} {s : ι → ℝ} (hs : ∀ i, 0 ≤ s i) (hsum : ∑ i, s i = 1) :
    IsEq ε (fun i => 1 - s i / ε) 1 s :=
  ⟨one_pos, hs, hsum, fun i _ => by ring, fun i h => by simp [h]⟩

/-- Kostnadene etter fusjonen: aktør a (den fusjonerte) har kostnad cm, de andre
beholder sine; b er borte. -/
def postCost (c : ι → ℝ) (a b : ι) (cm : ℝ) : {i // i ≠ b} → ℝ :=
  fun i => if (i : ι) = a then cm else c i

lemma sum_postCost (c : ι → ℝ) {a b : ι} (hab : a ≠ b) (cm : ℝ) :
    ∑ i, postCost c a b cm i = cm - c a + (∑ i, c i - c b) := by
  rw [sum_split ⟨a, hab⟩ (postCost c a b cm) (fun i => c i) (fun i hi => by
      have : (i : ι) ≠ a := fun h => hi (Subtype.ext h)
      simp [postCost, this]), sum_ne]
  simp [postCost]

lemma card_ne (b : ι) : (Fintype.card {i // i ≠ b} : ℝ) = Fintype.card ι - 1 := by
  have := sum_ne (fun _ => (1 : ℝ)) b
  simpa using this

/-- **Sats B1, prisformelen.** Uten effektivitetsgevinst, med n aktører (alle med
andel 0 < s_i < ε), andeler som summerer til 1 og ε(n − 1) > 1, har spillet etter
fusjonen en likevekt med P₁ = 1 + s_min/(ε(n − 1) − 1); den er entydig, og alle
n − 1 aktører er aktive (ingen faller ut). -/
theorem b1_price {ε : ℝ} {s : ι → ℝ} (hε : 0 < ε) (hs : ∀ i, 0 < s i) (hsε : ∀ i, s i < ε)
    (hsum : ∑ i, s i = 1) {a b : ι} (hab : a ≠ b)
    (hn : 1 < ε * ((Fintype.card ι : ℝ) - 1)) :
    let c := fun i => 1 - s i / ε
    let P₁ := 1 + min (s a) (s b) / (ε * ((Fintype.card ι : ℝ) - 1) - 1)
    (∃ s', IsEq ε (postCost c a b (min (c a) (c b))) P₁ s') ∧
    ∀ P s', IsEq ε (postCost c a b (min (c a) (c b))) P s' → P = P₁ ∧ ∀ i, 0 < s' i := by
  intro c P₁
  set n : ℝ := (Fintype.card ι : ℝ) with hn_def
  set c' := postCost c a b (min (c a) (c b))
  have hc' : ∀ i, 0 < c' i := by
    intro i
    have : ∀ j, 0 < c j := fun j => by
      change 0 < 1 - s j / ε
      rw [sub_pos, div_lt_one hε]; exact hsε j
    simp only [c', postCost]
    split_ifs
    · exact lt_min (this a) (this b)
    · exact this i
  have hc1 : ∀ i, c' i < 1 := by
    have : ∀ j, c j < 1 := fun j => by
      change 1 - s j / ε < 1
      linarith [div_pos (hs j) hε]
    intro i
    simp only [c', postCost]
    split_ifs
    · exact lt_of_le_of_lt (min_le_left _ _) (this a)
    · exact this i
  have hD : 0 < ε * (n - 1) - 1 := by linarith
  have hP1 : 1 < P₁ := by
    have : 0 < min (s a) (s b) := lt_min (hs a) (hs b)
    have := div_pos this hD
    simp only [P₁]; linarith
  -- Σ c' = (n − 1/ε) − max(c_a, c_b) = (n − 1/ε) − 1 + s_min/ε
  have hsumc : ∑ i, c i = n - 1 / ε := by
    simp only [c]
    rw [Finset.sum_sub_distrib, ← Finset.sum_div, hsum]
    simp [n]
  have hmin : min (c a) (c b) - c a - c b = -1 + min (s a) (s b) / ε := by
    simp only [c]
    rcases le_total (s a) (s b) with h | h
    · rw [min_eq_right (by linarith [div_le_div_of_nonneg_right h hε.le]), min_eq_left h]
      field_simp; ring
    · rw [min_eq_left (by linarith [div_le_div_of_nonneg_right h hε.le]), min_eq_right h]
      field_simp; ring
  have hsumc' : ∑ i, c' i = n - 1 - 1 / ε + min (s a) (s b) / ε := by
    simp only [c']
    rw [sum_postCost c hab, hsumc]
    linarith [hmin]
  have hcard : ((#(Finset.univ : Finset {i // i ≠ b}) : ℕ) : ℝ) = n - 1 := by
    rw [Finset.card_univ, card_ne]
  have hPform : (∑ i ∈ Finset.univ, c' i) / ((#(Finset.univ : Finset {i // i ≠ b}) : ℝ) - 1 / ε)
      = P₁ := by
    rw [hcard, hsumc']
    change _ = 1 + min (s a) (s b) / (ε * (n - 1) - 1)
    have h1 : n - 1 - 1 / ε = (ε * (n - 1) - 1) / ε := by field_simp
    rw [h1]
    field_simp
  have hk : 1 / ε < ((#(Finset.univ : Finset {i // i ≠ b}) : ℕ) : ℝ) := by
    rw [hcard]
    have : 0 < (ε * (n - 1) - 1) / ε := div_pos hD hε
    rw [sub_div, mul_div_cancel_left₀ _ hε.ne'] at this
    linarith
  have hEq := eq_of_active hε hc' Finset.univ hk
    (fun i _ => by rw [hPform]; exact (hc1 i).trans hP1)
    (fun i hi => absurd (Finset.mem_univ i) hi)
  rw [hPform] at hEq
  refine ⟨⟨_, hEq⟩, fun P s' h => ?_⟩
  have hPP := (eq_unique hε hc' h hEq).1
  refine ⟨hPP, fun i => (active_iff hε h i).mpr ?_⟩
  rw [hPP]; exact (hc1 i).trans hP1

/-- **Sats B1 krever ε(n − 1) > 1.** Er ε(n − 1) ≤ 1, finnes ingen likevekt etter
fusjonen (for noen kostnader > 0). -/
theorem b1_no_eq {ε : ℝ} (hε : 0 < ε) {b : ι} (c' : {i // i ≠ b} → ℝ) (hc' : ∀ i, 0 < c' i)
    (hn : ε * ((Fintype.card ι : ℝ) - 1) ≤ 1) : ¬ ∃ P s', IsEq ε c' P s' := by
  rintro ⟨P, s', h⟩
  have hk := (eq_closed_form hε hc' h).1
  have hle : ((#({i | c' i < P} : Finset {i // i ≠ b}) : ℕ) : ℝ) ≤ Fintype.card ι - 1 := by
    rw [← card_ne b]
    exact_mod_cast Finset.card_le_univ _
  have : 1 / ε < Fintype.card ι - 1 := lt_of_lt_of_le hk hle
  rw [div_lt_iff₀ hε] at this
  linarith

/-- **Sats B1, kompenserende kostnadsreduksjon.** Har den fusjonerte aktøren kostnad
c_m > 0 ved sitt anlegg, er P₀ = 1 en likevekt etter fusjonen hvis og bare hvis
c_m = c_a + c_b − P₀. -/
theorem b1_compensating {ε : ℝ} {s : ι → ℝ} (hε : 0 < ε) (hs : ∀ i, 0 < s i)
    (hsε : ∀ i, s i < ε) (hsum : ∑ i, s i = 1) {a b : ι} (hab : a ≠ b) {cm : ℝ}
    (hcm : 0 < cm) :
    let c := fun i => 1 - s i / ε
    (∃ s', IsEq ε (postCost c a b cm) 1 s') ↔ cm = c a + c b - 1 := by
  intro c
  have hcpos : ∀ j, 0 < c j := fun j => by
    change 0 < 1 - s j / ε
    rw [sub_pos, div_lt_one hε]; exact hsε j
  have hc1 : ∀ j, c j < 1 := fun j => by
    change 1 - s j / ε < 1
    linarith [div_pos (hs j) hε]
  have hc' : ∀ i, 0 < postCost c a b cm i := by
    intro i; simp only [postCost]; split_ifs
    · exact hcm
    · exact hcpos i
  set a' : {i // i ≠ b} := ⟨a, hab⟩
  -- Σ_{i ≠ b} s_i = 1 − s_b
  have hsb : ∑ i : {i // i ≠ b}, s i = 1 - s b := by rw [sum_ne, hsum]
  constructor
  · rintro ⟨s', h⟩
    have hriv : ∀ i, i ≠ a' → s' i = s i := by
      intro i hi
      have hia : (i : ι) ≠ a := fun e => hi (Subtype.ext e)
      rw [share_eq hε h i]
      simp only [postCost, hia, ↓reduceIte, hc1 i, c, div_one]
      field_simp
      ring
    have hsplit := sum_split a' s' (fun i => s i) hriv
    rw [h.sum_one, hsb] at hsplit
    have hsa : s' a' = s a + s b := by simp only [a'] at hsplit ⊢; linarith
    have hfoc := h.foc a' (by rw [hsa]; linarith [hs a, hs b])
    simp only [postCost, a', ↓reduceIte, hsa] at hfoc
    rw [← hfoc]
    simp only [c]
    ring
  · intro hcmeq
    refine ⟨fun i => if (i : ι) = a then s a + s b else s i, ⟨one_pos, ?_, ?_, ?_, ?_⟩⟩
    · intro i; split_ifs
      · linarith [hs a, hs b]
      · exact (hs i).le
    · rw [sum_split a' _ (fun i => s i) (fun i hi => by
        have hia : (i : ι) ≠ a := fun e => hi (Subtype.ext e)
        simp [hia]), hsb]
      simp [a']
    · intro i _
      simp only [postCost]
      split_ifs with hia
      · rw [hcmeq]; simp only [c]; ring
      · simp only [c]; ring
    · intro i hi
      split_ifs at hi with hia
      · linarith [hs a, hs b]
      · linarith [hs i]

/-- **Sats B1, Δc*/P₀ = s_min/ε.** Reduksjonen fra det billigste anlegget,
min(c_a, c_b), til c_m = c_a + c_b − P₀ er s_min/ε (med P₀ = 1). -/
theorem b1_delta_c {ε : ℝ} (hε : 0 < ε) (sa sb : ℝ) :
    min (1 - sa / ε) (1 - sb / ε) - ((1 - sa / ε) + (1 - sb / ε) - 1) = min sa sb / ε := by
  rcases le_total sa sb with h | h
  · rw [min_eq_right (by linarith [div_le_div_of_nonneg_right h hε.le]), min_eq_left h]; ring
  · rw [min_eq_left (by linarith [div_le_div_of_nonneg_right h hε.le]), min_eq_right h]; ring

end B1

end Kindex.CournotClosed
