import Mathlib
import Kindex.Paths
import Kindex.Bounds

/-!
# K-index: kjeder med T ledd og identifikasjon med ankre

Del 1, suksessiv Cournot over T ledd (del 5.1):

* `derived_demand_linear`  — lineær etterspørsel P = a − bQ gir avledet
  etterspørsel a − b · Π_{s<t} (n_s+1)/n_s · Q på ledd t
* `successive_cournot_T`   — Q = (a − c)/b · Π_t n_t/(n_t + 1), sluttpris og
  samlet margin
* `chain_factor_succ_lt`, `chain_factor_lt_integrated` — dobbel marginalisering
  for T ledd: hvert ekstra ledd senker kvantumet strengt
* `derived_demand_isoelastic`, `isoelastic_chain_T` — konstant elastisitet:
  P/c = Π_t 1/(1 − 1/(n_t ε)) og ln(P/c) ≥ Σ_t 1/(n_t ε)
* `price_chain_lerner`     — den generelle formen P/c = Π_t 1/(1 − L_t) og
  ln(P/c) ≥ Σ_t L_t når hvert ledd tar Lerner-indeksen L_t

Del 2, ukjente koblinger over T ledd (del 9.2):

* `K_bounds_T`             — med koblingene P^(t) mellom naboledd og K_real = Σ h_t:
  max(0, H_t − H_(t+1)) ≤ h_t ≤ H_t og max_t H_t ≤ K ≤ Σ_t H_t
* `path_entropy_ge_marginal`, `path_entropy_le_sum_marginals` — det samme for en
  vilkårlig fordeling over veier med T ledd, Markov eller ikke
* `pathDist_K_bounds`      — for veifordelingen i `chain_rule_T`

Del 3, sats 20 (c) (del 7.4):

* `anchorGraph`            — den todelte ankergrafen
* `anchor_identification`  — en sammenhengende ankergraf bestemmer A entydig
* `anchor_components`      — ellers er A bestemt opp til én faktor per komponent,
  og hver slik faktor kan faktisk forekomme (`anchor_components_realizable`)
-/

open Finset Real

namespace Kindex

/-! ## Del 1: suksessiv Cournot over T ledd -/

section SuccessiveCournot

/-- Helningsfaktoren i den avledede etterspørselen på ledd t:
S_t = Π_{s<t} (n_s + 1)/n_s. Ledd 0 er leddet nærmest forbrukeren. -/
noncomputable def cournotSlope (n : ℕ → ℝ) (t : ℕ) : ℝ :=
  ∏ s ∈ range t, (n s + 1) / n s

/-- Kvantumsfaktoren Π_{t<T} n_t/(n_t + 1). -/
noncomputable def chainFactor (n : ℕ → ℝ) (T : ℕ) : ℝ :=
  ∏ t ∈ range T, n t / (n t + 1)

lemma cournotSlope_mul_chainFactor (n : ℕ → ℝ) (T : ℕ) (hn : ∀ t < T, 0 < n t) :
    cournotSlope n T * chainFactor n T = 1 := by
  unfold cournotSlope chainFactor
  rw [← Finset.prod_mul_distrib]
  apply Finset.prod_eq_one
  intro t ht
  have h := hn t (Finset.mem_range.mp ht)
  have h1 : n t + 1 ≠ 0 := by linarith
  field_simp

lemma chainFactor_pos (n : ℕ → ℝ) (T : ℕ) (hn : ∀ t < T, 0 < n t) :
    0 < chainFactor n T :=
  Finset.prod_pos (fun t ht => by
    have h := hn t (Finset.mem_range.mp ht)
    exact div_pos h (by linarith))

/-- **Avledet etterspørsel.** `D t Q` er prisen ledd t kan ta for innsatsvaren
når ledd 0, …, t−1 til sammen selger Q til forbrukerne (faste proporsjoner, én
enhet innsats per enhet ut). Ledd 0 møter P = a − bQ. På ledd t konkurrerer
n_t like aktører à la Cournot med innsatspris w; den symmetriske
førsteordensbetingelsen D_t(Q) + D_t'(Q) · Q/n_t = w gir prisen ledd t + 1
møter, `hstep`. Da er D_t(Q) = a − b · S_t · Q. -/
theorem derived_demand_linear (a b : ℝ) (T : ℕ) (n : ℕ → ℝ) (D : ℕ → ℝ → ℝ)
    (hn : ∀ t < T, n t ≠ 0) (h0 : ∀ Q, D 0 Q = a - b * Q)
    (hstep : ∀ t < T, ∀ Q, D (t + 1) Q = D t Q + deriv (D t) Q * Q / n t) :
    ∀ t ≤ T, D t = fun Q => a - b * cournotSlope n t * Q := by
  intro t
  induction t with
  | zero =>
    intro _
    funext Q
    simp [cournotSlope, h0]
  | succ t ih =>
    intro ht
    have hD := ih (by omega)
    funext Q
    rw [hstep t (by omega) Q, hD]
    have hder : deriv (fun Q => a - b * cournotSlope n t * Q) Q = -(b * cournotSlope n t) := by
      have h := ((hasDerivAt_id Q).const_mul (b * cournotSlope n t)).const_sub a
      simp at h
      exact h.deriv
    rw [hder]
    simp only [cournotSlope, Finset.prod_range_succ]
    have hnt := hn t (by omega)
    field_simp
    ring

