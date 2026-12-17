"""Panel fartøy × kjøpergruppe × marked × år, 2008–2021, for testen i
docs/forskning/sluttsedler_forhandsregistrering.md (fase 1).

Marked = artsgruppe × landingsregion × redskapsgruppe × år. Artene er torsk, hyse, sei, sild og makrell.
Kjøpergruppe = konsern etter data/forskning/kjoperkonsern.csv, så den kuraterte listen i GRUPPER (navnestammer med kilde og gyldige år), ellers
hovedenheten i Enhetsregisteret, ellers den juridiske enheten. Utenlandske fartøy uten Fartøy ID kobles med
radiokallesignal, ellers registreringsmerke.

Skriptet regner utfallene (Y1, Y2, Y3) og andelene, men kjører INGEN regresjon av utfall på andelene. Det gjør
fase 2. Det skriver beskrivende tall til stdout og til data/raw/sluttsedler/panel_beskrivende_*.csv.

Utdata (gitignorert, data/raw/sluttsedler/):
  panel_ÅÅÅÅ.parquet         per år, før andeler og utvalgsregler (mellomlager)
  panel_2008_2021.parquet    hele panelet med andeler, markedsmål og flagg
  brreg_fisker.json          navn på eiere (Fisker ID) av fartøy 28 m og over, for integrerte par
  panel_beskrivende_*.csv    tabellene i del 11 av forhåndsregistreringen

Ingen fartøy eller enkeltpersoner listes. Kjøpergrupper vises bare som aggregater.

Kjør: uv run --with pandas --with numpy --with statsmodels --with pyarrow python -I skript/forskning/sluttsedler_panel.py
      [--kjoper enhet] [--ny]
"""

from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.request
import zipfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sluttsedler_felles import H, INN, artsgruppe, region  # noqa: E402
import sluttsedler_minstepris as minstepris  # noqa: E402

ROT = Path(__file__).resolve().parents[2]
FISKERIDIR = ROT / "data" / "raw" / "fiskeridir"
BRREG_NAVN = ROT / "data" / "raw" / "brreg_navn.json"
BRREG_FISKER = INN / "brreg_fisker.json"
AAR = range(2008, 2022)
ARTER = ["torsk", "hyse", "sei", "sild", "makrell"]
HVITFISK = {"torsk", "hyse", "sei"}
MIN_FARTOY, MIN_GRUPPER = 20, 5
LAV_KVALITET = {"B", "Skadd", "Vrak", "Frostskadet fos", "Frostskadet", "Afrika", "Offal"}
GOD_KVALITET = {"A", "Ekstra"}
UA = {"User-Agent": "kindex-forskning/1.0", "Accept": "application/json"}

KOL = ["Dokumenttype", "Dokument salgsdato", "Salgslag", "Mottaker ID", "Landingsfylke", "Fisker ID", "Fartøy ID",
       "Radiokallesignal (seddel)", "Registreringsmerke (seddel)", "Fartøynasjonalitet gruppe",
       "Fartøynasjonalitet (kode)", "Lengdegruppe (kode)", "Redskap - hovedgruppe", "Art - FDIR", "Produkttilstand",
       "Konserveringsmåte", "Kvalitet", "Størrelsesgruppering (kode)", "Anvendelse hovedgruppe", "Rundvekt",
       "Beløp for fisker", "Produktvekt", "Redskap - gruppe"]
MARKED = ["gr", "reg", "redskap"]
PAR = ["fartoy", "gruppe"] + MARKED

# ---------------------------------------------------------------- kjøpergrupper (forhåndsregistreringen, del 5.4)

AKER = r"NORWAY SEAFOODS|AKER SEAFOODS|^(AS )?HAVFISK\b"
# (gruppe, regex på navnet, første år, siste år). Første treff vinner.
GRUPPER = [
    # Endret 17.12.2026: Norway Pelagic var ikke kontrollert av Austevoll før 2013 (aksjonærregisteret, del 14).
    ("austevoll", r"LERØY", 2008, 2013),
    ("austevoll", r"NORWAY PELAGIC", 2013, 2013),
    ("norway_pelagic", r"NORWAY PELAGIC", 2008, 2012),
    ("aker", AKER, 2008, 2015),
    ("leroy", r"LERØY", 2014, 2015),
    ("leroy", r"LERØY|" + AKER, 2016, 2021),
    ("pelagia", r"PELAGIA|NORWAY PELAGIC", 2014, 2021),
    ("nergard", r"NERGÅRD", 2008, 2021),
]
# Robusthet: navnestammer som ikke er kontrollert mot kilde. Bare navn med selskapsform.
BRED = [("sperre", r"SPERRE"), ("fosnavaag", r"FOSNAVAAG"), ("prestfjord", r"PRESTFJORD"),
        ("global", r"^GLOBAL\b"), ("egersund", r"EGERSUND"), ("klo", r"\bKLO\b"), ("sjoset", r"SJØSET")]
