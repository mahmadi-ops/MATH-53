"""An independent check of "Construct a counterexample" (site/construct.js).

    python3 scripts/companion/construct-reference.py

The conditions of the tasks (twenty counterexamples and fifty-four examples
to construct) are written here a second time, in
Python with exact fractions and by other methods than the companion's (a
rank is the size of the largest nonzero minor, a determinant a sum over
permutations, a characteristic polynomial is compared at four points, paths
of links come from a matrix power).  The script then asks the companion's
own checkers (construct-test.js --judge) for their verdict on

  * the sample answer of every task in content/chN.toml: all accepted;
  * thousands of constructions made at random: valid ones built in many
    different ways, each of them with one number changed, and constructions
    with no structure at all; and every network of links on three pages;

and compares the two, condition by condition.  Exit status 1 on any
difference.  build.py runs it before building.
"""

import copy
import itertools
import json
import random
import subprocess
import sys
import tomllib
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent
R = random.Random(2026)
failed = passed = 0


def ok(cond, name):
    global failed, passed
    if cond:
        passed += 1
    else:
        failed += 1
        print("FAIL:", name)


# ------------------------------------------------------------ arithmetic

def det(A):
    """The determinant as a sum over permutations."""
    n = len(A)
    total = Fr(0)
    for perm in itertools.permutations(range(n)):
        sign = 1
        for i in range(n):
            for j in range(i + 1, n):
                if perm[i] > perm[j]:
                    sign = -sign
        term = Fr(sign)
        for i in range(n):
            term *= A[i][perm[i]]
        total += term
    return total


def rank(A):
    """The size of the largest square submatrix with a nonzero determinant."""
    m, n = len(A), len(A[0])
    for k in range(min(m, n), 0, -1):
        for rows in itertools.combinations(range(m), k):
            for cols in itertools.combinations(range(n), k):
                if det([[A[i][j] for j in cols] for i in rows]) != 0:
                    return k
    return 0


def mm(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]


def mv(A, x):
    return [sum(a * b for a, b in zip(row, x)) for row in A]


def tp(A):
    return [list(col) for col in zip(*A)]


def cols(vectors):
    """The matrix with the given vectors as its columns."""
    return tp(vectors)


def add(u, v):
    return [a + b for a, b in zip(u, v)]


def sub(u, v):
    return [a - b for a, b in zip(u, v)]


def comb(weights, vectors):
    return [sum(w * v[i] for w, v in zip(weights, vectors)) for i in range(len(vectors[0]))]


def zero(xs):
    return all(x == 0 for x in xs)


def zero_m(A):
    return all(zero(row) for row in A)


def eye(n):
    return [[Fr(int(i == j)) for j in range(n)] for i in range(n)]


def minus(A, c):
    """A - cI."""
    return [[A[i][j] - (c if i == j else 0) for j in range(len(A))] for i in range(len(A))]