/-- **Suksessiv Cournot over T ledd (del 5.1).** Med lineær etterspørsel
P = a − bQ, n_t like aktører på ledd t, Cournot på hvert ledd og konstant
grensekostnad c på det øverste leddet (ledd T − 1) er likevektskvantumet
Q = (a − c)/b · Π_t n_t/(n_t + 1). Sluttprisen er P = a − (a − c) · Π_t n_t/(n_t + 1),
og samlet margin over kjeden er P − c = (a − c) · (1 − Π_t n_t/(n_t + 1)). -/
theorem successive_cournot_T (a b c Q : ℝ) (T : ℕ) (n : ℕ → ℝ) (D : ℕ → ℝ → ℝ)
    (hb : 0 < b) (hn : ∀ t < T, 0 < n t)
    (h0 : ∀ Q, D 0 Q = a - b * Q)
    (hstep : ∀ t < T, ∀ Q, D (t + 1) Q = D t Q + deriv (D t) Q * Q / n t)
    (heq : D T Q = c) :
    Q = (a - c) / b * chainFactor n T ∧
    D 0 Q = a - (a - c) * chainFactor n T ∧
    D 0 Q - c = (a - c) * (1 - chainFactor n T) := by
  have hD := derived_demand_linear a b T n D (fun t ht => (hn t ht).ne') h0 hstep T le_rfl
  rw [hD] at heq
  have hSF := cournotSlope_mul_chainFactor n T hn
  have hQ : Q = (a - c) / b * chainFactor n T := by
    have e : a - c = b * cournotSlope n T * Q := by simp only at heq; linarith
    calc Q = Q * (cournotSlope n T * chainFactor n T) := by rw [hSF, mul_one]
      _ = (a - c) / b * chainFactor n T := by rw [e]; field_simp
  refine ⟨hQ, ?_, ?_⟩
  · rw [h0, hQ]
    field_simp
  · rw [h0, hQ]
    field_simp
    ring

/-- Prisen hvert ledd tar: ledd t tar påslaget D_t − D_(t+1) = b · S_t · Q/n_t. -/
theorem successive_cournot_stage_margin (a b Q : ℝ) (T : ℕ) (n : ℕ → ℝ) (D : ℕ → ℝ → ℝ)
    (hn : ∀ t < T, n t ≠ 0) (h0 : ∀ Q, D 0 Q = a - b * Q)
    (hstep : ∀ t < T, ∀ Q, D (t + 1) Q = D t Q + deriv (D t) Q * Q / n t)
    (t : ℕ) (ht : t < T) :
    D t Q - D (t + 1) Q = b * cournotSlope n t * Q / n t := by
  have h1 := derived_demand_linear a b T n D hn h0 hstep t ht.le
  have h2 := derived_demand_linear a b T n D hn h0 hstep (t + 1) ht
  have hnt := hn t ht
  rw [h1, h2]
  simp only [cournotSlope, Finset.prod_range_succ]
  field_simp
  ring

/-- **Dobbel marginalisering, T ledd.** Hvert ekstra ledd med n > 0 aktører
ganger kvantumsfaktoren med n/(n + 1) < 1 og senker den strengt. -/
theorem chain_factor_succ_lt (n : ℕ → ℝ) (T : ℕ) (hn : ∀ t < T + 1, 0 < n t) :
    chainFactor n (T + 1) < chainFactor n T := by
  have hpos := chainFactor_pos n T (fun t ht => hn t (by omega))
  have hT := hn T (by omega)
  have hlt : n T / (n T + 1) < 1 := by
    rw [div_lt_one (by linarith)]
    linarith
  unfold chainFactor at *
  rw [Finset.prod_range_succ]
  nlinarith

/-- **Dobbel marginalisering, T ≥ 2 ledd.** Kjeden gir strengt lavere kvantum
enn én integrert kjede med like mange aktører på leddet nærmest forbrukeren. -/
theorem chain_factor_lt_integrated (n : ℕ → ℝ) (T : ℕ) (hT : 2 ≤ T)
    (hn : ∀ t < T, 0 < n t) :
    chainFactor n T < n 0 / (n 0 + 1) := by
  have key : ∀ k, k + 2 ≤ T → chainFactor n (k + 2) < n 0 / (n 0 + 1) := by
    intro k
    induction k with
    | zero =>
      intro h
      have h1 := chain_factor_succ_lt n 1 (fun t ht => hn t (by omega))
      simpa [chainFactor] using h1
    | succ k ih =>
      intro h
      exact lt_trans (chain_factor_succ_lt n (k + 2) (fun t ht => hn t (by omega)))
        (ih (by omega))
  obtain ⟨k, rfl⟩ : ∃ k, T = k + 2 := ⟨T - 2, by omega⟩
  exact key k le_rfl

/-- **To ledd som spesialtilfelle.** `successive_cournot_T` med T = 2 gir
faktoren i `successive_cournot`. -/
theorem chainFactor_two (n : ℕ → ℝ) :
    chainFactor n 2 = n 1 / (n 1 + 1) * (n 0 / (n 0 + 1)) := by
  simp only [chainFactor, Finset.prod_range_succ, Finset.prod_range_zero, one_mul]
  ring

/-- **Avledet etterspørsel ved konstant elastisitet.** Er P(Q) = A · Q^(−1/ε),
og gjelder Cournot-betingelsen på hvert ledd, er
D_t(Q) = A · Q^(−1/ε) · Π_{s<t} (1 − 1/(n_s ε)): elastisiteten er den samme på
alle ledd. -/
theorem derived_demand_isoelastic (A ε : ℝ) (T : ℕ) (n : ℕ → ℝ) (D : ℕ → ℝ → ℝ)
    (h0 : ∀ Q, 0 < Q → D 0 Q = A * Q ^ (-1 / ε))
    (hstep : ∀ t < T, ∀ Q, 0 < Q → D (t + 1) Q = D t Q + deriv (D t) Q * Q / n t) :
    ∀ t ≤ T, ∀ Q, 0 < Q →
      D t Q = A * Q ^ (-1 / ε) * ∏ s ∈ range t, (1 - 1 / (n s * ε)) := by
  intro t
  induction t with
  | zero =>
    intro _ Q hQ
    simp [h0 Q hQ]
  | succ t ih =>
    intro ht Q hQ
    have hD := ih (by omega)
    set C := ∏ s ∈ range t, (1 - 1 / (n s * ε)) with hC
    have hev : D t =ᶠ[nhds Q] fun x => A * x ^ (-1 / ε) * C := by
      filter_upwards [Ioi_mem_nhds hQ] with x hx
      exact hD x hx
    have hder : deriv (D t) Q = A * ((-1 / ε) * Q ^ (-1 / ε - 1)) * C := by
      rw [hev.deriv_eq]
      have h := ((Real.hasDerivAt_rpow_const (p := -1 / ε) (Or.inl hQ.ne')).const_mul A)
      exact (h.mul_const C).deriv
    rw [hstep t (by omega) Q hQ, hD Q hQ, hder, Finset.prod_range_succ, ← hC,
      Real.rpow_sub_one hQ.ne']
    by_cases hn : n t = 0
    · simp [hn]
    by_cases hε : ε = 0
    · simp [hε]
    field_simp
    ring

/-- Logaritmen til et produkt av 1/(1 − x_t) er minst Σ x_t når hver x_t < 1. -/
lemma sum_le_log_prod_inv (x : ℕ → ℝ) (T : ℕ) (hx : ∀ t < T, x t < 1) :
    ∑ t ∈ range T, x t ≤ log (1 / ∏ t ∈ range T, (1 - x t)) := by
  have hpos : ∀ t ∈ range T, 0 < 1 - x t := fun t ht => by
    have := hx t (Finset.mem_range.mp ht); linarith
  rw [one_div, log_inv, Real.log_prod (fun t ht => (hpos t ht).ne'), ← Finset.sum_neg_distrib]
  apply Finset.sum_le_sum
  intro t ht
  have := Real.log_le_sub_one_of_pos (hpos t ht)
  linarith

/-- **Prisforholdet i en kjede av Lerner-påslag.** Tar ledd t påslaget
L_t = (p_t − p_(t+1))/p_t over sin innsatspris p_(t+1), er p_0/p_T = Π_t 1/(1 − L_t),
og ln(p_0/p_T) ≥ Σ_t L_t når hver L_t < 1. -/
theorem price_chain_lerner (p L : ℕ → ℝ) (T : ℕ) (hp0 : p 0 ≠ 0)
    (hL : ∀ t < T, L t < 1) (hstep : ∀ t < T, p (t + 1) = p t * (1 - L t)) :
    p 0 / p T = 1 / ∏ t ∈ range T, (1 - L t) ∧
    ∑ t ∈ range T, L t ≤ log (p 0 / p T) := by
  have hprod : ∀ t ≤ T, p t = p 0 * ∏ s ∈ range t, (1 - L s) := by
    intro t
    induction t with
    | zero => intro _; simp
    | succ t ih =>
      intro ht
      rw [hstep t (by omega), ih (by omega), Finset.prod_range_succ]
      ring
  have hne : ∏ t ∈ range T, (1 - L t) ≠ 0 :=
    Finset.prod_ne_zero_iff.mpr (fun t ht => by
      have := hL t (Finset.mem_range.mp ht); linarith)
  have e : p 0 / p T = 1 / ∏ t ∈ range T, (1 - L t) := by
    rw [hprod T le_rfl]
    field_simp
  exact ⟨e, e ▸ sum_le_log_prod_inv L T hL⟩

/-- **Isoelastisk kjede, T ledd (del 5.1).** Med P = A · Q^(−1/ε), n_t like
Cournot-aktører på ledd t og grensekostnad c på øverste ledd er
P/c = Π_t 1/(1 − 1/(n_t ε)), og ln(P/c) ≥ Σ_t 1/(n_t ε) = Σ_t HHI_t/ε, med
HHI_t = 1/n_t for de symmetriske aktørene. Krever n_t ε > 1, ellers finnes ingen
likevekt med positiv pris. -/
theorem isoelastic_chain_T (A ε c Q : ℝ) (T : ℕ) (n : ℕ → ℝ) (D : ℕ → ℝ → ℝ)
    (hA : A ≠ 0) (hQ : 0 < Q) (hnε : ∀ t < T, 1 < n t * ε)
    (h0 : ∀ Q, 0 < Q → D 0 Q = A * Q ^ (-1 / ε))
    (hstep : ∀ t < T, ∀ Q, 0 < Q → D (t + 1) Q = D t Q + deriv (D t) Q * Q / n t)
    (heq : D T Q = c) :
    D 0 Q / c = 1 / ∏ t ∈ range T, (1 - 1 / (n t * ε)) ∧
    ∑ t ∈ range T, 1 / (n t * ε) ≤ log (D 0 Q / c) := by
  have hD := derived_demand_isoelastic A ε T n D h0 hstep
  have hL : ∀ t < T, 1 / (n t * ε) < 1 := fun t ht => by
    have h := hnε t ht
    rw [div_lt_one (by linarith)]
    exact h
  have hP0 : D 0 Q ≠ 0 := by
    rw [h0 Q hQ]
    exact mul_ne_zero hA (Real.rpow_pos_of_pos hQ _).ne'
  have hchain := price_chain_lerner (fun t => D t Q) (fun t => 1 / (n t * ε)) T hP0 hL
    (fun t ht => by
      rw [hD (t + 1) ht Q hQ, hD t ht.le Q hQ, Finset.prod_range_succ]
      ring)
  rw [heq] at hchain
  exact hchain

end SuccessiveCournot

/-! ## Del 2: K-grensene i del 9.2 for T ledd -/

section UnknownCouplingsT

variable {α : Type*} [Fintype α] [DecidableEq α]

/-- Kundemøtt leddentropi h = H(i_t | i_(t+1)) = H(P) − H(kolonnesummene),
regnet fra koblingen `P` mellom ledd t (rader) og ledd t + 1 (kolonner). -/
noncomputable def condEntropy (P : α → α → ℝ) : ℝ :=
  (-∑ i, ∑ j, P i j * log (P i j)) - (-∑ j, (∑ i, P i j) * log (∑ i, P i j))

omit [DecidableEq α] in
/-- **Del 9.2 for T + 1 ledd (ukjente koblinger).** Ledd 0, …, T har
entropiene `H t`. `Pm t` er koblingen mellom ledd t og ledd t + 1, og den har
andelene på ledd t som radsummer og andelene på ledd t + 1 som kolonnesummer
(her bare krevd for entropiene, `hrow` og `hcol`). Med h_t regnet fra `Pm t` og
K_real = Σ_{t<T} h_t + H_T (del 7.4) gjelder

* max(0, H_t − H_(t+1)) ≤ h_t ≤ H_t for hvert par naboledd,
* H_s ≤ K_real for hvert ledd s, altså max_t H_t ≤ K_real,
* K_real ≤ Σ_t H_t. -/
theorem K_bounds_T (T : ℕ) (Pm : ℕ → α → α → ℝ) (H : ℕ → ℝ)
    (hP : ∀ t < T, ∀ i j, 0 ≤ Pm t i j) (hsum : ∀ t < T, ∑ i, ∑ j, Pm t i j = 1)
    (hrow : ∀ t < T, H t = -∑ i, (∑ j, Pm t i j) * log (∑ j, Pm t i j))
    (hcol : ∀ t < T, H (t + 1) = -∑ j, (∑ i, Pm t i j) * log (∑ i, Pm t i j)) :
    (∀ t < T, max 0 (H t - H (t + 1)) ≤ condEntropy (Pm t) ∧ condEntropy (Pm t) ≤ H t) ∧
    (∀ s ≤ T, H s ≤ ∑ t ∈ range T, condEntropy (Pm t) + H T) ∧
    ∑ t ∈ range T, condEntropy (Pm t) + H T ≤ ∑ t ∈ range (T + 1), H t := by
  have hstage : ∀ t < T,
      max 0 (H t - H (t + 1)) ≤ condEntropy (Pm t) ∧ condEntropy (Pm t) ≤ H t := by
    intro t ht
    have hb := cond_entropy_bounds (Pm t) (hP t ht) (hsum t ht)
    rw [← hrow t ht, ← hcol t ht] at hb
    unfold condEntropy
    rw [← hcol t ht]
    exact hb
  refine ⟨hstage, ?_, ?_⟩
  · -- telescoping: H_s ≤ H_T + Σ_{t<T} h_t, induksjon på T
    have key : ∀ T' ≤ T, ∀ s ≤ T', H s ≤ ∑ t ∈ range T', condEntropy (Pm t) + H T' := by
      intro T'
      induction T' with
      | zero =>
        intro _ s hs
        obtain rfl : s = 0 := by omega
        simp
      | succ T' ih =>
        intro hT' s hs
        have hst := hstage T' (by omega)
        have h0 : 0 ≤ condEntropy (Pm T') := le_trans (le_max_left _ _) hst.1
        have h1 : H T' - H (T' + 1) ≤ condEntropy (Pm T') := le_trans (le_max_right _ _) hst.1
        have hnn : 0 ≤ ∑ t ∈ range T', condEntropy (Pm t) :=
          Finset.sum_nonneg (fun t ht => le_trans (le_max_left _ _)
            (hstage t (by have := Finset.mem_range.mp ht; omega)).1)
        rw [Finset.sum_range_succ]
        rcases Nat.lt_or_ge s (T' + 1) with hlt | hge
        · have := ih (by omega) s (by omega)
          linarith
        · obtain rfl : s = T' + 1 := by omega
          linarith
    exact key T le_rfl
  · rw [Finset.sum_range_succ]
    have : ∑ t ∈ range T, condEntropy (Pm t) ≤ ∑ t ∈ range T, H t :=
      Finset.sum_le_sum (fun t ht => (hstage t (Finset.mem_range.mp ht)).2)
    linarith

/-- Entropien i en avbildet fordeling er høyst entropien i fordelingen:
å slå sammen utfall kan ikke øke entropien. -/
theorem entropy_map_le {Ω : Type*} [Fintype Ω] (p : Ω → ℝ) (hp : ∀ ω, 0 ≤ p ω)
    (f : Ω → α) :
    -∑ a, (∑ ω, if f ω = a then p ω else 0) * log (∑ ω, if f ω = a then p ω else 0)
      ≤ -∑ ω, p ω * log (p ω) := by
  set m : α → ℝ := fun a => ∑ ω, if f ω = a then p ω else 0 with hm
  have hle : ∀ ω, p ω ≤ m (f ω) := by
    intro ω
    have := Finset.single_le_sum (f := fun ω' => if f ω' = f ω then p ω' else 0)
      (fun ω' _ => by split_ifs <;> simp [hp ω']) (Finset.mem_univ ω)
    simpa using this
  have hterm : ∀ ω, p ω * log (p ω) ≤ p ω * log (m (f ω)) := by
    intro ω
    rcases (hp ω).eq_or_lt with h0 | hpos
    · rw [← h0]; simp
    · exact mul_le_mul_of_nonneg_left (log_le_log hpos (hle ω)) hpos.le
  have hfib : ∑ a, m a * log (m a) = ∑ ω, p ω * log (m (f ω)) := by
    simp only [hm, Finset.sum_mul]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl (fun ω _ => ?_)
    rw [Finset.sum_eq_single (f ω)]
    · simp
    · intro b _ hb
      simp [Ne.symm hb]
    · simp
  have := Finset.sum_le_sum (fun ω (_ : ω ∈ Finset.univ) => hterm ω)
  change -∑ a, m a * log (m a) ≤ _
  linarith

/-- Andelene på ledd t under en fordeling `p` over veier. -/
noncomputable def pathMarginal {n : ℕ} (p : (Fin (n + 1) → α) → ℝ) (t : Fin (n + 1))
    (a : α) : ℝ :=
  ∑ ω, if ω t = a then p ω else 0

/-- **Del 9.2, nedre grense for T ledd.** For enhver fordeling over veier er
K minst entropien på hvert ledd, altså K ≥ max_t H_t. -/
theorem path_entropy_ge_marginal {n : ℕ} (p : (Fin (n + 1) → α) → ℝ)
    (hp : ∀ ω, 0 ≤ p ω) (t : Fin (n + 1)) :
    -∑ a, pathMarginal p t a * log (pathMarginal p t a) ≤ -∑ ω, p ω * log (p ω) :=
  entropy_map_le p hp (fun ω => ω t)

lemma pathMarginal_succ {n : ℕ} (p : (Fin (n + 1 + 1) → α) → ℝ) (t : Fin (n + 1)) (a : α) :
    pathMarginal p t.succ a
      = pathMarginal (fun ω' => ∑ i, p (Fin.cons i ω')) t a := by
  unfold pathMarginal
  rw [sum_fin_cons, Finset.sum_comm]
  refine Finset.sum_congr rfl (fun ω' _ => ?_)
  simp only [Fin.cons_succ]
  split_ifs <;> simp

lemma pathMarginal_zero {n : ℕ} (p : (Fin (n + 1 + 1) → α) → ℝ) (a : α) :
    pathMarginal p 0 a = ∑ ω', p (Fin.cons a ω') := by
  unfold pathMarginal
  rw [sum_fin_cons]
  simp only [Fin.cons_zero]
  rw [Finset.sum_eq_single a]
  · simp
  · intro b _ hb
    simp [hb]
  · simp

/-- **Del 9.2, øvre grense for T ledd.** For enhver fordeling over veier er
K høyst summen av leddentropiene, K ≤ Σ_t H_t. -/
theorem path_entropy_le_sum_marginals : ∀ (n : ℕ) (p : (Fin (n + 1) → α) → ℝ),
    (∀ ω, 0 ≤ p ω) → ∑ ω, p ω = 1 →
    -∑ ω, p ω * log (p ω)
      ≤ ∑ t, -∑ a, pathMarginal p t a * log (pathMarginal p t a)
  | 0, p, hp, _ => by
    rw [Fin.sum_univ_one]
    have h : ∑ a, pathMarginal p 0 a * log (pathMarginal p 0 a) = ∑ ω, p ω * log (p ω) := by
      refine (Fintype.sum_equiv pathOneEquiv.symm _ _ (fun a => ?_))
      have hm : pathMarginal p 0 a = p (pathOneEquiv.symm a) := by
        unfold pathMarginal
        rw [Finset.sum_eq_single (pathOneEquiv.symm a)]
        · simp [pathOneEquiv]
        · intro ω _ hω
          have : ω 0 ≠ a := by
            intro h
            apply hω
            funext i
            rcases i with ⟨_ | m, hm⟩
            · simpa [pathOneEquiv] using h
            · exact absurd hm (by omega)
          simp [this]
        · simp
      rw [hm]
    rw [h]
  | n + 1, p, hp, hsum => by
    set P : α → (Fin (n + 1) → α) → ℝ := fun i ω' => p (Fin.cons i ω') with hPdef
    set q : (Fin (n + 1) → α) → ℝ := fun ω' => ∑ i, p (Fin.cons i ω') with hqdef
    have hPnn : ∀ i ω', 0 ≤ P i ω' := fun i ω' => hp _
    have hPsum : ∑ i, ∑ ω', P i ω' = 1 := by rw [← hsum, sum_fin_cons]
    have hjoint := joint_entropy_le_sum P hPnn hPsum
    have hq : ∀ ω', 0 ≤ q ω' := fun ω' => Finset.sum_nonneg (fun i _ => hp _)
    have hqsum : ∑ ω', q ω' = 1 := by
      rw [← hPsum, Finset.sum_comm]
    have ih := path_entropy_le_sum_marginals n q hq hqsum
    have hlhs : ∑ ω, p ω * log (p ω) = ∑ i, ∑ ω', P i ω' * log (P i ω') := by
      rw [sum_fin_cons]
    have hrow : ∀ i, ∑ ω', P i ω' = pathMarginal p 0 i := fun i => (pathMarginal_zero p i).symm
    have hcol : ∀ ω', ∑ i, P i ω' = q ω' := fun ω' => rfl
    simp_rw [hrow, hcol] at hjoint
    rw [Fin.sum_univ_succ]
    simp_rw [pathMarginal_succ p]
    rw [hlhs]
    linarith

omit [Fintype α] [DecidableEq α] in
/-- Veifordelingen er ikke-negativ når andelene og leverandørvalgene er det. -/
lemma pathDist_nonneg (q : α → ℝ) (hq : ∀ i, 0 ≤ q i) : ∀ (n : ℕ) (k : Fin n → α → α → ℝ),
    (∀ t j i, 0 ≤ k t j i) → ∀ ω, 0 ≤ pathDist q n k ω
  | 0, _, _, ω => hq (ω 0)
  | n + 1, k, hk, _ =>
    mul_nonneg (hk _ _ _) (pathDist_nonneg q hq n (fun t => k t.succ) (fun t => hk t.succ) _)

omit [DecidableEq α] in
/-- Veifordelingen summerer til 1. -/
lemma pathDist_sum (q : α → ℝ) (hq : ∑ i, q i = 1) : ∀ (n : ℕ) (k : Fin n → α → α → ℝ),
    (∀ t j, ∑ i, k t j i = 1) → ∑ ω, pathDist q n k ω = 1
  | 0, k, _ => by
    rw [← hq]
    exact Fintype.sum_equiv pathOneEquiv _ _ (fun ω => rfl)
  | n + 1, k, hk => by
    rw [sum_fin_cons]
    simp only [pathDist, Fin.cons_zero, Fin.tail_cons]
    rw [Finset.sum_comm]
    simp_rw [← Finset.sum_mul, hk, one_mul]
    exact pathDist_sum q hq n (fun t => k t.succ) (fun t => hk t.succ)

/-- **Del 9.2 for veifordelingen i `chain_rule_T`.** Med K = H(i_T) + Σ_t h_t
fra kjederegelen er max_t H_t ≤ K ≤ Σ_t H_t, der H_t er entropien i andelene på
ledd t under veifordelingen. -/
theorem pathDist_K_bounds (q : α → ℝ) (hq : ∀ i, 0 ≤ q i) (hq1 : ∑ i, q i = 1)
    (n : ℕ) (k : Fin n → α → α → ℝ) (hk : ∀ t j i, 0 ≤ k t j i)
    (hk1 : ∀ t j, ∑ i, k t j i = 1) :
    (∀ s, -∑ a, pathMarginal (pathDist q n k) s a * log (pathMarginal (pathDist q n k) s a)
      ≤ (-∑ i, q i * log (q i))
        + ∑ t : Fin n, ∑ ω, pathDist q n k ω * (-∑ i, k t (ω t.succ) i * log (k t (ω t.succ) i))) ∧
    (-∑ i, q i * log (q i))
        + ∑ t : Fin n, ∑ ω, pathDist q n k ω * (-∑ i, k t (ω t.succ) i * log (k t (ω t.succ) i))
      ≤ ∑ s, -∑ a, pathMarginal (pathDist q n k) s a * log (pathMarginal (pathDist q n k) s a) := by
  rw [← chain_rule_T q n k hk1]
  have hnn := pathDist_nonneg q hq n k hk
  exact ⟨fun s => path_entropy_ge_marginal _ hnn s,
    path_entropy_le_sum_marginals n _ hnn (pathDist_sum q hq1 n k hk1)⟩

end UnknownCouplingsT

/-! ## Del 3: sats 20 (c), identifikasjon med ankre -/

section Anchors

variable {ι κ : Type*}

/-- **Ankergrafen.** Den todelte grafen med aktørene på ledd t (`Sum.inl i`) og
ledd t + 1 (`Sum.inr j`) som noder, og en kant mellom i og j når (i, j) er en
ankerlenke (`E i j`) med positiv strøm. -/
def anchorGraph (E : ι → κ → Prop) (P : ι → κ → ℝ) : SimpleGraph (ι ⊕ κ) :=
  SimpleGraph.fromRel fun x y =>
    match x, y with
    | Sum.inl i, Sum.inr j => E i j ∧ 0 < P i j
    | _, _ => False

/-- En funksjon som er lik i endepunktene av hver kant, er lik langs enhver vei. -/
lemma reachable_eq_of_adj {V : Type*} {G : SimpleGraph V} {β : Type*} (f : V → β)
    (hf : ∀ x y, G.Adj x y → f x = f y) {x y : V} (h : G.Reachable x y) : f x = f y := by
  obtain ⟨w⟩ := h
  induction w with
  | nil => rfl
  | cons hadj _ ih => exact (hf _ _ hadj).trans ih

/-- Forholdet mellom to normaliserte faktoriseringer er likt i endepunktene av
hver kant i ankergrafen: på et anker er u_i · v_j = P_ij = u'_i · v'_j. -/
lemma anchor_ratio_adj (E : ι → κ → Prop) (P A A' : ι → κ → ℝ) (u u' : ι → ℝ)
    (v v' : κ → ℝ) (hu : ∀ i, 0 < u i) (hu' : ∀ i, 0 < u' i) (hv : ∀ j, 0 < v j)
    (hv' : ∀ j, 0 < v' j)
    (hform : ∀ i j, 0 < P i j → P i j = u i * A i j * v j)
    (hform' : ∀ i j, 0 < P i j → P i j = u' i * A' i j * v' j)
    (hanchor : ∀ i j, E i j → 0 < P i j → A i j = 1)
    (hanchor' : ∀ i j, E i j → 0 < P i j → A' i j = 1) :
    ∀ x y, (anchorGraph E P).Adj x y →
      Sum.elim (fun i => u i / u' i) (fun j => v' j / v j) x
        = Sum.elim (fun i => u i / u' i) (fun j => v' j / v j) y := by
  have hedge : ∀ i j, E i j → 0 < P i j → u i / u' i = v' j / v j := by
    intro i j hE hP
    have e1 := hform i j hP
    have e2 := hform' i j hP
    rw [hanchor i j hE hP] at e1
    rw [hanchor' i j hE hP] at e2
    have hu0 := (hu i).ne'; have hu0' := (hu' i).ne'
    have hv0 := (hv j).ne'; have hv0' := (hv' j).ne'
    rw [div_eq_div_iff hu0' hv0]
    linarith
  intro x y hxy
  simp only [anchorGraph, SimpleGraph.fromRel_adj] at hxy
  obtain ⟨_, hr⟩ := hxy
  rcases x with i | j <;> rcases y with i' | j'
  · rcases hr with h | h <;> exact absurd h id
  · rcases hr with h | h
    · exact hedge i j' h.1 h.2
    · exact absurd h id
  · rcases hr with h | h
    · exact absurd h id
    · exact (hedge i' j h.1 h.2).symm
  · rcases hr with h | h <;> exact absurd h id

/-- **Sats 20 (c), ikke sammenhengende ankergraf.** Har P to faktoriseringer
u · A · v og u' · A' · v' med positive u, v, u', v' på lenkene med positiv strøm,
og er A = A' = 1 på ankrene med positiv strøm, finnes en faktor g som er
konstant på hver komponent av ankergrafen, slik at
A'_ij = A_ij · g(i) / g(j) på alle lenker med positiv strøm. -/
theorem anchor_components (E : ι → κ → Prop) (P A A' : ι → κ → ℝ) (u u' : ι → ℝ)
    (v v' : κ → ℝ) (hu : ∀ i, 0 < u i) (hu' : ∀ i, 0 < u' i) (hv : ∀ j, 0 < v j)
    (hv' : ∀ j, 0 < v' j)
    (hform : ∀ i j, 0 < P i j → P i j = u i * A i j * v j)
    (hform' : ∀ i j, 0 < P i j → P i j = u' i * A' i j * v' j)
    (hanchor : ∀ i j, E i j → 0 < P i j → A i j = 1)
    (hanchor' : ∀ i j, E i j → 0 < P i j → A' i j = 1) :
    ∃ g : ι ⊕ κ → ℝ, (∀ x, 0 < g x) ∧
      (∀ x y, (anchorGraph E P).Reachable x y → g x = g y) ∧
      ∀ i j, 0 < P i j → A' i j = A i j * g (Sum.inl i) / g (Sum.inr j) := by
  set g : ι ⊕ κ → ℝ := Sum.elim (fun i => u i / u' i) (fun j => v' j / v j) with hg
  refine ⟨g, ?_, ?_, ?_⟩
  · rintro (i | j)
    · exact div_pos (hu i) (hu' i)
    · exact div_pos (hv' j) (hv j)
  · intro x y hxy
    exact reachable_eq_of_adj g
      (anchor_ratio_adj E P A A' u u' v v' hu hu' hv hv' hform hform' hanchor hanchor') hxy
  · intro i j hP
    have e := (hform' i j hP).symm.trans (hform i j hP)
    have hu0 := (hu i).ne'; have hu0' := (hu' i).ne'
    have hv0 := (hv j).ne'; have hv0' := (hv' j).ne'
    simp only [hg, Sum.elim_inl, Sum.elim_inr]
    field_simp
    linear_combination e

/-- **Sats 20 (c), sammenhengende ankergraf.** Er ankergrafen sammenhengende
over alle aktive aktører på begge ledd (her alle elementer i `ι` og `κ`), og er
A = A' = 1 på ankrene med positiv strøm, er A = A' på alle lenker med positiv
strøm: A er entydig bestemt av P og ankrene. -/
theorem anchor_identification (E : ι → κ → Prop) (P A A' : ι → κ → ℝ) (u u' : ι → ℝ)
    (v v' : κ → ℝ) (hu : ∀ i, 0 < u i) (hu' : ∀ i, 0 < u' i) (hv : ∀ j, 0 < v j)
    (hv' : ∀ j, 0 < v' j)
    (hform : ∀ i j, 0 < P i j → P i j = u i * A i j * v j)
    (hform' : ∀ i j, 0 < P i j → P i j = u' i * A' i j * v' j)
    (hanchor : ∀ i j, E i j → 0 < P i j → A i j = 1)
    (hanchor' : ∀ i j, E i j → 0 < P i j → A' i j = 1)
    (hconn : (anchorGraph E P).Connected) :
    ∀ i j, 0 < P i j → A' i j = A i j := by
  obtain ⟨g, hgpos, hgconst, hA⟩ :=
    anchor_components E P A A' u u' v v' hu hu' hv hv' hform hform' hanchor hanchor'
  intro i j hP
  rw [hA i j hP, hgconst (Sum.inl i) (Sum.inr j) (hconn.preconnected _ _)]
  field_simp [(hgpos (Sum.inr j)).ne']

/-- **Sats 20 (c), faktorene forekommer.** Omvendt kan enhver positiv faktor g
som er konstant på komponentene av ankergrafen, forekomme: u'_i = u_i/g(i),
v'_j = v_j · g(j) og A'_ij = A_ij · g(i)/g(j) gir de samme strømmene og
A' = 1 på ankrene. Er ankergrafen ikke sammenhengende, er A på lenker mellom
to komponenter altså bare bestemt opp til én faktor per komponent. -/
theorem anchor_components_realizable (E : ι → κ → Prop) (P A : ι → κ → ℝ) (u : ι → ℝ)
    (v : κ → ℝ) (hform : ∀ i j, 0 < P i j → P i j = u i * A i j * v j)
    (hanchor : ∀ i j, E i j → 0 < P i j → A i j = 1)
    (g : ι ⊕ κ → ℝ) (hgpos : ∀ x, 0 < g x)
    (hgconst : ∀ x y, (anchorGraph E P).Reachable x y → g x = g y) :
    (∀ i j, 0 < P i j →
      P i j = (u i / g (Sum.inl i)) * (A i j * g (Sum.inl i) / g (Sum.inr j))
        * (v j * g (Sum.inr j))) ∧
    (∀ i j, E i j → 0 < P i j → A i j * g (Sum.inl i) / g (Sum.inr j) = 1) := by
  constructor
  · intro i j hP
    rw [hform i j hP]
    have h1 := (hgpos (Sum.inl i)).ne'
    have h2 := (hgpos (Sum.inr j)).ne'
    field_simp
  · intro i j hE hP
    have hadj : (anchorGraph E P).Adj (Sum.inl i) (Sum.inr j) := by
      simp only [anchorGraph, SimpleGraph.fromRel_adj]
      exact ⟨Sum.inl_ne_inr, Or.inl ⟨hE, hP⟩⟩
    rw [hanchor i j hE hP, hgconst _ _ hadj.reachable, one_mul,
      div_self (hgpos _).ne']

end Anchors

end Kindex
