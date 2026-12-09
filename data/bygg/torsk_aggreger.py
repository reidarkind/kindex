"""Aggregerer Fiskeridirektoratets seddeldata for torsk til fartøy × kjøper per år.

Leser årsfilene `fangstdata_ÅÅÅÅ.csv.zip` (lastes ned til data/raw/fiskeridir/ hvis de mangler)
direkte fra zip, i biter, og skriver et lite mellomlager per år til data/raw/sjomat/torsk_agg_ÅÅÅÅ.csv.
Mellomlageret brukes på nytt ved neste kjøring. Ingenting her committes.

Avgrensning: Art - FDIR ∈ {Torsk, Nordøstarktisk torsk}, sluttseddel, Rundvekt > 0.
Norske og utenlandske fartøy tas med (utenlandske blir importaktøren). Tom kjøper-ID beholdes
som tom streng, slik at dekningsgraden på kjøperleddet kan regnes.
"""

from __future__ import annotations

import sys
import urllib.request
import zipfile
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
RAW = ROT / "data" / "raw"
FISKERIDIR = RAW / "fiskeridir"
CACHE = RAW / "sjomat"
URL = "https://register.fiskeridir.no/uttrekk/fangstdata_{aar}.csv.zip"

KOLONNER = [
    "Dokumenttype",
    "Mottaker ID",
    "Landingsfylke",
    "Fartøy ID",
    "Fartøynavn",
    "Fartøyfylke",
    "Fartøynasjonalitet gruppe",
    "Lengdegruppe (kode)",
    "Redskap - hovedgruppe",
    "Art - FDIR",
    "Rundvekt",
    "Beløp for fisker",
]
NOKLER = [
    "Fartøy ID",
    "Fartøynavn",
    "Fartøyfylke",
    "Fartøynasjonalitet gruppe",
    "Lengdegruppe (kode)",
    "Redskap - hovedgruppe",
    "Mottaker ID",
    "Landingsfylke",
]


def last_ned(aar: int) -> Path:
    FISKERIDIR.mkdir(parents=True, exist_ok=True)
    mal = FISKERIDIR / f"fangstdata_{aar}.csv.zip"
    if not mal.exists():
        print(f"  laster ned {URL.format(aar=aar)}", flush=True)
        tmp = mal.with_suffix(".part")
        urllib.request.urlretrieve(URL.format(aar=aar), tmp)
        tmp.rename(mal)
    return mal


def aggreger(aar: int) -> pd.DataFrame:
    CACHE.mkdir(parents=True, exist_ok=True)
    cache = CACHE / f"torsk_agg_{aar}.csv"
    if cache.exists():
        return pd.read_csv(cache, dtype={"Fartøy ID": str, "Mottaker ID": str, "Lengdegruppe (kode)": str},
                           keep_default_na=False)
    zpath = last_ned(aar)
    deler = []
    with zipfile.ZipFile(zpath) as z:
        navn = z.namelist()[0]
        with z.open(navn) as f:
            for ch in pd.read_csv(f, sep=";", usecols=KOLONNER, encoding="utf-8-sig", dtype=str,
                                  keep_default_na=False, chunksize=500_000, low_memory=False):
                ch = ch[ch["Art - FDIR"].isin(["Torsk", "Nordøstarktisk torsk"])
                        & ch["Dokumenttype"].str.contains("Sluttseddel", na=False)]
                if ch.empty:
                    continue
                ch = ch.copy()
                for c in ["Rundvekt", "Beløp for fisker"]:
                    ch[c] = pd.to_numeric(ch[c].str.replace(",", ".", regex=False), errors="coerce").fillna(0.0)
                ch = ch[ch["Rundvekt"] > 0]
                deler.append(ch.groupby(NOKLER, observed=True).agg(
                    vekt=("Rundvekt", "sum"), belop=("Beløp for fisker", "sum"), n=("Rundvekt", "size")
                ).reset_index())
    d = pd.concat(deler).groupby(NOKLER, observed=True).sum(numeric_only=True).reset_index()
    d.to_csv(cache, index=False)
    print(f"  torsk {aar}: {len(d)} rader, {d['vekt'].sum() / 1e6:.1f} kt", flush=True)
    return d


if __name__ == "__main__":
    aarene = [int(a) for a in sys.argv[1:]] or list(range(2002, 2022))
    for a in aarene:
        aggreger(a)
