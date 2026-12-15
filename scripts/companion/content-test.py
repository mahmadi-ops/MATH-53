"""Checks of the teaching content that a slip in wording could undo.

    python3 scripts/companion/content-test.py

Exit status 1 if a check fails.  build.py runs it before building.  (The
ids in the content are checked against the book by content.py at build
time; the arithmetic is tested by engine-test.js.)
"""

import sys
import tomllib
from pathlib import Path

FOLDER = Path(__file__).resolve().parent / "content"
failed = passed = 0


def ok(cond, name):
    global failed, passed
    if cond:
        passed += 1
    else:
        failed += 1
        print("FAIL:", name)


def activity(chapter, ident):
    data = tomllib.loads((FOLDER / f"ch{chapter}.toml").read_text(encoding="utf-8"))
    return next(e for e in data.get("explore", []) if e["id"] == ident)


# Second review, issue 7: the shear's follow-up assumes k != 0 (for k = 0 the
# shear is the identity, which keeps every length).
shear = activity(3, "pe3-shear-area")["followup"]
ok(r"k \neq 0" in shear["question"], "shear follow-up: the question assumes k is not 0")
ok("identity" in shear["question"], "shear follow-up: and says why")

# Second review, issue 8: a reflection through the origin (central) is not a
# reflection across a line; in the plane it is the rotation through 180°.
rotation = activity(3, "pe3-rotation")["followup"]
for i in (rotation["answer"], len(rotation["choices"]) - 1):
    text = rotation["feedback"][i]
    ok("central reflection" in text and "across a line" in text and "180" in text,
       f"rotation follow-up, feedback {i}: central reflection, reflection across a line, 180 degrees")

# Every activity and follow-up has one feedback per choice and a valid answer.
for path in sorted(FOLDER.glob("ch*.toml")):
    data = tomllib.loads(path.read_text(encoding="utf-8"))
    for e in data.get("explore", []):
        for q in (e, e["followup"]):
            ok(len(q["choices"]) == len(q["feedback"]) and 0 <= q["answer"] < len(q["choices"]), f"{path.name} {e['id']}: choices, feedback, answer")

# ---------------------------------------------------------------------------
# The instructional content audit (December 12, 2026).  Each correction is
# checked in the wording, and each new claim numerically, so that a later
# edit cannot quietly undo it.

import re
from fractions import Fraction as Fr

ALL = {n: tomllib.loads((FOLDER / f"ch{n}.toml").read_text(encoding="utf-8")) for n in range(1, 11)}


def item(chapter, ident):
    data = ALL[chapter]
    for kind in ("quiz", "misconception", "application", "explore"):
        for e in data.get(kind, []):
            if e.get("id") == ident:
                return e
    for e in data.get("hint", []):
        if e["example"] == ident:
            return e
    for e in data.get("relation", []):
        if ident in e["title"]:
            return e
    raise KeyError(ident)


def text(e):
    return " ".join(str(v) for v in (e.values() if isinstance(e, dict) else e))


# Missing hypotheses
ok("linear equations" in item(1, "q1-more-unknowns")["question"], "q1-more-unknowns: a system of linear equations")
q = item(1, "q1-interpolation")
ok("guarantees" in q["question"] and "whatever" in q["question"] and "Any number" not in q["choices"], "q1-interpolation: the minimum that guarantees one, for any y-values")
ok("Only row reduction" not in item(1, "mc1-more-equations")["truth"], "mc1-more-equations: row reduction is not the only way")
ok("expect one variable to be free" not in text(item(1, "eg-parametric-solution")["hints"]), "eg-parametric-solution: no exact count of free variables from the sizes")
ok("Ignore the column after the bar" not in text(item(1, "eg-identifying-pivots")["hints"]) and "inconsistent" in text(item(1, "eg-identifying-pivots")["hints"]), "eg-identifying-pivots: a pivot after the bar is not ignored")
q = item(2, "q2-structure")["question"]
ok(r"\vec{b} \neq \vec{0}" in q and r"\vec{v} \neq \vec{0}" in q, "q2-structure: b and v are nonzero")
ok("different directions" not in text(item(2, "q2-span-line")["feedback"]), "q2-span-line: opposite vectors are not two directions of a plane")
ok("negative amount" in item(2, "app2-mixing")["text"], "app2-mixing: a target in the span that needs a negative amount")
ok("nonzero" in item(3, "mc3-translation")["truth"], "mc3-translation: nonzero translations")
ok("whole plane" in item(3, "mc3-projection-reflection")["truth"] and "never one-to-one" not in item(3, "app3-shadows")["text"], "projections: of the whole space, not one-to-one")
ok(r"-\pi < \theta < \pi" in item(3, "app3-graphics")["text"], "app3-graphics: the angle restriction of the three shears")
ok("no pivot" in item(3, "pe3-square-image")["explain"], "pe3-square-image: parallelogram, segment and point told apart")
ok("linearly independent" in item(4, "mc4-cancel")["truth"], "mc4-cancel: independent columns are what cancellation needs")
ok("one may exist without the other" not in item(4, "mc4-commute")["truth"], "mc4-commute: both products exist for square matrices of one size")
pe = item(4, "pe4-order")
ok("up to a reflection" not in text(pe["choices"]) and "set of points" in pe["predict"] and "height" in pe["explain"], "pe4-order: the images are compared as sets, by their heights")
ok(r"\sin\theta \neq 0" in text(item(4, "eg-rotation-three-shears")["hints"]), "eg-rotation-three-shears: needs sin theta not 0")
ok("in the positions where" in text(item(5, "q5-col-basis")["choices"]), "q5-col-basis: columns of the original A in the pivot positions")
ok(r"n \ge 2" in item(6, "q6-sum")["question"], "q6-sum: n at least 2")
ok("every" in item(6, "pe6-row-scaling")["followup"]["question"], "pe6-row-scaling follow-up: a formula for every A")
ok("only interchanges" not in item(6, "mc6-replacement")["truth"] and "only scaling" not in text(item(6, "q6-replacement")["feedback"]), "determinants: the factors, not 'always changes'")
ok("rank" in item(6, "app6-orientation")["text"], "app6-orientation: loss of rank")
fb = text(item(7, "q7-inverse")["feedback"])
ok("only for orthonormal bases" not in fb and "same coordinates" not in fb and "orthogonal matrix" in fb and "P^2 = I" in fb, "q7-inverse: the two false explanations corrected")
ok("finite-dimensional real" in item(7, "finite-dimensional real vector space to")["title"], "relation: finite-dimensional real vector spaces")
ok("finite-dimensional" in item(7, "mc7-same-dimension")["claim"], "mc7-same-dimension: finite-dimensional")
ok("nonzero" in item(8, "eg-eigenvector-check")["hints"][0], "eg-eigenvector-check: an eigenvector is nonzero")
ok("in general" in item(8, "mc8-row-reduce")["truth"], "mc8-row-reduce: not in general")
ok("basis of eigenvectors" in item(8, "app8-long-run")["text"] and r"c_i \neq 0" in item(8, "app8-long-run")["text"], "app8-long-run: diagonalizable, nonzero coefficients")
ok("hence a steady state" not in text(item(9, "q9-regular")["feedback"]), "q9-regular: eigenvalue 1 alone is not the reason")
ok("A steady state" in item(9, "mc9-any-eigenvector")["truth"] and "regular" in item(9, "mc9-any-eigenvector")["truth"], "mc9-any-eigenvector: a steady state; unique when regular")
h = text(item(9, "eg-two-by-two-steady-state-proof")["hints"])
ok("two non-regular cases" not in h and "0 < a + b < 2" in h and "probability vector" in h, "eg-two-by-two-steady-state-proof: the endpoint cases, and a probability vector")
ok("oscillates forever" not in item(9, "q9-growth")["choices"], "q9-growth: no ambiguous 'oscillates forever'")
ok("largest" not in text(item(9, "eg-owls")["hints"]), "eg-owls: no rule from the largest |lambda| alone")
ok("identical carts" in item(9, "q9-modes")["question"] and "stiffness matrix" not in text(item(9, "q9-modes")["choices"]), "q9-modes: the identical carts and their matrix A")
m = item(9, "pe9-markov")
ok("0 < p, q < 1" in m["setup"] and "outside the range" in m["followup"]["question"] and "ends at" not in text(m["feedback"]), "pe9-markov: the sliders' range, approaching not ending")
ok("depend only on the current state" in item(9, "app9-weather-credit")["text"], "app9-weather-credit: the Markov property")
ok("from any start." not in text(item(9, "From a regular stochastic matrix")["items"][-1].values()), "relation: from any starting probability vector")
pe = item(10, "pe10-projection")
ok("What angle" not in pe["predict"] and r"\vec{0}" in pe["choices"][pe["answer"]] and "Always" not in text(pe["choices"]), "pe10-projection: the zero residual has no angle")
ok("guaranteed only" in item(10, "q10-coordinates")["feedback"][0], "q10-coordinates: guaranteed for a unit vector")
ok("nonzero" in item(10, "eg-three-sets-r2")["hints"][0], "eg-three-sets-r2: orthogonal sets are of nonzero vectors")
ok(item(10, "app10-fitting")["text"].startswith("Many") and "exact arithmetic" in item(10, "app10-numerics")["text"], "applications of Chapter 10: many fits; exact arithmetic")

