"""Recompute every number used in docs/teori/working-paper.en.md.

Run: uv run --with numpy python -I skript/arbeidsnotat_tall.py
"""
import numpy as np

np.set_printoptions(precision=4, suppress=True)


def H(p):
    p = np.asarray(p, float).ravel()
    p = p[p > 1e-15]
    return float(-(p * np.log(p)).sum())


def sinkhorn(r, c, B, it=20000):
    """Max-entropy coupling with row sums r, column sums c, support B."""
    B = np.asarray(B, float)
    u = np.ones(len(r))
    v = np.ones(len(c))
    for _ in range(it):
        u = r / (B @ v)
        v = c / (B.T @ u)
    P = u[:, None] * B * v[None, :]
    assert np.allclose(P.sum(1), r, atol=1e-10) and np.allclose(P.sum(0), c, atol=1e-10)
    return P


def stage(P):
    """Return H_t, H_{t+1}, I_t, h_t, g_t, customer HHI for coupling P (rows=suppliers)."""
    r, c = P.sum(1), P.sum(0)
    Ht, Ht1, J = H(r), H(c), H(P)
    I = Ht + Ht1 - J
    h = Ht - I  # H(i_t | i_{t+1})
    g = Ht1 - I  # H(i_{t+1} | i_t)
    cond = P / c[None, :]  # supplier portfolio of each customer
    hhi_cust = float((c * (cond ** 2).sum(0)).sum())
    return dict(Ht=Ht, Ht1=Ht1, I=I, h=h, g=g, hhic=hhi_cust)


def binH(s):
    return H([s, 1 - s])


print("=== 2x2 example ===")
r = np.array([0.6, 0.4]); c = np.array([0.5, 0.5])
for name, B in [("open", np.ones((2, 2))), ("L2 refuses X", np.array([[1, 1], [0, 1]]))]:
    P = sinkhorn(r, c, B)
    s = stage(P)
    K = s["h"] + H(c)
    print(name, "P=", P.ravel(), {k: round(v, 3) for k, v in s.items()}, "K=%.3f e^K=%.2f" % (K, np.exp(K)))
    print("   e^-h1=%.3f  e^-h1/2=%.3f  Lerner stage1 (eps=2)=%.3f" % (np.exp(-s["h"]), np.exp(-s["h"]) / 2, s["hhic"] / 2))
    # Theorem 8 example (eps=2)
    exact = (s["hhic"] + 0.5) / 2
    stagebd = (np.exp(-s["h"]) + np.exp(-H(c))) / 2
    Kbd = (2 / 2) * np.exp(-K / 2)
    print("   Thm8: exact sum=%.3f stage bounds=%.3f K bound=%.3f" % (exact, stagebd, Kbd))
    # DKM purchase-weighted vs sales-weighted
    x = P / c[None, :]
    dkm = (c[None, :] * x).sum(1) / np.array([c[(P[j] > 0)].sum() for j in range(2)])
    sw = (P * x).sum(1) / P.sum(1)
    print("   DKM purchase-weighted s_j:", dkm.round(3), " sales-weighted:", sw.round(3),
          " check sum s_j*sw_j = hhic:", round(float((r * sw).sum()), 3))
    # Cournot-VHHI (Gans), no integration: eps*VHHI^C = HHI1 + HHI2 + sum q_ij^2
    vc = (r ** 2).sum() + (c ** 2).sum() + (P ** 2).sum()
    print("   eps*VHHI^C=%.3f  path HHI=%.3f" % (vc, (P ** 2).sum()))
    # Ulanowicz closed network, V=100
    V = 100.0
    nodes = 1 + 2 + 2 + 1
    T = np.zeros((nodes, nodes))
    T[0, 1:3] = V * r
    T[1:3, 3:5] = V * P
    T[3:5, 5] = V * c
    tst = T.sum()
    Ti, Tj = T.sum(1), T.sum(0)
    m = T > 0
    A = float((T[m] * np.log(T[m] * tst / (Ti[:, None] * Tj[None, :])[m])).sum())
    C = float(-(T[m] * np.log(T[m] / tst)).sum())
    Phi = C - A
    print("   Ulanowicz closed: TST=%.0f AMI=%.3f A=%.1f C=%.1f Phi=%.1f Phi/(2V)=%.3f" % (tst, A / tst, A, C, Phi, Phi / (2 * V)))

print("Lambda(0.4)=%.3f; used share=%.2f; -ln(0.8)=%.3f" % (binH(0.4), 0.423 / binH(0.4), -np.log(0.8)))

