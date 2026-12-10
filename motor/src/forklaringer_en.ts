/**
 * The explanation table in English. Same ids as FORKLARINGER (forklaringer.ts). Formula, LaTeX,
 * Lean names, status, number class and anchor are shared with the Norwegian table; `formel` and
 * `latex` are overridden here only where the Norwegian notation contains Norwegian words.
 *
 * Terminology follows motor/README.md (glossary): customer-facing entropy h_t, vertical binding
 * I_t, closure, dead link, structural coupling, coverage, unobserved remainder, markup bound,
 * stage (ledd), actor (aktør).
 */
import type { ForklaringId, Forklaringstekst } from './forklaringer.js';

const STRUCTURAL =
  'The coupling between adjacent stages is the structural one: maximum entropy given the shares and the access matrix (section 2, Appendix A), checked against Theorem A9.';
const PER_CUSTOMER =
  'Suppliers compete for each customer separately, with shares equal to the customer’s supplier portfolio in the structural coupling (section 5.2).';
const SHARES_IN_VOLUME = 'Shares are measured in volume that reaches final consumption.';
const CALIBRATION =
  'Conduct and elasticity cannot be separated from the margin alone. An accounting margin is not a markup.';

const HHI_C = 'HHI^cust';
const HHI_C_TEX = '\\mathrm{HHI}^{\\text{cust}}';