def inverse(A):
    """By cofactors."""
    n, d = len(A), det(A)
    out = [[None] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            minor = [[A[r][c] for c in range(n) if c != j] for r in range(n) if r != i]
            out[j][i] = Fr((-1) ** (i + j)) * (det(minor) if n > 1 else 1) / d
    return out


def consistent(A, b):
    return rank(A) == rank([row + [x] for row, x in zip(A, b)])


# ------------------------------------------- the conditions, a second time

def formula_at(k, p, q):
    return [a * p + b * q + c * p * q for a, b, c in k]


def has_charpoly(A):
    """det(xI - A) = (x - 2)^2 (x + 1), compared at four points."""
    return all(det(minus([[-a for a in row] for row in A], -x)) == (x - 2) ** 2 * (x + 1) for x in range(4))


def discriminant(A):
    return (A[0][0] - A[1][1]) ** 2 + 4 * A[0][1] * A[1][0]


def probability(v):
    return all(x >= 0 for x in v) and sum(v) == 1


def no_solutions(x):
    A, b = [row[:3] for row in x["aug"]], [row[3] for row in x["aug"]]
    return [all(not zero(row) for row in A), not consistent(A, b)]


def line_of_solutions(x):
    A, b = [row[:3] for row in x["aug"]], [row[3] for row in x["aug"]]
    return [all(not zero(row) for row in A),
            all(rank([A[i], A[j]]) == 2 for i, j in ((0, 1), (0, 2), (1, 2))),
            consistent(A, b),
            rank(A) == 2]


def pairwise(x):
    vs = [x["u"], x["v"], x["w"]]
    return [all(rank(cols([vs[i], vs[j]])) == 2 for i, j in ((0, 1), (0, 2), (1, 2))),
            det(cols(vs)) == 0,
            not zero(x["c"]) and zero(comb(x["c"], vs))]


def common_span(x):
    U, V, b = x["p1"], x["p2"], x["b"]
    return [rank(cols(U)) == 2 and rank(cols(V)) == 2,
            not any(u == v for u in U for v in V),
            rank(cols(U + V)) == 3,
            not zero(b) and b not in U + V,
            comb(x["c"], U) == b,
            comb(x["d"], V) == b]


def not_identity(x):
    k, u, v = x["formula"], x["u"], x["v"]
    return [formula_at(k, 1, 0) == [1, 0] and formula_at(k, 0, 1) == [0, 1],
            k[0][2] != 0 or k[1][2] != 0,
            formula_at(k, u[0] + v[0], u[1] + v[1]) != add(formula_at(k, *u), formula_at(k, *v))]


def onto_dependent(x):
    A, u, v = x["a"], x["u"], x["v"]
    return [rank(A) == 2, rank(cols([u, v])) == 2, mv(A, u) == mv(A, v), not zero(mv(A, u))]


def zero_product(x):
    A, B = x["a"], x["b"]
    return [not zero_m(A) and not zero_m(B), zero_m(mm(A, B)), not zero_m(mm(B, A))]


def symmetric_product(x):
    A, B = x["a"], x["b"]
    scalar = lambda M: M[0][1] == 0 and M[1][0] == 0 and M[0][0] == M[1][1]
    AB = mm(A, B)
    return [A == tp(A) and B == tp(B), det(A) != 0 and det(B) != 0, not scalar(A) and not scalar(B), AB != tp(AB)]


def same_nul(x):
    A, B = x["a"], x["b"]
    ra, rb = rank(A), rank(B)
    stacked, side = rank(A + B), rank([p + q for p, q in zip(A, B)])
    return [ra == 2 and rb == 2, stacked == ra == rb, not side == ra == rb]


def shared_vector(x):
    A, v, y = x["a"], x["x"], x["y"]
    return [rank(A) == 2, mv(A, v) == y, not zero(y), zero(mv(A, y)), not zero_m(mm(A, A))]


def singular_sum(x):
    A, B = x["a"], x["b"]
    S = [add(p, q) for p, q in zip(A, B)]
    return [det(A) == 1 and det(B) == 1, not zero_m(S), det(S) == 0]


def area_length(x):
    A = x["a"]
    return [all(a != 0 for row in A for a in row), det(A) == 1,
            all(A[0][j] ** 2 + A[1][j] ** 2 != 1 for j in (0, 1))]


def identity_matrix(x):
    B, C, M = cols(x["b"]), cols(x["c"]), x["m"]
    return [det(B) != 0, det(C) != 0, mm(C, M) == B, any(M[i][j] != 0 for i in range(3) for j in range(3) if i != j)]


def agree_on_two(x):
    M, N, p = x["m"], x["n"], x["p"]
    return [det(M) != 0 and det(N) != 0, mv(M, [1, 1, 0]) == mv(N, [1, 1, 0]), mv(M, [0, 1, 1]) == mv(N, [0, 1, 1]), mv(M, p) != mv(N, p)]


def same_charpoly(x):
    A, B = x["a"], x["b"]
    ca, cb = has_charpoly(A), has_charpoly(B)
    # (None: not evaluated, until both have the characteristic polynomial)
    return [ca, cb, rank(minus(A, 2)) != rank(minus(B, 2)) if ca and cb else None]


def diagonalizable_sum(x):
    A, B = x["a"], x["b"]
    S = [add(p, q) for p, q in zip(A, B)]
    return [discriminant(A) > 0, discriminant(B) > 0, not zero_m(S), zero_m(mm(S, S))]


def no_convergence(x):
    T, s, v = x["t"], x["s"], x["v"]
    return [all(probability(c) for c in tp(T)), probability(s) and probability(v), mv(T, s) == s,
            rank(minus(T, 1)) == 2, mv(T, mv(T, mv(T, v))) == v, mv(T, v) != v]


def pagerank(x):
    L = x["links"]                      # L[i][j] = 1: page j links to page i
    out = [sum(L[i][j] for i in range(3)) for j in range(3)]
    walk = [[int(i == j) + L[i][j] for j in range(3)] for i in range(3)]
    two = mm(walk, walk)                # paths of at most two links
    linked, connected = all(out), all(two[i][j] > 0 for i in range(3) for j in range(3))
    if not (linked and connected):
        # Not a network the task allows: T is not computed (with a dangling
        # page it is not even stochastic), and the third condition is None.
        return [linked, connected, None]
    T = [[Fr(1, 6) + Fr(1, 2) * Fr(L[i][j], out[j]) for j in range(3)] for i in range(3)]
    assert all(sum(T[i][j] for i in range(3)) == 1 for j in range(3)), "T is stochastic"
    Tu = [sum(T[i][j] * Fr(1, 3) for j in range(3)) for i in range(3)]
    return [linked, connected, Tu != [Fr(1, 3)] * 3]


# Construct an example: the four pilot tasks.
def two_free(x):
    A, b = [row[:4] for row in x["aug"]], [row[4] for row in x["aug"]]
    pairs = all(rank([A[i], A[j]]) == 2 for i, j in ((0, 1), (0, 2), (1, 2)))
    return [pairs, rank(A) == rank(x["aug"]), rank(A) == 2]


def square_zero(x):
    A = x["a"]
    return [rank(A) == 2, zero_m(mm(A, A))]


def eigen_design(x):
    A = x["a"]
    # det(tI - A) = (t - 1)(t - 2)(t - 3), compared at four points (a cubic).
    char = all(det(minus([[-a for a in row] for row in A], -t)) == (t - 1) * (t - 2) * (t - 3) for t in (0, 4, 5, 7))
    below = any(A[i][j] != 0 for i in range(3) for j in range(i))
    above = any(A[i][j] != 0 for i in range(3) for j in range(i + 1, 3))
    return [char, below and above, [sum(row) for row in A] == [2, 2, 2]]


def plane_projection(x):
    P = x["p"]
    return [mm(P, P) == P, tp(P) == P, rank(P) == 2, [sum(row) for row in P] == [0, 0, 0]]


def oblique_projection(x):
    P, b, w = x["p"], x["b"], x["w"]
    residual = sub(b, mv(P, b))
    return [rank(P) == 1, mm(P, P) == P, consistent(P, w), sum(r * t for r, t in zip(residual, w)) != 0]


def many_best_fits(x):
    A, b, x1, x2 = x["a"], x["b"], x["x1"], x["x2"]
    AtA, Atb = mm(tp(A), A), mv(tp(A), b)
    return [all(not zero(c) for c in tp(A)), not consistent(A, b), x1 != x2, mv(AtA, x1) == Atb, mv(AtA, x2) == Atb]


# Construct an example: the fifty tasks of December 2026, one for each topic
# that had none.  Other methods than the companion's here too: reduced forms
# compared through row spaces (ranks of stacked matrices), pivot columns from
# the ranks of the leading columns, rotations and reflections from MᵀM = I and
# the determinant, characteristic polynomials compared at four points.

def flat(m):
    return [a for x in m for a in (flat(x) if isinstance(x, list) else [x])]


def nonzero(*ms):
    return all(a != 0 for a in flat(list(ms)))


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def parallel(u, v):
    return rank([list(u), list(v)]) < 2


def in_span(vs, b):
    return rank(cols(vs)) == rank(cols(vs + [b]))


def same_rows(A, B):
    """Equal row spaces (so equal reduced row-echelon forms)."""
    return rank(A) == rank(B) == rank(A + B)


def scale(k, A):
    return [[k * a for a in row] for row in A]


def charpoly_is(A, f):
    """det(tI - A) = f(t), compared at four points (both are cubics)."""
    return all(det(minus([[-a for a in row] for row in A], -t)) == f(t) for t in range(4))


PAIRS3 = ((0, 1), (0, 2), (1, 2))
TRIPLES4 = ((0, 1, 2), (0, 1, 3), (0, 2, 3), (1, 2, 3))


def prescribed_line(x):
    A, b = [row[:3] for row in x["aug"]], [row[3] for row in x["aug"]]
    # The line at t = 0 and t = 1: (1, 0, 2) and (2, 1, 1).
    return [nonzero(A), mv(A, [1, 0, 2]) == b, mv(A, [2, 1, 1]) == mv(A, [1, 0, 2]), rank(A) == 2]


def three_lines(x):
    A, b = [row[:2] for row in x["aug"]], [row[2] for row in x["aug"]]
    return [all(det([A[i], A[j]]) != 0 for i, j in PAIRS3), not consistent(A, b)]


def equivalent_not_row_equivalent(x):
    S = [x["s1"], x["s2"]]
    cons = [consistent([r[:2] for r in M], [r[2] for r in M]) for M in S]
    same = same_rows(S[0], S[1])
    return [all(not zero(r[:2]) for M in S for r in M), (not cons[0] and not cons[1]) or (cons[0] and cons[1] and same), not same]


def given_rref(x):
    A = x["a"]
    return [nonzero(A), same_rows(A, [[1, 2, 0, -1], [0, 0, 1, 3], [0, 0, 0, 0]])]


def forced_interchange(x):
    A = x["a"]
    return [nonzero(A), det(A) != 0, det([A[0][:2], A[1][:2]]) == 0]


def two_right_sides(x):
    A, b, c = x["a"], x["b"], x["c"]
    return [nonzero(A), consistent(A, b) and rank(A) < 3, not consistent(A, c)]


def sum_and_difference(x):
    u, v = x["u"], x["v"]
    return [nonzero(u, v), add(u, v) == [2, 0, 4], parallel(sub(u, v), [1, 1, 1])]


def two_products(x):
    A = x["a"]
    return [nonzero(A), zero(mv(A, [1, -1, 1])), mv(A, [2, 1, 0]) == [3, 3]]


def plane_from_three(x):
    A = x["a"]
    return [nonzero(A), not any(parallel(A[i], A[j]) for i, j in PAIRS3),
            zero(mv(A, [1, 1, 1, 1])) and zero(mv(A, [1, -1, 1, -1])), rank(A) == 2]


def solutions_decide_rows(x):
    A, b = x["a"], x["b"]
    return [nonzero(A), mv(A, [1, 1, 1]) == b and mv(A, [2, 3, 4]) == b, zero(mv(A, [1, -2, 1]))]


def one_bad_triple(x):
    vs = x["vs"]
    bad = [t for t in TRIPLES4[::-1] if det(cols([vs[i] for i in t])) == 0]
    return [nonzero(vs), not any(parallel(vs[i], vs[j]) for i, j in itertools.combinations(range(4), 2)),
            rank(cols(vs)) == 3, len(bad) == 1]


def every_three_independent(x):
    vs = x["vs"]
    return [nonzero(vs), det(cols(vs)) == 0, all(rank(cols([vs[i] for i in t])) == 3 for t in TRIPLES4)]


def range_through_two(x):
    A = x["a"]
    targets = [[1, 2, 3], [3, 2, 1]]
    return [nonzero(A), all(consistent(A, t) for t in targets), not any(parallel(c, t) for c in tp(A) for t in targets)]


def three_conditions_two(x):
    A = x["a"]
    return [nonzero(A), mv(A, [1, 2, 3]) == [1, 1, 1], mv(A, [1, 1, 1]) == [1, 2, 3], mv(A, [2, 3, 4]) == [2, 3, 4]]


def same_image(x):
    A = x["a"]
    return [nonzero(A), mv(A, [1, 2, 3]) == mv(A, [3, 2, 1]), zero(mv(A, [1, 0, -1])) and rank(A) == 2]


def pivot_columns(A):
    """Column j is a pivot column when it is not a combination of the columns before it."""
    C = tp(A)
    return [j for j in range(len(C)) if rank(cols(C[:j + 1])) > (rank(cols(C[:j])) if j else 0)]


def pivots_one_three(x):
    A = x["a"]
    return [nonzero(A), pivot_columns(A) == [0, 2]]


def half_a_rotation(x):
    A = x["a"]
    return [mm(tp(A), A) == eye(2) and det(A) == 1, mv(A, mv(A, [25, 0])) == [-7, 24]]


def two_mirrors(x):
    Q, P = x["q"], x["p"]
    mirror = lambda M: tp(M) == M and mm(M, M) == eye(2) and det(M) == -1
    return [mirror(Q) and mirror(P), nonzero(Q, P), mm(Q, P) == [[0, -1], [1, 0]]]


def two_shears(x):
    V, H, A = x["v"], x["h"], x["a"]
    vertical = V[0] == [1, 0] and V[1][1] == 1 and V[1][0] != 0
    horizontal = H[1] == [0, 1] and H[0][0] == 1 and H[0][1] != 0
    return [vertical and horizontal, A == mm(H, V), nonzero(A), mv(A, [1, 1]) == [3, 2]]


def line_to_line(x):
    M = x["formula"]
    t = mv(M, [1, 2])
    return [nonzero(M), mv(M, [1, 1]) == [1, 1], not zero(t) and parallel(t, [1, -1])]


def onto_chosen_line(x):
    A = x["a"]
    return [nonzero(A), rank(A) == 3, mv(A, [1, 1, 1, 1]) == mv(A, [1, 2, 3, 4])]


def sum_zero(x):
    A, B, C = x["a"], x["b"], x["c"]
    return [nonzero(A, B, C), zero_m([add(add(p, q), r) for p, q, r in zip(A, B, C)]), [sub(p, q) for p, q in zip(A, B)] == scale(2, eye(2))]


def square_root_of_identity(x):
    A, B, I = x["a"], x["b"], eye(2)
    return [nonzero(A, B), mm(A, A) == I and A != I and A != scale(-1, I), mm(A, B) == mm(B, A),
            rank([flat(B), flat(A)]) == 2 and rank([flat(B), flat(I)]) == 2]


def commutes_with_transpose(x):
    A = x["a"]
    return [nonzero(A), A != tp(A), mm(tp(A), A) == mm(A, tp(A))]


def inverse_is_square(x):
    A = x["a"]
    return [nonzero(A), A != eye(2), mm(mm(A, A), A) == eye(2)]


def elementary_kind(E):
    n, I = len(E), eye(len(E))
    diff = [(i, j) for i in range(n) for j in range(n) if E[i][j] != I[i][j]]
    if len(diff) == 1:
        i, j = diff[0]
        return ("scaling" if E[i][i] != 0 else None) if i == j else "replacement"
    permutation = all(a in (0, 1) for a in flat(E)) and all(sum(row) == 1 for row in E) and all(sum(c) == 1 for c in tp(E))
    moved = [i for i in range(n) if E[i] != I[i]]
    return "interchange" if permutation and len(moved) == 2 else None


def commuting_elementary(x):
    E, F = x["e"], x["f"]
    ke, kf = elementary_kind(E), elementary_kind(F)
    return [bool(ke and kf), (ke != kf) if ke and kf else None, mm(E, F) == mm(F, E), elementary_kind(mm(E, F)) is None]


def one_sided_inverse(x):
    A, B = x["a"], x["b"]
    return [nonzero(A, B), mm(A, B) == eye(2)]


def union_not_subspace(x):
    H, K, u, w = x["h"], x["k"], x["u"], x["w"]
    s, one = add(u, w), [1, 1, 1]
    return [rank(cols(H)) == 2 and rank(cols(K)) == 2, rank(cols(H + K)) == 3, in_span(H, one) and in_span(K, one),
            in_span(H, u) and in_span(K, w), not in_span(H, s) and not in_span(K, s)]


BASIS_H = [[1, 2, 0, 1], [2, 4, 1, 1], [0, 0, 1, -1], [1, 2, 1, 0]]


def basis_avoiding(x):
    vs = x["vs"]
    r = rank(cols(vs))
    return [nonzero(vs), not any(parallel(v, g) for v in vs for g in BASIS_H), all(in_span(BASIS_H, v) for v in vs),
            r == len(vs) == rank(cols(BASIS_H))]


def col_equals_col_transpose(x):
    A = x["a"]
    return [nonzero(A), rank(A) == 2, A != tp(A), rank(cols(tp(A) + A)) == 2]


def kernel_and_range(x):
    A = x["a"]
    return [nonzero(A), zero(mv(A, [1, 2, 3])), rank(A) == 2, all(sum(c) == 0 for c in tp(A))]


def terms_cancel(x):
    A = x["a"]
    cofactor = lambda j: (-1) ** j * det([[A[r][c] for c in range(3) if c != j] for r in (1, 2)])
    return [nonzero(A), all(A[0][j] * cofactor(j) != 0 for j in range(3)), det(A) == 0]


def det_one_large_entries(x):
    A = x["a"]
    return [all(a >= 2 for a in flat(A)), det(A) == 1]


def double_equals_square(x):
    A = x["a"]
    return [nonzero(A), det(A) != 0, det(scale(2, A)) == det(mm(A, A))]


def two_combinations(x):
    p, q = x["p"], x["q"]
    s = add(p, q)
    return [nonzero(p, q), sub(times(2, p), times(3, q)) == [5, 5, 5], s[2] == 0 and s[1] != 0]


def two_planes_of_polynomials(x):
    U, W = x["u"], x["w"]
    s, one = [1, 1, 1], [1, 0, 0]
    return [nonzero(U, W), rank(cols(U)) == 2 and rank(cols(W)) == 2, rank(cols(U + W)) == 3,
            in_span(U, s) and in_span(W, s), not in_span(U, one) and not in_span(W, one)]


def polynomials_to_symmetric(x):
    Ms = [x["t1"], x["tx"], x["tx2"]]
    total = [[sum(M[i][j] for M in Ms) for j in range(2)] for i in range(2)]
    return [nonzero(*Ms), all(M == tp(M) for M in Ms), total == eye(2), det([[M[0][0], M[0][1], M[1][1]] for M in Ms]) != 0]


def first_coordinate_sum(x):
    B = x["b"]
    basis = det(cols(B)) != 0
    # The first coordinate is the first row of the inverse of [b1 b2 b3].
    return [nonzero(B), basis, inverse(cols(B))[0] == [1, 1, 1] if basis else None]


def change_of_basis_own_inverse(x):
    B, C = x["b"], x["c"]
    bases = det(cols(B)) != 0 and det(cols(C)) != 0
    if bases:
        P = mm(inverse(cols(C)), cols(B))
        third = mm(P, P) == eye(2) and P != eye(2) and P != scale(-1, eye(2))
    else:
        third = None
    return [nonzero(B, C), bases, third, not any(parallel(b, c) for b in B for c in C)]


def derivative_shift(x):
    b = x["b"]
    d = lambda p: [p[1], 2 * p[2], 0]
    return [det(cols(b)) != 0, zero(d(b[0])) and d(b[1]) == b[0] and d(b[2]) == b[1], b[1][0] != 0 and nonzero(b[2])]


def eigenvalue_and_singular(x):
    A, v = x["a"], x["v"]
    return [nonzero(A), mv(A, [1, 1]) == [2, 2], det(A) == 0, not zero(v) and zero(mv(A, v))]


def triple_eigenvalue(x):
    A = x["a"]
    return [nonzero(A), charpoly_is(A, lambda t: (t - 2) ** 3)]


def plane_of_eigenvectors(x):
    A = x["a"]
    return [nonzero(A), charpoly_is(A, lambda t: t * (t - 3) ** 2),
            mv(A, [1, -1, 0]) == [3, -3, 0] and mv(A, [0, 1, -1]) == [0, 3, -3]]


def similar_to_jordan(x):
    P, B = x["p"], x["b"]
    return [nonzero(B), det(P) != 0, mm(P, B) == mm([[2, 1], [0, 2]], P)]


def sixty_degrees(x):
    u, v = x["u"], x["v"]
    d = dot(u, v)
    return [nonzero(u, v), d > 0 and 4 * d * d == dot(u, u) * dot(v, v)]


def three_orthogonal(x):
    vs = x["vs"]
    return [nonzero(vs), all(dot(v, v) == 4 for v in vs), all(dot(vs[i], vs[j]) == 0 for i, j in PAIRS3)]


def null_space_is_complement(x):
    A = x["a"]
    W = [[1, 1, 0, 1], [0, 1, 1, 1]]
    return [nonzero(A), all(in_span(W, row) for row in A), rank(A) == 2]


def integer_orthogonal_basis(x):
    vs, c = x["vs"], x["c"]
    third = None if any(zero(w) for w in vs) else all(c[i] == Fr(dot([1, 1, 1], w), dot(w, w)) for i, w in enumerate(vs))
    return [nonzero(vs), all(dot(vs[i], vs[j]) == 0 for i, j in PAIRS3), third]


def qr_chosen(x):
    A = x["a"]
    a1, a2 = tp(A)
    n1, m = dot(a1, a1), dot(a1, a2)
    return [nonzero(A), rank(A) == 2, n1 == 9, m == 9, None if n1 == 0 else dot(a2, a2) - Fr(m * m, n1) == 9]


def best_fit_chosen(x):
    A, b = x["a"], x["b"]
    return [nonzero(A), rank(A) == 2, not consistent(A, b), mv(mm(tp(A), A), [1, 1]) == mv(tp(A), b)]


EXAMPLES = {
    "ex1-prescribed-line": prescribed_line, "ex1-three-lines": three_lines,
    "ex1-equivalent-not-row-equivalent": equivalent_not_row_equivalent, "ex1-given-rref": given_rref,
    "ex1-forced-interchange": forced_interchange, "ex1-two-right-sides": two_right_sides,
    "ex2-sum-and-difference": sum_and_difference, "ex2-two-products": two_products,
    "ex2-plane-from-three": plane_from_three, "ex2-solutions-decide-rows": solutions_decide_rows,
    "ex2-one-bad-triple": one_bad_triple, "ex2-every-three-independent": every_three_independent,
    "ex3-range-through-two": range_through_two, "ex3-three-conditions-two": three_conditions_two,
    "ex3-same-image": same_image, "ex3-pivots-one-three": pivots_one_three,
    "ex3-half-a-rotation": half_a_rotation, "ex3-two-mirrors-quarter-turn": two_mirrors,
    "ex3-two-shears": two_shears, "ex3-line-to-line": line_to_line, "ex3-onto-chosen-line": onto_chosen_line,
    "ex4-sum-zero": sum_zero, "ex4-square-root-of-identity": square_root_of_identity,
    "ex4-commutes-with-transpose": commutes_with_transpose, "ex4-inverse-is-square": inverse_is_square,
    "ex4-commuting-elementary": commuting_elementary, "ex4-one-sided-inverse": one_sided_inverse,
    "ex5-union-not-subspace": union_not_subspace, "ex5-basis-avoiding": basis_avoiding,
    "ex5-col-equals-col-transpose": col_equals_col_transpose, "ex5-kernel-and-range": kernel_and_range,
    "ex6-terms-cancel": terms_cancel, "ex6-det-one-large-entries": det_one_large_entries,
    "ex6-double-equals-square": double_equals_square,
    "ex7-two-combinations": two_combinations, "ex7-two-planes-of-polynomials": two_planes_of_polynomials,
    "ex7-polynomials-to-symmetric": polynomials_to_symmetric, "ex7-first-coordinate-sum": first_coordinate_sum,
    "ex7-change-of-basis-own-inverse": change_of_basis_own_inverse, "ex7-derivative-shift": derivative_shift,
    "ex8-eigenvalue-and-singular": eigenvalue_and_singular, "ex8-triple-eigenvalue": triple_eigenvalue,
    "ex8-plane-of-eigenvectors": plane_of_eigenvectors, "ex8-similar-to-jordan": similar_to_jordan,
    "ex10-sixty-degrees": sixty_degrees, "ex10-three-orthogonal-length-two": three_orthogonal,
    "ex10-null-space-is-complement": null_space_is_complement, "ex10-integer-orthogonal-basis": integer_orthogonal_basis,
    "ex10-qr-chosen-in-advance": qr_chosen, "ex10-best-fit-chosen": best_fit_chosen,
}


REFERENCE = {
    "cx1-no-solutions": no_solutions, "cx1-line-of-solutions": line_of_solutions,
    "cx2-pairwise": pairwise, "cx2-common-span": common_span,
    "cx3-not-identity": not_identity, "cx3-onto-dependent": onto_dependent,
    "cx4-zero-product": zero_product, "cx4-symmetric-product": symmetric_product,
    "cx5-same-nul": same_nul, "cx5-shared-vector": shared_vector,
    "cx6-singular-sum": singular_sum, "cx6-area-length": area_length,
    "cx7-identity-matrix": identity_matrix, "cx7-agree-on-two": agree_on_two,
    "cx8-same-charpoly": same_charpoly, "cx8-diagonalizable-sum": diagonalizable_sum,
    "cx9-no-convergence": no_convergence, "cx9-pagerank": pagerank,
    "cx10-oblique-projection": oblique_projection, "cx10-many-best-fits": many_best_fits,
    "ex1-two-free": two_free, "ex5-square-zero": square_zero, "ex8-eigen-design": eigen_design, "ex10-plane-projection": plane_projection,
    **EXAMPLES,
}

# What each task's fields hold: how a construction is written for the
# companion, made at random, and changed.  `whole` fields take integers.
MAT, VEC, VECS = "matrix", "vector", "vectors"
SCHEMA = {
    "cx1-no-solutions": {"aug": ("aug", 2, 4)},
    "cx1-line-of-solutions": {"aug": ("aug", 3, 4)},
    "cx2-pairwise": {"u": (VEC, 3), "v": (VEC, 3), "w": (VEC, 3), "c": (VEC, 3)},
    "cx2-common-span": {"p1": (VECS, 2, 3), "p2": (VECS, 2, 3), "b": (VEC, 3), "c": (VEC, 2), "d": (VEC, 2)},
    "cx3-not-identity": {"formula": ("formula", 2, 3), "u": (VEC, 2), "v": (VEC, 2)},
    "cx3-onto-dependent": {"a": (MAT, 2, 3), "u": (VEC, 3), "v": (VEC, 3)},
    "cx4-zero-product": {"a": (MAT, 2, 2), "b": (MAT, 2, 2)},
    "cx4-symmetric-product": {"a": (MAT, 2, 2), "b": (MAT, 2, 2)},
    "cx5-same-nul": {"a": (MAT, 3, 3), "b": (MAT, 3, 3)},
    "cx5-shared-vector": {"a": (MAT, 3, 3), "x": (VEC, 3), "y": (VEC, 3)},
    "cx6-singular-sum": {"a": (MAT, 2, 2), "b": (MAT, 2, 2)},
    "cx6-area-length": {"a": (MAT, 2, 2)},
    "cx7-identity-matrix": {"b": ("polys", 3, 3), "c": ("polys", 3, 3), "m": (MAT, 3, 3)},
    "cx7-agree-on-two": {"m": (MAT, 3, 3), "n": (MAT, 3, 3), "p": ("poly", 3)},
    "cx8-same-charpoly": {"a": (MAT, 3, 3), "b": (MAT, 3, 3)},
    "cx8-diagonalizable-sum": {"a": (MAT, 2, 2), "b": (MAT, 2, 2)},
    "cx9-no-convergence": {"t": (MAT, 3, 3), "s": (VEC, 3), "v": (VEC, 3)},
    "cx9-pagerank": {"links": ("links", 3, 3)},
    "cx10-oblique-projection": {"p": (MAT, 2, 2), "b": (VEC, 2), "w": (VEC, 2)},
    "cx10-many-best-fits": {"a": (MAT, 3, 2), "b": (VEC, 3), "x1": (VEC, 2), "x2": (VEC, 2)},
    "ex1-two-free": {"aug": ("aug", 3, 5)},
    "ex5-square-zero": {"a": (MAT, 4, 4)},
    "ex8-eigen-design": {"a": (MAT, 3, 3)},
    "ex10-plane-projection": {"p": (MAT, 3, 3)},
}
# Fields where fractions are allowed (everything else is integers).
FRACTIONS = {("cx2-pairwise", "c"), ("cx2-common-span", "c"), ("cx2-common-span", "d"), ("cx7-identity-matrix", "m"),
             ("cx7-agree-on-two", "m"), ("cx7-agree-on-two", "n"), ("cx9-no-convergence", "t"), ("cx9-no-convergence", "s"),
             ("cx9-no-convergence", "v"), ("cx10-many-best-fits", "x1"), ("cx10-many-best-fits", "x2"), ("ex10-plane-projection", "p")}


# --------------------------------------------------------------- writing

def num(q):
    q = Fr(q)
    return str(q.numerator) if q.denominator == 1 else f"{q.numerator}/{q.denominator}"


def terms(coefficients, names):
    """1, -1 and 0 coefficients as a person writes them: x - y + 2xy."""
    out = ""
    for q, name in zip(coefficients, names):
        q = Fr(q)
        if q == 0:
            continue
        size = abs(q)
        body = "" if (size == 1 and name) else num(size) if size.denominator == 1 else f"({num(size)})"
        if out:
            out += " - " if q < 0 else " + "
        elif q < 0:
            out += "-"
        out += body + name
    return out or "0"


def write(task, x):
    values = {}
    for key, spec in SCHEMA[task].items():
        v = x[key]
        kind = spec[0]
        if kind == MAT or kind == "links":
            values[key] = "[" + "; ".join(" ".join(num(a) for a in row) for row in v) + "]"
        elif kind == "aug":
            values[key] = "[" + "; ".join(" ".join(num(a) for a in row[:-1]) + " | " + num(row[-1]) for row in v) + "]"
        elif kind == VEC:
            values[key] = "(" + ", ".join(num(a) for a in v) + ")"
        elif kind in (VECS, "list"):
            values[key] = "\n".join("(" + ", ".join(num(a) for a in vec) + ")" for vec in v)
        elif kind == "linear":
            values[key] = "T(x, y) = (" + ", ".join(terms(row, ["x", "y"]) for row in v) + ")"
        elif kind == "formula":
            values[key] = "T(x, y) = (" + ", ".join(terms(row, ["x", "y", "xy"]) for row in v) + ")"
        elif kind == "polys":
            values[key] = ", ".join(terms(p, ["", "x", "x^2"]) for p in v)
        elif kind == "poly":
            values[key] = terms(v, ["", "x", "x^2"])
    return values


# -------------------------------------------------------------- at random

def ri(lo=-3, hi=3):
    return R.randint(lo, hi)


def nz(lo=-3, hi=3):
    while True:
        x = ri(lo, hi)
        if x:
            return x


def rvec(n, lo=-3, hi=3):
    return [ri(lo, hi) for _ in range(n)]


def nzvec(n, lo=-3, hi=3):
    while True:
        v = rvec(n, lo, hi)
        if not zero(v):
            return v


def rmat(m, n, lo=-3, hi=3):
    return [rvec(n, lo, hi) for _ in range(m)]


def invertible(n, lo=-2, hi=2):
    while True:
        A = rmat(n, n, lo, hi)
        if det(A) != 0:
            return A


def unimodular(n, steps=3):
    """An integer matrix with determinant 1 or -1: shears, swaps and signs."""
    A = [[int(i == j) for j in range(n)] for i in range(n)]
    for _ in range(steps):
        i, j = R.sample(range(n), 2)
        move = R.random()
        if move < 0.7:
            k = nz(-2, 2)
            A[i] = [a + k * b for a, b in zip(A[i], A[j])]
        elif move < 0.85:
            A[i], A[j] = A[j], A[i]
        else:
            A[i] = [-a for a in A[i]]
    return A


def conjugate(S, N):
    """S N S^{-1}, an integer matrix when S is unimodular."""
    return [[int(a) for a in row] for row in mm(mm(S, N), inverse(S))]


def times(k, v):
    return [k * a for a in v]


def cross(u, v):
    return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]


