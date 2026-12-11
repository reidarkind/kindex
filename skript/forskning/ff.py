import math
L=math.log
def H(p): return -sum(x*L(x) for x in p if x>0)
# F&F stated rule: log C = sum free_i * log(1/s_i)
def ff(shares, free): return math.exp(sum(f*L(1/s) for s,f in zip(shares,free)))
s=[1/9]*9
print("FF rule one ties half", ff(s,[1/18]+[1/9]*8))
print("FF rule one ties all", ff(s,[0]+[1/9]*8))
print("FF rule all tie half", ff(s,[1/18]*9))
# h_t (structural: tied customers single-sourced, free customers open to all free supply)
def h(shares, free):
    tied=sum(shares)-sum(free); F=sum(free)
    return math.exp(F*H([f/F for f in free]))
print("h one ties half", h(s,[1/18]+[1/9]*8))
print("h one ties all", h(s,[0]+[1/9]*8))
print("h all tie half", h(s,[1/18]*9))
