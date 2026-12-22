# Independent completeness check. SAT relaxation (one ordered witness coordinate per point pair) + blocking of whole S_n orbits.
# usage: CL_sat.py n q   -> enumerates all relaxed models up to iso; each is tested for a genuine integer witness.
import sys,itertools,time,json
from pysat.solvers import Cadical153
from CL_verify import consistent_coords,key2L,orbit,typ,D
n,q=int(sys.argv[1]),int(sys.argv[2]);t0=time.time()
c=itertools.count(1);s=Cadical153()
prs=[(a,b) for p in range(1,n) for i in range(p) for a,b in((p,i),(i,p))]
l={(p,a):next(c) for p in prs for a in range(q)}
for p in prs:
    s.add_clause([l[p,a] for a in range(q)])
    for a in range(q):
        for b in range(a): s.add_clause([-l[p,a],-l[p,b]])
        s.add_clause([-l[p,a],-l[(p[1],p[0]),a]])
# label naming by first occurrence
for t,p in enumerate(prs):
    for a in range(2,q): s.add_clause([-l[p,a]]+[l[r,a-1] for r in prs[:t]])
for (u,v) in itertools.combinations(range(n),2):
    S=[None]+[next(c) for _ in range(1,q)]
    pos={p:next(c) for p in prs}
    for p in prs:
        s.add_clause([-l[p,0],-pos[p]])
        for a in range(1,q): s.add_clause([-l[p,a],-S[a],pos[p]]);s.add_clause([-l[p,a],S[a],-pos[p]])
        s.add_clause([-pos[p],-pos[p[1],p[0]]])
    s.add_clause([pos[u,v],pos[v,u]])
    for i,j,k in itertools.permutations(range(n),3): s.add_clause([-pos[i,k],pos[i,j],pos[j,k]])
    ge={(a,b):next(c) for a in range(1,q) for b in range(1,q) if a!=b}
    for a,b in itertools.combinations(range(1,q),2): s.add_clause([ge[a,b],ge[b,a]])
    for a,b,d in itertools.permutations(range(1,q),3): s.add_clause([-ge[a,b],-ge[b,d],ge[a,d]])
    # x_i>x_j>x_k => d(i,k)>d(i,j), d(i,k)>d(j,k);  x_i>x_j=x_k => equal both ways
    for i,j,k in itertools.permutations(range(n),3):
        for a in range(1,q):
            s.add_clause([-pos[i,j],-pos[j,k],-l[(i,k),a],-l[(i,j),a]]);s.add_clause([-pos[i,j],-pos[j,k],-l[(i,k),a],-l[(j,k),a]])
            for b in range(1,q):
                if a==b: continue
                for e in((i,j),(j,k)): s.add_clause([-pos[i,j],-pos[j,k],-l[(i,k),a],-l[e,b],-ge[b,a]])
                s.add_clause([-pos[i,j],pos[j,k],pos[k,j],-l[(i,j),a],-l[(i,k),b],ge[a,b]])
                s.add_clause([-pos[j,i],pos[j,k],pos[k,j],-l[(j,i),a],-l[(k,i),b],ge[a,b]])
real=set();spur=set()
while s.solve():
    m=set(x for x in s.get_model() if x>0)
    key=''.join(str(next(a for a in range(q) if l[p,a] in m)) for p in prs)
    L=key2L(key,n);C=consistent_coords(L,n,8)
    X=[tuple(z[i] for z in C) for i in range(n)]
    o=orbit(key,n);ok=bool(C) and typ(X)==key
    (real if ok else spur).add(o)
    done=set()
    for P in itertools.permutations(range(n)):
        mp={0:0};cl=[]
        for p in prs:cl.append(mp.setdefault(L[P[p[0]]][P[p[1]]],len(mp)))
        done.add(tuple(cl))
    for cl in done: s.add_clause([-l[p,a] for p,a in zip(prs,cl)])
    if time.time()-t0>1500: print('TIMEOUT');break
T=set(orbit(x,n) for x in json.load(open(f'types_q{q}.json')).get(str(n),[]))
print(f'n={n} q={q} real={len(real)} spurious(no coords<=8 witness)={len(spur)} enum={len(T)} equal={real==T} {time.time()-t0:.0f}s',sorted(spur)[:3])
