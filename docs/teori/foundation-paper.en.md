# The K-index: foundation paper

*English translation. The Norwegian version, `grunnlagsartikkel.md`, is the source version and prevails where the two differ.*

Dec 11, 2026 · @Reidar Kind

## Reading guide

**Who the paper is for.** The paper is written for readers with a master's degree in, for example, economics, law, business or engineering. You do not need prior knowledge of industrial organisation or information theory. Concepts are explained the first time they are used, and the table [Notation and concepts](#notation-and-concepts) collects them.

**What you should read.**

| You want to … | Read |
| --- | --- |
| use the app and understand the numbers | Summary, Section 1, Sections 2 and 3 (text and examples only), and Section 10 |
| assess a merger or an exclusive agreement | in addition Sections 6, 8 and 12 |
| understand what the numbers guarantee | in addition "What does this say?" before each theorem in Sections 4–9 |
| verify the mathematics | everything, including the proofs, Sections 7.4–7.5, Section 11 and the appendices |

**How the paper is built.** Each section opens with a few sentences on what it shows and why it matters to you as a user. Before each theorem there is a paragraph marked **What does this say?** that explains the theorem in words, often with a small numerical example. The proofs are in separate, indented paragraphs marked **Proof**. You can skip them without losing the thread.

**Two examples recur.**

- *The 2 × 2 example*: two suppliers, L1 with 60 % and L2 with 40 %, sell to two chains, X and Y, with 50 % each. It is small enough to compute by hand.
- *The grocery stage 2024*: NorgesGruppen 43.5 %, Coop 29.2 %, Rema 23.9 % and Bunnpris 3.3 %.

Sections 6 and 10 also use a three-stage chain with raw material, distribution and retail.

**Status of each claim.** Each theorem is marked with its status: *Lean* means machine-proved in the proof assistant Lean 4 (Section 11), *proved in the text* means the proof is given here, and *literature* means the result is taken from a cited source.

## Summary

The K-index measures how many real paths goods have from raw material to consumer. Technically, the K-index is the Shannon entropy over the paths, and e^K is the effective number of independent paths. A high K means many paths and low concentration. That is the opposite of HHI, where a high number means high concentration. This paper lays the mathematical foundation for the app Kindex, which computes the K-index for Norwegian value chains.

- **One number per stage.** By the chain rule for entropy, K is the sum of one number per stage, h\_t, which measures how many real suppliers the customers on the next stage have. Vertical bindings lower h\_t, that is, they leave customers with fewer real suppliers, without changing a single market share.
- **Markup.** Under Cournot, logit-Bertrand and CES-Bertrand, the average markup on a stage is at least m(e^(−h\_t)), where m is the model's markup function. Across the whole chain, the sum of Lerner indices is at least (T/ε)·e^(−K/T). Both bounds rise as h\_t and K fall: fewer real alternatives give a higher markup floor.
- **HHI.** HHI is always at least e^(−H). A stage that is flagged on entropy (h\_t too low) is therefore also flagged on HHI (HHI too high). The HHI thresholds translate to entropy via ln(1/HHI).
- **Two channels.** Mergers are assessed with ΔHHI on the stage and with merger simulation (Appendix B). Closure (foreclosure) is assessed with the fall in h\_t and with the access loss (1/α)·ln(1 − q). The number is negative, because it is a change in consumer surplus. The loss is at least that large also when prices adjust, as long as whole actors are shut out (Theorem 17). Vertical integration without closure does not move the K-index, and it lowers markup when prices are linear. With other contract forms, integration can cause harm even without closure (Section 6.2).
- **Friction.** From observed volume flows, the access matrix is determined up to row and column scaling. Anchor links that are assumed frictionless pin it down, when they connect the whole graph (Section 7.4).
- **Incomplete data.** With unknown shares or couplings, the K-index gives an interval. If one observes the two largest grocery actors, HHI lies between 0.275 and 0.349.
- **Verification.** 409 theorems and lemmas are machine-proved in Lean 4 with Mathlib. What is not machine-proved is marked.

The K-index is a screening tool. It gives lower bounds and intervals, not estimates of actual markup, and it does not decide vertical acquisitions on its own. The merger simulation in Appendix B gives model estimates, and the app labels them as such.

## Notation and concepts

The table collects the symbols and concepts the paper uses. The concepts follow the glossary in the repository (`GLOSSARY.md`). Where the glossary uses a plain word, the technical term is given in brackets.

| Symbol or concept | Meaning | Explained in |
| --- | --- | --- |
| Stage, t = 1, …, T | One step in the chain, from raw material (t = 1) to retailer (t = T). Each stage is one relevant market. | Section 2 |
| Actor, i\_t | An entity under common control (corporate group) on one stage. | Section 2 |
| Share, s\_i | The actor's part of the stage, measured in volume that reaches final consumption. The shares on a stage sum to 1. | Section 2 |
| Path, ω | A sequence of actors, one per stage, that a consumed unit may have passed through. | Section 2 |
| p(ω) | The probability that a randomly consumed unit took path ω. | Section 2 |
| Link | A possible supply relationship from an actor on one stage to an actor on the next. | Section 2 |
| Access matrix, A | States for each link whether it is open (1), closed (0) or impeded (between 0 and 1). Lower value = more impeded. | Section 2 |
| Coupling | The distribution of volume over the links between two adjacent stages. | Section 2 |
| Structural coupling | The coupling with the largest entropy among all that respect the shares and the access matrix. | Section 2, Appendix A |
| Closure (foreclosure) | Closing links, for example through exclusive dealing, refusal to supply or ownership binding. | Sections 6, 7 |
| Entropy, H | A measure of how unpredictable a distribution is. H\_t is the entropy of the shares on stage t. Higher = more evenly spread, that is, less concentrated. | Section 3 |
| nats | The unit of entropy when it is computed with the natural logarithm (ln). | Section 3 |
| e^H | The effective number of actors: that many equal-sized actors would give the same entropy. Higher = less concentrated. | Section 3 |
| K | The K-index: the entropy over the paths. e^K is the effective number of independent paths. Higher = more real paths, that is, a less concentrated chain. | Section 3 |
| h\_t | Customer-facing entropy: the entropy of supplier choice on stage t as the customers on the next stage face it. K = Σ h\_t. Higher = more real supplier choices for the customers. | Section 3.1 |
| I\_t | Vertical binding (mutual information): how much knowing the customer tells you about the supplier. Never negative. Higher = stronger binding, that is, fewer real choices. | Section 3.1 |
| HHI | The Herfindahl–Hirschman index, the sum of squared shares. The probability that two random units come from the same actor. Higher = more concentrated, that is, the opposite direction of H, h\_t and K. | Section 3.2 |
| Customer-facing HHI | The average of HHI in each customer's supplier portfolio, weighted by the customer's volume. Higher = the customers face a more concentrated stage. | Section 5.2 |
| Markup, Lerner index | Markup is price minus marginal cost. The Lerner index is markup as a fraction of price, (P − c)/P. Higher = more market power. | Section 4 |
| m(s) | The markup function: the actor's markup as a function of its own share, given the mode of competition. | Section 4.1 |
| ε | The price elasticity of demand: by how many per cent quantity falls when price rises by one per cent. Higher = lower markup. | Section 4.1 |
| α | The price sensitivity in the logit model. 1/α is an amount in NOK. Higher α = lower markup. | Sections 4.1, 7 |
| σ | The elasticity of substitution in the CES model. Higher = lower markup. | Section 4.1 |
| Mode of competition | The assumption about conduct on a stage: Cournot, logit-Bertrand, CES-Bertrand or unknown. | Section 4.1 |
| q | The volume share (probability mass) on the paths that are closed. Higher = more of the volume is shut out. | Section 7.1 |
| Λ(s) | The closure potential of an actor with share s: the largest fall in K it can cause on its own towards one adjacent stage. Higher = larger threat. | Section 6.6 |
| ΔK | The change in K, after minus before. Negative when K falls. The fall is written −ΔK (positive), as in Theorems 11 and 16. | Sections 6.6, 7.1 |
| S₀ | The outside share: the share of demand that does not buy from any actor on the stage. | Section 7.5, Appendix B |
| Identity, bound, model estimate | The three number classes the app uses. | Section 1.1 |

## 1. Introduction

*This section explains why we need a new measure, what the paper shows, and how the app uses the method.*

Competition authorities measure concentration stage by stage with HHI. Stage-by-stage HHI does not see what happens *between* the stages. Exclusive dealing, refusal to supply and vertical integration can remove most of the paths from raw material to consumer without a single market share changing. There are HHI-based measures for vertical relationships, but they capture ownership and incentives, not contracts or links that are actually closed (Section 1.2).

A small example shows the problem. In the 2 × 2 example, both suppliers can sell to both chains, and there are four paths. If L2 refuses to supply chain X, there are only three paths, and chain X has only one supplier. HHI on each stage is unchanged, because no share has changed. The K-index falls, because there are fewer real paths. A fall in K thus means more concentration.

Riso and Zoia (2026) propose concentration measures that take the topology of the network into account. The K-index takes a different route and measures the entropy over the paths: how unpredictable it is which path a randomly consumed product has taken through the value chain. The paper shows four things:

1. K splits exactly into one number per stage, *the stage's entropy as its customers face it*. Their sum is K.
2. Each such number gives a lower bound on markup on the stage, under any mode of competition in which an actor's markup is increasing and convex in its market share. Cournot, logit-Bertrand and CES-Bertrand are all of this kind. That markup has this form is an assumption (Section 4.1).
3. On a single stage without vertical bindings, the bound coincides with the HHI result in the symmetric case. Vertical bindings raise it by the factor e^I, where I is the mutual information between two stages. The factor is at least 1, because I is never negative.
4. When shares or couplings are unknown, the K-index gives an interval instead of a number.

**Relative to earlier drafts.** The August 2026 draft used ΔK/α as a monetary measure in NOK for mergers too. That was wrong. For mergers, the welfare effect is of second order in the shares and follows ΔHHI, not ΔK.

This paper therefore separates two channels:

- *Market power* is measured through the markup theorems in Sections 4–6 and the merger simulation in Appendix B.
- *Access* is measured through the logit results in Section 7.

The proofs from the draft that stand have been reviewed, corrected where needed, and included here (Sections 7.4, 7.5 and Appendix B). The paper is thus self-contained. Each claim is marked with its status: machine-proved in Lean, proved in the text, or taken from the literature.

### 1.1 How the app uses the method

The paper is the foundation document for the app. The app computes only what is stated here, and it always shows which theorem a number rests on.

**Three levels of analysis.** Each chain can be computed at three levels (Section 7.4):

- *Structural level*: shares and open/closed links. What the structure permits. K is always highest at this level.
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

**Verified answer.** The app computes the structural coupling by Sinkhorn iteration. This is a simple algorithm that scales the rows and columns of a matrix in turn until the row sums and column sums match the shares.

Before the answer is shown, the app checks it against the recognition theorem (A2, A9): correct row and column sums and product form. If the check fails, the app shows no number, only that the answer is not verified. The same applies to the friction coupling (Theorem 19) and to the equilibria in the merger simulation, which are checked against the first-order conditions.

**Intervals with incomplete data.** If shares or couplings are missing, the app shows intervals (Section 9), and all derived numbers inherit them. The lower HHI bound gives the conservative markup bound, that is, the lowest floor.

**Parameters as ranges.** Elasticities (ε, α, σ) and the outside share S₀ are rarely known. The app takes them as ranges, with a central choice, and shows the result for the whole range. What does not depend on the parameters (structural numbers, ΔHHI, h\_t) is shown separately.

**Thresholds.** The default is the EU guidelines, labelled "EU practice referred to by Konkurransetilsynet (the Norwegian Competition Authority)" (Section 8). The thresholds are parameters, and the user can choose the US ones instead.

### 1.2 Relation to the literature

*The building blocks of the K-index are known. This section says where they come from, which measures lie closest, and what is new.*

- **Entropy as a concentration measure.** Finkelstein and Friedberg (1967) proposed e^H as a concentration measure in US merger law, with a separate, stipulated rule for vertical binding (commented on by Stigler 1967). Theil (1967) and Hart (1971) used entropy as a concentration measure. The K-index extends this to paths through several stages, and the fall under binding follows from the model instead of being stipulated.
- **Vertical concentration measures.** Gans (2007) constructs a vertical HHI (VHHI) for two stages from a bargaining model. Integration enters through ownership. Moresi and Salop (2021) show that vertical mergers increase "effective concentration" without the shares changing, and measure the incentive with dHHI, which builds on O'Brien and Salop (2000). The K-index measures access, regardless of whether the binding is ownership or contract. The measures can give opposite answers. Refusal to supply without a merger gives dHHI = 0, while K falls. A merger without refusal gives dHHI > 0, while K stays put (Sections 6.2–6.4).
- **Markup in firm-to-firm trade.** Dhyne, Kikkawa and Magerman (2022) model and estimate that a supplier's markup rises with its share of each customer's purchases. That is the assumption behind Theorem 7. Customer-facing HHI is the sales-weighted average of such purchase shares, while their measure is weighted by purchases. The two are equal only without vertical bindings (Section 5.2).
- **Information theory and ecology.** The chain rule h\_t = H\_t − I\_t is standard information theory (Cover and Thomas 2006). I\_t is the average mutual information (AMI) in Ulanowicz's network analysis (Ulanowicz 2004). e^(h\_t), e^(I\_t) and e^(H\_t) are alpha, beta and gamma diversity in Jost (2007).
- **Maximum entropy and identification.** The structural coupling is Wilson's transport model and Sinkhorn scaling. The identification of friction in Theorems 19–20 has the same structure as log-linear models (Goodman 1968), gravity models (Anderson and van Wincoop 2003), matching (Choo and Siow 2006) and models with worker and firm fixed effects (Abowd, Kramarz and Margolis 1999).

**What is new here.** We have not found anyone who uses the entropy over paths through a value chain as a competition measure. What is new is:

- path entropy over T stages as a competition measure, with direction: customer-facing h\_t is kept apart from supplier-facing g\_t
- the markup floors in Theorems 7 and 8
- the closure potential Λ with price response (Theorems 16–18)
- ownership and contracts in the same framework, where both act through which links are open
- machine-checked proofs in Lean

The mathematics behind it is known. The contribution lies in the combination, the interpretation and the use.

## 2. Model

*This section describes the data the K-index is built on, and how the app fills in what we do not know: who trades with whom.*

**Chain and paths.** A value chain has stages t = 1, …, T, from raw material to retailer. Actor i\_t is active on stage t. A *path* is a sequence ω = (i\_1, …, i\_T), that is, one actor per stage. p(ω) is the probability that a randomly consumed unit took that path.

In the 2 × 2 example, T = 2, and there are four possible paths: (L1, X), (L1, Y), (L2, X) and (L2, Y).

**Data requirements.** The K-index needs two things:

- market shares s\_t on each stage, measured in volume that reaches final consumption
- an access matrix A between adjacent stages, where A\_ij = 1 means that i can supply j, 0 that the link is closed, and values in between that it is impeded

**Structural path distribution.** The shares tell us how much each actor sells and buys. They do not tell us who trades with whom. That distribution has to be filled in.

The rule is this: between two adjacent stages, the coupling is the distribution with the largest Shannon entropy among all that respect the shares and the access matrix. In words: choose the most spread-out distribution that is consistent with what we know. When all open links can carry volume, it has the form

```latex
p(i,j) = u_i \, A_{ij} \, v_j
```

where u and v are determined by the shares and computed by Sinkhorn iteration. The form is called *product form*. Appendix A proves this and treats the exception.

If all links are open, the coupling is the product of the shares: the stages are independent. In the 2 × 2 example, p(L1, X) = 0.6 · 0.5 = 0.30, and the four paths have the probabilities 0.30, 0.30, 0.20 and 0.20.

The chain is assembled stage by stage. The path distribution is thus a Markov chain: which actor the unit goes to on the next stage depends only on where it is now, not on where it was before.

**Why maximum entropy.** There are three reasons:

- It is the least biased distribution given what we know.
- It is also what a logit model of supplier choice yields (Section 7).
- It measures what the structure *permits*, not incidental features of today's flows. Actual flows are a separate level that can be compared with the structural one.

Maximum-entropy couplings in product form are also the basis of the transport models in Wilson (1970).

## 3. The K-index

*This section defines the K-index and shows that it splits into one number per stage. It also explains how the K-index relates to HHI, which the authorities use today.*

**Entropy in words.** Entropy measures how hard it is to guess the outcome. If one actor sells everything, there is nothing to guess, and the entropy is 0. If n actors have equal shares, the entropy is ln n. The more numerous and even the actors, the higher the entropy. High entropy thus means low concentration.

The formula for a stage with shares s\_i is H = −Σ s\_i ln s\_i. With the natural logarithm, entropy is measured in *nats*.

**Effective number.** Because n equal-sized actors give H = ln n, we can turn it around: e^H is the number of equal-sized actors that would give the same entropy. It is called the *effective number* of actors.

*Example.* The grocery stage has H = 1.176 nats. Then e^H = 3.24. Four chains, the smallest of which is very small, thus correspond to slightly more than three equal-sized ones.

**Definition.** K is the Shannon entropy over the paths, in nats. e^K is the effective number of independent paths.

```latex
K = -\sum_{\omega} p(\omega)\,\ln p(\omega)
```

In the 2 × 2 example with open access, K = 1.366 and e^K = 3.92: almost four equally important paths. If L2 refuses to supply chain X, only three paths remain, with probabilities 0.5, 0.1 and 0.4. Then K = 0.943 and e^K = 2.57. K has fallen, and the chain has become more concentrated.

### 3.1 Two decompositions

*K is one number for the whole chain. This section shows that it can be split up, so that the app can show where in the chain the concentration sits.*

**Mutual information in words.** I\_t measures how much knowing which customer on stage t + 1 bought tells you about which supplier on stage t sold. If everyone can trade with everyone, the customer tells you nothing about the supplier, and I\_t = 0. If each customer is locked to one supplier, the customer tells you everything.

**What does this say?** The theorem below says that K can be computed in two steps. First, add up the entropy on each stage separately. Then subtract what the bindings between the stages take away. Concentration (lower H\_t) and bindings (higher I\_t) both lower K.

**Theorem 1 (horizontal and vertical).** K is the sum of the stages' entropies minus the mutual information between adjacent stages, and the mutual information is never negative.