SELSKAPSFORM = re.compile(r"\b(AS|ASA|SA|DA|ANS|BA|KS)\b")
# Konsern per orgnr og år for de største kjøperne, med kilde (endringsloggen 15.12.2026). Går foran GRUPPER.
KONSERN_FIL = ROT / "data" / "forskning" / "kjoperkonsern.csv"
# Mottakere som er lager- og terminalselskaper, ikke kjøpere (del 14.4). Flagges i panelet som «kjoper_lager».
LAGERHOLDERE = {"879418712"}  # Vesterålen Shipping AS (Eimskip Norway), NACE 52.100 Lagring


def les_konsern() -> dict[tuple[str, int], str]:
    k = pd.read_csv(KONSERN_FIL, dtype={"orgnr": str})
    return {(r.orgnr, a): r.konsern for r in k.itertuples() for a in range(r.fra_aar, r.til_aar + 1)}


def navn_i_aar(info: dict, aar: int) -> list[str]:
    """Navnet midt i året og alle tidligere navn (Enhetsregisteret)."""
    if not info:
        return []
    dato = f"{aar}-07-01"
    ut = []
    gjeldende = info.get("navn", "")
    for h in info.get("historiskeNavn", []):
        fra, til = (h.get("fraDato") or "")[:10], (h.get("tilDato") or "")[:10]
        if not fra or fra <= dato:
            ut.append(h["navn"])
        if (not fra or fra <= dato) and (not til or dato < til):
            gjeldende = h["navn"]
    return [gjeldende] + ut


def brreg_hent(orgnr: list[str], cache_fil: Path) -> dict[str, dict]:
    cache: dict[str, dict] = json.loads(cache_fil.read_text(encoding="utf-8")) if cache_fil.exists() else {}
    mangler = sorted({o for o in orgnr if re.fullmatch(r"\d{9}", o or "") and o not in cache})

    def hent(o: str) -> tuple[str, dict]:
        for sti in ("enheter", "underenheter"):
            try:
                req = urllib.request.Request(f"https://data.brreg.no/enhetsregisteret/api/{sti}/{o}", headers=UA)
                with urllib.request.urlopen(req, timeout=30) as r:
                    j = json.load(r)
            except urllib.error.HTTPError as e:
                if e.code != 410:
                    continue
                j = json.load(e)
            except Exception:
                continue
            if j.get("navn"):
                return o, {"navn": j["navn"], "historiskeNavn": j.get("historiskeNavn", []),
                           "overordnet": j.get("overordnetEnhet"),
                           "form": (j.get("organisasjonsform") or {}).get("kode")}
        return o, {}

    if mangler:
        print(f"  Brreg-oppslag for {len(mangler)} organisasjonsnumre", flush=True)
        with ThreadPoolExecutor(4) as ex:
            for o, v in ex.map(hent, mangler):
                cache[o] = v
        cache_fil.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
    return cache


def gruppe_for(navn: list[str], aar: int, bred: bool = False) -> str | None:
    for g, rx, fra, til in GRUPPER:
        if fra <= aar <= til and any(re.search(rx, n.upper()) for n in navn):
            return g
    if bred:
        for g, rx in BRED:
            if any(re.search(rx, n.upper()) and SELSKAPSFORM.search(n.upper()) for n in navn):
                return g
    return None


def gruppekart(kjopere: list[str], liste: bool = True) -> dict[int, dict[str, tuple[str, str, str]]]:
    """år → orgnr → (gruppe, gruppe_bred, gruppe_austevoll). Ukjent gruppe gir orgnr (eller hovedenhetens).

    Med liste=True går kjoperkonsern.csv foran navnestammene i GRUPPER. «frittstaende» gir orgnr.
    """
    konsern = les_konsern() if liste else {}
    info = brreg_hent(kjopere, BRREG_NAVN)
    foreldre = [v.get("overordnet") for v in info.values() if v and v.get("overordnet")]
    info = brreg_hent(kjopere + foreldre, BRREG_NAVN) if foreldre else info
    kart: dict[int, dict[str, tuple[str, str, str]]] = {}
    for aar in AAR:
        k = {}
        for o in kjopere:
            v = info.get(o) or {}
            hoved = v.get("overordnet") or o
            vh = info.get(hoved) or v
            navn = navn_i_aar(vh, aar) + navn_i_aar(v, aar)
            g = gruppe_for(navn, aar) or hoved
            gb = gruppe_for(navn, aar, bred=True) or hoved
            if (o, aar) in konsern:
                g = gb = hoved if konsern[(o, aar)] == "frittstaende" else konsern[(o, aar)]
            ga = "austevoll" if (g in ("leroy", "pelagia") or g == "austevoll") else g
            k[o] = (g, gb, ga)
        kart[aar] = k
    return kart


