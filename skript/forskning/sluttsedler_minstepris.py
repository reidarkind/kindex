"""Kobler sluttseddellinjer til Norges Råfisklags faktiske minstepriser og sjekker hvor ofte prisen ligger ved gulvet.

Minsteprisene står i data/forskning/minstepriser_rafisklaget.csv (laget av rafisklaget_minstepris_uttrekk.py).
Koblingen er dokumentert i docs/forskning/sluttsedler_forhandsregistrering.md (del 12 og endringsloggen, 15.12.2026).

Regler for kobling av en sluttseddellinje:
  - Salgslag «Norges Råfisklag», dokumenttype sluttseddel, anvendelse konsum.
  - Art: torsk = Torsk, Nordøstarktisk torsk, Annen torsk; hyse = Hyse, Nordøstarktisk hyse, Nordsjøhyse; sei = Sei.
  - Kvalitet A, Superior eller Ekstra. Skadd vare kan prisreduseres inntil 40 % og kobles ikke.
  - Konservering fersk/ukonservert eller uspesifisert (fersk fisk er ført som uspesifisert til og med 2011).
    Fryst og tørket fisk kobles ikke.
  - Produkttilstand: Rund, Sløyd med hode, Sløyd uten hode (alle snitt), Sløyd uten hode og ørebein. Levende torsk
    har egne lister og kobles ikke.
  - Størrelse: koden 4AAABBB er kg × 10 (999 = åpen øvre grense), 7AAABBB er gram. Koden kobles til de
    priskategoriene den overlapper, med 5 % toleranse på grensene. Overlapper den én kategori, er koblingen
    entydig. Overlapper den flere (f.eks. «2,5 kg og over» mot «2,5–6 kg» og «minst 6 kg»), brukes laveste pris
    som gulv. Det er en nedre grense for det faktiske gulvet. Andre koder (cm, uspesifisert) kobles ikke.
  - Hyse minst 8 hg (rund 11,2 hg) med krokredskap får prisen for snørefanget hyse. Annen hyse får den generelle.
  - Dato: dokumentets salgsdato innenfor listens gyldighetsperiode.

Pris på linjen = Beløp for fisker / Produktvekt (kr per kg produktvekt, samme enhet som listen).
Ved gulvet: pris ≤ 1,01 × minstepris. Proxyen (P5 i cellen art × tilstand × konservering × størrelse × uke, minst
30 linjer og 3 mottakere) regnes på de samme linjene for sammenligning.

Kjører INGEN regresjon av utfall.

Kjør: uv run --with pandas --with numpy --with pyarrow python -I skript/forskning/sluttsedler_minstepris.py
"""

from __future__ import annotations

import sys
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

ROT = Path(__file__).resolve().parents[2]
MP_FIL = ROT / "data" / "forskning" / "minstepriser_rafisklaget.csv"
FISKERIDIR = ROT / "data" / "raw" / "fiskeridir"
UT = ROT / "data" / "raw" / "sluttsedler"
AAR = range(2008, 2022)
TOL = 0.05
ART = {"Torsk": "torsk", "Nordøstarktisk torsk": "torsk", "Annen torsk": "torsk", "Hyse": "hyse",
       "Nordøstarktisk hyse": "hyse", "Nordsjøhyse": "hyse", "Sei": "sei"}
TILSTAND = {"Rund": "Rund", "Sløyd med hode": "Sløyd med hode"}
KVALITET_OK = {"A", "Superior", "Ekstra"}
# Til og med 2011 er fersk fisk ført som «Uspesifisert» konservering; fryst er alltid ført som «Frossen».
FERSK = {"Fersk/ukonservert", "Uspesifisert"}
KOL = ["Dokumenttype", "Dokument salgsdato", "Salgslag", "Mottaker ID", "Art - FDIR", "Produkttilstand",
       "Konserveringsmåte", "Kvalitet", "Størrelsesgruppering (kode)", "Redskap - gruppe", "Anvendelse hovedgruppe",
       "Rundvekt", "Produktvekt", "Beløp for fisker"]


