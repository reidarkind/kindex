import numpy as np, itertools
from scipy.optimize import linprog
rng=np.random.default_rng(7)
def lp_max(A,r,c,i,j):
    n,m=A.shape; idx=[(a,b) for a in range(n) for b in range(m) if A[a,b]]
    if (i,j) not in idx: return None
    Aeq=np.zeros((n+m,len(idx))); 
    for k,(a,b) in enumerate(idx): Aeq[a,k]=1; Aeq[n+b,k]=1
    obj=np.zeros(len(idx)); obj[idx.index((i,j))]=-1
    res=linprog(obj,A_eq=Aeq,b_eq=np.r_[r,c],bounds=(0,None),method='highs')
    return None if res.status!=0 else -res.fun
def cut_exists(A,r,c,i,j):
    n,m=A.shape
    for kR in range(0,n+1):
        for R in itertools.combinations(range(n),kR):
            if i in R: continue
            for kC in range(1,m+1):
                for C in itertools.combinations(range(m),kC):
                    if j not in C: continue
                    if any(A[k,l] for k in R for l in range(m) if l not in C): continue
                    if abs(sum(r[k] for k in R)-sum(c[l] for l in C))<1e-9: return True
    return False
tested=dead=mism=0
for _ in range(4000):
    n,m=rng.integers(2,5),rng.integers(2,5)
    A=(rng.random((n,m))<0.6).astype(int)
    # heltallige andeler fra en tilfeldig heltallskobling paa et delmoenster => mange stramme snitt
    S=A*(rng.random((n,m))<0.7); Q=S*rng.integers(1,4,(n,m))
    if Q.sum()==0: continue
    r=Q.sum(1).astype(float); c=Q.sum(0).astype(float)
    for i in range(n):
        for j in range(m):
            if not A[i,j]: continue
            v=lp_max(A,r,c,i,j)
            if v is None: continue
            tested+=1; isdead=v<1e-9; dead+=isdead
            if isdead!=cut_exists(A,r,c,i,j): mism+=1
print(f"lenker testet: {tested}, doede: {dead}, avvik mellom LP og mettet-delmengde-kriteriet: {mism}")
