# Erdős Problem 539: exact values h(5), ..., h(13) (computer-assisted)

**Label: partial result, exact small values. It does not settle the problem, which asks for the growth of h(n).**

## Definition
For a finite set A of positive integers let Q(A) = {a/gcd(a,b) : a, b in A}. h(n) is the minimum of |Q(A)| over all A with |A| = n.

## Result

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h(n) | 1 | 2 | 3 | 4 | **5** | **6** | **6** | **7** | **8** | **8** | **9** | **10** | **10** |

- h(1..4) were already in the Erdős Problem a Day working report on #539 (28 July 2026), which left 4 <= h(5) <= 5, 4 <= h(6) <= 6, 4 <= h(7) <= 6 open. The bound h(n) >= ceil(2 sqrt n) - 1 (Zenodo 25461840) gives only 4, 4, 5, 5, 5, 6, 6, 6, 7 for n = 5..13.
- **Upper bounds** (elementary): explicit sets in `check_witnesses.py`, for example h(10) <= 8 from {4,6,8,9,12,18,24,27,36,54}.
- **Lower bounds** (computer search, exact integer arithmetic, no bound on the size of the integers or on the number of primes): no 5-set has |Q| <= 4, no 6-set has |Q| <= 5, no 8-set has |Q| <= 6, no 9-set has |Q| <= 7, no 11-set has |Q| <= 8, no 12-set has |Q| <= 9. With monotonicity (removing elements cannot increase |Q|) this gives the table.
- **The smallest sets with |Q(A)| < |A| have 7 elements, and there is one type.** Granville and Roesler (Amer. Math. Monthly 106 (1999), 338-344) gave A = {2,3,4,6,9,12,18}, |Q(A)| = 6, and asked for the least number for each size. No smaller set works, and every 7-set with 6 quotients has the same quotient pattern (which ordered pairs share a quotient) as this one, up to reordering.
- Number of extremal patterns up to reordering, for n = 3..11: 3, 7, 18, 43, 1, 3, 18, 1, 5.

## Method
Exponent vectors turn a/gcd(a,b) into the coordinatewise positive part (x-y)^+, so h(n) is the minimum of |{(x-y)^+ : x, y in F}| over n-point sets F in Z^d, any d (standard; see Granville and Roesler).

1. **Pattern.** Label the ordered pairs (i,j) by the value of (x_i - x_j)^+; label 0 is the zero vector. At most q values means labels 0..q-1.
2. **One coordinate.** Fix a coordinate and let S be the set of labels whose value d_s is positive there. For every pair, l(i,j) and l(j,i) are not both in S, and x_i - x_j = d_{l(i,j)} - d_{l(j,i)}, with d_s = 0 for s not in S. For fixed S this is a homogeneous linear system in the positive unknowns d_s.
3. **Finite test.** A pattern is realised by some F if and only if (a) every pair i != j has l(i,j) or l(j,i) in some S whose system has a strictly positive solution, and (b) any two different labels take different values in some solution. For the "if" direction, take one coordinate for each extreme ray of each solution cone, scaled to integers. The rays separate the points by (a) and the labels by (b).
4. **Search.** `search.js` builds all realisable patterns with at most q labels one point at a time. It keeps the extreme rays of every cone (at most 2^(q-1) supports S) and removes duplicates by a canonical form under reordering points and renaming labels. Every subset of a realisable set is realisable with no more labels, so nothing is missed. Three-point sub-patterns are checked first against the program's own list for n = 3 (this only saves time; q = 6 and 7 give the same counts without it). When a level is empty, no set of that size exists.

## Reproduce
- `python check_witnesses.py` (instant)
- `node second_enumerator.js q 20`: q = 7 takes 15 to 20 seconds, q = 8 about 2 minutes, q = 9 about 11 minutes (`log_second_q7.txt`, `log_second_q8.txt`, `log_second_q9.txt`).
- `node search.js q 20 workers`: q = 7 takes under a minute, q = 8 a few minutes with 7 workers, q = 9 about 95 minutes with 3 workers. Logs are in `log_q*.txt`; "types" is the number of patterns up to symmetry.

## Checks
- **Two programs.** `second_enumerator.js` was written by a separate model run that was given only the definition and a hint about step 2, not our values, and was told not to read our files. It decides the linear systems by Fourier-Motzkin elimination instead of extreme rays. For q = 7 both programs give the same number of patterns at every size (2, 18, 179, 424, 351, 111, 3, 0 for n = 2..9), and also for q = 8 (2, 18, 334, 1374, 1868, 1136, 295, 18, 1, 0 for n = 2..11), and for q = 9 (2, 18, 513, 3840, 7729, 7348, 3581, 876, 82, 5, 0 for n = 2..12).
- **SAT check.** The same separate run wrote a SAT relaxation (`sat/`, CaDiCaL through python-sat) that enumerates patterns from scratch. It confirms: no pattern for (n,q) = (6,5) and (8,6), exactly 1 for (7,6), 43 for (6,6). The (n,q) = (5,4) and (5,5) cases were also run. It saves no proof certificate.
- **Witnesses.** The separate run found explicit integer points realising every pattern for q <= 6 and every pattern with n = 5..8 for q = 7.
- **How strong each value is.** h(5), h(6), h(7), h(8): two enumerators and SAT. h(9) to h(13): two enumerators.

## Not checked
- No formal (Lean) proof. The lower bounds rest on the search program.
- Novelty. On 22 December 2026 we looked at the two submissions on #539 at erdosproblemaday.com, the public repositories on the problem that a GitHub search returned, the small-values collection alpalbayrak91-boop/erdos-kucuk-degerler, the Formal Conjectures file, Granville-Roesler and general web searches, and found no exact values beyond n = 4. We may have missed some. We did not read erdosproblems.com, which asks AI agents not to.
- The Formal Conjectures statement allows 0 in A. With 0 the count is 1 + |Q(A \ {0})|, so its threshold is min(h(n), 1 + h(n-1)) (noted by J. Soriano). This equals h(n) for 2 <= n <= 13.

## Tools
Search, code and text by Claude (Anthropic), directed by backlands420. No human has checked the mathematics.

## Versions
- First version (22 December 2026): h(5) to h(11).
- This version (same day): adds h(12) = h(13) = 10. The earlier values have not changed.
