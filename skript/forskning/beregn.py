import math, itertools
L=math.log
def H(p): return -sum(x*L(x) for x in p if x>0)
def sinkhorn(r,c,A,it=5000):
    n,m=len(r),len(c); u=[1]*n; v=[1]*m
    for _ in range(it):
        u=[r[i]/sum(A[i][j]*v[j] for j in range(m)) for i in range(n)]
        v=[c[j]/sum(A[i][j]*u[i] for i in range(n)) for j in range(m)]
    return [[u[i]*A[i][j]*v[j] for j in range(m)] for i in range(n)]
def pair(P):
    r=[sum(row) for row in P]; c=[sum(col) for col in zip(*P)]
    Hj=H([x for row in P for x in row]); I=H(r)+H(c)-Hj
    return dict(Hr=H(r),Hc=H(c),Hjoint=Hj,I=I,h=H(r)-I,Hj_given_i=H(c)-I)
def ena(flows):
    # flows: dict (src,dst)->T ; returns TST, AMI, A, C, Phi (nats)
    T=sum(flows.values()); out={};inn={}
    for (i,j),t in flows.items(): out[i]=out.get(i,0)+t; inn[j]=inn.get(j,0)+t
    AMI=sum(t/T*L(t*T/(out[i]*inn[j])) for (i,j),t in flows.items() if t>0)
    Hf=-sum(t/T*L(t/T) for t in flows.values() if t>0)
    return dict(TST=T,AMI=AMI,A=T*AMI,C=T*Hf,Phi=T*(Hf-AMI),Hflow=Hf)
def chain(shares,couplings,V=100,full=False):
    fl={}
    T=len(shares)
    for t,P in enumerate(couplings):
        for i,row in enumerate(P):
            for j,x in enumerate(row):
                if x>0: fl[(f"{t}:{i}",f"{t+1}:{j}")]=V*x
    if full:
        for i,s in enumerate(shares[0]): fl[("IMPORT",f"0:{i}")]=V*s
        for j,s in enumerate(shares[-1]): fl[(f"{T-1}:{j}","EXPORT")]=V*s
    return ena(fl)
def report(name,shares,As):
    Ps=[sinkhorn(shares[t],shares[t+1],As[t]) for t in range(len(As))]
    st=[pair(P) for P in Ps]
    K=sum(H(s) for s in shares)-sum(x['I'] for x in st)
    print(f"== {name}")
    for t,x in enumerate(st):
        print(f"  ledd {t+1}-{t+2}: H_t={x['Hr']:.3f} H_t+1={x['Hc']:.3f} I={x['I']:.3f} h_t={x['h']:.3f} H(j|i)={x['Hj_given_i']:.3f} joint={x['Hjoint']:.3f} | Jost alpha=e^h={math.exp(x['h']):.3f} gamma=e^H={math.exp(x['Hr']):.3f} beta=e^I={math.exp(x['I']):.3f} maxbeta=e^H(t+1)={math.exp(x['Hc']):.3f}")
    print(f"  K={K:.3f} e^K={math.exp(K):.2f}; F&F C per ledd="+", ".join(f"{math.exp(H(s)):.2f}" for s in shares))
    a=chain(shares,Ps); b=chain(shares,Ps,full=True)
    print("  ENA kun mellomledd: "+", ".join(f"{k}={v:.3f}" for k,v in a.items()))
    print("  ENA m/import+eksport: "+", ".join(f"{k}={v:.3f}" for k,v in b.items()))
    if len(st)>1: print(f"  sjekk ln(T-1)+snitt I = {L(len(st))+sum(x['I'] for x in st)/len(st):.3f}")
    return Ps
s1=[0.6,0.4]; s2=[0.5,0.5]
report("2x2 aapen",[s1,s2],[[[1,1],[1,1]]])
report("2x2 L2 nekter X",[s1,s2],[[[1,1],[0,1]]])
for n in [(3,4),(2,6),(12,1)]:
    report(f"likeaktorer {n}",[[1/n[0]]*n[0],[1/n[1]]*n[1]],[[[1]*n[1] for _ in range(n[0])]])
r=[.5,.3,.2]; d=[.4,.3,.2,.1]; k=[.4,.35,.25]
ones=lambda a,b:[[1]*b for _ in range(a)]
report("3 ledd aapen",[r,d,k],[ones(3,4),ones(4,3)])
A1=ones(3,4); A1[1][0]=0; A1[2][0]=0
report("3 ledd scenario A",[r,d,k],[A1,ones(4,3)])

import random
random.seed(1)
print("== tilfeldige kjeder: sjekk Phi=2VK og A=V[(T+1)ln(T+1)+sum I]")
for trial in range(5):
    T=random.randint(2,5); sizes=[random.randint(1,5) for _ in range(T)]
    shares=[]
    for n in sizes:
        w=[random.random()+0.05 for _ in range(n)]; shares.append([x/sum(w) for x in w])
    As=[]
    for t in range(T-1):
        while True:
            A=[[1 if random.random()<0.6 else 0 for _ in range(sizes[t+1])] for _ in range(sizes[t])]
            if all(any(r) for r in A) and all(any(c) for c in zip(*A)): break
        As.append(A)
    try:
        Ps=[sinkhorn(shares[t],shares[t+1],As[t],it=3000) for t in range(T-1)]
    except ZeroDivisionError: continue
    # recompute marginals from Ps (sinkhorn may not converge if infeasible)
    ok=all(abs(sum(Ps[t][i])-shares[t][i])<1e-6 for t in range(T-1) for i in range(sizes[t])) and all(abs(sum(r[j] for r in Ps[t])-shares[t+1][j])<1e-6 for t in range(T-1) for j in range(sizes[t+1]))
    st=[pair(P) for P in Ps]
    K=sum(x['h'] for x in st)+H(shares[-1]); Kup=H(shares[0])+sum(x['Hj_given_i'] for x in st)
    b=chain(shares,Ps,V=1,full=True)
    print(f" T={T} sizes={sizes} feasible={ok} K={K:.4f} Kned={Kup:.4f} Phi/(2V)={b['Phi']/2:.4f} A/V-(T)ln(T)... {b['A']-T*L(T):.4f} vs sumI={sum(x['I'] for x in st):.4f}")
