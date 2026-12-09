import numpy as np
np.set_printoptions(precision=4, suppress=True)
def H(p):
    p=np.asarray(p,float).ravel(); p=p[p>1e-15]; return -(p*np.log(p)).sum()
def sink(A,r,c,it=20000):
    u=np.ones(len(r)); v=np.ones(len(c))
    for _ in range(it):
        u=r/(A@v); v=c/(A.T@u)
    return u[:,None]*A*v[None,:]
def stage(P):
    """P[i,j]: oppstroms i -> kunde j. Returnerer h=H(i|j), e^-h, kundemoett HHI, I"""
    c=P.sum(0); r=P.sum(1)
    h=H(P)-H(c); I=H(r)+H(c)-H(P)
    hc=sum(c[j]*((P[:,j]/c[j])**2).sum() for j in range(len(c)) if c[j]>0)
    return h,np.exp(-h),hc,I
s1=np.array([.5,.3,.2]); s2=np.array([.4,.3,.2,.1]); s3=np.array([.4,.35,.25])
eps=2.0
def rapport(navn,A12,A23,s2_=s2):
    P12=sink(A12+1e-300,s1,s2_); P23=sink(A23+1e-300,s2_,s3)
    h1,e1,c1,I1=stage(P12); h2,e2,c2,I2=stage(P23); h3=H(s3); e3=np.exp(-h3); c3=(s3**2).sum()
    K=h1+h2+h3
    print(f"{navn}: K={K:.3f} e^K={np.exp(K):.1f} | h=({h1:.3f},{h2:.3f},{h3:.3f}) I=({I1:.3f},{I2:.3f}) | e^-h=({e1:.3f},{e2:.3f},{e3:.3f}) | HHI_kunde=({c1:.3f},{c2:.3f},{c3:.3f}) | sum Lerner (Cournot, eps=2): eksakt {(c1+c2+c3)/eps:.3f} >= entropigrense {(e1+e2+e3)/eps:.3f} >= K-grense {3*np.exp(-K/3)/eps:.3f}")
    return P12,P23
O12=np.ones((3,4)); O23=np.ones((4,3))
rapport("0 aapen        ",O12,O23)
A=O12.copy(); A[1:,0]=0     # distributoer 1 kjoeper kun fra raavarefirma 1 (eksklusivt innkjoep)
P12,_=rapport("A eksklusiv    ",A,O23); print("   kobling A:\n",P12)
B=O12.copy(); B[0,2:]=0     # raavarefirma 1 nekter aa levere til distributoer 3 og 4
P12,_=rapport("B leveringsnekt",B,O23); print("   kobling B:\n",P12)
C=O23.copy(); C[1,1:]=0; C[[0,2,3],0]=0   # distributoer 2 <-> detaljist 1 gjensidig eksklusivt? (0.3 vs 0.4: ikke gjennomfoerbart)
s2m=np.array([.4,.3,.3])    # horisontal fusjon distributoer 3+4
P12=sink(np.ones((3,3)),s1,s2m); P23=sink(np.ones((3,3)),s2m,s3)
h1,e1,c1,I1=stage(P12); h2,e2,c2,I2=stage(P23); h3=H(s3)
print(f"D fusjon 3+4   : K={h1+h2+h3:.3f} | h2={h2:.3f} (foer 1.280) dH={1.2799-h2:.3f} | HHI2={c2:.3f} (foer 0.300) dHHI={c2-0.30:.3f}")

print("\n--- Orden 2 er ikke monoton under lukking ---")
r=np.array([.212,.788]); c=np.array([.214,.786])
Pa=np.outer(r,c); Pb=np.array([[0,.212],[.214,.574]])
print(f"aapen: sti-HHI={np.sum(Pa**2):.4f} K={H(Pa):.4f} | liten-liten stengt: sti-HHI={np.sum(Pb**2):.4f} K={H(Pb):.4f}")

print("\n--- Intervall ved ufullstendige andeler (dagligvare 2024: NG 43.5, Coop 29.2, Rema 23.9, Bunnpris 3.3) ---")
full=np.array([.435,.292,.239,.033]); full=full/full.sum()
for k in [2,3]:
    obs=full[:k]; rr=1-obs.sum(); m=min(obs.min(),rr)
    lo=(obs**2).sum(); hi=lo+m*rr
    print(f"observerer {k} stoerste (dekning {obs.sum():.3f}): HHI i [{lo:.4f}, {hi:.4f}]  bredde {hi-lo:.4f}  (sann {np.sum(full**2):.4f});  entropi nedre = {H(obs)+rr*np.log(1/m):.3f} (sann {H(full):.3f})")

