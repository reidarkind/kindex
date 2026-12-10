# The K-index: foundation paper

*English translation. The Norwegian version, `grunnlagsartikkel.md`, is the source version and prevails where the two differ.*

Dec 9, 2026 · @Reidar Kind

## Summary

The K-index is the Shannon entropy over the paths from raw material to consumer, and e^K is the effective number of independent paths. This paper lays the mathematical foundation for an app that computes the index for Norwegian value chains.

- **One identity carries everything.** K is the sum of one number per stage, h\_t, which measures how many real suppliers the customers on the next stage have. Vertical bindings lower h\_t without changing a single market share.
- **Markup.** Under Cournot, logit-Bertrand and CES-Bertrand, the average markup on a stage is at least m(e^(−h\_t)), where m is the model's markup function. Across the whole chain, the sum of Lerner indices is at least (T/ε)·e^(−K/T).
- **HHI.** HHI is always at least e^(−H). A stage that is flagged on entropy is therefore also flagged on HHI. The HHI thresholds translate to entropy via ln(1/HHI).
- **Two channels.** Mergers are assessed with ΔHHI on the stage and with merger simulation (Appendix B). Closure (foreclosure) is assessed with the fall in h\_t and with the access loss (1/α)·ln(1 − q), which is a lower bound on the loss also when prices adjust, as long as whole actors are shut out (Theorem 17). Vertical integration without closure does not move the index, and it lowers markup.
- **Friction.** From observed volume flows, the access matrix is determined up to row and column scaling. Anchor links that are assumed frictionless pin it down, when they connect the whole graph (Section 7.4).
- **Incomplete data.** With unknown shares or couplings, the index gives an interval. If one observes the two largest grocery actors, HHI lies between 0.275 and 0.349.
- **Verification.** 45 theorems are machine-proved in Lean 4 with Mathlib. What is not machine-proved is marked.

The index is a screening tool. It gives lower bounds and intervals, not estimates of actual markup, and it does not decide vertical acquisitions on its own. The merger simulation in Appendix B gives model estimates, and the app labels them as such.

## 1. Introduction

Competition authorities measure concentration stage by stage with HHI. That measure does not see what happens *between* the stages: exclusive dealing, refusal to supply and vertical integration can remove most of the paths from raw material to consumer without a single market share changing. Riso and Zoia (2026) propose concentration measures that take the topology of the network into account; K-index takes a different route and measures the entropy over the paths.

The K-index is the Shannon entropy over the paths a randomly consumed product may have taken through the value chain. The paper shows four things:

1. K splits exactly into one number per stage, *the stage's entropy as its customers face it*. Their sum is K.
2. Each such number gives a lower bound on markup on the stage, under any mode of competition in which a firm's markup is increasing and convex in its market share. Cournot, logit-Bertrand and CES-Bertrand are all of this kind.
3. On a single stage without vertical bindings, the bound coincides with the HHI result in the symmetric case. Vertical bindings sharpen it by the factor e^I, where I is the mutual information between two stages.
4. When shares or couplings are unknown, the index gives an interval instead of a number.

**Relative to earlier drafts.** The August 2026 draft used ΔK/α as a monetary measure in NOK for mergers too. That was wrong: for mergers, the welfare effect is of second order in the shares and follows ΔHHI, not ΔK. This paper therefore separates two channels. *Market power* is measured through the markup theorems in Sections 4–6 and the merger simulation in Appendix B. *Access* is measured through the logit results in Section 7. The proofs from the draft that stand have been reviewed, corrected where needed, and included here (Sections 7.4, 7.5 and Appendix B). The paper is thus self-contained. Each claim is marked with its status: machine-proved in Lean, proved in the text, or taken from the literature.

### 1.1 How the app uses the method

The paper is the foundation document for the app. The app computes only what is stated here, and it always shows which theorem a number rests on.

**Three levels of analysis.** Each chain can be computed at three levels (Section 7.4):

- *Structural level*: shares and open/closed links. What the structure permits. Always the largest.
- *Friction level*: shares and an access matrix with impeded links, estimated from observed flows. What the impediments permit.
- *Realised level*: actual volume flows. What happens.

The app starts at the structural level, because it requires only shares and known bindings. The other two levels require flow data.

**Three number classes.** Every number the app shows carries one of three labels:

| Number class | Meaning | Examples |
| --- | --- | --- |
| Identity | follows exactly from the inputs | K = Σ h\_t, ΔHHI = 2·s\_a·s\_b, I\_t, Λ(s) |
| Bound | always true, but says only that the actual value lies above or below | the markup bounds (Theorems 5, 7, 8), the closure loss ln(1 − q) with price response (Theorem 17), the HHI interval (Theorem 14) |
| Model estimate | depends on the chosen mode of competition and parameters | merger simulation (Appendix B), implied price gap from friction (Section 7.4) |

A model estimate is never shown without the mode of competition and the parameter values it rests on. Mergers are never measured with ΔK/α.

**Verified answer.** The structural coupling is computed by Sinkhorn iteration. The answer is checked against the recognition theorem (A2, A9) before it is shown: correct row and column sums and product form. If the check fails, the app shows no number, only that the answer is not verified. The same applies to the friction coupling (Theorem 19) and to the equilibria in the merger simulation, which are checked against the first-order conditions.

**Intervals with incomplete data.** If shares or couplings are missing, the app shows intervals (Section 9), and all derived numbers inherit them. The lower HHI bound gives the conservative markup bound.

**Parameters as ranges.** Elasticities (ε, α, σ) and the outside share S₀ are rarely known. The app takes them as ranges, with a central choice, and shows the result for the whole range. What does not depend on the parameters (structural numbers, ΔHHI, h\_t) is shown separately.

**Thresholds.** The default is the EU guidelines, labelled "EU practice referred to by Konkurransetilsynet (the Norwegian Competition Authority)" (Section 8). The thresholds are parameters, and the user can choose the US ones instead.

## 2. Model

**Chain and paths.** A value chain has stages t = 1, …, T, from raw material to retailer. Firm i\_t is active on stage t. A *path* is a sequence ω = (i\_1, …, i\_T), and p(ω) is the probability that a randomly consumed unit took that path.

**Data requirements.** The index needs two things:

- market shares s\_t on each stage, measured in volume that reaches final consumption
- an access matrix A between adjacent stages, where A\_ij = 1 means that i can supply j, 0 that the link is closed, and values in between that it is impeded

**Structural path distribution.** Between two adjacent stages, the coupling is the distribution with the largest Shannon entropy among all that respect the shares and the access matrix. When all open links can carry volume, it has the form

```latex
p(i,j) = u_i \, A_{ij} \, v_j
```

where u and v are determined by the shares and computed by Sinkhorn iteration. Appendix A proves this and treats the exception. If all links are open, the coupling is the product of the shares: the stages are independent. The chain is assembled stage by stage, so the path distribution is a Markov chain.

**Why maximum entropy.** It is the least biased distribution given what we know, and it is also what a logit model of supplier choice yields (Section 7). It measures what the structure *permits*, not incidental features of today's flows. Actual flows are a separate level that can be compared with the structural one. Maximum-entropy couplings in product form are also the basis of the transport models in Wilson (1970).

## 3. The index

**Definition.** K is the Shannon entropy over the paths, in nats. e^K is the effective number of independent paths.

```latex
K = -\sum_{\omega} p(\omega)\,\ln p(\omega)
```

### 3.1 Two decompositions

**Theorem 1 (horizontal and vertical).** K is the sum of the stages' entropies minus the mutual information between adjacent stages, and the mutual information is never negative.

```latex
K = \sum_{t=1}^{T} H_t \;-\; \sum_{t=1}^{T-1} I_t , \qquad I_t \ge 0
```

*Status: Lean (`mutual_info_nonneg`, also when links are closed).* H\_t falls when shares become concentrated. I\_t rises when bindings lock in who trades with whom. Both lower K.

**Theorem 2 (customer-facing stage entropy).** Define h\_t as the entropy of supplier choice on stage t as the customers on stage t+1 face it, and h\_T as the entropy on the last stage as consumers face it. Then

```latex
h_t = H(i_t \mid i_{t+1}) = H_t - I_t , \qquad K = \sum_{t=1}^{T} h_t
```

*Status: Lean (`chain_rule`, two stages, also with zeros).* This is the paper's central identity. K is not just one number for the chain, but a sum of one number per stage, and each of them measures how many real supplier alternatives the customers on the next stage have.

### 3.2 Relation to HHI

Entropy has been used as a concentration measure since Theil (1967) and Hart (1971). HHI and Shannon entropy are two members of the same family. HHI is e^(−H₂), where H₂ is the Rényi entropy of order 2. Shannon is order 1 (Rényi 1961; Hannah and Kay 1977).

**Theorem 3 (ordering).** For all share vectors, HHI ≥ e^(−H), with equality when the shares are equal. *Status: Lean (`hhi_ge_exp_neg_entropy`).*

It follows that e^H is never smaller than 1/HHI, the numbers-equivalent of HHI (Adelman 1969). Entropy thus sees *more* effective firms than HHI, because it gives the fringe more weight. A duopoly (50/50) has 2.00 effective firms in both measures. An actor with 72 % and ten at 2.8 % each has 3.45 with entropy, but 1.90 with HHI.

**Theorem 4 (open access).** If all links are open, K is the sum of the stages' entropies, and the probability that two random units took the same path is the product of the stages' HHIs. *Status: Lean (`entropy_prod`, `path_hhi_mul`).*

**Why Shannon and not order 2 over paths.** The sum of p(ω)² over paths ("path HHI") looks like the natural generalisation, but it has two shortcomings. It has no decomposition as in Theorems 1 and 2. The grouping property behind the chain rule, together with symmetry and continuity, determines Shannon entropy up to a constant (Faddeev 1956). And it is not monotone under closure: if the link between two small actors (shares of 21 % on each stage) is closed, both are forced to trade with the large one, and path HHI *falls* from 0.442 to 0.420 while K falls from 1.036 to 0.977. K is monotone under closure without exception (Section 7). Shannon is therefore the backbone, and HHI enters through Theorem 3 and the markup bounds.

Path HHI is nevertheless bounded above by each stage's HHI. *Status: Lean (`path_sq_le_marginal_sq`).*

## 4. Markup on a single stage

Entropy does not determine markup on its own. The share vectors (0.50, 0.25, 0.25) and (0.41, 0.41, 0.18) have the same entropy, but different HHI and different markup in all the models below. What entropy gives is a *lower bound* that holds across modes of competition.

### 4.1 The markup function in three models

In each model, a firm's markup is a function m of its own market share s.

| Mode of competition | Markup m(s) | Share-weighted average |
| --- | --- | --- |
| Cournot, homogeneous good, elasticity ε | Lerner = s/ε | HHI/ε, exact |
| Bertrand with logit demand, price sensitivity α | p − c = 1/(α(1 − s)) | at least 1/(α(1 − HHI)) |
| Bertrand with CES, elasticity of substitution σ | Lerner = 1/(σ − (σ − 1)s) | at least 1/(σ − (σ − 1)·HHI) |

