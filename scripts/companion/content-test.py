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
ok("finite-dimensional" in item(7, "finite-dimensional vector space to")["title"], "relation: finite-dimensional vector spaces")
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

print(f"content: {passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
