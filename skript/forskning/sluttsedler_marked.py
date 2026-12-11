"""Kandidatmarkeder fra sluttsedlene (spørsmål 3 i sluttsedler_datagrunnlag.md).

Marked = artsgruppe × landingsregion × år. Selger = Fartøy ID, kjøper = Mottaker ID (juridisk enhet, ikke
konsern). Bare sluttsedler med både fartøy-ID og kjøper-ID. Vekt i målene er beløp for fisker (verdi).

Skriver tabeller til stdout og data/raw/sluttsedler/marked_ÅÅÅÅ.csv. Ingen enkeltfartøy listes.

Kjør: uv run --with pandas --with numpy --with pyarrow python -I skript/forskning/sluttsedler_marked.py [år]
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sluttsedler_felles import INN, artsgruppe, hhi, lenker, realisert, region  # noqa: E402

pd.set_option("display.width", 250)
MIN_FARTOY, MIN_KJOPER = 20, 5


def forbered(aar: int) -> pd.DataFrame:
    d = lenker(aar)
    d = d[d["verdi"] > 0].copy()
    d["gr"] = artsgruppe(d["Art - FDIR"])
    d["reg"] = region(d["Landingsfylke"])
    return d


def markeder(d: pd.DataFrame, nokkel: list[str]) -> pd.DataFrame:
    rader = []
    for k, m in d.groupby(nokkel):
        tot = m["verdi"].sum()
        ok = m[(m["Fartøy ID"] != "") & (m["Mottaker ID"] != "")]
        if ok["Fartøy ID"].nunique() < 2 or ok["Mottaker ID"].nunique() < 2:
            continue
        r = realisert(ok, "Fartøy ID", "Mottaker ID", "verdi")
        P = ok.groupby(["Fartøy ID", "Mottaker ID"]).verdi.sum().reset_index()
        fs = P.groupby("Fartøy ID").verdi.transform("sum")
        P["x"] = P.verdi / fs                                    # kjøperens andel av fartøyets salg
        kjop_per_f = P.groupby("Fartøy ID").size()
        f_per_kjop = P.groupby("Mottaker ID").size()
        hhi_f = P.assign(x2=P.x ** 2).groupby("Fartøy ID").x2.sum()  # kjøpermøtt konsentrasjon per fartøy
        vf = P.groupby("Fartøy ID").verdi.sum()
        rader.append({
            **dict(zip(nokkel, k if isinstance(k, tuple) else (k,))),
            "verdi_mill": tot / 1e6, "dekning": ok["verdi"].sum() / tot,
            "fartøy": P["Fartøy ID"].nunique(), "kjøpere": P["Mottaker ID"].nunique(), "par": len(P),
            "HHI_fartøy": hhi(vf), "HHI_kjøper": hhi(P.groupby("Mottaker ID").verdi.sum()),
            **r,
            "med_kjøpere_per_fartøy": float(kjop_per_f.median()),
            "med_fartøy_per_kjøper": float(f_per_kjop.median()),
            "andel_fartøy_én_kjøper": float((kjop_per_f == 1).mean()),
            "kjøpermøtt_HHI_vektet": float(np.average(hhi_f, weights=vf.loc[hhi_f.index])),
        })
    return pd.DataFrame(rader)


def spredning(d: pd.DataFrame) -> None:
    """Hvor spredt er kjøpernes innkjøp over markeder (artsgruppe × region)?"""
    ok = d[(d["Mottaker ID"] != "") & (d["Fartøy ID"] != "")]
    km = ok.groupby(["Mottaker ID", "gr", "reg"]).verdi.sum().reset_index()
    tot = km.groupby("Mottaker ID").verdi.transform("sum")
    km["a"] = km.verdi / tot
    per = km.groupby("Mottaker ID").agg(markeder=("a", "size"), topp=("a", "max"), verdi=("verdi", "sum"))
    print(f"Kjøpere: {len(per)}. Median antall markeder per kjøper: {per.markeder.median():.0f} "
          f"(verdivektet snitt {np.average(per.markeder, weights=per.verdi):.1f}). "
          f"Medianandel i største marked: {per.topp.median():.2f} "
          f"(verdivektet {np.average(per.topp, weights=per.verdi):.2f}).")
    fm = ok.groupby(["Fartøy ID", "gr", "reg"]).verdi.sum().reset_index()
    perf = fm.groupby("Fartøy ID").size()
    fk = ok.groupby(["Fartøy ID", "Mottaker ID"]).size().groupby("Fartøy ID").size()
    kf = ok.groupby(["Mottaker ID", "Fartøy ID"]).size().groupby("Mottaker ID").size()
    print(f"Fartøy: {len(perf)}. Median markeder per fartøy: {perf.median():.0f}. Over alle arter: median "
          f"{fk.median():.0f} kjøpere per fartøy, median {kf.median():.0f} fartøy per kjøper.")


def main(aar: int) -> None:
    d = forbered(aar)
    t = markeder(d, ["gr", "reg"])
    t = t.sort_values("verdi_mill", ascending=False)
    t.to_csv(INN / f"marked_{aar}.csv", index=False)
    nok = t[(t["fartøy"] >= MIN_FARTOY) & (t["kjøpere"] >= MIN_KJOPER)]
    print(f"=== {aar}: {len(t)} markeder (artsgruppe × region) med minst 2 fartøy og 2 kjøpere; "
          f"{len(nok)} med minst {MIN_FARTOY} fartøy og {MIN_KJOPER} kjøpere, "
          f"som dekker {nok.verdi_mill.sum() / (d.verdi.sum() / 1e6):.3f} av verdien ===")
    kol = ["gr", "reg", "verdi_mill", "dekning", "fartøy", "kjøpere", "HHI_fartøy", "HHI_kjøper", "I", "h", "g",
           "med_kjøpere_per_fartøy", "med_fartøy_per_kjøper", "andel_fartøy_én_kjøper", "kjøpermøtt_HHI_vektet"]
    print(t[kol].head(20).round(3).to_string(index=False))
    print("\n--- Torsk, hyse og sei i Nord-Norge delt på redskap ---")
    nn = d[(d["reg"] == "Nord-Norge") & d["gr"].isin(["torsk", "hyse", "sei"])]
    t2 = markeder(nn, ["gr", "Redskap - hovedgruppe"]).sort_values("verdi_mill", ascending=False)
    print(t2[["gr", "Redskap - hovedgruppe"] + kol[2:]].round(3).to_string(index=False))
    print("\n--- Spredning over markeder ---")
    spredning(d)


if __name__ == "__main__":
    for a in [int(x) for x in sys.argv[1:]] or [2019]:
        main(a)
