"""Fusjonssimulering på ett ledd: Cournot (konstant elastisitet), multiprodukt-logit-Bertrand
og CES-Bertrand, begge med utenforalternativ. Referanse for regnemotoren (grunnlagsartikkelen,
tillegg B). Rotfinning skjer med egen bisection, slik motoren skal gjøre det uten numeriske
biblioteker; scipy brukes bare til å kontrollere den.

Kjør: uv run --with numpy --with scipy python skript/fusjonssimulering.py

Del 1: eksemplene i tillegg B.4 (tallene motoren testes mot).
Del 2: Coop/ICA, tabellene i kap. 9 og 10 i docs/caser/Coop-ICA_K-analyse.md.
Del 3: kontroll av sats 17 og 18 (lukking med prisrespons) og av den lukkede formen for
       kompenserende kostnadsreduksjon.
"""
import math
import numpy as np
from scipy.optimize import brentq


def bisect(f, lo, hi, tol=1e-14, maxit=300):
    """Rot for en strengt avtakende f med f(lo) > 0 > f(hi)."""
    for _ in range(maxit):
        mid = 0.5 * (lo + hi)
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
        if hi - lo <= tol * max(1.0, abs(mid)):
            break
    return 0.5 * (lo + hi)


# ---------------------------------------------------------------- Cournot, konstant elastisitet
def cournot_merger(s, eps, a, b, M, cost_cut=0.0):
    """Andeler s (summerer til 1), markedselastisitet eps, fusjon av a og b.
    P0 = 1, Q0 = 1, marginalkostnad c_i = 1 - s_i/eps. Fusjonert kostnad: min(c_a, c_b) - cost_cut."""
    n = len(s)
    if min(eps - si for si in s) <= 0:
        raise ValueError("krever s_i < eps for alle i")
    c = [1 - si / eps for si in s]
    post = [c[i] for i in range(n) if i not in (a, b)] + [min(c[a], c[b]) - cost_cut]
    # aktiv mengde: P = sum(c) / (k - 1/eps); dropp dyreste til alle c_i < P
    post.sort()
    while True:
        k = len(post)
        if k - 1 / eps <= 0:
            raise ValueError("ingen likevekt: k <= 1/eps")
        P1 = sum(post) / (k - 1 / eps)
        if post[-1] < P1:
            break
        post.pop()
    dP = P1 - 1
    if abs(eps - 1) < 1e-12:
        loss = M * math.log(P1)
    else:
        loss = M * (P1 ** (1 - eps) - 1) / (1 - eps)
    dc_star = min(s[a], s[b]) / eps          # kompenserende kostnadsreduksjon, andel av P0
    return dict(P1=P1, dP=dP, loss=loss, dc_star=dc_star,
                dP_closed=min(s[a], s[b]) / (eps * (n - 1) - 1))


# ---------------------------------------------------------------- multiprodukt-logit (alpha = 1)
def logit_mu(T, A):
    """Normalisert markup mu = alpha*(p - c) løser T e^-mu = A (1 - 1/mu), mu > 1."""
    lT, lA = math.log(T), math.log(A)
    f = lambda mu: lT - mu - lA - math.log(1 - 1 / mu)
    hi = max(2.0, lT - lA + math.log(2) + 1)
    return bisect(f, 1.0, hi)


def logit_x(T, A):
    return T * math.exp(-logit_mu(T, A))


def logit_eq(Ts):
    """Aggregatet A løser sum_f s_f(A) + 1/A = 1, s_f(A) = 1 - 1/mu_f(A). Strengt avtakende."""
    g = lambda A: sum(1 - 1 / logit_mu(T, A) for T in Ts) + 1 / A - 1
    return bisect(g, 1.0, 1 + sum(Ts) / math.e)


def logit_types(S, S0):
    """S: andeler av total etterspørsel (inkl. utenforalternativet), S0 = 1 - sum(S)."""
    A = 1 / S0
    return [Sf * A * math.exp(1 / (1 - Sf)) for Sf in S], A