```latex
K = \sum_{t=1}^{T} H_t \;-\; \sum_{t=1}^{T-1} I_t , \qquad I_t \ge 0
```

*Status: Lean (`mutual_info_nonneg`, also when links are closed).* H\_t falls when shares become concentrated. I\_t rises when bindings lock in who trades with whom. Both lower K.

*Example.* In the 2 × 2 example, H₁ = 0.673 and H₂ = 0.693. With open access, I₁ = 0 and K = 1.366. If L2 refuses to supply X, I₁ = 0.423 and K = 1.366 − 0.423 = 0.943. The shares, and hence H₁ and H₂, are the same.

**What does this say?** The next theorem packs the two terms of Theorem 1 into one number per stage, h\_t. That number answers the question: how much choice do the customers on the next stage have when they buy from this stage? A high h\_t means much choice. A low h\_t means the customers face a concentrated stage. It is this number the app shows per stage.

**Theorem 2 (customer-facing stage entropy).** Define h\_t as the entropy of supplier choice on stage t as the customers on stage t+1 face it, and h\_T as the entropy on the last stage as consumers face it. Then

```latex
h_t = H(i_t \mid i_{t+1}) = H_t - I_t , \qquad K = \sum_{t=1}^{T} h_t
```

*Status: Lean (`chain_rule` for two stages and `chain_rule_T` for T stages, also with zeros). The identity is the chain rule for entropy (Cover and Thomas 2006).* It carries the rest of the paper. K is not just one number for the chain, but a sum of one number per stage. Each of them measures how many real supplier alternatives the customers on the next stage have.

*Example.* If L2 refuses to supply X, chain X has only L1 to buy from (entropy 0). Chain Y buys 20 % from L1 and 80 % from L2 (entropy 0.500). The average is h₁ = 0.250, against 0.673 with open access. The customers thus face e^0.250 = 1.28 effective suppliers, against 1.96 before. The last stage has h₂ = H₂ = 0.693, and K = 0.250 + 0.693 = 0.943.