# Hints that pointed at the answer now point at a method.
ok(r"3 - 1 - (-3)" not in text(item(4, "eg-combining-scalars")["hints"]), "eg-combining-scalars: the scalars are not given")
ok("3R_1" not in text(item(4, "eg-inverse-of-elementary")["hints"]), "eg-inverse-of-elementary: the operation is not given")
ok(r"\vec{e}_1 + \vec{e}_2" not in text(item(5, "eg-two-bases")["hints"]), "eg-two-bases: the bases are not given")
ok("2R_2 + R_3" not in text(item(8, "eg-similar-shortcut")["hints"]), "eg-similar-shortcut: the operations are not given")

# The book's statement matches its proof: a probability vector.
book = (FOLDER.parent.parent.parent / "source" / "applications" / "sec-markov-chains.ptx").read_text(encoding="utf-8")
ok("for any initial probability vector <m>\\vec{S}_0</m>" in book, "the book: Example 9.x is stated for initial probability vectors")

# No choice or feedback refers to a position (the choices are shuffled).
POSITION = re.compile(r"\b(the (first|second|third|fourth|last) (choice|answer|option)|option [A-D]\b|choice \(?[a-d]\)|(all|none|both) of the above)", re.I)
for n, data in ALL.items():
    found = [t for e in data.get("quiz", []) + data.get("explore", []) + [x["followup"] for x in data.get("explore", [])]
             for t in e["choices"] + e["feedback"] if POSITION.search(t)]
    ok(not found, f"ch{n}: no choice or feedback refers to a choice's position {found[:2]}")


# The new claims, checked with exact fractions.
def mat(rows):
    return [[Fr(x) for x in r] for r in rows]


def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]


def det2(A):
    return A[0][0] * A[1][1] - A[0][1] * A[1][0]


# pe4-order: RS(s, t) = (-t, s + kt), SR(s, t) = (ks - t, s); heights over the unit square.
for k in [Fr(x, 2) for x in range(-4, 5)]:
    R, S = mat([[0, -1], [1, 0]]), mat([[1, k], [0, 1]])
    RS, SR = mul(R, S), mul(S, R)
    corners = [(0, 0), (1, 0), (0, 1), (1, 1)]
    img = lambda M: {(M[0][0] * s + M[0][1] * t, M[1][0] * s + M[1][1] * t) for s, t in corners}
    hRS = [y for _, y in img(RS)]
    hSR = [y for _, y in img(SR)]
    ok(max(hRS) - min(hRS) == 1 + abs(k) and (min(hSR), max(hSR)) == (0, 1), f"pe4-order: heights for k = {k}")
    ok((img(RS) == img(SR)) == (k == 0), f"pe4-order: the images agree only for k = 0 (k = {k})")
ok((lambda M: (M[0][0] + M[0][1], M[1][0] + M[1][1]))(mul(mat([[0, -1], [1, 0]]), mat([[1, 1], [0, 1]]))) == (-1, 2), "pe4-order: with k = 1, RS sends (1, 1) to (-1, 2)")
# app2-mixing: (0, 1) = -1 (1, 0) + 1 (1, 1).
ok((-1 * 1 + 1 * 1, -1 * 0 + 1 * 1) == (0, 1), "app2-mixing: the target needs a negative amount")
# mc4-cancel: A = [1; 0] cancels: A B = A C forces B = C.
A = mat([[1], [0]])
ok(all(mul(A, [[b]]) != mul(A, [[c]]) for b in range(-3, 4) for c in range(-3, 4) if b != c), "mc4-cancel: [1; 0] cancels")
# q6-sum: for n = 1, det(a + b) = det a + det b; for n = 2, det(2I) = 4 != 2.
ok(det2(mat([[2, 0], [0, 2]])) == 4, "q6-sum: det(2I) = 4 for n = 2")
# q7-inverse: B and -B give P = -I: orthogonal and its own inverse, though the coordinates differ.
P = mat([[-1, 0], [0, -1]])
ok(mul(P, P) == mat([[1, 0], [0, 1]]), "q7-inverse: -I is its own inverse and orthogonal")
# eg-two-by-two-steady-state-proof: a = 1, b = 1/2 is stochastic and not regular (T^n keeps a 0).
T = mat([[1, Fr(1, 2)], [0, Fr(1, 2)]])
Tn = T
for _ in range(20):
    Tn = mul(Tn, T)
ok(all(sum(T[i][j] for i in range(2)) == 1 for j in range(2)) and Tn[1][0] == 0, "eg-two-by-two-steady-state-proof: a = 1, b = 1/2 is not regular")
# q9-modes: the book's A = [2 -1; -1 2] has eigenvalues 1 and 3, giving omega_1 = sqrt(k/m) and omega_2 = sqrt(3k/m).
A = mat([[2, -1], [-1, 2]])
ok(all(det2([[A[0][0] - l, A[0][1]], [A[1][0], A[1][1] - l]]) == 0 for l in (1, 3)), "q9-modes: the eigenvalues of the carts' matrix are 1 and 3")
# eg-owls: a' = a/2 + j/4, j' = 2a has eigenvalues 1 and -1/2.
O = mat([[Fr(1, 2), Fr(1, 4)], [2, 0]])
ok(all(det2([[O[0][0] - l, O[0][1]], [O[1][0], O[1][1] - l]]) == 0 for l in (1, Fr(-1, 2))), "eg-owls: eigenvalues 1 and -1/2")