def konsern_dekning(kjopere: list[str], kart: dict) -> pd.DataFrame:
    """Andel av førstehåndsverdien (panelets arter) hos kjøpere med kildebelagt konsern, før og etter listen."""
    gammel = gruppekart(kjopere, liste=False)
    konsern = les_konsern()
    navngitt = {g for g, *_ in GRUPPER}
    rader = []
    for aar in AAR:
        l = pd.read_parquet(INN / f"lenker_{aar}.parquet", columns=["Mottaker ID", "Art - FDIR", "verdi"])
        l = l[artsgruppe(l["Art - FDIR"]).isin(ARTER) & (l["Mottaker ID"] != "")]
        v = l.groupby("Mottaker ID").verdi.sum()
        tot = v.sum()
        g_ny = pd.Series({o: kart[aar].get(o, (o,))[0] for o in v.index})
        flere = (g_ny.map(g_ny.value_counts()) >= 2).to_numpy()
        for_ = np.array([gammel[aar].get(o, (o,))[0] in navngitt for o in v.index])
        etter = for_ | np.array([(o, aar) in konsern for o in v.index])
        rader.append({"år": aar, "før_kildebelagt": v[for_].sum() / tot, "etter_kildebelagt": v[etter].sum() / tot,
                      "etter_i_konsern_med_flere_kjøpere": v[flere].sum() / tot})
    return pd.DataFrame(rader).set_index("år")


# ---------------------------------------------------------------- ett år: linjer → par med utfall

def vektet_kvantil(d: pd.DataFrame, celle: str, q: float) -> pd.Series:
    s = d[[celle, "p", "w"]].sort_values([celle, "p"])
    cw = s.groupby(celle).w.cumsum()
    tot = s.groupby(celle).w.transform("sum")
    s = s[cw >= q * tot]
    return s.groupby(celle).p.first()


def avvik(d: pd.DataFrame, nokler: list[str], gruppe: str = "gruppe") -> pd.Series:
    """log p minus vektet cellesnitt; NaN i celler med bare én kjøpergruppe."""
    c = d.groupby(nokler, sort=False, observed=True).ngroup()
    sw = np.bincount(c, weights=d["w"])
    m = np.bincount(c, weights=d["w"] * d["lp"]) / np.where(sw > 0, sw, 1)
    ng = d.assign(_c=c).groupby("_c")[gruppe].nunique()
    ut = d["lp"] - m[c]
    ut[(ng.reindex(c).to_numpy() < 2)] = np.nan
    return ut


