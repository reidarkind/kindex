"""Variabler for placebotesten H6 (forhåndsregistreringen, del 6.4): eierskifte uten endring i konsentrasjon.

Lerøy overtok Aker-enhetene (Norway Seafoods, Havfisk) 31.8.2016. Fartøy × marked som solgte til Aker, men ikke
til Lerøy, i 2014–2015 får nytt eierskap uten endring i kjøpermøtt HHI.

Leser panelet fra sluttsedler_panel.py og skriver data/raw/sluttsedler/h6_placebo.parquet (gitignorert) med:
  fartoy, gr, reg, redskap, år, q (rundvekt), y1/y2/y3 (vektede snitt) og vektene y*_w
  a_N, a_L         andel av rundvekten 2014–2015 til Aker- og Lerøy-enhetene
  behandlet        a_N > 0 og a_L = 0
  kontroll         a_N = 0 og a_L = 0
  i_h6             behandlet eller kontroll, år ≠ 2016, cellen har minst ett år før og ett etter
  D                a_N / SD(a_N) blant behandlede og kontroller (eksponering per standardavvik)
  D_bin            1[a_N > 0]
  etter            1[år ≥ 2017]
  D_aar_ÅÅÅÅ       D × 1[år = ÅÅÅÅ] for alle år unntatt 2015 (referanse) og 2016 (tatt ut)
  Dbin_aar_ÅÅÅÅ    samme med D_bin

Kjører INGEN regresjon. Skriver bare antall celler.

Kjør: uv run --with pandas --with numpy --with pyarrow python -I skript/forskning/sluttsedler_placebo_h6.py
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sluttsedler_felles import INN  # noqa: E402

PANEL = INN / "panel_gruppe_2008_2021.parquet"
UT = INN / "h6_placebo.parquet"
HVITFISK = ["torsk", "hyse", "sei"]
CELLE = ["fartoy", "gr", "reg", "redskap"]
FOR_AAR, REF, OVERGANG = (2014, 2015), 2015, 2016
UTFALL = ["y1", "y2", "y3"]


def main() -> None:
    kol = CELLE + ["gruppe", "år", "q", "i_utvalg"] + [f"{y}_{s}" for y in UTFALL for s in ("sum", "w")]
    P = pd.read_parquet(PANEL, columns=kol)
    P = P[P["gr"].isin(HVITFISK) & P["i_utvalg"]].copy()
    for k in ["gruppe", "gr", "reg", "redskap"]:
        P[k] = P[k].astype(str)

    # andeler 2014–2015 per fartøy × marked
    f = P[P["år"].isin(FOR_AAR)]
    tot = f.groupby(CELLE).q.sum()
    a_N = f[f["gruppe"] == "aker"].groupby(CELLE).q.sum().reindex(tot.index, fill_value=0) / tot
    a_L = f[f["gruppe"] == "leroy"].groupby(CELLE).q.sum().reindex(tot.index, fill_value=0) / tot
    andel = pd.DataFrame({"a_N": a_N, "a_L": a_L}).reset_index()

    # fartøy × marked × år
    agg = P.groupby(CELLE + ["år"]).agg(q=("q", "sum"), **{f"{y}_{s}": (f"{y}_{s}", "sum")
                                                         for y in UTFALL for s in ("sum", "w")}).reset_index()
    for y in UTFALL:
        agg[y] = (agg[f"{y}_sum"] / agg[f"{y}_w"]).where(agg[f"{y}_w"] > 0)
    d = agg.merge(andel, on=CELLE, how="inner")  # celler uten salg i 2014–2015 tas ut
    d["behandlet"] = (d["a_N"] > 0) & (d["a_L"] == 0)
    d["kontroll"] = (d["a_N"] == 0) & (d["a_L"] == 0)
    d["etter"] = (d["år"] >= 2017).astype(int)
    ok = (d["behandlet"] | d["kontroll"]) & (d["år"] != OVERGANG)
    harfor = d[ok & (d["år"] <= 2015)].groupby(CELLE).size()
    haretter = d[ok & (d["år"] >= 2017)].groupby(CELLE).size()
    begge = harfor.index.intersection(haretter.index)
    d["i_h6"] = ok & d.set_index(CELLE).index.isin(begge)
    celler = d[d["i_h6"]].drop_duplicates(CELLE)
    sd = celler["a_N"].std()
    d["D"] = d["a_N"] / sd
    d["D_bin"] = (d["a_N"] > 0).astype(int)
    for k in sorted(set(d["år"]) - {REF, OVERGANG}):
        d[f"D_aar_{k}"] = d["D"] * (d["år"] == k)
        d[f"Dbin_aar_{k}"] = d["D_bin"] * (d["år"] == k)
    d.to_parquet(UT, index=False)

    b = celler[celler["behandlet"]]
    k = celler[celler["kontroll"]]
    print(f"SD(a_N) blant behandlede og kontroller: {sd:.4f}")
    print(f"Behandlede fartøy × marked: {len(b)} ({b['fartoy'].nunique()} fartøy, "
          f"{b[['gr', 'reg', 'redskap']].drop_duplicates().shape[0]} markeder); snitt a_N {b['a_N'].mean():.3f}, "
          f"median {b['a_N'].median():.3f}")
    print(f"Kontroll fartøy × marked: {len(k)} ({k['fartoy'].nunique()} fartøy)")
    print(f"Fartøy × marked × år i H6: {int(d['i_h6'].sum())}")
    m_b = set(map(tuple, b[["gr", "reg", "redskap"]].drop_duplicates().to_numpy()))
    k_i = k[[tuple(x) in m_b for x in k[["gr", "reg", "redskap"]].to_numpy()]]
    print(f"Kontroller i markeder med minst én behandlet: {len(k_i)}")
    print("Behandlede per art:", b.groupby("gr").size().to_dict())
    print(f"Tatt ut fordi a_L > 0 (med i H4): {int(andel['a_L'].gt(0).sum())}")


if __name__ == "__main__":
    main()
