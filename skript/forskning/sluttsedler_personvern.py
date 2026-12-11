"""Personvern: hvor mange fiskere og kjøpere i sluttsedlene er enkeltpersonforetak (ENK)?

Leser «Fisker ID» og «Mottaker ID» fra årsfilen (2021) og slår opp organisasjonsformen i Enhetsregisteret
(åpent API) for et tilfeldig utvalg fisker-ID-er og alle kjøper-ID-er. Skriver bare tellinger. Ingen navn
eller enkelt-ID-er skrives ut eller lagres.

Kjør: uv run --with pandas python -I skript/forskning/sluttsedler_personvern.py
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
import zipfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
FIL = ROT / "data" / "raw" / "fiskeridir" / "fangstdata_2021.csv.zip"
UA = {"Accept": "application/json", "User-Agent": "kindex-forskning/0.1"}
UTVALG = 400


def orgform(o: str) -> str:
    for sti in ("enheter", "underenheter"):
        try:
            with urllib.request.urlopen(urllib.request.Request(
                    f"https://data.brreg.no/enhetsregisteret/api/{sti}/{o}", headers=UA), timeout=30) as r:
                j = json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 410:
                return "slettet"
            continue
        except Exception:
            continue
        return (j.get("organisasjonsform") or {}).get("kode", "ukjent")
    return "ikke funnet"


def main() -> None:
    with zipfile.ZipFile(FIL) as z, z.open(z.namelist()[0]) as f:
        d = pd.read_csv(f, sep=";", usecols=["Dokumenttype", "Fisker ID", "Mottaker ID", "Fartøy ID",
                                            "Beløp for fisker"], dtype=str, keep_default_na=False,
                        encoding="utf-8-sig")
    d = d[d["Dokumenttype"].str.contains("Sluttseddel")]
    d["v"] = pd.to_numeric(d["Beløp for fisker"].str.replace(",", "."), errors="coerce").fillna(0)
    fv = d[d["Fisker ID"].str.fullmatch(r"\d{9}")].groupby("Fisker ID").v.sum()
    print(f"2021: {len(fv)} ulike fisker-ID-er med 9 sifre; de dekker {fv.sum() / d.v.sum():.3f} av verdien.")
    per_fartoy = d[(d["Fartøy ID"] != "") & (d["Fisker ID"] != "")].groupby("Fartøy ID")["Fisker ID"].nunique()
    print(f"Fisker-ID-er per fartøy: median {per_fartoy.median():.0f}, andel fartøy med én: "
          f"{(per_fartoy == 1).mean():.3f}")
    utv = fv.sample(min(UTVALG, len(fv)), random_state=1)
    with ThreadPoolExecutor(6) as ex:
        former = dict(zip(utv.index, ex.map(orgform, utv.index)))
    c = Counter(former.values())
    enk = [o for o, f in former.items() if f == "ENK"]
    print(f"Utvalg {len(utv)} fisker-ID-er: {dict(c)}")
    print(f"  andel ENK (antall): {len(enk) / len(utv):.3f}; ENK sin andel av utvalgets verdi: "
          f"{utv[enk].sum() / utv.sum():.3f}")
    mv = d[d["Mottaker ID"] != ""].groupby("Mottaker ID").v.sum()
    with ThreadPoolExecutor(6) as ex:
        mf = dict(zip(mv.index, ex.map(orgform, mv.index)))
    cm = Counter(mf.values())
    menk = [o for o, f in mf.items() if f == "ENK"]
    print(f"Alle {len(mv)} kjøper-ID-er: {dict(cm)}; ENK sin andel av verdien: {mv[menk].sum() / mv.sum():.4f}")


if __name__ == "__main__":
    main()