def made_no_solutions():
    r, k = nzvec(3), nz(-2, 2)
    d = ri()
    return {"aug": [r + [d], [k * a for a in r] + [k * d + nz()]]}


def made_line():
    while True:
        r1, r2 = nzvec(3), nzvec(3)
        if rank([r1, r2]) == 2:
            break
    a, b, d1, d2 = nz(-2, 2), nz(-2, 2), ri(), ri()
    rows = [r1 + [d1], r2 + [d2], [a * p + b * q for p, q in zip(r1, r2)] + [a * d1 + b * d2]]
    R.shuffle(rows)
    return {"aug": rows}


def made_pairwise():
    while True:
        u, v = nzvec(3), nzvec(3)
        if rank(cols([u, v])) == 2:
            break
    a, b, t = nz(-2, 2), nz(-2, 2), R.choice([1, -1, 2, Fr(1, 2), 3])
    return {"u": u, "v": v, "w": comb([a, b], [u, v]), "c": [a * t, b * t, -t]}


def made_common_span():
    while True:
        line, p, q = nzvec(3, -2, 2), nzvec(3, -2, 2), nzvec(3, -2, 2)
        if det(cols([line, p, q])) != 0:
            break
    a, b, t = nz(-2, 2), nz(-2, 2), nz(-2, 2)
    U = [p, add(p, [a * x for x in line])]
    V = [q, add(q, [b * x for x in line])]
    x = {"p1": U, "p2": V, "b": [t * x for x in line], "c": [Fr(-t, a), Fr(t, a)], "d": [Fr(-t, b), Fr(t, b)]}
    if R.random() < 0.5:
        x["p1"], x["c"] = U[::-1], x["c"][::-1]
    return x