def ett_aar(arg: tuple[int, dict[str, tuple[str, str, str]], str]) -> str:
    aar, kart, nivaa = arg
    mal = INN / f"panel_{nivaa}_{aar}.parquet"
    if mal.exists():
        return f"{aar}: finnes"
    deler = []
    with zipfile.ZipFile(FISKERIDIR / f"fangstdata_{aar}.csv.zip") as z:
        with z.open(z.namelist()[0]) as f:
            for ch in pd.read_csv(f, sep=";", usecols=KOL, encoding="utf-8-sig", dtype=str, keep_default_na=False,
                                  chunksize=500_000, low_memory=False):
                ch = ch[ch["Dokumenttype"].str.contains("Sluttseddel", na=False)]
                ch = ch.assign(gr=artsgruppe(ch["Art - FDIR"]))
                deler.append(ch[ch["gr"].isin(ARTER)].drop(columns="Dokumenttype"))
    d = pd.concat(deler, ignore_index=True)
    for c in ["Rundvekt", "Beløp for fisker", "Produktvekt"]:
        d[c] = pd.to_numeric(d[c].str.replace(",", ".", regex=False), errors="coerce")
    tell = {"år": aar}
    d = d[(d["Rundvekt"] > 0) & d["Beløp for fisker"].notna()]                                # regel 1
    tell["verdi_alle"] = d["Beløp for fisker"].sum()
    d = d.assign(reg=region(d["Landingsfylke"]))
    d = d[d["reg"] != "Utland/ukjent"]                                                         # regel 2
    dato = pd.to_datetime(d["Dokument salgsdato"], format="%d.%m.%Y", errors="coerce")
    d = d[~((dato.dt.year == 2021) & (dato.dt.month == 12))]                                   # regel 3
    dato = dato.loc[d.index]
    # fartøy: Fartøy ID, ellers kallesignal, ellers registreringsmerke (regel 4)
    rk = d["Radiokallesignal (seddel)"].str.strip().str.upper()
    rm = d["Registreringsmerke (seddel)"].str.strip().str.upper()
    nat = d["Fartøynasjonalitet (kode)"]
    d["fartoy"] = np.where(d["Fartøy ID"] != "", "F" + d["Fartøy ID"],
                           np.where(rk != "", "RK:" + nat + ":" + rk, np.where(rm != "", "RM:" + nat + ":" + rm, "")))
    d["koblet"] = np.select([d["Fartøy ID"] != "", rk != "", rm != ""], ["fartøy-id", "kallesignal", "reg.merke"],
                            "ukjent")
    tell.update({f"verdi_{k}": v for k, v in d.groupby("koblet")["Beløp for fisker"].sum().items()})
    utl = d["Fartøynasjonalitet gruppe"] != "Norske fartøy"
    tell.update({f"utl_verdi_{k}": v for k, v in d[utl].groupby("koblet")["Beløp for fisker"].sum().items()})
    d = d[d["fartoy"] != ""]
    # kjøpergruppe (regel 5)
    if nivaa == "enhet":
        d["gruppe"] = d["Mottaker ID"]
    else:
        d["gruppe"] = d["Mottaker ID"].map(lambda o: kart.get(o, (o, o, o))[0] if o else "")
    tell["verdi_uten_kjoper"] = d.loc[d["gruppe"] == "", "Beløp for fisker"].sum()
    d = d[d["gruppe"] != ""].copy()
    d["gruppe_bred"] = d["Mottaker ID"].map(lambda o: kart.get(o, (o, o, o))[1])
    d["gruppe_austevoll"] = d["Mottaker ID"].map(lambda o: kart.get(o, (o, o, o))[2])
    d["redskap"] = d["Redskap - hovedgruppe"].replace("", "Ukjent")
    tell["verdi_utvalg"] = d["Beløp for fisker"].sum()

    # ---- prislinjer (regel 8)
    d["w"] = d["Rundvekt"]
    d["p"] = d["Beløp for fisker"] / d["Rundvekt"]
    hvit = d["gr"].isin(HVITFISK)
    ok = (d["p"] > 0) & (~hvit | (d["Anvendelse hovedgruppe"] == "Konsum"))
    d["lp"] = np.log(d["p"].where(d["p"] > 0))
    d["mnd"] = dato.dt.month.astype("Int64").astype(str)
    d["uke"] = dato.dt.isocalendar().week.astype("Int64").astype(str)
    vare = ["Art - FDIR", "Produkttilstand", "Konserveringsmåte", "Størrelsesgruppering (kode)"]
    med = d[ok].groupby(vare + ["Kvalitet", "mnd"], observed=True).lp.transform("median")
    ok.loc[med.index] &= (d.loc[med.index, "lp"] - med).abs() <= np.log(3)
    p = d[ok].copy()
    p["y1"] = avvik(p, vare + ["Dokument salgsdato", "Landingsfylke"])
    p["y1_kval"] = avvik(p, vare + ["Kvalitet", "Dokument salgsdato", "Landingsfylke"])
    p["y1_mnd"] = avvik(p, vare + ["mnd", "Landingsfylke"])
    p["y1_nasj"] = avvik(p, vare + ["mnd"])
    # Y2: gulvproxy per art × tilstand × konservering × størrelse × salgslag × uke (bare hvitfisk)
    ph = p[p["gr"].isin(HVITFISK)].copy()
    ph["gc"] = ph.groupby(vare + ["Salgslag", "uke"], observed=True).ngroup()
    st = ph.groupby("gc").agg(n=("p", "size"), ng=("gruppe", "nunique"))
    gyldig = st.index[(st.n >= 30) & (st.ng >= 3)]
    ph = ph[ph["gc"].isin(gyldig)]
    for q, navn in ((0.05, "y2_proxy"), (0.10, "y2_p10")):
        f = vektet_kvantil(ph, "gc", q)
        ph[navn] = (ph["p"] <= 1.02 * ph["gc"].map(f)).astype(float)
    p = p.join(ph[["y2_proxy", "y2_p10"]])
    # Y2 med Råfisklagets faktiske minstepriser der de finnes (endringsloggen 15.12.2026), ellers proxyen
    hv = p[p["gr"].isin(HVITFISK)]
    mp, grenser = minstepris.les_minstepriser()
    hv = minstepris.koble(minstepris.forbered(hv), mp, grenser)
    pp = hv["Beløp for fisker"] / hv["Produktvekt"]
    p["y2_mp"] = (pp <= 1.01 * hv["mp_kr"]).astype(float).where(hv["mp_kr"].notna())
    p["y2_mp_entydig"] = p["y2_mp"].where(hv["mp_n"] == 1)
    p["y2"] = p["y2_mp"].fillna(p["y2_proxy"])
    # Y3: andel under A (bare hvitfisk, uten «Uspesifisert»)
    kv = p["Kvalitet"]
    p["y3"] = np.where(p["gr"].isin(HVITFISK) & (kv.isin(LAV_KVALITET) | kv.isin(GOD_KVALITET)),
                       kv.isin(LAV_KVALITET).astype(float), np.nan)

    # ---- aggreger til par
    def vsum(df: pd.DataFrame, kol: str) -> pd.DataFrame:
        g = df[df[kol].notna()]
        return g.assign(_x=g[kol] * g["w"]).groupby(PAR, observed=True).agg(
            **{f"{kol}_sum": ("_x", "sum"), f"{kol}_w": ("w", "sum")})

    alle = d.groupby(PAR, observed=True).agg(
        q=("Rundvekt", "sum"), v=("Beløp for fisker", "sum"), linjer=("Rundvekt", "size"),
        enheter=("Mottaker ID", "nunique"),
        nasjon=("Fartøynasjonalitet gruppe", lambda s: s.mode().iat[0]),
        lengde=("Lengdegruppe (kode)", lambda s: s.mode().iat[0]),
        fisker=("Fisker ID", lambda s: s.mode().iat[0]),
        koblet=("koblet", lambda s: s.mode().iat[0]),
        gruppe_bred=("gruppe_bred", lambda s: s.mode().iat[0]),
        gruppe_austevoll=("gruppe_austevoll", lambda s: s.mode().iat[0]))
    for kol in ["y1", "y1_kval", "y1_mnd", "y1_nasj", "y2", "y2_proxy", "y2_mp", "y2_mp_entydig", "y2_p10", "y3"]:
        alle = alle.join(vsum(p, kol))
    alle = alle.reset_index()
    alle["år"] = aar
    alle.to_parquet(mal, index=False)
    pd.DataFrame([tell]).to_csv(INN / f"panel_{nivaa}_dekning_{aar}.csv", index=False)
    return f"{aar}: {len(alle)} par, {len(d)} linjer, {len(p)} prislinjer"


