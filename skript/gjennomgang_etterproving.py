import numpy as np
from scipy.optimize import brentq
def H(p):
    p=np.asarray(p,float); p=p[p>0]; p=p/p.sum(); return -(p*np.log(p)).sum()

# ---------- multiprodukt-logit, aggregativ loesning (alpha=1, pris i enheter 1/alpha) ----------
def x_of_A(T,A):
    g=lambda mu: T*np.exp(-mu)-A*(1-1/mu)
    mu=brentq(g,1+1e-13,200); return T*np.exp(-mu),mu
def eq(Ts):
    f=lambda A: 1+sum(x_of_A(T,A)[0] for T in Ts)-A
    return brentq(f,1+1e-9,1e9)
def types(S,S0):
    A=1/S0; return [s*A*np.exp(1/(1-s)) for s in S],A

print("=== A. Coop/ICA: fusjon (butikkene bestaar) vs exit vs papirets dK/alpha ===")
inn=np.array([39.9,22.9,23.1,10.4,3.4])/99.7
dK=H(inn)-H([39.9,33.3,23.1,3.4])
print(f"dK eierskap (uten tiltak) = {dK:.3f} nats   (papiret: 0.207; med tiltak 0.192)")
for S0 in [0.02,0.05,0.10,0.20,0.30]:
    S=inn*(1-S0); T,A0=types(S,S0)
    Tm=[T[0],T[1]+T[3],T[2],T[4]]          # fusjon: typene legges sammen, sortimentet bestaar
    Am=eq(Tm); dCS_m=np.log(Am/A0)
    Te=[T[0],T[1],T[2],T[4]]               # exit: ICA forsvinner
    Ae=eq(Te); dCS_e=np.log(Ae/A0)
    print(f"S0={S0:4.2f}: fusjon dCS*alpha={dCS_m:+.4f} | exit dCS*alpha={dCS_e:+.4f} (fastpris ln(1-q)={np.log(1-S[3]):+.4f}) | papiret -dK={-0.192:+.3f}  => papir/fusjon={0.192/abs(dCS_m):.1f}x")

print("\n=== B. Skalering for smaa fusjoner: dH er 1. orden, velferdseffekt er 2. orden ===")
for s in [0.01,0.02,0.05,0.10,0.20]:
    S0=0.10; n=int(round((1-S0)/s)); S=np.full(n,(1-S0)/n); T,A0=types(S,S0)
    Tm=[T[0]+T[1]]+T[2:]; Am=eq(Tm)
    dH=H(S)-H(np.r_[S[0]+S[1],S[2:]]); dHHI=2*S[0]*S[1]
    print(f"to firma a {S[0]:.3f}: dH={dH:.4f}  dHHI={dHHI:.5f}  eksakt -dCS*alpha={-np.log(Am/A0):.5f}  dH/eksakt={dH/-np.log(Am/A0):6.1f}  dHHI/eksakt={dHHI/-np.log(Am/A0):5.2f}")


# ---- del 2 ----
import numpy as np, itertools
from scipy.optimize import brentq, minimize
np.random.seed(1)
def H(p):
    p=np.asarray(p,float).ravel(); p=p[p>0]; return -(p*np.log(p)).sum()
def sinkhorn(A,r,c,it=5000):
    u=np.ones(len(r)); v=np.ones(len(c))
    for _ in range(it):
        u=r/(A@v); v=c/(A.T@u)
    return u[:,None]*A*v[None,:]

print("=== C. dK_struct vs fastpris-lukkingstap -ln(1-q)  (scenario A i papiret) ===")
r=np.array([.5,.3,.2]); c=np.array([.5,.25,1/6,1/12])
P0=np.outer(r,c)                                   # aapent: uavhengig kobling
A=np.ones((3,4)); A[0,1:]=0                         # firma 1 nekter aa levere til distributoer 2-4
P1=sinkhorn(A+1e-300,r,c)
q=P0[0,1:].sum()
print(f"dK_struct = {H(P0)-H(P1):.4f}   -ln(1-q) = {-np.log(1-q):.4f}  (q={q:.3f})   forhold = {(H(P0)-H(P1))/-np.log(1-q):.2f}")
print("tilfeldige tilfeller: er dK_struct >= -ln(1-q) alltid?")
ok=True; ratios=[]
for _ in range(2000):
    n,m=np.random.randint(2,5),np.random.randint(2,5)
    P=np.random.dirichlet(np.ones(n*m)).reshape(n,m)   # vilkaarlig realisert kobling med stoette = lukket struktur
    mask=np.random.rand(n,m)<0.75
    P=P*mask; 
    if P.sum()==0 or (P.sum(0)==0).any() or (P.sum(1)==0).any(): continue
    P/=P.sum(); r_,c_=P.sum(1),P.sum(0); ind=np.outer(r_,c_)
    # K_struct under masken = maks entropi med disse marginalene paa stoetten
    Pm=sinkhorn(mask.astype(float)+1e-300,r_,c_,2000)
    if abs(Pm.sum(1)-r_).max()>1e-7: continue
    q_=ind[~mask].sum(); d=H(ind)-H(Pm)
    ratios.append(d/max(-np.log(1-q_),1e-12)); ok&=(d>=-np.log(1-q_)-1e-8)
