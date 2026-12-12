// Tests of the companion's math engine (site/engine.js).
//
//   node scripts/companion/engine-test.js
//
// Exit status 1 if a test fails.  build.py runs it before building.

import * as E from "./site/engine.js";

let failed = 0, passed = 0;
function ok(cond, name) {
    if (cond) passed++;
    else { failed++; console.log("FAIL:", name); }
}
function throws(f, name) {
    try { f(); ok(false, name + " (did not throw)"); } catch { ok(true, name); }
}
const M = E.parseMatrix;
const str = (A) => E.plainMatrix(A);

// fractions
ok(E.Q.parse("-2/4").toString() === "-1/2", "fraction reduces");
ok(E.Q.parse("0.25").eq(E.Q.parse("1/4")), "decimal");
ok(E.Q.parse("3").add("1/2").toString() === "7/2", "add");
throws(() => E.Q.parse("x"), "bad number");

// parsing
ok(str(M("[1 2; 3 4]")) === "[1 2; 3 4]", "matrix ;");
ok(str(M("1 2\n3 4")) === "[1 2; 3 4]", "matrix lines");
ok(str(M("[[1,2],[3,4]]")) === "[1 2; 3 4]", "matrix nested");
ok(str(M("[1 2]\n[3 4]")) === "[1 2; 3 4]", "matrix bracket rows");
ok(M("[1 2 | 5; 3 4 | 6]").bar === 2, "augmented bar");
ok(str(M("\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}")) === "[1 0; 0 1]", "LaTeX matrix");
throws(() => M("[1 2; 3]"), "ragged rows");
ok(E.parseVector("(1, -2, 3/2)").map(String).join() === "1,-2,3/2", "vector");

// row reduction
const r = E.rref(M("[1 2 -1; 2 4 -2]"));
ok(r.rank === 1 && r.pivots.join() === "0", "rank 1");
ok(str(E.rref(M("[2 1; 1 1]")).R) === "[1 0; 0 1]", "rref identity");
ok(E.isRREF(M("[1 0 2; 0 1 -1]")) && !E.isRREF(M("[1 2; 0 2]")) && E.isREF(M("[1 2; 0 2]")), "echelon tests");
ok(!E.isREF(M("[0 1; 1 0]")), "not REF");

// steps
ok(E.checkSteps("[1 2 | 3; 2 1 | 0]\n\n[1 2 | 3; 0 -3 | -6]\n\n[1 0 | -1; 0 1 | 2]").ok, "good steps");
const bad = E.checkSteps("[1 2 | 3; 2 1 | 0] -> [1 2 | 3; 0 -3 | -5] -> [1 0 | 1; 0 1 | 2]");
ok(!bad.ok && /step 1\b/i.test(bad.title) && /started with/.test(bad.lines.join(" ")), "bad first step found (step 1, after the starting matrix)");
const bad2 = E.checkSteps("[1 2 | 3; 2 1 | 0] -> [1 2 | 3; 0 -3 | -6] -> [1 2 | 3; 0 1 | 3]");
ok(!bad2.ok && /step 2/i.test(bad2.title) && /Step 1 is right/.test(bad2.lines.join(" ")), "bad second step found");
ok(!E.checkSteps("[1 2; 3 4] -> [1 2 3; 4 5 6]").ok, "size change caught");

// rref check
ok(E.checkRref("[2 1; 1 1]", "[1 0; 0 1]").ok, "rref right");
ok(!E.checkRref("[2 1; 1 1]", "[1 1; 0 -1]").ok, "rref not reduced");

// product
ok(E.checkProduct("[1 2 0; 2 1 0]", "(1,-1,2)", "(-1, 1)").ok, "product (Example 3.7)");
ok(!E.checkProduct("[1 2 0; 2 1 0]", "(1,-1,2)", "(-1, 2)").ok, "product wrong");

// solutions
ok(E.checkSolution("[1 0 1 | 2; 0 1 1 | 3]", "(2, 3, 0)", "(-1, -1, 1)").ok, "general solution right");
ok(!E.checkSolution("[1 0 1 | 2; 0 1 1 | 3]", "(2, 3, 0)", "(1, 1, 1)").ok, "bad direction");
ok(!E.checkSolution("[1 0 1 | 2; 0 1 1 | 3]", "(2, 3, 1)", "").ok, "not a solution");
ok(E.checkSolution("[1 1 | 1; 1 1 | 2]", "", "").ok, "no solution claimed");