# ---------------------------------------------------------------------------
# The follow-up report (December 12, 2026): the wording of each correction,
# and, for each question that asks for a formula, that the right choice holds
# for every case tried and every other choice fails for at least one (so no
# other choice is a hidden second right answer), with exact fractions.

import random

rnd = random.Random(53)

q = item(9, "q9-growth")
ok(r"2 \times 2" in q["question"] and "two independent eigenvectors" in q["feedback"][q["answer"]], "q9-growth: a 2 x 2 matrix, so two eigenvectors")
ok("real vector space" in item(7, "real vector space to")["title"], "Chapter 7 relation: real vector spaces")
q = item(5, "q5-col-basis")
ok("For every matrix" in q["question"] and "only when the columns" in q["feedback"][3] and "special cases" in q["feedback"][0], "q5-col-basis: for every matrix; the special cases named")
q = item(8, "q8-powers")
ok("every such" in q["question"] and "need not be equal" in q["feedback"][2] and "diagonal" in q["feedback"][0], "q8-powers: for every P; similar, not necessarily equal")
q = item(3, "q3-reflect-twice")
ok("For every vector" in q["question"] and "half turn" in q["feedback"][1] and "on the mirror" in q["feedback"][3], "q3-reflect-twice: for every x")
ok("For every angle" in item(3, "q3-rotation-matrix")["question"], "q3-rotation-matrix: for every angle")
ok("inconsistent, it is empty" in item(2, "mc2-solution-set-subspace")["truth"], "mc2-solution-set-subspace: the inconsistent case")
last = item(10, "From the dot product to least squares")["items"][-1]["text"]
ok("closest solution" not in last and "minimizes" in last and "exactly one when the columns" in last, "Chapter 10 relation: least-squares solutions minimize the distance")
q = item(7, "q7-inverse")
ok("always true" in q["question"] and "the same" in q["feedback"][2], "q7-inverse: which identity always holds")
ok("only small new errors" not in item(10, "app10-numerics")["text"] and "carefully implemented" in item(10, "app10-numerics")["text"], "app10-numerics: errors depend on the method")


def inv(A):
    n = len(A)
    M = [list(r) + [Fr(int(i == j)) for j in range(n)] for i, r in enumerate(A)]
    for c in range(n):
        p = next(i for i in range(c, n) if M[i][c] != 0)
        M[c], M[p] = M[p], M[c]
        M[c] = [x / M[c][c] for x in M[c]]
        for i in range(n):
            if i != c and M[i][c] != 0:
                f = M[i][c]
                M[i] = [x - f * y for x, y in zip(M[i], M[c])]
    return [r[n:] for r in M]


def power(A, k):
    out = [[Fr(int(i == j)) for j in range(len(A))] for i in range(len(A))]
    for _ in range(k):
        out = mul(out, A)
    return out


def tr(A):
    return [list(r) for r in zip(*A)]


def rank(A):
    M = [list(r) for r in A]
    r = 0
    for c in range(len(M[0]) if M else 0):
        p = next((i for i in range(r, len(M)) if M[i][c] != 0), None)
        if p is None:
            continue
        M[r], M[p] = M[p], M[r]
        for i in range(len(M)):
            if i != r and M[i][c] != 0:
                f = M[i][c] / M[r][c]
                M[i] = [x - f * y for x, y in zip(M[i], M[r])]
        r += 1
    return r


def rref(A):
    M = [list(r) for r in A]
    r, piv = 0, []
    for c in range(len(M[0])):
        p = next((i for i in range(r, len(M)) if M[i][c] != 0), None)
        if p is None:
            continue
        M[r], M[p] = M[p], M[r]
        M[r] = [x / M[r][c] for x in M[r]]
        for i in range(len(M)):
            if i != r and M[i][c] != 0:
                f = M[i][c]
                M[i] = [x - f * y for x, y in zip(M[i], M[r])]
        piv.append(c)
        r += 1
    return M, piv


def rand_matrix(m, n, lo=-3, hi=3):
    return [[Fr(rnd.randint(lo, hi)) for _ in range(n)] for _ in range(m)]


def rand_invertible(n):
    while True:
        P = rand_matrix(n, n)
        if rank(P) == n:
            return P


def holds_and_fails(name, cases, right, wrong):
    """right(case) must be True for every case; each wrong[k](case) False for some case."""
    ok(all(right(c) for c in cases), f"{name}: the right choice holds in every case")
    for label, w in wrong.items():
        ok(any(not w(c) for c in cases), f"{name}: '{label}' fails in some case")


# q8-powers: A = P D P^-1; the right formula for every P and D; the others fail for some.
cases = []
for _ in range(40):
    n = rnd.choice([2, 3])
    P = rand_invertible(n)
    D = [[Fr(rnd.randint(-3, 3)) if i == j else Fr(0) for j in range(n)] for i in range(n)]
    cases.append((P, D, mul(mul(P, D), inv(P))))
A5 = lambda c: power(c[2], 5)
holds_and_fails("q8-powers", cases, lambda c: A5(c) == mul(mul(c[0], power(c[1], 5)), inv(c[0])), {
    "P^5 D^5 P^-5": lambda c: A5(c) == mul(mul(power(c[0], 5), power(c[1], 5)), power(inv(c[0]), 5)),
    "D^5": lambda c: A5(c) == power(c[1], 5),
    "5 P D P^-1": lambda c: A5(c) == [[5 * x for x in r] for r in c[2]],
})
# The special cases the feedback names: P = I gives A^5 = D^5; a diagonal P gives P^5 D^5 P^-5 = A^5.
D = mat([[2, 0], [0, -1]])
I2 = mat([[1, 0], [0, 1]])
ok(power(mul(mul(I2, D), inv(I2)), 5) == power(D, 5), "q8-powers: with P = I, A^5 = D^5")
Pd = mat([[3, 0], [0, -2]])
A = mul(mul(Pd, D), inv(Pd))
ok(power(A, 5) == mul(mul(power(Pd, 5), power(D, 5)), power(inv(Pd), 5)), "q8-powers: with a diagonal P, P^5 D^5 P^-5 = A^5")

# q3-reflect-twice: Q, the reflection in the line spanned by (a, b): Q = (1/(a^2+b^2)) [a^2-b^2 2ab; 2ab b^2-a^2].
cases = []
for _ in range(40):
    a, b = rnd.randint(-4, 4), rnd.randint(-4, 4)
    if a == b == 0:
        continue
    s2 = Fr(a * a + b * b)
    Qm = [[(a * a - b * b) / s2, 2 * a * b / s2], [2 * a * b / s2, (b * b - a * a) / s2]]
    x = [Fr(rnd.randint(-3, 3)), Fr(rnd.randint(-3, 3))]
    cases.append((Qm, x, (a, b)))
app = lambda M, v: [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]
holds_and_fails("q3-reflect-twice", cases, lambda c: app(c[0], app(c[0], c[1])) == c[1], {
    "-x": lambda c: app(c[0], app(c[0], c[1])) == [-v for v in c[1]],
    "0": lambda c: app(c[0], app(c[0], c[1])) == [0, 0],
    "Q(x)": lambda c: app(c[0], app(c[0], c[1])) == app(c[0], c[1]),
})
Qm, _, (a, b) = cases[0]
ok(app(Qm, [Fr(a), Fr(b)]) == [a, b], "q3-reflect-twice: Q(x) = x for x on the mirror (so 'Q(x)' agrees there)")

