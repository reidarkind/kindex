import Mathlib
import Kindex.Multistage

/-!
# K-index: sats 20 (c), eksistens av normaliseringen (del 7.4)

Ankrene gir likningene a_i + b_j = ln P_ij, én per ankerlenke med positiv strøm.

* `tree_normalisation`        — er grafen et tre, har likningene alltid en løsning
  (lineær algebra: kjernen er én-dimensjonal, og antall kanter er n + m − 1)
* `closedWalk_sum_zero`       — finnes løsningen, er den alternerende summen av ln P
  null rundt enhver lukket vei (hvert kryssforhold rundt en sykel er 1)
* `normalisation_iff_cycles`  — for en sammenhengende todelt graf: løsning finnes
  hvis og bare hvis summen er null rundt hver sykel
* `anchor_normalisation_iff`, `anchor_tree_normalisation` — det samme for
  ankergrafen fra `Multistage.lean`
* `normalised_A_anchor`       — med normaliseringen er Â_ij = P_ij e^(−a_i−b_j) = 1
  på hvert anker; `normalised_product_form` gir P = e^a · Â · e^b
-/

open Finset Real

namespace Kindex
namespace Normalisation

variable {ι κ : Type*}

/-- En graf på ι ⊕ κ er todelt når den bare har kanter mellom de to leddene. -/
def Bipartite (G : SimpleGraph (ι ⊕ κ)) : Prop :=
  (∀ i i', ¬ G.Adj (Sum.inl i) (Sum.inl i')) ∧ (∀ j j', ¬ G.Adj (Sum.inr j) (Sum.inr j'))

/-- Vekten på en kant brukt i likningen a_i + b_j = w_ij, symmetrisk i endepunktene. -/
def edgeW (w : ι → κ → ℝ) : ι ⊕ κ → ι ⊕ κ → ℝ
  | Sum.inl i, Sum.inr j => w i j
  | Sum.inr j, Sum.inl i => w i j
  | _, _ => 0

lemma edgeW_comm (w : ι → κ → ℝ) (x y : ι ⊕ κ) : edgeW w x y = edgeW w y x := by
  rcases x with i | j <;> rcases y with i' | j' <;> rfl

variable [Fintype ι] [Fintype κ]

/-- Den lineære avbildningen φ ↦ (kant {x, y} ↦ φ x + φ y). -/
noncomputable def sumMap (G : SimpleGraph (ι ⊕ κ)) :
    ((ι ⊕ κ) → ℝ) →ₗ[ℝ] (G.edgeSet → ℝ) where
  toFun φ e := Sym2.lift ⟨fun x y => φ x + φ y, fun _ _ => add_comm _ _⟩ e.1
  map_add' φ ψ := by
    funext ⟨e, he⟩
    induction e using Sym2.ind
    simp only [Sym2.lift_mk, Pi.add_apply]
    ring
  map_smul' c φ := by
    funext ⟨e, he⟩
    induction e using Sym2.ind
    simp only [Sym2.lift_mk, Pi.smul_apply, smul_eq_mul, RingHom.id_apply]
    ring

omit [Fintype ι] [Fintype κ] in
lemma sumMap_mk (G : SimpleGraph (ι ⊕ κ)) (φ : (ι ⊕ κ) → ℝ) {x y : ι ⊕ κ}
    (h : s(x, y) ∈ G.edgeSet) : sumMap G φ ⟨s(x, y), h⟩ = φ x + φ y := rfl

/-- Fortegnsvektoren: +1 på ledd t, −1 på ledd t + 1. -/
def sgn : ι ⊕ κ → ℝ := Sum.elim (fun _ => 1) (fun _ => -1)

omit [Fintype ι] [Fintype κ] in
lemma sgn_mul_self (x : ι ⊕ κ) : sgn x * sgn x = 1 := by
  rcases x with i | j <;> simp [sgn]