print("\n--- Suksessiv Cournot: K-grense vs eksakt, lineaer: margin=1-prod n/(n+1); isoelastisk eps=2: ln(P/c) ---")
for n in [(3,4),(2,6),(12,1),(4,4,4),(2,8,4)]:
    K=np.log(np.prod(n)); T=len(n)
    lnPc=-sum(np.log(1-1/(k*eps)) for k in n) if min(n)*eps>1 else float('inf')
    print(f"n={n}: K={K:.3f}  sum HHI/eps={sum(1/k for k in n)/eps:.3f}  K-grense T e^(-K/T)/eps={T*np.exp(-K/T)/eps:.3f}  ln(P/c)={lnPc:.3f}")
print("\n--- Logit og CES: snittmarkup mot m(HHI) og m(e^-H) ---")
for s in [np.array([.5,.3,.2]),np.array([.72]+[.028]*10)]:
    hh=(s**2).sum(); eH=np.exp(-H(s)); sig=4
    print(f"s={np.round(s[:3],3)}..: HHI={hh:.3f} e^-H={eH:.3f} | logit a*mu: snitt {np.sum(s/(1-s)):.3f} >= {1/(1-hh):.3f} >= {1/(1-eH):.3f} | CES(sigma=4) Lerner: snitt {np.sum(s/(sig-(sig-1)*s)):.3f} >= {1/(sig-(sig-1)*hh):.3f} >= {1/(sig-(sig-1)*eH):.3f} | Cournot*eps: {hh:.3f} >= {eH:.3f}")

print("\n--- Scenario D, sum Lerner (eps=2) ---")
eks=(c1+c2+(s3**2).sum())/eps; ent=(np.exp(-h1)+np.exp(-h2)+np.exp(-h3))/eps; Kd=h1+h2+h3
print(f"eksakt {eks:.3f} >= entropigrense {ent:.3f} >= K-grense {3*np.exp(-Kd/3)/eps:.3f}  e^K={np.exp(Kd):.1f}")
print("\n--- Del 6.4: scenario A som oppkjoep (internleveranse uten margin) ---")
PA=sink(A+1e-300,s1,s2); col=PA[:,1]/PA[:,1].sum()
print(f"rivalenes kundemoette HHI = {(col**2).sum():.3f}; snittmargin foer {0.38/eps:.3f}, etter {0.6*(col**2).sum()/eps:.3f}; masse paa stengte lenker = {s2[0]*(s1[1]+s1[2]):.2f}")

print("\n--- Del 7.4: friksjon fra observerte stroemmer (ankre i et utspennende tre) ---")
F=np.array([[30,10,10],[5,15,10],[5,5,10.]]); P=F/F.sum()
anker=[(0,0),(0,1),(1,1),(1,2),(2,2)]
a=np.full(3,np.nan); b=np.full(3,np.nan); a[0]=0.0
while np.isnan(a).any() or np.isnan(b).any():
    for i,j in anker:
        if np.isnan(b[j]) and not np.isnan(a[i]): b[j]=np.log(P[i,j])-a[i]
        if np.isnan(a[i]) and not np.isnan(b[j]): a[i]=np.log(P[i,j])-b[j]
Ahat=P*np.exp(-a)[:,None]*np.exp(-b)[None,:]
print("A-hat =\n", np.round(Ahat,3))
print(f"kryssforhold (1,3)x(1,3): P {P[0,0]*P[2,2]/(P[0,2]*P[2,0]):.3f}  A-hat {Ahat[0,0]*Ahat[2,2]/(Ahat[0,2]*Ahat[2,0]):.3f}")
Pk=sink(Ahat,P.sum(1),P.sum(0)); print(f"kontroll Sinkhorn(A-hat) = P: maks avvik {np.abs(Pk-P).max():.1e}")
h1r,_,_,I1r=stage(P); print(f"realisert h1 = {h1r:.3f}, I1 = {I1r:.3f}; uten friksjon h1 = {H(P.sum(1)):.3f}")
