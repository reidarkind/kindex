import numpy as np
def H(p):
    p=np.asarray(p,float).ravel(); p=p[p>0]; return -(p*np.log(p)).sum()
def sinkhorn(a,b,A,it=20000):
    u=np.ones(len(a)); v=np.ones(len(b))
    for _ in range(it):
        u=a/(A@v); v=b/(A.T@u)
    P=u[:,None]*A*v[None,:]
    assert np.allclose(P.sum(1),a,atol=1e-9) and np.allclose(P.sum(0),b,atol=1e-9)
    return P
def stats(a,b,A):
    P=sinkhorn(np.array(a),np.array(b),np.array(A,float))
    I=H(a)+H(b)-H(P); h1=H(a)-I; K=H(P)
    cust=sum(P[:,j].sum()*((P[:,j]/P[:,j].sum())**2).sum() for j in range(len(b)))
    return dict(I=I,h1=h1,K=K,custHHI=cust)
Lam=lambda s: -s*np.log(s)-(1-s)*np.log(1-s)
PTR,mu=0.5,0.3
def dHHI(sD,targets,rivals_SUR):
    # eq (6): PTR*sD*SF + sum_R SUR*mu*sR*sD
    return PTR*sD*sum(targets)+sum(S*mu*sR*sD for S,sR in rivals_SUR)

print("== 2x2: L2 (40%) + Y (50%), closes L2->X")
a=[.6,.4]; b=[.5,.5]
o=stats(a,b,[[1,1],[1,1]]); c=stats(a,b,[[1,1],[0,1]])
print("open",o); print("closed",c); print("-dK",o['K']-c['K'],"Lam(.4)",Lam(.4))
print("dHHI foreclose X:",dHHI(.5,[.5],[(.4,.5)]),"no foreclosure (vGUPPId part only):",dHHI(.5,[],[(.4,.5)]))
print("Generic: dHHI with PTR,mu symbolic: 0.25*PTR + 0.1*mu")

print("== M&S example: 5x20% downstream, U supplies only R1 fully")
# upstream: U share .2 plus others .8 (aggregate, by Sats16 others can be lumped)
a=[.2,.8]; b=[.2]*5  # D, R1..R4
Aopen=np.ones((2,5))
for name,closed in [("close U->R1",[1]),("close U->R1,R2",[1,2]),("close U-> all rivals",[1,2,3,4])]:
    A=Aopen.copy(); A[0,closed]=0
    if len(closed)==4: A[1,0]=0  # dead link (tillegg A.2): D fully served by U
    s=stats(a,b,A); o=stats(a,b,Aopen)
    print(name,"-dK=%.3f I=%.3f h1 %.3f->%.3f custHHI %.3f->%.3f"%(o['K']-s['K'],s['I'],o['h1'],s['h1'],o['custHHI'],s['custHHI']))
print("Lam(.2)",Lam(.2))
print("dHHI one target",dHHI(.2,[.2],[(1,.2)]),"two",dHHI(.2,[.2,.2],[(1,.2),(1,.2)]))

print("== symmetric chains (n_up,n_down): U merges with D, closes U->R1 (one rival); and all rivals if feasible")
for nu,nd in [(3,4),(2,6),(12,1),(4,4),(4,2)]:
    a=[1/nu]*nu; b=[1/nd]*nd
    o=stats(a,b,np.ones((nu,nd)))
    out=[]
    if nd>1:
        A=np.ones((nu,nd)); A[0,1]=0; s=stats(a,b,A)
        d1=dHHI(1/nd,[1/nd],[(1/nu,1/nd)]*(nd-1))
        out.append("one: -dK=%.3f dHHI=%.4f"%(o['K']-s['K'],d1))
        if 1/nu<=1/nd+1e-12:
            A=np.ones((nu,nd)); A[0,1:]=0
            if abs(1/nu-1/nd)<1e-12: A[1:,0]=0
            s=stats(a,b,A)
            dall=dHHI(1/nd,[1/nd]*(nd-1),[(1/nu,1/nd)]*(nd-1))
            out.append("all: -dK=%.3f Lam(sU)=%.3f dHHI=%.4f"%(o['K']-s['K'],Lam(1/nu),dall))
        else:
            dall=dHHI(1/nd,[1/nd]*(nd-1),[(1/nu,1/nd)]*(nd-1))
            out.append("all: infeasible at fixed shares (sU>sD); dHHI=%.4f Lam(sU)=%.3f"%(dall,Lam(1/nu)))
    else: out.append("no downstream rival: dHHI=0, nothing to close")
    print((nu,nd),"K=%.3f"%o['K'],"; ".join(out))

print("== family: U (sU) + D (sD), closes all rivals (silo). Compare -dK and dHHI=(PTR+mu*sU)*sD*(1-sD)")
rows=[]
for sU,sD in [(.1,.1),(.2,.2),(.3,.3),(.5,.5),(.1,.5),(.3,.5),(.2,.8),(.1,.9),(.4,.6)]:
    a=[sU,1-sU]; b=[sD,1-sD]
    s=stats(a,b,[[1,0],[1,1]]) if sU<sD else stats(a,b,[[1,0],[0,1]])
    d=(PTR+mu*sU)*sD*(1-sD)
    rows.append((sU,sD,s['I'],Lam(sU),d))
    print("sU=%.1f sD=%.1f -dK=%.3f Lam(sU)=%.3f dHHI=%.4f"%rows[-1])
import itertools
disc=[(r1[:2],r2[:2]) for r1,r2 in itertools.combinations(rows,2) if (r1[2]-r2[2])*(r1[4]-r2[4])<0]
print("discordant pairs:",len(disc),"of",len(rows)*(len(rows)-1)//2); print(disc)