# q3-rotation-matrix: exact angles with rational cosine and sine (Pythagorean triples), and 0 and pi.
angles = [(Fr(1), Fr(0)), (Fr(-1), Fr(0))] + [(Fr(p, h) * sx, Fr(q, h) * sy) for p, q, h in [(3, 4, 5), (5, 12, 13), (8, 15, 17), (4, 3, 5)] for sx in (1, -1) for sy in (1, -1)]
rot = [lambda c, s: [[c, -s], [s, c]], lambda c, s: [[c, s], [-s, c]], lambda c, s: [[s, c], [c, -s]], lambda c, s: [[c, -s], [-s, c]]]
# The rotation through theta sends e1 to (cos, sin) and e2 to (-sin, cos), and keeps lengths and the orientation.
is_rotation = lambda M, c, s: [M[0][0], M[1][0]] == [c, s] and [M[0][1], M[1][1]] == [-s, c]
cases = angles
holds_and_fails("q3-rotation-matrix", cases, lambda a: is_rotation(rot[0](*a), *a), {
    "transpose": lambda a: is_rotation(rot[1](*a), *a),
    "sin and cos swapped": lambda a: is_rotation(rot[2](*a), *a),
    "a sign wrong": lambda a: is_rotation(rot[3](*a), *a),
})
ok(rot[0](Fr(1), Fr(0)) == rot[1](Fr(1), Fr(0)) == rot[3](Fr(1), Fr(0)) and rot[0](Fr(-1), Fr(0)) == rot[1](Fr(-1), Fr(0)) == rot[3](Fr(-1), Fr(0)),
   "q3-rotation-matrix: at 0 and pi three of the choices agree (so 'for every angle' is needed)")

# q7-inverse: P_{B2<-B1} = B2^-1 B1 for bases of R^2 or R^3 (the columns of B1, B2).
cases = []
for _ in range(40):
    n = rnd.choice([2, 3])
    B1, B2 = rand_invertible(n), rand_invertible(n)
    cases.append((B1, B2, mul(inv(B2), B1)))
holds_and_fails("q7-inverse", cases, lambda c: inv(c[2]) == mul(inv(c[0]), c[1]), {
    "the transpose": lambda c: inv(c[2]) == tr(c[2]),
    "P itself": lambda c: inv(c[2]) == c[2],
})
B = rand_invertible(2)
ok(mul(inv(B), B) == inv(mul(inv(B), B)), "q7-inverse: with the same basis twice, P = I is its own inverse")

# q5-col-basis: for every A, the columns of A at the pivot positions of R are a basis of Col A;
# the columns of R, or all the columns of A, are not always.
cases = []
for _ in range(40):
    m, n = rnd.choice([(3, 4), (3, 3), (2, 3), (3, 2)])
    k = rnd.randint(1, min(m, n))
    A = mul(rand_matrix(m, k, -2, 2), rand_matrix(k, n, -2, 2))
    if rank(A) == 0:
        continue
    R, piv = rref(A)
    cases.append((A, R, piv))
col = lambda M, j: [r[j] for r in M]
in_col = lambda A, v: rank(A) == rank([r + [x] for r, x in zip(A, v)])
is_basis = lambda A, vs: len(vs) == rank(A) and rank(tr(vs)) == len(vs) and all(len(v) == len(A) and in_col(A, v) for v in vs)
holds_and_fails("q5-col-basis", cases, lambda c: is_basis(c[0], [col(c[0], j) for j in c[2]]), {
    "pivot columns of R": lambda c: is_basis(c[0], [col(c[1], j) for j in c[2]]),
    "all the columns of A": lambda c: is_basis(c[0], [col(c[0], j) for j in range(len(c[0][0]))]),
})
A = mat([[2, 1], [1, 1]])
R, piv = rref(A)
ok(is_basis(A, [col(R, j) for j in piv]) and is_basis(A, [col(A, j) for j in range(2)]), "q5-col-basis: for an invertible A both special cases do give a basis")

# q9-growth: a 2 x 2 matrix with eigenvalues 0.9 and -0.3 has two independent eigenvectors, and x_k -> 0.
for _ in range(10):
    P = rand_invertible(2)
    D = mat([[Fr(9, 10), 0], [0, Fr(-3, 10)]])
    A = mul(mul(P, D), inv(P))
    vs = [col(P, 0), col(P, 1)]
    ok(all(mul(A, [[x] for x in v]) == [[lam * x] for x in v] for v, lam in zip(vs, (Fr(9, 10), Fr(-3, 10)))) and rank(tr(vs)) == 2,
       "q9-growth: two independent eigenvectors")
    x = [[Fr(rnd.randint(-5, 5))], [Fr(rnd.randint(-5, 5))]]
    ok(all(abs(float(v[0])) < 1e-6 for v in mul(power(A, 200), x)), "q9-growth: x_k tends to 0")

# ---------------------------------------------------------------------------
# The twenty advanced questions (the conceptual challenge bank, checked and
# adapted, December 12, 2026): their shape, and their mathematics with exact
# fractions, on the examples the feedback names and on random cases.

ADVANCED = {1: ["q1-adv-combining", "q1-adv-new-equation"], 2: ["q2-adv-redundancy", "q2-adv-two-planes"],
            3: ["q3-adv-two-outputs", "q3-adv-not-mirror"], 4: ["q4-adv-one-sided", "q4-adv-cancellation"],
            5: ["q5-adv-col-nul", "q5-adv-stacked"], 6: ["q6-adv-square-root", "q6-adv-no-entries"],
            7: ["q7-adv-two-bases", "q7-adv-cycle"], 8: ["q8-adv-multiplicity", "q8-adv-involution"],
            9: ["q9-adv-absorbing", "q9-adv-modes"], 10: ["q10-adv-two-minimizers", "q10-adv-commuting"]}
for n, ids in ADVANCED.items():
    keys = {t["key"] for t in ALL[n]["topic"]}
    for ident in ids:
        q = item(n, ident)
        ok(q["level"] == 2 and len(q["choices"]) == 4 == len(q["feedback"]) and 0 <= q["answer"] < 4 and q["topic"] in keys
           and q.get("hint", "").strip() and q["feedback"][q["answer"]].startswith("Right")
           and all(f.startswith("Not quite") for i, f in enumerate(q["feedback"]) if i != q["answer"]) and q["review"],
           f"{ident}: level 2, four choices with feedback, a hint, a topic of Chapter {n}, review links")


def det(A):
    M = [list(r) for r in A]
    n, d = len(M), Fr(1)
    for c in range(n):
        p = next((i for i in range(c, n) if M[i][c] != 0), None)
        if p is None:
            return Fr(0)
        if p != c:
            M[c], M[p] = M[p], M[c]
            d = -d
        d *= M[c][c]
        for i in range(c + 1, n):
            f = M[i][c] / M[c][c]
            M[i] = [x - f * y for x, y in zip(M[i], M[c])]
    return d


