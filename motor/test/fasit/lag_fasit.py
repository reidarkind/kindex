"""Lager fasit.json for motorens sammenligning med Python-referansen.

Uavhengig av motoren: døde lenker med lineær optimering (scipy linprog, som
skript/dode_lenker_test.py), koblingen med Sinkhorn på B (som skript/grunnlagsartikkel_eksempler.py),
og målene h, I, g, kundemøtt og kjøper-HHI regnet direkte fra koblingen.

Kjør fra repo-roten:  uv run --with numpy --with scipy python motor/test/fasit/lag_fasit.py
"""
import json, pathlib
import numpy as np
from scipy.optimize import linprog

rng = np.random.default_rng(2026)

def H(p):
    p = np.asarray(p, float).ravel(); p = p[p > 1e-300]; return float(-(p * np.log(p)).sum())

def lp_maks(A, r, c, i, j):
    n, m = A.shape; idx = [(a, b) for a in range(n) for b in range(m) if A[a, b] > 0]
    Aeq = np.zeros((n + m, len(idx)))
    for k, (a, b) in enumerate(idx): Aeq[a, k] = 1; Aeq[n + b, k] = 1
    obj = np.zeros(len(idx)); obj[idx.index((i, j))] = -1
    res = linprog(obj, A_eq=Aeq, b_eq=np.r_[r, c], bounds=(0, None), method='highs')
    return -res.fun

def sinkhorn(B, r, c, it=200000, tol=1e-14):
    u = np.ones(len(r)); v = np.ones(len(c))
    for _ in range(it):
        u = r / (B @ v); v = c / (B.T @ u)
        if np.abs(u * (B @ v) - r).max() < tol: break
    return u[:, None] * B * v[None, :]

def par(r, c, A):
    dode = []
    B = A.copy()
    for i in range(len(r)):
        for j in range(len(c)):
            if A[i, j] > 0 and lp_maks(A, r, c, i, j) < 1e-9:
                dode.append([i, j]); B[i, j] = 0
    P = sinkhorn(B, r, c)
    HP, Hr, Hc = H(P), H(r), H(c)
    hk = float(sum((P[:, j] ** 2).sum() / c[j] for j in range(len(c))))
    hb = float(sum((P[i, :] ** 2).sum() / r[i] for i in range(len(r))))
    return dict(dode=dode, P=P.tolist(), h=HP - Hc, I=Hr + Hc - HP, g=HP - Hr, hhiKunde=hk, hhiKjoper=hb)

def tilfelle(n, m, hemmet):
    A = (rng.random((n, m)) < 0.65).astype(float)
    for i in range(n):
        if A[i].sum() == 0: A[i, rng.integers(m)] = 1
    for j in range(m):
        if A[:, j].sum() == 0: A[rng.integers(n), j] = 1
    Q = A * (rng.random((n, m)) < 0.75) * rng.integers(1, 4, (n, m))
    for i in range(n):
        if Q[i].sum() == 0: j = np.flatnonzero(A[i])[0]; Q[i, j] = 1
    for j in range(m):
        if Q[:, j].sum() == 0: i = np.flatnonzero(A[:, j])[0]; Q[i, j] = 1
    Q = Q / Q.sum()
    if hemmet:
        A = A * np.where(rng.random((n, m)) < 0.4, 0.1 + 0.8 * rng.random((n, m)), 1.0)
    return Q.sum(1), Q.sum(0), A

tilfeller = []
for k in range(60):
    n, m = int(rng.integers(2, 7)), int(rng.integers(2, 7))
    r, c, A = tilfelle(n, m, hemmet=(k % 3 == 0))
    tilfeller.append(dict(r=r.tolist(), c=c.tolist(), A=A.tolist(), **par(r, c, A)))

ut = pathlib.Path(__file__).with_name('fasit.json')
ut.write_text(json.dumps(dict(kilde='motor/test/fasit/lag_fasit.py (numpy, scipy)', tilfeller=tilfeller)))
print(f'skrev {len(tilfeller)} tilfeller til {ut}; døde lenker totalt: {sum(len(t["dode"]) for t in tilfeller)}')