*Status: the Cournot row is Lean (`cournot_lerner`, `cournot_hhi`). The Cournot result is Cowling and Waterson (1976). The logit and CES formulas are standard (Anderson, de Palma and Thisse 1992).* All three functions are increasing and convex in s.

### 4.2 The theorem robust to the mode of competition

**Theorem 5.** Let the firm's markup be m(s), where m is increasing and convex on \[0, 1\]. Then the share-weighted average markup M is bounded below as follows:

```latex
M = \sum_i s_i\, m(s_i) \;\ge\; m(\mathrm{HHI}) \;\ge\; m\!\left(e^{-H}\right)
```

*Status: Lean (`markup_ge_of_convex`, `markup_ge_entropy_bound`).* The first inequality is Jensen. The second follows from Theorem 3 and from m being increasing. Both are equalities when the shares are equal.

**Theorem 6 (merger).** If m is increasing, combining two shares raises the share-weighted markup at given shares, and it lowers entropy. *Status: Lean (`merger_raises_markup`, `merger_lowers_entropy`).*

### 4.3 What the theorems do not say

- **They are bounds, not equalities.** For the dominant actor with a fringe, the logit average is 2.86/α, the HHI bound 2.11/α and the entropy bound 1.41/α. The more skewed the shares, the looser the entropy bound.
- **Conduct determines the level.** Homogeneous Bertrand (m = 0) and full collusion (m = 1/ε regardless of share) are limiting cases where the theorems hold, but where concentration does not matter. The app must therefore state which conduct the numbers assume. Conduct can rarely be read off shares alone (Bresnahan 1989).
- **Shares are endogenous.** After a merger, the parties raise prices and lose share. Theorem 6 applies at given shares. For the equilibrium effect, Nocke and Schutz (2025) show that the market-power effect of a merger in logit and CES, that is, the welfare effect without merger-specific synergies, is approximated by the naive HHI change. Simulation with this paper's model confirms it: the ratio is 0.99 for two firms at 1 % each and 0.85 for two at 10 % each. For larger mergers, the equilibrium should be simulated (Appendix B).

## 5. Markup through the chain

### 5.1 Double marginalisation

When each stage takes its margin, the margins pile up (Spengler 1950). With linear demand P = a − bQ, n\_t identical firms on stage t and Cournot on each stage (Greenhut and Ohta 1979), the quantity is

```latex
Q = \frac{a-c}{b}\;\prod_{t=1}^{T}\frac{n_t}{n_t+1}
```

*Status: Lean for two stages (`successive_cournot`); more stages follow by repetition.* Each stage scales the quantity down by n/(n+1). An integrated chain with n firms has only one such factor (`integrated_cournot`), and two stages always give strictly lower quantity than one (`double_marginalization`).

With constant demand elasticity ε, the price ratio becomes a product, and its logarithm a sum over the stages:

```latex
\frac{P}{c} = \prod_{t=1}^{T}\frac{1}{1-\mathrm{HHI}_t/\varepsilon}, \qquad \ln\frac{P}{c} \;\ge\; \sum_{t=1}^{T}\frac{\mathrm{HHI}_t}{\varepsilon}
```

*Status: Lean for two symmetric stages (`isoelastic_chain`).* The chain's markup is thus *additive over stages* in logs. This is what makes a stage-by-stage decomposition of K meaningful.

### 5.2 From customer-facing entropy to markup

Assume that the suppliers on stage t compete for each customer on stage t+1 separately, with shares equal to the customer's supplier portfolio in the structural coupling.

**Theorem 7 (the stage bound).** Under Cournot with elasticity ε\_t, the average Lerner index on stage t is

```latex
\bar L_t \;=\; \frac{\mathrm{HHI}^{\text{kunde}}_t}{\varepsilon_t} \;\ge\; \frac{e^{-h_t}}{\varepsilon_t} \;=\; \frac{e^{-H_t}\,e^{I_t}}{\varepsilon_t}
```

where customer HHI (HHI-kunde) is the customer-weighted average of HHI in each customer's supplier portfolio. *Status: Lean (`cond_concentration_bound` with `hhi_ge_exp_neg_entropy`).*

The last equality is the point. Vertical bindings do not change H\_t, but they increase I\_t, and the bound scales with e^I. A binding with I = ln 2 doubles it.

For a general markup function m\_t that is increasing and convex, the bound is m\_t(e^(−h\_t)). *Status: follows from Theorems 5 and 7; not machine-proved as a single theorem.*

**Theorem 8 (the K-markup bound).** With a common elasticity ε, the sum of the stages' Lerner indices is bounded by K alone:

```latex
\sum_{t=1}^{T}\bar L_t \;\ge\; \frac{1}{\varepsilon}\sum_{t=1}^{T} e^{-h_t} \;\ge\; \frac{T}{\varepsilon}\,e^{-K/T}
```

*Status: Lean (`chain_amgm`).* Equality requires all stages to be equally concentrated.

### 5.3 The bottleneck

The bound in Theorem 8 is loose when the stages differ. With ε = 2:

| Firms per stage | K | Σ HHI\_t/ε | K bound |
| --- | --- | --- | --- |
| (3, 4) | 2.485 | 0.292 | 0.289 |
| (2, 6) | 2.485 | 0.333 | 0.289 |
| (12, 1) | 2.485 | 0.542 | 0.289 |
| (4, 4, 4) | 4.159 | 0.375 | 0.375 |
| (2, 8, 4) | 4.159 | 0.438 | 0.375 |

The same K can hide a bottleneck. The app should therefore always show h\_t per stage, and use K as the aggregate. The stage bound in Theorem 7 is the sharp one; the chain bound in Theorem 8 is the floor beneath it.

## 6. Mergers, integration and exclusivity

The examples use the three-stage chain in Section 10: raw material (50/30/20 %), distribution (40/30/20/10 %) and retail (40/35/25 %), with ε = 2.

### 6.1 Horizontal merger

If two firms with shares a and b merge, the stage's HHI rises by 2ab (`merger_hhi`), markup rises and entropy falls (Theorem 6). If distributors 3 and 4 (20 % and 10 %) merge, HHI rises by 0.040, that is 400 points, and h₂ falls by 0.191 nats.

The two measures are of different order. The fall in entropy is of first order in the shares, the HHI increase and the welfare effect of second order. For two firms at 1 % each, ΔH is 76 times the exact welfare effect. **Horizontal mergers are therefore assessed with ΔHHI on the stage, not with ΔK.** Monetary amounts and price effects are computed with merger simulation (Appendix B).

### 6.2 Vertical integration without closure

If a raw-material actor acquires a distributor, and both continue to trade with everyone, the access matrix is unchanged. Then the structural coupling, K and all h\_t are unchanged. The index does not penalise the integration.

Markup *falls*, because the internal supply no longer carries a margin. If two whole stages with (3, 4) firms are integrated into one with 4, the price margin (P − c)/(a − c) falls from 0.40 to 0.20 in the linear model. The app should show this as a separate credit: the share of volume that flows internally, times the margin on the stage.

When only one actor integrates, the net effect is ambiguous (Salinger 1988). That is a result from the literature that the index does not override.

### 6.3 Exclusive dealing and refusal to supply

Bindings put zeros in the access matrix. The shares stay put, so stage-wise HHI sees nothing.

| Scenario | I₁ | h₁ | e^(−h₁) | Customer HHI, stage 1 | K | e^K |
| --- | --- | --- | --- | --- | --- | --- |
| Open access | 0 | 1.030 | 0.357 | 0.380 | 3.390 | 29.7 |
| A: distributor 1 buys only from raw-material actor 1 | 0.423 | 0.607 | 0.545 | 0.633 | 2.967 | 19.4 |
| B: raw-material actor 1 refuses to supply distributors 3 and 4 | 0.274 | 0.755 | 0.470 | 0.543 | 3.116 | 22.5 |

In A, the chain loses a third of its effective paths, and customer-facing concentration on the raw-material stage goes from 0.38 to 0.63. In B, distributors 3 and 4 face only two suppliers (HHI 0.52 against 0.38 before): their input cost is pushed up. That is "raising rivals' costs" (Ordover, Saloner and Salop 1990) expressed in the index. Foreclosure theory is surveyed in Hart and Tirole (1990) and Rey and Tirole (2007).

### 6.4 Vertical acquisition with closure

Here the two effects pull in opposite directions, and the app must show both. Take scenario A as an acquisition in which raw-material actor 1 acquires distributor 1 and the distributor thereafter buys only internally.

| Effect | Before | After |
| --- | --- | --- |
| Average margin on the raw-material stage (Lerner, Cournot) | 0.190 | 0.117 |
| Rivals' customer-facing HHI (distributors 2–4) | 0.380 | 0.389 |
| Volume on links that are closed | 20 % | 0 |

The margin on the stage *falls*, because 40 % of the volume now flows internally without margin, and the rivals barely face higher concentration. At the same time, raw-material actors 2 and 3 lose access to 40 % of the market. The access loss is (1/α)·ln(1 − 0.20) at fixed prices (Section 7).

The index thus does not decide the case on its own. It shows the two sides of the scale with numbers from the same data. The trade-off itself belongs in case tools such as vGUPPI (Moresi and Salop 2013) and bargaining-based simulation (Sheu and Taragin 2021).

### 6.5 Upstream consolidation: countervailing power and the threat of closure

An example: a hundred bakeries at 1 % each supply four grocery chains (43.5/29.2/23.9/3.3 %). Fifty of the bakeries merge into one with 50 %.

|  | Before | After |
| --- | --- | --- |
| HHI, bakery stage | 0.010 | 0.255 |
| Effective bakeries, e^H | 100 | 14 |
| K for the chain | 5.78 | 3.83 |
| Effective paths, e^K | 324 | 46 |
| Seller HHI faced by the chains | 0.010 | 0.255 |
| Buyer HHI faced by the bakeries | 0.333 | 0.333 |
| Sum of Lerner, Cournot per stage, ε = 2 | 0.172 | 0.294 |

**What K adds.** Under open access, ΔK equals the fall in entropy on the stage, here 1.96 nats. K thus says nothing new about the merger itself. What K and h\_t capture better than ΔHHI is *gradual* consolidation: if one actor buys 49 bakeries one after another, each purchase raises HHI by between 2 and 98 points. No single step crosses a threshold of 100, but the total is 2,450. The app should therefore show level and development over time, not just the latest change.

**Countervailing power.** Every link has two sides (Section 7.3). Before the merger, power lies with the chains: 0.333 against 0.010. Afterwards, the link is close to balanced. The app shows both numbers, so that one can see whether a merger creates new power or evens out an imbalance (Galbraith 1952).