def null_basis(A):
    R, piv = rref(A)
    n = len(A[0])
    out = []
    for f in [j for j in range(n) if j not in piv]:
        v = [Fr(0)] * n
        v[f] = Fr(1)
        for i, c in enumerate(piv):
            v[c] = -R[i][f]
        out.append(v)
    return out


mv = lambda A, x: [sum(a * b for a, b in zip(r, x)) for r in A]
eye = lambda n: [[Fr(int(i == j)) for j in range(n)] for i in range(n)]
sc = lambda k, A: [[k * x for x in r] for r in A]
add = lambda A, B: [[x + y for x, y in zip(r, t)] for r, t in zip(A, B)]

# 1.1: for every system with some right-hand side not 0, s p + t q solves it exactly when s + t = 1.
for _ in range(30):
    A = rand_matrix(2, 4)
    if rank(A) < 2:
        continue
    p = [Fr(rnd.randint(-3, 3)) for _ in range(4)]
    b = mv(A, p)
    if all(x == 0 for x in b):
        continue
    nb = null_basis(A)
    qv = [x + y for x, y in zip(p, nb[0])]
    for (s_, t_), right in [((2, 1), False), ((2, -1), True), ((-1, -1), False), ((0, 0), False)]:
        ok((mv(A, [s_ * x + t_ * y for x, y in zip(p, qv)]) == b) == right, f"q1-adv-combining: ({s_}, {t_}) solves the system exactly when s + t = 1")
# 1.2: with c.v != 0 the line meets the new equation in exactly one point; with c.v = 0, in none or all of it.
for _ in range(30):
    p, v, c = ([Fr(rnd.randint(-3, 3)) for _ in range(3)] for _ in range(3))
    d = Fr(rnd.randint(-5, 5))
    cv, cp = sum(x * y for x, y in zip(c, v)), sum(x * y for x, y in zip(c, p))
    if cv != 0:
        sols = [t for t in [(d - cp) / cv] if sum(ci * (pi + t * vi) for ci, pi, vi in zip(c, p, v)) == d]
        ok(len(sols) == 1, "q1-adv-new-equation: exactly one t when c.v is not 0")
# 2.1 and 2.2: random independent u, v, w.
for _ in range(20):
    u, v, w = ([Fr(rnd.randint(-3, 3)) for _ in range(4)] for _ in range(3))
    if rank([u, v, w]) < 3:
        continue
    a = [x + y for x, y in zip(u, v)]
    b = [x + y for x, y in zip(v, w)]
    c = [x - y for x, y in zip(u, w)]
    ok(rank([a, b, c]) == 2 and rank([a, b]) == 2 and all(x - y - z == 0 for x, y, z in zip(a, b, c)) and rank([a, b, c, u, v, w]) == 3,
       "q2-adv-redundancy: a, b, c span a plane, with a - b - c = 0, inside a 3-dimensional span")
for _ in range(20):
    u, v, w = ([Fr(rnd.randint(-3, 3)) for _ in range(3)] for _ in range(3))
    if rank([u, v, w]) < 3:
        continue
    in_span = lambda vs, x: rank(vs) == rank(vs + [x])
    # dim(U and W) = dim U + dim W - dim(U + W) = 2 + 2 - 3 = 1, and v is in both.
    ok(in_span([u, v], v) and in_span([v, w], v) and not in_span([v, w], u) and not in_span([u, v], w) and 2 + 2 - rank([u, v, w]) == 1,
       "q2-adv-two-planes: the planes meet in the line of v")
# 3.1: the outputs (1, 2), (2, 1) span R^2; a 2 x 3 matrix has a free variable.
ok(rank([[1, 2], [2, 1]]) == 2, "q3-adv-two-outputs: (1, 2) and (2, 1) span R^2")
for _ in range(10):
    A = rand_matrix(2, 3)
    ok(len(null_basis(A)) >= 1, "q3-adv-two-outputs: a 2 x 3 matrix sends a nonzero vector to 0")
# 3.2 and 8.2: T = [1 -2; 0 -1].
T = mat([[1, -2], [0, -1]])
ok(mv(T, [1, 0]) == [1, 0] and mv(T, [1, 1]) == [-1, -1] and mul(T, T) == eye(2) and sum(x * x for x in mv(T, [0, 1])) == 5,
   "q3-adv-not-mirror, q8-adv-involution: T fixes (1, 0), reverses (1, 1), T^2 = I, and |T e2|^2 = 5")
ok(mv(mat([[1, 0], [0, -1]]), [1, 1]) == [1, -1], "q3-adv-not-mirror: the reflection in the x-axis sends (1, 1) to (1, -1)")
# 4.1: right inverses of 2 x 3 matrices.
for _ in range(20):
    A = rand_matrix(2, 3)
    if rank(A) < 2:
        continue
    B = mul(tr(A), inv(mul(A, tr(A))))
    BA = mul(B, A)
    ok(mul(A, B) == eye(2) and mul(BA, BA) == BA and BA != eye(3) and rank(BA) == 2 and any(x != 0 for r in BA for x in r),
       "q4-adv-one-sided: AB = I2, (BA)^2 = BA, BA is not I3 and not 0")
# 4.2: the counterexample, and random cases.
A, B, C = mat([[1, 0], [0, 0]]), eye(2), mat([[1, 0], [0, 2]])
ok(mul(A, B) == mul(A, C) and B != C and det(B) != 0 and det(C) != 0, "q4-adv-cancellation: the counterexample of the feedback")
for _ in range(20):
    A = mul(rand_matrix(3, 2), rand_matrix(2, 3))
    if all(x == 0 for r in A for x in r) or not null_basis(A):
        continue
    B = rand_matrix(3, 3)
    N = [[x * k for x in null_basis(A)[0]] for k in [rnd.randint(1, 3) for _ in range(3)]]
    C = add(B, tr(N))
    if B == C:
        continue
    ok(mul(A, B) == mul(A, C) and det(A) == 0 and det(add(B, sc(-1, C))) == 0, "q4-adv-cancellation: A and B - C are singular")
# 5.1: A = S N S^-1 with N = [0 I3; 0 0].
N6 = [[Fr(int(j == i + 3)) for j in range(6)] for i in range(6)]
for _ in range(5):
    S = rand_invertible(6)
    A = mul(mul(S, N6), inv(S))
    cols = tr(A)
    ok(mul(A, A) == [[0] * 6 for _ in range(6)] and rank(A) == 3 and len(null_basis(A)) == 3
       and all(all(x == 0 for x in mv(A, c)) for c in cols) and rank(cols + null_basis(A)) == 3,
       "q5-adv-col-nul: A^2 = 0, rank 3, and Col A = Nul A")
# 5.2: stacking two 2 x 4 matrices of rank 2: rank 4 exactly when the null spaces meet only in 0.
for _ in range(30):
    A, B = rand_matrix(2, 4), rand_matrix(2, 4)
    if rank(A) < 2 or rank(B) < 2:
        continue
    M = A + B
    both = null_basis(M)  # Nul M is the set of vectors in both null spaces
    ok(all(all(x == 0 for x in mv(A, v)) and all(x == 0 for x in mv(B, v)) for v in both) and ((rank(M) == 4) == (not both)),
       "q5-adv-stacked: Nul M is the intersection, and rank M = 4 exactly when it is {0}")