def tilstand(s: pd.Series) -> pd.Series:
    """Produkttilstand på sluttseddelen → tilstand i listen."""
    ut = s.map(TILSTAND)
    suh = s.str.startswith("Sløyd uten hode", na=False)
    ore = s.str.contains("ørebein", na=False)
    ut[suh & ~ore] = "Sløyd uten hode"
    ut[suh & ore] = "Sløyd uten hode og ørebein"
    return ut


def kode_kg(kode: str) -> tuple[float, float] | None:
    """Størrelseskode → (fra kg, til kg). None om koden ikke er i kg eller gram."""
    if len(kode) != 7 or not kode.isdigit():
        return None
    a, b = int(kode[1:4]), int(kode[4:7])
    if kode[0] == "4":
        return a / 10, np.inf if b == 999 else b / 10
    if kode[0] == "7":
        return a / 1000, np.inf if b == 999 else b / 1000
    return None


def les_minstepriser() -> tuple[pd.DataFrame, np.ndarray]:
    mp = pd.read_csv(MP_FIL, parse_dates=["gyldig_fra", "gyldig_til"])
    mp["lo"] = mp["fra_kg"].fillna(0.0)
    mp["hi"] = mp["til_kg"].fillna(np.inf)
    grenser = np.array(sorted(set(mp["gyldig_fra"]) | set(mp["gyldig_til"] + pd.Timedelta(days=1))),
                       dtype="datetime64[ns]")
    return mp, grenser


def gulv(mp: pd.DataFrame, art: str, tilst: str, kode: str, snore: bool, dag: pd.Timestamp) -> tuple[float, int, str]:
    """Minstepris (kr/kg) for én kombinasjon, antall overlappende kategorier og rundskriv."""
    iv = kode_kg(kode)
    if iv is None:
        return np.nan, 0, ""
    a, b = iv
    r = mp[(mp["art"] == art) & (mp["produkttilstand"] == tilst) & (mp["gyldig_fra"] <= dag) & (mp["gyldig_til"] >= dag)]
    if r.empty:
        return np.nan, 0, ""
    if art == "hyse" and snore:
        r = r[~((r["snorefanget"] == 0) & r["lo"].isin(r.loc[r["snorefanget"] == 1, "lo"]))]
    else:
        r = r[r["snorefanget"] == 0]
    over = r[(a < r["hi"] * (1 - TOL)) & (b > r["lo"] * (1 + TOL))]
    if over.empty:
        return np.nan, 0, ""
    return float(over["kr_per_kg"].min()), len(over), str(over["rundskriv_nr"].iat[0])


def koble(d: pd.DataFrame, mp: pd.DataFrame, grenser: np.ndarray) -> pd.DataFrame:
    """Legger til mp_kr (minstepris kr/kg produktvekt), mp_n (antall kategorier) og mp_rs på linjene.

    d må ha kolonnene art_mp, tilst_mp, «Størrelsesgruppering (kode)», snore og dato.
    """
    seg = np.searchsorted(grenser, d["dato"].to_numpy(dtype="datetime64[ns]"), side="right") - 1
    d = d.assign(_seg=seg)
    nokler = d[["art_mp", "tilst_mp", "Størrelsesgruppering (kode)", "snore", "_seg"]].drop_duplicates()
    nokler = nokler[nokler["_seg"].between(0, len(grenser) - 2) & nokler["art_mp"].notna() & nokler["tilst_mp"].notna()]
    rader = [(art, tl, kode, sn, sg, *gulv(mp, art, tl, kode, bool(sn), pd.Timestamp(grenser[sg])))
             for art, tl, kode, sn, sg in nokler.itertuples(index=False, name=None)]
    tab = pd.DataFrame(rader, columns=["art_mp", "tilst_mp", "Størrelsesgruppering (kode)", "snore", "_seg",
                                       "mp_kr", "mp_n", "mp_rs"])
    ut = d.merge(tab, how="left", on=["art_mp", "tilst_mp", "Størrelsesgruppering (kode)", "snore", "_seg"])
    ut.index = d.index
    return ut.drop(columns="_seg")