def made_not_identity():
    while True:
        c, f = ri(), ri()
        u, v = rvec(2), rvec(2)
        if (c or f) and u[0] * v[1] + u[1] * v[0] != 0:
            return {"formula": [[1, 0, c], [0, 1, f]], "u": u, "v": v}


def made_onto_dependent():
    while True:
        A = rmat(2, 3, -2, 2)
        if rank(A) != 2:
            continue
        kernel = cross(A[0], A[1])
        u, k = rvec(3, -2, 2), nz(-2, 2)
        v = add(u, [k * x for x in kernel])
        if not zero(mv(A, u)) and rank(cols([u, v])) == 2:
            return {"a": A, "u": u, "v": v}


def made_zero_product():
    # A = x y^T and B = z w^T with y . z = 0, so that AB = 0.
    x, y, w, k = nzvec(2), nzvec(2), nzvec(2), nz(-2, 2)
    z = [-y[1] * k, y[0] * k]
    return {"a": [[x[0] * y[0], x[0] * y[1]], [x[1] * y[0], x[1] * y[1]]], "b": [[z[0] * w[0], z[0] * w[1]], [z[1] * w[0], z[1] * w[1]]]}


def made_symmetric_product():
    sym = lambda: (lambda a, b, d: [[a, b], [b, d]])(ri(), ri(), ri())
    return {"a": sym(), "b": sym()}


def rank_two():
    while True:
        r1, r2 = nzvec(3, -2, 2), nzvec(3, -2, 2)
        if rank([r1, r2]) == 2:
            a, b = ri(-1, 1), ri(-1, 1)
            rows = [r1, r2, [a * p + b * q for p, q in zip(r1, r2)]]
            R.shuffle(rows)
            return rows


def made_same_nul():
    A = rank_two()
    return {"a": A, "b": mm(invertible(3), A)}


def made_shared_vector():
    S = unimodular(3)
    A = conjugate(S, [[0, nz(-2, 2), 0], [0, 0, 0], [0, 0, nz(-2, 2)]])
    v = times(nz(-2, 2), tp(S)[1])
    return {"a": A, "x": v, "y": mv(A, v)}


def made_singular_sum():
    U = unimodular(2)
    if det(U) != 1:
        U[0] = [-a for a in U[0]]
    B = mm(U, [[-1, nz()], [0, -1]]) if R.random() < 0.5 else mm([[-1, 0], [nz(), -1]], U)
    return {"a": U, "b": B}


def made_area_length():
    while True:
        U = unimodular(2, 4)
        if det(U) != 1:
            U[0] = [-a for a in U[0]]
        if all(a for row in U for a in row):
            return {"a": U}


def made_identity_matrix():
    B, C = invertible(3), invertible(3)
    return {"b": tp(B), "c": tp(C), "m": mm(inverse(C), B)}


def made_agree_on_two():
    M, w, k = invertible(3), nzvec(3, -2, 2), nz(-2, 2)
    N = [[M[i][j] + w[i] * k * phi for j, phi in enumerate((1, -1, 1))] for i in range(3)]
    return {"m": M, "n": N, "p": rvec(3, -2, 2)}


def made_same_charpoly():
    D = [[2, 0, 0], [0, 2, 0], [0, 0, -1]]
    J = [[2, nz(-2, 2), 0], [0, 2, 0], [0, 0, -1]]
    kinds = R.choice([(D, J)] * 5 + [(D, D), (J, J)])
    pair = [conjugate(unimodular(3), kinds[0]), conjugate(unimodular(3), kinds[1])]
    R.shuffle(pair)
    return {"a": pair[0], "b": pair[1]}


def made_diagonalizable_sum():
    while True:
        a, b, k = ri(-2, 2), ri(-2, 2), nz(-2, 2)
        N = [[-a * b * k, a * a * k], [-b * b * k, a * b * k]]
        A = rmat(2, 2)
        B = [sub(p, q) for p, q in zip(N, A)]
        if not zero_m(N) and discriminant(A) > 0 and discriminant(B) > 0:
            return {"a": A, "b": B}


def made_no_convergence():
    cycle = [[0, 0, 1], [1, 0, 0], [0, 1, 0]]
    T = cycle if R.random() < 0.5 else tp(cycle)
    parts = [Fr(R.randint(0, 4)) for _ in range(3)]
    total = sum(parts) or 1
    v = [p / total for p in parts] if sum(parts) else [Fr(1), Fr(0), Fr(0)]
    return {"t": T, "s": [Fr(1, 3)] * 3, "v": v}


def stochastic():
    column = lambda: (lambda p: [x / sum(p) for x in p])([Fr(R.randint(0, 3)) for _ in range(2)] + [Fr(R.randint(1, 3))])
    return tp([R.sample(column(), 3) for _ in range(3)])


def made_oblique_projection():
    x, y = R.choice([([1, 0], [1, nz()]), ([0, 1], [nz(), 1]), ([1, 1], [2, -1]), ([1, -1], [2, 1]), ([2, 1], [1, -1]), ([1, 2], [-1, 1]), ([3, 2], [1, -1])])
    P = [[x[0] * y[0], x[0] * y[1]], [x[1] * y[0], x[1] * y[1]]]
    return {"p": P, "b": rvec(2), "w": times(nz(-2, 2), x)}