ok(rank(mat([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]])) == 4, "q5-adv-stacked: such A and B exist")
# 6.1
Rz = mat([[0, -1, 0], [1, 0, 0], [0, 0, 1]])
ok(mul(Rz, Rz) == mat([[-1, 0, 0], [0, -1, 0], [0, 0, 1]]) and det(sc(-1, eye(3))) == -1 and mul(mat([[0, -1], [1, 0]]), mat([[0, -1], [1, 0]])) == sc(-1, eye(2)),
   "q6-adv-square-root: the quarter turn about z squares to a half turn, det(-I3) = -1, and in R^2 the quarter turn squares to -I2")
# 6.2: B = diag(2, -1/2, 1) has det B = -1 and det(B + I) = 3; det A = 2.
B = mat([[2, 0, 0], [0, Fr(-1, 2), 0], [0, 0, 1]])
ok(det(B) == -1 and det(add(B, eye(3))) == 3, "q6-adv-no-entries: the data are consistent")
for _ in range(10):
    L = [[Fr(rnd.randint(-2, 2)) if j < i else Fr(int(i == j)) for j in range(3)] for i in range(3)]
    A = mul(mul(L, mat([[2, 0, 0], [0, 1, 0], [0, 0, 1]])), tr(L))
    S = rand_invertible(3)
    Bs = mul(mul(S, B), inv(S))
    ok(det(A) == 2 and det(add(sc(2, mul(mul(A, Bs), inv(A))), sc(2, eye(3)))) == 24, "q6-adv-no-entries: the determinant is 24")
# 7.1: random bases of R^n (domain) and R^m (codomain).
for _ in range(20):
    n, m = rnd.choice([2, 3]), rnd.choice([2, 3])
    Astd = rand_matrix(m, n)
    Bb, Bn, Cb, Cn = rand_invertible(n), rand_invertible(n), rand_invertible(m), rand_invertible(m)
    M = mul(mul(inv(Cb), Astd), Bb)
    P, Qm = mul(inv(Bb), Bn), mul(inv(Cb), Cn)
    new = mul(mul(inv(Cn), Astd), Bn)
    ok(new == mul(mul(inv(Qm), M), P), "q7-adv-two-bases: the new matrix is Q^-1 M P")
wrongs = {"Q M P^-1": 0, "Q^-1 M P^-1": 0}
for _ in range(20):
    n = 2
    Astd, Bb, Bn, Cb, Cn = rand_matrix(2, 2), rand_invertible(2), rand_invertible(2), rand_invertible(2), rand_invertible(2)
    M, P, Qm = mul(mul(inv(Cb), Astd), Bb), mul(inv(Bb), Bn), mul(inv(Cb), Cn)
    new = mul(mul(inv(Cn), Astd), Bn)
    wrongs["Q M P^-1"] += new != mul(mul(Qm, M), inv(P))
    wrongs["Q^-1 M P^-1"] += new != mul(mul(inv(Qm), M), inv(P))
ok(all(v > 0 for v in wrongs.values()), f"q7-adv-two-bases: the other formulas fail in some case {wrongs}")
# 7.2: T on the coefficients (a, b, c) of a + bx + cx^2.
Tm = mat([[0, 1, 0], [0, 0, 2], [1, 0, 0]])
ok(mv(Tm, [1, 0, 0]) == [0, 0, 1] and mv(Tm, [0, 1, 0]) == [1, 0, 0] and mv(Tm, [0, 0, 1]) == [0, 2, 0], "q7-adv-cycle: T(1) = x^2, T(x) = 1, T(x^2) = 2x")
ok(mul(mul(Tm, Tm), Tm) == sc(2, eye(3)) and det(Tm) != 0, "q7-adv-cycle: T^3 = 2I, so T is an isomorphism")
# 8.1: A = S diag(2, 2, 2, -1, -1) S^-1; and a matrix with the same polynomial that is not diagonalizable has rank(A - 2I) = 3.
D5 = [[Fr([2, 2, 2, -1, -1][i]) if i == j else Fr(0) for j in range(5)] for i in range(5)]
S = rand_invertible(5)
A = mul(mul(S, D5), inv(S))
ok(rank(add(A, sc(-2, eye(5)))) == 2 and rank(add(A, eye(5))) == 3, "q8-adv-multiplicity: the ranks of the diagonalizable example")
J = [r[:] for r in D5]
J[0][1] = Fr(1)
ok(rank(add(J, sc(-2, eye(5)))) == 3, "q8-adv-multiplicity: a Jordan block for 2 gives rank 3, so the ranks do decide")
# 8.2: random A with A^2 = I; the two parts of x.
for _ in range(10):
    S = rand_invertible(3)
    A = mul(mul(S, [[Fr(rnd.choice([1, -1])) if i == j else Fr(0) for j in range(3)] for i in range(3)]), inv(S))
    x = [Fr(rnd.randint(-3, 3)) for _ in range(3)]
    Ax = mv(A, x)
    pl, mi = [a + b for a, b in zip(x, Ax)], [a - b for a, b in zip(x, Ax)]
    ok(mul(A, A) == eye(3) and mv(A, pl) == pl and mv(A, mi) == [-y for y in mi], "q8-adv-involution: x + Ax is fixed, x - Ax reversed")
# 9.1
T3 = mat([[1, 0, Fr(1, 2)], [0, 1, Fr(1, 2)], [0, 0, 0]])
ok(all(sum(T3[i][j] for i in range(3)) == 1 for j in range(3)) and mul(T3, T3) == T3 and mv(T3, [1, 0, 0]) == [1, 0, 0] and mv(T3, [0, 1, 0]) == [0, 1, 0]
   and mv(T3, [Fr(1, 3)] * 3) == [Fr(1, 2), Fr(1, 2), 0], "q9-adv-absorbing: stochastic, T^2 = T, e1 and e2 fixed, a start moves in one step")
# 9.2: u(t) = cos(w1 t)(1, 1) + sin(w2 t)/w2 (1, -1) solves u'' = -(k/m) A u with the starting data (k/m = 2).
import math
A2 = [[2, -1], [-1, 2]]
ok(mv(mat(A2), [1, 1]) == [1, 1] and mv(mat(A2), [1, -1]) == [3, -3], "q9-adv-modes: (1, 1) and (1, -1) are eigenvectors for 1 and 3")
km = 2.0
w1, w2 = math.sqrt(km), math.sqrt(3 * km)
u = lambda t: [math.cos(w1 * t) + math.sin(w2 * t) / w2, math.cos(w1 * t) - math.sin(w2 * t) / w2]
h = 1e-4
for t in (0.0, 0.7, 2.3):
    upp = [(a - 2 * b + c) / h / h for a, b, c in zip(u(t + h), u(t), u(t - h))]
    rhs = [-km * (A2[i][0] * u(t)[0] + A2[i][1] * u(t)[1]) for i in range(2)]
    ok(all(abs(x - y) < 1e-4 for x, y in zip(upp, rhs)), f"q9-adv-modes: the motion solves the equation at t = {t}")
ok(all(abs(x - y) < 1e-9 for x, y in zip(u(0), [1, 1])) and all(abs((a - b) / (2 * h) - c) < 1e-6 for a, b, c in zip(u(h), u(-h), [1, -1])),
   "q9-adv-modes: u(0) = (1, 1) and u'(0) = (1, -1)")