def forbered(d: pd.DataFrame) -> pd.DataFrame:
    """Felles kolonner for kobling. Forventer tallkolonnene som float."""
    kv = d["Kvalitet"]
    ok = ((d["Salgslag"] == "Norges Råfisklag") & d["Art - FDIR"].isin(ART.keys())
          & d["Konserveringsmåte"].isin(FERSK) & kv.isin(KVALITET_OK)
          & (d["Anvendelse hovedgruppe"] == "Konsum") & (d["Produktvekt"] > 0))
    d = d.assign(art_mp=d["Art - FDIR"].map(ART).where(ok), tilst_mp=tilstand(d["Produkttilstand"]).where(ok),
                 snore=(d["Redskap - gruppe"] == "Krokredskap"),
                 dato=pd.to_datetime(d["Dokument salgsdato"], format="%d.%m.%Y", errors="coerce"))
    return d


def vektet_p5(df: pd.DataFrame, celle: str, kol: str, vekt: str, q: float = 0.05) -> pd.Series:
    s = df.sort_values([celle, kol])
    cw = s.groupby(celle)[vekt].cumsum() / s.groupby(celle)[vekt].transform("sum")
    return s[cw >= q].groupby(celle)[kol].first()


def ett_aar(aar: int) -> pd.DataFrame:
    mp, grenser = les_minstepriser()
    deler = []
    with zipfile.ZipFile(FISKERIDIR / f"fangstdata_{aar}.csv.zip") as z:
        with z.open(z.namelist()[0]) as f:
            for ch in pd.read_csv(f, sep=";", usecols=KOL, encoding="utf-8-sig", dtype=str, keep_default_na=False,
                                  chunksize=500_000, low_memory=False):
                ch = ch[ch["Dokumenttype"].str.contains("Sluttseddel", na=False)
                        & (ch["Salgslag"] == "Norges Råfisklag") & ch["Art - FDIR"].isin(ART.keys())]
                deler.append(ch.drop(columns="Dokumenttype"))
    d = pd.concat(deler, ignore_index=True)
    for c in ["Rundvekt", "Produktvekt", "Beløp for fisker"]:
        d[c] = pd.to_numeric(d[c].str.replace(",", ".", regex=False), errors="coerce")
    d = d[(d["Rundvekt"] > 0) & (d["Beløp for fisker"] > 0)]
    d = forbered(d)
    d = koble(d, mp, grenser)
    d["pp"] = d["Beløp for fisker"] / d["Produktvekt"]
    d["p"] = d["Beløp for fisker"] / d["Rundvekt"]
    # proxy (som i panelet, men med mottaker i stedet for kjøpergruppe): P5 per celle × uke
    vare = ["Art - FDIR", "Produkttilstand", "Konserveringsmåte", "Størrelsesgruppering (kode)"]
    k = d[d["Anvendelse hovedgruppe"] == "Konsum"].copy()
    k["uke"] = k["dato"].dt.isocalendar().week.astype("Int64").astype(str)
    k["gc"] = k.groupby(vare + ["uke"], observed=True).ngroup()
    st = k.groupby("gc").agg(n=("p", "size"), ng=("Mottaker ID", "nunique"))
    k = k[k["gc"].isin(st.index[(st.n >= 30) & (st.ng >= 3)])]
    f = vektet_p5(k, "gc", "p", "Rundvekt")
    d["proxy_gulv"] = k["gc"].map(f)
    d["y2_proxy"] = (d["p"] <= 1.02 * d["proxy_gulv"]).where(d["proxy_gulv"].notna()).astype(float)
    m = d["mp_kr"].notna()
    d["rel"] = (d["pp"] / d["mp_kr"]).where(m)
    d["y2_mp"] = (d["rel"] <= 1.01).where(m).astype(float)
    d["prox_rel"] = (d["proxy_gulv"] * d["Rundvekt"] / d["Produktvekt"] / d["mp_kr"]).where(m)
    d["aar"] = aar
    d["art"] = d["Art - FDIR"].map(ART)
    return d[["aar", "art", "art_mp", "Størrelsesgruppering (kode)", "snore", "Art - FDIR", "Konserveringsmåte", "Kvalitet", "tilst_mp", "Rundvekt", "mp_kr", "mp_n",
              "mp_rs", "rel", "y2_mp", "y2_proxy", "prox_rel", "Anvendelse hovedgruppe"]]