# ---------------------------------------------------------------- andeler, markedsmål og flagg

def andeler(P: pd.DataFrame) -> pd.DataFrame:
    M = MARKED + ["år"]
    P = P.copy()
    qv = P.groupby(["fartoy"] + M).q.transform("sum")
    qb = P.groupby(["gruppe"] + M).q.transform("sum")
    qm = P.groupby(M).q.transform("sum")
    P["x"] = P.q / qv                   # kjøpergruppens andel av fartøyets salg
    P["sigma"] = P.q / qb               # fartøyets andel av kjøpergruppens innkjøp
    P["s_v"] = qv / qm
    P["m_b"] = qb / qm
    P["hhi_k"] = P.assign(x2=P.x ** 2).groupby(["fartoy"] + M).x2.transform("sum")
    P["g_v"] = P.assign(e=-P.x * np.log(P.x)).groupby(["fartoy"] + M).e.transform("sum")
    P["n_kjopere_v"] = P.groupby(["fartoy"] + M).gruppe.transform("size")
    nf = P.groupby(M).fartoy.transform("nunique")
    ng = P.groupby(M).gruppe.transform("nunique")
    P["n_fartoy_m"], P["n_grupper_m"] = nf, ng
    P["i_utvalg"] = (nf >= MIN_FARTOY) & (ng >= MIN_GRUPPER)
    return P


def markedsmaal(P: pd.DataFrame) -> pd.DataFrame:
    rader = []
    for k, m in P.groupby(MARKED + ["år"]):
        w = m.q.to_numpy()
        Hf = H(m.groupby("fartoy").q.sum())
        Hk = H(m.groupby("gruppe").q.sum())
        Hp = H(w)
        sv = m.groupby("fartoy").q.sum() / w.sum()
        hk = m.groupby("fartoy").hhi_k.first()
        rader.append({**dict(zip(MARKED + ["år"], k)), "verdi": m.v.sum(), "q": w.sum(),
                      "fartøy": m.fartoy.nunique(), "grupper": m.gruppe.nunique(), "par": len(m),
                      "H_F": Hf, "H_K": Hk, "I": Hf + Hk - Hp, "h": Hp - Hk, "g": Hp - Hf,
                      "HHI_K_ledd": float(((m.groupby("gruppe").q.sum() / w.sum()) ** 2).sum()),
                      "HHI_kjopermott": float((sv * hk.loc[sv.index]).sum()),
                      "i_utvalg": bool(m.i_utvalg.iat[0])})
    return pd.DataFrame(rader)


