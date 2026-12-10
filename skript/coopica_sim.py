"""Coop/ICA (V2015-24): eksakt fusjonssimulering i multiprodukt-logit (aggregativ form).
Erstatter ΔK/α-tallene i case-notatet fra august 2026. Enheter: alpha*pris normalisert bort
via 1/alpha = p(1-sbar)/eps, med sbar = sum S_f^2 / sum S_f over andelene av total etterspørsel
(grunnlagsartikkelen tillegg B.2), regnet per S0.
Kjør: uv run --with numpy --with scipy python skript/coopica_sim.py"""
import numpy as np
from scipy.optimize import brentq

def x_of_A(T, A):
    g = lambda mu: T*np.exp(-mu) - A*(1 - 1/mu)
    mu = brentq(g, 1 + 1e-13, 300)
    return T*np.exp(-mu)

def eq(Ts):
    return brentq(lambda A: 1 + sum(x_of_A(T, A) for T in Ts) - A, 1 + 1e-9, 1e9)

def types(S, S0):
    A = 1/S0
    return [s*A*np.exp(1/(1 - s)) for s in S], A

# 2014-andeler (V2015-24 og bransjetall): NG, Coop, Rema, ICA, Bunnpris
inn = np.array([39.9, 22.9, 23.1, 10.4, 3.4]); inn = inn/inn.sum()
f_ng, f_bp = 50/553, 43/553          # butikkandeler som selges i tiltaket
M = 160.0                            # mrd. kr (2014)

def sbar_of(S0):
    """Tillegg B.2: sbar = sum S_f^2 / sum S_f, S_f = s_f (1 - S0), før fusjonen."""
    S = inn*(1 - S0)
    return (S**2).sum()/S.sum()

def scen(T, navn):
    NG, CO, RE, IC, BP = T
    if navn == 'uten tiltak':   return [NG, CO + IC, RE, BP]
    if navn == 'vedtaket':      return [NG + f_ng*IC, CO + (1 - f_ng - f_bp)*IC, RE, BP + f_bp*IC]
    if navn == 'Alt-A':         return [NG, CO + (1 - f_ng - f_bp)*IC, RE, BP + (f_ng + f_bp)*IC]
    if navn == 'Alt-B':         return [NG, CO + (1 - f_ng - f_bp)*IC, RE, BP, (f_ng + f_bp)*IC]
    if navn == 'exit':          return [NG, CO, RE, BP]
    if navn == 'konkurs':       # butikkene overtas proporsjonalt med de gjenværendes andeler
        w = np.array([inn[0], inn[1], inn[2], inn[4]]); w = w/w.sum()
        return [NG + w[0]*IC, CO + w[1]*IC, RE + w[2]*IC, BP + w[3]*IC]

res = {}
print("alpha*dCS per forbruker (nats); negativt = tap")
for S0 in [0.02, 0.10, 0.30]:
    T, A0 = types(inn*(1 - S0), S0)
    row = {}
    for n in ['uten tiltak', 'vedtaket', 'Alt-A', 'Alt-B', 'konkurs', 'exit']:
        Tp = scen(T, n); A1 = eq(Tp); row[n] = np.log(A1/A0)
    # kompenserende kostnadsreduksjon for Coop etter fusjonen (vedtaket): T_coop*phi
    Tp = scen(T, 'vedtaket')
    phi = brentq(lambda ph: eq([Tp[0], Tp[1]*ph] + Tp[2:]) - A0, 1, 1e6)
    row['lnphi'] = np.log(phi)
    row['sbar'] = sbar_of(S0)
    res[S0] = row
    print(f"S0={S0:4.2f}: " + "  ".join(f"{k} {v:+.4f}" for k, v in row.items() if k not in ('lnphi', 'sbar')) + f"  | ln(phi) {row['lnphi']:.4f}")

print("\nRemediebidrag: (vedtaket - uten tiltak)/(0 - uten tiltak)")
for S0, r in res.items():
    print(f"S0={S0:4.2f}: vedtaket {100*(r['vedtaket']-r['uten tiltak'])/(-r['uten tiltak']):.1f} %   Alt-A {100*(r['Alt-A']-r['uten tiltak'])/(-r['uten tiltak']):.1f} %   Alt-B {100*(r['Alt-B']-r['uten tiltak'])/(-r['uten tiltak']):.1f} %")

print("\nsbar per S0 (tillegg B.2): " + "  ".join(f"S0={S0:4.2f}: {r['sbar']:.3f}" for S0, r in res.items()))

print("\nVelferdstap, vedtaket (mrd. kr/år, 2014-kroner): dW = M/(1-S0) * (1-sbar)/eps * |alpha dCS|")
print("eps:      " + "  ".join(f"{e:>5}" for e in [2, 2.5, 3, 4]))
for S0, r in res.items():
    print(f"S0={S0:4.2f}: " + "  ".join(f"{M/(1-S0)*(1-r['sbar'])/e*(-r['vedtaket']):5.2f}" for e in [2, 2.5, 3, 4]))

print("\nKompenserende kostnadsreduksjon for Coop (andel av pris): ln(phi)*(1-sbar)/eps")
for S0, r in res.items():
    print(f"S0={S0:4.2f}: " + "  ".join(f"{100*r['lnphi']*(1-r['sbar'])/e:5.2f}%" for e in [2, 2.5, 3, 4]))

print("\nKap. 10: tap over 1 mrd. kr/år når eps er under")
for S0, r in res.items():
    print(f"S0={S0:4.2f}: eps < {M/(1-S0)*(1-r['sbar'])*(-r['vedtaket']):.1f}")
print("Kap. 10: kompenserende krav over dokumenterbare synergier når eps er under")
for syn in [0.02, 0.03, 0.05]:
    print(f"{100*syn:.0f} %: " + "  ".join(f"S0={S0:4.2f}: eps < {res[S0]['lnphi']*(1-res[S0]['sbar'])/syn:.1f}" for S0 in res))

hhi = lambda s: (np.asarray(s)/np.sum(s))**2
pre = inn; post = [inn[0]+f_ng*inn[3], inn[1]+(1-f_ng-f_bp)*inn[3], inn[2], inn[4]+f_bp*inn[3]]
print(f"\nHHI før {1e4*hhi(pre).sum():.0f}, etter vedtaket {1e4*hhi(post).sum():.0f}, endring {1e4*(hhi(post).sum()-hhi(pre).sum()):.0f} punkter")

print("\nKap. 8: friksjon A = exp(-eps/(1-sbar) * dp/p), sbar per S0 (tillegg B.2)")
print("            eps:  " + "  ".join(f"{e:>5}" for e in [2, 2.5, 4]))
for dp in [0.15, 0.05]:
    for S0, r in res.items():
        print(f"dp/p={100*dp:2.0f} %, S0={S0:4.2f}: " + "  ".join(f"{np.exp(-e/(1 - r['sbar'])*dp):5.3f}" for e in [2, 2.5, 4]))