// transformations
let T = E.parseTransformation("T(x, y) = (x + 2y, x - y)");
ok(T.linear && str(T.matrix) === "[1 2; 1 -1]", "Example 3.16 matrix");
T = E.parseTransformation("(x+y, y, y-z, -y+z)");
ok(T.linear && T.vars.join() === "x,y,z" && str(T.matrix) === "[1 1 0; 0 1 0; 0 1 -1; 0 -1 1]", "Example 3.4 matrix");
T = E.parseTransformation("T(x,y) = (xy, x + y)");
ok(!T.linear && /degree 2/.test(T.problems.join()), "xy not linear");
T = E.parseTransformation("(x + 1, y)");
ok(!T.linear && /constant/.test(T.problems.join()), "constant not linear");
T = E.parseTransformation("T(x1, x2) = (2x1, x2, -x1 + 2x2)");
ok(T.linear && str(T.matrix) === "[2 0; 0 1; -1 2]", "x1 x2 variables");
T = E.parseTransformation("(x/2 - 3(y - x), 0)");
ok(T.linear && str(T.matrix) === "[7/2 -3; 0 0]", "parentheses and fractions");
ok(E.checkMatrixOfT("T(x, y) = (x + 2y, x - y)", "[1 2; 1 -1]").ok, "matrix of T right");
ok(/switched/.test(E.checkMatrixOfT("T(x, y) = (x + 2y, x - y, 0)", "[1 1 0; 2 -1 0]").title), "rows and columns switched");
ok(!E.checkMatrixOfT("T(x,y) = (x^2, y)", "").ok, "nonlinear has no matrix");

// one-to-one / onto
ok(E.checkOneToOneOnto("[1 0; 1 1; 0 1]", true, false).ok, "Example 3.25/3.37");
ok(!E.checkOneToOneOnto("[1 0 1; 0 1 1]", true, true).ok, "Example 3.28 not 1-1");
const a = E.analyze(M("[1 2 -1; 2 4 -2]"));
ok(!a.oneToOne && !a.onto && a.nullBasis.length === 2, "Example 3.40");

// eigen
ok(E.checkEigen("[2 1; 1 2]", "(1, 1)", "3").ok, "eigenvector");
ok(!E.checkEigen("[2 1; 1 2]", "(1, -1)", "3").ok, "wrong eigenvalue");

// claims
ok(E.testClaim(2, 3, "one-to-one", true).holds, "wide never 1-1");
ok(!E.testClaim(3, 2, "one-to-one", true).holds, "tall can be 1-1");
ok(E.testClaim(4, 3, "onto", true).holds, "tall never onto");
ok(!E.testClaim(3, 3, "both", false).holds, "not every square is both");
ok(E.testClaim(2, 3, "both", true).holds && !E.testClaim(2, 2, "both", true).holds, "both");

// Chapters 1, 2 and 4 to 10
ok(str(E.inverse(M("[2 -7; 5 -18]"))) === "[18 -7; 5 -2]", "Example 4.41 inverse");
ok(E.inverse(M("[0 1; 0 1]")) === null, "Example 4.38 no inverse");
ok(E.checkInverse("[2 -7; 5 -18]", "[18 -7; 5 -2]").ok && !E.checkInverse("[2 -7; 5 -18]", "[18 7; 5 -2]").ok, "inverse check");
ok(E.det(M("[1 0 2; 2 1 1; 1 -1 0]")).eq(E.Q.of(-5)), "Example 6.5 determinant");
ok(E.det(M("[0 1 -2 1; 5 0 0 7; 0 1 -1 0; 3 0 0 2]")).toString() === String(E.det(M("[0 1 -2 1; 5 0 0 7; 0 1 -1 0; 3 0 0 2]"))), "4x4 determinant runs");
ok(E.checkDeterminant("[5 1 2; 1 3 2; 2 6 0]", "56").ok === (E.det(M("[5 1 2; 1 3 2; 2 6 0]")).toString() === "56"), "Example 6.13 determinant check agrees");
ok(E.checkMatMul("[1 0; 2 -1]", "[-1 1; 0 3]", "[-1 1; -2 -1]").ok, "Example 4.19 AB");
ok(!E.checkMatMul("[1 0; 2 -1]", "[-1 1; 0 3]", "[1 -1; 6 -3]").ok, "BA is not AB");
ok(!E.checkIndependence("(0,1,2)\n(0,2,3)\n(1,0,2)", false).ok && E.checkIndependence("(0,1,2)\n(0,2,3)\n(1,0,2)", true).ok, "Example 2.43 independent");
ok(E.checkIndependence("(1,0,1)\n(0,1,1)\n(1,1,2)", false, "(1, 1, -1)").ok, "dependent with relation");
ok(E.checkSpan("(0,1,2)\n(0,2,3)", "(0,2,1)", true, "(-4, 3)").ok, "Example 2.36 span");
ok(E.checkBasis("[1 2 1 3 2; 1 3 6 0 2; 3 7 8 6 6]", "col", "(1,1,3)\n(2,3,7)").ok, "Example 5.26 Col basis");
ok(E.checkBasis("[1 2 1; 0 -1 1; 2 3 3]", "nul", "(-3, 1, 1)").ok, "Example 5.31 Nul basis");
ok(!E.checkBasis("[1 2 1; 0 -1 1; 2 3 3]", "nul", "(1, 1, 1)").ok, "wrong Nul basis");
ok(E.checkCoordinates("(3,1)\n(2,1)", "(7,3)", "(1, 2)").ok, "Example 7.33 coordinates");
ok(E.checkDiagonalization("[1 2; 3 -4]", "[2 -1; 1 3]", "[2 0; 0 -5]").ok, "Example 8.2 diagonalization");
ok(E.checkSteadyState("[0 1/4; 1 3/4]", "(1/5, 4/5)").ok, "Example 9.15 steady state");
ok(str([E.projectOnto([[2, 1, 1].map((x) => E.Q.of(x))], [2, 3, 5].map((x) => E.Q.of(x)))].map((v) => v)) !== "", "projection runs");
ok(E.checkProjection("(2, 1, 1)", "(2, 3, 5)", "(4, 2, 2)").ok, "Example 10.59 projection");
ok(E.checkProjection("(1, 1, 0)\n(1, -1, 2)", "(1, 2, 3)", "(7/3, 2/3, 5/3)").ok, "Example 10.64 projection");
ok(E.checkGramSchmidt("(1,1,0)\n(1,0,1)\n(0,1,1)", "(1,1,0)\n(1,-1,2)\n(-1,1,1)").ok, "Example 10.86 Gram-Schmidt (cleared)");
ok(!E.checkGramSchmidt("(1,1,0)\n(1,0,1)", "(1,1,0)\n(0,0,1)").ok, "not orthogonal");
ok(E.checkLeastSquares("[1 0; 0 1; 1 1]", "(1, 1, 0)", "(1/3, 1/3)").ok, "Example 10.108 least squares");
ok(E.checkLeastSquares("[2 0; 0 1; 1 1]", "(1, 0, 2)", "(2/3, 2/3)").ok, "Example 10.109 least squares");
// input problems are InputErrors, not mathematical verdicts
const throwsInput = (f) => { try { f(); return false; } catch (error) { return error.name === "InputError"; } };
ok(throwsInput(() => E.parseMatrix("[1 2; 3]")), "ragged matrix is an input error");
ok(throwsInput(() => E.Q.parse("3/0")), "division by zero in input");
ok(throwsInput(() => E.makeProblem("matrix-of-T", 5).check({ A: "[1 2; 3" })), "practice: unreadable answer is an input error");
ok(throwsInput(() => E.checkSteps("[1 2; 3 4]")), "one matrix only");
const invertible = [...Array(40).keys()].map((k) => E.makeProblem("inverse", k + 1)).find((p) => p.answer.inv === "yes");
ok(throwsInput(() => invertible.check({ inv: "yes", B: "[1 2; 3" })), "new kinds: unreadable answer is an input error");
ok(throwsInput(() => E.makeProblem("bases", 7).check({ rank: "two", col: "(1,2,3)", nul: "(1,0,0)" })), "new kinds: unreadable number is an input error");