def made_many_best_fits():
    while True:
        c, d, t = nzvec(3, -2, 2), [nz(-2, 2), nz(-2, 2)], ri(-2, 2)
        n = cross(c, nzvec(3, -2, 2))
        if not zero(n):
            break
    b = add([t * a for a in c], n)
    x1 = R.choice([[Fr(t, d[0]), Fr(0)], [Fr(0), Fr(t, d[1])]])
    k = R.choice([1, -1, 2, Fr(1, 2)])
    return {"a": [[a * d[0], a * d[1]] for a in c], "b": b, "x1": x1, "x2": add(x1, [-k * d[1], k * d[0]])}


def made_two_free():
    """Two independent equations and a third that is a sum of nonzero
    multiples of them (sometimes with a constant that does not fit)."""
    while True:
        r1, r2 = nzvec(4, -2, 2), nzvec(4, -2, 2)
        if rank([r1, r2]) == 2:
            break
    a, b = nz(-2, 2), nz(-2, 2)
    c1, c2 = ri(), ri()
    r3 = [a * p + b * q for p, q in zip(r1, r2)]
    c3 = a * c1 + b * c2 + (nz() if R.random() < 0.15 else 0)
    rows = [r1 + [c1], r2 + [c2], r3 + [c3]]
    R.shuffle(rows)
    return {"aug": rows}


