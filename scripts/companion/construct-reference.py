"""An independent check of "Construct a counterexample" (site/construct.js).

    python3 scripts/companion/construct-reference.py

The conditions of the tasks (twenty counterexamples and four examples to
construct) are written here a second time, in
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
        elif kind == VECS:
            values[key] = "\n".join("(" + ", ".join(num(a) for a in vec) + ")" for vec in v)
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
        if kind in (MAT, "aug", "formula", "polys"):
            x[key] = rmat(spec[1], spec[2], -2, 2)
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
ok(set(fields) == set(REFERENCE) == set(SCHEMA) and len(REFERENCE) == 24, "the companion and the reference know the same tasks: twenty counterexamples and four examples")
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
batch = [(task, x) for task in sorted(REFERENCE) for x in cases_of(task)]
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
