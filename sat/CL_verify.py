# Independent check (Python, Fractions, different formulation: unknown x_i, enumerate weak orders of points).
# 1) all exact types for n<=5 by brute enumeration over cones -> compare. 2) explicit witnesses. 3) grids.
import json,itertools,sys,random
from fractions import Fraction as F
def D(X): return {tuple(max(a-b,0) for a,b in zip(x,y)) for x in X for y in X}
def typ(X):
    n=len(X);m={};d=len(X[0]);m[(0,)*d]=0;s=[]
    for p in range(n) if 0 else range(1,n):
        for i in range(p):
            for a,b in((p,i),(i,p)):
                v=tuple(max(s_-t,0) for s_,t in zip(X[a],X[b]))
                s.append(m.setdefault(v,len(m)))
    return ''.join(map(str,s))
def canon_bf(X):
    return min(typ(P) for P in itertools.permutations(X))
def key2L(s,n):
    L=[[0]*n for _ in range(n)];k=0
    for p in range(1,n):
        for i in range(p): L[p][i]=int(s[k]);L[i][p]=int(s[k+1]);k+=2
    return L
def orbit(s,n):
    L=key2L(s,n);r=None
    for P in itertools.permutations(range(n)):
        m={0:0};t=[]
        for p in range(1,n):
            for i in range(p):
                for a,b in((p,i),(i,p)): t.append(m.setdefault(L[P[a]][P[b]],len(m)))
        t=''.join(map(str,t))
        if r is None or t<r:r=t
    return r
def consistent_coords(L,n,M):
    """all x in {0..M}^n, min 0, whose positive differences depend only on label (backtracking)"""
    res=[]
    def rec(x,val):
        p=len(x)
        if p==n:
            if min(x)==0 and any(x):res.append(tuple(x))
            return
        for c in range(M+1):
            v=dict(val);ok=True
            for i in range(p):
                for l,d in((L[p][i],max(c-x[i],0)),(L[i][p],max(x[i]-c,0))):
                    if v.setdefault(l,d)!=d: ok=False;break
                if not ok:break
            if ok:rec(x+[c],v)
    rec([],{0:0});return res
if __name__=='__main__':
    allt={}
    for q in range(3,7):
        T=json.load(open(f'types_q{q}.json'))
        for n,l in T.items(): allt[(q,int(n))]=set(orbit(s,int(n)) for s in l); assert len(allt[(q,int(n))])==len(l)
    # witnesses: coordinates bounded by M suffice as certificates
    for (q,n),l in allt.items():
        for s in l:
            L=key2L(s,n)
            for M in (1,2,3,4,6,8):
                C=consistent_coords(L,n,M)
                if not C: continue
                X=[tuple(c[i] for c in C) for i in range(n)]
                if len(set(X))==n and typ(X)==s: break
            else: print('NO WITNESS',q,n,s);continue
            assert len(D(X))==int(max(s))+1<=q
    print('all witnesses ok')
    for n,q in((5,5),(6,6),(7,6)):
        for s in list(allt[(q,n)])[:2]:
            C=consistent_coords(key2L(s,n),n,4);print(n,q,s,[tuple(c[i] for c in C) for i in range(n)])
    # random / exhaustive grids: every type found with <=6 labels must be listed
    seen={n:set() for n in range(3,8)};mn={}
    def test(X):
        n=len(X);k=len(D(X));mn[n]=min(mn.get(n,99),k)
        if k<=6:
            c=canon_bf(X) if n<7 else orbit(typ(X),7)
            assert c in allt[(6,n)],(X,c)
            seen[n].add(c)
    for dims in ((3,3),(4,4),(2,2,2),(3,3,2),(5,3),(2,2,2,2),(3,3,3)):
        G=list(itertools.product(*map(range,dims)))
        for n in (3,4,5,6,7):
            import math
            if math.comb(len(G),n)<=60000:
                for X in itertools.combinations(G,n): test(X)
            else:
                for _ in range(30000): test(random.sample(G,n))
    print('min on grids',mn,'types seen',{n:(len(v),len(allt[(6,n)])) for n,v in seen.items()})
