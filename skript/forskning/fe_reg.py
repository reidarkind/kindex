"""Vektet OLS med mange faste effekter og klyngerobuste standardfeil (én- eller toveis, Cameron–Gelbach–Miller).

Faste effekter fjernes med vekslende projeksjoner (vektede gruppesnitt). Singletons fjernes først, gjentatt.
Brukes av sluttsedler_fase2.py. Ingen eksterne pakker utover numpy, pandas og scipy.
"""

from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np
import pandas as pd
from scipy import stats


@dataclass
class Resultat:
    navn: list[str]
    b: np.ndarray
    V: np.ndarray
    n: int
    klynger: dict[str, int]
    df: int
    merknad: str = ""
    ekstra: dict = field(default_factory=dict)

    def se(self) -> np.ndarray:
        return np.sqrt(np.clip(np.diag(self.V), 0, None))

    def rad(self, k: str) -> dict:
        i = self.navn.index(k)
        se = self.se()[i]
        t = self.b[i] / se if se > 0 else np.nan
        p = 2 * stats.t.sf(abs(t), self.df) if se > 0 else np.nan
        return {"b": self.b[i], "se": se, "t": t, "p": p, "n": self.n, **{f"G_{k2}": v for k2, v in self.klynger.items()}}

    def lin(self, a: dict[str, float], niva: float = 0.95) -> dict:
        """Lineær kombinasjon a'b med standardfeil og konfidensintervall."""
        v = np.array([a.get(k, 0.0) for k in self.navn])
        est = float(v @ self.b)
        se = float(np.sqrt(max(v @ self.V @ v, 0)))
        tk = stats.t.ppf(0.5 + niva / 2, self.df)
        p = 2 * stats.t.sf(abs(est / se), self.df) if se > 0 else np.nan
        return {"est": est, "se": se, "p": p, "lo": est - tk * se, "hi": est + tk * se}

    def wald(self, ks: list[str]) -> tuple[float, float]:
        idx = [self.navn.index(k) for k in ks]
        b = self.b[idx]
        V = self.V[np.ix_(idx, idx)]
        try:
            F = float(b @ np.linalg.pinv(V) @ b) / len(idx)
        except np.linalg.LinAlgError:
            return np.nan, np.nan
        return F, float(stats.f.sf(F, len(idx), self.df))


def _koder(df: pd.DataFrame, kol: list[str] | str) -> np.ndarray:
    if isinstance(kol, str):
        kol = [kol]
    return df.groupby(kol, sort=False, observed=True).ngroup().to_numpy()


def _fjern_singletons(fe: list[np.ndarray], maske: np.ndarray) -> np.ndarray:
    while True:
        endret = False
        for c in fe:
            n = np.bincount(c[maske], minlength=c.max() + 1)
            ny = maske & (n[c] > 1)
            if ny.sum() < maske.sum():
                maske, endret = ny, True
        if not endret:
            return maske


def _demean(M: np.ndarray, fe: list[np.ndarray], w: np.ndarray, tol: float = 1e-9, maks: int = 500) -> np.ndarray:
    M = M.copy()
    if not fe:
        return M - (w @ M) / w.sum()
    sw = [np.bincount(c, weights=w) for c in fe]
    for _ in range(maks):
        storst = 0.0
        for c, s in zip(fe, sw):
            for j in range(M.shape[1]):
                m = np.bincount(c, weights=w * M[:, j]) / np.where(s > 0, s, 1)
                M[:, j] -= m[c]
                storst = max(storst, float(np.abs(m).max()))
        if storst < tol:
            break
    return M


def fe_ols(df: pd.DataFrame, y: str, X: list[str], fe: list[list[str] | str], w: str,
           klynge: list[list[str] | str], instrument: dict[str, str] | None = None) -> Resultat:
    """Y på X med faste effekter fe, vekter w og klynging på én eller to dimensjoner.

    instrument: {endogen: instrument} gir 2SLS (bare én endogen).
    """
    kol = [y] + X + ([*instrument.values()] if instrument else [])
    d = df[np.isfinite(df[kol].astype(float)).all(axis=1) & (df[w] > 0)].copy()
    fec = [_koder(d, f) for f in fe]
    maske = _fjern_singletons(fec, np.ones(len(d), bool)) if fec else np.ones(len(d), bool)
    d = d[maske]
    fec = [_koder(d, f) for f in fe]
    ww = d[w].to_numpy(float)
    Z = d[kol].to_numpy(float)
    Zt = _demean(Z, fec, ww)
    yt, Xt = Zt[:, 0], Zt[:, 1:1 + len(X)]
    if instrument:
        (endo, inst), = instrument.items()
        j = X.index(endo)
        zt = Zt[:, -1]
        andre = [k for k in range(len(X)) if k != j]
        Zm = np.column_stack([zt] + [Xt[:, k] for k in andre])
        pi = np.linalg.lstsq(Zm * np.sqrt(ww)[:, None], Xt[:, j] * np.sqrt(ww), rcond=None)[0]
        xhat = Zm @ pi
        # første trinn: t-verdi på instrumentet (vanlig, ikke klyngerobust), som indikasjon
        Xh = Xt.copy()
        Xh[:, j] = xhat
        Xreg = Xh
    else:
        Xreg = Xt
    B = (Xreg * ww[:, None]).T @ Xreg
    Binv = np.linalg.pinv(B)
    b = Binv @ ((Xreg * ww[:, None]).T @ yt)
    e = yt - Xt @ b
    n, k = Xreg.shape
    u = Xreg * (ww * e)[:, None]
    V = np.zeros((k, k))
    G = {}

    def meat(c: np.ndarray) -> tuple[np.ndarray, int]:
        g = int(c.max()) + 1
        S = np.zeros((g, k))
        np.add.at(S, c, u)
        return S.T @ S * g / max(g - 1, 1) * (n - 1) / max(n - k, 1), g

    navn_k = ["_".join(c) if isinstance(c, list) else c for c in klynge]
    koder = [_koder(d, c) for c in klynge]
    for nk, c in zip(navn_k, koder):
        M, g = meat(c)
        V += Binv @ M @ Binv
        G[nk] = g
    if len(koder) == 2:
        snitt = _koder(pd.DataFrame({"a": koder[0], "b": koder[1]}), ["a", "b"])
        M, _ = meat(snitt)
        V -= Binv @ M @ Binv
        ev, evec = np.linalg.eigh(V)
        if (ev < 0).any():
            V = evec @ np.diag(np.clip(ev, 0, None)) @ evec.T
    dfree = max(min(G.values()) - 1, 1)
    r = Resultat(X, b, V, n, G, dfree)
    if instrument:
        r.ekstra["forste_trinn_koef"] = float(pi[0])
        res1 = Xt[:, j] - xhat
        s2 = float((ww * res1 ** 2).sum() / max(n - Zm.shape[1], 1))
        var_pi = s2 * np.linalg.pinv((Zm * ww[:, None]).T @ Zm)[0, 0]
        r.ekstra["forste_trinn_F"] = float(pi[0] ** 2 / var_pi) if var_pi > 0 else np.nan
    return r
