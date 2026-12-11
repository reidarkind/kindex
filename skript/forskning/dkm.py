import math
def H(v): return -sum(x*math.log(x) for x in v if x>0)
def analyse(P, sup, cus, name, sig=4.0, eta=1.67, eps=2.0):
    s={i:sum(P.get((i,j),0) for j in cus) for i in sup}
    c={j:sum(P.get((i,j),0) for i in sup) for j in cus}
    h=sum(c[j]*H([P.get((i,j),0)/c[j] for i in sup]) for j in cus)
    hk=sum(c[j]*sum((P.get((i,j),0)/c[j])**2 for i in sup) for j in cus)
    print(f"== {name}: h1={h:.3f} e^-h={math.exp(-h):.3f} HHIkunde={hk:.3f} HHImarked={sum(v*v for v in s.values()):.3f}")
    dkm={};kin={}
    for i in sup:
        W=[j for j in cus if P.get((i,j),0)>0]
        dkm[i]=sum(P[(i,j)] for j in W)/sum(c[j] for j in W)
        kin[i]=sum(P[(i,j)]*P[(i,j)]/c[j] for j in W)/s[i]
        # Cournot homog: pair Lerner = share/eps ; sales-weighted
        Lc=sum(P[(i,j)]*(P[(i,j)]/c[j])/eps for j in W)/s[i]
        # DKM Bertrand nested CES, s^m=1: eps_ji = sig(1-x)+eta x
        Lb=sum(P[(i,j)]*(1/(sig-(sig-eta)*P[(i,j)]/c[j])) for j in W)/s[i]
        print(f"  {i}: marked {s[i]:.2f}  DKM s_j(innkjøpsvektet)={dkm[i]:.3f}  salgsvektet={kin[i]:.3f}  Lerner Cournot={Lc:.3f}  Lerner DKM-Bertrand={Lb:.3f}")
    Lbar=sum(P[k]*(1/(sig-(sig-eta)*P[k]/c[k[1]])) for k in P)
    m=lambda x:1/(sig-(sig-eta)*x)
    print(f"  ledd-snitt DKM-Bertrand Lerner={Lbar:.3f}  m(HHIkunde)={m(hk):.3f}  m(e^-h)={m(math.exp(-h)):.3f}")
    print(f"  ledd-snitt Cournot={hk/eps:.3f}  e^-h/eps={math.exp(-h)/eps:.3f}  sum_j s_j*DKM={sum(s[i]*dkm[i] for i in sup):.3f}")
sup=['L1','L2'];cus=['X','Y']
analyse({('L1','X'):.3,('L1','Y'):.3,('L2','X'):.2,('L2','Y'):.2},sup,cus,'2x2 åpen')
analyse({('L1','X'):.5,('L1','Y'):.1,('L2','Y'):.4},sup,cus,'2x2 L2 nekter X')
# kjeder (n1,n2): ledd 1 selger til ledd 2 (s^m=1, sig1=4, eta=1.67); ledd 2 selger til husholdning theta=2.98
print("== symmetriske kjeder")
for n1,n2 in [(3,4),(2,6),(12,1),(4,4,4)[:2]]:
    s1,s2=1/n1,1/n2
    L1=1/(4-(4-1.67)*s1); th=2.98; e2=th*(1-s2)+s2; L2=1/e2
    K=math.log(n1)+math.log(n2)
    print(f"({n1},{n2}) K={K:.3f}  Cournot eps=2: {(s1+s2)/2:.3f}  DKM: L1={L1:.3f} L2={L2:.3f} sum={L1+L2:.3f}  DKM-floor via K (Jensen, felles form m1): ")