Whether the evening out benefits consumers is not decided by the index. With linear prices and Cournot on each stage, as in Section 5, one more margin is added and the retail price rises. In bargaining models the answer depends on the form of contract. With bargained linear input prices, the structure on both sides affects input prices and hence the retail price (Horn and Wolinsky 1988), and greater concentration among the chains lowers the retail price only when the chains are very close substitutes (Dobson and Waterson 1997). With efficient contracts, for example two-part tariffs, the merger shifts surplus from the chains to the bakeries without the retail price changing. *Status: the first two results are from the literature. The last is a standard property of efficient contracts in simple models, not a result in the two papers.*

**The threat of closure.** Concentration also increases the ability to shut others out. Two simple measures follow from the model:

- **Largest possible access loss.** An actor with share s can at most close links with mass s. The access loss is then at most (1/α)·ln(1/(1 − s)), by Theorem 10. For a bakery with 1 %, it is 0.010/α. For the merged one, it is 0.693/α.
- **Indispensability.** Supplier i and customer j are mutually locked in when s\_i + c\_j > 1: the other suppliers then cannot cover the customer's volume, and the other customers cannot absorb the supplier's. The merged bakery and the largest chain have 0.50 + 0.435 = 0.935, just below the threshold.

*Status: the first measure follows from Theorem 10; indispensability is a pure volume condition at given shares. Both are proposals for what the app can show, not calibrated thresholds.* A threat is not an action. The measures say where a closure would do the most damage, and thus where the access matrix should be monitored.

**Both directions.** The threat runs just as well upwards. A chain can demand that suppliers deliver only to it. Take the starting point again, with a hundred small bakeries, and let the largest chain (43.5 %) bind the bakeries it needs to exclusive supply.

|  | Open access | Largest chain demands exclusivity |
| --- | --- | --- |
| K for the chain | 5.78 | 5.10 |
| Effective paths, e^K | 324 | 163 |
| Mutual information I | 0 | 0.685 |
| Buyer HHI faced by the bakeries, average | 0.333 | 0.690 |
| Buyer HHI for the bound bakeries | 0.333 | 1.000 |
| Seller HHI faced by the other chains | 0.010 | 0.018 |

No share has changed, and half of the paths are gone. The harm is not where a seller-power analysis looks: the other chains still have 56 bakeries to choose from. It lies on the *buyer side*. The bound bakeries have one customer, and the buyer power the bakeries face has doubled.

The dependence is asymmetric from the outset. For a bakery with 1 %, the largest chain is 43.5 % of the market. For the chain, the bakery is 1 % of supply. It is this asymmetry that makes the demand credible. Many small suppliers may also accept exclusivity individually even though they lose from it collectively. *Status: analogy to the literature. Rasmusen, Ramseyer and Wiley (1991) and Segal and Whinston (2000) show the mechanism for many small buyers that bind themselves to one seller; here the roles are reversed. The asymmetry as a source of credibility is not a result in the two papers.*

The app should therefore show the dependence on each link in both directions, s\_i and c\_j, together with seller and buyer HHI. The merger of bakeries further up changes exactly this ratio, from 1 : 43.5 to 50 : 43.5.

### 6.6 Closure potential: the threat expressed in K

The threat can be measured in the same unit as the index. The question is how much a single actor *can* lower K by closing its own links.

**Theorem 16 (closure potential).** Let an actor have share s on its stage. Whichever of its own links towards one adjacent stage it closes, K falls by at most the binary entropy of the share:

```latex
\Delta K \;\le\; \Lambda(s) \;=\; -s\ln s - (1-s)\ln(1-s)
```

with equality exactly when counterparties with combined share s are bound entirely to the actor, so that the chain splits into the actor's silo and the rest.

*Proof.* If only links in the actor's own row are closed, all other actors on the stage have the same distribution over counterparties in the structural coupling. The counterparty then depends on the stage only through the question "is it this actor or not", a variable with entropy Λ(s). The mutual information cannot exceed that. *Status: Lean. closure\_potential covers couplings where the other actors have a common distribution over counterparties, and closure\_potential\_maxent covers any coupling with maximum entropy (Appendix A). Checked numerically on 1,560 random cases.*

| Actor | Share | Closure potential Λ | Largest share of paths that can be removed, one adjacent stage |
| --- | --- | --- | --- |
| One small bakery | 1 % | 0.056 | 5 % |
| Bunnpris | 3.3 % | 0.145 | 13 % |
| Rema | 23.9 % | 0.550 | 42 % |
| Coop | 29.2 % | 0.604 | 45 % |
| NorgesGruppen | 43.5 % | 0.685 | 50 % |
| Merged bakery | 50 % | 0.693 | 50 % |

Three properties make the measure useful:

- **It is symmetric.** The same formula applies to buyer and seller. The exclusivity demand from the largest chain in 6.5 uses the full potential: I = 0.685.
- **It is largest at 50 %.** Towards one adjacent stage, an actor can never more than halve the number of effective paths on its own. An actor in the middle of the chain can close in both directions and then has up to twice the potential.
- **It gives a utilisation rate.** The ratio between the actor's actual contribution to I and the potential Λ(s) says how much of the threat has been realised. It can be tracked over time.

The merger of bakeries moves the potential on the supplier side from 0.056 to 0.693, that is, to the same level as the chains'. That is the countervailing power from 6.5 expressed in K.

## 7. The access channel

Markup is one channel. The other is the value of *having* the paths: more real alternatives give better matches and lower expected cost, even with unchanged margins.

### 7.1 Logit over paths

Let the net utility of path ω be δ\_ω plus a Gumbel shock with scale 1/α. Consumer surplus is the log-sum.

**Theorem 9 (exact decomposition).**

```latex
CS = \frac{1}{\alpha}\ln\sum_{\omega} e^{\alpha\delta_\omega} \;=\; \mathbb{E}_p[\delta] + \frac{K}{\alpha}
```

*Status: Lean (`logsum_decomposition`). The log-sum formula for consumer surplus is Small and Rosen (1981).* Entropy is here a component of welfare, not an indicator of it. The same structure holds in CES with α replaced by σ − 1.

**Theorem 10 (closure).** If paths carrying probability mass q are closed, the change at fixed prices is

```latex
\Delta CS = \frac{1}{\alpha}\ln(1-q)
```

*Status: Lean (`closure_formula`, `closure_CS`).* Here q is measured against total demand, including the outside option.

When prices adjust, the answer depends on what is closed. If whole actors are shut out, the loss is at least as large (Theorem 17). If only part of an actor's product range is closed, it can be smaller (Theorem 18).

**Theorem 17 (closure with price response).** Assume Bertrand competition with logit demand, an outside option and constant marginal costs. Each actor can own several products (paths). If the entire product range of one or more actors is removed, and they had choice mass q before the change, the change in consumer surplus in the new equilibrium is

```latex
\Delta CS \;\le\; \frac{1}{\alpha}\ln(1-q)
```

with strict inequality when at least one actor remains. The same holds for CES-Bertrand, with α replaced by σ − 1 and ΔCS by the change in ln utility.

*Status: proved in the text (Section 7.5). That the first-order conditions give the best response is from the literature (Caplin and Nalebuff 1991; Nocke and Schutz 2018). Checked numerically on 400 random cases, both logit and CES (`fusjonssimulering.py`, part 3). Not machine-proved.*

**Theorem 18 (partial closure).** In the same model: if a fraction τ of actor f's product range is removed (measured in type, T\_f → (1 − τ)·T\_f, see Section 7.5), consumer surplus falls strictly for every τ > 0. At τ = 0,

```latex
\alpha\,\frac{dCS}{d\tau} \;=\; -\,S_f\,\frac{1-D_f}{1-\Phi}, \qquad D_g=\frac{S_g}{S_g+(1-S_g)^2}, \qquad \Phi=\sum_g S_g D_g
```

where S\_g are the shares of total demand. At fixed prices the rate is −S\_f. The factor (1 − D\_f)/(1 − Φ) is above 1 for small actors, where the rivals' price increase dominates, and can be well below 1 for large ones, where the actor's own remaining products are priced down. With S₀ = 0.10 and four actors with shares of total of 5, 30, 25 and 30 %, the rate for the smallest is −0.068 against −0.050 at fixed prices. With 60, 10, 10 and 10 %, the rate for the largest is −0.256 against −0.600.

*Status: proved in the text (Section 7.5); the marginal formula is checked numerically (`fusjonssimulering.py`, part 3).* With partial closure there is therefore no one-sided bound. The app then computes the loss exactly with the merger simulation in Appendix B (remove τ of the type, solve the equilibrium again), and labels the number as a model estimate.

**Theorem 11 (structural monotonicity).** Closing links can never increase K, because the maximum is taken over a smaller set. And from open access, the fall in K is at least −ln(1 − q). *Status: first part proved in the text; the inequality is Lean (`kl_ge_neg_log_mass`).*

**Consequence for monetary amounts.** Closure losses are computed with ln(1 − q), never with ΔK/α. In the scenario with full refusal to supply from earlier drafts, ΔK = 0.693 while the fixed-price loss is 0.288. ΔK is an upper measure of rerouting, not a welfare estimate. Theorem 17 makes (1/α)·ln(1 − q) a bound when whole actors are shut out. It does not make ΔK/α a bound.

### 7.2 Two interpretations of the shock

- **Taste.** The consumer values variety. This fits the retail stage and differentiated goods.
- **Procurement match.** Each link has a random cost or quality draw, and the buyer picks the best. The log-sum is then the expected delivered cost, and K/α is the cost gain from route diversity. This fits intermediate stages with homogeneous goods, and is the model in Eaton and Kortum (2002) and Antràs and de Gortari (2020).

For homogeneous intermediate goods without variation in draws, the access value is small, and the markup channel in Section 5 carries the assessment.

### 7.3 Buyer power

The chain rule can just as well be read downwards. With g\_t as the entropy of customer choice as the suppliers on stage t face it, K is the sum of the first stage's entropy and all g\_t. Under Cournot oligopsony, the price markdown is buyer HHI divided by the supply elasticity, and Theorems 5–8 apply mirrored. The same K thus gives both seller power (upwards) and buyer power (downwards). Fishers' choice between landing stations is an example of the latter.

### 7.4 Three levels and identification

| Level | Data | Measures |
| --- | --- | --- |
| Structural | shares and open/closed | what is possible |
| Friction | shares and estimated A between 0 and 1 | what the impediments permit |
| Realised | actual volume flows | what happens |

With the same shares, structural K is always the largest, because it is the maximum over all permitted couplings. The other two have no fixed ordering between them.

**The friction coupling.** If A is an access matrix with values in \[0, 1\], the coupling at the friction level is the one that minimises

```latex
\mathrm{KL}(P\,\|\,A) = \sum_{ij} P_{ij}\ln\frac{P_{ij}}{A_{ij}}
```

among couplings with the shares as row and column sums and zero where A is zero. If A is binary, it is the structural coupling. With A\_ij = e^(−α·c\_ij), this is an entropy-regularised transport problem (Galichon 2016).

**Theorem 19 (friction coupling).** (a) If a permitted coupling has the form P\_ij = u\_i · A\_ij · v\_j with positive u and v, it minimises KL(· ‖ A) among all permitted couplings, and no other coupling does. (b) Let the net utility of a path be additive over stages, with link cost c\_ij in NOK, and let the choice of path be logit with price sensitivity α. Then the coupling between two adjacent stages has the form in (a) with A\_ij = e^(−α·c\_ij).