def oppsummer(d: pd.DataFrame, by: list[str]) -> pd.DataFrame:
    def f(g: pd.DataFrame) -> pd.Series:
        w = g["Rundvekt"]
        m = g["mp_kr"].notna()
        e = m & (g["mp_n"] == 1)
        mw = w[m]
        both = m & g["y2_proxy"].notna()
        return pd.Series({
            "linjer": len(g),
            "kvalifisert_vekt": w[g["art_mp"].notna()].sum() / w.sum(),
            "koblet_linjer": m.mean(),
            "koblet_vekt": mw.sum() / w.sum(),
            "entydig_vekt": w[e].sum() / w.sum(),
            "ved_gulv_vekt": (g.loc[m, "y2_mp"] * mw).sum() / mw.sum() if m.any() else np.nan,
            "ved_gulv_linjer": g.loc[m, "y2_mp"].mean() if m.any() else np.nan,
            "innen_1pst_vekt": (g.loc[m, "rel"].sub(1).abs().le(0.01) * mw).sum() / mw.sum() if m.any() else np.nan,
            "under_99pst_vekt": (g.loc[m, "rel"].lt(0.99) * mw).sum() / mw.sum() if m.any() else np.nan,
            "ved_gulv_entydig_vekt": ((g.loc[e, "y2_mp"] * w[e]).sum() / w[e].sum()) if e.any() else np.nan,
            "proxy_alle_vekt": (g["y2_proxy"] * w).sum() / w[g["y2_proxy"].notna()].sum(),
            "proxy_samme_linjer_vekt": ((g.loc[both, "y2_proxy"] * w[both]).sum() / w[both].sum()) if both.any()
            else np.nan,
            "enighet_linjer": (g.loc[both, "y2_proxy"] == g.loc[both, "y2_mp"]).mean() if both.any() else np.nan,
            "proxygulv_over_mp_median": g.loc[m, "prox_rel"].median() if m.any() else np.nan,
            "median_pris_over_mp": g.loc[m, "rel"].median() if m.any() else np.nan,
        })
    return d.groupby(by).apply(f, include_groups=False)


def main() -> None:
    with ProcessPoolExecutor(max_workers=4) as ex:
        d = pd.concat(ex.map(ett_aar, AAR), ignore_index=True)
    pd.set_option("display.width", 250)
    pd.set_option("display.max_columns", 30)
    pd.set_option("display.float_format", lambda x: f"{x:.3f}")
    kons = d[d["Anvendelse hovedgruppe"] == "Konsum"]
    tab_aar = oppsummer(kons, ["aar"])
    tab_art = oppsummer(kons[kons["aar"] >= 2011], ["art"])
    tab_aar_art = oppsummer(kons, ["aar", "art"])
    print("Råfisklaget, torsk/hyse/sei, sluttsedler til konsum. Andeler av rundvekt der ikke annet står.")
    print(tab_aar.to_string())
    print(tab_art.to_string())
    print(tab_aar_art[["koblet_vekt", "entydig_vekt", "ved_gulv_vekt", "proxy_samme_linjer_vekt",
                       "proxygulv_over_mp_median", "median_pris_over_mp"]].to_string())
    ukoblet = kons[kons["art_mp"].notna() & kons["mp_kr"].isna() & kons["aar"].between(2012, 2015)]
    print("Kvalifiserte linjer uten kobling 2012–2015, der alle tre artene har faste lister (1000 tonn):")
    print((ukoblet.groupby(["art_mp", "tilst_mp", "Størrelsesgruppering (kode)"])["Rundvekt"].sum() / 1e6)
          .round(1).loc[lambda x: x >= 1].to_string())
    print((ukoblet.groupby(["art_mp", "tilst_mp"])["Rundvekt"].sum() / 1e6).round(1).to_string())
    print("Ikke kvalifisert, etter konservering og kvalitet (andel av rundvekt):")
    print((kons.groupby(["Konserveringsmåte"])["Rundvekt"].sum() / kons["Rundvekt"].sum()).round(3).to_string())
    UT.mkdir(parents=True, exist_ok=True)
    tab_aar.to_csv(UT / "minstepris_dekning_aar.csv")
    tab_aar_art.to_csv(UT / "minstepris_dekning_aar_art.csv")


if __name__ == "__main__":
    sys.exit(main())
