# Path entropy and market power in vertical chains

**Reidar Kind**

Working paper, December 2026. Draft for comments.

*This paper is a shorter academic companion to the foundation paper of the Kindex project (`docs/teori/foundation-paper.en.md`, cited below as Kind 2026). The foundation paper holds the complete proofs, the worked examples, the full mapping to the Lean formalisation and the details of the app. Theorem numbers here follow the foundation paper, so that the paper, the app and the Lean files refer to the same results.*

## Abstract

Concentration in a vertical chain can rise without any market share changing. Exclusive dealing, refusal to supply and vertical integration close links between stages, which stage HHI does not register. We study the K-index: the Shannon entropy of the distribution of goods over paths from the first stage to the last, with adjacent stages linked by the maximum-entropy coupling that respects shares and known closed links. By the chain rule for entropy, K splits into one term per stage, \( h_t = H_t - I_t \): the entropy of supplier choice as the next stage's customers face it. We separate this customer-facing term from its supplier-facing mirror \( g_t \). Under per-customer competition with linear prices and a markup that rises with share, \( h_t \) gives a floor on the stage's average markup, and K gives a floor on the chain's summed Lerner indices. We bound how far one firm can lower K by closing its own links, and show that the fixed-price welfare loss from excluding whole firms is a lower bound once prices respond. We compare it with Gans' vertical HHI and Moresi and Salop's dHHI on cases where they disagree. The main results are machine-checked in Lean 4. A first pre-registered test, on the buyer-side mirror in Norwegian first-hand fish sales, finds no effect of buyer concentration on prices.

**JEL codes:** L40, L42, D43, L13, C65.

**Keywords:** vertical concentration; entropy; mutual information; foreclosure; exclusive dealing; markup bounds; merger screening; maximum entropy; formal verification.

## 1. Introduction

Competition authorities measure concentration one market at a time. The Herfindahl–Hirschman index (HHI) of a stage depends only on the shares of the firms on that stage. Many of the cases that worry authorities in vertical chains do not move those shares. An exclusive purchasing contract, a refusal to supply or a vertical acquisition followed by internal sourcing can remove a large part of the routes a product has to the consumer, and every stage's HHI stays the same.

### 1.1 A motivating example

Two suppliers, L1 with 60 % and L2 with 40 % of the upstream stage, sell to two retail chains, X and Y, with 50 % each. If every supplier can sell to every chain, and we know nothing else about who trades with whom, the natural assumption is independence. Then the four supplier–chain pairs carry 30, 30, 20 and 20 % of the volume.

Now let L2 refuse to supply X. Shares on both stages are fixed by assumption, so X must buy everything from L1, and Y buys the rest: 10 % of total volume from L1 and 40 % from L2. Three paths remain, with probabilities 0.5, 0.1 and 0.4. The HHI of each stage is unchanged: 0.52 upstream and 0.50 downstream. Gans' (2007) contract-based vertical HHI is also unchanged, because no firm is integrated. Moresi and Salop's (2021) dHHI is zero, because no ownership has changed.

Yet X now has a single supplier. Weighting each chain by its volume, the average HHI of the chains' supplier portfolios rises from 0.52 to 0.84. The path entropy studied in this paper falls from 1.366 to 0.943 nats; in effective numbers, from 3.92 to 2.57 equally important paths. The whole fall sits on the upstream stage, where the customer-facing entropy falls from 0.673 to 0.250. That is, the chains face \( e^{0.250} = 1.28 \) effective suppliers instead of 1.96.

The example is small, but it isolates what the paper is about: a structural measure that sees closed links, attributes the loss to a stage, and connects it to markups and welfare under stated assumptions.

### 1.2 What the paper does, and what it claims

The K-index is the Shannon entropy over paths through the chain. Most of the mathematics behind it is known. Entropy has been proposed as a concentration measure since the 1960s. The decomposition we use is the chain rule for entropy. The mutual information between adjacent stages is the average mutual information of ecological network analysis. The maximum-entropy coupling is Sinkhorn scaling, and the identification of frictions from flows is the cross-ratio argument of log-linear and gravity models. We say this plainly, and Section 1.3 gives the sources.

What we add is the use of these tools as a competition measure for vertical chains, and a set of results that link them to market power. Specifically:

1. **Path entropy over T stages as a competition measure.** We define chain concentration as the entropy of the path distribution, with the coupling between stages filled in by maximum entropy under the known closed links. Ownership ties and contracts both enter the same way: through which links are open.
2. **Direction.** The chain rule can be read in two directions. We separate the customer-facing entropy \( h_t = H(i_t \mid i_{t+1}) \), which measures how many real suppliers the customers on the next stage face, from the supplier-facing entropy \( g_t = H(i_{t+1} \mid i_t) \). The first is the relevant object for seller power, the second for buyer power. Ulanowicz' symmetric overhead adds the two; we keep them apart.
3. **Markup floors.** Under per-customer competition, linear prices and a markup function that is increasing and convex in share, the average Lerner index on stage t is at least \( m(e^{-h_t}) \), and under a common elasticity the summed Lerner indices over the chain are at least \( (T/\varepsilon)\,e^{-K/T} \). The economics behind the stage bound is that of Dhyne, Kikkawa and Magerman (2022). What we add is the entropy bound on their kind of measure, and a small observation on weighting: the customer-facing HHI equals the *sales-weighted* mean of suppliers' shares of their customers' purchases, which is the weighting that matches accounting markups.
4. **Closure potential with price response.** A firm with share s can lower K by at most the binary entropy \( \Lambda(s) \) when it closes its own links towards one adjacent stage. In logit and CES Bertrand, the fixed-price loss \( (1/\alpha)\ln(1-q) \) from excluding whole firms is a bound on the loss once prices adjust. For partial closure, no one-sided bound exists.
5. **Machine-checked proofs.** The main results, 409 declarations in all, are formalised and checked in Lean 4 with Mathlib.

Several statements that might look like contributions are not. The decomposition \( K = \sum_t h_t \) is the chain rule. The observation that vertical ties raise effective concentration without moving shares is in Finkelstein and Friedberg (1967), as an adopted convention, and in Moresi and Salop (2021), for ownership. The identification results of Section 7 are known. Our claim is narrower: in the K-index the fall in concentration from a tie *follows from* the model, through \( h_t = H_t - I_t \), it applies to contracts as well as ownership, and it is tied to markup bounds and a welfare decomposition.

### 1.3 Related literature

**Entropy as a concentration measure.** Finkelstein and Friedberg (1967) proposed \( C = e^H \), the entropy-equivalent number of equal firms, as a measure of concentration under the Clayton Act. They derived it in three ways and adopted a rule for vertical integration and exclusive contracts under which tied volume counts for nothing, so that the measure falls without any share changing. Stigler (1967), commenting in the same issue, objected that the measure lacked a theoretical basis and proposed the HHI, derived from a theory of oligopoly. Theil (1967) and Hart (1971) treated entropy as one concentration index among several, and Hannah and Kay (1977) placed HHI and entropy in one parametric family, which in modern terms is the Rényi (1961) family. HHI is \( e^{-H_2} \), with \( H_2 \) the Rényi entropy of order 2, and Shannon entropy is order 1. We take Stigler's objection seriously: the markup results in Section 4 are stated in HHI form first and only then bounded with entropy. Finkelstein and Friedberg's vertical rule is a convention and is not consistent across their own examples; in the K-index the corresponding fall is a consequence of the coupling.

**Vertical concentration measures.** Gans (2007) derives a vertical HHI from a model in which each pair of firms bargains bilaterally efficiently over quantity and a fixed fee. In that model the volume-weighted average Lerner index of the chain equals \( \mathrm{VHHI}/\varepsilon \), with \( \mathrm{VHHI} = \sum_i s_i \max\{s_i, \sigma_i\} \), where \( s_i \) and \( \sigma_i \) are the downstream and upstream shares of firm i. Integration enters through firms active on both stages. Only integrated net suppliers raise the index; without integration VHHI equals downstream HHI, and upstream structure does not matter for the final price. Gans also derives a successive-Cournot index with linear prices, which contains the sum of squared inter-firm flows and so depends on who trades with whom. The model has two stages. Hendricks and McAfee (2010) derive a modified HHI for bilateral oligopoly.