def made_square_zero():
    """S N S^{-1} for a 4 x 4 matrix N of rank 2 with N^2 = 0 (sometimes of
    rank 1, or with a square that is not zero)."""
    kind = R.random()
    if kind < 0.75:
        N = [[0, 0, nz(), ri()], [0, 0, 0, nz()], [0, 0, 0, 0], [0, 0, 0, 0]]
        if rank(N) < 2:
            N[0][3] = 0
    elif kind < 0.88:
        N = [[0, 0, nz(), 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]               # rank 1, square zero
    else:
        N = [[0, nz(), 0, 0], [0, 0, nz(), 0], [0, 0, 0, 0], [0, 0, 0, 0]]            # rank 2, square not zero
    return {"a": conjugate(unimodular(4, 4), N)}


def made_eigen_design():
    """S D S^{-1} with D diagonal and (1, 1, 1) the second column of S."""
    W = [[1, 1, 0], [0, 1, 0], [0, 1, 1]]            # unimodular; its second column is (1, 1, 1)
    while True:
        a, b, e, f = ri(-2, 2), ri(-2, 2), ri(-2, 2), ri(-2, 2)
        if a * f - b * e in (1, -1):
            break
    G = [[a, 0, b], [ri(-2, 2), 1, ri(-2, 2)], [e, 0, f]]     # unimodular, and G e2 = e2
    S = mm(W, G)
    kind = R.random()
    d = R.choice([(1, 2, 3), (3, 2, 1)]) if kind < 0.8 else R.choice([(1, 2, 2), (0, 2, 3), (1, 3, 2), (2, 1, 3)])
    D = [[d[0], 0, 0], [0, d[1], 0], [0, 0, d[2]]]
    return {"a": conjugate(S, D)}


def made_plane_projection():
    """The projection onto the plane orthogonal to (1, 1, 1), and its near
    relatives: another plane, a line, an oblique projection along (1, 1, 1)."""
    kind = R.random()
    third = Fr(1, 3)
    if kind < 0.5:
        return {"p": [[Fr(int(i == j)) - third for j in range(3)] for i in range(3)]}
    if kind < 0.65:                                  # orthogonal projection onto the plane orthogonal to another vector
        n = R.choice([[1, 0, 0], [1, 1, 0], [1, -1, 0], [1, 2, 2], [0, 1, 1]])
        nn = sum(a * a for a in n)
        return {"p": [[Fr(int(i == j)) - Fr(n[i] * n[j], nn) for j in range(3)] for i in range(3)]}
    if kind < 0.8:                                   # along (1, 1, 1), onto a plane that is not orthogonal to it
        while True:
            w = nzvec(3, -2, 2)
            if sum(w) != 0:
                break
        return {"p": [[Fr(int(i == j)) - Fr(w[j], sum(w)) for j in range(3)] for i in range(3)]}
    if kind < 0.9:                                   # the projection onto the line of (1, 1, 1), and onto another line in the plane
        v = R.choice([[1, 1, 1], [1, -1, 0], [1, 1, -2]])
        vv = sum(a * a for a in v)
        return {"p": [[Fr(v[i] * v[j], vv) for j in range(3)] for i in range(3)]}
    k = R.choice([Fr(1, 2), Fr(2), Fr(-1)])          # symmetric, rank 2, kills (1, 1, 1), but not its own square
    return {"p": [[k * (Fr(int(i == j)) - third) for j in range(3)] for i in range(3)]}


MADE = {
    "cx1-no-solutions": made_no_solutions, "cx1-line-of-solutions": made_line,
    "cx2-pairwise": made_pairwise, "cx2-common-span": made_common_span,
    "cx3-not-identity": made_not_identity, "cx3-onto-dependent": made_onto_dependent,
    "cx4-zero-product": made_zero_product, "cx4-symmetric-product": made_symmetric_product,
    "cx5-same-nul": made_same_nul, "cx5-shared-vector": made_shared_vector,
    "cx6-singular-sum": made_singular_sum, "cx6-area-length": made_area_length,
    "cx7-identity-matrix": made_identity_matrix, "cx7-agree-on-two": made_agree_on_two,
    "cx8-same-charpoly": made_same_charpoly, "cx8-diagonalizable-sum": made_diagonalizable_sum,
    "cx9-no-convergence": made_no_convergence,
    "cx10-oblique-projection": made_oblique_projection, "cx10-many-best-fits": made_many_best_fits,
    "ex1-two-free": made_two_free, "ex5-square-zero": made_square_zero, "ex8-eigen-design": made_eigen_design, "ex10-plane-projection": made_plane_projection,
}


# The fifty examples (December 2026): their fields, and constructions made
# at random, most of them valid, built in different ways.
LIN, LIST = "linear", "list"
SCHEMA_EXAMPLES = {
    "ex1-prescribed-line": {"aug": ("aug", 2, 4)},
    "ex1-three-lines": {"aug": ("aug", 3, 3)},
    "ex1-equivalent-not-row-equivalent": {"s1": ("aug", 2, 3), "s2": ("aug", 2, 3)},
    "ex1-given-rref": {"a": (MAT, 3, 4)},
    "ex1-forced-interchange": {"a": (MAT, 3, 3)},
    "ex1-two-right-sides": {"a": (MAT, 3, 3), "b": (VEC, 3), "c": (VEC, 3)},
    "ex2-sum-and-difference": {"u": (VEC, 3), "v": (VEC, 3)},
    "ex2-two-products": {"a": (MAT, 2, 3)},
    "ex2-plane-from-three": {"a": (MAT, 3, 4)},
    "ex2-solutions-decide-rows": {"a": (MAT, 2, 3), "b": (VEC, 2)},
    "ex2-one-bad-triple": {"vs": (VECS, 4, 3)},
    "ex2-every-three-independent": {"vs": (VECS, 4, 4)},
    "ex3-range-through-two": {"a": (MAT, 3, 2)},
    "ex3-three-conditions-two": {"a": (MAT, 3, 3)},
    "ex3-same-image": {"a": (MAT, 3, 3)},
    "ex3-pivots-one-three": {"a": (MAT, 3, 4)},
    "ex3-half-a-rotation": {"a": (MAT, 2, 2)},
    "ex3-two-mirrors-quarter-turn": {"q": (MAT, 2, 2), "p": (MAT, 2, 2)},
    "ex3-two-shears": {"v": (MAT, 2, 2), "h": (MAT, 2, 2), "a": (MAT, 2, 2)},
    "ex3-line-to-line": {"formula": (LIN, 2, 2)},
    "ex3-onto-chosen-line": {"a": (MAT, 3, 4)},
    "ex4-sum-zero": {"a": (MAT, 2, 2), "b": (MAT, 2, 2), "c": (MAT, 2, 2)},
    "ex4-square-root-of-identity": {"a": (MAT, 2, 2), "b": (MAT, 2, 2)},
    "ex4-commutes-with-transpose": {"a": (MAT, 2, 2)},
    "ex4-inverse-is-square": {"a": (MAT, 2, 2)},
    "ex4-commuting-elementary": {"e": (MAT, 3, 3), "f": (MAT, 3, 3)},
    "ex4-one-sided-inverse": {"a": (MAT, 2, 3), "b": (MAT, 3, 2)},
    "ex5-union-not-subspace": {"h": (VECS, 2, 3), "k": (VECS, 2, 3), "u": (VEC, 3), "w": (VEC, 3)},
    "ex5-basis-avoiding": {"vs": (LIST, 4)},
    "ex5-col-equals-col-transpose": {"a": (MAT, 3, 3)},
    "ex5-kernel-and-range": {"a": (MAT, 3, 3)},
    "ex6-terms-cancel": {"a": (MAT, 3, 3)},
    "ex6-det-one-large-entries": {"a": (MAT, 3, 3)},
    "ex6-double-equals-square": {"a": (MAT, 3, 3)},
    "ex7-two-combinations": {"p": ("poly", 3), "q": ("poly", 3)},
    "ex7-two-planes-of-polynomials": {"u": ("polys", 2, 3), "w": ("polys", 2, 3)},
    "ex7-polynomials-to-symmetric": {"t1": (MAT, 2, 2), "tx": (MAT, 2, 2), "tx2": (MAT, 2, 2)},
    "ex7-first-coordinate-sum": {"b": (VECS, 3, 3)},
    "ex7-change-of-basis-own-inverse": {"b": (VECS, 2, 2), "c": (VECS, 2, 2)},
    "ex7-derivative-shift": {"b": ("polys", 3, 3)},
    "ex8-eigenvalue-and-singular": {"a": (MAT, 2, 2), "v": (VEC, 2)},
    "ex8-triple-eigenvalue": {"a": (MAT, 3, 3)},
    "ex8-plane-of-eigenvectors": {"a": (MAT, 3, 3)},
    "ex8-similar-to-jordan": {"p": (MAT, 2, 2), "b": (MAT, 2, 2)},
    "ex10-sixty-degrees": {"u": (VEC, 3), "v": (VEC, 3)},
    "ex10-three-orthogonal-length-two": {"vs": (VECS, 3, 4)},
    "ex10-null-space-is-complement": {"a": (MAT, 3, 4)},
    "ex10-integer-orthogonal-basis": {"vs": (VECS, 3, 3), "c": (VEC, 3)},
    "ex10-qr-chosen-in-advance": {"a": (MAT, 3, 2)},
    "ex10-best-fit-chosen": {"a": (MAT, 3, 2), "b": (VEC, 3)},
}
FRACTIONS_EXAMPLES = {
    ("ex3-half-a-rotation", "a"), ("ex3-two-mirrors-quarter-turn", "q"), ("ex3-two-mirrors-quarter-turn", "p"),
    ("ex3-two-shears", "v"), ("ex3-two-shears", "h"), ("ex3-two-shears", "a"),
    ("ex4-commuting-elementary", "e"), ("ex4-commuting-elementary", "f"),
    ("ex7-two-combinations", "p"), ("ex7-two-combinations", "q"), ("ex7-two-planes-of-polynomials", "u"), ("ex7-two-planes-of-polynomials", "w"),
    ("ex7-polynomials-to-symmetric", "t1"), ("ex7-polynomials-to-symmetric", "tx"), ("ex7-polynomials-to-symmetric", "tx2"),
    ("ex7-derivative-shift", "b"), ("ex8-eigenvalue-and-singular", "v"), ("ex10-integer-orthogonal-basis", "c"),
}


def nonzero_vec(n, lo=-3, hi=3):
    return [nz(lo, hi) for _ in range(n)]


def independent(n, k, lo=-3, hi=3):
    """k linearly independent vectors in R^n with no zero entry."""
    while True:
        vs = [nonzero_vec(n, lo, hi) for _ in range(k)]
        if rank(cols(vs)) == k:
            return vs


def made_prescribed_line():
    def row():
        while True:
            a1, a2 = nz(), nz()
            if a1 + a2:
                return [a1, a2, a1 + a2, a1 + 2 * (a1 + a2)]
    return {"aug": [row(), row()]}


def made_three_lines():
    A = [nonzero_vec(2) for _ in range(3)]
    return {"aug": [r + [ri()] for r in A]}


def made_equivalent():
    def inconsistent():
        r, k, c = nonzero_vec(2), nz(-2, 2), ri()
        rows = [r + [c], [k * a for a in r] + [k * c + nz()]]
        R.shuffle(rows)
        return rows
    s1 = inconsistent()
    if R.random() < 0.15:                                # the same system, rows scaled and swapped: row equivalent
        k = nz(-2, 2)
        return {"s1": s1, "s2": [[k * a for a in s1[1]], list(s1[0])]}
    if R.random() < 0.1:                                 # two consistent systems with the same solution
        p, A = rvec(2), [nonzero_vec(2) for _ in range(2)]
        B = mm(unimodular(2), A)
        return {"s1": [r + [dot(r, p)] for r in A], "s2": [r + [dot(r, p)] for r in B]}
    return {"s1": s1, "s2": inconsistent()}


def made_given_rref():
    def row():
        while True:
            a, b = nz(), nz()
            if a != 3 * b:
                return [a, 2 * a, b, -a + 3 * b]
    return {"a": [row() for _ in range(3)]}


def made_forced_interchange():
    p, q, s, t = nz(), nz(), nz(-2, 2), nz(-2, 2)
    return {"a": [[s * p, s * q, nz()], [t * p, t * q, nz()], nonzero_vec(3)]}


def made_two_right_sides():
    r1, r2 = independent(3, 2)
    a, b = nz(-2, 2), nz(-2, 2)
    A = [r1, r2, [a * p + b * q for p, q in zip(r1, r2)]]
    if R.random() < 0.2:                                 # rank 1
        A = [r1, times(nz(-2, 2), r1), times(nz(-2, 2), r1)]
    R.shuffle(A)
    return {"a": A, "b": mv(A, rvec(3, -2, 2)), "c": rvec(3)}


def made_sum_and_difference():
    k = R.choice([-10, -8, -6, 6, 8, 10, 12, -12, 2, 0, 4])
    h = k // 2
    return {"u": [1 + h, h, 2 + h], "v": [1 - h, -h, 2 - h]}


def made_two_products():
    a, b = ri(-4, 4), ri(-4, 4)
    c1, c2 = [a, b], [3 - 2 * a, 3 - 2 * b]
    return {"a": cols([c1, c2, sub(c2, c1)])}


def made_plane_from_three():
    rows = [(lambda a, b: [a, b, -a, -b])(nz(), nz()) for _ in range(3)]
    return {"a": rows}


def made_solutions_decide_rows():
    k1, k2 = nz(), nz()
    A = [[4 * k1, k1, -2 * k1], [4 * k2, k2, -2 * k2]]
    return {"a": A, "b": mv(A, [1, 1, 1])}


def made_one_bad_triple():
    u1, u2 = independent(3, 2)
    u3 = add(times(nz(-2, 2), u1), times(nz(-2, 2), u2))
    while True:
        u4 = nonzero_vec(3)
        if det(cols([u1, u2, u4])) != 0:
            break
    vs = [u1, u2, u3, u4]
    R.shuffle(vs)
    return {"vs": vs}


def made_every_three_independent():
    u1, u2, u3 = independent(4, 3, -2, 2)
    vs = [u1, u2, u3, comb([nz(-2, 2), nz(-2, 2), nz(-2, 2)], [u1, u2, u3])]
    R.shuffle(vs)
    return {"vs": vs}


def made_range_through_two():
    t1, t2 = [1, 2, 3], [3, 2, 1]
    while True:
        c = [comb([nz(-3, 3), nz(-3, 3)], [t1, t2]) for _ in range(2)]
        if (nonzero(c) and rank(cols(c)) == 2) or R.random() < 0.1:
            return {"a": cols(c)}


def made_three_conditions_two():
    M = cols([[1, 2, 3], [1, 1, 1], [0, 0, 1]])          # determinant -1: the matrix below has integer entries
    images = cols([[1, 1, 1], [1, 2, 3], nonzero_vec(3)])
    return {"a": [[int(a) for a in row] for row in mm(images, inverse(M))]}


def made_same_image():
    c1, c2 = independent(3, 2)
    if R.random() < 0.1:
        c2 = times(nz(-2, 2), c1)
    return {"a": cols([c1, c2, c1])}


def made_pivots_one_three():
    c1, c3 = independent(3, 2)
    c2, c4 = times(nz(-2, 2), c1), add(times(nz(-2, 2), c1), times(nz(-2, 2), c3))
    return {"a": cols([c1, c2, c3, c4])}


def made_half_a_rotation():
    c, s = Fr(3, 5), Fr(4, 5)
    kind = R.random()
    if kind < 0.6:
        k = R.choice([1, -1])
        return {"a": [[k * c, -k * s], [k * s, k * c]]}
    if kind < 0.75:                                      # the rotation the other way
        return {"a": [[c, s], [-s, c]]}
    if kind < 0.9:                                       # another Pythagorean rotation
        return {"a": [[Fr(5, 13), Fr(-12, 13)], [Fr(12, 13), Fr(5, 13)]]}
    return {"a": [[c, -s], [s, -c]]}                    # a reflection


def reflection(m):
    m = Fr(m)
    return [[(1 - m * m) / (1 + m * m), 2 * m / (1 + m * m)], [2 * m / (1 + m * m), (m * m - 1) / (1 + m * m)]]


def made_two_mirrors():
    n = Fr(R.choice([2, 3, -2, -3, 4]), R.choice([1, 2, 3, 5]))
    if n in (0, 1, -1):
        n = Fr(1, 2)
    m = (1 + n) / (1 - n)
    q, p = reflection(m), reflection(n)
    if R.random() < 0.15:
        q, p = p, q                                      # the other order: a quarter turn the other way
    return {"q": q, "p": p}


def made_two_shears():
    l, k = 1, 1                                          # the only answer; near ones below
    if R.random() < 0.3:
        l, k = Fr(R.choice([1, -1, 2, 3]), R.choice([1, 2])), Fr(R.choice([1, -1, 2]), R.choice([1, 3]))
    V, H = [[1, 0], [l, 1]], [[1, k], [0, 1]]
    A = mm(H, V) if R.random() < 0.85 else mm(V, H)
    return {"v": V, "h": H, "a": A}


def made_line_to_line():
    k = R.choice([3, 4, 5, -3, -4, -5, 6, 2, 1])
    return {"formula": [[2 - k, k - 1], [2 + k, -k - 1]]}


def made_onto_chosen_line():
    def row():
        c, d = nz(), nz()
        return [nz(), -2 * c - 3 * d, c, d]
    return {"a": [row() for _ in range(3)]}


def made_sum_zero():
    A = [[R.choice([-2, -1, 3, 4]), nz()], [nz(), R.choice([-1, 3, 4, 5])]]
    B = [sub(r, e) for r, e in zip(A, scale(2, eye(2)))]
    C = [sub(e, times(2, r)) for r, e in zip(A, scale(2, eye(2)))]
    return {"a": A, "b": [[int(a) for a in r] for r in B], "c": [[int(a) for a in r] for r in C]}


def involution():
    """[[a, b], [c, -a]] with a^2 + bc = 1 and no zero entry."""
    while True:
        a = R.choice([2, -2, 3, -3, 4])
        b = R.choice([d for d in range(-15, 16) if d and (1 - a * a) % d == 0])
        c = (1 - a * a) // b
        if c:
            return [[a, b], [c, -a]]


def made_square_root():
    A = involution()
    p, q = nz(), nz()
    B = [[p * A[i][j] + (q if i == j else 0) for j in range(2)] for i in range(2)]
    if R.random() < 0.1:
        B = scale(nz(), A)
    return {"a": A, "b": B}


def made_commutes_with_transpose():
    a, b = nz(-4, 4), nz(-4, 4)
    return {"a": [[a, b], [-b, a]] if R.random() < 0.85 else [[a, b], [b, a]]}


def made_inverse_is_square():
    while True:
        a = R.choice([1, 2, 3, -2, -3, 4])
        t = a * a + a + 1
        b = R.choice([d for d in range(-t, t + 1) if d and t % d == 0])
        A = [[a, b], [-t // b, -1 - a]]
        if nonzero(A):
            return {"a": A}


def made_commuting_elementary():
    i, j, k = R.sample(range(3), 3)
    S = eye(3)
    S[i][i] = Fr(R.choice([2, -1, 3, -2])) / R.choice([1, 1, 2])
    other = eye(3)
    if R.random() < 0.5:
        other[j], other[k] = other[k], other[j]          # an interchange of the other two rows
    else:
        other[j][k] = Fr(nz(-2, 2))                      # a replacement in the other two rows
    if R.random() < 0.15:                                # sharing a row: they do not commute
        other = eye(3)
        other[i][j] = Fr(nz(-2, 2))
    pair = [S, other]
    R.shuffle(pair)
    return {"e": pair[0], "f": pair[1]}


def made_one_sided_inverse():
    while True:
        x = one_sided_inverse_try()
        if nonzero(x["a"], x["b"]) or R.random() < 0.15:
            return x


def one_sided_inverse_try():
    a, b = nz(), nz()
    U = unimodular(2, 3)
    order = R.sample(range(3), 3)
    base = [[1, 0, a], [0, 1, b]]
    A = [[row[order.index(j)] for j in range(3)] for row in mm(U, base)]
    Ui = [[int(v) for v in row] for row in inverse(U)]
    cols_b = []
    for e in tp(Ui):                                     # base y = U^{-1} e_j
        t = nz()
        y = [e[0] - a * t, e[1] - b * t, t]
        cols_b.append([y[order.index(j)] for j in range(3)])
    return {"a": A, "b": cols(cols_b)}


def made_union():
    one = [1, 1, 1]
    while True:
        p, q = nonzero_vec(3, -2, 2), nonzero_vec(3, -2, 2)
        if rank(cols([one, p, q])) == 3:
            break
    H = [one, p] if R.random() < 0.5 else [add(one, p), p]
    K = [one, q] if R.random() < 0.5 else [q, add(q, times(nz(-2, 2), one))]
    u, w = add(p, times(nz(-2, 2), one)), add(q, times(ri(-2, 2), one))
    return {"h": H, "k": K, "u": u, "w": w}


def made_basis_avoiding():
    def vec():
        while True:
            a, b = nz(), nz()
            if a != b:
                return [a, 2 * a, b, a - b]
    count = R.choice([2, 2, 2, 2, 1, 3])
    return {"vs": [vec() for _ in range(count)]}


def made_col_equals_col_transpose():
    U = cols(independent(3, 2, -2, 2))
    while True:
        M = rmat(2, 2, -2, 2)
        if det(M) != 0 and (M[0][1] != M[1][0] or R.random() < 0.1):
            break
    return {"a": mm(mm(U, M), tp(U))}


def made_kernel_and_range():
    def row():
        b, c = nz(), nz()
        return [-2 * b - 3 * c, b, c]
    r1, r2 = row(), row()
    return {"a": [r1, r2, [-p - q for p, q in zip(r1, r2)]]}


def made_terms_cancel():
    while True:
        r2, r3 = nonzero_vec(3), nonzero_vec(3)
        if all(det([[r2[c] for c in range(3) if c != j], [r3[c] for c in range(3) if c != j]]) for j in range(3)):
            break
    return {"a": [add(times(nz(-2, 2), r2), times(nz(-2, 2), r3)), r2, r3]}


def made_det_one():
    """L U L' with unit triangular factors of positive entries: determinant 1,
    and every entry at least 2 (sometimes 1, near misses)."""
    while True:
        lower = lambda: [[1, 0, 0], [R.randint(1, 2), 1, 0], [R.randint(1, 2), R.randint(0, 2), 1]]
        upper = [[1, R.randint(1, 2), R.randint(0, 2)], [0, 1, R.randint(1, 2)], [0, 0, 1]]
        A = mm(mm(lower(), upper), lower())
        if min(flat(A)) >= 2 or R.random() < 0.1:
            break
    if R.random() < 0.1:
        A[0], A[1] = A[1], A[0]                          # determinant -1
    return {"a": A}


def made_double():
    while True:
        d = R.choice([(1, 1, 8), (1, 2, 4), (2, 2, 2), (-1, -1, 8), (2, -2, -2), (1, 1, -8)])
        A = mm(mm(unimodular(3, 5), [[d[0], 0, 0], [0, d[1], 0], [0, 0, d[2]]]), unimodular(3, 5))
        if nonzero(A) or R.random() < 0.1:
            return {"a": A}


def made_two_combinations():
    def pair(free):
        while True:
            b = Fr(R.choice([1, -1, 2, -2, 3, -3, 1, 5])) / R.choice([1, 1, 2, 3])
            if b != 0 and b != Fr(-5, 3) and not (free == 1 and b == -1):
                return (5 + 3 * b) / 2, b
    a0, b0 = pair(0)
    a1, b1 = pair(1)
    p, q = [a0, a1, Fr(1)], [b0, b1, Fr(-1)]
    if R.random() < 0.1:
        p[2], q[2] = Fr(4), Fr(1)                        # 2p - 3q still has 5 x^2, but p + q has degree 2
    return {"p": p, "q": q}


def made_two_planes():
    s = [1, 1, 1]
    def other():
        while True:
            v = nonzero_vec(3)
            if v[1] != v[2] or R.random() < 0.05:
                return v
    while True:
        p, q = other(), other()
        if rank(cols([s, p, q])) == 3:
            break
    U = [s, p] if R.random() < 0.6 else [add(s, p), p]
    W = [s, q] if R.random() < 0.6 else [q, add(s, times(nz(-2, 2), q))]
    return {"u": U, "w": W}


def made_polynomials_to_symmetric():
    sym = lambda: (lambda a, b, d: [[a, b], [b, d]])(nz(), nz(), nz())
    T1, Tx = sym(), sym()
    if R.random() < 0.3:
        T1 = scale(Fr(1, 2), T1)
    return {"t1": T1, "tx": Tx, "tx2": [sub(e, add(p, q)) for e, p, q in zip(eye(2), T1, Tx)]}


def made_first_coordinate_sum():
    plane = lambda: (lambda a, b: [a, b, -a - b])(nz(), nz())
    while True:
        b2, b3 = plane(), plane()
        if rank(cols([b2, b3])) == 2:
            break
    a, b = nz(), nz()
    b1 = [a, b, 1 - a - b] if R.random() < 0.9 else [a, b, 2 - a - b]
    return {"b": [b1, b2, b3]}


def made_change_of_basis():
    P = involution() if R.random() < 0.9 else [[0, 1], [1, 0]]
    while True:
        C = rmat(2, 2)
        if det(C) != 0:
            break
    return {"b": tp(mm(C, P)), "c": tp(C)}


def made_derivative_shift():
    c = Fr(nz()) / R.choice([1, 1, 2])
    d, e = Fr(nz()), Fr(nz()) / R.choice([1, 2])
    b3 = [e, d, c / 2]
    b2 = [d, c, Fr(0)]
    b1 = [c, Fr(0), Fr(0)]
    if R.random() < 0.1:
        b2 = [Fr(0), c, Fr(0)]                           # a multiple of x, and not the derivative of b3
    return {"b": [b1, b2, b3]}


def made_eigenvalue_and_singular():
    a = R.choice([-3, -2, -1, 1, 3, 4, 5])
    A = [[a, 2 - a], [a, 2 - a]]
    t = Fr(R.choice([1, -1, 2])) / R.choice([1, 2, 3])
    return {"a": A, "v": [t * (2 - a), t * -a]}


def made_triple_eigenvalue():
    if R.random() < 0.6:
        while True:
            u, r = nonzero_vec(3), nonzero_vec(3)
            if dot(u, r) == 0:
                break
        return {"a": [[u[i] * r[j] + 2 * (i == j) for j in range(3)] for i in range(3)]}
    return {"a": conjugate(unimodular(3, 4), [[2, nz(-2, 2), ri(-1, 1)], [0, 2, nz(-2, 2)], [0, 0, 2]])}


def made_plane_of_eigenvectors():
    a, b = R.choice([1, 2, -1, 4, 5]), R.choice([1, 2, -1, -2, 4])
    u = [a, b, 3 - a - b]
    if R.random() < 0.1:
        u = [a, b, 2 - a - b]                            # the entries of u add up to 2: eigenvalues 3, 3, 1
    return {"a": [[3 * (i == j) - u[i] for j in range(3)] for i in range(3)]}


def made_similar_to_jordan():
    while True:
        P = unimodular(2, 3) if R.random() < 0.85 else [[1, 0], [0, 2]]
        B = [[int(a) if Fr(a).denominator == 1 else 0 for a in row] for row in mm(mm(inverse(P), [[2, 1], [0, 2]]), P)]
        if nonzero(B) or R.random() < 0.15:
            return {"p": P, "b": B}


SIXTY = None


def made_sixty():
    global SIXTY
    if SIXTY is None:
        vs = [list(v) for v in itertools.product([-3, -2, -1, 1, 2, 3], repeat=3)]
        SIXTY = [(u, v) for u in vs for v in vs if dot(u, v) > 0 and 4 * dot(u, v) ** 2 == dot(u, u) * dot(v, v)]
    u, v = R.choice(SIXTY)
    if R.random() < 0.1:
        v = times(-1, v)                                 # 120 degrees
    return {"u": u, "v": v}


SIGNS = [list(v) for v in itertools.product([1, -1], repeat=4)]


def made_three_orthogonal():
    u = R.choice(SIGNS)
    v = R.choice([w for w in SIGNS if dot(u, w) == 0])
    w = R.choice([w for w in SIGNS if dot(u, w) == 0 and dot(v, w) == 0])
    if R.random() < 0.1:
        w = times(2, w)
    return {"vs": [u, v, w]}


def made_null_space():
    def row():
        while True:
            a, b = nz(), nz()
            if a != -b:
                return [a, a + b, b, a + b]
    return {"a": [row() for _ in range(3)]}


def made_integer_orthogonal_basis():
    while True:
        w1 = nonzero_vec(3)
        w2 = cross(w1, nonzero_vec(3))
        w3 = cross(w1, w2)
        g2, g3 = max(1, gcd_all(w2)), max(1, gcd_all(w3))
        w2, w3 = [a // g2 for a in w2], [a // g3 for a in w3]
        if nonzero([w1, w2, w3]) and max(abs(a) for a in w2 + w3) < 40:
            break
    vs = [w1, w2, w3]
    c = [Fr(dot([1, 1, 1], w), dot(w, w)) for w in vs]
    if R.random() < 0.15:
        c = [c[1], c[0], c[2]]
    return {"vs": vs, "c": c}


def gcd_all(v):
    import math
    g = 0
    for a in v:
        g = math.gcd(g, int(a))
    return g


NINE = [list(v) for p in set(itertools.permutations([1, 2, 2])) for v in itertools.product(*[(a, -a) for a in p])]


def made_qr():
    while True:
        a1 = R.choice(NINE)
        w2 = R.choice([w for w in NINE if dot(a1, w) == 0])
        a2 = add(a1, w2)
        if nonzero(a2) or R.random() < 0.1:
            return {"a": cols([a1, a2])}


def made_best_fit():
    while True:
        c1, c2 = independent(3, 2)
        n = cross(c1, c2)
        g = gcd_all(n)
        if g:
            n = [a // g for a in n]
            break
    A = cols([c1, c2])
    return {"a": A, "b": add(mv(A, [1, 1]), times(nz(-2, 2), n))}


MADE_EXAMPLES = {
    "ex1-prescribed-line": made_prescribed_line, "ex1-three-lines": made_three_lines,
    "ex1-equivalent-not-row-equivalent": made_equivalent, "ex1-given-rref": made_given_rref,
    "ex1-forced-interchange": made_forced_interchange, "ex1-two-right-sides": made_two_right_sides,
    "ex2-sum-and-difference": made_sum_and_difference, "ex2-two-products": made_two_products,
    "ex2-plane-from-three": made_plane_from_three, "ex2-solutions-decide-rows": made_solutions_decide_rows,
    "ex2-one-bad-triple": made_one_bad_triple, "ex2-every-three-independent": made_every_three_independent,
    "ex3-range-through-two": made_range_through_two, "ex3-three-conditions-two": made_three_conditions_two,
    "ex3-same-image": made_same_image, "ex3-pivots-one-three": made_pivots_one_three,
    "ex3-half-a-rotation": made_half_a_rotation, "ex3-two-mirrors-quarter-turn": made_two_mirrors,
    "ex3-two-shears": made_two_shears, "ex3-line-to-line": made_line_to_line, "ex3-onto-chosen-line": made_onto_chosen_line,
    "ex4-sum-zero": made_sum_zero, "ex4-square-root-of-identity": made_square_root,
    "ex4-commutes-with-transpose": made_commutes_with_transpose, "ex4-inverse-is-square": made_inverse_is_square,
    "ex4-commuting-elementary": made_commuting_elementary, "ex4-one-sided-inverse": made_one_sided_inverse,
    "ex5-union-not-subspace": made_union, "ex5-basis-avoiding": made_basis_avoiding,
    "ex5-col-equals-col-transpose": made_col_equals_col_transpose, "ex5-kernel-and-range": made_kernel_and_range,
    "ex6-terms-cancel": made_terms_cancel, "ex6-det-one-large-entries": made_det_one,
    "ex6-double-equals-square": made_double,
    "ex7-two-combinations": made_two_combinations, "ex7-two-planes-of-polynomials": made_two_planes,
    "ex7-polynomials-to-symmetric": made_polynomials_to_symmetric, "ex7-first-coordinate-sum": made_first_coordinate_sum,
    "ex7-change-of-basis-own-inverse": made_change_of_basis, "ex7-derivative-shift": made_derivative_shift,
    "ex8-eigenvalue-and-singular": made_eigenvalue_and_singular, "ex8-triple-eigenvalue": made_triple_eigenvalue,
    "ex8-plane-of-eigenvectors": made_plane_of_eigenvectors, "ex8-similar-to-jordan": made_similar_to_jordan,
    "ex10-sixty-degrees": made_sixty, "ex10-three-orthogonal-length-two": made_three_orthogonal,
    "ex10-null-space-is-complement": made_null_space, "ex10-integer-orthogonal-basis": made_integer_orthogonal_basis,
    "ex10-qr-chosen-in-advance": made_qr, "ex10-best-fit-chosen": made_best_fit,
}
SCHEMA.update(SCHEMA_EXAMPLES)
FRACTIONS |= FRACTIONS_EXAMPLES
MADE.update(MADE_EXAMPLES)


# One way of spoiling a made construction, so that every condition is also
# seen to fail (used for about one construction in eight).
def spoil_common_span(x):
    if R.random() < 0.5:
        x["p2"][0] = list(x["p1"][0])
    else:
        x["b"] = list(R.choice(x["p1"] + x["p2"]))


def spoil_onto(x):
    if R.random() < 0.5:
        kernel = cross(x["a"][0], x["a"][1])
        x["u"], x["v"] = times(nz(-2, 2), kernel), x["u"]
    else:
        x["a"][1] = times(nz(-2, 2), x["a"][0])


def spoil_shared(x):
    if R.random() < 0.5:
        x["x"], x["y"] = [0, 0, 0], [0, 0, 0]
    else:
        S = unimodular(3)
        x["a"] = conjugate(S, [[0, nz(-2, 2), 0], [0, 0, 0], [0, 0, 0]])
        x["x"] = times(nz(-2, 2), tp(S)[1])
        x["y"] = mv(x["a"], x["x"])


def spoil_identity(x):
    B = cols(x["b"])
    if R.random() < 0.5:
        x["c"], x["m"] = copy.deepcopy(x["b"]), eye(3)
    else:
        d = [nz(-2, 2) for _ in range(3)]
        x["c"] = [[d[j] * a for a in poly] for j, poly in enumerate(x["b"])]
        x["m"] = [[Fr(int(i == j), d[j]) for j in range(3)] for i in range(3)]
    assert mm(cols(x["c"]), x["m"]) == B


SPOIL = {
    "ex4-inverse-is-square": lambda x: x.__setitem__("a", [[1, 0], [0, 1]]),
    "ex3-range-through-two": lambda x: x.__setitem__("a", cols([times(nz(-2, 2), R.choice([[1, 2, 3], [3, 2, 1]])), tp(x["a"])[1]])),
    "cx1-no-solutions": lambda x: x["aug"].__setitem__(1, [0, 0, 0, nz()]),
    "cx1-line-of-solutions": lambda x: x["aug"].__setitem__(R.randrange(3), [0, 0, 0, 0]),
    "cx2-pairwise": lambda x: x.__setitem__("v", times(nz(-2, 2), x["u"])),
    "cx2-common-span": spoil_common_span,
    "cx3-onto-dependent": spoil_onto,
    "cx4-zero-product": lambda x: x.__setitem__(R.choice("ab"), [[0, 0], [0, 0]]),
    "cx4-symmetric-product": lambda x: x.__setitem__(R.choice("ab"), (lambda k: [[k, 0], [0, k]])(nz())),
    "cx5-shared-vector": spoil_shared,
    "cx6-singular-sum": lambda x: x.__setitem__("b", [[-a for a in row] for row in x["a"]]),
    "cx7-identity-matrix": spoil_identity,
    "cx7-agree-on-two": lambda x: x.__setitem__("p", (lambda a, b: [a, a + b, b])(ri(), ri())),
    "cx8-diagonalizable-sum": lambda x: x.__setitem__("b", [[-a for a in row] for row in x["a"]]),
    "cx10-oblique-projection": lambda x: x.__setitem__("p", R.choice([[[1, 0], [0, 0]], [[0, 0], [0, 1]]])),
    "cx10-many-best-fits": lambda x: x.__setitem__("x2", list(x["x1"])) if R.random() < 0.5 else x.__setitem__("a", [[row[0], 0] for row in x["a"]]),
}


def anything(task):
    """A construction with no structure: small numbers of the right shapes."""
    x = {}
    for key, spec in SCHEMA[task].items():
        kind = spec[0]
        if kind in (MAT, "aug", "formula", "polys", "linear"):
            x[key] = rmat(spec[1], spec[2], -2, 2)
        elif kind == "list":
            x[key] = [rvec(spec[1], -2, 2) for _ in range(R.randint(1, 4))]
        elif kind == VECS:
            x[key] = [rvec(spec[2], -2, 2) for _ in range(spec[1])]
        else:
            x[key] = rvec(spec[1], -2, 2)
    if task == "cx9-no-convergence":
        x["t"] = stochastic()
        x["s"] = R.choice([[Fr(1, 3)] * 3, tp(x["t"])[0]])
        x["v"] = R.choice([[Fr(1), Fr(0), Fr(0)], [Fr(1, 2), Fr(1, 2), Fr(0)], tp(x["t"])[1]])
    return x


def changed(task, x):
    """One number of a construction changed by 1 (or by a half where
    fractions are allowed)."""
    x = copy.deepcopy(x)
    key = R.choice(list(SCHEMA[task]))
    step = R.choice([1, -1, Fr(1, 2)] if (task, key) in FRACTIONS else [1, -1])
    target = x[key]
    while isinstance(target[0], list):
        target = R.choice(target)
    target[R.randrange(len(target))] += step
    return x


def cases_of(task, each=90):
    # Each of the fifty examples of December 2026 has its own random stream;
    # the older tasks draw, in order, from the one stream they always had.
    if task in EXAMPLES:
        R.seed(f"construct-reference {task}")
    out = []
    if task == "cx9-pagerank":
        places = [(i, j) for i in range(3) for j in range(3) if i != j]
        for bits in itertools.product((0, 1), repeat=6):   # every network on three pages
            L = [[0] * 3 for _ in range(3)]
            for (i, j), bit in zip(places, bits):
                L[i][j] = bit
            out.append({"links": L})
        return out
    for _ in range(each):
        x = MADE[task]()
        out += [x, changed(task, x)]
        if task in SPOIL and R.random() < 0.25:
            y = copy.deepcopy(x)
            SPOIL[task](y)
            out.append(y)
    out += [anything(task) for _ in range(each // 2)]
    return out


# ----------------------------------------------------------- the companion

def judge(cases):
    result = subprocess.run(["node", str(HERE / "construct-test.js"), "--judge"], input=json.dumps(cases), capture_output=True, text=True, check=True)
    return json.loads(result.stdout)


fields = json.loads(subprocess.run(["node", str(HERE / "construct-test.js"), "--fields"], capture_output=True, text=True, check=True).stdout)
ok(set(fields) == set(REFERENCE) == set(SCHEMA) and len(REFERENCE) == 74, "the companion and the reference know the same tasks: twenty counterexamples and fifty-four examples")
for task in sorted(set(fields) & set(SCHEMA)):
    ok([f["key"] for f in fields[task]] == list(SCHEMA[task]), f"{task}: the same fields, in the same order")

# The sample answers of the content files.
samples = []
for path in sorted((HERE / "content").glob("ch*.toml")):
    data = tomllib.loads(path.read_text(encoding="utf-8"))
    for c in data.get("construct", []):
        samples.append((c["id"], c.get("sample") or {}))
ok(sorted(i for i, _ in samples) == sorted(REFERENCE), "the content files have the same tasks, each once")
for (task, values), verdict in zip(samples, judge([{"id": i, "values": v} for i, v in samples])):
    ok(set(values) == set(SCHEMA.get(task, {})), f"{task}: the sample answer fills every field")
    ok(verdict.get("ok") is True and all(verdict.get("checks", [False])), f"{task}: the sample answer is accepted, with every condition ({verdict})")

# At random: the companion and the reference agree on every condition.
batch = [(task, x) for task in sorted(set(REFERENCE) - set(EXAMPLES)) + sorted(EXAMPLES) for x in cases_of(task)]
verdicts = judge([{"id": task, "values": write(task, x)} for task, x in batch])
accepted = {task: 0 for task in REFERENCE}
rejected = {task: 0 for task in REFERENCE}
seen = {task: set() for task in REFERENCE}
not_evaluated = {task: 0 for task in REFERENCE}
differences = 0
for (task, x), verdict in zip(batch, verdicts):
    expected = [None if c is None else bool(c) for c in REFERENCE[task](x)]
    if verdict.get("checks") != expected:
        differences += 1
        if differences <= 12:
            print("DIFFERENT:", task, write(task, x), "companion:", verdict, "reference:", expected)
    (accepted if all(expected) else rejected)[task] += 1
    seen[task].update((k, c) for k, c in enumerate(expected))
    not_evaluated[task] += expected.count(None)
ok(differences == 0, f"the companion and the reference agree on all {len(batch)} constructions ({differences} differences)")
for task in sorted(REFERENCE):
    need = 6 if task == "cx9-pagerank" else 40
    ok(accepted[task] >= need and rejected[task] >= need, f"{task}: enough accepted ({accepted[task]}) and rejected ({rejected[task]}) constructions")
    count = len(REFERENCE[task](batch[[t for t, _ in batch].index(task)][1]))
    missing = [(k + 1, value) for k in range(count) for value in (True, False) if (k, value) not in seen[task]]
    ok(not missing, f"{task}: every condition is seen to hold and to fail (not seen: {missing})")

print(f"construct reference: {passed} passed, {failed} failed ({len(batch)} constructions compared)")
sys.exit(1 if failed else 0)