# 10.1: random 4 x 3 matrices of rank 2: two least-squares solutions.
for _ in range(15):
    A = mul(rand_matrix(4, 2), rand_matrix(2, 3))
    if rank(A) != 2:
        continue
    b = [Fr(rnd.randint(-4, 4)) for _ in range(4)]
    N, rhs = mul(tr(A), A), mv(tr(A), b)
    R, piv = rref([r + [y] for r, y in zip(N, rhs)])
    x1 = [Fr(0)] * 3
    for i, c in enumerate(piv):
        x1[c] = R[i][3]
    x2 = [a + 2 * z for a, z in zip(x1, null_basis(A)[0])]
    ok(mv(N, x1) == rhs and mv(N, x2) == rhs and x1 != x2 and mv(A, x1) == mv(A, x2) and len(null_basis(A)) == 1,
       "q10-adv-two-minimizers: two least-squares solutions, the same Ax, differing in Nul A")
# 10.2: lines through unit vectors with rational entries.
units = [(Fr(1), Fr(0)), (Fr(0), Fr(1))] + [(Fr(a, c) * sx, Fr(b, c) * sy) for a, b, c in [(3, 4, 5), (4, 3, 5), (5, 12, 13)] for sx in (1, -1) for sy in (1, -1)]
proj = lambda u: [[u[0] * u[0], u[0] * u[1]], [u[1] * u[0], u[1] * u[1]]]
for u in units:
    for v in units:
        P, Qp = proj(u), proj(v)
        same = P == Qp
        perp = u[0] * v[0] + u[1] * v[1] == 0
        ok((mul(P, Qp) == mul(Qp, P)) == (same or perp), "q10-adv-commuting: PQ = QP exactly when the lines are equal or perpendicular")

# ---------------------------------------------------------------------------
# Construct a counterexample: twenty tasks, two per chapter; and Construct
# an example (kind = "example"): four pilot tasks, and fifty more, one for
# each topic that had none (December 2026).  (Their
# conditions are tested by construct-test.js, and against an independent
# implementation, with the sample answers below, by construct-reference.py.)
construct_ids = []
example_ids = []
for chapter in range(1, 11):
    data = tomllib.loads((FOLDER / f"ch{chapter}.toml").read_text(encoding="utf-8"))
    topics = {t["key"] for t in data.get("topic", [])}
    tasks = data.get("construct", [])
    ok(len([c for c in tasks if c.get("kind", "counterexample") == "counterexample"]) == 2, f"Chapter {chapter}: two counterexample tasks")
    for c in tasks:
        name = c.get("id", "?")
        example = c.get("kind", "counterexample") == "example"
        ok(c.get("kind", "counterexample") in ("counterexample", "example"), f"{name}: a counterexample or an example")
        (example_ids if example else construct_ids).append(name)
        ok(re.fullmatch(rf"{'ex' if example else 'cx'}{chapter}-[a-z0-9-]+", name) is not None, f"{name}: the id names its kind and its chapter")
        ok(c.get("topic") in topics, f"{name}: its topic is a topic of Chapter {chapter}")
        texts = ("title", "task", "hint", "success") if example else ("title", "claim", "task", "hint", "success")
        ok(all(isinstance(c.get(k), str) and len(c[k].strip()) > 20 for k in texts), f"{name}: {', '.join(texts)}")
        # An example to construct has requirements that are true, not a claim to refute.
        ok(("claim" in c) != example, f"{name}: a claim for a counterexample, none for an example")
        ok("\\(" not in c.get("title", ""), f"{name}: a title without formulas (it is also shown in a menu)")
        ok(len(c.get("review", [])) >= 2, f"{name}: at least two places to review")
        sample = c.get("sample", {})
        ok(sample and all(isinstance(v, str) and v.strip() for v in sample.values()) and c.get("sample_note"), f"{name}: a sample answer for the instructor, with a note")
        # The student is shown the claim, the task and the hint: none of them
        # may give the sample answer away.
        shown = " ".join(c.get(k, "") for k in ("claim", "task", "hint"))
        squeeze = lambda t: re.sub(r"\s+", "", t)
        ok(not any(len(squeeze(v)) > 5 and squeeze(v) in squeeze(shown) for v in sample.values()), f"{name}: the sample answer is not in what the student is shown")
ok({"ex1-two-free", "ex10-plane-projection", "ex5-square-zero", "ex8-eigen-design"} <= set(example_ids), "the four pilot examples to construct (Chapters 1, 5, 8 and 10)")
ok(len(example_ids) == len(set(example_ids)) == 54, "fifty-four examples to construct, with different ids: the four pilots and fifty more")
# The fifty of December 2026: one for each topic that had no construction,
# outside the applications of Chapter 9 and the application sections.
new_topics = []
for chapter in range(1, 11):
    data = tomllib.loads((FOLDER / f"ch{chapter}.toml").read_text(encoding="utf-8"))
    pilots = {"ex1-two-free", "ex10-plane-projection", "ex5-square-zero", "ex8-eigen-design"}
    new_topics += [c["topic"] for c in data.get("construct", []) if c.get("kind") == "example" and c["id"] not in pilots]
ok(len(new_topics) == len(set(new_topics)) == 50, "the fifty new examples are on fifty different topics")
ok(not any(t.startswith(("markov", "pagerank", "steady", "long-run", "regular", "oscillat", "interpolation", "det-volume", "pictures")) for t in new_topics), "none of them on an application topic")
# Their explanation ships to the browser: it may not quote a sample answer
# (December 14, 2026: "success" holds for every accepted answer).
for chapter in range(1, 11):
    for c in tomllib.loads((FOLDER / f"ch{chapter}.toml").read_text(encoding="utf-8")).get("construct", []):
        if c.get("kind") == "example":
            squeeze = lambda t: re.sub(r"\s+", "", t)
            ok(not any(len(squeeze(v)) > 5 and squeeze(v) in squeeze(c["success"]) for v in c.get("sample", {}).values()), f"{c['id']}: the explanation does not quote the sample answer")
            ok(not re.search(r"\\(Col|Nul|Span|rank|Ker|emph)\b|``|--", " ".join(c[k] for k in ("title", "task", "hint", "success"))), f"{c['id']}: only macros the companion defines, no LaTeX text quotes or dashes")
ok(len(construct_ids) == len(set(construct_ids)) == 20, "twenty counterexample tasks, with different ids")
# cx8-diagonalizable-sum (December 13, 2026): its sample matrices share the
# eigenvector e1, so the explanation may not say that the eigenvectors of A
# and of B are different and that the sum keeps neither set.
ch8_sum = next(c for c in tomllib.loads((FOLDER / "ch8.toml").read_text(encoding="utf-8"))["construct"] if c["id"] == "cx8-diagonalizable-sum")
ok("keeps neither set" not in ch8_sum["success"] and "eigenvectors of \\(A\\) and of \\(B\\) are different" not in ch8_sum["success"], "cx8-diagonalizable-sum: no claim that the eigenvectors differ")
ok(ch8_sum["success"].rstrip().endswith("Although both matrices have a basis of eigenvectors, their sum need not have a basis of eigenvectors."), "cx8-diagonalizable-sum: the corrected sentence")
A8, B8 = [[1, 0], [0, 0]], [[-1, 1], [0, 0]]
ok(all(M[1][0] == 0 for M in (A8, B8)), "cx8-diagonalizable-sum: its sample matrices do share the eigenvector e1 (both are upper triangular)")