*Proof.* (a) Let Q be permitted. Because ln P\_ij = ln u\_i + ln A\_ij + ln v\_j, and Q and P have the same row and column sums, Σ (Q\_ij − P\_ij)·ln P\_ij = Σ (Q\_ij − P\_ij)·ln A\_ij. Hence KL(Q ‖ A) − KL(P ‖ A) = Σ Q\_ij ln(Q\_ij/P\_ij), which is non-negative and zero only when Q = P (Gibbs' inequality). (b) The probability of path ω is proportional to e^(α·δ\_ω), and δ\_ω is a sum of stage terms and link terms. Summing out all other stages leaves a factor that depends only on i, the factor e^(−α·c\_ij), and a factor that depends only on j. ∎ *Status: proved in the text. A2 is the binary special case, and it is Lean (`product_form_max_entropy`).*

Theorem 19 makes the friction level as verifiable as the structural one: the app runs Sinkhorn with A instead of B, and accepts the answer only when it has product form and correct sums. Part (b) gives the interpretation: −ln A\_ij/α is the wedge cost on the link in NOK per unit, relative to the anchors below.

**Inputs for estimation.**

- Observed flows F\_ij ≥ 0 from actor i on stage t to actor j on stage t + 1, for one period and in the same measurement basis as the shares.
- The access matrix B (open/closed), with dead links removed (Appendix A.2).
- A set of *anchor links* assumed to be frictionless, A\_ij = 1: for example intra-group links, undisputed links, or links where prices are known to be equal.

**Theorem 20 (identification).** Let P = F/ΣF, and assume that P has the form u\_i · A\_ij · v\_j on the links with positive flow. Then:

(a) The cross-ratios are determined by the flows alone, without anchors:

```latex
\frac{A_{ij}\,A_{kl}}{A_{il}\,A_{kj}} \;=\; \frac{P_{ij}\,P_{kl}}{P_{il}\,P_{kj}}
```

(b) A is determined by P up to A\_ij → ρ\_i · A\_ij · κ\_j with positive ρ and κ.

(c) Let the *anchor graph* be the bipartite graph with the actors on the two stages as nodes and the anchor links with positive flow as edges. If A = 1 is set on the anchors, A is uniquely determined on all links with positive flow if the anchor graph is connected and reaches all active actors on both stages. If it is not connected, A on links between two components is determined only up to one factor per component.

*Proof.* (a) is Theorem A3. (b): two factorisations u · A · v = u′ · A′ · v′ give A′\_ij = (u\_i/u′\_i) · A\_ij · (v\_j/v′\_j). (c): write a = ln u and b = ln v. Each anchor gives the equation a\_i + b\_j = ln P\_ij. Along a path in the anchor graph, one value determines the next, so in a connected graph a and b are determined up to (a + k, b − k). That constant drops out in A\_ij = P\_ij · e^(−a\_i − b\_j). If the graph has two components, k can be chosen separately in each, and then A changes on the links between them. ∎ *Status: (a) Lean (`cross_ratio_invariant`); (b) and (c) proved in the text.*

A spanning tree in the anchor graph has n + m − 1 links, where n and m are the numbers of active actors on the two stages. With exactly a tree, the normalisation is exact, and A = 1 on the anchors by construction. With more anchors, the graph has cycles, and the assumption A = 1 can be tested: the cross-ratio around each cycle should be 1.

**Procedure for the app.**

1. Set P = F/ΣF. Remove actors without flow. Check that there is no flow on links that are closed in B; if there is, the data or B is wrong, and the app stops.
2. Build the anchor graph from the anchors with P\_ij > 0, and find the components (breadth-first search or union-find). An anchor with zero flow contradicts the model and is reported. If the graph is not connected, or does not reach all active actors, the app shows only the cross-ratios in (a).
3. Choose a spanning tree in the anchor graph. Set a = 0 for the first seller, and traverse the tree: b\_j = ln P\_ij − a\_i and a\_k = ln P\_kj − b\_j.
4. For anchors outside the tree: compute e\_ij = ln P\_ij − a\_i − b\_j, which should be 0. Show the largest |e\_ij| as a test of the anchor assumption.
5. Set A\_ij = P\_ij · e^(−a\_i − b\_j) on links with positive flow. Open links without flow get A\_ij = 0 and a separate flag ("not used in the period"), because zero flow in a short period does not prove full friction.
6. If A\_ij > 1 on a link, it is used more than the anchors imply. Show this as a warning that the anchors may not be the least impeded links. Do not clip the value.
7. Check: Sinkhorn with Â and the row sums and column sums of P should return P (Theorem 19 a).

**Example.** Three sellers and three buyers, with flows (30, 10, 10), (5, 15, 10) and (5, 5, 10) and anchors (1,1), (1,2), (2,2), (2,3) and (3,3), which form a spanning tree. Then

| Â | Buyer 1 | Buyer 2 | Buyer 3 |
| --- | --- | --- | --- |
| Seller 1 | 1 | 1 | 1.500 |
| Seller 2 | 0.111 | 1 | 1 |
| Seller 3 | 0.111 | 0.333 | 1 |

The cross-ratio for sellers 1 and 3 against buyers 1 and 3 is 6.000 in both P and Â. The link (1,3) has Â > 1 and triggers a warning in step 6.

**Realised K.** The realised level is computed directly from the flows. For each pair of adjacent stages, h\_t = H(i\_t | i\_(t+1)) is computed from P^(t), and h\_T is the entropy of the last stage's shares. Then K\_real = Σ h\_t. In the example, h₁ = 0.927 and I₁ = 0.102 nats, against h₁ = 1.030 when all links are frictionless.

If only the flows between adjacent stages are known, K\_real is the entropy of the Markov chain they define. The actual path distribution can have more binding across several stages. The actual entropy is then at most K\_real, because H(i\_1, …, i\_T) = H(i\_T) + Σ H(i\_t | i\_(t+1), …, i\_T) ≤ H(i\_T) + Σ H(i\_t | i\_(t+1)). *Status: proved in the text (conditioning reduces entropy).* If the shares on stage t + 1 from P^(t) and P^(t+1) do not agree, each h\_t is computed from its own matrix, and the discrepancy is shown.

**What the friction level adds.** If Â is estimated from the same flows, K\_frikt = K\_real by construction, because P itself has product form (Theorem 19 a). The level therefore has content in two ways:

- *Counterfactual.* Keep Â and change something else: the shares after a merger, a closure, or Â with the friction removed on selected links (A\_ij = 1). The difference in K shows how much the impediments bind.
- *Restricted form.* If A is given fewer free parameters, for example one common value on links from a group, the gap between K\_frikt and K\_real becomes a measure of how well the form fits. Estimation of such forms is not specified here.

**Three caveats.** The model is saturated, so A captures everything pair-specific, including geography and habit. Reading −ln A\_ij/α as a discriminatory price mark-up requires everything else to be equal between the link and the anchors. And the number depends on the anchors: other anchors give a different A, but the same cross-ratios.

### 7.5 Proof of Theorems 17 and 18

*Model.* Actor f owns the products J\_f. Product j has quality v\_j, price p\_j and constant marginal cost c\_j, and δ\_j = v\_j − p\_j. The outside option has δ = 0. With the aggregate 𝒜 = 1 + Σ\_j e^(α·δ\_j), the product share is e^(α·δ\_j)/𝒜, the outside share S₀ = 1/𝒜, and CS = (1/α)·ln 𝒜 (Theorem 9).

*Step 1: common markup.* Actor f maximises Σ\_(j∈J\_f) (p\_j − c\_j)·S\_j. The first-order condition for p\_j is 1 − α(p\_j − c\_j) + α·Σ\_(k∈J\_f) (p\_k − c\_k)·S\_k = 0. The right-hand side does not depend on j, so all the products have the same markup μ\_f, and it satisfies

```latex
\mu_f = \frac{1}{\alpha\,(1-S_f)}, \qquad S_f = \sum_{j\in J_f} S_j
```

*Step 2: aggregative form.* Define the actor's *type* T\_f = Σ\_(j∈J\_f) e^(α(v\_j − c\_j)) and m\_f = α·μ\_f. The actor's combined attractiveness is x\_f = T\_f·e^(−m\_f), and S\_f = x\_f/𝒜. For given 𝒜, the first-order condition says

```latex
T_f\,e^{-m} = \mathcal{A}\left(1-\frac{1}{m}\right), \qquad m > 1
```

The left-hand side falls strictly from T\_f/e towards 0, and the right-hand side rises strictly from 0 towards 𝒜. This gives one solution m\_f(𝒜). If 𝒜 increases, the right-hand side rises, and m\_f falls. Hence x\_f(𝒜) = T\_f·e^(−m\_f(𝒜)) is strictly increasing and s\_f(𝒜) = 1 − 1/m\_f(𝒜) is strictly decreasing in 𝒜.

*Step 3: unique equilibrium.* An equilibrium is an 𝒜 with 𝒜 = 1 + Σ\_f x\_f(𝒜), that is

```latex
G(\mathcal{A}) \;=\; \sum_f s_f(\mathcal{A}) + \frac{1}{\mathcal{A}} \;=\; 1
```

G is strictly decreasing, G(1) > 1, and G → 0 as 𝒜 → ∞, because s\_f(𝒜) ≤ T\_f/(e·𝒜). There is thus exactly one equilibrium.

*Step 4: Theorem 17.* Let R be the actors that are removed, with q = Σ\_(f∈R) x\_f(𝒜₀)/𝒜₀ in the old equilibrium 𝒜₀. Set 𝒜\* = (1 − q)·𝒜₀ = 1 + Σ\_(f∉R) x\_f(𝒜₀) ≥ 1. For the remaining actors, G\_ny(𝒜) = Σ\_(f∉R) s\_f(𝒜) + 1/𝒜, and because x\_f is increasing and 𝒜\* ≤ 𝒜₀:

```latex
G_{\text{ny}}(\mathcal{A}^*) = \frac{1+\sum_{f\notin R} x_f(\mathcal{A}^*)}{\mathcal{A}^*} \;\le\; \frac{1+\sum_{f\notin R} x_f(\mathcal{A}_0)}{\mathcal{A}^*} = 1
```

with strict inequality when at least one actor remains and q > 0. G\_ny is strictly decreasing and equal to 1 in the new equilibrium, so 𝒜\_ny ≤ 𝒜\*. Hence α·ΔCS = ln(𝒜\_ny/𝒜₀) ≤ ln(1 − q). ∎

*CES.* With demand q\_j = a\_j·p\_j^(−σ)·Y/H, H = 1 + Σ\_j a\_j·p\_j^(1−σ) and fixed expenditure Y, the same calculation gives a common Lerner index L\_f = 1/(σ − (σ − 1)·S\_f) for the actor's products. With T\_f = Σ a\_j·c\_j^(1−σ), h\_f = T\_f·(1 − L\_f)^(σ−1) and S\_f = h\_f/H. For given H, S\_f solves the equation T\_f·((σ − 1)(1 − S)/(σ − (σ − 1)S))^(σ−1) = H·S, where the left-hand side falls and the right-hand side rises in S. Then S\_f(H) is decreasing and h\_f(H) = H·S\_f(H) is increasing in H, and Steps 3 and 4 apply unchanged with 𝒜 replaced by H. Utility is ln Y + ln H/(σ − 1) plus a constant, so (σ − 1)·Δ ln V = ln(H\_ny/H₀) ≤ ln(1 − q). ∎

*Step 5: Theorem 18.* If T\_f is lowered at given 𝒜, the left-hand side in Step 2 falls, and m\_f and s\_f fall. G then falls at every point, and the unique solution 𝒜 falls strictly. CS falls with it. For the marginal formula: implicit differentiation of the equation in Step 2 gives ∂x\_f/∂𝒜 = S\_f·D\_f and ∂x\_f/∂T\_f = (x\_f/T\_f)(1 − D\_f), where D\_f = x\_f/(x\_f + 𝒜/m\_f²). With m\_f = 1/(1 − S\_f) and x\_f = S\_f·𝒜, D\_f = S\_f/(S\_f + (1 − S\_f)²). The fixed point 𝒜 = 1 + Σ x\_g(𝒜) with T\_f(τ) = (1 − τ)·T\_f gives d𝒜/dτ = −x\_f(1 − D\_f)/(1 − Φ), where Φ = Σ S\_g·D\_g < 1 because D\_g < 1 and Σ S\_g < 1. Since α·CS = ln 𝒜, α·dCS/dτ = −S\_f(1 − D\_f)/(1 − Φ). ∎

*Note on the proof.* The August draft showed uniqueness by claiming that F(𝒜) = 1 + Σ x\_f(𝒜) has F′ < 1 for all 𝒜. That follows only in equilibrium: the inequality F′ < Σ x\_f/𝒜 gives F′ < 1 only where Σ x\_f < 𝒜, and for small 𝒜, Σ x\_f/𝒜 is close to the number of actors. Step 3 above avoids the problem by writing the equilibrium in shares, where G is decreasing everywhere. The draft also stated the result as monetary amounts computed at fixed prices being lower bounds. That holds only for (1/α)·ln(1 − q) when whole actors are removed, not for ΔK/α and not for partial closure (Theorem 18). The CES variant is new.

## 8. Thresholds: from HHI levels to K levels

HHI is stated here on the 0–10,000 scale. A level threshold on HHI corresponds to 10,000/HHI effective firms and the entropy threshold ln(10,000/HHI). The thresholds are applied to h\_t, that is, to the stage as its customers face it.

The regimes are of two types. The US uses *presumptions*: above the threshold, the merger is presumed to be harmful. The EU uses *safe harbours*: below the threshold, problems are unlikely, but above it no presumption follows. The new EU guidelines call them market structures that are "indicative" of the merger not producing anticompetitive effects (European Commission 2026, para. 133).

| Regime | Type | Thresholds (post-merger HHI, increase) | Status |
| --- | --- | --- | --- |
| US 2010 | Presumption | Above 2,500 with increase above 200. Moderately concentrated 1,500–2,500 | Replaced 2023 |
| US 2023 | Presumption | Above 1,800 with increase above 100; or increase above 100 and an actor above 30 % | In force, confirmed February 2025 |
| EU 2004 | Safe harbour | Below 1,000; 1,000–2,000 with increase below 250; above 2,000 with increase below 150. Combined share below 25 % | Applies to cases notified before 1 January 2027 |
| EU 2026, horizontal (para. 133) | Safe harbour | Below 1,000; 1,000–2,000 with increase below 250. Combined share below 25 %, or below 50 % with increase below 150 | Adopted 7 December 2026, C(2026) 8802 final. Applies to cases notified from 1 January 2027 |
| EU 2026, non-horizontal (para. 223) | Safe harbour for foreclosure | Each party and the parties combined below 30 % and post-merger HHI below 2,000 in each relevant market | As above |
| Norway | None of its own | Konkurransetilsynet (the Norwegian Competition Authority) states that the EU guidelines "can provide useful guidance" | – |

Sources and dates: `04_terskler.md` in the handover folder. The level thresholds translate to entropy with ln(10,000/HHI):

| HHI | Effective firms | Threshold for h\_t (nats) |
| --- | --- | --- |
| 1,000 | 10.0 | 2.303 |
| 1,500 | 6.7 | 1.897 |
| 1,800 | 5.6 | 1.715 |
| 2,000 | 5.0 | 1.609 |
| 2,500 | 4.0 | 1.386 |

The increase thresholds have no entropy equivalent. Mergers are therefore assessed with ΔHHI directly (Sections 6.1 and 8.2).

The EU guidelines of 7 December 2026 replace the guidelines of 2004 (horizontal) and 2008 (non-horizontal). The horizontal thresholds are the same as in the April draft: the category "above 2,000 with increase below 150" is gone, and "below 50 % with increase below 150" is new. The guidelines describe markets with HHI below 1,000 as unconcentrated and above 2,000 as highly concentrated (para. 69). Three caveats accompany the thresholds: a merger can still be investigated when a party is new in the market, is an important competitive force or is an important innovator; if a party already has significant market power, even a small increase can raise concerns (para. 132); and with high shares or HHI above 2,000, the Commission requires strong rebuttal evidence (para. 131). The app uses the EU thresholds as default, labelled "EU practice referred to by Konkurransetilsynet (the Norwegian Competition Authority)". The thresholds are parameters.

### 8.1 What an entropy threshold guarantees

**Theorem 12 (safe flagging).** If h\_t is below ln(1/h\*), customer-facing HHI on the stage is above h\*. *Status: follows from Theorems 3 and 7, both Lean.*

The converse does not hold. A stage can have HHI above the threshold and entropy that looks healthy, typically a dominant actor with a large fringe. The entropy thresholds are thus *milder* than the HHI thresholds in level, not stricter as earlier drafts claimed. The app therefore shows both: h\_t for the chain context, customer-facing HHI for the level assessment.

**Theorem 13 (chain threshold).** If K is below T·ln(1/h\*), at least one stage has h\_t below ln(1/h\*). *Status: proved in the text (the average cannot lie below all the stages).* For three stages and h\* = 0.18, the threshold is K = 5.15. A K above the threshold does not clear the chain, because of the bottleneck in Section 5.3.

### 8.2 Change rules

- **Horizontal mergers:** use ΔHHI on the stage directly, with the regime's own thresholds (for example an increase above 100 to a level above 1,800 in US 2023, or outside the EU safe harbours). Look at the same time at the level of h\_t and the development of K, which captures gradual consolidation where each individual acquisition is small (Section 6.5).
- **Vertical bindings:** use the change in customer-facing HHI on the same point scale. Expressed in entropy, 100 points corresponds to an increase in I\_t of about 0.054 nats at level 1,800 and 0.039 at level 2,500.
- **Vertical flag:** I\_t above ln 2 means that the bindings have halved the customers' effective number of suppliers.

The change rules for vertical bindings are a proposal. They are not calibrated against cases.

### 8.3 The index as a test: type I and type II errors

Let the null hypothesis be that a transaction does not change the competitive picture. A type I error is to intervene wrongly. A type II error is to let a harmful transaction pass.

| Use | Type I risk | Type II risk | What a flag means |
| --- | --- | --- | --- |
| Level on a stage (h\_t against threshold) | low | real | concentration is above the threshold, also measured with HHI |
| Horizontal merger (ΔHHI) | as in current practice | as in current practice | the same test the authorities use |
| Vertical closure (fall in h\_t) | depends on the gain | low for access loss | access and customer-facing concentration are weakened; the net effect is open |
| Vertical integration without closure | none | real | the index does not flag |

**Level.** The entropy bound is a floor for markup, so a flag is rarely a false alarm. Power is lower: a dominant actor with a large fringe can pass on entropy and still have high markup. Customer-facing HHI is therefore shown alongside.

**Vertical closure.** Here the index measures only the cost side. The gain from internal supply flowing without margin is not included, so a flag is a reliable warning that the case should be investigated, not a conclusion of harm. In Section 6.4 the index flags while the margin on the stage falls overall.

**Without closure.** Integration that keeps all links open never flags. Harm that arises without formal closure, for example through distorted terms, is caught only at the friction level in Section 7.4.

## 9. Incomplete data: intervals

The app will rarely have all shares and couplings. It then gives an interval. Let the observed shares sum to the coverage c, let r = 1 − c be the remainder, and let m be the smallest observed share when it is the largest actors that are observed.

### 9.1 Shares on a single stage

**Theorem 14 (HHI interval).**

```latex
\sum_{\text{obs}} s_i^2 \;\le\; \mathrm{HHI}_t \;\le\; \sum_{\text{obs}} s_i^2 + \min(m,r)\cdot r
```

*Status: Lean (`residual_sq_ge`, `residual_sq_le`).* The lower bound is an atomistic remainder. The upper is a remainder in which no one is larger than m. If one does not know that the largest are observed, m = r is set, and the width is r².

**Theorem 15 (entropy interval).** With H\_obs = −Σ s\_i ln s\_i over the observed actors and N as a cap on the number of unobserved firms:

```latex
H_{\text{obs}} + r\ln\frac{1}{\min(m,r)} \;\le\; H_t \;\le\; H_{\text{obs}} + r\ln\frac{N}{r}
```

*Status: lower bound Lean (`residual_entropy_ge`); the upper is standard (the uniform distribution maximises entropy).* Without a cap N, entropy is unbounded above. The HHI interval is therefore the robust one, and N can be taken from business registers.

**Point estimate.** If the remainder is assumed to have the same distribution as the observed actors, HHI equals Σs² + r²·Σ(s\_i/c)².

**Example, groceries 2024** (NorgesGruppen 43.5 %, Coop 29.2 %, Rema 23.9 %, Bunnpris 3.3 %; true HHI 0.333):

| Observed | Coverage | HHI interval | Width |
| --- | --- | --- | --- |
| The two largest | 72.8 % | 0.275 – 0.349 | 0.074 |
| The three largest | 96.7 % | 0.332 – 0.333 | 0.001 |

### 9.2 Unknown couplings

When the shares are known, but not who trades with whom, the mutual information lies between zero (open access) and the smaller of the two stage entropies (full binding). Then

```latex
\max(0,\,H_t - H_{t+1}) \;\le\; h_t \;\le\; H_t , \qquad \max_t H_t \;\le\; K \;\le\; \sum_t H_t
```

*Status: standard entropy inequalities; not machine-proved.* Each known exclusive agreement or ownership binding is entered into the access matrix and narrows the interval.

### 9.3 Sensitivity

The app shows the interval as a function of coverage. The markup bounds in Sections 4 and 5 inherit the interval: the lower HHI bound gives the conservative markup bound. If the coverage itself is uncertain, the interval is computed for a range of c.

## 10. Worked example

The chain has three stages: raw material (50/30/20 %), distribution (40/30/20/10 %) and retail (40/35/25 %). The elasticity is 2 on all stages. The sum of Lerner indices is computed under Cournot per customer.

| Scenario | h₁ | h₂ | h₃ | K | e^K | Σ Lerner, exact | Entropy bound (Theorem 7) | K bound (Theorem 8) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open access | 1.030 | 1.280 | 1.081 | 3.390 | 29.7 | 0.512 | 0.487 | 0.485 |
| A: exclusive purchasing | 0.607 | 1.280 | 1.081 | 2.967 | 19.4 | 0.639 | 0.581 | 0.558 |
| B: refusal to supply | 0.755 | 1.280 | 1.081 | 3.116 | 22.5 | 0.594 | 0.544 | 0.531 |
| D: merger, distributors 3 and 4 | 1.030 | 1.089 | 1.081 | 3.199 | 24.5 | 0.533 | 0.517 | 0.516 |

Three things are worth reading out:

- **The ordering holds.** In all scenarios the exact sum is larger than the entropy bound, which is larger than the K bound.
- **The bindings in A and B change no share.** Stage-wise HHI is 0.380, 0.300 and 0.345 in all of the first three rows. The entire effect comes through I₁.
- **A treats distributor 1 as a customer of a single seller.** If the binding is an acquisition, that volume flows internally without margin, and the picture reverses (Section 6.4).

The script `grunnlagsartikkel_eksempler.py` computes the examples in Sections 3–10. The merger simulation in Sections 4.3 and 6.1 is in `gjennomgang_etterproving.py`, and the examples in Appendix B and the checks of Theorems 17 and 18 in `fusjonssimulering.py`.

## 11. Lean verification

The mathematics is formalised in Lean 4.36.0 with Mathlib, in five files: `Kindex_Basic.lean`, `Kindex_Chain.lean`, `Kindex_Potential.lean`, `Kindex_Sinkhorn.lean` and `Kindex_Scaling.lean`. They contain 45 theorems and lemmas, compile without `sorry`, and rest only on Lean's three standard axioms. The closure potential (Theorem 16) is `closure_potential`, and the theorems in Appendix A are in the last two files.

| Theorem in the paper | Lean name | Scope |
| --- | --- | --- |
| 1 Mutual information ≥ 0 | `mutual_info_nonneg` | two stages, with zeros |
| 2 The chain rule, K = Σ h\_t | `chain_rule` | two stages, with zeros |
| 3 HHI ≥ e^(−H) | `hhi_ge_exp_neg_entropy` | positive shares |
| 4 Open access | `entropy_prod`, `path_hhi_mul` | two stages |
| 5 The markup bound | `markup_ge_of_convex`, `markup_ge_entropy_bound` | general m |
| 6 Merger | `merger_raises_markup`, `merger_lowers_entropy`, `merger_hhi` | general m |
| Cournot | `cournot_lerner`, `cournot_hhi` | from the first-order condition |
| Double marginalisation | `successive_cournot`, `integrated_cournot`, `double_marginalization`, `isoelastic_chain` | two symmetric stages |
| 7 The stage bound | `cond_concentration_bound` | general |
| 8 The K-markup bound | `chain_amgm` | arbitrary number of stages |
| 9 Log-sum | `logsum_decomposition` | general |
| 10 Closure | `closure_formula`, `closure_CS` | fixed prices |
| 11 ΔK ≥ −ln(1 − q) | `kl_ge_neg_log_mass` | the core inequality |
| 14–15 Intervals | `residual_sq_le`, `residual_sq_ge`, `residual_entropy_ge` | HHI both ways, entropy lower |
| Path HHI ≤ the stage's HHI | `path_sq_le_marginal_sq` | two stages |

**Not machine-proved:**

- the extension from two to T stages for the chain rule and successive Cournot (follows by induction)
- structural monotonicity (Theorem 11, first part) and the chain threshold (Theorem 13)
- the upper entropy bound in Theorem 15 and the inequalities in Section 9.2
- closure loss with price response (Theorems 17 and 18, proved in Section 7.5)
- the friction coupling and the identification beyond the cross-ratios (Theorems 19 and 20 b–c, proved in Section 7.4)
- unique equilibrium and identification of types in the merger simulation (Appendix B)
- that the criterion for dead links in Theorem A8 is exhaustive
- the logit and CES formulas for markup and the Nocke–Schutz approximation, which are taken from the literature

* that the Sinkhorn iteration converges (see Appendix A)

**What Lean does not do.** Lean checks that a theorem follows from its assumptions. It does not check that the assumptions fit a market, or that the right theorem is applied to the right event. The error in the previous draft was of that kind.

## 12. Limitations

**On the theory**

- **Bounds, not estimates.** The markup theorems give floors. Actual markup can lie far above, especially with skewed shares or coordinated conduct.
- **Conduct must be assumed.** The theorems cover conduct where markup is increasing and convex in the share. Which model fits a market, the index says nothing about.
- **Customer-by-customer competition.** Theorem 7 assumes that suppliers compete for each customer separately, with a common elasticity. Bargaining between large parties is not modelled.
- **Outside option.** With an outside option in logit, Theorem 5 applies to the shares among the inside goods, with the markup function adjusted accordingly.
- **Given shares.** Shares are endogenous. The merger simulation in Appendix B lets them adjust, but only within the chosen mode of competition. High concentration may result from the best firm having grown (Demsetz 1973), and is then not a welfare loss.
- **Fixed proportions and statics.** The chain model has one input unit per unit of output. Entry, investment and innovation are outside the model.
- **Partial vertical integration.** The net effect is ambiguous, and the index shows only the two sides of the scale.

**On the data the app will use**

- **An industry code is not a relevant market.** Local markets, imports and groups with a single code give wrong shares.
- **Ownership must be consolidated**, otherwise subsidiaries are counted as competitors. Common ownership across competitors (Azar, Schmalz and Tecu 2018) is not captured.
- **Couplings between stages are rarely open data.** Without them, the app gives the interval in Section 9.2.
- **The node definition drives the number.** K depends on whether the nodes are firms, corporate groups or other groupings. Comparisons require the same definition.

The app is a screening tool. It points out chains and stages that deserve a closer look, and says how much of the picture is unknown.

## Appendix A. The structural coupling

Section 2 defines the coupling between two stages as the one with the largest entropy among all that respect the shares and the closed links. This appendix shows that it exists, how to recognise it, and that Theorem 16 does not depend on the form. Everything is formalised in `Kindex_Sinkhorn.lean`.

**Theorem A1 (existence).** If there is one permitted coupling, there is one with maximum entropy. *Status: Lean (`exists_max_entropy_coupling`).* The set of permitted couplings is closed and bounded, and entropy is continuous. K is thus well defined for any feasible combination of shares and access matrix.

**Theorem A2 (recognition).** If a permitted coupling has the form u\_i · A\_ij · v\_j with positive u and v, no other permitted coupling has larger entropy. *Status: Lean (`product_form_max_entropy`).*

This is what makes the computation verifiable. The app runs Sinkhorn iteration and gets a matrix. If it has the correct row and column sums and product form, it is the structural coupling by Theorem A2. One thus does not need to trust that the iteration converges; the result can be checked directly.

**Theorem A3 (cross-ratios).** In product form, the cross-ratios of the flows are determined by the access matrix alone. The scalings drop out. *Status: Lean (`cross_ratio_invariant`).* This is the basis for the identification in Section 7.4.

**Theorem A4 (Theorem 16 without product form).** If a coupling has maximum entropy among all with the same shares and the same row for the actor, the mutual information is at most Λ(s). *Status: Lean (`closure_potential_maxent`, with `mutual_info_eq`).* The proof replaces the other rows with a common average, which is permitted and does not have lower entropy, and then applies Theorem 16 to the new coupling.

**Theorem A5 (uniqueness).** Two permitted couplings that both have maximum entropy are equal. *Status: Lean (`max_entropy_coupling_unique`).* If they differed, their average would be permitted and have strictly larger entropy, because x·ln x is strictly convex. The structural coupling is thus uniquely determined by the shares and the access matrix, and so is everything computed from it: K, h\_t, I\_t and customer-facing HHI.

### A.1 When the product form exists

**Theorem A6 (Sinkhorn's existence theorem).** If there is a permitted coupling that is positive on all open links, there are positive scalings u and v such that u\_i · A\_ij · v\_j is permitted. *Status: Lean (`exists_scaling`). Sinkhorn (1964) proved the case of a strictly positive square matrix with equal row and column sums.*

The proof goes through the dual problem: one minimises the sum of A\_ij·(e^(a\_i + b\_j) − Q\_ij·(a\_i + b\_j)) over a and b, where Q is the positive coupling. A minimum exists because each term grows without bound in both directions (`exists_dual_minimizer`). At the minimum, the row and column sums match (`row_stationary`), shown with the inequality ln x ≤ x − 1 instead of differentiation.

**Theorem A7 (characterisation).** Under the same assumption, the coupling with maximum entropy is precisely the coupling in product form. *Status: Lean (`max_entropy_is_product_form`), from A2, A5 and A6.* The claim in Section 2 about the form u\_i · A\_ij · v\_j is thus proved, with the assumption stated.

### A.2 Dead links

The assumption in A6 can fail. A link can be open in the access matrix and still be unable to carry volume, because the shares leave no room.

*Example.* Two actors on each stage, all with 50 %. Upstream actor 2 can supply only customer 2. Then actor 2 fills the entire need of customer 2, and the link from actor 1 to customer 2 carries zero in every permitted coupling, even though it is open. The only permitted coupling cannot be written in product form with positive scalings, and the Sinkhorn iteration drives the scalings towards zero and infinity.

**Theorem A8 (saturated subset).** If the actors in a set R can supply only the customers in a set C, and the shares in R and C sum to the same, every link into C from an actor outside R is dead. *Status: Lean (`dead_link_of_tight`).* This gives the app a verifiable reason to remove a link.

**Theorem A9 (recognition with dead links).** Let B be the access matrix after dead links have been removed. If a permitted coupling has the form u\_i · B\_ij · v\_j, it has maximum entropy among all couplings that are permitted under the original matrix. *Status: Lean (`product_form_max_entropy_dead`).*

**Procedure for the app.** Find dead links with a flow computation: a link is dead when the largest possible volume on it is zero. The computation also yields the saturated subset as justification, and A8 checks the justification. Then run Sinkhorn iteration on the reduced matrix, and check the result against A9. If it passes the check, it is by A5 the only structural coupling.

Dead links also have economic content. They show that a binding in one place can close a seemingly open link elsewhere. The app should show them, not just remove them.

**Not formalised.** Two things.

- *That the Sinkhorn iteration converges.* The app does not need it, because it checks the answer instead of relying on the iteration.
- *That A8 is exhaustive,* that is, that every dead link has a saturated subset as justification. This is the max-flow/min-cut theorem (Ford and Fulkerson 1956) applied to the transportation problem, and is cited as known theory. It is checked numerically: of 21,215 open links in random chains, 4,026 were dead, and the criterion found all of them, with no discrepancy against an independent linear program (`dode_lenker_test.py`).

Neither of them can give a wrong number that looks right. Should a dead link be overlooked, the check against A9 fails, and the app knows that the answer is not verified.

## Appendix B. Merger simulation

Section 6.1 says that horizontal mergers are assessed with ΔHHI. This appendix gives the next step: a new equilibrium on the stage after the merger, computed under a chosen mode of competition. The result is the price change, the loss of consumer surplus in NOK, and the cost reduction that would leave consumers unharmed (Werden 1996).

Everything in this appendix is a **model estimate**, not a bound. The numbers depend on the mode of competition, on the parameter (ε, α or σ) and, for logit and CES, on the outside share S₀. Costs are held fixed. Entry and coordinated conduct are outside the model. The app therefore shows the numbers for the whole parameter range and always states the form. Mergers are never measured with ΔK/α.

**Common inputs.** The shares s\_f on the stage (summing to 1 over the actors), the two actors a and b that merge, and the market size M: the stage's turnover per year, in NOK, before the merger. The form is chosen by stage: Cournot for homogeneous goods, logit for differentiated goods with absolute mark-ups, CES for differentiated goods with proportional mark-ups.

**Incomplete shares.** The simulation needs all actors. If only some are observed, it is run for two extremes: the remainder as one actor, and the remainder as many small actors with shares at most equal to the smallest observed. The result is shown as a range.

### B.1 Cournot with constant elasticity

**Assumptions.** Homogeneous good, constant marginal costs and demand Q = k·P^(−ε) with market elasticity ε.

**Why constant elasticity.** Three reasons. It is the same form as in Section 5.1, so the numbers are consistent with the markup bounds. It is calibrated with one parameter, ε, which the app already uses, without an extra saturation point as linear demand requires. And the equilibrium has a closed form. The form is convex, and convex demand gives higher pass-through of cost increases than linear demand. The price effect is therefore larger than with linear demand at the same initial ε. In the example in B.4, linear demand gives a price increase of 1.250 % against 2.000 %. That is part of the model choice, and the reason ε is shown as a range.

**Calibration.** Set P₀ = 1 and Q₀ = 1. The first-order condition (P − c\_i)/P = s\_i/ε gives c\_i = 1 − s\_i/ε. This requires s\_i < ε for all i.

**The merger.** With constant marginal costs, the merged actor produces only at the cheapest plant: c\_m = min(c\_a, c\_b), minus any efficiency gain (Salant, Switzer and Reynolds 1983; Farrell and Shapiro 1990).

**Equilibrium.** Summing the first-order conditions q\_i = ε·Q·(1 − c\_i/P) over the k active actors gives

```latex
P = \frac{\sum_{i\,\text{aktiv}} c_i}{k - 1/\varepsilon}
```

An actor is active when c\_i < P. Algorithm: sort the costs, compute P with all actors, and remove the most expensive as long as c\_i ≥ P. Requires k > 1/ε; otherwise no equilibrium exists, and the app says so. Without an efficiency gain no one exits, because the price rises.

**Theorem B1 (Cournot, closed form).** Without an efficiency gain, with n actors before the merger and s\_min = min(s\_a, s\_b),

```latex
\frac{P_1}{P_0} - 1 = \frac{s_{\min}}{\varepsilon\,(n-1) - 1}, \qquad \frac{\Delta c^*}{P_0} = \frac{s_{\min}}{\varepsilon}
```

where Δc\* is the reduction in marginal cost at the cheapest plant that keeps the price unchanged. *Proof.* Σ c\_i = n − 1/ε because the shares sum to 1. After the merger, the more expensive of c\_a and c\_b drops out, with c = 1 − s\_min/ε, and the denominator becomes n − 1 − 1/ε. That gives the first formula. For the second: if the price is unchanged, the rivals' quantities are unchanged, so the merged actor must produce q\_a + q\_b. The first-order condition then gives P − c\_m = (P − c\_a) + (P − c\_b), that is, c\_m = c\_a + c\_b − P. ∎ *Status: proved in the text. The condition c\_m = c\_a + c\_b − P holds for any demand form (Farrell and Shapiro 1990).*

The merger thus acts as if the smaller party disappears. The price effect depends directly on n, so an unobserved fringe matters a great deal. That is the reason for the range above.

**Loss of consumer surplus.** With Q₀ = 1 at P₀ = 1,

```latex
\Delta W = M\int_1^{P_1} x^{-\varepsilon}\,dx = M\,\frac{P_1^{\,1-\varepsilon}-1}{1-\varepsilon} \quad (\varepsilon \ne 1), \qquad \Delta W = M\ln P_1 \quad (\varepsilon = 1)
```

### B.2 Multiproduct logit-Bertrand with outside option

**Assumptions.** The model in Section 7.5: Bertrand, logit demand, constant marginal costs, actors with several products, and an outside option with share S₀. Logit simulation of mergers is standard in practice (Werden and Froeb 1994).

**Inputs.** The shares s\_f, S₀, the average own-price elasticity ε for the actors, and M.

**Calibration.** The shares of total demand are S\_f = s\_f·(1 − S₀). Actor f's own-price elasticity is α·p·(1 − S\_f). With s̄ = Σ S\_f² / Σ S\_f this gives

```latex
\frac{1}{\alpha} = \frac{\bar p\,(1-\bar s)}{\varepsilon}
```

Continue with α = 1, so that markups and prices are in units of 1/α.

**Theorem B2 (identification and uniqueness).** Given S\_f > 0 and S₀ > 0, there is exactly one type vector that makes the observed shares an equilibrium:

```latex
\mathcal{A}_0 = \frac{1}{S_0}, \qquad m_f = \frac{1}{1-S_f}, \qquad T_f = S_f\,\mathcal{A}_0\,e^{m_f}
```

After any change in the types, the new equilibrium is unique. *Status: proved in the text (Section 7.5, Steps 1–3); that the first-order conditions give the best response is from the literature.*

**The merger and other changes.** A merger in which both product ranges remain gives T\_m = T\_a + T\_b. A sale of stores moves a fraction of one type to another actor. Exit removes a type. Partial closure multiplies a type by 1 − τ.

**Algorithm.** Two nested root searches, both on strictly monotone functions, so bisection always converges:

1. For given 𝒜 and type T: find m in (1, m\_hi) where ψ(m) = ln T − m − ln 𝒜 − ln(1 − 1/m) = 0, with m\_hi = max(2, ln T − ln 𝒜 + ln 2 + 1). ψ is strictly decreasing, tends to +∞ at m = 1 and is negative at m\_hi. Then x = T·e^(−m) and s = 1 − 1/m.
2. Find 𝒜 in (1, 1 + Σ T\_f/e) where G(𝒜) = Σ\_f s\_f(𝒜) + 1/𝒜 − 1 = 0. G is strictly decreasing, positive at 1 and negative at the upper end.

With relative tolerance 10⁻¹⁴, about 50–60 halvings per root are needed. Brent's method is faster, but not necessary. Fixed-point iteration 𝒜 ← 1 + Σ x\_f(𝒜) from 𝒜 = 1 also converges, but slowly when Φ in Theorem 18 is close to 1, and is not recommended. Check before display: the shares after should sum to 1 − 1/𝒜, and m\_f(1 − S\_f) = 1 for each actor.

**Outputs.**

- *Price change.* For rivals, α·Δp\_f = m\_f,etter − m\_f,før. For the merged products, α·Δp = m\_m,etter − m\_a,før and m\_m,etter − m\_b,før. As a fraction of the average price: Δp/p̄ = α·Δp·(1 − s̄)/ε.
- *Consumer surplus.* α·ΔCS = ln(𝒜\_etter/𝒜\_før) per purchase. The number of purchases is M/(p̄·(1 − S₀)), so the loss in NOK is

```latex
\Delta W = \frac{M}{1-S_0}\cdot\frac{1-\bar s}{\varepsilon}\cdot\bigl|\ln(\mathcal{A}_{\text{etter}}/\mathcal{A}_{\text{før}})\bigr|
```

- *Compensating cost reduction* (Theorem B3 below): α·Δc\* = ln φ, and as a fraction of the average price Δc\*/p̄ = ln φ·(1 − s̄)/ε.
- *Control number.* Nocke and Schutz (2025): α·ΔCS ≈ −ΔHHI, with shares of total demand. The approximation is good for small mergers and gets worse for large ones (Section 4.3). It is shown as a check, not as a result.

**Theorem B3 (compensating cost reduction, closed form).** Let actor m be the merged one. Consumers are unharmed when 𝒜 = 𝒜₀. Then the others' x\_g(𝒜₀) are unchanged, and m must have

```latex
x_m^* = \mathcal{A}_0 - 1 - \sum_{g\ne m} x_g(\mathcal{A}_0), \qquad S_m^* = \frac{x_m^*}{\mathcal{A}_0}, \qquad \varphi = \frac{x_m^*\,e^{1/(1-S_m^*)}}{T_m}
```

An equal reduction Δc in marginal cost on all of m's products multiplies T\_m by e^(α·Δc), so α·Δc\* = ln φ. In a pure merger, S\_m\* = S\_a + S\_b. *Proof.* CS = (1/α)·ln 𝒜, x\_g depends only on 𝒜 and T\_g (Section 7.5, Step 2), and the identification in Theorem B2 gives T from S. ∎ *Status: proved in the text; checked against root finding (`fusjonssimulering.py`, part 3).* No outer root finding is needed; x\_g(𝒜₀) is computed with step 1 of the algorithm.

### B.3 CES-Bertrand with outside option

**Assumptions.** Demand q\_j = a\_j·p\_j^(−σ)·Y/H with H = 1 + Σ a\_j·p\_j^(1−σ), fixed expenditure Y on the sector, constant marginal costs and σ > 1 (Section 7.5). The shares are expenditure shares.

**Inputs.** The shares s\_f, S₀, the elasticity of substitution σ and M. If an own-price elasticity ε is known instead, e\_f = σ − (σ − 1)·S\_f, weighted by the shares, gives σ = (ε − s̄)/(1 − s̄).

**Calibration.** S\_f = s\_f·(1 − S₀), H₀ = 1/S₀, L\_f = 1/(σ − (σ − 1)·S\_f) and T\_f = S\_f·H₀/(1 − L\_f)^(σ−1). Identification and uniqueness follow as in Theorem B2 (Section 7.5, CES). *Status: proved in the text.*

**Algorithm.**

1. For given H and type T: find S in (0, 1) where ψ(S) = ln T + (σ − 1)·\[ln(σ − 1) + ln(1 − S) − ln(σ − (σ − 1)·S)\] − ln H − ln S = 0. ψ is strictly decreasing from +∞ to −∞.
2. Find H in (1, 1 + Σ T\_f·((σ − 1)/σ)^(σ−1)) where G(H) = Σ\_f S\_f(H) + 1/H − 1 = 0. G is strictly decreasing, positive at 1 and negative at the upper end, because 1 − L\_f ≤ (σ − 1)/σ.

**Outputs.**

- *Price change,* relative: p\_etter/p\_før = (1 − L\_før)/(1 − L\_etter), for the merged products with common L\_m,etter.
- *Consumer surplus.* (σ − 1)·Δ ln V = ln(H\_etter/H\_før). With Y = M/(1 − S₀), the loss, measured as compensating variation, is

```latex
\Delta W = Y\left[\left(\frac{H_{\text{før}}}{H_{\text{etter}}}\right)^{1/(\sigma-1)} - 1\right]
```

- *Compensating cost reduction.* As in Theorem B3: S\_m\* = 1 − 1/H₀ − Σ\_(g≠m) S\_g(H₀), L\_m\* = 1/(σ − (σ − 1)·S\_m\*), T\* = H₀·S\_m\*/(1 − L\_m\*)^(σ−1) and φ = T\*/T\_m. A proportional cost reduction δ multiplies T by (1 − δ)^(1−σ), so δ = 1 − φ^(−1/(σ−1)), as a fraction of marginal cost.

### B.4 Examples for testing

The distribution stage from Section 10: shares 40, 30, 20 and 10 %. Actors 3 and 4 merge, M = NOK 1,000 million. The numbers are computed with `fusjonssimulering.py` and are the reference for the engine's tests. Price changes are in per cent.

| Output | Cournot, ε = 2 | Logit, S₀ = 0.10, ε = 2 | CES, S₀ = 0.10, σ = 3 |
| --- | --- | --- | --- |
| Auxiliary quantities | c = (0.800, 0.850, 0.900, 0.950) | s̄ = 0.270; 𝒜₀ = 10.000; 𝒜₁ = 9.503 | H₀ = 10.000; H₁ = 9.693 |
| Welfare per purchase | – | α·ΔCS = −0.051 | (σ − 1)·Δ ln V = −0.031 |
| Price change actor 1 | 2.000 % (common price) | 0.884 % | 0.524 % |
| Price change actor 2 | 2.000 % | 0.639 % | 0.367 % |
| Price change, actor 3's products | 2.000 % | 3.883 % | 3.688 % |
| Price change, actor 4's products | 2.000 % | 8.285 % | 7.723 % |
| Share-weighted price change | 2.000 % | 2.150 % | 1.829 % |
| Shares of total after (1, 2, merged) | – | 0.370; 0.279; 0.246 | 0.368; 0.277; 0.253 |
| Loss of consumer surplus | NOK 19.608 million | NOK 20.692 million | NOK 17.476 million |
| φ | – | 1.208 | 1.123 |
| Compensating cost reduction | 5.000 % of P₀ | 6.897 % of average price | 5.640 % of marginal cost |
| Control number | – | −ΔHHI = −0.032 | – |

The logit column shows why the Nocke–Schutz number is only a check: for a merger of 18 and 9 % of total demand, the exact loss is 0.051 against the approximation's 0.032.

**Coop/ICA.** The script reproduces the tables in chapters 9 and 10 of `caser/Coop-ICA_K-analyse.md`, among them α·ΔCS = −0.056 at the decision with S₀ = 0.10, and a loss of NOK 3.0 billion per year at ε = 2.5. s̄ is computed per S₀ according to the definition in B.2 and is 0.273, 0.251 and 0.195 for S₀ = 2, 10 and 30 %.

### B.5 What the simulation does not say

- **Model estimates, not bounds.** None of the numbers is a lower or upper bound on the actual effect. The choice of form alone can change them a lot, as the table above shows.
- **Fixed costs.** Efficiency gains enter only through the compensating cost reduction, which is a requirement, not an estimate.
- **Static.** Entry and repositioning are outside the model. With free entry, the long-run effect can be smaller (Anderson, Erkal and Piccinin 2020).
- **One stage.** The simulation computes the stage on its own. Vertical effects are treated in Section 6.4 and in Section 7.

## 13. References

The references were checked against publisher, journal or RePEc in December 2026. Fields that could not be confirmed are marked.

**Concentration measures and entropy**

- Theil, H. (1967): *Economics and Information Theory*. North-Holland.
- Hart, P. E. (1971): "Entropy and Other Measures of Concentration", *Journal of the Royal Statistical Society, Series A* 134, 73–85.
- Hannah, L. and J. A. Kay (1977): *Concentration in Modern Industry: Theory, Measurement and the U.K. Experience*. Macmillan.
- Adelman, M. A. (1969): "Comment on the "H" Concentration Measure as a Numbers-Equivalent", *Review of Economics and Statistics* 51(1), 99–101.
- Rényi, A. (1961): "On Measures of Entropy and Information", *Proceedings of the Fourth Berkeley Symposium on Mathematical Statistics and Probability*, vol. 1, 547–561. University of California Press.
- Faddeev, D. K. (1956): "On the Concept of Entropy of a Finite Probabilistic Scheme", *Uspekhi Matematicheskikh Nauk* 11(1), 227–231. In Russian.
- Riso, L. and M. G. Zoia (2026): "Structural Concentration in Weighted Networks: A Class of Topology-Aware Indices", arXiv:2603.21918.

**Markup and market structure**

- Cowling, K. and M. Waterson (1976): "Price-Cost Margins and Market Structure", *Economica* 43(171), 267–274.
- Bresnahan, T. F. (1989): "Empirical Studies of Industries with Market Power", in R. Schmalensee and R. D. Willig (eds.), *Handbook of Industrial Organization*, vol. 2, 1011–1057. North-Holland.
- Anderson, S. P., A. de Palma and J.-F. Thisse (1992): *Discrete Choice Theory of Product Differentiation*. MIT Press.
- Caplin, A. and B. Nalebuff (1991): "Aggregation and Imperfect Competition: On the Existence of Equilibrium", *Econometrica* 59(1), 25–59.
- Nocke, V. and N. Schutz (2018): "Multiproduct-Firm Oligopoly: An Aggregative Games Approach", *Econometrica* 86(2), 523–557.
- Nocke, V. and N. Schutz (2025): ["An Aggregative Games Approach to Merger Analysis in Multiproduct-Firm Oligopoly"](https://www.nber.org/papers/w24578), *RAND Journal of Economics* 56(3), 233–250.
- Anderson, S. P., N. Erkal and D. Piccinin (2020): "Aggregative Games and Oligopoly Theory: Short-Run and Long-Run Analysis", *RAND Journal of Economics* 51(2), 470–495.
- Demsetz, H. (1973): "Industry Structure, Market Rivalry, and Public Policy", *Journal of Law and Economics* 16(1), 1–9.
- Azar, J., M. C. Schmalz and I. Tecu (2018): "Anticompetitive Effects of Common Ownership", *Journal of Finance* 73(4), 1513–1565.

**Merger simulation**

- Salant, S. W., S. Switzer and R. J. Reynolds (1983): "Losses from Horizontal Merger: The Effects of an Exogenous Change in Industry Structure on Cournot-Nash Equilibrium", *Quarterly Journal of Economics* 98(2), 185–199.
- Farrell, J. and C. Shapiro (1990): "Horizontal Mergers: An Equilibrium Analysis", *American Economic Review* 80(1), 107–126.
- Werden, G. J. and L. M. Froeb (1994): "The Effects of Mergers in Differentiated Products Industries: Logit Demand and Merger Policy", *Journal of Law, Economics, and Organization* 10(2), 407–426.
- Werden, G. J. (1996): "A Robust Test for Consumer Welfare Enhancing Mergers among Sellers of Differentiated Products", *Journal of Industrial Economics* 44(4), 409–413.

**Vertical relations**

- Spengler, J. J. (1950): "Vertical Integration and Antitrust Policy", *Journal of Political Economy* 58(4), 347–352.
- Greenhut, M. L. and H. Ohta (1979): "Vertical Integration of Successive Oligopolists", *American Economic Review* 69(1), 137–141.
- Salinger, M. A. (1988): "Vertical Mergers and Market Foreclosure", *Quarterly Journal of Economics* 103(2), 345–356.
- Ordover, J. A., G. Saloner and S. C. Salop (1990): "Equilibrium Vertical Foreclosure", *American Economic Review* 80(1), 127–142.
- Hart, O. and J. Tirole (1990): "Vertical Integration and Market Foreclosure", *Brookings Papers on Economic Activity: Microeconomics* 1990, 205–286.
- Rey, P. and J. Tirole (2007): "A Primer on Foreclosure", in M. Armstrong and R. Porter (eds.), *Handbook of Industrial Organization*, vol. 3, 2145–2220. North-Holland.
- Moresi, S. and S. C. Salop (2013): "vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers", *Antitrust Law Journal* 79(1), 185–214.
- Sheu, G. and C. Taragin (2021): "Simulating Mergers in a Vertical Supply Chain with Bargaining", *RAND Journal of Economics* 52(3), 596–632.

* Galbraith, J. K. (1952): *American Capitalism: The Concept of Countervailing Power*. Houghton Mifflin.
* Horn, H. and A. Wolinsky (1988): "Bilateral Monopolies and Incentives for Merger", *RAND Journal of Economics* 19(3), 408–419.
* Dobson, P. W. and M. Waterson (1997): "Countervailing Power and Consumer Prices", *Economic Journal* 107(441), 418–430.

- Rasmusen, E. B., J. M. Ramseyer and J. S. Wiley Jr. (1991): "Naked Exclusion", *American Economic Review* 81(5), 1137–1145.
- Segal, I. R. and M. D. Whinston (2000): "Naked Exclusion: Comment", *American Economic Review* 90(1), 296–309.

**Welfare, routing and maximum entropy**

- Small, K. A. and H. S. Rosen (1981): "Applied Welfare Economics with Discrete Choice Models", *Econometrica* 49(1), 105–130.
- Eaton, J. and S. Kortum (2002): "Technology, Geography, and Trade", *Econometrica* 70(5), 1741–1779.
- Antràs, P. and A. de Gortari (2020): ["On the Geography of Global Value Chains"](https://www.nber.org/papers/w23456), *Econometrica* 88(4), 1553–1598.
- Wilson, A. G. (1970): *Entropy in Urban and Regional Modelling*. Pion.
- Sinkhorn, R. (1964): "A Relationship Between Arbitrary Positive Matrices and Doubly Stochastic Matrices", *Annals of Mathematical Statistics* 35(2), 876–879.
- Galichon, A. (2016): *Optimal Transport Methods in Economics*. Princeton University Press.

* Ford, L. R. Jr. and D. R. Fulkerson (1956): "Maximal Flow Through a Network", *Canadian Journal of Mathematics* 8, 399–404.

**Regulation**

- Europakommisjonen [European Commission] (2026): [*Guidelines on the assessment of mergers under Council Regulation (EC) No 139/2004*](https://competition-policy.ec.europa.eu/mergers/review-merger-guidelines_en), C(2026) 8802 final, 7 December 2026. Paras. 67–69, 131–133 and 223.