print("\n=== Three-stage chain (Sections 6.3, 10) ===")
s1 = np.array([.5, .3, .2]); s2 = np.array([.4, .3, .2, .1]); s3 = np.array([.4, .35, .25])
B1open = np.ones((3, 4)); B2open = np.ones((4, 3))
BA = B1open.copy(); BA[1:, 0] = 0            # distributor 1 buys only from raw 1
BB = B1open.copy(); BB[0, 2] = 0; BB[0, 3] = 0  # raw 1 refuses distributors 3, 4
s2D = np.array([.4, .3, .3])                  # distributors 3 and 4 merge
for name, B, d in [("open", B1open, s2), ("A", BA, s2), ("B", BB, s2), ("D merger", np.ones((3, 3)), s2D)]:
    P1 = sinkhorn(s1, d, B)
    P2 = sinkhorn(d, s3, np.ones((len(d), 3)))
    a, b = stage(P1), stage(P2)
    h3 = H(s3)
    K = a["h"] + b["h"] + h3
    hh = [a["hhic"], b["hhic"], (s3 ** 2).sum()]
    exact = sum(hh) / 2
    ent = (np.exp(-a["h"]) + np.exp(-b["h"]) + np.exp(-h3)) / 2
    Kb = 3 / 2 * np.exp(-K / 3)
    print("%-9s I1=%.3f h=(%.3f,%.3f,%.3f) K=%.3f e^K=%.1f custHHI1=%.3f exact=%.3f entbd=%.3f Kbd=%.3f" %
          (name, a["I"], a["h"], b["h"], h3, K, np.exp(K), a["hhic"], exact, ent, Kb))

print("\n=== Bottleneck table (Section 5.3), eps=2 ===")
for ns in [(3, 4), (2, 6), (12, 1), (4, 4, 4), (2, 8, 4)]:
    K = sum(np.log(n) for n in ns)
    exact = sum(1 / n for n in ns) / 2
    Kb = len(ns) / 2 * np.exp(-K / len(ns))
    print(ns, "K=%.3f exact=%.3f Kbound=%.3f" % (K, exact, Kb))

print("\n=== Grocery stage, Theorem 5 example ===")
g = np.array([.435, .292, .239, .033])
print("H=%.3f e^H=%.2f HHI=%.3f 1/HHI=%.2f HHI/2=%.3f e^-H/2=%.3f" % (H(g), np.exp(H(g)), (g**2).sum(), 1/(g**2).sum(), (g**2).sum()/2, np.exp(-H(g))/2))

print("\n=== Lambda table ===")
for nm, s in [("bakery", .01), ("Bunnpris", .033), ("Rema", .239), ("Coop", .292), ("NG", .435), ("merged", .5)]:
    L = binH(s)
    print("%-9s s=%.3f Lambda=%.3f 1-e^-L=%.2f" % (nm, s, L, 1 - np.exp(-L)))
ss = np.linspace(0.001, 0.999, 9999)
print("min Lambda/(4 ln2 s(1-s)) =", round(float((np.array([binH(x) for x in ss]) / (4*np.log(2)*ss*(1-ss))).min()), 4))

print("\n=== Gans examples 1 and 2, exclusive contract vs integration ===")
u = np.full(4, .25)


def gans_case(d, integ_col, mode):
    """mode: open | contract | integ. Integrated/exclusive downstream column integ_col buys only from upstream 0."""
    B = np.ones((4, len(d)))
    if mode != "open":
        B[1:, integ_col] = 0
    P = sinkhorn(u, d, B)
    st = stage(P)
    K = st["h"] + H(d)
    # contract VHHI (Gans Cor. 1): sum_i s_i max(s_i, sigma_i); integrated firm = upstream 0 + downstream integ_col
    if mode == "integ":
        sig = np.zeros(len(d)); sig[integ_col] = .25
        vhhi = float((d * np.maximum(d, sig)).sum())  # pure upstream firms have s=0
    else:
        vhhi = float((d ** 2).sum())
    # Cournot VHHI (Gans Prop. 2): sum sigma^2 + sum s^2 - sum_j q_jj s_j + sum_{i!=j} q_ij^2
    ext = P.copy()
    internal = 0.0
    if mode == "integ":
        internal = P[0, integ_col] * d[integ_col]
        ext[0, integ_col] = 0
    vc = (u ** 2).sum() + (d ** 2).sum() - internal + (ext ** 2).sum()
    # dHHI (Moresi-Salop RIO eq. 6) with PTR=0.5, margin ratio 0.3, no input foreclosure of rivals:
    # only the Chen term sum_R S_UR * mu * S_R * S_D, S_UR from pre-merger open coupling (=0.25)
    if mode == "integ":
        SD = d[integ_col]
        dhhi = 0.25 * 0.3 * SD * (1 - SD)
    else:
        dhhi = 0.0
    return K, st["hhic"], vhhi, vc, dhhi