**Remark (Ulanowicz's network analysis).** I\_t is the average mutual information (AMI) in Ulanowicz's network analysis, computed on the coupling between two stages. There is also a relation for the whole chain. Read the chain as one flow network with imports into the first stage, the flows between the stages and exports out of the last stage, and the same volume V through each stage. Then Ulanowicz's symmetrical overhead is

```latex
\Phi = 2V\cdot K
```

> **Proof.** Ulanowicz and Norden (1990, eqs. 10–12) split the overhead into imports, internal flows and dissipation. In the chain this gives V·H₁, V·Σ (h\_t + g\_t) and V·H\_T, where g\_t is the entropy of customer choice as the suppliers on stage t face it (Section 7.3). The chain rule read upwards gives Σ h\_t + H\_T = K, and read downwards H₁ + Σ g\_t = K. The sum is 2V·K. ∎

*Status: proved in the text; checked numerically. We have not found the relation written out in the literature we have reviewed, but it follows directly from known identities.* The difference is the direction: Ulanowicz sums h\_t and g\_t, while the K-index keeps them apart. h\_t is tied to seller power (Section 5.2) and g\_t to buyer power (Section 7.3).

### 3.2 Relation to HHI

*The authorities use HHI. This section shows that the K-index and HHI belong to the same family, and that a stage that looks concentrated measured with entropy also does so measured with HHI.*

**HHI in words.** HHI is the sum of squared shares. It is the probability that two randomly chosen units come from the same actor. A high HHI therefore means high concentration: HHI is 1 under monopoly and 1/n with n equal-sized actors. 1/HHI is also an effective number of actors. The grocery stage has HHI = 0.333, that is 3.01 effective actors, against 3.24 measured with entropy.

Entropy has been used as a concentration measure since Finkelstein and Friedberg (1967), Theil (1967) and Hart (1971). HHI and Shannon entropy are two members of the same family. HHI is e^(−H₂), where H₂ is the Rényi entropy of order 2. Shannon is order 1 (Rényi 1961; Hannah and Kay 1977). The order says how much weight the large actors get: the higher the order, the more weight.

**What does this say?** The theorem below says that HHI is never lower than e^(−H). This means that entropy always sees at least as many effective actors as HHI. A stage that is concentrated measured with entropy is therefore also concentrated measured with HHI.

**Theorem 3 (ordering).** For all share vectors, HHI ≥ e^(−H), with equality when the shares are equal. *Status: Lean (`hhi_ge_exp_neg_entropy`).*

It follows that e^H is never smaller than 1/HHI, the numbers-equivalent of HHI (Adelman 1969). Entropy thus sees *more* effective actors than HHI, because it gives the fringe more weight. A duopoly (50/50) has 2.00 effective actors in both measures. An actor with 72 % and ten at 2.8 % each has 3.45 with entropy, but 1.90 with HHI.

**What does this say?** If everyone can trade with everyone, the stages are independent. Then K is simply the sum of the entropies on each stage, and the probability that two units took exactly the same path is the product of the stages' HHIs.

**Theorem 4 (open access).** If all links are open, K is the sum of the stages' entropies, and the probability that two random units took the same path is the product of the stages' HHIs. *Status: Lean (`entropy_prod`, `path_hhi_mul`).*

*Example.* In the 2 × 2 example with open access, K = 0.673 + 0.693 = 1.366. The stages' HHIs are 0.52 and 0.50, so the probability of the same path is 0.26. That corresponds to 1/0.26 = 3.85 effective paths measured with HHI, against e^K = 3.92 measured with entropy.

**Why Shannon and not order 2 over paths.** The sum of p(ω)² over paths ("path HHI") looks like the natural generalisation. It nevertheless has two shortcomings:

- *It has no decomposition as in Theorems 1 and 2.* The grouping property behind the chain rule, together with symmetry and continuity, determines Shannon entropy up to a constant (Faddeev 1956). Only Shannon entropy thus splits neatly into stages. Jost (2007) shows the same for diversity: only Shannon can be split into independent alpha and beta components when the weights are unequal, and that is exactly the situation here.
- *It is not monotone under closure.* If the link between two small actors (shares of about 21 % on each stage: 21.2 and 21.4 %) is closed, both are forced to trade with the large one. Path HHI then falls from 0.442 to 0.420, and K falls from 1.036 to 0.977. Both fall, but the two measures point in opposite directions: a higher HHI means *more* concentration, while a higher K means *less*. A fall in path HHI therefore says the chain became less concentrated, while a fall in K says it became more concentrated. Converted to an effective number of paths, 1/HHI goes *up* from 2.26 to 2.38, while e^K goes *down* from 2.82 to 2.66. Path HHI thus says the chain gained effective paths, even though a path was closed. K gives the right direction, and K is monotone under closure without exception (Section 7). The Cournot index of Gans (2007, Proposition 2) contains such a path-HHI term, and it has the same shortcoming.

Shannon is therefore the backbone, and HHI enters through Theorem 3 and the markup bounds.

Path HHI is nevertheless never higher than the HHI of any single stage. Measured with HHI, the chain is thus never more concentrated than its least concentrated stage. *Status: Lean (`path_sq_le_marginal_sq`).*

## 4. Markup on a single stage

*This section links entropy to markup, that is, price above cost. The result is a lower bound: markup is at least this high. The bound holds in several common models of competition, so the user does not need to know exactly how the actors compete.*

**Markup and the Lerner index.** Markup is price minus marginal cost, P − c. The Lerner index is markup as a fraction of price, (P − c)/P. It is 0 under perfect competition and higher the more market power the actors have.

Entropy does not determine markup on its own. The share vectors (0.50, 0.25, 0.25) and (0.41, 0.41, 0.18) have the same entropy, but different HHI and different markup in all the models below. What entropy gives is a *lower bound* that holds across modes of competition.

### 4.1 The markup function in three models

The mode of competition is the assumption about how the actors compete. The paper uses three standard models:

- *Cournot*: the actors choose how much of an identical good to produce, and the price becomes the one that clears the market. ε is the price elasticity of demand.
- *Bertrand with logit demand*: the actors set prices on goods that differ somewhat. Each customer picks the good that gives the highest utility, where utility has a random, personal component. α is the price sensitivity: how quickly customers move to a competitor when the price rises.
- *Bertrand with CES demand*: as above, but customers respond to relative prices. σ is the elasticity of substitution: how easily customers switch between the goods.

In each model, an actor's markup is a function m of its own market share s.

| Mode of competition | Markup m(s) | Share-weighted average |
| --- | --- | --- |
| Cournot, homogeneous good, elasticity ε | Lerner = s/ε | HHI/ε, exact |
| Bertrand with logit demand, price sensitivity α | p − c = 1/(α(1 − s)) | at least 1/(α(1 − HHI)) |
| Bertrand with CES, elasticity of substitution σ | Lerner = 1/(σ − (σ − 1)s) | at least 1/(σ − (σ − 1)·HHI) |

*Status: Lean. The Cournot row is `cournot_lerner` and `cournot_hhi`, the logit row `logit_foc_common_markup` and the CES row `ces_foc_common_lerner`. For logit and CES it is also machine-proved that the first-order condition gives the best response when the rivals' prices are held fixed (`logit_best_response`, `ces_best_response`). For Cournot with constant elasticity it is machine-proved as well (`eq_best_response`, Appendix B.1). The Cournot result is Cowling and Waterson (1976). The logit and CES formulas are standard (Anderson, de Palma and Thisse 1992).* All three functions are increasing and convex in s.

That markup has this form is an assumption about the mode of competition. Dhyne, Kikkawa and Magerman (2022) find on Belgian data that markup rises with the supplier's share of the customer's purchases. Whether it rises ever faster (convexity) they do not test directly. They also find that markups depend on shares at the firm's own stage, not on shares further down the chain (Table D.13 in the online appendix). This supports measuring stage by stage.

*Increasing and convex* means that markup rises with the share, and that it rises ever faster the larger the share is.

### 4.2 The theorem robust to the mode of competition

**What does this say?** If large actors take a more than proportionally higher markup, as in all three models, the average markup on the stage is at least the markup an actor with share HHI would take. And because HHI ≥ e^(−H), it is also at least the markup an actor with share e^(−H) would take. The bound needs only the shape of m, not the rest of the model.

*Example.* The grocery stage under Cournot with ε = 2: the exact average Lerner index is HHI/ε = 0.333/2 = 0.166. The entropy bound is e^(−H)/ε = 0.308/2 = 0.154. The bound lies slightly below the exact number, as it should.

**Theorem 5.** Let the actor's markup be m(s), where m is increasing and convex on \[0, 1\]. Then the share-weighted average markup M is bounded below as follows:

```latex
M = \sum_i s_i\, m(s_i) \;\ge\; m(\mathrm{HHI}) \;\ge\; m\!\left(e^{-H}\right)
```

*Status: Lean (`markup_ge_of_convex`, `markup_ge_entropy_bound`).* The first inequality is Jensen's inequality: for a convex function, the average of the function values is at least the function of the average. The second follows from Theorem 3 and from m being increasing. Both are equalities when the shares are equal.

**What does this say?** If two actors merge, and the shares otherwise stay put, average markup rises and entropy falls. Both say that the stage has become more concentrated.

**Theorem 6 (merger).** If m is increasing, combining two shares raises the share-weighted markup at given shares, and it lowers entropy. *Status: Lean (`merger_raises_markup`, `merger_lowers_entropy`).*

### 4.3 What the theorems do not say

- **They are bounds, not equalities.** For the dominant actor with a fringe, the logit average is 2.86/α, the HHI bound 2.11/α and the entropy bound 1.41/α. The more skewed the shares, the further below actual markup the entropy bound lies.
- **Conduct determines the level.** Homogeneous Bertrand (m = 0) and full collusion (m = 1/ε regardless of share) are limiting cases where the theorems hold, but where concentration does not matter. The app must therefore state which conduct the numbers assume. Conduct can rarely be read off shares alone (Bresnahan 1989).
- **Shares are endogenous.** After a merger, the parties raise prices and lose share. Theorem 6 applies at given shares. For the equilibrium effect, Nocke and Schutz (2025) show that the market-power effect of a merger in logit, that is, the welfare effect without merger-specific synergies, is to leading order the naive HHI change: −α·ΔCS ≈ ΔHHI, with shares of total demand. In CES the proportionality factor is (σ − 1)/σ, not 1. For logit, Appendix B.2 gives exact bounds: the loss is at least ΔHHI/(1 + 2(S\_a + S\_b)). The approximation is good only when *all* shares are small, the rivals' included. Simulation with this paper's model gives a ratio of the approximation to the exact loss of 0.99 for two actors at 1 % each and 0.85 for two at 10 % each. With four rivals at 20 % each, the ratio is 0.78, even though the parties have only 5 % each. The approximation thus understates the loss, more so the larger the merger and the larger the rivals. Except for small mergers in fragmented markets, the equilibrium should be simulated (Appendix B).

## 5. Markup through the chain

*This section moves from one stage to the whole chain. The main point: vertical bindings raise the markup bound even when no share changes, and a single aggregate for the chain can hide a bottleneck. The app therefore always shows the number per stage.*

### 5.1 Double marginalisation

**What does this say?** When each stage adds its own margin, the margins stack on top of each other, and the final price becomes higher than if the chain were one company. Each stage with few actors cuts the quantity a little more. Because the effects multiply, the logarithm of the price becomes a *sum* over the stages. That is what makes it meaningful to split K stage by stage.

When each stage takes its margin, the margins pile up (Spengler 1950). With linear demand P = a − bQ, n\_t identical actors on stage t and Cournot on each stage (Greenhut and Ohta 1979), the quantity is

```latex
Q = \frac{a-c}{b}\;\prod_{t=1}^{T}\frac{n_t}{n_t+1}
```

*Status: Lean for T stages (`successive_cournot_T`).* Each stage scales the quantity down by n/(n+1). An integrated chain with n actors has only one such factor (`integrated_cournot`), and each extra stage lowers the quantity strictly (`chain_factor_succ_lt`, `chain_factor_lt_integrated`).

*Example.* Two stages with 3 and 4 actors give the factor 3/4 · 4/5 = 0.60. One integrated chain with 4 actors gives 4/5 = 0.80. A lower factor means lower quantity and a higher price.

The general form needs no demand model. Count the stages from the consumer. Stage t sells at the price p\_t and buys its input at p\_(t+1), so p\_0 = P is the final price and p\_T = c is the cost at the top stage. If stage t takes the Lerner index L\_t < 1, then p\_(t+1) = p\_t·(1 − L\_t). The price ratio is then a product, and its logarithm is at least the sum of the Lerner indices:

```latex
\frac{P}{c} = \prod_{t}\frac{1}{1-L_t}, \qquad \ln\frac{P}{c} \;\ge\; \sum_{t} L_t
```

*Status: Lean (`price_chain_lerner`).* The chain's markup is thus *additive over stages* in logs, however the stages compete. This is what makes a stage-by-stage decomposition of K meaningful.

With constant demand elasticity ε and n\_t equal-sized actors on stage t, L\_t = HHI\_t/ε, with HHI\_t = 1/n\_t. This requires HHI\_t/ε < 1. Then

```latex
\frac{P}{c} = \prod_{t=1}^{T}\frac{1}{1-\mathrm{HHI}_t/\varepsilon}, \qquad \ln\frac{P}{c} \;\ge\; \sum_{t=1}^{T}\frac{\mathrm{HHI}_t}{\varepsilon}
```

*Status: Lean for T symmetric stages (`isoelastic_chain_T`).* The product formula is exact only when the actors on each stage are equal-sized. With unequal shares, the general form above applies.

### 5.2 From customer-facing entropy to markup

**Assumption.** The suppliers on stage t compete for each customer on stage t+1 separately, with shares equal to the customer's supplier portfolio in the structural coupling. Prices are linear: each unit is sold at the same price, with no fixed fee. The assumption of customer-by-customer competition is the model in Dhyne, Kikkawa and Magerman (2022), who also give empirical support for it. Theorem 7 is therefore an entropy bound on a known measure, not a new markup model.

**Customer-facing HHI.** Each customer has its own HHI, computed from how much it buys from each supplier. Customer-facing HHI is the average of these, weighted by the customers' volume.

**What does this say?** Under Cournot, the average Lerner index on a stage equals customer-facing HHI divided by the elasticity. It is at least e^(−h\_t)/ε. The important part is the last term in the formula: e^(−h\_t) = e^(−H\_t)·e^(I\_t). Bindings do not change the shares (H\_t), but they raise I\_t, and then the bound is multiplied by e^(I\_t). Stronger bindings thus give a higher markup floor.

*Example.* In the 2 × 2 example with open access, both chains face the same portfolio (60/40), so customer-facing HHI is 0.52. If L2 refuses to supply X, X has HHI 1 and Y HHI 0.68, and customer-facing HHI is 0.84. With ε = 2, the average Lerner index on the supplier stage rises from 0.26 to 0.42. The entropy bound rises from e^(−0.673)/2 = 0.255 to e^(−0.250)/2 = 0.389, a factor of e^(0.423) = 1.53.

**Theorem 7 (the stage bound).** Under Cournot with elasticity ε\_t, the average Lerner index on stage t is

```latex
\bar L_t \;=\; \frac{\mathrm{HHI}^{\text{kunde}}_t}{\varepsilon_t} \;\ge\; \frac{e^{-h_t}}{\varepsilon_t} \;=\; \frac{e^{-H_t}\,e^{I_t}}{\varepsilon_t}
```

where customer HHI (HHI-kunde) is the customer-weighted average of HHI in each customer's supplier portfolio. *Status: Lean (`cond_concentration_bound` with `hhi_ge_exp_neg_entropy`).*

The last equality is the point. Vertical bindings do not change H\_t, but they increase I\_t, and the bound scales with e^I. A binding with I = ln 2 doubles it.

For a general markup function m\_t that is increasing and convex, the bound is m\_t(e^(−h\_t)). *Status: follows from Theorems 5 and 7; not machine-proved as a single theorem.*

**Remark (sales weighting).** Customer-facing HHI can also be read from the supplier's side. It is the sales-weighted average of the suppliers' shares of the customers' purchases. Dhyne, Kikkawa and Magerman (2022) use the same shares, but weighted by the customers' purchases. The two averages are equal only when I\_t = 0. With bindings, the sales-weighted one is larger. It is the right weight for the average Lerner index, because the stage's Lerner index is a sales-weighted average of the Lerner indices per link.

**Remark (nested CES).** Under Cournot with nested CES demand, where σ is the substitution between suppliers and ρ between product groups, the average Lerner index on the stage is exactly 1/σ + (1/ρ − 1/σ)·customer HHI (Dhyne, Kikkawa and Magerman 2022, Appendix E.2.1; the form is Atkeson and Burstein 2008). Theorem 7 is the limiting case σ → ∞, and the entropy bound holds for the whole family when 1/ρ > 1/σ.

**What does this say?** Adding up the stage bounds for all stages gives a bound that depends only on K. It is a floor for the whole chain. The floor is sharp only when all stages are equally concentrated.

**Theorem 8 (the K-markup bound).** With a common elasticity ε, the sum of the stages' Lerner indices is bounded by K alone:

```latex
\sum_{t=1}^{T}\bar L_t \;\ge\; \frac{1}{\varepsilon}\sum_{t=1}^{T} e^{-h_t} \;\ge\; \frac{T}{\varepsilon}\,e^{-K/T}
```

*Status: Lean (`chain_amgm`).* Equality requires all stages to be equally concentrated. The last inequality is the inequality between the arithmetic and geometric means. Like Theorem 7, the theorem assumes linear prices. With efficient contracts, for example two-part tariffs, upstream concentration does not affect the final price (Gans 2007; Section 6.5).

*Example.* In the 2 × 2 example with L2's refusal to supply and ε = 2, h₁ = 0.250 and h₂ = 0.693. The exact sum of Lerner indices is (0.84 + 0.50)/2 = 0.67. The stage bounds give (0.779 + 0.500)/2 = 0.639. The K bound gives (2/2)·e^(−0.943/2) = 0.624.

### 5.3 The bottleneck

**What does this say?** Two chains can have the same K, but one of them can have a stage with almost only one actor. That stage takes a high margin, and the K bound in Theorem 8 does not see it. The table shows this with ε = 2:

| Actors per stage | K (nats) | Σ HHI\_t/ε (exact sum of Lerner) | K bound (floor from Theorem 8) |
| --- | --- | --- | --- |
| (3, 4) | 2.485 | 0.292 | 0.289 |
| (2, 6) | 2.485 | 0.333 | 0.289 |
| (12, 1) | 2.485 | 0.542 | 0.289 |
| (4, 4, 4) | 4.159 | 0.375 | 0.375 |
| (2, 8, 4) | 4.159 | 0.438 | 0.375 |

The bound in Theorem 8 is loose when the stages differ: it then lies well below the exact sum. The same K can hide a bottleneck. The app should therefore always show h\_t per stage, and use K as the aggregate. The stage bound in Theorem 7 is the sharp one; the chain bound in Theorem 8 is the floor beneath it.

## 6. Mergers, integration and exclusivity

*This section applies the results to the cases an authority meets: horizontal mergers, vertical acquisitions, exclusive dealing and refusal to supply. It shows what the K-index captures that HHI does not see, and where the K-index does not decide the case on its own.*

The examples use the three-stage chain in Section 10: raw material (50/30/20 %), distribution (40/30/20/10 %) and retail (40/35/25 %), with ε = 2.

### 6.1 Horizontal merger

*A horizontal merger is a combination of two actors on the same stage.*

If two actors with shares a and b merge, the stage's HHI rises by 2ab (`merger_hhi`), markup rises and entropy falls (Theorem 6). If distributors 3 and 4 (20 % and 10 %) merge, HHI rises by 0.040, that is 400 points, and h₂ falls by 0.191 nats. Both say that the stage becomes more concentrated: the effective number of distributors goes from 3.33 to 2.94 measured with 1/HHI, and from 3.60 to 2.97 measured with e^h.

**Why ΔHHI and not ΔK.** The two measures respond differently to small mergers. The fall in entropy is of first order in the shares: it is proportional to the shares. The HHI increase and the welfare effect are of second order: they are proportional to the product of the shares. For two actors at 1 % each, the fall in entropy is therefore 76 times the exact welfare loss, both measured in nats.

**Horizontal mergers are therefore assessed with ΔHHI on the stage, not with ΔK.** Monetary amounts and price effects are computed with merger simulation (Appendix B).

### 6.2 Vertical integration without closure

*Vertical integration means that an actor acquires an actor on another stage of the same chain.*

If a raw-material actor acquires a distributor, and both continue to trade with everyone, the access matrix is unchanged. Then the structural coupling, K and all h\_t are unchanged. The K-index does not penalise the integration.

Markup *falls*, because the internal supply no longer carries a margin. If two whole stages with (3, 4) actors are integrated into one with 4, the price margin (P − c)/(a − c) falls from 0.40 to 0.20 in the linear model. The app should show this as a separate credit: the share of volume that flows internally, times the margin on the stage.

When only one actor integrates, the net effect is ambiguous (Salinger 1988). That is a result from the literature that the K-index does not override.

The conclusion that markup falls holds for the model with linear prices. In Gans's (2007) bargaining model, integration of a net supplier raises his vertical HHI, even without closure. Moresi and Salop (2021) find downstream pricing pressure from a vertical merger even without closure, and Kadner-Graziano (2025) shows that vertical mergers can raise prices without closure. The K-index does not see such effects. It is a known type II risk (Section 8.3).

### 6.3 Exclusive dealing and refusal to supply

Bindings put zeros in the access matrix. The shares stay put, so stage-wise HHI sees nothing. The K-index sees them through I₁ and h₁. Gans's VHHI sees the binding only when it is ownership, not when it is a contract. Finkelstein and Friedberg (1967) let an entropy measure fall under vertical binding by a stipulated rule. In the K-index the fall follows from the model, because h\_t = H\_t − I\_t. In the table, I₁, e^(−h₁) and customer HHI rise as the bindings tighten, while h₁, K and e^K fall. All six say the same thing: more concentration.

| Scenario | I₁ | h₁ | e^(−h₁) | Customer HHI, stage 1 | K | e^K |
| --- | --- | --- | --- | --- | --- | --- |
| Open access | 0 | 1.030 | 0.357 | 0.380 | 3.390 | 29.7 |
| A: distributor 1 buys only from raw-material actor 1 | 0.423 | 0.607 | 0.545 | 0.633 | 2.967 | 19.4 |
| B: raw-material actor 1 refuses to supply distributors 3 and 4 | 0.274 | 0.755 | 0.470 | 0.543 | 3.116 | 22.5 |

**How to read the table.**

- *Scenario A.* The chain loses a third of its effective paths (from 29.7 to 19.4). Customer-facing HHI on the raw-material stage rises from 0.38 to 0.63.
- *Scenario B.* Distributors 3 and 4 face only two suppliers (their customer-facing HHI rises from 0.38 to 0.52). Their input cost is pushed up. That is "raising rivals' costs" (Ordover, Saloner and Salop 1990) expressed in the K-index.

Foreclosure theory is surveyed in Hart and Tirole (1990) and Rey and Tirole (2007).

### 6.4 Vertical acquisition with closure

*Here two effects pull in opposite directions: the margin falls because some volume flows internally, while the rivals lose access. The app must show both.*

Take scenario A as an acquisition in which raw-material actor 1 acquires distributor 1, and the distributor thereafter buys only internally.

| Effect | Before | After |
| --- | --- | --- |
| Average margin on the raw-material stage (Lerner, Cournot) | 0.190 | 0.117 |
| Rivals' customer-facing HHI (distributors 2–4) | 0.380 | 0.389 |
| Volume on links that are closed | 20 % | 0 |

The margin on the stage *falls*, because 40 % of the volume now flows internally without margin, and the rivals barely face higher concentration. At the same time, raw-material actors 2 and 3 lose access to 40 % of the market. The access loss is (1/α)·ln(1 − 0.20) = −0.223/α at fixed prices (Section 7). The minus sign shows that consumer surplus falls.

The K-index thus does not decide the case on its own. It shows the two sides of the scale with numbers from the same data. The trade-off itself belongs in case tools such as vGUPPI (Moresi and Salop 2013), dHHI (Moresi and Salop 2021) and bargaining-based simulation (Sheu and Taragin 2021). Moresi and Salop (2013) argue that such incentive measures are more informative than structural measures such as HHI. The K-index requires no margins, diversion ratios or market definition beyond the stages, and it can measure closure that has already happened. It does not replace the incentive measures in a merger case.

### 6.5 Upstream consolidation: countervailing power and the threat of closure

*This section shows what happens when many small suppliers merge against a few large buyers: who gains power, and who can threaten to shut others out.*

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

**What K adds.** Under open access, K falls by exactly as much as the entropy on the stage, here 1.96 nats. K thus says nothing new about the merger itself.

What K and h\_t capture better than ΔHHI is *gradual* consolidation. If one actor buys 49 bakeries one after another, each purchase raises HHI by between 2 and 98 points. No single step crosses a threshold of 100, but the total is 2,450. The app should therefore show level and development over time, not just the latest change.

**Countervailing power.** Every link has two sides (Section 7.3). Before the merger, power lies with the chains: buyer HHI 0.333 against seller HHI 0.010. A higher HHI on one side means more power on that side. Afterwards, the link is close to balanced. The app shows both numbers, so that one can see whether a merger creates new power or evens out an imbalance (Galbraith 1952).

Whether the evening out benefits consumers is not decided by the K-index. The answer depends on the model:

- *Linear prices and Cournot on each stage*, as in Section 5: one more margin is added, and the retail price rises.
- *Bargained linear input prices*: the structure on both sides affects input prices and hence the retail price (Horn and Wolinsky 1988). Greater concentration among the chains lowers the retail price only when the chains are very close substitutes (Dobson and Waterson 1997).
- *Efficient contracts, for example two-part tariffs* (a fixed fee plus a price per unit): the merger shifts surplus from the chains to the bakeries without the retail price changing.

*Status: the first two results are from the literature. The last is a standard property of efficient contracts in simple models, not a result in the two papers.*

**The threat of closure.** Concentration also increases the ability to shut others out. Two simple measures follow from the model:

- **Largest possible access loss.** An actor with share s can at most close links with mass s. The access loss is then at most (1/α)·ln(1/(1 − s)), by Theorem 10. Here the loss is written as a positive number. For a bakery with 1 %, it is 0.010/α. For the merged one, it is 0.693/α.
- **Indispensability.** Supplier i and customer j are mutually locked in when s\_i + c\_j > 1, where c\_j is the customer's share of its stage. Then the other suppliers cannot cover the customer's volume, and the other customers cannot absorb the supplier's. The merged bakery and the largest chain have 0.50 + 0.435 = 0.935, just below the threshold.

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

No share has changed, and half of the paths are gone. The harm is not where a seller-power analysis looks: the other chains still have 56 bakeries to choose from. It lies on the *buyer side*. The bound bakeries have one customer, and the buyer HHI the bakeries face has doubled, from 0.333 to 0.690.

**Why the demand is credible.** The dependence is asymmetric from the outset. For a bakery with 1 %, the largest chain is 43.5 % of the market. For the chain, the bakery is 1 % of supply. It is this asymmetry that makes the demand credible. Many small suppliers may also accept exclusivity individually even though they lose from it collectively.

*Status: analogy to the literature. Rasmusen, Ramseyer and Wiley (1991) and Segal and Whinston (2000) show the mechanism for many small buyers that bind themselves to one seller; here the roles are reversed. The asymmetry as a source of credibility is not a result in the two papers.*

The app should therefore show the dependence on each link in both directions, s\_i and c\_j, together with seller and buyer HHI. The merger of bakeries further up changes exactly this ratio, from 1 : 43.5 to 50 : 43.5.

### 6.6 Closure potential: the threat expressed in K

*The threat can be measured in the same unit as the K-index. The question is how much a single actor* can *lower K by closing its own links.*

**Binary entropy.** Λ(s) is the entropy of a yes/no question where "yes" has probability s: "did the unit pass through this actor?". It is 0 when s = 0 or s = 1, and largest, ln 2 = 0.693, when s = 50 %.

**What does this say?** An actor that closes its own links can at worst split the chain in two: its own silo and the rest. It cannot do more than that on its own towards one adjacent stage. The fall in K is then at most Λ(s). In the theorem, ΔK is the change after minus before, so −ΔK is the size of the fall.

*Example.* In the 2 × 2 example, L2 (40 %) closes the link to X. K falls by 0.423. The closure potential is Λ(0.4) = 0.673, so L2 has used 63 % of its potential.

**Theorem 16 (closure potential).** Let an actor have share s on its stage. Whichever of its own links towards one adjacent stage it closes, K falls by at most the binary entropy of the share:

```latex
-\Delta K \;\le\; \Lambda(s) \;=\; -s\ln s - (1-s)\ln(1-s)
```

with equality exactly when counterparties with combined share s are bound entirely to the actor, so that the chain splits into the actor's silo and the rest.

> **Proof.** If only links in the actor's own row are closed, all other actors on the stage have the same distribution over counterparties in the structural coupling. The counterparty then depends on the stage only through the question "is it this actor or not", a variable with entropy Λ(s). The mutual information cannot exceed that.

*Status: Lean. closure\_potential covers couplings where the other actors have a common distribution over counterparties, and closure\_potential\_maxent covers any coupling with maximum entropy (Appendix A). Checked numerically on 1,560 random cases.*

| Actor | Share | Closure potential Λ (nats; largest possible fall in K) | Largest share of paths that can be removed, one adjacent stage |
| --- | --- | --- | --- |
| One small bakery | 1 % | 0.056 | 5 % |
| Bunnpris | 3.3 % | 0.145 | 13 % |
| Rema | 23.9 % | 0.550 | 42 % |
| Coop | 29.2 % | 0.604 | 45 % |
| NorgesGruppen | 43.5 % | 0.685 | 50 % |
| Merged bakery | 50 % | 0.693 | 50 % |

The last column is 1 − e^(−Λ): how large a part of the effective paths disappears when K falls by Λ.

Three properties make the measure useful:

- **It is symmetric.** The same formula applies to buyer and seller. The exclusivity demand from the largest chain in 6.5 uses the full potential: I = 0.685.
- **It is largest at 50 %.** Towards one adjacent stage, an actor can never more than halve the number of effective paths on its own. An actor in the middle of the chain can close in both directions and then has up to twice the potential.
- **It gives a utilisation rate.** The ratio between the actor's actual contribution to I and the potential Λ(s) says how much of the threat has been realised. It can be tracked over time.

The merger of bakeries moves the potential on the supplier side from 0.056 to 0.693, that is, to the same level as the chains'. That is the countervailing power from 6.5 expressed in K.

**Remark (dHHI).** In the symmetric case, Moresi and Salop's dHHI is proportional to s(1 − s). It is an order-2 measure on the same yes/no split ("did the unit pass through the silo or not"), namely one minus the HHI of the split, divided by two. Λ(s) is the Shannon measure, of order 1, on the same split. The share s is nevertheless not the same. In dHHI it is the downstream partner's share, in Λ the closing actor's. The measures rank cases alike only when the silo is symmetric.

## 7. The access channel

*Markup is one channel. The other is the value of* having *the paths: more real alternatives give better matches and lower expected cost, even when margins are unchanged. This section turns that value into NOK, and shows how much a closure costs.*

### 7.1 Logit over paths

**The model in words.** Each path ω has an average net utility δ\_ω for the buyer. In addition, each buyer has a random, personal component for each path. The buyer chooses the path with the highest total utility. When the random component follows a particular distribution (Gumbel), the choice probabilities become a *logit* formula, and the expected utility of being able to choose becomes the log-sum below. α is the price sensitivity, and 1/α converts utility into NOK.

**What does this say?** Consumer surplus splits exactly into two: the average utility of the paths actually used, plus K/α. K/α is the value of having many paths to choose from. Entropy is thus not just an indicator of welfare, but part of it.

*Example.* If four paths have the same δ, each is chosen with probability 1/4. Then K = ln 4 = 1.386, and the value of the choice is 1.386/α NOK per purchase.

Let the net utility of path ω be δ\_ω plus a Gumbel shock with scale 1/α. Consumer surplus is the log-sum.

**Theorem 9 (exact decomposition).**

```latex
CS = \frac{1}{\alpha}\ln\sum_{\omega} e^{\alpha\delta_\omega} \;=\; \mathbb{E}_p[\delta] + \frac{K}{\alpha}
```

*Status: Lean (`logsum_decomposition`). The log-sum formula for consumer surplus is Small and Rosen (1981).* Entropy is here a component of welfare, not an indicator of it. The same structure holds in CES with α replaced by σ − 1.

**What does this say?** If paths that carried a share q of purchases are closed, and prices do not change, consumer surplus changes by (1/α)·ln(1 − q) per purchase. The number is negative: buyers lose (1/α)·ln(1/(1 − q)). The loss is zero when q = 0 and grows quickly as q approaches 1.

*Example.* In the 2 × 2 example with open access, the link from L2 to X carries q = 0.4 · 0.5 = 0.20 of the volume. If it is closed, the change at fixed prices is (1/α)·ln 0.8 = −0.223/α per purchase, that is, a loss of 0.223/α.

**Theorem 10 (closure).** If paths carrying probability mass q are closed, the change at fixed prices is

```latex
\Delta CS = \frac{1}{\alpha}\ln(1-q)
```

*Status: Lean (`closure_formula`, `closure_CS`).* Here q is measured against total demand, including the outside option.

When prices adjust, the answer depends on what is closed. If whole actors are shut out, the loss is at least as large (Theorem 17). If only part of an actor's product range is closed, it can be smaller (Theorem 18).

**What does this say?** When a whole actor disappears, buyers lose not only the paths that actor had. The remaining actors also face less competition and raise their prices. The loss is therefore at least as large as at fixed prices. The fixed-price number is a lower bound on the loss. In the theorem this reads ΔCS ≤ (1/α)·ln(1 − q). Both sides are negative, so the inequality says that ΔCS lies at least as far below zero.

**Theorem 17 (closure with price response).** Assume Bertrand competition with logit demand, an outside option and constant marginal costs. Each actor can own several products (paths). If the entire product range of one or more actors is removed, and they had choice mass q before the change, the change in consumer surplus in the new equilibrium is

```latex
\Delta CS \;\le\; \frac{1}{\alpha}\ln(1-q)
```

with strict inequality when q > 0 (at least one removed actor has products) and at least one remaining actor has products. The same holds for CES-Bertrand, with α replaced by σ − 1 and ΔCS by the change in ln utility.

*Status: Lean. For logit: `closure_price_response_logit` (the inequality), `closure_price_response_logit_strict` and `closure_CS_logit` (the strict inequality), and `closure_price_level` (the same claim computed from the prices). For CES: `closure_price_response_ces` for the aggregate, and `closure_welfare_ces` and `closure_cv_ces` for the change in log utility and in kroner. That the aggregate equation follows from the prices is `ces_price_level_aggregate` (Section 7.5). Steps 1–3 in Section 7.5 are also Lean. That the first-order conditions give the best response is known from the literature (Caplin and Nalebuff 1991; Nocke and Schutz 2018) and machine-proved with the rivals' prices fixed (`logit_best_response`, `ces_best_response`). Checked numerically on 400 random cases, both logit and CES (`fusjonssimulering.py`, part 3).*

**What does this say?** If only part of an actor's product range is removed, two effects pull against each other. The rivals raise their prices, which increases the loss. But the actor itself may lower the prices on what it has left, to keep its customers, which reduces the loss. For small actors the first effect dominates; for large ones the second can. There is then no one-sided bound, and the app must compute the loss with the merger simulation.

**Theorem 18 (partial closure).** In the same model: if a fraction τ ∈ (0, 1] of actor f's product range is removed (measured in type, T\_f → (1 − τ)·T\_f, see Section 7.5), consumer surplus falls strictly. At τ = 0,

```latex
\alpha\,\frac{dCS}{d\tau} \;=\; -\,S_f\,\frac{1-D_f}{1-\Phi}, \qquad D_g=\frac{S_g}{S_g+(1-S_g)^2}, \qquad \Phi=\sum_g S_g D_g
```

where S\_g are the shares of total demand. At fixed prices the rate is −S\_f. The factor (1 − D\_f)/(1 − Φ) is above 1 for small actors, where the rivals' price increase dominates, and can be well below 1 for large ones, where the actor's own remaining products are priced down.

*Example.* With S₀ = 0.10 and four actors with shares of total of 5, 30, 25 and 30 %, the rate for the smallest is −0.068 against −0.050 at fixed prices. With 60, 10, 10 and 10 %, the rate for the largest is −0.256 against −0.600. The rates are negative, and a number further from zero means a larger loss. Closure by the small actor thus costs more than the fixed-price number says, and closure by the large actor less.

*Status: Lean. `partial_closure_CS_logit` shows that CS falls strictly. `partial_closure_marginal` shows the marginal formula, and the proof shows along the way that 𝒜(τ) is differentiable (`hasDerivAt_attr_A`, `hasDerivAt_attr_T`). `Phi_lt_one` shows that Φ < 1. The formula is also checked numerically (`fusjonssimulering.py`, part 3).* With partial closure there is therefore no one-sided bound. The app then computes the loss exactly with the merger simulation in Appendix B (remove τ of the type, solve the equilibrium again), and labels the number as a model estimate.

**What does this say?** Closing links can never increase K. And from open access, K falls by at least −ln(1 − q).

*Example.* In the 2 × 2 example, q = 0.20 and −ln 0.8 = 0.223. K falls by 0.423, which is more than 0.223.

**Theorem 11 (structural monotonicity).** Closing links can never increase K, because the maximum is taken over a smaller set. And from open access, the fall in K is at least −ln(1 − q). *Status: Lean (`structural_monotone` for the first part, `kl_ge_neg_log_mass` for the inequality).*

**Consequence for monetary amounts.** Closure losses are computed with ln(1 − q), never with ΔK/α. In the scenario with full refusal to supply from earlier drafts, K falls by 0.693, while the fixed-price loss is −ln(1 − q) = 0.288. Both are written here as positive numbers. ΔK is an upper measure of rerouting, not a welfare estimate. Theorem 17 makes (1/α)·ln(1 − q) a bound when whole actors are shut out. It does not make ΔK/α a bound.

### 7.2 Two interpretations of the shock

The random component in the logit model can be understood in two ways:

- **Taste.** The consumer values variety. This fits the retail stage and differentiated goods.
- **Procurement match.** Each link has a random cost or quality draw, and the buyer picks the best. The log-sum is then the expected delivered cost, and K/α is the cost gain from route diversity. This fits intermediate stages with homogeneous goods, and is the model in Eaton and Kortum (2002) and Antràs and de Gortari (2020).

For homogeneous intermediate goods without variation in draws, the access value is small, and the markup channel in Section 5 carries the assessment.

### 7.3 Buyer power

*Everything above can be read in mirror image: not only how many suppliers the customers have, but how many customers the suppliers have.*

The chain rule can just as well be read downwards. With g\_t as the entropy of customer choice as the suppliers on stage t face it, K is the sum of the first stage's entropy and all g\_t.

Under Cournot oligopsony (a few buyers that choose how much to buy), the price markdown is buyer HHI divided by the supply elasticity, and Theorems 5–8 apply mirrored. The same K thus gives both seller power (upwards) and buyer power (downwards). Fishers' choice between landing stations is a possible example. The sum of the two readings is Ulanowicz's overhead (the remark in Section 3.1).

The mirroring is a theoretical result. Dhyne, Kikkawa and Magerman (2022, footnote 12) found no support for buyer power on Belgian data, and the theoretical channel is in their Appendix E.1. A pre-registered test on Norwegian first-hand sales of whitefish 2008–2021 also found that the price a vessel receives does not fall with the buyer's share or with the buyer-facing HHI (`docs/forskning/sluttsedler_resultater.md`). The stage has minimum prices set by the sales organisations, so the result applies to a regulated stage. The app shows buyer HHI, but the paper does not claim that the channel is empirically important.

### 7.4 Three levels and identification

*This section is for those who will use flow data. It shows how the app can estimate how impeded each link is, from how much actually flows on it, and what must be assumed for the estimate to be unique.*

| Level | Data | Measures |
| --- | --- | --- |
| Structural | shares and open/closed | what is possible |
| Friction | shares and estimated A between 0 and 1 | what the impediments permit |
| Realised | actual volume flows | what happens |

With the same shares, structural K is always the largest, because it is the maximum over all permitted couplings. The other two have no fixed ordering between them.

**The friction coupling.** When links can be partly impeded, we replace "largest entropy" with "closest to the access matrix". The distance is measured with the KL divergence (Kullback–Leibler), a standard measure of how different two distributions are.

If A is an access matrix with values in \[0, 1\], the coupling at the friction level is the one that minimises

```latex
\mathrm{KL}(P\,\|\,A) = \sum_{ij} P_{ij}\ln\frac{P_{ij}}{A_{ij}}
```

among couplings with the shares as row and column sums and zero where A is zero. If A is binary, it is the structural coupling. With A\_ij = e^(−α·c\_ij), this is an entropy-regularised transport problem (Galichon 2016).

**What does this say?** Part (a) says that the app can recognise the correct friction coupling by its form alone: if it has product form and correct sums, it is correct. Part (b) gives the economic interpretation: an impeded link acts as an extra cost c\_ij in NOK per unit, and A\_ij = e^(−α·c\_ij).

**Theorem 19 (friction coupling).** (a) If a permitted coupling has the form P\_ij = u\_i · A\_ij · v\_j with positive u and v, it minimises KL(· ‖ A) among all permitted couplings, and no other coupling does. (b) Let the net utility of a path be additive over stages, with link cost c\_ij in NOK, and let the choice of path be logit with price sensitivity α. Then the coupling between two adjacent stages has the form in (a) with A\_ij = e^(−α·c\_ij).

> **Proof.** (a) Let Q be permitted. Because ln P\_ij = ln u\_i + ln A\_ij + ln v\_j, and Q and P have the same row and column sums, Σ (Q\_ij − P\_ij)·ln P\_ij = Σ (Q\_ij − P\_ij)·ln A\_ij. Hence KL(Q ‖ A) − KL(P ‖ A) = Σ Q\_ij ln(Q\_ij/P\_ij), which is non-negative and zero only when Q = P (Gibbs' inequality). (b) The probability of path ω is proportional to e^(α·δ\_ω), and δ\_ω is a sum of stage terms and link terms. Summing out all other stages leaves a factor that depends only on i, the factor e^(−α·c\_ij), and a factor that depends only on j. ∎

*Status: Lean (`friction_coupling_min_kl` for (a), `logit_product_form` for (b)). A2 is the binary special case (`product_form_max_entropy`). The result is known: (a) is the I-projection of Csiszár (1975), and (b) is the structure of gravity models and of Choo and Siow (2006). Here it is machine-proved.*

Theorem 19 makes the friction level as verifiable as the structural one: the app runs Sinkhorn with A instead of B, and accepts the answer only when it has product form and correct sums. Part (b) gives the interpretation: −ln A\_ij/α is the wedge cost on the link in NOK per unit, relative to the anchors below. The lower A\_ij, the higher the wedge cost.

**Inputs for estimation.**

- Observed flows F\_ij ≥ 0 from actor i on stage t to actor j on stage t + 1, for one period and in the same measurement basis as the shares.
- The access matrix B (open/closed), with dead links removed (Appendix A.2).
- A set of *anchor links* assumed to be frictionless, A\_ij = 1: for example intra-group links, undisputed links, or links where prices are known to be equal.

**What does this say?** The flows alone do not tell how impeded each link is. An actor may sell little because it is small, or because its links are impeded, and the flows do not distinguish the two. What the flows do determine are the *cross-ratios*: how much more i sells to j than to l, compared with how much more k sells to j than to l. To get from cross-ratios to the whole of A, we must assume that some links are frictionless (the anchors), and the anchors must be connected.

**Theorem 20 (identification).** Let P = F/ΣF, and assume that P has the form u\_i · A\_ij · v\_j with u, v > 0 on the links with positive flow. Then:

(a) The cross-ratios are determined by the flows alone, without anchors:

```latex
\frac{A_{ij}\,A_{kl}}{A_{il}\,A_{kj}} \;=\; \frac{P_{ij}\,P_{kl}}{P_{il}\,P_{kj}}
```

(b) A is determined by P up to A\_ij → ρ\_i · A\_ij · κ\_j with positive ρ and κ.

(c) Let the *anchor graph* be the bipartite graph with the actors on the two stages as nodes and the anchor links with positive flow as edges. If A = 1 is set on the anchors, A is uniquely determined on all links with positive flow if the anchor graph is connected and reaches all active actors on both stages. If the graph has c components, A is still uniquely determined on links within each component. On links between components, A is determined only up to c − 1 free factors.

> **Proof.** (a) is Theorem A3. (b): two factorisations u · A · v = u′ · A′ · v′ give A′\_ij = (u\_i/u′\_i) · A\_ij · (v\_j/v′\_j). (c): write a = ln u and b = ln v. Each anchor gives the equation a\_i + b\_j = ln P\_ij. Along a path in the anchor graph, one value determines the next, so in a connected graph a and b are determined up to (a + k, b − k). That constant drops out in A\_ij = P\_ij · e^(−a\_i − b\_j). If the graph has c components, k can be chosen separately in each. Links within a component do not notice the choice. A common constant for all components changes nothing either, so there are c − 1 free factors, and they change A only on the links between components. ∎

*Status: (a) Lean (`cross_ratio_invariant`); (b) Lean (`factorization_scaling`); (c) Lean (`anchor_identification` for a connected anchor graph, `anchor_components` and `anchor_components_realizable` for several components). Lean shows the uniqueness. Existence is treated below.* The results are known. The cross ratios and identification up to row and column scaling are Goodman (1968). The normalisation corresponds to "multilateral resistance" in Anderson and van Wincoop (2003). Identification within connected components is known from Abowd, Kramarz and Margolis (1999). The contribution here is the application to closure in value chains and the test of the anchor assumption.

**When does the normalisation exist?** The equations a\_i + b\_j = ln P\_ij are one per anchor. With more anchors than in a tree, there are more equations than unknowns, and they do not always have a solution. The answer is this: if the anchor graph is connected, a and b exist if and only if the cross-ratio around every cycle in the anchor graph is 1. If the anchor graph is a spanning tree, they always exist. With the normalisation, Â\_ij = P\_ij · e^(−a\_i − b\_j) = 1 on every anchor.

> **Proof.** Write φ(i) = a\_i for the sellers and φ(j) = −b\_j for the buyers. The anchor equation becomes ln P\_ij = φ(i) − φ(j). *Only if:* go round a cycle in the anchor graph, with sign + from seller to buyer and − back. The sum of ln P telescopes to φ(start) − φ(end) = 0. The sum is the logarithm of the cross-ratio around the cycle, so the cross-ratio is 1. This direction holds in any graph. *If:* choose a spanning tree. The map (a, b) ↦ (a\_i + b\_j) on the tree's edges has kernel {(k, −k)}, of dimension 1. Its image then has dimension n + m − 1, as many as the edges of the tree, so the equations on the tree always have a solution. An anchor (i, j) outside the tree closes a cycle together with the tree path from j to i. The sum around that cycle is ln P\_ij − a\_i − b\_j, and it is 0 by assumption. So the equation also holds on (i, j). ∎

The "if" direction requires the anchor graph to be connected. If it has several components, the argument can be applied in each component separately, but this is not formalised. *Status: Lean (`normalisation_iff_cycles` and `anchor_normalisation_iff` for a connected graph, `closedWalk_sum_zero` for "only if" in any graph, `tree_normalisation` and `anchor_tree_normalisation` for the tree, `normalised_A_anchor` for Â = 1 on the anchors).*

A spanning tree in the anchor graph is a set of anchors that connects all the actors without forming loops. It has n + m − 1 links, where n and m are the numbers of active actors on the two stages. With exactly a tree, the normalisation is exact, and A = 1 on the anchors by construction. With more anchors, the graph has cycles, and the assumption A = 1 can be tested: the cross-ratio around each cycle should be 1.

**Procedure for the app.**

1. Set P = F/ΣF. Remove actors without flow. Check that there is no flow on links that are closed in B; if there is, the data or B is wrong, and the app stops.
2. Build the anchor graph from the anchors with P\_ij > 0, and find the components (breadth-first search or union-find, two standard algorithms for finding the connected parts of a graph). An anchor with zero flow contradicts the model and is reported. If the graph is not connected, or does not reach all active actors, the app normalises A within each component and marks the links between components as not identified (status “partially identified”). The cross-ratios in (a) hold regardless.
3. Choose a spanning tree in each component of the anchor graph. Set a = 0 for the first seller in the component, and traverse the tree: b\_j = ln P\_ij − a\_i and a\_k = ln P\_kj − b\_j.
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

**Realised K.** The realised level is computed directly from the flows. For each pair of adjacent stages, h\_t = H(i\_t | i\_(t+1)) is computed from P^(t), and h\_T is the entropy of the last stage's shares. Then K\_real = Σ h\_t. In the example, h₁ = 0.927 and I₁ = 0.102 nats, against h₁ = 1.030 when all links are frictionless. Friction thus lowers h₁: the customers face 2.53 effective suppliers instead of 2.80.

If only the flows between adjacent stages are known, K\_real is the entropy of the Markov chain they define. The actual path distribution can have more binding across several stages. The actual entropy is then at most K\_real, because H(i\_1, …, i\_T) = H(i\_T) + Σ H(i\_t | i\_(t+1), …, i\_T) ≤ H(i\_T) + Σ H(i\_t | i\_(t+1)). The inequality uses that conditioning reduces entropy: the inequality ln x ≥ 1 − 1/x gives H(X | Y) ≤ H(X | f(Y)) for any function f. It holds for every path distribution, Markov or not. *Status: Lean (`path_entropy_le_kReal`, with `cond_entropy_le_coarse` for conditioning reducing entropy).* If the shares on stage t + 1 from P^(t) and P^(t+1) do not agree, each h\_t is computed from its own matrix, and the discrepancy is shown.

**What the friction level adds.** If Â is estimated from the same flows, K\_frikt = K\_real by construction, because P itself has product form (Theorem 19 a). The level therefore has content in two ways:

- *Counterfactual.* Keep Â and change something else: the shares after a merger, a closure, or Â with the friction removed on selected links (A\_ij = 1). The difference in K shows how much the impediments bind.
- *Restricted form.* If A is given fewer free parameters, for example one common value on links from a group, the gap between K\_frikt and K\_real becomes a measure of how well the form fits. Estimation of such forms is not specified here.

**Three caveats.**

- The model is saturated, so A captures everything pair-specific, including geography and habit.
- Reading −ln A\_ij/α as a discriminatory price mark-up requires everything else to be equal between the link and the anchors.
- The number depends on the anchors: other anchors give a different A, but the same cross-ratios.

### 7.5 Proof of Theorems 17 and 18

*This section is for specialists. It contains the proofs of Theorems 17 and 18 and the basis for the merger simulation in Appendix B. You do not need it to use the app.*

**The idea in words.** Each actor's best price depends on only one common quantity, the aggregate 𝒜, which summarises how attractive the whole market is. This means the equilibrium can be found by solving one equation in one unknown (Step 3). If actors are removed, 𝒜 falls. The proof shows that it falls at least as much as at fixed prices, because the remaining actors respond by raising prices, not lowering them.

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

G is strictly decreasing, G(1) ≥ 1, and G → 0 as 𝒜 → ∞, because s\_f(𝒜) ≤ T\_f/(e·𝒜). There is thus exactly one equilibrium. (G(1) > 1 when there is at least one actor, but G(1) ≥ 1 is enough.)

*Step 4: Theorem 17.* Let R be the actors that are removed, with q = Σ\_(f∈R) x\_f(𝒜₀)/𝒜₀ in the old equilibrium 𝒜₀. Set 𝒜\* = (1 − q)·𝒜₀ = 1 + Σ\_(f∉R) x\_f(𝒜₀) ≥ 1. For the remaining actors, G\_ny(𝒜) = Σ\_(f∉R) s\_f(𝒜) + 1/𝒜, and because x\_f is increasing and 𝒜\* ≤ 𝒜₀:

```latex
G_{\text{ny}}(\mathcal{A}^*) = \frac{1+\sum_{f\notin R} x_f(\mathcal{A}^*)}{\mathcal{A}^*} \;\le\; \frac{1+\sum_{f\notin R} x_f(\mathcal{A}_0)}{\mathcal{A}^*} = 1
```

with strict inequality when at least one actor remains and q > 0. G\_ny is strictly decreasing and equal to 1 in the new equilibrium, so 𝒜\_ny ≤ 𝒜\*. Hence α·ΔCS = ln(𝒜\_ny/𝒜₀) ≤ ln(1 − q). ∎

*CES.* With demand q\_j = a\_j·p\_j^(−σ)·Y/H, H = 1 + Σ\_j a\_j·p\_j^(1−σ) and fixed expenditure Y, the same calculation gives a common Lerner index L\_f = 1/(σ − (σ − 1)·S\_f) for the actor's products. With T\_f = Σ a\_j·c\_j^(1−σ), h\_f = T\_f·(1 − L\_f)^(σ−1) and S\_f = h\_f/H. For given H, S\_f solves the equation T\_f·((σ − 1)(1 − S)/(σ − (σ − 1)S))^(σ−1) = H·S, where the left-hand side falls and the right-hand side rises in S. Then S\_f(H) is decreasing and h\_f(H) = H·S\_f(H) is increasing in H, and Steps 3 and 4 apply unchanged with 𝒜 replaced by H. Indirect utility is V = Y·H^(1/(σ−1)), that is, ln V = ln Y + ln H/(σ − 1), with no constant (see below). At fixed Y, therefore, (σ − 1)·Δ ln V = ln(H\_ny/H₀) ≤ ln(1 − q). ∎

*Indirect utility in CES.* Utility is U(q) = (Σ\_j a\_j^(1/σ)·q\_j^((σ−1)/σ))^(σ/(σ−1)), and the budget is Σ p\_j·q\_j ≤ Y. The outside option is a good with a = 1 and price 1; it gives the term 1 in H. Hölder's inequality with exponents σ and σ/(σ − 1) gives Σ a\_j^(1/σ)·q\_j^((σ−1)/σ) ≤ H^(1/σ)·(Σ p\_j·q\_j)^((σ−1)/σ). Raised to the power σ/(σ − 1), this becomes U(q) ≤ H^(1/(σ−1))·Σ p\_j·q\_j ≤ Y·H^(1/(σ−1)). The demand q\_j = a\_j·p\_j^(−σ)·Y/H spends the whole budget and attains the bound. So V = Y·H^(1/(σ−1)). The compensating variation, the income that keeps utility unchanged, is then Y·((H₀/H\_ny)^(1/(σ−1)) − 1). For a closure it is at least Y·((1 − q)^(−1/(σ−1)) − 1) ≥ 0.

*From the prices to the aggregate equation.* With a common Lerner index, p\_j = c\_j/(1 − L\_f), so H·S\_f = Σ\_(j∈J\_f) a\_j·p\_j^(1−σ) = T\_f·(1 − L\_f)^(σ−1). With L\_f = 1/(σ − (σ − 1)·S\_f), 1 − L\_f = (σ − 1)(1 − S\_f)/(σ − (σ − 1)·S\_f). That gives exactly the equation for S\_f above.

Note that h\_f here is the actor's attractiveness in the CES model, not the customer-facing entropy h\_t.

*Step 5: Theorem 18.* If T\_f is lowered at given 𝒜, the left-hand side in Step 2 falls, and m\_f and s\_f fall. G then falls at every point, and the unique solution 𝒜 falls strictly. CS falls with it. For the marginal formula: implicit differentiation of the equation in Step 2 gives (that 𝒜(τ) is differentiable is proved in Lean) ∂x\_f/∂𝒜 = S\_f·D\_f and ∂x\_f/∂T\_f = (x\_f/T\_f)(1 − D\_f), where D\_f = x\_f/(x\_f + 𝒜/m\_f²). With m\_f = 1/(1 − S\_f) and x\_f = S\_f·𝒜, D\_f = S\_f/(S\_f + (1 − S\_f)²). The fixed point 𝒜 = 1 + Σ x\_g(𝒜) with T\_f(τ) = (1 − τ)·T\_f gives d𝒜/dτ = −x\_f(1 − D\_f)/(1 − Φ), where Φ = Σ S\_g·D\_g < 1 because D\_g < 1 and Σ S\_g < 1. Since α·CS = ln 𝒜, α·dCS/dτ = −S\_f(1 − D\_f)/(1 − Φ). ∎

*Status: Lean for all the steps. Step 1: `step1_common_markup`. Step 2: `step2_foc_unique`, `attr_strictMonoOn`, `share_strictAntiOn`. Step 3: `equilibrium_existsUnique`, and `price_equilibrium_existsUnique` for the equilibrium in prices. Steps 4 and 5: see Theorems 17 and 18. CES: `cesShare_strictAntiOn`, `cesAttr_strictMonoOn`, `ces_equilibrium_existsUnique` and `closure_price_response_ces`. The derivation from the prices is `ces_foc_common_lerner` and `ces_price_level_aggregate`. Indirect utility is `ces_indirect_utility` and `ces_log_V`, and Theorem 17 in welfare form is `closure_welfare_ces`, `ces_cv_spec` and `closure_cv_ces`.*

*Note on the proof.* The August draft showed uniqueness by claiming that F(𝒜) = 1 + Σ x\_f(𝒜) has F′ < 1 for all 𝒜. That follows only in equilibrium: the inequality F′ < Σ x\_f/𝒜 gives F′ < 1 only where Σ x\_f < 𝒜, and for small 𝒜, Σ x\_f/𝒜 is close to the number of actors. Step 3 above avoids the problem by writing the equilibrium in shares, where G is decreasing everywhere. The draft also stated the result as monetary amounts computed at fixed prices being lower bounds. That holds only for (1/α)·ln(1 − q) when whole actors are removed, not for ΔK/α and not for partial closure (Theorem 18). The CES variant is new.

## 8. Thresholds: from HHI levels to K levels

*This section translates the authorities' HHI thresholds into entropy, so that the app can flag stages on the same scale the authorities use. It also shows what a flag guarantees, and what it does not.*

HHI is stated here on the 0–10,000 scale (shares in per cent, squared and summed). A level threshold on HHI corresponds to 10,000/HHI effective actors and the entropy threshold ln(10,000/HHI). The thresholds are applied to h\_t, that is, to the stage as its customers face it. The direction flips in the translation: a stage is above an HHI threshold when h\_t is *below* the corresponding entropy threshold.

The regimes are of two types:

- The US uses *presumptions*: above the threshold, the merger is presumed to be harmful.
- The EU uses *safe harbours*: below the threshold, problems are unlikely, but above it no presumption follows. The new EU guidelines call them market structures that are "indicative" of the merger not producing anticompetitive effects (European Commission 2026, para. 133).

| Regime | Type | Thresholds (post-merger HHI, increase) | Status |
| --- | --- | --- | --- |
| US 2010 | Presumption | Above 2,500 with increase above 200. Moderately concentrated 1,500–2,500 | Replaced 2023 |
| US 2023 | Presumption | Above 1,800 with increase above 100; or increase above 100 and an actor above 30 % | In force, confirmed February 2025 |
| EU 2004 | Safe harbour | Below 1,000; 1,000–2,000 with increase below 250; above 2,000 with increase below 150. Combined share below 25 % | Applies to cases notified before 1 January 2027 |
| EU 2026, horizontal (para. 133) | Safe harbour | Below 1,000; 1,000–2,000 with increase below 250. Combined share below 25 %, or below 50 % with increase below 150 | Adopted 7 December 2026, C(2026) 8802 final. Applies to cases notified from 1 January 2027 |
| EU 2026, non-horizontal (para. 223) | Safe harbour for foreclosure | Each party and the parties combined below 30 % and post-merger HHI below 2,000 in each relevant market | As above |
| Norway | None of its own | Konkurransetilsynet (the Norwegian Competition Authority) states that the EU guidelines "can provide useful guidance" | – |

Sources and dates: `04_terskler.md` in the handover folder. The level thresholds translate to entropy with ln(10,000/HHI):

| HHI (flag when above) | Effective actors | Threshold for h\_t in nats (flag when below) |
| --- | --- | --- |
| 1,000 | 10.0 | 2.303 |
| 1,500 | 6.7 | 1.897 |
| 1,800 | 5.6 | 1.715 |
| 2,000 | 5.0 | 1.609 |
| 2,500 | 4.0 | 1.386 |

The increase thresholds have no entropy equivalent. Mergers are therefore assessed with ΔHHI directly (Sections 6.1 and 8.2). Nocke and Whinston (2022) show that it is the change in HHI, not the level, that should guide merger control. Level flags on h\_t are therefore screening of markets, not a test of individual mergers.

**The new EU guidelines.** The guidelines of 7 December 2026 replace the guidelines of 2004 (horizontal) and 2008 (non-horizontal). The horizontal thresholds are the same as in the April draft: the category "above 2,000 with increase below 150" is gone, and "below 50 % with increase below 150" is new. The guidelines describe markets with HHI below 1,000 as unconcentrated and above 2,000 as highly concentrated (para. 69).

Three caveats accompany the thresholds:

- A merger can still be investigated when a party is new in the market, is an important competitive force or is an important innovator.
- If a party already has significant market power, even a small increase can raise concerns (para. 132).
- With high shares or HHI above 2,000, the Commission requires strong rebuttal evidence (para. 131).

The app uses the EU thresholds as default, labelled "EU practice referred to by Konkurransetilsynet (the Norwegian Competition Authority)". The thresholds are parameters.

### 8.1 What an entropy threshold guarantees

**What does this say?** If h\_t lies below the entropy threshold, customer-facing HHI is above the HHI threshold. A flag on entropy is thus also a flag on HHI. The converse does not hold.

*Example.* The threshold for HHI 1,800 (HHI\* = 0.18) is h\_t = ln(1/0.18) = 1.715. HHI\* is the threshold on the 0–1 scale. The raw-material stage in Section 6.3 has h₁ = 1.030 with open access, far below. Then customer-facing HHI is above 0.18; it is 0.380.

**Theorem 12 (safe flagging).** If h\_t is below ln(1/HHI\*), customer-facing HHI on the stage is above HHI\*. *Status: follows from Theorems 3 and 7, both Lean.*

The converse does not hold. A stage can have HHI above the threshold and entropy that looks healthy, typically a dominant actor with a large fringe. The entropy thresholds are thus *milder* than the HHI thresholds in level: they flag fewer stages. They are not stricter, as earlier drafts claimed. The app therefore shows both: h\_t for the chain context, customer-facing HHI for the level assessment.

**What does this say?** If K is low enough, at least one stage must have h\_t below the stage threshold, that is, be too concentrated. If K is high, one stage can still be a bottleneck.

**Theorem 13 (chain threshold).** If K is below T·ln(1/HHI\*), at least one stage has h\_t below ln(1/HHI\*). *Status: Lean (`chain_threshold`, `chain_threshold_hhi`).* For three stages and HHI\* = 0.18, the threshold is K = 5.15. A K above the threshold does not clear the chain, because of the bottleneck in Section 5.3.

### 8.2 Change rules

- **Horizontal mergers:** use ΔHHI on the stage directly, with the regime's own thresholds (for example an increase above 100 to a level above 1,800 in US 2023, or outside the EU safe harbours). Look at the same time at the level of h\_t and the development of K, which captures gradual consolidation where each individual acquisition is small (Section 6.5).
- **Vertical bindings:** use the change in customer-facing HHI on the same point scale. Expressed in entropy, 100 points corresponds to an increase in I\_t of about 0.054 nats at level 1,800 and 0.039 at level 2,500. h\_t falls by the same amount.
- **Vertical flag:** I\_t above ln 2 means that the bindings have halved the customers' effective number of suppliers.

The change rules for vertical bindings are a proposal. They are not calibrated against cases.

### 8.3 K-index as a test: type I and type II errors

*How often is the K-index wrong, and in which direction? That depends on what it is used for.*

Let the null hypothesis be that a transaction does not change the competitive picture. A type I error is to intervene wrongly (a false alarm). A type II error is to let a harmful transaction pass.

| Use | Type I risk | Type II risk | What a flag means |
| --- | --- | --- | --- |
| Level on a stage (h\_t below threshold) | low | real | concentration is above the threshold, also measured with HHI |
| Horizontal merger (ΔHHI) | as in current practice | as in current practice | the same test the authorities use |
| Vertical closure (fall in h\_t) | depends on the gain | low for access loss | access is weakened and customer-facing concentration has risen; the net effect is open |
| Vertical integration without closure | none | real | the K-index does not flag |

**Level.** The entropy bound is a floor for markup, so a flag is rarely a false alarm. Power is lower: a dominant actor with a large fringe can pass on entropy and still have high markup. Customer-facing HHI is therefore shown alongside.

**Vertical closure.** Here the K-index measures only the cost side. The gain from internal supply flowing without margin is not included. A flag is therefore a reliable warning that the case should be investigated, not a conclusion of harm. In Section 6.4 the K-index flags while the margin on the stage falls overall.

**Without closure.** Integration that keeps all links open never flags. Harm that arises without formal closure, for example through distorted terms, is caught only at the friction level in Section 7.4. Moresi and Salop (2021) and Kadner-Graziano (2025) show that such harm can arise, even when all links are open.

## 9. Incomplete data: intervals

*The app will rarely have all shares and couplings. This section shows how it then gives an interval that is guaranteed to contain the true number, and how narrow the interval becomes with the data available.*

The notation in this section:

- *c* is the coverage: the sum of the observed shares.
- *r = 1 − c* is the unobserved remainder.
- *m* is the smallest observed share, when it is the largest actors that are observed.

### 9.1 Shares on a single stage

**What does this say?** HHI is at least the sum of the observed squares; the remainder is then split among infinitely many small actors. HHI is at most that sum plus the contribution from a remainder split among actors no larger than the smallest observed one.

**Theorem 14 (HHI interval).**

```latex
\sum_{\text{obs}} s_i^2 \;\le\; \mathrm{HHI}_t \;\le\; \sum_{\text{obs}} s_i^2 + \min(m,r)\cdot r
```

*Status: Lean (`residual_sq_ge`, `residual_sq_le`).* The lower bound is an atomistic remainder. The upper is a remainder in which no one is larger than m. If one does not know that the largest are observed, m = r is set, and the width is r².

**What does this say?** For entropy it is the other way round: a remainder split among many small actors gives *high* entropy. Without a cap on the number of unobserved actors there is therefore no upper bound. That is why the HHI interval is the robust one.

**Theorem 15 (entropy interval).** With H\_obs = −Σ s\_i ln s\_i over the observed actors and N as a cap on the number of unobserved actors:

```latex
H_{\text{obs}} + r\ln\frac{1}{\min(m,r)} \;\le\; H_t \;\le\; H_{\text{obs}} + r\ln\frac{N}{r}
```

*Status: Lean (`residual_entropy_ge` for the lower bound, `residual_entropy_le` for the upper).* Without a cap N, entropy is unbounded above. The HHI interval is therefore the robust one, and N can be taken from business registers.

**Point estimate.** If the remainder is assumed to have the same distribution as the observed actors, HHI equals Σs² + r²·Σ(s\_i/c)².

**Example, groceries 2024** (NorgesGruppen 43.5 %, Coop 29.2 %, Rema 23.9 %, Bunnpris 3.3 %; true HHI 0.333):

| Observed | Coverage | HHI interval | Width |
| --- | --- | --- | --- |
| The two largest | 72.8 % | 0.275 – 0.349 | 0.074 |
| The three largest | 96.7 % | 0.332 – 0.333 | 0.001 |

With the two largest, c = 0.728, r = 0.272 and m = 0.292. The lower bound is 0.435² + 0.292². The upper bound adds min(0.292, 0.272) · 0.272 = 0.074, which is the width.

### 9.2 Unknown couplings

**What does this say?** If we know the shares, but not who trades with whom, h\_t lies between two extremes: full binding (the lowest value) and open access (H\_t). Each known binding narrows the interval.

When the shares are known, but not who trades with whom, the mutual information lies between zero (open access) and the smaller of the two stage entropies (full binding). Then

```latex
\max(0,\,H_t - H_{t+1}) \;\le\; h_t \;\le\; H_t , \qquad \max_t H_t \;\le\; K \;\le\; \sum_t H_t
```

The bounds on K require the couplings for two adjacent stage pairs to agree on the shares of the stage they share. *Status: Lean for two stages (`cond_entropy_bounds`, `joint_entropy_ge_col`, `joint_entropy_ge_row`, `joint_entropy_le_sum`) and for T stages (`K_bounds_T`, `path_entropy_ge_marginal`, `path_entropy_le_sum_marginals`, `pathDist_K_bounds`).* Each known exclusive agreement or ownership binding is entered into the access matrix and narrows the interval.

*Example.* In the 2 × 2 example, H₁ = 0.673 and H₂ = 0.693. Then h₁ lies between 0 and 0.673, and K between 0.693 and 1.366.

### 9.3 Sensitivity

The app shows the interval as a function of coverage. The markup bounds in Sections 4 and 5 inherit the interval: the lower HHI bound gives the conservative markup bound, that is, the lowest floor. If the coverage itself is uncertain, the interval is computed for a range of c.

## 10. Worked example

*This section collects the numbers for the three-stage chain in one place. It shows that the bounds hold in order, and that bindings move K without moving HHI.*

The chain has three stages: raw material (50/30/20 %), distribution (40/30/20/10 %) and retail (40/35/25 %). The elasticity is 2 on all stages. The sum of Lerner indices is computed under Cournot per customer. In the table, lower h and K mean more concentration, while higher numbers in the last three columns mean more market power.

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

*Lean is a proof assistant: a program that checks every step of a mathematical proof. This section shows which theorems have been checked in this way, and which have not.*

The mathematics is formalised in Lean 4.36.0 with Mathlib, in 20 files under `lean/Kindex/`: `Basic.lean`, `Chain.lean`, `Potential.lean`, `Sinkhorn.lean`, `Scaling.lean`, `Paths.lean`, `Bounds.lean`, `Friction.lean`, `Equilibrium.lean`, `Multistage.lean`, `DeadLinks.lean`, `SinkhornConvergence.lean`, `Calibration.lean`, `Aggregative.lean`, `CournotClosed.lean`, `CournotBestResponse.lean`, `Normalisation.lean`, `Remaining.lean`, `CesWelfare.lean` and `NockeSchutz.lean`. They contain 409 theorems and lemmas (declarations with `theorem` or `lemma`), compile without `sorry` (Lean's marker for a missing proof), and rest only on Lean's three standard axioms. The closure potential (Theorem 16) is `closure_potential`, and the theorems in Appendix A are in `Sinkhorn.lean`, `Scaling.lean`, `DeadLinks.lean` and `SinkhornConvergence.lean`.

| Theorem in the paper | Lean name | Coverage |
| --- | --- | --- |
| 1 Mutual information ≥ 0 | `mutual_info_nonneg` | two stages, with zeros |
| 2 Chain rule, K = Σ h\_t | `chain_rule`, `chain_rule_T` | any number of stages, with zeros |
| 3 HHI ≥ e^(−H) | `hhi_ge_exp_neg_entropy` | positive shares |
| 4 Open access | `entropy_prod`, `path_hhi_mul` | two stages |
| 5 Markup bound | `markup_ge_of_convex`, `markup_ge_entropy_bound` | general m |
| 6 Merger | `merger_raises_markup`, `merger_lowers_entropy`, `merger_hhi` | general m |
| Cournot | `cournot_lerner`, `cournot_hhi` | from the first-order condition |
| Logit and CES (Section 4.1) | `logit_foc_common_markup`, `ces_foc_common_lerner`, `logit_best_response`, `ces_best_response` | the markup formulas, and that the first-order condition gives the best response |
| Double marginalisation | `successive_cournot_T`, `chain_factor_succ_lt`, `chain_factor_lt_integrated`, `integrated_cournot`, `double_marginalization` | T stages, linear demand |
| Markup additive in logs (Section 5.1) | `price_chain_lerner`, `isoelastic_chain_T` | general form; constant elasticity with T symmetric stages |
| 7 Stage bound | `cond_concentration_bound` | general |
| 8 K-markup bound | `chain_amgm` | any number of stages |
| 9 Log-sum | `logsum_decomposition` | general |
| 10 Closure | `closure_formula`, `closure_CS` | fixed prices |
| 11 Structural monotonicity | `feasible_mono`, `structural_monotone` | the coupling between two adjacent stages |
| 11 −ΔK ≥ −ln(1 − q) | `kl_ge_neg_log_mass` | the core inequality |
| 13 Chain threshold | `chain_threshold`, `chain_threshold_hhi` | any number of stages |
| 14–15 Intervals | `residual_sq_le`, `residual_sq_ge`, `residual_entropy_ge`, `residual_entropy_le` | HHI and entropy in both directions |
| 9.2 Unknown couplings | `cond_entropy_bounds`, `joint_entropy_ge_col`, `joint_entropy_ge_row`, `joint_entropy_le_sum`, `K_bounds_T`, `pathDist_K_bounds` | T stages, when adjacent stage pairs agree on the shares |
| Section 7.5, Steps 1–3 | `step1_common_markup`, `step2_foc_unique`, `attr_strictMonoOn`, `share_strictAntiOn`, `equilibrium_existsUnique`, `price_equilibrium_existsUnique` | logit |
| Section 7.5, CES | `ces_price_level_aggregate`, `ces_indirect_utility`, `ces_log_V` | from the prices to the aggregate equation, and ln V = ln Y + ln H/(σ − 1) |
| 17 Closure with price response | `closure_price_response_logit`, `closure_price_response_logit_strict`, `closure_CS_logit`, `closure_price_level`, `closure_price_response_ces`, `closure_welfare_ces`, `closure_cv_ces` | with strict inequality; logit also computed from the prices; CES also in utility and kroner |
| 18 Partial closure | `partial_closure_CS_logit`, `partial_closure_marginal`, `Phi_lt_one` | CS falls strictly, and the marginal formula |
| 19 Friction coupling | `friction_coupling_min_kl`, `logit_product_form` | (a) and (b) |
| 20 Identification | `cross_ratio_invariant`, `factorization_scaling`, `anchor_identification`, `anchor_components`, `anchor_components_realizable`, `normalisation_iff_cycles`, `anchor_normalisation_iff`, `anchor_tree_normalisation`, `normalised_A_anchor` | (a), (b), the uniqueness in (c), and existence for a connected anchor graph |
| Realised K (Section 7.4) | `cond_entropy_le_coarse`, `path_entropy_le_kReal` | the path entropy is at most K\_real for every path distribution |
| A8 is exhaustive | `dead_iff_exists_tight`, `engineDead_iff_dead`, `dead_iff_not_reach` | the engine's criterion |
| A10 Sinkhorn converges | `sinkhorn_tendsto`, `sinkhorn_tendsto_max_entropy`, `sinkhorn_tendsto_after_dead_links` | positive shares, dead links removed |
| Cournot, best response (B.1) | `best_response_interior`, `best_response_corner`, `eq_best_response` | the Kuhn–Tucker conditions are best responses, any ε > 0 |
| B1 Cournot, closed form | `cournot_calibration`, `eq_closed_form`, `eq_unique`, `algo_sound`, `algo_complete`, `b1_price`, `b1_no_eq`, `b1_compensating`, `b1_delta_c` | calibration, equilibrium, algorithm and the theorem |
| B.1 More parties and the loss | `compensating_general`, `compensating_cost_eq`, `compensating_cost_pos`, `compensating_delta`, `compensating_delta_two`, `cs_isoelastic`, `b1_welfare_cs`, `b1_welfare_integral`, `b1_welfare_integral_one`, `b1_welfare_bounds`, `b1_welfare` | compensating cost for m ≥ 2 parties, and ΔW |
| Nocke–Schutz bounds (B.2) | `delta_lower`, `delta_upper`, `ns_welfare_upper`, `ns_welfare_lower`, `ns_bounds` | logit, exact bounds |
| B2 Identification and uniqueness | `logit_calibration`, `logit_alpha_calibration`, `equilibrium_unique_logit` | without monotonicity assumptions |
| B3 Compensating cost reduction | `logit_compensating`, `ces_compensating`, `xStar_merger` | logit and CES, when x\* > 0 |
| B.3 Calibration in CES | `ces_calibration`, `ces_sigma_calibration` | general |
| Path HHI ≤ the stage's HHI | `path_sq_le_marginal_sq` | two stages |

**Not formalised:**

- that the Sinkhorn iteration converges without first removing dead links, the rate of convergence, and the Newton phase in the engine (Appendix A.2)
- Theorem 20 (c): the "if" direction of existence when the anchor graph is not connected (Section 7.4)
- the remainder O(s\_max⁴) in the expansion of the Nocke–Schutz approximation, and the CES variant with factor (σ − 1)/σ (Section 4.3 and Appendix B.2); the exact bounds for logit are machine-proved

**What Lean does not do.** Lean checks that a theorem follows from its assumptions. It does not check that the assumptions fit a market, or that the right theorem is applied to the right event. The error in the previous draft was of that kind.

## 12. Limitations

*This section collects what the K-index cannot say, and the most common sources of error in the data.*

**On the theory**

- **Bounds, not estimates.** The markup theorems give floors. Actual markup can lie far above, especially with skewed shares or coordinated conduct.
- **Conduct must be assumed.** The theorems cover conduct where markup is increasing and convex in the share. Which model fits a market, the K-index says nothing about.
- **Customer-by-customer competition.** Theorem 7 assumes that suppliers compete for each customer separately, with a common elasticity. Bargaining between large parties is not modelled.
- **Linear prices.** Theorems 7 and 8 assume linear prices. With efficient contracts, upstream concentration does not affect the final price (Gans 2007).
- **The form of markup.** That markup rises with the share has empirical support (Dhyne, Kikkawa and Magerman 2022). That it is convex has not been tested directly.
- **Little empirical testing.** The only test of the K-index measures so far is the pre-registered test of buyer power on sales notes for whitefish (Section 7.3 and `docs/forskning/sluttsedler_resultater.md`). It found no price effect of buyer concentration, but more of the catch graded below quality A by buyers with a large share of the vessel's sales. The markup floors are therefore not shown in data. Whether they bind where prices are free has not been tested.
- **Sparse networks.** Real firm-to-firm networks are sparse. The median firm in Dhyne et al. buys from two suppliers per sector. The structural level with open access therefore underestimates the bindings, and I\_t there is a lower estimate.
- **Outside option.** With an outside option in logit, Theorem 5 applies to the shares among the inside goods, with the markup function adjusted accordingly.
- **Given shares.** Shares are endogenous. The merger simulation in Appendix B lets them adjust, but only within the chosen mode of competition. High concentration may result from the best actor having grown (Demsetz 1973), and is then not a welfare loss.
- **Fixed proportions and statics.** The chain model has one input unit per unit of output. Entry, investment and innovation are outside the model.
- **Partial vertical integration.** The net effect is ambiguous, and the K-index shows only the two sides of the scale.

**On the data the app will use**

- **An industry code is not a relevant market.** Local markets, imports and groups with a single code give wrong shares.
- **Ownership must be consolidated**, otherwise subsidiaries are counted as competitors. Common ownership across competitors (Azar, Schmalz and Tecu 2018) is not captured.
- **Couplings between stages are rarely open data.** Without them, the app gives the interval in Section 9.2.
- **The node definition drives the number.** K depends on whether the nodes are firms, corporate groups or other groupings. Comparisons require the same definition.

The app is a screening tool. It points out chains and stages that deserve a closer look, and says how much of the picture is unknown.

## Appendix A. The structural coupling

*Section 2 defines the coupling between two stages as the one with the largest entropy among all that respect the shares and the closed links. This appendix shows that it exists, that it is unique, how the app recognises it, that the Sinkhorn iteration finds it, and that Theorem 16 does not depend on the form. Everything is formalised in `Sinkhorn.lean`, `Scaling.lean`, `DeadLinks.lean` and `SinkhornConvergence.lean`.*

**Why this matters to the user.** Theorems A2, A5 and A9 are the reason the app can check every answer. The app does not need to trust that the algorithm computed correctly: it checks that the answer has the right form and the right sums, and then by the theorems it is the only correct answer.

**Theorem A1 (existence).** If there is one permitted coupling, there is one with maximum entropy. *Status: Lean (`exists_max_entropy_coupling`).* The set of permitted couplings is closed and bounded, and entropy is continuous. K is thus well defined for any feasible combination of shares and access matrix.

**Theorem A2 (recognition).** If a permitted coupling has the form u\_i · A\_ij · v\_j with positive u and v, no other permitted coupling has larger entropy. *Status: Lean (`product_form_max_entropy`).*

This is what makes the computation verifiable. The app runs Sinkhorn iteration and gets a matrix. If it has the correct row and column sums and product form, it is the structural coupling by Theorem A2. The iteration converges (Theorem A10), but the app does not need to rely on that: the result can be checked directly.

**Theorem A3 (cross-ratios).** In product form, the cross-ratios of the flows are determined by the access matrix alone. The scalings drop out. *Status: Lean (`cross_ratio_invariant`).* This is the basis for the identification in Section 7.4.

**Theorem A4 (Theorem 16 without product form).** If a coupling has maximum entropy among all with the same shares and the same row for the actor, the mutual information is at most Λ(s). *Status: Lean (`closure_potential_maxent`, with `mutual_info_eq`).* The proof replaces the other rows with a common average, which is permitted and does not have lower entropy, and then applies Theorem 16 to the new coupling.

**Theorem A5 (uniqueness).** Two permitted couplings that both have maximum entropy are equal. *Status: Lean (`max_entropy_coupling_unique`).* If they differed, their average would be permitted and have strictly larger entropy, because x·ln x is strictly convex. The structural coupling is thus uniquely determined by the shares and the access matrix, and so is everything computed from it: K, h\_t, I\_t and customer-facing HHI.

### A.1 When the product form exists

**Theorem A6 (Sinkhorn's existence theorem).** If there is a permitted coupling that is positive on all open links, there are positive scalings u and v such that u\_i · A\_ij · v\_j is permitted. *Status: Lean (`exists_scaling`). Sinkhorn (1964) proved the case of a strictly positive square matrix with equal row and column sums.*

> **Proof (sketch).** The proof goes through the dual problem: one minimises the sum of A\_ij·(e^(a\_i + b\_j) − Q\_ij·(a\_i + b\_j)) over a and b, where Q is the positive coupling. A minimum exists because each term grows without bound in both directions (`exists_dual_minimizer`). At the minimum, the row and column sums match (`row_stationary`), shown with the inequality ln x ≤ x − 1 instead of differentiation.

**Theorem A7 (characterisation).** Under the same assumption, the coupling with maximum entropy is precisely the coupling in product form. *Status: Lean (`max_entropy_is_product_form`), from A2, A5 and A6.* The claim in Section 2 about the form u\_i · A\_ij · v\_j is thus proved, with the assumption stated.

### A.2 Dead links

*A link can be open and still be unable to carry volume, because the shares leave no room. The app must then find and remove it before Sinkhorn is run.*

The assumption in A6 can fail. A link can be open in the access matrix and still be unable to carry volume, because the shares leave no room.

*Example.* Two actors on each stage, all with 50 %. Upstream actor 2 can supply only customer 2. Then actor 2 fills the entire need of customer 2, and the link from actor 1 to customer 2 carries zero in every permitted coupling, even though it is open. The only permitted coupling cannot be written in product form with positive scalings, and the Sinkhorn iteration drives the scalings towards zero and infinity.

Compare with the 2 × 2 example, where L1 has 60 %. There L1 has 10 percentage points left for chain Y after filling chain X, so the link from L1 to Y is not dead.

**Theorem A8 (saturated subset).** If the actors in a set R can supply only the customers in a set C, and the shares in R and C sum to the same, every link into C from an actor outside R is dead. Conversely, every dead link has such a saturated subset as justification, so the criterion is exhaustive. *Status: Lean (`dead_link_of_tight` for the criterion, `dead_iff_exists_tight` for its exhaustiveness).* This gives the app a verifiable reason to remove a link.

**Theorem A9 (recognition with dead links).** Let B be the access matrix after dead links have been removed. If a permitted coupling has the form u\_i · B\_ij · v\_j, it has maximum entropy among all couplings that are permitted under the original matrix. *Status: Lean (`product_form_max_entropy_dead`).*

**Procedure for the app.** First find one permitted coupling with a flow computation (max-flow, Ford and Fulkerson 1956): a standard algorithm that finds the largest volume that can be sent through a network with capacities. Then build the coupling's *residual graph*. It has an edge from supplier to customer on every open link, and an edge back from customer to supplier where the coupling carries volume. An open link i → j is dead exactly when there is no path from j back to i in the residual graph. The set reachable from j is the saturated subset, and A8 checks the justification. The criterion holds for any permitted coupling, so max-flow is needed only to find one; min-cut is not needed. Numerically, the engine treats flow ≤ 10⁻¹¹ as zero.

*Status: Lean. The criterion marks exactly the dead links (`engineDead_iff_dead`, `dead_iff_not_reach`), the engine's justification satisfies the assumptions of A8 (`reach_justification_closed`, `reach_justification_tight`), and once the dead links are removed there is a permitted coupling that is positive on all remaining open links (`exists_full_support_removeDead`), that is, the assumption in A6.*

Then run Sinkhorn iteration on the reduced matrix, and check the result against A9. If it passes the check, it is by A5 the only structural coupling.

**Theorem A10 (Sinkhorn converges).** Let all shares be positive, and remove the dead links first. Then the Sinkhorn iteration converges to the structural coupling. More generally: if there is a permitted coupling that is positive on all open links, the iteration with an access matrix A converges to the coupling that minimises KL(· ‖ A), that is, the friction coupling in Theorem 19. *Status: Lean (`sinkhorn_tendsto_after_dead_links`, `sinkhorn_tendsto_max_entropy`, `sinkhorn_tendsto`; `sinkhornIter_eq_engine` shows that the iteration is the one the engine uses).* It is the matrix that converges, not necessarily the scalings u and v.

> **Proof (sketch).** From a positive permitted coupling Q one can measure the distance to the iterates with KL. It falls in every half-step (`potV_step_le`). The iterates therefore lie in a bounded set where all open links stay away from zero. At a limit point the row and column sums match, and the limit point minimises KL(· ‖ A) (`limit_point_spec`). The minimiser is unique, so the whole sequence converges.

Dead links also have economic content. They show that a binding in one place can close a seemingly open link elsewhere. The app should show them, not just remove them.

**Not formalised.** That the iteration converges also when dead links are not removed first. The matrix converges then too (Csiszár 1975), but this is not formalised. Nor are the rate of convergence or the Newton phase in the engine formalised. None of this can give a wrong number that looks right: the app checks every answer against A9 and shows no number when the check fails.

## Appendix B. Merger simulation

*Section 6.1 says that horizontal mergers are assessed with ΔHHI. This appendix gives the next step: what happens to prices and consumers after the merger, in NOK? These are the numbers the app shows in the merger simulation.*

**What the simulation does.** The app uses the observed shares to find costs and attractiveness for each actor, so that today's shares are an equilibrium. It then combines the two parties and computes the new equilibrium. The result is the price change, the loss of consumer surplus in NOK, and the cost reduction that would leave consumers unharmed (Werden 1996).

Everything in this appendix is a **model estimate**, not a bound. The numbers depend on:

- the mode of competition
- the parameter (ε, α or σ)
- for logit and CES, the outside share S₀

Costs are held fixed. Entry and coordinated conduct are outside the model. The app therefore shows the numbers for the whole parameter range and always states the form. Mergers are never measured with ΔK/α.

**Common inputs.**

- The shares s\_f on the stage (summing to 1 over the actors).
- The two actors a and b that merge.
- The market size M: the stage's turnover per year, in NOK, before the merger.

**Choice of form.** The form is chosen by stage: Cournot for homogeneous goods, logit for differentiated goods with absolute mark-ups, CES for differentiated goods with proportional mark-ups.

**Incomplete shares.** The simulation needs all actors. If only some are observed, it is run for two extremes: the remainder as one actor, and the remainder as many small actors with shares at most equal to the smallest observed. The result is shown as a range.

### B.1 Cournot with constant elasticity

**Assumptions.** Homogeneous good, constant marginal costs and demand Q = Q₀·P^(−ε) with market elasticity ε.

**Why constant elasticity.** Three reasons:

- It is the same form as in Section 5.1, so the numbers are consistent with the markup bounds.
- It is calibrated with one parameter, ε, which the app already uses, without an extra saturation point as linear demand requires.
- The equilibrium has a closed form.

The form is convex, and convex demand gives higher pass-through of cost increases than linear demand. The price effect is therefore larger than with linear demand at the same initial ε. In the example in B.4, linear demand gives a price increase of 1.250 %, against 2.000 % with constant elasticity. That is part of the model choice, and the reason ε is shown as a range.

**Calibration.** *Calibration* means choosing the unknown costs so that the observed shares become an equilibrium. Set P₀ = 1 and Q₀ = 1. The first-order condition (P − c\_i)/P = s\_i/ε gives c\_i = 1 − s\_i/ε. This requires s\_i < ε for all i, because c\_i > 0 exactly when s\_i < ε. *Status: Lean (`cournot_calibration`).*

**The merger.** With constant marginal costs, the merged actor produces only at the cheapest plant: c\_m = min(c\_a, c\_b), minus any efficiency gain (Salant, Switzer and Reynolds 1983; Farrell and Shapiro 1990).

**Equilibrium.** Summing the first-order conditions q\_i = ε·Q·(1 − c\_i/P) over the k active actors gives

```latex
P = \frac{\sum_{i\,\text{aktiv}} c_i}{k - 1/\varepsilon}
```

An actor is active when c\_i < P. Algorithm: sort the costs, compute P with all actors, and remove the most expensive as long as c\_i ≥ P. Requires k > 1/ε; otherwise no equilibrium exists, and the app says so. Without an efficiency gain no one exits, because the price rises.

*Status: Lean. The formula holds in every equilibrium (`eq_closed_form`), the equilibrium is unique (`eq_unique`), the active actors are the cheapest (`active_lower`), and the algorithm finds the equilibrium when it exists and answers “none” only when none exists (`algo_sound`, `algo_complete`, `algo_none_iff`).*

**Best response.** The equilibrium above is defined by the Kuhn–Tucker conditions: P·(1 − s\_i/ε) = c\_i for an actor that produces, and P ≤ c\_i for one that does not. These conditions are exactly the best responses. This holds for every ε > 0.

> **Proof.** Consider actor i when the rivals together produce R > 0. With P(Q) = A·Q^(−1/ε), cost c > 0 and s = q/(q + R), the profit is π(q) = q·A·(q + R)^(−1/ε) − c·q, and
>
> π′(q) = A·(q + R)^(−1/ε)·(1 − s/ε) − c.
>
> If 1 − s/ε > 0, both factors in the first term are positive and strictly decreasing in q, because s rises with q. Then π′ is strictly decreasing. If 1 − s/ε ≤ 0, then π′ ≤ −c < 0, and it stays so as q increases. So π′ crosses zero at most once, and only from above. If π′(0) = A·R^(−1/ε) − c > 0, π has a unique interior maximum where π′ = 0, that is, at the point the first-order condition gives. Otherwise π′ < 0 for all q > 0, and q = 0 is optimal. The first case is P·(1 − s/ε) = c with q > 0, the second is P ≤ c with q = 0. ∎

*Status: Lean (`best_response_interior` for the interior maximum, which also covers R = 0, that is, monopoly; `best_response_corner` for the corner; `eq_best_response`: in an equilibrium given by the Kuhn–Tucker conditions, each actor's quantity is its unique best response).*

**What does this say?** Under Cournot without an efficiency gain, the merger acts as if the smaller party disappears. The price increase is then larger the larger the smaller party is, and the fewer actors there are. The cost reduction that keeps the price unchanged is the smaller party's share divided by ε.

*Example.* The distribution stage (40/30/20/10 %), actors 3 and 4 merge, ε = 2, n = 4: the price increase is 0.10/(2 · 3 − 1) = 2.000 %, and the compensating cost reduction is 0.10/2 = 5.000 % of P₀. These are the numbers in B.4.

**Theorem B1 (Cournot, closed form).** Without an efficiency gain, with n actors before the merger, s\_min = min(s\_a, s\_b) and ε(n − 1) > 1,

```latex
\frac{P_1}{P_0} - 1 = \frac{s_{\min}}{\varepsilon\,(n-1) - 1}, \qquad \frac{\Delta c^*}{P_0} = \frac{s_{\min}}{\varepsilon}
```

where Δc\* is the reduction in marginal cost at the cheapest plant that keeps the price unchanged. The second formula is meaningful only when s\_a + s\_b < ε. Then the cost that keeps the price, c\_m = 1 − (s\_a + s\_b)/ε, is positive. If s\_a + s\_b ≥ ε, then c\_m ≤ 0, and no cost reduction keeps the price unchanged. The app then shows “does not exist”.

> **Proof.** Σ c\_i = n − 1/ε because the shares sum to 1. After the merger, the more expensive of c\_a and c\_b drops out, with c = 1 − s\_min/ε, and the denominator becomes n − 1 − 1/ε. That gives the first formula. For the second: if the price is unchanged, the rivals' quantities are unchanged, so the merged actor must produce q\_a + q\_b. The first-order condition then gives P − c\_m = (P − c\_a) + (P − c\_b), that is, c\_m = c\_a + c\_b − P. ∎

*Status: Lean (`b1_price` for the price formula, including that the equilibrium is unique and that no one exits; `b1_compensating` and `b1_delta_c` for Δc\*). If ε(n − 1) ≤ 1, there is no equilibrium after the merger (`b1_no_eq`). The condition c\_m = c\_a + c\_b − P holds for any demand form (Farrell and Shapiro 1990).*

The merger thus acts as if the smaller party disappears. The price effect depends directly on n, so an unobserved fringe matters a great deal. That is the reason for the range above.

**More than two parties.** When the parties in R merge, the engine uses

```latex
\frac{\Delta c^*}{P_0} = \frac{\sum_{i\in R} s_i - \max_{i\in R} s_i}{\varepsilon}
```

It exists only when Σ\_R s\_i < ε. For two parties it is s\_min/ε, as in Theorem B1.

> **Proof.** Take P₀ = 1, so c\_i = 1 − s\_i/ε. If the price is unchanged, the rivals' quantities are unchanged, because q\_i = ε·Q·(1 − c\_i/P). The merged firm must then produce the parties' combined quantity, with share Σ\_R s\_i. The first-order condition gives c\_m = 1 − Σ\_R s\_i/ε, that is, P − c\_m = Σ\_R (P − c\_i): the merged firm has the same total margin as the parties had. Conversely, P₀ = 1 is an equilibrium after the merger only with this c\_m. It is positive exactly when Σ\_R s\_i < ε. The cheapest plant has cost min\_R c\_i = 1 − max\_R s\_i/ε, and the difference is the formula above. ∎

*Status: Lean (`compensating_general` for the equilibrium, `compensating_cost_eq` for P − c\_m = Σ\_R (P − c\_i), `compensating_cost_pos` for the condition Σ\_R s\_i < ε, `compensating_delta` for the formula and `compensating_delta_two` for two parties).* If Σ\_R s\_i ≥ ε, the app shows "does not exist".

**Loss of consumer surplus.** With Q₀ = 1 at P₀ = 1,

```latex
\Delta W = M\int_1^{P_1} x^{-\varepsilon}\,dx = M\,\frac{P_1^{\,1-\varepsilon}-1}{1-\varepsilon} \quad (\varepsilon \ne 1), \qquad \Delta W = M\ln P_1 \quad (\varepsilon = 1)
```

> **Proof.** Demand in kroner at P₀ is M, so the demand curve is M·x^(−ε). For ε > 1, consumer surplus is CS(P) = M·∫\_P^∞ x^(−ε) dx = M·P^(1−ε)/(ε − 1), and the loss CS(1) − CS(P₁) is the integral from 1 to P₁. For ε ≤ 1, CS is infinite, but the loss is the same finite integral. The integral gives the formulas. ∎

On [1, P₁], x^(−ε) lies between P₁^(−ε) and 1. Therefore

```latex
(P_1 - 1)\,P_1^{-\varepsilon} \;\le\; \frac{\Delta W}{M} \;\le\; P_1 - 1
```

The loss is thus the price increase times a quantity between Q₁ and Q₀. In the example in B.4, P₁ = 1.02 from Theorem B1 gives a loss of 19.608 mill. kr. *Status: Lean (`cs_isoelastic`, `b1_welfare_cs`, `b1_welfare_integral`, `b1_welfare_integral_one`, `b1_welfare_bounds`, and `b1_welfare` with P₁ from Theorem B1).*

### B.2 Multiproduct logit-Bertrand with outside option

**Assumptions.** The model in Section 7.5: Bertrand, logit demand, constant marginal costs, actors with several products, and an outside option with share S₀. Logit simulation of mergers is standard in practice (Werden and Froeb 1994).

**Inputs.** The shares s\_f, S₀, the average own-price elasticity ε for the actors, and M.

**Calibration.** The shares of total demand are S\_f = s\_f·(1 − S₀). Assume that all actors have the same price p̄. Then actor f's own-price elasticity is α·p̄·(1 − S\_f). Let ε be their share-weighted average, and s̄ = Σ S\_f² / Σ S\_f. This gives

```latex
\frac{1}{\alpha} = \frac{\bar p\,(1-\bar s)}{\varepsilon}
```

*Status: Lean (`logit_alpha_calibration`).* Continue with α = 1, so that markups and prices are in units of 1/α.

**What does this say?** From the shares and the outside share, the app can work back to each actor's type, that is, its combined attractiveness at cost price. There is exactly one such solution, and after the merger there is exactly one new equilibrium. The simulation therefore gives one answer, not several.

**Theorem B2 (identification and uniqueness).** Given S\_f > 0 and S₀ > 0 with S₀ + Σ S\_f = 1, there is exactly one type vector that makes the observed shares an equilibrium:

```latex
\mathcal{A}_0 = \frac{1}{S_0}, \qquad m_f = \frac{1}{1-S_f}, \qquad T_f = S_f\,\mathcal{A}_0\,e^{m_f}
```

After any change in the types, the new equilibrium is unique. *Status: Lean (`logit_calibration` for the types, `equilibrium_unique_logit` and `price_equilibrium_existsUnique` for the equilibrium, without monotonicity assumptions). Steps 1–2 in Section 7.5 are also Lean, and the first-order conditions give the best response (`logit_best_response`).*

**The merger and other changes.** A merger in which both product ranges remain gives T\_m = T\_a + T\_b. A sale of stores moves a fraction of one type to another actor. Exit removes a type. Partial closure multiplies a type by 1 − τ.

**Algorithm.** Two nested root searches, both on strictly monotone functions, so bisection (repeatedly halving an interval that contains the solution) always converges:

1. For given 𝒜 and type T: find m in (1, m\_hi) where ψ(m) = ln T − m − ln 𝒜 − ln(1 − 1/m) = 0, with m\_hi = max(2, ln T − ln 𝒜 + ln 2 + 1). ψ is strictly decreasing, tends to +∞ at m = 1 and is negative at m\_hi. Then x = T·e^(−m) and s = 1 − 1/m.
2. Find 𝒜 in (1, 1 + Σ T\_f/e) where G(𝒜) = Σ\_f s\_f(𝒜) + 1/𝒜 − 1 = 0. G is strictly decreasing, positive at 1 and negative at the upper end.

With relative tolerance 10⁻¹⁴, about 50–60 halvings per root are needed. Brent's method is faster, but not necessary. Fixed-point iteration 𝒜 ← 1 + Σ x\_f(𝒜) from 𝒜 = 1 also converges, but slowly when Φ in Theorem 18 is close to 1, and is not recommended. Check before display: the shares after should sum to 1 − 1/𝒜, and m\_f(1 − S\_f) = 1 for each actor.

**Outputs.**

- *Price change.* For rivals, α·Δp\_f = m\_f,etter − m\_f,før. For the merged products, α·Δp = m\_m,etter − m\_a,før and m\_m,etter − m\_b,før. As a fraction of the average price: Δp/p̄ = α·Δp·(1 − s̄)/ε.
- *Consumer surplus.* α·ΔCS = ln(𝒜\_etter/𝒜\_før) per purchase. The number is negative when consumers lose. The number of purchases is M/(p̄·(1 − S₀)), so the loss in NOK is

```latex
\Delta W = \frac{M}{1-S_0}\cdot\frac{1-\bar s}{\varepsilon}\cdot\bigl|\ln(\mathcal{A}_{\text{etter}}/\mathcal{A}_{\text{før}})\bigr|
```

- *Compensating cost reduction* (Theorem B3 below): α·Δc\* = ln φ, and as a fraction of the average price Δc\*/p̄ = ln φ·(1 − s̄)/ε.
- *Control number.* Nocke and Schutz (2025): −α·ΔCS ≈ ΔHHI, with shares of total demand. This is leading order only when all shares are small, the rivals' included. The bounds after Theorem B3 show how far off it can be. The number is shown as a check, not as a result.

**What does this say?** Consumers are as well off as before when the aggregate 𝒜 is the same as before. Then the rivals stay put, and one can compute directly how attractive the merged actor must be. The cost reduction that achieves this has a closed formula; the app does not need to search for it.

**Theorem B3 (compensating cost reduction, closed form).** Let actor m be the merged one. Consumers are unharmed when 𝒜 ≥ 𝒜₀. At 𝒜 = 𝒜₀ the others' x\_g(𝒜₀) are unchanged, and m must have

```latex
x_m^* = \mathcal{A}_0 - 1 - \sum_{g\ne m} x_g(\mathcal{A}_0), \qquad S_m^* = \frac{x_m^*}{\mathcal{A}_0}, \qquad \varphi = \frac{x_m^*\,e^{1/(1-S_m^*)}}{T_m}
```

Assume x\_m\* > 0. In a pure merger this always holds, because S\_m\* = S\_a + S\_b, but not in general, for example when the merger is combined with a divestiture. An equal reduction Δc in marginal cost on all of m's products multiplies T\_m by e^(α·Δc), so α·Δc\* = ln φ. φ is the smallest factor that keeps consumers unharmed: a larger factor gives 𝒜 > 𝒜₀, a smaller one gives 𝒜 < 𝒜₀.

> **Proof.** CS = (1/α)·ln 𝒜, x\_g depends only on 𝒜 and T\_g (Section 7.5, Step 2), and the identification in Theorem B2 gives T from S. ∎

*Status: Lean (`logit_compensating`, `xStar_merger`; `compensating` for the common form behind logit and CES). Checked against root finding (`fusjonssimulering.py`, part 3).* No outer root finding is needed; x\_g(𝒜₀) is computed with step 1 of the algorithm.

**How good is the control number?** Let S\_a and S\_b be the parties' shares of total demand before the merger, so ΔHHI = 2·S\_a·S\_b. Let S\* be the share the merged actor would have at the old aggregate 𝒜₀, before the rivals respond. Set Δ = S\_a + S\_b − S\*. Δ is how much the parties' combined share falls when they start setting prices jointly. It is of second order in the shares, like ΔHHI.

**Nocke–Schutz bounds (logit).** In a merger where both product ranges are kept (T\_m = T\_a + T\_b),

```latex
-\alpha\,\Delta CS \;\ge\; \Delta \;\ge\; \frac{\Delta\mathrm{HHI}}{1 + 2\,(S_a+S_b)}, \qquad (1 - \Delta - \tilde\Phi)\,(-\alpha\,\Delta CS) \;\le\; \Delta
```

Here Φ̃ = Σ\_g S\_g²/((1 − s\_g¹)² + S\_g), summed over the actors after the merger. S\_g are the shares at 𝒜₀, with S\* for the merged actor, and s\_g¹ are the shares in the new equilibrium. If 1 − Δ − Φ̃ > 0, the loss thus lies between Δ and Δ/(1 − Δ − Φ̃).

> **Proof.** *Δ against ΔHHI.* By Theorem B2, T\_f = 𝒜·ρ(S\_f) with ρ(S) = S·e^(1/(1−S)). At 𝒜₀, T\_m = T\_a + T\_b therefore gives ρ(S\*) = ρ(S\_a) + ρ(S\_b). This can be written S\* = S\_a·e^(−x\_a) + S\_b·e^(−x\_b), with x = 1/(1 − S\*) − 1/(1 − S) ≥ 0. Then Δ = S\_a(1 − e^(−x\_a)) + S\_b(1 − e^(−x\_b)). The inequalities x/(1 + x) ≤ 1 − e^(−x) ≤ x give the lower bound above, and the upper bound Δ ≤ ΔHHI·(2 − S\_a − S\_b)/(2(1 − S\_a − S\_b)(1 − S\_a)(1 − S\_b)).
>
> *The loss is at least Δ.* Set 𝒜\* = (1 − Δ)·𝒜₀. It equals 1 plus the sum of x\_g(𝒜₀) over the actors after the merger. As in Step 4 of Section 7.5, x\_g increasing gives 𝒜₁ ≤ 𝒜\*. Hence α·ΔCS = ln(𝒜₁/𝒜₀) ≤ ln(1 − Δ) ≤ −Δ.
>
> *The loss is at most Δ/(1 − Δ − Φ̃).* Set r = 𝒜₀/𝒜₁ ≥ 1, so ln r = −α·ΔCS. When the aggregate falls, every actor's share rises. From the first-order condition in Step 2, the increase is at least (S\_g − S\_g²/((1 − s\_g¹)² + S\_g))·ln r. The outside share rises from 1/𝒜₀ to 1/𝒜₁, that is, by at least (1/𝒜₀)·ln r, because ln r ≤ r − 1. At 𝒜₀ the shares after the merger, with the outside share, sum to 1 − Δ. In the new equilibrium they sum to 1. The increases thus sum to Δ, and the sum of the lower bounds is (1 − Δ − Φ̃)·ln r. ∎

*Status: Lean (`delta_lower`, `delta_upper`, `ns_welfare_upper`, `ns_welfare_lower`, and `ns_bounds` for everything together in the equilibria before and after).*

**Leading order.** Expanding the loss in the shares gives

```latex
-\alpha\,\Delta CS \;=\; \Delta\mathrm{HHI}\cdot\Bigl(1 + \frac{S_a+S_b}{4} + \sum_{g\ne a,b} S_g^2\Bigr) + O(s_{\max}^4)
```

where s\_max is the largest share. The expansion is analytic and not formalised. It shows that −α·ΔCS ≈ ΔHHI is leading order only when *all* shares are small. The last term is the HHI among the rivals, so a large rival makes the approximation poor even for a small merger. Example: two actors at 5 % each merge, four rivals have 20 % each, and S₀ = 10 %. Then ΔHHI = 0.0050 and the exact loss is 0.0064, so the ratio is 0.78. In CES the proportionality factor in Nocke and Schutz is (σ − 1)/σ, not 1. That variant is not formalised either.

### B.3 CES-Bertrand with outside option

**Assumptions.** Demand q\_j = a\_j·p\_j^(−σ)·Y/H with H = 1 + Σ a\_j·p\_j^(1−σ), fixed expenditure Y on the sector, constant marginal costs and σ > 1 (Section 7.5). The shares are expenditure shares.

**Inputs.** The shares s\_f, S₀, the elasticity of substitution σ and M. If an own-price elasticity ε is known instead, e\_f = σ − (σ − 1)·S\_f, weighted by the shares, gives σ = (ε − s̄)/(1 − s̄) (`ces_sigma_calibration`).

**Calibration.** S\_f = s\_f·(1 − S₀), H₀ = 1/S₀, L\_f = 1/(σ − (σ − 1)·S\_f) and T\_f = S\_f·H₀/(1 − L\_f)^(σ−1). Identification and uniqueness follow as in Theorem B2 (Section 7.5, CES). *Status: Lean (`ces_calibration`, `ces_equilibrium_existsUnique`; `ces_best_response` for the best response).*

**Algorithm.**

1. For given H and type T: find S in (0, 1) where ψ(S) = ln T + (σ − 1)·\[ln(σ − 1) + ln(1 − S) − ln(σ − (σ − 1)·S)\] − ln H − ln S = 0. ψ is strictly decreasing from +∞ to −∞.
2. Find H in (1, 1 + Σ T\_f·((σ − 1)/σ)^(σ−1)) where G(H) = Σ\_f S\_f(H) + 1/H − 1 = 0. G is strictly decreasing, positive at 1 and negative at the upper end, because 1 − L\_f ≤ (σ − 1)/σ.

**Outputs.**

- *Price change,* relative: p\_etter/p\_før = (1 − L\_før)/(1 − L\_etter), for the merged products with common L\_m,etter.
- *Consumer surplus.* (σ − 1)·Δ ln V = ln(H\_etter/H\_før). With Y = M/(1 − S₀), the loss, measured as compensating variation, is

```latex
\Delta W = Y\left[\left(\frac{H_{\text{før}}}{H_{\text{etter}}}\right)^{1/(\sigma-1)} - 1\right]
```

- *Compensating cost reduction.* As in Theorem B3: S\_m\* = 1 − 1/H₀ − Σ\_(g≠m) S\_g(H₀), L\_m\* = 1/(σ − (σ − 1)·S\_m\*), T\* = H₀·S\_m\*/(1 − L\_m\*)^(σ−1) and φ = T\*/T\_m. A proportional cost reduction δ multiplies T by (1 − δ)^(1−σ), so δ = 1 − φ^(−1/(σ−1)), as a fraction of marginal cost. This requires S\_m\* > 0, which always holds in a pure merger. *Status: Lean (`ces_compensating`).*

### B.4 Examples for testing

*The table gives the reference numbers the engine's tests check against. It also shows how much the choice of form matters.*

The distribution stage from Section 10: shares 40, 30, 20 and 10 %. Actors 3 and 4 merge, M = NOK 1,000 million. The numbers are computed with `fusjonssimulering.py` and are the reference for the engine's tests. Price changes are in per cent.

| Output | Cournot, ε = 2 | Logit, S₀ = 0.10, ε = 2 | CES, S₀ = 0.10, σ = 3 |
| --- | --- | --- | --- |
| Auxiliary quantities | c = (0.800, 0.850, 0.900, 0.950) | s̄ = 0.270; 𝒜₀ = 10.000; 𝒜₁ = 9.503 | H₀ = 10.000; H₁ = 9.693 |
| Welfare per purchase (negative = loss) | – | α·ΔCS = −0.051 | (σ − 1)·Δ ln V = −0.031 |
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

The logit column shows why the Nocke–Schutz number is only a check: for a merger of 18 and 9 % of total demand, the exact loss is 0.051 against the approximation's 0.032. Here the approximation understates the loss. The bounds in B.2 hold: Δ = 0.0329 ≤ 0.0510 ≤ Δ/(1 − Δ − Φ̃) = 0.0519.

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
- Hart, P. E. (1971): "Entropy and Other Measures of Concentration", *Journal of the Royal Statistical Society, Series A* 134, 73–85. [doi:10.2307/2343975](https://doi.org/10.2307/2343975)
- Hannah, L. and J. A. Kay (1977): *Concentration in Modern Industry: Theory, Measurement and the U.K. Experience*. Macmillan. ISBN 9780333190821.
- Adelman, M. A. (1969): "Comment on the "H" Concentration Measure as a Numbers-Equivalent", *Review of Economics and Statistics* 51(1), 99–101. [doi:10.2307/1926955](https://doi.org/10.2307/1926955)
- Rényi, A. (1961): "On Measures of Entropy and Information", *Proceedings of the Fourth Berkeley Symposium on Mathematical Statistics and Probability*, vol. 1, 547–561. University of California Press. [projecteuclid.org](https://projecteuclid.org/euclid.bsmsp/1200512181)
- Faddeev, D. K. (1956): "On the Concept of Entropy of a Finite Probabilistic Scheme", *Uspekhi Matematicheskikh Nauk* 11(1), 227–231. In Russian. [mathnet.ru](https://www.mathnet.ru/eng/rm7756)
- Finkelstein, M. O. and R. M. Friedberg (1967): "The Application of an Entropy Theory of Concentration to the Clayton Act", *Yale Law Journal* 76(4), 677–717. [doi:10.2307/795029](https://doi.org/10.2307/795029)
- Stigler, G. J. (1967): "Comment", *Yale Law Journal* 76(4), 718–720. [doi:10.2307/795030](https://doi.org/10.2307/795030)
- Riso, L. and M. G. Zoia (2026): "Structural Concentration in Weighted Networks: A Class of Topology-Aware Indices", [arXiv:2603.21918](https://arxiv.org/abs/2603.21918).

**Markup and market structure**

- Cowling, K. and M. Waterson (1976): "Price-Cost Margins and Market Structure", *Economica* 43(171), 267–274. [doi:10.2307/2553125](https://doi.org/10.2307/2553125)
- Bresnahan, T. F. (1989): "Empirical Studies of Industries with Market Power", in R. Schmalensee and R. D. Willig (eds.), *Handbook of Industrial Organization*, vol. 2, 1011–1057. North-Holland. [doi:10.1016/S1573-448X(89)02005-4](https://doi.org/10.1016/S1573-448X%2889%2902005-4)
- Anderson, S. P., A. de Palma and J.-F. Thisse (1992): *Discrete Choice Theory of Product Differentiation*. MIT Press. ISBN 9780262011280.
- Caplin, A. and B. Nalebuff (1991): "Aggregation and Imperfect Competition: On the Existence of Equilibrium", *Econometrica* 59(1), 25–59. [doi:10.2307/2938239](https://doi.org/10.2307/2938239)
- Nocke, V. and N. Schutz (2018): "Multiproduct-Firm Oligopoly: An Aggregative Games Approach", *Econometrica* 86(2), 523–557. [doi:10.3982/ECTA14720](https://doi.org/10.3982/ECTA14720)
- Nocke, V. and N. Schutz (2025): "An Aggregative Games Approach to Merger Analysis in Multiproduct-Firm Oligopoly", *RAND Journal of Economics* 56(3), 233–250. [doi:10.1111/1756-2171.12500](https://doi.org/10.1111/1756-2171.12500)
- Anderson, S. P., N. Erkal and D. Piccinin (2020): "Aggregative Games and Oligopoly Theory: Short-Run and Long-Run Analysis", *RAND Journal of Economics* 51(2), 470–495. [doi:10.1111/1756-2171.12322](https://doi.org/10.1111/1756-2171.12322)
- Demsetz, H. (1973): "Industry Structure, Market Rivalry, and Public Policy", *Journal of Law and Economics* 16(1), 1–9. [doi:10.1086/466752](https://doi.org/10.1086/466752)
- Atkeson, A. and A. Burstein (2008): "Pricing-to-Market, Trade Costs, and International Relative Prices", *American Economic Review* 98(5), 1998–2031. [doi:10.1257/aer.98.5.1998](https://doi.org/10.1257/aer.98.5.1998)
- Dhyne, E., A. K. Kikkawa and G. Magerman (2022): "Imperfect Competition in Firm-to-Firm Trade", *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013)
- Azar, J., M. C. Schmalz and I. Tecu (2018): "Anticompetitive Effects of Common Ownership", *Journal of Finance* 73(4), 1513–1565. [doi:10.1111/jofi.12698](https://doi.org/10.1111/jofi.12698)

**Merger simulation**

- Salant, S. W., S. Switzer and R. J. Reynolds (1983): "Losses from Horizontal Merger: The Effects of an Exogenous Change in Industry Structure on Cournot-Nash Equilibrium", *Quarterly Journal of Economics* 98(2), 185–199. [doi:10.2307/1885620](https://doi.org/10.2307/1885620)
- Farrell, J. and C. Shapiro (1990): "Horizontal Mergers: An Equilibrium Analysis", *American Economic Review* 80(1), 107–126. [RePEc](https://ideas.repec.org/a/aea/aecrev/v80y1990i1p107-26.html)
- Werden, G. J. and L. M. Froeb (1994): "The Effects of Mergers in Differentiated Products Industries: Logit Demand and Merger Policy", *Journal of Law, Economics, and Organization* 10(2), 407–426. [doi:10.1093/oxfordjournals.jleo.a036857](https://doi.org/10.1093/oxfordjournals.jleo.a036857)
- Nocke, V. and M. D. Whinston (2022): "Concentration Thresholds for Horizontal Mergers", *American Economic Review* 112(6), 1915–1948. [doi:10.1257/aer.20201038](https://doi.org/10.1257/aer.20201038)
- Werden, G. J. (1996): "A Robust Test for Consumer Welfare Enhancing Mergers among Sellers of Differentiated Products", *Journal of Industrial Economics* 44(4), 409–413. [doi:10.2307/2950522](https://doi.org/10.2307/2950522)

**Vertical relations**

- Spengler, J. J. (1950): "Vertical Integration and Antitrust Policy", *Journal of Political Economy* 58(4), 347–352. [doi:10.1086/256964](https://doi.org/10.1086/256964)
- Greenhut, M. L. and H. Ohta (1979): "Vertical Integration of Successive Oligopolists", *American Economic Review* 69(1), 137–141. [RePEc](https://ideas.repec.org/a/aea/aecrev/v69y1979i1p137-41.html)
- Salinger, M. A. (1988): "Vertical Mergers and Market Foreclosure", *Quarterly Journal of Economics* 103(2), 345–356. [doi:10.2307/1885117](https://doi.org/10.2307/1885117)
- Ordover, J. A., G. Saloner and S. C. Salop (1990): "Equilibrium Vertical Foreclosure", *American Economic Review* 80(1), 127–142. [RePEc](https://ideas.repec.org/a/aea/aecrev/v80y1990i1p127-42.html)
- Hart, O. and J. Tirole (1990): "Vertical Integration and Market Foreclosure", *Brookings Papers on Economic Activity: Microeconomics* 1990, 205–286. [doi:10.2307/2534783](https://doi.org/10.2307/2534783)
- Rey, P. and J. Tirole (2007): "A Primer on Foreclosure", in M. Armstrong and R. Porter (eds.), *Handbook of Industrial Organization*, vol. 3, 2145–2220. North-Holland. [doi:10.1016/S1573-448X(06)03033-0](https://doi.org/10.1016/S1573-448X%2806%2903033-0)
- Moresi, S. and S. C. Salop (2013): "vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers", *Antitrust Law Journal* 79(1), 185–214. Working paper version: [doi:10.2139/ssrn.2085999](https://doi.org/10.2139/ssrn.2085999).
- Moresi, S. and S. C. Salop (2021): "When Vertical Is Horizontal: How Vertical Mergers Lead to Increases in "Effective Concentration"", *Review of Industrial Organization* 59(2), 177–204. [doi:10.1007/s11151-021-09827-w](https://doi.org/10.1007/s11151-021-09827-w)
- O'Brien, D. P. and S. C. Salop (2000): "Competitive Effects of Partial Ownership: Financial Interest and Corporate Control", *Antitrust Law Journal* 67, 559–614. [scholarship.law.georgetown.edu](https://scholarship.law.georgetown.edu/facpub/209)
- Gans, J. S. (2007): "Concentration-Based Merger Tests and Vertical Market Structure", *Journal of Law and Economics* 50(4), 661–681. [doi:10.1086/519819](https://doi.org/10.1086/519819)
- Kadner-Graziano, A. S. (2025): "Vertical Mergers without Foreclosure", *Journal of Economics & Management Strategy* 34(2), 593–611. [doi:10.1111/jems.12611](https://doi.org/10.1111/jems.12611)
- Sheu, G. and C. Taragin (2021): "Simulating Mergers in a Vertical Supply Chain with Bargaining", *RAND Journal of Economics* 52(3), 596–632. [doi:10.1111/1756-2171.12385](https://doi.org/10.1111/1756-2171.12385)

* Galbraith, J. K. (1952): *American Capitalism: The Concept of Countervailing Power*. Houghton Mifflin.
* Horn, H. and A. Wolinsky (1988): "Bilateral Monopolies and Incentives for Merger", *RAND Journal of Economics* 19(3), 408–419. [doi:10.2307/2555664](https://doi.org/10.2307/2555664)
* Dobson, P. W. and M. Waterson (1997): "Countervailing Power and Consumer Prices", *Economic Journal* 107(441), 418–430. [doi:10.1111/j.0013-0133.1997.167.x](https://doi.org/10.1111/j.0013-0133.1997.167.x)

- Rasmusen, E. B., J. M. Ramseyer and J. S. Wiley Jr. (1991): "Naked Exclusion", *American Economic Review* 81(5), 1137–1145. [RePEc](https://ideas.repec.org/a/aea/aecrev/v81y1991i5p1137-45.html)
- Segal, I. R. and M. D. Whinston (2000): "Naked Exclusion: Comment", *American Economic Review* 90(1), 296–309. [doi:10.1257/aer.90.1.296](https://doi.org/10.1257/aer.90.1.296)

**Welfare, routing and maximum entropy**

- Small, K. A. and H. S. Rosen (1981): "Applied Welfare Economics with Discrete Choice Models", *Econometrica* 49(1), 105–130. [doi:10.2307/1911129](https://doi.org/10.2307/1911129)
- Eaton, J. and S. Kortum (2002): "Technology, Geography, and Trade", *Econometrica* 70(5), 1741–1779. [doi:10.1111/1468-0262.00352](https://doi.org/10.1111/1468-0262.00352)
- Antràs, P. and A. de Gortari (2020): "On the Geography of Global Value Chains", *Econometrica* 88(4), 1553–1598. [doi:10.3982/ECTA15362](https://doi.org/10.3982/ECTA15362)
- Wilson, A. G. (1970): *Entropy in Urban and Regional Modelling*. Pion. ISBN 9780850860214.
- Sinkhorn, R. (1964): "A Relationship Between Arbitrary Positive Matrices and Doubly Stochastic Matrices", *Annals of Mathematical Statistics* 35(2), 876–879. [doi:10.1214/aoms/1177703591](https://doi.org/10.1214/aoms/1177703591)
- Csiszár, I. (1975): "I-Divergence Geometry of Probability Distributions and Minimization Problems", *Annals of Probability* 3(1), 146–158. [doi:10.1214/aop/1176996454](https://doi.org/10.1214/aop/1176996454)
- Galichon, A. (2016): *Optimal Transport Methods in Economics*. Princeton University Press. ISBN 9780691172767.

* Ford, L. R. Jr. and D. R. Fulkerson (1956): "Maximal Flow Through a Network", *Canadian Journal of Mathematics* 8, 399–404. [doi:10.4153/CJM-1956-045-5](https://doi.org/10.4153/CJM-1956-045-5)

**Information theory, network analysis and diversity**

- Cover, T. M. and J. A. Thomas (2006): *Elements of Information Theory*, 2nd ed. Wiley. [doi:10.1002/047174882X](https://doi.org/10.1002/047174882X)
- Ulanowicz, R. E. and J. S. Norden (1990): "Symmetrical Overhead in Flow Networks", *International Journal of Systems Science* 21(2), 429–437. [doi:10.1080/00207729008910372](https://doi.org/10.1080/00207729008910372)
- Ulanowicz, R. E. (2004): "Quantitative Methods for Ecological Network Analysis", *Computational Biology and Chemistry* 28(5–6), 321–339. [doi:10.1016/j.compbiolchem.2004.09.001](https://doi.org/10.1016/j.compbiolchem.2004.09.001)
- Jost, L. (2007): "Partitioning Diversity into Independent Alpha and Beta Components", *Ecology* 88(10), 2427–2439. [doi:10.1890/06-1736.1](https://doi.org/10.1890/06-1736.1)

**Identification from flows**

- Goodman, L. A. (1968): "The Analysis of Cross-Classified Data: Independence, Quasi-Independence, and Interactions in Contingency Tables with or without Missing Entries", *Journal of the American Statistical Association* 63(324), 1091–1131. [doi:10.1080/01621459.1968.10480916](https://doi.org/10.1080/01621459.1968.10480916)
- Abowd, J. M., F. Kramarz and D. N. Margolis (1999): "High Wage Workers and High Wage Firms", *Econometrica* 67(2), 251–333. [doi:10.1111/1468-0262.00020](https://doi.org/10.1111/1468-0262.00020)
- Anderson, J. E. and E. van Wincoop (2003): "Gravity with Gravitas: A Solution to the Border Puzzle", *American Economic Review* 93(1), 170–192. [doi:10.1257/000282803321455214](https://doi.org/10.1257/000282803321455214)
- Choo, E. and A. Siow (2006): "Who Marries Whom and Why", *Journal of Political Economy* 114(1), 175–201. [doi:10.1086/498585](https://doi.org/10.1086/498585)

**Regulation**

- Europakommisjonen [European Commission] (2026): [*Guidelines on the assessment of mergers under Council Regulation (EC) No 139/2004*](https://competition-policy.ec.europa.eu/mergers/new-merger-guidelines_en), C(2026) 8802 final, 7 December 2026. Paras. 67–69, 131–133 and 223.
