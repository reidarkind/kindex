import numpy as np
def H(p):
    p=np.asarray(p,float).ravel(); p=p[p>0]; return float(-(p*np.log(p)).sum())
def sinkhorn(a,b,A,it=20000):
    A=np.asarray(A,float); u=np.ones(len(a)); v=np.ones(len(b))
    for _ in range(it):
        u=a/(A@v); v=b/(A.T@u)
    return u[:,None]*A*v[None,:]
def report(name,P,eps=2.0):
    a=P.sum(1); b=P.sum(0)
    Ha,Hb,Hj=H(a),H(b),H(P); I=Ha+Hb-Hj
    h1=Hj-Hb  # H(up|down)
    K=Hj
    # customer-faced HHI on upstream stage (customers = downstream)
    cust=sum(b[j]*((P[:,j]/b[j])**2).sum() for j in range(len(b)) if b[j]>0)
    pathhhi=(P**2).sum()
    print(f"{name}: H_up={Ha:.3f} H_down={Hb:.3f} I={I:.3f} h1={h1:.3f} K={K:.3f} e^K={np.exp(K):.2f} HHIkunde={cust:.3f} stiHHI={pathhhi:.4f} Kbound(eps={eps})={(2/eps)*np.exp(-K/2):.3f}")
    return dict(K=K,I=I,h1=h1,cust=cust,path=pathhhi)
def gans_contract(s,sig):
    return float(sum(si*max(si,gi) for si,gi in zip(s,sig)))
def gans_cournot_eps(sig,s,P,internal):
    # eps*VHHI per Prop 2: sum sig^2 + sum s^2 - sum q_jj s_j + sum_{i!=j} q_ij^2 ; P[up j, down i]
    tot=sum(x*x for x in sig)+sum(x*x for x in s)
    ext=0.0; intr=0.0
    for j in range(P.shape[0]):
        for i in range(P.shape[1]):
            if internal.get(j)==i: intr+=P[j,i]*s[i]
            else: ext+=P[j,i]**2
    return tot-intr+ext
print("== 2x2 ==")
a=np.array([.6,.4]); b=np.array([.5,.5])
for nm,A in [("aapen",np.ones((2,2))),("L2 nekter X",np.array([[1,1],[0,1]]))]:
    P=sinkhorn(a,b,A); r=report(nm,P)
    print("  Gans kontrakt VHHI =",gans_contract(b,[0,0]),"  Gans Cournot eps*VHHI =",round(gans_cournot_eps(a,b,P,{}),4))
print("== 21%-eksempelet ==")
a=np.array([.788,.212]); b=np.array([.786,.214])
for nm,A in [("aapen",np.ones((2,2))),("smaa-smaa stengt",np.array([[1,1],[1,0]]))]:
    P=sinkhorn(a,b,A); r=report(nm,P)
    print("  Gans kontrakt VHHI =",round(gans_contract(b,[0,0]),4),"  Gans Cournot eps*VHHI =",round(gans_cournot_eps(a,b,P,{}),4))
print("== 5.3 symmetrisk ==")
for nu,nd in [(3,4),(2,6),(12,1)]:
    a=np.ones(nu)/nu; b=np.ones(nd)/nd; P=np.outer(a,b); r=report(f"({nu},{nd})",P)
    print(f"  Gans kontrakt VHHI={1/nd:.3f} (L={1/nd/2:.3f})  Gans Cournot VHHI/eps={gans_cournot_eps(a,b,P,{})/2:.3f}  SumHHI/eps={(1/nu+1/nd)/2:.3f}")
print("== Gans eksempel 1: 4 opp a 25 %, 10 ned a 10 % ==")
a=np.ones(4)/4; b=np.ones(10)/10
P=np.outer(a,b); report("aapen, uintegrert",P)
# integrated U0-D0, A unchanged -> same K
# Gans assumption: D0 buys only internally (q00 = 0.10). Equivalent to A row: D0 column open only to U0
A=np.ones((4,10)); A[1:,0]=0
P=sinkhorn(a,b,A); report("U0+D0, D0 kjoeper bare internt",P)
sig=[.25,0,0,0]+[0]*0
print("  Gans VHHI: foer",gans_contract(b,[0]*10),"etter",gans_contract(b,[.25]+[0]*9))
print("== Gans eksempel 2: 8 ned a 10 % + en a 20 % ==")
b=np.array([.2]+[.1]*8); P=np.outer(a,b); report("aapen",P)
A=np.ones((4,9)); A[1:,0]=0; P=sinkhorn(a,b,A); report("U0+D20, D20 kjoeper bare internt",P)
print("  Gans VHHI: foer",round(gans_contract(b,[0]*9),4),"etter",round(gans_contract(b,[.25]+[0]*8),4))
print("== Eksklusivavtale uten eierskap, eksempel 1-strukturen ==")
b=np.ones(10)/10; A=np.ones((4,10)); A[1:,0]=0; A[0,1:]=0  # U0 selger bare til D0 -> infeasible (U0 25% > D0 10%)
A=np.ones((4,10)); A[1:,0]=0; P=sinkhorn(a,b,A); report("D0 eksklusivt bundet til U0 (kontrakt)",P)
print("  Gans kontrakt VHHI (ingen integrasjon) =",gans_contract(b,[0]*10))
print("== Gans Cournot (Prop 2) for eksempel 1 og 2 ==")
a=np.ones(4)/4
for nm,b in [("eks1",np.ones(10)/10),("eks2",np.array([.2]+[.1]*8))]:
    n=len(b); P0=np.outer(a,b)
    A=np.ones((4,n)); A[1:,0]=0; P1=sinkhorn(a,b,A)
    print(nm,"aapen:",round(gans_cournot_eps(a,b,P0,{}),4),
          " eksklusiv kontrakt (ikke eierskap):",round(gans_cournot_eps(a,b,P1,{}),4),
          " integrert U0-D0 m/ internt kjoep:",round(gans_cournot_eps(a,b,P1,{0:0}),4))