for nm, d in [("Ex1", np.full(10, .1)), ("Ex2", np.r_[np.full(8, .1), .2])]:
    col = len(d) - 1
    res = {m: gans_case(d, col, m) for m in ["open", "contract", "integ"]}
    for m, (K, hc, vh, vc, dh) in res.items():
        print("%s %-8s K=%.3f custHHI=%.3f VHHI=%.0f eps*VHHI^C=%.3f dHHI=%.1f" % (nm, m, K, hc, vh * 1e4, vc, dh * 1e4))
    print("   dK=%.3f dVHHI(integ)=%.0f" % (res["integ"][0] - res["open"][0], (res["integ"][2] - res["open"][2]) * 1e4))

print("\n=== 2x2: L2 buys Y (merger), with and without refusal to X ===")
# Gans contract VHHI: firms L1 (sigma .6, s 0), L2+Y (sigma .4, s .5), X (sigma 0, s .5)
v = 0.5 * max(0.5, 0.4) + 0.5 * 0.5
print("contract VHHI after L2+Y merger=%.0f (before 5000)" % (v * 1e4))
# dHHI: PTR*S_D*S_F + S_UR*mu*S_R*S_D, S_D=.5 (Y), S_F=.5 (X), S_UR=.4
print("dHHI no refusal=%.0f; with refusal=%.0f" % (0.4 * 0.3 * .5 * .5 * 1e4, (0.5 * .5 * .5 + 0.4 * 0.3 * .5 * .5) * 1e4))

print("\n=== dHHI vs Lambda on silos (orders 2 and 1) ===")
print("Lambda(0.5)=%.3f, 4ln2*0.25=%.3f" % (binH(.5), 4*np.log(2)*.25))

print("\n=== Theorem 18 example ===")
for Ss in [np.array([.05, .30, .25, .30]), np.array([.60, .10, .10, .10])]:
    D = Ss / (Ss + (1 - Ss) ** 2)
    Phi = (Ss * D).sum()
    f = 0 if Ss[0] == .05 else 0
    rate = -Ss[f] * (1 - D[f]) / (1 - Phi)
    print("S=", Ss, "rate=%.3f fixed=%.3f" % (rate, -Ss[f]))

print("\n=== Threshold translation ===")
for hhi in [1000, 1500, 1800, 2000, 2500]:
    print(hhi, "eff=%.1f thr=%.3f" % (1e4 / hhi, np.log(1e4 / hhi)))
print("chain threshold T=3, HHI*=0.18: %.2f" % (3 * np.log(1 / .18)))

print("\n=== Merger of 1% + 1%: entropy fall vs HHI change ===")
# entropy fall from merging two 1% shares = 2*0.01*ln2 ... compare with dHHI
print("entropy fall=%.5f  dHHI=%.5f ratio=%.0f" % (2 * .01 * np.log(2), 2 * .01 * .01, 2 * .01 * np.log(2) / (2 * .01 * .01)))

print("\n=== Path HHI example (Section 3.4) ===")
r=np.array([.788,.212]); c=np.array([.786,.214])
for B in [np.ones((2,2)), np.array([[1,1],[1,0]])]:
    P=sinkhorn(r,c,B); s=stage(P); K=s["h"]+H(c)
    print("pathHHI=%.3f 1/=%.2f K=%.3f e^K=%.2f custHHI=%.3f epsVHHIC=%.3f"%((P**2).sum(),1/(P**2).sum(),K,np.exp(K),s["hhic"],(r**2).sum()+(c**2).sum()+(P**2).sum()))

print("\n=== Friction example (Section 7) ===")
F=np.array([[30,10,10],[5,15,10],[5,5,10]],float); P=F/F.sum()
anchors=[(0,0),(0,1),(1,1),(1,2),(2,2)]
a=np.zeros(3); b=np.zeros(3)
a[0]=0; b[0]=np.log(P[0,0])-a[0]; b[1]=np.log(P[0,1])-a[0]
a[1]=np.log(P[1,1])-b[1]; b[2]=np.log(P[1,2])-a[1]; a[2]=np.log(P[2,2])-b[2]
A=P*np.exp(-a[:,None]-b[None,:]); print(A.round(3))
cr=lambda M:(M[0,0]*M[2,2])/(M[0,2]*M[2,0]); print("cross-ratio P=%.3f A=%.3f"%(cr(P),cr(A)))
r,c=P.sum(1),P.sum(0); I=H(r)+H(c)-H(P); h=H(r)-I
print("h1=%.3f I1=%.3f H1=%.3f e^h=%.2f e^H=%.2f"%(h,I,H(r),np.exp(h),np.exp(H(r))))