// naming the operation of a step
const step = (a, b) => E.describeStep(M(a), M(b));
ok(step("[0 2; 1 1; 2 4]", "[1 1; 0 2; 2 4]").kind === "interchange", "interchange named");
ok(/-2r_1 \+ r_3/.test(step("[1 1; 0 2; 2 4]", "[1 1; 0 2; 0 2]").text), "replacement named as in Example 1.35");
ok(step("[1 2; 0 4]", "[1 2; 0 1]").kind === "scaling", "scaling named");
ok(step("[1 2 3; 2 1 0; 3 1 1]", "[1 2 3; 0 -3 -6; 0 -5 -8]").kind === "replacements", "two replacements with one pivot row");
ok(step("[1 2; 3 4]", "[2 4; 0 -2]").kind === "combined", "not a single operation");
ok(/Step 1: .*replacement/.test(E.checkSteps("[1 2 | 3; 2 1 | 0] -> [1 2 | 3; 0 -3 | -6]").lines.join(" ")), "checkSteps names the step");

// practice problems: the stored answer passes, a wrong one fails
for (const kind of Object.keys(E.PRACTICE_KINDS)) {
    let good = 0, rejected = 0;
    for (let seed = 1; seed <= 60; seed++) {
        const p = E.makeProblem(kind, seed * 7919);
        if (p.check(p.answer)[0]) good++;
        else if (process.env.VERBOSE) console.log(kind, seed, p.check(p.answer));
        const wrong = Object.fromEntries(Object.entries(p.answer).map(([k, v]) => [k, v === "yes" ? "no" : v === "no" ? "yes" : k === "A" && v ? "[9 9; 9 9]" : v ? "9, 9, 9" : "1"]));
        let verdict;
        try { verdict = p.check(wrong)[0]; } catch (error) { verdict = false; }
        if (!verdict) rejected++;
        else if (process.env.VERBOSE) console.log("wrong accepted", kind, seed, wrong);
    }
    ok(good === 60, `${kind}: stored answers pass (${good}/60)`);
    ok(rejected === 60, `${kind}: wrong answers fail (${rejected}/60)`);
}

// description
ok(/plane through the origin/.test(E.describeTransformation(M("[1 0; 1 1; 0 1]")).join(" ")), "describe range");
ok(E.explorerParam(M("[1 0; 1 1; 0 1]")) === "1,0:1,1:0,1", "explorer parameter");

console.log(`engine: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
