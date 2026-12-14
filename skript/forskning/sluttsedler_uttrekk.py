"""Uttrekk fra sluttseddeldataene for undersøkelsen i docs/forskning/sluttsedler_datagrunnlag.md.

Leser årsfilene data/raw/fiskeridir/fangstdata_ÅÅÅÅ.csv.zip direkte fra zip, i biter, med usecols
(samme lesemåte som data/bygg/torsk_aggreger.py). Skriver tre små mellomlagre per år til
data/raw/sluttsedler/ (gitignorert):

  dekning_ÅÅÅÅ.parquet  alle dokumenttyper: salgslag × dokumenttype × arthovedgruppe × stasjon × om
                        Mottaker ID er fylt ut × type Fisker ID, med verdi og rundvekt.
  lenker_ÅÅÅÅ.parquet   sluttsedler: fartøy × kjøper-ID × stasjon × art × landingsfylke × redskap ×
                        lengdegruppe, med rundvekt, beløp og antall linjer.
  pris_ÅÅÅÅ.parquet     sluttsedler for torsk, hyse, sei, sild og makrell, på linjenivå (bare felt som trengs
                        for prisanalysen). Bare for årene 2015–2025.

Kjør: uv run --with pandas --with pyarrow python -I skript/forskning/sluttsedler_uttrekk.py [år ...]
"""

from __future__ import annotations

import sys
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
FISKERIDIR = ROT / "data" / "raw" / "fiskeridir"
UT = ROT / "data" / "raw" / "sluttsedler"

PRISARTER = {"Torsk", "Nordøstarktisk torsk", "Hyse", "Nordøstarktisk hyse", "Sei", "Sild", "Norsk vårgytende sild",
             "Nordsjøsild", "Makrell"}
PRISAAR = range(2015, 2026)

TALL = ["Rundvekt", "Produktvekt", "Beløp for fisker", "Enhetspris for fisker", "Beløp for kjøper",
        "Enhetspris for kjøper", "Fangstverdi", "Støttebeløp"]
KOL = [
    "Dokumentnummer", "Dokumenttype", "Dokument salgsdato", "Salgslag", "Mottaker ID", "Mottaksstasjon",
    "Landingsfylke", "Fisker ID", "Fartøy ID", "Fartøynasjonalitet gruppe", "Lengdegruppe (kode)",
    "Redskap - hovedgruppe", "Art - FDIR", "Art - hovedgruppe", "Produkttilstand", "Konserveringsmåte",
    "Landingsmåte", "Kvalitet", "Størrelsesgruppering (kode)", "Anvendelse hovedgruppe", "Landingsmåned (kode)",
] + TALL

LENKENOKLER = ["Fartøy ID", "Fartøynasjonalitet gruppe", "Lengdegruppe (kode)", "Redskap - hovedgruppe",
               "Mottaker ID", "Mottaksstasjon", "Art - FDIR", "Art - hovedgruppe", "Landingsfylke", "Salgslag"]
DEKNINGNOKLER = ["Salgslag", "Dokumenttype", "Art - hovedgruppe", "Mottaksstasjon", "har_mottaker", "fisker_type"]
PRISKOL = ["Dokumentnummer", "Dokument salgsdato", "Salgslag", "Mottaker ID", "Mottaksstasjon", "Landingsfylke",
           "Fartøy ID", "Lengdegruppe (kode)", "Redskap - hovedgruppe", "Art - FDIR", "Produkttilstand",
           "Konserveringsmåte", "Landingsmåte", "Kvalitet", "Størrelsesgruppering (kode)", "Anvendelse hovedgruppe",
           "Landingsmåned (kode)"] + TALL


def fisker_type(s: pd.Series) -> pd.Series:
    """Hva slags verdi som står i «Fisker ID»: tom, ni sifre (organisasjonsnummer) eller annet."""
    ut = pd.Series("annet", index=s.index)
    ut[s == ""] = "tom"
    ut[s.str.fullmatch(r"\d{9}")] = "9 sifre"
    return ut


def ett_aar(aar: int) -> str:
    UT.mkdir(parents=True, exist_ok=True)
    mal = UT / f"lenker_{aar}.parquet"
    if mal.exists():
        return f"{aar}: finnes"
    dek, len_, pris = [], [], []
    with zipfile.ZipFile(FISKERIDIR / f"fangstdata_{aar}.csv.zip") as z:
        with z.open(z.namelist()[0]) as f:
            for ch in pd.read_csv(f, sep=";", usecols=KOL, encoding="utf-8-sig", dtype=str, keep_default_na=False,
                                  chunksize=500_000, low_memory=False):
                for c in TALL:
                    ch[c] = pd.to_numeric(ch[c].str.replace(",", ".", regex=False), errors="coerce")
                ch["har_mottaker"] = ch["Mottaker ID"] != ""
                ch["fisker_type"] = fisker_type(ch["Fisker ID"])
                dek.append(ch.groupby(DEKNINGNOKLER, observed=True).agg(
                    verdi=("Beløp for fisker", "sum"), vekt=("Rundvekt", "sum"), fangstverdi=("Fangstverdi", "sum"),
                    n=("Rundvekt", "size")).reset_index())
                s = ch[ch["Dokumenttype"].str.contains("Sluttseddel", na=False)]
                len_.append(s.groupby(LENKENOKLER, observed=True).agg(
                    vekt=("Rundvekt", "sum"), verdi=("Beløp for fisker", "sum"), n=("Rundvekt", "size"))
                    .reset_index())
                if aar in PRISAAR:
                    pris.append(s.loc[s["Art - FDIR"].isin(PRISARTER), PRISKOL])
    d = pd.concat(dek).groupby(DEKNINGNOKLER, observed=True).sum(numeric_only=True).reset_index()
    d.to_parquet(UT / f"dekning_{aar}.parquet", index=False)
    if pris:
        pd.concat(pris).to_parquet(UT / f"pris_{aar}.parquet", index=False)
    l = pd.concat(len_).groupby(LENKENOKLER, observed=True).sum(numeric_only=True).reset_index()
    l.to_parquet(mal, index=False)
    return f"{aar}: {len(l)} lenkerader, {l['vekt'].sum() / 1e6:.0f} kt"


if __name__ == "__main__":
    aarene = [int(a) for a in sys.argv[1:]] or list(range(2002, 2026))
    with ProcessPoolExecutor(max_workers=6) as ex:
        for r in ex.map(ett_aar, aarene):
            print(r, flush=True)
