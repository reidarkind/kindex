<p align="center"><img src="docs/logo/kindex-ordmerke.svg" alt="Kindex – concentration in value chains" width="520"></p>

<p align="center">
  <b><a href="https://reidarkind.github.io/kindex/">Open the app</a></b> ·
  <a href="https://reidarkind.github.io/kindex/#/metode">The method</a> ·
  <a href="README.md">Norsk</a>
</p>

# Who holds the power in the value chain?

Three chain groups account for 97 percent of grocery sales in Norway, and each owns its own wholesaler. Nortura slaughters almost two in three animals. Tine receives three in four litres of milk. We know these markets are concentrated. What we cannot see is what that means for competition along the whole chain, from farmer and fisher to the shop shelf.

**Today's tools look at one stage at a time.** Competition authorities measure concentration with the HHI, one market at a time. But exclusive deals, refusals to supply and ownership ties *between* stages can close most of the paths a product has to the consumer without a single market share changing. The HHI does not pick that up.

**And the analyses are closed.** Market shares in merger decisions are often redacted, and the models behind them are rarely public. A supplier, a journalist, a ministry or a researcher cannot check the numbers for themselves.

## What Kindex does

Kindex measures how many real paths a product has through the value chain, and where the power sits.

- **One number per stage.** The K-index is the entropy over all paths from raw material to consumer. It splits exactly into one number per stage. That number says how many real suppliers the customers at the next stage have, so a bottleneck shows up where it is.
- **Ties become visible.** When a chain owns its wholesaler, or a contract closes a link, the stage's number falls even though shares stay put. The app also finds *dead links*: links that look open but that a tie elsewhere in the chain has closed in practice.
- **Market power as a lower bound.** Each stage's number gives a lower bound on markup under Cournot, logit and CES competition. The bounds are proven, not estimated.
- **Scenarios.** What happens with a merger, a vertical acquisition, an exclusive deal or an exit? The app shows the change in HHI and per stage, money figures for closure and merger simulation, and checks the change against EU and US thresholds.
- **Honest about uncertainty.** When shares or links are missing, the app gives intervals instead of false precision. Every number is labelled as an *identity* (always true), a *bound* (always true, but only a floor or ceiling) or a *model estimate* (depends on assumptions).

## Fully open

Kindex is built to be a common factual basis that anyone can verify.

| | |
| --- | --- |
| **Open source** | All code, all data and the whole method are in this repository. |
| **Open data** | The catalogue is built by scripts from public sources: the Directorate of Fisheries, Nkom, Statistics Norway, decisions of the Norwegian Competition Authority and industry reports. Every number has a source, a date and a coverage. |
| **Machine-checked mathematics** | 45 theorems are proven in Lean 4 with Mathlib, with no gaps. The calculation engine is tested against the same identities. |
| **Checked answers** | Every result is checked against a mathematical recognition theorem before it is shown. If the check fails, no number is shown. |
| **Your numbers stay with you** | Everything is computed in the browser. Companies can enter their own figures without anything being sent anywhere. |

## Try it

