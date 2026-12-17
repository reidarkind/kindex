"""Fase 2: de forhåndsregistrerte testene i docs/forskning/sluttsedler_forhandsregistrering.md.

Kjører H1–H6, sekundærtestene og robusthetstestene slik de er registrert (med endringsloggen). Avvik er merket
i resultatfilen. Skriver tabeller til data/raw/sluttsedler/fase2_*.csv og et sammendrag til stdout.

Kjør: uv run --with pandas --with numpy --with statsmodels --with pyarrow --with scipy python -I \
      skript/forskning/sluttsedler_fase2.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fe_reg import fe_ols  # noqa: E402
from sluttsedler_felles import H, INN  # noqa: E402

HVIT = ["torsk", "hyse", "sei"]
PEL = ["sild", "makrell"]
MARKED = ["gr", "reg", "redskap"]
UTF = ["y1", "y1_kval", "y1_mnd", "y1_nasj", "y2", "y2_proxy", "y2_mp", "y2_mp_entydig", "y2_p10", "y3"]
SESOI = -0.005           # 0,5 % per SD
SESOI_H4 = -0.01         # 1 % for ΔHHI = 0,1
UT = INN / "fase2"


# ---------------------------------------------------------------- utvalg og variabler

def last(nivaa: str = "gruppe") -> pd.DataFrame:
    P = pd.read_parquet(INN / f"panel_{nivaa}_2008_2021.parquet")
    for k in ["gruppe", "gr", "reg", "redskap", "nasjon", "gruppe_bred", "gruppe_austevoll"]:
        if k in P:
            P[k] = P[k].astype(str)
    for k in P.select_dtypes("float32").columns:
        P[k] = P[k].astype("float64")
    if "kjoper_lager" not in P:
        P["kjoper_lager"] = P["gruppe"].isin({"879418712"})
    return P


def regrupper(P: pd.DataFrame, ny: pd.Series) -> pd.DataFrame:
    """Slår sammen par når kjøpergruppen blir grovere. Summer og vekter legges sammen."""
    P = P.assign(gruppe=ny.astype(str).to_numpy())
    summer = ["q", "v"] + [f"{u}_{s}" for u in UTF for s in ("sum", "w")]
    first = ["nasjon", "lengde", "fisker"]
    agg = {**{k: "sum" for k in summer}, **{k: "first" for k in first},
           "kjoper_lager": "any", "integrert": "any"}
    return P.groupby(["fartoy", "gruppe"] + MARKED + ["år"], observed=True, sort=False).agg(agg).reset_index()


def bygg(P: pd.DataFrame, med_lager: bool = False, med_integrert: bool = False, andel: str = "q",
         min_f: int = 20, min_g: int = 5) -> pd.DataFrame:
    """Regel 5 (lager), 6 (marked), 7 (integrerte) og andelene i del 3.4, regnet på nytt."""
    M = MARKED + ["år"]
    d = P if med_lager else P[~P["kjoper_lager"]]
    d = d[d["q"] > 0].copy()
    nf = d.groupby(M, observed=True).fartoy.transform("nunique")
    ng = d.groupby(M, observed=True).gruppe.transform("nunique")
    d = d[(nf >= min_f) & (ng >= min_g)]
    if not med_integrert:
        d = d[~d["integrert"]]
    d = d.copy()
    a = d[andel]
    av = d.assign(_a=a).groupby(["fartoy"] + M, observed=True)._a.transform("sum")
    ab = d.assign(_a=a).groupby(["gruppe"] + M, observed=True)._a.transform("sum")
    am = d.assign(_a=a).groupby(M, observed=True)._a.transform("sum")
    d["x"] = a / av
    d["sigma"] = a / ab
    d["s_v"] = av / am
    d["lnQ"] = np.log(d["q"])
    d["hhi_k"] = d.assign(_x2=d.x ** 2).groupby(["fartoy"] + M, observed=True)._x2.transform("sum")
    d["g_v"] = d.assign(_e=-d.x * np.log(d.x)).groupby(["fartoy"] + M, observed=True)._e.transform("sum")
    QB = d.groupby(["gruppe"] + M, observed=True).q.transform("sum")
    d["z_loo"] = np.log((QB - d["q"]).where(QB - d["q"] > 0))
    for u in UTF:
        d[u] = (d[f"{u}_sum"] / d[f"{u}_w"]).where(d[f"{u}_w"] > 0)
    d["vm"] = d["fartoy"] + "|" + d["gr"] + "|" + d["reg"] + "|" + d["redskap"]
    d["m"] = d["gr"] + "|" + d["reg"] + "|" + d["redskap"]
    return d


def fartoyniva(d: pd.DataFrame) -> pd.DataFrame:
    """Fartøy × marked × år for H2: utfall som vektet snitt, HHI^K, g og s_v. Hovedkjøper for klyngingen."""
    keys = ["vm", "fartoy", "m"] + MARKED + ["år"]
    agg = {"q": "sum", "hhi_k": "first", "g_v": "first", "s_v": "first", "nasjon": "first"}
    agg.update({f"{u}_{s}": "sum" for u in UTF for s in ("sum", "w")})
    f = d.groupby(keys, observed=True, sort=False).agg(agg).reset_index()
    hk = d.sort_values("x", ascending=False).drop_duplicates(keys)[keys + ["gruppe"]]
    f = f.merge(hk.rename(columns={"gruppe": "hovedkjoper"}), on=keys)
    for u in UTF:
        f[u] = (f[f"{u}_sum"] / f[f"{u}_w"]).where(f[f"{u}_w"] > 0)
    return f


def wsd(x: pd.Series, w: pd.Series) -> float:
    ok = x.notna() & w.notna()
    m = np.average(x[ok], weights=w[ok])
    return float(np.sqrt(np.average((x[ok] - m) ** 2, weights=w[ok])))


# ---------------------------------------------------------------- H1, H2

def h1(d: pd.DataFrame, y: str = "y1", klynge=None, arter=HVIT, xvar: str = "x") -> dict:
    s = d[d["gr"].isin(arter)].copy()
    s["vmt"] = s["vm"] + "|" + s["år"].astype(str)
    s["bmt"] = s["gruppe"] + "|" + s["m"] + "|" + s["år"].astype(str)
    s["gr_reg"] = s["gruppe"] + "|" + s["reg"]
    kl = klynge or ["fartoy", "gruppe"]
    r = fe_ols(s, y, [xvar, "sigma", "lnQ"], ["vmt", "bmt"], "q", kl)
    sd = wsd(s.loc[s[y].notna(), xvar], s.loc[s[y].notna(), "q"])
    out = r.rad(xvar)
    out.update({"sd_x": sd, "per_sd": out["b"] * sd, "lo_sd": (out["b"] - 1.96 * out["se"]) * sd,
                "hi_sd": (out["b"] + 1.96 * out["se"]) * sd})
    return out


def h1_iv(d: pd.DataFrame) -> dict:
    s = d[d["gr"].isin(HVIT)].copy()
    s["vmt"] = s["vm"] + "|" + s["år"].astype(str)
    s["bmt"] = s["gruppe"] + "|" + s["m"] + "|" + s["år"].astype(str)
    r = fe_ols(s, "y1", ["x", "sigma", "lnQ"], ["vmt", "bmt"], "q", ["fartoy", "gruppe"], instrument={"x": "z_loo"})
    sd = wsd(s.loc[s["y1"].notna(), "x"], s.loc[s["y1"].notna(), "q"])
    out = r.rad("x")
    out.update({"sd_x": sd, "per_sd": out["b"] * sd, "forste_trinn_F": r.ekstra.get("forste_trinn_F")})
    return out


def h2(d: pd.DataFrame, y: str = "y1", klynge=None, arter=HVIT, xvar: str = "hhi_k") -> dict:
    f = fartoyniva(d[d["gr"].isin(arter)])
    f["mt"] = f["m"] + "|" + f["år"].astype(str)
    f = f.merge(d[["gr", "reg"]].drop_duplicates(), how="left") if False else f
    f["hk_reg"] = f["hovedkjoper"] + "|" + f["reg"]
    kl = klynge or ["fartoy", "hovedkjoper"]
    r = fe_ols(f, y, [xvar, "s_v"], ["vm", "mt"], "q", kl)
    sd = wsd(f.loc[f[y].notna(), xvar], f.loc[f[y].notna(), "q"])
    out = r.rad(xvar)
    out.update({"sd_x": sd, "per_sd": out["b"] * sd, "lo_sd": (out["b"] - 1.96 * out["se"]) * sd,
                "hi_sd": (out["b"] + 1.96 * out["se"]) * sd})
    return out


# ---------------------------------------------------------------- H5 (marked)

def markedsmal(d: pd.DataFrame) -> pd.DataFrame:
    rad = []
    for k, m in d.groupby(MARKED + ["år"], observed=True):
        Hf = H(m.groupby("fartoy").q.sum())
        Hk = H(m.groupby("gruppe").q.sum())
        Hp = H(m.q.to_numpy())
        w = m["y1_nasj_w"]
        y = (m["y1_nasj_sum"].sum() / w.sum()) if w.sum() > 0 else np.nan
        rad.append({**dict(zip(MARKED + ["år"], k)), "q": m.q.sum(), "H_F": Hf, "H_K": Hk, "I": Hf + Hk - Hp,
                    "g": Hp - Hf, "h": Hp - Hk, "y1_nasj": y})
    return pd.DataFrame(rad)


def h5(d: pd.DataFrame) -> dict:
    mk = markedsmal(d)
    mk["gr_red"] = mk["gr"] + "|" + mk["redskap"]
    mk["m"] = mk["gr"] + "|" + mk["reg"] + "|" + mk["redskap"]
    r = fe_ols(mk, "y1_nasj", ["I", "H_K"], ["gr_red", "reg", "år"], "q", ["m"])
    out = {f"{k}_{v}": r.rad(k)[v] for k in ["I", "H_K"] for v in ["b", "se", "p"]}
    out.update({"n": r.n, "G_marked": r.klynger["m"], "sd_I": wsd(mk["I"], mk["q"])})
    return out


# ---------------------------------------------------------------- hendelser (H4, 6.2, H6)

def eksponering(d: pd.DataFrame, aar: tuple[int, ...], grupper_a: set, grupper_b: set) -> pd.DataFrame:
    f = d[d["år"].isin(aar)]
    tot = f.groupby("vm").q.sum()
    a = f[f.gruppe.isin(grupper_a)].groupby("vm").q.sum().reindex(tot.index, fill_value=0) / tot
    b = f[f.gruppe.isin(grupper_b)].groupby("vm").q.sum().reindex(tot.index, fill_value=0) / tot
    return pd.DataFrame({"a_A": a, "a_B": b})


def hendelse(d: pd.DataFrame, arter: list[str], aar_andel: tuple[int, ...], ref: int, ut: int,
             grupper_a: set, grupper_b: set, y: str = "y1", modus: str = "dhhi", klynge=None) -> dict:
    """Hendelsesstudie som i del 6.1 (modus dhhi) eller 6.4 (modus placebo)."""
    s = d[d["gr"].isin(arter)]
    f = fartoyniva(s)
    e = eksponering(s, aar_andel, grupper_a, grupper_b)
    f = f.merge(e, left_on="vm", right_index=True, how="inner")
    f = f[f["år"] != ut]
    if modus in ("dhhi", "dhhi_bin"):
        f["D"] = 2 * f["a_A"] * f["a_B"]
        n_eksp = int(((f.drop_duplicates("vm").D) >= 0.05).sum())
        if modus == "dhhi_bin":   # binær behandling; én kohort, så Sun–Abraham er lik vanlig TWFE
            n_eksp = int((f.drop_duplicates("vm").D > 0).sum())
            f["D"] = (f["D"] > 0).astype(float)
    else:
        f = f[((f.a_A > 0) & (f.a_B == 0)) | ((f.a_A == 0) & (f.a_B == 0))]
        harfor = set(f.loc[f["år"] < ut, "vm"]) & set(f.loc[f["år"] > ut, "vm"])
        f = f[f.vm.isin(harfor)]
        sd = f.drop_duplicates("vm").a_A.std()
        f["D"] = f["a_A"] / sd if modus == "placebo" else (f["a_A"] > 0).astype(float)
        n_eksp = int((f.drop_duplicates("vm").a_A > 0).sum())
    aarene = sorted(set(f["år"]) - {ref})
    X = []
    for k in aarene:
        f[f"D_{k}"] = f["D"] * (f["år"] == k)
        X.append(f"D_{k}")
    f["mt"] = f["m"] + "|" + f["år"].astype(str)
    kl = klynge or (["fartoy", "hovedkjoper"] if modus.startswith("dhhi") else ["fartoy"])
    r = fe_ols(f, y, X, ["vm", "mt"], "q", kl)
    etter = [f"D_{k}" for k in aarene if k > ut]
    for_ = [f"D_{k}" for k in aarene if k < ref]
    th = r.lin({k: 1 / len(etter) for k in etter})
    th90 = r.lin({k: 1 / len(etter) for k in etter}, niva=0.90)
    F, pF = r.wald(for_)
    return {"theta": th["est"], "se": th["se"], "p": th["p"], "lo95": th["lo"], "hi95": th["hi"],
            "lo90": th90["lo"], "hi90": th90["hi"], "F_for": F, "p_for": pF, "n": r.n,
            "celler": int(f.vm.nunique()), "eksponert": n_eksp, **{f"G_{k}": v for k, v in r.klynger.items()},
            "beta": {k: float(r.b[r.navn.index(k)]) for k in X}}


def utgang(d: pd.DataFrame, y: str = "y1") -> dict:
    """Del 6.3: stablede hendelser for kjøpergrupper som går ut. Vindu −3..+2, referanse −1 (avvik: ikke registrert)."""
    s = d[d["gr"].isin(HVIT)]
    kjop = s.groupby(["gruppe", "år"]).q.sum().unstack(fill_value=0)
    andel_m = s.groupby(["gruppe", "m", "år"]).q.sum() / s.groupby(["m", "år"]).q.sum()
    f = fartoyniva(s)
    stabler = []
    hid = 0
    for (g, m, t1), a in andel_m.items():
        t = t1 + 1
        if a < 0.01 or t + 1 > 2021 or g not in kjop.index:
            continue
        if kjop.loc[g].get(t, 0) > 0 or kjop.loc[g].get(t + 1, 0) > 0:
            continue
        xv = s[(s.gruppe == g) & (s.m == m) & (s["år"] == t1)].groupby("vm").x.sum()
        beh = set(xv[xv >= 0.2].index)
        if not beh:
            continue
        kunder = set(xv.index)
        fm = f[(f.m == m) & f["år"].between(t - 3, t + 2)]
        fm = fm[fm.vm.isin(beh) | ~fm.vm.isin(kunder)].copy()
        fm["rel"] = fm["år"] - t
        fm["T"] = fm.vm.isin(beh).astype(float)
        fm["hid"] = hid
        hid += 1
        stabler.append(fm)
    if not stabler:
        return {"hendelser": 0}
    st = pd.concat(stabler, ignore_index=True)
    X = []
    for k in [-3, -2, 0, 1, 2]:
        st[f"T_{k}"] = st["T"] * (st["rel"] == k)
        X.append(f"T_{k}")
    st["vme"] = st["vm"] + "|" + st["hid"].astype(str)
    st["mte"] = st["m"] + "|" + st["år"].astype(str) + "|" + st["hid"].astype(str)
    r = fe_ols(st, y, X, ["vme", "mte"], "q", ["fartoy", "hovedkjoper"])
    th = r.lin({"T_0": 1 / 3, "T_1": 1 / 3, "T_2": 1 / 3})
    F, pF = r.wald(["T_-3", "T_-2"])
    return {"hendelser": hid, "theta": th["est"], "se": th["se"], "p": th["p"], "F_for": F, "p_for": pF,
            "n": r.n, "behandlede": int(st.loc[st["T"] == 1, "vme"].nunique())}


# ---------------------------------------------------------------- kjøring

def holm(p: list[float]) -> list[float]:
    o = np.argsort(p)
    m = len(p)
    adj = np.empty(m)
    løp = 0.0
    for r, i in enumerate(o):
        løp = max(løp, (m - r) * p[i])
        adj[i] = min(løp, 1.0)
    return adj.tolist()


def tillegg() -> None:
    """Rettinger etter første kjøring: H4 binær (del 6.1) og H4 i robusthet 4a med riktig gruppenavn."""
    P = last()
    d = bygg(P)
    t = {"H4_bin": hendelse(d, HVIT, (2014, 2015), 2015, 2016, {"leroy"}, {"aker"}, modus="dhhi_bin")}
    d4 = bygg(regrupper(P, P["gruppe_austevoll"]))
    t["4a_H4"] = hendelse(d4, HVIT, (2014, 2015), 2015, 2016, {"austevoll"}, {"aker"})
    for k, v in t.items():
        print(k, {a: b for a, b in v.items() if a != "beta"}, flush=True)
    res = json.loads((UT / "resultater.json").read_text(encoding="utf-8"))
    res["tillegg"] = t
    rob = pd.read_csv(UT / "robusthet.csv", index_col=0)
    i = "4a Pelagia i Austevoll"
    rob.loc[i, ["H4_theta", "H4_se", "H4_p"]] = [t["4a_H4"]["theta"], t["4a_H4"]["se"], t["4a_H4"]["p"]]
    res["robusthet"][i].update({"H4_theta": t["4a_H4"]["theta"], "H4_se": t["4a_H4"]["se"], "H4_p": t["4a_H4"]["p"]})
    rob.to_csv(UT / "robusthet.csv")
    (UT / "resultater.json").write_text(json.dumps(res, indent=1, default=float), encoding="utf-8")


def main() -> None:
    UT.mkdir(parents=True, exist_ok=True)
    P = last()
    d = bygg(P)
    res: dict = {"utvalg": {"par_hvit": int(d.gr.isin(HVIT).sum()), "par_alle": len(d),
                            "fartoy_hvit": int(d.loc[d.gr.isin(HVIT), "fartoy"].nunique())}}
    print("Utvalg:", res["utvalg"], flush=True)

    # --- primærfamilien og sekundærhypotesene
    hov = {}
    hov["H1_y1"] = h1(d, "y1")
    hov["H2_y1"] = h2(d, "y1")
    for y, navn in [("y2", "H3a"), ("y3", "H3b")]:
        hov[f"{navn}_par"] = h1(d, y)
        hov[f"{navn}_fartoy"] = h2(d, y)
    hov["H1_pelagisk"] = h1(d, "y1", arter=PEL)
    hov["H2_pelagisk"] = h2(d, "y1", arter=PEL)
    pd.DataFrame(hov).T.to_csv(UT / "hoved.csv")
    print(pd.DataFrame(hov).T[["b", "se", "p", "n", "sd_x", "per_sd", "lo_sd", "hi_sd"]].to_string(), flush=True)
    padj = holm([hov["H1_y1"]["p"], hov["H2_y1"]["p"]])
    res["holm"] = {"H1": padj[0], "H2": padj[1]}

    res["H5"] = h5(d)
    print("H5:", res["H5"], flush=True)

    # --- hendelser
    res["H4"] = hendelse(d, HVIT, (2014, 2015), 2015, 2016, {"leroy"}, {"aker"})
    res["H6"] = {y: hendelse(d, HVIT, (2014, 2015), 2015, 2016, {"aker"}, {"leroy"}, y=y, modus="placebo")
                 for y in ["y1", "y2", "y3"]}
    res["H6_bin"] = {y: hendelse(d, HVIT, (2014, 2015), 2015, 2016, {"aker"}, {"leroy"}, y=y, modus="binar")
                     for y in ["y1", "y2", "y3"]}
    res["H6_toveis"] = {y: hendelse(d, HVIT, (2014, 2015), 2015, 2016, {"aker"}, {"leroy"}, y=y, modus="placebo",
                                    klynge=["fartoy", "m"]) for y in ["y1", "y2", "y3"]}
    res["6.2"] = hendelse(d, PEL, (2012, 2013), 2013, 2014, {"norway_pelagic", "austevoll"}, {"kverva"})
    res["6.3"] = utgang(d)
    for k in ["H4", "6.2", "6.3"]:
        print(k, {a: b for a, b in res[k].items() if a != "beta"}, flush=True)
    for y in ["y1", "y2", "y3"]:
        print("H6", y, {a: b for a, b in res["H6"][y].items() if a != "beta"}, flush=True)

    # --- robusthet (del 7 og endringsloggen), for H1, H2 og H4 på Y1
    rob = {}

    def kjor(navn: str, dd: pd.DataFrame, y: str = "y1", kl1=None, kl2=None, arter=HVIT, x2: str = "hhi_k",
             h4: bool = True) -> None:
        try:
            a = h1(dd, y, klynge=kl1, arter=arter)
        except Exception as ex:  # noqa: BLE001
            a = {"feil": str(ex)}
        try:
            b = h2(dd, y, klynge=kl2, arter=arter, xvar=x2)
        except Exception as ex:  # noqa: BLE001
            b = {"feil": str(ex)}
        c = {}
        if h4 and set(arter) == set(HVIT):
            try:
                c = hendelse(dd, HVIT, (2014, 2015), 2015, 2016, {"leroy"}, {"aker"}, y=y)
            except Exception as ex:  # noqa: BLE001
                c = {"feil": str(ex)}
        rob[navn] = {"H1_b": a.get("b"), "H1_se": a.get("se"), "H1_per_sd": a.get("per_sd"), "H1_p": a.get("p"),
                     "H1_n": a.get("n"), "H2_b": b.get("b"), "H2_se": b.get("se"), "H2_per_sd": b.get("per_sd"),
                     "H2_p": b.get("p"), "H2_n": b.get("n"), "H4_theta": c.get("theta"), "H4_se": c.get("se"),
                     "H4_p": c.get("p")}
        print("rob", navn, {k: (round(v, 5) if isinstance(v, float) else v) for k, v in rob[navn].items()},
              flush=True)

    kjor("1 kvalitet i cellen", d, "y1_kval")
    kjor("2 måned i cellen", d, "y1_mnd")
    try:
        E = last("enhet")
        kjor("3 juridisk enhet", bygg(E), h4=False)
    except FileNotFoundError:
        rob["3 juridisk enhet"] = {"feil": "panel_enhet mangler"}
    kjor("4a Pelagia i Austevoll", bygg(regrupper(P, P["gruppe_austevoll"])), h4=False)  # H4: se tillegg()
    kjor("4b ukontrollerte navnestammer", bygg(regrupper(P, P["gruppe_bred"])))
    kjor("5 integrerte med", bygg(P, med_integrert=True))
    kjor("6 bare norske", d[d["nasjon"] == "Norske fartøy"], h4=True)
    kjor("7a før dynamiske minstepriser (2008–2015)", d[d["år"] <= 2015], h4=False)
    kjor("7b etter dynamiske minstepriser (2017–2021)", d[d["år"] >= 2017], h4=False)
    kjor("8 bare 2008–2020", d[d["år"] <= 2020])
    kjor("9 store markeder", bygg(P, min_f=50, min_g=10))
    kjor("10 g i stedet for HHI (H2)", d, x2="g_v", h4=False)
    kjor("11 klynging gruppe × region", d, kl1=["gr_reg"], kl2=["hk_reg"], h4=False)
    kjor("12 andeler på verdi", bygg(P, andel="v"))
    for art in HVIT:
        kjor(f"13 {art}", d, arter=[art], h4=False)
    try:
        rob["14 leave-one-out IV (H1)"] = h1_iv(d)
    except Exception as ex:  # noqa: BLE001
        rob["14 leave-one-out IV (H1)"] = {"feil": str(ex)}
    print("rob 14", rob["14 leave-one-out IV (H1)"], flush=True)
    # tillegg fra endringsloggen
    kjor("E1 lager med (Vesterålen Shipping)", bygg(P, med_lager=True))
    ny = P["gruppe"].where(~((P["gruppe"] == "929205634") & (P["år"] == 2018)), "kverva")
    kjor("E2 Båtsfjordbruket i Kverva fra 2018", bygg(regrupper(P, ny)))
    ny = P["gruppe"].where(~((P["gruppe"] == "norsk_sjomat") & (P["år"] <= 2011)), "nergard")
    kjor("E3 bred Norsk Sjømat (Vikomar + Nergård 2008–2011)", bygg(regrupper(P, ny)))
    pd.DataFrame(rob).T.to_csv(UT / "robusthet.csv")

    # minstepris: proxy mot faktisk (H3a)
    mp = {}
    for y in ["y2", "y2_proxy", "y2_mp", "y2_mp_entydig", "y2_p10"]:
        mp[y] = {"par": h1(d, y), "fartoy": h2(d, y)}
        print("H3a", y, {k: (v["b"], v["se"], v["p"], v["n"]) for k, v in mp[y].items()}, flush=True)
    res["minstepris"] = mp
    res["hoved"] = hov
    res["robusthet"] = rob
    (UT / "resultater.json").write_text(json.dumps(res, indent=1, default=float), encoding="utf-8")


if __name__ == "__main__":
    if "--tillegg" in sys.argv:
        tillegg()
    else:
        main()
        tillegg()
