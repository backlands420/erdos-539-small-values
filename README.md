# Erdős #539: h(5..13) = 5, 6, 6, 7, 8, 8, 9, 10, 10

h(n) is the least number of distinct values a/gcd(a,b) over n-element sets of positive integers. This repository gives the exact values for n = 5 to 13, found by an exhaustive computer search with no bound on the integers. Partial result: the growth of h(n) remains open.

See `RESEARCH.md` for claims, method, checks and limits.

- `search.js`: exhaustive search (Node.js, no dependencies)
- `second_enumerator.js`, `sat/`: independent checks by a separate model run
- `check_witnesses.py`: upper bounds from the definition
- `log_*.txt`: outputs

Author handle: backlands420.