def logit_comp_phi(Ts_post, m, A0):
    """Faktor phi på type m som holder A = A0 (lukket form: de andres x avhenger bare av A)."""
    x_m = A0 - 1 - sum(logit_x(T, A0) for i, T in enumerate(Ts_post) if i != m)
    if x_m <= 0:
        return float("inf")
    S_m = x_m / A0
    return x_m * math.exp(1 / (1 - S_m)) / Ts_post[m]


def logit_merger(s_inside, S0, eps, a, b, M, sbar=None):
    S = [si * (1 - S0) for si in s_inside]
    if sbar is None:
        sbar = sum(x * x for x in S) / sum(S)
    k = (1 - sbar) / eps                     # (1/alpha) / pbar
    T, A0 = logit_types(S, S0)
    mu0 = [1 / (1 - Sf) for Sf in S]
    rest = [i for i in range(len(S)) if i not in (a, b)]
    Tp = [T[i] for i in rest] + [T[a] + T[b]]
    A1 = logit_eq(Tp)
    mu1 = [logit_mu(Tf, A1) for Tf in Tp]
    S1 = [1 - 1 / m for m in mu1]
    dp = {i: (mu1[j] - mu0[i]) * k for j, i in enumerate(rest)}
    dp[a] = (mu1[-1] - mu0[a]) * k
    dp[b] = (mu1[-1] - mu0[b]) * k
    dp_avg = sum(s_inside[i] * dp[i] for i in range(len(S)))
    aCS = math.log(A1 / A0)
    phi = logit_comp_phi(Tp, len(Tp) - 1, A0)
    return dict(sbar=sbar, A0=A0, A1=A1, aCS=aCS, loss=-M / (1 - S0) * k * aCS,
                dp=dp, dp_avg=dp_avg, S1=S1, phi=phi, dc_star=math.log(phi) * k,
                dHHI=2 * S[a] * S[b])


# ---------------------------------------------------------------- CES-Bertrand (H0 = 1)
def ces_S(T, H, sig):
    """Andel S i (0,1) løser T [(sig-1)(1-S)/(sig-(sig-1)S)]^(sig-1) = H S."""
    lT, lH = math.log(T), math.log(H)
    f = lambda S: (lT + (sig - 1) * (math.log(sig - 1) + math.log(1 - S) - math.log(sig - (sig - 1) * S))
                   - lH - math.log(S))
    return bisect(f, 0.0, 1.0, tol=1e-15)


def ces_L(S, sig):
    return 1 / (sig - (sig - 1) * S)


def ces_eq(Ts, sig):
    g = lambda H: sum(ces_S(T, H, sig) for T in Ts) + 1 / H - 1
    return bisect(g, 1.0, 1 + sum(Ts) * ((sig - 1) / sig) ** (sig - 1))


def ces_types(S, S0, sig):
    H = 1 / S0
    return [Sf * H / (1 - ces_L(Sf, sig)) ** (sig - 1) for Sf in S], H


def ces_merger(s_inside, S0, sig, a, b, M):
    S = [si * (1 - S0) for si in s_inside]
    T, H0 = ces_types(S, S0, sig)
    L0 = [ces_L(Sf, sig) for Sf in S]
    rest = [i for i in range(len(S)) if i not in (a, b)]
    Tp = [T[i] for i in rest] + [T[a] + T[b]]
    H1 = ces_eq(Tp, sig)
    S1 = [ces_S(Tf, H1, sig) for Tf in Tp]
    L1 = [ces_L(x, sig) for x in S1]
    dp = {i: (1 - L0[i]) / (1 - L1[j]) - 1 for j, i in enumerate(rest)}   # relativ prisendring
    dp[a] = (1 - L0[a]) / (1 - L1[-1]) - 1
    dp[b] = (1 - L0[b]) / (1 - L1[-1]) - 1
    dp_avg = sum(s_inside[i] * dp[i] for i in range(len(S)))
    Y = M / (1 - S0)
    lnV = math.log(H1 / H0)                  # (sig-1) * endring i ln nytte
    cv = Y * ((H0 / H1) ** (1 / (sig - 1)) - 1)
    # kompenserende: H = H0 krever S_m = S_a + S_b
    Sm = S[a] + S[b]
    Tstar = H0 * Sm / (1 - ces_L(Sm, sig)) ** (sig - 1)
    phi = Tstar / (T[a] + T[b])
    delta = 1 - phi ** (-1 / (sig - 1))      # andel av marginalkostnaden
    return dict(H0=H0, H1=H1, lnV=lnV, loss=cv, dp=dp, dp_avg=dp_avg, S1=S1, phi=phi, delta=delta)