**[reidarkind.github.io/kindex](https://reidarkind.github.io/kindex/)** – in Norwegian and English.

The catalogue has four ready-made chains:

| Chain | Stages | Years | Event to test against |
| --- | --- | --- | --- |
| Cod | Vessel → buyer, with observed flows | 2002–2021 | Lerøy's acquisition of Havfisk (2016) |
| Groceries | Wholesaler → chain group | 2004, 2009–2025 | ICA/NorgesGruppen (2013), Coop/ICA (2015) |
| Meat | Farmer → slaughterhouse → processing → chain | 2025 | The pillar structure and exclusive supply |
| Mobile | Network → service provider → customer | 2015–2025 | Wholesale agreements and ownership ties |

You can also build your own market, copy a chain and create scenarios.

An example from the catalogue: the Coop/ICA merger in 2015 reduced the effective number of grocery silos from 4.0 to 3.3. The remedies in the decision repaired 5–7 percent of the damage. The merger simulation gives a model estimate of about NOK 3.0 billion per year in welfare loss (range 1.3–4.4).

## The case library

The app has a library of 14 well-known competition cases from Norway, the EU and the US, computed with Kindex. Each case has three layers:

1. **What the authority did:** the case, the market, the assessment, the outcome and the authority's own figures.
2. **What Kindex would have concluded:** an open rule in the engine (`vurderSak`) turns the figures before the decision into one of three decisions: no grounds for intervention, should be investigated, or grounds for intervention. It uses the threshold set in force when the decision was taken, merger simulation and the vertical measures, and shows the scenarios (notified transaction and the decision with remedies) side by side.
3. **With hindsight:** what happened later, with ex post studies and later shares, and a verdict on whether the concern was confirmed.

Every factual claim has a source reference, and the check script (`data/saker/kontroller.ts`) fails if a source is missing. The rule looks only at the figures; the authorities also assess local markets, buyer power, innovation and synergies. The verdicts rest only on documented later developments, never on Kindex alone, and many cases are still unresolved.

| Case | Authority | Year | Outcome | Kindex | Verdict of hindsight |
| --- | --- | --- | --- | --- | --- |
| United States v. AT&T: the breakup of the Bell System | DOJ | 1982 | Breakup ordered | Should be investigated | Concern confirmed |
| United States v. Microsoft | Court (US) | 2001 | Breakup considered, not ordered | Should be investigated | Partly confirmed |
| Shell / 92 YX stations | Norwegian Competition Authority | 2008 | Cleared with conditions | Grounds for intervention | Unresolved |
| TomTom / Tele Atlas | European Commission | 2008 | Cleared | Grounds for intervention | Unresolved |
| ICA Norway / NorgesGruppen: purchasing and distribution cooperation | Norwegian Competition Authority | 2013 | Blocked | Should be investigated | Unresolved |
| Elixia / SATS | Norwegian Competition Authority | 2014 | Cleared with conditions | Grounds for intervention | Partly confirmed |
| Coop / ICA Norway | Norwegian Competition Authority | 2015 | Cleared with conditions | Should be investigated | Unresolved |
| TeliaSonera / Tele2 Norway | Norwegian Competition Authority | 2015 | Cleared with conditions | Should be investigated | Concern refuted |
| Lerøy Seafood / Havfisk and Norway Seafoods | Norwegian Competition Authority | 2016 | Cleared | No grounds for intervention | Concern refuted |
| Amazon / Whole Foods | FTC | 2017 | Cleared | No grounds for intervention | Concern refuted |
| Siemens / Alstom | European Commission | 2019 | Prohibited | Grounds for intervention | Unresolved |
| United States v. Google (search) | Court (US) | 2025 | Breakup considered, not ordered | Grounds for intervention | Unresolved |
| Retriever / Infomedia | Norwegian Competition Authority | 2025 | Cleared with conditions | Grounds for intervention | Concern confirmed |
| Schlumberger (SLB) / ChampionX | Norwegian Competition Authority | 2025 | Cleared with conditions | Grounds for intervention | Unresolved |

See `data/saker/README.md` (in Norwegian) for the rule and how the cases are modelled.

## What Kindex is not

Kindex is a screening tool. It points to chains and stages that deserve a closer look, and says how much of the picture is unknown. It does not replace a full competition analysis and decides no case on its own. Markup numbers are lower bounds, not estimates of actual markup.

## The method

The foundation paper describes the whole method. Every claim has a status: machine-checked, proven in the text, or taken from the literature.

- [Foundation paper](docs/teori/foundation-paper.en.md) (English)
- [Grunnlagsartikkelen](docs/teori/grunnlagsartikkel.md) (Norwegian, source version)
- [The Lean proofs](lean/)
- [Glossary](GLOSSARY.md) (Norwegian)

## For developers

| Folder | Contents |
| --- | --- |
| `motor/` | The calculation engine in TypeScript: Sinkhorn with checks, dead links, measures, markup bounds, scenarios, merger simulation and thresholds. `npm test -w motor` |
| `web/` | The app (React and Vite). `npm run dev -w web` |
| `data/` | Source data and build scripts for the catalogue. `uv run --with pandas --with numpy python data/bygg/bygg.py` |
| `lean/` | The Lean 4 formalisation. `lake build` |
| `skript/` | Python references for the paper's examples and the merger simulation |
| `docs/` | Specifications, data sources, cases and architecture decisions (Norwegian). Start with [`docs/README.md`](docs/README.md) |

## Licence and citation

The code is licensed under [MIT](LICENSE), and text and data under [CC BY 4.0](LICENSE-docs.md). You may use, adapt and share everything freely, including commercially, as long as you give credit. Use is at your own risk. If you use Kindex in work or publications, please cite it. The «Cite this repository» button on GitHub gives a ready-made citation ([`CITATION.cff`](CITATION.cff)).

## About

Kindex is a private initiative by Reidar Kind. The idea first came up when he wrote his master's thesis in 2003. Questions, bugs and suggestions are welcome as [issues](https://github.com/reidarkind/kindex/issues).