omit [Fintype ι] [Fintype κ] in
/-- Kjernen er høyst én-dimensjonal for en sammenhengende todelt graf. -/
lemma ker_le_span (G : SimpleGraph (ι ⊕ κ)) (hb : Bipartite G) (hc : G.Connected) :
    LinearMap.ker (sumMap G) ≤ Submodule.span ℝ {(sgn : ι ⊕ κ → ℝ)} := by
  intro φ hφ
  rw [LinearMap.mem_ker] at hφ
  have hadj : ∀ x y, G.Adj x y → φ x + φ y = 0 := by
    intro x y h
    have := congrFun hφ ⟨s(x, y), h⟩
    exact this
  -- ψ = sgn · φ er konstant langs kanter
  have hψ : ∀ x y, G.Adj x y → sgn x * φ x = sgn y * φ y := by
    intro x y h
    have e := hadj x y h
    rcases x with i | j <;> rcases y with i' | j'
    · exact absurd h (hb.1 i i')
    · simp [sgn]; linarith
    · simp [sgn]; linarith
    · exact absurd h (hb.2 j j')
  obtain ⟨x₀⟩ := hc.nonempty
  rw [Submodule.mem_span_singleton]
  refine ⟨sgn x₀ * φ x₀, ?_⟩
  funext x
  have hx := reachable_eq_of_adj (fun x => sgn x * φ x) hψ (hc.preconnected x₀ x)
  simp only [Pi.smul_apply, smul_eq_mul]
  rw [hx, mul_comm (sgn x), mul_assoc, sgn_mul_self, mul_one]

/-- **Tre gir alltid normalisering.** Er G et tre (todelt, på ι ⊕ κ), finnes
for alle vekter w tall a og b med a_i + b_j = w_ij på hver kant. -/
theorem tree_normalisation (G : SimpleGraph (ι ⊕ κ)) (hT : G.IsTree) (hb : Bipartite G)
    (w : ι → κ → ℝ) :
    ∃ (a : ι → ℝ) (b : κ → ℝ), ∀ i j, G.Adj (Sum.inl i) (Sum.inr j) → a i + b j = w i j := by
  classical
  have hsurj : Function.Surjective (sumMap G) := by
    rw [← LinearMap.range_eq_top]
    apply Submodule.eq_top_of_finrank_eq
    have hrn := LinearMap.finrank_range_add_finrank_ker (sumMap G)
    have hker : Module.finrank ℝ (LinearMap.ker (sumMap G)) ≤ 1 :=
      (Submodule.finrank_mono (ker_le_span G hb hT.connected)).trans
        (by simpa using finrank_span_le_card ({(sgn : ι ⊕ κ → ℝ)} : Set _))
    have hcard := hT.card_edgeFinset
    rw [Module.finrank_fintype_fun_eq_card] at hrn
    have hle := Submodule.finrank_le (LinearMap.range (sumMap G))
    rw [Module.finrank_fintype_fun_eq_card] at hle ⊢
    rw [SimpleGraph.edgeFinset_card] at hcard
    omega
  obtain ⟨φ, hφ⟩ := hsurj (fun e => Sym2.lift ⟨edgeW w, edgeW_comm w⟩ e.1)
  refine ⟨fun i => φ (Sum.inl i), fun j => φ (Sum.inr j), fun i j h => ?_⟩
  have := congrFun hφ ⟨s(Sum.inl i, Sum.inr j), h⟩
  exact this

/-! ## Sykelbetingelsen -/

/-- Vekten på en rettet kant i den alternerende summen: +L_ij fra i (ledd t) til
j (ledd t + 1) og −L_ij tilbake. Summen rundt en sykel i–j–k–l–i er
L_ij − L_kj + L_kl − L_il, altså logaritmen til kryssforholdet. -/
def dartW (L : ι → κ → ℝ) : ι ⊕ κ → ι ⊕ κ → ℝ
  | Sum.inl i, Sum.inr j => L i j
  | Sum.inr j, Sum.inl i => -L i j
  | _, _ => 0

/-- Den alternerende summen av L langs en vei i grafen. -/
def walkSum {G : SimpleGraph (ι ⊕ κ)} (L : ι → κ → ℝ) {x y : ι ⊕ κ} (p : G.Walk x y) : ℝ :=
  (p.darts.map fun d => dartW L d.fst d.snd).sum

/-- Potensialet φ(i) = a_i, φ(j) = −b_j. -/
def pot (a : ι → ℝ) (b : κ → ℝ) : ι ⊕ κ → ℝ := Sum.elim a (fun j => -b j)

omit [Fintype ι] [Fintype κ] in
lemma walkSum_mapLe {G G' : SimpleGraph (ι ⊕ κ)} (hle : G ≤ G') (L : ι → κ → ℝ)
    {x y : ι ⊕ κ} (p : G.Walk x y) : walkSum L (p.mapLe hle) = walkSum L p := by
  simp [walkSum, SimpleGraph.Walk.mapLe, SimpleGraph.Walk.darts_map, Function.comp_def]

omit [Fintype ι] [Fintype κ] in
/-- Med a_i + b_j = L_ij på alle kanter er summen langs en vei φ(x) − φ(y). -/
lemma walkSum_eq_pot {G : SimpleGraph (ι ⊕ κ)} (hb : Bipartite G) (L : ι → κ → ℝ)
    (a : ι → ℝ) (b : κ → ℝ) (hab : ∀ i j, G.Adj (Sum.inl i) (Sum.inr j) → a i + b j = L i j)
    {x y : ι ⊕ κ} (p : G.Walk x y) : walkSum L p = pot a b x - pot a b y := by
  induction p with
  | nil => simp [walkSum]
  | @cons u v w h p ih =>
    simp only [walkSum, SimpleGraph.Walk.darts_cons, List.map_cons, List.sum_cons] at ih ⊢
    rw [ih]
    have e : dartW L u v = pot a b u - pot a b v := by
      rcases u with i | j <;> rcases v with i' | j'
      · exact absurd h (hb.1 _ _)
      · simp [dartW, pot, ← hab i j' h]
      · simp [dartW, pot, ← hab i' j h.symm]; ring
      · exact absurd h (hb.2 _ _)
    rw [e]; ring

omit [Fintype ι] [Fintype κ] in
/-- **Nødvendig betingelse.** Finnes normaliseringen, er den alternerende summen
null rundt enhver lukket vei, og dermed rundt hver sykel: hvert kryssforhold er 1.
Krever ikke sammenheng. -/
theorem closedWalk_sum_zero {G : SimpleGraph (ι ⊕ κ)} (hb : Bipartite G) (L : ι → κ → ℝ)
    (a : ι → ℝ) (b : κ → ℝ) (hab : ∀ i j, G.Adj (Sum.inl i) (Sum.inr j) → a i + b j = L i j)
    {x : ι ⊕ κ} (c : G.Walk x x) : walkSum L c = 0 := by
  rw [walkSum_eq_pot hb L a b hab c, sub_self]

/-- **Sats 20 (c), eksistens.** For en sammenhengende todelt graf G finnes a og b
med a_i + b_j = L_ij på hver kant hvis og bare hvis den alternerende summen av L
er null rundt hver sykel. -/
theorem normalisation_iff_cycles (G : SimpleGraph (ι ⊕ κ)) (hb : Bipartite G)
    (hc : G.Connected) (L : ι → κ → ℝ) :
    (∃ (a : ι → ℝ) (b : κ → ℝ), ∀ i j, G.Adj (Sum.inl i) (Sum.inr j) → a i + b j = L i j) ↔
      ∀ (x : ι ⊕ κ) (c : G.Walk x x), c.IsCycle → walkSum L c = 0 := by
  classical
  constructor
  · rintro ⟨a, b, hab⟩ x c _
    exact closedWalk_sum_zero hb L a b hab c
  · intro hcyc
    obtain ⟨T, hle, hT⟩ := hc.exists_isTree_le
    have hbT : Bipartite T :=
      ⟨fun i i' h => hb.1 i i' (hle h), fun j j' h => hb.2 j j' (hle h)⟩
    obtain ⟨a, b, hab⟩ := tree_normalisation T hT hbT L
    refine ⟨a, b, fun i j h => ?_⟩
    by_cases hTij : T.Adj (Sum.inl i) (Sum.inr j)
    · exact hab i j hTij
    · obtain ⟨p, hp⟩ := (hT.connected.preconnected (Sum.inr j) (Sum.inl i)).some.toPath
      have hcy : (SimpleGraph.Walk.cons h (p.mapLe hle)).IsCycle := by
        rw [SimpleGraph.Walk.cons_isCycle_iff]
        refine ⟨hp.mapLe hle, ?_⟩
        rw [SimpleGraph.Walk.edges_mapLe_eq_edges]
        intro hmem
        exact hTij (p.edges_subset_edgeSet hmem)
      have h0 := hcyc _ _ hcy
      have hs : walkSum L (p.mapLe hle) = pot a b (Sum.inr j) - pot a b (Sum.inl i) := by
        rw [walkSum_mapLe, walkSum_eq_pot hbT L a b hab p]
      simp only [walkSum, SimpleGraph.Walk.darts_cons, List.map_cons, List.sum_cons] at h0
      simp only [walkSum] at hs
      rw [hs] at h0
      simp [dartW, pot] at h0
      linarith

/-! ## Ankergrafen -/

omit [Fintype ι] [Fintype κ] in
lemma anchorGraph_adj (E : ι → κ → Prop) (P : ι → κ → ℝ) (i : ι) (j : κ) :
    (anchorGraph E P).Adj (Sum.inl i) (Sum.inr j) ↔ E i j ∧ 0 < P i j := by
  simp only [anchorGraph, SimpleGraph.fromRel_adj, ne_eq, reduceCtorEq, not_false_eq_true,
    true_and, or_false]

omit [Fintype ι] [Fintype κ] in
lemma anchorGraph_bipartite (E : ι → κ → Prop) (P : ι → κ → ℝ) :
    Bipartite (anchorGraph E P) := by
  constructor <;> intros <;> simp [anchorGraph, SimpleGraph.fromRel_adj]

/-- **Sats 20 (c), ankergrafen.** Er ankergrafen sammenhengende, finnes a og b
med a_i + b_j = ln P_ij på hvert anker med positiv strøm hvis og bare hvis den
alternerende summen av ln P er null rundt hver sykel i ankergrafen (hvert
kryssforhold rundt en sykel er 1). -/
theorem anchor_normalisation_iff (E : ι → κ → Prop) (P : ι → κ → ℝ)
    (hc : (anchorGraph E P).Connected) :
    (∃ (a : ι → ℝ) (b : κ → ℝ), ∀ i j, E i j → 0 < P i j → a i + b j = log (P i j)) ↔
      ∀ (x : ι ⊕ κ) (c : (anchorGraph E P).Walk x x), c.IsCycle →
        walkSum (fun i j => log (P i j)) c = 0 := by
  rw [← normalisation_iff_cycles _ (anchorGraph_bipartite E P) hc]
  simp only [anchorGraph_adj, and_imp]

/-- **Sats 20 (c), utspennende tre.** Er ankergrafen et tre (nøyaktig n + m − 1
ankre som binder sammen alle aktørene), finnes normaliseringen alltid. -/
theorem anchor_tree_normalisation (E : ι → κ → Prop) (P : ι → κ → ℝ)
    (hT : (anchorGraph E P).IsTree) :
    ∃ (a : ι → ℝ) (b : κ → ℝ), ∀ i j, E i j → 0 < P i j → a i + b j = log (P i j) := by
  obtain ⟨a, b, h⟩ := tree_normalisation _ hT (anchorGraph_bipartite E P) (fun i j => log (P i j))
  exact ⟨a, b, fun i j hE hP => h i j ((anchorGraph_adj E P i j).2 ⟨hE, hP⟩)⟩

omit [Fintype ι] [Fintype κ] in
/-- Med normaliseringen er Â_ij = P_ij · e^(−a_i − b_j) lik 1 på hvert anker. -/
theorem normalised_A_anchor (E : ι → κ → Prop) (P : ι → κ → ℝ) (a : ι → ℝ) (b : κ → ℝ)
    (hab : ∀ i j, E i j → 0 < P i j → a i + b j = log (P i j)) {i : ι} {j : κ}
    (hE : E i j) (hP : 0 < P i j) : P i j * exp (-a i - b j) = 1 := by
  have : -a i - b j = -log (P i j) := by rw [← hab i j hE hP]; ring
  rw [this, exp_neg, exp_log hP, mul_inv_cancel₀ hP.ne']

omit [Fintype ι] [Fintype κ] in
/-- Normaliseringen gjør P til produktform: P_ij = e^(a_i) · Â_ij · e^(b_j) på
lenker med positiv strøm. -/
theorem normalised_product_form (P : ι → κ → ℝ) (a : ι → ℝ) (b : κ → ℝ) {i : ι} {j : κ} :
    P i j = exp (a i) * (P i j * exp (-a i - b j)) * exp (b j) := by
  rw [show exp (a i) * (P i j * exp (-a i - b j)) * exp (b j)
      = P i j * (exp (a i) * exp (-a i - b j) * exp (b j)) by ring,
    ← exp_add, ← exp_add, show a i + (-a i - b j) + b j = 0 by ring, exp_zero, mul_one]

end Normalisation
end Kindex

