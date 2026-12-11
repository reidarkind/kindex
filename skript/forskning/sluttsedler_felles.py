"""Felles hjelpefunksjoner for sluttsedler_*.py: innlesing av mellomlagrene, regioner, artsgrupper,
entropi og faste effekter (vektet demeaning med vekslende projeksjoner)."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

ROT = Path(__file__).resolve().parents[2]
INN = ROT / "data" / "raw" / "sluttsedler"

REGION = {
    "Finnmark": "Nord-Norge", "Troms": "Nord-Norge", "Troms og Finnmark": "Nord-Norge", "Nordland": "Nord-Norge",
    "Trøndelag": "Midt-Norge", "Sør-Trøndelag": "Midt-Norge", "Nord-Trøndelag": "Midt-Norge",
    "Møre og Romsdal": "Midt-Norge",
    "Sogn og Fjordane": "Vestlandet", "Hordaland": "Vestlandet", "Vestland": "Vestlandet", "Rogaland": "Vestlandet",
}  # resten av landet: Sør- og Østlandet; tom: utland/ukjent

ARTSGRUPPE = {
    "Torsk": "torsk", "Nordøstarktisk torsk": "torsk",
    "Hyse": "hyse", "Nordøstarktisk hyse": "hyse",
    "Sei": "sei",
    "Sild": "sild", "Norsk vårgytende sild": "sild", "Nordsjøsild": "sild", "Sild, Skagerak": "sild",
    "Makrell": "makrell", "Lodde": "lodde", "Kolmule": "kolmule", "Hestmakrell": "hestmakrell",
    "Snøkrabbe": "snøkrabbe", "Kongekrabbe": "kongekrabbe", "Kongekrabbe, han": "kongekrabbe",
    "Kongekrabbe, hun": "kongekrabbe", "Dypvannsreke": "reke", "Reke": "reke", "Blåkveite": "blåkveite",
    "Lange": "lange", "Lysing": "lysing", "Brosme": "brosme", "Uer": "uer", "Vanlig uer": "uer",
    "Snabeluer": "uer", "Steinbit": "steinbit", "Kveite": "kveite",
}


def region(fylke: pd.Series) -> pd.Series:
    r = fylke.map(REGION)
    r[r.isna() & (fylke != "")] = "Sør- og Østlandet"
    return r.fillna("Utland/ukjent")


def artsgruppe(art: pd.Series) -> pd.Series:
    return art.map(ARTSGRUPPE).fillna(art.str.lower())


def lenker(aar: int) -> pd.DataFrame:
    d = pd.read_parquet(INN / f"lenker_{aar}.parquet")
    d["år"] = aar
    return d


def pris(aar: int) -> pd.DataFrame:
    d = pd.read_parquet(INN / f"pris_{aar}.parquet")
    d["år"] = aar
    return d


def H(w) -> float:
    w = np.asarray(w, float)
    w = w[w > 0]
    if w.size == 0:
        return 0.0
    p = w / w.sum()
    return float(-(p * np.log(p)).sum())


def hhi(w) -> float:
    w = np.asarray(w, float)
    p = w / w.sum()
    return float((p ** 2).sum())


def realisert(d: pd.DataFrame, selger: str, kjoper: str, vekt: str) -> dict[str, float]:
    """Realisert I, h = H(selger|kjøper) og g = H(kjøper|selger) for strømmene i d (grunnlagsartikkelen)."""
    P = d.groupby([selger, kjoper])[vekt].sum()
    Hs = H(P.groupby(level=0).sum())
    Hk = H(P.groupby(level=1).sum())
    HP = H(P)
    return {"H_selger": Hs, "H_kjøper": Hk, "I": Hs + Hk - HP, "h": HP - Hk, "g": HP - Hs}


def demean(X: np.ndarray, grupper: list[np.ndarray], w: np.ndarray, tol: float = 1e-8, maks: int = 500) -> np.ndarray:
    """Vektet within-transformasjon for flere sett faste effekter (vekslende projeksjoner)."""
    X = np.array(X, float, copy=True)
    if X.ndim == 1:
        X = X[:, None]
    for _ in range(maks):
        endring = 0.0
        for g in grupper:
            sw = np.bincount(g, weights=w)
            for k in range(X.shape[1]):
                m = np.bincount(g, weights=w * X[:, k]) / np.where(sw > 0, sw, 1)
                X[:, k] -= m[g]
                endring = max(endring, float(np.abs(m).max()))
        if endring < tol or len(grupper) == 1:
            break
    return X


def koder(*kol: pd.Series) -> np.ndarray:
    """Heltallskoder for kombinasjonen av kolonnene."""
    return pd.MultiIndex.from_arrays(list(kol)).factorize()[0] if len(kol) > 1 else pd.factorize(kol[0])[0]