def f3(x):
    return f"{x:.3f}"


def main():
    s = [0.40, 0.30, 0.20, 0.10]
    a, b, M = 2, 3, 1000.0
    print("=" * 78)
    print("DEL 1. Eksempler i tillegg B.4: andeler 40/30/20/10 %, fusjon av aktør 3 og 4, M = 1000 mill. kr")
    print("=" * 78)

    r = cournot_merger(s, 2.0, a, b, M)
    print("\nB.4.1 Cournot, konstant elastisitet, eps = 2")
    print(f"  P1/P0 - 1          = {r['dP']:.5f}   (lukket form s_min/(eps(n-1)-1) = {r['dP_closed']:.5f})")
    print(f"  tap i konsumentoverskudd = {r['loss']:.3f} mill. kr")
    print(f"  kompenserende kostnadsreduksjon = {r['dc_star']:.5f} av P0")
    # kontroll: med kostnadsreduksjonen er prisen uendret
    r2 = cournot_merger(s, 2.0, a, b, M, cost_cut=r['dc_star'])
    print(f"  kontroll: pris med kostnadsreduksjon = {r2['P1']:.12f}")
    assert abs(r2['P1'] - 1) < 1e-12

    r = logit_merger(s, 0.10, 2.0, a, b, M)
    print("\nB.4.2 Multiprodukt-logit, S0 = 0,10, eps = 2")
    print(f"  sbar = {r['sbar']:.5f}, A0 = {r['A0']:.5f}, A1 = {r['A1']:.5f}")
    print(f"  alpha*dCS = {r['aCS']:.5f}   (Nocke-Schutz -dHHI = {-r['dHHI']:.5f})")
    print("  prisendring, andel av snittpris: " + ", ".join(f"aktør {i+1}: {r['dp'][i]:.5f}" for i in range(4)))
    print(f"  andelsvektet prisendring = {r['dp_avg']:.5f}")
    print("  andeler etter (av total), aktør 1, 2, fusjonert: " + ", ".join(f"{x:.5f}" for x in r['S1']))
    print(f"  tap = {r['loss']:.3f} mill. kr")
    print(f"  phi = {r['phi']:.5f}, kompenserende kostnadsreduksjon = {r['dc_star']:.5f} av snittpris")

    r = ces_merger(s, 0.10, 3.0, a, b, M)
    print("\nB.4.3 CES-Bertrand, S0 = 0,10, sigma = 3")
    print(f"  H0 = {r['H0']:.5f}, H1 = {r['H1']:.5f}, (sigma-1)*dlnV = {r['lnV']:.5f}")
    print("  relativ prisendring: " + ", ".join(f"aktør {i+1}: {r['dp'][i]:.5f}" for i in range(4)))
    print(f"  andelsvektet prisendring = {r['dp_avg']:.5f}")
    print("  andeler etter (av total), aktør 1, 2, fusjonert: " + ", ".join(f"{x:.5f}" for x in r['S1']))
    print(f"  tap (kompenserende variasjon) = {r['loss']:.3f} mill. kr")
    print(f"  phi = {r['phi']:.5f}, kompenserende kostnadsreduksjon = {r['delta']:.5f} av marginalkostnaden")

    # ------------------------------------------------------------ Coop/ICA
    print("\n" + "=" * 78)
    print("DEL 2. Coop/ICA (kap. 9 og 10 i casen)")
    print("=" * 78)
    inn = np.array([39.9, 22.9, 23.1, 10.4, 3.4]); inn = inn / inn.sum()   # NG, Coop, Rema, ICA, BP
    f_ng, f_bp = 50 / 553, 43 / 553
    Mc = 160.0

    def scen(T, navn):
        NG, CO, RE, IC, BP = T
        if navn == 'uten tiltak':
            return [NG, CO + IC, RE, BP]
        if navn == 'vedtaket':
            return [NG + f_ng * IC, CO + (1 - f_ng - f_bp) * IC, RE, BP + f_bp * IC]
        if navn == 'Alt-A':
            return [NG, CO + (1 - f_ng - f_bp) * IC, RE, BP + (f_ng + f_bp) * IC]
        if navn == 'Alt-B':
            return [NG, CO + (1 - f_ng - f_bp) * IC, RE, BP, (f_ng + f_bp) * IC]
        if navn == 'konkurs':
            w = np.array([inn[0], inn[1], inn[2], inn[4]]); w = w / w.sum()
            return [NG + w[0] * IC, CO + w[1] * IC, RE + w[2] * IC, BP + w[3] * IC]
        if navn == 'exit':
            return [NG, CO, RE, BP]

    navn = ['uten tiltak', 'vedtaket', 'Alt-A', 'Alt-B', 'konkurs', 'exit']
    res = {}
    for S0 in [0.02, 0.10, 0.30]:
        T, A0 = logit_types(list(inn * (1 - S0)), S0)
        row = {n: math.log(logit_eq(scen(T, n)) / A0) for n in navn}
        Tp = scen(T, 'vedtaket')
        row['lnphi'] = math.log(logit_comp_phi(Tp, 1, A0))
        S = inn * (1 - S0)
        row['sbar'] = float((S ** 2).sum() / S.sum())   # tillegg B.2, per S0
        # kontroll mot scipy (samme oppsett som coopica_sim.py)
        def eq_sp(Ts):
            def x(Tf, A):
                mu = brentq(lambda m: Tf * np.exp(-m) - A * (1 - 1 / m), 1 + 1e-13, 300)
                return Tf * np.exp(-mu)
            return brentq(lambda A: 1 + sum(x(Tf, A) for Tf in Ts) - A, 1 + 1e-9, 1e9)
        assert abs(math.log(eq_sp(Tp) / A0) - row['vedtaket']) < 1e-9
        phi_sp = brentq(lambda ph: eq_sp([Tp[0], Tp[1] * ph] + Tp[2:]) - A0, 1, 1e6)
        assert abs(math.log(phi_sp) - row['lnphi']) < 1e-8
        res[S0] = row

    print("\nalpha*dCS per forbruker (nats):")
    print(f"  {'scenario':<12}" + "".join(f"  S0={S0:4.2f}" for S0 in res))
    for n in navn:
        print(f"  {n:<12}" + "".join(f"  {res[S0][n]:+8.3f}" for S0 in res))
    print("\nRemediebidrag (vedtaket, Alt-A, Alt-B) i prosent av skaden uten tiltak:")
    for S0, row in res.items():
        u = row['uten tiltak']
        print(f"  S0={S0:4.2f}: " + "  ".join(f"{n} {100 * (row[n] - u) / -u:5.1f} %" for n in ['vedtaket', 'Alt-A', 'Alt-B']))
    print("\nsbar = sum S_f^2 / sum S_f (tillegg B.2): " + "  ".join(f"S0={S0:4.2f}: {row['sbar']:.3f}" for S0, row in res.items()))
    eps_list = [2, 2.5, 3, 4]
    print("\nVelferdstap ved vedtaket (mrd. kr/år) = M/(1-S0) * (1-sbar)/eps * |alpha dCS|")
    print("  eps:     " + "".join(f"{e:>7}" for e in eps_list))
    for S0, row in res.items():
        print(f"  S0={S0:4.2f}: " + "".join(f"{Mc / (1 - S0) * (1 - row['sbar']) / e * -row['vedtaket']:7.1f}" for e in eps_list))
    print("\nKompenserende kostnadsreduksjon for Coop (andel av pris) = ln(phi) (1-sbar)/eps")
    for S0, row in res.items():
        print(f"  S0={S0:4.2f}: " + "".join(f"{100 * row['lnphi'] * (1 - row['sbar']) / e:6.1f}%" for e in eps_list))
    print("\nKap. 10: tap over 1 mrd. kr/år når eps er under")
    for S0, row in res.items():
        print(f"  S0={S0:4.2f}: eps < {Mc / (1 - S0) * (1 - row['sbar']) * -row['vedtaket'] / 1.0:.1f}")
    print("Kap. 10: kompenserende krav over dokumenterbare synergier når eps er under")
    for syn in [0.02, 0.03, 0.05]:
        print(f"  {100 * syn:.0f} %: " + "  ".join(f"S0={S0:4.2f}: eps < {res[S0]['lnphi'] * (1 - res[S0]['sbar']) / syn:.1f}" for S0 in res))

    # ------------------------------------------------------------ kontroller
    print("\n" + "=" * 78)
    print("DEL 3. Kontroller")
    print("=" * 78)
    rng = np.random.default_rng(7)
    worst_l, worst_c, n_ok = -1e9, -1e9, 0
    for _ in range(400):
        n = rng.integers(2, 7)
        S0 = rng.uniform(0.02, 0.5)
        S = list(rng.dirichlet(np.ones(n)) * (1 - S0))
        j = int(rng.integers(n))
        T, A0 = logit_types(S, S0)
        A1 = logit_eq([T[i] for i in range(n) if i != j])
        worst_l = max(worst_l, math.log(A1 / A0) - math.log(1 - S[j]))
        sig = rng.uniform(1.5, 6)
        Tc, H0 = ces_types(S, S0, sig)
        H1 = ces_eq([Tc[i] for i in range(n) if i != j], sig)
        worst_c = max(worst_c, math.log(H1 / H0) - math.log(1 - S[j]))
        n_ok += 1
    print(f"Sats 17, {n_ok} tilfeldige tilfeller: maks [ln(etter/før) - ln(1-q)]  logit {worst_l:.2e}, CES {worst_c:.2e}  (skal være < 0)")
    assert worst_l < 0 and worst_c < 0

    print("\nSats 18, delvis lukking av andel tau av typen til aktør f (logit, S0 = 0,10):")
    for S in ([0.05, 0.30, 0.25, 0.30], [0.60, 0.10, 0.10, 0.10]):
        T, A0 = logit_types(S, 0.10)
        Sf = S[0]
        for tau in [0.01, 0.5]:
            A1 = logit_eq([(1 - tau) * T[0]] + T[1:])
            fast = math.log(1 - tau * Sf)
            print(f"  S_f = {Sf:.2f}, tau = {tau:.2f}: alpha dCS = {math.log(A1 / A0):+.5f}, fastpris ln(1 - tau S_f) = {fast:+.5f}")
        D = [x / (x + (1 - x) ** 2) for x in S]
        Phi = sum(x * d for x, d in zip(S, D))
        formel = -Sf * (1 - D[0]) / (1 - Phi)
        h = 1e-6
        num = math.log(logit_eq([(1 - h) * T[0]] + T[1:]) / A0) / h
        print(f"    marginalformel -S_f(1-D_f)/(1-Phi) = {formel:.5f}, numerisk = {num:.5f}")
        assert abs(formel - num) < 1e-4

    print("\nLukket form for kompenserende faktor (logit) mot rotfinning:")
    S = [0.36, 0.27, 0.18, 0.09]
    T, A0 = logit_types(S, 0.10)
    Tp = [T[0], T[1], T[2] + T[3]]
    phi_c = logit_comp_phi(Tp, 2, A0)
    phi_r = bisect(lambda ph: A0 - logit_eq([T[0], T[1], Tp[2] * ph]), 1.0, 100.0)
    print(f"  lukket form {phi_c:.10f}, rotfinning {phi_r:.10f}")
    assert abs(phi_c - phi_r) < 1e-8
    print("\nAlle kontroller bestått.")


if __name__ == "__main__":
    main()