def integrerte(P: pd.DataFrame) -> pd.Series:
    """Par der fartøyets eier (Fisker ID, fartøy 28 m+) er i samme kjøpergruppe (del 5.6)."""
    store = P.loc[(P.lengde == "5") & P.fisker.str.fullmatch(r"\d{9}"), "fisker"].unique().tolist()
    info = brreg_hent(store, BRREG_FISKER)
    eier = {}
    for (f, aar) in P.loc[P.fisker.isin(store), ["fisker", "år"]].drop_duplicates().itertuples(index=False):
        eier[(f, aar)] = gruppe_for(navn_i_aar(info.get(f) or {}, aar), aar)
    eg = pd.Series([eier.get((f, a)) for f, a in zip(P.fisker, P["år"])], index=P.index)
    return eg.notna() & (eg == P.gruppe)


# ---------------------------------------------------------------- beskrivende tall (ingen utfallsregresjon)

def vsnitt(x: pd.Series, w: pd.Series) -> float:
    ok = x.notna()
    return float(np.average(x[ok], weights=w[ok])) if ok.any() else float("nan")


def beskriv(P: pd.DataFrame, Mk: pd.DataFrame, dek: pd.DataFrame, kart: dict, nivaa: str) -> None:
    pd.set_option("display.width", 220)
    ut = INN / f"panel_beskrivende_{nivaa}"
    U = P[P.i_utvalg & ~P.integrert]
    print("\n=== Tabell A: panelets størrelse per år (hovedutvalg) ===")
    a = U.groupby("år").agg(par=("q", "size"), fartøy=("fartoy", "nunique"), grupper=("gruppe", "nunique"),
                           verdi_mrd=("v", lambda s: s.sum() / 1e9))
    a["markeder"] = U.groupby("år").apply(lambda m: m[MARKED].drop_duplicates().shape[0])
    a["andel_verdi_i_utvalg"] = U.groupby("år").v.sum() / P.groupby("år").v.sum()
    a = a.join(dek.set_index("år"))
    print(a.round(3).to_string()); a.to_csv(f"{ut}_A.csv")

    print("\n=== Tabell B: fartøykobling, andel av verdien (alle linjer etter regel 1–3) ===")
    print(dek.round(3).to_string(index=False))

    print("\n=== Tabell C: andel av verdien i kjøpergrupper med flere enheter, per gruppe ===")
    Pv = P.groupby(["år", "gruppe"]).v.sum().reset_index()
    tot = P.groupby("år").v.sum()
    navngitt = {g for g, *_ in GRUPPER} | set(pd.read_csv(KONSERN_FIL).konsern) - {"frittstaende"}
    c = Pv[Pv.gruppe.isin(navngitt)].pivot(index="år", columns="gruppe", values="v").div(tot, axis=0)
    c["sum_kuratert"] = c.sum(axis=1)
    # enheter per gruppe
    ne = {aar: pd.Series([v[0] for v in kart[aar].values()]).value_counts() for aar in AAR}
    c["enheter_i_grupper"] = [int(ne[aar][[g for g in navngitt if g in ne[aar].index]].sum()) for aar in c.index]
    bred = P.groupby(["år", "gruppe_bred"]).v.sum().reset_index()
    c["sum_bred"] = bred[bred.gruppe_bred.isin(navngitt | {g for g, _ in BRED})].groupby("år").v.sum() / tot
    print(c.round(3).to_string()); c.to_csv(f"{ut}_C.csv")

    print("\n=== Tabell D: kjøpermøtt HHI per fartøy (salgsvektet) og markedsmål, hvitfisk og pelagisk ===")
    U = U.assign(art=np.where(U.gr.isin(HVITFISK), "hvitfisk", "pelagisk"))
    fv = U.groupby(["art", "fartoy"] + MARKED + ["år"]).agg(q=("q", "sum"), hhi=("hhi_k", "first"),
                                                             g=("g_v", "first"), nk=("n_kjopere_v", "first"))
    fv = fv.reset_index()
    rad = []
    for (art, aar), m in fv.groupby(["art", "år"]):
        w = m.q
        qs = np.quantile(m.hhi, [0.1, 0.25, 0.5, 0.75])
        rad.append({"art": art, "år": aar, "fartøy×marked": len(m), "HHI_K_snitt_vektet": vsnitt(m.hhi, w),
                    "p10": qs[0], "p25": qs[1], "median": qs[2], "p75": qs[3],
                    "andel_én_kjøper": float((m.nk == 1).mean()),
                    "andel_vekt_én_kjøper": float(w[m.nk == 1].sum() / w.sum()), "g_snitt_vektet": vsnitt(m.g, w)})
    d = pd.DataFrame(rad)
    print(d.round(3).to_string(index=False)); d.to_csv(f"{ut}_D.csv", index=False)

    print("\n=== Tabell E: kjøpermøtt HHI etter artsgruppe × redskap, 2008, 2015 og 2021 (vektet) ===")
    e = (fv[fv["år"].isin([2008, 2015, 2021])].groupby(["gr", "redskap", "år"])
         .apply(lambda m: pd.Series({"n": len(m), "HHI_K": vsnitt(m.hhi, m.q)})).reset_index()
         .pivot_table(index=["gr", "redskap"], columns="år", values=["HHI_K", "n"]))
    print(e.round(3).to_string()); e.to_csv(f"{ut}_E.csv")

    print("\n=== Tabell F: variasjon i kjøpermøtt HHI innen fartøy over tid (for styrke, H2) ===")
    f = fv.copy()
    f["dm"] = f.hhi - f.groupby(["fartoy"] + MARKED).hhi.transform("mean")
    f["nt"] = f.groupby(["fartoy"] + MARKED).hhi.transform("size")
    rad = []
    for art, m in f.groupby("art"):
        mm = m[m.nt >= 2]
        rad.append({"art": art, "fartøy×marked×år": len(m), "med_minst_to_år": len(mm),
                    "SD_HHI_total": float(np.sqrt(np.cov(m.hhi, aweights=m.q))),
                    "SD_HHI_innen_fartøy": float(np.sqrt(np.average(mm.dm ** 2, weights=mm.q)))})
    print(pd.DataFrame(rad).round(3).to_string(index=False)); pd.DataFrame(rad).to_csv(f"{ut}_F.csv", index=False)

    print("\n=== Tabell G: markedsmål (hvitfisk i utvalget), vektet med markedsverdi ===")
    mk = Mk[Mk.i_utvalg & Mk.gr.isin(HVITFISK)]
    g = mk.groupby("år").apply(lambda m: pd.Series({
        "markeder": len(m), **{k: np.average(m[k], weights=m.verdi) for k in
                               ["H_F", "H_K", "I", "h", "g", "HHI_K_ledd", "HHI_kjopermott"]}}))
    print(g.round(3).to_string()); g.to_csv(f"{ut}_G.csv")

    print("\n=== Tabell H: Lerøy-hendelsen, eksponering 2014–2015 (hvitfisk) ===")
    pre = U[U["år"].isin([2014, 2015]) & U.gr.isin(HVITFISK)]
    qv = pre.groupby(["fartoy"] + MARKED).q.sum()
    aL = pre[pre.gruppe == "leroy"].groupby(["fartoy"] + MARKED).q.sum().reindex(qv.index, fill_value=0) / qv
    aN = pre[pre.gruppe == "aker"].groupby(["fartoy"] + MARKED).q.sum().reindex(qv.index, fill_value=0) / qv
    dh = (2 * aL * aN).rename("dHHI").reset_index()
    dh["kun_aker"] = ((aN > 0) & (aL == 0)).to_numpy()
    h = dh.groupby(["gr", "reg", "redskap"]).agg(
        fartøy=("dHHI", "size"), eksponert=("dHHI", lambda s: int((s > 0).sum())),
        dHHI_minst_005=("dHHI", lambda s: int((s >= 0.05).sum())), dHHI_snitt_eksp=("dHHI", lambda s: s[s > 0].mean()),
        kun_aker=("kun_aker", "sum")).reset_index()
    h = h[h.eksponert > 0]
    print(h.round(3).to_string(index=False))
    print(f"Totalt fartøy×marked med ΔHHI > 0: {int((dh.dHHI > 0).sum())}; med ΔHHI ≥ 0,05: "
          f"{int((dh.dHHI >= 0.05).sum())}; unike fartøy med ΔHHI ≥ 0,05: "
          f"{dh.loc[dh.dHHI >= 0.05, 'fartoy'].nunique()}; kun Aker-enheter (ingen Lerøy): {int(dh.kun_aker.sum())}")
    h.to_csv(f"{ut}_H.csv", index=False)

    print("\n=== Tabell I: dekning av utfallene i hovedutvalget (andel rundvekt med gyldig verdi) ===")
    rad = []
    for gr, m in U.groupby("gr"):
        rad.append({"gr": gr, **{k: float(m[f"{k}_w"].sum() / m.q.sum())
                                 for k in ["y1", "y2", "y2_proxy", "y2_mp", "y3"]},
                    "Y3_snitt": float(m.y3_sum.sum() / m.y3_w.sum()) if m.y3_w.sum() > 0 else np.nan,
                    "Y2_snitt": float(m.y2_sum.sum() / m.y2_w.sum()) if m.y2_w.sum() > 0 else np.nan,
                    "Y2_proxy_snitt": float(m.y2_proxy_sum.sum() / m.y2_proxy_w.sum()),
                    "Y2_mp_snitt": float(m.y2_mp_sum.sum() / m.y2_mp_w.sum()) if m.y2_mp_w.sum() > 0 else np.nan,
                    "integrerte_par_vekt": float(P[(P.gr == gr) & P.i_utvalg & P.integrert].q.sum()
                                                 / P[(P.gr == gr) & P.i_utvalg].q.sum())})
    print(pd.DataFrame(rad).round(4).to_string(index=False)); pd.DataFrame(rad).to_csv(f"{ut}_I.csv", index=False)