print(f"  holder i alle {len(ratios)} tilfeller: {ok};  dK_struct/(-ln(1-q)): median {np.median(ratios):.2f}, maks {np.max(ratios):.1f}")

print("\n=== D. Er K_frict >= K_real garantert? ===")
r=c=np.array([.5,.5]); Afr=np.array([[1,.1],[.1,1]])
Pf=sinkhorn(Afr,r,c); Preal=np.outer(r,c)
print(f"K_frict={H(Pf):.3f}  K_real(uavhengig flyt)={H(Preal):.3f}  -> K_real > K_frict: {H(Preal)>H(Pf)}")

print("\n=== E. Renyi-2: kan 'totalkorrelasjonen' bli negativ? (subadditivitet) ===")
def H2(p): p=np.asarray(p).ravel(); return -np.log((p**2).sum())
worst=0;arg=None
for _ in range(200000):
    P=np.random.dirichlet(np.ones(4)*np.random.choice([0.2,0.5,1])).reshape(2,2)
    C2=H2(P.sum(1))+H2(P.sum(0))-H2(P)
    if C2<worst: worst,arg=C2,P
print(f"min C_2 funnet = {worst:.4f} for P=\n{np.round(arg,3)}")

print("\n=== F. Entropi bestemmer ikke markup: samme H, ulik HHI og ulik logit-markup ===")
def logit_markup(s,S0=0.1):
    s=np.asarray(s)*(1-S0); return (s/(1-s)).sum()/(1-S0)   # andelsvektet absolutt markup * alpha
a=np.array([.5,.25,.25]); Ha=H(a)
f=lambda t: H([t,t,1-2*t])-Ha
t=brentq(f,0.36,0.45); b=np.array([t,t,1-2*t])
for nm,s in [('a',a),('b',b)]:
    print(f"  {nm}={np.round(s,3)}  H={H(s):.4f}  HHI={np.sum(s**2):.4f}  Cournot-Lerner*eps={np.sum(s**2):.4f}  logit avg markup*alpha={logit_markup(s):.4f}")
# rangeringsreversering: H sier x mer konsentrert, HHI sier y
x=np.array([.60,.10,.10,.10,.10]); y=np.array([.46,.46,.04,.04])
print(f"  x={x}: H={H(x):.3f} HHI={np.sum(x**2):.3f} | y={y}: H={H(y):.3f} HHI={np.sum(y**2):.3f}")

print("\n=== G. Suksessiv Cournot (lineaer ettersp., n1 oppstroems, n2 nedstroems): samme e^K, ulik markup ===")
for n1,n2 in [(12,1),(1,12),(2,6),(6,2),(3,4),(4,3)]:
    ratio=n1/(n1+1)*n2/(n2+1)
    print(f"  (n1,n2)=({n1:2d},{n2:2d}) e^K={n1*n2:3d}  K={np.log(n1*n2):.3f}  kvantum/konkurranse={ratio:.3f}  prismargin (P-c)/(a-c)={1-ratio:.3f}  sum HHI_t={1/n1+1/n2:.3f}")
print("  vertikal integrasjon av (3,4)-kjeden uten lukking (ett ledd, dobbel marginalisering borte): margin =", round(1-4/5,3), "(K_struct uendret)")

print("\n=== H. Sti-HHI: multiplikativ under aapen tilgang ===")
s1=[.5,.3,.2]; s2=[.4,.3,.2,.1]; s3=[.4,.35,.25]
P=np.einsum('i,j,k->ijk',s1,s2,s3)
print(f"  sum p(w)^2 = {np.sum(P**2):.5f}  = prod HHI_t = {np.prod([np.sum(np.square(s)) for s in (s1,s2,s3)]):.5f};  1/sti-HHI = {1/np.sum(P**2):.1f} effektive veier (Shannon e^K = {np.exp(H(P)):.1f})")
