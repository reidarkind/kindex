"""Pilot: speilingen av DKMs reduserte form på sluttsedler (spørsmål 4 i sluttsedler_datagrunnlag.md).

PILOT, IKKE RESULTAT. Andelene er endogene, kjøperen er juridisk enhet (ikke konsern), og minsteprisene
avkorter prisfordelingen nedenfra.

Marked: artsgruppe × Nord-Norge (landingsfylke) × år, 2015–2021, konsum, pris > 0, kjent fartøy og kjøper.
Venstreside: log pris per kg produktvekt til fisker, per varelinje, vektet med produktvekt.
Høyreside (andelene regnes på rundvekt i markedet og året, ikke på verdi, for å unngå at prisen står på
begge sider):
  x_vb  kjøperens andel av fartøyets salg         (kjøpermakt-speilet; hypotese: negativ)
  s_vb  fartøyets andel av kjøperens innkjøp      (selgermakt per par; hypotese: positiv)
  m_v   fartøyets markedsandel, m_b kjøperens markedsandel
Faste effekter i trinn: vare (art × tilstand × konservering × kvalitet × størrelse) × måned × år × landingsfylke;
deretter salgsdato i stedet for måned; redskap × lengdegruppe × år; fartøy × år; kjøper × år.
Standardfeil klynget på fartøy og på kjøper (hver for seg) og toveis.

Kjør: uv run --with pandas --with numpy --with statsmodels --with pyarrow python -I skript/forskning/sluttsedler_pilot.py
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd
import statsmodels.api as sm

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sluttsedler_felles import artsgruppe, demean, koder, lenker, pris, region  # noqa: E402

AAR = range(2015, 2022)
REG = "Nord-Norge"


def andeler(gruppe: str) -> pd.DataFrame:
    """Andeler per fartøy × kjøper × år fra årsflyten (rundvekt) i markedet."""
    deler = []
    for a in AAR:
        d = lenker(a)
        d = d[(artsgruppe(d["Art - FDIR"]) == gruppe) & (region(d["Landingsfylke"]) == REG)
              & (d["Fartøy ID"] != "") & (d["Mottaker ID"] != "") & (d["vekt"] > 0)]
        P = d.groupby(["Fartøy ID", "Mottaker ID"]).vekt.sum().reset_index()
        tot = P.vekt.sum()
        fv = P.groupby("Fartøy ID").vekt.transform("sum")
        bv = P.groupby("Mottaker ID").vekt.transform("sum")
        P["x_vb"] = P.vekt / fv
        P["s_vb"] = P.vekt / bv
        P["m_v"] = fv / tot
        P["m_b"] = bv / tot
        P["hhi_v"] = P.assign(q=P.x_vb ** 2).groupby("Fartøy ID").q.transform("sum")  # kjøpermøtt per fartøy
        P["år"] = a
        deler.append(P)
    return pd.concat(deler)


def data(gruppe: str) -> pd.DataFrame:
    d = pd.concat([pris(a) for a in AAR])
    d = d[(artsgruppe(d["Art - FDIR"]) == gruppe) & (region(d["Landingsfylke"]) == REG)
          & (d["Anvendelse hovedgruppe"] == "Konsum") & (d["Produktvekt"] > 0) & (d["Enhetspris for fisker"] > 0)
          & (d["Fartøy ID"] != "") & (d["Mottaker ID"] != "")]
    d = d.merge(andeler(gruppe), on=["Fartøy ID", "Mottaker ID", "år"], how="inner")
    d["y"] = np.log(d["Enhetspris for fisker"])
    d = d.reset_index(drop=True)
    return d


def kjor(d: pd.DataFrame, X: list[str], fe: list[np.ndarray], navn: str) -> None:
    w = d["Produktvekt"].to_numpy()
    Z = demean(d[["y"] + X].to_numpy(), fe, w)
    y, Xm = Z[:, 0], Z[:, 1:]
    mod = sm.WLS(y, Xm, weights=w)
    ut = []
    for kl, g in (("fartøy", koder(d["Fartøy ID"])), ("kjøper", koder(d["Mottaker ID"])),
                  ("toveis", np.column_stack([koder(d["Fartøy ID"]), koder(d["Mottaker ID"])]))):
        r = mod.fit(cov_type="cluster", cov_kwds={"groups": g})
        ut.append(r)
    print(f"\n{navn}  (N = {len(d)}, fartøy = {d['Fartøy ID'].nunique()}, kjøpere = {d['Mottaker ID'].nunique()})")
    for i, x in enumerate(X):
        sd = np.sqrt(np.average((d[x] - np.average(d[x], weights=w)) ** 2, weights=w))
        b = ut[0].params[i]
        print(f"  {x:6s} b = {b:+.4f}  se(fartøy) {ut[0].bse[i]:.4f}  se(kjøper) {ut[1].bse[i]:.4f}  "
              f"se(toveis) {ut[2].bse[i]:.4f}   b·SD = {b * sd:+.4f} (SD {sd:.3f})")


def pilot(gruppe: str) -> None:
    d = data(gruppe)
    print(f"\n================ {gruppe}, {REG}, {AAR.start}–{AAR.stop - 1} ================")
    vare = [d["Art - FDIR"], d["Produkttilstand"], d["Konserveringsmåte"], d["Kvalitet"],
            d["Størrelsesgruppering (kode)"]]
    c_mnd = koder(*vare, d["Landingsmåned (kode)"], d["år"], d["Landingsfylke"])
    c_dag = koder(*vare, d["Dokument salgsdato"], d["Landingsfylke"])
    gl = koder(d["Redskap - hovedgruppe"], d["Lengdegruppe (kode)"], d["år"])
    fv = koder(d["Fartøy ID"], d["år"])
    kb = koder(d["Mottaker ID"], d["år"])
    alle = ["x_vb", "s_vb", "m_v", "m_b"]
    kjor(d, alle, [c_mnd], "(1) vare×måned×år×fylke")
    kjor(d, alle, [c_dag, gl], "(2) vare×dato×fylke + redskap×lengde×år")
    kjor(d, ["x_vb", "s_vb", "m_b"], [c_dag, fv], "(3) vare×dato×fylke + fartøy×år")
    kjor(d, ["x_vb", "s_vb"], [c_dag, fv, kb], "(4) vare×dato×fylke + fartøy×år + kjøper×år")

    # kjøpermøtt konsentrasjon per fartøy og pris: snittresidual per fartøy × år etter vare×dato×fylke
    w = d["Produktvekt"].to_numpy()
    r = demean(d["y"].to_numpy(), [c_dag, gl], w)[:, 0]
    v = (d.assign(r=r * w, w=w).groupby(["Fartøy ID", "år"])
         .agg(r=("r", "sum"), w=("w", "sum"), hhi=("hhi_v", "first"), m=("m_v", "first"),
              lg=("Lengdegruppe (kode)", "first")).reset_index())
    v["r"] = v.r / v.w
    c = np.corrcoef(v.hhi, v.r)[0, 1]
    vw = np.cov(v.hhi, v.r, aweights=v.w)
    cw = vw[0, 1] / np.sqrt(vw[0, 0] * vw[1, 1])
    Xv = sm.add_constant(pd.concat([v[["hhi", "m"]], pd.get_dummies(v.lg, prefix="lg", drop_first=True, dtype=float)],
                                   axis=1))
    rr = sm.WLS(v.r, Xv, weights=v.w).fit(cov_type="cluster", cov_kwds={"groups": koder(v["Fartøy ID"])})
    print(f"\nKjøpermøtt HHI per fartøy × år (n = {len(v)}): korrelasjon med prisresidual {c:+.3f} "
          f"(vektet {cw:+.3f}); WLS-koeffisient {rr.params['hhi']:+.4f} (se {rr.bse['hhi']:.4f}), "
          f"med markedsandel og lengdegruppe som kontroll.")
    q = pd.qcut(v.hhi.rank(method="first"), 5, labels=False)
    print("Snittresidual etter kvintil av kjøpermøtt HHI (vektet):",
          [round(float(np.average(v.r[q == k], weights=v.w[q == k])), 4) for k in range(5)],
          " HHI-snitt:", [round(float(v.hhi[q == k].mean()), 2) for k in range(5)])


if __name__ == "__main__":
    for g in sys.argv[1:] or ["torsk", "hyse"]:
        pilot(g)