def main() -> None:
    nivaa = "enhet" if "--kjoper" in sys.argv and sys.argv[sys.argv.index("--kjoper") + 1] == "enhet" else "gruppe"
    if "--ny" in sys.argv:
        for p in INN.glob(f"panel_{nivaa}_*"):
            p.unlink()
    kjopere = set()
    for aar in AAR:
        l = pd.read_parquet(INN / f"lenker_{aar}.parquet", columns=["Mottaker ID", "Art - FDIR"])
        kjopere |= set(l.loc[artsgruppe(l["Art - FDIR"]).isin(ARTER), "Mottaker ID"]) - {""}
    kart = gruppekart(sorted(kjopere))
    with ProcessPoolExecutor(max_workers=4) as ex:
        for r in ex.map(ett_aar, [(a, kart[a], nivaa) for a in AAR]):
            print(r, flush=True)
    P = pd.concat([pd.read_parquet(INN / f"panel_{nivaa}_{a}.parquet") for a in AAR], ignore_index=True)
    for kol in ["y1", "y1_kval", "y1_mnd", "y1_nasj", "y2", "y2_proxy", "y2_mp", "y2_mp_entydig", "y2_p10", "y3"]:
        P[kol] = P[f"{kol}_sum"] / P[f"{kol}_w"]
    lager = {kart[a][o][0] for a in AAR for o in LAGERHOLDERE if o in kart[a]}
    P["kjoper_lager"] = P["gruppe"].isin(lager)
    P = andeler(P)
    P["integrert"] = integrerte(P)
    Mk = markedsmaal(P)
    lagre = P.copy()
    for k in lagre.select_dtypes("float64").columns:
        lagre[k] = lagre[k].astype("float32")
    for k in ["gruppe", "gr", "reg", "redskap", "nasjon", "lengde", "koblet", "gruppe_bred", "gruppe_austevoll"]:
        lagre[k] = lagre[k].astype("category")
    lagre.to_parquet(INN / f"panel_{nivaa}_2008_2021.parquet", index=False, compression="zstd")
    Mk.to_csv(INN / f"panel_{nivaa}_marked.csv", index=False)
    dek = pd.concat([pd.read_csv(INN / f"panel_{nivaa}_dekning_{a}.csv") for a in AAR]).fillna(0)
    base = dek.verdi_alle
    utl = dek.filter(like="utl_verdi_").sum(axis=1)
    dek = pd.DataFrame({"år": dek["år"],
                        "andel_fartøy_id": dek.get("verdi_fartøy-id", 0) / base,
                        "andel_kallesignal": dek.get("verdi_kallesignal", 0) / base,
                        "andel_reg_merke": dek.get("verdi_reg.merke", 0) / base,
                        "andel_ukjent_fartøy": dek.get("verdi_ukjent", 0) / base,
                        "utl_andel_av_verdi": utl / base,
                        "utl_koblet_kallesignal": dek.get("utl_verdi_kallesignal", 0) / utl.where(utl > 0),
                        "andel_uten_kjøper": dek.verdi_uten_kjoper / base,
                        "andel_etter_regel_1_5": dek.verdi_utvalg / base})
    beskriv(P, Mk, dek, kart, nivaa)
    if nivaa == "gruppe":
        kd = konsern_dekning(sorted(kjopere), kart)
        print("\n=== Tabell J: andel av verdien hos kjøpere med kildebelagt konsern ===")
        print(kd.round(3).to_string())
        kd.to_csv(INN / f"panel_beskrivende_{nivaa}_J.csv")


if __name__ == "__main__":
    main()
