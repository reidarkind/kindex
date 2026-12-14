"""Priser per varelinje i sluttsedlene (spørsmål 2 i sluttsedler_datagrunnlag.md).

1. Manglende og null priser, forholdet mellom Beløp, Produktvekt og Rundvekt, avvik mellom kjøpers og
   fiskers pris, og uteliggere, per artsgruppe, 2015–2025.
2. Hvor mye av variasjonen i log pris per kg (produktvekt) som står igjen etter faste effekter, for
   torsk, hyse og sei 2015–2021 og for sild og makrell. Vektet med produktvekt.

Kjør: uv run --with pandas --with numpy --with pyarrow python -I skript/forskning/sluttsedler_pris.py
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sluttsedler_felles import artsgruppe, demean, koder, pris, region  # noqa: E402

pd.set_option("display.width", 220)


def kvalitet() -> None:
    rader = []
    for aar in range(2015, 2026):
        p = pris(aar)
        p["gr"] = artsgruppe(p["Art - FDIR"])
        p = p[p["Produktvekt"] > 0]
        for gr, d in p.groupby("gr"):
            pf = d["Enhetspris for fisker"]
            null = (pf.isna() | (pf <= 0))
            ber = d["Produktvekt"] * pf
            ok = ~null & (d["Beløp for fisker"] > 0)
            rel = (d.loc[ok, "Beløp for fisker"] / ber[ok] - 1).abs()
            relr = (d.loc[ok, "Beløp for fisker"] / (d.loc[ok, "Rundvekt"] * pf[ok]) - 1).abs()
            pk = d["Enhetspris for kjøper"]
            likt = ((pk - pf).abs() < 0.005)[ok]
            lp = np.log(pf[ok])
            # uteliggere: mer enn faktor 3 fra medianen i cellen art × tilstand × kvalitet × størrelse × måned
            celle = koder(d.loc[ok, "Art - FDIR"], d.loc[ok, "Produkttilstand"], d.loc[ok, "Kvalitet"],
                          d.loc[ok, "Størrelsesgruppering (kode)"], d.loc[ok, "Landingsmåned (kode)"])
            med = pd.Series(lp.values).groupby(celle).transform("median").values
            ute = np.abs(lp.values - med) > np.log(3)
            rader.append({
                "år": aar, "gruppe": gr, "linjer": len(d),
                "null/mangler linjer": null.mean(),
                "null/mangler vekt": d.loc[null, "Produktvekt"].sum() / d["Produktvekt"].sum(),
                "beløp=pv·pris (±1 %)": (rel < 0.01).mean(),
                "beløp=rv·pris (±1 %)": (relr < 0.01).mean(),
                "kjøperpris=fiskerpris": likt.mean() if pk[ok].notna().any() else np.nan,
                "kjøperpris mangler": pk[ok].isna().mean(),
                "uteliggere (×3)": ute.mean(),
                "p1": np.exp(np.percentile(lp, 1)), "median": np.exp(np.median(lp)), "p99": np.exp(np.percentile(lp, 99)),
            })
    t = pd.DataFrame(rader)
    print("=== 1. Kvalitet på prisfeltene (sluttsedler, produktvekt > 0) ===")
    for gr in ["torsk", "hyse", "sei", "sild", "makrell"]:
        print(t[t.gruppe == gr].round(3).to_string(index=False))


def varians(gruppe: str, aarene: range, konsum: bool = True) -> None:
    d = pd.concat([pris(a) for a in aarene])
    d["gr"] = artsgruppe(d["Art - FDIR"])
    d = d[(d["gr"] == gruppe) & (d["Produktvekt"] > 0) & (d["Enhetspris for fisker"] > 0)
          & (d["Fartøy ID"] != "")]
    if konsum:
        d = d[d["Anvendelse hovedgruppe"] == "Konsum"]
    d = d.reset_index(drop=True)
    y = np.log(d["Enhetspris for fisker"].to_numpy())
    w = d["Produktvekt"].to_numpy()
    d["dato"] = d["Dokument salgsdato"]
    d["reg"] = region(d["Landingsfylke"])
    vare = [d["Art - FDIR"], d["Produkttilstand"], d["Konserveringsmåte"], d["Kvalitet"],
            d["Størrelsesgruppering (kode)"]]
    spek = {
        "art×tilstand×kons.×kvalitet×størrelse": [koder(*vare)],
        "+ × måned × år": [koder(*vare, d["Landingsmåned (kode)"], d["år"])],
        "+ × måned × år × landingsfylke": [koder(*vare, d["Landingsmåned (kode)"], d["år"], d["Landingsfylke"])],
        "+ × salgsdato × landingsfylke": [koder(*vare, d["dato"], d["Landingsfylke"])],
        "  + redskap × lengdegruppe": [koder(*vare, d["dato"], d["Landingsfylke"]),
                                       koder(d["Redskap - hovedgruppe"], d["Lengdegruppe (kode)"], d["år"])],
        "  + fartøy × år": [koder(*vare, d["dato"], d["Landingsfylke"]), koder(d["Fartøy ID"], d["år"])],
        "  + fartøy × år + kjøper × år": [koder(*vare, d["dato"], d["Landingsfylke"]), koder(d["Fartøy ID"], d["år"]),
                                          koder(d["Mottaker ID"], d["år"])],
    }
    ym = np.average(y, weights=w)
    sst = np.average((y - ym) ** 2, weights=w)
    print(f"\n--- {gruppe} {aarene.start}–{aarene.stop - 1}{' (konsum)' if konsum else ''}: {len(d)} linjer, "
          f"SD log pris {np.sqrt(sst):.3f} ---")
    for navn, g in spek.items():
        r = demean(y, g, w)[:, 0]
        ssr = np.average(r ** 2, weights=w)
        nceller = len(np.unique(g[0]))
        print(f"{navn:42s} R² = {1 - ssr / sst:.3f}  rest-SD = {np.sqrt(ssr):.3f}  celler = {nceller}")


if __name__ == "__main__":
    kvalitet()
    print("\n=== 2. Variasjon i log pris igjen etter faste effekter (vektet med produktvekt) ===")
    varians("torsk", range(2015, 2022))
    varians("hyse", range(2015, 2022))
    varians("sei", range(2015, 2022))
    varians("sild", range(2015, 2022), konsum=False)
    varians("makrell", range(2015, 2022), konsum=False)