# ---------------------------------------------------------------------------
# Mathematics is typeset (December 13, 2026).  The names in an activity (its
# columns, vectors, lines, points and sliders), the names of the topics and
# the titles are text with mathematics in \( \), like the rest of the
# content: no name is written with Unicode letters in place of a formula.
# The words of every activity are then built by the companion's own code
# (explore.js, through engine-test.js --activities) at settings spread over
# the sliders: every name in them must be among those typeset when the
# picture opens, and every line must have a twin in plain text.

import json
import subprocess

HERE = Path(__file__).resolve().parent
PLAIN_MATH = re.compile(r"[₀-₉⁰-⁹ⁿ∥⊥θαλ]|\b[A-Z]?[a-z]?[₀-₉]|\b(Ax|Rⁿ)\b")


def balanced(text):
    r"""\( and \) come in pairs, in order, and are not nested."""
    depth = 0
    for m in re.finditer(r"\\\(|\\\)", text):
        depth += 1 if m.group() == "\\(" else -1
        if depth not in (0, 1):
            return False
    return depth == 0


def lone_letters(title):
    """Capital letters standing alone in a title, outside \\( \\): the matrix A,
    the factorization QR.  (The article "A" opens some titles.)"""
    outside = re.sub(r"\\\(.*?\\\)", " ", title)
    return [m.group() for m in re.finditer(r"\b[A-Z]{1,2}\b", outside) if not (m.group() == "A" and m.start() == 0)]


activities = []
for n, data in ALL.items():
    for t in data.get("topic", []):
        ok(balanced(t["name"]) and not PLAIN_MATH.search(t["name"]), f"ch{n} topic {t['key']}: mathematics in its name is in \\( \\) ({t['name']})")
        ok(not lone_letters(t["name"]), f"ch{n} topic {t['key']}: a letter that names a matrix is in \\( \\) ({t['name']})")
    for kind in ("explore", "construct", "relation"):
        for e in data.get(kind, []):
            ok(balanced(e["title"]) and not PLAIN_MATH.search(e["title"]) and not lone_letters(e["title"]), f"ch{n} {kind} title: mathematics is in \\( \\) ({e['title']})")
    for e in data.get("explore", []):
        activities.append(e)
        names = [("title", e["title"])] + [(f"slider {p['name']}", p["label"]) for p in e["params"]]
        names += [("column", c) for c in e.get("columns", [])]
        for kind in ("vectors", "lines", "points"):
            for item in e.get(kind, []):
                names += [(kind, item[k]) for k in ("label", "image") if k in item]
        for where, name in names:
            # (a single letter, or letters in parentheses, standing for a formula)
            ok(where == "title" or not re.fullmatch(r"\(?[A-Za-z](, ?[A-Za-z])*\)?", name.split(" (")[0]), f"{e['id']} {where}: a letter that names a quantity is in \\( \\) ({name})")
            ok(balanced(name) and not PLAIN_MATH.search(name), f"{e['id']} {where}: mathematics in a name is in \\( \\) ({name})")
        # A slider's label is its symbol, then (in parentheses) what it does.
        for p in e["params"]:
            ok(re.fullmatch(r"(\\\([^()]*\\\)|[a-z]+)( \(.*\))?", p["label"]), f"{e['id']} slider {p['name']}: a symbol, then a note in parentheses ({p['label']})")
ok(len(activities) == 14, "fourteen activities")

# Cases to find (December 14, 2026, after the live review): every case an
# activity lists can be reached on the grid of its sliders, at some setting
# where no other case of the list holds too (except with cases_any_order,
# where the cases are places to find of one kind); the first activity has
# the three cases of its explanation.
import itertools
sys.path.insert(0, str(HERE))
from content import _formula
TESTS = {"zero": lambda x: abs(x) < 1e-9, "nonzero": lambda x: abs(x) >= 1e-9, "positive": lambda x: x >= 1e-9, "negative": lambda x: x <= -1e-9}
with_cases = 0
for e in activities:
    if not e.get("cases"):
        continue
    with_cases += 1
    names = [p["name"] for p in e["params"]]
    entries = [_formula(f, names) for f in e["matrix"]]
    cases = [[(TESTS[k], _formula(f, names + ["det"])) for k in TESTS for f in c.get(k, [])] for c in e["cases"]]
    grids = [[p["min"] + i * p["step"] for i in range(int(round((p["max"] - p["min"]) / p["step"])) + 1)] for p in e["params"]]
    seen = [False] * len(cases)
    for point in itertools.product(*grids):
        env = dict(zip(names, point))
        m = [f(env) for f in entries]
        env["det"] = m[0] * m[3] - m[1] * m[2]
        holds = [all(test(f(env)) for test, f in c) for c in cases]
        for i, h in enumerate(holds):
            if h and (e.get("cases_any_order") or sum(holds) == 1):
                seen[i] = True
    for i, c in enumerate(e["cases"]):
        ok(seen[i], f"{e['id']}: the case {c['label']!r} can be reached with the sliders, on its own")
ok(with_cases == 9, "nine activities list the cases to find")
pe1 = next(e for e in activities if e["id"] == "pe1-how-many")
ok([c["label"].split(":")[0] for c in pe1["cases"]] == ["exactly one solution", "no solution", "infinitely many solutions"], "the first activity: one solution, none, infinitely many")

result = subprocess.run(["node", str(HERE / "engine-test.js"), "--activities"], input=json.dumps(activities), capture_output=True, text=True, check=True)
words = json.loads(result.stdout)
for e in activities:
    w = words.get(e["id"], {})
    ok("error" not in w and w.get("states", 0) >= 4, f"{e['id']}: its words can be built ({w.get('error', '')})")
    if "error" in w:
        continue
    ok(not w["unknown"], f"{e['id']}: every name in the words and the picture is typeset when the picture opens ({w['unknown']})")
    ok(not w["raw"], f"{e['id']}: the plain twins of the words have no TeX ({w['raw'][:2]})")
    ok(w["first"] and all(term and text for term, text in w["first"]), f"{e['id']}: lines at the start")
    ok(len(w["sliders"]) == len(e["params"]) and all(shown and said and "\\" not in shown + said for shown, said in w["sliders"]), f"{e['id']}: the sliders, shown and said")
by_id = {e["id"]: words[e["id"]] for e in activities}
ok(["x and Ax", "x = (0.5, 0.866), Ax = (1.366, 2.732), on Col A."] in by_id["pe5-col-nul"]["first"], "pe5: a vector, its image and the column space, by name")
ok(any(term == "b − b∥" and text.endswith("at 90° to the line") for term, text in by_id["pe10-projection"]["first"]), "pe10: the residual, by name, at a right angle")
ok(by_id["pe7-coordinates"]["first"][0] == ["Columns", "b₁ = (2, 1), b₂ = (1, 1)"], "pe7: the basis vectors by name")
ok(by_id["pe9-markov"]["first"][1][1].startswith("S₀ = (1, 0); S₁ = (0.7, 0.3); "), "pe9: the steps of the chain by name")
ok(by_id["pe3-reflection"]["sliders"] == [["θ = 30°", "θ (the mirror line) = 30 degrees"], ["α = 80°", "α (the vector x) = 80 degrees"]], "pe3 reflection: the sliders, shown and said")

print(f"content: {passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
