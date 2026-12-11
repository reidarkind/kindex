import math
up={'Chevron':26.4,'Tosco':21.5,'Equilon':16.6,'Arco':13.8,'Mobil':7,'Exxon':7,'Ultramar':5.4,'Paramount':2.3}
dn={'Chevron':19.2,'Tosco':17.8,'Equilon':16,'Arco':20.4,'Mobil':9.7,'Exxon':8.9,'Ultramar':6.8,'Kern':.3,'Koch':.2,'Vitol':.2,'Tasoro':.2,'PetroDiamond':.1,'Time':.1,'Glencoe':.1}
def merge(d):
    d=dict(d); d['XM']=d.pop('Exxon',0)+d.pop('Mobil',0); return d
def hhi(d): return sum(v*v for v in d.values())
def H(d): return -sum(v/100*math.log(v/100) for v in d.values() if v>0)
def vhhi(u,d):
    f=set(u)|set(d); return sum(d.get(i,0)*max(d.get(i,0),u.get(i,0)) for i in f)
for nm,u,d in [("pre",up,dn),("post",merge(up),merge(dn)),("post,raffineri solgt",dict(up),merge(dn)),("post,detalj solgt",merge(up),dict(dn))]:
    print(f"{nm}: HHIup={hhi(u):.0f} HHIdn={hhi(d):.0f} VHHIkontrakt={vhhi(u,d):.0f} Hup={H(u):.3f} Hdn={H(d):.3f} K_aapen={H(u)+H(d):.3f}")
print(sum(up.values()),sum(dn.values()))
