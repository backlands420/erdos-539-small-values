"""Checks the upper-bound witnesses for h(1..13) directly from the definition, with integers only."""
from math import gcd
W = {1:[1], 2:[1,2], 3:[1,2,4], 4:[1,2,4,8], 5:[1,2,4,8,16], 6:[1,2,4,8,16,32],
     7:[2,3,4,6,9,12,18], 8:[2,4,6,9,12,18,27,54], 9:[3,4,6,8,9,12,18,24,36],
     10:[4,6,8,9,12,18,24,27,36,54],
     11:[8,9,12,16,18,24,27,36,48,54,72],
     12:[4,6,8,9,12,18,24,27,36,54,72,108],
     13:[6,10,12,15,18,20,30,45,50,60,75,90,150]}
H = {1:1, 2:2, 3:3, 4:4, 5:5, 6:6, 7:6, 8:7, 9:8, 10:8, 11:9, 12:10, 13:10}
for n, A in W.items():
    Q = {a // gcd(a, b) for a in A for b in A}
    assert len(set(A)) == n and len(Q) == H[n]
    print(n, len(Q), A, sorted(Q))
print("ok")