Moresi and Salop (2013) score the unilateral pricing incentives created by a vertical merger (vGUPPI). Moresi and Salop (2021) convert these incentives into the equivalent increase in a partial-ownership HHI in the downstream market (O'Brien and Salop 2000), called dHHI. The message is that a vertical merger raises "effective concentration" without changing shares. dHHI measures the incentive created by a change in ownership, uses margins, diversion ratios and pass-through, and assumes that the targeted rival cannot switch input supplier. Moresi and Salop (2013) also argue that incentive measures are more informative than structural measures such as the HHI. The K-index is a structural measure, and Section 5 discusses what it can and cannot add to theirs.

**Markups in firm-to-firm trade.** Dhyne, Kikkawa and Magerman (2022, DKM) show with Belgian data on all domestic firm-to-firm sales that a supplier's markup rises with its share of its customers' purchases, given its share of the market. Their model has suppliers competing for each customer separately, with nested CES demand in the customer's production function as in Atkeson and Burstein (2008). This is exactly the assumption behind our stage bound (Theorem 7). DKM aggregate per-pair shares to a supplier-level measure weighted by the customers' purchases. Alviarez, Fioretti, Kikkawa and Morlacco (2023) extend the setting to bargaining with market power on both sides.

**Information theory and ecology.** The joint entropy of a Markov chain splits into conditional entropies by the chain rule (Cover and Thomas 2006), and the entropy of Markov trajectories is studied by Ekroot and Cover (1993). In ecological network analysis, the average mutual information (AMI) of a flow network, its ascendency and its overhead were introduced by Hirata and Ulanowicz (1984) and made symmetric by Ulanowicz and Norden (1990); Ulanowicz (2004) gives a review. The tools have been applied to economies as measures of efficiency and resilience (Goerner, Lietaer and Ulanowicz 2009; Huang and Ulanowicz 2014), not of market power. Jost (2007) shows that among standard diversity measures, only those of Shannon type split into independent alpha and beta components when communities carry unequal weights. With the customers on stage t+1 as communities and the suppliers as species, Jost's alpha, beta and gamma are \( e^{h_t} \), \( e^{I_t} \) and \( e^{H_t} \).

**Entropic optimal transport and gravity.** The maximum-entropy coupling with given marginals is the classic doubly constrained transport model of Wilson (1967, 1970), computed by the scaling of Sinkhorn (1964) and characterised geometrically by Csiszár (1975). With a cost on each link it is entropy-regularised optimal transport (Galichon 2016, 2021), the structure of Choo and Siow's (2006) matching model, and the structure of structural gravity, where the exporter and importer terms play the role of the row and column scalings (Anderson and van Wincoop 2003; Head and Mayer 2014). That a product-form table is identified only up to row and column scaling, and that cross-ratios are invariant, goes back to log-linear models of contingency tables (Goodman 1968). That row and column effects are identified only within connected components of the bipartite graph is familiar from Abowd, Kramarz and Margolis (1999).

**Merger screens.** Nocke and Whinston (2022) argue that screens should rest on the change in HHI rather than its level. Nocke and Schutz (2018) develop the aggregative-games approach to multiproduct oligopoly that we use for the price-response results, and Nocke and Schutz (2025) show that in logit the consumer-surplus effect of a merger without synergies is, to leading order, the naive change in HHI. Kadner-Graziano (2025) shows that vertical mergers can raise prices without any foreclosure. Riso and Zoia (2026) propose topology-aware concentration indices for weighted networks, built as quadratic forms over links rather than entropies over paths.

### 1.4 Plan

Section 2 sets out the model and the structural coupling. Section 3 defines K and its stage decomposition, relates it to HHI, and records the link to Ulanowicz' overhead. Section 4 gives the markup floors. Section 5 treats ties, foreclosure and integration, and compares the K-index with stage HHI, VHHI and dHHI. Section 6 gives the closure potential and the results with price response. Section 7 summarises the identification of frictions from flows. Section 8 describes the Lean formalisation and its limits. Section 9 sets out an empirical agenda, and Section 10 concludes. The appendix gives short proofs of the main results.

## 2. Model

### 2.1 Chain, shares and access

A chain has stages \( t = 1, \dots, T \), ordered from the first stage (raw material) to the last (retail). Stage t has a finite set of firms, each an entity under common control. A *path* is a sequence \( \omega = (i_1, \dots, i_T) \) with one firm per stage, and \( p(\omega) \) is the probability that a randomly chosen unit of final consumption passed through that path.

The data are of two kinds:

- shares \( s_t \) on each stage, measured in volume that reaches final consumption, so that each stage's shares sum to one, and
- an access matrix \( A^{(t)} \) between stages t and t+1, with \( A_{ij} = 1 \) if firm i can supply firm j, \( A_{ij} = 0 \) if the link is closed, and \( 0 < A_{ij} < 1 \) if it is open but impeded.

The model has fixed proportions: one unit of input per unit of output at each stage. Shares are taken as given; Section 4 states where this matters.

### 2.2 The structural coupling

Shares say how much each firm sells and buys. They do not say who trades with whom. We fill this in with a rule: between adjacent stages, the coupling \( P^{(t)} \) is the joint distribution with the largest Shannon entropy among all distributions with row sums \( s_t \), column sums \( s_{t+1} \), and zeros on closed links. We call it the *structural coupling*. The path distribution is then assembled stage by stage as a Markov chain.

When some permitted coupling is positive on every open link, the structural coupling has product form,

```latex
P^{(t)}_{ij} = u_i\,A_{ij}\,v_j ,
```

with positive scalings u and v that are unique up to a common factor. It exists if there is any permitted coupling, it is unique, and any permitted coupling of this form is the maximiser (foundation paper, Appendix A, Theorems A1, A2, A5–A7). It is computed by Sinkhorn iteration: scale the rows and the columns in turn until the marginals match. The iteration converges once *dead links* are removed: links that are open in A but cannot carry volume in any permitted coupling because the shares leave no room. The foundation paper (Appendix A.2) gives an exhaustive criterion for dead links, based on saturated subsets, and a max-flow procedure that finds them.

The recognition result is what makes computations checkable. An implementation does not need to be trusted: if its output has the right marginals and product form, it is the structural coupling.

With all links open, the structural coupling is the product of the shares, so the stages are independent. In the 2 × 2 example, \( p(\mathrm{L1}, X) = 0.6 \times 0.5 = 0.30 \).

**Why maximum entropy.** There are three reasons. It is the least committal distribution consistent with what is known. It describes what the structure *permits*, not incidental features of a particular period's flows. And it has a choice-theoretic foundation, given next.

### 2.3 A logit microfoundation

Let the value of a path to a buyer be additive over stages and links, with a cost \( c_{ij} \) on the link from i to j, plus an i.i.d. Gumbel shock with scale \( 1/\alpha \). The probability of a path is proportional to \( e^{\alpha \delta_\omega} \). Summing out every stage except t and t+1 leaves a factor that depends only on i, a factor that depends only on j, and the factor \( e^{-\alpha c_{ij}} \). So the coupling between adjacent stages has product form with

```latex
A_{ij} = e^{-\alpha c_{ij}} .
```

This is Theorem 19 (b) of the foundation paper. A closed link is the limit \( c_{ij} \to \infty \), and the structural coupling is the case where all open links carry the same cost. The friction coupling with \( 0 < A_{ij} < 1 \) is the minimiser of \( \mathrm{KL}(P \,\|\, A) \) over permitted couplings, and any permitted coupling of the form \( u_i A_{ij} v_j \) is that minimiser (Theorem 19 a). With \( A_{ij} = e^{-\alpha c_{ij}} \) this is an entropy-regularised transport problem in the sense of Galichon (2016).

The random shock can be read as taste, which suits the retail stage, or as a match-specific procurement cost, which suits intermediate stages with homogeneous goods, as in Eaton and Kortum (2002).

### 2.4 Three levels

The same formulas can be computed at three levels:

| Level | Data | What it describes |
| --- | --- | --- |
| Structural | shares and open/closed links | what the structure permits |
| Friction | shares and an access matrix with values in [0, 1], estimated from flows | what the impediments permit |
| Realised | observed flows between adjacent stages | what happens |

At given shares, structural K is the largest of the three, because it is a maximum over all permitted couplings. The structural level is an *upper* bound on the choice customers actually have. Real firm-to-firm networks are sparse: DKM (2022, p. 15) report that the median Belgian firm buys from two suppliers per sector. The structural \( I_t \) with open access is therefore a lower estimate of the binding in the data, not an estimate of it. Section 7 returns to the other two levels.

## 3. K and its stage decomposition

### 3.1 Definition

The K-index is the Shannon entropy of the path distribution, in nats:

```latex
K = -\sum_{\omega} p(\omega)\ln p(\omega).
```

\( e^K \) is the effective number of paths: the number of equally likely paths that would give the same entropy. A higher K means less concentration, the opposite direction of the HHI.

Write \( H_t \) for the entropy of the shares on stage t and \( I_t \) for the mutual information between stages t and t+1 under the coupling. In the 2 × 2 example, \( H_1 = 0.673 \) and \( H_2 = 0.693 \). With open access \( I_1 = 0 \) and \( K = 1.366 \). With L2's refusal to supply X, \( I_1 = 0.423 \) and \( K = 0.943 \).

### 3.2 The chain rule

Because the path distribution is a Markov chain built from the couplings, the chain rule for entropy gives two equivalent forms.

**Theorem 1 (horizontal and vertical).**

```latex
K = \sum_{t=1}^{T} H_t - \sum_{t=1}^{T-1} I_t , \qquad I_t \ge 0 .
```

**Theorem 2 (customer-facing stage entropy).** Let \( h_t = H(i_t \mid i_{t+1}) \) for \( t < T \) and \( h_T = H_T \). Then

```latex
h_t = H_t - I_t , \qquad K = \sum_{t=1}^{T} h_t .
```

This is the chain rule for the joint entropy of a Markov chain, read from the last stage backwards (Cover and Thomas 2006). We do not claim it as a result. What it gives is an interpretation. \( h_t \) is the entropy of supplier choice on stage t as the customers on stage t+1 face it, averaged over customers with their volume shares as weights. It falls when shares concentrate (lower \( H_t \)) and when ties lock in who trades with whom (higher \( I_t \)). K is the sum of these stage terms, so the loss from a tie is attributed to the stage where it occurs.

In the example, after the refusal, chain X has one supplier (entropy 0) and chain Y buys 20 % from L1 and 80 % from L2 (entropy 0.500). So \( h_1 = 0.250 \) and \( K = 0.250 + 0.693 = 0.943 \).

### 3.3 Direction: customer-facing and supplier-facing entropy

The chain rule can equally be read forwards:

```latex
K = H_1 + \sum_{t=1}^{T-1} g_t , \qquad g_t = H(i_{t+1} \mid i_t) = H_{t+1} - I_t .
```

\( g_t \) is the entropy of customer choice as the suppliers on stage t face it. The two readings give the same K but different stage profiles. In the 2 × 2 example after the refusal, \( h_1 = 0.250 \) and \( g_1 = 0.270 \).

We use \( h_t \) for seller power and \( g_t \) for buyer power. Theorems 5–8 below are stated for sellers. Under Cournot oligopsony they apply in mirror image, with the markdown bounded by buyer-facing concentration and the supply elasticity. We state the mirror only as theory: DKM (2022, footnote 12) report no support for a buyer-power effect in their data, a result that has no table and cannot be checked from their replication files. Their Appendix E.1 sketches the bargaining channel through which buyer concentration would lower supplier markups.

### 3.4 Relation to HHI, and why Shannon

HHI and Shannon entropy are orders 2 and 1 of the Rényi family. Order 2 gives more weight to large firms.

**Theorem 3 (ordering).** For every share vector, \( \mathrm{HHI} \ge e^{-H} \), with equality when the shares are equal.

So \( e^{H} \ge 1/\mathrm{HHI} \): entropy always counts at least as many effective firms as the HHI numbers-equivalent (Adelman 1969). For the Norwegian grocery stage in 2024 (shares 43.5, 29.2, 23.9 and 3.3 %), HHI is 0.333 and \( e^H = 3.24 \), against \( 1/\mathrm{HHI} = 3.01 \). A stage that is concentrated in entropy terms is therefore concentrated in HHI terms. The converse fails: a dominant firm with a large fringe can have high HHI and moderate entropy.

**Theorem 4 (open access).** If all links are open, \( K = \sum_t H_t \), and the probability that two random units took the same path is the product of the stages' HHIs.

Why not use the order-2 analogue, the path HHI \( \sum_\omega p(\omega)^2 \)? There are two reasons.

- **Decomposition.** The grouping property that underlies the chain rule, together with symmetry and continuity, characterises Shannon entropy up to a constant (Faddeev 1956). Jost (2007) reaches the same conclusion from diversity partitioning: with unequal community weights, only Shannon-type measures split into an alpha component that never exceeds gamma and an independent beta. Our weights, the customers' volume shares, are unequal in all cases of interest.
- **Monotonicity under closure.** Closing a link never raises K (Theorem 11), but it can lower the path HHI. In the foundation paper's example, closing the link between two small firms (shares about 21 % on each stage) lowers path HHI from 0.442 to 0.420, so its numbers-equivalent rises from 2.26 to 2.38 effective paths. \( e^K \) falls from 2.82 to 2.66. Gans' (2007) successive-Cournot index contains the path HHI as one of its terms and inherits the problem. In the same example it falls from 1.771 to 1.750 when the link is closed (overlap note on Gans, example B).

Shannon entropy is therefore the backbone. HHI enters through Theorem 3 and through the markup results, which are first stated in HHI form.

### 3.5 Remark: the relation to Ulanowicz' network analysis

For one pair of stages, \( I_t \) is exactly the average mutual information (AMI) of the bipartite flow network between them, in the sense of Hirata and Ulanowicz (1984) and Ulanowicz (2004). The relation extends to the whole chain.

Read the chain as one flow network: an import node feeding stage 1, the flows between stages, and an export node absorbing stage T. Let the throughput of every stage be V. Ulanowicz and Norden (1990) define the development capacity \( C = \mathrm{TST}\cdot H(\text{flows}) \), the ascendency \( A = \mathrm{TST}\cdot\mathrm{AMI} \), and the symmetric overhead \( \Phi = C - A \), where TST is total system throughput.

**Remark (Ulanowicz overhead).** For a layered chain without cycles or losses between stages,

```latex
\Phi = 2V\,K , \qquad A = V\Big[(T+1)\ln(T+1) + \sum_{t=1}^{T-1} I_t\Big].
```

The proof takes two lines from Ulanowicz and Norden's equations 10–12, which split the overhead into the parts on imports, internal flows and losses. In a layered chain, import overhead is \( V H_1 \), internal overhead is \( V \sum_t (h_t + g_t) \), and export overhead is \( V H_T \). Grouping the terms as \( (\sum_t h_t + H_T) + (H_1 + \sum_t g_t) \) gives the chain rule read backwards plus the chain rule read forwards, that is, 2K (Appendix A.5).

We have not found this written out in the literature we reviewed: Hirata and Ulanowicz (1984), Ulanowicz and Norden (1990), Ulanowicz (2004), Goerner, Lietaer and Ulanowicz (2009) and Huang and Ulanowicz (2014). We have not read Ulanowicz (1986), and we have not searched the later network-analysis literature systematically. With the one-sided definitions of 1984, the overhead of the same chain is \( V(K + \ln(T+1)) \).

The remark matters for two reasons. First, it places K in an established literature: for layered chains, K is half of Ulanowicz' overhead per unit of throughput. Second, it shows what the K-index does differently. Ulanowicz' overhead adds \( h_t \) and \( g_t \). The K-index keeps them apart, because one measures the choice customers have and the other the choice suppliers have. In the 2 × 2 example with refusal, Ulanowicz' internal term is 0.520, which is \( h_1 = 0.250 \) plus \( g_1 = 0.270 \). With V = 100 and the closed network, Φ is 273.2 under open access and 188.7 after the refusal: 2V times 1.366 and 0.943. Network analysis reads the change as higher efficiency and lower resilience (Goerner, Lietaer and Ulanowicz 2009); we read it as less choice for X.

## 4. Markup floors

Entropy does not determine markup. The share vectors (0.50, 0.25, 0.25) and (0.41, 0.41, 0.18) have the same entropy but different HHI and different markups in every model below. What entropy gives is a lower bound that holds across a class of conduct assumptions. This section states the class and the bounds.

### 4.1 Assumptions

The results in this section rest on four assumptions. We list them in one place because the bounds are only as good as they are.

- **A1 (markup function).** On each stage, a firm's markup (or Lerner index) is a function \( m(s) \) of its own share, increasing and convex on [0, 1]. Cournot with a homogeneous good gives Lerner \( = s/\varepsilon \) (Cowling and Waterson 1976). Bertrand with logit demand gives \( p - c = 1/(\alpha(1-s)) \), and Bertrand with CES demand gives Lerner \( = 1/(\sigma - (\sigma - 1)s) \) (Anderson, de Palma and Thisse 1992). All three are increasing and convex. Homogeneous Bertrand (m = 0) and full collusion (m constant) satisfy the bounds trivially, but in those cases concentration does not matter.
- **A2 (per-customer competition).** The suppliers on stage t compete for each customer on stage t+1 separately. A supplier's relevant share at a customer is its share of that customer's purchases from the stage, taken from the coupling.
- **A3 (linear prices).** Inputs are sold at linear per-unit prices, so that margins stack along the chain. With efficient contracts, such as two-part tariffs or the bilaterally efficient bargaining in Gans (2007), upstream concentration and exclusivity between independent firms do not affect the final price in simple models. They shift surplus instead.
- **A4 (given shares).** Shares are fixed when the bounds are evaluated. After a merger, shares respond. Section 6 and Appendix B of the foundation paper handle that through simulation.

A1 is an assumption, not a result. It has partial empirical support. DKM (2022) find, in reduced form, that markups rise with the supplier's share of its customers' purchases: one standard deviation of the share adds about 1.5 percentage points to the accounting markup within firm (their Table 2). The relation is strongest in the sectors with the lowest estimated elasticity of substitution (their Table D.8), even though in five of 29 sectors their estimated nested-CES model implies the opposite sign. That suggests the sign problem lies in the parametric model rather than the data. Their evidence supports monotonicity. It does not support convexity, and we know of no direct test of it. A2 is their modelling assumption, and their data support it. A3 is the assumption that separates our results from Gans' contract model, and Section 5 returns to it.

### 4.2 One stage

**Theorem 5 (convex markup bound).** Let m be increasing and convex on [0, 1]. Then the share-weighted average markup on a stage satisfies

```latex
M = \sum_i s_i\, m(s_i) \;\ge\; m(\mathrm{HHI}) \;\ge\; m\!\left(e^{-H}\right).
```

The first inequality is Jensen's inequality with weights \( s_i \), since \( \sum_i s_i \cdot s_i = \mathrm{HHI} \). The second follows from Theorem 3 and monotonicity. Both hold with equality when the shares are equal.

*Example.* On the grocery stage under Cournot with \( \varepsilon = 2 \), the exact average Lerner index is \( \mathrm{HHI}/\varepsilon = 0.166 \) and the entropy bound is \( e^{-H}/\varepsilon = 0.154 \).

The bound can be loose. For a dominant firm with a fringe under logit, the foundation paper reports an average markup of \( 2.86/\alpha \), an HHI bound of \( 2.11/\alpha \) and an entropy bound of \( 1.41/\alpha \). The more skewed the shares, the further the entropy bound falls below the HHI bound.

### 4.3 The stage bound with customer-facing HHI

Under A2, each customer j on stage t+1 has its own supplier portfolio \( x_{ij} = P_{ij}/c_j \), where \( c_j \) is j's share of stage t+1. Define the customer-facing HHI as the volume-weighted average of the portfolio HHIs:

```latex
\mathrm{HHI}^{\mathrm{cust}}_t = \sum_j c_j \sum_i x_{ij}^2 .
```

**Theorem 7 (stage bound).** Under Cournot with elasticity \( \varepsilon_t \) at each customer, the average Lerner index on stage t is

```latex
\bar L_t \;=\; \frac{\mathrm{HHI}^{\mathrm{cust}}_t}{\varepsilon_t} \;\ge\; \frac{e^{-h_t}}{\varepsilon_t} \;=\; \frac{e^{-H_t}\,e^{I_t}}{\varepsilon_t}.
```

The equality is Cournot applied customer by customer. The inequality applies Theorem 3 to each customer's portfolio and then Jensen's inequality to the convex function \( e^{-x} \) (Appendix A.2). For a general m satisfying A1 and common across customers, the bound is \( m_t(e^{-h_t}) \).

The last expression is the point of the result. Ties do not change \( H_t \), but they raise \( I_t \), and the floor scales with \( e^{I_t} \). A tie with \( I_t = \ln 2 \) doubles it. In the 2 × 2 example with \( \varepsilon = 2 \), the refusal raises the customer-facing HHI from 0.52 to 0.84, so the average upstream Lerner index rises from 0.26 to 0.42. The entropy floor rises from 0.255 to 0.389, a factor of \( e^{0.423} = 1.53 \).

We present Theorem 7 as an entropy bound on a known measure, not as a new model of markups. The economics is DKM's: per-customer competition, with markups that depend on the supplier's share of each customer's purchases.

**Weighting.** There is one point where the customer-facing HHI differs from DKM's aggregate. Write \( p(i,j) \) for the volume on the link from supplier i to customer j, \( s_i \) for i's share of its stage and \( x_{ij} = p(i,j)/c_j \) for i's share of j's purchases. Then

```latex
\mathrm{HHI}^{\mathrm{cust}}_t = \sum_i s_i\,\tilde s_i , \qquad
\tilde s_i = \sum_j \frac{p(i,j)}{s_i}\,x_{ij} = \frac{\sum_j c_j x_{ij}^2}{\sum_j c_j x_{ij}} .
```

So the customer-facing HHI is the sales-weighted average over suppliers of \( \tilde s_i \), each supplier's share at its customers, weighted by its *sales* to each. DKM weight the same per-pair shares by the customers' *purchases*:

```latex
s^{\mathrm{DKM}}_i = \frac{\sum_j c_j x_{ij}}{\sum_{j:\,x_{ij}>0} c_j} \;\le\; \tilde s_i ,
```

by the Cauchy–Schwarz inequality, with equality only when the supplier has the same share at every customer. Under the structural coupling with open access, \( x_{ij} = s_i \) for all j, and the two coincide. They differ exactly when ties are present, that is, when \( I_t > 0 \).

The sales weighting is the one that matches DKM's own dependent variable. A supplier's accounting Lerner index, one minus cost over sales, equals the sales-weighted average of its per-pair Lerner indices. Under Cournot with a homogeneous good, the per-pair Lerner index is \( x_{ij}/\varepsilon \), so the accounting Lerner index is exactly \( \tilde s_i/\varepsilon \). In the 2 × 2 example after the refusal, DKM's measure gives L1 0.600 and L2 0.800, while the sales-weighted measure gives 0.867 and 0.800. L1 has gained a captive customer, and the purchase weighting does not register it. The two measures rank the suppliers in opposite order. Both Cournot and DKM's own Bertrand specification give L1 the higher markup (overlap note on DKM, Section 2.3). This is a small point, and the algebra is elementary; it is not machine-checked.

**Remark (nested CES).** DKM's Appendix E.2.1 gives the Cournot version of their nested-CES model. When the sector is a small part of the customer's input bundle, the per-pair Lerner index is \( (1 - x_{ij})/\sigma + x_{ij}/\rho \), where \( \sigma \) is the elasticity of substitution between suppliers within the sector and \( \rho \) the elasticity between sectors. It is linear in the share, so the sales-weighted stage average is exact:

```latex
\bar L_t = \frac{1}{\sigma} + \Big(\frac{1}{\rho} - \frac{1}{\sigma}\Big)\mathrm{HHI}^{\mathrm{cust}}_t
\;\ge\; \frac{1}{\sigma} + \Big(\frac{1}{\rho} - \frac{1}{\sigma}\Big)e^{-h_t} \qquad (\rho < \sigma).
```

Theorem 7 is the limit \( \sigma \to \infty \) with \( \rho = \varepsilon \): a homogeneous good within the stage. The entropy bound holds for the whole family. In the Bertrand version of DKM's model, the per-pair markup function \( 1/(\sigma - (\sigma - \tilde\rho)x) \) is increasing and convex if and only if \( \sigma > \tilde\rho \), where \( \tilde\rho \) is a weighted average of \( \rho \) and the upper-nest elasticity. A1 then holds, and the bound applies. In the 2 × 2 example with their estimated parameters (\( \sigma_v = 4 \), \( \eta = 1.67 \)), the stage-average Lerner index after the refusal is 0.515, above \( m(\mathrm{HHI}^{\mathrm{cust}}) = 0.490 \) and \( m(e^{-h_1}) = 0.458 \) (overlap note on DKM).

### 4.4 The chain bound

With linear prices, margins stack (Spengler 1950). Count stages from the consumer, let stage t sell at \( p_t \) and buy at \( p_{t+1} \), and let it take the Lerner index \( L_t < 1 \). Then \( p_{t+1} = p_t(1 - L_t) \), and

```latex
\frac{P}{c} = \prod_t \frac{1}{1 - L_t}, \qquad \ln\frac{P}{c} \;\ge\; \sum_t L_t .
```

Log price over cost is additive over stages, whatever the conduct. This is what makes a stage-by-stage decomposition relevant for prices.

**Theorem 8 (K-markup bound).** With a common elasticity \( \varepsilon \) and Cournot per customer on every stage,

```latex
\sum_{t=1}^{T} \bar L_t \;\ge\; \frac{1}{\varepsilon}\sum_{t=1}^{T} e^{-h_t} \;\ge\; \frac{T}{\varepsilon}\,e^{-K/T}.
```

The first inequality is Theorem 7 summed over stages. The second is the inequality between the arithmetic and geometric means applied to \( e^{-h_t} \), using \( \sum_t h_t = K \). Equality requires all stages to be equally concentrated.

*Example.* In the 2 × 2 example with refusal and \( \varepsilon = 2 \), the exact sum of Lerner indices is \( (0.84 + 0.50)/2 = 0.67 \), the sum of stage bounds is 0.639, and the K bound is 0.624.

**The bottleneck.** Theorem 8 is loose when stages differ, and the same K can hide a bottleneck. Table 1 uses symmetric stages with open access and \( \varepsilon = 2 \).

*Table 1. Same K, different bottlenecks (ε = 2).*

| Firms per stage | K (nats) | Σ HHI\_t/ε (exact sum of Lerner) | K bound (Theorem 8) |
| --- | --- | --- | --- |
| (3, 4) | 2.485 | 0.292 | 0.289 |
| (2, 6) | 2.485 | 0.333 | 0.289 |
| (12, 1) | 2.485 | 0.542 | 0.289 |
| (4, 4, 4) | 4.159 | 0.375 | 0.375 |
| (2, 8, 4) | 4.159 | 0.438 | 0.375 |

The chain (12, 1) has a monopoly on its last stage and the same K as (3, 4). A single aggregate cannot see that. The stage profile \( (h_1, \dots, h_T) \) is therefore the primary output, and K is a summary of it. The same lesson applies to Ulanowicz' system-level indices, which are also equal across the first three rows. Gans' successive-Cournot index ranks the three chains in the same order as the exact sum, so on this dimension it does better than K.

### 4.5 What the bounds do not say

- **They are floors.** Actual markups can lie far above them, especially with skewed shares or coordinated conduct.
- **Conduct is assumed.** The bounds hold for every m satisfying A1, but which conduct fits a market cannot be read off shares (Bresnahan 1989).
- **The structural level understates ties.** Because real networks are sparse, structural \( h_t \) with open access overstates the choice customers have. For markups, the realised level is the relevant one.
- **Contracts matter.** Under A3's alternative, efficient contracts, the upstream terms in Theorem 8 lose their link to the final price. The access channel in Section 6 does not depend on A3.

## 5. Ties, foreclosure and integration

### 5.1 Exclusivity and refusal to supply

A tie puts zeros in the access matrix. Shares stay put, so stage HHI does not move. The K-index sees the tie through \( I_t \) and \( h_t \). Table 2 uses the three-stage chain of the foundation paper: raw material (50/30/20 %), distribution (40/30/20/10 %) and retail (40/35/25 %), with \( \varepsilon = 2 \) and Cournot per customer.

*Table 2. Ties and a horizontal merger in a three-stage chain (ε = 2).*

| Scenario | \( I_1 \) | \( h_1 \) | \( h_2 \) | \( h_3 \) | K | \( e^K \) | Customer-facing HHI, stage 1 | Σ Lerner, exact | Theorem 7 bound | Theorem 8 bound |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Open access | 0 | 1.030 | 1.280 | 1.081 | 3.390 | 29.7 | 0.380 | 0.512 | 0.487 | 0.485 |
| A: distributor 1 buys only from raw-material firm 1 | 0.423 | 0.607 | 1.280 | 1.081 | 2.967 | 19.4 | 0.633 | 0.639 | 0.581 | 0.558 |
| B: raw-material firm 1 refuses distributors 3 and 4 | 0.274 | 0.755 | 1.280 | 1.081 | 3.116 | 22.5 | 0.543 | 0.594 | 0.544 | 0.531 |
| D: distributors 3 and 4 merge | 0 | 1.030 | 1.089 | 1.081 | 3.199 | 24.5 | 0.380 | 0.533 | 0.517 | 0.516 |

In scenarios A and B no share changes. Stage HHI is 0.380, 0.300 and 0.345 in the first three rows. The whole effect runs through \( I_1 \). Scenario A removes a third of the effective paths. In scenario B, distributors 3 and 4 face two suppliers instead of three, which is raising rivals' costs (Ordover, Saloner and Salop 1990) expressed in the K-index. Scenario D is a horizontal merger. It changes a share, and it is assessed with \( \Delta\mathrm{HHI} \) on the stage, as Section 5.4 explains. The ordering exact ≥ Theorem 7 ≥ Theorem 8 holds in every row. Foreclosure theory is surveyed in Hart and Tirole (1990) and Rey and Tirole (2007).

### 5.2 Integration without foreclosure

If an upstream firm acquires a downstream firm and both continue to trade with everyone, the access matrix is unchanged. The structural coupling, K and every \( h_t \) are then unchanged. The K-index does not penalise the integration.

In the model of Section 4, with linear prices and Cournot on each stage, integration without foreclosure *lowers* markups, because internal supply carries no margin. If two stages with three and four firms are fully integrated into one stage with four, the price margin \( (P-c)/(a-c) \) falls from 0.40 to 0.20 under linear demand (Greenhut and Ohta 1979). When only one pair integrates, the net effect is ambiguous (Salinger 1988).

This conclusion is model-specific, and the literature reaches the opposite one in other models:

- In Gans' (2007) bargaining model, an integrated *net supplier* raises the chain's average Lerner index, with no link closed. In his first vertical example, the integration of one of four equal upstream firms with one of ten equal downstream firms raises VHHI from 1000 to 1150.
- Moresi and Salop (2021) find downstream pricing pressure without foreclosure: the merged downstream firm internalises the margin its upstream partner earns on sales to rivals (the second term of their equation 6).
- Kadner-Graziano (2025) shows that vertical mergers can raise prices without foreclosure.

Integration without foreclosure is therefore a known type II risk for the K-index: it does not flag such a merger, and in some models the merger harms consumers. The friction level (Section 7) can register harm that arises through worse terms rather than closed links, but only once flows are observed. Integration without foreclosure should be assessed with tools built for it, such as vGUPPI (Moresi and Salop 2013) or bargaining-based simulation (Sheu and Taragin 2021).

### 5.3 A comparison of four measures

Table 3 compares the K-index with stage HHI, Gans' contract-based VHHI and Moresi and Salop's dHHI on four kinds of case. dHHI uses the authors' default values: pass-through 0.5 and a margin ratio of 0.3.

*Table 3. Four measures on four kinds of case.* HHI, VHHI and dHHI are in points (0–10,000). −ΔK is in nats, and a positive number means K falls. Customer-facing HHI is on the 0–1 scale for the upstream stage.

| Case | Δ stage HHI | Δ VHHI (Gans) | dHHI (Moresi–Salop) | −ΔK | Customer-facing HHI |
| --- | --- | --- | --- | --- | --- |
| (i) 2 × 2: L2 refuses X, no merger | 0 | 0 | 0 | 0.423 | 0.52 → 0.84 |
| (ii) 2 × 2: L2 acquires Y, no refusal | 0 | 0 | 300 | 0 | 0.52 → 0.52 |
| (ii′) 2 × 2: L2 acquires Y and refuses X | 0 | 0 | 1,550 | 0.423 | 0.52 → 0.84 |
| (iii) Gans example 1: ten downstream firms at 10 %, one integrates with one of four upstream firms at 25 % and buys only internally | 0 | +150 | 68\* | 0.157 | 0.250 → 0.333 |
| (iii) Gans example 2: eight at 10 % and one at 20 %; the 20 % firm integrates and buys only internally | 0 | +100 | 120\* | 0.375 | 0.250 → 0.4375 |
| (iv) Structure of example 1, exclusive purchasing contract without ownership | 0 | 0 | 0 | 0.157 | 0.250 → 0.333 |

\* Computed here from Moresi and Salop's (2021) equation 6 with the default margin ratio: only the second term applies, because the integrated firm stops buying from rivals (customer foreclosure, which dHHI does not cover) but keeps selling to them. The upstream partner's share of each rival's purchases, 0.25, is taken from the pre-merger open-access coupling. The value for example 1 is 67.5.

Rows (i), (ii) and (ii′) are from the overlap note on Moresi and Salop. The VHHI entries in (iii) and (iv) are Gans' own, with the arithmetic corrected. Gans reports downstream HHI of 1300 in example 2, but the stated shares give 1200, so VHHI goes from 1200 to 1300. The increase of 100 is as he reports. The VHHI entry in row (ii) is computed here: the merged firm L2–Y has an upstream share of 0.4 below its downstream share of 0.5, so it is a net buyer, and VHHI stays at 5,000. Every entry was recomputed with the script described in Section 8.

### 5.4 Reading the comparison

**Refusal without merger (i).** Stage HHI, VHHI and dHHI all register zero, and the K-index registers the full fall. This is the case the K-index is built for. Gans' successive-Cournot index does move, from 1.280 to 1.440 in \( \varepsilon \)-scaled units, because it contains the sum of squared inter-firm flows. As noted in Section 3.4, it is not monotone under closure in general.

**Merger without refusal (ii).** Here the measures point the other way: dHHI gives 300 points, and the K-index gives nothing. dHHI measures the incentive a change in ownership creates; the K-index measures links that are closed. Neither is a special case of the other. In (ii′), where the merger is followed by refusal, both register the change. The foreclosure term in dHHI, 1,250 of the 1,550 points, does not depend on how much of X's purchases L2 supplied, because dHHI assumes the rival cannot switch. In the K-index the fall would be small if L2 supplied only a little of X's needs, because X could buy the rest from L1.

**Gans' integration examples (iii).** Gans ranks example 2 as less harmful than example 1 (+100 against +150), because the integrated firm in example 2 is only a small net supplier: 5 % of external sales against 15 %. The K-index ranks example 2 as more than twice as harmful (0.375 against 0.157), because the three other upstream firms lose access to 20 % of the downstream market rather than 10 %. The two measures capture different channels. Gans measures the exploitation of bargaining power by an integrated supplier. The K-index measures the loss of paths, here customer foreclosure, which has no price effect in Gans' contract model because upstream structure does not affect the final price there. dHHI computed with default values ranks the two examples as the K-index does.

**Contract versus ownership (iv).** The K-index treats an exclusive contract and an integration that closes the same links in the same way: K falls by 0.157 in both. Contract VHHI and dHHI see only the ownership change. Gans' successive-Cournot index sees both, but with opposite signs: the contract raises it from 0.375 to 0.383, and the integration lowers it to 0.363, because it removes a double margin. For example 2 the corresponding figures are 0.400 → 0.434 (contract) and 0.400 → 0.354 (integration).

The table does not show that one measure is right. It shows that the measures answer different questions, and that their rankings can reverse in simple cases. The cases where they disagree are the informative ones for an empirical test (Section 9).

**Mergers are assessed with ΔHHI, not ΔK.** For a horizontal merger, the fall in entropy is of first order in the merging shares, while the HHI change and the welfare effect are of second order (Nocke and Schutz 2025). The K-index therefore reports \( h_t \) and K for the chain context and leaves the merger test to \( \Delta\mathrm{HHI} \) and simulation. It also does not translate into a merger test in its own right. A level threshold on \( h_t \), obtained from an HHI threshold through \( \ln(1/\mathrm{HHI}^*) \), is a screening flag. Nocke and Whinston (2022) argue that merger screens should rest on changes, not levels, and the change rules we would use for vertical ties are not calibrated.

## 6. Closure potential and price response

### 6.1 The closure potential

How much can a single firm lower K on its own? Let \( \Lambda(s) = -s\ln s - (1-s)\ln(1-s) \) be the binary entropy of the question "did the unit pass through this firm?".

**Theorem 16 (closure potential).** Let a firm have share s on its stage. Whichever of its own links towards one adjacent stage it closes, the structural K falls by at most \( \Lambda(s) \):

```latex
-\Delta K \;\le\; \Lambda(s),
```

with equality exactly when counterparties with combined share s are bound entirely to the firm, so that the chain splits into the firm's silo and the rest.

The idea of the proof is that when only the firm's own row is changed, every other firm on the stage keeps a common distribution over counterparties in the maximum-entropy coupling. The counterparty then depends on the stage only through a binary variable, and mutual information with a binary variable is at most its entropy (Appendix A.4). The inequality \( I(X;Y) \le H(f(X)) \) is standard. What we add is its use as a measure of the threat of foreclosure, in the same unit as K.

*Example.* In the 2 × 2 example, L2 (40 %) closes its link to X and K falls by 0.423. Its potential is \( \Lambda(0.4) = 0.673 \), so it has used 63 % of it.

*Table 4. Closure potential of single firms.* The last column is \( 1 - e^{-\Lambda} \): the largest fraction of effective paths the firm can remove towards one adjacent stage.

| Firm | Share | Λ (nats) | Largest share of paths removed |
| --- | --- | --- | --- |
| One small bakery | 1 % | 0.056 | 5 % |
| Bunnpris (grocery) | 3.3 % | 0.145 | 13 % |
| Rema (grocery) | 23.9 % | 0.550 | 42 % |
| Coop (grocery) | 29.2 % | 0.604 | 45 % |
| NorgesGruppen (grocery) | 43.5 % | 0.685 | 50 % |
| A merged bakery | 50 % | 0.693 | 50 % |

Three properties are useful. The formula is the same for a buyer and a seller. It peaks at 50 %, so a firm can at most halve the effective number of paths towards one neighbour on its own. And the ratio of a firm's actual contribution to \( I_t \) to \( \Lambda(s) \) is a utilisation rate that can be tracked over time.

### 6.2 Relation to dHHI

In the symmetric case of Moresi and Salop (2021, equation 7), \( \mathrm{dHHI} = \beta\,S_D(1 - S_D) \), where \( S_D \) is the downstream merging firm's share and \( \beta \) collects pass-through and the margin ratio. \( S_D(1-S_D) \) is half the Gini–Simpson index of the binary split "D or not D", the order-2 counterpart of the binary Shannon entropy. So dHHI and \( \Lambda \) are order 2 and order 1 of the same binary split, as HHI and H are on a single stage. Both vanish at 0 and 1, are symmetric, and peak at one half. One can check that \( \Lambda(s) \ge 4\ln 2\cdot s(1-s) \), with equality only at \( s = 1/2 \). Entropy gives small firms relatively more weight.

The similarity is one of form. In dHHI, s is the downstream partner's share; in \( \Lambda \), it is the share of the firm that closes. For silos of equal size the two rank cases alike. For silos of unequal size, the overlap note on Moresi and Salop finds that 10 of 36 pairs of cases are ranked in opposite order.

### 6.3 The access channel at fixed prices

The markup channel of Section 4 depends on linear prices. A second channel does not: the value to buyers of having many paths. Let path \( \omega \) give buyers mean utility \( \delta_\omega \) plus a Gumbel shock with scale \( 1/\alpha \).

**Theorem 9 (log-sum decomposition).**

```latex
CS = \frac{1}{\alpha}\ln\sum_{\omega} e^{\alpha\delta_\omega} \;=\; \mathbb{E}_p[\delta] + \frac{K}{\alpha}.
```

The log-sum form of consumer surplus is Small and Rosen (1981), and the decomposition is the Gibbs variational identity. Entropy here is a component of welfare, not an indicator of it.

**Theorem 10 (closure at fixed prices).** If paths carrying choice probability q are closed and prices do not change, \( \Delta CS = (1/\alpha)\ln(1-q) \).

**Theorem 11 (structural monotonicity).** Closing links never raises structural K, and starting from open access, \( -\Delta K \ge -\ln(1-q) \).

In the 2 × 2 example, the link from L2 to X carries \( q = 0.20 \), so the fixed-price loss is \( 0.223/\alpha \) per purchase, while K falls by 0.423. \( \Delta K/\alpha \) is not a welfare measure: monetary losses from closure are computed with \( \ln(1-q) \), never with \( \Delta K \).

### 6.4 Price response

When firms are excluded, the remaining firms face less competition. The question is whether the fixed-price number is then a bound.

**Theorem 17 (closure with price response).** Assume Bertrand competition with logit demand, an outside option and constant marginal costs, with multiproduct firms. If the entire product range of one or more firms is removed, and they had choice mass q before, then in the new equilibrium

```latex
\Delta CS \;\le\; \frac{1}{\alpha}\ln(1-q),
```

with strict inequality when q > 0 and at least one firm remains. The same holds for CES Bertrand, with \( \alpha \) replaced by \( \sigma - 1 \) and \( \Delta CS \) by the change in log utility.

The proof uses the aggregative structure of Nocke and Schutz (2018). Each firm's equilibrium markup depends on the market only through the aggregate \( \mathcal{A} = 1 + \sum_j e^{\alpha\delta_j} \), and a firm's attractiveness \( x_f(\mathcal{A}) \) is increasing in \( \mathcal{A} \). Removing firms lowers the aggregate. The remaining firms respond by raising prices, which lowers it further, so the new aggregate lies below \( (1-q)\mathcal{A}_0 \). Because \( \alpha CS = \ln\mathcal{A} \), the result follows. The result is close to known comparative statics in aggregative games, where exit raises the prices of the remaining firms (Anderson, Erkal and Piccinin 2020); we state it as a bound on welfare in the form the closure formula needs.

**Theorem 18 (partial closure).** If a fraction \( \tau \) of firm f's product range is removed, consumer surplus falls strictly. At \( \tau = 0 \),

```latex
\alpha\,\frac{dCS}{d\tau} = -S_f\,\frac{1 - D_f}{1 - \Phi}, \qquad D_g = \frac{S_g}{S_g + (1-S_g)^2}, \qquad \Phi = \sum_g S_g D_g ,
```

where \( S_g \) are shares of total demand. At fixed prices the rate is \( -S_f \).

The factor \( (1-D_f)/(1-\Phi) \) exceeds one for small firms, where the rivals' price increase dominates, and can be well below one for large firms, which cut prices on their remaining products to keep customers. With an outside share of 0.10 and firms at 5, 30, 25 and 30 % of total demand, the rate for the smallest is −0.068 against −0.050 at fixed prices. With 60, 10, 10 and 10 %, the rate for the largest is −0.256 against −0.600. So for partial closure there is no one-sided bound, and the loss must be simulated.

### 6.5 Welfare interpretation

The results give a consistent division of labour. Theorem 9 says that path entropy is part of consumer surplus in a logit model of path choice. Theorem 10 prices a closure at fixed prices. Theorem 17 says that when whole firms are excluded, that price is a floor on the loss. Theorem 18 says that the floor fails for partial closure, so the number must come from simulation. Theorem 16 bounds how much K a single firm can remove, which indicates where closure would do most damage and where the access matrix should be monitored.

Two limits apply. The access value is large only where buyers value variety or draw match-specific costs. For homogeneous intermediate goods without such draws, the markup channel of Section 4 carries the assessment. And none of the results assesses whether a closure is profitable for the firm that closes. Moresi and Salop's vertical arithmetic addresses that question.

## 7. Identification of frictions from flows

This section applies known results. We state them because the friction level needs them, and we say which parts are standard.

Suppose observed flows \( F_{ij} \) between stages t and t+1 are available, and let \( P = F/\sum F \). If P has the product form \( u_i A_{ij} v_j \) of Section 2.3, the following hold (foundation paper, Theorem 20).

- **(a) Cross-ratios.** For any two suppliers i, k and customers j, l, \( A_{ij}A_{kl}/(A_{il}A_{kj}) = P_{ij}P_{kl}/(P_{il}P_{kj}) \). The scalings drop out.
- **(b) Scaling.** A is determined by P up to \( A_{ij} \to \rho_i A_{ij} \kappa_j \) with positive \( \rho \) and \( \kappa \).
- **(c) Anchors.** Fix \( A_{ij} = 1 \) on a set of *anchor links* assumed frictionless, for example intra-group links or links where prices are known to be equal. If the bipartite anchor graph is connected and reaches every active firm, A is uniquely determined on all links with positive flow. With c components, A is determined within each, and there are c − 1 free factors between them. For a connected anchor graph, the normalisation exists if and only if the cross-ratio around every cycle of anchors equals one; for a spanning tree it always exists.

None of this is new. Invariance of cross-ratios (odds ratios) and identification up to row and column scaling in tables with structural zeros are in Goodman (1968). Structural gravity has the same product form, with multilateral resistance terms as the scalings (Anderson and van Wincoop 2003). Choo and Siow (2006) identify match surplus from observed matching flows in the same way, and Galichon (2016, 2021) connects these models to entropic optimal transport. Identification of row and column effects only within connected components is familiar from Abowd, Kramarz and Margolis (1999). The results are machine-checked here, but they are known results.

What is applied here is the reading. With \( A_{ij} = e^{-\alpha c_{ij}} \), \( -\ln \hat A_{ij}/\alpha \) is a wedge cost on the link relative to the anchors. The cycle condition gives a test of the anchor assumption whenever the anchors contain cycles. And the estimated \( \hat A \) can be used counterfactually: hold it fixed and change shares, close links, or set selected wedges to zero, then recompute K.

*Example (foundation paper, Section 7.4).* Three sellers and three buyers have flows (30, 10, 10), (5, 15, 10) and (5, 5, 10). With anchors (1,1), (1,2), (2,2), (2,3) and (3,3), which form a spanning tree, the normalised matrix has rows (1, 1, 1.500), (0.111, 1, 1) and (0.111, 0.333, 1). The cross-ratio for sellers 1 and 3 against buyers 1 and 3 is 6.000 in both P and \( \hat A \). The link (1,3) has \( \hat A > 1 \), which signals that the anchors may not be the least impeded links. Realised \( h_1 = 0.927 \) and \( I_1 = 0.102 \), against \( h_1 = 1.030 \) with no friction: the buyers face 2.53 effective suppliers instead of 2.80.

Three caveats apply. The model is saturated, so \( \hat A \) captures everything pair-specific, including geography and habit. Reading \( -\ln \hat A_{ij}/\alpha \) as discrimination requires everything else to be equal between the link and the anchors. And the levels depend on the choice of anchors, while the cross-ratios do not.

## 8. Machine-checked proofs

The mathematics is formalised in Lean 4 (version 4.36.0) with the Mathlib library, in 20 files under `lean/Kindex/` in the project repository. The files contain 409 declarations stated with `theorem` or `lemma`. They compile without `sorry`, Lean's marker for a missing proof. A check with `#print axioms` (script `lean/scripts/Aksiomer.lean`) shows that they rest only on Lean's three standard axioms: `propext`, `Classical.choice` and `Quot.sound`.

The formalisation covers, among others: the chain rule for T stages and non-negativity of mutual information (Theorems 1–2); \( \mathrm{HHI} \ge e^{-H} \) (Theorem 3); the convex markup bound, the stage bound and the K-markup bound (Theorems 5, 7, 8); successive Cournot over T stages; the log-sum decomposition and the closure formulas (Theorems 9–11); the closure potential, both for couplings where the other firms share a distribution over counterparties and for any maximum-entropy coupling (Theorem 16); existence and uniqueness of the aggregative equilibrium in logit and CES, and Theorems 17 and 18; existence, uniqueness and recognition of the structural coupling, the dead-link criterion and Sinkhorn convergence after dead links are removed; the identification results of Section 7; and the merger-simulation results of the foundation paper's Appendix B, including exact bounds on the Nocke–Schutz approximation in logit. Appendix B below lists the Lean names of the results stated in this paper.

**What Lean guarantees.** A checked theorem follows from its formal hypotheses by the rules of the logic. That removes a class of errors: wrong algebra, a missing case, an inequality used outside the range where it holds. An example of the last kind appears in the history of the foundation paper. An earlier draft argued uniqueness of the logit equilibrium from a derivative bound that holds only at the equilibrium. The proof in the paper, and in Lean, writes the equilibrium condition in shares instead.

**What Lean does not guarantee.**

- That the formal statement says what the prose says. The correspondence between the paper and the Lean names was checked by reading, not by machine.
- That the assumptions fit a market. Lean cannot say whether markups are convex in share, whether prices are linear, or whether suppliers compete customer by customer.
- That the right theorem is applied to the right event. An earlier draft of the foundation paper used \( \Delta K/\alpha \) as a monetary measure for mergers. That was a mistake of application, not of proof, and no proof assistant would have caught it.

The count of declarations says nothing about economic relevance. It measures how much of the mathematics has been checked, not whether the measure explains prices.

**Not formalised.**

- Convergence of the Sinkhorn iteration without first removing dead links (it holds; Csiszár 1975), the rate of convergence, and the Newton phase of the app's solver.
- The "if" direction of the normalisation result in Section 7 when the anchor graph is not connected.
- The fourth-order remainder in the expansion of the Nocke–Schutz approximation, and the CES variant with factor \( (\sigma-1)/\sigma \).
- The general-m form of Theorem 7 as a single theorem (it follows from Theorems 5 and 7), the sales-weighting identity of Section 4.3, the nested-CES remark, and the remark \( \Phi = 2VK \) of Section 3.5. The last three are proved in the text and checked numerically.

The numbers in this paper were recomputed with a short stand-alone script, `skript/arbeidsnotat_tall.py` in the project repository, independent of the app's engine. It covers the Sinkhorn coupling, entropies, customer-facing HHI, Gans' indices, dHHI with default values, Ulanowicz' indices and the friction example. The app's engine is tested against the same identities, and every coupling it reports is checked against the recognition theorem before it is shown.

On priority: we have not found machine-checked proofs of results in industrial organisation, such as Cournot markups, merger bounds or concentration measures. Formalisation of economics exists for social choice, auctions and matching (Kerber, Lange and Rowat 2016 give an introduction for economists). The Lean library EconCSLib formalises papers in economics and computation (Bei et al. 2026; Garg 2026), and Shannon entropy has been formalised in Lean before (Gowers, Green, Manners and Tao 2023). Formalisation with AI assistance is spreading quickly, and we do not expect this to remain unusual for long.

## 9. Empirical agenda

One test has now been run; the others below have not. The theory says what the K-index bounds under stated assumptions. Whether \( h_t \) or the customer-facing HHI explains prices or margins better than stage HHI is an empirical question, and this paper does not answer it.

**Data: Norwegian first-hand sales of fish.** The Norwegian Directorate of Fisheries publishes landing and sales notes linked with vessel data. There is one row per line on each note from 2000, with the vessel (seller), the buyer's organisation number and receiving station, species, quantity, date, and price per unit for both buyer and fisher. These are pair-level data *with prices*, which is what DKM lack and name as their main limitation. Three caveats apply. The buyer identifier is not complete in older years and has not been quality-assured historically. First-hand sales must go through or be approved by a fishers' sales organisation under the Fish Sales Act, which sets minimum prices, and pelagic fish is sold at auction, so price formation is regulated. And the stage is fisher to buyer, so the natural test is of the buyer-side mirror: the supplier-facing \( g_t \) and buyer concentration. That is the channel for which DKM report no support. Buyers must be consolidated to corporate groups first.

The basic test is whether the price a vessel receives falls with the buyer's share of the vessel's sales, given species, date and location, and whether it falls more where the vessel's \( g_t \) is low. With prices per pair, this can be tested directly rather than through accounting markups.

**Result of the pre-registered test.** We ran this test as pre-registered before any outcome was examined (the registration, its dated change log and the results are in the project repository: `docs/forskning/sluttsedler_forhandsregistrering.md` and `docs/forskning/sluttsedler_resultater.md`). The sample is whitefish 2008–2021, about 200,000 vessel × buyer-group × market × year cells and 6,700 vessels. Buyers are consolidated to groups each year from the Norwegian shareholder register, minimum prices are taken from the sales organisation's published lists where available, and cold stores recorded as recipients are excluded. The decision rule required a price effect of at least −0.5 % per standard deviation.

- The price a vessel receives does not fall with the buyer group's share of its sales (+0.23 % per standard deviation, 95 % interval −0.05 % to +0.50 %).
- It does not fall measurably with the buyer-facing HHI over time (−0.14 %, interval −0.32 % to +0.05 %). Cod alone gives −0.36 % (interval −0.57 % to −0.16 %), still short of the threshold.
- When a buyer leaves a market, prices rise slightly (+0.8 %), the opposite of what buyer power predicts (not a registered decision test).
- One secondary result points the other way: where a buyer takes a larger share of a vessel's sales, more of the catch is graded below quality A (+1.3 percentage points per standard deviation). Buyers set the grade, so concentration may show in grading rather than in price.
- At market level, prices do not respond to \( I_t \) given \( H_K \) (exploratory).
- A placebo test of an ownership change without a change in concentration (Aker's whitefish plants passing to Lerøy in 2016) is inconclusive, and the Lerøy–Havfisk event itself moves concentration too little to be informative.

The pre-registered verdict is that the hypothesis is rejected for this stage. This is a stage where the bound need not bind: the sales organisations set minimum prices, much whitefish is sold at or near them, and quantities are set by quotas. The result says the markup floor is not visible in prices here. It does not test the floor where prices are free, and it is one stage in one industry.

**Design: reuse of the DKM replication package.** DKM's replication code builds per-pair shares within sectors, aggregates them across customers, constructs a sparse seller × buyer matrix, and runs fixed-effects regressions with an instrument built from the customers' purchases from competitors. All of this can be reused. Two additions give the K-index measures from the same intermediate results: the sales-weighted share \( \tilde s_i \), and the entropy of each customer's portfolio. Section 4.3 gives a sharp prediction for the firm-level test. Under Cournot, the accounting Lerner index should load on the sales-weighted share, not on DKM's purchase-weighted one. Their cost-estimation step is not needed when prices per pair are observed. The instrument idea carries over: buyers' purchases from *other* vessels, or a vessel's sales to *other* buyers. The exclusion restriction must be argued afresh, because both move with size.

**A horse race around events.** Regressions of margins on concentration across industries are hard to interpret, because concentration is endogenous (Berry, Gaynor and Scott Morton 2019). The test should therefore use events: acquisitions, exclusive arrangements, exits and closures, with before–after comparisons and control groups. The candidates to compare are:

- \( h_t \) and the customer-facing HHI (realised level),
- stage HHI,
- Gans' VHHI, contract and successive-Cournot versions,
- dHHI with default parameters, where an ownership change occurs.

The cases in Table 3 where the measures disagree are the most informative. These are refusal or exclusivity without ownership change, and integration with and without internal sourcing. Shi and Chavas (2011) regress prices on VHHI variants, and the same design can add the K-index measures as competing regressors. The catalogue's cod chain, with Lerøy's acquisition of Havfisk in 2016, is one candidate event.

**A check on Gans' own data.** Gans (2007, Table 1) gives two-stage shares for the Exxon–Mobil merger in California. His contract VHHI rises from 1786 to 1953. With open access, K falls from 3.812 to 3.586. After a divestiture of refineries K would be 3.683, and after a divestiture of the retail stage 3.715. So the K-index, like contract VHHI, ranks the retail divestiture as the better remedy (overlap note on Gans, Section 4). Without data on who trades with whom, these numbers reflect only the stage entropies. The table is a check on consistency, not a test.

**Later data.** From 1 January 2027, firms subject to Norwegian bookkeeping rules must send electronic invoices to other such firms (Skatteetaten). This creates structured data with seller, buyer and often price and quantity per line. We have not found that these data will be reported to the tax authority or to Statistics Norway in a form available for research. Norwegian customs data with both exporter and foreign buyer, as used by Bernard, Moxnes and Ulltveit-Moe (2018), cover only the export stage.

**What would count against the K-index.** Three outcomes would weaken the case. First, margins might not respond to \( I_t \) given \( H_t \). Second, \( h_t \) might add nothing to stage HHI and dHHI in explaining price changes after ties. Third, the bounds might rarely bind in data, so that they are true but uninformative. The app's library of 28 decided competition cases is not evidence on any of these: the sample is small, the decision rule was written with knowledge of the outcomes, and the outcomes were coded by the developer. One pending case (Mestergruppen/Optimera, Norway 2026) has its Kindex decision locked before the authority decides; more such cases would give a small out-of-sample check. A test along the lines of Garmon (2017), with measures fixed in advance and measured price changes, is needed. The fish test above is a first step of that kind; it counts against the first and third outcomes for a regulated stage.

## 10. Conclusion

The K-index measures concentration in a vertical chain as the entropy of the path distribution, with the links between stages filled in by maximum entropy under the known closed links. By the chain rule it splits into one term per stage, \( h_t = H_t - I_t \), which measures the supplier choice the next stage's customers face. That term falls when shares concentrate and when ties lock in who trades with whom, and it does so whether the tie is ownership or contract.

Most of the mathematics is known, and we have tried to say where each piece comes from: entropy as concentration (Finkelstein and Friedberg; Theil; Hart), the chain rule and its ecological readings (Ulanowicz; Jost), maximum-entropy couplings and their identification (Wilson; Sinkhorn; Goodman; gravity and matching models). The economics of per-customer markups is DKM's.

What the paper adds is narrower:

- the use of path entropy as a competition measure for vertical chains of any length,
- the separation of customer-facing and supplier-facing entropy,
- markup floors \( m(e^{-h_t}) \) per stage and \( (T/\varepsilon)e^{-K/T} \) for the chain,
- a closure potential \( \Lambda(s) \), with a fixed-price welfare loss that is a bound when whole firms are excluded,
- one treatment of ownership and contracts,
- and a machine-checked formalisation of the main results.

The comparisons in Section 5 show that the K-index, VHHI and dHHI answer different questions. dHHI measures the incentive an ownership change creates. Gans' VHHI measures the use of bargaining power by integrated suppliers under efficient contracts. The K-index measures which paths are open. Their rankings reverse in simple cases.

The limitations are real. The markup floors require linear prices, per-customer competition and a markup that rises with share, and convexity in particular is an assumption that has not yet been tested directly. Under efficient contracts, upstream concentration loses its link to the final price. The structural level overstates the choice customers have in sparse networks. Integration without foreclosure is not flagged, although several models predict harm from it. Level thresholds on \( h_t \) are screening flags, not merger tests. And the only empirical test so far, on a regulated stage with minimum prices, finds no price effect of buyer concentration. The next step is the rest of Section 9: to see, around events and with pair-level prices, whether \( h_t \) explains anything that stage HHI, VHHI and dHHI do not.

## Author statement

Kindex is a private initiative of the author. The idea first came up while he was writing his master's thesis in 2003, [«Analytisk modellering av strukturendringer: en studie av det norske dagligvaremarkedet»](https://snf.no/publikasjoner/2003/analytisk-modellering-av-strukturendringer-en-studie-av-det-norske-dagligvaremarkedet/) (SNF, in Norwegian). The idea, the modelling choices and the judgements in this paper are the author's own. Much of the code, text and proof work, including the Lean formalisation and the literature notes the paper draws on, has been developed with the help of artificial intelligence (Claude by Anthropic). The author is responsible for all errors. The code, data, Lean files and the foundation paper are available at [github.com/reidarkind/kindex](https://github.com/reidarkind/kindex), and the app at [reidarkind.github.io/kindex](https://reidarkind.github.io/kindex/).

## Appendix A. Proofs of the main results

The proofs below are short versions. Full proofs, and proofs of the results not treated here, are in the foundation paper (Kind 2026) and in the Lean files listed in Appendix B.

### A.1 Theorem 5

Let \( s_i > 0 \) with \( \sum_i s_i = 1 \), and let m be increasing and convex on [0, 1]. Jensen's inequality with weights \( s_i \) gives

```latex
\sum_i s_i\, m(s_i) \;\ge\; m\Big(\sum_i s_i \cdot s_i\Big) = m(\mathrm{HHI}).
```

For Theorem 3, apply Jensen's inequality to the concave function ln with the same weights:

```latex
\ln \mathrm{HHI} = \ln \sum_i s_i \cdot s_i \;\ge\; \sum_i s_i \ln s_i = -H ,
```

so \( \mathrm{HHI} \ge e^{-H} \). Since m is increasing, \( m(\mathrm{HHI}) \ge m(e^{-H}) \). Both inequalities are equalities when all \( s_i \) are equal. ∎

### A.2 Theorem 7

Let \( p(i,j) \) be the coupling between stages t and t+1, \( c_j \) the share of customer j and \( x_{ij} = p(i,j)/c_j \) supplier i's share of j's purchases. Under Cournot at customer j with elasticity \( \varepsilon_t \), supplier i's Lerner index at j is \( x_{ij}/\varepsilon_t \). The volume-weighted average over all supplier–customer pairs is

```latex
\bar L_t = \sum_{i,j} p(i,j)\,\frac{x_{ij}}{\varepsilon_t} = \frac{1}{\varepsilon_t}\sum_j c_j \sum_i x_{ij}^2 = \frac{\mathrm{HHI}^{\mathrm{cust}}_t}{\varepsilon_t}.
```

Let \( H_j = -\sum_i x_{ij}\ln x_{ij} \) be the entropy of customer j's portfolio. By Theorem 3, \( \sum_i x_{ij}^2 \ge e^{-H_j} \). Because exp is convex,

```latex
\sum_j c_j\, e^{-H_j} \;\ge\; \exp\Big(-\sum_j c_j H_j\Big) = e^{-H(i_t \mid i_{t+1})} = e^{-h_t}.
```

Finally \( h_t = H_t - I_t \) by the definition of mutual information. For a general increasing and convex m common to all customers, apply Theorem 5 customer by customer and then Jensen's inequality across customers to obtain \( \bar L_t \ge m(\mathrm{HHI}^{\mathrm{cust}}_t) \ge m(e^{-h_t}) \). ∎

### A.3 Theorem 8

For \( t < T \), Theorem 7 gives \( \bar L_t \ge e^{-h_t}/\varepsilon \). On the last stage, which sells to consumers, Cournot and Theorem 3 give \( \bar L_T = \mathrm{HHI}_T/\varepsilon \ge e^{-H_T}/\varepsilon = e^{-h_T}/\varepsilon \). Summing over stages and applying the inequality between the arithmetic and geometric means,

```latex
\frac{1}{T}\sum_{t=1}^{T} e^{-h_t} \;\ge\; \Big(\prod_{t=1}^{T} e^{-h_t}\Big)^{1/T} = e^{-K/T},
```

using \( \sum_t h_t = K \) (Theorem 2). Multiplying by \( T/\varepsilon \) gives the result. Equality in the last step requires all \( h_t \) to be equal. ∎

### A.4 Theorem 16

Fix a firm a with share s on stage t, and start from open access. Suppose links are closed only in a's own row. In the structural coupling, which has product form \( p(i,j) = u_i A_{ij} v_j \) after dead links are removed, every other row has \( A_{ij} = 1 \) on all open columns. So for every \( i \ne a \), the conditional distribution \( p(j \mid i) = v_j / \sum_k v_k \) is the same. Call it q.

Let \( Z = \mathbf{1}\{i_t = a\} \). Then \( i_{t+1} \) depends on \( i_t \) only through Z: its conditional distribution is \( p(\cdot \mid a) \) if Z = 1 and q if Z = 0. Hence \( i_t \to Z \to i_{t+1} \) is a Markov chain, and since Z is a function of \( i_t \),

```latex
I(i_t; i_{t+1}) = I(Z; i_{t+1}) \;\le\; H(Z) = \Lambda(s).
```

Shares are unchanged, so \( H_t \) and \( H_{t+1} \) are unchanged, and by Theorem 1 the change in K is \( -\Delta I_t \). Under open access \( I_t = 0 \), so \( -\Delta K = I_t^{\text{after}} \le \Lambda(s) \). Equality holds when \( H(Z \mid i_{t+1}) = 0 \), that is, when every customer buys either only from a or only from the others: the chain splits into a's silo and the rest.

The Lean result `closure_potential_maxent` (Theorem A4 in the foundation paper) drops the product-form step. In any coupling with maximum entropy among those with the same shares and the same row for firm a, replacing the other rows by their common average is permitted and does not lower entropy, and the argument above then applies. ∎

### A.5 Remark: Φ = 2VK

Build a flow network with an import node 0, one node per firm on each stage, and an export node. Flows are \( T_{0i} = V s_1(i) \) into stage 1, \( T_{ij} = V p^{(t)}(i,j) \) between stages t and t+1, and \( T_{j,\mathrm{exp}} = V s_T(j) \) out of stage T. Every firm node on stage t has inflow and outflow \( V s_t(i) \); the import node has outflow V and the export node inflow V.

Ulanowicz and Norden (1990, equations 10–12) split the symmetric overhead into its parts on imports, internal flows and losses, each of the form

```latex
\theta_x = -\sum_{(i,j)\in x} T_{ij}\,\ln\frac{T_{ij}^2}{T_{i\cdot}\,T_{\cdot j}} ,
```

where \( T_{i\cdot} \) is total outflow from i and \( T_{\cdot j} \) total inflow to j.

- *Internal flows between stages t and t+1:* \( T_{ij}^2/(T_{i\cdot}T_{\cdot j}) = p(i,j)^2/(s_t(i)\,s_{t+1}(j)) = p(i \mid j)\,p(j \mid i) \), so the term is \( -V\sum p(i,j)[\ln p(i\mid j) + \ln p(j \mid i)] = V(h_t + g_t) \).
- *Imports:* \( T_{0i}^2/(T_{0\cdot}T_{\cdot i}) = s_1(i) \), so the term is \( -V\sum_i s_1(i)\ln s_1(i) = V H_1 \).
- *Exports:* by the same calculation, \( V H_T \).

Adding the parts and grouping by direction,

```latex
\Phi = V\Big[\Big(\sum_{t=1}^{T-1} h_t + H_T\Big) + \Big(H_1 + \sum_{t=1}^{T-1} g_t\Big)\Big] = V\,(K + K) = 2VK ,
```

by the chain rule read backwards (Theorem 2) and forwards (Section 3.3). The ascendency formula follows from \( A = C - \Phi \) with \( C = -\sum T_{ij}\ln(T_{ij}/\mathrm{TST}) \) and \( \mathrm{TST} = (T+1)V \). The identity requires a layered chain without cycles and without losses between stages. It is not formalised in Lean. It was checked numerically on the examples in this paper and, in the overlap note on Ulanowicz and Jost, on eight random Markov chains with two to six stages. ∎

## Appendix B. Lean names for the results in this paper

The table lists the main Lean declarations. The full mapping is in Section 11 of the foundation paper.

| Result | Lean name(s) | Coverage |
| --- | --- | --- |
| Theorem 1, \( I_t \ge 0 \) | `mutual_info_nonneg` | two stages, with zeros |
| Theorem 2, chain rule | `chain_rule`, `chain_rule_T` | any number of stages, with zeros |
| Theorem 3, \( \mathrm{HHI} \ge e^{-H} \) | `hhi_ge_exp_neg_entropy` | positive shares |
| Theorem 4, open access | `entropy_prod`, `path_hhi_mul` | two stages |
| Theorem 5, convex markup bound | `markup_ge_of_convex`, `markup_ge_entropy_bound` | general m |
| Markup functions (Cournot, logit, CES) | `cournot_lerner`, `cournot_hhi`, `logit_foc_common_markup`, `ces_foc_common_lerner`, `logit_best_response`, `ces_best_response` | from the first-order conditions |
| Margins additive in logs | `price_chain_lerner`, `isoelastic_chain_T` | general form; T symmetric stages |
| Theorem 7, stage bound | `cond_concentration_bound` | Cournot form |
| Theorem 8, K-markup bound | `chain_amgm` | any number of stages |
| Theorem 9, log-sum decomposition | `logsum_decomposition` | general |
| Theorem 10, closure at fixed prices | `closure_formula`, `closure_CS` | fixed prices |
| Theorem 11, monotonicity | `structural_monotone`, `kl_ge_neg_log_mass` | two adjacent stages |
| Theorem 16, closure potential | `closure_potential`, `closure_potential_maxent` | common distribution in other rows; any max-entropy coupling |
| Theorem 17, price response | `closure_price_response_logit`, `closure_price_response_logit_strict`, `closure_price_response_ces`, `closure_welfare_ces` | logit and CES |
| Theorem 18, partial closure | `partial_closure_CS_logit`, `partial_closure_marginal`, `Phi_lt_one` | logit |
| Structural coupling | `exists_max_entropy_coupling`, `product_form_max_entropy`, `max_entropy_coupling_unique`, `exists_scaling`, `product_form_max_entropy_dead`, `sinkhorn_tendsto_after_dead_links` | existence, recognition, uniqueness, convergence |
| Theorem 19, friction coupling | `friction_coupling_min_kl`, `logit_product_form` | (a) and (b) |
| Theorem 20, identification | `cross_ratio_invariant`, `factorization_scaling`, `anchor_identification`, `anchor_components`, `normalisation_iff_cycles`, `anchor_tree_normalisation` | connected anchor graph |

## References

All references are taken from lists that were checked against Crossref, arXiv, the publisher or a landing page in December 2026: the reference list of the foundation paper and the literature notes in `docs/forskning/`. Works marked "not read" were checked for metadata only.

- Abowd, J. M., F. Kramarz and D. N. Margolis (1999): "High Wage Workers and High Wage Firms", *Econometrica* 67(2), 251–333. [doi:10.1111/1468-0262.00020](https://doi.org/10.1111/1468-0262.00020)
- Adelman, M. A. (1969): "Comment on the "H" Concentration Measure as a Numbers-Equivalent", *Review of Economics and Statistics* 51(1), 99–101. [doi:10.2307/1926955](https://doi.org/10.2307/1926955)
- Alviarez, V., M. Fioretti, K. Kikkawa and M. Morlacco (2023): "Two-Sided Market Power in Firm-to-Firm Trade", NBER Working Paper 31253. [doi:10.3386/w31253](https://doi.org/10.3386/w31253)
- Anderson, J. E. and E. van Wincoop (2003): "Gravity with Gravitas: A Solution to the Border Puzzle", *American Economic Review* 93(1), 170–192. [doi:10.1257/000282803321455214](https://doi.org/10.1257/000282803321455214)
- Anderson, S. P., A. de Palma and J.-F. Thisse (1992): *Discrete Choice Theory of Product Differentiation*. MIT Press. ISBN 9780262011280.
- Anderson, S. P., N. Erkal and D. Piccinin (2020): "Aggregative Games and Oligopoly Theory: Short-Run and Long-Run Analysis", *RAND Journal of Economics* 51(2), 470–495. [doi:10.1111/1756-2171.12322](https://doi.org/10.1111/1756-2171.12322)
- Atkeson, A. and A. Burstein (2008): "Pricing-to-Market, Trade Costs, and International Relative Prices", *American Economic Review* 98(5), 1998–2031. [doi:10.1257/aer.98.5.1998](https://doi.org/10.1257/aer.98.5.1998)
- Bei, X., J. Ma, Z. Jing, H. Fu and Z. G. Tang (2026): "EconCSLib: A Lean Library for Computational Economics and AI-Assisted Research", [arXiv:2606.16144](https://arxiv.org/abs/2606.16144).
- Bernard, A. B., A. Moxnes and K. H. Ulltveit-Moe (2018): "Two-Sided Heterogeneity and Trade", *Review of Economics and Statistics* 100(3), 424–439. [doi:10.1162/rest_a_00721](https://doi.org/10.1162/rest_a_00721)
- Berry, S., M. Gaynor and F. Scott Morton (2019): "Do Increasing Markups Matter? Lessons from Empirical Industrial Organization", *Journal of Economic Perspectives* 33(3), 44–68. [doi:10.1257/jep.33.3.44](https://doi.org/10.1257/jep.33.3.44)
- Bresnahan, T. F. (1989): "Empirical Studies of Industries with Market Power", in R. Schmalensee and R. D. Willig (eds.), *Handbook of Industrial Organization*, vol. 2, 1011–1057. North-Holland. [doi:10.1016/S1573-448X(89)02005-4](https://doi.org/10.1016/S1573-448X%2889%2902005-4)
- Choo, E. and A. Siow (2006): "Who Marries Whom and Why", *Journal of Political Economy* 114(1), 175–201. [doi:10.1086/498585](https://doi.org/10.1086/498585)
- Cover, T. M. and J. A. Thomas (2006): *Elements of Information Theory*, 2nd ed. Wiley. [doi:10.1002/047174882X](https://doi.org/10.1002/047174882X)
- Cowling, K. and M. Waterson (1976): "Price-Cost Margins and Market Structure", *Economica* 43(171), 267–274. [doi:10.2307/2553125](https://doi.org/10.2307/2553125)
- Csiszár, I. (1975): "I-Divergence Geometry of Probability Distributions and Minimization Problems", *Annals of Probability* 3(1), 146–158. [doi:10.1214/aop/1176996454](https://doi.org/10.1214/aop/1176996454)
- Dhyne, E., A. K. Kikkawa and G. Magerman (2022): "Imperfect Competition in Firm-to-Firm Trade", *Journal of the European Economic Association* 20(5), 1933–1970. [doi:10.1093/jeea/jvac013](https://doi.org/10.1093/jeea/jvac013). Online appendix and replication package as supplementary material to the article.
- Eaton, J. and S. Kortum (2002): "Technology, Geography, and Trade", *Econometrica* 70(5), 1741–1779. [doi:10.1111/1468-0262.00352](https://doi.org/10.1111/1468-0262.00352)
- Ekroot, L. and T. M. Cover (1993): "The Entropy of Markov Trajectories", *IEEE Transactions on Information Theory* 39(4), 1418–1421. [doi:10.1109/18.243461](https://doi.org/10.1109/18.243461)
- Faddeev, D. K. (1956): "On the Concept of Entropy of a Finite Probabilistic Scheme", *Uspekhi Matematicheskikh Nauk* 11(1), 227–231. In Russian. [mathnet.ru](https://www.mathnet.ru/eng/rm7756)
- Finkelstein, M. O. and R. M. Friedberg (1967): "The Application of an Entropy Theory of Concentration to the Clayton Act", *Yale Law Journal* 76(4), 677–717. [doi:10.2307/795029](https://doi.org/10.2307/795029)
- Fiskeridirektoratet [Norwegian Directorate of Fisheries]: "Åpne data: fangstdata (seddel) koblet med fartøydata" [Open data: catch data (notes) linked with vessel data]. [fiskeridir.no](https://www.fiskeridir.no/Tall-og-analyse/AApne-data/Fangstdata-seddel-koblet-med-fartoeydata)
- Fiskesalslagslova [Fish Sales Act]: Lov om førstehandsomsetning av viltlevande marine ressursar, LOV-2013-06-21-75. [lovdata.no](https://lovdata.no/dokument/NL/lov/2013-06-21-75)
- Galichon, A. (2016): *Optimal Transport Methods in Economics*. Princeton University Press. ISBN 9780691172767.
- Galichon, A. (2021): "The Unreasonable Effectiveness of Optimal Transport in Economics", [arXiv:2107.04700](https://arxiv.org/abs/2107.04700).
- Gans, J. S. (2007): "Concentration-Based Merger Tests and Vertical Market Structure", *Journal of Law and Economics* 50(4), 661–681. [doi:10.1086/519819](https://doi.org/10.1086/519819)
- Garg, N. (2026): "EconCSLib: AI-Assisted Lean Formalization for Economics & Computation Research", [arXiv:2606.13306](https://arxiv.org/abs/2606.13306).
- Garmon, C. (2017): "The Accuracy of Hospital Merger Screening Methods", *RAND Journal of Economics* 48(4), 1068–1102. [doi:10.1111/1756-2171.12215](https://doi.org/10.1111/1756-2171.12215)
- Goerner, S. J., B. Lietaer and R. E. Ulanowicz (2009): "Quantifying Economic Sustainability: Implications for Free-Enterprise Theory, Policy and Practice", *Ecological Economics* 69(1), 76–81. [doi:10.1016/j.ecolecon.2009.07.018](https://doi.org/10.1016/j.ecolecon.2009.07.018)
- Goodman, L. A. (1968): "The Analysis of Cross-Classified Data: Independence, Quasi-Independence, and Interactions in Contingency Tables with or without Missing Entries", *Journal of the American Statistical Association* 63(324), 1091–1131. [doi:10.1080/01621459.1968.10480916](https://doi.org/10.1080/01621459.1968.10480916)
- Gowers, W. T., B. Green, F. Manners and T. Tao (2023): "On a Conjecture of Marton", [arXiv:2311.05762](https://arxiv.org/abs/2311.05762). Lean formalisation at [github.com/teorth/pfr](https://github.com/teorth/pfr).
- Greenhut, M. L. and H. Ohta (1979): "Vertical Integration of Successive Oligopolists", *American Economic Review* 69(1), 137–141. [RePEc](https://ideas.repec.org/a/aea/aecrev/v69y1979i1p137-41.html)
- Hannah, L. and J. A. Kay (1977): *Concentration in Modern Industry: Theory, Measurement and the U.K. Experience*. Macmillan. ISBN 9780333190821.
- Hart, O. and J. Tirole (1990): "Vertical Integration and Market Foreclosure", *Brookings Papers on Economic Activity: Microeconomics* 1990, 205–286. [doi:10.2307/2534783](https://doi.org/10.2307/2534783)
- Hart, P. E. (1971): "Entropy and Other Measures of Concentration", *Journal of the Royal Statistical Society, Series A* 134(1), 73–85. [doi:10.2307/2343975](https://doi.org/10.2307/2343975)
- Head, K. and T. Mayer (2014): "Gravity Equations: Workhorse, Toolkit, and Cookbook", in *Handbook of International Economics*, 131–195. [doi:10.1016/B978-0-444-54314-1.00003-3](https://doi.org/10.1016/B978-0-444-54314-1.00003-3)
- Hendricks, K. and R. P. McAfee (2010): "A Theory of Bilateral Oligopoly", *Economic Inquiry* 48(2), 391–414. [doi:10.1111/j.1465-7295.2009.00241.x](https://doi.org/10.1111/j.1465-7295.2009.00241.x)
- Hirata, H. and R. E. Ulanowicz (1984): "Information Theoretical Analysis of Ecological Networks", *International Journal of Systems Science* 15(3), 261–270. [doi:10.1080/00207728408926559](https://doi.org/10.1080/00207728408926559)
- Huang, J. and R. E. Ulanowicz (2014): "Ecological Network Analysis for Economic Systems: Growth and Development and Implications for Sustainable Development", *PLoS ONE* 9(6), e100923. [doi:10.1371/journal.pone.0100923](https://doi.org/10.1371/journal.pone.0100923)
- Jost, L. (2007): "Partitioning Diversity into Independent Alpha and Beta Components", *Ecology* 88(10), 2427–2439. [doi:10.1890/06-1736.1](https://doi.org/10.1890/06-1736.1)
- Kadner-Graziano, A. S. (2025): "Vertical Mergers without Foreclosure", *Journal of Economics & Management Strategy* 34(2), 593–611. [doi:10.1111/jems.12611](https://doi.org/10.1111/jems.12611)
- Kerber, M., C. Lange and C. Rowat (2016): "An Introduction to Mechanized Reasoning", *Journal of Mathematical Economics* 66, 26–39. [doi:10.1016/j.jmateco.2016.06.005](https://doi.org/10.1016/j.jmateco.2016.06.005)
- Kind, R. (2026): "The K-index: foundation paper", Kindex project, `docs/teori/foundation-paper.en.md` (English translation of `grunnlagsartikkel.md`). [github.com/reidarkind/kindex](https://github.com/reidarkind/kindex)
- Moresi, S. and S. C. Salop (2013): "vGUPPI: Scoring Unilateral Pricing Incentives in Vertical Mergers", *Antitrust Law Journal* 79(1), 185–214. Working paper version: [doi:10.2139/ssrn.2085999](https://doi.org/10.2139/ssrn.2085999)
- Moresi, S. and S. C. Salop (2021): "When Vertical is Horizontal: How Vertical Mergers Lead to Increases in "Effective Concentration"", *Review of Industrial Organization* 59(2), 177–204. [doi:10.1007/s11151-021-09827-w](https://doi.org/10.1007/s11151-021-09827-w)
- Nocke, V. and N. Schutz (2018): "Multiproduct-Firm Oligopoly: An Aggregative Games Approach", *Econometrica* 86(2), 523–557. [doi:10.3982/ECTA14720](https://doi.org/10.3982/ECTA14720)
- Nocke, V. and N. Schutz (2025): "An Aggregative Games Approach to Merger Analysis in Multiproduct-Firm Oligopoly", *RAND Journal of Economics* 56(3), 233–250. [doi:10.1111/1756-2171.12500](https://doi.org/10.1111/1756-2171.12500)
- Nocke, V. and M. D. Whinston (2022): "Concentration Thresholds for Horizontal Mergers", *American Economic Review* 112(6), 1915–1948. [doi:10.1257/aer.20201038](https://doi.org/10.1257/aer.20201038)
- O'Brien, D. P. and S. C. Salop (2000): "Competitive Effects of Partial Ownership: Financial Interest and Corporate Control", *Antitrust Law Journal* 67, 559–614. [Georgetown Law](https://scholarship.law.georgetown.edu/facpub/209/)
- Ordover, J. A., G. Saloner and S. C. Salop (1990): "Equilibrium Vertical Foreclosure", *American Economic Review* 80(1), 127–142. [RePEc](https://ideas.repec.org/a/aea/aecrev/v80y1990i1p127-42.html)
- Rényi, A. (1961): "On Measures of Entropy and Information", *Proceedings of the Fourth Berkeley Symposium on Mathematical Statistics and Probability*, vol. 1, 547–561. University of California Press. [projecteuclid.org](https://projecteuclid.org/euclid.bsmsp/1200512181)
- Rey, P. and J. Tirole (2007): "A Primer on Foreclosure", in M. Armstrong and R. Porter (eds.), *Handbook of Industrial Organization*, vol. 3, 2145–2220. North-Holland. [doi:10.1016/S1573-448X(06)03033-0](https://doi.org/10.1016/S1573-448X%2806%2903033-0)
- Riso, L. and M. G. Zoia (2026): "Structural Concentration in Weighted Networks: A Class of Topology-Aware Indices", [arXiv:2603.21918](https://arxiv.org/abs/2603.21918).
- Salinger, M. A. (1988): "Vertical Mergers and Market Foreclosure", *Quarterly Journal of Economics* 103(2), 345–356. [doi:10.2307/1885117](https://doi.org/10.2307/1885117)
- Sheu, G. and C. Taragin (2021): "Simulating Mergers in a Vertical Supply Chain with Bargaining", *RAND Journal of Economics* 52(3), 596–632. [doi:10.1111/1756-2171.12385](https://doi.org/10.1111/1756-2171.12385)
- Shi, G. and J.-P. Chavas (2011): "The Effects of Vertical Organization on the Pricing of Differentiated Products", *Journal of Agricultural and Resource Economics* 36(3), 448–464. [doi:10.22004/ag.econ.119157](https://doi.org/10.22004/ag.econ.119157)
- Sinkhorn, R. (1964): "A Relationship Between Arbitrary Positive Matrices and Doubly Stochastic Matrices", *Annals of Mathematical Statistics* 35(2), 876–879. [doi:10.1214/aoms/1177703591](https://doi.org/10.1214/aoms/1177703591)
- Skatteetaten [Norwegian Tax Administration]: "Plikt til å sende e-faktura fra 1. januar 2027" [Obligation to send e-invoices from 1 January 2027]. [skatteetaten.no](https://www.skatteetaten.no/bedrift-og-organisasjon/starte-og-drive/rutiner-regnskap-og-kassasystem/pliktig-efaktura/)
- Small, K. A. and H. S. Rosen (1981): "Applied Welfare Economics with Discrete Choice Models", *Econometrica* 49(1), 105–130. [doi:10.2307/1911129](https://doi.org/10.2307/1911129)
- Spengler, J. J. (1950): "Vertical Integration and Antitrust Policy", *Journal of Political Economy* 58(4), 347–352. [doi:10.1086/256964](https://doi.org/10.1086/256964)
- Stigler, G. J. (1967): "Comment", *Yale Law Journal* 76(4), 718–720. [doi:10.2307/795030](https://doi.org/10.2307/795030)
- Theil, H. (1967): *Economics and Information Theory*. North-Holland.
- Ulanowicz, R. E. (1986): *Growth and Development: Ecosystems Phenomenology*. Springer. [doi:10.1007/978-1-4612-4916-0](https://doi.org/10.1007/978-1-4612-4916-0). Not read.
- Ulanowicz, R. E. (2004): "Quantitative Methods for Ecological Network Analysis", *Computational Biology and Chemistry* 28(5–6), 321–339. [doi:10.1016/j.compbiolchem.2004.09.001](https://doi.org/10.1016/j.compbiolchem.2004.09.001)
- Ulanowicz, R. E. and J. S. Norden (1990): "Symmetrical Overhead in Flow Networks", *International Journal of Systems Science* 21(2), 429–437. [doi:10.1080/00207729008910372](https://doi.org/10.1080/00207729008910372)
- Wilson, A. G. (1967): "A Statistical Theory of Spatial Distribution Models", *Transportation Research* 1(3), 253–269. [doi:10.1016/0041-1647(67)90035-4](https://doi.org/10.1016/0041-1647(67)90035-4)
- Wilson, A. G. (1970): *Entropy in Urban and Regional Modelling*. Pion. ISBN 9780850860214.