export const FORKLARINGSTEKSTER_EN: Record<ForklaringId, Forklaringstekst> = {
  H: {
    navn: 'Stage entropy H_t',
    beskrivelse: 'The Shannon entropy of the shares at the stage. e^H is the effective number of actors measured by entropy. A higher H means a more even spread and lower concentration.',
    sats: 'Section 3.1',
    forutsetning: SHARES_IN_VOLUME,
    enhet: 'nats',
  },
  e_H: {
    navn: 'Effective actors (entropy)',
    beskrivelse: 'e^H: the number of equal-sized actors that would give the same entropy.',
    sats: 'Section 3.2',
    forutsetning: SHARES_IN_VOLUME,
    enhet: 'count',
  },
  HHI: {
    navn: 'HHI at the stage',
    beskrivelse: 'The Herfindahl–Hirschman index on the 0–1 scale. Multiply by 10,000 for points. A higher HHI means higher concentration.',
    sats: 'Section 3.2',
    forutsetning: SHARES_IN_VOLUME,
    enhet: 'share (0–1)',
  },
  e_HHI: {
    navn: 'Effective actors (HHI)',
    beskrivelse: '1/HHI. Never larger than e^H (Theorem 3).',
    sats: 'Theorem 3',
    forutsetning: 'None.',
    enhet: 'count',
  },
  h: {
    navn: 'Customer-facing entropy h_t',
    beskrivelse:
      'The entropy of the choice of supplier at stage t as the customers at stage t+1 face it. K is the sum of h_t. A lower h_t means fewer real supplier choices, that is, more concentration. Always show h_t per stage: K alone can hide a bottleneck (section 5.3).',
    sats: 'Theorem 2',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
  },
  h_siste: {
    navn: 'Customer-facing entropy h_T (last stage)',
    beskrivelse: 'At the last stage, consumers face the stage’s own entropy.',
    sats: 'Theorem 2',
    forutsetning: 'None.',
    enhet: 'nats',
  },
  e_minus_h: {
    navn: 'e^(−h_t)',
    beskrivelse: 'The entropy-based concentration customers face. A higher number means more concentration, the opposite of h_t. The customer-facing HHI is never lower (Theorems 3 and 7).',
    sats: 'Theorem 7',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
  },
  I: {
    navn: 'Vertical binding I_t',
    beskrivelse:
      'The mutual information between stages t and t+1. Zero under open access; it rises when bindings lock in who trades with whom. Above ln 2 the bindings have halved the customers’ effective number of suppliers (section 8.2).',
    sats: 'Theorem 1',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
  },
  g: {
    navn: 'Downstream entropy g_t',
    beskrivelse: 'The entropy of the choice of customer as the suppliers at stage t face it. Basis for buyer power (section 7.3).',
    sats: 'Section 7.3',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
  },
  K: {
    navn: 'K-index',
    beskrivelse: 'The Shannon entropy over the paths from raw material to consumer. The sum of h_t over the stages. A higher K means more real paths and lower concentration.',
    sats: 'Theorems 1 and 2',
    forutsetning: `${STRUCTURAL} The chain is assembled stage by stage as a Markov chain. The chain rule is machine-verified for two stages and follows by induction for more.`,
    enhet: 'nats',
  },
  e_K: {
    navn: 'Effective paths e^K',
    beskrivelse: 'The effective number of independent paths from raw material to consumer. Fewer effective paths mean more concentration.',
    sats: 'Section 3',
    forutsetning: STRUCTURAL,
    enhet: 'count',
  },
  sum_H: {
    navn: 'Σ H_t',
    beskrivelse: 'The sum of the stage entropies. Equal to K under open access (Theorem 4), otherwise larger.',
    sats: 'Theorem 4',
    forutsetning: 'None.',
    enhet: 'nats',
  },
  sum_I: {
    navn: 'Σ I_t',
    beskrivelse: 'Total vertical binding. K = Σ H_t − Σ I_t.',
    sats: 'Theorem 1',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
  },
  sti_hhi: {
    navn: 'Path HHI',
    beskrivelse:
      'The probability that two random units took the same path. Equal to the product of the stage HHIs under open access, and never above the HHI of any stage. A higher path HHI means more concentration. The measure is not monotone under closure: it can fall when a link is closed, and then points the wrong way. That is why K is the main measure.',
    sats: 'Theorem 4, section 3.2',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
  },
  hhi_kunde: {
    navn: 'Seller HHI faced by the customer',
    beskrivelse:
      'The customer-weighted average of the HHI in each customer’s supplier portfolio. Higher means the customers face a more concentrated stage. Under Cournot, the average Lerner index at the stage is exactly this divided by ε (Theorem 7).',
    sats: 'Theorem 7, engine specification item 5',
    forutsetning: `${STRUCTURAL} ${PER_CUSTOMER}`,
    enhet: 'share (0–1)',
    formel: `${HHI_C}_t = Σ_j c_j · Σ_i (P_ij / c_j)²`,
    latex: `${HHI_C_TEX}_t = \\sum_j c_j \\sum_i \\left(\\frac{P_{ij}}{c_j}\\right)^2`,
  },
  hhi_kunde_siste: {
    navn: 'Seller HHI faced by consumers',
    beskrivelse: 'At the last stage, consumers face the stage’s own HHI.',
    sats: 'Theorem 7',
    forutsetning: 'None.',
    enhet: 'share (0–1)',
    formel: `${HHI_C}_T = HHI_T`,
    latex: `${HHI_C_TEX}_T = \\mathrm{HHI}_T`,
  },
  hhi_kjoper: {
    navn: 'Buyer HHI faced by the supplier',
    beskrivelse:
      'The supplier-weighted average of the HHI in each supplier’s customer portfolio. A measure of buyer power: higher means more buyer power. Under Cournot oligopsony the price markdown is this divided by the supply elasticity (section 7.3).',
    sats: 'Section 7.3, engine specification item 5',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
    formel: 'HHI^buyer_t = Σ_i r_i · Σ_j (P_ij / r_i)²',
    latex: '\\mathrm{HHI}^{\\text{buyer}}_t = \\sum_i r_i \\sum_j \\left(\\frac{P_{ij}}{r_i}\\right)^2',
  },
  hhi_per_kunde: {
    navn: 'HHI in the customer’s supplier portfolio',
    beskrivelse:
      'The concentration this customer faces among its suppliers. Among other things it shows the rivals’ customer-facing HHI under closure (section 6.4).',
    sats: 'Sections 6.3–6.4',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
  },
  hhi_per_leverandor: {
    navn: 'HHI in the supplier’s customer portfolio',
    beskrivelse: 'The concentration this supplier faces among its customers (buyer power, section 6.5).',
    sats: 'Section 6.5',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
  },
  kobling: {
    navn: 'Structural coupling',
    beskrivelse: 'The volume on each link in the maximum-entropy coupling. Checked against Theorem A9 and therefore unique (A5).',
    sats: 'Theorems A2, A5, A6, A7, A9',
    forutsetning:
      'The shares and the access matrix admit at least one coupling (A1), and all shares are positive. Sinkhorn converges to the coupling when dead links are removed first (Appendix A.2); the result is checked as well.',
    enhet: 'share (0–1)',
  },
  dod_lenke: {
    navn: 'Dead link',
    beskrivelse:
      'An open link that carries zero in every coupling consistent with the shares and the access matrix. The justification is a tight subset: the actors in R can only supply C, and the shares sum to the same.',
    sats: 'Theorem A8',
    forutsetning:
      'The engine finds one feasible coupling by max-flow and marks the link dead when there is no path from the customer back to the supplier in the residual graph. The criterion finds exactly the dead links, and A8 is exhaustive (both machine-verified). Numerically, flow ≤ 1e-11 is treated as zero.',
    enhet: '',
    formel: 'R only to C, Σ_{i∈R} r_i = Σ_{j∈C} c_j ⇒ links into C from outside R are dead',
  },
  gjensidig_last: {
    navn: 'Mutually locked link',
    beskrivelse:
      'Supplier i and customer j are mutually locked when the other suppliers cannot cover the customer’s volume and the other customers cannot absorb the supplier’s.',
    sats: 'Section 6.5',
    forutsetning: 'A pure volume condition at given shares. A display suggestion, not a calibrated threshold.',
    enhet: 'share (0–1)',
  },
  internvolum: {
    navn: 'Internal volume',
    beskrivelse:
      'Volume in the structural coupling between actors in the same group. Internal deliveries carry no margin, so vertical integration without foreclosure lowers markups (section 6.2).',
    sats: 'Section 6.2',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
    formel: 'Σ_{i,j same group} P_ij',
  },

  // ---- Markup ------------------------------------------------------------------------
  markup_cournot_hhi: {
    navn: 'Markup bound, Cournot (from customer-facing HHI)',
    beskrivelse:
      'The average Lerner index at the stage under Cournot. A lower bound; under Cournot with per-customer competition it is exact.',
    sats: 'Theorems 5 and 7',
    forutsetning: `Cournot with a homogeneous good and elasticity ε. ${PER_CUSTOMER}`,
    enhet: 'Lerner index',
    formel: `L̄_t ≥ ${HHI_C}_t / ε`,
    latex: `\\bar L_t \\ge ${HHI_C_TEX}_t / \\varepsilon`,
  },
  markup_cournot_entropi: {
    navn: 'Markup bound, Cournot (from entropy)',
    beskrivelse: 'Lower bound on the average Lerner index from the customer-facing entropy.',
    sats: 'Theorem 7',
    forutsetning: `Cournot with elasticity ε. ${PER_CUSTOMER}`,
    enhet: 'Lerner index',
  },
  markup_logit_hhi: {
    navn: 'Markup bound, logit-Bertrand (from customer-facing HHI)',
    beskrivelse:
      'Lower bound on the share-weighted α·(p − c). Divide by α for the markup in NOK. With an outside-option share S₀ the shares are taken relative to total demand.',
    sats: 'Theorem 5',
    forutsetning:
      'Bertrand with logit demand (Anderson, de Palma and Thisse 1992). The markup formula follows from the first-order condition, which gives the best response given the rivals’ prices, and the bound holds for any increasing and convex markup function (all machine-verified).',
    enhet: 'α·(p − c)',
    formel: `α·M̄_t ≥ 1 / (1 − (1 − S₀)·${HHI_C}_t)`,
    latex: `\\alpha \\bar M_t \\ge \\frac{1}{1 - (1-S_0)\\,${HHI_C_TEX}_t}`,
  },
  markup_logit_entropi: {
    navn: 'Markup bound, logit-Bertrand (from entropy)',
    beskrivelse: 'Lower bound on the share-weighted α·(p − c) from the customer-facing entropy.',
    sats: 'Theorems 5 and 7',
    forutsetning: 'Bertrand with logit demand. Follows from Theorems 5 and 7 and the markup formula, all machine-verified; not machine-verified as a single theorem.',
    enhet: 'α·(p − c)',
  },
  markup_logit_eps_hhi: {
    navn: 'Markup bound, logit-Bertrand with ε (from customer-facing HHI)',
    beskrivelse:
      'Lower bound on the average Lerner index under logit when the stage gives ε instead of α. α·p is set to ε/(1 − s̄), where s̄ is the share-weighted share (the stage HHI).',
    sats: 'Theorem 5',
    forutsetning:
      'Bertrand with logit demand. The calibration 1/α = p̄(1 − s̄)/ε (Appendix B.2) assumes the same price p̄ for all actors at the stage.',
    enhet: 'Lerner index',
    formel: `L̄_t ≥ (1 − s̄) / (ε·(1 − (1 − S₀)·${HHI_C}_t))`,
    latex: `\\bar L_t \\ge \\frac{1-\\bar s}{\\varepsilon\\,(1 - (1-S_0)\\,${HHI_C_TEX}_t)}`,
  },
  markup_logit_eps_entropi: {
    navn: 'Markup bound, logit-Bertrand with ε (from entropy)',
    beskrivelse: 'Lower bound on the average Lerner index from the customer-facing entropy, with α·p = ε/(1 − s̄).',
    sats: 'Theorems 5 and 7',
    forutsetning: 'As above, with the same price p̄ for all actors. Follows from Theorems 5 and 7 and the markup formula, all machine-verified; not machine-verified as a single theorem.',
    enhet: 'Lerner index',
  },
  markup_ces_hhi: {
    navn: 'Markup bound, CES-Bertrand (from customer-facing HHI)',
    beskrivelse: 'Lower bound on the average Lerner index under Bertrand with CES demand.',
    sats: 'Theorem 5',
    forutsetning:
      'Bertrand with CES demand and elasticity of substitution σ > 1 (Anderson, de Palma and Thisse 1992). The Lerner formula follows from the first-order condition, which gives the best response given the rivals’ prices (machine-verified).',
    enhet: 'Lerner index',
    formel: `L̄_t ≥ 1 / (σ − (σ − 1)·${HHI_C}_t)`,
    latex: `\\bar L_t \\ge \\frac{1}{\\sigma - (\\sigma-1)\\,${HHI_C_TEX}_t}`,
  },
  markup_ces_entropi: {
    navn: 'Markup bound, CES-Bertrand (from entropy)',
    beskrivelse: 'Lower bound on the average Lerner index from the customer-facing entropy.',
    sats: 'Theorems 5 and 7',
    forutsetning: 'Bertrand with CES demand. Follows from Theorems 5 and 7 and the Lerner formula, all machine-verified; not machine-verified as a single theorem.',
    enhet: 'Lerner index',
  },
  kjede_cournot_sum: {
    navn: 'Σ Lerner over the chain, Cournot',
    beskrivelse: 'The sum of the stages’ Lerner indices under Cournot with per-customer competition.',
    sats: 'Theorem 7',
    forutsetning: `Cournot at every stage. ${PER_CUSTOMER}`,
    enhet: 'Lerner index',
    formel: `Σ_t L̄_t = Σ_t ${HHI_C}_t / ε_t`,
    latex: `\\sum_t \\bar L_t = \\sum_t ${HHI_C_TEX}_t/\\varepsilon_t`,
  },
  kjede_cournot_entropi: {
    navn: 'Entropy bound for the chain, Cournot',
    beskrivelse: 'Lower bound on the sum of Lerner indices from h_t per stage.',
    sats: 'Theorems 7 and 8',
    forutsetning: `Cournot at every stage. ${PER_CUSTOMER}`,
    enhet: 'Lerner index',
  },
  kjede_cournot_K: {
    navn: 'K bound for the chain, Cournot',
    beskrivelse:
      'Lower bound on the sum of Lerner indices from K alone. Equality requires all stages to be equally concentrated; otherwise the bound lies below the actual sum (the bottleneck, section 5.3).',
    sats: 'Theorem 8',
    forutsetning: 'Cournot at every stage. With different ε per stage the largest ε is used, which gives a valid but looser bound.',
    enhet: 'Lerner index',
  },

  // ---- Closure and dependence --------------------------------------------------------
  lambda: {
    navn: 'Closure potential Λ(s)',
    beskrivelse:
      'The largest fall in K the actor can trigger by closing its own links towards one adjacent stage. Largest at 50%. An actor in the middle of the chain can close in both directions and then has up to twice as much.',
    sats: 'Theorems 16 and A4',
    forutsetning: 'The actor closes only links in its own row (or column) towards one adjacent stage; the coupling is the structural one.',
    enhet: 'nats',
  },
  utnyttelse: {
    navn: 'Utilisation rate',
    beskrivelse:
      'How much of the closure potential has been realised: the information about the counterparty in the question “is it this actor or not”, divided by Λ(s). If the actor is the only one that binds, the numerator equals I_t.',
    sats: 'Section 6.6, Theorem 16',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
  },
  maks_tilgangstap: {
    navn: 'Largest possible access loss',
    beskrivelse:
      'An actor with share s can close links with mass at most s. The access loss is then at most (1/α)·ln(1/(1 − s)) at fixed prices. The loss is written here as a positive number. The figure is given in nats; divide by α for NOK per unit.',
    sats: 'Section 6.5, Theorem 10',
    forutsetning: 'Logit over paths (section 7.1), fixed prices.',
    enhet: 'nats (α·NOK)',
  },

  // ---- Incomplete data ---------------------------------------------------------------
  hhi_intervall: {
    navn: 'HHI interval with incomplete data',
    beskrivelse:
      'The lower bound is an atomistic remainder; the upper bound is a remainder in which no actor is larger than m. If it is not known that the largest actors are observed, m = r.',
    sats: 'Theorem 14',
    forutsetning: 'The observed shares sum to the coverage c; the unobserved remainder is r = 1 − c.',
    enhet: 'share (0–1)',
  },
  H_intervall: {
    navn: 'Entropy interval with incomplete data',
    beskrivelse:
      'Both bounds are machine-verified. The upper bound requires a cap N on the number of unobserved actors; without a cap the entropy is unbounded above.',
    sats: 'Theorem 15',
    forutsetning: 'Upper bound: the remainder is spread over at most N actors. N = antallTak − number observed.',
    enhet: 'nats',
  },
  h_ukjent_kobling: {
    navn: 'h_t when the couplings are unknown',
    beskrivelse:
      'When it is not known who trades with whom, h_t lies between full binding and the structural value with the known bindings.',
    sats: 'Section 9.2',
    forutsetning: 'The lower bound is machine-verified. The upper bound is the structural value, which has maximum entropy among the couplings with the known bindings (Section 2).',
    enhet: 'nats',
    formel: 'max(0, H_t − H_{t+1}) ≤ h_t ≤ h_t^struct',
    latex: '\\max(0, H_t - H_{t+1}) \\le h_t \\le h_t^{\\text{struct}}',
  },
  K_ukjent_kobling: {
    navn: 'K when the couplings are unknown',
    beskrivelse: 'K lies between the largest stage entropy and the sum of the stage entropies.',
    sats: 'Section 9.2',
    forutsetning: 'The couplings between adjacent stages agree on the shares of the stage they share.',
    enhet: 'nats',
  },

  // ---- Changes -----------------------------------------------------------------------
  delta_hhi: {
    navn: 'ΔHHI',
    beskrivelse: 'The change in the stage HHI. A positive ΔHHI means more concentration. For a horizontal merger of a and b it is 2·s_a·s_b. Mergers are assessed by ΔHHI, never by ΔK/α.',
    sats: 'Section 6.1, Theorem 6',
    forutsetning: 'The post-merger share is the sum of the parties’ pre-merger shares (given shares).',
    enhet: 'share (0–1)',
    formel: 'ΔHHI = HHI_after − HHI_before (= 2·s_a·s_b for a merger)',
  },
  delta_h: {
    navn: 'Δh_t',
    beskrivelse: 'The change in customer-facing entropy at the stage. A negative Δh_t means the customers face a more concentrated stage. Bindings lower h_t without changing any share.',
    sats: 'Theorem 2',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
    formel: 'Δh_t = h_t,after − h_t,before',
  },
  delta_I: {
    navn: 'ΔI_t',
    beskrivelse: 'The change in vertical binding between stages t and t+1. A positive ΔI_t means stronger binding.',
    sats: 'Theorem 1',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
    formel: 'ΔI_t = I_t,after − I_t,before',
  },
  delta_K: {
    navn: 'ΔK',
    beskrivelse:
      'The change in K, after minus before. A negative ΔK means fewer real paths, that is, more concentration. Closure can never increase K (Theorem 11). ΔK measures rerouting and is not a welfare estimate: NOK figures are never computed as ΔK/α.',
    sats: 'Theorems 2 and 11',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
  },
  delta_markup: {
    navn: 'Change in markup bound',
    beskrivelse: 'The change in the lower markup bound at the stage. It is the bound that moves, not an estimate of the actual markup.',
    sats: 'Theorems 5 and 7',
    forutsetning: 'Same mode of competition and parameter range before and after.',
    enhet: 'as the markup bound',
    formel: `Δ m(${HHI_C}_t), Δ m(e^(−h_t))`,
  },
  lukket_masse: {
    navn: 'Closed mass q',
    beskrivelse: 'The probability mass on the paths that are closed, measured in the path distribution before the closure.',
    sats: 'Theorem 10',
    forutsetning: STRUCTURAL,
    enhet: 'share (0–1)',
    formel: 'q = Σ_{ω uses a closed link} p_before(ω)',
    latex: 'q = \\sum_{\\omega \\in \\text{closed}} p(\\omega)',
  },
  lukkingstap: {
    navn: 'Access loss from closure',
    beskrivelse:
      'The change in consumer surplus when paths with mass q are closed, at fixed prices. The number is negative: consumer surplus falls. With price responses the loss is at least as large when whole actors are foreclosed. Applies only to closure, never to mergers.',
    sats: 'Theorem 10 (and 17)',
    forutsetning: 'Logit over paths with price sensitivity α (section 7.1). Fixed prices.',
    enhet: 'nats (α·NOK) or NOK per unit',
  },
  lukking_K_gulv: {
    navn: 'Floor for ΔK under closure from open access',
    beskrivelse: 'From open access K falls by at least −ln(1 − q). The number is the size of the fall, written as a positive number.',
    sats: 'Theorem 11',
    forutsetning: 'The starting point is open access.',
    enhet: 'nats',
  },

  // ---- Levels and friction -----------------------------------------------------------
  K_strukturelt: {
    navn: 'K, structural level',
    beskrivelse: 'K from shares and open/closed links: what the structure allows. K is always highest at this level.',
    sats: 'Section 7.4',
    forutsetning: STRUCTURAL,
    enhet: 'nats',
    formel: 'K with A ∈ {0, 1}',
    latex: 'K^{\\text{struct}}',
  },
  K_friksjon: {
    navn: 'K, friction level',
    beskrivelse:
      'K from shares and an access matrix with impeded links, estimated from observed flows: what the frictions allow.',
    sats: 'Section 7.4, Theorem A3',
    forutsetning:
      'The model is saturated: A captures everything pair-specific, including geography and habit. The anchor links are assumed frictionless. They are needed to read the level of A, not for K at the friction level, as long as every actor with a share has flow: Sinkhorn then absorbs the scaling.',
    enhet: 'nats',
    formel: 'K with A estimated from flows (up to row and column scaling)',
    latex: 'K^{\\text{friction}}',
  },
  K_realisert: {
    navn: 'K, realised level',
    beskrivelse: 'K from actual volume flows: what happens. No fixed ordering relative to the friction level.',
    sats: 'Section 7.4',
    forutsetning: 'Flows are observed for all stage pairs; the path distribution is assembled as a Markov chain. The actual path entropy is at most this number.',
    enhet: 'nats',
    formel: 'K = Σ_t H(i_t | i_{t+1}) from observed flows',
    latex: 'K^{\\text{realised}}',
  },
  kryssforhold: {
    navn: 'Cross-ratio',
    beskrivelse: 'Scale-free quantities in the access matrix. In product form they are the same in the flows and in A.',
    sats: 'Theorem A3',
    forutsetning: 'The flows are in product form.',
    enhet: '',
  },
  friksjon_A: {
    navn: 'Estimated friction A_ij',
    beskrivelse: 'The access value of the link estimated from the flows, normalised by the anchor links (A = 1 on the anchors). If the anchors split the actors into c components, A is determined on links within each component, while links between components are not identified: c − 1 factors between them are unknown (Theorem 20(c)).',
    sats: 'Section 7.4, Theorems 20(c) and A3',
    forutsetning: 'The model is saturated; the anchor links are frictionless. A is identified on links where seller and buyer are connected through anchors.',
    enhet: '0–1',
    formel: 'A_ij = F_ij / (u_i · v_j), u_i·v_j = F_ij on the anchor links',
  },

  // ---- Calibration -------------------------------------------------------------------
  kalibrering_cournot: {
    navn: 'Calibrated ε (Cournot)',
    beskrivelse: 'The elasticity that makes the Cournot model consistent with the observed average margin and HHI.',
    sats: 'Engine specification item 11',
    forutsetning: CALIBRATION,
    enhet: '',
    formel: 'ε = HHI / L̄ (per actor: ε = s_i / L_i)',
  },
  kalibrering_logit: {
    navn: 'Calibrated α (logit)',
    beskrivelse: 'The price sensitivity that makes logit-Bertrand consistent with the firm’s margin and share.',
    sats: 'Engine specification item 11',
    forutsetning: CALIBRATION,
    enhet: '1/NOK',
  },
  kalibrering_ces: {
    navn: 'Calibrated σ (CES)',
    beskrivelse: 'The elasticity of substitution that makes CES-Bertrand consistent with the firm’s Lerner index and share.',
    sats: 'Engine specification item 11',
    forutsetning: CALIBRATION,
    enhet: '',
  },

  // ---- Merger simulation (Appendix B) ------------------------------------------------
  fusjon_cournot_pris: {
    navn: 'Price change after merger (Cournot)',
    beskrivelse:
      'Simulated change in the market price when the parties merge and produce at the cheapest plant. Acts as if the smallest party disappears. Model estimate, not a bound.',
    sats: 'Theorem B1 (Appendix B.1)',
    forutsetning:
      'Homogeneous good, Cournot, constant marginal costs calibrated from c_i = 1 − s_i/ε, demand Q = Q₀·P^(−ε). Requires ε(n − 1) > 1; otherwise there is no equilibrium after the merger. That the Kuhn–Tucker conditions give best responses is machine-verified (Appendix B.1). No efficiency gain, entry or coordination.',
    enhet: '%',
  },
  fusjon_cournot_tap: {
    navn: 'Loss of consumer surplus (Cournot)',
    beskrivelse: 'The area under the demand curve between the old and the new price, with market size M before the merger.',
    sats: 'Appendix B.1',
    forutsetning: 'As for the price change; constant elasticity over the whole price change.',
    enhet: 'NOK million/year',
    formel: 'ΔW = M·(P₁^(1−ε) − 1)/(1 − ε)  (M·ln P₁ when ε = 1)',
  },
  fusjon_cournot_kompenserende: {
    navn: 'Compensating cost reduction (Cournot)',
    beskrivelse:
      'How much the marginal cost at the cheapest plant must fall for the price to remain unchanged. A requirement, not an estimate of the efficiencies.',
    sats: 'Theorem B1 (Appendix B.1)',
    forutsetning:
      'Exists only when the parties’ combined share is below ε; otherwise c_m would have to be ≤ 0, and the app shows “does not exist”. The condition c_m = c_a + c_b − P holds for any demand form (Farrell and Shapiro 1990). With more than two parties, Δc*/P₀ = (Σ parties’ shares − the largest)/ε, also machine-verified.',
    enhet: '% of price',
    formel: 'Δc*/P₀ = s_min/ε  (in general c_m = Σ c_j − (k − 1)·P)',
  },
  fusjon_logit_pris: {
    navn: 'Price change after merger (logit)',
    beskrivelse:
      'Simulated price change in multiproduct logit-Bertrand with an outside option. The types are identified from the shares and S₀, the parties’ types are added, and the equilibrium is solved again. Share-weighted over the pre-merger actors.',
    sats: 'Theorem B2 (Appendix B.2, section 7.5)',
    forutsetning:
      'Bertrand, logit demand, constant marginal costs, S₀ > 0. The calibration 1/α = p̄(1 − s̄)/ε assumes the same price p̄ for all actors. Identification, a unique equilibrium and that the first-order conditions give best responses are machine-verified.',
    enhet: '%',
    formel: 'α·Δp_f = m_f,after − m_f,before;  Δp/p̄ = α·Δp·(1 − s̄)/ε,  s̄ = Σ S_f²/Σ S_f',
    latex: '\\frac{\\Delta p}{\\bar p} = (m_{\\text{after}} - m_{\\text{before}})\\,\\frac{1-\\bar s}{\\varepsilon}',
  },
  fusjon_logit_tap: {
    navn: 'Loss of consumer surplus (logit)',
    beskrivelse:
      'The change in the log-sum per purchase, α·ΔCS = ln(𝒜_after/𝒜_before), multiplied by the number of purchases and converted to NOK with 1/α. The loss is shown as a positive number.',
    sats: 'Appendix B.2',
    forutsetning: 'The log-sum as a measure of consumer surplus (Small and Rosen 1981); 1/α = p̄·(1 − s̄)/ε, which assumes the same price p̄ for all actors.',
    enhet: 'NOK million/year',
    formel: 'ΔW = M/(1 − S₀) · (1 − s̄)/ε · |ln(𝒜_after/𝒜_before)|',
    latex:
      '\\Delta W = \\frac{M}{1-S_0}\\cdot\\frac{1-\\bar s}{\\varepsilon}\\cdot\\left|\\ln\\frac{\\mathcal{A}_{\\text{after}}}{\\mathcal{A}_{\\text{before}}}\\right|',
  },
  fusjon_logit_kompenserende: {
    navn: 'Compensating cost reduction (logit)',
    beskrivelse:
      'The uniform reduction in marginal cost on all the merged firm’s products that keeps 𝒜, and hence consumers, whole. Closed form; no outer root-finding.',
    sats: 'Theorem B3 (Appendix B.2)',
    forutsetning:
      'As for the price change. Requires x*_m > 0, which always holds for a pure merger. φ is the smallest factor that keeps consumers whole. A requirement on the efficiencies, not an estimate of them.',
    enhet: '% of average price',
  },
  fusjon_ces_pris: {
    navn: 'Price change after merger (CES)',
    beskrivelse:
      'Simulated relative price change in CES-Bertrand with an outside option, from the change in the Lerner indices. Share-weighted over the pre-merger actors.',
    sats: 'Appendix B.3 (identification as in Theorem B2)',
    forutsetning: 'Bertrand, CES demand with fixed expenditure on the sector, σ > 1, S₀ > 0, constant marginal costs.',
    enhet: '%',
    formel: 'p_after/p_before = (1 − L_before)/(1 − L_after),  L = 1/(σ − (σ − 1)S)',
    latex: '\\frac{p_{\\text{after}}}{p_{\\text{before}}} = \\frac{1-L_{\\text{before}}}{1-L_{\\text{after}}}',
  },
  fusjon_ces_tap: {
    navn: 'Loss of consumer surplus (CES)',
    beskrivelse: 'Compensating variation: how much expenditure Y = M/(1 − S₀) would have to rise to keep utility unchanged.',
    sats: 'Appendix B.3',
    forutsetning: 'As for the price change; compensating variation in CES utility.',
    enhet: 'NOK million/year',
    formel: 'ΔW = Y·[(H_before/H_after)^(1/(σ−1)) − 1]',
    latex: '\\Delta W = Y\\left[\\left(\\frac{H_{\\text{before}}}{H_{\\text{after}}}\\right)^{1/(\\sigma-1)} - 1\\right]',
  },
  fusjon_ces_kompenserende: {
    navn: 'Compensating cost reduction (CES)',
    beskrivelse: 'The proportional reduction in the merged firm’s marginal cost that keeps H, and hence consumers, whole.',
    sats: 'Appendix B.3 (as Theorem B3)',
    forutsetning: 'As for the price change. Requires S*_m > 0, which always holds for a pure merger. A requirement on the efficiencies, not an estimate of them.',
    enhet: '% of marginal cost',
  },

  // ---- Thresholds --------------------------------------------------------------------
  terskel_entropi: {
    navn: 'Entropy equivalent of an HHI threshold',
    beskrivelse:
      'If h_t is below ln(10,000/HHI*), the customer-facing HHI is above HHI*. The converse does not hold: the entropy thresholds are milder than the HHI thresholds, that is, they flag fewer stages.',
    sats: 'Theorem 12',
    forutsetning: 'Follows from Theorems 3 and 7.',
    enhet: 'nats',
    formel: 'h* = ln(10,000 / HHI*) = ln(1/HHI*) on the 0–1 scale',
  },
  tiltak_pris: {
    navn: 'Price change after a merger with divestiture (remedy)',
    beskrivelse:
      'Simulated price change when the merger is combined with the sale of part of the business, for example stores. In logit and CES the divested part of the merged firm’s type moves to the buyer in proportion to the share sold (the type is the sum over products, and one firm’s products share the same markup). In Cournot the buyer takes over the cost of the divested part; each firm gets the lowest cost it owns. The equilibrium is solved again with all the steps at the stage. Share-weighted over the firms before.',
    sats: 'Appendix B.1–B.3, extended with divestitures',
    forutsetning:
      'As for the merger simulation. In addition: the divested part comes proportionally from the parties, and it is as attractive and as costly with the buyer as with the seller. Which stores are sold and where they are (local markets) is left out.',
    enhet: '%',
    formel: 'T_buyer,after = T_buyer + (δ/s_seller)·T_seller;  T_seller,after = (1 − δ/s_seller)·T_seller;  Δp as in B.1–B.3',
    latex: 'T_{k}^{\\text{after}} = T_k + \\frac{\\delta}{s_s}\\,T_s,\\quad T_{s}^{\\text{after}} = \\Bigl(1-\\frac{\\delta}{s_s}\\Bigr)T_s',
  },
  terskel_kjede: {
    navn: 'Chain threshold',
    beskrivelse: 'If K is below T·ln(1/HHI*), at least one stage has h_t below ln(1/HHI*). A K above the bound does not clear the chain.',
    sats: 'Theorem 13',
    forutsetning: 'The average cannot lie below every stage.',
    enhet: 'nats',
  },
  saksvurdering: {
    navn: 'Kindex decision in a case',
    beskrivelse:
      'An open rule that turns the figures in a case into one of three decisions: no grounds for intervention, should be investigated, or grounds for intervention. It rests on ΔHHI against the threshold set in force when the decision was taken, the simulated average price change, dead links and rivals’ customer-facing HHI. Kindex is a screening tool; the rule looks only at the figures.',
    sats: 'Section 8.3',
    forutsetning:
      'The simulation holds costs fixed: no synergies, entry or coordination. Local markets, buyer power, innovation and the failing-firm defence are not assessed. For breakups and conduct cases the rule applies to the structure before (status quo).',
    enhet: 'decision',
    formel:
      'Grounds: (outside safe harbour and simulated average price > 5%) or new dead links or rival HHI^cust > 2,500 and rising or foreclosure that cannot be met. No grounds: every merger within a safe harbour, no closed links, vertical integration with each party < 30% and HHI < 2,000. Otherwise: should be investigated.',
    latex:
      '\\text{grounds} \\iff (\\neg\\text{safe} \\wedge \\overline{\\Delta p} > 5\\%) \\vee \\text{dead links} \\vee \\mathrm{HHI}^{\\text{cust}}_{\\text{rival}} > 2{,}500 \\vee \\text{infeasible foreclosure}',
  },
  ettertid: {
    navn: 'The authority and Kindex in hindsight',
    beskrivelse:
      'An open rule that judges the authority’s decision and the Kindex decision against what actually happened: hit, missed, partly or unresolved. What happened (competition weakened, held or unresolved) rests only on documented later developments with sources, never on Kindex. If the development is unresolved, so is the verdict. Where a case is unresolved or the evidence weak, the case shows what would settle it, and the rule gives the verdicts for both outcomes (weakened and held).',
    sats: 'Section 8.3',
    forutsetning:
      'The development is an assessment of documented sources (ex post studies, later decisions and judgments, shares and prices), and many cases are unresolved. Without a counterfactual, a weakening may have causes other than the decision. Being overturned affects only the authority’s verdict.',
    enhet: 'verdict',
    formel:
      'Authority: overturned for a flawed basis => missed; cleared (with or without conditions) and weakened => missed, and held => hit; stopped and harm confirmed => hit, and held => unresolved; breakup not ordered and weakened => missed, and held => hit. Kindex: flagged (grounds or investigate) and weakened => hit; no grounds and weakened => missed; no grounds and held => hit; investigate and held => partly; grounds and held => missed only when cleared as notified.',
    latex: '\\text{verdict} = f(\\text{outcome}, \\text{decision}, \\text{development}, \\text{overturned})',
  },
};
