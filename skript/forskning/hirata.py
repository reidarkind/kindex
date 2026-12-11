import math, random
L=math.log
def H(p): return -sum(x*L(x) for x in p if x>0)
random.seed(3)
for trial in range(6):
    T=random.randint(2,6); sizes=[random.randint(1,6) for _ in range(T)]
    w=[random.random() for _ in range(sizes[0])]; s=[x/sum(w) for x in w]; shares=[s]; Ps=[]
    for t in range(T-1):
        P=[]
        for i in range(sizes[t]):
            row=[random.random()*(random.random()<0.6) for _ in range(sizes[t+1])]
            if sum(row)==0: row[random.randrange(sizes[t+1])]=1
            P.append([shares[t][i]*x/sum(row) for x in row])
        Ps.append(P); shares.append([sum(r[j] for r in P) for j in range(sizes[t+1])])
    V=1.0
    # Hirata-Ulanowicz 1984: compartments = actors; T_k = outflow; I_k imports; E_k exports
    Tk={}; Tkj={}; Ik={}; Ek={}
    for i,x in enumerate(shares[0]): Ik[(0,i)]=V*x
    for t,P in enumerate(Ps):
        for i,row in enumerate(P):
            for j,x in enumerate(row):
                if x>0: Tkj[((t,i),(t+1,j))]=V*x
    for j,x in enumerate(shares[-1]): Ek[(T-1,j)]=V*x
    nodes=[(t,i) for t in range(T) for i in range(sizes[t]) if shares[t][i]>1e-12]
    for k in nodes: Tk[k]=sum(v for (a,b),v in Tkj.items() if a==k)+Ek.get(k,0)
    Tsum=sum(Tk.values()); I=sum(Ik.values()); N=Tsum+I
    Q={k:Tk[k]/N for k in nodes}; Q['0']=I/N
    f={}
    for (a,b),v in Tkj.items(): f[(a,b)]=v/Tk[a]
    for b,v in Ik.items(): f[('0',b)]=v/I
    e={k:Ek.get(k,0)/Tk[k] for k in nodes}
    srcs=nodes+['0']
    Pin={j:sum(f.get((k,j),0)*Q[k] for k in srcs) for j in nodes}
    Pe=sum(e[k]*Q[k] for k in nodes)
    Ms=sum(f[(k,j)]*Q[k]*L(f[(k,j)]/Pin[j]) for (k,j) in f)
    Me=sum(e[k]*Q[k]*L(e[k]/Pe) for k in nodes if e[k]>0)
    C=-sum(Q[k]*L(Q[k]) for k in srcs if Q[k]>0)
    E=-sum(e[k]*Q[k]*L(Q[k]) for k in nodes if e[k]>0)
    R=-sum(f[(k,j)]*Q[k]*L(f[(k,j)]*Q[k]/Pin[j]) for (k,j) in f)
    Ht=[H(x) for x in shares]
    Is=[Ht[t]+Ht[t+1]-H([x for r in P for x in r]) for t,P in enumerate(Ps)]
    K=sum(Ht)-sum(Is)
    print(f"T={T} K={K:.6f} | N*(E+R)/V - ln(T+1) = {N*(E+R)-L(T+1):.6f} | N*A/V = {N*Ms:.6f} vs T ln(T+1)+sumI = {T*L(T+1)+sum(Is):.6f} | check A=C-(E+R): {Ms-(C-E-R):.2e}")
